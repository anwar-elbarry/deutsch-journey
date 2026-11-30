"use client";

import { useEffect, useRef, useState } from "react";

interface Toast {
  id: number;
  message: string;
  action?: { label: string; run: () => void | Promise<void> };
}

const EVENT = "dj-toast";
const SHOW_MS = 7000;

/** Shows a short message at the bottom of the screen, optionally with a button such as "Undo". */
export function showToast(toast: Omit<Toast, "id">) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { ...toast, id: Date.now() } }));
}

export default function Toaster() {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onToast = (e: Event) => {
      setToast((e as CustomEvent<Toast>).detail);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), SHOW_MS);
    };
    window.addEventListener(EVENT, onToast);
    return () => {
      window.removeEventListener(EVENT, onToast);
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className="toast-area" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.message}</span>
          {toast.action && (
            <button
              onClick={() => {
                const run = toast.action!.run;
                setToast(null);
                void run();
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
