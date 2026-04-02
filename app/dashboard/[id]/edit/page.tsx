import { EntryForm } from '@/components/EntryForm'
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'

export default async function EditEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: org } = await supabase
    .from('orgs')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!org) redirect('/dashboard')

  const { data: entry } = await supabase
    .from('changelog_entries')
    .select('*')
    .eq('id', id)
    .eq('org_id', org.id)
    .single()

  if (!entry) notFound()

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Edit entry</h1>
      <EntryForm orgId={org.id} entry={entry} />
    </div>
  )
}
