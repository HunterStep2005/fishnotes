import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('fishing_logs')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase GET logs error:', error)
      return NextResponse.json({ logs: [], error: error.message })
    }

    return NextResponse.json({ logs: data || [] })
  } catch (err) {
    console.error('GET logs error:', err)
    return NextResponse.json({ logs: [], error: 'Database unavailable' })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const {
      date,
      time_of_day,
      location_name,
      lat,
      lng,
      species_targeted,
      species_caught,
      fish_count,
      fish_weight_lbs,
      lures,
      bait,
      technique,
      water_clarity,
      water_temp_f,
      depth_fished_ft,
      raw_notes,
      ai_summary,
      ai_parsed,
      weather,
      photos,
    } = body

    if (!location_name) {
      return NextResponse.json({ error: 'location_name is required' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('fishing_logs')
      .insert([
        {
          date: date || new Date().toISOString().split('T')[0],
          time_of_day,
          location_name,
          lat,
          lng,
          species_targeted,
          species_caught,
          fish_count,
          fish_weight_lbs,
          lures,
          bait,
          technique,
          water_clarity,
          water_temp_f,
          depth_fished_ft,
          raw_notes,
          ai_summary,
          ai_parsed,
          weather,
          photos: photos || [],
        },
      ])
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ log: data }, { status: 201 })
  } catch (err) {
    console.error('POST logs error:', err)
    return NextResponse.json({ error: 'Failed to create log' }, { status: 500 })
  }
}
