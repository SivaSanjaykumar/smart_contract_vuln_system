import { clsx } from 'clsx'

const variants = {
  critical: 'bg-[#FF5470]/10 text-[#FF5470] border border-[#FF5470]/25 shadow-[0_0_12px_rgba(255,84,112,0.08)]',
  high:     'bg-[#FFB84C]/10 text-[#FFB84C] border border-[#FFB84C]/25 shadow-[0_0_12px_rgba(255,184,76,0.08)]',
  medium:   'bg-[#7B61FF]/10 text-[#7B61FF] border border-[#7B61FF]/25 shadow-[0_0_12px_rgba(123,97,255,0.08)]',
  low:      'bg-[#00F5D4]/10 text-[#00F5D4] border border-[#00F5D4]/25 shadow-[0_0_12px_rgba(0,245,212,0.08)]',
  info:     'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/25',
  success:  'bg-[#00F5D4]/10 text-[#00F5D4] border border-[#00F5D4]/25',
  warning:  'bg-[#FFB84C]/10 text-[#FFB84C] border border-[#FFB84C]/25',
  ghost:    'bg-white/5 text-white/50 border border-white/10',
  outline:  'bg-transparent text-white/60 border border-white/15',
}

const sizes = {
  xs:  'text-[10px] px-2 py-0.5 tracking-[0.6px]',
  sm:  'text-[11px] px-2.5 py-1 tracking-[0.5px]',
  md:  'text-xs px-3 py-1 tracking-[0.4px]',
}

export function Badge({
  children,
  variant = 'ghost',
  size = 'sm',
  dot = false,
  pulse = false,
  className,
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full font-semibold uppercase font-mono',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {dot && (
        <span
          className={clsx(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            pulse && 'animate-pulse',
            variant === 'critical' && 'bg-[#FF5470]',
            variant === 'high'     && 'bg-[#FFB84C]',
            variant === 'medium'   && 'bg-[#7B61FF]',
            variant === 'low'      && 'bg-[#00F5D4]',
            variant === 'success'  && 'bg-[#00F5D4]',
            variant === 'info'     && 'bg-[#3B82F6]',
            variant === 'warning'  && 'bg-[#FFB84C]',
            (variant === 'ghost' || variant === 'outline') && 'bg-white/40',
          )}
        />
      )}
      {children}
    </span>
  )
}