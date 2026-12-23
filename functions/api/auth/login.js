import {
  createSessionCookie,
  handlePreflight,
  jsonResponse,
  logServerActivity,
  verifyCsrfOrigin,
  verifyPassword,
} from '../../_lib/security.js';

export function onRequestOptions({ request, env }) {
  return handlePreflight(request, env);
}

export async function onRequestPost({ request, env }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400, request, env);
  }

  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password) {
    return jsonResponse(
      { error: 'Email and password are required.' },
      400,
      request,
      env
    );
  }

  const row = await env.DB.prepare(
    'SELECT id, name, email, role, photo_url, password_salt, password_hash, is_active, created_at FROM users WHERE lower(email) = ?1'
  )
    .bind(email)
    .first();

  if (!row) {
    return jsonResponse({ error: 'Invalid email or password.' }, 401, request, env);
  }

  const valid = await verifyPassword(password, row.password_salt, row.password_hash);
  if (!valid) {
    return jsonResponse({ error: 'Invalid email or password.' }, 401, request, env);
  }

  if (Number(row.is_active) === 0) {
    return jsonResponse(
      { error: 'This account is deactivated. Contact Admin to reactivate.' },
      403,
      request,
      env
    );
  }

  const publicUser = {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    photo_url: row.photo_url || '',
    is_active: true,
    created_at: row.created_at,
  };

  let setCookie;
  try {
    setCookie = await createSessionCookie(env, publicUser);
  } catch {
    return jsonResponse(
      { error: 'Server authentication is not configured.' },
      500,
      request,
      env
    );
  }

  await logServerActivity(
    env,
    publicUser,
    'User Login',
    `Signed in as ${publicUser.name} (${publicUser.email})`
  );

  return jsonResponse({ user: publicUser }, 200, request, env, {
    'Set-Cookie': setCookie,
  });
}
