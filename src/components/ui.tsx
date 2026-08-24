import { useEffect, type ReactNode } from 'react'
import clsx from 'clsx'
import { Link } from 'react-router-dom'
import {
  STAGE_LABELS,
  CONTACT_STATUS_LABELS,
  type Stage,
  type ContactStatus,
} from '../../shared/types'
import { IconSearch, IconX, IconArrowLeft } from './Icons'

// ----------------------------------------------------------------------- Badges

const STAGE_STYLES: Record<Stage, string> = {
  new: 'bg-ink-100 text-ink-600',
  qualified: 'bg-brand-blueSoft text-brand-blueDark',
  proposal: 'bg-brand-purpleSoft text-brand-purpleDark',
  negotiation: 'bg-brand-amberSoft text-[#8a6504]',
  won: 'bg-emerald-50 text-emerald-700',
  lost: 'bg-red-50 text-red-600',
}

const STATUS_STYLES: Record<ContactStatus, string> = {
  lead: 'bg-ink-100 text-ink-600',
  qualified: 'bg-brand-blueSoft text-brand-blueDark',
  customer: 'bg-brand-purpleSoft text-brand-purpleDark',
}

export function StageBadge({ stage }: { stage: Stage }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
        STAGE_STYLES[stage],
      )}
    >
      {STAGE_LABELS[stage]}
    </span>
  )
}

export function StatusBadge({ status }: { status: ContactStatus }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize',
        STATUS_STYLES[status],
      )}
    >
      {CONTACT_STATUS_LABELS[status]}
    </span>
  )
}

// ------------------------------------------------------------------- PageHeader

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string
  description?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">{title}</h1>
        {description && <div className="mt-1 text-sm text-ink-500">{description}</div>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  )
}

export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition-colors hover:text-brand-blue"
    >
      <IconArrowLeft width={16} height={16} />
      {label}
    </Link>
  )
}

// ----------------------------------------------------------------- SearchInput

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <div className={clsx('relative', className)}>
      <IconSearch
        width={16}
        height={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? 'Search…'}
        className="field-input pl-9"
      />
    </div>
  )
}

// ----------------------------------------------------------------------- Modal

export function Modal({
  title,
  onClose,
  children,
  wide,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
      <div className="fixed inset-0 bg-ink-950/45" onClick={onClose} />
      <div
        className={clsx(
          'card relative z-10 my-auto w-full p-6 shadow-pop',
          wide ? 'max-w-2xl' : 'max-w-md',
        )}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink-900">{title}</h2>
          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close">
            <IconX width={18} height={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onClose,
  busy,
}: {
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onClose: () => void
  busy?: boolean
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm leading-relaxed text-ink-600">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button type="button" className="btn-danger" onClick={onConfirm} disabled={busy}>
          {busy ? 'Deleting…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

// ------------------------------------------------------------------ EmptyState

export function EmptyState({
  icon,
  title,
  hint,
}: {
  icon?: ReactNode
  title: string
  hint?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      {icon && <div className="mb-3 text-ink-300">{icon}</div>}
      <p className="text-sm font-semibold text-ink-600">{title}</p>
      {hint && <p className="mt-1 max-w-xs text-sm text-ink-400">{hint}</p>}
    </div>
  )
}

// -------------------------------------------------------------------- StatCard

export function StatCard({
  label,
  value,
  sub,
  icon,
  tone = 'default',
}: {
  label: string
  value: string
  sub?: string
  icon: ReactNode
  tone?: 'default' | 'blue' | 'amber' | 'purple' | 'danger'
}) {
  const tones: Record<string, string> = {
    default: 'bg-ink-100 text-ink-600',
    blue: 'bg-brand-blueSoft text-brand-blue',
    amber: 'bg-brand-amberSoft text-[#b07f05]',
    purple: 'bg-brand-purpleSoft text-brand-purple',
    danger: 'bg-red-50 text-red-600',
  }
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={clsx('flex h-11 w-11 shrink-0 items-center justify-center rounded-lg', tones[tone])}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold uppercase tracking-wide text-ink-500">{label}</p>
        <p className="mt-0.5 truncate text-2xl font-bold tracking-tight text-ink-900">{value}</p>
        {sub && <p className="truncate text-xs text-ink-500">{sub}</p>}
      </div>
    </div>
  )
}

// -------------------------------------------------------------------- Spinner

export function Loading() {
  return (
    <div className="flex items-center justify-center py-24">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-ink-200 border-t-brand-blue" />
    </div>
  )
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div className="card mx-auto my-16 max-w-md p-6 text-center">
      <p className="text-sm font-semibold text-red-600">Something went wrong</p>
      <p className="mt-1 text-sm text-ink-500">{message}</p>
    </div>
  )
}
