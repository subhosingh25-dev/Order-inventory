export type OrderStatus =
  | 'Pending'
  | 'Ordered'
  | 'Partial Delivered'
  | 'Full Delivered';

export interface OrderVariant {
  color: string;
  size: string;
  ordered: number;
  delivered: number;
  weightPp?: number;
}

export interface DeliveryLogEntry {
  id: string;
  date: string; // ISO YYYY-MM-DD
  pcs: number;
  weight: number;
  bill: string;
  billUrl?: string;
  note: string;
}

export interface OrderRecord {
  id: string;
  sku: string;
  product: string;
  status: OrderStatus;
  manufacturer: string;
  metal: string; // comma-separated metals
  sizes: string; // comma-separated sizes summary
  color: string; // comma-separated colors summary
  weightPerPc: number;
  totalPcs: number;
  totalWeight: number;
  actualTotalWeight?: number | null;
  deliveredPcs: number;
  deliveredWeight: number;
  orderDate: string; // ISO YYYY-MM-DD
  imageUrl: string;
  notes?: string;
  variants: OrderVariant[];
  deliveryLogs: DeliveryLogEntry[];
  updatedAt: string;
}

export interface ManufacturerRecord {
  id: string;
  name: string;
  phone: string;
  location: string;
  specialty: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Employee';
  photoUrl: string;
  isActive?: boolean;
  createdAt: string;
}

export interface ActivityLogRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhoto: string;
  actionType: string;
  details: string;
  dateStr: string;
  timeStr: string;
  timestamp: string;
}

export function formatShortDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso.includes('T') ? iso : `${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatWeight(grams: number): string {
  return `${grams.toLocaleString('en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} g`;
}

export function statusBadgeClasses(status: OrderStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-status-pending-bg text-status-pending-text';
    case 'Ordered':
      return 'bg-status-ordered-bg text-status-ordered-text';
    case 'Partial Delivered':
      return 'bg-status-partial-bg text-status-partial-text';
    case 'Full Delivered':
      return 'bg-status-delivered-bg text-status-delivered-text';
    default:
      return 'bg-status-ordered-bg text-status-ordered-text';
  }
}

export function summarizeOrderVariants(
  variants: OrderVariant[],
  weightPerPc: number
) {
  const uniqueColors: string[] = [];
  const uniqueSizes: string[] = [];
  let totalPcs = 0;
  let deliveredPcs = 0;
  let totalWeight = 0;

  for (const v of variants) {
    if (v.color && !uniqueColors.includes(v.color)) uniqueColors.push(v.color);
    if (v.size && !uniqueSizes.includes(v.size)) uniqueSizes.push(v.size);
    const ord = Math.max(0, Number(v.ordered) || 0);
    const del = Math.max(0, Number(v.delivered) || 0);
    const wpp = v.weightPp !== undefined ? Math.max(0, Number(v.weightPp) || 0) : weightPerPc;
    totalPcs += ord;
    deliveredPcs += del;
    totalWeight += ord * wpp;
  }

  return {
    colorsText: uniqueColors.join(', '),
    sizesText: uniqueSizes.join(', '),
    totalPcs,
    deliveredPcs,
    totalWeight: Number(totalWeight.toFixed(1)),
  };
}
