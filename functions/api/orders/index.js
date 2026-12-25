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
    ['deadline_date', "ALTER TABLE orders ADD COLUMN deadline_date TEXT NOT NULL DEFAULT ''"],
    ['images_json', "ALTER TABLE orders ADD COLUMN images_json TEXT NOT NULL DEFAULT '[]'"],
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
  ensuredOrderDbs.add(db);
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
    delivery_logs: safeParseJsonArray(row.delivery_logs_json),
    audit_history: safeParseJsonArray(row.audit_history_json),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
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

  const sku =
    typeof body?.sku === 'string' && body.sku.trim()
      ? body.sku.trim().toUpperCase().slice(0, 40)
      : `ORD${Math.floor(1000 + Math.random() * 9000)}`;
  const product = typeof body?.product === 'string' ? body.product.trim().slice(0, 120) : '';
  const manufacturer =
    typeof body?.manufacturer === 'string' ? body.manufacturer.trim().slice(0, 120) : '';
  const metal =
    typeof body?.metal === 'string' && body.metal.trim()
      ? body.metal.trim().slice(0, 160)
      : '925 Sterling Silver';
  const status = VALID_STATUSES.has(body?.status) ? body.status : 'Ordered';
  const wtPerPc = Math.max(0, Number(body?.weight_per_pc ?? body?.weightPp) || 0);
  const orderDate =
    typeof body?.order_date === 'string' && body.order_date.trim()
      ? body.order_date.trim().slice(0, 20)
      : new Date().toISOString().slice(0, 10);
  const deadlineDate =
    typeof body?.deadline_date === 'string' && body.deadline_date.trim()
      ? body.deadline_date.trim().slice(0, 20)
      : addDaysIsoDate(orderDate, 7);
  const images = normalizeImages(body?.images, body?.image_url || '');
  const imageUrl = images[0] || '';
  const notes = typeof body?.notes === 'string' ? body.notes.trim().slice(0, 500) : '';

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

  const variants = normalizeVariants(body?.variants, wtPerPc);
  const deliveryLogs = normalizeDeliveryLogs(body?.delivery_logs);

  const uniqueColors = [...new Set(variants.map((v) => v.color).filter(Boolean))];
  const uniqueSizes = [...new Set(variants.map((v) => v.size).filter(Boolean))];
  const colorText =
    uniqueColors.join(', ') ||
    (typeof body?.color === 'string' ? body.color.trim() : 'Silver');
  const sizesText =
    uniqueSizes.join(', ') ||
    (typeof body?.sizes === 'string' ? body.sizes.trim() : 'Standard');

  const totalPcs =
    variants.length > 0
      ? variants.reduce((s, v) => s + v.ordered, 0)
      : Math.max(0, Math.floor(Number(body?.total_pcs) || 0));
  const totalWeight =
    variants.length > 0
      ? variants.reduce(
          (s, v) => s + v.ordered * (v.weightPp !== undefined ? v.weightPp : wtPerPc),
          0
        )
      : totalPcs * wtPerPc;
  const deliveredPcs =
    variants.length > 0 ? variants.reduce((s, v) => s + v.delivered, 0) : 0;
  const deliveredWeight = deliveryLogs.reduce((s, e) => s + e.weight, 0);

  const id = `ord-${crypto.randomUUID()}`;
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
      summary: `Created order ${sku} · ${product} (${totalPcs} pcs · ${Number(totalWeight.toFixed(1))} g) for ${manufacturer}`,
      changes: [],
    },
  ];

  await env.DB.prepare(
    `INSERT INTO orders (
      id, sku, product, status, manufacturer, metal, sizes, color,
      weight_per_pc, total_pcs, total_weight, actual_total_weight,
      delivered_pcs, delivered_weight, order_date, deadline_date,
      image_url, images_json, notes,
      variants_json, delivery_logs_json, audit_history_json,
      created_at, updated_at
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23, ?24)`
  )
    .bind(
      id,
      sku,
      product,
      status,
      manufacturer,
      metal,
      sizesText,
      colorText,
      wtPerPc,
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
    `${sku} · ${product} (${totalPcs} pcs) for ${manufacturer}`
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
