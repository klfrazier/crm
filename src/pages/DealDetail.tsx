import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useApi } from '../lib/useApi'
import { formatCurrency, formatDate, isPastDate } from '../lib/format'
import { STAGES, STAGE_LABELS, type Deal, type Activity, type Stage, type Organization, type Contact } from '../../shared/types'
import { BackLink, Modal, Loading, ErrorNote, StageBadge } from '../components/ui'
import { DealForm } from '../components/forms'
import { ActivityTimeline } from '../components/ActivityTimeline'
import { IconCalendar } from '../components/Icons'
import clsx from 'clsx'

interface DealDetailData extends Deal {
  activities: Activity[]
}

export function DealDetail() {
  const { id } = useParams()
  const [editing, setEditing] = useState(false)
  const [stageBusy, setStageBusy] = useState(false)

  const { data, loading, error, reload } = useApi<DealDetailData>(() => api.get(`/deals/${id}`), [id])
  const orgs = useApi(() => api.get<Organization[]>('/organizations'))
  const contacts = useApi(() => api.get<Contact[]>('/contacts'))

  async function changeStage(stage: Stage) {
    if (!data) return
    setStageBusy(true)
    try {
      await api.patch<Deal>(`/deals/${id}/stage`, { stage })
      reload()
    } finally {
      setStageBusy(false)
    }
  }

  if (loading) return <Loading />
  if (error || !data)
    return (
      <>
        <BackLink to="/deals" label="All deals" />
        <ErrorNote message={error ?? 'Deal not found.'} />
      </>
    )

  const closePast = data.stage !== 'won' && data.stage !== 'lost' && isPastDate(data.close_date)

  return (
    <div>
      <BackLink to="/deals" label="All deals" />
      <div className="card mb-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl font-bold tracking-tight text-ink-900">{data.name}</h1>
              <StageBadge stage={data.stage} />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
              {data.organization_name ? (
                <Link to={`/organizations/${data.organization_id}`} className="font-medium text-brand-blue hover:underline">
                  {data.organization_name}
                </Link>
              ) : (
                <span>No organization</span>
              )}
              {data.contact_name ? (
                <Link to={`/contacts/${data.contact_id}`} className="font-medium text-brand-blue hover:underline">
                  {data.contact_name}
                </Link>
              ) : (
                <span>No primary contact</span>
              )}
              <span className={clsx('inline-flex items-center gap-1.5', closePast && 'font-semibold text-red-600')}>
                <IconCalendar width={14} height={14} />
                {data.stage === 'won' ? 'Closed' : data.stage === 'lost' ? 'Lost' : 'Closes'} {formatDate(data.close_date)}
                {closePast && ' (past due)'}
              </span>
            </div>
          </div>
          <button type="button" className="btn-secondary" onClick={() => setEditing(true)} disabled={stageBusy}>
            Edit deal
          </button>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-4">
          <div className="rounded-lg bg-ink-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Value</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-ink-900">{formatCurrency(data.value)}</p>
          </div>
          <div className="rounded-lg bg-ink-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Probability</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-ink-900">{data.probability}%</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-200">
              <div
                className="h-full rounded-full bg-brand-blue transition-all"
                style={{ width: `${data.probability}%` }}
              />
            </div>
          </div>
          <div className="rounded-lg bg-ink-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Expected value</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-brand-purple">
              {formatCurrency((data.value * data.probability) / 100)}
            </p>
          </div>
          <div className="rounded-lg bg-ink-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Stage</p>
            <select
              className="field-input mt-2 !py-1.5 text-sm font-semibold"
              value={data.stage}
              disabled={stageBusy}
              onChange={(e) => changeStage(e.target.value as Stage)}
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {STAGE_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-2">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-500">Deal facts</h2>
          <div className="card divide-y divide-ink-100">
            <FactRow label="Organization" value={data.organization_name ?? '—'} />
            <FactRow label="Primary contact" value={data.contact_name ?? '—'} />
            <FactRow label="Stage" value={STAGE_LABELS[data.stage]} />
            <FactRow label="Value (USD)" value={formatCurrency(data.value)} />
            <FactRow label="Close date" value={formatDate(data.close_date)} />
          </div>
        </div>
        <div className="col-span-3">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-500">Activity</h2>
          <div className="card p-5">
            <ActivityTimeline
              activities={data.activities}
              dealId={data.id}
              contactId={data.contact_id ?? undefined}
              onChanged={reload}
            />
          </div>
        </div>
      </div>

      {editing && (
        <Modal title="Edit deal" onClose={() => setEditing(false)}>
          <DealForm
            initial={data}
            orgs={orgs.data ?? []}
            contacts={contacts.data ?? []}
            onDone={() => {
              setEditing(false)
              reload()
            }}
            onCancel={() => setEditing(false)}
          />
        </Modal>
      )}
    </div>
  )
}

function FactRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between px-5 py-3.5 text-sm">
      <span className="text-ink-500">{label}</span>
      <span className="font-semibold text-ink-800">{value}</span>
    </div>
  )
}
