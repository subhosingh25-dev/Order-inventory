'use client';

import { useState } from 'react';
import { CloudUpload, Download, Plus, Receipt, X } from 'lucide-react';
import { ModalShell } from './ModalShell';
import {
  formatShortDate,
  statusBadgeClasses,
  type DeliveryLogEntry,
  type OrderRecord,
  type OrderStatus,
  type OrderVariant,
} from '@/lib/types';

interface DeliveryModalProps {
  open: boolean;
  order: OrderRecord | null;
  onClose: () => void;
  onUpdateOrder: (
    orderId: string,
    payload: {
      status: OrderStatus;
      variants: OrderVariant[];
      deliveryLogs: DeliveryLogEntry[];
      activityAction: string;
      activityDetails: string;
    }
  ) => Promise<void>;
  onNotify: (msg: string) => void;
}

function DeliveryInner({
  order,
  onClose,
  onUpdateOrder,
  onNotify,
}: {
  order: OrderRecord;
  onClose: () => void;
  onUpdateOrder: DeliveryModalProps['onUpdateOrder'];
  onNotify: (msg: string) => void;
}) {
  const [variants, setVariants] = useState<OrderVariant[]>(() =>
    order.variants.map((v) => ({ ...v }))
  );
  const [logs, setLogs] = useState<DeliveryLogEntry[]>(() =>
    order.deliveryLogs.map((l) => ({ ...l }))
  );
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<OrderStatus>(() =>
    order.status === 'Ordered' || order.status === 'Pending'
      ? 'Partial Delivered'
      : order.status
  );
  const [pcs, setPcs] = useState('');
  const [weight, setWeight] = useState('');
  const [billName, setBillName] = useState('');
  const [billUrl, setBillUrl] = useState('');
  const [note, setNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const totalPcs =
    variants.reduce((s, v) => s + (Number(v.ordered) || 0), 0) ||
    order.totalPcs;
  const deliveredPcs = variants.reduce(
    (s, v) => s + (Number(v.delivered) || 0),
    0
  );
  const pcsPct =
    totalPcs > 0
      ? Math.min(100, Math.round((deliveredPcs / totalPcs) * 100))
      : 0;
  const remPcs = Math.max(0, totalPcs - deliveredPcs);

  const totalWeight = order.totalWeight || 0;
  const deliveredWeight = logs.reduce(
    (s, l) => s + (Number(l.weight) || 0),
    0
  );
  const weightPct =
    totalWeight > 0
      ? Math.min(100, Math.round((deliveredWeight / totalWeight) * 100))
      : 0;
  const remWeight = Math.max(0, totalWeight - deliveredWeight);

  const handleBillUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        onNotify(err.error || 'Bill upload failed');
        return;
      }
      const data = (await res.json()) as { url: string; fileName: string };
      setBillName(data.fileName);
      setBillUrl(data.url);
    } catch {
      onNotify('Bill upload failed');
    } finally {
      setUploading(false);
    }
  };

  const buildPendingEntry = (): DeliveryLogEntry | null => {
    const numPcs = parseInt(pcs, 10) || 0;
    const numWeight = parseFloat(weight) || 0;
    const cleanNote = note.trim();
    if (!(numPcs > 0 || numWeight > 0 || billName || billUrl || cleanNote)) {
      return null;
    }
    return {
      id: `del-${Date.now()}`,
      date: date || new Date().toISOString().slice(0, 10),
      pcs: numPcs,
      weight: numWeight,
      bill: billName || '',
      billUrl: billUrl || undefined,
      note: cleanNote,
    };
  };

  const handleAddBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) {
      onNotify('Please wait for bill upload to finish');
      return;
    }
    const pending = buildPendingEntry();
    const nextLogs = pending ? [...logs, pending] : [...logs];
    const numPcs = pending?.pcs || 0;
    const numWeight = pending?.weight || 0;
    const billText = pending?.bill ? ` · Bill: ${pending.bill}` : '';
    setSaving(true);
    try {
      await onUpdateOrder(order.id, {
        status,
        variants,
        deliveryLogs: nextLogs,
        activityAction: 'Delivery Updated',
        activityDetails: `${order.sku} · +${numPcs} pcs (${numWeight} g)${billText} · ${status}`,
      });
      setLogs(nextLogs);
      setPcs('');
      setWeight('');
      setBillName('');
      setBillUrl('');
      setNote('');
      onNotify(
        pending?.bill
          ? `${order.sku} bill & delivery saved · ${status}`
          : `${order.sku} batch added · ${status}`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (uploading) {
      onNotify('Please wait for bill upload to finish');
      return;
    }
    const pending = buildPendingEntry();
    const nextLogs = pending ? [...logs, pending] : [...logs];
    const billText = pending?.bill ? ` · Bill: ${pending.bill}` : '';
    setSaving(true);
    try {
      await onUpdateOrder(order.id, {
        status,
        variants,
        deliveryLogs: nextLogs,
        activityAction: pending?.bill ? 'Bill Uploaded' : 'Delivery Saved',
        activityDetails: `${order.sku} · ${pending ? `+${pending.pcs} pcs (${pending.weight} g)${billText} · ` : ''}Status set to ${status}`,
      });
      setLogs(nextLogs);
      setPcs('');
      setWeight('');
      setBillName('');
      setBillUrl('');
      setNote('');
      onClose();
      onNotify(
        pending?.bill
          ? `${order.sku} bill saved to history`
          : `${order.sku} delivery saved · ${status}`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className="flex items-start justify-between gap-3 mb-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="deliveryDialogTitle"
              className="text-headline-md text-on-surface"
            >
              Delivery &amp; status update
            </h2>
            <span
              id="deliveryModalStatusBadge"
              role="status"
              className={`inline-flex items-center px-3 py-1 rounded-[20px] text-label-sm ${statusBadgeClasses(status)}`}
            >
              {status}
            </span>
          </div>
          <p
            id="deliveryDialogSubtitle"
            className="text-body-sm text-on-surface-variant tabular-nums"
          >
            {order.sku} · {order.product} · {order.manufacturer}
          </p>
        </div>
        <button
          id="closeDeliveryDialogBtn"
          type="button"
          onClick={onClose}
          aria-label="Close delivery dialog"
          className="w-8 h-8 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary shrink-0 cursor-pointer"
        >
          <X className="w-[18px] h-[18px]" />
        </button>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <div className="rounded-[10px] border border-border-subtle bg-surface-computed p-3 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-on-surface-variant">
              Pieces delivered
            </span>
            <span
              id="deliveryPcsSummary"
              className="text-title-sm text-on-surface tabular-nums"
            >
              {deliveredPcs} / {totalPcs} pcs
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-muted overflow-hidden">
            <div
              id="deliveryPcsBar"
              className="h-full rounded-full bg-positive transition-all duration-150"
              style={{ width: `${pcsPct}%` }}
            />
          </div>
          <span
            id="deliveryPcsRemaining"
            className="text-label-sm text-on-surface-variant tabular-nums"
          >
            {remPcs === 0 ? 'All pieces delivered' : `${remPcs} pcs remaining`}
          </span>
        </div>

        <div className="rounded-[10px] border border-border-subtle bg-surface-computed p-3 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-on-surface-variant">
              Weight completed
            </span>
            <span
              id="deliveryWeightSummary"
              className="text-title-sm text-on-surface tabular-nums"
            >
              {deliveredWeight.toFixed(1)} / {totalWeight.toFixed(1)} g
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-muted overflow-hidden">
            <div
              id="deliveryWeightBar"
              className="h-full rounded-full bg-primary transition-all duration-150"
              style={{ width: `${weightPct}%` }}
            />
          </div>
          <span
            id="deliveryWeightRemaining"
            className="text-label-sm text-on-surface-variant tabular-nums"
          >
            {remWeight <= 0
              ? 'Target weight completed'
              : `${remWeight.toFixed(1)} g remaining`}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 mb-4">
        <div className="flex items-center justify-between">
          <span className="text-label-md text-on-surface-variant">
            Ordered vs. delivered by color &amp; size
          </span>
          <span
            id="deliveryVariantTotals"
            className="text-label-sm text-on-surface-variant tabular-nums"
          >
            {deliveredPcs} / {totalPcs} pcs delivered
          </span>
        </div>
        <div
          id="deliveryVariantList"
          className="rounded-[10px] border border-border-subtle bg-surface-computed divide-y divide-divider overflow-hidden"
        >
          {variants.map((v, idx) => {
            const rem = Math.max(0, v.ordered - v.delivered);
            return (
              <div
                key={`${v.color}-${v.size}-${idx}`}
                className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 bg-surface-computed"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-[8px] bg-surface border border-border-subtle text-label-sm text-on-surface">
                    {v.color} · {v.size}
                  </span>
                  <span className="text-body-sm text-on-surface-variant tabular-nums">
                    Ordered: {v.ordered} pcs
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-label-sm text-on-surface-variant">
                    <span>Delivered</span>
                    <input
                      type="number"
                      min={0}
                      max={v.ordered}
                      value={v.delivered}
                      onChange={(e) => {
                        const val = Math.max(
                          0,
                          parseInt(e.target.value, 10) || 0
                        );
                        setVariants((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, delivered: val } : item
                          )
                        );
                      }}
                      className="w-20 h-8 rounded-[8px] border border-border-subtle bg-surface px-2 text-body-sm text-on-surface tabular-nums text-right focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>
                  <span
                    className={`text-label-sm tabular-nums w-20 text-right ${
                      rem === 0 ? 'text-positive' : 'text-on-surface-variant'
                    }`}
                  >
                    {rem === 0 ? 'Complete' : `${rem} left`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <form
        id="deliveryEntryForm"
        onSubmit={handleAddBatch}
        className="rounded-[10px] border border-border-subtle bg-surface p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4"
      >
        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Delivery date
          </span>
          <input
            id="deliveryDateInput"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">Status</span>
          <select
            id="deliveryStatusSelect"
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="Partial Delivered">Partial Delivered</option>
            <option value="Full Delivered">Full Delivered</option>
            <option value="Pending">Pending</option>
            <option value="Ordered">Ordered</option>
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Pieces delivered
          </span>
          <input
            id="deliveryPcsInput"
            type="number"
            min={0}
            value={pcs}
            onChange={(e) => setPcs(e.target.value)}
            placeholder="e.g. 60"
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Weight completed (g)
          </span>
          <input
            id="deliveryWeightInput"
            type="number"
            step="0.1"
            min={0}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 288.0"
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <span className="text-label-md text-on-surface-variant">
            Bill / Challan upload
          </span>
          <div className="rounded-[10px] border border-dashed border-border-subtle bg-surface-computed px-3 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-[8px] bg-thumb-placeholder text-on-surface-variant inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <Receipt className="w-[18px] h-[18px]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span
                  id="deliveryBillName"
                  className="text-body-sm text-on-surface truncate"
                >
                  {uploading
                    ? 'Uploading...'
                    : billName
                      ? `${billName} (ready — click Save)`
                      : 'Upload manufacturer bill'}
                </span>
                <span className="text-label-sm text-on-surface-variant">
                  PDF, PNG or JPG · Max 5 MB
                </span>
              </div>
            </div>
            <label className="inline-flex items-center gap-1.5 bg-surface text-on-surface border border-border-subtle px-4 py-1.5 rounded-full shadow-[0_2px_8px_rgba(24,24,36,0.05)] hover:bg-surface-hover cursor-pointer transition-colors shrink-0">
              <input
                id="deliveryBillInput"
                type="file"
                accept="image/*,.pdf"
                onChange={handleBillUpload}
                className="sr-only"
              />
              <CloudUpload className="w-4 h-4 text-on-surface-variant" />
              <span className="text-label-md">Upload bill</span>
            </label>
          </div>
        </div>

        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
          <input
            id="deliveryNoteInput"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Batch note or challan # (optional)"
            className="h-10 flex-1 min-w-[200px] rounded-[10px] border border-border-subtle bg-surface px-3 text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button
            id="addDeliveryEntryBtn"
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center justify-center gap-1 bg-surface-muted text-on-surface border border-border-subtle px-4 py-2 rounded-[10px] hover:bg-surface-hover shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span className="text-label-md">Add batch</span>
          </button>
        </div>
      </form>

      <div className="flex flex-col gap-1.5 mb-4">
        <div className="flex items-center justify-between">
          <span className="text-label-md text-on-surface-variant">
            Date-wise delivery log
          </span>
          <span
            id="deliveryHistoryCount"
            className="text-label-sm text-on-surface-variant tabular-nums"
          >
            {logs.length} {logs.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
        <div id="deliveryHistoryList" className="flex flex-col gap-1.5">
          {logs.length === 0 ? (
            <div className="rounded-[10px] border border-dashed border-border-subtle bg-surface-computed p-3 text-center text-body-sm text-on-surface-variant">
              No deliveries logged yet.
            </div>
          ) : (
            logs
              .slice()
              .reverse()
              .map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-[10px] border border-divider bg-surface-computed px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-body-sm text-on-surface tabular-nums">
                      <span className="font-medium">
                        {formatShortDate(entry.date)}
                      </span>
                      <span>·</span>
                      <span className="text-positive font-medium">
                        +{entry.pcs} pcs
                      </span>
                      <span>·</span>
                      <span>{Number(entry.weight).toFixed(1)} g</span>
                    </div>
                    {entry.note ? (
                      <span className="text-label-sm text-on-surface-variant truncate">
                        {entry.note}
                      </span>
                    ) : null}
                  </div>
                  {entry.bill ? (
                    <div className="inline-flex items-center gap-1 pl-3 pr-1 py-1 rounded-[20px] bg-surface border border-border-subtle text-label-sm text-on-surface shrink-0">
                      <Receipt className="w-3.5 h-3.5 text-primary" />
                      <span className="font-mono text-mono-sm text-on-surface">
                        {entry.bill}
                      </span>
                      {entry.billUrl ? (
                        <a
                          href={entry.billUrl}
                          download={entry.bill}
                          className="w-6 h-6 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary transition-colors"
                          aria-label={`Download ${entry.bill}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNotify('Bill file link not available')}
                          className="w-6 h-6 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary transition-colors cursor-pointer"
                          aria-label={`Download ${entry.bill}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ) : null}
                </div>
              ))
          )}
        </div>
      </div>

      <footer className="flex items-center justify-end gap-3 pt-3 border-t border-divider">
        <button
          id="cancelDeliveryDialogBtn"
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center bg-surface text-on-surface border border-border-subtle px-5 py-2 rounded-[10px] hover:bg-surface-hover cursor-pointer"
        >
          <span className="text-label-lg">Cancel</span>
        </button>
        <button
          id="saveDeliveryDialogBtn"
          type="button"
          disabled={saving || uploading}
          onClick={handleSave}
          className="inline-flex items-center justify-center bg-on-surface text-surface px-5 py-2 rounded-[10px] hover:bg-on-surface/90 cursor-pointer disabled:opacity-60"
        >
          <span className="text-label-lg">{saving ? 'Saving...' : 'Save'}</span>
        </button>
      </footer>
    </>
  );
}

export function DeliveryModal({
  open,
  order,
  onClose,
  onUpdateOrder,
  onNotify,
}: DeliveryModalProps) {
  return (
    <ModalShell
      open={open && Boolean(order)}
      onClose={onClose}
      maxWidthClass="max-w-[600px]"
      ariaLabelledBy="deliveryDialogTitle"
      className="p-6"
    >
      {open && order ? (
        <DeliveryInner
          key={`${order.id}-${order.updatedAt}`}
          order={order}
          onClose={onClose}
          onUpdateOrder={onUpdateOrder}
          onNotify={onNotify}
        />
      ) : null}
    </ModalShell>
  );
}
