'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData.detail || 'Login failed')
      }

      const data = await response.json()
      // Store token and user details
      localStorage.setItem('rentasst_token', data.token)
      localStorage.setItem('rentasst_user', JSON.stringify(data.user))
      
      // Route to dashboard
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative min-h-screen flex items-center justify-center p-4 bg-[#f8f8f8] text-[#060412] overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div 
          className="absolute -top-[10%] left-[20%] w-[500px] h-[500px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(221,9,133,0.06) 0%, transparent 70%)',
            filter: 'blur(40px)',
          }}
        />
        <div 
          className="absolute -bottom-[10%] right-[20%] w-[600px] h-[600px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(124,39,125,0.06) 0%, transparent 70%)',
            filter: 'blur(50px)',
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md p-8 md:p-10 rounded-3xl overflow-hidden bg-white/70 border border-black/[0.06] backdrop-blur-xl shadow-xl"
      >
        {/* Top brand indicator */}
        <div className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ background: 'linear-gradient(90deg, #dd0985 0%, #7c277d 100%)' }} />

        {/* Logo and title */}
        <div className="flex flex-col items-center text-center mb-8">
          <Link href="/" className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #dd0985 0%, #7c277d 100%)' }}>
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="white" strokeWidth={2.5}>
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="font-heading font-extrabold text-[1.2rem] tracking-tight">
              Rent<span style={{
                background: 'linear-gradient(135deg, #dd0985, #7c277d)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>Asst</span>
            </span>
          </Link>
          <h2 className="text-xl font-bold tracking-tight">Welcome to Smart Capture</h2>
          <p className="text-xs mt-1 text-gray-500">Sign in to manage asset session imports</p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-4 p-3.5 rounded-xl border border-red-200 bg-red-50 text-red-600 text-xs font-semibold text-center"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[9px] uppercase tracking-wider font-semibold mb-1 text-gray-400">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. auditor@rentasst.com"
              className="w-full rounded-xl border bg-white/50 px-4 py-3 text-xs outline-none transition-all focus:border-[#dd0985] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-[9px] uppercase tracking-wider font-semibold mb-1 text-gray-400">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border bg-white/50 px-4 py-3 text-xs outline-none transition-all focus:border-[#dd0985] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 rounded-xl text-white font-heading font-semibold text-xs tracking-wider transition-all duration-200 hover:opacity-95 active:scale-[0.98] disabled:opacity-50"
            style={{
              background: 'linear-gradient(135deg, #dd0985 0%, #7c277d 100%)',
              boxShadow: '0 4px 20px rgba(221,9,133,0.15)',
            }}
          >
            {loading ? 'Authenticating...' : 'Sign In to Workspace'}
          </button>
        </form>

        <div className="mt-6 border-t border-gray-100 pt-5 text-center text-[10px] text-gray-400 leading-normal">
          <p>Demo Credentials: <strong>auditor@rentasst.com</strong> / <strong>password123</strong></p>
          <p className="mt-1">
            <Link href="/" className="hover:underline font-semibold text-gray-500">
              ← Return to homepage
            </Link>
          </p>
        </div>
      </motion.div>
    </main>
  )
}
