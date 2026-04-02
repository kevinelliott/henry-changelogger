import { EntryForm } from '@/components/EntryForm'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function NewEntryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: org } = await supabase
    .from('orgs')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!org) redirect('/dashboard')

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">New entry</h1>
      <EntryForm orgId={org.id} />
    </div>
  )
}
