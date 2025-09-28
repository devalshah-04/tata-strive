import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    items: [
      {
        id: "h1",
        type: "quiz",
        topics: "Algebra, Probability",
        createdAt: new Date().toISOString(),
        title: "Generated quiz for Algebra, Probability",
      },
      {
        id: "h2",
        type: "notes",
        topics: "Trigonometry",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        title: "Generated notes for Trigonometry",
      },
    ],
  })
}
