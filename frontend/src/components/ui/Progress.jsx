import { clsx } from 'clsx'
import { motion } from 'framer-motion'

/**
 * Progress — animated progress/confidence bars
 *
 * variants: default | teal | red | amber | purple | gradient
 * sizes:    xs | sm | md | lg
 */

const trackSizes = {
  xs: 'h-0.5',
  sm: 'h-1',
  md: 'h-1.5',
  lg: 'h-2.5',
}

const fillColors = {
  default:  'bg-white/40',
  teal:     'bg-[#00F5D4] shadow-[0_0_8px_rgba(0,245,212,0.5)]',
  red:      'bg-[#FF5470] shadow-[0_0_8px_rgba(255,84,112,0.4)]',
  amber:    'bg-[#FFB84C] shadow-[0_0_8px_rgba(255,184,76,0.35)]',
  purple:   'bg-[#7B61FF] shadow-[0_0_8px_rgba(123,97,255,0.45)]',
  gradient: 'bg-gradient-to-r from-[#7B61FF] via-[#00F5D4] to-[#00F5D4]',
}

/** Pick fill color automatically from a 0–100 severity score */
function autoColor(value) {
  if (value >= 80) return 'red'
  if (value >= 60) return 'amber'
  if (value >= 40) return 'purple'
  return 'teal'
}

export function Progress({
  value = 0,          // 0–100
  max = 100,
  variant,            // if omitted, auto-picks by value
  size = 'sm',
  animated = true,
  showLabel = false,
  label,
  className,
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  const resolvedVariant = variant ?? autoColor(pct)

  return (
    <div className={clsx('w-full', className)}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && <span className="text-[11px] text-white/40 font-mono">{label}</span>}
          {showLabel && (
            <span className="text-[11px] font-semibold font-mono text-white/60">
              {Math.round(pct)}%
            </span>
          )}
        </div>
      )}
      <div
        className={clsx(
          'w-full rounded-full overflow-hidden bg-white/5',
          trackSizes[size]
        )}
      >
        {animated ? (
          <motion.div
            className={clsx('h-full rounded-full', fillColors[resolvedVariant])}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        ) : (
          <div
            className={clsx('h-full rounded-full', fillColors[resolvedVariant])}
            style={{ width: `${pct}%` }}
          />
        )}
      </div>
    </div>
  )
}

/* ─── Circular / Ring variant ─────────────────────────────── */

export function RingProgress({
  value = 0,
  size = 80,
  strokeWidth = 6,
  variant,
  children,
  className,
}) {
  const pct = Math.min(100, Math.max(0, value))
  const resolvedVariant = variant ?? autoColor(pct)
  const radius = (size - strokeWidth) / 2
  const circ = 2 * Math.PI * radius
  const offset = circ - (pct / 100) * circ

  const strokeColor = {
    teal:   '#00F5D4',
    red:    '#FF5470',
    amber:  '#FFB84C',
    purple: '#7B61FF',
    default:'rgba(255,255,255,0.4)',
    gradient:'url(#ringGrad)',
  }[resolvedVariant]

  return (
    <div className={clsx('relative inline-flex items-center justify-center', className)}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {resolvedVariant === 'gradient' && (
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7B61FF" />
              <stop offset="100%" stopColor="#00F5D4" />
            </linearGradient>
          </defs>
        )}
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  )
}