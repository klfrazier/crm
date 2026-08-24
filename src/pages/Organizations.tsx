import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, query } from '../lib/api'
import { useApi } from '../lib/useApi'
import { formatCurrency } from '../lib/format'
import type { OrganizationSummary, Organization } from '../../shared/types'
import { DataTable, RowActions, type Column } from '../components/DataTable'
import { PageHeader, SearchInput, Modal, ConfirmDialog, Loading, ErrorNote } from '../components/ui'
import { OrgForm } from '../components/forms'
import { IconBuilding, IconPlus } from '../components/Icons'

export function Organizations() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Organization | null>(null)
  const [deleting, setDeleting] = useState<OrganizationSummary | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const { data, loading, error, reload } = useApi(
    () => api.get<OrganizationSummary[]>(`/organizations${query({ search })}`),
    [search],
  )

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await api.del(`/organizations/${deleting.id}`)
      setDeleting(null)
      reload()
    } finally {
      setDeleteBusy(false)
    }
  }

  const columns: Column<OrganizationSummary>[] = [
    {
      header: 'Organization',
      cell: (o) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink-900">{o.name}</p>
          {o.website && <p className="truncate text-xs text-ink-400">{o.website}</p>}
        </div>
      ),
    },
    { header: 'Industry', cell: (o) => <span className="text-ink-600">{o.industry ?? '—'}</span> },
    { header: 'Contacts', cell: (o) => <span className="text-ink-600">{o.contact_count}</span> },
    { header: 'Deals', cell: (o) => <span className="text-ink-600">{o.deal_count}</span> },
    {
      header: 'Open value',
      cell: (o) => (
        <span className="font-semibold text-ink-800">{formatCurrency(o.open_deal_value)}</span>
      ),
    },
    {
      header: '',
      className: 'w-24 text-right',
      cell: (o) => (
        <RowActions onEdit={() => setEditing(o)} onDelete={() => setDeleting(o)} />
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Organizations" description="The companies you do business with.">
        <SearchInput value={search} onChange={setSearch} placeholder="Search organizations…" className="w-72" />
        <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
          <IconPlus width={16} height={16} />
          Add organization
        </button>
      </PageHeader>

      {loading && <Loading />}
      {error && !loading && <ErrorNote message={error} />}
      {data && (
        <DataTable
          columns={columns}
          rows={data}
          rowKey={(o) => o.id}
          onRowClick={(o) => navigate(`/organizations/${o.id}`)}
          empty={{
            icon: <IconBuilding width={40} height={40} />,
            title: search ? 'No organizations match your search' : 'No organizations yet',
            hint: search ? 'Try a different name, industry or website.' : 'Add your first organization to get started.',
          }}
        />
      )}

      {adding && (
        <Modal title="Add organization" onClose={() => setAdding(false)}>
          <OrgForm
            onDone={() => {
              setAdding(false)
              reload()
            }}
            onCancel={() => setAdding(false)}
          />
        </Modal>
      )}
      {editing && (
        <Modal title="Edit organization" onClose={() => setEditing(null)}>
          <OrgForm
            initial={editing}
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
          title="Delete organization"
          message={`Delete “${deleting.name}”? Its contacts and deals will be kept, but they will no longer be linked to this organization.`}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
          busy={deleteBusy}
        />
      )}
    </div>
  )
}
