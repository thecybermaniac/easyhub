import { AlertDialog } from "@/components/AlertDialog";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ToastContainer } from "@/components/Toast";
import React, { createContext, useCallback, useRef, useState } from "react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastOptions {
  message: string;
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
  icon: any;
}

export interface AlertOptions {
  title: string;
  description?: string;
  okLabel?: string;
  onOk?: () => void;
  variant?: "danger" | "default";
  icon: any;
}

export interface ToastItem extends ToastOptions {
  id: string;
}

interface ToastContextValue {
  showToast: (opts: ToastOptions) => void;
  showConfirm: (opts: ConfirmOptions) => void;
  showAlert: (opts: AlertOptions) => void;
}

export const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
  showConfirm: () => {},
  showAlert: () => {},
});

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);
  const [alert, setAlert] = useState<AlertOptions | null>(null);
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

  const showAlert = useCallback((opts: AlertOptions) => {
    setAlert(opts);
  }, []);

  const handleConfirm = () => {
    confirm?.onConfirm();
    setConfirm(null);
  };

  const handleCancel = () => {
    confirm?.onCancel?.();
    setConfirm(null);
  };

  const handleOk = () => {
    alert?.onOk?.();
    setAlert(null);
  };

  return (
    <ToastContext.Provider value={{ showToast, showConfirm, showAlert }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      {confirm && (
        <ConfirmDialog
          {...confirm}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      )}
      {alert && <AlertDialog {...alert} onOk={handleOk} />}
    </ToastContext.Provider>
  );
};
