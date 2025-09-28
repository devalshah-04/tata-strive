import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const form = await req.formData()
  const email = String(form.get("email") ?? "")
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email" }, { status: 400 })
  }
  return NextResponse.json({ ok: true })
}
