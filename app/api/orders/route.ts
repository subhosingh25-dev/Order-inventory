import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { appendActivity, readDB, writeDB } from '@/lib/store';
import {
  summarizeOrderVariants,
  type OrderRecord,
  type OrderStatus,
  type OrderVariant,
} from '@/lib/types';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const statusFilter = req.nextUrl.searchParams.get('status');
  const db = readDB();
  const orders =
    statusFilter && statusFilter !== 'all'
      ? db.orders.filter(
          (o) => o.status.toLowerCase() === statusFilter.toLowerCase()
        )
      : db.orders;
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<OrderRecord>;
    const sku =
      (body.sku || '').trim() ||
      `ORD${Math.floor(1000 + Math.random() * 9000)}`;
    const product = (body.product || '').trim() || 'Silver Jewellery Design';
    const manufacturer =
      (body.manufacturer || '').trim() || 'Jaipur Silver Works';
    const metal = (body.metal || '').trim() || '925 Sterling Silver';
    const weightPerPc = Math.max(0, Number(body.weightPerPc) || 0);
    const orderDate =
      (body.orderDate || '').trim() || new Date().toISOString().slice(0, 10);
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl : '';
    const notes = typeof body.notes === 'string' ? body.notes : '';
    const actualTotalWeight =
      body.actualTotalWeight === null || body.actualTotalWeight === undefined
        ? null
        : Number(body.actualTotalWeight);
    const variants: OrderVariant[] = Array.isArray(body.variants)
      ? body.variants.map((v) => ({
          color: (v.color || 'Silver').trim(),
          size: (v.size || 'Standard').trim(),
          ordered: Math.max(0, Number(v.ordered) || 0),
          delivered: Math.max(0, Number(v.delivered) || 0),
          weightPp:
            v.weightPp !== undefined
              ? Math.max(0, Number(v.weightPp) || 0)
              : weightPerPc,
        }))
      : [];

    const summary = summarizeOrderVariants(variants, weightPerPc);
    const validStatuses: OrderStatus[] = [
      'Pending',
      'Ordered',
      'Partial Delivered',
      'Full Delivered',
    ];
    const status: OrderStatus =
      body.status && validStatuses.includes(body.status)
        ? body.status
        : 'Ordered';

    const newOrder: OrderRecord = {
      id: `ord-${crypto.randomUUID()}`,
      sku,
      product,
      status,
      manufacturer,
      metal,
      sizes: summary.sizesText || body.sizes || 'Standard',
      color: summary.colorsText || body.color || 'Silver',
      weightPerPc,
      totalPcs: summary.totalPcs,
      totalWeight: summary.totalWeight,
      actualTotalWeight:
        actualTotalWeight !== null && !Number.isNaN(actualTotalWeight)
          ? actualTotalWeight
          : null,
      deliveredPcs: summary.deliveredPcs,
      deliveredWeight: 0,
      orderDate,
      imageUrl,
      notes,
      variants,
      deliveryLogs: [],
      updatedAt: new Date().toISOString(),
    };

    const db = readDB();
    db.orders.unshift(newOrder);
    appendActivity(
      db,
      session,
      'Created Order',
      `${sku} · ${product} (${summary.totalPcs} pcs) for ${manufacturer}`
    );
    writeDB(db);

    return NextResponse.json({ order: newOrder }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
