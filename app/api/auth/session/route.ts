import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { readDB, toPublicUser } from '@/lib/store';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const db = readDB();
  const freshUser = db.users.find((u) => u.id === session.id);
  if (!freshUser || freshUser.isActive === false) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ user: toPublicUser(freshUser) });
}
