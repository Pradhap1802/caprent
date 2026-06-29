'use client'

import React, { useState, useRef } from 'react'
import { DetectedAsset } from './ModuleReviewScreen'
import { IndustryKey } from '@/lib/taxonomy'

interface VideoImportModuleProps {
  industry: IndustryKey
  sessionId: string
  onAssetsDetected: (assets: DetectedAsset[]) => void
}

export default function VideoImportModule({ industry, sessionId, onAssetsDetected }: VideoImportModuleProps) {
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progressText, setProgressText] = useState('')
  const [isLiveRecording, setIsLiveRecording] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const handleVideoSelect = (files: FileList | null) => {
    if (files && files[0]) {
      setVideoFile(files[0])
    }
  }

  const runVideoPipeline = async () => {
    if (!videoFile) return
    setIsProcessing(true)
    setProgressText('Extracting frames & processing tracking...')

    try {
      const formData = new FormData()
      formData.append('video', videoFile)
      formData.append('session_id', sessionId)
      formData.append('industry', industry)

      const res = await fetch('/api/upload-video', {
        method: 'POST',
        body: formData,
      })

      if (res.ok) {
        const data = await res.json()
        const detectedList = data.assets || []
        const formatted: DetectedAsset[] = detectedList.map((ast: any, idx: number) => ({
          id: ast.id || `vid_${Date.now()}_${idx}`,
          name: ast.name || 'Walkthrough Asset',
          category: ast.category || 'General',
          quantity: ast.quantity || 1,
          rental_price: ast.rental_price || 0,
          confidence: ast.confidence || 88,
          best_frame: ast.best_frame || '',
          industry: industry,
          transcript: ast.transcript || '',
          custom_fields: ast.custom_fields || [],
        }))
        onAssetsDetected(formatted)
      } else {
        alert('Video processing failed on server.')
      }
    } catch (err) {
      console.error(err)
      alert('Video pipeline error.')
    } finally {
      setIsProcessing(false)
      setProgressText('')
    }
  }

  return (
    <div className="bg-gray-900/60 p-6 rounded-2xl border border-white/10 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span>🎬</span> Video Inventory Walkthrough Module
        </h3>
        <p className="text-xs text-gray-400">
          Upload walkthrough video for automatic frame extraction, IoU object tracking & duplicate prevention.
        </p>
      </div>

      <div className="border-2 border-dashed border-white/20 hover:border-purple-500/50 rounded-2xl p-8 text-center bg-white/5 transition duration-300">
        <input
          type="file"
          accept="video/*"
          id="video-input"
          className="hidden"
          onChange={(e) => handleVideoSelect(e.target.files)}
        />
        <label htmlFor="video-input" className="cursor-pointer flex flex-col items-center">
          <span className="text-4xl mb-2">📹</span>
          <span className="text-sm font-semibold text-white">
            {videoFile ? videoFile.name : 'Select or Drag & Drop Walkthrough Video'}
          </span>
          <span className="text-xs text-gray-400 mt-1">Supports MP4, MOV, AVI</span>
        </label>
      </div>

      {videoFile && (
        <button
          onClick={runVideoPipeline}
          disabled={isProcessing}
          className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-50"
        >
          {isProcessing ? (
            <>
              <span className="animate-spin">🌀</span> {progressText || 'Processing Walkthrough...'}
            </>
          ) : (
            <>
              <span>⚡</span> Process Video & Generate Unique Asset Cards
            </>
          )}
        </button>
      )}
    </div>
  )
}
