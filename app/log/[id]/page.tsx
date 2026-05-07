'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Fish, Droplets, Thermometer, Layers, MapPin } from 'lucide-react'
import dynamic from 'next/dynamic'
import WeatherCard from '@/components/WeatherCard'
import { FishingLog } from '@/lib/types'

const MapPicker = dynamic(() => import('@/components/MapPicker'), {
  ssr: false,
  loading: () => (
    <div className="w-full bg-slate-700 rounded-xl flex items-center justify-center text-slate-400" style={{ height: 250 }}>
      Loading map...
    </div>
  ),
})

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

function StatChip({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-slate-700/60 rounded-xl p-3">
      <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
        {icon}
        <span className="uppercase tracking-wide">{label}</span>
      </div>
      <p className="text-slate-100 font-semibold">{value}</p>
    </div>
  )
}

export default function LogDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [log, setLog] = useState<FishingLog | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    fetch(`/api/logs/${id}`)
      .then(r => { if (!r.ok) { setNotFound(true); return null } return r.json() })
      .then(d => { if (d) setLog(d.log) })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-400">Loading...</div>
      </div>
    )
  }

  if (notFound || !log) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center gap-4">
        <div className="text-4xl">🐟</div>
        <p className="text-slate-400">Log not found</p>
        <button onClick={() => router.push('/')} className="text-sky-400 underline">Go home</button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 pb-10">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="p-2 text-slate-400 hover:text-slate-100 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl"
          >
            <ChevronLeft size={24} />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-slate-100 truncate">{log.location_name}</h1>
            <p className="text-slate-400 text-sm">{formatDate(log.date)}</p>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* Hero / Photo Gallery */}
        {log.photos && log.photos.length > 0 && (
          <div className="space-y-2">
            <div className="rounded-2xl overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={log.photos[0]}
                alt="Main fishing photo"
                className="w-full h-64 object-cover"
              />
            </div>
            {log.photos.length > 1 && (
              <div className="grid grid-cols-3 gap-2">
                {log.photos.slice(1).map((url, i) => (
                  <div key={i} className="rounded-xl overflow-hidden aspect-square">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Photo ${i + 2}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          {log.time_of_day && (
            <StatChip icon={<span>⏰</span>} label="Time" value={log.time_of_day} />
          )}
          {log.fish_count != null && (
            <StatChip icon={<Fish size={12} />} label="Fish Caught" value={String(log.fish_count)} />
          )}
          {log.fish_weight_lbs != null && (
            <StatChip icon={<span>⚖️</span>} label="Weight" value={`${log.fish_weight_lbs} lbs`} />
          )}
          {log.technique && (
            <StatChip icon={<span>🎣</span>} label="Technique" value={log.technique} />
          )}
          {log.water_clarity && (
            <StatChip icon={<Droplets size={12} />} label="Water" value={log.water_clarity} />
          )}
          {log.water_temp_f != null && (
            <StatChip icon={<Thermometer size={12} />} label="Water Temp" value={`${log.water_temp_f}°F`} />
          )}
          {log.depth_fished_ft != null && (
            <StatChip icon={<Layers size={12} />} label="Depth" value={`${log.depth_fished_ft} ft`} />
          )}
        </div>

        {/* Species */}
        {(log.species_caught?.length || log.species_targeted?.length) ? (
          <div className="space-y-2">
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wide">Species</h2>
            {log.species_caught && log.species_caught.length > 0 && (
              <div>
                <p className="text-slate-500 text-xs mb-1">Caught</p>
                <div className="flex flex-wrap gap-2">
                  {log.species_caught.map((s, i) => (
                    <span key={i} className="bg-emerald-900/60 text-emerald-300 px-3 py-1 rounded-full text-sm font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {log.species_targeted && log.species_targeted.length > 0 && (
              <div>
                <p className="text-slate-500 text-xs mb-1">Targeted</p>
                <div className="flex flex-wrap gap-2">
                  {log.species_targeted.map((s, i) => (
                    <span key={i} className="bg-slate-700 text-slate-300 px-3 py-1 rounded-full text-sm">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* Lures */}
        {log.lures && log.lures.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wide">Lures</h2>
            <div className="space-y-2">
              {log.lures.map((lure, i) => (
                <div key={i} className="flex items-center gap-3 bg-slate-800 rounded-xl p-3">
                  <div
                    className="w-8 h-8 rounded-full border-2 border-slate-600 flex-shrink-0"
                    style={{ backgroundColor: lure.color }}
                  />
                  <div>
                    <p className="text-slate-100 font-medium">{lure.name}</p>
                    <p className="text-slate-400 text-sm">
                      {lure.color}
                      {lure.size ? ` · ${lure.size}` : ''}
                      {lure.weight ? ` · ${lure.weight}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bait */}
        {log.bait && log.bait.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wide">Bait</h2>
            <div className="flex flex-wrap gap-2">
              {log.bait.map((b, i) => (
                <span key={i} className="bg-amber-900/60 text-amber-300 px-3 py-1.5 rounded-full text-sm font-medium">
                  {b.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Weather */}
        {log.weather && (
          <div className="space-y-2">
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wide">Weather</h2>
            <WeatherCard weather={log.weather} />
          </div>
        )}

        {/* AI Summary */}
        {log.ai_summary && (
          <div className="bg-violet-900/30 border border-violet-700/50 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span>✨</span>
              <h2 className="text-violet-300 text-sm font-medium uppercase tracking-wide">AI Summary</h2>
            </div>
            <p className="text-slate-200 leading-relaxed">{log.ai_summary}</p>
          </div>
        )}

        {/* AI Parsed Details */}
        {log.ai_parsed && (
          <div className="space-y-3">
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wide">AI Extracted Details</h2>
            <div className="bg-slate-800 rounded-2xl p-4 space-y-3">
              {log.ai_parsed.techniques && log.ai_parsed.techniques.length > 0 && (
                <div>
                  <p className="text-slate-500 text-xs mb-1">Techniques</p>
                  <div className="flex flex-wrap gap-1">
                    {log.ai_parsed.techniques.map((t, i) => (
                      <span key={i} className="bg-slate-700 text-slate-300 text-xs px-2 py-1 rounded-full">{t}</span>
                    ))}
                  </div>
                </div>
              )}
              {log.ai_parsed.structures && log.ai_parsed.structures.length > 0 && (
                <div>
                  <p className="text-slate-500 text-xs mb-1">Structure Fished</p>
                  <div className="flex flex-wrap gap-1">
                    {log.ai_parsed.structures.map((s, i) => (
                      <span key={i} className="bg-slate-700 text-slate-300 text-xs px-2 py-1 rounded-full">{s}</span>
                    ))}
                  </div>
                </div>
              )}
              {log.ai_parsed.conditions && log.ai_parsed.conditions.length > 0 && (
                <div>
                  <p className="text-slate-500 text-xs mb-1">Conditions Noted</p>
                  <div className="flex flex-wrap gap-1">
                    {log.ai_parsed.conditions.map((c, i) => (
                      <span key={i} className="bg-slate-700 text-slate-300 text-xs px-2 py-1 rounded-full">{c}</span>
                    ))}
                  </div>
                </div>
              )}
              {log.ai_parsed.water_conditions && (
                <div>
                  <p className="text-slate-500 text-xs mb-1">Water Conditions</p>
                  <p className="text-slate-300 text-sm">{log.ai_parsed.water_conditions}</p>
                </div>
              )}
              {log.ai_parsed.other_notes && (
                <div>
                  <p className="text-slate-500 text-xs mb-1">Other Notes</p>
                  <p className="text-slate-300 text-sm">{log.ai_parsed.other_notes}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Raw Notes */}
        {log.raw_notes && (
          <div className="space-y-2">
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wide">Raw Notes</h2>
            <div className="bg-slate-800 rounded-2xl p-4">
              <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{log.raw_notes}</p>
            </div>
          </div>
        )}

        {/* Map */}
        {log.lat != null && log.lng != null && (
          <div className="space-y-2">
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wide flex items-center gap-2">
              <MapPin size={14} />
              Location
            </h2>
            <MapPicker
              lat={log.lat}
              lng={log.lng}
              onChange={() => {}}
              readOnly
            />
          </div>
        )}
      </div>
    </div>
  )
}
