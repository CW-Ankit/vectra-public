"use client"

import * as React from "react"
import { X, CheckCircle2, AlertCircle, Info, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

export type ToastType = "success" | "error" | "info" | "loading"

export interface ToastProps {
  id: string
  title?: string
  description?: string
  type?: ToastType
  duration?: number
}

interface ToastContextType {
  toasts: ToastProps[]
  toast: (props: Omit<ToastProps, "id">) => string
  dismiss: (id: string) => void
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastProps[]>([])

  const toast = React.useCallback(({ title, description, type = "info", duration = 5000 }: Omit<ToastProps, "id">) => {
    const id = Math.random().toString(36).substring(2, 9)
    setToasts((prev) => [...prev, { id, title, description, type, duration }])

    if (type !== "loading") {
      setTimeout(() => {
        dismiss(id)
      }, duration)
    }

    return id
  }, [])

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm">
        {toasts.map((t) => (
          <ToastItem key={t.id} {...t} onDismiss={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ title, description, type, onDismiss }: ToastProps & { onDismiss: () => void }) {
  const icons = {
    success: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
    error: <AlertCircle className="h-5 w-5 text-destructive" />,
    info: <Info className="h-5 w-5 text-blue-500" />,
    loading: <Loader2 className="h-5 w-5 text-primary animate-spin" />,
  }

  return (
    <div className={cn(
      "bg-background border rounded-2xl p-4 shadow-lg flex gap-3 items-start animate-in slide-in-from-right-full duration-300",
      type === "error" && "border-destructive/20 bg-destructive/5"
    )}>
      <div className="mt-0.5">{icons[type || "info"]}</div>
      <div className="flex-1">
        {title && <div className="text-sm font-bold">{title}</div>}
        {description && <div className="text-xs text-muted-foreground mt-0.5">{description}</div>}
      </div>
      <button onClick={onDismiss} className="text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export function useToast() {
  const context = React.useContext(ToastContext)
  if (!context) throw new Error("useToast must be used within ToastProvider")
  return context
}
