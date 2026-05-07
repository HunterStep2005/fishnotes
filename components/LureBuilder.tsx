'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Lure } from '@/lib/types'

const PRESET_COLORS = [
  { name: 'Chartreuse', hex: '#DFFF00' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Black', hex: '#222222' },
  { name: 'Red', hex: '#EF4444' },
  { name: 'Orange', hex: '#F97316' },
  { name: 'Yellow', hex: '#EAB308' },
  { name: 'Green', hex: '#22C55E' },
  { name: 'Blue', hex: '#3B82F6' },
  { name: 'Purple', hex: '#A855F7' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Brown', hex: '#92400E' },
  { name: 'Silver', hex: '#C0C0C0' },
]

interface LureBuilderProps {
  lures: Lure[]
  onChange: (lures: Lure[]) => void
}

const emptyLure = (): Lure => ({ name: '', color: '#DFFF00', size: '', weight: '' })

export default function LureBuilder({ lures, onChange }: LureBuilderProps) {
  const [adding, setAdding] = useState(false)
  const [current, setCurrent] = useState<Lure>(emptyLure())

  function addLure() {
    if (!current.name.trim()) return
    onChange([...lures, { ...current }])
    setCurrent(emptyLure())
    setAdding(false)
  }

  function removeLure(idx: number) {
    onChange(lures.filter((_, i) => i !== idx))
  }

  return (
    <div className="space-y-3">
      {/* Existing lures */}
      {lures.length > 0 && (
        <div className="space-y-2">
          {lures.map((lure, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 bg-slate-700 rounded-xl p-3"
            >
              <div
                className="w-8 h-8 rounded-full border-2 border-slate-500 flex-shrink-0"
                style={{ backgroundColor: lure.color }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-slate-100 font-medium truncate">{lure.name}</p>
                <p className="text-slate-400 text-sm">
                  {lure.color}
                  {lure.size ? ` · ${lure.size}` : ''}
                  {lure.weight ? ` · ${lure.weight}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeLure(idx)}
                className="p-2 text-slate-400 hover:text-red-400 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add lure form */}
      {adding ? (
        <div className="bg-slate-700 rounded-2xl p-4 space-y-4">
          <p className="text-slate-200 font-medium">Add Lure</p>

          <div>
            <label className="block text-slate-400 text-sm mb-1">Lure Name *</label>
            <input
              type="text"
              value={current.name}
              onChange={e => setCurrent(p => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Rapala, Jig, Spinnerbait..."
              className="w-full bg-slate-600 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
            />
          </div>

          <div>
            <label className="block text-slate-400 text-sm mb-2">Color</label>
            <div className="grid grid-cols-6 gap-2 mb-3">
              {PRESET_COLORS.map(c => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.name}
                  onClick={() => setCurrent(p => ({ ...p, color: c.hex }))}
                  className={`w-10 h-10 rounded-full border-2 transition-all ${
                    current.color === c.hex
                      ? 'border-sky-400 scale-110'
                      : 'border-slate-500 hover:border-slate-300'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <label className="text-slate-400 text-sm">Custom:</label>
              <input
                type="color"
                value={current.color}
                onChange={e => setCurrent(p => ({ ...p, color: e.target.value }))}
                className="w-12 h-10 rounded cursor-pointer bg-transparent border-0"
              />
              <span className="text-slate-400 text-sm font-mono">{current.color}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 text-sm mb-1">Size</label>
              <input
                type="text"
                value={current.size}
                onChange={e => setCurrent(p => ({ ...p, size: e.target.value }))}
                placeholder='e.g. 3"'
                className="w-full bg-slate-600 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-1">Weight</label>
              <input
                type="text"
                value={current.weight}
                onChange={e => setCurrent(p => ({ ...p, weight: e.target.value }))}
                placeholder="e.g. 1/2 oz"
                className="w-full bg-slate-600 text-slate-100 rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-sky-500 placeholder-slate-500"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => { setAdding(false); setCurrent(emptyLure()) }}
              className="flex-1 min-h-[44px] bg-slate-600 text-slate-300 rounded-xl font-medium hover:bg-slate-500 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={addLure}
              disabled={!current.name.trim()}
              className="flex-1 min-h-[44px] bg-sky-600 text-white rounded-xl font-medium hover:bg-sky-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Lure
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="w-full min-h-[52px] flex items-center justify-center gap-2 border-2 border-dashed border-slate-600 text-slate-400 rounded-xl hover:border-sky-500 hover:text-sky-400 transition-colors"
        >
          <Plus size={20} />
          Add Lure
        </button>
      )}
    </div>
  )
}
