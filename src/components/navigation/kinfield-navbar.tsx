"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { MaterialIcon } from "@/components/base/icon/material-icon"

interface NavbarProps {
  onEnrollClick?: () => void
  /**
   * "overlay": transparent over a full-bleed hero (Kinfield home), turns solid on scroll.
   * "solid": white bar with pale tie-lines (Kinfield inner pages).
   */
  variant?: "overlay" | "solid"
}

const NAV_HEIGHT = "h-[76px] lg:h-[86px]"

export function KinfieldNavbar({ onEnrollClick, variant = "solid" }: NavbarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (variant !== "overlay") return
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [variant])

  // Transparent only while overlaying the hero and the mobile menu is closed
  const transparent = variant === "overlay" && !scrolled && !mobileMenuOpen

  const handleEnroll = () => {
    setMobileMenuOpen(false)
    if (onEnrollClick) onEnrollClick()
    else router.push("/checkout")
  }

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Programs", href: "/programs" },
    { label: "FAQ", href: "/faq" },
  ]

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && !!pathname?.startsWith(href))

  // Theme tokens per state
  const text = transparent ? "text-white" : "text-[#0B213F]"
  const linkHover = transparent ? "hover:text-[#26c6c8]" : "hover:text-[#009698]"
  const line = transparent ? "border-white/15" : "border-[#ebf2f5]"
  const squareColor = transparent ? "bg-white" : "bg-[#0B213F]"

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-colors duration-300 ${line} ${
        transparent ? "bg-transparent" : "bg-white"
      } ${variant === "overlay" ? "-mb-[77px] lg:-mb-[87px]" : ""}`}
    >
      <nav
        className={`max-w-[1440px] mx-auto px-6 lg:px-12 flex lg:grid lg:grid-cols-[1fr_auto_1fr] items-center justify-between ${NAV_HEIGHT}`}
        aria-label="Main"
      >
        {/* Left: nav links with right tie-line */}
        <ul className={`hidden lg:flex items-center gap-10 xl:gap-12 h-full border-r ${line}`}>
          {navLinks.map((link) => {
            const active = isActive(link.href)
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`nav-item ${active ? "active" : ""} group/nav inline-flex items-center gap-3 text-base font-normal ${text} ${linkHover} transition-colors`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-1 h-1 ${squareColor} transition-opacity duration-200 ${
                      active ? "opacity-100" : "opacity-0 group-hover/nav:opacity-100"
                    }`}
                  />
                  <span>{link.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>

        {/* Center: logo */}
        <Link href="/" className="flex items-center justify-center lg:px-12" aria-label="MedAssist Academy home">
          <Image
            src={transparent ? "/whitelogo.svg" : "/logo.svg"}
            alt="MedAssist Academy"
            width={160}
            height={53}
            priority
            className="h-10 lg:h-11 w-auto object-contain"
          />
        </Link>

        {/* Right: CTA buttons with left tie-line */}
        <div className={`flex items-center justify-end gap-2 lg:gap-4 h-full lg:border-l ${line}`}>
          <Link
            href="/contact"
            className={`hidden lg:inline-flex items-center px-6 py-3 rounded text-base font-normal ${text} ${
              transparent ? "hover:bg-white/10" : "hover:bg-[#f8fbfc]"
            } transition-colors`}
          >
            Contact Us
          </Link>

          <button
            type="button"
            onClick={handleEnroll}
            className={`group relative hidden sm:inline-flex items-center overflow-hidden px-6 py-3 rounded text-base font-normal transition-colors duration-300 ${
              transparent
                ? "bg-white/15 text-white hover:bg-[#009698]"
                : "bg-[#009698] text-white hover:bg-[#0B213F]"
            }`}
          >
            {/* Kinfield rolling label */}
            <span className="relative block overflow-hidden h-[1.4em] leading-[1.4em]">
              <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
                Explore Programs
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-full block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full"
              >
                Explore Programs
              </span>
            </span>
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded ${text} ${
              transparent ? "hover:bg-white/10" : "hover:bg-[#f8fbfc]"
            } transition-colors`}
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
          >
            <MaterialIcon name={mobileMenuOpen ? "close" : "menu"} className="text-2xl" />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div id="mobile-nav" className="lg:hidden bg-white border-t border-[#ebf2f5] px-6 pb-6">
          <ul>
            {[...navLinks, { label: "Contact Us", href: "/contact" }].map((link) => {
              const active = isActive(link.href)
              return (
                <li key={link.href} className="border-b border-[#ebf2f5]">
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 py-4 text-base ${
                      active ? "text-[#009698]" : "text-[#0B213F] hover:text-[#009698]"
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span aria-hidden="true" className={`w-1 h-1 bg-[#0B213F] ${active ? "opacity-100" : "opacity-0"}`} />
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>
          <button
            type="button"
            onClick={handleEnroll}
            className="mt-6 w-full px-6 py-3.5 rounded bg-[#009698] hover:bg-[#0B213F] text-white text-base transition-colors"
          >
            Explore Programs
          </button>
        </div>
      )}
    </header>
  )
}
