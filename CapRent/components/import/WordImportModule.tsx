'use client'

import React, { useState } from 'react'
import { DetectedAsset } from './ModuleReviewScreen'
import { IndustryKey } from '@/lib/taxonomy'

interface WordImportModuleProps {
  industry: IndustryKey
  sessionId: string
  onAssetsDetected: (assets: DetectedAsset[]) => void
}

export default function WordImportModule({ industry, sessionId, onAssetsDetected }: WordImportModuleProps) {
  const [file, setFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const handleProcessWord = async () => {
    if (!file) return
    setIsProcessing(true)

    try {
      const formData = new FormData()
      formData.append('document', file)
      formData.append('session_id', sessionId)
      formData.append('industry', industry)

      const res = await fetch('/api/parse-document', {
        method: 'POST',
        body: formData,
      })

      if (res.ok) {
        const data = await res.json()
        const items = Array.isArray(data) ? data : [data]
        const formatted: DetectedAsset[] = items.map((ast: any, idx: number) => ({
          id: `wrd_${Date.now()}_${idx}`,
          name: ast.name || `Word Item #${idx + 1}`,
          category: ast.category || 'Word Import',
          quantity: ast.quantity || 1,
          rental_price: ast.rental_price || 0,
          confidence: 85,
          industry: industry,
          custom_fields: ast.custom_fields || [],
        }))
        onAssetsDetected(formatted)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="bg-gray-900/60 p-6 rounded-2xl border border-white/10 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span>📝</span> Word Document Import Module
        </h3>
        <p className="text-xs text-gray-400">
          Upload DOCX files to parse unstructured inventory descriptions and convert them to structured records.
        </p>
      </div>

      <div className="border-2 border-dashed border-white/20 hover:border-blue-500/50 rounded-2xl p-8 text-center bg-white/5 transition duration-300">
        <input
          type="file"
          accept=".docx,.doc"
          id="word-input"
          className="hidden"
          onChange={(e) => e.target.files && setFile(e.target.files[0])}
        />
        <label htmlFor="word-input" className="cursor-pointer flex flex-col items-center">
          <span className="text-4xl mb-2">📄</span>
          <span className="text-sm font-semibold text-white">
            {file ? file.name : 'Select or Drag & Drop Word Document'}
          </span>
          <span className="text-xs text-gray-400 mt-1">Parses equipment listings & rental terms</span>
        </label>
      </div>

      {file && (
        <button
          onClick={handleProcessWord}
          disabled={isProcessing}
          className="w-full py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-50"
        >
          {isProcessing ? (
            <>
              <span className="animate-spin">🌀</span> Parsing Word Document...
            </>
          ) : (
            <>
              <span>⚡</span> Convert Word List to Structured Records
            </>
          )}
        </button>
      )}
    </div>
  )
}
