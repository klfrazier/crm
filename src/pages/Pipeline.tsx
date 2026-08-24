import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd'
import clsx from 'clsx'
import { api } from '../lib/api'
import { useApi } from '../lib/useApi'
import { formatCurrency, formatDate } from '../lib/format'
import {
  STAGES,
  STAGE_LABELS,
  type Deal,
  type Stage,
  type Organization,
  type Contact,
} from '../../shared/types'
import { PageHeader, Modal, Loading, ErrorNote } from '../components/ui'
import { DealForm } from '../components/forms'
import { IconPlus } from '../components/Icons'

const STAGE_DOT: Record<Stage, string> = {
  new: 'bg-ink-400',
  qualified: 'bg-brand-blue',
  proposal: 'bg-brand-purple',
  negotiation: 'bg-brand-amber',
  won: 'bg-emerald-500',
  lost: 'bg-red-400',
}

export function Pipeline() {
  const navigate = useNavigate()
  const [adding, setAdding] = useState(false)
  const [dragError, setDragError] = useState<string | null>(null)

  const { data, loading, error, reload } = useApi(() => api.get<Deal[]>('/deals'))
  const orgs = useApi(() => api.get<Organization[]>('/organizations'))
  const contacts = useApi(() => api.get<Contact[]>('/contacts'))

  const byStage = useMemo(() => {
    const map = new Map<Stage, Deal[]>(STAGES.map((s) => [s, []]))
    for (const deal of data ?? []) map.get(deal.stage)!.push(deal)
    for (const list of map.values()) list.sort((a, b) => b.value - a.value)
    return map
  }, [data])

  function onDragEnd(result: DropResult) {
    if (!result.destination) return
    const from = result.source.droppableId as Stage
    const to = result.destination.droppableId as Stage
    if (from === to) return
    const deal = (data ?? []).find((d) => d.id === Number(result.draggableId))
    if (!deal) return
    setDragError(null)
    api
      .patch<Deal>(`/deals/${deal.id}/stage`, { stage: to })
      .then(() => reload())
      .catch((err: unknown) =>
        setDragError(err instanceof Error ? err.message : 'Could not move the deal'),
      )
      .finally(() => reload())
  }

  if (loading && !data) return <Loading />
  if (error && !data) return <ErrorNote message={error} />

  return (
    <div>
      <PageHeader
        title="Pipeline"
        description="Drag deals between stages to update them. Columns update automatically."
      >
        <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
          <IconPlus width={16} height={16} />
          Add deal
        </button>
      </PageHeader>

      {dragError && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
          {dragError}
        </div>
      )}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex h-[calc(100vh-170px)] min-h-[480px] gap-4 overflow-x-auto pb-2">
          {STAGES.map((stage) => {
            const deals = byStage.get(stage) ?? []
            const total = deals.reduce((s, d) => s + d.value, 0)
            const expected = deals.reduce((s, d) => s + (d.value * d.probability) / 100, 0)
            const isWon = stage === 'won'
            const isLost = stage === 'lost'
            return (
              <div
                key={stage}
                className={clsx(
                  'flex min-w-[200px] flex-1 flex-col overflow-hidden rounded-xl',
                  isLost ? 'bg-red-50/60' : isWon ? 'bg-emerald-50/70' : 'bg-ink-100/80',
                )}
              >
                <div className="px-4 pb-2 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={clsx('h-2.5 w-2.5 rounded-full', STAGE_DOT[stage])} />
                      <h2 className="text-sm font-bold text-ink-800">{STAGE_LABELS[stage]}</h2>
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-ink-500 ring-1 ring-inset ring-ink-200">
                        {deals.length}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-ink-500">
                    {formatCurrency(total)}
                    {!isWon && !isLost && deals.length > 0 && (
                      <span className="text-ink-400"> · {formatCurrency(expected)} expected</span>
                    )}
                  </p>
                </div>

                <Droppable droppableId={stage}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={clsx(
                        'flex-1 space-y-2 overflow-y-auto px-3 pb-3 transition-colors',
                        snapshot.isDraggingOver && 'bg-brand-blueSoft/50',
                      )}
                    >
                      {deals.map((deal, index) => (
                        <Draggable draggableId={String(deal.id)} index={index} key={deal.id}>
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              onClick={() => !dragSnapshot.isDragging && navigate(`/deals/${deal.id}`)}
                              className={clsx(
                                'cursor-grab rounded-lg border border-ink-200 bg-white p-3.5 shadow-card transition-shadow',
                                dragSnapshot.isDragging && 'rotate-1 shadow-pop ring-2 ring-brand-blue/40',
                                !dragSnapshot.isDragging && 'hover:shadow-pop',
                              )}
                            >
                              <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink-900">
                                {deal.name}
                              </p>
                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-ink-900">{formatCurrency(deal.value)}</span>
                                <span className="text-xs font-medium text-ink-400">{deal.probability}%</span>
                              </div>
                              {deal.organization_name && (
                                <p className="mt-1 truncate text-xs text-ink-500">{deal.organization_name}</p>
                              )}
                              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-ink-100 pt-2">
                                <span className="truncate text-xs text-ink-400">{deal.contact_name ?? '—'}</span>
                                <span
                                  className={clsx(
                                    'shrink-0 text-xs font-medium',
                                    isPastClose(deal) ? 'text-red-500' : 'text-ink-400',
                                  )}
                                >
                                  {deal.close_date ? formatDate(deal.close_date) : 'No date'}
                                </span>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {deals.length === 0 && !snapshot.isDraggingOver && (
                        <div className="rounded-lg border-2 border-dashed border-ink-200 px-3 py-6 text-center text-xs font-medium text-ink-400">
                          {snapshot.isDraggingOver ? 'Drop here' : 'No deals'}
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            )
          })}
        </div>
      </DragDropContext>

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
    </div>
  )
}

function isPastClose(deal: Deal): boolean {
  if (!deal.close_date || deal.stage === 'won' || deal.stage === 'lost') return false
  return new Date(`${deal.close_date}T00:00:00`).getTime() < Date.now()
}
