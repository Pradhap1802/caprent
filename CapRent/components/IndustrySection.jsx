'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const INDUSTRIES = [
  {
    name: 'Bridal Jewellery Rental',
    desc: 'Track premium jewellery sets, bookings, returns, deposits, and pending payments.',
    color: '#f0c040',
    bg: 'rgba(240,192,64,0.08)',
    border: 'rgba(240,192,64,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <circle cx="12" cy="12" r="3"/><path d="M12 2l2 4h4l-2 3 2 4h-4l-2 3-2-3H6l2-4-2-3h4z"/>
      </svg>
    ),
  },
  {
    name: 'Costume Rental',
    desc: 'Manage costume availability, size variations, bookings, and customer returns.',
    color: '#dd0985',
    bg: 'rgba(221,9,133,0.08)',
    border: 'rgba(221,9,133,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.57a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.57a2 2 0 00-1.34-2.23z"/>
      </svg>
    ),
  },
  {
    name: 'Medical Equipment Rental',
    desc: 'Handle equipment rentals, delivery tracking, due dates, and service records.',
    color: '#50e090',
    bg: 'rgba(80,224,144,0.08)',
    border: 'rgba(80,224,144,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 8v8M8 12h8"/>
      </svg>
    ),
  },
  {
    name: 'Camera & Photography Rental',
    desc: 'Track lenses, cameras, accessories, rentals, returns, and damages.',
    color: '#c0c0c0',
    bg: 'rgba(192,192,192,0.08)',
    border: 'rgba(192,192,192,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
        <circle cx="12" cy="13" r="4"/>
      </svg>
    ),
  },
  {
    name: 'Party Supplies Rental',
    desc: 'Manage event items, delivery schedules, quantities, and package rentals.',
    color: '#f06090',
    bg: 'rgba(240,96,144,0.08)',
    border: 'rgba(240,96,144,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
        <path d="M12 6v6l4 2"/>
      </svg>
    ),
  },
  {
    name: 'Scaffolding & Construction',
    desc: 'Control heavy asset availability, site delivery, usage duration, and returns.',
    color: '#ffa030',
    bg: 'rgba(255,160,48,0.08)',
    border: 'rgba(255,160,48,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <rect x="2" y="3" width="6" height="18"/><rect x="16" y="3" width="6" height="18"/>
        <path d="M8 8h8M8 12h8M8 16h8"/>
      </svg>
    ),
  },
  {
    name: 'Sound & AV Equipment',
    desc: 'Manage speakers, microphones, lighting, event bookings, and accessories.',
    color: '#a060f0',
    bg: 'rgba(160,96,240,0.08)',
    border: 'rgba(160,96,240,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>
      </svg>
    ),
  },
  {
    name: 'Tech / Laptop / Gadget Rental',
    desc: 'Track laptops, gadgets, serial numbers, rental periods, and renewals.',
    color: '#4a94d0',
    bg: 'rgba(74,148,208,0.08)',
    border: 'rgba(74,148,208,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
      </svg>
    ),
  },
  {
    name: 'Power Tools Rental',
    desc: 'Manage tool inventory, customer rentals, due dates, and maintenance.',
    color: '#ff6030',
    bg: 'rgba(255,96,48,0.08)',
    border: 'rgba(255,96,48,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/>
      </svg>
    ),
  },
  {
    name: 'Home Appliances & Furniture',
    desc: 'Track appliances, furniture, deposits, deliveries, and long-term rentals.',
    color: '#60e0f0',
    bg: 'rgba(96,224,240,0.08)',
    border: 'rgba(96,224,240,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
  },
  {
    name: 'Sports & Fitness Equipment',
    desc: 'Manage gym equipment, sports gear, bookings, and returns.',
    color: '#50e090',
    bg: 'rgba(80,224,144,0.08)',
    border: 'rgba(80,224,144,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3"/>
      </svg>
    ),
  },
  {
    name: 'Electronics Rental',
    desc: 'Track electronic assets, accessories, damage records, and payment status.',
    color: '#7c277d',
    bg: 'rgba(124,39,125,0.08)',
    border: 'rgba(124,39,125,0.2)',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>
      </svg>
    ),
  },
]

function IndustryCard({ industry, index }) {
  const ref = useRef()
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 60, scale: 0.92 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.55, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="glass-card glass-card-hover p-6 cursor-pointer group"
      style={{ background: 'rgba(255, 255, 255, 0.65)', borderColor: 'rgba(0,0,0,0.06)' }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
        style={{ background: `${industry.color}12`, color: industry.color }}
      >
        {industry.icon}
      </div>
      <h3 className="font-heading font-600 text-[#060412] text-base mb-2 leading-snug">
        {industry.name}
      </h3>
      <p className="text-[#3953a3]/75 text-sm font-body leading-relaxed">
        {industry.desc}
      </p>
      <div
        className="mt-4 flex items-center gap-1.5 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ color: industry.color }}
      >
        <span>Learn more</span>
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </div>
    </motion.div>
  )
}

export default function IndustrySection() {
  const headRef = useRef()
  const headInView = useInView(headRef, { once: true, margin: '-100px' })

  return (
    <section id="industries" className="relative py-28 px-6 lg:px-8 overflow-hidden bg-white">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full opacity-5 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, #7c277d 0%, transparent 70%)' }} />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div ref={headRef} className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={headInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="section-badge mx-auto"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
              <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
            </svg>
            Multi-Industry Platform
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={headInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading font-700 text-[#060412] mb-4"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            One Platform.{' '}
            <span className="gradient-text">Multiple Rental Industries.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={headInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-500 text-lg max-w-2xl mx-auto font-body leading-relaxed"
          >
            Whether you rent jewellery, cameras, scaffolding, or gadgets — RentAsst adapts to your industry
            with purpose-built workflows and tracking tools.
          </motion.p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {INDUSTRIES.map((industry, i) => (
            <IndustryCard key={industry.name} industry={industry} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
