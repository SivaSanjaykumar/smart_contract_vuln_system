import { clsx } from 'clsx'
import { motion } from 'framer-motion'

/* ─── Divider ──────────────────────────────────────────────── */

export function Divider({ label, className, vertical = false }) {
  if (vertical) {
    return (
      <div className={clsx('self-stretch w-px bg-white/6', className)} />
    )
  }
  if (label) {
    return (
      <div className={clsx('flex items-center gap-3 my-2', className)}>
        <div className="flex-1 h-px bg-white/6" />
        <span className="text-[11px] text-white/25 uppercase tracking-widest font-mono select-none">{label}</span>
        <div className="flex-1 h-px bg-white/6" />
      </div>
    )
  }
  return <div className={clsx('h-px w-full bg-white/6 my-2', className)} />
}

/* ─── Empty State ──────────────────────────────────────────── */

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  size = 'md',
}) {
  const iconSize = size === 'sm' ? 20 : size === 'lg' ? 32 : 24
  const iconWrap = size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={clsx(
        'flex flex-col items-center justify-center text-center',
        size === 'sm' ? 'py-8 px-4 gap-2' : size === 'lg' ? 'py-16 px-8 gap-4' : 'py-12 px-6 gap-3',
        className
      )}
    >
      {Icon && (
        <div
          className={clsx(
            'rounded-2xl bg-white/4 border border-white/8 flex items-center justify-center mb-1',
            iconWrap
          )}
        >
          <Icon size={iconSize} className="text-white/20" />
        </div>
      )}
      {title && (
        <p className={clsx(
          'font-semibold text-white/50 font-["Syne",sans-serif]',
          size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base'
        )}>
          {title}
        </p>
      )}
      {description && (
        <p className={clsx(
          'text-white/25 leading-relaxed max-w-xs',
          size === 'sm' ? 'text-xs' : 'text-sm'
        )}>
          {description}
        </p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </motion.div>
  )
}

/* ─── Stat line (small label + value pair) ─────────────────── */

export function StatLine({ label, value, accent = false, mono = false }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/4 last:border-0">
      <span className="text-xs text-white/35">{label}</span>
      <span className={clsx(
        'text-xs font-semibold',
        mono && 'font-mono',
        accent ? 'text-[#00F5D4]' : 'text-white/70'
      )}>
        {value}
      </span>
    </div>
  )
}

/* ─── Section header ───────────────────────────────────────── */

export function SectionHeader({ title, subtitle, action, className }) {
  return (
    <div className={clsx('flex items-center justify-between mb-4', className)}>
      <div>
        <h2 className="text-sm font-bold text-white/60 uppercase tracking-[0.08em] font-['Syne',sans-serif]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-white/25 mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}