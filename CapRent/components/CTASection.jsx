'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

// Floating product icons for CTA
const FLOAT_ICONS = [
  { icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <circle cx="12" cy="12" r="3"/><path d="M12 2l2 4h4l-2 3 2 4h-4l-2 3-2-3H6l2-4-2-3h4z"/>
    </svg>
  ), color: '#f0c040', style: 'top-[12%] left-[8%] float-1' },
  { icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
      <circle cx="12" cy="13" r="4"/>
    </svg>
  ), color: '#c0c0c0', style: 'top-[20%] right-[10%] float-2' },
  { icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
    </svg>
  ), color: '#4a94d0', style: 'top-[60%] left-[5%] float-3' },
  { icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  ), color: '#7c277d', style: 'top-[70%] right-[7%] float-4' },
  { icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
      <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>
    </svg>
  ), color: '#a060f0', style: 'bottom-[20%] left-[12%] float-2' },
  { icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
    </svg>
  ), color: '#dd0985', style: 'bottom-[15%] right-[12%] float-1' },
]

export default function CTASection() {
  const ref = useRef()
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section
      id="cta"
      className="relative py-36 px-6 lg:px-8 overflow-hidden bg-white border-t border-gray-100"
    >
      {/* BG gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(74,148,208,0.06) 0%, rgba(221,9,133,0.04) 50%, transparent 80%)',
        }}
      />

      {/* Top / bottom border lines */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(221,9,133,0.1), rgba(57,83,163,0.1), transparent)' }} />

      {/* Floating icons */}
      {FLOAT_ICONS.map((item, i) => (
        <div
          key={i}
          className={`absolute hidden lg:flex items-center justify-center w-14 h-14 rounded-2xl glass-card ${item.style}`}
          style={{ color: item.color, background: 'rgba(255,255,255,0.7)', borderColor: 'rgba(0,0,0,0.05)', boxShadow: '0 8px 30px rgba(57,83,163,0.04)' }}
        >
          {item.icon}
        </div>
      ))}

      {/* Content */}
      <div ref={ref} className="max-w-4xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="section-badge mx-auto mb-6"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          Start Your Free Demo
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="font-heading font-800 text-[#060412] mb-6"
          style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', lineHeight: 1.15 }}
        >
          Run Your Rental Business{' '}
          <span className="gradient-text">Smarter</span>{' '}
          with RentAsst
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="text-gray-500 text-lg font-body leading-relaxed mb-12 max-w-2xl mx-auto"
        >
          Built for product rental businesses that manage real inventory, real customers,
          real deliveries, and real payments — not for property or vehicle rental.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-wrap justify-center gap-4 mb-16"
        >
          <a href="mailto:sales@rentasst.com" className="btn-primary text-base px-8 py-4">
            <span>Book a Free Demo</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
          <a href="https://www.rentasst.com" className="btn-secondary text-base px-8 py-4">
            <span>Visit Website</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </motion.div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.6 }}
          className="flex flex-wrap justify-center gap-8 text-gray-400 text-sm font-body"
        >
          {[
            { icon: '✓', text: 'No credit card required' },
            { icon: '✓', text: 'Setup in 24 hours' },
            { icon: '✓', text: 'Dedicated onboarding support' },
            { icon: '✓', text: 'Indian business ready' },
          ].map(item => (
            <div key={item.text} className="flex items-center gap-2">
              <span className="text-brand-pink font-bold">{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
