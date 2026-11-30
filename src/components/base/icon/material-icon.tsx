import React from "react"
import { cx } from "@/utils/cx"

export interface MaterialIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string
  className?: string
  filled?: boolean
  size?: number | string
}

/**
 * Google Material Symbols Outlined icon component.
 * Uses ligatures via the Material Symbols font family.
 */
export function MaterialIcon({
  name,
  className,
  filled = false,
  size,
  style,
  ...props
}: MaterialIconProps) {
  return (
    <span
      className={cx("material-symbols-outlined select-none", className)}
      style={{
        ...(size ? { fontSize: typeof size === "number" ? `${size}px` : size } : {}),
        ...(filled ? { fontVariationSettings: "'FILL' 1" } : {}),
        ...style,
      }}
      aria-hidden="true"
      {...props}
    >
      {name}
    </span>
  )
}
