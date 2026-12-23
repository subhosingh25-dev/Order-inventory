import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { appendActivity, readDB, writeDB } from '@/lib/store';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const query = (req.nextUrl.searchParams.get('query') || '')
    .trim()
    .toLowerCase();
  const db = readDB();
  const filtered = query
    ? db.activity.filter(
        (item) =>
          item.userName.toLowerCase().includes(query) ||
          item.userEmail.toLowerCase().includes(query) ||
          item.actionType.toLowerCase().includes(query) ||
          item.details.toLowerCase().includes(query)
      )
    : db.activity;
  return NextResponse.json({ activity: filtered });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      actionType?: string;
      details?: string;
    };
    const actionType = (body.actionType || '').trim().slice(0, 80);
    const details = (body.details || '').trim().slice(0, 500);
    if (!actionType) {
      return NextResponse.json(
        { error: 'actionType is required.' },
        { status: 400 }
      );
    }
    const db = readDB();
    const entry = appendActivity(db, session, actionType, details);
    writeDB(db);
    return NextResponse.json({ entry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
