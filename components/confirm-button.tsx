"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** A button that asks for confirmation before running a destructive action. */
export function ConfirmButton({
  children,
  className,
  title,
  message,
  confirmLabel,
  onConfirm,
}: {
  children: ReactNode;
  className: string;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  // Next.js keeps hidden pages mounted, so close the dialog when leaving.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  async function confirm() {
    setBusy(true);
    setError(undefined);
    try {
      await onConfirm();
      dialog.current?.close();
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          setError(undefined);
          dialog.current?.showModal();
        }}
      >
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-xl border border-line bg-card p-6 text-left text-base text-ink backdrop:bg-black/50"
      >
        <h2 id={titleId} className="text-lg font-bold">
          {title}
        </h2>
        <p className="mt-2 font-normal text-muted">{message}</p>
        {error && (
          <p role="alert" className="mt-3 text-sm text-shu">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => dialog.current?.close()}
          >
            취소
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={busy}
            onClick={confirm}
          >
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
