"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Trash2, ExternalLink, Plus, BookOpen, FolderOpen } from "lucide-react"
import Layout from "./components/layout"

interface Course {
  id: string
  name: string
  description: string
  createdAt: string
}

interface Topic {
  id: string
  courseId: string
  name: string
  description: string
  createdAt: string
}

interface Task {
  id: string
  courseId: string
  topicId: string
  title: string
  content: string
  url: string
  completed: boolean
  createdAt: string
}

export default function TasksPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [tasks, setTasks] = useState<Task[]>([])

  const [newCourse, setNewCourse] = useState({ name: "", description: "" })
  const [newTopic, setNewTopic] = useState({ courseId: "", name: "", description: "" })
  const [newTask, setNewTask] = useState({
    courseId: "",
    topicId: "",
    title: "",
    content: "",
    url: "",
  })

  const [selectedCourse, setSelectedCourse] = useState<string>("all")
  const [selectedTopic, setSelectedTopic] = useState<string>("all")
  const [activeTab, setActiveTab] = useState<"courses" | "topics" | "tasks">("courses")

  useEffect(() => {
    const savedCourses = localStorage.getItem("codings-studio-courses")
    const savedTopics = localStorage.getItem("codings-studio-topics")
    const savedTasks = localStorage.getItem("codings-studio-tasks")

    if (savedCourses) setCourses(JSON.parse(savedCourses))
    if (savedTopics) setTopics(JSON.parse(savedTopics))
    if (savedTasks) setTasks(JSON.parse(savedTasks))
  }, [])

  useEffect(() => {
    localStorage.setItem("codings-studio-courses", JSON.stringify(courses))
  }, [courses])

  useEffect(() => {
    localStorage.setItem("codings-studio-topics", JSON.stringify(topics))
  }, [topics])

  useEffect(() => {
    localStorage.setItem("codings-studio-tasks", JSON.stringify(tasks))
  }, [tasks])

  // Course functions
  const addCourse = () => {
    if (newCourse.name) {
      const course: Course = {
        id: Date.now().toString(),
        ...newCourse,
        createdAt: new Date().toISOString(),
      }
      setCourses([...courses, course])
      setNewCourse({ name: "", description: "" })
    }
  }

  const deleteCourse = (id: string) => {
    setCourses(courses.filter((course) => course.id !== id))
    setTopics(topics.filter((topic) => topic.courseId !== id))
    setTasks(tasks.filter((task) => task.courseId !== id))
  }

  // Topic functions
  const addTopic = () => {
    if (newTopic.courseId && newTopic.name) {
      const topic: Topic = {
        id: Date.now().toString(),
        ...newTopic,
        createdAt: new Date().toISOString(),
      }
      setTopics([...topics, topic])
      setNewTopic({ courseId: "", name: "", description: "" })
    }
  }

  const deleteTopic = (id: string) => {
    setTopics(topics.filter((topic) => topic.id !== id))
    setTasks(tasks.filter((task) => task.topicId !== id))
  }

  // Task functions
  const addTask = () => {
    if (newTask.courseId && newTask.topicId && newTask.title) {
      const task: Task = {
        id: Date.now().toString(),
        ...newTask,
        completed: false,
        createdAt: new Date().toISOString(),
      }
      setTasks([...tasks, task])
      setNewTask({ courseId: "", topicId: "", title: "", content: "", url: "" })
    }
  }

  const toggleTask = (id: string) => {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)))
  }

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id))
  }

  // Filter functions
  const getTopicsForCourse = (courseId: string) => {
    return topics.filter((topic) => topic.courseId === courseId)
  }

  const getFilteredTasks = () => {
    return tasks.filter((task) => {
      const courseMatch = selectedCourse === "all" || task.courseId === selectedCourse
      const topicMatch = selectedTopic === "all" || task.topicId === selectedTopic
      return courseMatch && topicMatch
    })
  }

  const getCourseById = (id: string) => courses.find((course) => course.id === id)
  const getTopicById = (id: string) => topics.find((topic) => topic.id === id)

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-6">Course & Task Management</h1>

          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2 mb-6 border-b">
            {[
              { key: "courses", label: "Courses", icon: BookOpen },
              { key: "topics", label: "Topics", icon: FolderOpen },
              { key: "tasks", label: "Tasks", icon: Plus },
            ].map(({ key, label, icon: Icon }) => (
              <Button
                key={key}
                variant={activeTab === key ? "default" : "ghost"}
                onClick={() => setActiveTab(key as any)}
                className="mb-2"
              >
                <Icon className="w-4 h-4 mr-2" />
                {label}
              </Button>
            ))}
          </div>

          {/* Courses Tab */}
          {activeTab === "courses" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Add New Course</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    placeholder="Course Name (e.g., React Fundamentals)"
                    value={newCourse.name}
                    onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                  />
                  <Textarea
                    placeholder="Course Description"
                    value={newCourse.description}
                    onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  />
                  <Button onClick={addCourse} className="w-full md:w-auto">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Add Course
                  </Button>
                </CardContent>
              </Card>

              <div className="grid gap-4">
                {courses.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <p className="text-muted-foreground">No courses found. Add your first course above!</p>
                    </CardContent>
                  </Card>
                ) : (
                  courses.map((course) => (
                    <Card key={course.id}>
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold mb-2">{course.name}</h3>
                            {course.description && <p className="text-muted-foreground mb-2">{course.description}</p>}
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>{getTopicsForCourse(course.id).length} topics</span>
                              <span>{tasks.filter((task) => task.courseId === course.id).length} tasks</span>
                            </div>
                          </div>
                          <Button variant="destructive" size="sm" onClick={() => deleteCourse(course.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Topics Tab */}
          {activeTab === "topics" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Add New Topic</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select
                    value={newTopic.courseId}
                    onValueChange={(value) => setNewTopic({ ...newTopic, courseId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Course" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.map((course) => (
                        <SelectItem key={course.id} value={course.id}>
                          {course.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Topic Name (e.g., Components & Props)"
                    value={newTopic.name}
                    onChange={(e) => setNewTopic({ ...newTopic, name: e.target.value })}
                  />
                  <Textarea
                    placeholder="Topic Description"
                    value={newTopic.description}
                    onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })}
                  />
                  <Button onClick={addTopic} className="w-full md:w-auto" disabled={!newTopic.courseId}>
                    <FolderOpen className="w-4 h-4 mr-2" />
                    Add Topic
                  </Button>
                </CardContent>
              </Card>

              <div className="grid gap-4">
                {topics.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <p className="text-muted-foreground">No topics found. Add your first topic above!</p>
                    </CardContent>
                  </Card>
                ) : (
                  topics.map((topic) => {
                    const course = getCourseById(topic.courseId)
                    return (
                      <Card key={topic.id}>
                        <CardContent className="p-6">
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="secondary">{course?.name}</Badge>
                              </div>
                              <h3 className="text-lg font-semibold mb-2">{topic.name}</h3>
                              {topic.description && <p className="text-muted-foreground mb-2">{topic.description}</p>}
                              <div className="text-sm text-muted-foreground">
                                {tasks.filter((task) => task.topicId === topic.id).length} tasks
                              </div>
                            </div>
                            <Button variant="destructive" size="sm" onClick={() => deleteTopic(topic.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })
                )}
              </div>
            </div>
          )}

          {/* Tasks Tab */}
          {activeTab === "tasks" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Add New Task</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      value={newTask.courseId}
                      onValueChange={(value) => {
                        setNewTask({ ...newTask, courseId: value, topicId: "" })
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Course" />
                      </SelectTrigger>
                      <SelectContent>
                        {courses.map((course) => (
                          <SelectItem key={course.id} value={course.id}>
                            {course.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={newTask.topicId}
                      onValueChange={(value) => setNewTask({ ...newTask, topicId: value })}
                      disabled={!newTask.courseId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Topic" />
                      </SelectTrigger>
                      <SelectContent>
                        {getTopicsForCourse(newTask.courseId).map((topic) => (
                          <SelectItem key={topic.id} value={topic.id}>
                            {topic.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Input
                    placeholder="Task Title"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  />
                  <Textarea
                    placeholder="Task Description"
                    value={newTask.content}
                    onChange={(e) => setNewTask({ ...newTask, content: e.target.value })}
                  />
                  <Input
                    placeholder="Content URL (optional)"
                    value={newTask.url}
                    onChange={(e) => setNewTask({ ...newTask, url: e.target.value })}
                  />
                  <Button
                    onClick={addTask}
                    className="w-full md:w-auto"
                    disabled={!newTask.courseId || !newTask.topicId}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Task
                  </Button>
                </CardContent>
              </Card>

              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  value={selectedCourse}
                  onValueChange={(value) => {
                    setSelectedCourse(value)
                    setSelectedTopic("all")
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by course" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Courses</SelectItem>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedTopic} onValueChange={setSelectedTopic} disabled={selectedCourse === "all"}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by topic" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Topics</SelectItem>
                    {selectedCourse !== "all" &&
                      getTopicsForCourse(selectedCourse).map((topic) => (
                        <SelectItem key={topic.id} value={topic.id}>
                          {topic.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Tasks List */}
              <div className="grid gap-4">
                {getFilteredTasks().length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <p className="text-muted-foreground">No tasks found. Add your first task above!</p>
                    </CardContent>
                  </Card>
                ) : (
                  getFilteredTasks().map((task) => {
                    const course = getCourseById(task.courseId)
                    const topic = getTopicById(task.topicId)
                    return (
                      <Card key={task.id} className={task.completed ? "opacity-75" : ""}>
                        <CardContent className="p-6">
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="secondary">{course?.name}</Badge>
                                <Badge variant="outline">{topic?.name}</Badge>
                                <input
                                  type="checkbox"
                                  checked={task.completed}
                                  onChange={() => toggleTask(task.id)}
                                  className="w-4 h-4"
                                />
                              </div>
                              <h3 className={`text-lg font-semibold mb-2 ${task.completed ? "line-through" : ""}`}>
                                {task.title}
                              </h3>
                              {task.content && <p className="text-muted-foreground mb-2">{task.content}</p>}
                              {task.url && (
                                <a
                                  href={task.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm"
                                >
                                  <ExternalLink className="w-4 h-4 mr-1" />
                                  View Content
                                </a>
                              )}
                            </div>
                            <Button variant="destructive" size="sm" onClick={() => deleteTask(task.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
