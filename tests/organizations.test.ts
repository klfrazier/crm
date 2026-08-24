import { describe, it, expect } from 'vitest'
import { db } from './helper'
import {
  listOrganizations,
  getOrganization,
  getOrganizationDetail,
  createOrganization,
  updateOrganization,
  deleteOrganization,
  createContact,
  createDeal,
} from '../server/repo'

describe('organizations', () => {
  it('creates an organization with trimmed fields', () => {
    const org = createOrganization(db, {
      name: '  Acme Corp  ',
      website: ' acme.com ',
      industry: ' Software ',
      notes: ' Big account ',
    })
    expect(org.id).toBeGreaterThan(0)
    expect(org.name).toBe('Acme Corp')
    expect(org.website).toBe('acme.com')
    expect(org.industry).toBe('Software')
    expect(org.notes).toBe('Big account')
    expect(org.created_at).toBeTruthy()
  })

  it('reads an organization by id', () => {
    const org = createOrganization(db, { name: 'Read Me Co', industry: 'Retail' })
    const found = getOrganization(db, org.id)
    expect(found).toMatchObject({ id: org.id, name: 'Read Me Co', industry: 'Retail' })
  })

  it('lists organizations sorted by name with summary counts', () => {
    const b = createOrganization(db, { name: 'Beta LLC' })
    const a = createOrganization(db, { name: 'Alpha LLC' })
    createContact(db, { name: 'Jane Doe', organization_id: a.id })
    createDeal(db, { name: 'Alpha deal', organization_id: a.id, value: 1000, stage: 'new' })
    createDeal(db, { name: 'Alpha won', organization_id: a.id, value: 500, stage: 'won' })

    const list = listOrganizations(db)
    expect(list.map((o) => o.name)).toEqual(['Alpha LLC', 'Beta LLC'])
    const alpha = list.find((o) => o.id === a.id)!
    expect(alpha.contact_count).toBe(1)
    expect(alpha.deal_count).toBe(2)
    expect(alpha.open_deal_value).toBe(1000)
    const beta = list.find((o) => o.id === b.id)!
    expect(beta.contact_count).toBe(0)
    expect(beta.deal_count).toBe(0)
    expect(beta.open_deal_value).toBe(0)
  })

  it('returns organization detail with its contacts and deals', () => {
    const org = createOrganization(db, { name: 'Detail Co' })
    const contact = createContact(db, { name: 'Jane Roe', organization_id: org.id })
    createDeal(db, { name: 'Detail deal', organization_id: org.id, contact_id: contact.id, value: 250 })
    const detail = getOrganizationDetail(db, org.id)
    expect(detail).toBeDefined()
    expect(detail!.contacts).toHaveLength(1)
    expect(detail!.contacts[0].name).toBe('Jane Roe')
    expect(detail!.deals).toHaveLength(1)
    expect(detail!.deals[0].name).toBe('Detail deal')
    expect(detail!.deals[0].contact_name).toBe('Jane Roe')
  })

  it('updates an organization', () => {
    const org = createOrganization(db, { name: 'Old Name', industry: 'Old Industry' })
    const updated = updateOrganization(db, org.id, {
      name: 'New Name',
      website: 'new.com',
      industry: 'New Industry',
      notes: null,
    })
    expect(updated).toMatchObject({
      name: 'New Name',
      website: 'new.com',
      industry: 'New Industry',
      notes: null,
    })
    expect(getOrganization(db, org.id)!.name).toBe('New Name')
  })

  it('deletes an organization and keeps its contacts and deals', () => {
    const org = createOrganization(db, { name: 'Doomed Co' })
    createContact(db, { name: 'Kept Contact', organization_id: org.id })
    createDeal(db, { name: 'Kept Deal', organization_id: org.id, value: 100 })
    expect(deleteOrganization(db, org.id)).toBe(true)
    expect(getOrganization(db, org.id)).toBeUndefined()

    const contact = db.prepare('SELECT * FROM contacts WHERE name = ?').get('Kept Contact') as {
      organization_id: number | null
    }
    expect(contact.organization_id).toBeNull()
    const deal = db.prepare('SELECT * FROM deals WHERE name = ?').get('Kept Deal') as {
      organization_id: number | null
    }
    expect(deal.organization_id).toBeNull()
  })

  it('searches organizations by name, industry and website', () => {
    createOrganization(db, { name: 'Widget Works', industry: 'Manufacturing', website: 'widgets.io' })
    createOrganization(db, { name: 'Gadget Inc', industry: 'Retail', website: 'gadgets.io' })

    expect(listOrganizations(db, 'widget').map((o) => o.name)).toEqual(['Widget Works'])
    expect(listOrganizations(db, 'manufacturing').map((o) => o.name)).toEqual(['Widget Works'])
    expect(listOrganizations(db, 'gadgets.io').map((o) => o.name)).toEqual(['Gadget Inc'])
    expect(listOrganizations(db, 'no-such-thing')).toEqual([])
  })
})
