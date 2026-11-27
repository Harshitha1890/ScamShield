import { X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmTone = 'primary',
  onConfirm,
  onCancel,
  children,
}) {
  if (!isOpen) return null;

  const btnClass =
    confirmTone === 'danger'
      ? 'btn-danger'
      : confirmTone === 'teal'
      ? 'btn-teal'
      : 'btn-primary';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="confirm-modal-title" className="modal-title">
            {title}
          </h3>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onCancel}
            aria-label="Close modal"
            style={{ padding: '4px 8px' }}
          >
            <X size={16} />
          </button>
        </div>

        {message && (
          <p style={{ margin: '0 0 12px', fontSize: '13.5px', color: '#334155' }}>{message}</p>
        )}

        {children}

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className={`btn ${btnClass}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
