import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, hashPassword } from '@/lib/auth';
import { appendActivity, readDB, toPublicUser, writeDB } from '@/lib/store';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const db = readDB();
  return NextResponse.json({ users: db.users.map(toPublicUser) });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      photoUrl?: string;
    };
    const name = (body.name || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    const photoUrl = typeof body.photoUrl === 'string' ? body.photoUrl : '';

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required.' },
        { status: 400 }
      );
    }
    if (password.length < 4) {
      return NextResponse.json(
        { error: 'Password must be at least 4 characters.' },
        { status: 400 }
      );
    }

    const db = readDB();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json(
        { error: 'An employee with this email already exists.' },
        { status: 409 }
      );
    }

    const { salt, hash } = hashPassword(password);
    const created = {
      id: `user-${crypto.randomUUID()}`,
      name,
      email,
      role: 'Employee' as const,
      photoUrl,
      passwordSalt: salt,
      passwordHash: hash,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    db.users.push(created);
    appendActivity(db, session, 'Created User', `${name} (${email})`);
    writeDB(db);

    return NextResponse.json({ user: toPublicUser(created) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
