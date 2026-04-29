import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ToastContainer } from "@/components/Toast";
import React, { createContext, useCallback, useRef, useState } from "react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastOptions {
  title: string;
  description?: string;
  type: ToastType;
  duration?: number;
}

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  variant?: "danger" | "default";
}

export interface ToastItem extends ToastOptions {
  id: string;
}

interface ToastContextValue {
  showToast: (opts: ToastOptions) => void;
  showConfirm: (opts: ConfirmOptions) => void;
}

export const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
  showConfirm: () => {},
});

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);
  const idRef = useRef(0);

  const showToast = useCallback((opts: ToastOptions) => {
    const id = String(++idRef.current);
    setToasts((prev) => [...prev, { ...opts, id }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showConfirm = useCallback((opts: ConfirmOptions) => {
    setConfirm(opts);
  }, []);

  const handleConfirm = () => {
    confirm?.onConfirm();
    setConfirm(null);
  };

  const handleCancel = () => {
    confirm?.onCancel?.();
    setConfirm(null);
  };

  return (
    <ToastContext.Provider value={{ showToast, showConfirm }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      {confirm && (
        <ConfirmDialog
          {...confirm}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      )}
    </ToastContext.Provider>
  );
};
