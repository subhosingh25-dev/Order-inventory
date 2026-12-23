import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { appendActivity, readDB, writeDB } from '@/lib/store';
import {
  summarizeOrderVariants,
  type DeliveryLogEntry,
  type OrderRecord,
  type OrderStatus,
} from '@/lib/types';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = (await req.json()) as Partial<OrderRecord> & {
      activityAction?: string;
      activityDetails?: string;
    };

    const db = readDB();
    const idx = db.orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    const existing = db.orders[idx];
    const nextWeightPerPc =
      body.weightPerPc !== undefined
        ? Math.max(0, Number(body.weightPerPc) || 0)
        : existing.weightPerPc;
    const nextVariants = Array.isArray(body.variants)
      ? body.variants.map((v) => ({
          color: (v.color || 'Silver').trim(),
          size: (v.size || 'Standard').trim(),
          ordered: Math.max(0, Number(v.ordered) || 0),
          delivered: Math.max(0, Number(v.delivered) || 0),
          weightPp:
            v.weightPp !== undefined
              ? Math.max(0, Number(v.weightPp) || 0)
              : nextWeightPerPc,
        }))
      : existing.variants;

    const nextLogs: DeliveryLogEntry[] = Array.isArray(body.deliveryLogs)
      ? body.deliveryLogs
      : existing.deliveryLogs;

    const summary = summarizeOrderVariants(nextVariants, nextWeightPerPc);
    const logsWeight = nextLogs.reduce(
      (sum, entry) => sum + (Number(entry.weight) || 0),
      0
    );

    const validStatuses: OrderStatus[] = [
      'Pending',
      'Ordered',
      'Partial Delivered',
      'Full Delivered',
    ];
    const nextStatus =
      body.status && validStatuses.includes(body.status)
        ? body.status
        : existing.status;

    const updated: OrderRecord = {
      ...existing,
      sku:
        body.sku !== undefined ? body.sku.trim() || existing.sku : existing.sku,
      product:
        body.product !== undefined
          ? body.product.trim() || existing.product
          : existing.product,
      status: nextStatus,
      manufacturer:
        body.manufacturer !== undefined
          ? body.manufacturer.trim() || existing.manufacturer
          : existing.manufacturer,
      metal: body.metal !== undefined ? body.metal.trim() : existing.metal,
      sizes: summary.sizesText || existing.sizes,
      color: summary.colorsText || existing.color,
      weightPerPc: nextWeightPerPc,
      totalPcs: summary.totalPcs,
      totalWeight: summary.totalWeight,
      actualTotalWeight:
        body.actualTotalWeight !== undefined
          ? body.actualTotalWeight === null
            ? null
            : Number(body.actualTotalWeight)
          : existing.actualTotalWeight,
      deliveredPcs: summary.deliveredPcs,
      deliveredWeight: Number(logsWeight.toFixed(1)),
      orderDate:
        body.orderDate !== undefined ? body.orderDate : existing.orderDate,
      imageUrl: body.imageUrl !== undefined ? body.imageUrl : existing.imageUrl,
      notes: body.notes !== undefined ? body.notes : existing.notes,
      variants: nextVariants,
      deliveryLogs: nextLogs,
      updatedAt: new Date().toISOString(),
    };

    db.orders[idx] = updated;
    appendActivity(
      db,
      session,
      body.activityAction || 'Modified Order',
      body.activityDetails ||
        `${updated.sku} · ${updated.product} (${updated.totalPcs} pcs)`
    );
    writeDB(db);

    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const db = readDB();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }
  const [removed] = db.orders.splice(idx, 1);
  appendActivity(
    db,
    session,
    'Deleted Order',
    `${removed.sku} · ${removed.product}`
  );
  writeDB(db);
  return NextResponse.json({ ok: true });
}
