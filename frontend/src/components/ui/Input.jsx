import { clsx } from 'clsx'
import { forwardRef } from 'react'

/**
 * Input — text input with optional left/right adornments
 * Textarea — multiline code/text area
 * Select — styled dropdown
 */

const baseInput = clsx(
  'w-full bg-white/4 border border-white/8 rounded-xl',
  'text-sm text-white placeholder:text-white/25',
  'font-["Syne",sans-serif]',
  'transition-all duration-200',
  'focus:outline-none focus:border-[#00F5D4]/50 focus:bg-white/6 focus:shadow-[0_0_0_3px_rgba(0,245,212,0.08)]',
  'hover:border-white/15',
  'disabled:opacity-40 disabled:cursor-not-allowed',
)

/* ─── Text Input ───────────────────────────────────────────── */
export const Input = forwardRef(function Input(
  { className, leftIcon: LeftIcon, rightIcon: RightIcon, error, hint, label, id, size = 'md', ...props },
  ref
) {
  const sizeClass = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-5 text-base',
  }[size]

  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-white/40 uppercase tracking-[0.07em] font-['Syne',sans-serif]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {LeftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none">
            <LeftIcon size={15} />
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            baseInput,
            sizeClass,
            LeftIcon  && 'pl-9',
            RightIcon && 'pr-9',
            error && 'border-[#FF5470]/50 focus:border-[#FF5470]/70 focus:shadow-[0_0_0_3px_rgba(255,84,112,0.1)]',
            className
          )}
          {...props}
        />
        {RightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none">
            <RightIcon size={15} />
          </div>
        )}
      </div>
      {(error || hint) && (
        <p className={clsx('text-xs', error ? 'text-[#FF5470]' : 'text-white/30')}>
          {error || hint}
        </p>
      )}
    </div>
  )
})

/* ─── Textarea ─────────────────────────────────────────────── */
export const Textarea = forwardRef(function Textarea(
  { className, label, id, error, hint, mono = false, rows = 6, ...props },
  ref
) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-white/40 uppercase tracking-[0.07em] font-['Syne',sans-serif]"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={clsx(
          baseInput,
          'resize-none py-3 px-4 leading-relaxed',
          mono && 'font-["JetBrains_Mono",monospace] text-[13px]',
          error && 'border-[#FF5470]/50',
          className
        )}
        {...props}
      />
      {(error || hint) && (
        <p className={clsx('text-xs', error ? 'text-[#FF5470]' : 'text-white/30')}>
          {error || hint}
        </p>
      )}
    </div>
  )
})

/* ─── Select ───────────────────────────────────────────────── */
export const Select = forwardRef(function Select(
  { className, label, id, children, error, hint, ...props },
  ref
) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-white/40 uppercase tracking-[0.07em] font-['Syne',sans-serif]"
        >
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={inputId}
        className={clsx(
          baseInput,
          'h-10 px-4 cursor-pointer appearance-none',
          'bg-[image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\' viewBox=\'0 0 12 8\'%3E%3Cpath d=\'M1 1l5 5 5-5\' stroke=\'rgba(255,255,255,0.3)\' stroke-width=\'1.5\' fill=\'none\' stroke-linecap=\'round\'/%3E%3C/svg%3E")]',
          'bg-no-repeat bg-[right_14px_center]',
          error && 'border-[#FF5470]/50',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {(error || hint) && (
        <p className={clsx('text-xs', error ? 'text-[#FF5470]' : 'text-white/30')}>
          {error || hint}
        </p>
      )}
    </div>
  )
})