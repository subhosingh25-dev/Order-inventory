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

  const url = new URL(request.url);
  const query = (url.searchParams.get('query') || '').trim().toLowerCase();

  let stmt;
  if (query) {
    const likePattern = `%${query}%`;
    stmt = env.DB.prepare(
      `SELECT id, user_id, user_name, user_email, user_photo, action_type, details, date_str, time_str, created_at
       FROM activity_log
       WHERE LOWER(user_name) LIKE ?1
          OR LOWER(user_email) LIKE ?1
          OR LOWER(action_type) LIKE ?1
          OR LOWER(details) LIKE ?1
       ORDER BY created_at DESC
       LIMIT 200`
    ).bind(likePattern);
  } else {
    stmt = env.DB.prepare(
      `SELECT id, user_id, user_name, user_email, user_photo, action_type, details, date_str, time_str, created_at
       FROM activity_log
       ORDER BY created_at DESC
       LIMIT 200`
    );
  }

  const { results } = await stmt.all();
  return jsonResponse({ activities: results || [] }, 200, request, env);
}

export async function onRequestPost({ request, env }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }

  // Never trust client-supplied user ID or timestamp — always derive from session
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

  const actionType =
    typeof body?.action_type === 'string' && body.action_type.trim()
      ? body.action_type.trim()
      : typeof body?.actionType === 'string' && body.actionType.trim()
        ? body.actionType.trim()
        : '';
  const details = typeof body?.details === 'string' ? body.details.trim() : '';

  if (!actionType) {
    return jsonResponse({ error: 'action_type is required.' }, 400, request, env);
  }

  const entry = await logServerActivity(env, actor, actionType, details);
  return jsonResponse({ activity: entry }, 201, request, env);
}
