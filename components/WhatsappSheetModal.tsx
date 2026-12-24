'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Download, MessageCircle, X } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { OrderSheetTable } from './OrderSheetTable';
import {
  renderOrdersSheetPngBlob,
  triggerBlobDownload,
} from '@/lib/orderSheetImage';
import type { ManufacturerRecord, OrderRecord } from '@/lib/types';

interface WhatsappSheetModalProps {
  open: boolean;
  orders: OrderRecord[];
  manufacturers: ManufacturerRecord[];
  onClose: () => void;
  onDispatch: (karigar: ManufacturerRecord, message: string) => Promise<void>;
  onNotify: (msg: string) => void;
}

function buildOrderMessage(orders: OrderRecord[], karigarName?: string | null) {
  const uniqueMfrs = Array.from(
    new Set(orders.map((o) => o.manufacturer).filter(Boolean))
  );
  const targetName =
    karigarName || (uniqueMfrs.length === 1 ? uniqueMfrs[0] : 'Team');
  const itemLines = orders.map((r, idx) => {
    const breakdown = (r.variants || [])
      .map((it) => `${it.color} (${it.size}: ${it.ordered} pcs)`)
      .join(', ');
    return `${idx + 1}. ${r.sku} · ${r.product} — ${r.totalPcs} pcs (~${r.totalWeight.toFixed(1)} g)${
      breakdown ? `\n   ${breakdown}` : ''
    }`;
  });
  const grandPcs = orders.reduce((s, r) => s + r.totalPcs, 0);
  const grandWt = orders.reduce((s, r) => s + r.totalWeight, 0);
  return `Hello ${targetName},\n\nPlease find attached the A4 Order Sheet PDF from The Velvet Box:\n\n${itemLines.join('\n')}\n\nTotal: ${grandPcs} pcs · ~${grandWt.toFixed(1)} g (925 Sterling Silver)\nPlease confirm production timeline.`;
}

function WhatsappSheetInner({
  orders,
  manufacturers,
  onClose,
  onDispatch,
  onNotify,
}: Omit<WhatsappSheetModalProps, 'open'>) {
  const initialMatch = useMemo(() => {
    const uniqueMfrs = Array.from(
      new Set(orders.map((o) => o.manufacturer).filter(Boolean))
    );
    return uniqueMfrs.length === 1
      ? manufacturers.find((m) => m.name === uniqueMfrs[0]) || null
      : null;
  }, [orders, manufacturers]);

  const [selectedKarigar, setSelectedKarigar] =
    useState<ManufacturerRecord | null>(initialMatch);
  const [message, setMessage] = useState(() =>
    buildOrderMessage(orders, initialMatch?.name)
  );
  const [hintError, setHintError] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fileBaseName =
    orders.length === 1
      ? `${orders[0].sku || 'order'}_order_sheet.png`
      : `velvetbox_${orders.length}_orders_sheet.png`;

  const waHref = useMemo(() => {
    if (!selectedKarigar) return '';
    const phoneDigits = selectedKarigar.phone.replace(/\D/g, '');
    return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message.trim())}`;
  }, [selectedKarigar, message]);

  const handleDownloadImage = async () => {
    setExporting(true);
    try {
      const blob = await renderOrdersSheetPngBlob(orders);
      triggerBlobDownload(blob, fileBaseName);
      onNotify('Order sheet image downloaded');
    } catch {
      onNotify('Could not generate order sheet image');
    } finally {
      setExporting(false);
    }
  };

  const handleSend = async () => {
    if (!selectedKarigar) {
      setHintError(true);
      onNotify('Please select a karigar first');
      return;
    }
    const cleanMsg = message.trim();
    const isMobile =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    setExporting(true);
    try {
      const blob = await renderOrdersSheetPngBlob(orders);

      // Mobile only: native share hands exact sheet PNG + text directly to WhatsApp app
      if (
        isMobile &&
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function'
      ) {
        const pngFile = new File([blob], fileBaseName, { type: 'image/png' });
        if (navigator.canShare({ files: [pngFile] })) {
          try {
            await navigator.share({
              files: [pngFile],
              text: cleanMsg,
            });
            await onDispatch(selectedKarigar, cleanMsg);
            onClose();
            return;
          } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') {
              return;
            }
          }
        }
      }

      // Desktop: never trigger Windows Share dialog — copy exact PNG, download it, and open WhatsApp Web directly
      let copiedImage = false;
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof window.ClipboardItem !== 'undefined'
      ) {
        try {
          await navigator.clipboard.write([
            new window.ClipboardItem({ 'image/png': blob }),
          ]);
          copiedImage = true;
        } catch {
          copiedImage = false;
        }
      }
      triggerBlobDownload(blob, fileBaseName);
      window.open(waHref, '_blank', 'noopener,noreferrer');
      await onDispatch(selectedKarigar, cleanMsg);
      onNotify(
        copiedImage
          ? 'WhatsApp Web opened & sheet image copied — press Ctrl+V to send with text!'
          : 'WhatsApp Web opened & sheet image downloaded — attach it in chat!'
      );
      onClose();
    } catch {
      window.open(waHref, '_blank', 'noopener,noreferrer');
      await onDispatch(selectedKarigar, cleanMsg);
      onClose();
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <span
            className="w-10 h-10 rounded-full bg-status-delivered-bg text-whatsapp-green inline-flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <MessageCircle className="w-5 h-5" />
          </span>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="whatsappSheetDialogTitle"
                className="text-headline-md text-on-surface"
              >
                Send to WhatsApp
              </h2>
              <span
                id="whatsappSheetCountBadge"
                className="inline-flex items-center px-3 py-1 rounded-[20px] bg-status-delivered-bg text-whatsapp-green text-label-sm tabular-nums"
              >
                {orders.length} {orders.length === 1 ? 'order' : 'orders'}{' '}
                selected
              </span>
            </div>
            <p className="text-body-sm text-on-surface-variant">
              Sends the exact A4 Landscape PDF Order Sheet along with the order
              message below
            </p>
          </div>
        </div>
        <button
          id="closeWhatsappSheetBtn"
          type="button"
          onClick={onClose}
          aria-label="Close WhatsApp dispatch"
          className="w-8 h-8 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary shrink-0 cursor-pointer"
        >
          <X className="w-[18px] h-[18px]" />
        </button>
      </header>

      <div className="flex flex-col gap-4 mb-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-label-md text-on-surface">
              Select Karigar
            </span>
            <span
              id="selectedKarigarHint"
              className={`text-label-sm ${
                hintError
                  ? 'text-negative font-semibold'
                  : selectedKarigar
                    ? 'text-whatsapp-green'
                    : 'text-on-surface-variant'
              }`}
            >
              {hintError
                ? 'Please select a karigar first'
                : selectedKarigar
                  ? `Sending to ${selectedKarigar.name} (${selectedKarigar.phone})`
                  : 'Choose a karigar to send the PDF sheet & order text'}
            </span>
          </div>
          <div
            id="karigarSelectorGrid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2"
          >
            {manufacturers.map((k) => {
              const isSelected = selectedKarigar?.id === k.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    setSelectedKarigar(k);
                    setHintError(false);
                    setMessage(buildOrderMessage(orders, k.name));
                  }}
                  className={
                    isSelected
                      ? 'text-left rounded-[10px] bg-status-delivered-bg/60 border-2 border-whatsapp-green px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer'
                      : 'text-left rounded-[10px] bg-surface border border-border-subtle px-3 py-2 flex items-center justify-between gap-2 hover:bg-surface-hover transition-colors cursor-pointer'
                  }
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-full text-title-sm inline-flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-whatsapp-green text-surface'
                          : 'bg-surface-muted text-on-surface'
                      }`}
                    >
                      {k.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-label-md text-on-surface truncate">
                        {k.name}
                      </span>
                      <span className="text-label-sm text-on-surface-variant tabular-nums truncate">
                        {k.phone}
                      </span>
                    </div>
                  </div>
                  {isSelected ? (
                    <CheckCircle2 className="w-[18px] h-[18px] text-whatsapp-green shrink-0" />
                  ) : (
                    <Circle className="w-[18px] h-[18px] text-border-subtle shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="whatsappSheetMessage"
            className="text-label-md text-on-surface"
          >
            Order message
          </label>
          <textarea
            id="whatsappSheetMessage"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-[10px] border border-border-subtle bg-surface-computed p-3 text-body-sm text-on-surface focus:outline-none focus:border-whatsapp-green focus:ring-2 focus:ring-whatsapp-green/20"
          />
        </div>

        <div className="rounded-[10px] border border-border-subtle bg-surface-computed p-4 overflow-x-auto max-h-[380px] overflow-y-auto">
          <div id="whatsappSheetPages" className="flex flex-col gap-4 min-w-[820px]">
            {orders.map((order) => (
              <OrderSheetTable key={order.id} order={order} />
            ))}
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-divider">
        <span className="text-label-sm text-on-surface-variant">
          Mobile shares image + text directly · Desktop copies &amp; downloads image to paste (Ctrl+V) in chat
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <button
            id="cancelWhatsappSheetBtn"
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center bg-surface text-on-surface border border-border-subtle px-5 py-2 rounded-[10px] hover:bg-surface-hover cursor-pointer"
          >
            <span className="text-label-lg">Close</span>
          </button>
          <button
            id="downloadWhatsappSheetPngBtn"
            type="button"
            disabled={exporting}
            onClick={handleDownloadImage}
            className="inline-flex items-center justify-center gap-2 bg-surface text-on-surface border border-border-subtle px-5 py-2 rounded-[10px] hover:bg-surface-hover cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span className="text-label-lg">Download Image</span>
          </button>
          <button
            id="confirmWhatsappSheetBtn"
            type="button"
            disabled={exporting}
            onClick={handleSend}
            className="inline-flex items-center justify-center gap-2 bg-whatsapp-green text-surface px-5 py-2 rounded-[10px] hover:bg-whatsapp-green/90 cursor-pointer disabled:opacity-60"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span className="text-label-lg">
              {exporting ? 'Preparing...' : 'Send on WhatsApp'}
            </span>
          </button>
        </div>
      </footer>
    </>
  );
}

export function WhatsappSheetModal({
  open,
  orders,
  manufacturers,
  onClose,
  onDispatch,
  onNotify,
}: WhatsappSheetModalProps) {
  const key = orders.map((o) => o.id).join(',');
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-[1120px]"
      ariaLabelledBy="whatsappSheetDialogTitle"
      className="p-6"
    >
      {open ? (
        <WhatsappSheetInner
          key={key || 'empty'}
          orders={orders}
          manufacturers={manufacturers}
          onClose={onClose}
          onDispatch={onDispatch}
          onNotify={onNotify}
        />
      ) : null}
    </ModalShell>
  );
}
