import { useState } from 'react';

// A button that asks for confirmation before doing something destructive.
export default function ConfirmButton({ label, message, onConfirm, className = 'btn-danger' }) {
  const [open, setOpen] = useState(false);

  const confirm = async () => {
    setOpen(false);
    await onConfirm();
  };

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-ink/50 p-4">
          <div
            className="w-full max-w-sm rounded-lg bg-white p-6 text-left"
            role="dialog"
            aria-modal="true"
          >
            <h2>{label}?</h2>
            <p className="mt-2 text-muted">{message}</p>
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" className="btn-light" onClick={() => setOpen(false)}>
                Go back
              </button>
              <button type="button" className="btn bg-red-700 hover:bg-red-800" onClick={confirm}>
                {label}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
