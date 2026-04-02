'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { ChangelogEntry, EntryType } from '@/lib/types'

interface EntryFormProps {
  orgId: string
  entry?: ChangelogEntry
}

export function EntryForm({ orgId, entry }: EntryFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(entry?.title || '')
  const [body, setBody] = useState(entry?.body || '')
  const [type, setType] = useState<EntryType>(entry?.type || 'new')
  const [status, setStatus] = useState(entry?.status || 'draft')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const url = entry ? `/api/entries/${entry.id}` : '/api/entries'
      const method = entry ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ org_id: orgId, title, body, type, status }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to save')
      }

      router.push('/dashboard')
      router.refresh()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!entry || !confirm('Delete this entry?')) return
    setLoading(true)

    try {
      const res = await fetch(`/api/entries/${entry.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      router.push('/dashboard')
      router.refresh()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="What changed?"
          className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
        <div className="flex gap-2">
          {(['new', 'improved', 'fixed', 'breaking'] as EntryType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                type === t
                  ? 'bg-white text-gray-900'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Body (Markdown)</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={8}
          placeholder="Describe the change in detail..."
          className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 font-mono text-sm resize-y"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
        <div className="flex gap-2">
          {(['draft', 'published'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                status === s
                  ? 'bg-white text-gray-900'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-white text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition-colors disabled:opacity-50 text-sm"
        >
          {loading ? 'Saving...' : entry ? 'Save changes' : 'Create entry'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm"
        >
          Cancel
        </button>
        {entry && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="ml-auto px-4 py-2 text-red-400 hover:text-red-300 transition-colors text-sm"
          >
            Delete
          </button>
        )}
      </div>
    </form>
  )
}
