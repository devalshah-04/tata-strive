import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const form = await req.formData()
  const email = String(form.get("email") ?? "")
  const password = String(form.get("password") ?? "")
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400 })
  }
  if (!password) {
    return NextResponse.json({ ok: false, error: "Missing password" }, { status: 400 })
  }
  return NextResponse.json({ ok: true })
}
