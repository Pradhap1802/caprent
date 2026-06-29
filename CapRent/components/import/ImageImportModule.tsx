'use client'

import React, { useState } from 'react'
import { DetectedAsset } from './ModuleReviewScreen'
import { IndustryKey } from '@/lib/taxonomy'
import ManualImageImport from './ManualImageImport'
import AIDetectionImport from './AIDetectionImport'
import DocumentOCRImport from './DocumentOCRImport'

interface ImageImportModuleProps {
  industry: IndustryKey
  sessionId: string
  onAssetsDetected: (assets: DetectedAsset[]) => void
}

type ImportMode = 'manual' | 'ai_detection' | 'document_ocr'

export default function ImageImportModule({ industry, sessionId, onAssetsDetected }: ImageImportModuleProps) {
  const [activeMode, setActiveMode] = useState<ImportMode>('manual')

  return (
    <div className="space-y-6">
      {/* Three Clear Mode Selection Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => setActiveMode('manual')}
          className={`p-5 rounded-2xl border text-left transition duration-300 relative overflow-hidden group ${
            activeMode === 'manual'
              ? 'bg-gradient-to-br from-blue-900/80 to-indigo-950/80 border-blue-500 shadow-xl shadow-blue-500/10 ring-2 ring-blue-500/50'
              : 'bg-gray-900/60 border-white/10 hover:border-white/20 hover:bg-gray-800/60'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-3xl">📷</span>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              activeMode === 'manual' ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400'
            }`}>
              Mode 1
            </span>
          </div>
          <h4 className="text-sm font-bold text-white mb-1 group-hover:text-blue-400 transition">
            Manual Image Upload / Capture
          </h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            AI-assisted voice form filling with optional speech recording for fast single/multi asset entry.
          </p>
        </button>

        <button
          onClick={() => setActiveMode('ai_detection')}
          className={`p-5 rounded-2xl border text-left transition duration-300 relative overflow-hidden group ${
            activeMode === 'ai_detection'
              ? 'bg-gradient-to-br from-emerald-900/80 to-teal-950/80 border-emerald-500 shadow-xl shadow-emerald-500/10 ring-2 ring-emerald-500/50'
              : 'bg-gray-900/60 border-white/10 hover:border-white/20 hover:bg-gray-800/60'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-3xl">🤖</span>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              activeMode === 'ai_detection' ? 'bg-emerald-500 text-white' : 'bg-white/10 text-gray-400'
            }`}>
              Mode 2
            </span>
          </div>
          <h4 className="text-sm font-bold text-white mb-1 group-hover:text-emerald-400 transition">
            AI Asset Detection
          </h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Automatically detect one or multiple assets in photos with mandatory industry classification.
          </p>
        </button>

        <button
          onClick={() => setActiveMode('document_ocr')}
          className={`p-5 rounded-2xl border text-left transition duration-300 relative overflow-hidden group ${
            activeMode === 'document_ocr'
              ? 'bg-gradient-to-br from-purple-900/80 to-indigo-950/80 border-purple-500 shadow-xl shadow-purple-500/10 ring-2 ring-purple-500/50'
              : 'bg-gray-900/60 border-white/10 hover:border-white/20 hover:bg-gray-800/60'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-3xl">📄</span>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              activeMode === 'document_ocr' ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-400'
            }`}>
              Mode 3
            </span>
          </div>
          <h4 className="text-sm font-bold text-white mb-1 group-hover:text-purple-400 transition">
            Document OCR Analysis
          </h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Analyze structured documents like jewellery order sheets and invoices using OCR and multimodal voice.
          </p>
        </button>
      </div>

      {/* Render Active Specialized Workflow Component */}
      <div className="transition-all duration-300">
        {activeMode === 'manual' && (
          <ManualImageImport industry={industry} sessionId={sessionId} onAssetsDetected={onAssetsDetected} />
        )}
        {activeMode === 'ai_detection' && (
          <AIDetectionImport industry={industry} sessionId={sessionId} onAssetsDetected={onAssetsDetected} />
        )}
        {activeMode === 'document_ocr' && (
          <DocumentOCRImport industry={industry} sessionId={sessionId} onAssetsDetected={onAssetsDetected} />
        )}
      </div>
    </div>
  )
}
