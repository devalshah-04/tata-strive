"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function GeneratePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [outputType, setOutputType] = useState("mcq")
  const [numQuestions, setNumQuestions] = useState(5)
  const [isLoading, setIsLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState("")
  const [statusColor, setStatusColor] = useState("gray")
  const [userPrompt, setUserPrompt] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return
    
    const file = files[0]
    if (file.name.endsWith('.pptx')) {
      setSelectedFile(file)
      setStatusMessage("")
    } else {
      setSelectedFile(null)
      setStatusMessage("Please select a .pptx file.")
      setStatusColor("red")
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    handleFileSelect(e.dataTransfer.files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedFile) {
      setStatusMessage("Please select a PowerPoint file first.")
      setStatusColor("red")
      return
    }

    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('output_type', outputType)
    
    if (outputType === 'mcq') {
      formData.append('num_questions', numQuestions.toString())
    }
    
    setIsLoading(true)
    setStatusMessage("Uploading and processing file...")
    setStatusColor("blue")

    try {
      const response = await fetch('http://127.0.0.1:8000/generate-from-ppt/', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        setStatusMessage("Successfully generated! Downloading file...")
        setStatusColor("green")
        
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        
        const disposition = response.headers.get('content-disposition')
        let filename = 'generated-materials.odt'
        if (disposition && disposition.includes('attachment')) {
          const filenameMatch = /filename="([^"]+)"/.exec(disposition)
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1]
          }
        }

        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        a.remove()
        window.URL.revokeObjectURL(url)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.detail || `Server error: ${response.status}`)
      }
    } catch (error) {
      console.error('Error:', error)
      setStatusMessage(`An error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`)
      setStatusColor("red")
    } finally {
      setIsLoading(false)
    }
  }

  const getButtonText = () => {
    if (isLoading) return "Generating..."
    switch (outputType) {
      case "mcq": return "Generate MCQs"
      case "smart_notes": return "Generate Smart Notes"
      case "learning_objectives": return "Generate Objectives"
      default: return "Generate"
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-balance">Generate Resources</h1>
        <p className="text-sm text-muted-foreground">
          Use AI to create tailored notes, quizzes, flashcards, mind maps, and practice sets.
        </p>
      </header>
      <div className="flex items-center gap-3">
        <a className="text-sm underline text-(--color-primary)" href="/generate/history">
          View History
        </a>
        <a className="text-sm underline text-(--color-primary)" href="/uploads">
          Upload Materials
        </a>
      </div>
      
      {/* Learning Material Generator */}
      <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800">Learning Material Generator</h2>
          <p className="text-gray-500 mt-2">Upload a PowerPoint to create quizzes, notes, or objectives.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">PowerPoint File:</label>
            <div 
              className="flex justify-center items-center w-full px-6 py-10 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                  <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <p className="mt-2 text-sm text-gray-600">
                  {selectedFile ? (
                    <span className="font-semibold text-green-600">{selectedFile.name}</span>
                  ) : (
                    <span className="font-semibold text-blue-600">Click to upload</span>
                  )} or drag and drop
                </p>
                <p className="text-xs text-gray-500">PPTX file only</p>
              </div>
            </div>
            <input 
              ref={fileInputRef}
              type="file" 
              className="hidden" 
              accept=".pptx"
              onChange={(e) => handleFileSelect(e.target.files)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Output Type:</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <input 
                  type="radio" 
                  id="type-mcq" 
                  name="output_type" 
                  value="mcq" 
                  className="hidden peer" 
                  checked={outputType === "mcq"}
                  onChange={(e) => setOutputType(e.target.value)}
                />
                <label htmlFor="type-mcq" className="block w-full text-center p-3 border-2 rounded-lg cursor-pointer peer-checked:border-blue-600 peer-checked:text-blue-600 peer-checked:font-semibold hover:bg-gray-50 transition-colors">
                  MCQs
                </label>
              </div>
              <div>
                <input 
                  type="radio" 
                  id="type-notes" 
                  name="output_type" 
                  value="smart_notes" 
                  className="hidden peer"
                  checked={outputType === "smart_notes"}
                  onChange={(e) => setOutputType(e.target.value)}
                />
                <label htmlFor="type-notes" className="block w-full text-center p-3 border-2 rounded-lg cursor-pointer peer-checked:border-blue-600 peer-checked:text-blue-600 peer-checked:font-semibold hover:bg-gray-50 transition-colors">
                  Smart Notes
                </label>
              </div>
              <div>
                <input 
                  type="radio" 
                  id="type-objectives" 
                  name="output_type" 
                  value="learning_objectives" 
                  className="hidden peer"
                  checked={outputType === "learning_objectives"}
                  onChange={(e) => setOutputType(e.target.value)}
                />
                <label htmlFor="type-objectives" className="block w-full text-center p-3 border-2 rounded-lg cursor-pointer peer-checked:border-blue-600 peer-checked:text-blue-600 peer-checked:font-semibold hover:bg-gray-50 transition-colors">
                  Objectives
                </label>
              </div>
            </div>
          </div>

          {outputType === "mcq" && (
            <div>
              <label htmlFor="num-questions" className="block text-sm font-medium text-gray-700">Number of Questions:</label>
              <input 
                type="number" 
                id="num-questions" 
                value={numQuestions}
                onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                min="1" 
                max="50" 
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
          )}
          
          <div>
            <label htmlFor="user-prompt" className="block text-sm font-medium text-gray-700">Custom Prompt (Optional):</label>
            <textarea 
              id="user-prompt" 
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              rows={3} 
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" 
              placeholder="e.g., Make the questions suitable for high-school students."
            />
          </div>
          
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full flex items-center justify-center bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all duration-300 disabled:bg-blue-400 disabled:cursor-not-allowed"
          >
            <span>{getButtonText()}</span>
            {isLoading && (
              <div className="ml-3 w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            )}
          </button>
        </form>
        
        {statusMessage && (
          <div className={`mt-6 text-center text-sm text-${statusColor}-600`}>
            {statusMessage}
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tips</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Select resource type, set constraints, and import topics from weaknesses to generate targeted content.
        </CardContent>
      </Card>
    </div>
  )
}