'use client'

import React from 'react'
import { INDUSTRY_LIST, IndustryKey } from '@/lib/taxonomy'

interface IndustrySelectorProps {
  selectedIndustry: IndustryKey | null
  onSelectIndustry: (industry: IndustryKey) => void
}

export default function IndustrySelector({ selectedIndustry, onSelectIndustry }: IndustrySelectorProps) {
  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6 rounded-2xl border border-white/10 shadow-2xl mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="text-2xl">🏢</span> Select Target Industry Taxonomy
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Mandatory Filter
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            AI detection and speech recognition will strictly ignore objects outside the chosen taxonomy.
          </p>
        </div>
        {selectedIndustry && (
          <div className="text-right">
            <span className="text-xs text-gray-400">Active Pipeline Filter:</span>
            <div className="text-sm font-semibold text-emerald-400 flex items-center justify-end gap-1">
              <span>{INDUSTRY_LIST.find(i => i.key === selectedIndustry)?.emoji}</span>
              {selectedIndustry}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {INDUSTRY_LIST.map((ind) => {
          const isSelected = selectedIndustry === ind.key
          return (
            <button
              key={ind.key}
              onClick={() => onSelectIndustry(ind.key)}
              className={`relative text-left p-5 rounded-xl border transition-all duration-300 transform hover:-translate-y-1 ${
                isSelected
                  ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/30 border-blue-500 shadow-lg shadow-blue-500/20 ring-2 ring-blue-400/50'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-4xl">{ind.emoji}</span>
                {isSelected && (
                  <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-white mb-1">{ind.label}</h3>
              <p className="text-xs text-gray-400 mb-3 leading-relaxed">{ind.tagline}</p>
              
              <div className="flex flex-wrap gap-1">
                {ind.previewItems.slice(0, 4).map((item, idx) => (
                  <span key={idx} className="text-[10px] bg-white/10 text-gray-300 px-2 py-0.5 rounded-md">
                    {item}
                  </span>
                ))}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
