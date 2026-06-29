'use client'

import { useRef, useEffect, useState } from 'react'
import { motion, useInView } from 'framer-motion'

const KPI_CARDS = [
  {
    value: 1.45,
    prefix: '₹',
    suffix: ' Cr',
    label: 'Pending Payments',
    sub: 'Across all customers',
    color: '#dd0985',
    bg: 'rgba(221,9,133,0.08)',
    border: 'rgba(221,9,133,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
      </svg>
    ),
    trend: '+12.4%',
    trendUp: false,
  },
  {
    value: 244,
    prefix: '',
    suffix: '',
    label: 'Active Rentals',
    sub: 'Currently out with customers',
    color: '#4a94d0',
    bg: 'rgba(74,148,208,0.08)',
    border: 'rgba(74,148,208,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
      </svg>
    ),
    trend: '+8 today',
    trendUp: true,
  },
  {
    value: 4,
    prefix: '',
    suffix: '',
    label: 'New Orders Today',
    sub: 'Confirmed bookings',
    color: '#50e090',
    bg: 'rgba(80,224,144,0.08)',
    border: 'rgba(80,224,144,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
        <line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/>
      </svg>
    ),
    trend: '+2 vs yesterday',
    trendUp: true,
  },
  {
    value: 58,
    prefix: '',
    suffix: '',
    label: 'Overdue Rentals',
    sub: 'Requiring immediate action',
    color: '#ff6030',
    bg: 'rgba(255,96,48,0.08)',
    border: 'rgba(255,96,48,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
    trend: '−6 vs last week',
    trendUp: false,
  },
  {
    value: 3,
    prefix: '',
    suffix: ' Branches',
    label: 'Multi-Branch Inventory',
    sub: 'Synchronized in real time',
    color: '#7c277d',
    bg: 'rgba(124,39,125,0.08)',
    border: 'rgba(124,39,125,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
        <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
      </svg>
    ),
    trend: '100% sync',
    trendUp: true,
  },
  {
    value: 18,
    prefix: '',
    suffix: ' Today',
    label: 'Deliveries & Returns',
    sub: 'Scheduled for today',
    color: '#3953a3',
    bg: 'rgba(57,83,163,0.08)',
    border: 'rgba(57,83,163,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
        <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
      </svg>
    ),
    trend: '12 pending',
    trendUp: true,
  },
]

function useCounter(target, inView, decimals = 0) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    const start = 0
    const duration = 1500
    const startTime = performance.now()

    const tick = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = start + (target - start) * eased
      setCount(decimals ? parseFloat(current.toFixed(decimals)) : Math.round(current))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [inView, target, decimals])

  return count
}

function KPICard({ card, index }) {
  const ref = useRef()
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const isDecimal = card.value < 10 && String(card.value).includes('.')
  const count = useCounter(card.value, inView, isDecimal ? 2 : 0)

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50, scale: 0.93 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.55, delay: index * 0.09, ease: [0.16, 1, 0.3, 1] }}
      className="glass-card glass-card-hover p-6 cursor-pointer"
      style={{ background: 'rgba(255, 255, 255, 0.65)', borderColor: 'rgba(0,0,0,0.06)' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${card.color}15`, color: card.color }}
        >
          {card.icon}
        </div>
        <span
          className="text-xs font-semibold font-body px-2.5 py-1 rounded-full"
          style={{
            background: `${card.color}10`,
            color: card.color,
          }}
        >
          {card.trend}
        </span>
      </div>

      <div className="font-heading font-700 mb-1" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', color: card.color }}>
        {card.prefix}{count}{card.suffix}
      </div>
      <div className="font-heading font-600 text-[#060412] text-sm mb-1">{card.label}</div>
      <div className="text-gray-400 text-xs font-body">{card.sub}</div>
    </motion.div>
  )
}

export default function KPISection() {
  const headRef = useRef()
  const headInView = useInView(headRef, { once: true, margin: '-100px' })

  return (
    <section id="kpi" className="relative py-28 px-6 lg:px-8 overflow-hidden bg-white border-b border-gray-100">
      {/* BG */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(221,9,133,0.1), transparent)' }} />
        <div className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(57,83,163,0.1), transparent)' }} />
        <div className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(57,83,163,0.02) 0%, transparent 70%)' }} />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div ref={headRef} className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={headInView ? { opacity: 1, y: 0 } : {}}
            className="section-badge mx-auto"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
            </svg>
            Business Intelligence
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={headInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 }}
            className="font-heading font-700 text-[#060412] mb-4"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            See Your Rental Business{' '}
            <span className="gradient-text">Clearly</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={headInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.2 }}
            className="text-gray-500 text-lg max-w-2xl mx-auto font-body leading-relaxed"
          >
            No spreadsheets. No manual reports. No guesswork. RentAsst gives you instant
            visibility into your rental operations — in real time.
          </motion.p>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {KPI_CARDS.map((card, i) => (
            <KPICard key={card.label} card={card} index={i} />
          ))}
        </div>

        {/* Bottom highlight bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-16 glass-card p-8 text-center"
          style={{ background: 'linear-gradient(135deg, rgba(221,9,133,0.03) 0%, rgba(57,83,163,0.03) 100%)', borderColor: 'rgba(0,0,0,0.06)' }}
        >
          <h3 className="font-heading font-700 text-2xl text-[#060412] mb-3">
            One Dashboard. Complete Business Visibility.
          </h3>
          <p className="text-gray-500 font-body max-w-2xl mx-auto">
            RentAsst centralises every metric that matters — from stock levels to payment status
            to overdue alerts — so you can make fast, confident decisions.
          </p>
          <a href="#cta" className="btn-primary mt-6 inline-flex">
            <span>See Live Dashboard</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  )
}
