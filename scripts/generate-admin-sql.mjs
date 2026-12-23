#!/usr/bin/env node
// Generates a salted PBKDF2-SHA256 SQL INSERT for Cloudflare D1.
// Usage:
//   node scripts/generate-admin-sql.mjs "Admin" "admin@velvetbox.in" "YourStrongPassword"

import crypto from 'node:crypto';

const [, , name, email, password, role = 'Admin'] = process.argv;

if (!name || !email || !password) {
  console.error(
    'Usage: node scripts/generate-admin-sql.mjs "<Name>" "<Email>" "<Password>" [Admin|Employee]'
  );
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto
  .pbkdf2Sync(password, Buffer.from(salt, 'hex'), 100_000, 32, 'sha256')
  .toString('hex');
const id = `user-${crypto.randomUUID()}`;
const esc = (s) => s.replace(/'/g, "''");

console.log(
  `INSERT INTO users (id, name, email, role, photo_url, password_salt, password_hash) VALUES ('${esc(id)}', '${esc(name)}', '${esc(email.toLowerCase())}', '${role === 'Admin' ? 'Admin' : 'Employee'}', '', '${salt}', '${hash}');`
);
