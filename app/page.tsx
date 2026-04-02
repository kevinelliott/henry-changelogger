import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Henry Changelogger
          </h1>
          <p className="text-xl text-gray-400">
            Beautiful public changelogs for indie SaaS teams.
          </p>
        </div>

        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="px-6 py-3 bg-white text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition-colors"
          >
            Get started
          </Link>
          <Link
            href="/acme"
            className="px-6 py-3 border border-gray-700 rounded-lg font-medium hover:bg-gray-900 transition-colors"
          >
            See example
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-8">
          {[
            { label: 'New', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
            { label: 'Improved', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
            { label: 'Fixed', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
          ].map(({ label, color }) => (
            <div key={label} className={`px-3 py-1.5 rounded-full text-sm font-medium border ${color} text-center`}>
              {label}
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
