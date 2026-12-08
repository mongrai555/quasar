import express, { Request, Response, NextFunction } from 'express'
import { appendFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import taskRouter from './routes/task.routes'

const app = express()
app.use(express.json())
const port = Number(process.env.PORT ?? 3000)
const logsDir = path.join(__dirname, 'logs')
const accessLog = path.join(logsDir, 'access.log')

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' })
})

app.use('/api/tasks', taskRouter)

app.get('/api/demo', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await appendFile(accessLog, `${new Date().toISOString()} GET /api/demo\n`)
    res.json({
      git: {
        title: 'Natdanai Puwong',
        detail: 'ใช้ feature branch และตรวจการเปลี่ยนแปลงผ่าน Pull Request',
      },
      docker: {
        title: '6704101323',
        detail: 'ใช้ healthcheck, network และ volume เพื่อรันหลายบริการด้วย Compose',
      },
    })
  } catch (error) {
    next(error)
  }
})

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error)
  res.status(500).json({ error: 'Internal server error' })
})

async function start() {
  await mkdir(logsDir, { recursive: true })
  app.listen(port, '0.0.0.0', () => {
    console.log(`Express API listening on port ${port}`)
  })
}

start().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
