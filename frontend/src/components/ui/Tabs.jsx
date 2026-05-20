import { clsx } from 'clsx'
import { motion } from 'framer-motion'
import { createContext, useContext, useState } from 'react'

/* ─── Context ──────────────────────────────────────────────── */
const TabsCtx = createContext(null)

/* ─── Root ─────────────────────────────────────────────────── */

export function Tabs({ children, defaultValue, value: controlled, onChange, className }) {
  const [internal, setInternal] = useState(defaultValue ?? '')
  const active = controlled ?? internal

  function select(v) {
    setInternal(v)
    onChange?.(v)
  }

  return (
    <TabsCtx.Provider value={{ active, select }}>
      <div className={clsx('w-full', className)}>{children}</div>
    </TabsCtx.Provider>
  )
}

/* ─── Tab list ─────────────────────────────────────────────── */

/**
 * variant: line | pill | block
 */
export function TabList({ children, className, variant = 'line' }) {
  const wrappers = {
    line:  'border-b border-white/6 flex gap-1',
    pill:  'bg-white/4 border border-white/6 rounded-xl p-1 flex gap-1',
    block: 'flex gap-0 border border-white/6 rounded-xl overflow-hidden divide-x divide-white/6',
  }
  return (
    <div className={clsx(wrappers[variant], className)} role="tablist">
      {children}
    </div>
  )
}

/* ─── Single Tab trigger ───────────────────────────────────── */

export function Tab({ children, value, icon: Icon, badge, variant = 'line', disabled = false }) {
  const { active, select } = useContext(TabsCtx)
  const isActive = active === value

  const lineStyle = clsx(
    'relative px-4 py-2.5 text-sm font-semibold transition-colors duration-200 cursor-pointer select-none',
    'font-["Syne",sans-serif]',
    isActive ? 'text-[#00F5D4]' : 'text-white/35 hover:text-white/70',
    disabled && 'opacity-30 cursor-not-allowed pointer-events-none'
  )

  const pillStyle = clsx(
    'relative px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-200 cursor-pointer select-none',
    'font-["Syne",sans-serif]',
    isActive ? 'text-white' : 'text-white/35 hover:text-white/60',
    disabled && 'opacity-30 cursor-not-allowed pointer-events-none'
  )

  const blockStyle = clsx(
    'flex-1 px-4 py-2 text-xs font-semibold text-center transition-colors duration-200 cursor-pointer select-none',
    'font-["Syne",sans-serif]',
    isActive ? 'bg-white/8 text-white' : 'text-white/35 hover:text-white/60 hover:bg-white/3',
    disabled && 'opacity-30 cursor-not-allowed pointer-events-none'
  )

  return (
    <button
      role="tab"
      aria-selected={isActive}
      disabled={disabled}
      onClick={() => !disabled && select(value)}
      className={variant === 'pill' ? pillStyle : variant === 'block' ? blockStyle : lineStyle}
    >
      {/* pill/block: colored bg */}
      {(variant === 'pill' || variant === 'block') && isActive && (
        <motion.div
          layoutId={`tab-bg-${variant}`}
          className={clsx(
            'absolute inset-0',
            variant === 'pill' ? 'bg-white/10 rounded-lg' : 'bg-white/8'
          )}
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        />
      )}

      <span className="relative flex items-center gap-2">
        {Icon && <Icon size={13} />}
        {children}
        {badge !== undefined && (
          <span className={clsx(
            'text-[10px] font-bold px-1.5 py-0.5 rounded-full font-mono',
            isActive
              ? 'bg-[#00F5D4]/20 text-[#00F5D4]'
              : 'bg-white/8 text-white/40'
          )}>
            {badge}
          </span>
        )}
      </span>

      {/* line variant indicator */}
      {variant === 'line' && isActive && (
        <motion.div
          layoutId="tab-underline"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#00F5D4] rounded-full"
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        />
      )}
    </button>
  )
}

/* ─── Panel ────────────────────────────────────────────────── */

export function TabPanel({ children, value, className }) {
  const { active } = useContext(TabsCtx)
  if (active !== value) return null
  return (
    <motion.div
      key={value}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={className}
      role="tabpanel"
    >
      {children}
    </motion.div>
  )
}