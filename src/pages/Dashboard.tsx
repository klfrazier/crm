import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import clsx from 'clsx'
import { api } from '../lib/api'
import { useApi } from '../lib/useApi'
import { formatCurrency, relativeDay, relativeTime } from '../lib/format'
import type { DashboardData, Activity, Stage } from '../../shared/types'
import { STAGE_LABELS } from '../../shared/types'
import { PageHeader, Loading, ErrorNote, StatCard } from '../components/ui'
import {
  IconNote,
  IconPhone,
  IconMail,
  IconDollar,
  IconTrendUp,
  IconTarget,
  IconTasks,
  IconAlert,
  IconCheck,
  IconCalendar,
} from '../components/Icons'

const CHART_BLUE = '#209dd7'
const CHART_AMBER = '#ecad0a'
const STAGE_COLORS: Record<Stage, string> = {
  new: '#949bac',
  qualified: CHART_BLUE,
  proposal: '#753991',
  negotiation: CHART_AMBER,
  won: '#10b981',
  lost: '#f87171',
}

const TYPE_META: Record<Activity['type'], { Icon: typeof IconNote; classes: string }> = {
  note: { Icon: IconNote, classes: 'bg-ink-100 text-ink-600' },
  call: { Icon: IconPhone, classes: 'bg-brand-blueSoft text-brand-blue' },
  email: { Icon: IconMail, classes: 'bg-brand-purpleSoft text-brand-purple' },
}

export function Dashboard() {
  const { data, loading, error, reload } = useApi<DashboardData>(() => api.get('/dashboard'))
  const [togglingId, setTogglingId] = useState<number | null>(null)

  if (loading && !data) return <Loading />
  if (error && !data) return <ErrorNote message={error} />
  if (!data) return null

  async function toggleTask(task: Activity, done: boolean) {
    setTogglingId(task.id)
    try {
      await api.patch<Activity>(`/activities/${task.id}/done`, { done })
      reload()
    } finally {
      setTogglingId(null)
    }
  }

  const wonCount = data.wonByMonth.reduce((s, m) => s + m.count, 0)
  const wonRevenue = data.wonByMonth.reduce((s, m) => s + m.revenue, 0)
  const openTasksCount = data.tasks.overdue.length + data.tasks.upcoming.length
  const maxStageTotal = Math.max(...data.pipeline.map((s) => s.total_value), 1)

  const tooltipStyle = {
    borderRadius: 10,
    border: '1px solid #dde0e7',
    boxShadow: '0 10px 24px -4px rgb(21 23 28 / 0.14)',
    fontSize: 13,
  }

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Here’s how things are looking · ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}`}
      />

      <div className="mb-6 grid grid-cols-4 gap-4">
        <StatCard
          label="Open pipeline"
          value={formatCurrency(data.openPipeline.total_value)}
          sub={`${data.openPipeline.count} open deals`}
          icon={<IconTrendUp />}
          tone="blue"
        />
        <StatCard
          label="Expected revenue"
          value={formatCurrency(data.openPipeline.expected_value)}
          sub="Probability-weighted"
          icon={<IconTarget />}
          tone="purple"
        />
        <StatCard
          label="Won (6 months)"
          value={formatCurrency(wonRevenue)}
          sub={`${wonCount} deals closed`}
          icon={<IconDollar />}
          tone="amber"
        />
        <StatCard
          label="Open tasks"
          value={String(openTasksCount)}
          sub={data.tasks.overdue.length > 0 ? `${data.tasks.overdue.length} overdue` : 'Nothing overdue'}
          icon={<IconTasks />}
          tone={data.tasks.overdue.length > 0 ? 'danger' : 'default'}
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="card p-5">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-sm font-bold text-ink-900">Deals won per month</h2>
              <span className="text-xs font-medium text-ink-400">Last 6 months</span>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.wonByMonth} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eceef2" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6f7686' }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6f7686' }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(32, 157, 215, 0.06)' }}
                    contentStyle={tooltipStyle}
                    formatter={(value) => [`${value} deals`, 'Won']}
                  />
                  <Bar dataKey="count" fill={CHART_BLUE} radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-5">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-sm font-bold text-ink-900">Revenue won per month</h2>
              <span className="text-xs font-medium text-ink-400">Sum of closed-won deal values</span>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.wonByMonth} margin={{ top: 4, right: 8, left: -4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eceef2" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6f7686' }} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: '#6f7686' }}
                    tickFormatter={(v: number) => compact(v)}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(236, 173, 10, 0.08)' }}
                    contentStyle={tooltipStyle}
                    formatter={(value) => [formatCurrency(Number(value)), 'Revenue']}
                  />
                  <Bar dataKey="revenue" fill={CHART_AMBER} radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-5">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-sm font-bold text-ink-900">Pipeline by stage</h2>
              <span className="text-xs font-medium text-ink-400">
                Total vs expected (probability-weighted)
              </span>
            </div>
            <div className="space-y-4 pt-1">
              {data.pipeline.map((s) => (
                <div key={s.stage}>
                  <div className="mb-1.5 flex items-baseline justify-between text-sm">
                    <span className="font-semibold text-ink-700">
                      {STAGE_LABELS[s.stage]}
                      <span className="ml-2 text-xs font-medium text-ink-400">
                        {s.count} {s.count === 1 ? 'deal' : 'deals'}
                      </span>
                    </span>
                    <span className="text-xs font-semibold text-ink-600">
                      {formatCurrency(s.total_value)}
                      <span className="ml-1.5 font-medium text-brand-purple">
                        {formatCurrency(s.expected_value)} exp.
                      </span>
                    </span>
                  </div>
                  <div className="relative h-3 overflow-hidden rounded-full bg-ink-100">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full opacity-25"
                      style={{ width: `${(s.total_value / maxStageTotal) * 100}%`, backgroundColor: STAGE_COLORS[s.stage] }}
                    />
                    <div
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        width: `${(s.expected_value / maxStageTotal) * 100}%`,
                        backgroundColor: STAGE_COLORS[s.stage],
                      }}
                    />
                  </div>
                </div>
              ))}
              <p className="pt-1 text-xs text-ink-400">
                Solid bar = expected revenue · faint bar = total deal value
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-ink-900">Tasks</h2>
              {data.tasks.overdue.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-600">
                  <IconAlert width={12} height={12} />
                  {data.tasks.overdue.length} overdue
                </span>
              )}
            </div>

            {data.tasks.overdue.length === 0 && data.tasks.upcoming.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-400">No open tasks. Nice and clear.</p>
            ) : (
              <div className="space-y-1.5">
                {data.tasks.overdue.length > 0 && (
                  <p className="px-1 pb-1 text-[11px] font-bold uppercase tracking-wider text-red-500">Overdue</p>
                )}
                {data.tasks.overdue.map((t) => (
                  <TaskRow key={t.id} task={t} overdue busy={togglingId === t.id} onToggle={toggleTask} />
                ))}
                {data.tasks.overdue.length > 0 && data.tasks.upcoming.length > 0 && (
                  <p className="px-1 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-ink-400">
                    Upcoming
                  </p>
                )}
                {data.tasks.upcoming.map((t) => (
                  <TaskRow key={t.id} task={t} busy={togglingId === t.id} onToggle={toggleTask} />
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <h2 className="mb-4 text-sm font-bold text-ink-900">Recent activity</h2>
            {data.recentActivity.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-400">No activity logged yet.</p>
            ) : (
              <ul className="space-y-3.5">
                {data.recentActivity.map((a) => {
                  const { Icon, classes } = TYPE_META[a.type]
                  return (
                    <li key={a.id} className="flex gap-3">
                      <span
                        className={clsx(
                          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                          classes,
                        )}
                      >
                        <Icon width={14} height={14} />
                      </span>
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-sm leading-snug text-ink-800">{a.description}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-400">
                          <span>{relativeTime(a.occurred_at)}</span>
                          {a.contact_name && (
                            <Link to={`/contacts/${a.contact_id}`} className="font-medium text-brand-blue hover:underline">
                              · {a.contact_name}
                            </Link>
                          )}
                          {a.deal_name && (
                            <Link to={`/deals/${a.deal_id}`} className="font-medium text-brand-blue hover:underline">
                              · {a.deal_name}
                            </Link>
                          )}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function TaskRow({
  task,
  overdue,
  busy,
  onToggle,
}: {
  task: Activity
  overdue?: boolean
  busy: boolean
  onToggle: (task: Activity, done: boolean) => void
}) {
  return (
    <div
      className={clsx(
        'flex items-start gap-2.5 rounded-lg border px-3 py-2.5',
        overdue ? 'border-red-200 bg-red-50/60' : 'border-ink-200 bg-white',
      )}
    >
      <button
        type="button"
        disabled={busy}
        onClick={() => onToggle(task, true)}
        aria-label="Mark task done"
        className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border border-ink-300 bg-white text-transparent transition-colors hover:border-emerald-500 hover:text-emerald-200"
      >
        <IconCheck width={12} height={12} strokeWidth={3} />
      </button>
      <div className="min-w-0">
        <p className="text-sm leading-snug text-ink-800">{task.description}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-400">
          <span className={clsx('inline-flex items-center gap-1 font-semibold', overdue ? 'text-red-600' : 'text-ink-500')}>
            <IconCalendar width={12} height={12} />
            Due {relativeDay(task.due_date)}
          </span>
          {task.contact_name && (
            <Link to={`/contacts/${task.contact_id}`} className="font-medium text-brand-blue hover:underline">
              · {task.contact_name}
            </Link>
          )}
          {task.deal_name && (
            <Link to={`/deals/${task.deal_id}`} className="font-medium text-brand-blue hover:underline">
              · {task.deal_name}
            </Link>
          )}
        </p>
      </div>
    </div>
  )
}

function compact(v: number): string {
  if (v >= 1000) return `$${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k`
  return `$${v}`
}
