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

  const countRow = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM users').first();
  if (!countRow || Number(countRow.cnt) <= 1) {
    return jsonResponse(
      { error: 'At least one employee account must remain.' },
      400,
      request,
      env
    );
  }

  const target = await env.DB.prepare(
    'SELECT id, name, email FROM users WHERE id = ?1'
  )
    .bind(targetId)
    .first();

  if (!target) {
    return jsonResponse({ error: 'User not found.' }, 404, request, env);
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
