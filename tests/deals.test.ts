import { describe, it, expect } from 'vitest'
import { db } from './helper'
import {
  listDeals,
  getDeal,
  getDealDetail,
  createDeal,
  updateDeal,
  setDealStage,
  deleteDeal,
  createOrganization,
  createContact,
} from '../server/repo'
import { STAGES } from '../shared/types'

describe('deals', () => {
  it('creates a deal with defaults', () => {
    const deal = createDeal(db, { name: '  Starter Deal ' })
    expect(deal.id).toBeGreaterThan(0)
    expect(deal.name).toBe('Starter Deal')
    expect(deal.stage).toBe('new')
    expect(deal.value).toBe(0)
  })

  it('reads a deal including organization and contact names', () => {
    const org = createOrganization(db, { name: 'Deal Org' })
    const contact = createContact(db, { name: 'Deal Contact', organization_id: org.id })
    const deal = createDeal(db, {
      name: 'Named Deal',
      organization_id: org.id,
      contact_id: contact.id,
      value: 12500,
      probability: 40,
      close_date: '2026-09-01',
    })
    const found = getDeal(db, deal.id)
    expect(found).toMatchObject({
      name: 'Named Deal',
      value: 12500,
      probability: 40,
      close_date: '2026-09-01',
      organization_name: 'Deal Org',
      contact_name: 'Deal Contact',
    })
  })

  it('lists and searches deals', () => {
    const org = createOrganization(db, { name: 'Searchable Org' })
    const contact = createContact(db, { name: 'Searchable Contact' })
    createDeal(db, { name: 'Platform Renewal', organization_id: org.id, contact_id: contact.id })
    createDeal(db, { name: 'Other Deal' })

    expect(listDeals(db).length).toBe(2)
    expect(listDeals(db, 'platform').map((d) => d.name)).toEqual(['Platform Renewal'])
    expect(listDeals(db, 'Searchable Org').map((d) => d.name)).toEqual(['Platform Renewal'])
    expect(listDeals(db, 'Searchable Contact').map((d) => d.name)).toEqual(['Platform Renewal'])
    expect(listDeals(db, 'zzz-none')).toEqual([])
  })

  it('updates a deal', () => {
    const deal = createDeal(db, { name: 'Old Deal', value: 1000, stage: 'new' })
    const updated = updateDeal(db, deal.id, {
      name: 'New Deal',
      value: 2000,
      probability: 60,
      close_date: '2026-10-15',
      stage: 'proposal',
    })
    expect(updated).toMatchObject({
      name: 'New Deal',
      value: 2000,
      probability: 60,
      close_date: '2026-10-15',
      stage: 'proposal',
    })
    expect(getDeal(db, deal.id)!.name).toBe('New Deal')
  })

  it('deletes a deal', () => {
    const deal = createDeal(db, { name: 'Deleted Deal' })
    expect(deleteDeal(db, deal.id)).toBe(true)
    expect(getDeal(db, deal.id)).toBeUndefined()
    expect(deleteDeal(db, deal.id)).toBe(false)
  })

  it('changes a deal to any stage, including Won and Lost', () => {
    const deal = createDeal(db, { name: 'Stage Deal', value: 9000, probability: 30 })
    for (const stage of STAGES) {
      const updated = setDealStage(db, deal.id, stage)
      expect(updated!.stage).toBe(stage)
    }
    expect(getDeal(db, deal.id)!.stage).toBe('lost')
  })

  it('sets probability to 100 when a deal is marked Won', () => {
    const deal = createDeal(db, { name: 'Win Deal', probability: 40 })
    const won = setDealStage(db, deal.id, 'won')
    expect(won!.stage).toBe('won')
    expect(won!.probability).toBe(100)
    expect(getDeal(db, deal.id)!.probability).toBe(100)
  })

  it('sets probability to 0 when a deal is marked Lost', () => {
    const deal = createDeal(db, { name: 'Lose Deal', probability: 40 })
    const lost = setDealStage(db, deal.id, 'lost')
    expect(lost!.stage).toBe('lost')
    expect(lost!.probability).toBe(0)
    expect(getDeal(db, deal.id)!.probability).toBe(0)
  })

  function todayStr(): string {
    const n = new Date()
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`
  }

  it('moves a future close date to today when a deal is marked Won', () => {
    const deal = createDeal(db, { name: 'Future Win', probability: 50, close_date: '2099-01-01' })
    const won = setDealStage(db, deal.id, 'won')
    expect(won!.close_date).toBe(todayStr())
  })

  it('fills in a missing close date with today when a deal is marked Won', () => {
    const deal = createDeal(db, { name: 'No Date Win', probability: 50, close_date: null })
    const won = setDealStage(db, deal.id, 'won')
    expect(won!.close_date).toBe(todayStr())
  })

  it('keeps a past close date when a deal is marked Won', () => {
    const deal = createDeal(db, { name: 'Past Win', probability: 50, close_date: '2020-05-05' })
    const won = setDealStage(db, deal.id, 'won')
    expect(won!.close_date).toBe('2020-05-05')
  })

  it('persists a stage change on re-read (simulating refresh)', () => {
    const deal = createDeal(db, { name: 'Persist Deal', probability: 20 })
    setDealStage(db, deal.id, 'negotiation')
    setDealStage(db, deal.id, 'won')
    const reread = getDeal(db, deal.id)
    expect(reread!.stage).toBe('won')
  })

  it('returns deal detail with activities', () => {
    const deal = createDeal(db, { name: 'Detail Deal' })
    const detail = getDealDetail(db, deal.id)
    expect(detail).toBeDefined()
    expect(detail!.activities).toEqual([])
  })
})
