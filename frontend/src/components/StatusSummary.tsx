import { useEffect, useState, useCallback } from 'react'
import { getSummary } from '../api/issues'
import type { IssueSummary } from '../types'
import { STATUS_LABELS } from '../types'

interface StatusSummaryProps {
  /** Signal to trigger a refresh (increment this value externally) */
  refreshKey?: number
}

export function StatusSummary({ refreshKey = 0 }: StatusSummaryProps) {
  const [summary, setSummary] = useState<IssueSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getSummary()
      setSummary(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load summary')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, refreshKey])

  if (loading) {
    return (
      <div className="status-summary status-summary--loading" aria-busy="true">
        <div className="loading-spinner" aria-hidden="true" />
        <span className="sr-only">Loading summary…</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="status-summary">
        <div className="alert alert--error" role="alert">
          <span className="alert__title">Summary unavailable</span>
          <span>{error}</span>
        </div>
      </div>
    )
  }

  if (!summary) return null

  return (
    <div className="status-summary" role="region" aria-label="Issue counts by status">
      <div className="status-summary__grid">
        <div className="status-summary__item status-summary__item--open">
          <span className="status-summary__count">{summary.open}</span>
          <span className="status-summary__label">{STATUS_LABELS.open}</span>
        </div>
        <div className="status-summary__item status-summary__item--in_progress">
          <span className="status-summary__count">{summary.in_progress}</span>
          <span className="status-summary__label">{STATUS_LABELS.in_progress}</span>
        </div>
        <div className="status-summary__item status-summary__item--done">
          <span className="status-summary__count">{summary.done}</span>
          <span className="status-summary__label">{STATUS_LABELS.done}</span>
        </div>
      </div>
    </div>
  )
}
