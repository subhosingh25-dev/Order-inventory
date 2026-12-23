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

export async function onRequestPatch({ request, env, params }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }

  const actor = await getSessionUser(request, env);
  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  const mfrId = typeof params?.id === 'string' ? params.id.trim() : '';
  if (!mfrId) {
    return jsonResponse({ error: 'Manufacturer ID is required.' }, 400, request, env);
  }

  const existing = await env.DB.prepare('SELECT * FROM manufacturers WHERE id = ?1')
    .bind(mfrId)
    .first();
  if (!existing) {
    return jsonResponse({ error: 'Manufacturer not found.' }, 404, request, env);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400, request, env);
  }

  const name =
    typeof body?.name === 'string' && body.name.trim()
      ? body.name.trim().slice(0, 120)
      : existing.name;
  const phone =
    typeof body?.phone === 'string' && body.phone.trim()
      ? body.phone.trim().slice(0, 40)
      : existing.phone;
  const location =
    typeof body?.location === 'string'
      ? body.location.trim().slice(0, 120)
      : existing.location || '';
  const specialty =
    typeof body?.specialty === 'string'
      ? body.specialty.trim().slice(0, 200)
      : existing.specialty || '';

  if (name.toLowerCase() !== existing.name.toLowerCase()) {
    const conflict = await env.DB.prepare(
      'SELECT id FROM manufacturers WHERE LOWER(name) = LOWER(?1) AND id != ?2'
    )
      .bind(name, mfrId)
      .first();
    if (conflict) {
      return jsonResponse(
        { error: 'A manufacturer with this name already exists.' },
        409,
        request,
        env
      );
    }
  }

  await env.DB.prepare(
    'UPDATE manufacturers SET name = ?1, phone = ?2, location = ?3, specialty = ?4 WHERE id = ?5'
  )
    .bind(name, phone, location, specialty, mfrId)
    .run();

  await logServerActivity(
    env,
    actor,
    'Modified Manufacturer',
    `${name}${location ? ` (${location})` : ''}`
  );

  const updated = await env.DB.prepare(
    'SELECT id, name, phone, location, specialty, created_at FROM manufacturers WHERE id = ?1'
  )
    .bind(mfrId)
    .first();

  return jsonResponse({ manufacturer: updated }, 200, request, env);
}

export async function onRequestDelete({ request, env, params }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }

  const actor = await getSessionUser(request, env);
  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  const mfrId = typeof params?.id === 'string' ? params.id.trim() : '';
  if (!mfrId) {
    return jsonResponse({ error: 'Manufacturer ID is required.' }, 400, request, env);
  }

  const countRow = await env.DB.prepare(
    'SELECT COUNT(*) AS cnt FROM manufacturers'
  ).first();
  if (!countRow || Number(countRow.cnt) <= 1) {
    return jsonResponse(
      { error: 'At least one manufacturer is required.' },
      400,
      request,
      env
    );
  }

  const existing = await env.DB.prepare(
    'SELECT id, name FROM manufacturers WHERE id = ?1'
  )
    .bind(mfrId)
    .first();
  if (!existing) {
    return jsonResponse({ error: 'Manufacturer not found.' }, 404, request, env);
  }

  await env.DB.prepare('DELETE FROM manufacturers WHERE id = ?1')
    .bind(mfrId)
    .run();
  await logServerActivity(env, actor, 'Removed Manufacturer', existing.name);

  return jsonResponse({ ok: true, id: mfrId }, 200, request, env);
}
