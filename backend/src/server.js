import dotenv from "dotenv"
dotenv.config()

import pkg from "@prisma/client"
import cors from "cors"
import express from "express"

const { PrismaClient } = pkg
const prisma = new PrismaClient()

const app = express()


app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
}))


app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PATCH", "DELETE"],
  credentials: false
}))

app.use(express.json())

/* =========================
   HEALTH CHECK
========================= */
app.get("/health", (req, res) => {
  res.json({ status: "ok" })
})

/* =========================
   GET ALL TASKS
========================= */
app.get("/tasks", async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: { createdAt: "desc" }
    })
    res.json(tasks)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch tasks" })
  }
})

/* =========================
   CREATE TASK
========================= */
app.post("/tasks", async (req, res) => {
  try {
    const { title } = req.body

    if (!title) {
      return res.status(400).json({ error: "Title is required" })
    }

    const task = await prisma.task.create({
      data: { title }
    })

    res.status(201).json(task)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to create task" })
  }
})

/* =========================
   UPDATE TASK (PATCH)
========================= */
app.patch("/tasks/:id", async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { title, completed } = req.body

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(completed !== undefined ? { completed } : {})
      }
    })

    res.json(updatedTask)
  } catch (error) {
    console.error(error)
    res.status(404).json({ error: "Task not found" })
  }
})

/* =========================
   DELETE TASK
========================= */
app.delete("/tasks/:id", async (req, res) => {
  try {
    const id = Number(req.params.id)

    await prisma.task.delete({
      where: { id }
    })

    res.json({ message: "Task deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(404).json({ error: "Task not found" })
  }
})

/* =========================
   START SERVER
========================= */
const PORT = process.env.PORT || 3000

app.listen(3000, "0.0.0.0", () => {
  console.log("Server running on port 3000")
})

/* =========================
   GRACEFUL SHUTDOWN
========================= */
process.on("SIGINT", async () => {
  await prisma.$disconnect()
  process.exit(0)
})