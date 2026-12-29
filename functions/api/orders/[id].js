import {
  getSessionUser,
  handlePreflight,
  jsonResponse,
  logServerActivity,
  sanitizeUrl,
  verifyCsrfOrigin,
} from '../../_lib/security.js';
import {
  ensureOrderSchema,
  formatAuditTimestamp,
  generateNextOrderCode,
  normalizeImages,
  normalizeOrderProducts,
  serializeOrder,
} from './index.js';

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

export function onRequestOptions({ request, env }) {
  return handlePreflight(request, env);
}

export async function onRequestPatch({ request, env, params }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }

  const actor = await getSessionUser(request, env);
  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  await ensureOrderSchema(env);

  const orderId = typeof params?.id === 'string' ? params.id.trim() : '';
  if (!orderId) {
    return jsonResponse({ error: 'Order ID is required.' }, 400, request, env);
  }

  const existing = await env.DB.prepare('SELECT * FROM orders WHERE id = ?1')
    .bind(orderId)
    .first();
  if (!existing) {
    return jsonResponse({ error: 'Order not found.' }, 404, request, env);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400, request, env);
  }

  const sku =
    typeof body?.sku === 'string' && body.sku.trim()
      ? body.sku.trim().toUpperCase().slice(0, 40)
      : existing.sku;
  if (sku !== existing.sku) {
    const conflict = await env.DB.prepare(
      'SELECT id FROM orders WHERE UPPER(sku) = ?1 AND id != ?2'
    )
      .bind(sku, orderId)
      .first();
    if (conflict) {
      return jsonResponse(
        { error: `An order with SKU ${sku} already exists.` },
        409,
        request,
        env
      );
    }
  }

  const product =
    typeof body?.product === 'string' && body.product.trim()
      ? body.product.trim().slice(0, 120)
      : existing.product;
  const orderCode =
    typeof existing.order_code === 'string' && existing.order_code.trim()
      ? existing.order_code.trim()
      : await generateNextOrderCode(env.DB, existing.order_date);
  const existingOrderName =
    typeof existing.order_name === 'string' ? existing.order_name.trim() : '';
  const orderName =
    body?.order_name !== undefined
      ? (typeof body.order_name === 'string' && body.order_name.trim()
          ? body.order_name.trim().slice(0, 120)
          : (existingOrderName || product))
      : (existingOrderName || product);
  const manufacturer =
    typeof body?.manufacturer === 'string' && body.manufacturer.trim()
      ? body.manufacturer.trim().slice(0, 120)
      : existing.manufacturer;
  const metal =
    typeof body?.metal === 'string' && body.metal.trim()
      ? body.metal.trim().slice(0, 160)
      : existing.metal;
  const status =
    body?.status && VALID_STATUSES.has(body.status) ? body.status : existing.status;
  const wtPerPc =
    body?.weight_per_pc !== undefined
      ? Math.max(0, Number(body.weight_per_pc) || 0)
      : Number(existing.weight_per_pc) || 0;
  const orderDate =
    typeof body?.order_date === 'string' && body.order_date.trim()
      ? body.order_date.trim().slice(0, 20)
      : existing.order_date;
  const existingDeadline =
    typeof existing.deadline_date === 'string' ? existing.deadline_date.trim() : '';
  const deadlineDate =
    body?.deadline_date !== undefined
      ? String(body.deadline_date || '').trim().slice(0, 20)
      : existingDeadline;

  const existingImages = normalizeImages(
    safeParseJsonArray(existing.images_json),
    existing.image_url || ''
  );
  const images =
    Array.isArray(body?.images)
      ? normalizeImages(body.images, '')
      : body?.image_url !== undefined
        ? normalizeImages([], body.image_url)
        : existingImages;
  const imageUrl = images[0] || '';

  const notes =
    typeof body?.notes === 'string'
      ? body.notes.trim().slice(0, 500)
      : existing.notes || '';

  const existingDeliveryLogs = safeParseJsonArray(existing.delivery_logs_json);

  const variants = Array.isArray(body?.variants)
    ? body.variants
        .filter((v) => v && typeof v === 'object')
        .map((v) => ({
          color: String(v.color || 'Silver').trim().slice(0, 60),
          size: String(v.size || 'Standard').trim().slice(0, 40),
          ordered: Math.max(0, Math.floor(Number(v.ordered) || 0)),
          delivered: Math.max(0, Math.floor(Number(v.delivered) || 0)),
          weightPp:
            v.weightPp !== undefined && v.weightPp !== null
              ? Math.max(0, Number(v.weightPp) || 0)
              : wtPerPc,
        }))
    : safeParseJsonArray(existing.variants_json);

  const deliveryLogs = Array.isArray(body?.delivery_logs)
    ? body.delivery_logs
        .filter((entry) => entry && typeof entry === 'object')
        .map((entry) => ({
          id: String(entry.id || `del-${crypto.randomUUID()}`).slice(0, 80),
          date: String(entry.date || new Date().toISOString().slice(0, 10)).slice(0, 20),
          pcs: Math.max(0, Math.floor(Number(entry.pcs) || 0)),
          weight: Math.max(0, Number(entry.weight) || 0),
          bill: String(entry.bill || '').trim().slice(0, 200),
          bill_url: sanitizeUrl(entry.bill_url || ''),
          note: String(entry.note || '').trim().slice(0, 300),
        }))
    : existingDeliveryLogs;

  const existingProducts = safeParseJsonArray(existing.products_json);
  const incomingProducts =
    Array.isArray(body?.products) && body.products.length > 0
      ? normalizeOrderProducts(body.products, wtPerPc)
      : null;
  const products = incomingProducts || existingProducts;
  const isMultiProduct = Boolean(incomingProducts && incomingProducts.length > 0);

  const uniqueColors = isMultiProduct
    ? [...new Set(incomingProducts.flatMap((p) => p.color.split(',').map((c) => c.trim()).filter(Boolean)))]
    : [...new Set(variants.map((v) => v.color).filter(Boolean))];
  const uniqueSizes = isMultiProduct
    ? [...new Set(incomingProducts.flatMap((p) => p.sizes.split(',').map((s) => s.trim()).filter(Boolean)))]
    : [...new Set(variants.map((v) => v.size).filter(Boolean))];
  const colorText = uniqueColors.join(', ') || existing.color;
  const sizesText = uniqueSizes.join(', ') || existing.sizes;

  const totalPcs = isMultiProduct
    ? incomingProducts.reduce((s, p) => s + (Number(p.total_pcs) || 0), 0)
    : variants.length > 0
      ? variants.reduce((s, v) => s + v.ordered, 0)
      : Number(existing.total_pcs) || 0;
  const totalWeight = isMultiProduct
    ? incomingProducts.reduce((s, p) => s + (Number(p.total_weight) || 0), 0)
    : variants.length > 0
      ? variants.reduce(
          (s, v) => s + v.ordered * (v.weightPp !== undefined ? v.weightPp : wtPerPc),
          0
        )
      : Number(existing.total_weight) || 0;
  const roundedTotalWeight = Number(totalWeight.toFixed(1));
  const effectiveWpp =
    isMultiProduct && incomingProducts.length > 1 && totalPcs > 0
      ? Number((roundedTotalWeight / totalPcs).toFixed(2))
      : wtPerPc;
  const deliveredPcs = isMultiProduct
    ? incomingProducts.reduce((s, p) => s + (Number(p.delivered_pcs) || 0), 0)
    : variants.length > 0
      ? variants.reduce((s, v) => s + v.delivered, 0)
      : Number(existing.delivered_pcs) || 0;
  const deliveredWeight = deliveryLogs.reduce((s, e) => s + e.weight, 0);
  const roundedDeliveredWeight = Number(deliveredWeight.toFixed(1));

  const actualTotalWeight =
    body?.actual_total_weight !== undefined && body.actual_total_weight !== null && body.actual_total_weight !== ''
      ? Math.max(0, Number(body.actual_total_weight) || 0)
      : status === 'Full Delivered' && roundedDeliveredWeight > 0
        ? roundedDeliveredWeight
        : existing.actual_total_weight;

  // Build authoritative server-side field diff for Order History Log
  const changes = [];
  const pushDiff = (field, fromVal, toVal) => {
    const f = fromVal === undefined || fromVal === null || fromVal === '' ? '—' : String(fromVal);
    const t = toVal === undefined || toVal === null || toVal === '' ? '—' : String(toVal);
    if (f !== t) changes.push({ field, from: f, to: t });
  };
  pushDiff('Order Name', existingOrderName, orderName);
  pushDiff('SKU', existing.sku, sku);
  pushDiff('Product', existing.product, product);
  pushDiff('Manufacturer', existing.manufacturer, manufacturer);
  pushDiff('Order Date', existing.order_date, orderDate);
  pushDiff('Deadline', existingDeadline, deadlineDate);
  pushDiff('Colors', existing.color, colorText);
  pushDiff('Sizes', existing.sizes, sizesText);
  pushDiff('Metal', existing.metal, metal);
  const oldWpp = Number(existing.weight_per_pc) || 0;
  if (Math.abs(oldWpp - wtPerPc) > 0.001) {
    pushDiff('Weight / pc', `${oldWpp.toFixed(1)} g`, `${wtPerPc.toFixed(1)} g`);
  }
  if ((Number(existing.total_pcs) || 0) !== totalPcs) {
    pushDiff('Total Pcs', `${Number(existing.total_pcs) || 0} pcs`, `${totalPcs} pcs`);
  }
  const oldTotWt = Number(existing.total_weight) || 0;
  if (Math.abs(oldTotWt - roundedTotalWeight) > 0.05) {
    pushDiff('Total Weight', `${oldTotWt.toFixed(1)} g`, `${roundedTotalWeight.toFixed(1)} g`);
  }
  if (existingImages.length !== images.length || existingImages.join('|') !== images.join('|')) {
    pushDiff(
      'Images',
      `${existingImages.length} ${existingImages.length === 1 ? 'image' : 'images'}`,
      `${images.length} ${images.length === 1 ? 'image' : 'images'}`
    );
  }
  pushDiff('Status', existing.status, status);
  pushDiff('Notes', existing.notes || '', notes);
  const oldProdCount = existingProducts.length || 1;
  const newProdCount = products.length || 1;
  if (incomingProducts && (oldProdCount !== newProdCount || JSON.stringify(existingProducts.map((p) => p.sku)) !== JSON.stringify(products.map((p) => p.sku)))) {
    pushDiff('Products', `${oldProdCount} ${oldProdCount === 1 ? 'product' : 'products'}`, `${newProdCount} ${newProdCount === 1 ? 'product' : 'products'}`);
  }

  const oldDeliveredPcs = Number(existing.delivered_pcs) || 0;
  if (oldDeliveredPcs !== deliveredPcs) {
    pushDiff('Delivered Pcs', `${oldDeliveredPcs} pcs`, `${deliveredPcs} pcs`);
  }
  const addedLogs = deliveryLogs.slice(existingDeliveryLogs.length);
  if (addedLogs.length > 0) {
    const addedPcs = addedLogs.reduce((s, e) => s + (Number(e.pcs) || 0), 0);
    const addedWt = addedLogs.reduce((s, e) => s + (Number(e.weight) || 0), 0);
    const addedBills = addedLogs.map((e) => e.bill).filter(Boolean);
    if (addedPcs > 0 || addedWt > 0) {
      pushDiff(
        'Delivery Batch',
        `${existingDeliveryLogs.length} ${existingDeliveryLogs.length === 1 ? 'batch' : 'batches'}`,
        `+${addedPcs} pcs (${addedWt.toFixed(1)} g)`
      );
    }
    if (addedBills.length > 0) {
      pushDiff('Bill', '—', addedBills.join(', '));
    }
  }

  const now = new Date();
  const updatedAt = now.toISOString();
  const auditHistory = safeParseJsonArray(existing.audit_history_json);
  if (changes.length > 0) {
    const { dateStr, timeStr } = formatAuditTimestamp(now);
    const onlyStatus = changes.length === 1 && changes[0].field === 'Status';
    const hasBill = changes.some((c) => c.field === 'Bill');
    const hasDelivery = changes.some((c) => c.field === 'Delivery Batch' || c.field === 'Delivered Pcs');
    const entryAction = onlyStatus
      ? 'Status Updated'
      : hasBill
        ? 'Bill Uploaded'
        : hasDelivery
          ? 'Delivery Updated'
          : 'Edited';
    auditHistory.push({
      id: `aud-${crypto.randomUUID()}`,
      action: entryAction,
      userName: actor.name,
      userEmail: actor.email,
      dateStr,
      timeStr,
      iso: updatedAt,
      summary: `${entryAction} by ${actor.name}`,
      changes,
    });
  }
  const cappedAudit = auditHistory.slice(-100);

  await env.DB.prepare(
    `UPDATE orders SET
      order_code = ?1, order_name = ?2, sku = ?3, product = ?4, status = ?5, manufacturer = ?6, metal = ?7,
      sizes = ?8, color = ?9, weight_per_pc = ?10, total_pcs = ?11,
      total_weight = ?12, actual_total_weight = ?13, delivered_pcs = ?14,
      delivered_weight = ?15, order_date = ?16, deadline_date = ?17,
      image_url = ?18, images_json = ?19, notes = ?20,
      variants_json = ?21, products_json = ?22, delivery_logs_json = ?23, audit_history_json = ?24,
      updated_at = ?25
     WHERE id = ?26`
  )
    .bind(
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
      roundedTotalWeight,
      actualTotalWeight,
      deliveredPcs,
      roundedDeliveredWeight,
      orderDate,
      deadlineDate,
      imageUrl,
      JSON.stringify(images),
      notes,
      JSON.stringify(variants),
      JSON.stringify(products),
      JSON.stringify(deliveryLogs),
      JSON.stringify(cappedAudit),
      updatedAt,
      orderId
    )
    .run();

  const activityAction =
    typeof body?.activityAction === 'string' && body.activityAction.trim()
      ? body.activityAction.trim().slice(0, 80)
      : 'Modified Order';
  const activityDetails =
    typeof body?.activityDetails === 'string' && body.activityDetails.trim()
      ? body.activityDetails.trim().slice(0, 300)
      : `${sku} · ${product} (${totalPcs} pcs)`;

  await logServerActivity(env, actor, activityAction, activityDetails);

  const updated = await env.DB.prepare('SELECT * FROM orders WHERE id = ?1')
    .bind(orderId)
    .first();

  return jsonResponse(
    { order: serializeOrder(updated) },
    200,
    request,
    env
  );
}

export async function onRequestDelete({ request, env, params }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }

  const actor = await getSessionUser(request, env);
  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  await ensureOrderSchema(env);

  const orderId = typeof params?.id === 'string' ? params.id.trim() : '';
  if (!orderId) {
    return jsonResponse({ error: 'Order ID is required.' }, 400, request, env);
  }

  const existing = await env.DB.prepare(
    'SELECT id, sku, product FROM orders WHERE id = ?1'
  )
    .bind(orderId)
    .first();
  if (!existing) {
    return jsonResponse({ error: 'Order not found.' }, 404, request, env);
  }

  await env.DB.prepare('DELETE FROM orders WHERE id = ?1').bind(orderId).run();
  await logServerActivity(
    env,
    actor,
    'Deleted Order',
    `${existing.sku} · ${existing.product}`
  );

  return jsonResponse({ ok: true, id: orderId }, 200, request, env);
}
