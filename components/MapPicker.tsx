'use client'

import dynamic from 'next/dynamic'

const MapPickerInner = dynamic(() => import('./MapPickerInner'), {
  ssr: false,
  loading: () => (
    <div
      className="w-full bg-slate-700 rounded-xl flex items-center justify-center text-slate-400"
      style={{ height: 300 }}
    >
      Loading map...
    </div>
  ),
})

interface MapPickerProps {
  lat?: number
  lng?: number
  onChange: (lat: number, lng: number) => void
  readOnly?: boolean
}

export default function MapPicker(props: MapPickerProps) {
  return <MapPickerInner {...props} />
}
