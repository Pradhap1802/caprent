'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const STEPS = [
  {
    number: '01',
    title: 'Customer Enquiry',
    desc: 'Customer reaches out via call, WhatsApp, or web form. All enquiries logged centrally.',
    color: '#dd0985',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Quotation',
    desc: 'Generate instant quotations with pricing, availability, and rental period details.',
    color: '#7c277d',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Rental Order',
    desc: 'Convert quotation to rental order. Customer details, duration, and terms captured.',
    color: '#4a94d0',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Asset Selection',
    desc: 'Pick specific assets from inventory. Serial numbers, conditions, and accessories logged.',
    color: '#3953a3',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
      </svg>
    ),
  },
  {
    number: '05',
    title: 'Delivery',
    desc: 'Schedule and track delivery to customer location. Driver assignment and proof of delivery.',
    color: '#f0c040',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
        <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
      </svg>
    ),
  },
  {
    number: '06',
    title: 'Payment',
    desc: 'Collect advance or full payment. Track partial payments, deposits, and balances due.',
    color: '#50e090',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
      </svg>
    ),
  },
  {
    number: '07',
    title: 'Return',
    desc: 'Log returned assets, verify conditions, and mark the rental as closed in the system.',
    color: '#4a94d0',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
      </svg>
    ),
  },
  {
    number: '08',
    title: 'Damage / Maintenance',
    desc: 'Log any damage found on return. Auto-trigger maintenance workflow and cost recovery.',
    color: '#ff6030',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/>
      </svg>
    ),
  },
  {
    number: '09',
    title: 'Reports',
    desc: 'Generate revenue, utilization, overdue, and payment reports for smarter decisions.',
    color: '#7c277d',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
      </svg>
    ),
  },
]

function StepCard({ step, index }) {
  const ref = useRef()
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: (index % 3) * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="relative glass-card p-5 cursor-pointer group"
      style={{ background: 'rgba(255, 255, 255, 0.65)', borderColor: 'rgba(0,0,0,0.06)' }}
    >
      {/* Number */}
      <div className="font-heading font-800 text-5xl leading-none mb-3 select-none"
        style={{ color: `${step.color}15` }}>
        {step.number}
      </div>

      {/* Icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110"
        style={{ background: `${step.color}12`, color: step.color }}
      >
        {step.icon}
      </div>

      <h3 className="font-heading font-600 text-[#060412] text-base mb-2">{step.title}</h3>
      <p className="text-gray-500 text-sm font-body leading-relaxed">{step.desc}</p>

      {/* Bottom accent */}
      <div
        className="absolute bottom-0 left-6 right-6 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(90deg, transparent, ${step.color}, transparent)` }}
      />
    </motion.div>
  )
}

export default function WorkflowSection() {
  const headRef = useRef()
  const headInView = useInView(headRef, { once: true, margin: '-100px' })

  return (
    <section id="workflow" className="relative py-28 px-6 lg:px-8 overflow-hidden bg-white border-b border-gray-100">
      {/* BG glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[400px] rounded-full opacity-3 pointer-events-none blur-3xl"
        style={{ background: 'radial-gradient(ellipse, rgba(221,9,133,0.06) 0%, rgba(74,148,208,0.06) 100%)' }} />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div ref={headRef} className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={headInView ? { opacity: 1, y: 0 } : {}}
            className="section-badge mx-auto"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            End-to-End Operations
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={headInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 }}
            className="font-heading font-700 text-[#060412] mb-4"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            From Booking to Return —{' '}
            <span className="gradient-text">Everything Connected</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={headInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.2 }}
            className="text-gray-500 text-lg max-w-2xl mx-auto font-body"
          >
            RentAsst connects every touchpoint in your rental journey into one seamless,
            trackable, auditable workflow.
          </motion.p>
        </div>

        {/* Flow line (desktop) */}
        <div className="hidden lg:flex items-center justify-center mb-10">
          <div className="flex-1 max-w-5xl relative">
            <div className="h-px w-full"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(221,9,133,0.2) 15%, rgba(124,39,125,0.2) 30%, rgba(74,148,208,0.2) 50%, rgba(124,39,125,0.2) 70%, rgba(221,9,133,0.2) 85%, transparent)' }} />
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              className="absolute top-0 left-0 right-0 h-px origin-left"
              style={{ background: 'linear-gradient(90deg, #dd0985, #4a94d0, #7c277d)', filter: 'blur(2px)' }}
            />
          </div>
        </div>

        {/* Steps grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {STEPS.map((step, i) => (
            <StepCard key={step.number} step={step} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
