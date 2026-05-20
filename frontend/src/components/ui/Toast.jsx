import { clsx } from 'clsx'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import { createContext, useContext, useState, useCallback } from 'react'

/* ─── Toast context & hook ─────────────────────────────────── */

const ToastCtx = createContext(null)

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

let idCounter = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback(({ message, type = 'info', duration = 4000, title }) => {
    const id = ++idCounter
    setToasts(t => [...t, { id, message, type, title }])
    if (duration > 0) {
      setTimeout(() => dismiss(id), duration)
    }
    return id
  }, [])

  const dismiss = useCallback((id) => {
    setToasts(t => t.filter(toast => toast.id !== id))
  }, [])

  const toast = {
    success: (msg, opts) => push({ message: msg, type: 'success', ...opts }),
    error:   (msg, opts) => push({ message: msg, type: 'error',   ...opts }),
    warning: (msg, opts) => push({ message: msg, type: 'warning', ...opts }),
    info:    (msg, opts) => push({ message: msg, type: 'info',    ...opts }),
    dismiss,
  }

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastCtx.Provider>
  )
}

/* ─── Toast config ─────────────────────────────────────────── */

const config = {
  success: {
    icon: CheckCircle2,
    bar:  'bg-[#00F5D4]',
    icon_class: 'text-[#00F5D4]',
    label: 'bg-[#00F5D4]/10 border-[#00F5D4]/20',
  },
  error: {
    icon: XCircle,
    bar:  'bg-[#FF5470]',
    icon_class: 'text-[#FF5470]',
    label: 'bg-[#FF5470]/8 border-[#FF5470]/20',
  },
  warning: {
    icon: AlertTriangle,
    bar:  'bg-[#FFB84C]',
    icon_class: 'text-[#FFB84C]',
    label: 'bg-[#FFB84C]/8 border-[#FFB84C]/20',
  },
  info: {
    icon: Info,
    bar:  'bg-[#7B61FF]',
    icon_class: 'text-[#7B61FF]',
    label: 'bg-[#7B61FF]/8 border-[#7B61FF]/20',
  },
}

/* ─── Single toast ─────────────────────────────────────────── */

function Toast({ id, message, type, title, onDismiss }) {
  const { icon: Icon, bar, icon_class, label } = config[type] ?? config.info

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.94 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className={clsx(
        'relative flex items-start gap-3 w-80 p-4 rounded-xl overflow-hidden',
        'bg-[#0F1629] border shadow-[0_8px_32px_rgba(0,0,0,0.5)]',
        label
      )}
    >
      {/* left accent bar */}
      <div className={clsx('absolute left-0 top-0 bottom-0 w-[3px]', bar)} />

      <Icon size={16} className={clsx('flex-shrink-0 mt-0.5', icon_class)} />

      <div className="flex-1 min-w-0">
        {title && (
          <p className="text-xs font-bold text-white mb-0.5 font-['Syne',sans-serif]">{title}</p>
        )}
        <p className="text-xs text-white/60 leading-relaxed">{message}</p>
      </div>

      <button
        onClick={() => onDismiss(id)}
        className="flex-shrink-0 p-0.5 text-white/20 hover:text-white/50 transition-colors rounded"
      >
        <X size={13} />
      </button>
    </motion.div>
  )
}

/* ─── Container ────────────────────────────────────────────── */

function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 items-end">
      <AnimatePresence mode="popLayout">
        {toasts.map(t => (
          <Toast key={t.id} {...t} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  )
}