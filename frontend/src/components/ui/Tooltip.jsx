import { clsx } from 'clsx'
import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * Tooltip — lightweight hover tooltip
 *
 * Usage:
 *   <Tooltip content="Explain something">
 *     <button>Hover me</button>
 *   </Tooltip>
 */

const placements = {
  top:    'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left:   'right-full top-1/2 -translate-y-1/2 mr-2',
  right:  'left-full top-1/2 -translate-y-1/2 ml-2',
}

const arrowPlacement = {
  top:    'top-full left-1/2 -translate-x-1/2 border-t-[#1E2A44] border-l-transparent border-r-transparent border-b-transparent',
  bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-[#1E2A44] border-l-transparent border-r-transparent border-t-transparent',
  left:   'left-full top-1/2 -translate-y-1/2 border-l-[#1E2A44] border-t-transparent border-b-transparent border-r-transparent',
  right:  'right-full top-1/2 -translate-y-1/2 border-r-[#1E2A44] border-t-transparent border-b-transparent border-l-transparent',
}

export function Tooltip({
  children,
  content,
  placement = 'top',
  delay = 150,
  className,
  disabled = false,
}) {
  const [visible, setVisible] = useState(false)
  const timer = useRef(null)

  if (!content || disabled) return <>{children}</>

  function show() {
    timer.current = setTimeout(() => setVisible(true), delay)
  }
  function hide() {
    clearTimeout(timer.current)
    setVisible(false)
  }

  return (
    <div className="relative inline-flex" onMouseEnter={show} onMouseLeave={hide}>
      {children}
      <AnimatePresence>
        {visible && (
          <motion.div
            className={clsx('absolute z-50 pointer-events-none', placements[placement])}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.12 }}
          >
            <div
              className={clsx(
                'px-2.5 py-1.5 rounded-lg text-xs text-white/80 font-medium whitespace-nowrap',
                'bg-[#1E2A44] border border-white/10 shadow-xl',
                'font-["Syne",sans-serif]',
                className
              )}
            >
              {content}
            </div>
            <div
              className={clsx(
                'absolute w-0 h-0 border-4',
                arrowPlacement[placement]
              )}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}