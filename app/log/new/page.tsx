'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Plus, X, Loader2 } from 'lucide-react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import LureBuilder from '@/components/LureBuilder'
import NoteParser from '@/components/NoteParser'
import PhotoUpload from '@/components/PhotoUpload'
import { Lure, Bait, AIParsed } from '@/lib/types'

const MapPicker = dynamic(() => import('@/components/MapPicker'), {
  ssr: false,
  loading: () => (
    <div className="w-full bg-slate-700 rounded-xl flex items-center justify-center text-slate-400" style={{ height: 300 }}>
      Loading map...
    </div>
  ),
})

const TIME_OPTIONS = ['Morning', 'Afternoon', 'Evening', 'Night']
const TECHNIQUE_OPTIONS = ['Casting', 'Trolling', 'Fly Fishing', 'Jigging', 'Still Fishing', 'Other']
const WATER_CLARITY_OPTIONS = ['Crystal clear', 'Clear', 'Slightly stained', 'Stained', 'Muddy']

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <h2 className="text-slate-200 font-semibold text-lg">{children}</h2>
      <div className="flex-1 h-px bg-slate-700" />
    </div>
  )
}

export default function NewLogPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Where
  const [locationName, setLocationName] = useState('')
  const [lat, setLat] = useState<number | undefined>()
  const [lng, setLng] = useState<number | undefined>()

  // When
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [timeOfDay, setTimeOfDay] = useState('')

  // What you caught
  const [speciesInput, setSpeciesInput] = useState('')
  const [speciesCaught, setSpeciesCaught] = useState<string[]>([])
  const [speciesTargetedInput, setSpeciesTargetedInput] = useState('')
  const [speciesTargeted, setSpeciesTargeted] = useState<string[]>([])
  const [fishCount, setFishCount] = useState('')
  const [fishWeight, setFishWeight] = useState('')

  // What worked
  const [lures, setLures] = useState<Lure[]>([])
  const [baitInput, setBaitInput] = useState('')
  const [bait, setBait] = useState<Bait[]>([])

  // Technique
  const [technique, setTechnique] = useState('')

  // Conditions
  const [waterClarity, setWaterClarity] = useState('')
  const [waterTemp, setWaterTemp] = useState('')
  const [depth, setDepth] = useState('')

  // Notes
  const [rawNotes, setRawNotes] = useState('')
  const [aiSummary, setAiSummary] = useState('')
  const [aiParsed, setAiParsed] = useState<AIParsed | undefined>()

  // Photos
  const [photos, setPhotos] = useState<string[]>([])

  function addSpecies(list: string[], setList: (v: string[]) => void, input: string, setInput: (v: string) => void) {
    const trimmed = input.trim()
    if (!trimmed || list.includes(trimmed)) { setInput(''); return }
    setList([...list, trimmed])
    setInput('')
  }

  function handleAIParsed(result: { summary?: string; parsed?: AIParsed }) {
    if (result.summary) setAiSummary(result.summary)
    if (result.parsed) setAiParsed(result.parsed)
  }

  async function handleSave() {
    if (!locationName.trim()) {
      setError('Location name is required.')
      return
    }

    setSaving(true)
    setError(null)

    try {
      let weather = undefined

      // Fetch weather if we have coordinates
      if (lat != null && lng != null) {
        try {
          const weatherRes = await fetch('/api/weather', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lat, lng }),
          })
          if (weatherRes.ok) {
            weather = await weatherRes.json()
          }
        } catch {
          // Weather is optional, continue without it
        }
      }

      const payload = {
        date,
        time_of_day: timeOfDay || undefined,
        location_name: locationName.trim(),
        lat,
        lng,
        species_targeted: speciesTargeted.length > 0 ? speciesTargeted : undefined,
        species_caught: speciesCaught.length > 0 ? speciesCaught : undefined,
        fish_count: fishCount ? parseInt(fishCount) : undefined,
        fish_weight_lbs: fishWeight ? parseFloat(fishWeight) : undefined,
        lures: lures.length > 0 ? lures : undefined,
        bait: bait.length > 0 ? bait : undefined,
        technique: technique || undefined,
        water_clarity: waterClarity || undefined,
        water_temp_f: waterTemp ? parseFloat(waterTemp) : undefined,
        depth_fished_ft: depth ? parseFloat(depth) : undefined,
        raw_notes: rawNotes.trim() || undefined,
        ai_summary: aiSummary || undefined,
        ai_parsed: aiParsed || undefined,
        weather,
        photos: photos.length > 0 ? photos : undefined,
      }

      const res = await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to save log')
      }

      router.push('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save. Please try again.')
      setSaving(false)
    }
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
          <h1 className="text-lg font-bold text-slate-100 flex-1">New Fishing Log</h1>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* WHERE */}
        <SectionHeader>Where</SectionHeader>

        <div className="space-y-3">
          <div>
            <label className="block text-slate-400 text-sm mb-1">Location Name *</label>
            <input
              type="text"
              value={locationName}
              onChange={e => setLocationName(e.target.value)}
              placeholder="e.g. Crystal Lake, North Shore..."
              className="w-full bg-slate-700 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Map Pin (optional)</label>
            <MapPicker
              lat={lat}
              lng={lng}
              onChange={(newLat, newLng) => { setLat(newLat); setLng(newLng) }}
            />
          </div>
        </div>

        {/* WHEN */}
        <SectionHeader>When</SectionHeader>

        <div className="space-y-3">
          <div>
            <label className="block text-slate-400 text-sm mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full bg-slate-700 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Time of Day</label>
            <div className="grid grid-cols-2 gap-2">
              {TIME_OPTIONS.map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeOfDay(timeOfDay === t ? '' : t)}
                  className={`min-h-[48px] rounded-xl font-medium transition-colors ${
                    timeOfDay === t
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* WHAT YOU CAUGHT */}
        <SectionHeader>What You Caught</SectionHeader>

        <div className="space-y-4">
          {/* Species caught */}
          <div>
            <label className="block text-slate-400 text-sm mb-2">Species Caught</label>
            {speciesCaught.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {speciesCaught.map((s, i) => (
                  <span key={i} className="flex items-center gap-1 bg-emerald-900/60 text-emerald-300 px-3 py-1 rounded-full text-sm">
                    {s}
                    <button
                      type="button"
                      onClick={() => setSpeciesCaught(speciesCaught.filter((_, j) => j !== i))}
                      className="ml-1 hover:text-emerald-100"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={speciesInput}
                onChange={e => setSpeciesInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSpecies(speciesCaught, setSpeciesCaught, speciesInput, setSpeciesInput) } }}
                placeholder="e.g. Largemouth Bass, Walleye..."
                className="flex-1 bg-slate-700 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
              />
              <button
                type="button"
                onClick={() => addSpecies(speciesCaught, setSpeciesCaught, speciesInput, setSpeciesInput)}
                className="min-w-[52px] min-h-[52px] bg-sky-600 text-white rounded-xl hover:bg-sky-500 transition-colors flex items-center justify-center"
              >
                <Plus size={22} />
              </button>
            </div>
          </div>

          {/* Species targeted */}
          <div>
            <label className="block text-slate-400 text-sm mb-2">Species Targeted (optional)</label>
            {speciesTargeted.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {speciesTargeted.map((s, i) => (
                  <span key={i} className="flex items-center gap-1 bg-slate-700 text-slate-300 px-3 py-1 rounded-full text-sm">
                    {s}
                    <button
                      type="button"
                      onClick={() => setSpeciesTargeted(speciesTargeted.filter((_, j) => j !== i))}
                      className="ml-1 hover:text-slate-100"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={speciesTargetedInput}
                onChange={e => setSpeciesTargetedInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSpecies(speciesTargeted, setSpeciesTargeted, speciesTargetedInput, setSpeciesTargetedInput) } }}
                placeholder="What were you fishing for?"
                className="flex-1 bg-slate-700 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
              />
              <button
                type="button"
                onClick={() => addSpecies(speciesTargeted, setSpeciesTargeted, speciesTargetedInput, setSpeciesTargetedInput)}
                className="min-w-[52px] min-h-[52px] bg-slate-600 text-slate-300 rounded-xl hover:bg-slate-500 transition-colors flex items-center justify-center"
              >
                <Plus size={22} />
              </button>
            </div>
          </div>

          {/* Count + Weight */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 text-sm mb-1">Fish Count</label>
              <input
                type="number"
                min="0"
                value={fishCount}
                onChange={e => setFishCount(e.target.value)}
                placeholder="0"
                className="w-full bg-slate-700 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-1">Total Weight (lbs)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={fishWeight}
                onChange={e => setFishWeight(e.target.value)}
                placeholder="0.0"
                className="w-full bg-slate-700 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
              />
            </div>
          </div>
        </div>

        {/* WHAT WORKED */}
        <SectionHeader>What Worked</SectionHeader>

        <div className="space-y-4">
          <div>
            <label className="block text-slate-400 text-sm mb-2">Lures</label>
            <LureBuilder lures={lures} onChange={setLures} />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Bait</label>
            {bait.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {bait.map((b, i) => (
                  <span key={i} className="flex items-center gap-1 bg-amber-900/60 text-amber-300 px-3 py-1 rounded-full text-sm">
                    {b.name}
                    <button
                      type="button"
                      onClick={() => setBait(bait.filter((_, j) => j !== i))}
                      className="ml-1 hover:text-amber-100"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={baitInput}
                onChange={e => setBaitInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    const t = baitInput.trim()
                    if (t) { setBait([...bait, { name: t }]); setBaitInput('') }
                  }
                }}
                placeholder="e.g. Nightcrawler, Minnow, PowerBait..."
                className="flex-1 bg-slate-700 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
              />
              <button
                type="button"
                onClick={() => {
                  const t = baitInput.trim()
                  if (t) { setBait([...bait, { name: t }]); setBaitInput('') }
                }}
                className="min-w-[52px] min-h-[52px] bg-amber-700 text-amber-100 rounded-xl hover:bg-amber-600 transition-colors flex items-center justify-center"
              >
                <Plus size={22} />
              </button>
            </div>
          </div>
        </div>

        {/* TECHNIQUE */}
        <SectionHeader>Technique</SectionHeader>

        <div className="grid grid-cols-2 gap-2">
          {TECHNIQUE_OPTIONS.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setTechnique(technique === t ? '' : t)}
              className={`min-h-[48px] rounded-xl font-medium transition-colors ${
                technique === t
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* CONDITIONS */}
        <SectionHeader>Conditions</SectionHeader>

        <div className="space-y-3">
          <div>
            <label className="block text-slate-400 text-sm mb-2">Water Clarity</label>
            <div className="grid grid-cols-2 gap-2">
              {WATER_CLARITY_OPTIONS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setWaterClarity(waterClarity === c ? '' : c)}
                  className={`min-h-[44px] rounded-xl text-sm font-medium transition-colors ${
                    waterClarity === c
                      ? 'bg-teal-700 text-teal-100'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 text-sm mb-1">Water Temp (°F)</label>
              <input
                type="number"
                min="32"
                max="120"
                value={waterTemp}
                onChange={e => setWaterTemp(e.target.value)}
                placeholder="65"
                className="w-full bg-slate-700 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-1">Depth Fished (ft)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={depth}
                onChange={e => setDepth(e.target.value)}
                placeholder="12"
                className="w-full bg-slate-700 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
              />
            </div>
          </div>
        </div>

        {/* NOTES */}
        <SectionHeader>Notes</SectionHeader>

        <NoteParser
          notes={rawNotes}
          onNotesChange={setRawNotes}
          onParsed={handleAIParsed}
        />

        {/* PHOTOS */}
        <SectionHeader>Photos</SectionHeader>

        <PhotoUpload photos={photos} onChange={setPhotos} />

        {/* ERROR */}
        {error && (
          <div className="bg-red-900/40 border border-red-700/50 rounded-xl p-4">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* SAVE */}
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !locationName.trim()}
          className="w-full min-h-[56px] bg-sky-600 hover:bg-sky-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl text-lg font-bold transition-colors flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <Loader2 size={22} className="animate-spin" />
              Saving...
            </>
          ) : (
            '🎣 Save Log'
          )}
        </button>
      </div>
    </div>
  )
}
