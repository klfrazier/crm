import type Database from 'better-sqlite3'
import { counts, createOrganization, createContact, createDeal, createActivity } from './repo'

type Db = Database.Database

function dateDaysFromNow(days: number, from: Date = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function dateMonthsAgo(months: number, day: number, from: Date = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth() - months, day)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${dd}`
}

function isoDaysAgo(days: number, hour = 10, from: Date = new Date()): string {
  const d = new Date(from)
  d.setDate(d.getDate() - days)
  d.setHours(hour, 15, 0, 0)
  return d.toISOString()
}

export function isSeeded(db: Db): boolean {
  return counts(db).organizations > 0
}

export function seed(db: Db, now: Date = new Date()): void {
  const insert = db.transaction(() => {
    // Organizations
    const nw = createOrganization(db, {
      name: 'Northwind Traders',
      website: 'northwindtraders.com',
      industry: 'Retail',
      notes: 'Largest retail account. Multi-year relationship; expansion opportunities in mobile and vendor tooling.',
    })
    const bp = createOrganization(db, {
      name: 'Blue Peak Software',
      website: 'bluepeak.io',
      industry: 'Software',
      notes: 'Fast-growing B2B SaaS. Decision makers are the CTO and engineering leadership.',
    })
    const cl = createOrganization(db, {
      name: 'Cascade Logistics',
      website: 'cascade-logistics.com',
      industry: 'Logistics',
      notes: 'Regional freight and distribution. Procurement is slow but deals are large when they close.',
    })
    const hm = createOrganization(db, {
      name: 'Harbor & Main Finance',
      website: 'harborandmain.com',
      industry: 'Financial Services',
      notes: 'Mid-size wealth management firm. Compliance is a major purchase driver.',
    })
    const sm = createOrganization(db, {
      name: 'Summit Medical Group',
      website: 'summitmedical.org',
      industry: 'Healthcare',
      notes: 'Group of six clinics. IT budget cycles quarterly; IT director signs off on tooling.',
    })
    const rm = createOrganization(db, {
      name: 'Redwood Manufacturing',
      website: 'redwoodmfg.com',
      industry: 'Manufacturing',
      notes: 'Two-plant operations. Interested in shop-floor hardware and monitoring.',
    })
    const bm = createOrganization(db, {
      name: 'Brightline Media',
      website: 'brightline.media',
      industry: 'Media',
      notes: 'Digital media company. Price sensitive; best entry is analytics use cases.',
    })
    const fr = createOrganization(db, {
      name: 'Falcon Ridge Security',
      website: 'falconridge.com',
      industry: 'Security',
      notes: 'Physical and cyber security firm. CISO is the champion for anything SIEM-related.',
    })

    // Contacts
    const sarah = createContact(db, {
      name: 'Sarah Chen',
      email: 'sarah.chen@northwindtraders.com',
      phone: '(415) 555-0132',
      title: 'VP of Procurement',
      organization_id: nw.id,
      status: 'customer',
    })
    const marcus = createContact(db, {
      name: 'Marcus Webb',
      email: 'marcus.webb@bluepeak.io',
      phone: '(206) 555-0177',
      title: 'CTO',
      organization_id: bp.id,
      status: 'customer',
    })
    const elena = createContact(db, {
      name: 'Elena Rodriguez',
      email: 'elena.rodriguez@cascade-logistics.com',
      phone: '(303) 555-0119',
      title: 'Director of Operations',
      organization_id: cl.id,
      status: 'qualified',
    })
    const david = createContact(db, {
      name: 'David Okafor',
      email: 'd.okafor@harborandmain.com',
      phone: '(617) 555-0141',
      title: 'Head of Operations',
      organization_id: hm.id,
      status: 'customer',
    })
    const priya = createContact(db, {
      name: 'Priya Nair',
      email: 'priya.nair@summitmedical.org',
      phone: '(503) 555-0126',
      title: 'IT Director',
      organization_id: sm.id,
      status: 'qualified',
    })
    const tom = createContact(db, {
      name: 'Tom Becker',
      email: 'tom.becker@redwoodmfg.com',
      phone: '(408) 555-0158',
      title: 'Plant Manager',
      organization_id: rm.id,
      status: 'qualified',
    })
    const aisha = createContact(db, {
      name: 'Aisha Patel',
      email: 'aisha.patel@brightline.media',
      phone: '(212) 555-0184',
      title: 'Marketing Director',
      organization_id: bm.id,
      status: 'lead',
    })
    const james = createContact(db, {
      name: 'James Halloran',
      email: 'j.halloran@falconridge.com',
      phone: '(720) 555-0137',
      title: 'CISO',
      organization_id: fr.id,
      status: 'qualified',
    })
    const nina = createContact(db, {
      name: 'Nina Kowalski',
      email: 'nina.kowalski@northwindtraders.com',
      phone: '(415) 555-0163',
      title: 'Procurement Analyst',
      organization_id: nw.id,
      status: 'lead',
    })
    const robert = createContact(db, {
      name: 'Robert Feld',
      email: 'robert.feld@bluepeak.io',
      phone: '(206) 555-0149',
      title: 'Engineering Manager',
      organization_id: bp.id,
      status: 'customer',
    })
    const grace = createContact(db, {
      name: 'Grace Liu',
      email: 'grace.liu@cascade-logistics.com',
      phone: '(303) 555-0172',
      title: 'Procurement Lead',
      organization_id: cl.id,
      status: 'lead',
    })
    const omar = createContact(db, {
      name: 'Omar Haddad',
      email: 'omar.haddad@harborandmain.com',
      phone: '(617) 555-0108',
      title: 'Compliance Officer',
      organization_id: hm.id,
      status: 'lead',
    })
    const lucy = createContact(db, {
      name: 'Lucy Tran',
      email: 'lucy.tran@summitmedical.org',
      phone: '(503) 555-0191',
      title: 'Practice Manager',
      organization_id: sm.id,
      status: 'qualified',
    })
    const ben = createContact(db, {
      name: 'Ben Carter',
      email: 'ben.carter@redwoodmfg.com',
      phone: '(408) 555-0122',
      title: 'Maintenance Supervisor',
      organization_id: rm.id,
      status: 'lead',
    })

    // Deals — won (spread across recent months)
    const d1 = createDeal(db, {
      name: 'Northwind inventory platform rollout',
      organization_id: nw.id,
      contact_id: sarah.id,
      stage: 'won',
      value: 48000,
      probability: 100,
      close_date: dateMonthsAgo(5, 12, now),
    })
    createDeal(db, {
      name: 'Blue Peak analytics licenses (annual)',
      organization_id: bp.id,
      contact_id: marcus.id,
      stage: 'won',
      value: 32400,
      probability: 100,
      close_date: dateMonthsAgo(4, 8, now),
    })
    const d3 = createDeal(db, {
      name: 'Harbor & Main reporting suite',
      organization_id: hm.id,
      contact_id: david.id,
      stage: 'won',
      value: 27500,
      probability: 100,
      close_date: dateMonthsAgo(3, 20, now),
    })
    const d4 = createDeal(db, {
      name: 'Summit Medical scheduling integration',
      organization_id: sm.id,
      contact_id: priya.id,
      stage: 'won',
      value: 61000,
      probability: 100,
      close_date: dateMonthsAgo(1, 15, now),
    })
    const d5 = createDeal(db, {
      name: 'Blue Peak onboarding services',
      organization_id: bp.id,
      contact_id: robert.id,
      stage: 'won',
      value: 12000,
      probability: 100,
      close_date: dateMonthsAgo(2, 10, now),
    })
    const d6 = createDeal(db, {
      name: 'Cascade route optimization pilot',
      organization_id: cl.id,
      contact_id: elena.id,
      stage: 'won',
      value: 18500,
      probability: 100,
      close_date: dateDaysFromNow(-8, now),
    })

    // Lost
    createDeal(db, {
      name: 'Cascade warehouse robotics',
      organization_id: cl.id,
      contact_id: elena.id,
      stage: 'lost',
      value: 95000,
      probability: 0,
      close_date: dateDaysFromNow(-30, now),
    })
    createDeal(db, {
      name: 'Brightline ad server upgrade',
      organization_id: bm.id,
      contact_id: aisha.id,
      stage: 'lost',
      value: 28000,
      probability: 0,
      close_date: dateDaysFromNow(-55, now),
    })

    // Negotiation
    const d7 = createDeal(db, {
      name: 'Redwood plant floor tablets',
      organization_id: rm.id,
      contact_id: tom.id,
      stage: 'negotiation',
      value: 74000,
      probability: 75,
      close_date: dateDaysFromNow(21, now),
    })
    const d8 = createDeal(db, {
      name: 'Falcon Ridge SIEM engagement',
      organization_id: fr.id,
      contact_id: james.id,
      stage: 'negotiation',
      value: 52500,
      probability: 70,
      close_date: dateDaysFromNow(14, now),
    })

    // Proposal
    const d9 = createDeal(db, {
      name: 'Brightline audience analytics',
      organization_id: bm.id,
      contact_id: aisha.id,
      stage: 'proposal',
      value: 22000,
      probability: 50,
      close_date: dateDaysFromNow(28, now),
    })
    const d10 = createDeal(db, {
      name: 'Northwind mobile app refresh',
      organization_id: nw.id,
      contact_id: sarah.id,
      stage: 'proposal',
      value: 38000,
      probability: 45,
      close_date: dateDaysFromNow(35, now),
    })
    const d11 = createDeal(db, {
      name: 'Summit telehealth module',
      organization_id: sm.id,
      contact_id: lucy.id,
      stage: 'proposal',
      value: 45500,
      probability: 55,
      close_date: dateDaysFromNow(42, now),
    })

    // Qualified
    const d12 = createDeal(db, {
      name: 'Cascade fleet telematics',
      organization_id: cl.id,
      contact_id: grace.id,
      stage: 'qualified',
      value: 29000,
      probability: 30,
      close_date: dateDaysFromNow(56, now),
    })
    createDeal(db, {
      name: 'Harbor & Main compliance tracker',
      organization_id: hm.id,
      contact_id: omar.id,
      stage: 'qualified',
      value: 19500,
      probability: 25,
      close_date: dateDaysFromNow(63, now),
    })
    const d14 = createDeal(db, {
      name: 'Redwood energy monitoring',
      organization_id: rm.id,
      contact_id: ben.id,
      stage: 'qualified',
      value: 33000,
      probability: 30,
      close_date: dateDaysFromNow(70, now),
    })

    // New
    const d15 = createDeal(db, {
      name: 'Brightline content platform',
      organization_id: bm.id,
      contact_id: aisha.id,
      stage: 'new',
      value: 15000,
      probability: 15,
      close_date: dateDaysFromNow(84, now),
    })
    createDeal(db, {
      name: 'Falcon Ridge access control audit',
      organization_id: fr.id,
      contact_id: james.id,
      stage: 'new',
      value: 24000,
      probability: 20,
      close_date: dateDaysFromNow(56, now),
    })
    const d17 = createDeal(db, {
      name: 'Northwind vendor portal',
      organization_id: nw.id,
      contact_id: nina.id,
      stage: 'new',
      value: 17500,
      probability: 15,
      close_date: dateDaysFromNow(84, now),
    })

    // Activities — history (no due dates)
    createActivity(db, {
      type: 'call',
      description: 'Intro call with Aisha — mapped out Brightline’s audience measurement pain points.',
      contact_id: aisha.id,
      deal_id: d15.id,
      occurred_at: isoDaysAgo(34, 9),
    })
    createActivity(db, {
      type: 'email',
      description: 'Sent Q2 usage report and renewal summary to David.',
      contact_id: david.id,
      deal_id: d3.id,
      occurred_at: isoDaysAgo(28, 14),
    })
    createActivity(db, {
      type: 'note',
      description: 'Cascade route optimization pilot went live. Elena very happy with the first results.',
      contact_id: elena.id,
      deal_id: d6.id,
      occurred_at: isoDaysAgo(6, 11),
    })
    createActivity(db, {
      type: 'call',
      description: 'Contract call with James — legal redlines coming back this week.',
      contact_id: james.id,
      deal_id: d8.id,
      occurred_at: isoDaysAgo(4, 16),
    })
    createActivity(db, {
      type: 'email',
      description: 'Sent revised proposal pricing to Tom for the tablet rollout.',
      contact_id: tom.id,
      deal_id: d7.id,
      occurred_at: isoDaysAgo(3, 10),
    })
    createActivity(db, {
      type: 'note',
      description: 'Priya confirmed Summit will expand to telehealth next quarter. Good opening for the module deal.',
      contact_id: priya.id,
      deal_id: d11.id,
      occurred_at: isoDaysAgo(2, 9),
    })
    createActivity(db, {
      type: 'email',
      description: 'Sent onboarding schedule and success plan to Robert’s team.',
      contact_id: robert.id,
      deal_id: d5.id,
      occurred_at: isoDaysAgo(1, 15),
    })

    // Activities — open tasks (overdue)
    createActivity(db, {
      type: 'call',
      description: 'Follow up with Tom on tablet pricing — he asked for a payment plan.',
      contact_id: tom.id,
      deal_id: d7.id,
      occurred_at: isoDaysAgo(3, 10),
      due_date: dateDaysFromNow(-3, now),
    })
    createActivity(db, {
      type: 'email',
      description: 'Send revised SOW to James before his legal review on Thursday.',
      contact_id: james.id,
      deal_id: d8.id,
      occurred_at: isoDaysAgo(4, 16),
      due_date: dateDaysFromNow(-5, now),
    })
    createActivity(db, {
      type: 'call',
      description: 'Check in with Grace on the telematics timeline before procurement closes.',
      contact_id: grace.id,
      deal_id: d12.id,
      occurred_at: isoDaysAgo(5, 13),
      due_date: dateDaysFromNow(-1, now),
    })

    // Activities — open tasks (upcoming)
    createActivity(db, {
      type: 'email',
      description: 'Send signature-ready contract to Sarah for the mobile app refresh.',
      contact_id: sarah.id,
      deal_id: d10.id,
      occurred_at: isoDaysAgo(1, 11),
      due_date: dateDaysFromNow(2, now),
    })
    createActivity(db, {
      type: 'note',
      description: 'Schedule onboarding kickoff with Priya’s team for the scheduling integration.',
      contact_id: priya.id,
      deal_id: d4.id,
      occurred_at: isoDaysAgo(2, 9),
      due_date: dateDaysFromNow(5, now),
    })
    createActivity(db, {
      type: 'call',
      description: 'Intro call with Ben on energy monitoring — get his plant’s current setup.',
      contact_id: ben.id,
      deal_id: d14.id,
      occurred_at: isoDaysAgo(1, 10),
      due_date: dateDaysFromNow(7, now),
    })
    createActivity(db, {
      type: 'note',
      description: 'Prepare demo environment for Nina’s vendor portal walkthrough.',
      contact_id: nina.id,
      deal_id: d17.id,
      occurred_at: isoDaysAgo(0, 9),
      due_date: dateDaysFromNow(12, now),
    })
    createActivity(db, {
      type: 'call',
      description: 'Quarterly business review with David and the Harbor & Main ops team.',
      contact_id: david.id,
      occurred_at: isoDaysAgo(1, 14),
      due_date: dateDaysFromNow(10, now),
    })
    createActivity(db, {
      type: 'email',
      description: 'Send Brightline audience analytics proposal deck to Aisha.',
      contact_id: aisha.id,
      deal_id: d9.id,
      occurred_at: isoDaysAgo(0, 10),
      due_date: dateDaysFromNow(3, now),
    })

    // Activities — completed tasks
    createActivity(db, {
      type: 'call',
      description: 'Kickoff call with Northwind IT for the inventory platform rollout.',
      contact_id: sarah.id,
      deal_id: d1.id,
      occurred_at: isoDaysAgo(12, 10),
      due_date: dateDaysFromNow(-12, now),
      done: true,
    })
    createActivity(db, {
      type: 'email',
      description: 'Sent security questionnaire responses to Falcon Ridge legal.',
      contact_id: james.id,
      occurred_at: isoDaysAgo(8, 15),
      due_date: dateDaysFromNow(-8, now),
      done: true,
    })
    createActivity(db, {
      type: 'note',
      description: 'Verified Cascade pilot metrics against baseline — ready to present to ops leadership.',
      contact_id: elena.id,
      deal_id: d6.id,
      occurred_at: isoDaysAgo(7, 12),
      due_date: dateDaysFromNow(-7, now),
      done: true,
    })
  })
  insert()
}
