import {
  getSessionUser,
  handlePreflight,
  jsonResponse,
  logServerActivity,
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
    'SELECT id, name, phone, location, specialty, created_at FROM manufacturers ORDER BY created_at ASC'
  ).all();

  return jsonResponse({ manufacturers: results || [] }, 200, request, env);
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

  const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 120) : '';
  const phone = typeof body?.phone === 'string' ? body.phone.trim().slice(0, 40) : '';
  const location =
    typeof body?.location === 'string' ? body.location.trim().slice(0, 120) : '';
  const specialty =
    typeof body?.specialty === 'string' ? body.specialty.trim().slice(0, 200) : '';

  if (!name || !phone) {
    return jsonResponse(
      { error: 'Manufacturer name and WhatsApp number are required.' },
      400,
      request,
      env
    );
  }

  const existing = await env.DB.prepare(
    'SELECT id FROM manufacturers WHERE LOWER(name) = LOWER(?1)'
  )
    .bind(name)
    .first();
  if (existing) {
    return jsonResponse(
      { error: 'A manufacturer with this name already exists.' },
      409,
      request,
      env
    );
  }

  const id = `mfr-${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO manufacturers (id, name, phone, location, specialty, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
  )
    .bind(id, name, phone, location, specialty, createdAt)
    .run();

  await logServerActivity(
    env,
    actor,
    'Added Manufacturer',
    `${name}${location ? ` (${location})` : ''}`
  );

  return jsonResponse(
    {
      manufacturer: {
        id,
        name,
        phone,
        location,
        specialty,
        created_at: createdAt,
      },
    },
    201,
    request,
    env
  );
}
