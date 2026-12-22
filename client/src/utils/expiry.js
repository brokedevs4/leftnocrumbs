import { useEffect, useState } from 'react'

export function getExpiryMs(dealOrDate) {
  const raw = dealOrDate && typeof dealOrDate === 'object' && !(dealOrDate instanceof Date)
    ? (dealOrDate.expiresAt ?? dealOrDate.pickupDeadline)
    : dealOrDate
  if (!raw) return null
  if (raw instanceof Date) {
    const ms = raw.getTime()
    return Number.isNaN(ms) ? null : ms
  }
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    // Ignore display-only time strings like "10:30 PM" that cannot be parsed reliably
    if (/^\d{1,2}:\d{2}(\s*[AP]M)?$/i.test(trimmed)) return null
    const parsed = Date.parse(trimmed)
    return Number.isNaN(parsed) ? null : parsed
  }
  return null
}

export function isDealExpired(dealOrDate, now = Date.now()) {
  const expiryMs = getExpiryMs(dealOrDate)
  return expiryMs !== null && expiryMs <= now
}

export function formatTimeRemaining(expiresAt, now = Date.now(), { includeSeconds = false } = {}) {
  const expiryMs = getExpiryMs(expiresAt)
  if (expiryMs === null) return null

  const remainingMs = expiryMs - now
  if (remainingMs <= 0) {
    return { expired: true, urgent: true, label: 'Expired', remainingMs: 0 }
  }

  const totalSeconds = Math.floor(remainingMs / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const urgent = remainingMs <= 30 * 60 * 1000

  let label
  if (days > 0) {
    label = `Expires in ${days}d ${hours}h`
  } else if (hours > 0) {
    label = includeSeconds
      ? `Expires in ${hours}h ${minutes}m ${seconds}s`
      : `Expires in ${hours}h ${minutes}m`
  } else if (minutes > 0) {
    label = `Expires in ${minutes}m ${seconds}s`
  } else {
    label = `Expires in ${seconds}s`
  }

  return { expired: false, urgent, label, remainingMs }
}

export function formatExpiryDateTime(expiresAt) {
  const expiryMs = getExpiryMs(expiresAt)
  if (expiryMs === null) return ''
  const date = new Date(expiryMs)
  const now = new Date()
  const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)

  const timeText = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  if (dayKey(date) === dayKey(now)) return `Today, ${timeText}`
  if (dayKey(date) === dayKey(tomorrow)) return `Tomorrow, ${timeText}`
  const dateText = date.toLocaleDateString([], { month: 'short', day: 'numeric' })
  return `${dateText}, ${timeText}`
}

export function toDateTimeLocalValue(dateOrIso) {
  const ms = getExpiryMs(dateOrIso)
  if (ms === null) return ''
  const date = new Date(ms)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}
