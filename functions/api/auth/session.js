import {
  getSessionUser,
  handlePreflight,
  jsonResponse,
} from '../../_lib/security.js';

export function onRequestOptions({ request, env }) {
  return handlePreflight(request, env);
}

export async function onRequestGet({ request, env }) {
  const user = await getSessionUser(request, env);
  if (!user) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }
  return jsonResponse({ user }, 200, request, env);
}
