'use client';

import { useState } from 'react';
import { Check, Store, X } from 'lucide-react';
import { ModalShell } from './ModalShell';
import type { ManufacturerRecord } from '@/lib/types';

interface ManufacturerModalProps {
  open: boolean;
  editing: ManufacturerRecord | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    phone: string;
    location: string;
    specialty: string;
  }) => Promise<void>;
  onError: (msg: string) => void;
}

function ManufacturerFormInner({
  editing,
  onClose,
  onSave,
  onError,
}: Omit<ManufacturerModalProps, 'open'>) {
  const [name, setName] = useState(editing?.name || '');
  const [phone, setPhone] = useState(editing?.phone || '');
  const [location, setLocation] = useState(editing?.location || '');
  const [specialty, setSpecialty] = useState(editing?.specialty || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      onError('Enter manufacturer name and WhatsApp number');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        id: editing?.id,
        name: name.trim(),
        phone: phone.trim(),
        location: location.trim(),
        specialty: specialty.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span
            className="w-9 h-9 rounded-full bg-nav-hover text-primary inline-flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Store className="w-[18px] h-[18px]" />
          </span>
          <h2 id="manufacturerDialogTitle" className="text-headline-md text-on-surface">
            {editing ? 'Edit manufacturer profile' : 'Add manufacturer'}
          </h2>
        </div>
        <button
          id="closeManufacturerDialogBtn"
          type="button"
          onClick={onClose}
          aria-label="Close manufacturer dialog"
          className="w-8 h-8 rounded-full bg-surface-muted text-on-surface-variant inline-flex items-center justify-center hover:bg-nav-hover hover:text-primary cursor-pointer"
        >
          <X className="w-[18px] h-[18px]" />
        </button>
      </header>

      <form
        id="manufacturerForm"
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="mfrNameInput"
            className="text-label-md text-on-surface"
          >
            Manufacturer / Karigar name
          </label>
          <input
            id="mfrNameInput"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Jaipur Silver Works"
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="mfrPhoneInput"
            className="text-label-md text-on-surface"
          >
            WhatsApp number
          </label>
          <input
            id="mfrPhoneInput"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. +91 98290 44120"
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 font-mono text-mono-sm text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="mfrLocationInput"
            className="text-label-md text-on-surface"
          >
            Location
          </label>
          <input
            id="mfrLocationInput"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Johari Bazar, Jaipur"
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="mfrSpecialtyInput"
            className="text-label-md text-on-surface"
          >
            Specialty / Notes
          </label>
          <input
            id="mfrSpecialtyInput"
            type="text"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="e.g. Bangles, kadas, and snake chains · 925 hallmarked"
            className="h-10 rounded-[10px] border border-border-subtle bg-surface px-3 text-body-md text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <footer className="flex items-center justify-end gap-3 pt-3 border-t border-divider">
          <button
            id="cancelManufacturerDialogBtn"
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center bg-surface text-on-surface border border-border-subtle px-5 py-2 rounded-[10px] hover:bg-surface-hover cursor-pointer"
          >
            <span className="text-label-lg">Cancel</span>
          </button>
          <button
            id="saveManufacturerBtn"
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 bg-on-surface text-surface px-5 py-2 rounded-[10px] hover:bg-on-surface/90 cursor-pointer disabled:opacity-60"
          >
            <Check className="w-[18px] h-[18px]" />
            <span className="text-label-lg">
              {saving ? 'Saving...' : 'Save profile'}
            </span>
          </button>
        </footer>
      </form>
    </>
  );
}

export function ManufacturerModal({
  open,
  editing,
  onClose,
  onSave,
  onError,
}: ManufacturerModalProps) {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-[480px]"
      ariaLabelledBy="manufacturerDialogTitle"
      className="p-7"
    >
      {open ? (
        <ManufacturerFormInner
          key={editing?.id ?? 'new'}
          editing={editing}
          onClose={onClose}
          onSave={onSave}
          onError={onError}
        />
      ) : null}
    </ModalShell>
  );
}
