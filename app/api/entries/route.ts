import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { org_id, title, body: entryBody, type, status } = body

  // Verify org ownership
  const { data: org } = await supabase
    .from('orgs')
    .select('id')
    .eq('id', org_id)
    .eq('user_id', user.id)
    .single()

  if (!org) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await supabase
    .from('changelog_entries')
    .insert({
      org_id,
      title,
      body: entryBody,
      type,
      status,
      published_at: status === 'published' ? new Date().toISOString() : null,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}
