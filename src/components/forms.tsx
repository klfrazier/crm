import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import clsx from 'clsx'
import {
  api,
} from '../lib/api'
import {
  STAGES,
  STAGE_LABELS,
  CONTACT_STATUSES,
  CONTACT_STATUS_LABELS,
  ACTIVITY_TYPES,
  type Organization,
  type Contact,
  type Deal,
  type ActivityType,
} from '../../shared/types'
import { IconNote, IconPhone, IconMail } from './Icons'

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="field-label">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </span>
      {children}
    </label>
  )
}

function FormError({ error }: { error: string | null }) {
  if (!error) return null
  return (
    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>
  )
}

function FormFooter({ busy, submitLabel, onCancel }: { busy: boolean; submitLabel: string; onCancel: () => void }) {
  return (
    <div className="mt-6 flex justify-end gap-2">
      <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy}>
        Cancel
      </button>
      <button type="submit" className="btn-primary" disabled={busy}>
        {busy ? 'Saving…' : submitLabel}
      </button>
    </div>
  )
}

// -------------------------------------------------------------------- OrgForm

export function OrgForm({ initial, onDone, onCancel }: { initial?: Organization; onDone: () => void; onCancel: () => void }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [website, setWebsite] = useState(initial?.website ?? '')
  const [industry, setIndustry] = useState(initial?.industry ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const payload = { name, website: website || null, industry: industry || null, notes: notes || null }
    try {
      if (initial) await api.put(`/organizations/${initial.id}`, payload)
      else await api.post('/organizations', payload)
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Company name" required>
        <input className="field-input" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Website">
          <input className="field-input" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="acme.com" />
        </Field>
        <Field label="Industry">
          <input className="field-input" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Software" />
        </Field>
      </div>
      <Field label="Notes">
        <textarea className="field-input min-h-[88px] resize-y" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      <FormError error={error} />
      <FormFooter busy={busy} submitLabel={initial ? 'Save changes' : 'Add organization'} onCancel={onCancel} />
    </form>
  )
}

// --------------------------------------------------------------- ContactForm

export function ContactForm({
  initial,
  orgs,
  defaultOrgId,
  onDone,
  onCancel,
}: {
  initial?: Contact
  orgs: Organization[]
  defaultOrgId?: number
  onDone: () => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [organizationId, setOrganizationId] = useState<string>(
    String(initial?.organization_id ?? defaultOrgId ?? ''),
  )
  const [status, setStatus] = useState(initial?.status ?? 'lead')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const payload = {
      name,
      email: email || null,
      phone: phone || null,
      title: title || null,
      organization_id: organizationId ? Number(organizationId) : null,
      status,
    }
    try {
      if (initial) await api.put(`/contacts/${initial.id}`, payload)
      else await api.post('/contacts', payload)
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Full name" required>
        <input className="field-input" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Email">
          <input className="field-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Phone">
          <input className="field-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Job title">
          <input className="field-input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="Status">
          <select className="field-input" value={status} onChange={(e) => setStatus(e.target.value as Contact['status'])}>
            {CONTACT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {CONTACT_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Organization">
        <select className="field-input" value={organizationId} onChange={(e) => setOrganizationId(e.target.value)}>
          <option value="">— None —</option>
          {orgs.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </Field>
      <FormError error={error} />
      <FormFooter busy={busy} submitLabel={initial ? 'Save changes' : 'Add contact'} onCancel={onCancel} />
    </form>
  )
}

// ------------------------------------------------------------------ DealForm

export function DealForm({
  initial,
  orgs,
  contacts,
  defaultOrgId,
  onDone,
  onCancel,
}: {
  initial?: Deal
  orgs: Organization[]
  contacts: Contact[]
  defaultOrgId?: number
  onDone: () => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [organizationId, setOrganizationId] = useState<string>(
    String(initial?.organization_id ?? defaultOrgId ?? ''),
  )
  const [contactId, setContactId] = useState<string>(String(initial?.contact_id ?? ''))
  const [stage, setStage] = useState(initial?.stage ?? 'new')
  const [value, setValue] = useState(initial ? String(initial.value) : '')
  const [probability, setProbability] = useState(initial ? String(initial.probability) : '20')
  const [closeDate, setCloseDate] = useState(initial?.close_date ?? '')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const visibleContacts = useMemo(() => {
    if (!organizationId) return contacts
    const inOrg = contacts.filter((c) => String(c.organization_id) === organizationId)
    return inOrg.length > 0 ? inOrg : contacts
  }, [contacts, organizationId])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const payload = {
      name,
      organization_id: organizationId ? Number(organizationId) : null,
      contact_id: contactId ? Number(contactId) : null,
      stage,
      value: Number(value) || 0,
      probability: Math.min(100, Math.max(0, Number(probability) || 0)),
      close_date: closeDate || null,
    }
    try {
      if (initial) await api.put(`/deals/${initial.id}`, payload)
      else await api.post('/deals', payload)
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Deal name" required>
        <input className="field-input" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Organization">
          <select className="field-input" value={organizationId} onChange={(e) => setOrganizationId(e.target.value)}>
            <option value="">— None —</option>
            {orgs.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Primary contact">
          <select className="field-input" value={contactId} onChange={(e) => setContactId(e.target.value)}>
            <option value="">— None —</option>
            {visibleContacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.organization_name ? ` — ${c.organization_name}` : ''}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Field label="Stage">
          <select className="field-input" value={stage} onChange={(e) => setStage(e.target.value as Deal['stage'])}>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABELS[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Value (USD)">
          <input
            className="field-input"
            type="number"
            min="0"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="25000"
          />
        </Field>
        <Field label={`Probability — ${probability || 0}%`}>
          <input
            className="field-input"
            type="number"
            min="0"
            max="100"
            value={probability}
            onChange={(e) => setProbability(e.target.value)}
          />
        </Field>
      </div>
      <Field label="Close date">
        <input className="field-input" type="date" value={closeDate} onChange={(e) => setCloseDate(e.target.value)} />
      </Field>
      <FormError error={error} />
      <FormFooter busy={busy} submitLabel={initial ? 'Save changes' : 'Add deal'} onCancel={onCancel} />
    </form>
  )
}

// --------------------------------------------------------------- ActivityForm

const TYPE_META: Record<ActivityType, { label: string; Icon: typeof IconNote }> = {
  note: { label: 'Note', Icon: IconNote },
  call: { label: 'Call', Icon: IconPhone },
  email: { label: 'Email', Icon: IconMail },
}

export function ActivityForm({
  contactId,
  dealId,
  onDone,
  onCancel,
}: {
  contactId?: number
  dealId?: number
  onDone: () => void
  onCancel: () => void
}) {
  const [type, setType] = useState<ActivityType>('note')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const payload = {
      type,
      description,
      contact_id: contactId ?? null,
      deal_id: dealId ?? null,
      due_date: dueDate || null,
    }
    try {
      await api.post('/activities', payload)
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <span className="field-label">Type</span>
        <div className="grid grid-cols-3 gap-2">
          {ACTIVITY_TYPES.map((t) => {
            const { label, Icon } = TYPE_META[t]
            const active = type === t
            return (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={clsx(
                  'flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors',
                  active
                    ? 'border-brand-blue bg-brand-blueSoft text-brand-blueDark'
                    : 'border-ink-200 bg-white text-ink-500 hover:bg-ink-50',
                )}
              >
                <Icon width={16} height={16} />
                {label}
              </button>
            )
          })}
        </div>
      </div>
      <Field label="What happened?" required>
        <textarea
          className="field-input min-h-[96px] resize-y"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          autoFocus
          placeholder="e.g. Discussed pricing and timeline on a call…"
        />
      </Field>
      <Field label="Follow-up due date (optional)">
        <input className="field-input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <span className="mt-1 block text-xs text-ink-400">
          With a due date this activity becomes a task on your dashboard.
        </span>
      </Field>
      <FormError error={error} />
      <FormFooter busy={busy} submitLabel="Log activity" onCancel={onCancel} />
    </form>
  )
}
