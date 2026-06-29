'use client'

import React, { useState } from 'react'
import { DetectedAsset } from './ModuleReviewScreen'
import { IndustryKey } from '@/lib/taxonomy'

interface PdfImportModuleProps {
  industry: IndustryKey
  sessionId: string
  onAssetsDetected: (assets: DetectedAsset[]) => void
}

export default function PdfImportModule({ industry, sessionId, onAssetsDetected }: PdfImportModuleProps) {
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const handleProcessPdf = async () => {
    if (!pdfFile) return
    setIsProcessing(true)

    try {
      const formData = new FormData()
      formData.append('document', pdfFile)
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
          id: `pdf_${Date.now()}_${idx}`,
          name: ast.name || `Extracted Item #${idx + 1}`,
          category: ast.category || 'Document Import',
          quantity: ast.quantity || 1,
          rental_price: ast.rental_price || 0,
          confidence: 88,
          industry: industry,
          custom_fields: ast.custom_fields || [
            { key: 'Source Document', value: pdfFile.name }
          ],
        }))
        onAssetsDetected(formatted)
      } else {
        alert('Failed to parse PDF document.')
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
          <span>📄</span> PDF Inventory Document Import
        </h3>
        <p className="text-xs text-gray-400">
          Upload PDF rental agreements, invoices, or inventory specification documents to extract tables, items, and pricing.
        </p>
      </div>

      <div className="border-2 border-dashed border-white/20 hover:border-blue-500/50 rounded-2xl p-8 text-center bg-white/5 transition duration-300">
        <input
          type="file"
          accept=".pdf"
          id="pdf-input"
          className="hidden"
          onChange={(e) => e.target.files && setPdfFile(e.target.files[0])}
        />
        <label htmlFor="pdf-input" className="cursor-pointer flex flex-col items-center">
          <span className="text-4xl mb-2">📑</span>
          <span className="text-sm font-semibold text-white">
            {pdfFile ? pdfFile.name : 'Select or Drag & Drop PDF Document'}
          </span>
          <span className="text-xs text-gray-400 mt-1">Extracts invoice tables, equipment lists, and rental rates</span>
        </label>
      </div>

      {pdfFile && (
        <button
          onClick={handleProcessPdf}
          disabled={isProcessing}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-50"
        >
          {isProcessing ? (
            <>
              <span className="animate-spin">🌀</span> Extracting Tables & Text...
            </>
          ) : (
            <>
              <span>⚡</span> Extract Asset Cards from PDF
            </>
          )}
        </button>
      )}
    </div>
  )
}
