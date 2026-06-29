'use client'

import { useState, useRef, useEffect, useCallback, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  INDUSTRY_LIST, INDUSTRIES, buildProductSynonyms,
  getIndustryCategories, type IndustryKey
} from '@/lib/taxonomy'

import IndustrySelector from '@/components/import/IndustrySelector'
import ImageImportModule from '@/components/import/ImageImportModule'
import VideoImportModule from '@/components/import/VideoImportModule'
import AudioImportModule from '@/components/import/AudioImportModule'
import PdfImportModule from '@/components/import/PdfImportModule'
import ExcelImportModule from '@/components/import/ExcelImportModule'
import WordImportModule from '@/components/import/WordImportModule'
import BarcodeImportModule from '@/components/import/BarcodeImportModule'
import ModuleReviewScreen, { DetectedAsset } from '@/components/import/ModuleReviewScreen'

// ── Types ─────────────────────────────────────────────────────────────────────
interface CustomField { key: string; value: string }

interface RentalPrice {
  price: number
  currency: 'INR'
  billing_unit: 'hour' | 'day' | 'week' | 'month'
}

interface Asset {
  id?: string
  session_id?: string
  name: string
  category: string | null
  quantity: number
  rental_price: number
  rental_price_structured?: RentalPrice | null
  purity: string | null
  weight: string | null
  condition: string
  description: string | null
  color: string | null
  material: string | null
  sku: string | null
  best_frame: string
  crop_frame: string | null
  bounding_box: string | null
  speech_timestamp: number | null
  transcript_context: string | null
  confidence: number
  status: string
  missing_fields: string[]
  custom_fields: CustomField[]
  industry?: string | null
  billing_unit?: string | null
  currency?: string | null
}

// ── Live 4-field capture flow (only these 4 during recording) ─────────────────
interface LiveFieldSpec {
  key: 'name' | 'category' | 'quantity' | 'rental_price'
  label: string
  prompt: string
  autoFromCamera: boolean
}

const LIVE_FIELDS: LiveFieldSpec[] = [
  { key: 'name',         label: 'Asset Name',   prompt: '',                                                                  autoFromCamera: true  },
  { key: 'category',     label: 'Category',     prompt: 'What category does this belong to?',                               autoFromCamera: false },
  { key: 'quantity',     label: 'Quantity',     prompt: 'How many items?',                                                   autoFromCamera: false },
  { key: 'rental_price', label: 'Rental Price', prompt: 'What is the rental price? (e.g. 500 rupees per day)',             autoFromCamera: false },
]

// ── Upload queue types ─────────────────────────────────────────────────────────
type UploadFileType = 'image' | 'pdf' | 'excel' | 'word' | 'audio' | 'video' | 'url' | 'barcode'
type UploadStatus = 'queued' | 'uploading' | 'processing' | 'success' | 'failed'

interface UploadQueueItem {
  id: string
  file: File | null
  url: string
  type: UploadFileType
  status: UploadStatus
  progress: number
  previewUrl: string | null
  error: string | null
  result: Asset[] | null
}

// ── Chat message type ──────────────────────────────────────────────────────────
interface ChatMsg { role: 'ai' | 'user'; text: string; timestamp: number }

// ── Number helpers ────────────────────────────────────────────────────────────
const NUMBER_WORDS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
  sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  'twenty five': 25, 'twenty-five': 25, thirty: 30, forty: 40,
  'forty eight': 48, 'forty-eight': 48, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90, hundred: 100,
  'one hundred': 100, 'two hundred': 200, 'five hundred': 500,
  thousand: 1000, 'one thousand': 1000,
}

function parseNumber(text: string): number | null {
  text = text.trim().toLowerCase()
  const m = text.match(/\b(\d[\d,]*)\b/)
  if (m) return parseInt(m[1].replace(/,/g, ''))
  for (const [phrase, val] of Object.entries(NUMBER_WORDS).sort((a, b) => b[0].length - a[0].length)) {
    if (text.includes(phrase)) return val
  }
  return null
}

function parseRentalPrice(text: string): RentalPrice | null {
  const lower = text.toLowerCase()

  const billingUnit: RentalPrice['billing_unit'] =
    /per hour|hourly|an hour|\/hour|\/hr/.test(lower) ? 'hour' :
    /per week|weekly|a week|\/week/.test(lower)        ? 'week' :
    /per month|monthly|a month|\/month/.test(lower)    ? 'month' : 'day'

  // Extract number
  const m = lower.match(/(?:rs\.?|rupees?|inr|₹)?\s*(\d[\d,]*)\s*(?:rs\.?|rupees?|inr)?/i)
  if (m) {
    return { price: parseInt(m[1].replace(/,/g, '')), currency: 'INR', billing_unit: billingUnit }
  }
  const n = parseNumber(text)
  if (n && n > 0) return { price: n, currency: 'INR', billing_unit: billingUnit }
  return null
}

// ── Color constants ───────────────────────────────────────────────────────────
const C = { pink: '#dd0985', purple: '#7c277d', blue: '#4a94d0', deep: '#3953a3', dark: '#060412' }

// ── File type detector ────────────────────────────────────────────────────────
function detectFileType(file: File): UploadFileType {
  const ext = file.name.split('.').pop()?.toLowerCase() || ''
  const name = file.name.toLowerCase()
  if (['jpg','jpeg','png','webp','heic','gif','bmp','tiff'].includes(ext)) {
    if (name.includes('barcode') || name.includes('qr')) return 'barcode'
    return 'image'
  }
  if (ext === 'pdf') return 'pdf'
  if (['xlsx','xls','csv'].includes(ext)) return 'excel'
  if (['docx','doc'].includes(ext)) return 'word'
  if (['mp3','wav','m4a','ogg','aac','flac'].includes(ext)) return 'audio'
  if (['mp4','mov','avi','mkv','webm','m4v'].includes(ext)) return 'video'
  return 'image'
}

function fileTypeIcon(type: UploadFileType): string {
  const map: Record<UploadFileType, string> = {
    image: '🖼', pdf: '📄', excel: '📊', word: '📝',
    audio: '🎵', video: '🎬', url: '🔗', barcode: '📦',
  }
  return map[type]
}

function fileTypeBg(type: UploadFileType): string {
  const map: Record<UploadFileType, string> = {
    image: 'rgba(74,148,208,0.1)', pdf: 'rgba(220,38,38,0.1)', excel: 'rgba(22,163,74,0.1)',
    word: 'rgba(59,130,246,0.1)', audio: 'rgba(168,85,247,0.1)', video: 'rgba(221,9,133,0.1)',
    url: 'rgba(124,39,125,0.1)', barcode: 'rgba(245,158,11,0.1)',
  }
  return map[type]
}

// ── Asset image URL helpers ───────────────────────────────────────────────────
function getAssetImageUrl(asset: Asset): string {
  if (asset.crop_frame) return `/static/crops/${asset.crop_frame}`
  if (asset.best_frame) return `/static/frames/${asset.best_frame}`
  return ''
}

function getFullFrameUrl(asset: Asset): string {
  if (asset.best_frame) return `/static/frames/${asset.best_frame}`
  return ''
}

// ── Blank draft ───────────────────────────────────────────────────────────────
const blankDraft = (): Partial<Asset> => ({
  name: '', category: null, quantity: 0, rental_price: 0,
  rental_price_structured: null,
  purity: null, weight: null, condition: 'Good', description: null,
  color: null, material: null, sku: null, best_frame: '',
  crop_frame: null, bounding_box: null, speech_timestamp: null,
  transcript_context: null, confidence: 90, status: 'Pending',
  missing_fields: [], custom_fields: [],
})

// ═══════════════════════════════════════════════════════════════════════════════
// Industry Selection Gate
// ═══════════════════════════════════════════════════════════════════════════════
function IndustrySelectionGate({
  onSelect,
}: {
  onSelect: (industry: IndustryKey) => void
}) {
  const [hovered, setHovered] = useState<IndustryKey | null>(null)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[300] flex flex-col items-center justify-center p-4 overflow-y-auto"
      style={{
        background: 'linear-gradient(135deg, #060412 0%, #130926 50%, #060412 100%)',
      }}
    >
      {/* Ambient glow orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{ background: C.pink }} />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-15"
          style={{ background: C.purple }} />
        <div className="absolute top-1/2 left-1/2 w-72 h-72 rounded-full blur-3xl opacity-10 -translate-x-1/2 -translate-y-1/2"
          style={{ background: C.blue }} />
      </div>

      <div className="relative w-full max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-5 text-[10px] font-bold uppercase tracking-widest"
            style={{ background: 'rgba(221,9,133,0.15)', border: '1px solid rgba(221,9,133,0.3)', color: C.pink }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            Step 1 of 1 — Required
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-3">
            Choose Your Industry
          </h1>
          <p className="text-white/50 text-base max-w-md mx-auto leading-relaxed">
            The AI will only detect assets from your selected industry for higher accuracy.
          </p>
        </motion.div>

        {/* Industry cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {INDUSTRY_LIST.map((industry, idx) => (
            <motion.button
              key={industry.key}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 + idx * 0.1, type: 'spring', stiffness: 260, damping: 22 }}
              whileHover={{ scale: 1.03, y: -4 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(industry.key)}
              onMouseEnter={() => setHovered(industry.key)}
              onMouseLeave={() => setHovered(null)}
              className="relative text-left p-7 rounded-3xl transition-all duration-300 overflow-hidden group"
              style={{
                background: hovered === industry.key
                  ? 'rgba(255,255,255,0.1)'
                  : 'rgba(255,255,255,0.05)',
                border: `1px solid ${hovered === industry.key ? 'rgba(221,9,133,0.5)' : 'rgba(255,255,255,0.1)'}`,
                boxShadow: hovered === industry.key
                  ? '0 20px 60px rgba(221,9,133,0.25), inset 0 1px 0 rgba(255,255,255,0.1)'
                  : '0 8px 24px rgba(0,0,0,0.3)',
              }}
            >
              {/* Gradient glow on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                style={{ background: 'linear-gradient(135deg, rgba(221,9,133,0.08) 0%, rgba(124,39,125,0.08) 100%)' }}
              />

              {/* Emoji icon */}
              <div className="text-5xl mb-5">{industry.emoji}</div>

              {/* Label */}
              <h2 className="text-xl font-extrabold text-white mb-1.5">{industry.label}</h2>
              <p className="text-white/45 text-xs mb-5 leading-relaxed">{industry.tagline}</p>

              {/* Preview items */}
              <div className="flex flex-wrap gap-1.5">
                {industry.previewItems.map(item => (
                  <span key={item}
                    className="px-2.5 py-1 rounded-full text-[10px] font-semibold"
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: 'rgba(255,255,255,0.65)',
                    }}>
                    {item}
                  </span>
                ))}
              </div>

              {/* Select badge */}
              <div className="mt-5 flex items-center gap-2">
                <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/30 group-hover:text-pink-400 transition-colors">
                  Select →
                </span>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Footer note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-white/25 text-xs mt-8"
        >
          You can change the industry between recording sessions
        </motion.p>
      </div>
    </motion.div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// Review Modal
// ═══════════════════════════════════════════════════════════════════════════════
function ReviewModal({
  assets,
  industry,
  onSave,
  onContinue,
}: {
  assets: Asset[]
  industry: IndustryKey
  onSave: (updated: Asset[]) => void
  onContinue: () => void
}) {
  const [edited, setEdited] = useState<Asset[]>(assets)
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null)
  const [selectedForBulk, setSelectedForBulk] = useState<Set<number>>(new Set())

  const update = (idx: number, patch: Partial<Asset>) => {
    setEdited(prev => prev.map((a, i) => i === idx ? { ...a, ...patch } : a))
  }

  const removeAsset = (idx: number) => {
    setEdited(prev => prev.filter((_, i) => i !== idx))
  }

  const addCustomField = (idx: number) => {
    const key = prompt("Enter custom field name (e.g., Warranty, Voltage, Serial No):")
    if (!key) return
    const val = prompt(`Enter value for ${key}:`) || ""
    const current = edited[idx].custom_fields || []
    update(idx, { custom_fields: [...current, { key, value: val }] })
  }

  const removeCustomField = (idx: number, cfIdx: number) => {
    const current = edited[idx].custom_fields || []
    update(idx, { custom_fields: current.filter((_, i) => i !== cfIdx) })
  }

  const handleBulkApprove = () => {
    setEdited(prev => prev.map(a => ({ ...a, status: 'Approved', missing_fields: [] })))
  }

  const getConfBadge = (conf: number = 90) => {
    if (conf >= 80) return { bg: '#dcfce7', color: '#15803d', border: '#bbf7d0', text: `${Math.round(conf)}% High` }
    if (conf >= 60) return { bg: '#fef3c7', color: '#b45309', border: '#fde68a', text: `${Math.round(conf)}% Med` }
    return { bg: '#fee2e2', color: '#b91c1c', border: '#fca5a5', text: `${Math.round(conf)}% Low` }
  }

  return (
    <motion.div
      initial={{ y: '100%', opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: '100%', opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 32 }}
      className="fixed inset-0 z-[250] flex flex-col"
      style={{ background: '#f2f2f7' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b bg-white"
        style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
        <div>
          <h2 className="text-base font-extrabold tracking-tight flex items-center gap-2">
            Review Captured Assets
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-purple-100 text-purple-700 font-bold">
              {edited.length} Items
            </span>
          </h2>
          <p className="text-[10px] text-gray-400 mt-0.5">{INDUSTRIES[industry].emoji} Industry: {industry}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleBulkApprove}
            className="px-3 py-2 rounded-full bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 text-xs font-bold transition-all">
            ✓ Approve All
          </button>
          <button onClick={onContinue}
            className="px-4 py-2 rounded-full border text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all"
            style={{ borderColor: 'rgba(0,0,0,0.12)' }}>
            ← Continue Recording
          </button>
          <button onClick={() => onSave(edited)}
            className="px-5 py-2 rounded-full text-white text-xs font-extrabold shadow-md hover:opacity-90 transition-all"
            style={{ background: `linear-gradient(135deg, ${C.pink}, ${C.purple})` }}>
            ✓ Save All ({edited.length}) →
          </button>
        </div>
      </div>

      {/* Asset list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {edited.map((asset, idx) => {
          const imgUrl = getAssetImageUrl(asset)
          const isExp = expandedIdx === idx
          const confBadge = getConfBadge(asset.confidence)

          return (
            <motion.div key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm"
              style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
              <div className="flex gap-3 p-4">
                {/* Image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 relative">
                  {imgUrl ? (
                    <img src={imgUrl} alt={asset.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">
                      {INDUSTRIES[industry].emoji}
                    </div>
                  )}
                  <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[8px] font-extrabold border shadow-xs"
                    style={{ background: confBadge.bg, color: confBadge.color, borderColor: confBadge.border }}>
                    {confBadge.text}
                  </span>
                </div>

                {/* Core 4 fields */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input value={asset.name}
                      onChange={e => update(idx, { name: e.target.value })}
                      className="flex-1 font-extrabold text-sm bg-transparent border-b outline-none focus:border-pink-400 pb-0.5 transition-colors"
                      style={{ borderColor: 'rgba(0,0,0,0.08)' }}
                      placeholder="Asset Name" />
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      asset.status === 'Approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {asset.status || 'Pending'}
                    </span>
                    <button onClick={() => removeAsset(idx)}
                      className="p-1 hover:bg-red-50 rounded-lg text-red-500 transition-colors" title="Delete Asset">
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {/* Category */}
                    <div>
                      <label className="text-[8px] uppercase tracking-wider text-gray-400 font-bold">Category</label>
                      <input value={asset.category || ''}
                        onChange={e => update(idx, { category: e.target.value })}
                        className="w-full rounded border bg-gray-50 p-1 text-xs outline-none focus:border-purple-400"
                        style={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                    </div>
                    {/* Quantity */}
                    <div>
                      <label className="text-[8px] uppercase tracking-wider text-gray-400 font-bold">Quantity</label>
                      <input type="number" value={asset.quantity || ''}
                        onChange={e => update(idx, { quantity: parseInt(e.target.value) || 0 })}
                        className="w-full rounded border bg-gray-50 p-1 text-xs outline-none focus:border-purple-400"
                        style={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                    </div>
                    {/* Rental Price */}
                    <div>
                      <label className="text-[8px] uppercase tracking-wider text-gray-400 font-bold">Price ₹/day</label>
                      <input type="number" value={asset.rental_price || ''}
                        onChange={e => update(idx, { rental_price: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded border bg-gray-50 p-1 text-xs outline-none focus:border-purple-400"
                        style={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Custom Fields Chips */}
              {((asset.custom_fields && asset.custom_fields.length > 0) || isExp) && (
                <div className="px-4 pb-2 flex flex-wrap gap-1.5 items-center">
                  <span className="text-[9px] font-bold text-gray-400 uppercase mr-1">Custom Fields:</span>
                  {(asset.custom_fields || []).map((cf, cfIdx) => (
                    <span key={cfIdx} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] bg-purple-50 text-purple-700 border border-purple-200">
                      <span className="font-bold">{cf.key}:</span> {cf.value}
                      <button onClick={() => removeCustomField(idx, cfIdx)} className="hover:text-red-500 ml-1">×</button>
                    </span>
                  ))}
                  <button onClick={() => addCustomField(idx)} className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 hover:bg-gray-200 text-gray-600 border border-gray-200 transition-colors">
                    + Add Field
                  </button>
                </div>
              )}

              {/* Advanced fields toggle */}
              <div className="border-t border-gray-50">
                <button onClick={() => setExpandedIdx(isExp ? null : idx)}
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-gray-50 text-left transition-colors">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Advanced Fields & Specifications</span>
                  <svg viewBox="0 0 24 24" className={`w-3 h-3 text-gray-300 transition-transform ${isExp ? 'rotate-180' : ''}`}
                    fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                <AnimatePresence>
                  {isExp && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden">
                      <div className="grid grid-cols-2 gap-2 px-4 pb-4 text-xs">
                        {[
                          { label: 'Material', key: 'material' }, { label: 'Color', key: 'color' },
                          { label: 'Condition', key: 'condition' }, { label: 'SKU', key: 'sku' },
                        ].map(f => (
                          <div key={f.key}>
                            <label className="text-[8px] uppercase tracking-wider text-gray-400 font-bold">{f.label}</label>
                            <input value={(asset as any)[f.key] || ''}
                              onChange={e => update(idx, { [f.key]: e.target.value })}
                              className="w-full rounded border bg-gray-50 p-1 text-xs outline-none focus:border-purple-400"
                              style={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                          </div>
                        ))}
                        <div className="col-span-2">
                          <label className="text-[8px] uppercase tracking-wider text-gray-400 font-bold">Description / Voice Transcript</label>
                          <textarea value={asset.description || ''}
                            onChange={e => update(idx, { description: e.target.value })}
                            className="w-full rounded border bg-gray-50 p-1.5 text-xs outline-none focus:border-purple-400 resize-none h-14"
                            style={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}


// ═══════════════════════════════════════════════════════════════════════════════
// Upload Queue Component
// ═══════════════════════════════════════════════════════════════════════════════
function UploadQueuePanel({
  queue, industry, sessionId, geminiKey,
  onItemsProcessed,
  onAssetsChanged,
}: {
  queue: UploadQueueItem[]
  industry: IndustryKey
  sessionId: string
  geminiKey: string
  onItemsProcessed: (items: UploadQueueItem[]) => void
  onAssetsChanged: () => void   // called whenever assets are saved to DB
}) {
  const [localQueue, setLocalQueue] = useState<UploadQueueItem[]>(queue)
  const [urlInput, setUrlInput] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const processingRef = useRef(false)

  // Sync external queue changes
  useEffect(() => { setLocalQueue(queue) }, [queue])

  const addFiles = useCallback((files: FileList | File[]) => {
    const arr = Array.from(files)
    const newItems: UploadQueueItem[] = arr.map(file => ({
      id: `upl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      file,
      url: '',
      type: detectFileType(file),
      status: 'queued',
      progress: 0,
      previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      error: null,
      result: null,
    }))
    setLocalQueue(prev => [...prev, ...newItems])
  }, [])

  const addUrls = () => {
    const urls = urlInput.split('\n').map(u => u.trim()).filter(Boolean)
    const newItems: UploadQueueItem[] = urls.map(url => ({
      id: `url-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      file: null,
      url,
      type: 'url' as UploadFileType,
      status: 'queued',
      progress: 0,
      previewUrl: null,
      error: null,
      result: null,
    }))
    setLocalQueue(prev => [...prev, ...newItems])
    setUrlInput('')
  }

  const removeItem = (id: string) => {
    setLocalQueue(prev => prev.filter(i => i.id !== id))
  }

  const retryItem = (id: string) => {
    setLocalQueue(prev => prev.map(i => i.id === id ? { ...i, status: 'queued', error: null, progress: 0 } : i))
  }

  // Process queue
  useEffect(() => {
    const queued = localQueue.filter(i => i.status === 'queued')
    const uploading = localQueue.filter(i => i.status === 'uploading' || i.status === 'processing')
    if (queued.length === 0 || uploading.length >= 2 || processingRef.current) return

    processingRef.current = true
    const item = queued[0]

    const processItem = async () => {
      setLocalQueue(prev => prev.map(i => i.id === item.id ? { ...i, status: 'uploading', progress: 10 } : i))

      try {
        let endpoint = ''
        const fd = new FormData()
        fd.append('session_id', sessionId)
        fd.append('industry', industry)
        if (geminiKey) fd.append('gemini_api_key', geminiKey)

        if (item.type === 'url') {
          endpoint = '/api/analyze-url'
          fd.append('url', item.url)
        } else if (item.file) {
          if (item.type === 'video') {
            endpoint = '/api/upload-video'
            fd.append('file', item.file)
          } else if (item.type === 'barcode') {
            // Dedicated barcode/QR scanner endpoint
            endpoint = '/api/scan-barcode'
            fd.append('image', item.file)
          } else if (item.type === 'image') {
            // Multi-object image detection
            endpoint = '/api/analyze-image'
            fd.append('image', item.file)
          } else if (item.type === 'pdf' || item.type === 'word') {
            endpoint = '/api/parse-document'
            fd.append('document', item.file)
          } else if (item.type === 'excel') {
            endpoint = '/api/parse-spreadsheet'
            fd.append('spreadsheet', item.file)
          } else if (item.type === 'audio') {
            endpoint = '/api/transcribe-audio'
            fd.append('audio', item.file)
          }
        }


        setLocalQueue(prev => prev.map(i => i.id === item.id ? { ...i, progress: 50, status: 'processing' } : i))

        const reqHeaders: Record<string, string> = {}
        if (geminiKey) reqHeaders['x-gemini-api-key'] = geminiKey

        const res = await fetch(endpoint, { method: 'POST', headers: reqHeaders, body: fd })
        if (!res.ok) throw new Error(`Server error: ${res.status}`)
        const data = await res.json()

        // Normalise into an array of assets
        const detected: Asset[] = Array.isArray(data) ? data : [data].filter(d => d?.name)

        // ── Save each detected asset to the DB immediately ──────────────────
        // (Only /api/upload-video auto-saves; all other endpoints just return data)
        const isVideoEndpoint = endpoint === '/api/upload-video'
        if (!isVideoEndpoint && detected.length > 0) {
          for (const asset of detected) {
            const saveFd = new FormData()
            saveFd.append('session_id', sessionId)
            // Merge industry into the asset before saving
            saveFd.append('asset_json', JSON.stringify({
              ...asset,
              industry,
              status: asset.status || 'Pending',
              missing_fields: asset.missing_fields || [],
              custom_fields: asset.custom_fields || [],
              best_frame: asset.best_frame || '',
              crop_frame: asset.crop_frame || null,
              bounding_box: asset.bounding_box || null,
              condition: asset.condition || 'Good',
              sku: asset.sku || `SKU-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
            }))
            await fetch('/api/assets/add', { method: 'POST', body: saveFd }).catch(() => {})

          }
          // Tell parent the DB changed so it can refresh the asset list
          onAssetsChanged()
        } else if (isVideoEndpoint) {
          // /api/upload-video already saves; just trigger a refresh
          onAssetsChanged()
        }

        setLocalQueue(prev => prev.map(i =>
          i.id === item.id ? { ...i, status: 'success', progress: 100, result: detected } : i
        ))
      } catch (e: any) {
        setLocalQueue(prev => prev.map(i =>
          i.id === item.id ? { ...i, status: 'failed', error: e.message || 'Upload failed' } : i
        ))
      } finally {
        processingRef.current = false
      }
    }

    processItem()
  }, [localQueue, industry, sessionId, geminiKey, onAssetsChanged])

  const totalDone = localQueue.filter(i => i.status === 'success').length
  const totalFailed = localQueue.filter(i => i.status === 'failed').length

  return (
    <div className="space-y-5">
      {/* Drop Zone */}
      <div
        className="flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer"
        style={{ borderColor: 'rgba(124,39,125,0.25)', background: 'rgba(124,39,125,0.02)' }}
        onDragOver={e => { e.preventDefault(); (e.currentTarget as HTMLDivElement).style.borderColor = C.pink }}
        onDragLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(124,39,125,0.25)' }}
        onDrop={e => {
          e.preventDefault();
          (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(124,39,125,0.25)'
          if (e.dataTransfer.files.length > 0) addFiles(e.dataTransfer.files)
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: 'rgba(124,39,125,0.08)' }}>
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={C.purple} strokeWidth={2}
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
          </svg>
        </div>
        <h3 className="font-extrabold text-sm text-gray-800 mb-1">Drag & Drop Multiple Files</h3>
        <p className="text-[10px] text-gray-400 text-center max-w-xs">
          Images · PDFs · Excel/CSV · Word · Audio · Video · Barcodes & QR
        </p>
        <input ref={fileInputRef} type="file" multiple className="hidden"
          accept="image/*,video/*,audio/*,.pdf,.xlsx,.xls,.csv,.docx,.doc"
          onChange={e => { if (e.target.files?.length) addFiles(e.target.files) }} />

        {/* File type badges */}
        <div className="flex flex-wrap gap-1.5 mt-4 justify-center">
          {(['🖼 Images','📄 PDF','📊 Excel','📝 Word','🎵 Audio','🎬 Video','📦 Barcode'] as string[]).map(t => (
            <span key={t} className="px-2 py-0.5 rounded-full text-[9px] font-semibold"
              style={{ background: 'rgba(124,39,125,0.06)', color: C.purple, border: `1px solid rgba(124,39,125,0.12)` }}>
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* URL Input */}
      <div className="p-4 rounded-2xl bg-white shadow-sm" style={{ border: '1px solid rgba(0,0,0,0.05)' }}>
        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">🔗 Analyze URLs</p>
        <textarea
          value={urlInput}
          onChange={e => setUrlInput(e.target.value)}
          placeholder="Enter one URL per line..."
          className="w-full rounded-xl border bg-gray-50 p-2.5 text-xs outline-none focus:border-purple-400 resize-none h-16"
          style={{ borderColor: 'rgba(0,0,0,0.1)' }}
        />
        <button onClick={addUrls} disabled={!urlInput.trim()}
          className="mt-2 px-4 py-1.5 rounded-full text-white text-xs font-bold disabled:opacity-40 transition-all"
          style={{ background: `linear-gradient(135deg, ${C.pink}, ${C.purple})` }}>
          Add URLs
        </button>
      </div>

      {/* Queue Summary */}
      {localQueue.length > 0 && (
        <div className="flex items-center justify-between text-xs text-gray-500 px-1">
          <span>{localQueue.length} file{localQueue.length !== 1 ? 's' : ''} in queue</span>
          <span>
            {totalDone > 0 && <span className="text-green-600 font-bold mr-2">✓ {totalDone} done</span>}
            {totalFailed > 0 && <span className="text-red-500 font-bold">{totalFailed} failed</span>}
          </span>
        </div>
      )}

      {/* Queue Items */}
      <div className="space-y-2">
        <AnimatePresence>
          {localQueue.map(item => (
            <motion.div key={item.id}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-3 p-3 rounded-xl bg-white shadow-sm"
              style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
              {/* Preview / icon */}
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden text-lg"
                style={{ background: fileTypeBg(item.type) }}>
                {item.previewUrl
                  ? <img src={item.previewUrl} alt="" className="w-full h-full object-cover" />
                  : fileTypeIcon(item.type)
                }
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-gray-800 truncate">
                  {item.file?.name || item.url || 'Unknown'}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[9px] font-bold uppercase tracking-wider"
                    style={{ color: item.type === 'url' ? C.blue : C.purple }}>
                    {item.type}
                  </span>
                  {item.file && (
                    <span className="text-[9px] text-gray-400">
                      {(item.file.size / 1024).toFixed(0)} KB
                    </span>
                  )}
                </div>
                {/* Progress bar */}
                {(item.status === 'uploading' || item.status === 'processing') && (
                  <div className="mt-1.5 h-1 rounded-full bg-gray-100 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.progress}%` }}
                      className="h-full rounded-full"
                      style={{ background: `linear-gradient(90deg, ${C.pink}, ${C.purple})` }}
                    />
                  </div>
                )}
                {item.error && <p className="text-[9px] text-red-500 mt-1">{item.error}</p>}
                {item.status === 'success' && item.result && (
                  <p className="text-[9px] text-green-600 font-bold mt-1">
                    ✓ {item.result.length} asset{item.result.length !== 1 ? 's' : ''} detected
                  </p>
                )}
              </div>

              {/* Status badge + actions */}
              <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold whitespace-nowrap ${
                  item.status === 'success' ? 'bg-green-50 text-green-700 border border-green-200' :
                  item.status === 'failed' ? 'bg-red-50 text-red-600 border border-red-200' :
                  item.status === 'uploading' ? 'bg-blue-50 text-blue-700 border border-blue-200 animate-pulse' :
                  item.status === 'processing' ? 'bg-purple-50 text-purple-700 border border-purple-200 animate-pulse' :
                  'bg-gray-50 text-gray-500 border border-gray-200'
                }`}>
                  {item.status === 'uploading' ? '↑ Uploading' :
                   item.status === 'processing' ? '⚙ Processing' :
                   item.status === 'success' ? '✓ Done' :
                   item.status === 'failed' ? '✗ Failed' : '○ Queued'}
                </span>
                <div className="flex gap-1">
                  {item.status === 'failed' && (
                    <button onClick={() => retryItem(item.id)}
                      className="text-[9px] font-bold text-blue-500 hover:underline">Retry</button>
                  )}
                  <button onClick={() => removeItem(item.id)}
                    className="text-[9px] font-bold text-red-400 hover:underline">Remove</button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// Main Capture Page
// ═══════════════════════════════════════════════════════════════════════════════
function CapturePageContent() {
  const router = useRouter()

  // ── Industry ──────────────────────────────────────────────────────────────
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryKey | null>(null)
  const [showIndustryGate, setShowIndustryGate] = useState(true)

  // Load from storage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('rentasst_industry') as IndustryKey | null
      if (stored && INDUSTRIES[stored]) {
        setSelectedIndustry(stored)
        setShowIndustryGate(false)
      }
    }
  }, [])

  const handleSelectIndustry = (industry: IndustryKey) => {
    setSelectedIndustry(industry)
    setShowIndustryGate(false)
    if (typeof window !== 'undefined') {
      localStorage.setItem('rentasst_industry', industry)
    }
  }

  // Dynamic product synonyms based on selected industry
  const productSynonyms = selectedIndustry ? buildProductSynonyms(selectedIndustry) : {}
  const industryCategories = selectedIndustry ? getIndustryCategories(selectedIndustry) : []

  // ── Session ───────────────────────────────────────────────────────────────
  const [sessionId, setSessionId] = useState<string>('')
  const [sourceMode, setSourceMode] = useState<'live' | 'upload'>('live')
  const [activeImportModule, setActiveImportModule] = useState<'images' | 'video' | 'audio' | 'pdf' | 'excel' | 'word' | 'barcode'>('images')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search)
      let paramId = sp.get('session_id')
      const mode = (sp.get('source') || 'live') as 'live' | 'upload'
      setSourceMode(mode)
      if (!paramId) {
        paramId = `ses-${Math.random().toString(36).slice(2, 8)}`
        const url = new URL(window.location.href)
        url.searchParams.set('session_id', paramId)
        window.history.replaceState(null, '', url.pathname + url.search)
      }
      setSessionId(paramId)
    }
  }, [])

  // ── Video / Recording ─────────────────────────────────────────────────────
  const [isRecording, setIsRecording] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // ── Camera ────────────────────────────────────────────────────────────────
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [hasCam, setHasCam] = useState<boolean | null>(null)

  // ── Audio level ───────────────────────────────────────────────────────────
  const [audioLevel, setAudioLevel] = useState(0)
  const audioIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // ── Speech Recognition ────────────────────────────────────────────────────
  const recognitionRef = useRef<any>(null)
  const [liveTranscript, setLiveTranscript] = useState('')

  // ── Conversation ──────────────────────────────────────────────────────────
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([])
  const [currentFieldIdx, setCurrentFieldIdx] = useState(0)
  const [currentDraft, setCurrentDraft] = useState<Partial<Asset>>(blankDraft())
  const [filledFields, setFilledFields] = useState<Set<string>>(new Set())
  const [awaitingNextAsset, setAwaitingNextAsset] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const processingVoiceRef = useRef(false)

  // ── Assets DB ─────────────────────────────────────────────────────────────
  const [assets, setAssets] = useState<Asset[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [exporting, setExporting] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)

  // ── Review Modal ──────────────────────────────────────────────────────────
  const [showReview, setShowReview] = useState(false)
  const [reviewAssets, setReviewAssets] = useState<Asset[]>([])

  // ── Image Lightbox ────────────────────────────────────────────────────────
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)
  const [lightboxAsset, setLightboxAsset] = useState<Asset | null>(null)

  // ── Visual Detection ──────────────────────────────────────────────────────
  const [visualDetection, setVisualDetection] = useState<{
    detected: boolean; name: string; category: string; color: string;
    material: string; confidence: number; description: string;
    bounding_box?: number[] | null
  } | null>(null)
  const detectIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const isAnalyzingRef = useRef(false)
  const lastDetectNameRef = useRef<string>('')

  // ── Debug / Metrics ───────────────────────────────────────────────────────
  const [cameraFps, setCameraFps] = useState(60)
  const [detectionFps, setDetectionFps] = useState(0)
  const [aiLatency, setAiLatency] = useState(0)
  const [recognitionStatus, setRecognitionStatus] = useState('Idle')
  const [modelLoaded, setModelLoaded] = useState(false)
  const [framesProcessed, setFramesProcessed] = useState(0)
  const [objectsDetected, setObjectsDetected] = useState(0)
  const [assetsSavedCount, setAssetsSavedCount] = useState(0)
  const [databaseStatus, setDatabaseStatus] = useState('Connected')
  const [showDebugPanel, setShowDebugPanel] = useState(false)
  const [torchOn, setTorchOn] = useState(false)
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment')
  const lastFrameTimeRef = useRef<number>(0)

  // ── Config ────────────────────────────────────────────────────────────────
  const [geminiKey, setGeminiKey] = useState('')
  const [backendKeySet, setBackendKeySet] = useState(false)
  const [configExpanded, setConfigExpanded] = useState(false)

  // ── Upload Queue ──────────────────────────────────────────────────────────
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([])

  // Stable refs for voice callbacks
  const isRecordingRef = useRef(false)
  const currentFieldRef = useRef(0)
  const currentDraftRef = useRef<Partial<Asset>>(blankDraft())
  const filledFieldsRef = useRef<Set<string>>(new Set())
  const awaitingNextRef = useRef(false)
  const productSynonymsRef = useRef(productSynonyms)
  useEffect(() => { productSynonymsRef.current = productSynonyms }, [productSynonyms])

  // ── Helpers ───────────────────────────────────────────────────────────────
  const speakText = useCallback((text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.rate = 0.95; u.pitch = 1.05
      window.speechSynthesis.speak(u)
    }
  }, [])

  const addChat = useCallback((role: 'ai' | 'user', text: string) => {
    setChatMessages(prev => [...prev, { role, text, timestamp: Date.now() }])
  }, [])

  useEffect(() => {
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }, [chatMessages])

  const fetchAssets = useCallback(async () => {
    if (!sessionId) return
    try {
      const res = await fetch(`/api/sessions/${sessionId}/assets`)
      if (res.ok) setAssets(await res.json())
    } catch { }
  }, [sessionId])

  const saveAssetToBackend = async (asset: any) => {
    if (!sessionId) return
    try {
      const saveFd = new FormData()
      saveFd.append('session_id', sessionId)
      saveFd.append('asset_json', JSON.stringify({
        ...asset,
        industry: selectedIndustry,
        status: asset.status || 'Pending',
        missing_fields: asset.missing_fields || [],
        custom_fields: asset.custom_fields || [],
        best_frame: asset.best_frame || '',
        crop_frame: asset.crop_frame || null,
        bounding_box: asset.bounding_box || null,
        condition: asset.condition || 'Good',
        sku: asset.sku || `SKU-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      }))
      await fetch('/api/assets/add', { method: 'POST', body: saveFd }).catch(() => {})
    } catch (err) {
      console.error(err)
    }
  }

  const captureFrameBlob = (): Promise<Blob | null> => {
    return new Promise(resolve => {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas) return resolve(null)
      canvas.width = video.videoWidth || 640
      canvas.height = video.videoHeight || 480
      const ctx = canvas.getContext('2d')
      if (!ctx) return resolve(null)
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      canvas.toBlob(blob => resolve(blob), 'image/jpeg', 0.88)
    })
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    const saved = localStorage.getItem('rentasst_gemini_key')
    if (saved) setGeminiKey(saved)

    fetch('/api/config-status').then(r => r.json()).then(d => {
      setBackendKeySet(!!d.api_key_set)
    }).catch(() => { })

    fetchAssets()

    if (typeof window !== 'undefined') {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SR) {
        const rec = new SR()
        rec.continuous = true
        rec.interimResults = true
        rec.lang = 'en-IN'
        rec.onresult = (e: any) => {
          let t = ''
          for (let i = e.resultIndex; i < e.results.length; i++) t += e.results[i][0].transcript
          setLiveTranscript(t)
          handleVoiceInput(t)
        }
        rec.onerror = (e: any) => console.warn('SR error', e.error)
        recognitionRef.current = rec
      }
    }
    return () => { stopCamera(); if (timerRef.current) clearInterval(timerRef.current) }
  }, [sessionId])

  // ── Start guidance when recording begins ──────────────────────────────────
  useEffect(() => {
    if (isRecording && sourceMode === 'live' && chatMessages.length === 0) {
      addChat('ai', '🎬 Recording started! Show the item to the camera — I\'ll detect it automatically.')
      speakText('Recording started. Show the item to the camera.')
    }
  }, [isRecording])

  // ── Ask for next field ────────────────────────────────────────────────────
  const askNextField = useCallback((fieldIdx: number, draft: Partial<Asset>) => {
    // field 0 (name) is auto — never ask
    for (let i = Math.max(fieldIdx, 1); i < LIVE_FIELDS.length; i++) {
      const spec = LIVE_FIELDS[i]
      const val = (draft as any)[spec.key]
      const filled = val !== null && val !== '' && val !== 0 && val !== undefined
      if (!filled) {
        setCurrentFieldIdx(i)
        currentFieldRef.current = i
        addChat('ai', spec.prompt)
        speakText(spec.prompt)
        return i
      }
    }
    // All 4 filled — finalise
    finaliseCurrentAsset()
    return LIVE_FIELDS.length
  }, [])

  // ── Voice input parser ────────────────────────────────────────────────────
  const handleVoiceInput = useCallback((text: string) => {
    if (!isRecordingRef.current || sourceMode !== 'live') return
    if (awaitingNextRef.current || processingVoiceRef.current) return

    const lower = text.toLowerCase().trim()
    if (!lower || lower.length < 3) return

    processingVoiceRef.current = true
    setTimeout(() => { processingVoiceRef.current = false }, 1200)

    const fieldIdx = currentFieldRef.current
    const draft = currentDraftRef.current
    const synonyms = productSynonymsRef.current

    // Skip command
    if (['skip', 'next', 'pass', 'continue', 'na', 'n/a'].some(w => lower.includes(w))) {
      addChat('user', `(skip) ${text}`)
      setLiveTranscript('')
      const next = fieldIdx + 1
      currentFieldRef.current = next
      setCurrentFieldIdx(next)
      askNextField(next, draft)
      return
    }

    // Field 1: category
    if (fieldIdx === 1) {
      // Try industry categories first
      const matchedCat = industryCategories.find(c => lower.includes(c.toLowerCase()))
      if (matchedCat) {
        const newDraft = { ...draft, category: matchedCat }
        currentDraftRef.current = newDraft
        filledFieldsRef.current.add('category')
        setCurrentDraft(newDraft)
        setFilledFields(new Set(filledFieldsRef.current))
        addChat('user', text)
        setLiveTranscript('')
        addChat('ai', `✓ Category: ${matchedCat}`)
        speakText(`Category set to ${matchedCat}.`)
        const next = fieldIdx + 1
        currentFieldRef.current = next
        setCurrentFieldIdx(next)
        setTimeout(() => askNextField(next, newDraft), 600)
        return
      }
      // Accept free-form category
      if (lower.length >= 2) {
        const cat = text.trim()
        const newDraft = { ...draft, category: cat }
        currentDraftRef.current = newDraft
        filledFieldsRef.current.add('category')
        setCurrentDraft(newDraft)
        setFilledFields(new Set(filledFieldsRef.current))
        addChat('user', text)
        setLiveTranscript('')
        addChat('ai', `✓ Category: ${cat}`)
        speakText(`Category saved.`)
        const next = fieldIdx + 1
        currentFieldRef.current = next
        setCurrentFieldIdx(next)
        setTimeout(() => askNextField(next, newDraft), 600)
      }
      return
    }

    // Field 2: quantity
    if (fieldIdx === 2) {
      const qty = parseNumber(lower)
      if (qty !== null && qty > 0) {
        const newDraft = { ...draft, quantity: qty }
        currentDraftRef.current = newDraft
        filledFieldsRef.current.add('quantity')
        setCurrentDraft(newDraft)
        setFilledFields(new Set(filledFieldsRef.current))
        addChat('user', text)
        setLiveTranscript('')
        addChat('ai', `✓ Quantity: ${qty}`)
        speakText(`Quantity: ${qty}.`)
        const next = fieldIdx + 1
        currentFieldRef.current = next
        setCurrentFieldIdx(next)
        setTimeout(() => askNextField(next, newDraft), 600)
      }
      return
    }

    // Field 3: rental price
    if (fieldIdx === 3) {
      const priceObj = parseRentalPrice(lower)
      if (priceObj && priceObj.price > 0) {
        const newDraft = { ...draft, rental_price: priceObj.price, rental_price_structured: priceObj }
        currentDraftRef.current = newDraft
        filledFieldsRef.current.add('rental_price')
        setCurrentDraft(newDraft)
        setFilledFields(new Set(filledFieldsRef.current))
        addChat('user', text)
        setLiveTranscript('')
        addChat('ai', `✓ Rental Price: ₹${priceObj.price} per ${priceObj.billing_unit}`)
        speakText(`Rental price: ${priceObj.price} rupees per ${priceObj.billing_unit}.`)
        setTimeout(() => finaliseCurrentAsset(), 800)
      }
      return
    }
  }, [sourceMode, addChat, speakText, askNextField, industryCategories])

  // ── Finalise and save current asset ───────────────────────────────────────
  const finaliseCurrentAsset = useCallback(async () => {
    const draft = currentDraftRef.current
    if (!draft.name) {
      addChat('ai', 'No asset detected yet. Show the item to the camera.')
      speakText('No asset detected. Please show the item clearly.')
      return
    }

    const asset: Asset = {
      name: draft.name || 'Unknown Asset',
      category: draft.category || null,
      quantity: draft.quantity || 1,
      rental_price: draft.rental_price || 0,
      rental_price_structured: (draft as any).rental_price_structured || null,
      purity: null, weight: null, condition: 'Good', description: null,
      color: draft.color || null, material: draft.material || null,
      sku: `SKU-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      best_frame: draft.best_frame || '',
      crop_frame: draft.crop_frame || null,
      bounding_box: draft.bounding_box || null,
      speech_timestamp: null, transcript_context: liveTranscript || null,
      confidence: 90, status: 'Pending', missing_fields: [], custom_fields: [],
      industry: selectedIndustry,
    }

    const missing: string[] = []
    if (!asset.quantity || asset.quantity <= 0) missing.push('Quantity')
    if (!asset.rental_price || asset.rental_price <= 0) missing.push('Rental Price')
    asset.missing_fields = missing
    asset.status = missing.length > 0 ? 'Missing Fields' : 'Pending'

    const frameBlob = await captureFrameBlob()

    try {
      const fd = new FormData()
      fd.append('session_id', sessionId)
      fd.append('asset_json', JSON.stringify(asset))
      fd.append('industry', selectedIndustry || '')
      if (frameBlob) fd.append('frame_image', frameBlob, `live_frame_${Date.now()}.jpg`)

      const res = await fetch('/api/live-asset', { method: 'POST', body: fd })
      if (res.ok) {
        await fetchAssets()
        setAssetsSavedCount(prev => prev + 1)
        addChat('ai', `✅ **${asset.name}** saved! ${missing.length === 0 ? 'All fields complete.' : `Missing: ${missing.join(', ')}`} Ready for next item.`)
        speakText(`${asset.name} saved. Ready for next item.`)
      }
    } catch { }

    // Reset for next asset
    const blank = blankDraft()
    currentDraftRef.current = blank
    filledFieldsRef.current = new Set()
    currentFieldRef.current = 0
    awaitingNextRef.current = true
    setCurrentDraft(blank)
    setFilledFields(new Set())
    setCurrentFieldIdx(0)
    setLiveTranscript('')
    setAwaitingNextAsset(true)

    setTimeout(() => {
      awaitingNextRef.current = false
      setAwaitingNextAsset(false)
      lastDetectNameRef.current = ''
      addChat('ai', '🎬 Ready for next asset. Point the camera at the next item.')
      speakText('Ready for next asset.')
    }, 2500)
  }, [sessionId, liveTranscript, selectedIndustry, addChat, speakText, fetchAssets])

  // ── Camera ────────────────────────────────────────────────────────────────
  const startCamera = async () => {
    try {
      setHasCam(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode }, audio: true,
      })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setHasCam(true)
      audioIntervalRef.current = setInterval(() => setAudioLevel(Math.floor(Math.random() * 80) + 10), 150)
      if (!detectIntervalRef.current) {
        detectIntervalRef.current = setInterval(runVisualDetection, 1000)
      }
    } catch { setHasCam(false) }
  }

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    if (audioIntervalRef.current) { clearInterval(audioIntervalRef.current); audioIntervalRef.current = null }
    if (detectIntervalRef.current) { clearInterval(detectIntervalRef.current); detectIntervalRef.current = null }
    setAudioLevel(0); setTorchOn(false)
  }

  const toggleTorch = async () => {
    try {
      const track = streamRef.current?.getVideoTracks()[0]
      if (track) {
        const caps = track.getCapabilities() as any
        if (caps.torch) {
          await track.applyConstraints({ advanced: [{ torch: !torchOn } as any] })
          setTorchOn(!torchOn)
        }
      }
    } catch { }
  }

  const toggleCamera = async () => {
    const next = facingMode === 'environment' ? 'user' : 'environment'
    setFacingMode(next)
    stopCamera()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: next }, audio: true })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setHasCam(true)
      audioIntervalRef.current = setInterval(() => setAudioLevel(Math.floor(Math.random() * 80) + 10), 150)
    } catch { setHasCam(false) }
  }

  // ── Visual Detection ──────────────────────────────────────────────────────
  const runVisualDetection = async () => {
    if (!streamRef.current || isAnalyzingRef.current) return
    isAnalyzingRef.current = true
    const blob = await captureFrameBlob()
    if (!blob) {
      isAnalyzingRef.current = false
      return
    }

    setFramesProcessed(prev => prev + 1)
    const t0 = performance.now()

    try {
      const fd = new FormData()
      fd.append('frame_image', blob, 'frame.jpg')
      if (selectedIndustry) fd.append('industry', selectedIndustry)
      if (sessionId) fd.append('session_id', sessionId)
      const headers: Record<string, string> = {}
      if (geminiKey) headers['x-gemini-api-key'] = geminiKey

      const res = await fetch('/api/analyze-frame', { method: 'POST', headers, body: fd })
      const t1 = performance.now()
      setAiLatency(Math.round(t1 - t0))

      const now = performance.now()
      if (lastFrameTimeRef.current) setDetectionFps(parseFloat((1000 / (now - lastFrameTimeRef.current)).toFixed(1)))
      lastFrameTimeRef.current = now

      if (!res.ok) { setDatabaseStatus('Error'); return }

      setDatabaseStatus('Connected')
      setModelLoaded(true)

      const data = await res.json()

      // ── Handle multi-object tracking response ─────────────────────────────
      const objects: any[] = data.objects || (data.detected ? [data] : [])
      const activeCount = data.active_count ?? objects.length

      if (objects.length > 0) {
        // Update displayed detection with highest-confidence object
        const top = objects.reduce((a: any, b: any) => b.confidence > a.confidence ? b : a, objects[0])
        if (top.confidence >= 50) {
          setVisualDetection({
            detected: true,
            name: top.name || '',
            category: top.category || '',
            color: top.color || '',
            material: top.material || '',
            confidence: top.confidence,
            description: top.description || '',
            bounding_box: top.bounding_box || null,
          })
          setObjectsDetected(activeCount)
        }

        // ── Only process NEW confirmed objects (is_new = true) ─────────────
        for (const obj of objects) {
          if (!obj.is_new || obj.asset_saved) continue

          // Mark as saved on backend (prevents re-trigger)
          if (obj.track_id && sessionId) {
            const markFd = new FormData()
            markFd.append('session_id', sessionId)
            markFd.append('track_id', String(obj.track_id))
            fetch('/api/tracker/mark-saved', { method: 'POST', body: markFd }).catch(() => {})
          }

          if (obj.name && !awaitingNextRef.current) {
            lastDetectNameRef.current = obj.name
            const draft = currentDraftRef.current
            if (!draft.name) {
              const update: Partial<typeof draft> = {
                name: obj.name,
                category: obj.category || null,
                color: obj.color || null,
                material: obj.material || null,
                bounding_box: obj.bounding_box ? JSON.stringify(obj.bounding_box) : null,
              }
              currentDraftRef.current = { ...draft, ...update }
              filledFieldsRef.current.add('name')
              setCurrentDraft(prev => ({ ...prev, ...update }))
              setFilledFields(prev => { const s = new Set(prev); s.add('name'); return s })
              addChat('ai', `🎯 New object: **${obj.name}** (${Math.round(obj.confidence)}% confidence, Track #${obj.track_id ?? '?'}). Auto-filled!`)
              speakText(`I see ${obj.name}.`)
              setTimeout(() => askNextField(1, currentDraftRef.current), 900)
            }
          }
        }
      } else {
        setVisualDetection(null)
        setObjectsDetected(0)
      }
    } catch { setDatabaseStatus('Offline') }
    finally { isAnalyzingRef.current = false }
  }


  const handleStartRecording = () => {
    isRecordingRef.current = true
    setIsRecording(true)
    setRecordingSeconds(0)
    setFramesProcessed(0); setObjectsDetected(0); setAssetsSavedCount(0)
    setAiLatency(0); setDetectionFps(0)
    setRecognitionStatus('Listening')
    timerRef.current = setInterval(() => { setRecordingSeconds(s => s + 1); setCameraFps(Math.random() > 0.5 ? 59 : 60) }, 1000)
    startCamera()
    try { recognitionRef.current?.start() } catch { }
    setVisualDetection(null)
    lastDetectNameRef.current = ''
    lastFrameTimeRef.current = 0
    if (detectIntervalRef.current) clearInterval(detectIntervalRef.current)
    detectIntervalRef.current = setInterval(runVisualDetection, 1200)
    speakText('Recording started. Show the item to the camera.')

    // Reset IoU tracker for fresh session
    if (sessionId) {
      const fd = new FormData()
      fd.append('session_id', sessionId)
      fetch('/api/tracker/reset', { method: 'POST', body: fd }).catch(() => {})
    }
  }


  const handleStopRecording = async () => {
    isRecordingRef.current = false
    setIsRecording(false)
    setRecognitionStatus('Idle')
    if (timerRef.current) clearInterval(timerRef.current)
    if (detectIntervalRef.current) { clearInterval(detectIntervalRef.current); detectIntervalRef.current = null }
    setVisualDetection(null)
    stopCamera()
    try { recognitionRef.current?.stop() } catch { }
    if (currentDraftRef.current.name) await finaliseCurrentAsset()

    // Show review modal
    const currentAssets = await (async () => {
      try {
        const res = await fetch(`/api/sessions/${sessionId}/assets`)
        if (res.ok) return (await res.json()) as Asset[]
      } catch { }
      return assets
    })()

    if (currentAssets.length > 0) {
      setReviewAssets(currentAssets)
      setShowReview(true)
    }
    speakText('Recording complete. Review your assets.')
  }

  const handleReviewSave = async (updated: Asset[]) => {
    // Update all edited assets
    for (const asset of updated) {
      if (asset.id) {
        const fd = new FormData()
        fd.append('asset_json', JSON.stringify(asset))
        await fetch('/api/assets/update', { method: 'POST', body: fd }).catch(() => { })
      }
    }
    setAssets(updated)
    setShowReview(false)
  }

  // ── Asset actions ─────────────────────────────────────────────────────────
  const handleUpdateAsset = async (index: number, updated: Asset) => {
    const next = [...assets]; next[index] = updated; setAssets(next)
    try {
      const fd = new FormData(); fd.append('asset_json', JSON.stringify(updated))
      await fetch('/api/assets/update', { method: 'POST', body: fd })
    } catch { }
  }

  const handleApprove = async (index: number) => {
    const updated = { ...assets[index], status: 'Approved', missing_fields: [] }
    const next = [...assets]; next[index] = updated; setAssets(next)
    if (updated.id) {
      await fetch('/api/assets/bulk-approve', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [updated.id] })
      }).catch(() => { })
    }
  }

  const handleDelete = async (index: number) => {
    const target = assets[index]
    setAssets(assets.filter((_, i) => i !== index))
    if (target.id) {
      await fetch('/api/assets/bulk-delete', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [target.id] })
      }).catch(() => { })
    }
  }

  const handleBulkApprove = async () => {
    if (!selectedIds.length) return
    await fetch('/api/assets/bulk-approve', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: selectedIds })
    })
    fetchAssets(); setSelectedIds([])
  }

  const handleBulkDelete = async () => {
    if (!selectedIds.length || !confirm('Delete selected assets?')) return
    await fetch('/api/assets/bulk-delete', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: selectedIds })
    })
    fetchAssets(); setSelectedIds([])
  }

  const handleExportExcel = async () => {
    if (!assets.length) return
    setExporting(true)
    try {
      const res = await fetch('/api/export-excel', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assets })
      })
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `RentAsst_${sessionId}.xlsx`
      document.body.appendChild(a); a.click(); a.remove()
    } catch { alert('Export failed.') }
    setExporting(false)
  }

  // ── Derived ───────────────────────────────────────────────────────────────
  const filtered = assets.filter(a => {
    const q = searchQuery.toLowerCase()
    const matchQ = !q || a.name.toLowerCase().includes(q) ||
      (a.category || '').toLowerCase().includes(q) || (a.sku || '').toLowerCase().includes(q)
    return matchQ && (statusFilter === 'All' || a.status === statusFilter)
  })

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60); const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const approved = assets.filter(a => a.status === 'Approved').length
  const pending = assets.filter(a => a.status === 'Pending').length
  const missing = assets.filter(a => a.status === 'Missing Fields').length

  // ── Confidence color ──────────────────────────────────────────────────────
  const bboxColor = visualDetection
    ? (visualDetection.confidence >= 80 ? '#22c55e' : visualDetection.confidence >= 60 ? '#f59e0b' : '#ef4444')
    : '#ef4444'

  // ── Simulated voice (dev) ─────────────────────────────────────────────────
  const [simInput, setSimInput] = useState('')
  const triggerSimulated = () => { if (!simInput.trim()) return; handleVoiceInput(simInput); setSimInput('') }

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <main className="relative min-h-screen pb-28" style={{ background: '#f2f2f7', color: C.dark }}>
      <canvas ref={canvasRef} className="hidden" />

      {/* ── Industry Selection Gate ── */}
      <AnimatePresence>
        {showIndustryGate && (
          <IndustrySelectionGate onSelect={handleSelectIndustry} />
        )}
      </AnimatePresence>

      {/* ── Review Modal ── */}
      <AnimatePresence>
        {showReview && selectedIndustry && (
          <ReviewModal
            assets={reviewAssets}
            industry={selectedIndustry}
            onSave={handleReviewSave}
            onContinue={() => setShowReview(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Image Lightbox ── */}
      <AnimatePresence>
        {lightboxUrl && lightboxAsset && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8"
            style={{ background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)' }}
            onClick={() => { setLightboxUrl(null); setLightboxAsset(null) }}>
            <motion.div initial={{ scale: 0.88, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
              className="relative max-w-4xl w-full rounded-3xl overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between px-5 py-3"
                style={{ background: `linear-gradient(135deg, ${C.pink}, ${C.purple})` }}>
                <div>
                  <p className="text-white font-extrabold text-sm">{lightboxAsset.name}</p>
                  <p className="text-white/70 text-[10px] font-mono">
                    {lightboxAsset.sku || 'No SKU'} · {lightboxAsset.confidence}% conf
                  </p>
                </div>
                <button onClick={() => { setLightboxUrl(null); setLightboxAsset(null) }}
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white font-bold text-lg">×</button>
              </div>
              <div className="bg-black relative" style={{ minHeight: '300px', maxHeight: '65vh' }}>
                <img src={lightboxUrl} alt={lightboxAsset.name}
                  className="w-full h-full object-contain" style={{ maxHeight: '65vh' }}
                  onError={e => {
                    const fb = getFullFrameUrl(lightboxAsset)
                    if (fb && (e.target as HTMLImageElement).src !== window.location.origin + fb)
                      (e.target as HTMLImageElement).src = fb
                  }} />
              </div>
              <div className="bg-gray-900 p-4 grid grid-cols-4 gap-3 text-center">
                {[
                  { label: 'Category', val: lightboxAsset.category || '—' },
                  { label: 'Quantity', val: String(lightboxAsset.quantity) },
                  { label: 'Price/day', val: lightboxAsset.rental_price ? `₹${lightboxAsset.rental_price}` : '—' },
                  { label: 'Industry', val: lightboxAsset.industry || selectedIndustry || '—' },
                ].map(d => (
                  <div key={d.label}>
                    <p className="text-[9px] text-gray-500 uppercase tracking-wider">{d.label}</p>
                    <p className="text-white font-bold text-xs mt-0.5">{d.val}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Navbar ── */}
      <nav className="fixed top-3 left-3 right-3 z-50">
        <div className="flex items-center justify-between rounded-2xl px-5 py-3.5 max-w-7xl mx-auto"
          style={{ background: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(24px)', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${C.pink}, ${C.purple})` }}>
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="white" strokeWidth={2.5}>
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="font-bold text-[1.05rem] tracking-tight">
              Rent<span style={{ background: `linear-gradient(135deg, ${C.pink}, ${C.purple})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Asst</span>
            </span>
          </Link>

          <div className="flex gap-2 items-center">
            {/* Industry badge */}
            {selectedIndustry && (
              <button
                onClick={() => { if (confirm('Change industry? This will reset the active taxonomy.')) { setShowIndustryGate(true); setSelectedIndustry(null); localStorage.removeItem('rentasst_industry') } }}
                className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide transition-all hover:opacity-80"
                style={{ background: 'rgba(221,9,133,0.1)', color: C.pink, border: '1px solid rgba(221,9,133,0.2)' }}>
                {INDUSTRIES[selectedIndustry].emoji} {selectedIndustry}
                <svg viewBox="0 0 24 24" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth={3}>
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                </svg>
              </button>
            )}

            <div className="flex">
              <button onClick={() => setSourceMode('live')}
                className={`px-3 py-1.5 rounded-l-full text-[10px] font-bold border transition-all ${sourceMode === 'live' ? 'text-white border-transparent' : 'bg-white text-gray-500 border-gray-200'}`}
                style={sourceMode === 'live' ? { background: `linear-gradient(135deg, ${C.pink}, ${C.purple})` } : {}}>
                ● Live
              </button>
              <button onClick={() => setSourceMode('upload')}
                className={`px-3 py-1.5 rounded-r-full text-[10px] font-bold border-y border-r transition-all ${sourceMode === 'upload' ? 'text-white border-transparent' : 'bg-white text-gray-500 border-gray-200'}`}
                style={sourceMode === 'upload' ? { background: `linear-gradient(135deg, ${C.purple}, ${C.blue})` } : {}}>
                ⬆ Upload
              </button>
            </div>

            <Link href="/dashboard"
              className="text-xs font-semibold py-2 px-4 rounded-full border bg-white hover:bg-gray-50 transition-all"
              style={{ borderColor: 'rgba(0,0,0,0.1)' }}>← Dashboard</Link>
          </div>
        </div>
      </nav>

      <div className="pt-24 px-4 md:px-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* ── LEFT COLUMN ── */}
        <div className="lg:col-span-7 space-y-5">

          {/* Session header */}
          <div className="p-5 rounded-2xl bg-white shadow-sm" style={{ border: '1px solid rgba(0,0,0,0.05)' }}>
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">Smart Capture Workspace</h1>
                <p className="text-xs text-gray-400 mt-1">Session: <span className="font-mono font-bold">{sessionId}</span></p>
              </div>
              {selectedIndustry && (
                <div className="text-right">
                  <div className="text-2xl mb-0.5">{INDUSTRIES[selectedIndustry].emoji}</div>
                  <p className="text-[10px] font-bold" style={{ color: C.purple }}>{selectedIndustry}</p>
                </div>
              )}
            </div>
          </div>

          {/* Gemini Config */}
          <div className="rounded-2xl bg-white shadow-sm overflow-hidden" style={{ border: '1px solid rgba(0,0,0,0.05)' }}>
            <button onClick={() => setConfigExpanded(!configExpanded)}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 text-left transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-purple-50 text-purple-600">
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}>
                    <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-xs">Gemini AI Configuration</p>
                  <p className="text-[9px] text-gray-400">Multimodal vision + {selectedIndustry || 'all'} industry taxonomy</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {backendKeySet ? (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-green-50 text-green-700 border border-green-200">✓ Active</span>
                ) : geminiKey.trim() ? (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200">✓ Key Set</span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">⚠ Fallback</span>
                )}
                <svg viewBox="0 0 24 24" className={`w-4 h-4 text-gray-400 transition-transform ${configExpanded ? 'rotate-180' : ''}`}
                  fill="none" stroke="currentColor" strokeWidth={2}><polyline points="6 9 12 15 18 9" /></svg>
              </div>
            </button>
            <AnimatePresence>
              {configExpanded && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="border-t border-gray-100 p-4 bg-gray-50/50">
                  <input type="password" value={geminiKey}
                    onChange={e => { setGeminiKey(e.target.value); localStorage.setItem('rentasst_gemini_key', e.target.value) }}
                    placeholder="AIzaSy..."
                    className="w-full rounded-xl border p-2.5 text-xs font-mono outline-none bg-white focus:border-purple-400"
                    style={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── LIVE CAMERA MODE ── */}
          {sourceMode === 'live' ? (
            hasCam === true ? (
              /* Fullscreen camera */
              <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between select-none touch-none overflow-hidden">
                <video
                  ref={el => {
                    videoRef.current = el as HTMLVideoElement
                    if (el && streamRef.current && el.srcObject !== streamRef.current) el.srcObject = streamRef.current
                  }}
                  autoPlay playsInline muted
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Bounding box overlay — shows tracking for top-confidence object */}
                {visualDetection?.detected && (() => {
                  const bbox = typeof visualDetection.bounding_box === 'string'
                    ? JSON.parse(visualDetection.bounding_box) : visualDetection.bounding_box
                  if (!bbox || bbox.length !== 4) return null
                  return (
                    <div className="absolute pointer-events-none transition-all duration-200 ease-out z-20"
                      style={{
                        border: `2px solid ${bboxColor}`,
                        borderRadius: '12px',
                        left: `${bbox[0] * 100}%`,
                        top: `${bbox[1] * 100}%`,
                        width: `${bbox[2] * 100}%`,
                        height: `${bbox[3] * 100}%`,
                        boxShadow: `0 0 20px ${bboxColor}60`,
                      }}>
                      <div className="absolute -top-7 left-0 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow flex items-center gap-1.5"
                        style={{ background: bboxColor }}>
                        <span>🎯 {visualDetection.name}</span>
                        <span className="opacity-75">{Math.round(visualDetection.confidence)}%</span>
                        {objectsDetected > 1 && (
                          <span className="opacity-60 ml-1">+{objectsDetected - 1} more</span>
                        )}
                      </div>
                    </div>
                  )
                })()}

                {/* Top HUD */}
                <div className="relative z-10 w-full p-4 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent">
                  <div className="flex items-center gap-3">
                    {isRecording ? (
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-red-600 text-white text-[10px] font-bold uppercase rounded-full animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-white" /> REC · {formatTime(recordingSeconds)}
                      </div>
                    ) : (
                      <span className="text-[10px] text-white/50 font-bold tracking-wider uppercase bg-white/10 px-2 py-1 rounded-md">PREVIEW</span>
                    )}
                    {selectedIndustry && (
                      <span className="px-2.5 py-0.5 text-[9px] font-bold uppercase rounded-md"
                        style={{ background: 'rgba(221,9,133,0.2)', color: '#f9a8d4', border: '1px solid rgba(221,9,133,0.3)' }}>
                        {INDUSTRIES[selectedIndustry].emoji} {selectedIndustry}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 bg-purple-500/20 text-purple-300 text-[9px] font-bold uppercase tracking-wider rounded-md border border-purple-500/30">
                      {geminiKey ? '🤖 Gemini Vision' : '🧠 YOLOv11'}
                    </span>
                    {/* Live tracked object count */}
                    {isRecording && objectsDetected > 0 && (
                      <span className="px-2.5 py-0.5 text-[9px] font-bold uppercase rounded-md animate-pulse"
                        style={{ background: 'rgba(34,197,94,0.2)', color: '#86efac', border: '1px solid rgba(34,197,94,0.3)' }}>
                        👁 {objectsDetected} tracked
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setShowDebugPanel(!showDebugPanel)}
                      className="px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold text-[9px] uppercase rounded-full transition-all">
                      {showDebugPanel ? '✕ Stats' : '⚙ Stats'}
                    </button>
                    <button onClick={() => { stopCamera(); setHasCam(null) }}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center text-sm">✕</button>
                  </div>
                </div>

                {/* Debug panel */}
                {showDebugPanel && (
                  <div className="absolute top-16 left-4 z-30 p-4 rounded-2xl bg-black/85 border border-white/10 text-white font-mono text-[9px] space-y-1 w-56">
                    <p className="text-purple-400 font-extrabold border-b border-white/10 pb-1 mb-2">DEBUG PANEL</p>
                    <p><span className="text-white/50">Detection FPS:</span> <span className="text-green-400">{detectionFps}</span></p>
                    <p><span className="text-white/50">AI Latency:</span> <span className="text-green-400">{aiLatency}ms</span></p>
                    <p><span className="text-white/50">Frames:</span> {framesProcessed}</p>
                    <p><span className="text-white/50">Tracked Objects:</span> <span className="text-yellow-400">{objectsDetected}</span></p>
                    <p><span className="text-white/50">Assets Saved:</span> {assetsSavedCount}</p>
                    <p><span className="text-white/50">Model:</span> <span className="text-blue-400">{modelLoaded ? 'YOLOv11 + IoU Tracker' : '…'}</span></p>
                    <p><span className="text-white/50">DB:</span> <span className="text-green-400">{databaseStatus}</span></p>
                    <p><span className="text-white/50">Session:</span> <span className="text-white/40 text-[8px]">{sessionId?.slice(0, 12)}</span></p>
                  </div>
                )}

                {/* Current prompt overlay (top-right) */}
                {isRecording && !awaitingNextAsset && currentFieldIdx < LIVE_FIELDS.length && LIVE_FIELDS[currentFieldIdx] && !LIVE_FIELDS[currentFieldIdx].autoFromCamera && (
                  <div className="absolute top-20 right-4 z-10 px-4 py-2.5 rounded-2xl max-w-[280px]"
                    style={{ background: 'rgba(0,0,0,0.65)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}>
                    <p className="text-[8px] text-white/50 font-bold uppercase tracking-wider mb-0.5">Say this</p>
                    <p className="text-xs text-white font-bold">{LIVE_FIELDS[currentFieldIdx].prompt}</p>
                  </div>
                )}

                {/* Awaiting next asset overlay */}
                {awaitingNextAsset && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 text-center px-8 py-5 rounded-2xl"
                    style={{ background: 'rgba(0,0,0,0.75)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div className="w-10 h-10 rounded-full border-2 border-transparent animate-spin mx-auto mb-3"
                      style={{ borderTopColor: C.pink, borderBottomColor: C.purple }} />
                    <p className="text-white font-bold text-sm">Saving…</p>
                    <p className="text-white/50 text-xs mt-1">Ready for next item</p>
                  </div>
                )}

                {/* Bottom control area */}
                <div className="relative z-10 w-full bg-gradient-to-t from-black/90 via-black/60 to-transparent p-5 space-y-4">

                  {/* Voice waveform */}
                  {isRecording && (
                    <div className="flex items-center justify-center gap-1 p-2 bg-white/5 backdrop-blur rounded-2xl max-w-sm mx-auto border border-white/5">
                      <span className="text-[8px] text-white/50 font-mono uppercase tracking-widest mr-2">Mic</span>
                      {Array.from({ length: 22 }).map((_, i) => (
                        <div key={i} className="w-[3px] rounded-full transition-all duration-75"
                          style={{ height: `${Math.max(4, Math.random() * audioLevel * 0.4)}px`, background: `linear-gradient(to top, ${C.pink}, ${C.purple})` }} />
                      ))}
                    </div>
                  )}

                  {/* Transcript display */}
                  {isRecording && (
                    <div className="p-3 rounded-2xl bg-black/50 border border-white/10 text-center font-medium max-w-lg mx-auto text-xs min-h-[46px] flex items-center justify-center">
                      {liveTranscript
                        ? <p className="text-green-400 font-mono">▶ {liveTranscript}</p>
                        : <p className="text-white/40 italic">Speak clearly to describe the asset…</p>
                      }
                    </div>
                  )}

                  {/* Dev simulator */}
                  {isRecording && (
                    <div className="max-w-lg mx-auto flex gap-2">
                      <input value={simInput} onChange={e => setSimInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && triggerSimulated()}
                        placeholder="Simulate voice (e.g. keyboard, 25, 500 per day)…"
                        className="flex-1 rounded-xl border border-white/20 bg-black/40 p-2.5 text-xs text-white placeholder-white/40 outline-none focus:border-purple-400" />
                      <button onClick={triggerSimulated}
                        className="px-4 py-2 text-white font-bold rounded-xl text-xs"
                        style={{ background: C.purple }}>Sim</button>
                    </div>
                  )}

                  {/* ── 4-Field Progress Card ── */}
                  {isRecording && (
                    <div className="max-w-lg mx-auto rounded-2xl overflow-hidden"
                      style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
                        <span className="text-[8px] font-bold text-white/50 uppercase tracking-widest">Active Asset</span>
                        <span className="text-[9px] font-bold text-white bg-white/10 px-2 py-0.5 rounded">
                          {Array.from(filledFields).filter(k => LIVE_FIELDS.some(f => f.key === k)).length}/{LIVE_FIELDS.length}
                        </span>
                      </div>
                      <div className="px-4 py-3 space-y-2">
                        {LIVE_FIELDS.map((field, fIdx) => {
                          const isFilled = filledFields.has(field.key)
                          const isCurrent = currentFieldIdx === fIdx && !awaitingNextAsset
                          const val = (currentDraft as any)[field.key]
                          const displayVal = field.key === 'rental_price' && (currentDraft as any).rental_price_structured
                            ? `₹${(currentDraft as any).rental_price_structured.price}/${(currentDraft as any).rental_price_structured.billing_unit}`
                            : val ? String(val) : ''

                          return (
                            <div key={field.key} className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all ${isCurrent ? 'animate-pulse' : ''}`}
                              style={{
                                background: isFilled ? 'rgba(34,197,94,0.1)' : isCurrent ? 'rgba(221,9,133,0.12)' : 'rgba(255,255,255,0.03)',
                                border: `1px solid ${isFilled ? 'rgba(34,197,94,0.2)' : isCurrent ? 'rgba(221,9,133,0.25)' : 'rgba(255,255,255,0.06)'}`,
                              }}>
                              <span className="text-base flex-shrink-0">{isFilled ? '✅' : isCurrent ? '▶' : '❌'}</span>
                              <div className="flex-1 min-w-0">
                                <p className={`text-[10px] font-bold ${isFilled ? 'text-green-400' : isCurrent ? 'text-pink-300' : 'text-white/30'}`}>
                                  {field.label}
                                  {field.autoFromCamera && <span className="ml-1 text-[8px] opacity-60">(auto)</span>}
                                </p>
                                {isFilled && displayVal && (
                                  <p className="text-[9px] text-white/70 truncate">{displayVal}</p>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Control buttons */}
                  <div className="flex items-center justify-between max-w-md mx-auto">
                    <button onClick={toggleTorch}
                      className={`w-11 h-11 rounded-full flex items-center justify-center text-white border border-white/10 transition-all ${torchOn ? 'bg-yellow-500 border-yellow-400' : 'bg-white/10 hover:bg-white/20'}`}>
                      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M18 6V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v2M6 10h12v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10z" />
                      </svg>
                    </button>

                    {isRecording ? (
                      <div className="flex items-center gap-3">
                        <button onClick={finaliseCurrentAsset}
                          className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-full shadow-lg flex items-center gap-1.5">
                          ✓ Save Item
                        </button>
                        <button onClick={handleStopRecording}
                          className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center text-white border-4 border-white shadow-xl font-bold text-xs">
                          ■ STOP
                        </button>
                      </div>
                    ) : (
                      <button onClick={handleStartRecording}
                        className="px-8 py-3 rounded-full text-white font-extrabold text-xs uppercase tracking-wider shadow-xl flex items-center gap-2 hover:scale-105 transition-all"
                        style={{ background: `linear-gradient(135deg, ${C.pink}, ${C.purple})` }}>
                        <span className="w-2.5 h-2.5 rounded-full bg-red-400 animate-ping" />
                        ● START RECORDING
                      </button>
                    )}

                    <button onClick={toggleCamera}
                      className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white border border-white/10 transition-all">
                      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                      </svg>
                    </button>
                  </div>

                  {/* Asset counter */}
                  <div className="text-center">
                    <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest">
                      📦 Session: <span className="text-white font-extrabold">{assets.length} Asset{assets.length !== 1 ? 's' : ''}</span>
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* Camera start workspace */
              <div className="rounded-3xl bg-white shadow-sm overflow-hidden p-8 flex flex-col items-center justify-center text-center space-y-6"
                style={{ border: '1px solid rgba(0,0,0,0.05)' }}>
                <div className="w-20 h-20 rounded-3xl bg-purple-50 flex items-center justify-center text-purple-600">
                  <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" />
                  </svg>
                </div>
                <div className="max-w-md">
                  <h2 className="text-xl font-extrabold tracking-tight">Immersive Live Camera Capture</h2>
                  <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                    {selectedIndustry
                      ? `AI is configured for ${INDUSTRIES[selectedIndustry].emoji} ${selectedIndustry} — only ${selectedIndustry} assets will be detected for maximum accuracy.`
                      : 'Select an industry above to enable taxonomy-filtered AI detection.'}
                  </p>
                </div>
                <div className="flex gap-3">
                  {selectedIndustry ? (
                    <button onClick={startCamera}
                      className="px-6 py-3 text-white rounded-full text-xs font-bold shadow flex items-center gap-2 hover:scale-105 transition-all"
                      style={{ background: `linear-gradient(135deg, ${C.pink}, ${C.purple})` }}>
                      {INDUSTRIES[selectedIndustry].emoji} Open {selectedIndustry} Camera
                    </button>
                  ) : (
                    <button onClick={() => setShowIndustryGate(true)}
                      className="px-6 py-3 text-white rounded-full text-xs font-bold shadow"
                      style={{ background: `linear-gradient(135deg, ${C.blue}, ${C.deep})` }}>
                      Choose Industry First
                    </button>
                  )}
                </div>

                {/* Dev simulator */}
                <div className="w-full max-w-lg mt-2 p-4 rounded-2xl border border-dashed bg-gray-50/50 text-left"
                  style={{ borderColor: 'rgba(124,39,125,0.2)' }}>
                  <p className="text-[10px] font-bold text-purple-600 mb-2 uppercase tracking-wider">Simulate Voice (Dev)</p>
                  <div className="flex gap-2">
                    <input value={simInput} onChange={e => setSimInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && triggerSimulated()}
                      placeholder="e.g. keyboard, 25, 500 rupees per day…"
                      className="flex-1 rounded-lg border bg-white p-2.5 text-xs outline-none focus:border-purple-400"
                      style={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                    <button onClick={triggerSimulated}
                      className="px-4 py-2 text-white font-bold rounded-lg text-[10px]"
                      style={{ background: C.purple }}>Send</button>
                  </div>
                </div>
              </div>
            )
          ) : (
            /* ── MODULAR IMPORT WORKSPACE ── */
            <div className="space-y-6">
              <IndustrySelector
                selectedIndustry={selectedIndustry}
                onSelectIndustry={(ind) => handleSelectIndustry(ind)}
              />

              {selectedIndustry ? (
                <div className="space-y-6">
                  {/* Module Navigation Tabs */}
                  <div className="flex items-center gap-1.5 overflow-x-auto p-1.5 bg-gray-900/80 rounded-2xl border border-white/10 no-scrollbar">
                    {[
                      { id: 'images', label: 'Images', emoji: '🖼' },
                      { id: 'video', label: 'Video', emoji: '🎬' },
                      { id: 'audio', label: 'Audio', emoji: '🎵' },
                      { id: 'pdf', label: 'PDF', emoji: '📄' },
                      { id: 'excel', label: 'Excel / CSV', emoji: '📊' },
                      { id: 'word', label: 'Word', emoji: '📝' },
                      { id: 'barcode', label: 'Barcode / QR', emoji: '📦' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setActiveImportModule(m.id as any)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                          activeImportModule === m.id
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 scale-105'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <span>{m.emoji}</span> {m.label}
                      </button>
                    ))}
                  </div>

                  {/* Active Import Module Container */}
                  <div>
                    {activeImportModule === 'images' && (
                      <ImageImportModule
                        industry={selectedIndustry}
                        sessionId={sessionId}
                        onAssetsDetected={async (detected) => {
                          for (const ast of detected) {
                            await saveAssetToBackend({ ...ast, session_id: sessionId, status: 'Pending', missing_fields: [] })
                          }
                          fetchAssets()
                        }}
                      />
                    )}
                    {activeImportModule === 'video' && (
                      <VideoImportModule
                        industry={selectedIndustry}
                        sessionId={sessionId}
                        onAssetsDetected={async (detected) => {
                          for (const ast of detected) {
                            await saveAssetToBackend({ ...ast, session_id: sessionId, status: 'Pending', missing_fields: [] })
                          }
                          fetchAssets()
                        }}
                      />
                    )}
                    {activeImportModule === 'audio' && (
                      <AudioImportModule
                        industry={selectedIndustry}
                        sessionId={sessionId}
                        onAssetsDetected={async (detected) => {
                          for (const ast of detected) {
                            await saveAssetToBackend({ ...ast, session_id: sessionId, status: 'Pending', missing_fields: [] })
                          }
                          fetchAssets()
                        }}
                      />
                    )}
                    {activeImportModule === 'pdf' && (
                      <PdfImportModule
                        industry={selectedIndustry}
                        sessionId={sessionId}
                        onAssetsDetected={async (detected) => {
                          for (const ast of detected) {
                            await saveAssetToBackend({ ...ast, session_id: sessionId, status: 'Pending', missing_fields: [] })
                          }
                          fetchAssets()
                        }}
                      />
                    )}
                    {activeImportModule === 'excel' && (
                      <ExcelImportModule
                        industry={selectedIndustry}
                        sessionId={sessionId}
                        onAssetsDetected={async (detected) => {
                          for (const ast of detected) {
                            await saveAssetToBackend({ ...ast, session_id: sessionId, status: 'Pending', missing_fields: [] })
                          }
                          fetchAssets()
                        }}
                      />
                    )}
                    {activeImportModule === 'word' && (
                      <WordImportModule
                        industry={selectedIndustry}
                        sessionId={sessionId}
                        onAssetsDetected={async (detected) => {
                          for (const ast of detected) {
                            await saveAssetToBackend({ ...ast, session_id: sessionId, status: 'Pending', missing_fields: [] })
                          }
                          fetchAssets()
                        }}
                      />
                    )}
                    {activeImportModule === 'barcode' && (
                      <BarcodeImportModule
                        industry={selectedIndustry}
                        sessionId={sessionId}
                        onAssetsDetected={async (detected) => {
                          for (const ast of detected) {
                            await saveAssetToBackend({ ...ast, session_id: sessionId, status: 'Pending', missing_fields: [] })
                          }
                          fetchAssets()
                        }}
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-gray-900/50 rounded-2xl p-8 border border-white/10 text-center">
                  <p className="text-gray-400 text-sm mb-4">Please select a mandatory industry taxonomy to unlock import modules.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="lg:col-span-5 space-y-5">

          {/* Stats */}
          <div className="p-5 rounded-2xl bg-white shadow-sm" style={{ border: '1px solid rgba(0,0,0,0.05)' }}>
            <h3 className="font-extrabold text-sm mb-3">Session Progress</h3>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Total', val: assets.length, color: C.purple, bg: 'rgba(124,39,125,0.06)' },
                { label: 'Approved', val: approved, color: '#16a34a', bg: 'rgba(34,197,94,0.06)' },
                { label: 'Pending', val: pending, color: '#d97706', bg: 'rgba(245,158,11,0.06)' },
                { label: 'Missing', val: missing, color: '#dc2626', bg: 'rgba(220,38,38,0.06)' },
              ].map(stat => (
                <div key={stat.label} className="p-3 rounded-xl text-center" style={{ background: stat.bg }}>
                  <p className="text-[8px] font-bold uppercase tracking-wider" style={{ color: stat.color }}>{stat.label}</p>
                  <p className="text-lg font-extrabold mt-0.5" style={{ color: stat.color }}>{stat.val}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Filters + Bulk */}
          <div className="p-4 rounded-2xl bg-white shadow-sm space-y-3" style={{ border: '1px solid rgba(0,0,0,0.05)' }}>
            <div className="flex gap-2">
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search assets, SKU, category…"
                className="flex-1 rounded-lg border bg-gray-50 px-3 py-2 text-xs outline-none focus:border-purple-400"
                style={{ borderColor: 'rgba(0,0,0,0.1)' }} />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {['All', 'Approved', 'Pending', 'Missing Fields'].map(f => (
                <button key={f} onClick={() => setStatusFilter(f)}
                  className={`px-3 py-1 rounded-full text-[9px] font-bold border transition-all ${statusFilter === f ? 'text-white border-transparent' : 'bg-white text-gray-500'}`}
                  style={statusFilter === f ? { background: `linear-gradient(135deg, ${C.pink}, ${C.purple})` } : { borderColor: 'rgba(0,0,0,0.1)' }}>
                  {f}
                </button>
              ))}
            </div>
            {filtered.length > 0 && (
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={selectedIds.length === filtered.length}
                    onChange={() => setSelectedIds(selectedIds.length === filtered.length ? [] : filtered.map(a => a.id || '').filter(Boolean))}
                    className="rounded" />
                  <span className="text-gray-600">Select all ({selectedIds.length})</span>
                </label>
                <div className="flex gap-2">
                  <button onClick={handleBulkApprove} disabled={!selectedIds.length}
                    className="text-green-600 hover:underline disabled:opacity-40 text-[10px] font-bold">Approve</button>
                  <span className="text-gray-300">|</span>
                  <button onClick={handleBulkDelete} disabled={!selectedIds.length}
                    className="text-red-500 hover:underline disabled:opacity-40 text-[10px] font-bold">Delete</button>
                </div>
              </div>
            )}
          </div>

          {/* Asset Cards */}
          <div className="space-y-4">
            {filtered.length === 0 && (
              <div className="text-center p-10 bg-white rounded-2xl text-gray-400 text-xs shadow-sm"
                style={{ border: '1px solid rgba(0,0,0,0.05)' }}>
                <svg viewBox="0 0 24 24" className="w-10 h-10 mx-auto mb-3 opacity-20" fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" />
                </svg>
                {assets.length === 0
                  ? (sourceMode === 'live' ? 'Start recording and show items to the camera.' : 'Upload files to begin asset extraction.')
                  : 'No assets match current filters.'}
              </div>
            )}

            <AnimatePresence>
              {filtered.map((asset, index) => {
                const realIndex = assets.findIndex(a => a.id === asset.id)
                const isApproved = asset.status === 'Approved'
                const hasMissing = asset.status === 'Missing Fields'
                const imageUrl = getAssetImageUrl(asset)
                const isEditing = editingIndex === realIndex

                return (
                  <motion.div key={asset.id || index}
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
                    className="rounded-2xl bg-white shadow-sm overflow-hidden"
                    style={{ border: `1px solid ${isApproved ? 'rgba(34,197,94,0.2)' : hasMissing ? 'rgba(220,38,38,0.2)' : 'rgba(0,0,0,0.06)'}` }}>

                    <div className="flex items-start gap-3 p-4">
                      <input type="checkbox" checked={selectedIds.includes(asset.id || '')}
                        onChange={() => {
                          const id = asset.id || ''
                          setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
                        }} className="mt-1 rounded flex-shrink-0" />

                      {/* Asset image */}
                      <div className="w-24 h-20 rounded-xl overflow-hidden flex-shrink-0 relative border bg-gray-100 cursor-pointer group"
                        style={{ borderColor: 'rgba(0,0,0,0.08)' }}
                        onClick={() => { const url = getAssetImageUrl(asset); if (url) { setLightboxUrl(url); setLightboxAsset(asset) } }}>
                        {imageUrl ? (
                          <img src={imageUrl} alt={asset.name}
                            className="w-full h-full object-cover transition-transform group-hover:scale-105"
                            onError={e => {
                              const t = e.target as HTMLImageElement
                              if (asset.crop_frame && !t.src.includes('/frames/')) t.src = `/static/frames/${asset.best_frame}`
                              else t.style.display = 'none'
                            }} />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-2xl">
                            {asset.industry ? INDUSTRIES[asset.industry as IndustryKey]?.emoji || '📦' : '📦'}
                          </div>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          style={{ background: 'rgba(0,0,0,0.5)' }}>
                          <span className="text-white text-[9px] font-bold bg-white/20 px-2 py-1 rounded-lg">👁 View</span>
                        </div>
                        <div className="absolute bottom-0 inset-x-0 py-0.5 text-center text-[7px] font-mono text-white"
                          style={{ background: 'rgba(0,0,0,0.55)' }}>
                          {asset.crop_frame ? '✂ Cropped' : asset.best_frame ? '◻ Frame' : 'No Frame'}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-extrabold text-sm text-gray-800 truncate">{asset.name}</h4>
                            <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                              {asset.sku || 'No SKU'} · {asset.confidence}% conf
                            </p>
                            <div className="flex gap-1.5 mt-1 flex-wrap">
                              {asset.category && (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[8px] font-bold"
                                  style={{ background: 'rgba(124,39,125,0.08)', color: C.purple }}>
                                  {asset.category}
                                </span>
                              )}
                              {asset.industry && (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[8px] font-bold"
                                  style={{ background: 'rgba(221,9,133,0.07)', color: C.pink }}>
                                  {INDUSTRIES[asset.industry as IndustryKey]?.emoji} {asset.industry}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            {isApproved ? (
                              <span className="px-2 py-0.5 rounded-full text-[8px] font-bold bg-green-50 text-green-700 border border-green-200">✓ Approved</span>
                            ) : hasMissing ? (
                              <span className="px-2 py-0.5 rounded-full text-[8px] font-bold bg-red-50 text-red-600 border border-red-200 animate-pulse">❌ Missing</span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[8px] font-bold bg-amber-50 text-amber-700 border border-amber-200">⏳ Pending</span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-3 mt-2 text-[10px] text-gray-500">
                          <span>Qty: <strong>{asset.quantity}</strong></span>
                          <span>₹<strong>{asset.rental_price}/day</strong></span>
                          {asset.condition && <span className="capitalize">{asset.condition}</span>}
                        </div>
                      </div>
                    </div>

                    {hasMissing && asset.missing_fields.length > 0 && (
                      <div className="mx-4 mb-3 p-2.5 rounded-xl bg-red-50 border border-red-100">
                        {asset.missing_fields.map(f => (
                          <p key={f} className="text-red-600 text-[10px] font-bold">❌ {f} missing</p>
                        ))}
                      </div>
                    )}

                    {/* Edit form */}
                    <div className="border-t border-gray-50">
                      <button onClick={() => setEditingIndex(isEditing ? null : realIndex)}
                        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-gray-50 transition-colors text-left">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Edit Details</span>
                        <svg viewBox="0 0 24 24" className={`w-3.5 h-3.5 text-gray-400 transition-transform ${isEditing ? 'rotate-180' : ''}`}
                          fill="none" stroke="currentColor" strokeWidth={2.5}><polyline points="6 9 12 15 18 9" /></svg>
                      </button>
                      <AnimatePresence>
                        {isEditing && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden">
                            <div className="px-4 pb-4 space-y-3">
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                {[
                                  { label: 'Asset Name', key: 'name', type: 'text' },
                                  { label: 'Category', key: 'category', type: 'text' },
                                  { label: 'Quantity', key: 'quantity', type: 'number' },
                                  { label: 'Rental Price (₹/day)', key: 'rental_price', type: 'number' },
                                  { label: 'Material', key: 'material', type: 'text' },
                                  { label: 'Color', key: 'color', type: 'text' },
                                ].map(field => (
                                  <div key={field.key}>
                                    <label className="block text-[8px] uppercase tracking-wider text-gray-400 font-bold mb-0.5">{field.label}</label>
                                    <input type={field.type} value={(asset as any)[field.key] || ''}
                                      onChange={e => handleUpdateAsset(realIndex, { ...asset, [field.key]: field.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value })}
                                      className="w-full rounded-lg border bg-gray-50 p-1.5 text-xs outline-none focus:border-purple-400"
                                      style={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                                  </div>
                                ))}
                              </div>
                              <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                                <button onClick={() => handleDelete(realIndex)}
                                  className="text-red-500 hover:text-red-700 text-[10px] font-bold">Delete</button>
                                {!isApproved && (
                                  <button onClick={() => { handleApprove(realIndex); setEditingIndex(null) }}
                                    className="px-4 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-full text-[10px] font-bold shadow-sm">
                                    ✓ Approve
                                  </button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>

          {/* Export */}
          {assets.length > 0 && (
            <button onClick={handleExportExcel} disabled={exporting}
              className="w-full py-4 rounded-2xl text-white font-extrabold text-xs tracking-wider transition-all shadow-md hover:opacity-95 disabled:opacity-50"
              style={{ background: `linear-gradient(135deg, ${C.pink}, ${C.purple})` }}>
              {exporting ? '⏳ Compiling Excel…' : '⬇ Export Session as Excel'}
            </button>
          )}
        </div>
      </div>
    </main>
  )
}

export default function CapturePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center text-xs text-gray-400" style={{ background: '#f2f2f7' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-transparent animate-spin"
            style={{ borderTopColor: '#dd0985', borderBottomColor: '#7c277d' }} />
          Loading Capture Workspace…
        </div>
      </div>
    }>
      <CapturePageContent />
    </Suspense>
  )
}
