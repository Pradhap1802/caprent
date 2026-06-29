'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/* ─────────────── DATA DEFINITION ─────────────── */
const INDUSTRIES = [
  {
    title: 'Bridal Jewellery Rental',
    category: 'Luxury',
    color: '#dd0985',
    image: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Costume Rental',
    category: 'Creative',
    color: '#7c277d',
    image: 'https://images.unsplash.com/photo-1558171813-f1fc01700bc6?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Medical Equipment Rental',
    category: 'Healthcare',
    color: '#4a94d0',
    image: 'https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Camera & Photo Equipment',
    category: 'Creative',
    color: '#3953a3',
    image: 'https://images.unsplash.com/photo-1495707902641-75cac588d2e9?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Party Supplies Rental',
    category: 'Events',
    color: '#dd0985',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Scaffolding & Construction',
    category: 'Industrial',
    color: '#7c277d',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Sound & AV Equipment Rental',
    category: 'Events',
    color: '#4a94d0',
    image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Tech / Laptop / Gadget Rental',
    category: 'Enterprise',
    color: '#3953a3',
    image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Power Tools Rental',
    category: 'Industrial',
    color: '#dd0985',
    image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Home Appliances & Furniture',
    category: 'Consumer',
    color: '#7c277d',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Sports & Fitness Equipment',
    category: 'Consumer',
    color: '#4a94d0',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    title: 'Electronics Rental',
    category: 'Enterprise',
    color: '#3953a3',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&h=500&q=80'
  }
]

/* Optimized 3D path coordinates to prevent viewport clipping and fit ultra-wide screens */
const PATH = [
  { x: -1200, y: -70, z: -350, rotateY: -65, scale: 0.55, opacity: 0 },
  { x: -600,  y: -40, z: 100,  rotateY: -35, scale: 0.75, opacity: 0.6 },
  { x: -200,  y: 50,  z: 280,  rotateY: -12, scale: 1,    opacity: 1 },
  { x: 260,   y: -30, z: 180,  rotateY: 18,  scale: 0.9,  opacity: 0.85 },
  { x: 650,   y: 60,  z: -100, rotateY: 45,  scale: 0.7,  opacity: 0.5 },
  { x: 1200,  y: -60, z: -400, rotateY: 70,  scale: 0.5,  opacity: 0 }
]

export default function RentAsstIndustryScrollGallery() {
  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [activePhraseIdx, setActivePhraseIdx] = useState(0)

  const sectionRef = useRef(null)
  const cardRefs = useRef([])
  
  const phrase1Ref = useRef(null)
  const phrase2Ref = useRef(null)
  const phrase3Ref = useRef(null)

  // Mobile phrase rotating timer
  useEffect(() => {
    if (!isMobile) return
    const timer = setInterval(() => {
      setActivePhraseIdx((prev) => (prev + 1) % 3)
    }, 3000)
    return () => clearInterval(timer)
  }, [isMobile])

  // Screen resize / mount check
  useEffect(() => {
    setMounted(true)
    const checkSize = () => {
      setIsMobile(window.innerWidth < 640)
    }
    checkSize()
    window.addEventListener('resize', checkSize)
    return () => window.removeEventListener('resize', checkSize)
  }, [])

  // GSAP 3D Scroll trigger logic for desktop
  useEffect(() => {
    if (!mounted || isMobile) return

    gsap.registerPlugin(ScrollTrigger)

    // Using gsap.context for safe scoping and memory cleanup
    const ctx = gsap.context(() => {
      // Setup initial positions for cards
      INDUSTRIES.forEach((_, idx) => {
        const card = cardRefs.current[idx]
        if (card) {
          gsap.set(card, {
            x: PATH[0].x,
            y: PATH[0].y,
            z: PATH[0].z,
            rotateY: PATH[0].rotateY,
            scale: PATH[0].scale,
            opacity: PATH[0].opacity,
            transformPerspective: 1600,
          })
        }
      })

      // Setup initial text positions
      gsap.set(phrase2Ref.current, { opacity: 0, y: 15 })
      gsap.set(phrase3Ref.current, { opacity: 0, y: 15 })

      const STAGGER = 0.45 // Tighter stagger for overlapping flow and no blank space
      const SEGMENT_DURATION = 1.0 
      const totalCardDuration = (PATH.length - 1) * SEGMENT_DURATION // 5 seconds
      const totalTimelineDuration = (INDUSTRIES.length - 1) * STAGGER + totalCardDuration // 9.95 seconds

      // Master Timeline linked to ScrollTrigger
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2,
        }
      })

      // 1. Add cards animations to timeline
      INDUSTRIES.forEach((_, i) => {
        const card = cardRefs.current[i]
        if (!card) return

        const cardTl = gsap.timeline()
        for (let s = 1; s < PATH.length; s++) {
          cardTl.to(card, {
            x: PATH[s].x,
            y: PATH[s].y,
            z: PATH[s].z,
            rotateY: PATH[s].rotateY,
            scale: PATH[s].scale,
            opacity: PATH[s].opacity,
            duration: SEGMENT_DURATION,
            ease: 'none',
          })
        }
        masterTl.add(cardTl, i * STAGGER)
      })

      // 2. Add Center Text Blur / Opacity modulation based on peak cards density
      masterTl.to('.center-text-block', {
        opacity: 0.6,
        filter: 'blur(2px)',
        duration: 1.8,
        ease: 'power1.inOut',
      }, totalTimelineDuration * 0.3)

      masterTl.to('.center-text-block', {
        opacity: 1,
        filter: 'blur(0px)',
        duration: 1.8,
        ease: 'power1.inOut',
      }, totalTimelineDuration * 0.65)

      // 3. Add changing phrases transitions to timeline
      // Phrase 1 to Phrase 2
      masterTl.to(phrase1Ref.current, {
        opacity: 0,
        y: -15,
        duration: 0.5,
        ease: 'power2.inOut',
      }, totalTimelineDuration * 0.3)
      
      masterTl.to(phrase2Ref.current, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: 'power2.inOut',
      }, totalTimelineDuration * 0.33)

      // Phrase 2 to Phrase 3
      masterTl.to(phrase2Ref.current, {
        opacity: 0,
        y: -15,
        duration: 0.5,
        ease: 'power2.inOut',
      }, totalTimelineDuration * 0.63)

      masterTl.to(phrase3Ref.current, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: 'power2.inOut',
      }, totalTimelineDuration * 0.66)

    }, sectionRef)

    return () => ctx.revert() // Safe revert kills all internal ScrollTriggers cleanly
  }, [mounted, isMobile])

  // Simple scroll animation for mobile cards
  useEffect(() => {
    if (!mounted || !isMobile) return

    gsap.registerPlugin(ScrollTrigger)
    
    const ctx = gsap.context(() => {
      const cards = document.querySelectorAll('.mobile-industry-card')
      cards.forEach((card) => {
        gsap.fromTo(card,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              toggleActions: 'play none none reverse',
            }
          }
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [mounted, isMobile])

  if (!mounted) return null

  return (
    <>
      {/* ─── DESKTOP SCROLL GALLERY (Tighter 240vh Pinned Viewport) ─── */}
      {!isMobile && (
        <section
          ref={sectionRef}
          id="RentAsstIndustryScrollGallery"
          className="relative bg-gradient-to-tr from-[#f8faff] via-[#eef4ff] to-[#f5f0ff] overflow-hidden"
          style={{ height: '240vh' }}
        >
          {/* Pinned Layer */}
          <div
            className="relative sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden"
            style={{ perspective: '1600px', perspectiveOrigin: '50% 50%' }}
          >
            {/* Background brand glow effects */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] rounded-full bg-[#dd0985]/5 blur-[120px]" />
              <div className="absolute bottom-1/4 right-1/4 w-[550px] h-[550px] rounded-full bg-[#4a94d0]/8 blur-[130px]" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#7c277d]/4 blur-[140px]" />
            </div>

            {/* Center Content */}
            <div
              className="center-text-block relative z-10 text-center max-w-4xl px-8 select-none pointer-events-none"
            >
              <span
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 font-heading font-extrabold text-[11px] tracking-widest uppercase border"
                style={{
                  background: 'rgba(57,83,163,0.06)',
                  borderColor: 'rgba(57,83,163,0.15)',
                  color: '#3953a3',
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#dd0985] animate-ping" />
                Physical Product Focus
              </span>

              <h2 className="font-heading font-black text-4xl sm:text-5xl lg:text-6xl text-[#060412] tracking-tight leading-[1.1] mb-6">
                Rental Management for <br />
                <span className="bg-gradient-to-r from-[#dd0985] via-[#7c277d] to-[#4a94d0] bg-clip-text text-transparent">
                  Every Product
                </span>{' '}
                Rental Business
              </h2>

              <p className="text-[#3953a3]/75 font-body text-base max-w-2xl mx-auto leading-relaxed mb-10">
                From jewellery and costumes to cameras, tools, medical equipment, electronics, and event assets — RentAsst keeps every rental workflow connected.
              </p>

              {/* Changing Phrase Container */}
              <div className="relative h-8 flex items-center justify-center font-heading font-bold text-sm tracking-widest text-[#7c277d] uppercase">
                <span ref={phrase1Ref} className="absolute inset-0 flex items-center justify-center opacity-100">
                  “Built for physical asset rentals.”
                </span>
                <span ref={phrase2Ref} className="absolute inset-0 flex items-center justify-center opacity-0">
                  “Track inventory, bookings, returns, and payments.”
                </span>
                <span ref={phrase3Ref} className="absolute inset-0 flex items-center justify-center opacity-0">
                  “One platform for every rental workflow.”
                </span>
              </div>
            </div>

            {/* 3D Floating Cards Container */}
            <div className="absolute inset-0 w-full h-full pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
              {INDUSTRIES.map((item, i) => (
                <div
                  key={item.title}
                  ref={(el) => (cardRefs.current[i] = el)}
                  className="absolute left-1/2 top-1/2 select-none pointer-events-auto"
                  style={{
                    width: '280px',
                    height: '350px',
                    marginLeft: '-140px',
                    marginTop: '-175px',
                    transformStyle: 'preserve-3d',
                    willChange: 'transform, opacity',
                  }}
                >
                  <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl border border-white/40 bg-white/20 backdrop-blur-md transition-all duration-300 hover:shadow-brand-blue/20 hover:shadow-3xl hover:scale-[1.02]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                    
                    {/* Floating Glass Label Overlay */}
                    <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-white/80 backdrop-blur-md border border-white/50 shadow-lg">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[10px] uppercase font-black tracking-widest text-[#3953a3]/80">
                          {item.category}
                        </span>
                      </div>
                      <h4 className="font-heading font-black text-xs text-[#060412] leading-snug">
                        {item.title}
                      </h4>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── MOBILE SCROLL GALLERY (Responsive Stacked Layout) ─── */}
      {isMobile && (
        <section className="bg-gradient-to-b from-[#f8faff] via-[#eef4ff] to-[#f5f0ff] py-20 px-6 overflow-hidden">
          {/* Mobile Header */}
          <div className="text-center max-w-lg mx-auto mb-16">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-4 font-heading font-extrabold text-[10px] tracking-wider uppercase border"
              style={{
                background: 'rgba(57,83,163,0.05)',
                borderColor: 'rgba(57,83,163,0.15)',
                color: '#3953a3',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#dd0985]" />
              Physical Product Focus
            </span>

            <h2 className="font-heading font-black text-3xl text-[#060412] tracking-tight leading-tight mb-4">
              Rental Management for <br />
              <span className="bg-gradient-to-r from-[#dd0985] via-[#7c277d] to-[#4a94d0] bg-clip-text text-transparent">
                Every Product
              </span>{' '}
              Rental Business
            </h2>

            <p className="text-[#3953a3]/75 font-body text-xs leading-relaxed mb-6">
              From jewellery and costumes to cameras, tools, medical equipment, electronics, and event assets — RentAsst keeps every rental workflow connected.
            </p>

            {/* Fading phrase for mobile */}
            <div className="h-6 flex items-center justify-center font-heading font-extrabold text-[11px] tracking-wider text-[#7c277d] uppercase">
              {activePhraseIdx === 0 && <span className="animate-fade-in">“Built for physical asset rentals.”</span>}
              {activePhraseIdx === 1 && <span className="animate-fade-in">“Track inventory, bookings, returns, and payments.”</span>}
              {activePhraseIdx === 2 && <span className="animate-fade-in">“One platform for every rental workflow.”</span>}
            </div>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="flex flex-col gap-8 max-w-sm mx-auto">
            {INDUSTRIES.map((item) => (
              <div
                key={item.title}
                className="mobile-industry-card relative w-full h-[320px] rounded-3xl overflow-hidden shadow-xl border border-white/50 bg-white/20 backdrop-blur-md"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                
                {/* Floating Glass Label Overlay */}
                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-white/80 backdrop-blur-md border border-white/50 shadow-md">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-[9px] uppercase font-black tracking-widest text-[#3953a3]/80">
                      {item.category}
                    </span>
                  </div>
                  <h4 className="font-heading font-black text-xs text-[#060412] leading-snug">
                    {item.title}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── FINAL CTA SECTION (Sibling Layout) ─── */}
      <section className="relative bg-[#f5f0ff] py-24 px-6 text-center overflow-hidden z-20 border-t border-white/50">
        {/* Soft background glows */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#dd0985]/5 blur-[100px] pointer-events-none" />
        
        <div className="relative z-10 max-w-4xl mx-auto">
          <h3 className="font-heading font-black text-3xl sm:text-4xl lg:text-5xl text-[#060412] mb-8 tracking-tight">
            Your rental industry is covered.
          </h3>
          <button className="px-8 py-4 rounded-full bg-gradient-to-r from-[#dd0985] to-[#7c277d] text-white font-heading font-extrabold text-xs uppercase tracking-widest shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 transform">
            Explore RentAsst
          </button>
          <p className="mt-6 text-[10px] font-extrabold text-[#3953a3]/70 uppercase tracking-widest">
            Built for physical asset and product rental businesses.
          </p>
        </div>
      </section>
    </>
  )
}
