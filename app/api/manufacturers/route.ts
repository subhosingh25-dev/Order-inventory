import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { appendActivity, readDB, writeDB } from '@/lib/store';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const db = readDB();
  return NextResponse.json({ manufacturers: db.manufacturers });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      location?: string;
      specialty?: string;
    };
    const name = (body.name || '').trim();
    const phone = (body.phone || '').trim();
    const location = (body.location || '').trim();
    const specialty = (body.specialty || '').trim();

    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Manufacturer name and WhatsApp number are required.' },
        { status: 400 }
      );
    }

    const db = readDB();
    const created = {
      id: `mfr-${crypto.randomUUID()}`,
      name,
      phone,
      location,
      specialty,
    };
    db.manufacturers.push(created);
    appendActivity(
      db,
      session,
      'Added Manufacturer',
      `${name}${location ? ` (${location})` : ''}`
    );
    writeDB(db);
    return NextResponse.json({ manufacturer: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
