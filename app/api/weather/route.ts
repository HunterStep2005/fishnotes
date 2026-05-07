import { NextRequest, NextResponse } from 'next/server'
import { parseOpenMeteoResponse } from '@/lib/weather'

export async function POST(req: NextRequest) {
  try {
    const { lat, lng } = await req.json()

    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return NextResponse.json({ error: 'lat and lng are required numbers' }, { status: 400 })
    }

    const url = new URL('https://api.open-meteo.com/v1/forecast')
    url.searchParams.set('latitude', String(lat))
    url.searchParams.set('longitude', String(lng))
    url.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,cloud_cover'
    )
    url.searchParams.set('temperature_unit', 'fahrenheit')
    url.searchParams.set('wind_speed_unit', 'mph')
    url.searchParams.set('precipitation_unit', 'inch')

    const res = await fetch(url.toString())
    if (!res.ok) {
      throw new Error(`Open-Meteo error: ${res.status}`)
    }

    const data = await res.json()
    const weather = parseOpenMeteoResponse(data)

    return NextResponse.json(weather)
  } catch (err) {
    console.error('Weather API error:', err)
    return NextResponse.json({ error: 'Failed to fetch weather' }, { status: 500 })
  }
}
