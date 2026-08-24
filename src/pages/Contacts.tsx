import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import clsx from 'clsx'
import { api, query } from '../lib/api'
import { useApi } from '../lib/useApi'
import { CONTACT_STATUSES, CONTACT_STATUS_LABELS, type Contact, type Organization, type ContactStatus } from '../../shared/types'
import { DataTable, RowActions, type Column } from '../components/DataTable'
import { PageHeader, SearchInput, Modal, ConfirmDialog, Loading, ErrorNote, StatusBadge } from '../components/ui'
import { ContactForm } from '../components/forms'
import { IconUsers, IconPlus } from '../components/Icons'

export function Contacts() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<ContactStatus | 'all'>('all')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Contact | null>(null)
  const [deleting, setDeleting] = useState<Contact | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const { data, loading, error, reload } = useApi(
    () =>
      api.get<Contact[]>(
        `/contacts${query({ search, status: statusFilter === 'all' ? undefined : statusFilter })}`,
      ),
    [search, statusFilter],
  )
  const orgs = useApi(() => api.get<Organization[]>('/organizations'))

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await api.del(`/contacts/${deleting.id}`)
      setDeleting(null)
      reload()
    } finally {
      setDeleteBusy(false)
    }
  }

  const columns: Column<Contact>[] = [
    {
      header: 'Name',
      cell: (c) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink-900">{c.name}</p>
          {c.email && <p className="truncate text-xs text-ink-400">{c.email}</p>}
        </div>
      ),
    },
    { header: 'Title', cell: (c) => <span className="text-ink-600">{c.title ?? '—'}</span> },
    {
      header: 'Organization',
      cell: (c) =>
        c.organization_name ? (
          <Link
            to={`/organizations/${c.organization_id}`}
            onClick={(e) => e.stopPropagation()}
            className="text-ink-600 hover:text-brand-blue hover:underline"
          >
            {c.organization_name}
          </Link>
        ) : (
          <span className="text-ink-400">—</span>
        ),
    },
    { header: 'Status', cell: (c) => <StatusBadge status={c.status} /> },
    {
      header: '',
      className: 'w-24 text-right',
      cell: (c) => (
        <RowActions onEdit={() => setEditing(c)} onDelete={() => setDeleting(c)} />
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Contacts" description="The people you deal with.">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name or email…" className="w-72" />
        <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
          <IconPlus width={16} height={16} />
          Add contact
        </button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {(['all', ...CONTACT_STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={clsx(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
              statusFilter === s
                ? 'bg-ink-900 text-white'
                : 'bg-white text-ink-500 ring-1 ring-inset ring-ink-200 hover:bg-ink-50',
            )}
          >
            {s === 'all' ? 'All' : CONTACT_STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {loading && <Loading />}
      {error && !loading && <ErrorNote message={error} />}
      {data && (
        <DataTable
          columns={columns}
          rows={data}
          rowKey={(c) => c.id}
          onRowClick={(c) => navigate(`/contacts/${c.id}`)}
          empty={{
            icon: <IconUsers width={40} height={40} />,
            title: search || statusFilter !== 'all' ? 'No contacts match' : 'No contacts yet',
            hint: 'Try a different search, or add the people you deal with.',
          }}
        />
      )}

      {adding && (
        <Modal title="Add contact" onClose={() => setAdding(false)}>
          <ContactForm
            orgs={orgs.data ?? []}
            onDone={() => {
              setAdding(false)
              reload()
            }}
            onCancel={() => setAdding(false)}
          />
        </Modal>
      )}
      {editing && (
        <Modal title="Edit contact" onClose={() => setEditing(null)}>
          <ContactForm
            initial={editing}
            orgs={orgs.data ?? []}
            onDone={() => {
              setEditing(null)
              reload()
            }}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete contact"
          message={`Delete ${deleting.name}? Their activity history will be removed too.`}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
          busy={deleteBusy}
        />
      )}
    </div>
  )
}
