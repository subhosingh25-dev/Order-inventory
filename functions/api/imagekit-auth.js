import {
  getSessionUser,
  handlePreflight,
  hmacSha1Hex,
  jsonResponse,
} from '../_lib/security.js';

export function onRequestOptions({ request, env }) {
  return handlePreflight(request, env);
}

// Returns short-lived { token, expire, signature } for direct-to-ImageKit uploads.
// IMAGEKIT_PRIVATE_KEY is read strictly from Cloudflare Pages secret env vars and
// NEVER leaves the server or appears in HTML/client JS.
export async function onRequestGet({ request, env }) {
  const user = await getSessionUser(request, env);
  if (!user) {
    return jsonResponse({ error: 'Unauthorized' }, 401, request, env);
  }

  const privateKey = env && env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    return jsonResponse(
      { error: 'ImageKit signing key is not configured on the server.' },
      500,
      request,
      env
    );
  }

  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 60 * 10; // 10 minutes
  const signature = await hmacSha1Hex(privateKey, `${token}${expire}`);

  return jsonResponse(
    {
      token,
      expire,
      signature,
      publicKey: env.IMAGEKIT_PUBLIC_KEY || '',
      urlEndpoint: env.IMAGEKIT_URL_ENDPOINT || '',
    },
    200,
    request,
    env
  );
}
