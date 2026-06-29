'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

/* ─────────────── SVG ICONS ─────────────── */
const icons = {
  jewellery: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2l2 4h4l-2 3 2 4h-4l-2 3-2-3H6l2-4-2-3h4z" />
    </svg>
  ),
  costume: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.57a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.57a2 2 0 00-1.34-2.23z" />
    </svg>
  ),
  medical: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  ),
  camera: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  ),
  party: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="M12 6v6l4 2" />
    </svg>
  ),
  scaffolding: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <rect x="2" y="3" width="6" height="18" />
      <rect x="16" y="3" width="6" height="18" />
      <path d="M8 8h8M8 12h8M8 16h8" />
    </svg>
  ),
  sound: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" />
    </svg>
  ),
  laptop: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  )
}

/* ─────────────── DATA DEFINITION ─────────────── */
const INDUSTRIES = [
  {
    title: 'Bridal Jewellery Rental',
    category: 'Luxury',
    color: '#dd0985',
    image: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=400&h=500&q=80',
    icon: icons.jewellery,
    description: 'Track luxury collections, manage security deposits, handle custom booking calendars, and log returns.'
  },
  {
    title: 'Costume Rental',
    category: 'Creative',
    color: '#7c277d',
    image: 'https://images.unsplash.com/photo-1558171813-f1fc01700bc6?auto=format&fit=crop&w=400&h=500&q=80',
    icon: icons.costume,
    description: 'Monitor size variations, process dry cleaning cycles, track reservations, and follow up overdue hires.'
  },
  {
    title: 'Medical Equipment Rental',
    category: 'Healthcare',
    color: '#4a94d0',
    image: 'https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?auto=format&fit=crop&w=400&h=500&q=80',
    icon: icons.medical,
    description: 'Log maintenance checks, track serial numbers for patient safety, manage deliveries, and automate billing.'
  },
  {
    title: 'Camera & Photography Rental',
    category: 'Creative',
    color: '#3953a3',
    image: 'https://images.unsplash.com/photo-1495707902641-75cac588d2e9?auto=format&fit=crop&w=400&h=500&q=80',
    icon: icons.camera,
    description: 'Track high-value lenses, accessories, serial-level items, damage reports, and partial advance payments.'
  },
  {
    title: 'Party Supplies Rental',
    category: 'Events',
    color: '#dd0985',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=400&h=500&q=80',
    icon: icons.party,
    description: 'Coordinate event booking packages, delivery logistics, sub-item quantities, and clean returns.'
  },
  {
    title: 'Scaffolding & Construction Rental',
    category: 'Industrial',
    color: '#ffa030',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&h=500&q=80',
    icon: icons.scaffolding,
    description: 'Manage heavy machinery logs, track site placement periods, monitor maintenance schedules, and returns.'
  },
  {
    title: 'Sound & AV Equipment Rental',
    category: 'Events',
    color: '#a060f0',
    image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=400&h=500&q=80',
    icon: icons.sound,
    description: 'Track equipment packages, accessories, booking durations, security deposits, and logistics.'
  },
  {
    title: 'Tech / Laptop / Gadget Rental',
    category: 'Enterprise',
    color: '#4a94d0',
    image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=400&h=500&q=80',
    icon: icons.laptop,
    description: 'Track serial numbers, manage corporate lease cycles, handle insurance filings, and log tech returns.'
  }
]

/* Helper functions */
function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

export default function RentalIndustries3DCircularGallery() {
  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  const sectionRef = useRef(null)
  const containerRef = useRef(null)
  const scrollProgressRef = useRef(0)
  const lerpedProgressRef = useRef(0)
  const cardRefs = useRef([])
  const activeIndexRef = useRef(0)
  const [activeCard, setActiveCard] = useState(INDUSTRIES[0])
  const animationFrameId = useRef(null)

  // Track page size for responsiveness
  useEffect(() => {
    setMounted(true)
    const checkSize = () => {
      setIsMobile(window.innerWidth < 1024)
    }
    checkSize()
    window.addEventListener('resize', checkSize)
    return () => window.removeEventListener('resize', checkSize)
  }, [])

  // Math-based parametric 3D path coordinates generator
  const getPathCoords = useCallback((t) => {
    // R_x: horizontal radius, R_z: depth radius, R_y: subtle tilt variation
    const R_x = 440
    const R_z = 210
    
    if (t < 0.15) {
      // Phase 1: Entry from far left (-1300) to the start of the orbit (-R_x)
      const ratio = t / 0.15 // 0 to 1
      const ease = ratio * ratio * (3 - 2 * ratio) // smooth cubic easing
      const x = -1300 + (-R_x - (-1300)) * ease
      const z = -140 * (1 - ease) + (-R_z) * ease // subtle depth change
      const y = 90 * (1 - ease) - 30 * ease // vertical entry drift
      const angle = 180 // starting tangent angle
      return { x, y, z, angle, opacity: ratio, scale: 0.55 + 0.3 * ease, blur: 10 * (1 - ease) }
    } else if (t <= 0.85) {
      // Phase 2: Orbit phase. Card completes one full rotation (540 degrees)
      const ratio = (t - 0.15) / 0.7 // 0 to 1
      // Angle goes from 180 (left) to -360 (right)
      const angleDeg = 180 - 540 * ratio
      const angleRad = (angleDeg * Math.PI) / 180
      
      const x = R_x * Math.cos(angleRad)
      const z = R_z * Math.sin(angleRad)
      
      // Top-angle tilted look:
      // When z is back (z < 0), it looks higher on screen (y is positive)
      // When z is front (z > 0), it looks lower on screen (y is negative)
      const y = -45 * (z / R_z) + 12 * Math.sin(angleRad * 2)
      
      // Depth normalization: z goes from -R_z (back) to +R_z (front)
      const depthNorm = (z + R_z) / (2 * R_z) // 0 (back) to 1 (front)
      
      const opacity = 1
      const scale = 0.82 + 0.26 * depthNorm // front cards are larger
      const blur = 3.5 * (1 - depthNorm) // blur on far objects
      
      return { x, y, z, angle: angleDeg, opacity, scale, blur }
    } else {
      // Phase 3: Exit to the right
      const ratio = (t - 0.85) / 0.15 // 0 to 1
      const ease = ratio * ratio * (3 - 2 * ratio)
      const x = R_x + (1300 - R_x) * ease
      const z = -R_z * (1 - ease) + 100 * ease
      const y = -30 * (1 - ease) + 90 * ease // vertical exit drift
      const angle = -360
      return { x, y, z, angle, opacity: 1 - ease, scale: 1.08 - 0.58 * ease, blur: 10 * ease }
    }
  }, [])

  // Animation loop running in RAF
  useEffect(() => {
    if (!mounted || isMobile) return

    const handleScroll = () => {
      const sec = sectionRef.current
      if (!sec) return
      
      const rect = sec.getBoundingClientRect()
      const scrollHeight = sec.offsetHeight - window.innerHeight
      const scrolled = clamp(-rect.top, 0, scrollHeight)
      scrollProgressRef.current = scrolled / scrollHeight // 0 -> 1
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // initial call

    let lastTime = 0
    
    const animate = (time) => {
      const lerpFactor = 0.08 // smooth easing multiplier
      
      // Interpolate progress smoothly (lerp)
      lerpedProgressRef.current += (scrollProgressRef.current - lerpedProgressRef.current) * lerpFactor

      // Float time calculation
      const floatTime = time * 0.002
      
      // Track which index is at the absolute front (closest to z = R_z, which is angleDeg = -90 or 270)
      let minDistanceToFront = Infinity
      let frontIndex = 0

      // Animate each card
      INDUSTRIES.forEach((_, idx) => {
        const cardEl = cardRefs.current[idx]
        if (!cardEl) return

        // 1.84 multiplier and 0.12 offset spacing for staggered entry-flow
        const cardProgress = lerpedProgressRef.current * 1.84 - 0.12 * idx
        const clampedProgress = clamp(cardProgress, 0, 1)

        // Calculate card trajectory coords
        const coords = getPathCoords(clampedProgress)

        // Float effect - subtle micro-animations
        const floatY = Math.sin(floatTime + idx * 0.7) * 8
        const floatRotateX = Math.cos(floatTime + idx * 0.5) * 1.5

        // Determine distance to the front focus position (angle is closest to -90, z is maximum)
        if (clampedProgress >= 0.15 && clampedProgress <= 0.85) {
          const zDistance = Math.abs(coords.z - 210) // 210 is max front z
          if (zDistance < minDistanceToFront) {
            minDistanceToFront = zDistance
            frontIndex = idx
          }
        }

        // Apply transformations directly to elements for maximum 60fps performance
        const rotateY = -coords.angle * 0.45 // tilt cards to curve along circular track
        const rotateX = 14 + floatRotateX // tilted toward camera + float rotation

        cardEl.style.transform = `translate3d(${coords.x}px, ${coords.y + floatY}px, ${coords.z}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${coords.scale})`
        cardEl.style.opacity = coords.opacity
        cardEl.style.filter = coords.blur > 0.5 ? `blur(${coords.blur}px)` : 'none'
        cardEl.style.pointerEvents = coords.opacity < 0.15 ? 'none' : 'auto'
        cardEl.style.zIndex = Math.round((coords.z + 300) * 10) // calculate correct overlapping z-index
      })

      if (frontIndex !== activeIndexRef.current) {
        activeIndexRef.current = frontIndex
        setActiveCard(INDUSTRIES[frontIndex])
      }

      animationFrameId.current = requestAnimationFrame(animate)
    }

    animationFrameId.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current)
      }
    }
  }, [mounted, isMobile, getPathCoords])

  /* ---------- mobile: simple swipeable responsive carousel ---------- */
  const [mobileIdx, setMobileIdx] = useState(0)
  const mobileNext = () => setMobileIdx((i) => (i + 1) % INDUSTRIES.length)
  const mobilePrev = () => setMobileIdx((i) => (i - 1 + INDUSTRIES.length) % INDUSTRIES.length)

  const activeMobileIndustry = INDUSTRIES[mobileIdx]

  if (!mounted) return null

  return (
    <>
      {/* ─── DESKTOP SCROLL GALLERY (300vh Pinned Viewport) ─── */}
      {!isMobile && (
        <section
          ref={sectionRef}
          id="RentalIndustries3DCircularGallery"
          className="relative bg-white overflow-hidden border-b border-gray-100"
          style={{ height: '300vh' }}
        >
          {/* Pinned viewport layer */}
          <div
            ref={containerRef}
            className="sticky top-0 h-screen w-full flex flex-col items-center justify-between py-16 overflow-hidden"
            style={{ perspective: '1600px', perspectiveOrigin: '50% 40%' }}
          >
            {/* Background design elements */}
            <div className="absolute inset-0 pointer-events-none z-0">
              {/* Radial gradient orbit guide */}
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-purple-100/40"
                style={{
                  width: '920px',
                  height: '460px',
                  boxShadow: '0 0 100px rgba(124,39,125,0.02) inset, 0 0 40px rgba(74,148,208,0.01)',
                  transform: 'rotateX(72deg) translateY(-20px)',
                  transformStyle: 'preserve-3d',
                }}
              />
              <div className="absolute top-[20%] left-1/4 w-[450px] h-[450px] rounded-full bg-purple-50/50 blur-[130px]" />
              <div className="absolute bottom-[20%] right-1/4 w-[500px] h-[500px] rounded-full bg-blue-50/60 blur-[140px]" />
            </div>

            {/* Header Content */}
            <div className="relative z-10 text-center max-w-4xl px-8 select-none pointer-events-none">
              <span className="section-badge bg-purple-50/60 border-purple-100/50 text-[#dd0985]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#dd0985] animate-ping" />
                Physical Product Focus
              </span>

              <h2 className="font-heading font-900 text-4xl sm:text-5xl lg:text-6xl text-[#060412] tracking-tight leading-[1.1] mb-5">
                Rental Management for <br />
                <span className="bg-gradient-to-r from-[#dd0985] via-[#7c277d] to-[#4a94d0] bg-clip-text text-transparent">
                  Every Product
                </span>{' '}
                Rental Business
              </h2>

              <p className="text-[#3953a3]/75 font-body text-base max-w-2xl mx-auto leading-relaxed">
                From luxury jewellery and creative costumes to cameras, event gear, scaffolding, laptops, and appliances — RentAsst keeps your operations connected.
              </p>
            </div>

            {/* 3D Orbit Space */}
            <div
              className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none z-10"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {INDUSTRIES.map((item, i) => (
                <div
                  key={item.title}
                  ref={(el) => (cardRefs.current[i] = el)}
                  className="absolute select-none pointer-events-auto transition-shadow duration-300"
                  style={{
                    width: '260px',
                    height: '340px',
                    transformStyle: 'preserve-3d',
                    willChange: 'transform, opacity, filter',
                  }}
                >
                  <div className="relative w-full h-full rounded-2xl overflow-hidden border border-gray-100/80 bg-white/70 backdrop-blur-md shadow-[0_15px_45px_rgba(57,83,163,0.06)] hover:shadow-[0_20px_55px_rgba(124,39,125,0.12)] transition-shadow duration-500">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-[58%] object-cover pointer-events-none border-b border-gray-50"
                    />

                    {/* Card Content Overlay */}
                    <div className="p-5 flex flex-col justify-between h-[42%] bg-white/95">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-[9px] uppercase font-extrabold tracking-widest text-[#3953a3]/65">
                            {item.category}
                          </span>
                        </div>
                        <h4 className="font-heading font-800 text-[13px] text-[#060412] leading-snug">
                          {item.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-50">
                        <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: `${item.color}12`, color: item.color }}>
                          {item.icon}
                        </div>
                        <span className="text-[10px] text-gray-400 font-body">Tailored features</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Highlight Strip (Information changes as cards pass front center) */}
            <div className="relative z-20 text-center max-w-xl px-4 min-h-[64px] transition-all duration-300">
              <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full mb-2 bg-gray-50 border border-gray-100">
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: activeCard.color }} />
                <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">{activeCard.category}</span>
              </div>
              <h3 className="font-heading font-800 text-lg text-[#060412] mb-1">
                {activeCard.title}
              </h3>
              <p className="text-gray-500 text-xs font-body max-w-sm mx-auto leading-relaxed">
                {activeCard.description}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ─── MOBILE SCROLL GALLERY (Responsive Interactive Carousel) ─── */}
      {isMobile && (
        <section className="bg-white py-24 px-6 overflow-hidden border-b border-gray-100">
          {/* Mobile Header */}
          <div className="text-center max-w-lg mx-auto mb-14">
            <span className="section-badge bg-purple-50/60 border-purple-100/50 text-[#dd0985] mx-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-[#dd0985]" />
              Physical Product Focus
            </span>

            <h2 className="font-heading font-900 text-3xl text-[#060412] tracking-tight leading-tight mb-4">
              Rental Management for <br />
              <span className="bg-gradient-to-r from-[#dd0985] via-[#7c277d] to-[#4a94d0] bg-clip-text text-transparent">
                Every Product
              </span>{' '}
              Rental Business
            </h2>

            <p className="text-gray-500 font-body text-sm leading-relaxed">
              From jewellery and costumes to cameras, tools, medical equipment, electronics, and event assets — RentAsst keeps every rental workflow connected.
            </p>
          </div>

          {/* Carousel container */}
          <div className="relative w-full max-w-md mx-auto px-4">
            <div className="relative flex items-center justify-center">
              {/* Prev Button */}
              <button
                onClick={mobilePrev}
                className="absolute left-0 z-20 w-10 h-10 rounded-full flex items-center justify-center bg-white border border-gray-100 shadow-md active:scale-95 transition-all duration-200"
                aria-label="Previous Industry"
              >
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Card representation */}
              <div className="w-[280px] h-[360px] rounded-2xl overflow-hidden border border-gray-100 bg-white shadow-[0_12px_35px_rgba(57,83,163,0.06)]">
                <img
                  src={activeMobileIndustry.image}
                  alt={activeMobileIndustry.title}
                  className="w-full h-[55%] object-cover border-b border-gray-50"
                />
                <div className="p-5 flex flex-col justify-between h-[45%] bg-white">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeMobileIndustry.color }} />
                      <span className="text-[9px] uppercase font-extrabold tracking-widest text-[#3953a3]/70">
                        {activeMobileIndustry.category}
                      </span>
                    </div>
                    <h4 className="font-heading font-800 text-sm text-[#060412] leading-snug">
                      {activeMobileIndustry.title}
                    </h4>
                    <p className="text-gray-400 font-body text-[11px] leading-relaxed mt-1.5 line-clamp-2">
                      {activeMobileIndustry.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-50">
                    <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: `${activeMobileIndustry.color}12`, color: activeMobileIndustry.color }}>
                      {activeMobileIndustry.icon}
                    </div>
                    <span className="text-[10px] text-gray-400 font-body">Purpose-built dashboard features</span>
                  </div>
                </div>
              </div>

              {/* Next Button */}
              <button
                onClick={mobileNext}
                className="absolute right-0 z-20 w-10 h-10 rounded-full flex items-center justify-center bg-white border border-gray-100 shadow-md active:scale-95 transition-all duration-200"
                aria-label="Next Industry"
              >
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Pagination dots */}
            <div className="flex items-center justify-center gap-2 mt-6">
              {INDUSTRIES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setMobileIdx(i)}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === mobileIdx ? '18px' : '6px',
                    height: '6px',
                    background: i === mobileIdx ? INDUSTRIES[i].color : '#e2e8f0',
                  }}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
