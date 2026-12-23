import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { appendActivity, readDB, writeDB } from '@/lib/store';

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
  if (db.users.length <= 1) {
    return NextResponse.json(
      { error: 'At least one user profile is required.' },
      { status: 400 }
    );
  }
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }
  const [removed] = db.users.splice(idx, 1);
  appendActivity(
    db,
    session,
    'Removed User',
    `${removed.name} (${removed.email})`
  );
  writeDB(db);
  return NextResponse.json({ ok: true });
}
