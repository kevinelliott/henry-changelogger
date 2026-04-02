import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { org_id, email } = await request.json()

  if (!org_id || !email) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const { error } = await supabase
    .from('subscribers')
    .insert({ org_id, email })

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ message: 'Already subscribed!' })
    }
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  // If RESEND_API_KEY is set, send welcome email (console.log fallback)
  if (process.env.RESEND_API_KEY) {
    // TODO: integrate Resend
    console.log(`[Resend] Welcome email to ${email}`)
  } else {
    console.log(`[Subscriber] New subscriber: ${email} for org ${org_id}`)
  }

  return NextResponse.json({ message: 'Subscribed!' })
}
