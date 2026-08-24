export const STAGES = ['new', 'qualified', 'proposal', 'negotiation', 'won', 'lost'] as const
export type Stage = (typeof STAGES)[number]

export const STAGE_LABELS: Record<Stage, string> = {
  new: 'New',
  qualified: 'Qualified',
  proposal: 'Proposal',
  negotiation: 'Negotiation',
  won: 'Won',
  lost: 'Lost',
}

export const PIPELINE_STAGES: Stage[] = ['new', 'qualified', 'proposal', 'negotiation']

export const CONTACT_STATUSES = ['lead', 'qualified', 'customer'] as const
export type ContactStatus = (typeof CONTACT_STATUSES)[number]

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  lead: 'Lead',
  qualified: 'Qualified',
  customer: 'Customer',
}

export const ACTIVITY_TYPES = ['note', 'call', 'email'] as const
export type ActivityType = (typeof ACTIVITY_TYPES)[number]

export interface Organization {
  id: number
  name: string
  website: string | null
  industry: string | null
  notes: string | null
  created_at: string
}

export interface OrganizationSummary extends Organization {
  contact_count: number
  deal_count: number
  open_deal_value: number
}

export interface Contact {
  id: number
  name: string
  email: string | null
  phone: string | null
  title: string | null
  organization_id: number | null
  status: ContactStatus
  organization_name: string | null
}

export interface Deal {
  id: number
  name: string
  organization_id: number | null
  contact_id: number | null
  stage: Stage
  value: number
  probability: number
  close_date: string | null
  organization_name: string | null
  contact_name: string | null
}

export interface Activity {
  id: number
  type: ActivityType
  description: string
  contact_id: number | null
  deal_id: number | null
  occurred_at: string
  due_date: string | null
  done: boolean
  contact_name: string | null
  deal_name: string | null
}

export interface NewOrganization {
  name: string
  website?: string | null
  industry?: string | null
  notes?: string | null
}

export interface NewContact {
  name: string
  email?: string | null
  phone?: string | null
  title?: string | null
  organization_id?: number | null
  status?: ContactStatus
}

export interface NewDeal {
  name: string
  organization_id?: number | null
  contact_id?: number | null
  stage?: Stage
  value?: number
  probability?: number
  close_date?: string | null
}

export interface NewActivity {
  type: ActivityType
  description: string
  contact_id?: number | null
  deal_id?: number | null
  occurred_at?: string
  due_date?: string | null
  done?: boolean
}

export interface StageSummary {
  stage: Stage
  count: number
  total_value: number
  expected_value: number
}

export interface MonthSummary {
  month: string
  label: string
  count: number
  revenue: number
}

export interface DashboardData {
  wonByMonth: MonthSummary[]
  pipeline: StageSummary[]
  openPipeline: { count: number; total_value: number; expected_value: number }
  won: { count: number; total_value: number }
  recentActivity: Activity[]
  tasks: { overdue: Activity[]; upcoming: Activity[] }
}
