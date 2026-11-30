"use client"

import React, { useEffect, useRef, useState } from "react"

interface ScrollRevealProps {
  children: React.ReactNode
  className?: string
  delayMs?: number
  threshold?: number
}

export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  threshold = 0.15,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    // If IntersectionObserver is not supported, reveal immediately
    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (delayMs > 0) {
            setTimeout(() => setIsVisible(true), delayMs)
          } else {
            setIsVisible(true)
          }
          observer.unobserve(node)
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -50px 0px",
      }
    )

    observer.observe(node)

    return () => {
      observer.disconnect()
    }
  }, [delayMs, threshold])

  return (
    <div
      ref={ref}
      className={`reveal-fade-up ${isVisible ? "is-visible" : ""} ${className}`}
    >
      {children}
    </div>
  )
}
