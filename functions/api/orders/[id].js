import {
  getSessionUser,
  handlePreflight,
  jsonResponse,
  logServerActivity,
  sanitizeUrl,
  verifyCsrfOrigin,
} from '../../_lib/security.js';
import { serializeOrder } from './index.js';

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
  const imageUrl =
    body?.image_url !== undefined
      ? sanitizeUrl(body.image_url)
      : existing.image_url || '';
  const notes =
    typeof body?.notes === 'string'
      ? body.notes.trim().slice(0, 500)
      : existing.notes || '';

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
    : safeParseJsonArray(existing.delivery_logs_json);

  const uniqueColors = [...new Set(variants.map((v) => v.color).filter(Boolean))];
  const uniqueSizes = [...new Set(variants.map((v) => v.size).filter(Boolean))];
  const colorText = uniqueColors.join(', ') || existing.color;
  const sizesText = uniqueSizes.join(', ') || existing.sizes;

  const totalPcs =
    variants.length > 0
      ? variants.reduce((s, v) => s + v.ordered, 0)
      : Number(existing.total_pcs) || 0;
  const totalWeight =
    variants.length > 0
      ? variants.reduce(
          (s, v) => s + v.ordered * (v.weightPp !== undefined ? v.weightPp : wtPerPc),
          0
        )
      : Number(existing.total_weight) || 0;
  const deliveredPcs =
    variants.length > 0
      ? variants.reduce((s, v) => s + v.delivered, 0)
      : Number(existing.delivered_pcs) || 0;
  const deliveredWeight = deliveryLogs.reduce((s, e) => s + e.weight, 0);
  const actualTotalWeight =
    status === 'Full Delivered' && deliveredWeight > 0
      ? Number(deliveredWeight.toFixed(1))
      : existing.actual_total_weight;
  const updatedAt = new Date().toISOString();

  await env.DB.prepare(
    `UPDATE orders SET
      sku = ?1, product = ?2, status = ?3, manufacturer = ?4, metal = ?5,
      sizes = ?6, color = ?7, weight_per_pc = ?8, total_pcs = ?9,
      total_weight = ?10, actual_total_weight = ?11, delivered_pcs = ?12,
      delivered_weight = ?13, order_date = ?14, image_url = ?15, notes = ?16,
      variants_json = ?17, delivery_logs_json = ?18, updated_at = ?19
     WHERE id = ?20`
  )
    .bind(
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
      actualTotalWeight,
      deliveredPcs,
      Number(deliveredWeight.toFixed(1)),
      orderDate,
      imageUrl,
      notes,
      JSON.stringify(variants),
      JSON.stringify(deliveryLogs),
      updatedAt,
      orderId
    )
    .run();

  const activityAction =
    typeof body?.activityAction === 'string' && body.activityAction.trim()
      ? body.activityAction.trim()
      : 'Modified Order';
  const activityDetails =
    typeof body?.activityDetails === 'string' && body.activityDetails.trim()
      ? body.activityDetails.trim()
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
