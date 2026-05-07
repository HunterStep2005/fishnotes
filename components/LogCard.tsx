import Link from 'next/link'
import { FishingLog } from '@/lib/types'
import { MapPin, Fish, Thermometer } from 'lucide-react'

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function LogCard({ log }: { log: FishingLog }) {
  const topLure = log.lures?.[0]
  const speciesLabel = log.species_caught?.length
    ? log.species_caught.join(', ')
    : log.species_targeted?.length
    ? log.species_targeted.join(', ') + ' (targeted)'
    : null
  const thumb = log.photos?.[0]

  return (
    <Link href={`/log/${log.id}`}>
      <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 active:bg-slate-700 transition-colors">
        {thumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb} alt="Fishing photo" className="w-full h-40 object-cover" />
        )}
        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-slate-100 leading-tight">{log.location_name}</h3>
              <p className="text-slate-400 text-sm">{formatDate(log.date)}{log.time_of_day ? ` · ${log.time_of_day}` : ''}</p>
            </div>
            {log.weather && (
              <span className="text-2xl shrink-0">{log.weather.condition_emoji}</span>
            )}
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {speciesLabel && (
              <span className="flex items-center gap-1 bg-emerald-900/50 text-emerald-300 px-2 py-1 rounded-full">
                <Fish size={11} />
                {log.fish_count ? `${log.fish_count}x ` : ''}{speciesLabel}
              </span>
            )}
            {topLure && (
              <span className="bg-sky-900/50 text-sky-300 px-2 py-1 rounded-full">
                {topLure.color ? `${topLure.color} ` : ''}{topLure.name}
                {log.lures!.length > 1 ? ` +${log.lures!.length - 1}` : ''}
              </span>
            )}
            {log.weather && (
              <span className="flex items-center gap-1 bg-slate-700 text-slate-300 px-2 py-1 rounded-full">
                <Thermometer size={11} />
                {Math.round(log.weather.temperature_f)}°F
              </span>
            )}
            {log.lat && (
              <span className="flex items-center gap-1 bg-slate-700 text-slate-300 px-2 py-1 rounded-full">
                <MapPin size={11} />
                pinned
              </span>
            )}
          </div>

          {log.ai_summary && (
            <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">{log.ai_summary}</p>
          )}
        </div>
      </div>
    </Link>
  )
}
