'use client'

import React, { useState, useRef } from 'react'
import { DetectedAsset } from './ModuleReviewScreen'
import { IndustryKey } from '@/lib/taxonomy'

interface ManualImageImportProps {
  industry: IndustryKey
  sessionId: string
  onAssetsDetected: (assets: DetectedAsset[]) => void
}

export default function ManualImageImport({ industry, sessionId, onAssetsDetected }: ManualImageImportProps) {
  const [images, setImages] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [isCapturingCamera, setIsCapturingCamera] = useState(false)
  const [isRecordingVoice, setIsRecordingVoice] = useState(false)
  const [voiceTranscript, setVoiceTranscript] = useState('')
  const [isProcessingVoice, setIsProcessingVoice] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Asset Form State
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: 1,
    rental_price: 500,
    rental_unit: 'Day',
    color: '',
    brand: '',
    description: '',
    supplier: '',
    purchase_date: '',
    warranty: '',
    model: '',
    serial_number: '',
  })
  const [customAttributes, setCustomAttributes] = useState<Array<{ key: string; value: string }>>([])
  const [newAttrKey, setNewAttrKey] = useState('')
  const [newAttrVal, setNewAttrVal] = useState('')

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return
    const newFiles = Array.from(files)
    setImages((prev) => [...prev, ...newFiles])
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file))
    setPreviews((prev) => [...prev, ...newPreviews])

    // Auto prefill asset name if empty and file added
    if (!formData.name && newFiles.length > 0) {
      const cleanName = newFiles[0].name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ")
      setFormData(prev => ({ ...prev, name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1) }))
    }
  }

  const startCamera = async () => {
    try {
      setIsCapturingCamera(true)
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err) {
      alert('Camera access failed or permission denied.')
      setIsCapturingCamera(false)
    }
  }

  const capturePhoto = () => {
    if (!videoRef.current) return
    const canvas = document.createElement('canvas')
    canvas.width = videoRef.current.videoWidth || 1280
    canvas.height = videoRef.current.videoHeight || 720
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0)
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `manual_cam_${Date.now()}.jpg`, { type: 'image/jpeg' })
          handleFileSelect([file] as any)
          stopCamera()
        }
      }, 'image/jpeg')
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    setIsCapturingCamera(false)
  }

  // ── Voice Recording & AI Field Extraction ───────────────────────────────────
  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream)
      audioChunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        stream.getTracks().forEach(t => t.stop())
        await processVoiceAudio(audioBlob)
      }

      mediaRecorderRef.current.start()
      setIsRecordingVoice(true)
    } catch (err) {
      alert('Microphone access denied or unsupported.')
    }
  }

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecordingVoice) {
      mediaRecorderRef.current.stop()
      setIsRecordingVoice(false)
    }
  }

  const processVoiceAudio = async (audioBlob: Blob) => {
    setIsProcessingVoice(true)
    try {
      const fd = new FormData()
      fd.append('audio', audioBlob, 'voice_input.webm')
      if (sessionId) fd.append('session_id', sessionId)
      if (industry) fd.append('industry', industry)

      const res = await fetch('/api/transcribe-audio', {
        method: 'POST',
        body: fd,
      })

      if (res.ok) {
        const data = await res.json()
        const transcript = data.transcript || data.text || ''
        setVoiceTranscript(transcript)

        // If backend extracted fields
        if (data.extracted_fields || data.assets?.[0]) {
          const ext = data.extracted_fields || data.assets[0]
          setFormData(prev => ({
            ...prev,
            name: ext.name || prev.name,
            category: ext.category || prev.category,
            quantity: ext.quantity || prev.quantity,
            rental_price: ext.rental_price || prev.rental_price,
            rental_unit: ext.rental_unit || prev.rental_unit,
            color: ext.color || ext.colour || prev.color,
            brand: ext.brand || prev.brand,
            description: ext.description || prev.description,
            supplier: ext.supplier || prev.supplier,
            purchase_date: ext.purchase_date || prev.purchase_date,
            warranty: ext.warranty || prev.warranty,
            model: ext.model || prev.model,
            serial_number: ext.serial_number || prev.serial_number,
          }))

          if (Array.isArray(ext.custom_fields)) {
            setCustomAttributes(ext.custom_fields)
          }
        }
      }
    } catch (err) {
      console.error('Voice transcription failed:', err)
    } finally {
      setIsProcessingVoice(false)
    }
  }

  const addCustomAttribute = () => {
    if (!newAttrKey.trim() || !newAttrVal.trim()) return
    setCustomAttributes(prev => [...prev, { key: newAttrKey.trim(), value: newAttrVal.trim() }])
    setNewAttrKey('')
    setNewAttrVal('')
  }

  const removeCustomAttribute = (idx: number) => {
    setCustomAttributes(prev => prev.filter((_, i) => i !== idx))
  }

  const handleSaveAsset = async () => {
    if (!formData.name.trim()) {
      alert('Please provide an Asset Name.')
      return
    }
    setIsSaving(true)
    try {
      const newAsset: DetectedAsset = {
        id: `manual_${Date.now()}`,
        name: formData.name,
        category: formData.category || (industry === 'Jewellery' ? 'Neck Jewellery' : industry === 'Electronics' ? 'Computers' : 'Outfits'),
        quantity: Number(formData.quantity) || 1,
        rental_price: Number(formData.rental_price) || 0,
        confidence: 100, // Manual entries are 100% human-verified
        best_frame: previews[0] || '',
        industry: industry,
        custom_fields: [
          ...customAttributes,
          { key: 'Rental Unit', value: formData.rental_unit },
          { key: 'Color', value: formData.color },
          { key: 'Brand', value: formData.brand },
          { key: 'Supplier', value: formData.supplier },
          { key: 'Warranty', value: formData.warranty },
          { key: 'Model', value: formData.model },
          { key: 'Serial Number', value: formData.serial_number },
        ].filter(f => f.value && f.value.trim() !== ''),
      }

      onAssetsDetected([newAsset])

      // Reset form
      setImages([])
      setPreviews([])
      setFormData({
        name: '', category: '', quantity: 1, rental_price: 500, rental_unit: 'Day',
        color: '', brand: '', description: '', supplier: '', purchase_date: '',
        warranty: '', model: '', serial_number: ''
      })
      setCustomAttributes([])
      setVoiceTranscript('')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-gray-900/80 p-6 rounded-2xl border border-blue-500/20 shadow-2xl space-y-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-400 rounded-full text-xs font-bold uppercase tracking-wider">Mode 1</span>
            <h3 className="text-xl font-bold text-white">Manual Image Capture / Upload</h3>
          </div>
          <p className="text-xs text-gray-400 mt-1">Fast manual entry with AI-assisted voice form filling and photo uploads.</p>
        </div>
        <div className="flex gap-2">
          {!isCapturingCamera ? (
            <button
              onClick={startCamera}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg transition"
            >
              <span>📷</span> Open Camera
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg transition"
            >
              <span>✕</span> Close Camera
            </button>
          )}
        </div>
      </div>

      {/* Camera Viewfinder Modal */}
      {isCapturingCamera && (
        <div className="relative rounded-2xl overflow-hidden bg-black border border-blue-500/50 shadow-2xl">
          <video
            ref={(el) => {
              videoRef.current = el
              if (el && streamRef.current && el.srcObject !== streamRef.current) {
                el.srcObject = streamRef.current
              }
            }}
            autoPlay
            playsInline
            className="w-full h-64 object-cover"
          />
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
            <button
              onClick={capturePhoto}
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-full shadow-xl text-xs flex items-center gap-2 transition"
            >
              <span>📸</span> Capture Snapshot
            </button>
          </div>
        </div>
      )}

      {/* Upload Zone & Previews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files) handleFileSelect(e.dataTransfer.files) }}
            className="border-2 border-dashed border-white/20 hover:border-blue-400 rounded-2xl p-6 text-center bg-white/5 transition cursor-pointer flex flex-col items-center justify-center min-h-[160px]"
          >
            <input
              type="file"
              multiple
              accept="image/*"
              id="manual-image-input"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files)}
            />
            <label htmlFor="manual-image-input" className="cursor-pointer flex flex-col items-center">
              <span className="text-3xl mb-2">📸</span>
              <span className="text-xs font-semibold text-white">Click or Drop Photos Here</span>
              <span className="text-[10px] text-gray-400 mt-1">JPG, PNG, WEBP (Multiple allowed)</span>
            </label>
          </div>

          {previews.length > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-gray-400">
                <span>Captured Photos ({previews.length})</span>
                <button onClick={() => { setImages([]); setPreviews([]) }} className="text-rose-400 hover:underline text-[10px]">Clear</button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {previews.map((src, idx) => (
                  <div key={idx} className="relative h-16 rounded-lg overflow-hidden border border-white/10 shadow">
                    <img src={src} alt="preview" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Voice Assistant Box */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 to-blue-950/40 border border-indigo-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-sm">🎙️</span>
                <span className="text-xs font-bold text-indigo-300">AI Voice Form Assistant</span>
              </div>
              {!isRecordingVoice ? (
                <button
                  onClick={startVoiceRecording}
                  disabled={isProcessingVoice}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[11px] font-semibold flex items-center gap-1 shadow transition disabled:opacity-50"
                >
                  <span>🎤</span> Record Voice
                </button>
              ) : (
                <button
                  onClick={stopVoiceRecording}
                  className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[11px] font-semibold animate-pulse flex items-center gap-1 shadow transition"
                >
                  <span>⏹</span> Stop & Extract
                </button>
              )}
            </div>

            {isProcessingVoice && (
              <div className="text-[11px] text-indigo-300 animate-pulse flex items-center gap-2">
                <span>🌀</span> Extracting fields from spoken audio...
              </div>
            )}

            {voiceTranscript && (
              <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 text-[11px] text-gray-300 space-y-1">
                <div className="font-semibold text-indigo-400 text-[10px] uppercase">Transcript:</div>
                <p className="italic text-gray-300">"{voiceTranscript}"</p>
              </div>
            )}
          </div>
        </div>

        {/* Form Fields Section */}
        <div className="md:col-span-2 space-y-4 bg-white/5 p-5 rounded-2xl border border-white/5">
          <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider border-b border-white/10 pb-2">Asset Attribute Details</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Asset Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Diamond Bridal Necklace"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Category</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="e.g. Neck Jewellery"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Quantity</label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Rental Price & Unit</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={formData.rental_price}
                  onChange={(e) => setFormData({ ...formData, rental_price: parseFloat(e.target.value) || 0 })}
                  className="w-2/3 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
                <select
                  value={formData.rental_unit}
                  onChange={(e) => setFormData({ ...formData, rental_unit: e.target.value })}
                  className="w-1/3 bg-black/50 border border-white/10 rounded-lg px-2 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Hour">Hour</option>
                  <option value="Day">Day</option>
                  <option value="Week">Week</option>
                  <option value="Month">Month</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Colour</label>
              <input
                type="text"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                placeholder="e.g. Gold / Silver"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Brand</label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                placeholder="e.g. Royal Heritage"
                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Model / Serial No.</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  placeholder="Model"
                  className="w-1/2 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  value={formData.serial_number}
                  onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })}
                  placeholder="Serial #"
                  className="w-1/2 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Supplier / Warranty</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  placeholder="Supplier"
                  className="w-1/2 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  value={formData.warranty}
                  onChange={(e) => setFormData({ ...formData, warranty: e.target.value })}
                  placeholder="Warranty (e.g. 1 Year)"
                  className="w-1/2 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Custom Attributes */}
          <div className="pt-2 border-t border-white/5 space-y-2">
            <label className="block text-[11px] font-medium text-indigo-300">Dynamic Custom Attributes</label>
            {customAttributes.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {customAttributes.map((attr, i) => (
                  <span key={i} className="px-2.5 py-1 bg-indigo-500/20 border border-indigo-500/30 text-indigo-200 rounded-lg text-[11px] flex items-center gap-1.5">
                    <strong>{attr.key}:</strong> {attr.value}
                    <button onClick={() => removeCustomAttribute(i)} className="text-rose-400 hover:text-rose-300 ml-1">✕</button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Attribute Name (e.g. Purity)"
                value={newAttrKey}
                onChange={(e) => setNewAttrKey(e.target.value)}
                className="w-1/2 bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="Value (e.g. 22K Gold)"
                value={newAttrVal}
                onChange={(e) => setNewAttrVal(e.target.value)}
                className="w-1/2 bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={addCustomAttribute}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold"
              >
                + Add
              </button>
            </div>
          </div>

          <button
            onClick={handleSaveAsset}
            disabled={isSaving}
            className="w-full py-3 mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition"
          >
            <span>💾</span> Save & Create Asset Record
          </button>
        </div>
      </div>
    </div>
  )
}
