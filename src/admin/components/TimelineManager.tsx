import { useState } from 'react'
import { BookOpen, BriefcaseBusiness, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import api from '../services/api'
import { badge, btn } from '../ui'
import type { TimelineCategory, TimelineEntry } from '../../types/api'
import TimelineModal from './TimelineModal'

interface TimelineManagerProps {
  category: TimelineCategory
  entries: TimelineEntry[]
  error: string | null
  onUpdate: () => Promise<void>
}

export default function TimelineManager({ category, entries, error, onUpdate }: TimelineManagerProps) {
  const [showModal, setShowModal] = useState(false)
  const [editingEntry, setEditingEntry] = useState<TimelineEntry | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [retrying, setRetrying] = useState(false)
  const isWork = category === 'work'
  const title = isWork ? 'Work Experience' : 'Journey'
  const Icon = isWork ? BriefcaseBusiness : BookOpen

  const closeModal = () => { setShowModal(false); setEditingEntry(null) }
  const handleSuccess = async () => { await onUpdate(); closeModal() }
  const handleRetry = async () => {
    setRetrying(true)
    setActionError(null)
    try { await onUpdate() } finally { setRetrying(false) }
  }

  const handleDelete = async (entry: TimelineEntry) => {
    if (!confirm(`Delete "${entry.title}" at ${entry.institution}?`)) return
    setDeletingId(entry.id)
    setActionError(null)
    try {
      const result = await api.deleteTimelineEntry(entry.id)
      if (!result.success) throw new Error(result.message || 'The entry could not be deleted.')
      await onUpdate()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Delete failed. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <div className="admin-panel-head">
        <div>
          <h2 className="admin-page-title">{title}</h2>
          <p className="admin-page-sub">
            {error ? 'Unable to refresh entries.' : `${entries.length} ${isWork ? 'work' : 'education'} ${entries.length === 1 ? 'entry' : 'entries'} published`}
          </p>
        </div>
        <button className={btn.primary} onClick={() => setShowModal(true)} disabled={!!error}>
          <Plus size={16} /> New {isWork ? 'experience' : 'education'}
        </button>
      </div>

      {(actionError || error) && (
        <div role="alert" className="admin-alert mb-5 flex-wrap items-center">
          <span className="min-w-0 flex-1">{actionError || error}</span>
          <button className={btn.ghostSm} onClick={handleRetry} disabled={retrying}>
            <RefreshCw size={14} className={retrying ? 'animate-spin' : ''} /> Try again
          </button>
        </div>
      )}

      {entries.length === 0 ? !error && (
        <div className="admin-empty">
          <Icon className="admin-empty-icon" size={40} />
          <div className="admin-empty-title">No {isWork ? 'work experience' : 'education entries'} yet</div>
          <div className="admin-empty-text">Add your first entry to {isWork ? 'Career Quest' : 'Journey Map'}.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {entries.map(entry => (
            <article key={entry.id} className="admin-item">
              <div className="admin-item-body">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className={entry.status === 'ongoing' ? badge.green : badge.muted}>
                    {entry.status === 'ongoing' ? 'In progress' : 'Completed'}
                  </span>
                  <span className="admin-hint admin-num">Order {entry.sort_order}</span>
                </div>
                <h3 className="admin-item-title" style={{ WebkitLineClamp: 2 }}>{entry.title}</h3>
                <p className="admin-item-desc" style={{ WebkitLineClamp: 2 }}>{entry.institution}</p>
                <p className="admin-page-sub mb-2">{entry.period}</p>
                {entry.employment_type && <p className="admin-page-sub mb-2">{entry.employment_type}</p>}
                {entry.location && <p className="admin-page-sub mb-2">{entry.location}</p>}
                {entry.description && <p className="admin-item-desc">{entry.description}</p>}
                {entry.tags.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {entry.tags.map(tag => <span key={tag} className="admin-chip">{tag}</span>)}
                  </div>
                )}
                <div className="admin-item-actions pt-3">
                  <button
                    className={btn.ghostSm + ' flex-1'}
                    aria-label={`Edit ${entry.title}`}
                    disabled={deletingId === entry.id}
                    onClick={() => { setEditingEntry(entry); setShowModal(true) }}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    className={btn.dangerSm + ' flex-1'}
                    aria-label={`Delete ${entry.title}`}
                    onClick={() => handleDelete(entry)}
                    disabled={deletingId === entry.id}
                  >
                    <Trash2 size={14} /> {deletingId === entry.id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showModal && (
        <TimelineModal category={category} entry={editingEntry} onClose={closeModal} onSuccess={handleSuccess} />
      )}
    </>
  )
}
