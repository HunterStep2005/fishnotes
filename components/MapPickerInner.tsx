'use client'

import { useEffect, useRef, useState } from 'react'
import { MapPin, Navigation } from 'lucide-react'

interface MapPickerInnerProps {
  lat?: number
  lng?: number
  onChange: (lat: number, lng: number) => void
  readOnly?: boolean
}

// This component is loaded client-only via dynamic()
export default function MapPickerInner({ lat, lng, onChange, readOnly = false }: MapPickerInnerProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markerRef = useRef<any>(null)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [gpsError, setGpsError] = useState<string | null>(null)
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
    lat != null && lng != null ? { lat, lng } : null
  )

  useEffect(() => {
    if (!mapRef.current) return

    // Dynamic import of leaflet (client-side only)
    import('leaflet').then(L => {
      // Fix default icon paths for Next.js
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      if (mapInstanceRef.current) return // already initialized

      const initialCenter: [number, number] = position ? [position.lat, position.lng] : [44.5, -89.5]
      const initialZoom = position ? 13 : 5

      const map = L.map(mapRef.current!, {
        center: initialCenter,
        zoom: initialZoom,
        zoomControl: true,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map)

      mapInstanceRef.current = map

      // Add marker if position exists
      if (position) {
        markerRef.current = L.marker([position.lat, position.lng]).addTo(map)
      }

      if (!readOnly) {
        map.on('click', (e: { latlng: { lat: number; lng: number } }) => {
          const { lat: clickLat, lng: clickLng } = e.latlng

          if (markerRef.current) {
            markerRef.current.setLatLng([clickLat, clickLng])
          } else {
            markerRef.current = L.marker([clickLat, clickLng]).addTo(map)
          }

          setPosition({ lat: clickLat, lng: clickLng })
          onChange(clickLat, clickLng)
        })
      }
    })

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        markerRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setGpsError('Geolocation not supported on this device.')
      return
    }
    setGpsLoading(true)
    setGpsError(null)

    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords
        setGpsLoading(false)
        setPosition({ lat: latitude, lng: longitude })
        onChange(latitude, longitude)

        import('leaflet').then(L => {
          const map = mapInstanceRef.current
          if (!map) return

          if (markerRef.current) {
            markerRef.current.setLatLng([latitude, longitude])
          } else {
            markerRef.current = L.marker([latitude, longitude]).addTo(map)
          }

          map.setView([latitude, longitude], 14)
        })
      },
      err => {
        setGpsLoading(false)
        setGpsError(`GPS error: ${err.message}`)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <div className="space-y-2">
      <div className="relative rounded-xl overflow-hidden" style={{ height: 300 }}>
        <div ref={mapRef} className="w-full h-full" />
        {!readOnly && (
          <button
            type="button"
            onClick={getCurrentLocation}
            disabled={gpsLoading}
            className="absolute bottom-3 right-3 z-[1000] bg-slate-800/90 text-sky-400 border border-slate-600 rounded-xl px-3 py-2 flex items-center gap-2 text-sm font-medium hover:bg-slate-700 transition-colors min-h-[44px]"
          >
            <Navigation size={16} className={gpsLoading ? 'animate-pulse' : ''} />
            {gpsLoading ? 'Finding...' : 'My Location'}
          </button>
        )}
      </div>

      {position ? (
        <div className="flex items-center gap-2 text-slate-400 text-sm px-1">
          <MapPin size={14} className="text-sky-400" />
          <span className="font-mono">
            {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
          </span>
        </div>
      ) : (
        !readOnly && (
          <p className="text-slate-500 text-sm px-1">Tap the map to drop a pin, or use My Location.</p>
        )
      )}

      {gpsError && (
        <p className="text-red-400 text-sm px-1">{gpsError}</p>
      )}
    </div>
  )
}
