'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

const TOTAL_FRAMES = 41
const FRAME_PATH = (index: number) => {
  const padded = String(index).padStart(5, '0')
  return `/rentasst_animated/Rentasst%20website_${padded}.jpg`
}

const C = {
  pink:   '#dd0985',
  purple: '#7c277d',
  blue:   '#4a94d0',
  deep:   '#3953a3',
  dark:   '#060412',
}

export default function RentAsstScrollSequence() {
  const containerRef    = useRef<HTMLDivElement>(null)
  const canvasRef       = useRef<HTMLCanvasElement>(null)
  const imagesRef       = useRef<(HTMLImageElement | null)[]>(Array(TOTAL_FRAMES).fill(null))
  const rafRef          = useRef<number | null>(null)
  const currentFrameRef = useRef<number>(0)
  const sizeRef         = useRef({ width: 0, height: 0, dpr: 1 })

  const [loadProgress, setLoadProgress] = useState(0)
  const [isLoaded, setIsLoaded]         = useState(false)

  // ── Preloading ──────────────────────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    let count = 0

    const onLoadOrError = () => {
      count++
      setLoadProgress(Math.floor((count / TOTAL_FRAMES) * 100))
      if (count === TOTAL_FRAMES) {
        setTimeout(() => {
          setIsLoaded(true)
          document.body.style.overflow = ''
        }, 500)
      }
    }

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image()
      img.src = FRAME_PATH(i)
      img.onload = onLoadOrError
      img.onerror = onLoadOrError
      imagesRef.current[i] = img
    }

    return () => { document.body.style.overflow = '' }
  }, [])

  // ── Canvas draw — COVER fit (fills full viewport, no letterbox) ─────────────
  const drawFrame = useCallback((index: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const img = imagesRef.current[index]
    if (!img || !img.complete || img.naturalWidth === 0) return

    const { width: w, height: h, dpr } = sizeRef.current
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Fill background to match image tone
    ctx.fillStyle = '#f0f0f0'
    ctx.fillRect(0, 0, w, h)

    // COVER fit: scale image so it fills entire canvas, crop excess
    const imgW = img.naturalWidth
    const imgH = img.naturalHeight
    const imgRatio    = imgW / imgH
    const canvasRatio = w / h

    let sw = imgW, sh = imgH, sx = 0, sy = 0
    if (imgRatio > canvasRatio) {
      // Image is wider — match heights, crop sides
      sw = imgH * canvasRatio
      sx = (imgW - sw) / 2
    } else {
      // Image is taller — match widths, crop top/bottom
      sh = imgW / canvasRatio
      sy = (imgH - sh) / 2
    }

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
  }, [])

  // ── Resize ──────────────────────────────────────────────────────────────────
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w   = window.innerWidth
    const h   = window.innerHeight
    sizeRef.current         = { width: w, height: h, dpr }
    canvas.width            = w * dpr
    canvas.height           = h * dpr
    canvas.style.width      = `${w}px`
    canvas.style.height     = `${h}px`
    drawFrame(currentFrameRef.current)
  }, [drawFrame])

  useEffect(() => {
    if (!isLoaded) return
    resizeCanvas()
    drawFrame(0)
    window.addEventListener('resize', resizeCanvas)
    return () => window.removeEventListener('resize', resizeCanvas)
  }, [isLoaded, resizeCanvas, drawFrame])

  // ── Scroll tracking ─────────────────────────────────────────────────────────
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  useEffect(() => {
    if (!isLoaded) return
    const unsub = scrollYProgress.on('change', (p) => {
      const index = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(p * (TOTAL_FRAMES - 1))))
      if (index === currentFrameRef.current) return
      currentFrameRef.current = index
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => drawFrame(index))
    })
    drawFrame(0)
    return () => { unsub(); if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [isLoaded, scrollYProgress, drawFrame])

  // ── Scroll-linked text transforms ───────────────────────────────────────────
  const opS1 = useTransform(scrollYProgress, [0,    0.10, 0.18],           [1, 1, 0])
  const yS1  = useTransform(scrollYProgress, [0,    0.18],                  [0, -24])

  const opS2 = useTransform(scrollYProgress, [0.18, 0.26, 0.40, 0.47],    [0, 1, 1, 0])
  const xS2  = useTransform(scrollYProgress, [0.18, 0.26, 0.40, 0.47],    [-40, 0, 0, -40])

  const opS3 = useTransform(scrollYProgress, [0.50, 0.58, 0.72, 0.79],    [0, 1, 1, 0])
  const xS3  = useTransform(scrollYProgress, [0.50, 0.58, 0.72, 0.79],    [40, 0, 0, 40])

  const opS4 = useTransform(scrollYProgress, [0.82, 0.90, 1.0],           [0, 1, 1])
  const scS4 = useTransform(scrollYProgress, [0.82, 0.90],                [0.90, 1])
  const yS4  = useTransform(scrollYProgress, [0.82, 0.90],                [24, 0])

  // ── Transparent glass card — shows the scroll visual through it ─────────────
  // We use very low background opacity + strong blur so underlying canvas shows
  const glass: React.CSSProperties = {
    background:           'rgba(255, 255, 255, 0.18)',
    backdropFilter:       'blur(24px) saturate(1.6)',
    WebkitBackdropFilter: 'blur(24px) saturate(1.6)',
    border:               '1px solid rgba(255, 255, 255, 0.45)',
    borderRadius:         '20px',
    padding:              'clamp(1.25rem, 2.5vw, 2rem) clamp(1.5rem, 3vw, 2.5rem)',
    boxShadow:            '0 4px 32px rgba(6,4,18,0.08), inset 0 1px 0 rgba(255,255,255,0.6)',
  }

  const gradSpan = (text: string) => (
    <span style={{
      background:           `linear-gradient(135deg, ${C.pink} 0%, ${C.purple} 55%, ${C.deep} 100%)`,
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor:  'transparent',
    }}>{text}</span>
  )

  return (
    <>
      {/* ── Loading Screen ──────────────────────────────────────────────── */}
      {!isLoaded && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
          style={{ background: '#f0f0f0' }}>

          <div className="relative w-20 h-20 mb-8">
            <div className="absolute inset-0 rounded-full border-[1.5px]"
              style={{ borderColor: 'transparent', borderTopColor: C.pink, borderBottomColor: C.purple, animation: 'spin 2.4s linear infinite' }} />
            <div className="absolute inset-[8px] rounded-full border-[1.5px]"
              style={{ borderColor: 'transparent', borderRightColor: C.blue, borderLeftColor: C.deep, animation: 'spin 1.6s linear infinite reverse' }} />
            <div className="absolute inset-[30%] rounded-full opacity-70"
              style={{ background: `linear-gradient(135deg, ${C.pink}, ${C.blue})` }} />
          </div>

          <p className="text-4xl font-bold font-heading tracking-tight tabular-nums" style={{ color: C.dark }}>
            {loadProgress}<span className="text-2xl opacity-35">%</span>
          </p>
          <p className="text-[10px] uppercase tracking-[0.25em] font-mono mt-2" style={{ color: C.dark + '55' }}>
            Loading Experience
          </p>

          <div className="w-40 h-px mt-8 overflow-hidden rounded-full" style={{ background: 'rgba(6,4,18,0.10)' }}>
            <div className="h-full" style={{
              width: `${loadProgress}%`,
              background: `linear-gradient(90deg, ${C.pink}, ${C.purple}, ${C.blue})`,
              transition: 'width 0.25s ease-out',
            }} />
          </div>
        </div>
      )}

      {/* ── 400vh Scroll Container ──────────────────────────────────────── */}
      <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '400vh' }}>

        {/* ── Sticky full-viewport canvas ── */}
        <div style={{
          position:   'sticky',
          top:        0,
          left:       0,
          width:      '100vw',           // always full viewport width
          height:     '100vh',
          overflow:   'hidden',
          background: '#f0f0f0',
        }}>

          {/* Canvas — cover-fills 100vw × 100vh */}
          <canvas
            ref={canvasRef}
            style={{
              position:   'absolute',
              top:        0,
              left:       0,
              width:      '100%',
              height:     '100%',
              display:    'block',
              opacity:    isLoaded ? 1 : 0,
              transition: 'opacity 0.8s ease',
            }}
          />

          {/* ── Story Text Overlays ── */}
          {isLoaded && (
            <div style={{
              position:       'absolute',
              inset:          0,
              zIndex:         10,
              pointerEvents:  'none',
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
            }}>
              {/* Inner max-width wrapper for text positioning */}
              <div style={{
                position:   'relative',
                width:      '100%',
                height:     '100%',
                maxWidth:   '1400px',
                margin:     '0 auto',
                padding:    '0 clamp(1rem, 4vw, 3rem)',
              }}>

                {/* ── Section 1: Centered ── */}
                <motion.div
                  style={{ opacity: opS1, y: yS1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center text-center"
                >
                  {/* Narrower glass card centered */}
                  <div style={{ ...glass, maxWidth: 'min(560px, 90vw)', width: '100%' }}>
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 mb-4 px-3 py-1.5 rounded-full"
                      style={{ background: 'rgba(221,9,133,0.08)', border: '1px solid rgba(221,9,133,0.18)' }}>
                      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: C.pink }} />
                      <span className="text-[10px] uppercase font-mono tracking-[0.2em]" style={{ color: C.dark + 'cc' }}>Next-Gen Release</span>
                    </div>

                    <h1 className="font-heading font-extrabold leading-[1.05] tracking-tight"
                      style={{ fontSize: 'clamp(1.9rem, 5vw, 4rem)', color: C.dark }}>
                      Rental Management<br />{gradSpan('Reimagined')}
                    </h1>
                    <p className="mt-3 leading-relaxed font-body"
                      style={{ fontSize: 'clamp(0.9rem, 1.6vw, 1.1rem)', color: C.dark + '99', maxWidth: '34ch', margin: '0.75rem auto 0' }}>
                      The next evolution of RentAsst starts here.
                    </p>
                  </div>
                </motion.div>

                {/* ── Section 2: Left ── */}
                <motion.div
                  style={{ opacity: opS2, x: xS2, position: 'absolute', top: 0, bottom: 0, left: 0, display: 'flex', alignItems: 'center' }}
                >
                  <div style={{ ...glass, maxWidth: 'min(380px, 42vw)' }}>
                      <p className="text-[10px] uppercase font-mono tracking-[0.22em] font-semibold mb-3" style={{ color: C.pink }}>
                        01 / Intuitive Design
                      </p>
                      <h2 className="font-heading font-extrabold leading-[1.08] tracking-tight"
                        style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.75rem)', color: C.dark }}>
                        Everything In<br />One Dashboard
                      </h2>
                      <p className="mt-3 leading-relaxed font-body"
                        style={{ fontSize: 'clamp(0.82rem, 1.4vw, 0.95rem)', color: C.dark + '88', maxWidth: '28ch' }}>
                        Track rentals, inventory, payments and customer activity instantly.
                      </p>
                    </div>
                </motion.div>

                {/* ── Section 3: Right ── */}
                <motion.div
                  style={{ opacity: opS3, x: xS3, position: 'absolute', top: 0, bottom: 0, right: 0, display: 'flex', alignItems: 'center' }}
                >
                  <div style={{ ...glass, maxWidth: 'min(380px, 42vw)' }}>
                    <p className="text-[10px] uppercase font-mono tracking-[0.22em] font-semibold mb-3" style={{ color: C.blue }}>
                      02 / Unlimited Scale
                    </p>
                    <h2 className="font-heading font-extrabold leading-[1.08] tracking-tight"
                      style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.75rem)', color: C.dark }}>
                      Built For Growing<br />Rental Businesses
                    </h2>
                    <p className="mt-3 leading-relaxed font-body"
                      style={{ fontSize: 'clamp(0.82rem, 1.4vw, 0.95rem)', color: C.dark + '88', maxWidth: '28ch' }}>
                      Real-time insights, smarter workflows and complete operational visibility.
                    </p>
                  </div>
                </motion.div>

                {/* ── Section 4: Centered + CTA ── */}
                <motion.div
                  style={{ opacity: opS4, scale: scS4, y: yS4 }}
                  className="absolute inset-0 flex flex-col items-center justify-center text-center"
                >
                  <div style={{ ...glass, maxWidth: 'min(560px, 90vw)', width: '100%', pointerEvents: 'auto' }}>
                    <p className="text-[10px] uppercase font-mono tracking-[0.22em] font-semibold mb-4" style={{ color: C.pink }}>
                      The Future Is Now
                    </p>
                    <h2 className="font-heading font-extrabold leading-[1.05] tracking-tight"
                      style={{ fontSize: 'clamp(1.9rem, 5vw, 4rem)', color: C.dark }}>
                      Welcome To The<br />New {gradSpan('RentAsst')}
                    </h2>
                    <p className="mt-3 leading-relaxed font-body"
                      style={{ fontSize: 'clamp(0.9rem, 1.6vw, 1.1rem)', color: C.dark + '88', maxWidth: '36ch', margin: '0.75rem auto 0.75rem' }}>
                      The future of rental management is here.
                    </p>
                    <div className="mt-6 flex justify-center">
                      <a
                        href="#demo-form"
                        className="inline-flex items-center gap-2.5 font-heading font-semibold text-white group"
                        style={{
                          fontSize:         'clamp(0.82rem, 1.3vw, 0.95rem)',
                          padding:          '0.8rem 1.8rem',
                          borderRadius:     '50px',
                          background:       `linear-gradient(135deg, ${C.pink} 0%, ${C.purple} 100%)`,
                          boxShadow:        '0 4px 20px rgba(221,9,133,0.28)',
                          transition:       'all 0.3s ease',
                          textDecoration:   'none',
                        }}
                      >
                        <span>Book a Free Demo</span>
                        <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </motion.div>

              </div>
            </div>
          )}

        </div>
      </div>
    </>
  )
}
