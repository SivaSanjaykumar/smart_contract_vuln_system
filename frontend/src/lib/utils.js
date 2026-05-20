import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Drop-in cn() helper — merges Tailwind classes safely */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/** Severity helpers */
export const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info']

export function severityVariant(sev) {
  return { critical: 'critical', high: 'high', medium: 'medium', low: 'low' }[
    sev?.toLowerCase()
  ] ?? 'ghost'
}

export function severityColor(sev) {
  return {
    critical: '#FF5470',
    high:     '#FFB84C',
    medium:   '#7B61FF',
    low:      '#00F5D4',
  }[sev?.toLowerCase()] ?? 'rgba(255,255,255,0.4)'
}

export function severityScore(vulns = []) {
  if (!vulns.length) return 100
  const penalty = vulns.reduce((acc, v) => {
    const p = { critical: 25, high: 15, medium: 8, low: 3 }[v.severity?.toLowerCase()] ?? 0
    return acc + p
  }, 0)
  return Math.max(0, 100 - penalty)
}

export function scoreLabel(score) {
  if (score >= 90) return { label: 'Secure',    color: '#00F5D4' }
  if (score >= 70) return { label: 'Fair',      color: '#7B61FF' }
  if (score >= 50) return { label: 'At Risk',   color: '#FFB84C' }
  return              { label: 'Critical',  color: '#FF5470' }
}

/** Format a unix timestamp or Date to relative time */
export function timeAgo(date) {
  const diff = (Date.now() - new Date(date).getTime()) / 1000
  if (diff < 60)   return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

/** Truncate an Ethereum address */
export function truncateAddress(addr = '') {
  if (addr.length < 12) return addr
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`
}