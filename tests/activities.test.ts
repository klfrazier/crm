import { describe, it, expect } from 'vitest'
import { db } from './helper'
import {
  createActivity,
  getActivity,
  setActivityDone,
  updateActivity,
  deleteActivity,
  listActivitiesFor,
  createContact,
  createDeal,
} from '../server/repo'

describe('activities', () => {
  it('creates an activity for a contact', () => {
    const contact = createContact(db, { name: 'Activity Contact' })
    const activity = createActivity(db, {
      type: 'call',
      description: '  Had a good call about the renewal. ',
      contact_id: contact.id,
    })
    expect(activity.id).toBeGreaterThan(0)
    expect(activity.type).toBe('call')
    expect(activity.description).toBe('Had a good call about the renewal.')
    expect(activity.contact_id).toBe(contact.id)
    expect(activity.done).toBe(false)
    expect(activity.occurred_at).toBeTruthy()
    const found = getActivity(db, activity.id)
    expect(found!.contact_name).toBe('Activity Contact')
  })

  it('creates an activity for a deal with a due date (task)', () => {
    const deal = createDeal(db, { name: 'Task Deal' })
    const activity = createActivity(db, {
      type: 'email',
      description: 'Send follow-up email',
      deal_id: deal.id,
      due_date: '2026-12-01',
    })
    expect(activity.due_date).toBe('2026-12-01')
    expect(getActivity(db, activity.id)!.deal_name).toBe('Task Deal')
  })

  it('lists activities for a contact newest first', () => {
    const contact = createContact(db, { name: 'Timeline Person' })
    createActivity(db, { type: 'note', description: 'Oldest', contact_id: contact.id, occurred_at: '2026-01-01T09:00:00.000Z' })
    createActivity(db, { type: 'call', description: 'Newest', contact_id: contact.id, occurred_at: '2026-06-01T09:00:00.000Z' })
    createActivity(db, { type: 'email', description: 'Middle', contact_id: contact.id, occurred_at: '2026-03-01T09:00:00.000Z' })
    const list = listActivitiesFor(db, contact.id, 'contact_id')
    expect(list.map((a) => a.description)).toEqual(['Newest', 'Middle', 'Oldest'])
  })

  it('lists activities for a deal only', () => {
    const deal = createDeal(db, { name: 'Mine Deal' })
    const otherDeal = createDeal(db, { name: 'Other Deal' })
    createActivity(db, { type: 'note', description: 'For mine', deal_id: deal.id })
    createActivity(db, { type: 'note', description: 'For other', deal_id: otherDeal.id })
    const list = listActivitiesFor(db, deal.id, 'deal_id')
    expect(list).toHaveLength(1)
    expect(list[0].description).toBe('For mine')
  })

  it('toggles task completion on and off', () => {
    const activity = createActivity(db, { type: 'note', description: 'Toggle me' })
    expect(activity.done).toBe(false)

    const done = setActivityDone(db, activity.id, true)
    expect(done!.done).toBe(true)
    expect(getActivity(db, activity.id)!.done).toBe(true)

    const undone = setActivityDone(db, activity.id, false)
    expect(undone!.done).toBe(false)
    expect(getActivity(db, activity.id)!.done).toBe(false)
  })

  it('updates an activity', () => {
    const activity = createActivity(db, { type: 'note', description: 'Original text' })
    const updated = updateActivity(db, activity.id, { type: 'email', description: 'Changed text', done: true })
    expect(updated).toMatchObject({ type: 'email', description: 'Changed text', done: true })
    expect(getActivity(db, activity.id)!.type).toBe('email')
  })

  it('deletes an activity', () => {
    const activity = createActivity(db, { type: 'note', description: 'Delete me' })
    expect(deleteActivity(db, activity.id)).toBe(true)
    expect(getActivity(db, activity.id)).toBeUndefined()
    expect(deleteActivity(db, activity.id)).toBe(false)
  })
})
