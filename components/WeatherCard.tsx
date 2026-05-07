'use client'

import { Weather } from '@/lib/types'

interface WeatherCardProps {
  weather: Weather
  compact?: boolean
}

export default function WeatherCard({ weather, compact = false }: WeatherCardProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-300">
        <span className="text-xl">{weather.condition_emoji}</span>
        <span>{Math.round(weather.temperature_f)}°F</span>
        <span className="text-slate-500">·</span>
        <span>{weather.condition}</span>
        <span className="text-slate-500">·</span>
        <span>{weather.wind_speed_mph} mph {weather.wind_direction_cardinal}</span>
      </div>
    )
  }

  return (
    <div className="bg-slate-800 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{weather.condition_emoji}</span>
          <div>
            <p className="text-2xl font-bold text-slate-100">{Math.round(weather.temperature_f)}°F</p>
            <p className="text-slate-400 text-sm">{weather.condition}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-slate-300 text-sm">Feels like</p>
          <p className="text-slate-100 font-semibold">{Math.round(weather.feels_like_f)}°F</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="bg-slate-700/50 rounded-xl p-3">
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Wind</p>
          <p className="text-slate-100 font-semibold">{weather.wind_speed_mph} mph</p>
          <p className="text-slate-400 text-sm">{weather.wind_direction_cardinal} ({weather.wind_direction_deg}°)</p>
        </div>
        <div className="bg-slate-700/50 rounded-xl p-3">
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Humidity</p>
          <p className="text-slate-100 font-semibold">{weather.humidity}%</p>
        </div>
        <div className="bg-slate-700/50 rounded-xl p-3">
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Pressure</p>
          <p className="text-slate-100 font-semibold">{weather.pressure_hpa} hPa</p>
        </div>
        <div className="bg-slate-700/50 rounded-xl p-3">
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Cloud Cover</p>
          <p className="text-slate-100 font-semibold">{weather.cloud_cover_pct}%</p>
        </div>
      </div>
    </div>
  )
}
