import type { Status } from '../types';
import { STATUS_LABELS } from '../types';

interface StatusBadgeProps {
  status: Status;
}

const statusClass: Record<Status, string> = {
  open: 'status-badge--open',
  in_progress: 'status-badge--in-progress',
  done: 'status-badge--done',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge ${statusClass[status]}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}
