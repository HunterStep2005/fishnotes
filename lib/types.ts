export interface Lure {
  name: string
  color: string
  size?: string
  weight?: string
}

export interface Bait {
  name: string
  notes?: string
}

export interface Weather {
  temperature_f: number
  feels_like_f: number
  humidity: number
  wind_speed_mph: number
  wind_direction_deg: number
  wind_direction_cardinal: string
  pressure_hpa: number
  cloud_cover_pct: number
  weather_code: number
  condition: string
  condition_emoji: string
}

export interface AIParsed {
  species_caught?: string[]
  fish_count?: number
  lures?: Lure[]
  baits?: string[]
  techniques?: string[]
  conditions?: string[]
  structures?: string[]
  water_conditions?: string
  other_notes?: string
}

export interface FishingLog {
  id: string
  date: string
  time_of_day?: string
  location_name: string
  lat?: number
  lng?: number
  species_targeted?: string[]
  species_caught?: string[]
  fish_count?: number
  fish_weight_lbs?: number
  lures?: Lure[]
  bait?: Bait[]
  technique?: string
  water_clarity?: string
  water_temp_f?: number
  depth_fished_ft?: number
  raw_notes?: string
  ai_summary?: string
  ai_parsed?: AIParsed
  weather?: Weather
  photos?: string[]
  created_at: string
}

export interface NewFishingLog {
  date: string
  time_of_day?: string
  location_name: string
  lat?: number
  lng?: number
  species_targeted?: string[]
  species_caught?: string[]
  fish_count?: number
  fish_weight_lbs?: number
  lures?: Lure[]
  bait?: Bait[]
  technique?: string
  water_clarity?: string
  water_temp_f?: number
  depth_fished_ft?: number
  raw_notes?: string
  ai_summary?: string
  ai_parsed?: AIParsed
  weather?: Weather
  photos?: string[]
}
