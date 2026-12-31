"use client"

import React, { useEffect, useId, useRef } from "react"
import { AlertCircle, LogOut01, Trash01, X } from "@untitledui/icons"
import { Button } from "@/components/base/buttons/button"

export interface ConfirmDialogProps {
  open: boolean
  title: string
  description: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: "danger" | "default"
  icon?: "trash" | "logout" | "alert"
  isLoading?: boolean
  onConfirm: () => void | Promise<void>
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  icon = "alert",
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descId = useId()

  // Open / close via native showModal()
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  // Sync native close event + Safari light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const onClose = () => {
      dialog.returnValue = ""
      onCancel()
    }
    dialog.addEventListener("close", onClose)

    let cleanupLightDismiss: (() => void) | undefined
    if (
      typeof HTMLDialogElement !== "undefined" &&
      !("closedBy" in HTMLDialogElement.prototype)
    ) {
      let pressedOutside = false
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect()
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
      }
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e)
      }
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e) && !isLoading) {
          dialog.close()
        }
      }
      dialog.addEventListener("pointerdown", onDown)
      dialog.addEventListener("pointerup", onUp)
      cleanupLightDismiss = () => {
        dialog.removeEventListener("pointerdown", onDown)
        dialog.removeEventListener("pointerup", onUp)
      }
    }

    return () => {
      dialog.removeEventListener("close", onClose)
      cleanupLightDismiss?.()
    }
  }, [onCancel, isLoading])

  const IconComponent =
    icon === "trash" ? Trash01 : icon === "logout" ? LogOut01 : AlertCircle

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descId}
      {...({ closedby: isLoading ? "none" : "any" } as any)}
      className="m-auto w-[calc(100%-2rem)] max-w-[400px] rounded-2xl border border-border-secondary bg-bg-primary p-0 text-text-primary shadow-2xl open:block"
    >
      {open && (
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div
              className={`size-11 rounded-full flex items-center justify-center shrink-0 ${
                tone === "danger"
                  ? "bg-red-50 text-red-600"
                  : "bg-[#e6f6f6] text-[#008282]"
              }`}
            >
              <IconComponent className="size-5" />
            </div>

            <button
              type="button"
              disabled={isLoading}
              onClick={onCancel}
              aria-label="Close dialog"
              className="p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-secondary transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="space-y-1.5">
            <h1 id={titleId} className="text-base font-bold text-text-primary">
              {title}
            </h1>
            <div id={descId} className="text-sm text-text-tertiary leading-relaxed">
              {description}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button
              type="button"
              color="secondary"
              size="md"
              autoFocus
              disabled={isLoading}
              onClick={onCancel}
            >
              {cancelLabel}
            </Button>

            {tone === "danger" ? (
              <button
                type="button"
                disabled={isLoading}
                onClick={onConfirm}
                className="inline-flex items-center justify-center rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? "Processing…" : confirmLabel}
              </button>
            ) : (
              <Button
                type="button"
                color="primary"
                size="md"
                disabled={isLoading}
                onClick={onConfirm}
              >
                {isLoading ? "Processing…" : confirmLabel}
              </Button>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}
