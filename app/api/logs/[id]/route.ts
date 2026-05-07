import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const { data, error } = await supabase
      .from('fishing_logs')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Supabase GET log error:', error)
      return NextResponse.json({ error: error.message }, { status: 404 })
    }

    return NextResponse.json({ log: data })
  } catch (err) {
    console.error('GET log error:', err)
    return NextResponse.json({ error: 'Failed to fetch log' }, { status: 500 })
  }
}
