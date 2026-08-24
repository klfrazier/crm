import { afterAll, afterEach, beforeAll } from 'vitest'
import Database from 'better-sqlite3'
import { createDatabase } from '../server/db'

let db: Database.Database

beforeAll(() => {
  db = createDatabase(':memory:')
})

afterEach(() => {
  db.exec('DELETE FROM activities; DELETE FROM deals; DELETE FROM contacts; DELETE FROM organizations;')
  db.exec("DELETE FROM sqlite_sequence WHERE name IN ('activities','deals','contacts','organizations')")
})

afterAll(() => {
  db.close()
})

export { db }
