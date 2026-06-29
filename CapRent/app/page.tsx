'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

// Disable SSR for the canvas-heavy scroll component
const RentAsstScrollSequence = dynamic(
  () => import('@/components/RentAsstScrollSequence'),
  { ssr: false }
)

export default function Home() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email) return
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setName('')
      setEmail('')
      setCompany('')
    }, 6000)
  }

  return (
    <main className="relative min-h-screen" style={{ background: '#f8f8f8', color: '#060412' }}>

      {/* ── Glassmorphic Navbar ────────────────────────────── */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-3 left-3 right-3 md:top-4 md:left-4 md:right-4 z-40 mx-auto max-w-7xl"
      >
        <div
          className="flex items-center justify-between rounded-2xl px-5 py-3 md:px-8 md:py-3.5"
          style={{
            background: 'rgba(248,248,248,0.80)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(6,4,18,0.07)',
          }}
        >
          {/* Logo */}
          <a href="#" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #dd0985 0%, #7c277d 100%)' }}>
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="font-heading font-bold text-[1.1rem] tracking-tight" style={{ color: '#060412' }}>
              Rent<span style={{
                background: 'linear-gradient(135deg, #dd0985, #7c277d)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>Asst</span>
            </span>
          </a>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center gap-7 text-[0.82rem] font-medium" style={{ color: 'rgba(6,4,18,0.55)' }}>
            {['Overview', 'Features', 'Pricing', 'Contact'].map(l => (
              <a key={l} href="#demo-form" className="hover:text-[#060412] transition-colors duration-200">{l}</a>
            ))}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-4">
            <Link href="/login" className="text-[0.82rem] font-semibold transition-colors hover:text-[#dd0985]" style={{ color: 'rgba(6,4,18,0.5)' }}>
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="text-[0.82rem] font-semibold px-5 py-2 rounded-full transition-all duration-200 hover:opacity-90 hover:scale-[1.02] text-white"
              style={{ background: 'linear-gradient(135deg, #dd0985 0%, #7c277d 100%)' }}
            >
              Capture Workspace
            </Link>
          </div>

          {/* Mobile burger */}
          <button
            className="md:hidden p-1.5 flex flex-col gap-[5px] cursor-pointer"
            onClick={() => setMobileOpen(o => !o)}
            aria-label="Toggle menu"
          >
            {[0, 1, 2].map(i => (
              <span key={i} className="block w-5 h-[1.5px] rounded-full transition-all duration-300"
                style={{
                  background: 'rgba(6,4,18,0.6)',
                  transform: mobileOpen
                    ? i === 0 ? 'rotate(45deg) translate(4px,4px)' : i === 2 ? 'rotate(-45deg) translate(4px,-4px)' : ''
                    : '',
                  opacity: mobileOpen && i === 1 ? 0 : 1,
                }}
              />
            ))}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-2 rounded-2xl px-5 py-5 flex flex-col gap-3"
              style={{
                background: 'rgba(248,248,248,0.97)',
                border: '1px solid rgba(6,4,18,0.07)',
                backdropFilter: 'blur(24px)',
              }}
            >
              {['Overview', 'Features', 'Pricing', 'Contact'].map(l => (
                <a key={l} href="#demo-form" className="py-1 text-sm font-medium transition-colors"
                  style={{ color: 'rgba(6,4,18,0.55)' }}
                  onClick={() => setMobileOpen(false)}>{l}</a>
              ))}
              <div className="border-t border-white/5 my-1" />
              <Link href="/login" className="text-sm font-medium py-1 text-center transition-colors hover:text-[#dd0985]"
                style={{ color: 'rgba(6,4,18,0.5)' }} onClick={() => setMobileOpen(false)}>Sign In</Link>
              <Link href="/dashboard"
                className="text-[0.85rem] font-semibold text-white px-5 py-2.5 rounded-full text-center"
                style={{ background: 'linear-gradient(135deg, #dd0985 0%, #7c277d 100%)' }}
                onClick={() => setMobileOpen(false)}>
                Capture Workspace
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* ── Main Scrollytelling ────────────────────────────── */}
      <RentAsstScrollSequence />

      {/* ── Demo Form Section ─────────────────────────────── */}
      <section id="demo-form" className="relative py-24 px-6 md:px-12 overflow-hidden" style={{ background: '#f8f8f8' }}>
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px]"
            style={{
              background: 'radial-gradient(ellipse, rgba(221,9,133,0.06) 0%, transparent 60%)',
              filter: 'blur(40px)',
            }}
          />
        </div>

        <div className="relative max-w-5xl mx-auto grid md:grid-cols-2 gap-14 items-center">

          {/* ── Left: Copy ── */}
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] uppercase font-mono tracking-[0.2em]"
              style={{ background: 'rgba(6,4,18,0.04)', border: '1px solid rgba(6,4,18,0.08)', color: 'rgba(6,4,18,0.55)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-[#4a94d0]" />
              Join RentAsst
            </div>
            <h3 className="font-heading font-extrabold leading-tight" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.25rem)', color: '#060412' }}>
              Ready to Transform<br />Your Rental Business?
            </h3>
            <p className="leading-relaxed text-sm md:text-base font-body max-w-sm" style={{ color: 'rgba(6,4,18,0.55)' }}>
              Schedule a personalized walkthrough. See how RentAsst streamlines inventory, automates order workflows, and skyrockets rental operations from day one.
            </p>
            <ul className="space-y-3.5">
              {[
                { color: '#dd0985', text: 'Complete inventory & lifecycle tracking' },
                { color: '#7c277d', text: 'Real-time payment and invoicing tools' },
                { color: '#4a94d0', text: 'Automated notification engine' },
              ].map(({ color, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs"
                    style={{ background: `${color}18`, border: `1px solid ${color}30`, color }}>
                    ✓
                  </div>
                  <span className="text-sm font-body" style={{ color: 'rgba(6,4,18,0.65)' }}>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Right: Form card ── */}
          <div className="relative rounded-2xl overflow-hidden p-8 md:p-10"
            style={{
              background: 'rgba(255,255,255,0.85)',
              border: '1px solid rgba(6,4,18,0.08)',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 8px 40px rgba(6,4,18,0.07)',
            }}>
            {/* Top gradient border */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px]"
              style={{ background: 'linear-gradient(90deg, #dd0985, #7c277d, #4a94d0)' }} />

            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-10 flex flex-col items-center text-center gap-4"
                >
                  <div className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold"
                    style={{ background: 'linear-gradient(135deg, #dd0985, #7c277d)', boxShadow: '0 0 40px rgba(221,9,133,0.3)' }}>
                    ✓
                  </div>
                  <h4 className="font-heading text-xl font-bold" style={{ color: '#060412' }}>Thank you, {name}!</h4>
                  <p className="text-sm font-body leading-relaxed max-w-[28ch]" style={{ color: 'rgba(6,4,18,0.55)' }}>
                    We'll reach out to <span style={{ color: '#dd0985' }}>{email}</span> within 24 hours to schedule your live demo.
                  </p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >
                  <div>
                    <h4 className="font-heading font-bold text-lg" style={{ color: '#060412' }}>Book a Free Demo</h4>
                    <p className="text-[0.78rem] mt-1 font-body" style={{ color: 'rgba(6,4,18,0.45)' }}>Get exclusive early access to the next-gen platform.</p>
                  </div>

                  {[
                    { id: 'name', label: 'Full Name', type: 'text', val: name, set: setName, ph: 'John Doe', required: true },
                    { id: 'email', label: 'Work Email', type: 'email', val: email, set: setEmail, ph: 'john@company.com', required: true },
                    { id: 'company', label: 'Company', type: 'text', val: company, set: setCompany, ph: 'Acme Rentals Ltd.', required: false },
                  ].map(f => (
                    <div key={f.id}>
                      <label htmlFor={f.id} className="block text-[10px] uppercase tracking-[0.18em] font-mono mb-1.5" style={{ color: 'rgba(6,4,18,0.40)' }}>{f.label}</label>
                      <input
                        id={f.id}
                        type={f.type}
                        required={f.required}
                        value={f.val}
                        onChange={e => f.set(e.target.value)}
                        placeholder={f.ph}
                        className="w-full rounded-xl py-2.5 px-4 text-sm font-body outline-none transition-all duration-200"
                        style={{
                          color: '#060412',
                          background: 'rgba(6,4,18,0.03)',
                          border: '1px solid rgba(6,4,18,0.12)',
                        }}
                        onFocus={e => e.currentTarget.style.borderColor = 'rgba(221,9,133,0.5)'}
                        onBlur={e => e.currentTarget.style.borderColor = 'rgba(6,4,18,0.12)'}
                      />
                    </div>
                  ))}

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl font-heading font-semibold text-sm text-white transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
                    style={{ background: 'linear-gradient(135deg, #dd0985 0%, #7c277d 100%)', boxShadow: '0 0 30px rgba(221,9,133,0.2)' }}
                  >
                    Request Demo Invitation →
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="border-t py-10 px-6 md:px-12" style={{ borderColor: 'rgba(6,4,18,0.08)', background: '#f0f0f0' }}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-5 text-[0.75rem]" style={{ color: 'rgba(6,4,18,0.35)' }}>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #dd0985, #7c277d)' }}>
              <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="font-heading font-semibold text-xs" style={{ color: 'rgba(6,4,18,0.6)' }}>RentAsst</span>
          </div>
          <div className="flex gap-6 font-body">
            {['Privacy Policy', 'Terms', 'Security'].map(l => (
              <a key={l} href="#" className="transition-colors duration-200 hover:opacity-70">{l}</a>
            ))}
          </div>
          <p className="font-mono">© {new Date().getFullYear()} RentAsst Inc. All rights reserved.</p>
        </div>
      </footer>

    </main>
  )
}
