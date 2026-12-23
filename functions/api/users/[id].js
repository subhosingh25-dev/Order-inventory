import {
  getSessionUser,
  handlePreflight,
  hashPassword,
  jsonResponse,
  logServerActivity,
  sanitizeUrl,
  verifyCsrfOrigin,
} from '../../_lib/security.js';

export function onRequestOptions({ request, env }) {
  return handlePreflight(request, env);
}

export async function onRequestPatch({ request, env, params }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }

  const actor = await getSessionUser(request, env);
  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  const targetId = typeof params?.id === 'string' ? params.id.trim() : '';
  if (!targetId) {
    return jsonResponse({ error: 'User ID is required.' }, 400, request, env);
  }

  const existing = await env.DB.prepare(
    'SELECT id, name, email, role, photo_url, password_salt, password_hash, is_active, created_at FROM users WHERE id = ?1'
  )
    .bind(targetId)
    .first();

  if (!existing) {
    return jsonResponse({ error: 'User not found.' }, 404, request, env);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400, request, env);
  }

  const nextName =
    typeof body?.name === 'string' && body.name.trim()
      ? body.name.trim().slice(0, 100)
      : existing.name;
  const nextEmail =
    typeof body?.email === 'string' && body.email.trim()
      ? body.email.trim().toLowerCase()
      : existing.email;
  const nextRole =
    body?.role === 'Admin' || body?.role === 'Employee' ? body.role : existing.role;
  const nextPhoto =
    body?.photo_url !== undefined
      ? sanitizeUrl(body.photo_url)
      : existing.photo_url || '';
  const nextActive =
    typeof body?.is_active === 'boolean'
      ? body.is_active
        ? 1
        : 0
      : Number(existing.is_active) !== 0
        ? 1
        : 0;

  if (!nextName) {
    return jsonResponse({ error: 'Valid employee name is required.' }, 400, request, env);
  }
  if (!nextEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
    return jsonResponse({ error: 'Valid email address is required.' }, 400, request, env);
  }

  if (nextEmail !== existing.email.toLowerCase()) {
    const conflict = await env.DB.prepare(
      'SELECT id FROM users WHERE LOWER(email) = ?1 AND id != ?2'
    )
      .bind(nextEmail, targetId)
      .first();
    if (conflict) {
      return jsonResponse(
        { error: 'An employee with this email already exists.' },
        409,
        request,
        env
      );
    }
  }

  // Prevent locking out the last active account
  if (nextActive === 0 && Number(existing.is_active) !== 0) {
    const activeCount = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM users WHERE is_active = 1'
    ).first();
    if (!activeCount || Number(activeCount.cnt) <= 1) {
      return jsonResponse(
        { error: 'At least one active account must remain.' },
        400,
        request,
        env
      );
    }
  }

  let nextSalt = existing.password_salt;
  let nextHash = existing.password_hash;
  let passwordChanged = false;
  if (typeof body?.password === 'string' && body.password.length > 0) {
    if (body.password.length < 4) {
      return jsonResponse(
        { error: 'Password must be at least 4 characters.' },
        400,
        request,
        env
      );
    }
    const derived = await hashPassword(body.password);
    nextSalt = derived.salt;
    nextHash = derived.hash;
    passwordChanged = true;
  }

  await env.DB.prepare(
    `UPDATE users SET
      name = ?1, email = ?2, role = ?3, photo_url = ?4,
      password_salt = ?5, password_hash = ?6, is_active = ?7
     WHERE id = ?8`
  )
    .bind(
      nextName,
      nextEmail,
      nextRole,
      nextPhoto,
      nextSalt,
      nextHash,
      nextActive,
      targetId
    )
    .run();

  let actionLabel = 'Updated User';
  let details = `${nextName} (${nextEmail})${passwordChanged ? ' · Password reset' : ''}`;
  if (typeof body?.is_active === 'boolean' && nextActive !== Number(existing.is_active)) {
    actionLabel = nextActive === 1 ? 'Activated User' : 'Deactivated User';
    details = `${nextName} (${nextEmail})`;
  }
  await logServerActivity(env, actor, actionLabel, details);

  return jsonResponse(
    {
      user: {
        id: targetId,
        name: nextName,
        email: nextEmail,
        role: nextRole,
        photo_url: nextPhoto,
        is_active: nextActive === 1,
        created_at: existing.created_at,
      },
    },
    200,
    request,
    env
  );
}

export async function onRequestDelete({ request, env, params }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }

  const actor = await getSessionUser(request, env);
  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  const targetId = typeof params?.id === 'string' ? params.id.trim() : '';
  if (!targetId) {
    return jsonResponse({ error: 'User ID is required.' }, 400, request, env);
  }

  const target = await env.DB.prepare(
    'SELECT id, name, email, is_active FROM users WHERE id = ?1'
  )
    .bind(targetId)
    .first();

  if (!target) {
    return jsonResponse({ error: 'User not found.' }, 404, request, env);
  }

  const countRow = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM users').first();
  if (!countRow || Number(countRow.cnt) <= 1) {
    return jsonResponse(
      { error: 'At least one employee account must remain.' },
      400,
      request,
      env
    );
  }

  if (Number(target.is_active) !== 0) {
    const activeCount = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM users WHERE is_active = 1'
    ).first();
    if (!activeCount || Number(activeCount.cnt) <= 1) {
      return jsonResponse(
        { error: 'At least one active account must remain.' },
        400,
        request,
        env
      );
    }
  }

  await env.DB.prepare('DELETE FROM users WHERE id = ?1').bind(targetId).run();
  await logServerActivity(
    env,
    actor,
    'Removed User',
    `${target.name} (${target.email})`
  );

  return jsonResponse({ ok: true, id: targetId }, 200, request, env);
}
