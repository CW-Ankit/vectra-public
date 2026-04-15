"use client"

import * as React from "react"
import { X } from "lucide-react"
import { Button } from "./ui/button"
import { cn } from "@/lib/utils"

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
  fullScreen?: boolean
}

export function Modal({ isOpen, onClose, title, description, children, fullScreen }: ModalProps) {
  React.useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden"
    else document.body.style.overflow = "unset"
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-200 p-4">
      <div className={cn(
        "bg-background border rounded-2xl shadow-2xl relative animate-in zoom-in-95 duration-200",
        fullScreen ? "w-full max-w-6xl max-h-[90vh] flex flex-col" : "w-full max-w-md p-6"
      )}>
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors z-[10]"
        >
          <X className="h-5 w-5" />
        </button>
        <div className={cn("mb-6", fullScreen && "p-6 border-b mb-0 shrink-0")}>
          <h2 className="text-xl font-bold tracking-tight">{title}</h2>
          {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
        </div>
        <div className={cn("space-y-4", fullScreen && "flex-1 overflow-hidden p-6 space-y-0 flex flex-col")}>
          {children}
        </div>
      </div>
    </div>
  )
}
