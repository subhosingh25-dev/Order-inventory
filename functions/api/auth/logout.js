import {
  clearSessionCookie,
  getSessionUser,
  handlePreflight,
  jsonResponse,
  logServerActivity,
  verifyCsrfOrigin,
} from '../../_lib/security.js';

export function onRequestOptions({ request, env }) {
  return handlePreflight(request, env);
}

export async function onRequestPost({ request, env }) {
  if (!verifyCsrfOrigin(request, env)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403, request, env);
  }
  const user = await getSessionUser(request, env);
  if (user) {
    await logServerActivity(env, user, 'User Sign Out', `${user.name} signed out`);
  }
  return jsonResponse({ ok: true }, 200, request, env, {
    'Set-Cookie': clearSessionCookie(),
  });
}
