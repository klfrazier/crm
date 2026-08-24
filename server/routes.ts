import { Router } from 'express'
import type Database from 'better-sqlite3'
import {
  STAGES,
  CONTACT_STATUSES,
  ACTIVITY_TYPES,
  type Stage,
  type ContactStatus,
  type ActivityType,
} from '../shared/types'
import {
  listOrganizations,
  getOrganizationDetail,
  createOrganization,
  updateOrganization,
  deleteOrganization,
  listContacts,
  getContactDetail,
  createContact,
  updateContact,
  deleteContact,
  listDeals,
  getDealDetail,
  createDeal,
  updateDeal,
  setDealStage,
  deleteDeal,
  createActivity,
  updateActivity,
  setActivityDone,
  deleteActivity,
  dashboardData,
} from './repo'

type Db = Database.Database

function notFound(res: import('express').Response, what: string): void {
  res.status(404).json({ error: `${what} not found` })
}

function badRequest(res: import('express').Response, message: string): void {
  res.status(400).json({ error: message })
}

export function createRouter(db: Db): Router {
  const router = Router()

  router.get('/health', (_req, res) => {
    res.json({ ok: true })
  })

  router.get('/dashboard', (_req, res) => {
    res.json(dashboardData(db))
  })

  // ------------------------------------------------------------- Organizations

  router.get('/organizations', (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined
    res.json(listOrganizations(db, search))
  })

  router.post('/organizations', (req, res) => {
    const { name } = req.body ?? {}
    if (!name || typeof name !== 'string' || !name.trim()) {
      return badRequest(res, 'name is required')
    }
    res.status(201).json(createOrganization(db, req.body))
  })

  router.get('/organizations/:id', (req, res) => {
    const detail = getOrganizationDetail(db, Number(req.params.id))
    if (!detail) return notFound(res, 'Organization')
    res.json(detail)
  })

  router.put('/organizations/:id', (req, res) => {
    const { name } = req.body ?? {}
    if (!name || typeof name !== 'string' || !name.trim()) {
      return badRequest(res, 'name is required')
    }
    const updated = updateOrganization(db, Number(req.params.id), req.body)
    if (!updated) return notFound(res, 'Organization')
    res.json(updated)
  })

  router.delete('/organizations/:id', (req, res) => {
    if (!deleteOrganization(db, Number(req.params.id))) return notFound(res, 'Organization')
    res.status(204).end()
  })

  // ------------------------------------------------------------------- Contacts

  router.get('/contacts', (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined
    const status = typeof req.query.status === 'string' ? req.query.status : undefined
    if (status && !CONTACT_STATUSES.includes(status as ContactStatus)) {
      return badRequest(res, 'status must be one of: lead, qualified, customer')
    }
    res.json(listContacts(db, search, status as ContactStatus | undefined))
  })

  router.post('/contacts', (req, res) => {
    const { name } = req.body ?? {}
    if (!name || typeof name !== 'string' || !name.trim()) {
      return badRequest(res, 'name is required')
    }
    const { status } = req.body
    if (status !== undefined && !CONTACT_STATUSES.includes(status as ContactStatus)) {
      return badRequest(res, 'status must be one of: lead, qualified, customer')
    }
    res.status(201).json(createContact(db, req.body))
  })

  router.get('/contacts/:id', (req, res) => {
    const detail = getContactDetail(db, Number(req.params.id))
    if (!detail) return notFound(res, 'Contact')
    res.json(detail)
  })

  router.put('/contacts/:id', (req, res) => {
    const { name } = req.body ?? {}
    if (!name || typeof name !== 'string' || !name.trim()) {
      return badRequest(res, 'name is required')
    }
    const { status } = req.body
    if (status !== undefined && !CONTACT_STATUSES.includes(status as ContactStatus)) {
      return badRequest(res, 'status must be one of: lead, qualified, customer')
    }
    const updated = updateContact(db, Number(req.params.id), req.body)
    if (!updated) return notFound(res, 'Contact')
    res.json(updated)
  })

  router.delete('/contacts/:id', (req, res) => {
    if (!deleteContact(db, Number(req.params.id))) return notFound(res, 'Contact')
    res.status(204).end()
  })

  // ----------------------------------------------------------------------- Deals

  router.get('/deals', (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined
    res.json(listDeals(db, search))
  })

  router.post('/deals', (req, res) => {
    const { name, stage } = req.body ?? {}
    if (!name || typeof name !== 'string' || !name.trim()) {
      return badRequest(res, 'name is required')
    }
    if (stage !== undefined && !STAGES.includes(stage as Stage)) {
      return badRequest(res, 'stage must be one of: ' + STAGES.join(', '))
    }
    res.status(201).json(createDeal(db, req.body))
  })

  router.get('/deals/:id', (req, res) => {
    const detail = getDealDetail(db, Number(req.params.id))
    if (!detail) return notFound(res, 'Deal')
    res.json(detail)
  })

  router.put('/deals/:id', (req, res) => {
    const { name, stage } = req.body ?? {}
    if (!name || typeof name !== 'string' || !name.trim()) {
      return badRequest(res, 'name is required')
    }
    if (stage !== undefined && !STAGES.includes(stage as Stage)) {
      return badRequest(res, 'stage must be one of: ' + STAGES.join(', '))
    }
    const updated = updateDeal(db, Number(req.params.id), req.body)
    if (!updated) return notFound(res, 'Deal')
    res.json(updated)
  })

  router.patch('/deals/:id/stage', (req, res) => {
    const { stage } = req.body ?? {}
    if (typeof stage !== 'string' || !STAGES.includes(stage as Stage)) {
      return badRequest(res, 'stage must be one of: ' + STAGES.join(', '))
    }
    const updated = setDealStage(db, Number(req.params.id), stage as Stage)
    if (!updated) return notFound(res, 'Deal')
    res.json(updated)
  })

  router.delete('/deals/:id', (req, res) => {
    if (!deleteDeal(db, Number(req.params.id))) return notFound(res, 'Deal')
    res.status(204).end()
  })

  // ------------------------------------------------------------------ Activities

  router.post('/activities', (req, res) => {
    const { type, description } = req.body ?? {}
    if (!type || !ACTIVITY_TYPES.includes(type as ActivityType)) {
      return badRequest(res, 'type must be one of: ' + ACTIVITY_TYPES.join(', '))
    }
    if (!description || typeof description !== 'string' || !description.trim()) {
      return badRequest(res, 'description is required')
    }
    res
      .status(201)
      .json(createActivity(db, { ...req.body, occurred_at: new Date().toISOString() }))
  })

  router.put('/activities/:id', (req, res) => {
    const { type, description } = req.body ?? {}
    if (type !== undefined && !ACTIVITY_TYPES.includes(type as ActivityType)) {
      return badRequest(res, 'type must be one of: ' + ACTIVITY_TYPES.join(', '))
    }
    if (description !== undefined && (typeof description !== 'string' || !description.trim())) {
      return badRequest(res, 'description cannot be empty')
    }
    const updated = updateActivity(db, Number(req.params.id), req.body)
    if (!updated) return notFound(res, 'Activity')
    res.json(updated)
  })

  router.patch('/activities/:id/done', (req, res) => {
    const { done } = req.body ?? {}
    if (typeof done !== 'boolean') {
      return badRequest(res, 'done must be a boolean')
    }
    const updated = setActivityDone(db, Number(req.params.id), done)
    if (!updated) return notFound(res, 'Activity')
    res.json(updated)
  })

  router.delete('/activities/:id', (req, res) => {
    if (!deleteActivity(db, Number(req.params.id))) return notFound(res, 'Activity')
    res.status(204).end()
  })

  return router
}
