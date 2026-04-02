'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function OnboardingForm({ userId }: { userId: string }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // userId is passed for future use (e.g., analytics)
  void userId

  const handleSlugChange = (value: string) => {
    setSlug(value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/--+/g, '-'))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/orgs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, name }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to create')
      }

      router.push('/dashboard')
      router.refresh()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create'
      setError(message)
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
          onChange={(e) => {
            setName(e.target.value)
            if (!slug) handleSlugChange(e.target.value)
          }}
          required
          placeholder="Acme Corp"
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Changelog URL</label>
        <div className="flex items-center gap-0 bg-gray-800 border border-gray-700 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-white/20">
          <span className="px-3 py-2 text-gray-500 text-sm border-r border-gray-700 shrink-0">
            {process.env.NEXT_PUBLIC_APP_URL || 'https://your-app.com'}/
          </span>
          <input
            type="text"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            required
            placeholder="acme"
            className="flex-1 px-3 py-2 bg-transparent text-white placeholder-gray-500 focus:outline-none text-sm"
          />
        </div>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2 bg-white text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition-colors disabled:opacity-50"
      >
        {loading ? 'Creating...' : 'Create changelog'}
      </button>
    </form>
  )
}
