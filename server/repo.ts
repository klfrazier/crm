import type Database from 'better-sqlite3'
import {
  STAGES,
  PIPELINE_STAGES,
  type Stage,
  type ContactStatus,
  type Organization,
  type OrganizationSummary,
  type Contact,
  type Deal,
  type Activity,
  type NewOrganization,
  type NewContact,
  type NewDeal,
  type NewActivity,
  type StageSummary,
  type MonthSummary,
  type DashboardData,
} from '../shared/types'

type Db = Database.Database

function like(value: string): string {
  return `%${value.replace(/[%_]/g, (m) => `\\${m}`)}%`
}

// ---------------------------------------------------------------- Organizations

export function listOrganizations(db: Db, search?: string): OrganizationSummary[] {
  const base = `
    SELECT o.*,
      (SELECT COUNT(*) FROM contacts c WHERE c.organization_id = o.id) AS contact_count,
      (SELECT COUNT(*) FROM deals d WHERE d.organization_id = o.id) AS deal_count,
      COALESCE((SELECT SUM(d.value) FROM deals d
        WHERE d.organization_id = o.id AND d.stage NOT IN ('won', 'lost')), 0) AS open_deal_value
    FROM organizations o`
  const params: unknown[] = []
  let sql = base
  if (search) {
    sql += ` WHERE o.name LIKE ? OR COALESCE(o.industry, '') LIKE ? OR COALESCE(o.website, '') LIKE ?`
    const q = like(search)
    params.push(q, q, q)
  }
  sql += ` ORDER BY o.name COLLATE NOCASE`
  return db.prepare(sql).all(...params) as OrganizationSummary[]
}

export function getOrganization(db: Db, id: number): Organization | undefined {
  return (db.prepare('SELECT * FROM organizations WHERE id = ?').get(id) as Organization) ?? undefined
}

export function getOrganizationDetail(db: Db, id: number) {
  const org = getOrganization(db, id)
  if (!org) return undefined
  const contacts = db
    .prepare('SELECT * FROM contacts WHERE organization_id = ? ORDER BY name COLLATE NOCASE')
    .all(id) as Contact[]
  const deals = db
    .prepare(
      `SELECT d.*, c.name AS contact_name
       FROM deals d LEFT JOIN contacts c ON c.id = d.contact_id
       WHERE d.organization_id = ? ORDER BY d.close_date IS NULL, d.close_date DESC, d.id DESC`,
    )
    .all(id) as Deal[]
  return { ...org, contacts, deals }
}

export function createOrganization(db: Db, data: NewOrganization): Organization {
  const info = db
    .prepare('INSERT INTO organizations (name, website, industry, notes, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(
      data.name.trim(),
      data.website?.trim() ? data.website.trim() : null,
      data.industry?.trim() ? data.industry.trim() : null,
      data.notes?.trim() ? data.notes.trim() : null,
      new Date().toISOString(),
    )
  return getOrganization(db, Number(info.lastInsertRowid))!
}

export function updateOrganization(db: Db, id: number, data: NewOrganization): Organization | undefined {
  db.prepare('UPDATE organizations SET name = ?, website = ?, industry = ?, notes = ? WHERE id = ?').run(
    data.name.trim(),
    data.website?.trim() ? data.website.trim() : null,
    data.industry?.trim() ? data.industry.trim() : null,
    data.notes?.trim() ? data.notes.trim() : null,
    id,
  )
  return getOrganization(db, id)
}

export function deleteOrganization(db: Db, id: number): boolean {
  return db.prepare('DELETE FROM organizations WHERE id = ?').run(id).changes > 0
}

// ---------------------------------------------------------------------- Contacts

export function listContacts(db: Db, search?: string, status?: ContactStatus): Contact[] {
  let sql = `
    SELECT c.*, o.name AS organization_name
    FROM contacts c LEFT JOIN organizations o ON o.id = c.organization_id
    WHERE 1 = 1`
  const params: unknown[] = []
  if (search) {
    sql += ` AND (c.name LIKE ? OR COALESCE(c.email, '') LIKE ? OR COALESCE(c.phone, '') LIKE ? OR COALESCE(c.title, '') LIKE ?)`
    const q = like(search)
    params.push(q, q, q, q)
  }
  if (status) {
    sql += ` AND c.status = ?`
    params.push(status)
  }
  sql += ` ORDER BY c.name COLLATE NOCASE, c.id`
  return db.prepare(sql).all(...params) as Contact[]
}

export function getContact(db: Db, id: number): Contact | undefined {
  return (
    (db
      .prepare(
        `SELECT c.*, o.name AS organization_name
         FROM contacts c LEFT JOIN organizations o ON o.id = c.organization_id
         WHERE c.id = ?`,
      )
      .get(id) as Contact) ?? undefined
  )
}

export function getContactDetail(db: Db, id: number) {
  const contact = getContact(db, id)
  if (!contact) return undefined
  const activities = listActivitiesFor(db, id, 'contact_id')
  const deals = db
    .prepare(
      `SELECT d.*, o.name AS organization_name
       FROM deals d LEFT JOIN organizations o ON o.id = d.organization_id
       WHERE d.contact_id = ? ORDER BY d.close_date IS NULL, d.close_date DESC, d.id DESC`,
    )
    .all(id) as Deal[]
  return { ...contact, activities, deals }
}

export function createContact(db: Db, data: NewContact): Contact {
  const info = db
    .prepare(
      'INSERT INTO contacts (name, email, phone, title, organization_id, status) VALUES (?, ?, ?, ?, ?, ?)',
    )
    .run(
      data.name.trim(),
      data.email?.trim() ? data.email.trim() : null,
      data.phone?.trim() ? data.phone.trim() : null,
      data.title?.trim() ? data.title.trim() : null,
      data.organization_id ?? null,
      data.status ?? 'lead',
    )
  return getContact(db, Number(info.lastInsertRowid))!
}

export function updateContact(db: Db, id: number, data: NewContact): Contact | undefined {
  db.prepare(
    'UPDATE contacts SET name = ?, email = ?, phone = ?, title = ?, organization_id = ?, status = ? WHERE id = ?',
  ).run(
    data.name.trim(),
    data.email?.trim() ? data.email.trim() : null,
    data.phone?.trim() ? data.phone.trim() : null,
    data.title?.trim() ? data.title.trim() : null,
    data.organization_id ?? null,
    data.status ?? 'lead',
    id,
  )
  return getContact(db, id)
}

export function deleteContact(db: Db, id: number): boolean {
  return db.prepare('DELETE FROM contacts WHERE id = ?').run(id).changes > 0
}

// ------------------------------------------------------------------------ Deals

export function listDeals(db: Db, search?: string): Deal[] {
  let sql = `
    SELECT d.*, o.name AS organization_name, c.name AS contact_name
    FROM deals d
    LEFT JOIN organizations o ON o.id = d.organization_id
    LEFT JOIN contacts c ON c.id = d.contact_id
    WHERE 1 = 1`
  const params: unknown[] = []
  if (search) {
    sql += ` AND (d.name LIKE ? OR COALESCE(o.name, '') LIKE ? OR COALESCE(c.name, '') LIKE ?)`
    const q = like(search)
    params.push(q, q, q)
  }
  sql += ` ORDER BY d.close_date IS NULL, d.close_date DESC, d.id DESC`
  return db.prepare(sql).all(...params) as Deal[]
}

export function getDeal(db: Db, id: number): Deal | undefined {
  return (
    (db
      .prepare(
        `SELECT d.*, o.name AS organization_name, c.name AS contact_name
         FROM deals d
         LEFT JOIN organizations o ON o.id = d.organization_id
         LEFT JOIN contacts c ON c.id = d.contact_id
         WHERE d.id = ?`,
      )
      .get(id) as Deal) ?? undefined
  )
}

export function getDealDetail(db: Db, id: number) {
  const deal = getDeal(db, id)
  if (!deal) return undefined
  const activities = listActivitiesFor(db, id, 'deal_id')
  return { ...deal, activities }
}

export function createDeal(db: Db, data: NewDeal): Deal {
  const info = db
    .prepare(
      `INSERT INTO deals (name, organization_id, contact_id, stage, value, probability, close_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.name.trim(),
      data.organization_id ?? null,
      data.contact_id ?? null,
      data.stage ?? 'new',
      data.value ?? 0,
      data.probability ?? 20,
      data.close_date ?? null,
    )
  return getDeal(db, Number(info.lastInsertRowid))!
}

export function updateDeal(db: Db, id: number, data: NewDeal): Deal | undefined {
  db.prepare(
    `UPDATE deals SET name = ?, organization_id = ?, contact_id = ?, stage = ?, value = ?, probability = ?, close_date = ?
     WHERE id = ?`,
  ).run(
    data.name.trim(),
    data.organization_id ?? null,
    data.contact_id ?? null,
    data.stage ?? 'new',
    data.value ?? 0,
    data.probability ?? 20,
    data.close_date ?? null,
    id,
  )
  return getDeal(db, id)
}

export function setDealStage(db: Db, id: number, stage: Stage): Deal | undefined {
  if (!STAGES.includes(stage)) throw new Error(`Unknown stage: ${stage}`)
  const probability = stage === 'won' ? 100 : stage === 'lost' ? 0 : undefined
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`
  if (stage === 'won' && probability !== undefined) {
    // Closing a deal as Won lands it in the current month's revenue; a future or
    // missing close date would otherwise make it invisible on the dashboard.
    db.prepare(
      `UPDATE deals SET stage = ?, probability = ?,
        close_date = CASE WHEN close_date IS NULL OR close_date = '' OR close_date > ? THEN ? ELSE close_date END
        WHERE id = ?`,
    ).run(stage, probability, today, today, id)
  } else if (probability !== undefined) {
    db.prepare('UPDATE deals SET stage = ?, probability = ? WHERE id = ?').run(stage, probability, id)
  } else {
    db.prepare('UPDATE deals SET stage = ? WHERE id = ?').run(stage, id)
  }
  return getDeal(db, id)
}

export function deleteDeal(db: Db, id: number): boolean {
  return db.prepare('DELETE FROM deals WHERE id = ?').run(id).changes > 0
}

// ------------------------------------------------------------------- Activities

interface ActivityRow extends Omit<Activity, 'done'> {
  done: number
}

function mapActivity(row: ActivityRow): Activity {
  const { done, ...rest } = row
  return { ...rest, done: Boolean(done) }
}

export function listActivitiesFor(db: Db, id: number, column: 'contact_id' | 'deal_id'): Activity[] {
  const rows = db
    .prepare(
      `SELECT a.*, c.name AS contact_name, d.name AS deal_name
       FROM activities a
       LEFT JOIN contacts c ON c.id = a.contact_id
       LEFT JOIN deals d ON d.id = a.deal_id
       WHERE a.${column} = ?
       ORDER BY a.occurred_at DESC, a.id DESC`,
    )
    .all(id) as ActivityRow[]
  return rows.map(mapActivity)
}

export function createActivity(db: Db, data: NewActivity): Activity {
  const info = db
    .prepare(
      `INSERT INTO activities (type, description, contact_id, deal_id, occurred_at, due_date, done)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.type,
      data.description.trim(),
      data.contact_id ?? null,
      data.deal_id ?? null,
      data.occurred_at ?? new Date().toISOString(),
      data.due_date ?? null,
      data.done ? 1 : 0,
    )
  return getActivity(db, Number(info.lastInsertRowid))!
}

export function getActivity(db: Db, id: number): Activity | undefined {
  const row = db
    .prepare(
      `SELECT a.*, c.name AS contact_name, d.name AS deal_name
       FROM activities a
       LEFT JOIN contacts c ON c.id = a.contact_id
       LEFT JOIN deals d ON d.id = a.deal_id
       WHERE a.id = ?`,
    )
    .get(id) as ActivityRow | undefined
  return row ? mapActivity(row) : undefined
}

export function setActivityDone(db: Db, id: number, done: boolean): Activity | undefined {
  db.prepare('UPDATE activities SET done = ? WHERE id = ?').run(done ? 1 : 0, id)
  return getActivity(db, id)
}

export function updateActivity(db: Db, id: number, data: Partial<NewActivity>): Activity | undefined {
  const current = getActivity(db, id)
  if (!current) return undefined
  db.prepare(
    'UPDATE activities SET type = ?, description = ?, contact_id = ?, deal_id = ?, due_date = ?, done = ? WHERE id = ?',
  ).run(
    data.type ?? current.type,
    data.description !== undefined ? data.description.trim() : current.description,
    data.contact_id !== undefined ? data.contact_id : current.contact_id,
    data.deal_id !== undefined ? data.deal_id : current.deal_id,
    data.due_date !== undefined ? data.due_date : current.due_date,
    data.done !== undefined ? (data.done ? 1 : 0) : current.done ? 1 : 0,
    id,
  )
  return getActivity(db, id)
}

export function deleteActivity(db: Db, id: number): boolean {
  return db.prepare('DELETE FROM activities WHERE id = ?').run(id).changes > 0
}

// --------------------------------------------------------------------- Dashboard

export function lastNMonthKeys(n: number, from: Date = new Date()): string[] {
  const keys: string[] = []
  const d = new Date(from.getFullYear(), from.getMonth(), 1)
  for (let i = 0; i < n; i++) {
    keys.unshift(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
    d.setMonth(d.getMonth() - 1)
  }
  return keys
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function monthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number)
  return `${MONTH_NAMES[m - 1]} ${String(y).slice(2)}`
}

export function wonByMonth(db: Db, n = 6, now: Date = new Date()): MonthSummary[] {
  const keys = lastNMonthKeys(n, now)
  const rows = db
    .prepare(
      `SELECT strftime('%Y-%m', close_date) AS month, COUNT(*) AS count, SUM(value) AS revenue
       FROM deals WHERE stage = 'won' AND close_date IS NOT NULL
       GROUP BY month`,
    )
    .all() as { month: string; count: number; revenue: number }[]
  const byMonth = new Map(rows.map((r) => [r.month, r]))
  return keys.map((key) => {
    const row = byMonth.get(key)
    return { month: key, label: monthLabel(key), count: row?.count ?? 0, revenue: row?.revenue ?? 0 }
  })
}

export function pipelineSummary(db: Db): StageSummary[] {
  const stages = PIPELINE_STAGES
  const rows = db
    .prepare(
      `SELECT stage, COUNT(*) AS count, SUM(value) AS total_value, SUM(value * probability / 100.0) AS expected_value
       FROM deals WHERE stage IN (${stages.map(() => '?').join(',')})
       GROUP BY stage`,
    )
    .all(...stages) as StageSummary[]
  const byStage = new Map(rows.map((r) => [r.stage, r]))
  return stages.map((stage) => ({
    stage,
    count: byStage.get(stage)?.count ?? 0,
    total_value: byStage.get(stage)?.total_value ?? 0,
    expected_value: byStage.get(stage)?.expected_value ?? 0,
  }))
}

export function dashboardData(db: Db, now: Date = new Date()): DashboardData {
  const pipeline = pipelineSummary(db)
  const openPipeline = pipeline.reduce(
    (acc, s) => ({
      count: acc.count + s.count,
      total_value: acc.total_value + s.total_value,
      expected_value: acc.expected_value + s.expected_value,
    }),
    { count: 0, total_value: 0, expected_value: 0 },
  )
  const won = db
    .prepare(`SELECT COUNT(*) AS count, COALESCE(SUM(value), 0) AS total_value FROM deals WHERE stage = 'won'`)
    .get() as { count: number; total_value: number }

  const recentActivity = (
    db
      .prepare(
        `SELECT a.*, c.name AS contact_name, d.name AS deal_name
         FROM activities a
         LEFT JOIN contacts c ON c.id = a.contact_id
         LEFT JOIN deals d ON d.id = a.deal_id
         ORDER BY a.occurred_at DESC, a.id DESC
         LIMIT 8`,
      )
      .all() as ActivityRow[]
  ).map(mapActivity)

  const openTasks = (
    db
      .prepare(
        `SELECT a.*, c.name AS contact_name, d.name AS deal_name
         FROM activities a
         LEFT JOIN contacts c ON c.id = a.contact_id
         LEFT JOIN deals d ON d.id = a.deal_id
         WHERE a.done = 0 AND a.due_date IS NOT NULL
         ORDER BY a.due_date, a.id`,
      )
      .all() as ActivityRow[]
  ).map(mapActivity)

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const overdue: Activity[] = []
  const upcoming: Activity[] = []
  for (const task of openTasks) {
    const due = new Date(`${task.due_date}T00:00:00`)
    if (due < today) overdue.push(task)
    else upcoming.push(task)
  }

  return {
    wonByMonth: wonByMonth(db, 6, now),
    pipeline,
    openPipeline,
    won,
    recentActivity,
    tasks: { overdue, upcoming },
  }
}

// --------------------------------------------------------------------- Utilities

export function counts(db: Db) {
  return {
    organizations: (db.prepare('SELECT COUNT(*) c FROM organizations').get() as { c: number }).c,
    contacts: (db.prepare('SELECT COUNT(*) c FROM contacts').get() as { c: number }).c,
    deals: (db.prepare('SELECT COUNT(*) c FROM deals').get() as { c: number }).c,
    activities: (db.prepare('SELECT COUNT(*) c FROM activities').get() as { c: number }).c,
  }
}
