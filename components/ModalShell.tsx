'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  maxWidthClass?: string;
  ariaLabelledBy?: string;
  className?: string;
  children: React.ReactNode;
}

export function ModalShell({
  open,
  onClose,
  maxWidthClass = 'max-w-[560px]',
  ariaLabelledBy,
  className = 'p-6 md:p-7',
  children,
}: ModalShellProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto print:static print:inset-auto print:block print:p-0 print:overflow-visible"
          role="dialog"
          aria-modal="true"
          aria-labelledby={ariaLabelledBy}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px] no-print"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className={`relative z-10 w-full ${maxWidthClass} max-h-[calc(100vh-2rem)] overflow-y-auto bg-surface rounded-[18px] shadow-[0_18px_48px_rgba(29,22,38,0.2)] text-on-surface print:max-h-none print:overflow-visible print:rounded-none print:shadow-none ${className}`}
          >
            {children}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
