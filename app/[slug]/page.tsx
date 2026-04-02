import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { EntryTypeBadge } from '@/components/EntryTypeBadge'
import { SubscribeForm } from '@/components/SubscribeForm'
import ReactMarkdown from 'react-markdown'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return {
    title: `${slug} Changelog`,
  }
}

export default async function PublicChangelogPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: org } = await supabase
    .from('orgs')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!org) notFound()

  const { data: entries } = await supabase
    .from('changelog_entries')
    .select('*')
    .eq('org_id', org.id)
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  return (
    <main className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-white">{org.name}</h1>
          <p className="text-gray-400 mt-2">What&apos;s new in {org.name}</p>
        </div>

        {/* Subscribe form */}
        <div className="mb-12 p-5 bg-gray-900 border border-gray-800 rounded-xl">
          <h2 className="text-sm font-medium text-gray-300 mb-3">Stay updated</h2>
          <SubscribeForm orgId={org.id} />
        </div>

        {/* Entries */}
        {!entries?.length ? (
          <div className="text-center py-16">
            <p className="text-gray-500">No updates yet. Check back soon!</p>
          </div>
        ) : (
          <div className="space-y-12">
            {entries.map((entry) => (
              <article key={entry.id} className="group">
                <div className="flex items-start gap-4">
                  <div className="w-24 shrink-0 text-right">
                    <time className="text-xs text-gray-500">
                      {new Date(entry.published_at || entry.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </time>
                  </div>
                  <div className="flex-1 min-w-0 pb-12 border-b border-gray-800 last:border-0">
                    <div className="flex items-center gap-3 mb-3">
                      <EntryTypeBadge type={entry.type} />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-3">{entry.title}</h3>
                    {entry.body && (
                      <div className="prose prose-invert prose-sm max-w-none text-gray-300">
                        <ReactMarkdown>{entry.body}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
