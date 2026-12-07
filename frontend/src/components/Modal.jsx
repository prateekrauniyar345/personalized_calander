import React, { useEffect } from 'react';
import { Trash2 } from 'lucide-react';

export default function Modal({
  title,
  submitLabel = 'Create',
  onClose,
  onSave,
  onDelete,
  footer,
  children,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const content = (
    <>
      <div className="panel-head">
        <h2>{title}</h2>
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label="Close modal"
        >
          ×
        </button>
      </div>
      {children}
      {footer || (
        <div className="modal-actions">
          {onDelete && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={onDelete}
            >
              <Trash2 size={15} /> Delete
            </button>
          )}
          <button
            type="button"
            className="btn btn-quiet"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {submitLabel}
          </button>
        </div>
      )}
    </>
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      {onSave ? (
        <form
          className="modal-card"
          onSubmit={onSave}
          onClick={(e) => e.stopPropagation()}
        >
          {content}
        </form>
      ) : (
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          {content}
        </div>
      )}
    </div>
  );
}
