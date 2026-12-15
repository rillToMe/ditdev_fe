import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import { X } from 'lucide-react'
import api from '../services/api'
import { btn, inputCls, labelCls, selectCls, textareaCls } from '../ui'
import type { TimelineCategory, TimelineEntry, TimelineInput } from '../../types/api'

type TimelineFormData = Omit<TimelineInput, 'tags'> & { tags: string }

const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Freelance',
  'Internship / PKL',
  'Apprenticeship',
  'Self-employed',
  'Seasonal',
  'Volunteer',
]

interface TimelineModalProps {
  category: TimelineCategory
  entry: TimelineEntry | null
  onClose: () => void
  onSuccess: () => Promise<void>
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className={labelCls}>{label}</span>{children}</label>
}

export default function TimelineModal({ category, entry, onClose, onSuccess }: TimelineModalProps) {
  const [initialData] = useState<TimelineFormData>(() => ({
    category,
    title: entry?.title || '',
    institution: entry?.institution || '',
    period: entry?.period || '',
    location: entry?.location || '',
    description: entry?.description || '',
    employment_type: entry?.employment_type || '',
    tags: entry?.tags.join(', ') || '',
    status: entry?.status || 'ongoing',
    color: entry?.color || '#4f8cff',
    icon: entry?.icon || 'flag',
    sort_order: entry?.sort_order ?? 0,
  }))
  const [formData, setFormData] = useState(initialData)
  const [customEmploymentType, setCustomEmploymentType] = useState(
    !!initialData.employment_type && !EMPLOYMENT_TYPES.includes(initialData.employment_type),
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showDiscard, setShowDiscard] = useState(false)
  const isWork = category === 'work'

  const attemptClose = () => {
    if (saving) return
    if (JSON.stringify(formData) !== JSON.stringify(initialData)) setShowDiscard(true)
    else onClose()
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setError(null)
    try {
      const payload: TimelineInput = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
      }
      const result = entry
        ? await api.updateTimelineEntry(entry.id, payload)
        : await api.createTimelineEntry(payload)
      if (!result.success) throw new Error(result.message || 'The entry could not be saved.')
      await onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Dialog open onClose={attemptClose} className="admin-portal-root admin-overlay">
        <div className="admin-overlay-backdrop" aria-hidden="true" />
        <DialogPanel className="admin-modal max-w-2xl">
          <div className="admin-modal-head">
            <DialogTitle className="admin-modal-title">
              {entry ? 'Edit' : 'New'} {isWork ? 'work experience' : 'education'}
            </DialogTitle>
            <button type="button" className="admin-iconbtn" onClick={attemptClose} disabled={saving} aria-label="Close">
              <X size={16} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
            <div className="admin-modal-body">
              <fieldset disabled={saving} className="min-w-0 space-y-5">
                {error && <p role="alert" className="admin-alert">{error}</p>}
                <Field label={isWork ? 'Role / title *' : 'Title *'}>
                  <input data-autofocus value={formData.title} maxLength={200} required className={inputCls}
                    onChange={event => setFormData(data => ({ ...data, title: event.target.value }))} />
                </Field>
                <Field label={isWork ? 'Company *' : 'School / institution *'}>
                  <input value={formData.institution} maxLength={200} required className={inputCls}
                    onChange={event => setFormData(data => ({ ...data, institution: event.target.value }))} />
                </Field>
                {isWork && (
                  <>
                    <Field label="Employment type">
                      <select value={customEmploymentType ? 'custom' : formData.employment_type} className={selectCls}
                        onChange={event => {
                          const value = event.target.value
                          setCustomEmploymentType(value === 'custom')
                          setFormData(data => ({ ...data, employment_type: value === 'custom' ? '' : value }))
                        }}>
                        <option value="">Select employment type</option>
                        {EMPLOYMENT_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                        <option value="custom">Custom</option>
                      </select>
                    </Field>
                    {customEmploymentType && (
                      <Field label="Custom employment type">
                        <input value={formData.employment_type} maxLength={80} required className={inputCls} placeholder="Enter employment type"
                          onChange={event => setFormData(data => ({ ...data, employment_type: event.target.value }))} />
                      </Field>
                    )}
                  </>
                )}
                <Field label="Period *">
                  <input value={formData.period} maxLength={120} required className={inputCls} placeholder="2026 — PRESENT"
                    onChange={event => setFormData(data => ({ ...data, period: event.target.value }))} />
                  <span className="admin-hint block">Mark future end dates as planned. Status is set separately below.</span>
                </Field>
                <Field label="Location">
                  <input value={formData.location} maxLength={200} className={inputCls}
                    onChange={event => setFormData(data => ({ ...data, location: event.target.value }))} />
                </Field>
                <Field label="Description">
                  <textarea value={formData.description} maxLength={5000} rows={4} className={textareaCls}
                    onChange={event => setFormData(data => ({ ...data, description: event.target.value }))} />
                </Field>
                <Field label="Skills">
                  <input value={formData.tags} maxLength={1319} className={inputCls}
                    onChange={event => setFormData(data => ({ ...data, tags: event.target.value }))} />
                  <span className="admin-hint block">Separate skills with commas. Up to 20 skills, 64 characters each.</span>
                </Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Status">
                    <select value={formData.status} className={selectCls}
                      onChange={event => setFormData(data => ({ ...data, status: event.target.value as TimelineInput['status'] }))}>
                      <option value="ongoing">In progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </Field>
                  <Field label="Display order">
                    <input type="number" min={0} max={2147483647} step={1} required value={formData.sort_order} className={inputCls}
                      onChange={event => setFormData(data => ({ ...data, sort_order: Number(event.target.value) }))} />
                    <span className="admin-hint block">Lower numbers appear first. Newest entries win ties.</span>
                  </Field>
                  <Field label="Accent color">
                    <div className="flex items-center gap-3">
                      <input type="color" value={formData.color} className="h-10 w-14 shrink-0 cursor-pointer"
                        onChange={event => setFormData(data => ({ ...data, color: event.target.value }))} />
                      <span className="admin-page-sub admin-num" aria-hidden="true">{formData.color}</span>
                    </div>
                  </Field>
                  <Field label="Icon">
                    <select value={formData.icon} className={selectCls}
                      onChange={event => setFormData(data => ({ ...data, icon: event.target.value as TimelineInput['icon'] }))}>
                      <option value="flag">Flag</option>
                      <option value="crown">Crown</option>
                      <option value="star">Star</option>
                      <option value="scroll">Scroll</option>
                    </select>
                  </Field>
                </div>
              </fieldset>
            </div>
            <div className="admin-modal-foot justify-end">
              <button type="button" className={btn.ghost} onClick={attemptClose} disabled={saving}>Cancel</button>
              <button type="submit" className={btn.primary} disabled={saving}>
                {saving && <span className="admin-spinner admin-spinner--sm" aria-hidden="true" />}
                {saving ? 'Saving…' : 'Save entry'}
              </button>
            </div>
          </form>
        </DialogPanel>
      </Dialog>
      <Dialog open={showDiscard} onClose={() => setShowDiscard(false)} className="admin-portal-root admin-overlay" style={{ zIndex: 90 }}>
        <div className="admin-overlay-backdrop" aria-hidden="true" />
        <DialogPanel className="admin-modal max-w-sm">
          <div className="admin-modal-body space-y-4">
            <DialogTitle className="admin-modal-title">Discard changes?</DialogTitle>
            <p className="admin-page-sub">Your unsaved changes will be lost.</p>
            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" data-autofocus className={btn.ghost} onClick={() => setShowDiscard(false)}>Keep editing</button>
              <button type="button" className={btn.danger} onClick={onClose}>Discard</button>
            </div>
          </div>
        </DialogPanel>
      </Dialog>
    </>
  )
}
