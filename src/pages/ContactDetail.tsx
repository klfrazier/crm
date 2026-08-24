import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useApi } from '../lib/useApi'
import { formatCurrency, formatDate } from '../lib/format'
import type { Contact, Deal, Activity, Organization } from '../../shared/types'
import { DataTable, RowActions, type Column } from '../components/DataTable'
import {
  BackLink,
  Modal,
  ConfirmDialog,
  Loading,
  ErrorNote,
  StageBadge,
  StatusBadge,
} from '../components/ui'
import { ContactForm } from '../components/forms'
import { ActivityTimeline } from '../components/ActivityTimeline'
import { IconMail, IconPhone, IconUsers } from '../components/Icons'

interface ContactDetailData extends Contact {
  activities: Activity[]
  deals: Deal[]
}

export function ContactDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [deletingDeal, setDeletingDeal] = useState<Deal | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const { data, loading, error, reload } = useApi<ContactDetailData>(() => api.get(`/contacts/${id}`), [id])
  const orgs = useApi(() => api.get<Organization[]>('/organizations'))

  async function confirmDeleteDeal() {
    if (!deletingDeal) return
    setDeleteBusy(true)
    try {
      await api.del(`/deals/${deletingDeal.id}`)
      setDeletingDeal(null)
      reload()
    } finally {
      setDeleteBusy(false)
    }
  }

  if (loading) return <Loading />
  if (error || !data)
    return (
      <>
        <BackLink to="/contacts" label="All contacts" />
        <ErrorNote message={error ?? 'Contact not found.'} />
      </>
    )

  const dealColumns: Column<Deal>[] = [
    { header: 'Deal', cell: (d) => <span className="font-semibold text-ink-900">{d.name}</span> },
    { header: 'Stage', cell: (d) => <StageBadge stage={d.stage} /> },
    { header: 'Value', cell: (d) => <span className="font-semibold text-ink-800">{formatCurrency(d.value)}</span> },
    { header: 'Close date', cell: (d) => <span className="text-ink-600">{formatDate(d.close_date)}</span> },
    {
      header: '',
      className: 'w-24 text-right',
      cell: (d) => (
        <RowActions editLabel="Open" deleteLabel="Delete" onEdit={() => navigate(`/deals/${d.id}`)} onDelete={() => setDeletingDeal(d)} />
      ),
    },
  ]

  return (
    <div>
      <BackLink to="/contacts" label="All contacts" />
      <div className="card mb-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blueSoft text-xl font-bold text-brand-blueDark">
              {initials(data.name)}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold tracking-tight text-ink-900">{data.name}</h1>
                <StatusBadge status={data.status} />
              </div>
              <p className="mt-0.5 text-sm text-ink-500">
                {data.title ?? 'No title set'}
                {data.organization_name && (
                  <>
                    {' · '}
                    <Link to={`/organizations/${data.organization_id}`} className="font-medium text-brand-blue hover:underline">
                      {data.organization_name}
                    </Link>
                  </>
                )}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-ink-600">
                {data.email && (
                  <a href={`mailto:${data.email}`} className="inline-flex items-center gap-1.5 hover:text-brand-blue">
                    <IconMail width={15} height={15} className="text-ink-400" />
                    {data.email}
                  </a>
                )}
                {data.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <IconPhone width={15} height={15} className="text-ink-400" />
                    {data.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button type="button" className="btn-secondary" onClick={() => setEditing(true)}>
            Edit contact
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-3">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-500">
            Deals ({data.deals.length})
          </h2>
          <DataTable
            columns={dealColumns}
            rows={data.deals}
            rowKey={(d) => d.id}
            onRowClick={(d) => navigate(`/deals/${d.id}`)}
            empty={{
              icon: <IconUsers width={32} height={32} />,
              title: 'No deals with this contact yet',
            }}
          />
        </div>
        <div className="col-span-2">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-500">Activity</h2>
          <div className="card p-5">
            <ActivityTimeline
              activities={data.activities}
              contactId={data.id}
              onChanged={reload}
            />
          </div>
        </div>
      </div>

      {editing && (
        <Modal title="Edit contact" onClose={() => setEditing(false)}>
          <ContactForm
            initial={data}
            orgs={orgs.data ?? []}
            onDone={() => {
              setEditing(false)
              reload()
            }}
            onCancel={() => setEditing(false)}
          />
        </Modal>
      )}
      {deletingDeal && (
        <ConfirmDialog
          title="Delete deal"
          message={`Delete “${deletingDeal.name}”? Its activity history will be removed too.`}
          onConfirm={confirmDeleteDeal}
          onClose={() => setDeletingDeal(null)}
          busy={deleteBusy}
        />
      )}
    </div>
  )
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
}
