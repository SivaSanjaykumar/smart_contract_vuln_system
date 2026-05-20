import { clsx } from 'clsx'

/* ─── Spinner ──────────────────────────────────────────────── */

const spinnerSizes = {
  xs:  'w-3 h-3 border',
  sm:  'w-4 h-4 border',
  md:  'w-6 h-6 border-2',
  lg:  'w-8 h-8 border-2',
  xl:  'w-12 h-12 border-[3px]',
}

const spinnerColors = {
  teal:   'border-white/10 border-t-[#00F5D4]',
  purple: 'border-white/10 border-t-[#7B61FF]',
  red:    'border-white/10 border-t-[#FF5470]',
  white:  'border-white/10 border-t-white/80',
}

export function Spinner({ size = 'md', color = 'teal', className }) {
  return (
    <div
      className={clsx(
        'rounded-full animate-spin',
        spinnerSizes[size],
        spinnerColors[color],
        className
      )}
    />
  )
}

/* ─── Skeleton ─────────────────────────────────────────────── */

export function Skeleton({ className, rounded = 'md' }) {
  const radiusMap = {
    none: 'rounded-none',
    sm:   'rounded',
    md:   'rounded-lg',
    lg:   'rounded-xl',
    xl:   'rounded-2xl',
    full: 'rounded-full',
  }
  return (
    <div
      className={clsx(
        'bg-white/5 animate-pulse',
        radiusMap[rounded],
        className
      )}
    />
  )
}

/* ─── Card skeleton presets ────────────────────────────────── */

export function StatCardSkeleton() {
  return (
    <div className="bg-[#0F1629] border border-white/6 rounded-2xl p-5 space-y-3">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-8 w-28" />
      <Skeleton className="h-2 w-full" rounded="full" />
    </div>
  )
}

export function VulnCardSkeleton() {
  return (
    <div className="bg-[#0F1629] border border-white/6 rounded-2xl p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="h-5 w-16" rounded="full" />
        <Skeleton className="h-4 w-40" />
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
      <div className="flex gap-2 pt-1">
        <Skeleton className="h-5 w-14" rounded="lg" />
        <Skeleton className="h-2 flex-1 mt-1.5" rounded="full" />
      </div>
    </div>
  )
}

export function ScannerSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(4)].map((_, i) => (
        <VulnCardSkeleton key={i} />
      ))}
    </div>
  )
}