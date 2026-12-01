const express = require('express')
const { appendFile, mkdir } = require('node:fs/promises')
const path = require('node:path')

const app = express()
const port = Number(process.env.PORT ?? 3000)
const logsDir = path.join(__dirname, 'logs')
const accessLog = path.join(logsDir, 'access.log')

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/demo', async (_req, res, next) => {
  try {
    await appendFile(accessLog, `${new Date().toISOString()} GET /api/demo\n`)
    res.json({
      git: {
        title: 'Advanced Git Workflow',
        detail: 'ใช้ feature branch และตรวจการเปลี่ยนแปลงผ่าน Pull Request',
      },
      docker: {
        title: 'Advanced Docker',
        detail: 'ใช้ healthcheck, network และ volume เพื่อรันหลายบริการด้วย Compose',
      },
    })
  } catch (error) {
    next(error)
  }
})

app.use((error, _req, res, _next) => {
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
