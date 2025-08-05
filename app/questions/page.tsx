"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Trash2, ExternalLink, Plus } from "lucide-react"
import Layout from "../components/layout"

interface Question {
  id: string
  title: string
  description: string
  level: "Easy" | "Medium" | "Hard"
  solved: boolean
  solutionUrl: string
  createdAt: string
}

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [newQuestion, setNewQuestion] = useState({
    title: "",
    description: "",
    level: "Easy" as "Easy" | "Medium" | "Hard",
    solutionUrl: "",
  })
  const [selectedLevel, setSelectedLevel] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")

  useEffect(() => {
    const savedQuestions = localStorage.getItem("codings-studio-questions")
    if (savedQuestions) {
      setQuestions(JSON.parse(savedQuestions))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("codings-studio-questions", JSON.stringify(questions))
  }, [questions])

  const addQuestion = () => {
    if (newQuestion.title) {
      const question: Question = {
        id: Date.now().toString(),
        ...newQuestion,
        solved: false,
        createdAt: new Date().toISOString(),
      }
      setQuestions([...questions, question])
      setNewQuestion({ title: "", description: "", level: "Easy", solutionUrl: "" })
    }
  }

  const toggleSolved = (id: string) => {
    setQuestions(
      questions.map((question) => (question.id === id ? { ...question, solved: !question.solved } : question)),
    )
  }

  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter((question) => question.id !== id))
  }

  const updateSolutionUrl = (id: string, url: string) => {
    setQuestions(questions.map((question) => (question.id === id ? { ...question, solutionUrl: url } : question)))
  }

  const filteredQuestions = questions.filter((question) => {
    const levelMatch = selectedLevel === "all" || question.level === selectedLevel
    const statusMatch =
      selectedStatus === "all" ||
      (selectedStatus === "solved" && question.solved) ||
      (selectedStatus === "unsolved" && !question.solved)
    return levelMatch && statusMatch
  })

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Easy":
        return "bg-green-100 text-green-800"
      case "Medium":
        return "bg-yellow-100 text-yellow-800"
      case "Hard":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-6">Questions Tracker</h1>

          {/* Add New Question Form */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Add New Question</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Question Title"
                value={newQuestion.title}
                onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
              />
              <Textarea
                placeholder="Question Description"
                value={newQuestion.description}
                onChange={(e) => setNewQuestion({ ...newQuestion, description: e.target.value })}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  value={newQuestion.level}
                  onValueChange={(value: "Easy" | "Medium" | "Hard") =>
                    setNewQuestion({ ...newQuestion, level: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select difficulty level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Easy">Easy</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Solution URL (optional)"
                  value={newQuestion.solutionUrl}
                  onChange={(e) => setNewQuestion({ ...newQuestion, solutionUrl: e.target.value })}
                />
              </div>
              <Button onClick={addQuestion} className="w-full md:w-auto">
                <Plus className="w-4 h-4 mr-2" />
                Add Question
              </Button>
            </CardContent>
          </Card>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="Easy">Easy</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Hard">Hard</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Questions</SelectItem>
                <SelectItem value="solved">Solved</SelectItem>
                <SelectItem value="unsolved">Unsolved</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Questions List */}
          <div className="grid gap-4">
            {filteredQuestions.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground">No questions found. Add your first question above!</p>
                </CardContent>
              </Card>
            ) : (
              filteredQuestions.map((question) => (
                <Card key={question.id} className={question.solved ? "opacity-75" : ""}>
                  <CardContent className="p-6">
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getLevelColor(question.level)}>{question.level}</Badge>
                            {question.solved && (
                              <Badge variant="default" className="bg-green-600">
                                Solved
                              </Badge>
                            )}
                            <input
                              type="checkbox"
                              checked={question.solved}
                              onChange={() => toggleSolved(question.id)}
                              className="w-4 h-4"
                            />
                          </div>
                          <h3 className={`text-lg font-semibold mb-2 ${question.solved ? "line-through" : ""}`}>
                            {question.title}
                          </h3>
                          {question.description && <p className="text-muted-foreground mb-2">{question.description}</p>}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="destructive" size="sm" onClick={() => deleteQuestion(question.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Solution URL Section */}
                      <div className="flex flex-col md:flex-row gap-2">
                        <Input
                          placeholder="Add solution URL"
                          value={question.solutionUrl}
                          onChange={(e) => updateSolutionUrl(question.id, e.target.value)}
                          className="flex-1"
                        />
                        {question.solutionUrl && (
                          <Button variant="outline" size="sm" asChild>
                            <a href={question.solutionUrl} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-4 h-4 mr-1" />
                              View Solution
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
