import { Weather } from './types'

const WIND_DIRECTIONS = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'
]

export function degreesToCardinal(deg: number): string {
  const idx = Math.round(deg / 22.5) % 16
  return WIND_DIRECTIONS[idx]
}

export function weatherCodeToCondition(code: number): { condition: string; emoji: string } {
  if (code === 0) return { condition: 'Clear sky', emoji: '☀️' }
  if (code === 1) return { condition: 'Mainly clear', emoji: '🌤️' }
  if (code === 2) return { condition: 'Partly cloudy', emoji: '⛅' }
  if (code === 3) return { condition: 'Overcast', emoji: '☁️' }
  if (code <= 49) return { condition: 'Foggy', emoji: '🌫️' }
  if (code <= 55) return { condition: 'Drizzle', emoji: '🌦️' }
  if (code <= 67) return { condition: 'Rain', emoji: '🌧️' }
  if (code <= 77) return { condition: 'Snow', emoji: '❄️' }
  if (code <= 82) return { condition: 'Rain showers', emoji: '🌦️' }
  if (code <= 86) return { condition: 'Snow showers', emoji: '🌨️' }
  if (code <= 99) return { condition: 'Thunderstorm', emoji: '⛈️' }
  return { condition: 'Unknown', emoji: '🌡️' }
}

export function parseOpenMeteoResponse(data: Record<string, unknown>): Weather {
  const current = data.current as Record<string, number>
  const { condition, emoji } = weatherCodeToCondition(current.weather_code)
  return {
    temperature_f: Math.round(current.temperature_2m * 10) / 10,
    feels_like_f: Math.round(current.apparent_temperature * 10) / 10,
    humidity: current.relative_humidity_2m,
    wind_speed_mph: Math.round(current.wind_speed_10m * 10) / 10,
    wind_direction_deg: current.wind_direction_10m,
    wind_direction_cardinal: degreesToCardinal(current.wind_direction_10m),
    pressure_hpa: Math.round(current.surface_pressure * 10) / 10,
    cloud_cover_pct: current.cloud_cover,
    weather_code: current.weather_code,
    condition,
    condition_emoji: emoji,
  }
}
