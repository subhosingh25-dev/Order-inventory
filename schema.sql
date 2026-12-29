-- Cloudflare D1 (SQLite) Schema for The Velvet Box — Order Manifest
-- Bind this D1 database to your Cloudflare Pages project as binding name: DB
-- Apply with: wrangler d1 execute velvet-box-db --remote --file=./schema.sql

PRAGMA foreign_keys = ON;

-- 1. Employee Users (passwords stored strictly as salted PBKDF2-SHA256 hashes)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'Employee' CHECK (role IN ('Admin', 'Employee')),
  photo_url TEXT NOT NULL DEFAULT '',
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 2. Manufacturers / Karigar Hub
CREATE TABLE IF NOT EXISTS manufacturers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  specialty TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 3. Jewellery Reorders
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_code TEXT NOT NULL DEFAULT '',
  order_name TEXT NOT NULL DEFAULT '',
  sku TEXT NOT NULL UNIQUE,
  product TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Ordered'
    CHECK (status IN ('Pending', 'Ordered', 'Partial Delivered', 'Full Delivered')),
  manufacturer TEXT NOT NULL,
  metal TEXT NOT NULL DEFAULT '925 Sterling Silver',
  sizes TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '',
  weight_per_pc REAL NOT NULL DEFAULT 0,
  total_pcs INTEGER NOT NULL DEFAULT 0,
  total_weight REAL NOT NULL DEFAULT 0,
  actual_total_weight REAL,
  delivered_pcs INTEGER NOT NULL DEFAULT 0,
  delivered_weight REAL NOT NULL DEFAULT 0,
  order_date TEXT NOT NULL,
  deadline_date TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  images_json TEXT NOT NULL DEFAULT '[]',
  notes TEXT NOT NULL DEFAULT '',
  variants_json TEXT NOT NULL DEFAULT '[]',
  products_json TEXT NOT NULL DEFAULT '[]',
  delivery_logs_json TEXT NOT NULL DEFAULT '[]',
  audit_history_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_manufacturer ON orders(manufacturer);
CREATE INDEX IF NOT EXISTS idx_orders_updated_at ON orders(updated_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_order_code ON orders(order_code) WHERE order_code != '';

-- 4. Server-Authored Audit Activity Log
CREATE TABLE IF NOT EXISTS activity_log (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_email TEXT NOT NULL,
  user_photo TEXT NOT NULL DEFAULT '',
  action_type TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  date_str TEXT NOT NULL,
  time_str TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_activity_created_at ON activity_log(created_at DESC);

-- Seed: Default Manufacturers (Karigar Hub)
INSERT OR IGNORE INTO manufacturers (id, name, phone, location, specialty) VALUES
  ('mfr-jaipur', 'Jaipur Silver Works', '+91 98290 44120', 'Johari Bazar, Jaipur', 'Bangles, kadas, and snake chains · 925 hallmarked'),
  ('mfr-zaveri', 'Zaveri Craft Studio', '+91 98204 77315', 'Zaveri Bazaar, Mumbai', 'Heavy Cuban links and men''s bracelets · 925 hallmarked'),
  ('mfr-kothari', 'Kothari Silversmiths', '+91 94140 81902', 'Soni Bazar, Rajkot', 'Signet rings, anklets, and custom castings'),
  ('mfr-mehta', 'Mehta Artisan Guild', '+91 98112 63048', 'Karol Bagh, New Delhi', 'Sculpted hoops and lightweight ear cuffs · Rhodium finish');

-- Seed: Sample Orders matching code.html
INSERT OR IGNORE INTO orders (
  id, sku, product, status, manufacturer, metal, sizes, color,
  weight_per_pc, total_pcs, total_weight, actual_total_weight,
  delivered_pcs, delivered_weight, order_date, deadline_date, image_url, images_json, notes,
  variants_json, delivery_logs_json, audit_history_json
) VALUES
  (
    'ord-sh5255o', 'SH5255O', 'Pola Bangle', 'Full Delivered', 'Jaipur Silver Works',
    '925 Sterling Silver', '30, 32, 34', 'Silver',
    3.5, 355, 1242.5, 1246.7, 355, 1246.7, '2026-12-01', '2026-12-12', '', '[]',
    '925 hallmarked Pola bangle with coral enamel inlay.',
    '[{"color":"Silver","size":"30","ordered":120,"delivered":120,"weightPp":3.5},{"color":"Silver","size":"32","ordered":120,"delivered":120,"weightPp":3.5},{"color":"Silver","size":"34","ordered":115,"delivered":115,"weightPp":3.5}]',
    '[{"id":"del-1","date":"2026-12-06","pcs":200,"weight":702.4,"bill":"jaipur_challan_214.pdf","note":"Batch 1 · Silver sizes 30 & 32"},{"id":"del-2","date":"2026-12-10","pcs":155,"weight":544.3,"bill":"jaipur_bill_229.jpg","note":"Batch 2 · Silver size 34 final"}]',
    '[]'
  ),
  (
    'ord-cb8841s', 'CB8841S', 'Cuban Link Bracelet', 'Ordered', 'Zaveri Craft Studio',
    '925 Sterling Silver', '7.5 in, 8 in, 8.5 in', 'Rhodium',
    12.0, 120, 1440.0, NULL, 0, 0, '2026-12-14', '2026-12-28', '', '[]',
    'Mirror rhodium polish with heavy lobster clasp.',
    '[{"color":"Rhodium","size":"7.5 in","ordered":40,"delivered":0,"weightPp":12},{"color":"Rhodium","size":"8 in","ordered":40,"delivered":0,"weightPp":12},{"color":"Rhodium","size":"8.5 in","ordered":40,"delivered":0,"weightPp":12}]',
    '[]',
    '[]'
  ),
  (
    'ord-rg1092v', 'RG1092V', 'Oval Signet Ring', 'Partial Delivered', 'Kothari Silversmiths',
    '925 Sterling Silver', '8, 9, 10', 'Oxidised',
    4.8, 180, 864.0, NULL, 120, 574.2, '2026-12-11', '2026-12-22', '', '[]',
    'Antique brushed oxidised finish, 925 stamp inside band.',
    '[{"color":"Oxidised","size":"8","ordered":60,"delivered":60,"weightPp":4.8},{"color":"Oxidised","size":"9","ordered":60,"delivered":60,"weightPp":4.8},{"color":"Oxidised","size":"10","ordered":60,"delivered":0,"weightPp":4.8}]',
    '[{"id":"del-3","date":"2026-12-15","pcs":120,"weight":574.2,"bill":"kothari_inv_108.pdf","note":"Batch 1 · Oxidised sizes 8 & 9"}]',
    '[]'
  ),
  (
    'ord-er4410m', 'ER4410M', 'Sculpted Hoop Earrings', 'Pending', 'Mehta Artisan Guild',
    '925 Sterling Silver', '18 mm, 22 mm', 'Rose Gold',
    2.8, 240, 672.0, NULL, 0, 0, '2026-12-17', '2026-12-20', '', '[]',
    'Hollow lightweight sculpted hoops with hinge click lock.',
    '[{"color":"Rose Gold","size":"18 mm","ordered":120,"delivered":0,"weightPp":2.8},{"color":"Rose Gold","size":"22 mm","ordered":120,"delivered":0,"weightPp":2.8}]',
    '[]',
    '[]'
  ),
  (
    'ord-nk2075r', 'NK2075R', 'Herringbone Snake Chain', 'Ordered', 'Jaipur Silver Works',
    '925 Sterling Silver', '16 in, 18 in, 20 in', 'Gold Plated',
    15.0, 90, 1350.0, NULL, 0, 0, '2026-12-15', '2026-12-26', '', '[]',
    '18k gold vermeil micron plating on flat herringbone chain.',
    '[{"color":"Gold Plated","size":"16 in","ordered":30,"delivered":0,"weightPp":15},{"color":"Gold Plated","size":"18 in","ordered":30,"delivered":0,"weightPp":15},{"color":"Gold Plated","size":"20 in","ordered":30,"delivered":0,"weightPp":15}]',
    '[]',
    '[]'
  );

-- Seed your first Admin user using scripts/generate-admin-sql.mjs so no plaintext
-- password is ever committed to GitHub:
--   node scripts/generate-admin-sql.mjs "Admin" "admin@velvetbox.in" "YOUR_STRONG_PASSWORD"
-- Then run the printed INSERT statement via:
--   wrangler d1 execute velvet-box-db --remote --command "<SQL>"
