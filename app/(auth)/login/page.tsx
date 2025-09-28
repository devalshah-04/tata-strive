"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const form = new FormData(e.currentTarget)
    const res = await fetch("/api/auth/login", { method: "POST", body: form })
    const json = await res.json()
    setLoading(false)
    if (!res.ok || !json.ok) {
      setError(json.error ?? "Login failed")
      return
    }
    // mock session
    localStorage.setItem("auth", "1")
    router.push("/")
  }

  return (
    <main className="min-h-dvh grid place-items-center p-6">
      <div className="w-full max-w-md rounded-lg border p-6 bg-card">
        <h1 className="text-xl font-semibold mb-1">Facilitator Login</h1>
        <p className="text-sm text-muted-foreground mb-4">Sign in with your email and password.</p>
        <form className="grid gap-3" onSubmit={onSubmit}>
          <label className="grid gap-1">
            <span className="text-sm">Email</span>
            <input className="border rounded-md px-3 py-2" type="email" name="email" required />
          </label>
          <label className="grid gap-1">
            <span className="text-sm">Password</span>
            <input className="border rounded-md px-3 py-2" type="password" name="password" required />
          </label>
          {error && <div className="text-sm text-red-600">{error}</div>}
          <button className="rounded-md bg-(--color-primary) text-white px-4 py-2" disabled={loading} type="submit">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <div className="mt-3">
          <a href="/(auth)/forgot-password" className="text-sm underline text-(--color-primary)">
            Forgot password?
          </a>
        </div>
      </div>
    </main>
  )
}
