'use client';

import { Download, X } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { OrderSheetTable } from './OrderSheetTable';
import type { OrderRecord } from '@/lib/types';

interface OrderSheetModalProps {
  open: boolean;
  orders: OrderRecord[];
  onClose: () => void;
  onDownloadComplete: () => void;
}

export function OrderSheetModal({
  open,
  orders,
  onClose,
  onDownloadComplete,
}: OrderSheetModalProps) {
  const handleSavePdf = () => {
    const finish = () => {
      window.removeEventListener('afterprint', finish);
      onClose();
      onDownloadComplete();
    };
    window.addEventListener('afterprint', finish);
    try {
      window.print();
    } catch {
      finish();
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-[1120px]"
      ariaLabelledBy="orderSheetDialogTitle"
      className="p-6 print-sheet-container"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 mb-4 no-print">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="orderSheetDialogTitle"
              className="text-headline-md text-on-surface"
            >
              Order Sheet · A4 Landscape PDF
            </h2>
            <span
              id="orderSheetCountBadge"
              className="inline-flex items-center px-3 py-1 rounded-[20px] bg-status-ordered-bg text-status-ordered-text text-label-sm tabular-nums"
            >
              {orders.length} {orders.length === 1 ? 'order' : 'orders'} selected
            </span>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Printable A4 Landscape (297 × 210 mm) manufacturer sheet with
            product image
          </p>
        </div>
        <button
          id="closeOrderSheetBtn"
          type="button"
          onClick={onClose}
          aria-label="Close order sheet preview"
          className="w-8 h-8 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary shrink-0 cursor-pointer"
        >
          <X className="w-[18px] h-[18px]" />
        </button>
      </header>

      <div className="rounded-[10px] border border-border-subtle bg-surface-computed p-4 mb-4 overflow-x-auto print:border-0 print:rounded-none print:bg-white print:p-0 print:m-0 print:overflow-visible">
        <div id="orderSheetPages" className="flex flex-col gap-4 min-w-[820px] print:min-w-0 print:gap-0">
          {orders.map((order) => (
            <div key={order.id} className="print-order-sheet-wrap">
              <OrderSheetTable order={order} />
            </div>
          ))}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-divider no-print">
        <span className="text-label-sm text-on-surface-variant">
          Format: A4 Landscape · Exact manufacturer sheet layout
        </span>
        <div className="flex items-center gap-3">
          <button
            id="cancelOrderSheetBtn"
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center bg-surface text-on-surface border border-border-subtle px-5 py-2 rounded-[10px] hover:bg-surface-hover cursor-pointer"
          >
            <span className="text-label-lg">Close</span>
          </button>
          <button
            id="confirmOrderSheetPdfBtn"
            type="button"
            onClick={handleSavePdf}
            className="inline-flex items-center justify-center gap-1.5 bg-on-surface text-surface px-5 py-2 rounded-[10px] hover:bg-on-surface/90 cursor-pointer"
          >
            <Download className="w-[18px] h-[18px]" />
            <span className="text-label-lg">Save A4 Landscape PDF</span>
          </button>
        </div>
      </footer>
    </ModalShell>
  );
}
