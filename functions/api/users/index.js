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

export async function onRequestGet({ request, env }) {
  const actor = await getSessionUser(request, env);
  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  const { results } = await env.DB.prepare(
    'SELECT id, name, email, role, photo_url, created_at FROM users ORDER BY created_at ASC'
  ).all();

  return jsonResponse({ users: results || [] }, 200, request, env);
}

export async function onRequestPost({ request, env }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }

  const actor = await getSessionUser(request, env);
  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400, request, env);
  }

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const rawPhoto =
    typeof body?.photo_url === 'string'
      ? body.photo_url
      : typeof body?.photo === 'string'
        ? body.photo
        : '';
  const photoUrl = sanitizeUrl(rawPhoto);
  const role = body?.role === 'Admin' ? 'Admin' : 'Employee';

  if (!name || name.length > 100) {
    return jsonResponse({ error: 'Valid employee name is required.' }, 400, request, env);
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ error: 'Valid email address is required.' }, 400, request, env);
  }
  if (!password || password.length < 4) {
    return jsonResponse(
      { error: 'Password must be at least 4 characters.' },
      400,
      request,
      env
    );
  }

  const existing = await env.DB.prepare(
    'SELECT id FROM users WHERE LOWER(email) = ?1'
  )
    .bind(email)
    .first();

  if (existing) {
    return jsonResponse(
      { error: 'An employee with this email already exists.' },
      409,
      request,
      env
    );
  }

  const { salt, hash } = await hashPassword(password);
  const id = `user-${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO users (id, name, email, role, photo_url, password_salt, password_hash, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
  )
    .bind(id, name, email, role, photoUrl, salt, hash, createdAt)
    .run();

  await logServerActivity(env, actor, 'Created User', `${name} (${email})`);

  return jsonResponse(
    {
      user: {
        id,
        name,
        email,
        role,
        photo_url: photoUrl,
        created_at: createdAt,
      },
    },
    201,
    request,
    env
  );
}
