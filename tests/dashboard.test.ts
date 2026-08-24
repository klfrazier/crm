import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import Database from 'better-sqlite3'
import { createDatabase } from '../server/db'
import { seed } from '../server/seed'
import { dashboardData, listDeals, listContacts, listOrganizations } from '../server/repo'

import { STAGES } from '../shared/types'

describe('dashboard (seeded data)', () => {
  let db: Database.Database
  const now = new Date(2026, 7, 23) // Aug 23 2026, fixed for determinism

  beforeAll(() => {
    db = createDatabase(':memory:')
    seed(db, now)
  })

  afterAll(() => {
    db.close()
  })

  it('seeds a realistic dataset', () => {
    expect(listOrganizations(db).length).toBeGreaterThanOrEqual(6)
    expect(listContacts(db).length).toBeGreaterThanOrEqual(10)
    const deals = listDeals(db)
    expect(deals.length).toBeGreaterThanOrEqual(12)
    const stages = new Set(deals.map((d) => d.stage))
    for (const stage of STAGES) {
      expect(stages.has(stage)).toBe(true)
    }
  })

  it('computes deals won per month that match the underlying data', () => {
    const data = dashboardData(db, now)
    expect(data.wonByMonth).toHaveLength(6)

    const wonDeals = listDeals(db).filter((d) => d.stage === 'won' && d.close_date)
    const totalWonInWindow = data.wonByMonth.reduce((sum, m) => sum + m.count, 0)
    const windowStart = data.wonByMonth[0].month
    const wonInWindow = wonDeals.filter((d) => d.close_date!.slice(0, 7) >= windowStart).length
    expect(totalWonInWindow).toBe(wonInWindow)

    const totalRevenue = data.wonByMonth.reduce((sum, m) => sum + m.revenue, 0)
    const revenueInWindow = wonDeals
      .filter((d) => d.close_date!.slice(0, 7) >= windowStart)
      .reduce((sum, d) => sum + d.value, 0)
    expect(totalRevenue).toBeCloseTo(revenueInWindow)
  })

  it('computes pipeline summary with expected (probability-weighted) revenue', () => {
    const data = dashboardData(db, now)
    const openDeals = listDeals(db).filter((d) => !['won', 'lost'].includes(d.stage))
    expect(data.openPipeline.count).toBe(openDeals.length)
    expect(data.openPipeline.total_value).toBeCloseTo(openDeals.reduce((s, d) => s + d.value, 0))
    const expected = openDeals.reduce((s, d) => s + (d.value * d.probability) / 100, 0)
    expect(data.openPipeline.expected_value).toBeCloseTo(expected)

    for (const s of data.pipeline) {
      const inStage = openDeals.filter((d) => d.stage === s.stage)
      expect(s.count).toBe(inStage.length)
      expect(s.total_value).toBeCloseTo(inStage.reduce((sum, d) => sum + d.value, 0))
      expect(s.expected_value).toBeCloseTo(inStage.reduce((sum, d) => sum + (d.value * d.probability) / 100, 0))
    }
  })

  it('splits tasks into overdue and upcoming', () => {
    const data = dashboardData(db, now)
    const all = [...data.tasks.overdue, ...data.tasks.upcoming]
    expect(all.length).toBeGreaterThan(0)

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    for (const t of data.tasks.overdue) {
      expect(new Date(`${t.due_date}T00:00:00`).getTime()).toBeLessThan(today.getTime())
      expect(t.done).toBe(false)
    }
    for (const t of data.tasks.upcoming) {
      expect(new Date(`${t.due_date}T00:00:00`).getTime()).toBeGreaterThanOrEqual(today.getTime())
      expect(t.done).toBe(false)
    }
    for (const t of all) {
      expect(t.due_date).toBeTruthy()
    }
  })

  it('returns a recent activity feed', () => {
    const data = dashboardData(db, now)
    expect(data.recentActivity.length).toBeGreaterThan(0)
    expect(data.recentActivity.length).toBeLessThanOrEqual(8)
    const times = data.recentActivity.map((a) => a.occurred_at)
    expect([...times].sort((a, b) => b.localeCompare(a))).toEqual(times)
  })
})
