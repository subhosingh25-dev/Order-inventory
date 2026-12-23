import { NextRequest, NextResponse } from 'next/server';
import {
  createSessionToken,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from '@/lib/auth';
import { appendActivity, readDB, toPublicUser, writeDB } from '@/lib/store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const db = readDB();
    const matched = db.users.find((u) => u.email.toLowerCase() === email);
    if (
      !matched ||
      !verifyPassword(password, matched.passwordSalt, matched.passwordHash)
    ) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (matched.isActive === false) {
      return NextResponse.json(
        { error: 'This account is deactivated. Contact Admin to reactivate.' },
        { status: 403 }
      );
    }

    const publicUser = toPublicUser(matched);
    appendActivity(
      db,
      publicUser,
      'User Login',
      `Signed in as ${publicUser.name} (${publicUser.email})`
    );
    writeDB(db);

    const token = createSessionToken(publicUser);
    const res = NextResponse.json({ user: publicUser });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(req));
    return res;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
