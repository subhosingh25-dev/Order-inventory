import {
  getSessionUser,
  handlePreflight,
  jsonResponse,
  logServerActivity,
  sanitizeUrl,
  verifyCsrfOrigin,
} from '../../_lib/security.js';

const VALID_STATUSES = new Set([
  'Pending',
  'Ordered',
  'Partial Delivered',
  'Full Delivered',
]);

function safeParseJsonArray(str) {
  if (typeof str !== 'string' || !str) return [];
  try {
    const parsed = JSON.parse(str);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const ensuredOrderDbs = new WeakSet();

export async function ensureOrderSchema(env) {
  const db = env && env.DB;
  if (!db || ensuredOrderDbs.has(db)) return;
  const info = await db.prepare('PRAGMA table_info(orders)').all();
  const cols = new Set((info.results || []).map((c) => c.name));
  const migrations = [
    ['order_code', "ALTER TABLE orders ADD COLUMN order_code TEXT NOT NULL DEFAULT ''"],
    ['order_name', "ALTER TABLE orders ADD COLUMN order_name TEXT NOT NULL DEFAULT ''"],
    ['deadline_date', "ALTER TABLE orders ADD COLUMN deadline_date TEXT NOT NULL DEFAULT ''"],
    ['images_json', "ALTER TABLE orders ADD COLUMN images_json TEXT NOT NULL DEFAULT '[]'"],
    ['products_json', "ALTER TABLE orders ADD COLUMN products_json TEXT NOT NULL DEFAULT '[]'"],
    ['audit_history_json', "ALTER TABLE orders ADD COLUMN audit_history_json TEXT NOT NULL DEFAULT '[]'"],
  ];
  for (const [colName, sql] of migrations) {
    if (!cols.has(colName)) {
      try {
        await db.prepare(sql).run();
      } catch {
        // Ignore if another isolate added the column concurrently
      }
    }
  }
  try {
    await db
      .prepare(
        "CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_order_code ON orders(order_code) WHERE order_code != ''"
      )
      .run();
  } catch {
    // Ignore if index already exists or cannot be created yet
  }
  // Backfill unique order_code for any legacy rows missing one
  try {
    const missingRows = await db
      .prepare("SELECT id, order_date, product, order_name FROM orders WHERE order_code = '' OR order_code IS NULL ORDER BY created_at ASC, id ASC")
      .all();
    for (const row of missingRows.results || []) {
      const code = await generateNextOrderCode(db, row.order_date);
      const nextName =
        typeof row.order_name === 'string' && row.order_name.trim()
          ? row.order_name.trim()
          : (row.product || '');
      await db
        .prepare('UPDATE orders SET order_code = ?1, order_name = ?2 WHERE id = ?3')
        .bind(code, nextName, row.id)
        .run();
    }
  } catch {
    // Ignore transient backfill errors
  }
  ensuredOrderDbs.add(db);
}

export async function generateNextOrderCode(db, orderDate) {
  const yearMatch = typeof orderDate === 'string' ? orderDate.match(/^(\d{4})/) : null;
  const year = yearMatch ? yearMatch[1] : String(new Date().getUTCFullYear());
  const prefix = `ORD-${year}-`;
  const existing = await db
    .prepare('SELECT order_code FROM orders WHERE order_code LIKE ?1')
    .bind(`${prefix}%`)
    .all();
  let maxSeq = 0;
  for (const row of existing.results || []) {
    const code = String(row.order_code || '');
    const seqStr = code.slice(prefix.length);
    const num = parseInt(seqStr, 10);
    if (Number.isFinite(num) && num > maxSeq) maxSeq = num;
  }
  let candidate = `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
  // Guard against concurrent inserts
  for (let i = 0; i < 5; i++) {
    const clash = await db
      .prepare('SELECT id FROM orders WHERE order_code = ?1')
      .bind(candidate)
      .first();
    if (!clash) return candidate;
    maxSeq += 1;
    candidate = `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
  }
  return `${prefix}${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

export function addDaysIsoDate(isoDate, days) {
  const d = isoDate ? new Date(`${isoDate}T00:00:00Z`) : new Date();
  if (Number.isNaN(d.getTime())) {
    const fallback = new Date();
    fallback.setUTCDate(fallback.getUTCDate() + days);
    return fallback.toISOString().slice(0, 10);
  }
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function formatAuditTimestamp(dateObj = new Date()) {
  const dateStr = dateObj.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = dateObj.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return { dateStr, timeStr };
}

export function normalizeImages(rawImages, fallbackSingleUrl) {
  const result = [];
  const seen = new Set();
  const pushClean = (val) => {
    if (result.length >= 5) return;
    const clean = sanitizeUrl(val || '');
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      result.push(clean);
    }
  };
  if (Array.isArray(rawImages)) {
    for (const item of rawImages) {
      pushClean(item);
      if (result.length >= 5) break;
    }
  }
  if (result.length === 0 && fallbackSingleUrl) {
    pushClean(fallbackSingleUrl);
  }
  return result;
}

export function serializeOrder(row) {
  const rawImages = safeParseJsonArray(row.images_json);
  const images = normalizeImages(rawImages, row.image_url || '');
  const primaryImage = images[0] || sanitizeUrl(row.image_url || '') || '';
  const deadlineDate =
    typeof row.deadline_date === 'string' && row.deadline_date.trim()
      ? row.deadline_date.trim()
      : '';
  return {
    id: row.id,
    order_code: typeof row.order_code === 'string' ? row.order_code.trim() : '',
    order_name: typeof row.order_name === 'string' ? row.order_name.trim() : '',
    sku: row.sku,
    product: row.product,
    status: row.status,
    manufacturer: row.manufacturer,
    metal: row.metal,
    sizes: row.sizes,
    color: row.color,
    weight_per_pc: Number(row.weight_per_pc) || 0,
    total_pcs: Number(row.total_pcs) || 0,
    total_weight: Number(row.total_weight) || 0,
    actual_total_weight:
      row.actual_total_weight === null || row.actual_total_weight === undefined
        ? null
        : Number(row.actual_total_weight),
    delivered_pcs: Number(row.delivered_pcs) || 0,
    delivered_weight: Number(row.delivered_weight) || 0,
    order_date: row.order_date,
    deadline_date: deadlineDate,
    image_url: primaryImage,
    images,
    notes: row.notes || '',
    variants: safeParseJsonArray(row.variants_json),
    products: safeParseJsonArray(row.products_json),
    delivery_logs: safeParseJsonArray(row.delivery_logs_json),
    audit_history: safeParseJsonArray(row.audit_history_json),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function normalizeOrderProducts(rawProducts, fallbackWtPerPc = 0) {
  if (!Array.isArray(rawProducts)) return [];
  return rawProducts
    .filter((p) => p && typeof p === 'object')
    .slice(0, 50)
    .map((p, idx) => {
      const wtPerPc = Math.max(0, Number(p.weight_per_pc ?? p.weightPp ?? fallbackWtPerPc) || 0);
      const variants = normalizeVariants(p.variants, wtPerPc);
      const images = normalizeImages(p.images, p.image_url || '');
      const uniqueColors = [...new Set(variants.map((v) => v.color).filter(Boolean))];
      const uniqueSizes = [...new Set(variants.map((v) => v.size).filter(Boolean))];
      const totalPcs =
        variants.length > 0
          ? variants.reduce((s, v) => s + v.ordered, 0)
          : Math.max(0, Math.floor(Number(p.total_pcs) || 0));
      const totalWeight =
        variants.length > 0
          ? variants.reduce(
              (s, v) => s + v.ordered * (v.weightPp !== undefined ? v.weightPp : wtPerPc),
              0
            )
          : totalPcs * wtPerPc;
      const deliveredPcs =
        variants.length > 0 ? variants.reduce((s, v) => s + v.delivered, 0) : Math.max(0, Math.floor(Number(p.delivered_pcs) || 0));
      const actualRaw = p.actual_total_weight;
      const actualTotalWeight =
        actualRaw !== undefined && actualRaw !== null && actualRaw !== ''
          ? Math.max(0, Number(actualRaw) || 0)
          : null;
      return {
        sku:
          typeof p.sku === 'string' && p.sku.trim()
            ? p.sku.trim().toUpperCase().slice(0, 40)
            : `ITEM${idx + 1}`,
        product:
          typeof p.product === 'string' && p.product.trim()
            ? p.product.trim().slice(0, 120)
            : 'Silver Jewellery Design',
        metal:
          typeof p.metal === 'string' && p.metal.trim()
            ? p.metal.trim().slice(0, 160)
            : '925 Sterling Silver',
        color:
          uniqueColors.join(', ') ||
          (typeof p.color === 'string' && p.color.trim() ? p.color.trim().slice(0, 120) : 'Silver'),
        sizes:
          uniqueSizes.join(', ') ||
          (typeof p.sizes === 'string' && p.sizes.trim() ? p.sizes.trim().slice(0, 120) : 'Standard'),
        weight_per_pc: wtPerPc,
        total_pcs: totalPcs,
        total_weight: Number(totalWeight.toFixed(1)),
        actual_total_weight: actualTotalWeight,
        delivered_pcs: deliveredPcs,
        images,
        image_url: images[0] || '',
        notes: typeof p.notes === 'string' ? p.notes.trim().slice(0, 500) : '',
        variants,
      };
    });
}

function normalizeVariants(rawVariants, fallbackWtPerPc) {
  if (!Array.isArray(rawVariants)) return [];
  return rawVariants
    .filter((v) => v && typeof v === 'object')
    .map((v) => ({
      color: String(v.color || 'Silver').trim().slice(0, 60),
      size: String(v.size || 'Standard').trim().slice(0, 40),
      ordered: Math.max(0, Math.floor(Number(v.ordered) || 0)),
      delivered: Math.max(0, Math.floor(Number(v.delivered) || 0)),
      weightPp:
        v.weightPp !== undefined && v.weightPp !== null
          ? Math.max(0, Number(v.weightPp) || 0)
          : fallbackWtPerPc,
    }));
}

function normalizeDeliveryLogs(rawLogs) {
  if (!Array.isArray(rawLogs)) return [];
  return rawLogs
    .filter((entry) => entry && typeof entry === 'object')
    .map((entry) => ({
      id: String(entry.id || `del-${crypto.randomUUID()}`).slice(0, 80),
      date: String(entry.date || new Date().toISOString().slice(0, 10)).slice(0, 20),
      pcs: Math.max(0, Math.floor(Number(entry.pcs) || 0)),
      weight: Math.max(0, Number(entry.weight) || 0),
      bill: String(entry.bill || '').trim().slice(0, 200),
      bill_url: sanitizeUrl(entry.bill_url || ''),
      note: String(entry.note || '').trim().slice(0, 300),
    }));
}

export function onRequestOptions({ request, env }) {
  return handlePreflight(request, env);
}

export async function onRequestGet({ request, env }) {
  const actor = await getSessionUser(request, env);
  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  await ensureOrderSchema(env);

  const url = new URL(request.url);
  const statusParam = (url.searchParams.get('status') || '').trim();

  let stmt;
  if (statusParam && statusParam !== 'all' && VALID_STATUSES.has(statusParam)) {
    stmt = env.DB.prepare(
      'SELECT * FROM orders WHERE status = ?1 ORDER BY updated_at DESC'
    ).bind(statusParam);
  } else {
    stmt = env.DB.prepare('SELECT * FROM orders ORDER BY updated_at DESC');
  }

  const { results } = await stmt.all();
  const orders = (results || []).map(serializeOrder);
  return jsonResponse({ orders }, 200, request, env);
}

export async function onRequestPost({ request, env }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }

  const actor = await getSessionUser(request, env);
  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  await ensureOrderSchema(env);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400, request, env);
  }

  const rawNormalizedProducts = normalizeOrderProducts(
    body?.products,
    Math.max(0, Number(body?.weight_per_pc ?? body?.weightPp) || 0)
  );
  const primaryProductObj = rawNormalizedProducts[0] || null;

  const sku =
    typeof body?.sku === 'string' && body.sku.trim()
      ? body.sku.trim().toUpperCase().slice(0, 40)
      : primaryProductObj
        ? primaryProductObj.sku
        : `ORD${Math.floor(1000 + Math.random() * 9000)}`;
  const product =
    typeof body?.product === 'string' && body.product.trim()
      ? body.product.trim().slice(0, 120)
      : primaryProductObj
        ? primaryProductObj.product
        : '';
  const manufacturer =
    typeof body?.manufacturer === 'string' ? body.manufacturer.trim().slice(0, 120) : '';
  const metal =
    rawNormalizedProducts.length > 1
      ? [...new Set(rawNormalizedProducts.map((p) => p.metal).filter(Boolean))].join(', ').slice(0, 160) || '925 Sterling Silver'
      : typeof body?.metal === 'string' && body.metal.trim()
        ? body.metal.trim().slice(0, 160)
        : primaryProductObj
          ? primaryProductObj.metal
          : '925 Sterling Silver';
  const status = VALID_STATUSES.has(body?.status) ? body.status : 'Ordered';
  const wtPerPc = primaryProductObj
    ? primaryProductObj.weight_per_pc
    : Math.max(0, Number(body?.weight_per_pc ?? body?.weightPp) || 0);
  const orderDate =
    typeof body?.order_date === 'string' && body.order_date.trim()
      ? body.order_date.trim().slice(0, 20)
      : new Date().toISOString().slice(0, 10);
  const deadlineDate =
    typeof body?.deadline_date === 'string' && body.deadline_date.trim()
      ? body.deadline_date.trim().slice(0, 20)
      : addDaysIsoDate(orderDate, 7);
  const images =
    primaryProductObj && primaryProductObj.images.length > 0
      ? primaryProductObj.images
      : normalizeImages(body?.images, body?.image_url || '');
  const imageUrl = images[0] || '';
  const notes =
    typeof body?.notes === 'string' && body.notes.trim()
      ? body.notes.trim().slice(0, 500)
      : primaryProductObj
        ? primaryProductObj.notes
        : '';

  if (!product) {
    return jsonResponse({ error: 'Product name is required.' }, 400, request, env);
  }
  if (!manufacturer) {
    return jsonResponse({ error: 'Manufacturer is required.' }, 400, request, env);
  }

  const existing = await env.DB.prepare('SELECT id FROM orders WHERE UPPER(sku) = ?1')
    .bind(sku)
    .first();
  if (existing) {
    return jsonResponse(
      { error: `An order with SKU ${sku} already exists.` },
      409,
      request,
      env
    );
  }

  const variants = primaryProductObj
    ? primaryProductObj.variants
    : normalizeVariants(body?.variants, wtPerPc);
  const deliveryLogs = normalizeDeliveryLogs(body?.delivery_logs);

  const products =
    rawNormalizedProducts.length > 0
      ? rawNormalizedProducts
      : [
          {
            sku,
            product,
            metal,
            color:
              [...new Set(variants.map((v) => v.color).filter(Boolean))].join(', ') ||
              (typeof body?.color === 'string' ? body.color.trim() : 'Silver'),
            sizes:
              [...new Set(variants.map((v) => v.size).filter(Boolean))].join(', ') ||
              (typeof body?.sizes === 'string' ? body.sizes.trim() : 'Standard'),
            weight_per_pc: wtPerPc,
            total_pcs:
              variants.length > 0
                ? variants.reduce((s, v) => s + v.ordered, 0)
                : Math.max(0, Math.floor(Number(body?.total_pcs) || 0)),
            total_weight: Number(
              (variants.length > 0
                ? variants.reduce(
                    (s, v) => s + v.ordered * (v.weightPp !== undefined ? v.weightPp : wtPerPc),
                    0
                  )
                : Math.max(0, Math.floor(Number(body?.total_pcs) || 0)) * wtPerPc
              ).toFixed(1)
            ),
            actual_total_weight: null,
            delivered_pcs:
              variants.length > 0 ? variants.reduce((s, v) => s + v.delivered, 0) : 0,
            images,
            image_url: imageUrl,
            notes,
            variants,
          },
        ];

  const uniqueColors = [...new Set(products.flatMap((p) => p.color.split(',').map((c) => c.trim()).filter(Boolean)))];
  const uniqueSizes = [...new Set(products.flatMap((p) => p.sizes.split(',').map((s) => s.trim()).filter(Boolean)))];
  const colorText =
    uniqueColors.join(', ') ||
    (typeof body?.color === 'string' ? body.color.trim() : 'Silver');
  const sizesText =
    uniqueSizes.join(', ') ||
    (typeof body?.sizes === 'string' ? body.sizes.trim() : 'Standard');

  const totalPcs = products.reduce((s, p) => s + (Number(p.total_pcs) || 0), 0);
  const totalWeight = products.reduce((s, p) => s + (Number(p.total_weight) || 0), 0);
  const deliveredPcs = products.reduce((s, p) => s + (Number(p.delivered_pcs) || 0), 0);
  const deliveredWeight = deliveryLogs.reduce((s, e) => s + e.weight, 0);
  const effectiveWpp =
    products.length > 1 && totalPcs > 0
      ? Number((totalWeight / totalPcs).toFixed(2))
      : wtPerPc;
  const prodCountLabel = products.length > 1 ? ` · ${products.length} products` : '';

  const id = `ord-${crypto.randomUUID()}`;
  const orderCode = await generateNextOrderCode(env.DB, orderDate);
  const orderName =
    typeof body?.order_name === 'string' && body.order_name.trim()
      ? body.order_name.trim().slice(0, 120)
      : product;
  const now = new Date();
  const nowIso = now.toISOString();
  const { dateStr, timeStr } = formatAuditTimestamp(now);
  const initialAudit = [
    {
      id: `aud-${crypto.randomUUID()}`,
      action: 'Created',
      userName: actor.name,
      userEmail: actor.email,
      dateStr,
      timeStr,
      iso: nowIso,
      summary: `Created ${orderCode} · ${orderName}${prodCountLabel} (${totalPcs} pcs · ${Number(totalWeight.toFixed(1))} g) for ${manufacturer}`,
      changes: [],
    },
  ];

  await env.DB.prepare(
    `INSERT INTO orders (
      id, order_code, order_name, sku, product, status, manufacturer, metal, sizes, color,
      weight_per_pc, total_pcs, total_weight, actual_total_weight,
      delivered_pcs, delivered_weight, order_date, deadline_date,
      image_url, images_json, notes,
      variants_json, products_json, delivery_logs_json, audit_history_json,
      created_at, updated_at
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23, ?24, ?25, ?26, ?27)`
  )
    .bind(
      id,
      orderCode,
      orderName,
      sku,
      product,
      status,
      manufacturer,
      metal,
      sizesText,
      colorText,
      effectiveWpp,
      totalPcs,
      Number(totalWeight.toFixed(1)),
      null,
      deliveredPcs,
      Number(deliveredWeight.toFixed(1)),
      orderDate,
      deadlineDate,
      imageUrl,
      JSON.stringify(images),
      notes,
      JSON.stringify(variants),
      JSON.stringify(products),
      JSON.stringify(deliveryLogs),
      JSON.stringify(initialAudit),
      nowIso,
      nowIso
    )
    .run();

  await logServerActivity(
    env,
    actor,
    'Created Order',
    `${orderCode} · ${orderName}${prodCountLabel} (${totalPcs} pcs) for ${manufacturer}`
  );

  const created = await env.DB.prepare('SELECT * FROM orders WHERE id = ?1')
    .bind(id)
    .first();

  return jsonResponse(
    { order: serializeOrder(created) },
    201,
    request,
    env
  );
}
