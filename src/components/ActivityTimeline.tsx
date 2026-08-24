import { useState } from 'react'
import clsx from 'clsx'
import type { Activity } from '../../shared/types'
import { api } from '../lib/api'
import { formatDateTime, relativeDay, isPastDate } from '../lib/format'
import { IconNote, IconPhone, IconMail, IconCheck, IconCalendar, IconPlus } from './Icons'
import { Modal } from './ui'
import { ActivityForm } from './forms'

const TYPE_ICON: Record<Activity['type'], { Icon: typeof IconNote; classes: string }> = {
  note: { Icon: IconNote, classes: 'bg-ink-100 text-ink-600' },
  call: { Icon: IconPhone, classes: 'bg-brand-blueSoft text-brand-blue' },
  email: { Icon: IconMail, classes: 'bg-brand-purpleSoft text-brand-purple' },
}

export function ActivityTimeline({
  activities,
  contactId,
  dealId,
  onChanged,
  emptyText = 'No activity yet. Log a note, call or email to get started.',
}: {
  activities: Activity[]
  contactId?: number
  dealId?: number
  onChanged?: () => void
  emptyText?: string
}) {
  const [adding, setAdding] = useState(false)
  const [togglingId, setTogglingId] = useState<number | null>(null)

  async function toggle(activity: Activity, done: boolean) {
    setTogglingId(activity.id)
    try {
      await api.patch<Activity>(`/activities/${activity.id}/done`, { done })
      onChanged?.()
    } finally {
      setTogglingId(null)
    }
  }

  if (activities.length === 0) {
    return (
      <div>
        <div className="mb-2 flex justify-end">
          <button type="button" className="btn-secondary !py-1.5 text-xs" onClick={() => setAdding(true)}>
            <IconPlus width={14} height={14} />
            Log activity
          </button>
        </div>
        <p className="py-6 text-center text-sm text-ink-400">{emptyText}</p>
        {adding && (
          <ActivityModal
            contactId={contactId}
            dealId={dealId}
            onClose={() => setAdding(false)}
            onDone={() => {
              setAdding(false)
              onChanged?.()
            }}
          />
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button type="button" className="btn-secondary !py-1.5 text-xs" onClick={() => setAdding(true)}>
          <IconPlus width={14} height={14} />
          Log activity
        </button>
      </div>
      <ol className="relative space-y-0 border-l border-ink-200 pl-0">
        {activities.map((a) => {
          const { Icon, classes } = TYPE_ICON[a.type]
          const overdue = a.due_date && !a.done && isPastDate(a.due_date)
          return (
            <li key={a.id} className="relative flex gap-4 pb-5 pl-6 last:pb-1">
              <span
                className={clsx(
                  'absolute -left-[15px] top-0 flex h-7 w-7 items-center justify-center rounded-full ring-4 ring-white',
                  classes,
                )}
              >
                <Icon width={14} height={14} />
              </span>
              <div className="min-w-0 flex-1">
                <p className={clsx('text-sm leading-snug text-ink-800', a.done && 'text-ink-400 line-through')}>
                  {a.description}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-400">
                  <span>{formatDateTime(a.occurred_at)}</span>
                  {a.contact_name && <span>· {a.contact_name}</span>}
                  {a.deal_name && <span>· {a.deal_name}</span>}
                </div>
                {a.due_date && (
                  <div
                    className={clsx(
                      'mt-2 inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-semibold',
                      a.done
                        ? 'border-ink-200 bg-ink-50 text-ink-400'
                        : overdue
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : 'border-amber-200 bg-brand-amberSoft text-[#8a6504]',
                    )}
                  >
                    <button
                      type="button"
                      disabled={togglingId === a.id}
                      onClick={() => toggle(a, !a.done)}
                      aria-label={a.done ? 'Mark as not done' : 'Mark as done'}
                      className={clsx(
                        'flex h-4.5 w-4.5 items-center justify-center rounded border transition-colors',
                        a.done
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-ink-300 bg-white hover:border-brand-blue',
                      )}
                      style={{ height: 18, width: 18 }}
                    >
                      {a.done && <IconCheck width={12} height={12} strokeWidth={3} />}
                    </button>
                    <IconCalendar width={13} height={13} />
                    Due {relativeDay(a.due_date)}
                    {overdue && !a.done && ' · overdue'}
                    {a.done && ' · done'}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      {adding && (
        <ActivityModal
          contactId={contactId}
          dealId={dealId}
          onClose={() => setAdding(false)}
          onDone={() => {
            setAdding(false)
            onChanged?.()
          }}
        />
      )}
    </div>
  )
}

function ActivityModal({
  contactId,
  dealId,
  onClose,
  onDone,
}: {
  contactId?: number
  dealId?: number
  onClose: () => void
  onDone: () => void
}) {
  return (
    <Modal title="Log activity" onClose={onClose}>
      <ActivityForm contactId={contactId} dealId={dealId} onDone={onDone} onCancel={onClose} />
    </Modal>
  )
}
