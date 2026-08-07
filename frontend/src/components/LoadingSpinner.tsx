interface LoadingSpinnerProps {
  size?: 'sm' | 'md';
  label?: string;
}

export function LoadingSpinner({ size = 'md', label = 'Loading…' }: LoadingSpinnerProps) {
  return (
    <span className="state-loading" aria-label={label}>
      <span
        className={`loading-spinner${size === 'sm' ? ' loading-spinner--sm' : ''}`}
        aria-hidden="true"
      />
      <span className="text-muted">{label}</span>
    </span>
  );
}
