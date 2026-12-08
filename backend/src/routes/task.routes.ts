import { Router } from 'express'
import { prisma } from '../prisma'

const router = Router()

function readTaskFields(body: unknown) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return null
  }

  const { title, description } = body as Record<string, unknown>

  if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
    return null
  }

  if (description !== undefined && description !== null && typeof description !== 'string') {
    return null
  }

  return {
    title: title?.trim(),
    description,
  }
}

router.post('/', async (req, res) => {
  const fields = readTaskFields(req.body)
  if (!fields?.title) {
    res.status(400).json({ error: 'ระบุ title และตรวจรูปแบบ description' })
    return
  }

  const task = await prisma.task.create({
    data: { title: fields.title, description: fields.description },
  })
  res.status(201).json({ data: task })
})

router.get('/', async (_req, res) => {
  const tasks = await prisma.task.findMany({ orderBy: { createdAt: 'desc' } })
  res.json({ data: tasks })
})

router.get('/:id', async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.id } })
  if (!task) {
    res.status(404).json({ error: 'ไม่พบงาน' })
    return
  }

  res.json({ data: task })
})

router.patch('/:id', async (req, res) => {
  const fields = readTaskFields(req.body)
  if (!fields || (fields.title === undefined && fields.description === undefined)) {
    res.status(400).json({ error: 'ส่ง title หรือ description ที่ต้องการแก้ไข' })
    return
  }

  const task = await prisma.task.update({
    where: { id: req.params.id },
    data: fields,
  })
  res.json({ data: task })
})

router.delete('/:id', async (req, res) => {
  await prisma.task.delete({ where: { id: req.params.id } })
  res.status(204).end()
})

export default router