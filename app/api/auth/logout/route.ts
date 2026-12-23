import { NextRequest, NextResponse } from 'next/server';
import {
  getSessionCookieOptions,
  getSessionFromRequest,
  SESSION_COOKIE_NAME,
} from '@/lib/auth';
import { appendActivity, readDB, writeDB } from '@/lib/store';

export async function POST(req: NextRequest) {
  const actor = getSessionFromRequest(req);
  if (actor) {
    const db = readDB();
    appendActivity(db, actor, 'User Sign Out', `${actor.name} signed out`);
    writeDB(db);
  }
  const res = NextResponse.json({ ok: true });
  const opts = getSessionCookieOptions(req);
  res.cookies.set(SESSION_COOKIE_NAME, '', { ...opts, maxAge: 0 });
  return res;
}
