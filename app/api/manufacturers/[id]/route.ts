import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { appendActivity, readDB, writeDB } from '@/lib/store';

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
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      location?: string;
      specialty?: string;
    };
    const db = readDB();
    const idx = db.manufacturers.findIndex((m) => m.id === id);
    if (idx === -1) {
      return NextResponse.json(
        { error: 'Manufacturer not found.' },
        { status: 404 }
      );
    }
    const existing = db.manufacturers[idx];
    const name =
      body.name !== undefined ? body.name.trim() || existing.name : existing.name;
    const phone =
      body.phone !== undefined
        ? body.phone.trim() || existing.phone
        : existing.phone;
    const location =
      body.location !== undefined ? body.location.trim() : existing.location;
    const specialty =
      body.specialty !== undefined ? body.specialty.trim() : existing.specialty;

    db.manufacturers[idx] = { id, name, phone, location, specialty };
    appendActivity(
      db,
      session,
      'Modified Manufacturer',
      `${name}${location ? ` (${location})` : ''}`
    );
    writeDB(db);
    return NextResponse.json({ manufacturer: db.manufacturers[idx] });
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
  if (db.manufacturers.length <= 1) {
    return NextResponse.json(
      { error: 'At least one manufacturer is required.' },
      { status: 400 }
    );
  }
  const idx = db.manufacturers.findIndex((m) => m.id === id);
  if (idx === -1) {
    return NextResponse.json(
      { error: 'Manufacturer not found.' },
      { status: 404 }
    );
  }
  const [removed] = db.manufacturers.splice(idx, 1);
  appendActivity(db, session, 'Removed Manufacturer', removed.name);
  writeDB(db);
  return NextResponse.json({ ok: true });
}
