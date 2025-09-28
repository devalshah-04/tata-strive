import { NextResponse } from "next/server"

export async function GET() {
  const today = new Date()
  const weeks = Array.from({ length: 10 }).map((_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (9 - i) * 7)
    return { date: d.toLocaleDateString(), avgScore: 65 + i * 2, attendance: 85 + (i % 3) * 2 }
  })
  return NextResponse.json({ timeline: weeks })
}

export async function POST() {
  // Accepts { contextId, scope, name, value } — store server-side in real integration
  return NextResponse.json({ status: "ok" })
}
