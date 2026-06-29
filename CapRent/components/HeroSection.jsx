'use client'

import { useRef, useEffect, Suspense, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, Stars, PerspectiveCamera, Environment } from '@react-three/drei'
import { motion } from 'framer-motion'
import * as THREE from 'three'

// ── Rental product geometries ──────────────────────────────────────────────
const PRODUCTS = [
  { geo: 'torus',       args: [0.4, 0.15, 16, 32],      color: '#f0c040', emissive: '#9a7a10', pos: [-3.5,  1.5, -1], label: 'Jewellery' },
  { geo: 'cone',        args: [0.3, 0.8, 8],             color: '#dd0985', emissive: '#8a055a', pos: [ 3.8,  2.0, -1], label: 'Costume' },
  { geo: 'cylinder',    args: [0.2, 0.35, 0.7, 16],      color: '#c0c0c0', emissive: '#505050', pos: [-4.0, -1.0, -1], label: 'Camera' },
  { geo: 'box',         args: [0.7, 0.45, 0.06],          color: '#4a94d0', emissive: '#1a4a80', pos: [ 4.2, -1.5, -1], label: 'Laptop' },
  { geo: 'sphere',      args: [0.35, 32, 32],             color: '#50e090', emissive: '#106030', pos: [-2.8,  2.5, -2], label: 'Medical' },
  { geo: 'octahedron',  args: [0.4, 0],                  color: '#ff6030', emissive: '#802010', pos: [ 2.6, -2.5, -2], label: 'Tools' },
  { geo: 'icosahedron', args: [0.35, 0],                  color: '#a060f0', emissive: '#501080', pos: [-4.5,  0.2, -2], label: 'Speaker' },
  { geo: 'dodecahedron',args: [0.32, 0],                  color: '#f06090', emissive: '#803050', pos: [ 4.5,  0.8, -2], label: 'Party' },
  { geo: 'torusKnot',   args: [0.25, 0.08, 64, 8, 2, 3], color: '#00d4ff', emissive: '#0060a0', pos: [-3.2, -2.2, -1], label: 'Gadget' },
  { geo: 'tetrahedron', args: [0.45, 0],                  color: '#ffa030', emissive: '#804010', pos: [ 3.0,  1.8, -2], label: 'Construction' },
  { geo: 'sphere',      args: [0.28, 32, 32],             color: '#60f0b0', emissive: '#106040', pos: [-5.0, -2.5, -3], label: 'Sports' },
  { geo: 'box',         args: [0.5, 0.32, 0.08],          color: '#7c277d', emissive: '#3a1040', pos: [ 5.0, -0.5, -3], label: 'Electronics' },
]

function FloatingProduct({ product, mouseRef }) {
  const meshRef = useRef()

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    meshRef.current.rotation.x = t * 0.3
    meshRef.current.rotation.y = t * 0.5
    // subtle mouse parallax
    if (mouseRef?.current) {
      meshRef.current.position.x = product.pos[0] + mouseRef.current.x * 0.15
      meshRef.current.position.y = product.pos[1] + mouseRef.current.y * 0.1
    }
  })

  const geometry = useMemo(() => {
    switch (product.geo) {
      case 'torus':        return <torusGeometry args={product.args} />
      case 'cone':         return <coneGeometry args={product.args} />
      case 'cylinder':     return <cylinderGeometry args={product.args} />
      case 'box':          return <boxGeometry args={product.args} />
      case 'sphere':       return <sphereGeometry args={product.args} />
      case 'octahedron':   return <octahedronGeometry args={product.args} />
      case 'icosahedron':  return <icosahedronGeometry args={product.args} />
      case 'dodecahedron': return <dodecahedronGeometry args={product.args} />
      case 'torusKnot':    return <torusKnotGeometry args={product.args} />
      case 'tetrahedron':  return <tetrahedronGeometry args={product.args} />
      default:             return <sphereGeometry args={[0.3, 32, 32]} />
    }
  }, [product])

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef} position={product.pos} castShadow>
        {geometry}
        <meshStandardMaterial
          color={product.color}
          emissive={product.emissive}
          emissiveIntensity={0.4}
          metalness={0.7}
          roughness={0.25}
          transparent
          opacity={0.88}
        />
      </mesh>
    </Float>
  )
}

// Central dashboard plane
function DashboardMockup() {
  const meshRef = useRef()

  useFrame((state) => {
    if (!meshRef.current) return
    meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.08
    meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1
  })

  return (
    <group ref={meshRef} position={[1.8, 0, 0]}>
      {/* Main panel */}
      <mesh>
        <boxGeometry args={[3.2, 2.1, 0.04]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.15} roughness={0.4} />
      </mesh>
      {/* Top bar */}
      <mesh position={[0, 0.9, 0.03]}>
        <boxGeometry args={[3.2, 0.28, 0.02]} />
        <meshStandardMaterial color="#dd0985" />
      </mesh>
      {/* KPI cards */}
      {[-0.9, -0.2, 0.5, 1.1].map((x, i) => (
        <mesh key={i} position={[x - 0.3, 0.35, 0.03]}>
          <boxGeometry args={[0.55, 0.38, 0.01]} />
          <meshStandardMaterial
            color={['#dd0985','#7c277d','#4a94d0','#3953a3'][i]}
            transparent opacity={0.7}
          />
        </mesh>
      ))}
      {/* Chart bars */}
      {[0.2, 0.5, 0.35, 0.7, 0.55, 0.8].map((h, i) => (
        <mesh key={i} position={[-1.0 + i * 0.38, -0.5 + h * 0.4, 0.03]}>
          <boxGeometry args={[0.22, h * 0.8, 0.01]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#dd0985' : '#4a94d0'}
          />
        </mesh>
      ))}
      {/* Glow ring */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[3.5, 2.4, 0.01]} />
        <meshStandardMaterial
          color="#cbd5e1"
          transparent opacity={0.4}
        />
      </mesh>
    </group>
  )
}

function Scene({ mouseRef }) {
  const { camera } = useThree()

  useFrame(() => {
    if (!mouseRef?.current) return
    camera.position.x += (mouseRef.current.x * 0.5 - camera.position.x) * 0.05
    camera.position.y += (mouseRef.current.y * 0.3 - camera.position.y) * 0.05
    camera.lookAt(0, 0, 0)
  })

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[0, 10, 5]} intensity={1.2} />
      <pointLight position={[-6, 4, 3]} color="#dd0985" intensity={2.5} />
      <pointLight position={[6, -4, 3]} color="#4a94d0" intensity={2.5} />
      <pointLight position={[0, -5, 2]} color="#7c277d" intensity={1.8} />

      {PRODUCTS.map((p, i) => (
        <FloatingProduct key={i} product={p} mouseRef={mouseRef} />
      ))}

      <DashboardMockup />

      {/* Background glow planes */}
      <mesh position={[-2, 0, -5]} rotation={[0, 0.3, 0]}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial color="#7c277d" transparent opacity={0.02} />
      </mesh>
      <mesh position={[3, 0, -5]} rotation={[0, -0.3, 0]}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial color="#3953a3" transparent opacity={0.03} />
      </mesh>
    </>
  )
}

// ── Hero Section ───────────────────────────────────────────────────────────
export default function HeroSection() {
  const mouseRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth  - 0.5) * 2,
        y: -(e.clientY / window.innerHeight - 0.5) * 2,
      }
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  const headlineWords = ['Rental', 'Management', 'Software', 'for', 'Every', 'Product', 'Rental', 'Business']

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{ background: 'radial-gradient(ellipse 100% 80% at 50% -10%, rgba(74, 148, 208, 0.12) 0%, transparent 60%), #ffffff' }}
    >
      {/* Three.js Canvas */}
      <div className="absolute inset-0 z-0">
        <Canvas
          camera={{ position: [0, 0, 6], fov: 60 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            <Scene mouseRef={mouseRef} />
          </Suspense>
        </Canvas>
      </div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 z-[1] pointer-events-none">
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8 pt-28 pb-16">
        <div className="max-w-2xl">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="section-badge mb-6"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            Trusted by 500+ Rental Businesses
          </motion.div>

          {/* Headline */}
          <div className="overflow-hidden mb-6">
            <motion.h1
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-heading font-800 leading-tight text-[#060412]"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)' }}
            >
              Rental Management Software{' '}
              <span className="gradient-text">for Every Product</span>{' '}
              Rental Business
            </motion.h1>
          </div>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="text-gray-500 font-body text-lg leading-relaxed mb-10 max-w-xl"
          >
            Manage orders, inventory, deliveries, returns, payments, and customers across
            multiple rental industries — all from one powerful platform.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="flex flex-wrap gap-4"
          >
            <a href="#cta" className="btn-primary text-base">
              <span>Book a Demo</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
            <a href="#industries" className="btn-secondary text-base">
              <span>Explore Industries</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </a>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="flex flex-wrap gap-8 mt-14 pt-8 border-t border-gray-100"
          >
            {[
              { value: '500+', label: 'Rental Businesses' },
              { value: '12+',  label: 'Industries Served' },
              { value: '98%',  label: 'Customer Satisfaction' },
            ].map(stat => (
              <div key={stat.label}>
                <div className="font-heading font-700 text-2xl gradient-text">{stat.value}</div>
                <div className="text-gray-400 text-sm font-body mt-0.5">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <span className="text-gray-400 text-xs font-body tracking-widest uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-5 h-8 rounded-full border border-gray-200 flex items-start justify-center p-1.5"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-gray-400/40" />
        </motion.div>
      </motion.div>
    </section>
  )
}
