import { NextResponse } from "next/server"

export async function GET() {
  const students = Array.from({ length: 24 }).map((_, i) => ({
    id: `s${i + 1}`,
    name: `Student ${i + 1}`,
    avgScore: 60 + (i % 10),
    attendance: 80 + (i % 15),
    selfLearningHrs: 5 + (i % 6),
  }))
  return NextResponse.json({ students })
}
