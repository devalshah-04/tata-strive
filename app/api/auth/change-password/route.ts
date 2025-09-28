import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const data = await req.formData()
  const currentPassword = String(data.get("currentPassword") ?? "")
  const newPassword = String(data.get("newPassword") ?? "")
  const confirmPassword = String(data.get("confirmPassword") ?? "")
  if (!currentPassword || !newPassword || !confirmPassword) {
    return NextResponse.json({ ok: false, error: "Missing fields" }, { status: 400 })
  }
  if (newPassword !== confirmPassword) {
    return NextResponse.json({ ok: false, error: "Passwords do not match" }, { status: 400 })
  }
  return NextResponse.json({ ok: true })
}
