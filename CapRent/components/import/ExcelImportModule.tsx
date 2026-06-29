'use client'

import React, { useState } from 'react'
import { DetectedAsset } from './ModuleReviewScreen'
import { IndustryKey } from '@/lib/taxonomy'

interface ExcelImportModuleProps {
  industry: IndustryKey
  sessionId: string
  onAssetsDetected: (assets: DetectedAsset[]) => void
}

export default function ExcelImportModule({ industry, sessionId, onAssetsDetected }: ExcelImportModuleProps) {
  const [file, setFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [validationIssues, setValidationIssues] = useState<string[]>([])
  const [previewRows, setPreviewRows] = useState<any[]>([])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return
    const selected = e.target.files[0]
    setFile(selected)
    setValidationIssues([])

    // Trigger preview & validation
    const formData = new FormData()
    formData.append('spreadsheet', selected)
    formData.append('session_id', sessionId)
    formData.append('industry', industry)

    try {
      const res = await fetch('/api/parse-spreadsheet', {
        method: 'POST',
        body: formData,
      })
      if (res.ok) {
        const data = await res.json()
        setPreviewRows(data || [])
        
        // Run validation checks
        const issues: string[] = []
        const namesSeen = new Set<string>()
        data.forEach((row: any, idx: number) => {
          if (!row.name) issues.push(`Row ${idx + 1}: Missing asset name.`)
          if (row.rental_price === undefined || row.rental_price < 0) {
            issues.push(`Row ${idx + 1}: Invalid or negative rental price (${row.rental_price}).`)
          }
          if (row.name) {
            if (namesSeen.has(row.name.toLowerCase())) {
              issues.push(`Row ${idx + 1}: Potential duplicate asset "${row.name}".`)
            }
            namesSeen.add(row.name.toLowerCase())
          }
        })
        setValidationIssues(issues)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const importSpreadsheet = () => {
    if (previewRows.length === 0) return
    setIsProcessing(true)

    const assets: DetectedAsset[] = previewRows.map((row: any, idx: number) => ({
      id: `xls_${Date.now()}_${idx}`,
      name: row.name || `Bulk Asset #${idx + 1}`,
      category: row.category || 'Bulk Import',
      quantity: row.quantity || 1,
      rental_price: row.rental_price || 0,
      confidence: 100,
      industry: industry,
      custom_fields: row.custom_fields || [
        { key: 'Row Index', value: `${idx + 1}` }
      ],
    }))

    onAssetsDetected(assets)
    setIsProcessing(false)
  }

  return (
    <div className="bg-gray-900/60 p-6 rounded-2xl border border-white/10 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span>📊</span> Excel / CSV Bulk Import Module
        </h3>
        <p className="text-xs text-gray-400">
          Upload spreadsheets for automated column mapping, missing field validation, and duplicate checking.
        </p>
      </div>

      <div className="border-2 border-dashed border-white/20 hover:border-emerald-500/50 rounded-2xl p-8 text-center bg-white/5 transition duration-300">
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          id="excel-input"
          className="hidden"
          onChange={handleFileChange}
        />
        <label htmlFor="excel-input" className="cursor-pointer flex flex-col items-center">
          <span className="text-4xl mb-2">📈</span>
          <span className="text-sm font-semibold text-white">
            {file ? file.name : 'Select or Drag & Drop Excel / CSV Sheet'}
          </span>
          <span className="text-xs text-gray-400 mt-1">Automatic column mapping & pre-import validation</span>
        </label>
      </div>

      {/* Validation Panel */}
      {validationIssues.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl space-y-2">
          <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1">
            <span>⚠️</span> Pre-Import Validation Warnings ({validationIssues.length})
          </h4>
          <ul className="text-[11px] text-amber-200/80 space-y-1 max-h-28 overflow-y-auto pl-4 list-disc">
            {validationIssues.map((issue, idx) => (
              <li key={idx}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Preview Table */}
      {previewRows.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-300">Parsed Spreadsheet Records ({previewRows.length})</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10 max-h-60">
            <table className="w-full text-left text-xs text-gray-300">
              <thead className="bg-white/10 text-white uppercase text-[10px]">
                <tr>
                  <th className="p-2.5">#</th>
                  <th className="p-2.5">Asset Name</th>
                  <th className="p-2.5">Category</th>
                  <th className="p-2.5">Qty</th>
                  <th className="p-2.5">Rate (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-black/20">
                {previewRows.slice(0, 10).map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/5">
                    <td className="p-2.5 font-mono text-gray-500">{idx + 1}</td>
                    <td className="p-2.5 font-semibold text-white">{row.name || '—'}</td>
                    <td className="p-2.5">{row.category || '—'}</td>
                    <td className="p-2.5">{row.quantity || 1}</td>
                    <td className="p-2.5 text-emerald-400">₹{row.rental_price || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            onClick={importSpreadsheet}
            disabled={isProcessing}
            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            <span>📥</span> Import All ({previewRows.length}) Validated Records
          </button>
        </div>
      )}
    </div>
  )
}
