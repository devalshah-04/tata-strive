"use client"

import type React from "react"

import { useState } from "react"

export default function ForgotPasswordPage() {
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus(null)
    setError(null)
    const form = new FormData(e.currentTarget)
    const res = await fetch("/api/auth/forgot", { method: "POST", body: form })
    const json = await res.json()
    if (!res.ok || !json.ok) {
      setError(json.error ?? "Request failed")
      return
    }
    setStatus("If the email is valid, a reset link has been sent.")
  }

  return (
    <main className="min-h-dvh grid place-items-center p-6">
      <div className="w-full max-w-md rounded-lg border p-6 bg-card">
        <h1 className="text-xl font-semibold mb-1">Reset Password</h1>
        <p className="text-sm text-muted-foreground mb-4">Enter your registered email to receive a reset link.</p>
        <form className="grid gap-3" onSubmit={onSubmit}>
          <label className="grid gap-1">
            <span className="text-sm">Email</span>
            <input className="border rounded-md px-3 py-2" type="email" name="email" required />
          </label>
          {error && <div className="text-sm text-red-600">{error}</div>}
          {status && <div className="text-sm text-green-700">{status}</div>}
          <button className="rounded-md bg-(--color-primary) text-white px-4 py-2" type="submit">
            Send Reset Link
          </button>
        </form>
      </div>
    </main>
  )
}
