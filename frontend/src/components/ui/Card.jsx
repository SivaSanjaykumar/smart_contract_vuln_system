import { clsx } from 'clsx'
import { motion } from 'framer-motion'

/**
 * Card — base surface container
 *
 * variants:
 *   default  — standard dark card with border
 *   elevated — subtle inner glow, for featured content
 *   glass    — frosted glass look
 *   critical / high / medium / low — severity-tinted cards
 */

const variants = {
  default:  'bg-[#0F1629] border border-white/6',
  elevated: 'bg-[#0F1629] border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)]',
  glass:    'bg-white/3 border border-white/8 backdrop-blur-xl',
  critical: 'bg-[#FF5470]/5 border border-[#FF5470]/15',
  high:     'bg-[#FFB84C]/5 border border-[#FFB84C]/15',
  medium:   'bg-[#7B61FF]/5 border border-[#7B61FF]/15',
  low:      'bg-[#00F5D4]/5 border border-[#00F5D4]/12',
}

const accentBar = {
  critical: 'before:bg-[#FF5470]',
  high:     'before:bg-[#FFB84C]',
  medium:   'before:bg-[#7B61FF]',
  low:      'before:bg-[#00F5D4]',
}

export function Card({
  children,
  variant = 'default',
  className,
  hover = false,
  accentLeft = false,
  padding = 'md',
  animate = false,
  onClick,
}) {
  const paddingClass = {
    none: '',
    sm:   'p-3',
    md:   'p-5',
    lg:   'p-6',
    xl:   'p-8',
  }[padding]

  const Comp = animate ? motion.div : 'div'
  const animProps = animate
    ? { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3 } }
    : {}

  return (
    <Comp
      {...animProps}
      onClick={onClick}
      className={clsx(
        'rounded-2xl relative overflow-hidden',
        variants[variant],
        paddingClass,
        accentLeft && [
          'before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:rounded-l-full',
          accentBar[variant] ?? 'before:bg-white/20',
          'pl-5',
        ],
        hover && 'cursor-pointer transition-all duration-200 hover:border-white/15 hover:bg-white/4',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {children}
    </Comp>
  )
}

/* ─── Card sub-parts ──────────────────────────────────────── */

export function CardHeader({ children, className, border = false }) {
  return (
    <div
      className={clsx(
        'flex items-center justify-between',
        border && 'pb-4 mb-4 border-b border-white/6',
        className
      )}
    >
      {children}
    </div>
  )
}

export function CardTitle({ children, className }) {
  return (
    <h3
      className={clsx(
        'text-sm font-semibold text-white/50 uppercase tracking-[0.08em] font-["Syne",sans-serif]',
        className
      )}
    >
      {children}
    </h3>
  )
}

export function CardBody({ children, className }) {
  return <div className={clsx('', className)}>{children}</div>
}

export function CardFooter({ children, className, border = true }) {
  return (
    <div
      className={clsx(
        'flex items-center justify-between',
        border && 'pt-4 mt-4 border-t border-white/6',
        className
      )}
    >
      {children}
    </div>
  )
}