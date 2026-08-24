import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useApi } from '../lib/useApi'
import { formatCurrency, formatDate } from '../lib/format'
import type { Organization, Contact, Deal } from '../../shared/types'
import { DataTable, RowActions, type Column } from '../components/DataTable'
import {
  PageHeader,
  BackLink,
  Modal,
  ConfirmDialog,
  Loading,
  ErrorNote,
  StageBadge,
  StatusBadge,
  StatCard,
} from '../components/ui'
import { ContactForm, DealForm } from '../components/forms'
import { IconBuilding, IconPlus, IconGlobe, IconUsers, IconBriefcase, IconDollar } from '../components/Icons'

interface OrgDetail extends Organization {
  contacts: Contact[]
  deals: Deal[]
}

export function OrganizationDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [addingContact, setAddingContact] = useState(false)
  const [addingDeal, setAddingDeal] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [deletingContact, setDeletingContact] = useState<Contact | null>(null)
  const [deletingDeal, setDeletingDeal] = useState<Deal | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const { data, loading, error, reload } = useApi<OrgDetail>(() => api.get(`/organizations/${id}`), [id])

  const orgs = useApi(() => api.get<Organization[]>('/organizations'))

  async function confirmDelete(kind: 'contact' | 'deal') {
    const target = kind === 'contact' ? deletingContact : deletingDeal
    if (!target) return
    setDeleteBusy(true)
    try {
      await api.del(`/${kind === 'contact' ? 'contacts' : 'deals'}/${target.id}`)
      if (kind === 'contact') setDeletingContact(null)
      else setDeletingDeal(null)
      reload()
    } finally {
      setDeleteBusy(false)
    }
  }

  if (loading) return <Loading />
  if (error || !data)
    return (
      <>
        <BackLink to="/organizations" label="All organizations" />
        <ErrorNote message={error ?? 'Organization not found.'} />
      </>
    )

  const openValue = data.deals
    .filter((d) => !['won', 'lost'].includes(d.stage))
    .reduce((s, d) => s + d.value, 0)

  const contactColumns: Column<Contact>[] = [
    {
      header: 'Contact',
      cell: (c) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink-900">{c.name}</p>
          {c.email && <p className="truncate text-xs text-ink-400">{c.email}</p>}
        </div>
      ),
    },
    { header: 'Title', cell: (c) => <span className="text-ink-600">{c.title ?? '—'}</span> },
    { header: 'Status', cell: (c) => <StatusBadge status={c.status} /> },
    {
      header: '',
      className: 'w-24 text-right',
      cell: (c) => (
        <RowActions onEdit={() => setEditingContact(c)} onDelete={() => setDeletingContact(c)} />
      ),
    },
  ]

  const dealColumns: Column<Deal>[] = [
    { header: 'Deal', cell: (d) => <span className="font-semibold text-ink-900">{d.name}</span> },
    { header: 'Stage', cell: (d) => <StageBadge stage={d.stage} /> },
    { header: 'Value', cell: (d) => <span className="font-semibold text-ink-800">{formatCurrency(d.value)}</span> },
    { header: 'Close date', cell: (d) => <span className="text-ink-600">{formatDate(d.close_date)}</span> },
    {
      header: '',
      className: 'w-24 text-right',
      cell: (d) => <RowActions editLabel="Open" deleteLabel="Delete" onEdit={() => navigate(`/deals/${d.id}`)} onDelete={() => setDeletingDeal(d)} />,
    },
  ]

  return (
    <div>
      <BackLink to="/organizations" label="All organizations" />
      <PageHeader
        title={data.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{data.industry ?? 'Industry not set'}</span>
            {data.website && (
              <span className="inline-flex items-center gap-1 text-brand-blue">
                <IconGlobe width={13} height={13} />
                {data.website}
              </span>
            )}
          </span>
        }
      >
        <button type="button" className="btn-secondary" onClick={() => setAddingContact(true)}>
          <IconPlus width={15} height={15} />
          Add contact
        </button>
        <button type="button" className="btn-primary" onClick={() => setAddingDeal(true)}>
          <IconPlus width={15} height={15} />
          Add deal
        </button>
      </PageHeader>

      <div className="mb-6 grid grid-cols-3 gap-4">
        <StatCard label="Contacts" value={String(data.contacts.length)} icon={<IconUsers />} tone="blue" />
        <StatCard label="Deals" value={String(data.deals.length)} icon={<IconBriefcase />} tone="purple" />
        <StatCard
          label="Open pipeline"
          value={formatCurrency(openValue)}
          icon={<IconDollar />}
          tone="amber"
        />
      </div>

      {data.notes && (
        <div className="card mb-6 p-5">
          <h2 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-500">Notes</h2>
          <p className="text-sm leading-relaxed text-ink-700">{data.notes}</p>
        </div>
      )}

      <div className="space-y-8">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-ink-500">
              Contacts ({data.contacts.length})
            </h2>
          </div>
          <DataTable
            columns={contactColumns}
            rows={data.contacts}
            rowKey={(c) => c.id}
            onRowClick={(c) => navigate(`/contacts/${c.id}`)}
            empty={{
              icon: <IconUsers width={32} height={32} />,
              title: 'No contacts yet',
              hint: 'Add the people you deal with at this organization.',
            }}
          />
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-ink-500">
              Deals ({data.deals.length})
            </h2>
          </div>
          <DataTable
            columns={dealColumns}
            rows={data.deals}
            rowKey={(d) => d.id}
            onRowClick={(d) => navigate(`/deals/${d.id}`)}
            empty={{
              icon: <IconBuilding width={32} height={32} />,
              title: 'No deals yet',
              hint: 'Add a deal to start tracking this account’s pipeline.',
            }}
          />
        </section>
      </div>

      {addingContact && (
        <Modal title="Add contact" onClose={() => setAddingContact(false)}>
          <ContactForm
            orgs={orgs.data ?? []}
            defaultOrgId={data.id}
            onDone={() => {
              setAddingContact(false)
              reload()
            }}
            onCancel={() => setAddingContact(false)}
          />
        </Modal>
      )}
      {editingContact && (
        <Modal title="Edit contact" onClose={() => setEditingContact(null)}>
          <ContactForm
            initial={editingContact}
            orgs={orgs.data ?? []}
            onDone={() => {
              setEditingContact(null)
              reload()
            }}
            onCancel={() => setEditingContact(null)}
          />
        </Modal>
      )}
      {addingDeal && (
        <Modal title="Add deal" onClose={() => setAddingDeal(false)}>
          <DealForm
            orgs={orgs.data ?? []}
            contacts={data.contacts}
            defaultOrgId={data.id}
            onDone={() => {
              setAddingDeal(false)
              reload()
            }}
            onCancel={() => setAddingDeal(false)}
          />
        </Modal>
      )}
      {deletingContact && (
        <ConfirmDialog
          title="Delete contact"
          message={`Delete ${deletingContact.name}? Their activity history will be removed too.`}
          onConfirm={() => confirmDelete('contact')}
          onClose={() => setDeletingContact(null)}
          busy={deleteBusy}
        />
      )}
      {deletingDeal && (
        <ConfirmDialog
          title="Delete deal"
          message={`Delete “${deletingDeal.name}”? Its activity history will be removed too.`}
          onConfirm={() => confirmDelete('deal')}
          onClose={() => setDeletingDeal(null)}
          busy={deleteBusy}
        />
      )}
    </div>
  )
}
