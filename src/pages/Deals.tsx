import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, query } from '../lib/api'
import { useApi } from '../lib/useApi'
import { formatCurrency, formatDate } from '../lib/format'
import type { Deal } from '../../shared/types'
import { DataTable, RowActions, type Column } from '../components/DataTable'
import { PageHeader, SearchInput, Modal, ConfirmDialog, Loading, ErrorNote, StageBadge } from '../components/ui'
import { DealForm } from '../components/forms'
import { IconBriefcase, IconPlus } from '../components/Icons'
import type { Organization, Contact } from '../../shared/types'

export function Deals() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Deal | null>(null)
  const [deleting, setDeleting] = useState<Deal | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const { data, loading, error, reload } = useApi(
    () => api.get<Deal[]>(`/deals${query({ search })}`),
    [search],
  )
  const orgs = useApi(() => api.get<Organization[]>('/organizations'))
  const contacts = useApi(() => api.get<Contact[]>('/contacts'))

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await api.del(`/deals/${deleting.id}`)
      setDeleting(null)
      reload()
    } finally {
      setDeleteBusy(false)
    }
  }

  const columns: Column<Deal>[] = [
    {
      header: 'Deal',
      cell: (d) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink-900">{d.name}</p>
          {d.organization_name && <p className="truncate text-xs text-ink-400">{d.organization_name}</p>}
        </div>
      ),
    },
    { header: 'Contact', cell: (d) => <span className="text-ink-600">{d.contact_name ?? '—'}</span> },
    { header: 'Stage', cell: (d) => <StageBadge stage={d.stage} /> },
    { header: 'Value', cell: (d) => <span className="font-semibold text-ink-800">{formatCurrency(d.value)}</span> },
    { header: 'Prob.', cell: (d) => <span className="text-ink-600">{d.probability}%</span> },
    { header: 'Close date', cell: (d) => <span className="text-ink-600">{formatDate(d.close_date)}</span> },
    {
      header: '',
      className: 'w-24 text-right',
      cell: (d) => (
        <RowActions onEdit={() => setEditing(d)} onDelete={() => setDeleting(d)} />
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Deals" description="The sales you’re working on.">
        <SearchInput value={search} onChange={setSearch} placeholder="Search deals…" className="w-72" />
        <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
          <IconPlus width={16} height={16} />
          Add deal
        </button>
      </PageHeader>

      {loading && <Loading />}
      {error && !loading && <ErrorNote message={error} />}
      {data && (
        <DataTable
          columns={columns}
          rows={data}
          rowKey={(d) => d.id}
          onRowClick={(d) => navigate(`/deals/${d.id}`)}
          empty={{
            icon: <IconBriefcase width={40} height={40} />,
            title: search ? 'No deals match your search' : 'No deals yet',
            hint: search ? 'Try a different name, organization or contact.' : 'Add your first deal to build the pipeline.',
          }}
        />
      )}

      {adding && (
        <Modal title="Add deal" onClose={() => setAdding(false)}>
          <DealForm
            orgs={orgs.data ?? []}
            contacts={contacts.data ?? []}
            onDone={() => {
              setAdding(false)
              reload()
            }}
            onCancel={() => setAdding(false)}
          />
        </Modal>
      )}
      {editing && (
        <Modal title="Edit deal" onClose={() => setEditing(null)}>
          <DealForm
            initial={editing}
            orgs={orgs.data ?? []}
            contacts={contacts.data ?? []}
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
          title="Delete deal"
          message={`Delete “${deleting.name}”? Its activity history will be removed too.`}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
          busy={deleteBusy}
        />
      )}
    </div>
  )
}
