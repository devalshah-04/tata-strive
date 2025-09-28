"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-balance">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage preferences and integrations.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-3 max-w-md"
            action="/api/auth/change-password"
            method="post"
            onSubmit={(e) => {
              // basic client guard; handled by route too
              const form = e.currentTarget
              const newPass = (form.elements.namedItem("newPassword") as HTMLInputElement)?.value
              const confirm = (form.elements.namedItem("confirmPassword") as HTMLInputElement)?.value
              if (newPass !== confirm) {
                e.preventDefault()
                alert("Passwords do not match")
              }
            }}
          >
            <label className="grid gap-1">
              <span className="text-sm">Current Password</span>
              <input className="border rounded-md px-3 py-2" name="currentPassword" type="password" required />
            </label>
            <label className="grid gap-1">
              <span className="text-sm">New Password</span>
              <input
                className="border rounded-md px-3 py-2"
                name="newPassword"
                type="password"
                minLength={8}
                required
              />
            </label>
            <label className="grid gap-1">
              <span className="text-sm">Confirm New Password</span>
              <input
                className="border rounded-md px-3 py-2"
                name="confirmPassword"
                type="password"
                minLength={8}
                required
              />
            </label>
            <button className="rounded-md bg-(--color-primary) text-white px-4 py-2 w-fit" type="submit">
              Change Password
            </button>
          </form>
        </CardContent>
      </Card>

      {/* Integrations */}
      <Card>
        <CardHeader>
          <CardTitle>Integrations</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Configure backend endpoints and AI providers as needed.
        </CardContent>
      </Card>
    </div>
  )
}
