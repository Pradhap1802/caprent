'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import FloatingParticles from './FloatingParticles'
import IndustryCard from './IndustryCard'

/* ─────────────── ICONS (inline SVG) ─────────────── */
const icons = {
  jewellery: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><radialGradient id="jg1" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#f0c040"/><stop offset="100%" stopColor="#d4a010"/></radialGradient></defs>
      <path d="M10 18 Q24 8 38 18" stroke="url(#jg1)" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M24 18 L24 28" stroke="url(#jg1)" strokeWidth="2" strokeLinecap="round"/>
      <polygon points="24,26 19,32 24,39 29,32" fill="url(#jg1)" opacity="0.9"/>
      <polygon points="24,26 19,32 24,30 29,32" fill="#ffe080" opacity="0.6"/>
      <circle cx="14" cy="17" r="2.5" fill="#f0c040" opacity="0.8"/>
      <circle cx="34" cy="17" r="2.5" fill="#f0c040" opacity="0.8"/>
      <line x1="8" y1="8" x2="11" y2="11" stroke="#ffe080" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="38" y1="8" x2="35" y2="11" stroke="#ffe080" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="40" y1="14" x2="37" y2="15.5" stroke="#ffe080" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  costume: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><linearGradient id="cg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#dd0985"/><stop offset="100%" stopColor="#7c277d"/></linearGradient></defs>
      <path d="M24 6 Q30 6 30 12 Q30 16 24 16" stroke="url(#cg1)" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M24 6 Q18 6 18 12 Q18 16 24 16" stroke="url(#cg1)" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <line x1="24" y1="4" x2="24" y2="6" stroke="url(#cg1)" strokeWidth="2" strokeLinecap="round"/>
      <path d="M8 16 L40 16" stroke="url(#cg1)" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M14 18 L10 42 L38 42 L34 18" stroke="url(#cg1)" strokeWidth="1.5" fill="rgba(221,9,133,0.12)" strokeLinejoin="round"/>
      <line x1="14" y1="27" x2="34" y2="27" stroke="url(#cg1)" strokeWidth="1.5" opacity="0.6"/>
      <circle cx="24" cy="33" r="2" fill="url(#cg1)" opacity="0.7"/>
      <circle cx="18" cy="37" r="1.5" fill="#dd0985" opacity="0.5"/>
      <circle cx="30" cy="37" r="1.5" fill="#dd0985" opacity="0.5"/>
    </svg>
  ),
  medical: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><linearGradient id="mg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#50e090"/><stop offset="100%" stopColor="#20b060"/></linearGradient></defs>
      <rect x="16" y="18" width="18" height="12" rx="3" fill="rgba(80,224,144,0.15)" stroke="url(#mg1)" strokeWidth="2"/>
      <rect x="28" y="10" width="4" height="22" rx="2" fill="rgba(80,224,144,0.1)" stroke="url(#mg1)" strokeWidth="1.5"/>
      <circle cx="20" cy="34" r="8" stroke="url(#mg1)" strokeWidth="2" fill="none"/>
      <circle cx="20" cy="34" r="3" fill="rgba(80,224,144,0.25)" stroke="url(#mg1)" strokeWidth="1.5"/>
      <circle cx="34" cy="36" r="4" stroke="url(#mg1)" strokeWidth="1.5" fill="none"/>
      <rect x="6" y="9" width="8" height="8" rx="1.5" fill="rgba(80,224,144,0.15)" stroke="url(#mg1)" strokeWidth="1.5"/>
      <line x1="10" y1="11" x2="10" y2="17" stroke="url(#mg1)" strokeWidth="2" strokeLinecap="round"/>
      <line x1="7" y1="14" x2="13" y2="14" stroke="url(#mg1)" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  camera: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><linearGradient id="camg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#c0c0c0"/><stop offset="100%" stopColor="#707070"/></linearGradient></defs>
      <rect x="6" y="16" width="36" height="24" rx="4" fill="rgba(192,192,192,0.1)" stroke="url(#camg1)" strokeWidth="2"/>
      <circle cx="24" cy="28" r="9" fill="rgba(192,192,192,0.08)" stroke="url(#camg1)" strokeWidth="2"/>
      <circle cx="24" cy="28" r="5" fill="rgba(80,100,160,0.25)" stroke="#b0b0b0" strokeWidth="1.5"/>
      <circle cx="24" cy="28" r="2.5" fill="rgba(50,60,100,0.4)"/>
      <circle cx="21" cy="25" r="1.5" fill="white" opacity="0.35"/>
      <rect x="10" y="10" width="10" height="8" rx="2" fill="rgba(192,192,192,0.08)" stroke="url(#camg1)" strokeWidth="1.5"/>
      <rect x="32" y="12" width="6" height="4" rx="1" fill="rgba(192,192,192,0.08)" stroke="url(#camg1)" strokeWidth="1.5"/>
      <line x1="24" y1="40" x2="20" y2="46" stroke="url(#camg1)" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="24" y1="40" x2="28" y2="46" stroke="url(#camg1)" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="20" y1="46" x2="28" y2="46" stroke="url(#camg1)" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  party: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><linearGradient id="pg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#f06090"/><stop offset="100%" stopColor="#dd0985"/></linearGradient></defs>
      <ellipse cx="24" cy="16" rx="10" ry="12" fill="rgba(240,96,144,0.2)" stroke="url(#pg1)" strokeWidth="2"/>
      <ellipse cx="36" cy="20" rx="7" ry="9" fill="rgba(74,148,208,0.18)" stroke="#4a94d0" strokeWidth="1.5"/>
      <ellipse cx="12" cy="22" rx="6" ry="8" fill="rgba(124,39,125,0.18)" stroke="#7c277d" strokeWidth="1.5"/>
      <path d="M24 28 Q22 34 20 38" stroke="url(#pg1)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M36 29 Q35 34 34 38" stroke="#4a94d0" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <rect x="8" y="10" width="3" height="3" fill="#f0c040" opacity="0.8" transform="rotate(30 9.5 11.5)"/>
      <rect x="40" y="14" width="2.5" height="2.5" fill="#50e090" opacity="0.8" transform="rotate(-20 41.25 15.25)"/>
      <circle cx="14" cy="8" r="1.5" fill="#f06090" opacity="0.7"/>
      <circle cx="38" cy="8" r="1.5" fill="#4a94d0" opacity="0.7"/>
      <circle cx="44" cy="20" r="1" fill="#f0c040" opacity="0.6"/>
      <circle cx="4" cy="16" r="1" fill="#dd0985" opacity="0.6"/>
    </svg>
  ),
  scaffolding: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><linearGradient id="scg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#ffa030"/><stop offset="100%" stopColor="#e06010"/></linearGradient></defs>
      <rect x="8" y="4" width="5" height="40" rx="2" fill="rgba(255,160,48,0.15)" stroke="url(#scg1)" strokeWidth="2"/>
      <rect x="35" y="4" width="5" height="40" rx="2" fill="rgba(255,160,48,0.15)" stroke="url(#scg1)" strokeWidth="2"/>
      <rect x="8" y="12" width="32" height="5" rx="1.5" fill="rgba(255,160,48,0.2)" stroke="url(#scg1)" strokeWidth="1.5"/>
      <rect x="8" y="24" width="32" height="5" rx="1.5" fill="rgba(255,160,48,0.2)" stroke="url(#scg1)" strokeWidth="1.5"/>
      <rect x="8" y="36" width="32" height="5" rx="1.5" fill="rgba(255,160,48,0.2)" stroke="url(#scg1)" strokeWidth="1.5"/>
      <line x1="13" y1="8" x2="35" y2="24" stroke="url(#scg1)" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
      <line x1="35" y1="8" x2="13" y2="24" stroke="url(#scg1)" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
    </svg>
  ),
  sound: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><radialGradient id="sg1" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#a060f0"/><stop offset="100%" stopColor="#6020b0"/></radialGradient></defs>
      <rect x="8" y="10" width="22" height="28" rx="4" fill="rgba(160,96,240,0.12)" stroke="url(#sg1)" strokeWidth="2"/>
      <circle cx="19" cy="22" r="7" fill="rgba(160,96,240,0.1)" stroke="url(#sg1)" strokeWidth="1.5"/>
      <circle cx="19" cy="22" r="3" fill="rgba(160,96,240,0.25)" stroke="url(#sg1)" strokeWidth="1"/>
      <circle cx="19" cy="32" r="2.5" fill="rgba(160,96,240,0.15)" stroke="url(#sg1)" strokeWidth="1"/>
      <rect x="34" y="8" width="6" height="14" rx="3" fill="rgba(160,96,240,0.12)" stroke="url(#sg1)" strokeWidth="1.5"/>
      <path d="M31 18 Q31 26 37 26 Q43 26 43 18" stroke="url(#sg1)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <line x1="37" y1="26" x2="37" y2="32" stroke="url(#sg1)" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M4 18 Q6 22 4 26" stroke="url(#sg1)" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.4"/>
      <path d="M1 14 Q4 22 1 30" stroke="url(#sg1)" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.25"/>
    </svg>
  ),
  laptop: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#4a94d0"/><stop offset="100%" stopColor="#3953a3"/></linearGradient></defs>
      <rect x="8" y="8" width="32" height="22" rx="3" fill="rgba(74,148,208,0.12)" stroke="url(#lg1)" strokeWidth="2"/>
      <rect x="12" y="12" width="24" height="3" rx="1" fill="rgba(74,148,208,0.4)"/>
      <rect x="12" y="17" width="16" height="2" rx="1" fill="rgba(74,148,208,0.3)"/>
      <rect x="12" y="21" width="20" height="2" rx="1" fill="rgba(74,148,208,0.25)"/>
      <path d="M4 30 L8 30 L40 30 L44 30 L44 32 Q44 34 24 34 Q4 34 4 32 Z" fill="rgba(74,148,208,0.12)" stroke="url(#lg1)" strokeWidth="1.5"/>
      <rect x="32" y="14" width="12" height="16" rx="2" fill="rgba(57,83,163,0.15)" stroke="#3953a3" strokeWidth="1.5"/>
      <rect x="34" y="16" width="8" height="10" rx="1" fill="rgba(74,148,208,0.12)"/>
      <circle cx="38" cy="28" r="1.2" fill="#3953a3" opacity="0.6"/>
    </svg>
  ),
  tools: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><linearGradient id="tg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#ff6030"/><stop offset="100%" stopColor="#c03010"/></linearGradient></defs>
      <rect x="6" y="18" width="26" height="12" rx="4" fill="rgba(255,96,48,0.12)" stroke="url(#tg1)" strokeWidth="2"/>
      <path d="M32 22 L44 24 L32 26 Z" fill="rgba(255,96,48,0.25)" stroke="url(#tg1)" strokeWidth="1.5"/>
      <rect x="10" y="30" width="10" height="8" rx="3" fill="rgba(255,96,48,0.12)" stroke="url(#tg1)" strokeWidth="1.5"/>
      <rect x="14" y="28" width="4" height="4" rx="1" fill="rgba(255,96,48,0.25)" stroke="url(#tg1)" strokeWidth="1"/>
      <circle cx="30" cy="24" r="3" fill="rgba(255,96,48,0.15)" stroke="url(#tg1)" strokeWidth="1.5"/>
      <path d="M36 8 Q42 6 43 11 Q41 13.5 38 12 L30 20 L28 22 L30 24 L32 22 L40 14 Q43 15.5 43 20 Q38 22 36 18" fill="rgba(200,100,50,0.15)" stroke="url(#tg1)" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  ),
  appliances: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><linearGradient id="apg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#60e0f0"/><stop offset="100%" stopColor="#20a0b0"/></linearGradient></defs>
      <rect x="4" y="10" width="22" height="26" rx="3" fill="rgba(96,224,240,0.08)" stroke="url(#apg1)" strokeWidth="2"/>
      <circle cx="15" cy="24" r="8" fill="rgba(96,224,240,0.08)" stroke="url(#apg1)" strokeWidth="1.5"/>
      <circle cx="15" cy="24" r="5" fill="rgba(32,160,176,0.15)"/>
      <rect x="4" y="10" width="22" height="7" rx="3" fill="rgba(96,224,240,0.12)" stroke="url(#apg1)" strokeWidth="1"/>
      <circle cx="10" cy="13.5" r="2" fill="rgba(96,224,240,0.4)" stroke="url(#apg1)" strokeWidth="1"/>
      <rect x="14" y="12" width="10" height="3" rx="1" fill="rgba(96,224,240,0.25)"/>
      <rect x="28" y="28" width="18" height="8" rx="3" fill="rgba(96,224,240,0.1)" stroke="url(#apg1)" strokeWidth="1.5"/>
      <rect x="28" y="22" width="4" height="10" rx="2" fill="rgba(96,224,240,0.1)" stroke="url(#apg1)" strokeWidth="1.5"/>
      <rect x="42" y="22" width="4" height="10" rx="2" fill="rgba(96,224,240,0.1)" stroke="url(#apg1)" strokeWidth="1.5"/>
      <rect x="28" y="22" width="18" height="6" rx="2" fill="rgba(96,224,240,0.08)" stroke="url(#apg1)" strokeWidth="1"/>
      <rect x="30" y="10" width="14" height="10" rx="2" fill="rgba(96,224,240,0.08)" stroke="url(#apg1)" strokeWidth="1.5"/>
      <line x1="37" y1="10" x2="37" y2="20" stroke="url(#apg1)" strokeWidth="1" opacity="0.4"/>
    </svg>
  ),
  sports: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><linearGradient id="spg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#50e090"/><stop offset="100%" stopColor="#20b060"/></linearGradient></defs>
      <rect x="6" y="20" width="8" height="8" rx="3" fill="rgba(80,224,144,0.15)" stroke="url(#spg1)" strokeWidth="2"/>
      <rect x="34" y="20" width="8" height="8" rx="3" fill="rgba(80,224,144,0.15)" stroke="url(#spg1)" strokeWidth="2"/>
      <rect x="14" y="22" width="20" height="4" rx="2" fill="rgba(80,224,144,0.12)" stroke="url(#spg1)" strokeWidth="1.5"/>
      <rect x="3" y="21" width="5" height="6" rx="2" fill="rgba(80,224,144,0.12)" stroke="url(#spg1)" strokeWidth="1.5"/>
      <rect x="40" y="21" width="5" height="6" rx="2" fill="rgba(80,224,144,0.12)" stroke="url(#spg1)" strokeWidth="1.5"/>
      <circle cx="24" cy="36" r="8" fill="rgba(80,224,144,0.08)" stroke="url(#spg1)" strokeWidth="1.5"/>
      <path d="M16 36 Q20 30 24 36 Q28 42 32 36" stroke="url(#spg1)" strokeWidth="1" fill="none" opacity="0.5"/>
      <line x1="24" y1="28" x2="24" y2="44" stroke="url(#spg1)" strokeWidth="1" opacity="0.35"/>
      <path d="M40 8 L36 16 L40 16 L36 24" stroke="#f0c040" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  electronics: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs><linearGradient id="elg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#7c277d"/><stop offset="100%" stopColor="#3953a3"/></linearGradient></defs>
      <rect x="6" y="8" width="28" height="20" rx="3" fill="rgba(124,39,125,0.12)" stroke="url(#elg1)" strokeWidth="2"/>
      <rect x="9" y="11" width="22" height="14" rx="1" fill="rgba(57,83,163,0.15)"/>
      <rect x="11" y="13" width="18" height="2" rx="1" fill="rgba(124,39,125,0.45)"/>
      <rect x="11" y="17" width="12" height="2" rx="1" fill="rgba(74,148,208,0.35)"/>
      <rect x="11" y="21" width="16" height="2" rx="1" fill="rgba(124,39,125,0.25)"/>
      <line x1="20" y1="28" x2="20" y2="34" stroke="url(#elg1)" strokeWidth="2.5" strokeLinecap="round"/>
      <rect x="14" y="33" width="12" height="3" rx="1.5" fill="rgba(124,39,125,0.25)" stroke="url(#elg1)" strokeWidth="1.5"/>
      <rect x="30" y="28" width="16" height="10" rx="5" fill="rgba(57,83,163,0.12)" stroke="url(#elg1)" strokeWidth="1.5"/>
      <circle cx="35" cy="31" r="1.5" fill="#7c277d" opacity="0.5"/>
      <circle cx="35" cy="35" r="1.5" fill="#7c277d" opacity="0.5"/>
      <circle cx="38" cy="33" r="1.5" fill="#7c277d" opacity="0.5"/>
      <circle cx="32" cy="33" r="1.5" fill="#7c277d" opacity="0.5"/>
      <circle cx="42" cy="31" r="1.5" fill="#4a94d0" opacity="0.5"/>
      <circle cx="42" cy="35" r="1.5" fill="#dd0985" opacity="0.5"/>
    </svg>
  ),
}

/* ─────────────── DATA ─────────────── */
const INDUSTRIES = [
  { title: 'Bridal Jewellery Rental',        category: 'Luxury',        color: '#f0c040', icon: icons.jewellery,   description: 'Manage premium jewellery bookings, deposits, returns, and item-level tracking.' },
  { title: 'Costume Rental',                  category: 'Fashion',       color: '#dd0985', icon: icons.costume,    description: 'Track sizes, availability, bookings, returns, and customer history.' },
  { title: 'Medical Equipment Rental',        category: 'Healthcare',    color: '#50e090', icon: icons.medical,    description: 'Manage medical assets, delivery, rental duration, service records, and returns.' },
  { title: 'Camera & Photography Rental',     category: 'Creative',      color: '#c0c0c0', icon: icons.camera,     description: 'Track cameras, lenses, accessories, serial numbers, damages, and payments.' },
  { title: 'Party Supplies Rental',           category: 'Events',        color: '#f06090', icon: icons.party,      description: 'Manage event packages, quantities, delivery schedules, and returns.' },
  { title: 'Scaffolding & Construction',      category: 'Construction',  color: '#ffa030', icon: icons.scaffolding,description: 'Control heavy assets, site delivery, usage period, maintenance, and return status.' },
  { title: 'Sound & AV Equipment Rental',     category: 'Audio/Visual',  color: '#a060f0', icon: icons.sound,      description: 'Manage speakers, microphones, lights, event orders, and accessories.' },
  { title: 'Tech / Laptop / Gadget Rental',   category: 'Technology',    color: '#4a94d0', icon: icons.laptop,     description: 'Track laptops, gadgets, serial numbers, rental periods, renewals, and lock status.' },
  { title: 'Power Tools Rental',              category: 'Tools',         color: '#ff6030', icon: icons.tools,      description: 'Manage tool inventory, bookings, due dates, damages, and maintenance.' },
  { title: 'Home Appliances & Furniture',     category: 'Lifestyle',     color: '#60e0f0', icon: icons.appliances, description: 'Track appliances, furniture, deliveries, deposits, long-term rentals, and returns.' },
  { title: 'Sports & Fitness Equipment',      category: 'Sports',        color: '#50e090', icon: icons.sports,     description: 'Manage gym equipment, sports products, bookings, rental duration, and returns.' },
  { title: 'Electronics Rental',              category: 'Electronics',   color: '#7c277d', icon: icons.electronics,description: 'Track electronics, accessories, damage records, serial numbers, and payment status.' },
]

/* ─────────────── HELPERS ─────────────── */
function lerp(a, b, t) { return a + (b - a) * t }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)) }

const TOTAL = INDUSTRIES.length

/* radius & card geometry */
const RADIUS_DESK = 560
const RADIUS_TAB  = 340
const CARD_W = 240

export default function IndustryCircleGallery() {
  const sectionRef   = useRef(null)
  const stickyRef    = useRef(null)
  const rafRef       = useRef(null)
  const scrollYRef   = useRef(0)
  const rotRef       = useRef(0)      // current rotation (degrees)
  const targetRotRef = useRef(0)      // target rotation
  const [activeIdx, setActiveIdx]     = useState(0)
  const [displayRot, setDisplayRot]   = useState(0)
  const [isMobile, setIsMobile]       = useState(false)
  const [isTablet, setIsTablet]       = useState(false)

  /* ---------- responsive ---------- */
  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 640)
      setIsTablet(window.innerWidth >= 640 && window.innerWidth < 1024)
    }
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  /* ---------- scroll → rotation ---------- */
  useEffect(() => {
    if (isMobile) return

    const onScroll = () => {
      const sec = sectionRef.current
      if (!sec) return
      const rect   = sec.getBoundingClientRect()
      const total  = sec.offsetHeight - window.innerHeight
      const scrolled = clamp(-rect.top, 0, total)
      const progress = scrolled / total          // 0 → 1
      // one full rotation across the scroll
      targetRotRef.current = progress * 360
      scrollYRef.current = scrolled
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [isMobile])

  /* ---------- RAF smooth ---------- */
  useEffect(() => {
    if (isMobile) return

    const tick = () => {
      rotRef.current = lerp(rotRef.current, targetRotRef.current, 0.07)
      setDisplayRot(rotRef.current)

      // active index = card whose angle is closest to 0° (front)
      const stepDeg = 360 / TOTAL
      const idx = Math.round(rotRef.current / stepDeg) % TOTAL
      setActiveIdx(((idx % TOTAL) + TOTAL) % TOTAL)

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [isMobile])

  /* ---------- card geometry ---------- */
  const radius = isTablet ? RADIUS_TAB : RADIUS_DESK
  const stepDeg = 360 / TOTAL

  const getCardStyle = useCallback((index) => {
    const baseDeg   = index * stepDeg - displayRot
    const rad       = (baseDeg * Math.PI) / 180
    const x         = Math.sin(rad) * radius
    const z         = Math.cos(rad) * radius
    const y         = Math.sin(rad * 0.5) * 60   // subtle vertical arc

    // depth-based opacity & scale
    const depthNorm = (z + radius) / (2 * radius)   // 0 (back) → 1 (front)
    const opacity   = clamp(0.15 + depthNorm * 0.85, 0.15, 1)
    const scale     = clamp(0.65 + depthNorm * 0.45, 0.65, 1.1)
    const zIndex    = Math.round(depthNorm * 100)
    const rotateY   = -baseDeg

    return {
      position: 'absolute',
      left: '50%',
      top: '50%',
      marginLeft: `-${CARD_W / 2}px`,
      marginTop: '-160px',
      transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotateY}deg) scale(${scale})`,
      opacity,
      zIndex,
      transition: 'none',  // RAF handles smoothing
      willChange: 'transform, opacity',
    }
  }, [displayRot, radius])

  /* ---------- mobile: simple snap carousel ---------- */
  const [mobileIdx, setMobileIdx] = useState(0)
  const mobileNext = () => setMobileIdx(i => (i + 1) % TOTAL)
  const mobilePrev = () => setMobileIdx(i => (i - 1 + TOTAL) % TOTAL)

  const activeIndustry = INDUSTRIES[isMobile ? mobileIdx : activeIdx]

  /* ─────────── RENDER ─────────── */
  return (
    <>
    <section
      ref={sectionRef}
      id="industry-circle-gallery"
      className="relative bg-[#060412]"
      style={{ height: isMobile ? 'auto' : '380vh' }}
    >
      {/* ── Sticky viewport ── */}
      <div
        ref={stickyRef}
        className="sticky top-0 h-screen flex flex-col items-center justify-center overflow-hidden"
        style={{ perspective: '1600px', perspectiveOrigin: '50% 45%' }}
      >
        {/* Background */}
        <div className="absolute inset-0">
          <FloatingParticles count={55} />
          {/* Radial glow */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(57,83,163,0.18) 0%, transparent 70%)' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(124,39,125,0.08) 0%, transparent 70%)', filter: 'blur(40px)' }} />
        </div>

        {/* Header */}
        <div className="relative z-10 text-center px-4 mb-6 lg:mb-8" style={{ pointerEvents: 'none' }}>
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4 font-heading font-semibold text-[11px] tracking-widest uppercase"
            style={{ background: 'rgba(221,9,133,0.1)', border: '1px solid rgba(221,9,133,0.25)', color: '#dd0985' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            Industries We Support
          </div>

          <h2 className="font-heading font-bold text-white mb-3"
            style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.8rem)', lineHeight: 1.2 }}>
            Rental Management for{' '}
            <span style={{ background: 'linear-gradient(135deg, #dd0985, #7c277d, #4a94d0)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Every Product
            </span>{' '}
            Rental Business
          </h2>

          <p className="text-white/45 font-body max-w-2xl mx-auto"
            style={{ fontSize: 'clamp(0.82rem, 1.4vw, 1rem)', lineHeight: 1.7 }}>
            From jewellery and costumes to medical equipment, cameras, tools, electronics, and event assets — RentAsst helps you manage every rental workflow in one place.
          </p>
        </div>

        {/* ── 3D CAROUSEL (Desktop / Tablet) ── */}
        {!isMobile && (
          <div className="relative z-10 w-full"
            style={{
              height: isTablet ? '380px' : '420px',
              perspective: '1600px',
              perspectiveOrigin: '50% 50%',
            }}>
            {/* Orbit ring glow */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{
                width: `${radius * 2 + CARD_W}px`,
                height: `${radius * 2 + CARD_W}px`,
                borderRadius: '50%',
                border: '1px solid rgba(74,148,208,0.06)',
                boxShadow: '0 0 80px rgba(57,83,163,0.06) inset',
              }} />

            {/* Cards */}
            <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
              {INDUSTRIES.map((industry, index) => {
                const isActive = activeIdx === index
                const style = getCardStyle(index)
                return (
                  <IndustryCard
                    key={industry.title}
                    industry={industry}
                    isActive={isActive}
                    style={style}
                  />
                )
              })}
            </div>
          </div>
        )}

        {/* ── MOBILE CAROUSEL ── */}
        {isMobile && (
          <div className="relative z-10 w-full px-6 mt-2 mb-4">
            <div className="relative flex items-center justify-center">
              {/* Prev */}
              <button onClick={mobilePrev}
                className="absolute left-0 z-20 w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Active card */}
              <div className="w-full max-w-[300px] mx-auto">
                <IndustryCard
                  industry={INDUSTRIES[mobileIdx]}
                  isActive={true}
                  style={{ position: 'relative', left: 'auto', top: 'auto', marginLeft: 0, marginTop: 0, transform: 'none', opacity: 1, zIndex: 1 }}
                />
              </div>

              {/* Next */}
              <button onClick={mobileNext}
                className="absolute right-0 z-20 w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Dots */}
            <div className="flex items-center justify-center gap-1.5 mt-4">
              {INDUSTRIES.map((_, i) => (
                <button key={i} onClick={() => setMobileIdx(i)}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === mobileIdx ? '20px' : '6px',
                    height: '6px',
                    background: i === mobileIdx ? INDUSTRIES[i].color : 'rgba(255,255,255,0.2)',
                  }} />
              ))}
            </div>
          </div>
        )}

        {/* Active Card Info Strip */}
        <div className="relative z-10 text-center px-4 mt-2"
          style={{ pointerEvents: 'none', minHeight: '60px' }}>
          <div className="flex items-center justify-center gap-3 mb-1">
            {/* Color dot */}
            <div className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: activeIndustry.color, boxShadow: `0 0 10px ${activeIndustry.color}` }} />
            <span className="font-heading font-bold text-white text-base lg:text-lg">
              {activeIndustry.title}
            </span>
            <div className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: activeIndustry.color, boxShadow: `0 0 10px ${activeIndustry.color}` }} />
          </div>
          <p className="text-white/40 font-body text-xs lg:text-sm max-w-md mx-auto">
            {activeIndustry.description}
          </p>
        </div>

        {/* Scroll hint (desktop only) */}
        {!isMobile && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10 opacity-40">
            <span className="text-white/50 font-body text-[11px] tracking-widest uppercase">Scroll to explore</span>
            <div className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center p-1">
              <div className="w-1 h-2 rounded-full bg-white/40 animate-bounce" />
            </div>
          </div>
        )}

        {/* Progress dots (desktop) */}
        {!isMobile && (
          <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-10">
            {INDUSTRIES.map((ind, i) => (
              <div key={i}
                className="rounded-full transition-all duration-300"
                style={{
                  width: '5px',
                  height: i === activeIdx ? '18px' : '5px',
                  background: i === activeIdx ? ind.color : 'rgba(255,255,255,0.15)',
                  boxShadow: i === activeIdx ? `0 0 8px ${ind.color}` : 'none',
                }} />
            ))}
          </div>
        )}
      </div>
    </section>

    {/* ── CTA — rendered OUTSIDE the scroll-pinned section so it appears only after scroll space is consumed ── */}
    <section
      id="industry-circle-cta"
      className="relative bg-[#060412] flex flex-col items-center justify-center py-28 px-4 text-center overflow-hidden"
    >
      {/* Glow orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(221,9,133,0.12) 0%, transparent 70%)', filter: 'blur(60px)' }} />
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(74,148,208,0.3), transparent)' }} />

      {/* Tag */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 font-heading font-semibold text-[11px] tracking-widest uppercase relative"
        style={{ background: 'rgba(74,148,208,0.1)', border: '1px solid rgba(74,148,208,0.25)', color: '#4a94d0' }}>
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
        Built for Physical Asset Rental
      </div>

      <h3 className="font-heading font-bold text-white mb-4 relative"
        style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)' }}>
        Your rental industry{' '}
        <span style={{ background: 'linear-gradient(135deg, #dd0985, #7c277d, #4a94d0)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          is covered.
        </span>
      </h3>

      <p className="text-white/45 font-body mb-10 max-w-xl relative"
        style={{ fontSize: 'clamp(0.9rem, 1.5vw, 1.05rem)', lineHeight: 1.7 }}>
        Built for physical asset and product rental businesses.<br/>
        One platform. Every rental workflow. Zero compromise.
      </p>

      {/* CTA button */}
      <a
        href="#"
        className="relative inline-flex items-center gap-3 text-base font-heading font-bold px-10 py-4 rounded-full text-white transition-all duration-300 hover:-translate-y-1"
        style={{ background: 'linear-gradient(135deg, #dd0985, #7c277d)', boxShadow: '0 0 40px rgba(221,9,133,0.35), 0 8px 30px rgba(0,0,0,0.4)' }}
      >
        Explore RentAsst
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </a>

      {/* Footer micro text */}
      <p className="text-white/25 font-body text-xs mt-6 tracking-wide relative">
        Built for physical asset and product rental businesses.
      </p>
    </section>
    </>
  )
}
