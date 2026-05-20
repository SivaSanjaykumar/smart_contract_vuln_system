import { clsx } from 'clsx'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

const variants = {
  primary: clsx(
    'bg-[#00F5D4] text-[#0A0E1A] font-bold',
    'hover:bg-[#00dfc0] hover:shadow-[0_0_24px_rgba(0,245,212,0.3)]',
    'active:scale-[0.97]',
    'border border-[#00F5D4]/0'
  ),
  secondary: clsx(
    'bg-white/5 text-white/80 font-medium',
    'border border-white/10',
    'hover:bg-white/10 hover:border-white/20 hover:text-white',
    'active:scale-[0.97]'
  ),
  danger: clsx(
    'bg-[#FF5470]/10 text-[#FF5470] font-semibold',
    'border border-[#FF5470]/25',
    'hover:bg-[#FF5470]/20 hover:shadow-[0_0_16px_rgba(255,84,112,0.2)]',
    'active:scale-[0.97]'
  ),
  ghost: clsx(
    'bg-transparent text-white/50 font-medium',
    'border border-transparent',
    'hover:bg-white/5 hover:text-white/80',
    'active:scale-[0.97]'
  ),
  outline: clsx(
    'bg-transparent text-[#00F5D4] font-semibold',
    'border border-[#00F5D4]/40',
    'hover:bg-[#00F5D4]/8 hover:border-[#00F5D4]/70 hover:shadow-[0_0_14px_rgba(0,245,212,0.15)]',
    'active:scale-[0.97]'
  ),
}

const sizes = {
  xs: 'h-7 px-3 text-xs rounded-lg gap-1.5',
  sm: 'h-8 px-4 text-xs rounded-lg gap-2',
  md: 'h-10 px-5 text-sm rounded-xl gap-2',
  lg: 'h-12 px-7 text-base rounded-xl gap-2.5',
  xl: 'h-14 px-8 text-lg rounded-2xl gap-3',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  iconRight: IconRight,
  className,
  onClick,
  type = 'button',
  fullWidth = false,
}) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
      transition={{ duration: 0.1 }}
      disabled={disabled || loading}
      onClick={onClick}
      className={clsx(
        'relative inline-flex items-center justify-center font-["Syne",sans-serif]',
        'transition-all duration-200 cursor-pointer select-none',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4]/50',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
    >
      {loading ? (
        <Loader2 className="animate-spin" size={size === 'xs' || size === 'sm' ? 12 : 14} />
      ) : Icon ? (
        <Icon size={size === 'xs' || size === 'sm' ? 12 : size === 'lg' || size === 'xl' ? 18 : 14} />
      ) : null}

      <span>{children}</span>

      {!loading && IconRight && (
        <IconRight size={size === 'xs' || size === 'sm' ? 12 : 14} />
      )}
    </motion.button>
  )
}