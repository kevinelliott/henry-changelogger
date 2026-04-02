import type { EntryStatus } from '@/lib/types'

export function StatusBadge({ status }: { status: EntryStatus }) {
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
        status === 'published'
          ? 'bg-green-500/10 text-green-400'
          : 'bg-gray-700 text-gray-400'
      }`}
    >
      {status}
    </span>
  )
}
