"use client"

import React from "react"
import Link from "next/link"
import { MaterialIcon } from "@/components/base/icon/material-icon"

export interface KinfieldButtonProps {
  label: string
  href?: string
  onClick?: (e: React.MouseEvent) => void
  variant?: "primary" | "white" | "navy" | "outline" | "burgundy"
  size?: "sm" | "md" | "lg"
  icon?: string
  iconPosition?: "left" | "right"
  className?: string
  type?: "button" | "submit" | "reset"
  disabled?: boolean
  target?: string
  rel?: string
}

export function KinfieldButton({
  label,
  href,
  onClick,
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "right",
  className = "",
  type = "button",
  disabled = false,
  target,
  rel,
}: KinfieldButtonProps) {
  // Variant styles
  const variantStyles = {
    primary: "bg-[#009698] hover:bg-[#007A7C] text-white border-transparent",
    white: "bg-white hover:bg-[#f8fbfc] text-[#0B213F] border-transparent",
    navy: "bg-[#0B213F] hover:bg-[#061527] text-white border-transparent",
    outline: "bg-transparent hover:bg-white/10 text-white border-white/30 hover:border-white",
    burgundy: "bg-[#6B0E0E] hover:bg-[#520909] text-white border-transparent",
  }

  // Size styles (Kinfield: 16px x 24px padding, 16px medium label)
  const sizeStyles = {
    sm: "px-4 py-2.5 text-sm",
    md: "px-6 py-3.5 text-base",
    lg: "px-7 py-4 text-base",
  }

  const baseClasses = `group relative inline-flex items-center justify-center font-medium rounded overflow-hidden border transition-colors duration-300 cursor-pointer select-none ${variantStyles[variant]} ${sizeStyles[size]} ${disabled ? "opacity-60 cursor-not-allowed" : ""} ${className}`

  const content = (
    <>
      {icon && iconPosition === "left" && (
        <MaterialIcon
          name={icon}
          className="text-base mr-2 transition-transform duration-300 group-hover:-translate-x-1"
        />
      )}
      
      {/* Kinfield rolling text wrap */}
      <span className="relative inline-block overflow-hidden h-[1.3em] leading-[1.3em] align-middle">
        <span className="block transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="absolute top-full left-0 w-full block transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full"
        >
          {label}
        </span>
      </span>

      {icon && iconPosition === "right" && (
        <MaterialIcon
          name={icon}
          className="text-base ml-2 transition-transform duration-300 group-hover:translate-x-1"
        />
      )}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={baseClasses} target={target} rel={rel} onClick={onClick}>
        {content}
      </Link>
    )
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={baseClasses}>
      {content}
    </button>
  )
}
