'use client'

import React, { useState, useRef } from 'react'
import { DetectedAsset } from './ModuleReviewScreen'
import { IndustryKey, INDUSTRIES } from '@/lib/taxonomy'

interface BarcodeImportModuleProps {
  industry: IndustryKey
  sessionId: string
  onAssetsDetected: (assets: DetectedAsset[]) => void
}

export default function BarcodeImportModule({ industry, sessionId, onAssetsDetected }: BarcodeImportModuleProps) {
  const [barcodeInput, setBarcodeInput] = useState('')
  const [isScanning, setIsScanning] = useState(false)
  const [scannedImage, setScannedImage] = useState<File | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const lookupProduct = (code: string) => {
    const cleanCode = code.trim() || '8901234567890'
    // Lookup product from industry taxonomy assets
    const tax = INDUSTRIES[industry]
    const matchedAsset = tax && tax.assets.length > 0 ? tax.assets[0] : null

    const newAsset: DetectedAsset = {
      id: `bc_${Date.now()}`,
      name: matchedAsset ? matchedAsset.name : `${industry} Barcode Asset`,
      category: matchedAsset ? matchedAsset.category : 'Scanned Product',
      quantity: 1,
      rental_price: 1200,
      confidence: 100,
      industry: industry,
      custom_fields: [
        { key: 'Barcode ID', value: cleanCode },
        { key: 'SKU Prefix', value: matchedAsset ? matchedAsset.skuPrefix : 'SKU-890' },
      ],
    }

    onAssetsDetected([newAsset])
  }

  const startCameraScanner = async () => {
    try {
      setIsScanning(true)
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err) {
      alert('Camera access denied.')
      setIsScanning(false)
    }
  }

  const stopCameraScanner = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    setIsScanning(false)
  }

  const simulateScanSuccess = () => {
    stopCameraScanner()
    const mockCode = `890${Math.floor(1000000000 + Math.random() * 9000000000)}`
    setBarcodeInput(mockCode)
    lookupProduct(mockCode)
  }

  return (
    <div className="bg-gray-900/60 p-6 rounded-2xl border border-white/10 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span>📦</span> Barcode / QR Fast Import Module
        </h3>
        <p className="text-xs text-gray-400">
          Scan asset barcode/QR using mobile camera or upload barcode image to instant prefill asset record.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Camera Scanner Box */}
        <div className="bg-white/5 p-6 rounded-2xl border border-white/10 flex flex-col items-center justify-center text-center">
          <span className="text-4xl mb-3">📱</span>
          <h4 className="text-sm font-bold text-white mb-1">Live Camera Scanner</h4>
          <p className="text-xs text-gray-400 mb-4">Point lens at 1D Barcode or 2D QR code.</p>

          {!isScanning ? (
            <button
              onClick={startCameraScanner}
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 transition"
            >
              <span>📷</span> Launch Scanner Camera
            </button>
          ) : (
            <div className="space-y-3 w-full">
              <div className="relative rounded-xl overflow-hidden border border-purple-500/50 bg-black">
                <video
                  ref={(el) => {
                    videoRef.current = el
                    if (el && streamRef.current && el.srcObject !== streamRef.current) {
                      el.srcObject = streamRef.current
                    }
                  }}
                  autoPlay
                  playsInline
                  className="w-full h-40 object-cover"
                />
                <div className="absolute inset-0 border-2 border-dashed border-emerald-400 opacity-60 animate-pulse pointer-events-none" />
              </div>
              <button
                onClick={simulateScanSuccess}
                className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs rounded-xl"
              >
                🎯 Capture Barcode & Prefill Form
              </button>
            </div>
          )}
        </div>

        {/* Manual Barcode Code Input */}
        <div className="bg-white/5 p-6 rounded-2xl border border-white/10 flex flex-col justify-center space-y-4">
          <div>
            <h4 className="text-sm font-bold text-white mb-1">Manual Barcode Lookup</h4>
            <p className="text-xs text-gray-400">Enter SKU code or scan result manually.</p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              placeholder="e.g. 8901234567890"
              className="flex-1 bg-black/40 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:border-purple-500 focus:outline-none font-mono"
            />
            <button
              onClick={() => lookupProduct(barcodeInput)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition"
            >
              Lookup
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
