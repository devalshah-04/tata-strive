import { NextResponse } from "next/server"

export async function GET(_: Request, { params }: { params: { studentId: string } }) {
  const { studentId } = params
  const tests = Array.from({ length: 6 }).map((_, i) => ({
    id: `t${i + 1}`,
    name: `Test ${i + 1}`,
    score: 60 + ((i * 5) % 35),
    durationMin: 45 + i * 3,
  }))
  const journey = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - i * 10)
    return {
      date: d.toISOString(),
      title: i % 2 ? "Improvement" : "Assessment",
      description: i % 2 ? "Score improved by 5%" : "Completed unit test",
    }
  })
  return NextResponse.json({
    id: studentId,
    name: `Student ${studentId.toUpperCase()}`,
    avgScore: 74,
    attendance: 89,
    strengths: ["Geometry", "Reading"],
    weaknesses: ["Probability", "Algebra"],
    selfLearningHrs: 28,
    tests,
    journey,
  })
}
