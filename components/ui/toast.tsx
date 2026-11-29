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

  const addToast = useCallback((title: string, options?: { message?: string; type?: ToastType }) => {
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
  }, [removeToast]);

  const success = useCallback((title: string, message?: string) => {
    addToast(title, { message, type: "success" });
  }, [addToast]);

  const error = useCallback((title: string, message?: string) => {
    addToast(title, { message, type: "error" });
  }, [addToast]);

  return (
    <ToastContext.Provider value={{ toast: addToast, success, error }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col space-y-2 pointer-events-none max-w-sm w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-start p-4 rounded-xl shadow-lg border text-sm transition-all animate-in slide-in-from-bottom-5",
              t.type === "success" && "bg-card border-emerald-500/30 text-card-foreground",
              t.type === "error" && "bg-card border-rose-500/30 text-card-foreground",
              t.type === "info" && "bg-card border-border text-card-foreground"
            )}
          >
            <div className="mr-3 mt-0.5">
              {t.type === "success" && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              {t.type === "error" && <AlertCircle className="h-4 w-4 text-rose-500" />}
              {t.type === "info" && <Info className="h-4 w-4 text-indigo-500" />}
            </div>
            <div className="flex-1">
              <div className="font-medium text-xs sm:text-sm">{t.title}</div>
              {t.message && <div className="text-xs text-muted-foreground mt-0.5">{t.message}</div>}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="ml-2 text-muted-foreground hover:text-foreground p-0.5"
            >
              <X className="h-3.5 w-3.5" />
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
