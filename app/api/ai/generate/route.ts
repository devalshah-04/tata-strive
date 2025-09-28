import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const body = await req.json()
  const { type = "quiz", count = 5, topics = "General" } = body
  const items = Array.from({ length: Math.min(20, Number(count)) }).map((_, i) => {
    if (type === "notes") return { content: `Note ${i + 1} about ${topics}.` }
    if (type === "flashcards") return { question: `Term ${i + 1}`, answer: `Definition for ${topics}` }
    if (type === "mindmap") return { content: `Node ${i + 1}: ${topics}` }
    return { question: `Q${i + 1} on ${topics}?`, answer: "Placeholder answer." }
  })
  return NextResponse.json({
    type,
    title: `Generated ${type} for ${topics}`,
    items,
  })
}
