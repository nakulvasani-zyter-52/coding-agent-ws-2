interface ErrorMessageProps {
  message: string;
  /** Optional heading above the message (default: "Error") */
  heading?: string;
}

export function ErrorMessage({ message, heading = 'Error' }: ErrorMessageProps) {
  return (
    <div className="error-message" role="alert">
      <em className="error-message__icon" aria-hidden="true">!</em>
      <span className="error-message__text">
        {heading !== 'Error' && <strong>{heading}: </strong>}
        {message}
      </span>
    </div>
  );
}
