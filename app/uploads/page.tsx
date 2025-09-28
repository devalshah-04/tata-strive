"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function UploadsPage() {
  const [files, setFiles] = useState<FileList | null>(null)
  const [result, setResult] = useState<string | null>(null)

  const submit = async () => {
    if (!files || files.length === 0) return
    // Mock: In real app, send to backend for processing
    setResult(`${files.length} file(s) uploaded. AI is extracting insights...`)
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-balance">Uploads</h1>
        <p className="text-sm text-muted-foreground">Upload notes, PPTs, videos, etc. to generate new resources.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Upload Materials</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input type="file" multiple onChange={(e) => setFiles(e.target.files)} aria-label="Upload files" />
          <Button onClick={submit}>Upload</Button>
          {result ? <div className="text-sm text-muted-foreground">{result}</div> : null}
        </CardContent>
      </Card>
    </div>
  )
}
