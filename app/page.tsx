import Link from 'next/link'
import { Plus, Fish } from 'lucide-react'
import LogCard from '@/components/LogCard'
import BottomNav from '@/components/BottomNav'
import { FishingLog } from '@/lib/types'

async function getLogs(): Promise<FishingLog[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const res = await fetch(`${baseUrl}/api/logs`, {
      cache: 'no-store',
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.logs || []
  } catch {
    return []
  }
}

export default async function DashboardPage() {
  const logs = await getLogs()

  return (
    <div className="min-h-screen bg-slate-900 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎣</span>
            <h1 className="text-xl font-bold text-slate-100">FishNotes</h1>
          </div>
          <Link
            href="/log/new"
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-xl font-medium transition-colors min-h-[44px]"
          >
            <Plus size={20} />
            <span>New Log</span>
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {logs.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <div className="text-6xl">🎣</div>
            <h2 className="text-xl font-semibold text-slate-200">No logs yet</h2>
            <p className="text-slate-400 max-w-xs mx-auto">
              Start logging your fishing trips. Track what worked, where you went, and what you caught.
            </p>
            <Link
              href="/log/new"
              className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-6 py-3 rounded-xl font-semibold transition-colors mt-4"
            >
              <Plus size={20} />
              Log Your First Trip
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wide">
                Recent Trips
              </h2>
              <div className="flex items-center gap-1 text-slate-400 text-sm">
                <Fish size={14} />
                <span>{logs.length} trip{logs.length !== 1 ? 's' : ''}</span>
              </div>
            </div>

            <div className="space-y-3">
              {logs.map(log => (
                <LogCard key={log.id} log={log} />
              ))}
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
