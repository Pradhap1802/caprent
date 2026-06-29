'use client'

import { useRef, useState } from 'react'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'

const FEATURES = [
  {
    id: 1,
    title: 'Inventory Management',
    desc: 'Real-time visibility of every asset — quantity, location, condition, and availability across branches.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
      </svg>
    ),
    color: '#dd0985',
  },
  {
    id: 2,
    title: 'Rental Orders',
    desc: 'Create, manage, and track every rental order from creation to completion with a clean audit trail.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
    color: '#7c277d',
  },
  {
    id: 3,
    title: 'Delivery & Return Tracking',
    desc: 'Track every delivery and return in real time. Know exactly where your assets are at any moment.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
        <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
      </svg>
    ),
    color: '#4a94d0',
  },
  {
    id: 4,
    title: 'Customer Management',
    desc: 'Maintain complete customer profiles, rental history, communication logs, and credit records.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
      </svg>
    ),
    color: '#3953a3',
  },
  {
    id: 5,
    title: 'Payment Tracking',
    desc: 'Collect partial or full payments, track balances, and manage deposits with payment history.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
      </svg>
    ),
    color: '#dd0985',
  },
  {
    id: 6,
    title: 'Pending Payment Alerts',
    desc: 'Automatic alerts for outstanding balances so you never miss a due payment from any customer.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>
      </svg>
    ),
    color: '#f0c040',
  },
  {
    id: 7,
    title: 'Overdue Rental Monitoring',
    desc: 'Instantly see all overdue rentals and take action before they become a business problem.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
    color: '#ff6030',
  },
  {
    id: 8,
    title: 'Multi-Branch Stock Control',
    desc: 'Manage inventory across multiple branches from a single dashboard with inter-branch transfers.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
        <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
      </svg>
    ),
    color: '#7c277d',
  },
  {
    id: 9,
    title: 'Asset Maintenance',
    desc: 'Log maintenance schedules, service history, damage records, and repair costs per asset.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/>
      </svg>
    ),
    color: '#50e090',
  },
  {
    id: 10,
    title: 'Reports & Analytics',
    desc: 'Revenue reports, utilization rates, overdue summaries, and custom business intelligence dashboards.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
      </svg>
    ),
    color: '#4a94d0',
  },
]

// Dashboard preview component
function DashboardPreview({ activeFeature }) {
  const feature = FEATURES[activeFeature] || FEATURES[0]
  return (
    <div className="dashboard-mockup w-full aspect-[4/3] p-0 overflow-hidden relative border border-gray-150">
      {/* Title bar */}
      <div className="absolute top-0 left-0 right-0 h-10 flex items-center px-4 gap-2 z-10"
        style={{ background: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
        <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
        <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
        <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
        <div className="ml-4 text-[11px] text-gray-400 font-body">RentAsst Dashboard</div>
      </div>

      {/* Sidebar */}
      <div className="absolute left-0 top-10 bottom-0 w-16 flex flex-col items-center py-4 gap-3"
        style={{ background: '#f8fafc', borderRight: '1px solid #e2e8f0' }}>
        {FEATURES.slice(0, 8).map((f, i) => (
          <div
            key={f.id}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300"
            style={{
              background: i === activeFeature % 8 ? `${f.color}15` : 'transparent',
              color: i === activeFeature % 8 ? f.color : 'rgba(74,148,208,0.4)',
              transform: i === activeFeature % 8 ? 'scale(1.1)' : 'scale(1)',
            }}
          >
            <div className="scale-75">{f.icon}</div>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="absolute left-16 top-10 right-0 bottom-0 p-5 overflow-hidden bg-white">
        <motion.div
          key={activeFeature}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `${feature.color}15`, color: feature.color }}>
              <div className="scale-75">{feature.icon}</div>
            </div>
            <div>
              <div className="text-[#060412] text-sm font-heading font-600">{feature.title}</div>
              <div className="text-gray-400 text-xs font-body mt-0.5">{feature.desc.slice(0, 50)}…</div>
            </div>
          </div>

          {/* Mock chart / data */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {['284', '₹4.2L', '97%'].map((v, i) => (
              <div key={i} className="rounded-lg p-3"
                style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div className="font-heading font-700 text-base" style={{ color: [feature.color, '#4a94d0', '#50e090'][i] }}>{v}</div>
                <div className="text-gray-400 text-xs mt-0.5">{['Total Items', 'Revenue', 'Uptime'][i]}</div>
              </div>
            ))}
          </div>

          {/* Mock rows */}
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg px-3 py-2"
                style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: feature.color, opacity: 0.7 - i * 0.1 }} />
                <div className="h-2 rounded flex-1" style={{ background: '#e2e8f0' }} />
                <div className="h-2 rounded w-16" style={{ background: '#cbd5e1' }} />
                <div className="h-2 rounded w-10" style={{ background: `${feature.color}25` }} />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default function FeaturesSection() {
  const [activeFeature, setActiveFeature] = useState(0)
  const ref = useRef()
  const headRef = useRef()
  const headInView = useInView(headRef, { once: true, margin: '-100px' })

  return (
    <section id="features" className="relative py-28 px-6 lg:px-8 overflow-hidden bg-white border-b border-gray-100">
      {/* BG glow */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 rounded-full opacity-5 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, #dd0985 0%, transparent 70%)', filter: 'blur(40px)' }} />
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-96 h-96 rounded-full opacity-5 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, #3953a3 0%, transparent 70%)', filter: 'blur(40px)' }} />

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
            Powerful Feature Set
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={headInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 }}
            className="font-heading font-700 text-[#060412] mb-4"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            Everything Your Rental Business{' '}
            <span className="gradient-text">Needs to Operate</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={headInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.2 }}
            className="text-gray-500 text-lg max-w-2xl mx-auto font-body"
          >
            From inventory to invoices, from deliveries to dashboards — RentAsst covers every operational
            touchpoint of your rental business.
          </motion.p>
        </div>

        {/* Features + Dashboard */}
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Feature list */}
          <div className="space-y-3">
            {FEATURES.map((feature, i) => (
              <motion.button
                key={feature.id}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                onClick={() => setActiveFeature(i)}
                className={`w-full flex items-start gap-4 p-4 rounded-2xl text-left transition-all duration-300 cursor-pointer group ${
                  activeFeature === i
                    ? 'glass-card'
                    : 'hover:bg-gray-50'
                }`}
                style={activeFeature === i ? {
                  borderColor: `${feature.color}30`,
                  background: `${feature.color}06`,
                } : {}}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300"
                  style={{
                    background: activeFeature === i ? `${feature.color}15` : '#f1f5f9',
                    color: activeFeature === i ? feature.color : 'rgba(74,148,208,0.5)',
                  }}
                >
                  {feature.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-heading font-600 text-sm mb-0.5 transition-colors duration-300 ${
                    activeFeature === i ? 'text-[#060412]' : 'text-[#3953a3]/75 group-hover:text-[#060412]'
                  }`}>
                    {feature.title}
                  </div>
                  <div className={`text-xs font-body leading-relaxed transition-all duration-300 overflow-hidden ${
                    activeFeature === i ? 'text-gray-500 max-h-20' : 'text-gray-500/0 max-h-0'
                  }`}>
                    {feature.desc}
                  </div>
                </div>
                {activeFeature === i && (
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2 animate-pulse"
                    style={{ background: feature.color }} />
                )}
              </motion.button>
            ))}
          </div>

          {/* Dashboard preview */}
          <div className="lg:sticky lg:top-28">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              {/* Glow behind dashboard */}
              <div
                className="absolute inset-0 rounded-2xl blur-3xl opacity-10 -z-10 scale-110"
                style={{ background: `radial-gradient(ellipse, ${FEATURES[activeFeature]?.color || '#dd0985'} 0%, transparent 70%)` }}
              />
              <DashboardPreview activeFeature={activeFeature} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
