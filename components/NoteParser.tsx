'use client'

import { useState } from 'react'
import { Loader2, Sparkles } from 'lucide-react'
import { AIParsed } from '@/lib/types'

interface ParseResult {
  summary?: string
  parsed?: AIParsed
  mock?: boolean
  message?: string
  error?: string
}

interface NoteParserProps {
  notes: string
  onNotesChange: (val: string) => void
  onParsed?: (result: ParseResult) => void
}

export default function NoteParser({ notes, onNotesChange, onParsed }: NoteParserProps) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ParseResult | null>(null)

  async function handleParse() {
    if (!notes.trim()) return
    setLoading(true)
    setResult(null)

    try {
      const res = await fetch('/api/ai/parse-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      })
      const data = await res.json()
      setResult(data)
      if (onParsed) onParsed(data)
    } catch {
      setResult({ error: 'Failed to connect to AI service.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <textarea
        value={notes}
        onChange={e => onNotesChange(e.target.value)}
        rows={5}
        placeholder="Jot down anything... e.g. 'Caught 3 bass on a chartreuse jig near the weed line around 7am. Water was clear about 8ft deep. Wind was light from the north.'"
        className="w-full bg-slate-700 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500 resize-none"
      />

      <button
        type="button"
        onClick={handleParse}
        disabled={loading || !notes.trim()}
        className="w-full min-h-[52px] flex items-center justify-center gap-2 bg-violet-600 text-white rounded-xl font-medium hover:bg-violet-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            Parsing with AI...
          </>
        ) : (
          <>
            <Sparkles size={20} />
            Parse with AI
          </>
        )}
      </button>

      {result && (
        <div className="bg-slate-700 rounded-2xl p-4 space-y-3">
          {result.mock && (
            <div className="flex items-start gap-2 bg-amber-900/40 border border-amber-700/50 rounded-xl p-3">
              <span className="text-amber-400 text-sm">
                Demo mode — {result.message}
              </span>
            </div>
          )}

          {result.error && (
            <div className="bg-red-900/40 border border-red-700/50 rounded-xl p-3">
              <p className="text-red-400 text-sm">{result.error}</p>
            </div>
          )}

          {result.summary && (
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">AI Summary</p>
              <p className="text-slate-100 text-sm leading-relaxed">{result.summary}</p>
            </div>
          )}

          {result.parsed && (
            <div className="grid grid-cols-2 gap-3">
              {result.parsed.species_caught && result.parsed.species_caught.length > 0 && (
                <div className="col-span-2">
                  <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Species</p>
                  <div className="flex flex-wrap gap-1">
                    {result.parsed.species_caught.map((s, i) => (
                      <span key={i} className="bg-emerald-800/60 text-emerald-300 text-sm px-3 py-1 rounded-full">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.parsed.lures && result.parsed.lures.length > 0 && (
                <div className="col-span-2">
                  <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Lures Detected</p>
                  <div className="flex flex-wrap gap-1">
                    {result.parsed.lures.map((l, i) => (
                      <span key={i} className="bg-sky-900/60 text-sky-300 text-sm px-3 py-1 rounded-full">
                        {l.name}{l.color ? ` (${l.color})` : ''}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.parsed.techniques && result.parsed.techniques.length > 0 && (
                <div>
                  <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Techniques</p>
                  <div className="flex flex-wrap gap-1">
                    {result.parsed.techniques.map((t, i) => (
                      <span key={i} className="bg-slate-600 text-slate-300 text-xs px-2 py-1 rounded-full">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.parsed.structures && result.parsed.structures.length > 0 && (
                <div>
                  <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Structure</p>
                  <div className="flex flex-wrap gap-1">
                    {result.parsed.structures.map((s, i) => (
                      <span key={i} className="bg-slate-600 text-slate-300 text-xs px-2 py-1 rounded-full">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.parsed.fish_count != null && (
                <div>
                  <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Count</p>
                  <p className="text-slate-100 font-semibold">{result.parsed.fish_count}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
