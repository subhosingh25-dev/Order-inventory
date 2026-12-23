// Shared security, Web Crypto PBKDF2-SHA256, HMAC-SHA256 session cookie,
// strict production-origin CORS, and server-side audit logging helpers
// for Cloudflare Pages Functions.

const SESSION_COOKIE_NAME = 'vb_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const PBKDF2_ITERATIONS = 100_000;

function bytesToHex(bytes) {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex) {
  if (!hex || typeof hex !== 'string' || hex.length % 2 !== 0) {
    return new Uint8Array(0);
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function base64UrlEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(b64) {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function constantTimeEqual(aBytes, bBytes) {
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

export async function hashPassword(password, saltHex) {
  const saltBytes = saltHex
    ? hexToBytes(saltHex)
    : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return {
    salt: bytesToHex(saltBytes),
    hash: bytesToHex(derivedBits),
  };
}

export async function verifyPassword(password, storedSaltHex, storedHashHex) {
  if (
    typeof password !== 'string' ||
    !storedSaltHex ||
    !storedHashHex
  ) {
    return false;
  }
  const { hash } = await hashPassword(password, storedSaltHex);
  return constantTimeEqual(hexToBytes(hash), hexToBytes(storedHashHex));
}

async function importHmacKey(secret, hashAlgo = 'SHA-256') {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: hashAlgo },
    false,
    ['sign']
  );
}

async function hmacSha256Hex(secret, message) {
  const key = await importHmacKey(secret, 'SHA-256');
  const sig = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(message)
  );
  return bytesToHex(sig);
}

export async function hmacSha1Hex(secret, message) {
  const key = await importHmacKey(secret, 'SHA-1');
  const sig = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(message)
  );
  return bytesToHex(sig);
}

function getCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  const pairs = header.split(';');
  for (const part of pairs) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return null;
}

export function getAllowedOrigin(request, env) {
  const configured = (env && env.ALLOWED_ORIGIN ? env.ALLOWED_ORIGIN : '').trim();
  const reqOrigin = request.headers.get('Origin') || '';
  if (configured) {
    return configured.replace(/\/$/, '');
  }
  // Same-origin fallback if ALLOWED_ORIGIN is not yet configured in preview
  try {
    return new URL(request.url).origin;
  } catch {
    return reqOrigin;
  }
}

export function buildCorsHeaders(request, env) {
  const allowedOrigin = getAllowedOrigin(request, env);
  const reqOrigin = request.headers.get('Origin') || '';
  const headers = {
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Requested-With',
    'Access-Control-Allow-Credentials': 'true',
  };
  if (reqOrigin && allowedOrigin && reqOrigin === allowedOrigin) {
    headers['Access-Control-Allow-Origin'] = allowedOrigin;
  }
  return headers;
}

export function handlePreflight(request, env) {
  const reqOrigin = request.headers.get('Origin') || '';
  const allowedOrigin = getAllowedOrigin(request, env);
  if (reqOrigin && allowedOrigin && reqOrigin !== allowedOrigin) {
    return new Response(JSON.stringify({ error: 'Origin not allowed.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(request, env),
  });
}

export function verifyCsrfOrigin(request, env) {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }
  const reqOrigin = request.headers.get('Origin');
  if (!reqOrigin) {
    // Allow non-browser same-origin clients that send X-Requested-With
    return Boolean(request.headers.get('X-Requested-With'));
  }
  const allowed = getAllowedOrigin(request, env);
  return reqOrigin === allowed;
}

export function jsonResponse(data, status, request, env, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...buildCorsHeaders(request, env),
      ...extraHeaders,
    },
  });
}

export async function createSessionCookie(env, user) {
  if (!env || !env.SESSION_SECRET || env.SESSION_SECRET.length < 16) {
    throw new Error('SESSION_SECRET environment variable must be configured.');
  }
  const payload = {
    sub: user.id,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = await hmacSha256Hex(env.SESSION_SECRET, encoded);
  const token = `${encoded}.${sig}`;
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_SECONDS}`;
}

export function clearSessionCookie() {
  return `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;
}

export async function getSessionUser(request, env) {
  if (!env || !env.SESSION_SECRET || !env.DB) return null;
  const raw = getCookie(request, SESSION_COOKIE_NAME);
  if (!raw) return null;
  const parts = raw.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = await hmacSha256Hex(env.SESSION_SECRET, encoded);
  if (!constantTimeEqual(hexToBytes(sig), hexToBytes(expectedSig))) {
    return null;
  }

  let payload;
  try {
    payload = JSON.parse(base64UrlDecode(encoded));
  } catch {
    return null;
  }
  if (!payload || !payload.sub || !payload.exp) return null;
  if (payload.exp < Math.floor(Date.now() / 1000)) return null;

  // Always hydrate authoritative user state from D1 using parameterized bind()
  const row = await env.DB.prepare(
    'SELECT id, name, email, role, photo_url, is_active, created_at FROM users WHERE id = ?1'
  )
    .bind(payload.sub)
    .first();
  if (!row || Number(row.is_active) === 0) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    photo_url: row.photo_url || '',
    is_active: Number(row.is_active) !== 0,
    created_at: row.created_at,
  };
}

export function sanitizeUrl(value) {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return '';
  }
  return '';
}

export async function logServerActivity(env, actor, actionType, details) {
  if (!env || !env.DB || !actor) return null;
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  const id = `act-${crypto.randomUUID()}`;
  const safeAction = String(actionType || '').trim().slice(0, 80);
  const safeDetails = String(details || '').trim().slice(0, 500);
  const createdAt = now.toISOString();

  await env.DB.prepare(
    `INSERT INTO activity_log
      (id, user_id, user_name, user_email, user_photo, action_type, details, date_str, time_str, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
  )
    .bind(
      id,
      actor.id,
      actor.name,
      actor.email,
      actor.photo_url || '',
      safeAction,
      safeDetails,
      dateStr,
      timeStr,
      createdAt
    )
    .run();

  return {
    id,
    user_id: actor.id,
    user_name: actor.name,
    user_email: actor.email,
    user_photo: actor.photo_url || '',
    action_type: safeAction,
    details: safeDetails,
    date_str: dateStr,
    time_str: timeStr,
    created_at: createdAt,
  };
}
