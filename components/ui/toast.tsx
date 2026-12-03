"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
}

interface ToastContextType {
  toast: (title: string, options?: { message?: string; type?: ToastType }) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, options?: { message?: string; type?: ToastType }) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: Toast = {
        id,
        title,
        message: options?.message,
        type: options?.type || "info",
      };
      setToasts((prev) => [...prev, newToast]);

      setTimeout(() => {
        removeToast(id);
      }, 4000);
    },
    [removeToast]
  );

  const success = useCallback(
    (title: string, message?: string) => {
      addToast(title, { message, type: "success" });
    },
    [addToast]
  );

  const error = useCallback(
    (title: string, message?: string) => {
      addToast(title, { message, type: "error" });
    },
    [addToast]
  );

  return (
    <ToastContext.Provider value={{ toast: addToast, success, error }}>
      {children}
      <div className="fixed bottom-24 md:bottom-6 right-4 left-4 sm:left-auto z-50 flex flex-col space-y-2 pointer-events-none sm:max-w-sm sm:w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              "pointer-events-auto flex items-start p-3.5 rounded-lg border bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-md text-[14px] leading-[1.4] transition-all duration-150",
              t.type === "success" && "border-[var(--status-success-border)]",
              t.type === "error" && "border-[var(--status-danger-border)]",
              t.type === "info" && "border-[var(--border-subtle)]"
            )}
          >
            <div
              className={cn(
                "mr-3 mt-0.5 shrink-0",
                t.type === "success" && "text-[var(--status-success)]",
                t.type === "error" && "text-[var(--status-danger)]",
                t.type === "info" && "text-[var(--accent-primary)]"
              )}
            >
              {t.type === "success" && <CheckCircle2 className="h-4 w-4" strokeWidth={2} />}
              {t.type === "error" && <AlertCircle className="h-4 w-4" strokeWidth={2} />}
              {t.type === "info" && <Info className="h-4 w-4" strokeWidth={2} />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-[14px] text-[var(--text-primary)]">{t.title}</div>
              {t.message && (
                <div className="text-[13px] text-[var(--text-secondary)] mt-0.5 leading-[1.4]">{t.message}</div>
              )}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss notification"
              className="ml-2 h-7 w-7 flex items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
