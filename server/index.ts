import express from 'express'
import cors from 'cors'
import path from 'node:path'
import fs from 'node:fs'
import { createDatabase, defaultDbPath } from './db'
import { createRouter } from './routes'
import { isSeeded, seed } from './seed'

const dbPath = defaultDbPath()
const db = createDatabase(dbPath)

if (!isSeeded(db)) {
  seed(db)
  console.log(`[crm] seeded sample data into ${dbPath}`)
} else {
  console.log(`[crm] using existing database at ${dbPath}`)
}

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api', createRouter(db))

const dist = path.join(process.cwd(), 'dist')
if (fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(dist, 'index.html'))
  })
}

const port = Number(process.env.PORT ?? 3001)
app.listen(port, '0.0.0.0', () => {
  console.log(`[crm] API listening on http://0.0.0.0:${port}`)
})
