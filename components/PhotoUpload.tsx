'use client'

import { useState, useRef } from 'react'
import { Camera, X, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface PhotoUploadProps {
  photos: string[]
  onChange: (urls: string[]) => void
}

export default function PhotoUpload({ photos, onChange }: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [localPreviews, setLocalPreviews] = useState<{ file: File; preview: string }[]>([])
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return

    const newFiles = Array.from(files)
    const previews = newFiles.map(f => ({ file: f, preview: URL.createObjectURL(f) }))
    setLocalPreviews(prev => [...prev, ...previews])

    setUploading(true)
    const uploadedUrls: string[] = []

    for (const file of newFiles) {
      const ext = file.name.split('.').pop() || 'jpg'
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

      try {
        const { data, error } = await supabase.storage
          .from('fishing-photos')
          .upload(path, file, { cacheControl: '3600', upsert: false })

        if (error) {
          console.error('Upload error:', error)
          // Fall back to local object URL if Supabase not configured
          uploadedUrls.push(URL.createObjectURL(file))
        } else {
          const { data: publicData } = supabase.storage
            .from('fishing-photos')
            .getPublicUrl(data.path)
          uploadedUrls.push(publicData.publicUrl)
        }
      } catch {
        // Use local URL as fallback
        uploadedUrls.push(URL.createObjectURL(file))
      }
    }

    onChange([...photos, ...uploadedUrls])
    setUploading(false)
  }

  function removePhoto(idx: number) {
    // Remove from photos array
    const newPhotos = photos.filter((_, i) => i !== idx)
    onChange(newPhotos)
  }

  return (
    <div className="space-y-3">
      {/* Existing photo previews */}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((url, idx) => (
            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden bg-slate-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removePhoto(idx)}
                className="absolute top-1 right-1 w-7 h-7 bg-black/70 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Local previews being uploaded */}
      {uploading && localPreviews.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {localPreviews.map((p, i) => (
            <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-slate-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview} alt="Uploading" className="w-full h-full object-cover opacity-50" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 size={24} className="animate-spin text-white" />
              </div>
            </div>
          ))}
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        capture="environment"
        onChange={e => handleFiles(e.target.files)}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        className="w-full min-h-[60px] flex items-center justify-center gap-3 border-2 border-dashed border-slate-600 text-slate-400 rounded-xl hover:border-sky-500 hover:text-sky-400 transition-colors disabled:opacity-50"
      >
        {uploading ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <Camera size={22} />
            <span>Take Photo or Upload</span>
          </>
        )}
      </button>

      <p className="text-slate-500 text-xs text-center">
        Photos are stored in Supabase Storage. Configure your bucket &quot;fishing-photos&quot; to enable uploads.
      </p>
    </div>
  )
}
