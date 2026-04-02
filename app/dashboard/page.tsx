import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { EntryTypeBadge } from '@/components/EntryTypeBadge'
import { StatusBadge } from '@/components/StatusBadge'
import { OnboardingForm } from '@/components/OnboardingForm'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: org } = await supabase
    .from('orgs')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!org) {
    return (
      <div className="max-w-lg mx-auto mt-16">
        <h1 className="text-2xl font-bold mb-2">Welcome!</h1>
        <p className="text-gray-400 mb-8">Set up your changelog to get started.</p>
        <OnboardingForm userId={user.id} />
      </div>
    )
  }

  const { data: entries } = await supabase
    .from('changelog_entries')
    .select('*')
    .eq('org_id', org.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{org.name}</h1>
          <p className="text-gray-400 text-sm mt-1">
            Public at{' '}
            <Link href={`/${org.slug}`} className="text-blue-400 hover:underline" target="_blank">
              /{org.slug}
            </Link>
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="px-4 py-2 bg-white text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition-colors text-sm"
        >
          + New entry
        </Link>
      </div>

      {!entries?.length ? (
        <div className="border border-dashed border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-500 text-lg">No entries yet</p>
          <p className="text-gray-600 text-sm mt-2">Create your first changelog entry to get started.</p>
          <Link
            href="/dashboard/new"
            className="mt-4 inline-block px-4 py-2 bg-white text-gray-900 rounded-lg font-medium text-sm hover:bg-gray-100 transition-colors"
          >
            Create entry
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry) => (
            <Link
              key={entry.id}
              href={`/dashboard/${entry.id}/edit`}
              className="flex items-center justify-between p-4 bg-gray-900 border border-gray-800 rounded-xl hover:border-gray-700 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <EntryTypeBadge type={entry.type} />
                <span className="font-medium text-white truncate group-hover:text-gray-100">
                  {entry.title}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <StatusBadge status={entry.status} />
                <span className="text-gray-600 text-sm">
                  {new Date(entry.created_at).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
