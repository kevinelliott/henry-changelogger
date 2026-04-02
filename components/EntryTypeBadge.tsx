import type { EntryType } from '@/lib/types'

const typeConfig: Record<EntryType, { label: string; className: string }> = {
  new: {
    label: 'New',
    className: 'bg-green-500/20 text-green-400 border-green-500/30',
  },
  improved: {
    label: 'Improved',
    className: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  },
  fixed: {
    label: 'Fixed',
    className: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  },
  breaking: {
    label: 'Breaking',
    className: 'bg-red-500/20 text-red-400 border-red-500/30',
  },
}

export function EntryTypeBadge({ type }: { type: EntryType }) {
  const config = typeConfig[type]
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${config.className}`}>
      {config.label}
    </span>
  )
}
