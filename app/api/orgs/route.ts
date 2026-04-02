import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug, name } = await request.json()

  // Check slug availability
  const { data: existing } = await supabase
    .from('orgs')
    .select('id')
    .eq('slug', slug)
    .single()

  if (existing) return NextResponse.json({ error: 'Slug already taken' }, { status: 400 })

  const { data, error } = await supabase
    .from('orgs')
    .insert({ slug, name, user_id: user.id })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}

export async function PUT(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug, name } = await request.json()

  const { data, error } = await supabase
    .from('orgs')
    .update({ slug, name })
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}
