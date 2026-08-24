import { describe, it, expect } from 'vitest'
import { db } from './helper'
import {
  listContacts,
  getContact,
  getContactDetail,
  createContact,
  updateContact,
  deleteContact,
  createOrganization,
} from '../server/repo'

describe('contacts', () => {
  it('creates a contact with defaults', () => {
    const contact = createContact(db, { name: '  New Person ' })
    expect(contact.id).toBeGreaterThan(0)
    expect(contact.name).toBe('New Person')
    expect(contact.status).toBe('lead')
    expect(contact.organization_id).toBeNull()
  })

  it('reads a contact including its organization name', () => {
    const org = createOrganization(db, { name: 'Home Org' })
    const contact = createContact(db, {
      name: 'Org Member',
      email: 'member@home.org',
      organization_id: org.id,
      status: 'customer',
    })
    const found = getContact(db, contact.id)
    expect(found).toMatchObject({
      name: 'Org Member',
      email: 'member@home.org',
      status: 'customer',
      organization_name: 'Home Org',
    })
  })

  it('lists contacts sorted by name', () => {
    createContact(db, { name: 'Zoe Adams', status: 'lead' })
    createContact(db, { name: 'Adam Baker', status: 'customer' })
    const list = listContacts(db)
    expect(list.map((c) => c.name)).toEqual(['Adam Baker', 'Zoe Adams'])
  })

  it('searches contacts by name and email', () => {
    createContact(db, { name: 'Findable Person', email: 'findable@example.com' })
    createContact(db, { name: 'Someone Else', email: 'other@example.com' })

    expect(listContacts(db, 'Findable').map((c) => c.name)).toEqual(['Findable Person'])
    expect(listContacts(db, 'findable@').map((c) => c.name)).toEqual(['Findable Person'])
    expect(listContacts(db, 'nobody-here')).toEqual([])
  })

  it('filters contacts by status', () => {
    createContact(db, { name: 'Lead Person', status: 'lead' })
    createContact(db, { name: 'Qualified Person', status: 'qualified' })
    createContact(db, { name: 'Customer Person', status: 'customer' })

    expect(listContacts(db, undefined, 'lead').map((c) => c.name)).toEqual(['Lead Person'])
    expect(listContacts(db, undefined, 'qualified').map((c) => c.name)).toEqual(['Qualified Person'])
    expect(listContacts(db, undefined, 'customer').map((c) => c.name)).toEqual(['Customer Person'])
  })

  it('combines search and status filter', () => {
    createContact(db, { name: 'Alpha Lead', status: 'lead' })
    createContact(db, { name: 'Alpha Customer', status: 'customer' })
    expect(listContacts(db, 'alpha', 'lead').map((c) => c.name)).toEqual(['Alpha Lead'])
  })

  it('updates a contact', () => {
    const contact = createContact(db, { name: 'Before Name', status: 'lead', email: 'before@x.com' })
    const updated = updateContact(db, contact.id, {
      name: 'After Name',
      email: 'after@x.com',
      phone: '555-1234',
      title: 'Director',
      organization_id: null,
      status: 'qualified',
    })
    expect(updated).toMatchObject({
      name: 'After Name',
      email: 'after@x.com',
      phone: '555-1234',
      title: 'Director',
      status: 'qualified',
    })
    expect(getContact(db, contact.id)!.status).toBe('qualified')
  })

  it('deletes a contact', () => {
    const contact = createContact(db, { name: 'Gone Person' })
    expect(deleteContact(db, contact.id)).toBe(true)
    expect(getContact(db, contact.id)).toBeUndefined()
    expect(deleteContact(db, contact.id)).toBe(false)
  })

  it('returns contact detail with activities and deals', () => {
    const contact = createContact(db, { name: 'Detail Person' })
    const detail = getContactDetail(db, contact.id)
    expect(detail).toBeDefined()
    expect(detail!.activities).toEqual([])
    expect(detail!.deals).toEqual([])
  })
})
