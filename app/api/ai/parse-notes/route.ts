import { NextRequest, NextResponse } from 'next/server'

const MOCK_RESPONSE = {
  summary: 'Caught several bass on a topwater lure near the dock in calm morning conditions.',
  parsed: {
    species_caught: ['largemouth bass'],
    fish_count: 3,
    lures: [{ name: 'Popper', color: 'chartreuse', size: '3/8 oz' }],
    baits: [],
    techniques: ['topwater', 'casting'],
    conditions: ['calm', 'clear'],
    structures: ['dock', 'shoreline'],
    water_conditions: 'clear, calm',
    other_notes: 'Morning bite was active near structure.',
  },
}

export async function POST(req: NextRequest) {
  try {
    const { notes } = await req.json()

    if (!notes || typeof notes !== 'string' || notes.trim().length === 0) {
      return NextResponse.json({ error: 'notes are required' }, { status: 400 })
    }

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey || apiKey === 'your_claude_api_key') {
      return NextResponse.json({
        ...MOCK_RESPONSE,
        mock: true,
        message: 'Using mock response — set ANTHROPIC_API_KEY to enable AI parsing.',
      })
    }

    const prompt = `You are a fishing trip log assistant. Parse the following raw fishing notes and extract structured data as JSON.

Return ONLY a valid JSON object with these fields:
{
  "summary": "1-2 sentence summary of the fishing trip",
  "parsed": {
    "species_caught": ["array of species names"],
    "fish_count": number or null,
    "lures": [{"name": "lure name", "color": "color", "size": "optional size/weight"}],
    "baits": ["array of bait names"],
    "techniques": ["casting", "trolling", "jigging", etc.],
    "conditions": ["descriptions of conditions like 'windy', 'sunny', 'calm'"],
    "structures": ["dock", "weeds", "rocks", "points", etc.],
    "water_conditions": "description of water clarity/temp/conditions",
    "other_notes": "anything else notable"
  }
}

Fishing notes to parse:
${notes}`

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('Claude API error:', errText)
      return NextResponse.json({ error: 'AI parsing failed', details: errText }, { status: 500 })
    }

    const claudeData = await response.json()
    const content = claudeData.content?.[0]?.text || ''

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Could not parse AI response as JSON' }, { status: 500 })
    }

    const parsed = JSON.parse(jsonMatch[0])
    return NextResponse.json(parsed)
  } catch (err) {
    console.error('AI parse-notes error:', err)
    return NextResponse.json({ error: 'Failed to parse notes' }, { status: 500 })
  }
}
