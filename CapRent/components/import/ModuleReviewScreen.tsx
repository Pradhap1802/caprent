'use client'

import React, { useState } from 'react'

export interface CustomField {
  key: string
  value: string
}

export interface DetectedAsset {
  id: string
  temp_id?: string
  name: string
  category: string
  quantity: number
  rental_price: number
  confidence: number
  best_frame?: string
  industry?: string
  transcript?: string
  status?: string
  missing_fields?: string[]
  custom_fields?: CustomField[]
  [key: string]: any
}

interface ModuleReviewScreenProps {
  assets: DetectedAsset[]
  onUpdateAsset: (updated: DetectedAsset) => void
  onDeleteAsset: (id: string) => void
  onApproveAsset?: (id: string) => void
  onMergeAssets?: (selectedIds: string[]) => void
  onSplitAsset?: (id: string) => void
  industry?: string
}

export default function ModuleReviewScreen({
  assets,
  onUpdateAsset,
  onDeleteAsset,
  onApproveAsset,
  onMergeAssets,
  onSplitAsset,
  industry,
}: ModuleReviewScreenProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<DetectedAsset>>({})

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const startEdit = (asset: DetectedAsset) => {
    setEditingId(asset.id)
    setEditForm({ ...asset })
  }

  const saveEdit = () => {
    if (editingId && editForm) {
      onUpdateAsset(editForm as DetectedAsset)
      setEditingId(null)
      setEditForm({})
    }
  }

  const handleAddField = () => {
    const currentFields = editForm.custom_fields || []
    setEditForm({
      ...editForm,
      custom_fields: [...currentFields, { key: '', value: '' }],
    })
  }

  const handleCustomFieldChange = (index: number, key: string, value: string) => {
    const currentFields = [...(editForm.custom_fields || [])]
    currentFields[index] = { key, value }
    setEditForm({ ...editForm, custom_fields: currentFields })
  }

  if (assets.length === 0) {
    return (
      <div className="bg-gray-900/50 rounded-2xl p-8 border border-white/10 text-center">
        <span className="text-4xl block mb-2">📋</span>
        <h3 className="text-lg font-semibold text-gray-300">No Detected Assets Yet</h3>
        <p className="text-xs text-gray-500 mt-1">
          Use the processing module above to capture or import assets for verification.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-gray-900/80 p-4 rounded-xl border border-white/10">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span>🔎</span> Asset Verification & Review Queue
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
              {assets.length} items
            </span>
          </h3>
          <p className="text-xs text-gray-400">Review, modify attributes, approve, merge or split detected items.</p>
        </div>

        {selectedIds.length >= 2 && onMergeAssets && (
          <button
            onClick={() => {
              onMergeAssets(selectedIds)
              setSelectedIds([])
            }}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-lg shadow-lg flex items-center gap-1 transition"
          >
            <span>🔀</span> Merge ({selectedIds.length}) Selected
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assets.map((asset) => {
          const isEditing = editingId === asset.id
          const isSelected = selectedIds.includes(asset.id)

          return (
            <div
              key={asset.id}
              className={`relative rounded-2xl border transition-all duration-300 overflow-hidden ${
                isSelected
                  ? 'border-purple-500 bg-purple-950/20 shadow-lg shadow-purple-500/10'
                  : 'border-white/10 bg-gray-900/80 hover:border-white/20'
              }`}
            >
              {/* Card Header & Image */}
              <div className="relative h-44 bg-black/40 overflow-hidden group">
                {asset.best_frame ? (
                  <img
                    src={asset.best_frame.startsWith('http') ? asset.best_frame : `/static/${asset.best_frame}`}
                    alt={asset.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-gray-500">
                    <span className="text-3xl mb-1">📦</span>
                    <span className="text-xs">No Image Preview</span>
                  </div>
                )}
                
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(asset.id)}
                    className="w-4 h-4 rounded border-gray-600 bg-gray-800 text-purple-600 focus:ring-purple-500"
                  />
                  {industry && (
                    <span className="text-[10px] bg-black/60 backdrop-blur-md text-gray-200 px-2.5 py-1 rounded-full border border-white/10">
                      {industry}
                    </span>
                  )}
                </div>

                <div className="absolute top-3 right-3">
                  <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold backdrop-blur-md ${
                    asset.confidence >= 80 ? 'bg-emerald-500/80 text-white' : 'bg-amber-500/80 text-white'
                  }`}>
                    {asset.confidence}% Conf.
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 space-y-4">
                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] uppercase text-gray-400 font-bold">Asset Name</label>
                      <input
                        type="text"
                        value={editForm.name || ''}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full bg-black/40 border border-white/20 rounded-lg p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] uppercase text-gray-400 font-bold">Category</label>
                        <input
                          type="text"
                          value={editForm.category || ''}
                          onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                          className="w-full bg-black/40 border border-white/20 rounded-lg p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase text-gray-400 font-bold">Quantity</label>
                        <input
                          type="number"
                          value={editForm.quantity ?? 1}
                          onChange={(e) => setEditForm({ ...editForm, quantity: parseInt(e.target.value) || 1 })}
                          className="w-full bg-black/40 border border-white/20 rounded-lg p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-gray-400 font-bold">Rental Price (₹/day)</label>
                      <input
                        type="number"
                        value={editForm.rental_price ?? 0}
                        onChange={(e) => setEditForm({ ...editForm, rental_price: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-black/40 border border-white/20 rounded-lg p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    {/* Custom Attributes Editor */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] uppercase text-purple-400 font-bold">Custom Attributes</label>
                        <button
                          type="button"
                          onClick={handleAddField}
                          className="text-[10px] text-blue-400 hover:underline"
                        >
                          + Add Field
                        </button>
                      </div>
                      <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                        {(editForm.custom_fields || []).map((cf, idx) => (
                          <div key={idx} className="flex gap-1">
                            <input
                              type="text"
                              placeholder="Attribute"
                              value={cf.key}
                              onChange={(e) => handleCustomFieldChange(idx, e.target.value, cf.value)}
                              className="w-1/2 bg-black/40 border border-white/10 rounded p-1 text-[11px] text-white"
                            />
                            <input
                              type="text"
                              placeholder="Value"
                              value={cf.value}
                              onChange={(e) => handleCustomFieldChange(idx, cf.key, e.target.value)}
                              className="w-1/2 bg-black/40 border border-white/10 rounded p-1 text-[11px] text-white"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={saveEdit}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-1.5 rounded-lg text-xs font-semibold"
                      >
                        Save Changes
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 bg-gray-700 hover:bg-gray-600 text-gray-300 py-1.5 rounded-lg text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <h4 className="text-base font-bold text-white leading-tight">{asset.name}</h4>
                      <span className="inline-block mt-1 text-[11px] text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                        {asset.category || 'General'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-black/30 p-2.5 rounded-xl border border-white/5 text-xs">
                      <div>
                        <span className="text-gray-400 text-[10px] block">Quantity</span>
                        <span className="font-bold text-white">{asset.quantity} units</span>
                      </div>
                      <div>
                        <span className="text-gray-400 text-[10px] block">Rental Rate</span>
                        <span className="font-bold text-emerald-400">₹{asset.rental_price}/day</span>
                      </div>
                    </div>

                    {/* Speech Transcript Preview */}
                    {asset.transcript && (
                      <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 text-[11px]">
                        <span className="text-gray-400 block font-semibold text-[10px] mb-0.5">🎙 Voice Note</span>
                        <p className="text-gray-300 italic">"{asset.transcript}"</p>
                      </div>
                    )}

                    {/* Dynamic Custom Attributes */}
                    {asset.custom_fields && asset.custom_fields.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">
                          Dynamic Attributes
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {asset.custom_fields.map((cf, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-300 px-2 py-0.5 rounded-md"
                            >
                              <strong className="text-gray-400">{cf.key}:</strong> {cf.value}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Controls */}
                    <div className="flex items-center gap-1.5 pt-2 border-t border-white/10 text-xs">
                      <button
                        onClick={() => startEdit(asset)}
                        className="flex-1 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"
                      >
                        ✏️ Edit
                      </button>
                      {onSplitAsset && asset.quantity > 1 && (
                        <button
                          onClick={() => onSplitAsset(asset.id)}
                          className="px-2.5 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg border border-amber-500/30 transition"
                          title="Split into individual items"
                        >
                          ✂️ Split
                        </button>
                      )}
                      {onApproveAsset && (
                        <button
                          onClick={() => onApproveAsset(asset.id)}
                          className="px-2.5 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg border border-emerald-500/30 transition"
                          title="Approve Asset"
                        >
                          ✓
                        </button>
                      )}
                      <button
                        onClick={() => onDeleteAsset(asset.id)}
                        className="px-2 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 rounded-lg border border-rose-500/30 transition"
                        title="Delete Asset"
                      >
                        🗑
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
