'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Session {
  id: string
  name: string
  video_source: string
  status: string
  total_assets: number
  completed_assets: number
  processing_time_sec: number
  created_at: string
}

interface Stats {
  totalAssets: number
  approvedAssets: number
  pendingAssets: number
  missingFieldsAssets: number
  totalSessions: number
  timeSavedMinutes: number
  avgProcessingTime: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [sessions, setSessions] = useState<Session[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  
  // New session modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newSessionName, setNewSessionName] = useState('')
  const [newSessionSource, setNewSessionSource] = useState('upload') // 'upload' or 'live'
  const [creating, setCreating] = useState(false)

  const fetchDashboardData = async () => {
    try {
      // Fetch stats
      const statsRes = await fetch('/api/dashboard/stats')
      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      }

      // Fetch sessions
      const sessionsRes = await fetch('/api/sessions')
      if (sessionsRes.ok) {
        const sessionsData = await sessionsRes.json()
        setSessions(sessionsData)
      }
    } catch (err) {
      console.error('Failed to load dashboard data', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSessionName.trim()) return
    setCreating(true)

    try {
      const formData = new FormData()
      formData.append('name', newSessionName)
      formData.append('video_source', newSessionSource)

      const res = await fetch('/api/sessions', {
        method: 'POST',
        body: formData
      })

      if (!res.ok) throw new Error('Failed to create session')
      
      const newSession = await res.json()
      
      // Close modal and redirect to capture workspace
      setIsModalOpen(false)
      setNewSessionName('')
      
      // Route directly to the capture page with the new session ID and source
      router.push(`/capture?session_id=${newSession.id}&source=${newSessionSource}`)
    } catch (err) {
      console.error(err)
      alert('Error creating import session')
    } finally {
      setCreating(false)
    }
  }

  return (
    <main className="relative min-h-screen flex bg-[#f8f8f8] text-[#060412]">
      
      {/* ── Sidebar ────────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-64 border-r border-black/[0.06] bg-white p-6 justify-between">
        <div className="space-y-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-tr from-[#dd0985] to-[#7c277d]">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="white" strokeWidth={2.5}>
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="font-heading font-extrabold text-[1.15rem] tracking-tight">
              Rent<span style={{
                background: 'linear-gradient(135deg, #dd0985, #7c277d)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>Asst</span>
            </span>
          </Link>

          {/* Nav List */}
          <nav className="space-y-1">
            {[
              { label: 'Dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z', active: true, href: '/dashboard' },
              { label: 'Capture Studio', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z', active: false, href: '/capture' },
              { label: 'Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', active: false, href: '/dashboard' },
            ].map(item => (
              <Link 
                key={item.label} 
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
                  item.active 
                    ? 'bg-gradient-to-r from-purple-50 to-pink-50 text-[#7c277d] border-l-[3px] border-[#dd0985]' 
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d={item.icon} />
                </svg>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* User Card */}
        <div className="p-3 bg-gray-50/70 rounded-2xl border border-black/[0.04] flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-purple-100 text-[#7c277d] font-bold flex items-center justify-center text-xs">
            AU
          </div>
          <div>
            <h4 className="text-[11px] font-bold text-gray-800 leading-none">Auditor Account</h4>
            <span className="text-[9px] text-gray-400">RentAsst Staging</span>
          </div>
        </div>
      </aside>

      {/* ── Main Content Area ──────────────────────────────── */}
      <section className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="border-b border-black/[0.06] bg-white px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-heading font-extrabold tracking-tight">Audit Dashboard</h1>
            <p className="text-xs text-gray-500">RentAsst AI Smart Asset Capture Session Overview</p>
          </div>
          
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 rounded-full text-white font-heading font-semibold text-xs tracking-wider transition-all duration-200 hover:opacity-95 shadow-md flex items-center gap-1.5"
            style={{ background: 'linear-gradient(135deg, #dd0985 0%, #7c277d 100%)' }}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Create New Session
          </button>
        </header>

        {/* Dashboard Panels */}
        <div className="flex-1 p-6 md:p-8 space-y-8 overflow-y-auto max-w-7xl w-full mx-auto">
          
          {/* 1. Analytics Cards */}
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-28 rounded-2xl bg-white border border-gray-100" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Card 1: Today's Imports */}
              <div className="p-5 rounded-2xl bg-white border border-black/[0.05] shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">Total Assets</span>
                  <div className="w-7 h-7 rounded-lg bg-pink-50 text-[#dd0985] flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                  </div>
                </div>
                <div className="mt-2">
                  <h3 className="text-2xl font-bold tracking-tight">{stats?.totalAssets || 0}</h3>
                  <span className="text-[9px] text-green-500 font-semibold flex items-center gap-1 mt-0.5">
                    ✓ Compiled import templates
                  </span>
                </div>
              </div>

              {/* Card 2: Completed / Approved */}
              <div className="p-5 rounded-2xl bg-white border border-black/[0.05] shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">Approved Assets</span>
                  <div className="w-7 h-7 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="20 6 9 17 4 12" /></svg>
                  </div>
                </div>
                <div className="mt-2">
                  <h3 className="text-2xl font-bold tracking-tight text-green-600">{stats?.approvedAssets || 0}</h3>
                  <span className="text-[9px] text-gray-400 font-semibold mt-0.5">
                    Ready for direct import
                  </span>
                </div>
              </div>

              {/* Card 3: Missing Fields (Errors) */}
              <div className="p-5 rounded-2xl bg-white border border-black/[0.05] shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">Missing Fields</span>
                  <div className="w-7 h-7 rounded-lg bg-red-50 text-red-500 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                  </div>
                </div>
                <div className="mt-2">
                  <h3 className="text-2xl font-bold tracking-tight text-red-500">{stats?.missingFieldsAssets || 0}</h3>
                  <span className="text-[9px] text-red-400 font-semibold mt-0.5">
                    ❌ Action required
                  </span>
                </div>
              </div>

              {/* Card 4: Estimated Time Saved */}
              <div className="p-5 rounded-2xl bg-white border border-black/[0.05] shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">Estimated Time Saved</span>
                  <div className="w-7 h-7 rounded-lg bg-purple-50 text-[#7c277d] flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                  </div>
                </div>
                <div className="mt-2">
                  <h3 className="text-2xl font-bold tracking-tight text-[#7c277d]">
                    {stats ? Math.round(stats.timeSavedMinutes) : 0} min
                  </h3>
                  <span className="text-[9px] text-gray-400 font-semibold mt-0.5">
                    Compared to manual typing
                  </span>
                </div>
              </div>

            </div>
          )}

          {/* 2. Recent Sessions Queue */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-heading font-bold text-sm">Recent Import Sessions ({sessions.length})</h3>
              <button 
                onClick={fetchDashboardData}
                className="text-[10px] font-semibold text-[#dd0985] hover:underline"
              >
                Refresh List
              </button>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 rounded-xl bg-white border border-gray-100 animate-pulse" />
                ))}
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center p-12 bg-white rounded-2xl border border-black/[0.05] text-gray-400 text-xs">
                No import sessions active. Click "Create New Session" above to start.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {sessions.map(s => {
                  const isProcessing = s.status === 'Processing'
                  const isError = s.status === 'Error'
                  const progressPct = s.total_assets > 0 
                    ? Math.round((s.completed_assets / s.total_assets) * 100)
                    : 100

                  return (
                    <div 
                      key={s.id}
                      className="p-5 rounded-2xl bg-white border border-black/[0.05] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-md"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-heading font-extrabold text-sm text-gray-800">{s.name}</h4>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                            s.video_source === 'live' 
                              ? 'bg-purple-50 text-[#7c277d] border border-purple-100'
                              : 'bg-blue-50 text-blue-600 border border-blue-100'
                          }`}>
                            {s.video_source === 'live' ? '🎥 Live Mic/Camera' : '📁 Video Upload'}
                          </span>
                        </div>
                        
                        <div className="text-[10px] text-gray-400 space-x-3">
                          <span>Session ID: <strong className="font-mono">{s.id}</strong></span>
                          <span>•</span>
                          <span>Created: {new Date(s.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Progress Stats bar */}
                      <div className="w-full sm:w-48 space-y-1">
                        <div className="flex justify-between text-[9px] font-semibold text-gray-500">
                          <span>Assets Audit Progress</span>
                          <span>{s.completed_assets}/{s.total_assets} ({progressPct}%)</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-[#dd0985] to-[#7c277d] transition-all duration-500" 
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      {/* Status and Action button */}
                      <div className="flex items-center gap-4 justify-between sm:justify-end">
                        <div className="flex items-center gap-1.5">
                          {isProcessing ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 animate-pulse border border-amber-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              Analyzing Video...
                            </span>
                          ) : (
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              isError 
                                ? 'bg-red-50 text-red-700 border border-red-200' 
                                : 'bg-green-50 text-green-700 border border-green-200'
                            }`}>
                              {isError ? '❌ Error' : '✓ Completed'}
                            </span>
                          )}
                        </div>

                        <Link 
                          href={`/capture?session_id=${s.id}&source=${s.video_source}`}
                          className="px-4 py-2 border rounded-full text-[11px] font-bold transition-all hover:bg-gray-50"
                          style={{ borderColor: 'rgba(6,4,18,0.1)' }}
                        >
                          Open Workspace →
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

        </div>
      </section>

      {/* ── Modal Dialog: Create Session ───────────────────── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-md p-6 md:p-8 bg-white rounded-3xl border shadow-2xl z-10"
            >
              <div className="absolute top-0 left-0 right-0 h-[3px]"
                style={{ background: 'linear-gradient(90deg, #dd0985 0%, #7c277d 100%)' }} />

              <h3 className="font-heading font-extrabold text-base mb-2">Create Import Session</h3>
              <p className="text-xs text-gray-500 mb-6">Specify parameters for the RentAsst AI capture pipeline.</p>

              <form onSubmit={handleCreateSession} className="space-y-4">
                <div>
                  <label className="block text-[9px] uppercase tracking-wider font-semibold mb-1.5 text-gray-400">Session Name</label>
                  <input
                    type="text"
                    required
                    value={newSessionName}
                    onChange={(e) => setNewSessionName(e.target.value)}
                    placeholder="e.g. sorela-jewelry-june-batch"
                    className="w-full rounded-xl border p-3 text-xs outline-none focus:border-[#dd0985]"
                  />
                </div>

                <div>
                  <label className="block text-[9px] uppercase tracking-wider font-semibold mb-1.5 text-gray-400">Capture Feed Source</label>
                  <div className="grid grid-cols-2 gap-3">
                    
                    <button
                      type="button"
                      onClick={() => setNewSessionSource('upload')}
                      className={`p-3.5 rounded-xl border text-left transition-all flex flex-col gap-1.5 ${
                        newSessionSource === 'upload'
                          ? 'border-[#dd0985] bg-pink-50/20'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <svg viewBox="0 0 24 24" className={`w-5 h-5 ${newSessionSource === 'upload' ? 'text-[#dd0985]' : 'text-gray-400'}`} fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                      </svg>
                      <span className="text-[10px] font-bold">Upload Video</span>
                      <span className="text-[8px] text-gray-400 leading-normal">Parse pre-recorded MP4/MOV assets.</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setNewSessionSource('live')}
                      className={`p-3.5 rounded-xl border text-left transition-all flex flex-col gap-1.5 ${
                        newSessionSource === 'live'
                          ? 'border-[#dd0985] bg-pink-50/20'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <svg viewBox="0 0 24 24" className={`w-5 h-5 ${newSessionSource === 'live' ? 'text-[#dd0985]' : 'text-gray-400'}`} fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M23 7l-7 5 7 5V7z" />
                        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                      </svg>
                      <span className="text-[10px] font-bold">Live Camera / Voice</span>
                      <span className="text-[8px] text-gray-400 leading-normal">Simulate webcam inspection feed.</span>
                    </button>

                  </div>
                </div>

                <div className="flex gap-3 justify-end mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-6 py-2.5 rounded-full text-white font-heading font-semibold text-xs tracking-wider transition-all disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #dd0985 0%, #7c277d 100%)' }}
                  >
                    {creating ? 'Creating...' : 'Initialize Session'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </main>
  )
}
