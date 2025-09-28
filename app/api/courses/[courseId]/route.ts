import { NextResponse } from "next/server"

export async function GET(_: Request, { params }: { params: { courseId: string } }) {
  const { courseId } = params
  const today = new Date()
  const days = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (11 - i) * 7)
    return d.toLocaleDateString()
  })
  return NextResponse.json({
    id: courseId,
    title: `Course — ${courseId.toUpperCase()}`,
    scoreTrend: days.map((date, i) => ({ date, avg: 65 + (i % 5) * 4 })),
    attendanceTrend: days.map((date, i) => ({ date, attendance: 80 + (i % 4) * 3 })),
    selfLearning: [
      { topic: "Algebra", hours: 22 },
      { topic: "Geometry", hours: 18 },
      { topic: "Probability", hours: 12 },
      { topic: "Trigonometry", hours: 10 },
    ],
    weaknesses: [
      { topic: "Probability", weakness: 7 },
      { topic: "Algebra", weakness: 5 },
      { topic: "Calculus", weakness: 3 },
    ],
    passRates: [
      { label: "T1", rate: 72 },
      { label: "T2", rate: 75 },
      { label: "T3", rate: 78 },
      { label: "T4", rate: 80 },
    ],
    recentTests: [
      { id: "t1", name: "Unit Test 1", date: today.toISOString() },
      { id: "t2", name: "Unit Test 2", date: today.toISOString() },
    ],
    weaknessTopics: ["Probability", "Algebra"],
    feedback: "Engagement improving; focus on probabilistic reasoning and time-on-task discipline.",
    recommendations: [
      "Run a 20-minute recap on Probability this week.",
      "Assign practice sets targeting Algebraic manipulation.",
      "Encourage 1h of self-learning on weak topics before next test.",
    ],
  })
}
