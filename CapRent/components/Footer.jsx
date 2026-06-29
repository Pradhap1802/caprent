'use client'

import { motion } from 'framer-motion'

const INDUSTRIES = [
  'Bridal Jewellery', 'Costume Rental', 'Medical Equipment',
  'Camera & Photography', 'Party Supplies', 'Scaffolding',
  'Sound & AV', 'Laptops & Gadgets', 'Power Tools',
  'Home Appliances', 'Sports Equipment', 'Electronics',
]

const FEATURES_LIST = [
  'Inventory Management', 'Rental Orders', 'Delivery Tracking',
  'Customer Management', 'Payment Tracking', 'Overdue Alerts',
  'Multi-Branch Control', 'Reports & Analytics',
]

export default function Footer() {
  return (
    <footer className="relative border-t overflow-hidden" style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}>
      {/* Top gradient line */}
      <div className="h-px w-full" style={{ background: 'linear-gradient(90deg, transparent, #dd0985, #7c277d, #4a94d0, transparent)' }} />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #dd0985, #3953a3)' }}>
                <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="font-heading font-700 text-xl text-[#060412]">
                Rent<span className="gradient-text">Asst</span>
              </span>
            </div>
            <p className="text-gray-500 text-sm font-body leading-relaxed mb-5 max-w-64">
              Rental management software built for product rental businesses — not property, not vehicles.
            </p>
            {/* Contact */}
            <div className="space-y-2.5">
              <a href="mailto:sales@rentasst.com"
                className="flex items-center gap-2.5 text-gray-500 hover:text-[#060412] text-sm font-body transition-colors duration-200 cursor-pointer">
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                sales@rentasst.com
              </a>
              <a href="https://www.rentasst.com"
                className="flex items-center gap-2.5 text-gray-500 hover:text-[#060412] text-sm font-body transition-colors duration-200 cursor-pointer">
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="2" y1="12" x2="22" y2="12"/>
                  <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
                </svg>
                www.rentasst.com
              </a>
              <a href="tel:+919345060827"
                className="flex items-center gap-2.5 text-gray-500 hover:text-[#060412] text-sm font-body transition-colors duration-200 cursor-pointer">
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.82 10.72 19.79 19.79 0 01.75 2.1 2 2 0 012.72 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.69A16 16 0 0016.29 17l1.06-1.06a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
                </svg>
                +91 93450 60827
              </a>
            </div>
          </div>

          {/* Industries */}
          <div>
            <h4 className="font-heading font-600 text-[#060412] text-sm mb-4">Industries</h4>
            <ul className="space-y-2">
              {INDUSTRIES.map(item => (
                <li key={item}>
                  <a href="#industries" className="text-gray-500 hover:text-[#060412] text-sm font-body transition-colors duration-200 cursor-pointer">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-heading font-600 text-[#060412] text-sm mb-4">Features</h4>
            <ul className="space-y-2">
              {FEATURES_LIST.map(item => (
                <li key={item}>
                  <a href="#features" className="text-gray-500 hover:text-[#060412] text-sm font-body transition-colors duration-200 cursor-pointer">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-heading font-600 text-[#060412] text-sm mb-4">Company</h4>
            <ul className="space-y-2">
              {['About Us', 'Blog', 'Case Studies', 'Contact', 'Privacy Policy', 'Terms of Service'].map(item => (
                <li key={item}>
                  <a href="#" className="text-gray-500 hover:text-[#060412] text-sm font-body transition-colors duration-200 cursor-pointer">
                    {item}
                  </a>
                </li>
              ))}
            </ul>

            {/* CTA mini */}
            <div className="mt-6 p-4 rounded-xl" style={{ background: 'rgba(221,9,133,0.04)', border: '1px solid rgba(221,9,133,0.1)' }}>
              <p className="text-gray-500 text-xs font-body mb-3">Ready to get started?</p>
              <a href="mailto:sales@rentasst.com" className="btn-primary text-xs px-4 py-2.5 w-full justify-center">
                <span>Book a Demo</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderTop: '1px solid #e2e8f0' }}>
          <p className="text-gray-400 text-xs font-body">
            © {new Date().getFullYear()} RentAsst. All rights reserved. Built for product rental businesses.
          </p>
          <div className="flex items-center gap-1.5 text-gray-400 text-xs font-body">
            <span>Powered by</span>
            <span className="gradient-text font-heading font-600">RentAsst Platform</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
