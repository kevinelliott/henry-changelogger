'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Org } from '@/lib/types'

export function SettingsForm({ org }: { org: Org }) {
  const router = useRouter()
  const [name, setName] = useState(org.name)
  const [slug, setSlug] = useState(org.slug)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSlugChange = (value: string) => {
    setSlug(value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/--+/g, '-'))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const res = await fetch('/api/orgs', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, name }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to update')
      }

      setMessage('Settings saved!')
      router.refresh()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update'
      setMessage(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Product name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Changelog slug</label>
        <input
          type="text"
          value={slug}
          onChange={(e) => handleSlugChange(e.target.value)}
          required
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20"
        />
        <p className="text-xs text-gray-500 mt-1">Your public URL: /{slug}</p>
      </div>

      {message && (
        <p className={`text-sm ${message.includes('saved') ? 'text-green-400' : 'text-red-400'}`}>
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 bg-white text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition-colors disabled:opacity-50 text-sm"
      >
        {loading ? 'Saving...' : 'Save settings'}
      </button>
    </form>
  )
}
