'use client';

import { Download, Receipt, X } from 'lucide-react';
import { ModalShell } from './ModalShell';
import {
  formatShortDate,
  statusBadgeClasses,
  type OrderRecord,
} from '@/lib/types';

interface HistoryModalProps {
  open: boolean;
  order: OrderRecord | null;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export function HistoryModal({
  open,
  order,
  onClose,
  onNotify,
}: HistoryModalProps) {
  if (!order) return null;

  const entries = order.deliveryLogs || [];
  const deliveredPcs = order.variants.reduce(
    (s, v) => s + (Number(v.delivered) || 0),
    0
  );
  const deliveredWeight = entries.reduce(
    (s, e) => s + (Number(e.weight) || 0),
    0
  );

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-[580px]"
      ariaLabelledBy="historyDialogTitle"
      className="p-6"
    >
      <header className="flex items-start justify-between gap-3 mb-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="historyDialogTitle"
              className="text-headline-md text-on-surface"
            >
              Order history &amp; bills
            </h2>
            <span
              id="historyModalStatusBadge"
              role="status"
              className={`inline-flex items-center px-3 py-1 rounded-[20px] text-label-sm ${statusBadgeClasses(order.status)}`}
            >
              {order.status}
            </span>
          </div>
          <p
            id="historyDialogSubtitle"
            className="text-body-sm text-on-surface-variant tabular-nums"
          >
            {order.sku} · {order.product} · {order.manufacturer}
          </p>
        </div>
        <button
          id="closeHistoryDialogBtn"
          type="button"
          onClick={onClose}
          aria-label="Close history dialog"
          className="w-8 h-8 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary shrink-0 cursor-pointer"
        >
          <X className="w-[18px] h-[18px]" />
        </button>
      </header>

      <div
        id="historySummaryBar"
        className="rounded-[10px] border border-border-subtle bg-surface-computed px-3 py-2 flex flex-wrap items-center justify-between gap-3 mb-4 text-body-sm text-on-surface tabular-nums"
      >
        <span>
          Ordered: <strong>{order.totalPcs} pcs</strong> (
          {order.totalWeight.toFixed(1)} g)
        </span>
        <span>
          Delivered:{' '}
          <strong className="text-positive">{deliveredPcs} pcs</strong> (
          {deliveredWeight.toFixed(1)} g)
        </span>
        <span>
          Bills: <strong>{entries.length}</strong>
        </span>
      </div>

      <div className="flex flex-col gap-1.5 mb-4">
        <span className="text-label-md text-on-surface-variant">
          Date-wise deliveries &amp; downloadable bills
        </span>
        <div id="historyTimelineList" className="flex flex-col gap-1.5">
          {entries.length === 0 ? (
            <div className="rounded-[10px] border border-dashed border-border-subtle bg-surface-computed p-3 text-center text-body-sm text-on-surface-variant">
              No deliveries logged yet.
            </div>
          ) : (
            entries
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
                          onClick={() => onNotify('Successfully downloaded')}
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

      <footer className="flex items-center justify-end pt-3 border-t border-divider">
        <button
          id="doneHistoryDialogBtn"
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center bg-on-surface text-surface px-5 py-2 rounded-[10px] hover:bg-on-surface/90 cursor-pointer"
        >
          <span className="text-label-lg">Close</span>
        </button>
      </footer>
    </ModalShell>
  );
}
