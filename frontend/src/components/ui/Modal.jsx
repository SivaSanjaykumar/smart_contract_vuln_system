import { clsx } from 'clsx'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect } from 'react'

/**
 * Modal — portal-style overlay dialog
 *
 * Usage:
 *   <Modal open={open} onClose={() => setOpen(false)} title="Vulnerability Detail">
 *     ...content
 *   </Modal>
 */

const widths = {
  sm:   'max-w-sm',
  md:   'max-w-lg',
  lg:   'max-w-2xl',
  xl:   'max-w-4xl',
  full: 'max-w-[95vw]',
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
  className,
  closeOnOverlay = true,
}) {
  // close on Escape
  useEffect(() => {
    if (!open) return
    function handler(e) { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  // lock scroll
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeOnOverlay ? onClose : undefined}
          />

          {/* Panel */}
          <motion.div
            className={clsx(
              'relative w-full z-10',
              'bg-[#0A0E1A] border border-white/10 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.7)]',
              'flex flex-col max-h-[90vh]',
              widths[size],
              className
            )}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {/* Header */}
            {(title || onClose) && (
              <div className="flex items-start justify-between p-5 pb-4 border-b border-white/6 flex-shrink-0">
                <div>
                  {title && (
                    <h2 className="text-base font-bold text-white font-['Syne',sans-serif]">
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p className="text-xs text-white/40 mt-0.5 font-mono">{subtitle}</p>
                  )}
                </div>
                {onClose && (
                  <button
                    onClick={onClose}
                    className="ml-4 p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/6 transition-colors"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            )}

            {/* Body */}
            <div className="overflow-y-auto flex-1 p-5">
              {children}
            </div>

            {/* Footer */}
            {footer && (
              <div className="border-t border-white/6 p-5 flex-shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

/* ─── Confirm dialog ───────────────────────────────────────── */

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      {description && (
        <p className="text-sm text-white/50 leading-relaxed mb-5">{description}</p>
      )}
      <div className="flex gap-3 justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm text-white/50 hover:text-white hover:bg-white/6 rounded-lg transition-colors"
        >
          {cancelLabel}
        </button>
        <button
          onClick={() => { onConfirm?.(); onClose?.() }}
          className={clsx(
            'px-4 py-2 text-sm font-semibold rounded-lg transition-colors',
            danger
              ? 'bg-[#FF5470]/15 text-[#FF5470] hover:bg-[#FF5470]/25 border border-[#FF5470]/25'
              : 'bg-[#00F5D4] text-[#0A0E1A] hover:bg-[#00dfc0]'
          )}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}