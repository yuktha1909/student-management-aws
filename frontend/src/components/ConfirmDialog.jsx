import { useEffect, useRef } from 'react';

// The browser's own <dialog> keeps keyboard focus inside and closes with Escape.
export function ConfirmDialog({ open, title, children, confirmText, cancelText, onConfirm, onCancel }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="dialog-title" onClose={onCancel}>
      <h2 id="dialog-title">{title}</h2>
      <p className="lead">{children}</p>
      <div className="dialog-actions">
        <button type="button" className="button button-secondary" onClick={onCancel}>
          {cancelText}
        </button>
        <button type="button" className="button button-primary" onClick={onConfirm}>
          {confirmText}
        </button>
      </div>
    </dialog>
  );
}
