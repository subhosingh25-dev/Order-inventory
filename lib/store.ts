import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { hashPassword } from './auth';
import type {
  ActivityLogRecord,
  ManufacturerRecord,
  OrderRecord,
  PublicUser,
} from './types';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Employee';
  photoUrl: string;
  passwordSalt: string;
  passwordHash: string;
  isActive?: boolean;
  createdAt: string;
}

export interface DatabaseSchema {
  users: StoredUser[];
  orders: OrderRecord[];
  manufacturers: ManufacturerRecord[];
  activity: ActivityLogRecord[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

function formatActivityTimestamp(date: Date): {
  dateStr: string;
  timeStr: string;
} {
  const dateStr = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  return { dateStr, timeStr };
}

function createInitialSeed(): DatabaseSchema {
  const adminCreds = hashPassword('admin');
  const subhoCreds = hashPassword('subho@9107');

  const users: StoredUser[] = [
    {
      id: 'user-admin',
      name: 'Admin',
      email: 'admin@velvetbox.in',
      role: 'Admin',
      photoUrl: '',
      passwordSalt: adminCreds.salt,
      passwordHash: adminCreds.hash,
      createdAt: '2026-12-01T09:00:00.000Z',
    },
    {
      id: 'user-subho-demo',
      name: 'Subho Singh',
      email: 'subhosingh25@gmail.com',
      role: 'Employee',
      photoUrl: '',
      passwordSalt: subhoCreds.salt,
      passwordHash: subhoCreds.hash,
      createdAt: '2026-12-02T10:30:00.000Z',
    },
  ];

  const manufacturers: ManufacturerRecord[] = [
    {
      id: 'mfr-jaipur',
      name: 'Jaipur Silver Works',
      phone: '+91 98290 44120',
      location: 'Johari Bazar, Jaipur',
      specialty: 'Bangles, kadas, and snake chains · 925 hallmarked',
    },
    {
      id: 'mfr-zaveri',
      name: 'Zaveri Craft Studio',
      phone: '+91 98204 77315',
      location: 'Zaveri Bazaar, Mumbai',
      specialty: "Heavy Cuban links and men's bracelets · 925 hallmarked",
    },
    {
      id: 'mfr-kothari',
      name: 'Kothari Silversmiths',
      phone: '+91 94140 81902',
      location: 'Soni Bazar, Rajkot',
      specialty: 'Signet rings, anklets, and custom castings',
    },
    {
      id: 'mfr-mehta',
      name: 'Mehta Artisan Guild',
      phone: '+91 98112 63048',
      location: 'Karol Bagh, New Delhi',
      specialty: 'Sculpted hoops and lightweight ear cuffs · Rhodium finish',
    },
  ];

  const orders: OrderRecord[] = [
    {
      id: 'ord-sh5255o',
      sku: 'SH5255O',
      product: 'Pola Bangle',
      status: 'Full Delivered',
      manufacturer: 'Jaipur Silver Works',
      metal: '925 Sterling Silver',
      sizes: '30, 32, 34',
      color: 'Silver',
      weightPerPc: 3.5,
      totalPcs: 355,
      totalWeight: 1242.5,
      actualTotalWeight: 1246.7,
      deliveredPcs: 355,
      deliveredWeight: 1246.7,
      orderDate: '2026-12-01',
      imageUrl: '/images/silver_pola_bangle.jpg',
      notes: '925 hallmarked Pola bangle with coral enamel inlay.',
      variants: [
        { color: 'Silver', size: '30', ordered: 120, delivered: 120, weightPp: 3.5 },
        { color: 'Silver', size: '32', ordered: 120, delivered: 120, weightPp: 3.5 },
        { color: 'Silver', size: '34', ordered: 115, delivered: 115, weightPp: 3.5 },
      ],
      deliveryLogs: [
        {
          id: 'del-1',
          date: '2026-12-06',
          pcs: 200,
          weight: 702.4,
          bill: 'jaipur_challan_214.pdf',
          note: 'Batch 1 · Silver sizes 30 & 32',
        },
        {
          id: 'del-2',
          date: '2026-12-10',
          pcs: 155,
          weight: 544.3,
          bill: 'jaipur_bill_229.jpg',
          note: 'Batch 2 · Silver size 34 final',
        },
      ],
      updatedAt: '2026-12-10T16:40:00.000Z',
    },
    {
      id: 'ord-cb8841s',
      sku: 'CB8841S',
      product: 'Cuban Link Bracelet',
      status: 'Ordered',
      manufacturer: 'Zaveri Craft Studio',
      metal: '925 Sterling Silver',
      sizes: '7.5 in, 8 in, 8.5 in',
      color: 'Rhodium',
      weightPerPc: 12.0,
      totalPcs: 120,
      totalWeight: 1440.0,
      actualTotalWeight: null,
      deliveredPcs: 0,
      deliveredWeight: 0,
      orderDate: '2026-12-14',
      imageUrl: '/images/silver_chain_bracelet.jpg',
      notes: 'Mirror rhodium polish with heavy lobster clasp.',
      variants: [
        { color: 'Rhodium', size: '7.5 in', ordered: 40, delivered: 0, weightPp: 12.0 },
        { color: 'Rhodium', size: '8 in', ordered: 40, delivered: 0, weightPp: 12.0 },
        { color: 'Rhodium', size: '8.5 in', ordered: 40, delivered: 0, weightPp: 12.0 },
      ],
      deliveryLogs: [],
      updatedAt: '2026-12-14T11:20:00.000Z',
    },
    {
      id: 'ord-rg1092v',
      sku: 'RG1092V',
      product: 'Oval Signet Ring',
      status: 'Partial Delivered',
      manufacturer: 'Kothari Silversmiths',
      metal: '925 Sterling Silver',
      sizes: '8, 9, 10',
      color: 'Oxidised',
      weightPerPc: 4.8,
      totalPcs: 180,
      totalWeight: 864.0,
      actualTotalWeight: null,
      deliveredPcs: 120,
      deliveredWeight: 574.2,
      orderDate: '2026-12-11',
      imageUrl: '/images/silver_signet_ring.jpg',
      notes: 'Antique brushed oxidised finish, 925 stamp inside band.',
      variants: [
        { color: 'Oxidised', size: '8', ordered: 60, delivered: 60, weightPp: 4.8 },
        { color: 'Oxidised', size: '9', ordered: 60, delivered: 60, weightPp: 4.8 },
        { color: 'Oxidised', size: '10', ordered: 60, delivered: 0, weightPp: 4.8 },
      ],
      deliveryLogs: [
        {
          id: 'del-3',
          date: '2026-12-15',
          pcs: 120,
          weight: 574.2,
          bill: 'kothari_inv_108.pdf',
          note: 'Batch 1 · Oxidised sizes 8 & 9',
        },
      ],
      updatedAt: '2026-12-15T14:05:00.000Z',
    },
    {
      id: 'ord-er4410m',
      sku: 'ER4410M',
      product: 'Sculpted Hoop Earrings',
      status: 'Pending',
      manufacturer: 'Mehta Artisan Guild',
      metal: '925 Sterling Silver',
      sizes: '18 mm, 22 mm',
      color: 'Rose Gold',
      weightPerPc: 2.8,
      totalPcs: 240,
      totalWeight: 672.0,
      actualTotalWeight: null,
      deliveredPcs: 0,
      deliveredWeight: 0,
      orderDate: '2026-12-17',
      imageUrl: '/images/silver_hoop_earrings.jpg',
      notes: 'Hollow lightweight sculpted hoops with hinge click lock.',
      variants: [
        { color: 'Rose Gold', size: '18 mm', ordered: 120, delivered: 0, weightPp: 2.8 },
        { color: 'Rose Gold', size: '22 mm', ordered: 120, delivered: 0, weightPp: 2.8 },
      ],
      deliveryLogs: [],
      updatedAt: '2026-12-17T09:45:00.000Z',
    },
    {
      id: 'ord-nk2075r',
      sku: 'NK2075R',
      product: 'Herringbone Snake Chain',
      status: 'Ordered',
      manufacturer: 'Jaipur Silver Works',
      metal: '925 Sterling Silver',
      sizes: '16 in, 18 in, 20 in',
      color: 'Gold Plated',
      weightPerPc: 15.0,
      totalPcs: 90,
      totalWeight: 1350.0,
      actualTotalWeight: null,
      deliveredPcs: 0,
      deliveredWeight: 0,
      orderDate: '2026-12-15',
      imageUrl: '', // Intentionally empty to reproduce cream diamond placeholder thumbnail from Orders.html
      notes: '18k gold vermeil micron plating on flat herringbone chain.',
      variants: [
        { color: 'Gold Plated', size: '16 in', ordered: 30, delivered: 0, weightPp: 15.0 },
        { color: 'Gold Plated', size: '18 in', ordered: 30, delivered: 0, weightPp: 15.0 },
        { color: 'Gold Plated', size: '20 in', ordered: 30, delivered: 0, weightPp: 15.0 },
      ],
      deliveryLogs: [],
      updatedAt: '2026-12-15T17:15:00.000Z',
    },
  ];

  const seedTime = new Date('2026-12-17T10:15:00.000Z');
  const { dateStr, timeStr } = formatActivityTimestamp(seedTime);
  const activity: ActivityLogRecord[] = [
    {
      id: 'act-seed-1',
      userId: 'user-admin',
      userName: 'Admin',
      userEmail: 'admin@velvetbox.in',
      userPhoto: '',
      actionType: 'Created Order',
      details: 'ER4410M · Sculpted Hoop Earrings (240 pcs) for Mehta Artisan Guild',
      dateStr,
      timeStr,
      timestamp: seedTime.toISOString(),
    },
    {
      id: 'act-seed-2',
      userId: 'user-subho-demo',
      userName: 'Subho Singh',
      userEmail: 'subhosingh25@gmail.com',
      userPhoto: '',
      actionType: 'Delivery Updated',
      details: 'RG1092V · +120 pcs (574.2 g) · Partial Delivered',
      dateStr: '15 Dec 2026',
      timeStr: '02:05:12 PM',
      timestamp: '2026-12-15T14:05:12.000Z',
    },
  ];

  return { users, orders, manufacturers, activity };
}

function ensureStore(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const seed = createInitialSeed();
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw) as DatabaseSchema;
  } catch {
    const seed = createInitialSeed();
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

export function readDB(): DatabaseSchema {
  return ensureStore();
}

export function writeDB(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

export function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    photoUrl: u.photoUrl || '',
    isActive: u.isActive !== false,
    createdAt: u.createdAt,
  };
}

export function appendActivity(
  db: DatabaseSchema,
  actor: PublicUser,
  actionType: string,
  details: string
): ActivityLogRecord {
  const now = new Date();
  const { dateStr, timeStr } = formatActivityTimestamp(now);
  const entry: ActivityLogRecord = {
    id: `act-${crypto.randomUUID()}`,
    userId: actor.id,
    userName: actor.name,
    userEmail: actor.email,
    userPhoto: actor.photoUrl || '',
    actionType,
    details,
    dateStr,
    timeStr,
    timestamp: now.toISOString(),
  };
  db.activity.unshift(entry);
  if (db.activity.length > 300) {
    db.activity = db.activity.slice(0, 300);
  }
  return entry;
}
