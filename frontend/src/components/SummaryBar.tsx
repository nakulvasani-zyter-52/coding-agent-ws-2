import { useEffect, useState, useCallback } from 'react';
import { getSummary } from '../api/issues';
import type { Summary, Status } from '../types';
import { ErrorMessage } from './ErrorMessage';
import { LoadingSpinner } from './LoadingSpinner';

interface SummaryBarProps {
  /** Bumping this value triggers a re-fetch */
  refreshKey: number;
  /** Currently active status filter; used to highlight the active card */
  activeFilter: Status | '';
  onFilterChange: (status: Status | '') => void;
}

interface Card {
  key: Status;
  label: string;
  cssClass: string;
}

const CARDS: Card[] = [
  { key: 'open', label: 'Open', cssClass: 'summary-card--open' },
  { key: 'in_progress', label: 'In Progress', cssClass: 'summary-card--in-progress' },
  { key: 'done', label: 'Done', cssClass: 'summary-card--done' },
];

export function SummaryBar({ refreshKey, activeFilter, onFilterChange }: SummaryBarProps) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSummary();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch, refreshKey]);

  if (loading && !summary) {
    return (
      <div className="summary-bar" aria-label="Issue summary">
        <LoadingSpinner label="Loading summary…" />
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="summary-bar" aria-label="Issue summary">
        <ErrorMessage message={error} heading="Could not load summary" />
      </div>
    );
  }

  return (
    <section aria-label="Issue counts by status">
      <div className="summary-bar">
        {CARDS.map(({ key, label, cssClass }) => {
          const count = summary?.[key] ?? 0;
          const isActive = activeFilter === key;
          return (
            <button
              key={key}
              type="button"
              className={`summary-card ${cssClass}${isActive ? ' summary-card--active' : ''}`}
              onClick={() => onFilterChange(isActive ? '' : key)}
              aria-pressed={isActive}
              aria-label={`${label}: ${count} issues. Click to ${isActive ? 'clear filter' : 'filter by ' + label}`}
            >
              <div className="summary-card__count" aria-hidden="true">
                {loading ? '…' : count}
              </div>
              <div className="summary-card__label">{label}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
