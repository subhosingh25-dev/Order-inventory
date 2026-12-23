'use client';

import { useState } from 'react';
import { CloudUpload, ImagePlus, Plus, X } from 'lucide-react';
import { ModalShell } from './ModalShell';
import type {
  ManufacturerRecord,
  OrderRecord,
  OrderStatus,
  OrderVariant,
} from '@/lib/types';
import { statusBadgeClasses } from '@/lib/types';

interface ColorGroup {
  color: string;
  sizes: { size: string; ordered: number; delivered: number }[];
}

interface OrderFormModalProps {
  open: boolean;
  editingOrder: OrderRecord | null;
  manufacturers: ManufacturerRecord[];
  onClose: () => void;
  onSave: (
    payload: Partial<OrderRecord> & { id?: string }
  ) => Promise<void>;
  onNotify: (msg: string) => void;
}

function buildInitialColorGroups(editingOrder: OrderRecord | null): ColorGroup[] {
  if (!editingOrder) {
    return [
      {
        color: 'Silver',
        sizes: [
          { size: '30', ordered: 50, delivered: 0 },
          { size: '32', ordered: 50, delivered: 0 },
        ],
      },
    ];
  }
  const map = new Map<
    string,
    { size: string; ordered: number; delivered: number }[]
  >();
  (editingOrder.variants || []).forEach((v) => {
    const c = v.color || 'Silver';
    if (!map.has(c)) map.set(c, []);
    map.get(c)!.push({
      size: v.size || 'Standard',
      ordered: v.ordered || 0,
      delivered: v.delivered || 0,
    });
  });
  return Array.from(map.entries()).map(([color, sizes]) => ({ color, sizes }));
}

function OrderFormInner({
  editingOrder,
  manufacturers,
  onClose,
  onSave,
  onNotify,
}: Omit<OrderFormModalProps, 'open'>) {
  const [sku, setSku] = useState(editingOrder?.sku || '');
  const [product, setProduct] = useState(editingOrder?.product || '');
  const [metals, setMetals] = useState<string[]>(() =>
    editingOrder?.metal
      ? editingOrder.metal
          .split(',')
          .map((m) => m.trim())
          .filter(Boolean)
      : ['925 Sterling Silver']
  );
  const [newMetalInput, setNewMetalInput] = useState('');
  const [colorGroups, setColorGroups] = useState<ColorGroup[]>(() =>
    buildInitialColorGroups(editingOrder)
  );
  const [newColorInput, setNewColorInput] = useState('');
  const [sizeInputs, setSizeInputs] = useState<Record<number, string>>({});
  const [pcsInputs, setPcsInputs] = useState<Record<number, string>>({});
  const [weightPerPc, setWeightPerPc] = useState(() => {
    if (!editingOrder) return '3.5';
    const avg =
      editingOrder.totalPcs > 0
        ? editingOrder.totalWeight / editingOrder.totalPcs
        : editingOrder.weightPerPc || 3.5;
    return avg.toFixed(1);
  });
  const [actualTotalWeight, setActualTotalWeight] = useState(
    editingOrder?.actualTotalWeight !== null &&
      editingOrder?.actualTotalWeight !== undefined
      ? String(editingOrder.actualTotalWeight)
      : ''
  );
  const [orderDate, setOrderDate] = useState(
    editingOrder?.orderDate || '2026-12-19'
  );
  const [manufacturer, setManufacturer] = useState(
    editingOrder?.manufacturer ||
      manufacturers[0]?.name ||
      'Jaipur Silver Works'
  );
  const [imageUrl, setImageUrl] = useState(editingOrder?.imageUrl || '');
  const [imageName, setImageName] = useState(
    editingOrder?.imageUrl
      ? `${editingOrder.sku.toLowerCase()}.jpg`
      : 'Upload product photo'
  );
  const [notes, setNotes] = useState(editingOrder?.notes || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const wtPc = Math.max(0, parseFloat(weightPerPc) || 0);
  const totalPcs = colorGroups.reduce(
    (sum, g) =>
      sum + g.sizes.reduce((s, sz) => s + (Number(sz.ordered) || 0), 0),
    0
  );
  const totalWeight = totalPcs * wtPc;

  const addMetal = () => {
    const parts = newMetalInput
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setMetals((prev) => {
      const next = [...prev];
      parts.forEach((m) => {
        if (!next.includes(m)) next.push(m);
      });
      return next;
    });
    setNewMetalInput('');
  };

  const addColorGroups = () => {
    const parts = newColorInput
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setColorGroups((prev) => {
      const next = [...prev];
      parts.forEach((colorName) => {
        if (
          !next.some((g) => g.color.toLowerCase() === colorName.toLowerCase())
        ) {
          next.push({ color: colorName, sizes: [] });
        }
      });
      return next;
    });
    setNewColorInput('');
  };

  const addSizesToGroup = (gIdx: number) => {
    const raw = (sizeInputs[gIdx] || '').trim();
    if (!raw) return;
    const parsed = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const pcsVal = Math.max(1, parseInt(pcsInputs[gIdx] || '', 10) || 20);
    setColorGroups((prev) =>
      prev.map((grp, idx) => {
        if (idx !== gIdx) return grp;
        const sizes = [...grp.sizes];
        parsed.forEach((szName) => {
          const existingIdx = sizes.findIndex(
            (s) => s.size.toLowerCase() === szName.toLowerCase()
          );
          if (existingIdx !== -1) {
            sizes[existingIdx] = { ...sizes[existingIdx], ordered: pcsVal };
          } else {
            sizes.push({ size: szName, ordered: pcsVal, delivered: 0 });
          }
        });
        return { ...grp, sizes };
      })
    );
    setSizeInputs((prev) => ({ ...prev, [gIdx]: '' }));
    setPcsInputs((prev) => ({ ...prev, [gIdx]: '' }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        onNotify(err.error || 'Image upload failed');
        return;
      }
      const data = (await res.json()) as { url: string; fileName: string };
      setImageUrl(data.url);
      setImageName(data.fileName);
    } catch {
      onNotify('Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const flatVariants: OrderVariant[] = [];
      colorGroups.forEach((group) => {
        group.sizes.forEach((sz) => {
          flatVariants.push({
            color: group.color,
            size: sz.size,
            ordered: Math.max(0, Number(sz.ordered) || 0),
            delivered: Math.max(0, Number(sz.delivered) || 0),
            weightPp: wtPc,
          });
        });
      });

      const finalSku =
        sku.trim() || `ORD${Math.floor(1000 + Math.random() * 9000)}`;
      const finalActual = actualTotalWeight.trim()
        ? parseFloat(actualTotalWeight)
        : null;

      await onSave({
        id: editingOrder?.id,
        sku: finalSku,
        product: product.trim() || 'Silver Jewellery Design',
        manufacturer:
          manufacturer || manufacturers[0]?.name || 'Jaipur Silver Works',
        metal: metals.join(', ') || '925 Sterling Silver',
        weightPerPc: wtPc,
        totalPcs,
        totalWeight: Number(totalWeight.toFixed(1)),
        actualTotalWeight:
          finalActual !== null && !Number.isNaN(finalActual)
            ? finalActual
            : null,
        orderDate: orderDate || '2026-12-19',
        imageUrl,
        notes,
        variants: flatVariants,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const displayStatus: OrderStatus = editingOrder?.status || 'Ordered';

  return (
    <>
      <header className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <h2 id="orderDialogTitle" className="text-headline-md text-on-surface">
            {editingOrder ? 'Edit order' : 'New order'}
          </h2>
          <span
            id="modalStatusBadge"
            role="status"
            className={`inline-flex items-center px-3 py-1 rounded-[20px] ${statusBadgeClasses(displayStatus)}`}
          >
            <span className="text-label-sm">{displayStatus}</span>
          </span>
        </div>
        <button
          id="closeOrderDialogBtn"
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="w-8 h-8 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary cursor-pointer"
        >
          <X className="w-[18px] h-[18px]" />
        </button>
      </header>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">SKU</span>
          <input
            id="modalSku"
            type="text"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="e.g. SH5255O"
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Product name
          </span>
          <input
            id="modalProduct"
            type="text"
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            placeholder="e.g. Pola Bangle"
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <span className="text-label-md text-on-surface-variant">Metal</span>
          <div
            id="modalMetalBox"
            className="rounded-[10px] border border-border-subtle bg-surface p-2 flex flex-wrap items-center gap-1.5"
          >
            <div id="modalMetalChips" className="flex flex-wrap items-center gap-1.5">
              {metals.map((val, idx) => (
                <span
                  key={`${val}-${idx}`}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-[20px] bg-surface-muted text-on-surface text-label-sm"
                >
                  <span>{val}</span>
                  <button
                    type="button"
                    aria-label={`Remove metal ${val}`}
                    onClick={() =>
                      setMetals((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-on-surface-variant hover:text-on-surface inline-flex items-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1.5 flex-1 min-w-[160px]">
              <input
                id="modalNewMetalInput"
                type="text"
                value={newMetalInput}
                onChange={(e) => setNewMetalInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addMetal();
                  }
                }}
                placeholder="Add metal (e.g. 925 Silver, Brass)"
                className="h-8 w-full min-w-[120px] border-0 bg-transparent px-1 text-body-sm text-on-surface focus:outline-none focus:ring-0"
              />
              <button
                id="modalAddMetalBtn"
                type="button"
                onClick={addMetal}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-[20px] bg-on-surface text-surface text-label-sm hover:bg-on-surface/90 shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-on-surface-variant">
              Colors &amp; sizes for this design
            </span>
            <span
              id="modalVariantSummary"
              className="text-label-sm text-on-surface-variant tabular-nums"
            >
              {colorGroups.length}{' '}
              {colorGroups.length === 1 ? 'color' : 'colors'} · {totalPcs} pcs ·{' '}
              {totalWeight.toFixed(1)} g
            </span>
          </div>

          <div id="modalColorGroups" className="flex flex-col gap-2">
            {colorGroups.length === 0 ? (
              <div className="rounded-[10px] border border-border-subtle bg-surface-computed p-3 text-center text-body-sm text-on-surface-variant">
                Add a color below, then add one or more sizes inside it.
              </div>
            ) : (
              colorGroups.map((group, gIdx) => {
                const groupPcs = group.sizes.reduce(
                  (s, sz) => s + (Number(sz.ordered) || 0),
                  0
                );
                const groupWt = groupPcs * wtPc;
                return (
                  <div
                    key={`${group.color}-${gIdx}`}
                    className="rounded-[10px] border border-border-subtle bg-surface-computed overflow-hidden"
                  >
                    <div className="px-3 py-2 bg-surface flex items-center justify-between gap-2 border-b border-divider">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center px-3 py-0.5 rounded-[20px] bg-surface-muted text-on-surface text-label-sm">
                          {group.color}
                        </span>
                        <span className="text-label-sm text-on-surface-variant tabular-nums">
                          {group.sizes.length}{' '}
                          {group.sizes.length === 1 ? 'size' : 'sizes'} ·{' '}
                          {groupPcs} pcs · {groupWt.toFixed(1)} g
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove color ${group.color}`}
                        onClick={() =>
                          setColorGroups((prev) =>
                            prev.filter((_, i) => i !== gIdx)
                          )
                        }
                        className="w-7 h-7 rounded-full text-on-surface-variant hover:bg-negative/10 hover:text-negative inline-flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <X className="w-[15px] h-[15px]" />
                      </button>
                    </div>

                    <div className="divide-y divide-divider">
                      {group.sizes.length === 0 ? (
                        <div className="px-3 py-2 text-body-sm text-on-surface-variant">
                          No sizes added yet for this color.
                        </div>
                      ) : (
                        group.sizes.map((sz, sIdx) => (
                          <div
                            key={`${sz.size}-${sIdx}`}
                            className="px-3 py-1.5 flex flex-wrap items-center justify-between gap-2"
                          >
                            <span className="inline-flex items-center px-2 py-0.5 rounded-[8px] bg-surface border border-border-subtle text-label-sm text-on-surface">
                              Size {sz.size}
                            </span>
                            <div className="flex items-center gap-2">
                              <label className="inline-flex items-center gap-1 text-label-sm text-on-surface-variant">
                                <span>Pcs</span>
                                <input
                                  type="number"
                                  min={0}
                                  value={sz.ordered}
                                  onChange={(e) => {
                                    const val = Math.max(
                                      0,
                                      parseInt(e.target.value, 10) || 0
                                    );
                                    setColorGroups((prev) =>
                                      prev.map((g, gi) =>
                                        gi !== gIdx
                                          ? g
                                          : {
                                              ...g,
                                              sizes: g.sizes.map((s, si) =>
                                                si !== sIdx
                                                  ? s
                                                  : { ...s, ordered: val }
                                              ),
                                            }
                                      )
                                    );
                                  }}
                                  className="w-20 h-8 rounded-[8px] border border-border-subtle bg-surface px-2 text-body-sm text-on-surface tabular-nums text-right focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                                />
                              </label>
                              <span className="text-label-sm text-on-surface-variant tabular-nums w-16 text-right">
                                {((Number(sz.ordered) || 0) * wtPc).toFixed(1)}{' '}
                                g
                              </span>
                              <button
                                type="button"
                                aria-label={`Remove ${group.color} size ${sz.size}`}
                                onClick={() =>
                                  setColorGroups((prev) =>
                                    prev.map((g, gi) =>
                                      gi !== gIdx
                                        ? g
                                        : {
                                            ...g,
                                            sizes: g.sizes.filter(
                                              (_, si) => si !== sIdx
                                            ),
                                          }
                                    )
                                  )
                                }
                                className="w-7 h-7 rounded-full text-on-surface-variant hover:bg-negative/10 hover:text-negative inline-flex items-center justify-center cursor-pointer"
                              >
                                <X className="w-[15px] h-[15px]" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}

                      <div className="px-3 py-2 bg-surface/60 border-t border-divider flex flex-wrap items-center gap-1.5">
                        <input
                          type="text"
                          value={sizeInputs[gIdx] || ''}
                          onChange={(e) =>
                            setSizeInputs((prev) => ({
                              ...prev,
                              [gIdx]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addSizesToGroup(gIdx);
                            }
                          }}
                          placeholder="Sizes (e.g. 30, 32, 34)"
                          className="h-8 flex-1 min-w-[140px] rounded-[8px] border border-border-subtle bg-surface px-2 text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                        <input
                          type="number"
                          min={1}
                          value={pcsInputs[gIdx] || ''}
                          onChange={(e) =>
                            setPcsInputs((prev) => ({
                              ...prev,
                              [gIdx]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addSizesToGroup(gIdx);
                            }
                          }}
                          placeholder="Pcs each"
                          className="h-8 w-24 rounded-[8px] border border-border-subtle bg-surface px-2 text-body-sm text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                        <button
                          type="button"
                          onClick={() => addSizesToGroup(gIdx)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-[20px] bg-surface border border-border-subtle text-on-surface text-label-sm hover:bg-surface-hover shrink-0 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add size</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="rounded-[10px] border border-dashed border-border-subtle bg-surface p-2 flex flex-wrap items-center gap-1.5">
            <input
              id="modalNewColorGroupInput"
              type="text"
              value={newColorInput}
              onChange={(e) => setNewColorInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addColorGroups();
                }
              }}
              placeholder="Add color (e.g. Silver, Gold Plated, Rose Gold)"
              className="h-8 flex-1 min-w-[180px] rounded-[8px] border border-border-subtle bg-surface px-2 text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <button
              id="modalAddColorGroupBtn"
              type="button"
              onClick={addColorGroups}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-[20px] bg-on-surface text-surface text-label-sm hover:bg-on-surface/90 shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add color</span>
            </button>
          </div>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Weight / piece (approx, g)
          </span>
          <input
            id="modalWeightPc"
            type="number"
            step="any"
            min={0}
            value={weightPerPc}
            onChange={(e) => setWeightPerPc(e.target.value)}
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Total pieces
          </span>
          <input
            id="modalPieces"
            type="number"
            readOnly
            value={totalPcs}
            className="h-10 rounded-[10px] border border-border-subtle bg-surface-computed px-3 text-body-md text-on-surface tabular-nums cursor-default"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Total weight (approx)
          </span>
          <input
            id="modalTotalWeight"
            type="text"
            readOnly
            value={`${totalWeight.toFixed(1)} g`}
            className="h-10 rounded-[10px] border border-border-subtle bg-surface-computed px-3 text-body-md text-on-surface tabular-nums cursor-default"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Actual total weight (g)
          </span>
          <input
            type="number"
            step="any"
            value={actualTotalWeight}
            onChange={(e) => setActualTotalWeight(e.target.value)}
            placeholder="Filled after delivery"
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Order date
          </span>
          <input
            id="modalOrderDate"
            type="date"
            value={orderDate}
            onChange={(e) => setOrderDate(e.target.value)}
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Manufacturer
          </span>
          <select
            id="modalManufacturer"
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {manufacturers.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <span className="text-label-md text-on-surface-variant">
            Product image
          </span>
          <div className="rounded-[10px] border border-dashed border-border-subtle bg-surface-computed px-4 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {imageUrl ? (
                <img
                  id="modalImagePreview"
                  src={imageUrl}
                  alt="Selected product preview"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-[8px] object-cover bg-thumb-placeholder border border-border-subtle shrink-0"
                />
              ) : (
                <div
                  id="modalImagePlaceholder"
                  className="w-11 h-11 rounded-[8px] bg-thumb-placeholder text-on-surface-variant inline-flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <ImagePlus className="w-5 h-5" />
                </div>
              )}
              <div className="flex flex-col gap-0.5 min-w-0">
                <span
                  id="modalImageName"
                  className="text-body-sm text-on-surface truncate"
                >
                  {uploading ? 'Uploading...' : imageName}
                </span>
                <span className="text-label-sm text-on-surface-variant">
                  PNG, JPG or WEBP · Max 5 MB
                </span>
              </div>
            </div>
            <label className="inline-flex items-center gap-1.5 bg-surface text-on-surface border border-border-subtle px-4 py-2 rounded-full shadow-[0_2px_8px_rgba(24,24,36,0.05)] hover:bg-surface-hover cursor-pointer transition-colors shrink-0">
              <input
                id="modalImageInput"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleImageUpload}
                className="sr-only"
              />
              <CloudUpload className="w-4 h-4 text-on-surface-variant" />
              <span className="text-label-md">Upload image</span>
            </label>
          </div>
        </div>

        <label className="flex flex-col gap-1 sm:col-span-2">
          <span className="text-label-md text-on-surface-variant">Notes</span>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Hallmark instructions, polish finish, or batch remarks..."
            className="rounded-[10px] border border-border-subtle bg-surface p-3 text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <footer className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 mt-1 pt-3 border-t border-divider">
          <span className="text-label-sm text-on-surface-variant">
            Default Ordered · Pending on WhatsApp
          </span>
          <div className="flex items-center gap-3">
            <button
              id="cancelOrderDialogBtn"
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center bg-surface text-on-surface border border-border-subtle px-5 py-2 rounded-[10px] hover:bg-surface-hover cursor-pointer"
            >
              <span className="text-label-lg">Cancel</span>
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center justify-center bg-on-surface text-surface px-5 py-2 rounded-[10px] hover:bg-on-surface/90 cursor-pointer disabled:opacity-60"
            >
              <span className="text-label-lg">
                {saving ? 'Saving...' : 'Save order'}
              </span>
            </button>
          </div>
        </footer>
      </form>
    </>
  );
}

export function OrderFormModal({
  open,
  editingOrder,
  manufacturers,
  onClose,
  onSave,
  onNotify,
}: OrderFormModalProps) {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-[580px]"
      ariaLabelledBy="orderDialogTitle"
      className="p-7"
    >
      {open ? (
        <OrderFormInner
          key={editingOrder?.id ?? 'new'}
          editingOrder={editingOrder}
          manufacturers={manufacturers}
          onClose={onClose}
          onSave={onSave}
          onNotify={onNotify}
        />
      ) : null}
    </ModalShell>
  );
}
