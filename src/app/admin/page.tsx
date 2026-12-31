"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Lock01, User01 } from "@untitledui/icons"
import { Input } from "@/components/base/input/input"
import { Button } from "@/components/base/buttons/button"

export default function AdminLoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Invalid credentials")
      }

      router.push("/admin/dashboard")
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8fbfc] px-4 py-12 font-sans">
      <div className="w-full max-w-[420px] bg-white border border-[#ebf2f5] p-8 sm:p-10 space-y-7">
        {/* Brand header with real MedAssist crest & wordmark */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <Image
              src="/logo.svg"
              alt="MedAssist Academy"
              width={200}
              height={66}
              priority
              className="h-14 w-auto object-contain"
            />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-[#0B213F]">Admin Console</h1>
            <p className="text-sm text-gray-500">
              Sign in to manage enrollments, receipts, reviews, and course settings
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm font-medium"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <Input
            label="Username"
            placeholder="Enter your username"
            icon={User01}
            size="md"
            value={username}
            onChange={(v) => setUsername(v)}
            isDisabled={isLoading}
            isRequired
            autoComplete="username"
            name="username"
          />

          <Input
            label="Password"
            placeholder="Enter your password"
            icon={Lock01}
            type="password"
            size="md"
            value={password}
            onChange={(v) => setPassword(v)}
            isDisabled={isLoading}
            isRequired
            autoComplete="current-password"
            name="password"
          />

          <Button
            type="submit"
            color="primary"
            size="lg"
            className="w-full justify-center"
            isDisabled={isLoading}
          >
            {isLoading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <div className="pt-4 border-t border-[#ebf2f5] text-center">
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-[#009698] transition-colors font-medium"
          >
            ← Return to MedAssist Academy Website
          </Link>
        </div>
      </div>
    </div>
  )
}
