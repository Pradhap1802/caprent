'use client'

import { forwardRef } from 'react'

const ICONS = {
  jewellery: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <radialGradient id="jg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f0c040" />
          <stop offset="100%" stopColor="#d4a010" />
        </radialGradient>
      </defs>
      {/* Necklace chain arc */}
      <path d="M10 18 Q24 8 38 18" stroke="url(#jg)" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      {/* Pendant drop */}
      <path d="M24 18 L24 28" stroke="url(#jg)" strokeWidth="2" strokeLinecap="round"/>
      {/* Diamond pendant */}
      <polygon points="24,26 19,31 24,38 29,31" fill="url(#jg)" opacity="0.9"/>
      <polygon points="24,26 19,31 24,30 29,31" fill="#ffe080" opacity="0.7"/>
      {/* Gem sparkles */}
      <circle cx="14" cy="17" r="2.5" fill="#f0c040" opacity="0.8"/>
      <circle cx="34" cy="17" r="2.5" fill="#f0c040" opacity="0.8"/>
      <line x1="8" y1="8" x2="10" y2="10" stroke="#ffe080" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="38" y1="8" x2="36" y2="10" stroke="#ffe080" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="40" y1="14" x2="38" y2="15" stroke="#ffe080" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  costume: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <linearGradient id="cg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#dd0985"/>
          <stop offset="100%" stopColor="#7c277d"/>
        </linearGradient>
      </defs>
      {/* Hanger hook */}
      <path d="M24 6 Q30 6 30 12 Q30 16 24 16 Q18 16 18 12" stroke="url(#cg)" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <line x1="24" y1="6" x2="24" y2="4" stroke="url(#cg)" strokeWidth="2" strokeLinecap="round"/>
      <path d="M8 16 L24 16 L40 16" stroke="url(#cg)" strokeWidth="2.5" strokeLinecap="round"/>
      {/* Dress body */}
      <path d="M14 18 L10 42 L38 42 L34 18" stroke="url(#cg)" strokeWidth="1.5" fill="rgba(221,9,133,0.15)" strokeLinejoin="round"/>
      {/* Dress waist */}
      <line x1="14" y1="26" x2="34" y2="26" stroke="url(#cg)" strokeWidth="1.5"/>
      {/* Decorative stars */}
      <circle cx="24" cy="32" r="2" fill="url(#cg)" opacity="0.7"/>
      <circle cx="18" cy="36" r="1.5" fill="#dd0985" opacity="0.5"/>
      <circle cx="30" cy="36" r="1.5" fill="#dd0985" opacity="0.5"/>
    </svg>
  ),
  medical: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <linearGradient id="mg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#50e090"/>
          <stop offset="100%" stopColor="#20b060"/>
        </linearGradient>
      </defs>
      {/* Wheelchair seat */}
      <rect x="16" y="18" width="18" height="12" rx="3" fill="rgba(80,224,144,0.2)" stroke="url(#mg)" strokeWidth="2"/>
      {/* Back */}
      <rect x="28" y="10" width="4" height="22" rx="2" fill="rgba(80,224,144,0.15)" stroke="url(#mg)" strokeWidth="1.5"/>
      {/* Large wheel */}
      <circle cx="20" cy="34" r="8" stroke="url(#mg)" strokeWidth="2" fill="none"/>
      <circle cx="20" cy="34" r="3" fill="rgba(80,224,144,0.3)" stroke="url(#mg)" strokeWidth="1.5"/>
      {/* Spokes */}
      <line x1="20" y1="26" x2="20" y2="34" stroke="url(#mg)" strokeWidth="1"/>
      <line x1="28" y1="34" x2="20" y2="34" stroke="url(#mg)" strokeWidth="1"/>
      {/* Small front wheel */}
      <circle cx="34" cy="36" r="4" stroke="url(#mg)" strokeWidth="1.5" fill="none"/>
      {/* Medical cross */}
      <rect x="6" y="10" width="8" height="8" rx="1.5" fill="rgba(80,224,144,0.2)" stroke="url(#mg)" strokeWidth="1.5"/>
      <line x1="10" y1="11.5" x2="10" y2="16.5" stroke="url(#mg)" strokeWidth="2" strokeLinecap="round"/>
      <line x1="7.5" y1="14" x2="12.5" y2="14" stroke="url(#mg)" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  camera: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <linearGradient id="camg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c0c0c0"/>
          <stop offset="100%" stopColor="#808080"/>
        </linearGradient>
      </defs>
      {/* Camera body */}
      <rect x="6" y="16" width="36" height="24" rx="4" fill="rgba(192,192,192,0.15)" stroke="url(#camg)" strokeWidth="2"/>
      {/* Lens */}
      <circle cx="24" cy="28" r="9" fill="rgba(192,192,192,0.1)" stroke="url(#camg)" strokeWidth="2"/>
      <circle cx="24" cy="28" r="5" fill="rgba(100,130,180,0.3)" stroke="#c0c0c0" strokeWidth="1.5"/>
      <circle cx="24" cy="28" r="2.5" fill="rgba(60,80,120,0.4)"/>
      {/* Flash */}
      <rect x="10" y="10" width="10" height="8" rx="2" fill="rgba(192,192,192,0.1)" stroke="url(#camg)" strokeWidth="1.5"/>
      {/* Lens reflection */}
      <circle cx="21" cy="25" r="1.5" fill="white" opacity="0.4"/>
      {/* Viewfinder */}
      <rect x="32" y="12" width="6" height="4" rx="1" fill="rgba(192,192,192,0.1)" stroke="url(#camg)" strokeWidth="1.5"/>
      {/* Tripod hint */}
      <line x1="24" y1="40" x2="20" y2="46" stroke="url(#camg)" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="24" y1="40" x2="28" y2="46" stroke="url(#camg)" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  party: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <linearGradient id="pg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f06090"/>
          <stop offset="100%" stopColor="#dd0985"/>
        </linearGradient>
      </defs>
      {/* Large balloon */}
      <ellipse cx="24" cy="16" rx="10" ry="12" fill="rgba(240,96,144,0.25)" stroke="url(#pg)" strokeWidth="2"/>
      {/* Small balloon */}
      <ellipse cx="36" cy="20" rx="7" ry="9" fill="rgba(74,148,208,0.2)" stroke="#4a94d0" strokeWidth="1.5"/>
      {/* Another balloon */}
      <ellipse cx="12" cy="22" rx="6" ry="8" fill="rgba(124,39,125,0.2)" stroke="#7c277d" strokeWidth="1.5"/>
      {/* Balloon strings */}
      <path d="M24 28 Q22 34 20 38" stroke="url(#pg)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M36 29 Q35 34 34 38" stroke="#4a94d0" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {/* Confetti */}
      <rect x="8" y="10" width="3" height="3" fill="#f0c040" opacity="0.8" transform="rotate(30 9.5 11.5)"/>
      <rect x="40" y="14" width="2.5" height="2.5" fill="#50e090" opacity="0.8" transform="rotate(-20 41.25 15.25)"/>
      <circle cx="14" cy="8" r="1.5" fill="#f06090" opacity="0.7"/>
      <circle cx="38" cy="8" r="1.5" fill="#4a94d0" opacity="0.7"/>
    </svg>
  ),
  scaffolding: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <linearGradient id="scg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffa030"/>
          <stop offset="100%" stopColor="#e06010"/>
        </linearGradient>
      </defs>
      {/* Left vertical pole */}
      <rect x="8" y="4" width="5" height="40" rx="2" fill="rgba(255,160,48,0.2)" stroke="url(#scg)" strokeWidth="2"/>
      {/* Right vertical pole */}
      <rect x="35" y="4" width="5" height="40" rx="2" fill="rgba(255,160,48,0.2)" stroke="url(#scg)" strokeWidth="2"/>
      {/* Horizontal platforms */}
      <rect x="8" y="12" width="32" height="5" rx="1.5" fill="rgba(255,160,48,0.25)" stroke="url(#scg)" strokeWidth="1.5"/>
      <rect x="8" y="24" width="32" height="5" rx="1.5" fill="rgba(255,160,48,0.25)" stroke="url(#scg)" strokeWidth="1.5"/>
      <rect x="8" y="36" width="32" height="5" rx="1.5" fill="rgba(255,160,48,0.25)" stroke="url(#scg)" strokeWidth="1.5"/>
      {/* Cross brace */}
      <line x1="13" y1="8" x2="35" y2="24" stroke="url(#scg)" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
      <line x1="35" y1="8" x2="13" y2="24" stroke="url(#scg)" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
    </svg>
  ),
  sound: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <radialGradient id="sg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a060f0"/>
          <stop offset="100%" stopColor="#6020b0"/>
        </radialGradient>
      </defs>
      {/* Speaker body */}
      <rect x="8" y="10" width="22" height="28" rx="4" fill="rgba(160,96,240,0.15)" stroke="url(#sg)" strokeWidth="2"/>
      {/* Speaker cone */}
      <circle cx="19" cy="22" r="7" fill="rgba(160,96,240,0.1)" stroke="url(#sg)" strokeWidth="1.5"/>
      <circle cx="19" cy="22" r="3" fill="rgba(160,96,240,0.3)" stroke="url(#sg)" strokeWidth="1"/>
      {/* Tweeter */}
      <circle cx="19" cy="32" r="2.5" fill="rgba(160,96,240,0.2)" stroke="url(#sg)" strokeWidth="1"/>
      {/* Microphone */}
      <rect x="34" y="8" width="6" height="14" rx="3" fill="rgba(160,96,240,0.15)" stroke="url(#sg)" strokeWidth="1.5"/>
      <path d="M31 18 Q31 26 37 26 Q43 26 43 18" stroke="url(#sg)" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <line x1="37" y1="26" x2="37" y2="32" stroke="url(#sg)" strokeWidth="1.5" strokeLinecap="round"/>
      {/* Sound waves */}
      <path d="M4 18 Q6 22 4 26" stroke="url(#sg)" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.5"/>
    </svg>
  ),
  laptop: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <linearGradient id="lg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4a94d0"/>
          <stop offset="100%" stopColor="#3953a3"/>
        </linearGradient>
      </defs>
      {/* Screen */}
      <rect x="8" y="8" width="32" height="22" rx="3" fill="rgba(74,148,208,0.15)" stroke="url(#lg)" strokeWidth="2"/>
      {/* Screen content (dashboard bars) */}
      <rect x="12" y="12" width="24" height="3" rx="1" fill="rgba(74,148,208,0.4)"/>
      <rect x="12" y="17" width="16" height="2" rx="1" fill="rgba(74,148,208,0.3)"/>
      <rect x="12" y="21" width="20" height="2" rx="1" fill="rgba(74,148,208,0.3)"/>
      {/* Base */}
      <path d="M4 30 L8 30 L40 30 L44 30 L44 32 Q44 34 24 34 Q4 34 4 32 Z" fill="rgba(74,148,208,0.15)" stroke="url(#lg)" strokeWidth="1.5"/>
      {/* Tablet */}
      <rect x="32" y="14" width="14" height="18" rx="2" fill="rgba(57,83,163,0.2)" stroke="#3953a3" strokeWidth="1.5"/>
      <rect x="34" y="17" width="10" height="10" rx="1" fill="rgba(74,148,208,0.15)"/>
      <circle cx="39" cy="28" r="1" fill="#3953a3" opacity="0.6"/>
    </svg>
  ),
  tools: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <linearGradient id="tg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff6030"/>
          <stop offset="100%" stopColor="#c03010"/>
        </linearGradient>
      </defs>
      {/* Drill body */}
      <rect x="6" y="18" width="26" height="12" rx="4" fill="rgba(255,96,48,0.15)" stroke="url(#tg)" strokeWidth="2"/>
      {/* Drill bit */}
      <path d="M32 22 L44 24 L32 26 Z" fill="rgba(255,96,48,0.3)" stroke="url(#tg)" strokeWidth="1.5"/>
      {/* Handle */}
      <rect x="10" y="30" width="10" height="8" rx="3" fill="rgba(255,96,48,0.15)" stroke="url(#tg)" strokeWidth="1.5"/>
      {/* Trigger */}
      <rect x="14" y="28" width="4" height="4" rx="1" fill="rgba(255,96,48,0.3)" stroke="url(#tg)" strokeWidth="1"/>
      {/* Chuck */}
      <circle cx="30" cy="24" r="3" fill="rgba(255,96,48,0.2)" stroke="url(#tg)" strokeWidth="1.5"/>
      {/* Wrench */}
      <path d="M36 8 Q42 6 44 12 Q42 14 38 12 L30 20 L28 22 L30 24 L32 22 L40 14 Q44 16 44 20 Q38 22 36 18" fill="rgba(200,100,50,0.2)" stroke="url(#tg)" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  ),
  appliances: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <linearGradient id="apg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60e0f0"/>
          <stop offset="100%" stopColor="#20a0b0"/>
        </linearGradient>
      </defs>
      {/* Washing machine body */}
      <rect x="4" y="10" width="22" height="26" rx="3" fill="rgba(96,224,240,0.1)" stroke="url(#apg)" strokeWidth="2"/>
      {/* Door porthole */}
      <circle cx="15" cy="24" r="8" fill="rgba(96,224,240,0.1)" stroke="url(#apg)" strokeWidth="1.5"/>
      <circle cx="15" cy="24" r="5" fill="rgba(32,160,176,0.2)"/>
      {/* Control panel */}
      <rect x="4" y="10" width="22" height="7" rx="3" fill="rgba(96,224,240,0.15)" stroke="url(#apg)" strokeWidth="1"/>
      <circle cx="10" cy="13.5" r="2" fill="rgba(96,224,240,0.5)" stroke="url(#apg)" strokeWidth="1"/>
      <rect x="14" y="12" width="10" height="3" rx="1" fill="rgba(96,224,240,0.3)"/>
      {/* Sofa */}
      <rect x="28" y="28" width="18" height="8" rx="3" fill="rgba(96,224,240,0.15)" stroke="url(#apg)" strokeWidth="1.5"/>
      <rect x="28" y="22" width="4" height="10" rx="2" fill="rgba(96,224,240,0.15)" stroke="url(#apg)" strokeWidth="1.5"/>
      <rect x="42" y="22" width="4" height="10" rx="2" fill="rgba(96,224,240,0.15)" stroke="url(#apg)" strokeWidth="1.5"/>
      <rect x="28" y="22" width="18" height="6" rx="2" fill="rgba(96,224,240,0.1)" stroke="url(#apg)" strokeWidth="1"/>
      {/* Fridge hint */}
      <rect x="30" y="10" width="14" height="10" rx="2" fill="rgba(96,224,240,0.1)" stroke="url(#apg)" strokeWidth="1.5"/>
      <line x1="37" y1="10" x2="37" y2="20" stroke="url(#apg)" strokeWidth="1" opacity="0.5"/>
    </svg>
  ),
  sports: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <linearGradient id="spg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#50e090"/>
          <stop offset="100%" stopColor="#20b060"/>
        </linearGradient>
      </defs>
      {/* Dumbbell */}
      <rect x="6" y="20" width="8" height="8" rx="3" fill="rgba(80,224,144,0.2)" stroke="url(#spg)" strokeWidth="2"/>
      <rect x="34" y="20" width="8" height="8" rx="3" fill="rgba(80,224,144,0.2)" stroke="url(#spg)" strokeWidth="2"/>
      <rect x="14" y="22" width="20" height="4" rx="2" fill="rgba(80,224,144,0.15)" stroke="url(#spg)" strokeWidth="1.5"/>
      {/* Small plates */}
      <rect x="3" y="21" width="5" height="6" rx="2" fill="rgba(80,224,144,0.15)" stroke="url(#spg)" strokeWidth="1.5"/>
      <rect x="40" y="21" width="5" height="6" rx="2" fill="rgba(80,224,144,0.15)" stroke="url(#spg)" strokeWidth="1.5"/>
      {/* Sports ball */}
      <circle cx="24" cy="36" r="8" fill="rgba(80,224,144,0.1)" stroke="url(#spg)" strokeWidth="1.5"/>
      <path d="M16 36 Q20 30 24 36 Q28 42 32 36" stroke="url(#spg)" strokeWidth="1" fill="none" opacity="0.6"/>
      <line x1="24" y1="28" x2="24" y2="44" stroke="url(#spg)" strokeWidth="1" opacity="0.4"/>
      {/* Energy bolt */}
      <path d="M40 8 L36 16 L40 16 L36 24" stroke="#f0c040" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  electronics: (
    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
      <defs>
        <linearGradient id="elg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7c277d"/>
          <stop offset="100%" stopColor="#3953a3"/>
        </linearGradient>
      </defs>
      {/* Monitor */}
      <rect x="6" y="8" width="28" height="20" rx="3" fill="rgba(124,39,125,0.15)" stroke="url(#elg)" strokeWidth="2"/>
      {/* Screen content */}
      <rect x="9" y="11" width="22" height="14" rx="1" fill="rgba(57,83,163,0.2)"/>
      {/* Screen lines */}
      <rect x="11" y="13" width="18" height="2" rx="1" fill="rgba(124,39,125,0.5)"/>
      <rect x="11" y="17" width="12" height="2" rx="1" fill="rgba(74,148,208,0.4)"/>
      <rect x="11" y="21" width="16" height="2" rx="1" fill="rgba(124,39,125,0.3)"/>
      {/* Monitor stand */}
      <line x1="20" y1="28" x2="20" y2="34" stroke="url(#elg)" strokeWidth="2.5" strokeLinecap="round"/>
      <rect x="14" y="33" width="12" height="3" rx="1.5" fill="rgba(124,39,125,0.3)" stroke="url(#elg)" strokeWidth="1.5"/>
      {/* Gaming controller */}
      <rect x="30" y="28" width="16" height="10" rx="5" fill="rgba(57,83,163,0.15)" stroke="url(#elg)" strokeWidth="1.5"/>
      <circle cx="35" cy="31" r="1.5" fill="#7c277d" opacity="0.6"/>
      <circle cx="35" cy="35" r="1.5" fill="#7c277d" opacity="0.6"/>
      <circle cx="38" cy="33" r="1.5" fill="#7c277d" opacity="0.6"/>
      <circle cx="32" cy="33" r="1.5" fill="#7c277d" opacity="0.6"/>
      <circle cx="42" cy="31" r="1.5" fill="#4a94d0" opacity="0.6"/>
      <circle cx="42" cy="35" r="1.5" fill="#dd0985" opacity="0.6"/>
    </svg>
  ),
}

const IndustryCard = forwardRef(function IndustryCard({ industry, isActive, style }, ref) {
  return (
    <div
      ref={ref}
      style={style}
      className="absolute"
    >
      {/* Card */}
      <div
        className="relative rounded-2xl overflow-hidden transition-shadow duration-500"
        style={{
          width: '240px',
          padding: '28px 24px 24px',
          background: isActive
            ? `linear-gradient(135deg, ${industry.color}22 0%, rgba(6,4,18,0.95) 100%)`
            : 'rgba(6,4,18,0.75)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: isActive
            ? `1px solid ${industry.color}55`
            : '1px solid rgba(255,255,255,0.06)',
          boxShadow: isActive
            ? `0 0 60px ${industry.color}30, 0 20px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)`
            : '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)',
        }}
      >
        {/* Active glow top bar */}
        {isActive && (
          <div
            className="absolute top-0 left-0 right-0 h-[2px]"
            style={{
              background: `linear-gradient(90deg, transparent, ${industry.color}, transparent)`,
            }}
          />
        )}

        {/* Icon */}
        <div
          className="w-16 h-16 rounded-xl mb-5 flex items-center justify-center"
          style={{
            background: `${industry.color}14`,
            border: `1px solid ${industry.color}22`,
          }}
        >
          {industry.icon}
        </div>

        {/* Badge */}
        <div
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold mb-3 font-heading"
          style={{
            background: `${industry.color}18`,
            color: industry.color,
            border: `1px solid ${industry.color}30`,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          {industry.category}
        </div>

        {/* Title */}
        <h3
          className="font-heading font-bold text-white leading-tight mb-3"
          style={{ fontSize: '15px' }}
        >
          {industry.title}
        </h3>

        {/* Description */}
        <p className="text-white/50 font-body leading-relaxed" style={{ fontSize: '12px' }}>
          {industry.description}
        </p>

        {/* Active indicator */}
        {isActive && (
          <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold font-heading" style={{ color: industry.color }}>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Active Industry
          </div>
        )}
      </div>
    </div>
  )
})

export default IndustryCard
