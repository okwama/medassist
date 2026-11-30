"use client"

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { KinfieldButton } from "@/components/base/buttons/kinfield-button"

export function KinfieldFooter() {
  const [email, setEmail] = useState("")
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      setSubscribed(true)
      setEmail("")
    }
  }

  return (
    <>
      {/* KINFIELD NEWSLETTER SECTION (WITH HORIZONTAL TIE-LINE) */}
      <section className="bg-white py-16 md:py-24 px-6 border-t border-[#ebf2f5]">
        <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-normal text-[#0B213F]">
              <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
              <span>Newsletter Sign Up</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-medium text-[#0B213F] leading-snug">
              Get the latest updates on admissions, upcoming cohort intakes, and clinical workshops.
            </h2>
          </div>

          <div className="lg:col-span-6">
            {subscribed ? (
              <div className="p-4 rounded bg-[#e6f6f6] border border-[#009698]/20 text-[#007A7C] text-sm font-medium">
                Thank you! You are subscribed for early admissions announcements.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-stretch gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="flex-grow px-4 py-3 bg-[#f8fbfc] border border-[#ebf2f5] rounded text-sm text-[#0B213F] placeholder-gray-400 focus:outline-none focus:border-[#009698] transition-colors"
                />
                <KinfieldButton
                  type="submit"
                  label="Subscribe"
                  variant="burgundy"
                  size="md"
                  className="shrink-0"
                />
              </form>
            )}
          </div>
        </div>
      </section>

      {/* KINFIELD FOOTER WITH ARCHITECTURAL VERTICAL TIE LINES */}
      <footer className="bg-[#061527] text-white pt-16 pb-12 px-6 border-t border-[#122F55]">
        <div className="max-w-[1240px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-0 border-b border-white/10 pb-12">
          {/* Brand & Mission Column */}
          <div className="md:col-span-5 md:pr-10 pb-8 md:pb-0 md:border-r border-white/10 space-y-5">
            <Link href="/" className="inline-block">
              <Image
                src="/whitelogo.svg"
                alt="MedAssist Academy"
                width={240}
                height={78}
                className="h-11 sm:h-12 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
              — Learn with purpose. Grow with healthcare professionals worldwide. Empowering African medical talent with certified virtual assistant workflows.
            </p>
            <div className="pt-2 text-sm text-gray-400 space-y-1">
              <p className="text-gray-300 font-medium">Nairobi, Kenya · Global Remote Delivery</p>
              <p>Direct Inquiries: medassistacademy@gmail.com</p>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-2 md:px-8 py-6 md:py-0 border-t md:border-t-0 md:border-r border-white/10 space-y-3">
            <h4 className="text-base font-medium text-white">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li><Link href="/" className="hover:text-white transition">Home</Link></li>
              <li><Link href="/about" className="hover:text-white transition">About</Link></li>
              <li><Link href="/programs" className="hover:text-white transition">Programs</Link></li>
              <li><Link href="/faq" className="hover:text-white transition">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Contact</Link></li>
            </ul>
          </div>

          {/* References & Curriculum Column */}
          <div className="md:col-span-2 md:px-8 py-6 md:py-0 border-t md:border-t-0 md:border-r border-white/10 space-y-3">
            <h4 className="text-base font-medium text-white">References</h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li><Link href="/programs#curriculum" className="hover:text-white transition">6-Week Curriculum</Link></li>
              <li><Link href="/checkout" className="hover:text-white transition">Tuition & Fees</Link></li>
              <li><Link href="/faq" className="hover:text-white transition">Accreditation</Link></li>
              <li><Link href="/feedback" className="hover:text-white transition">Student Portal</Link></li>
            </ul>
          </div>

          {/* Social Media Column */}
          <div className="md:col-span-3 md:pl-8 pt-6 md:pt-0 border-t md:border-t-0 border-white/10 space-y-3">
            <h4 className="text-base font-medium text-white">Social Media</h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li>
                <a
                  href="https://www.linkedin.com/company/medva-assist-academy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition flex items-center gap-1.5"
                >
                  <span>LinkedIn</span>
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  TikTok
                </a>
              </li>
              <li>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  YouTube
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row with Horizontal Tie-Line */}
        <div className="max-w-[1240px] mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-sm text-gray-500 gap-4">
          <p>© Copyright 2026 MedAssist Academy. All rights reserved.</p>
          <p className="text-gray-400">Designed with Kinfield Academic Standards · Learn · Get Certified · Go Global</p>
        </div>
      </footer>
    </>
  )
}
