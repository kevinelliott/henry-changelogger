import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LogoutButton } from '@/components/LogoutButton'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: org } = await supabase
    .from('orgs')
    .select('*')
    .eq('user_id', user.id)
    .single()

  return (
    <div className="min-h-screen">
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="text-white font-semibold">
              Henry Changelogger
            </Link>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <Link href="/dashboard" className="hover:text-white transition-colors">Entries</Link>
              <Link href="/settings" className="hover:text-white transition-colors">Settings</Link>
              {org && (
                <Link href={`/${org.slug}`} className="hover:text-white transition-colors" target="_blank">
                  Public page ↗
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{user.email}</span>
            <LogoutButton />
          </div>
        </div>
      </nav>
      <main className="max-w-5xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
