import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, hashPassword } from '@/lib/auth';
import { appendActivity, readDB, toPublicUser, writeDB } from '@/lib/store';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const db = readDB();
  const user = db.users.find((u) => u.id === id);
  if (!user) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      photoUrl?: string;
      isActive?: boolean;
      role?: 'Admin' | 'Employee';
    };

    const nextName =
      typeof body.name === 'string' && body.name.trim()
        ? body.name.trim()
        : user.name;
    const nextEmail =
      typeof body.email === 'string' && body.email.trim()
        ? body.email.trim().toLowerCase()
        : user.email;
    const nextPhoto =
      typeof body.photoUrl === 'string' ? body.photoUrl : user.photoUrl;
    const nextRole =
      body.role === 'Admin' || body.role === 'Employee' ? body.role : user.role;
    const prevActive = user.isActive !== false;
    const nextActive =
      typeof body.isActive === 'boolean' ? body.isActive : prevActive;

    if (
      nextEmail !== user.email.toLowerCase() &&
      db.users.some((u) => u.id !== id && u.email.toLowerCase() === nextEmail)
    ) {
      return NextResponse.json(
        { error: 'An employee with this email already exists.' },
        { status: 409 }
      );
    }

    if (!nextActive && prevActive) {
      const activeCount = db.users.filter((u) => u.isActive !== false).length;
      if (activeCount <= 1) {
        return NextResponse.json(
          { error: 'At least one active account must remain.' },
          { status: 400 }
        );
      }
    }

    let passwordChanged = false;
    if (typeof body.password === 'string' && body.password.length > 0) {
      if (body.password.length < 4) {
        return NextResponse.json(
          { error: 'Password must be at least 4 characters.' },
          { status: 400 }
        );
      }
      const { salt, hash } = hashPassword(body.password);
      user.passwordSalt = salt;
      user.passwordHash = hash;
      passwordChanged = true;
    }

    user.name = nextName;
    user.email = nextEmail;
    user.photoUrl = nextPhoto;
    user.role = nextRole;
    user.isActive = nextActive;

    let actionLabel = 'Updated User';
    let details = `${nextName} (${nextEmail})${passwordChanged ? ' · Password reset' : ''}`;
    if (typeof body.isActive === 'boolean' && nextActive !== prevActive) {
      actionLabel = nextActive ? 'Activated User' : 'Deactivated User';
      details = `${nextName} (${nextEmail})`;
    }
    appendActivity(db, session, actionLabel, details);
    writeDB(db);

    return NextResponse.json({ user: toPublicUser(user) });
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
  const target = db.users[idx];
  if (target.isActive !== false) {
    const activeCount = db.users.filter((u) => u.isActive !== false).length;
    if (activeCount <= 1) {
      return NextResponse.json(
        { error: 'At least one active account must remain.' },
        { status: 400 }
      );
    }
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
