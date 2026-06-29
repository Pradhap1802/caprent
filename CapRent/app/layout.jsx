import './globals.css'

export const metadata = {
  title: 'RentAsst — Rental Management Software for Every Product Rental Business',
  description: 'Manage orders, inventory, deliveries, returns, payments, and customers across multiple rental industries — all from one powerful platform.',
  keywords: 'rental management software, product rental, jewellery rental, camera rental, medical equipment rental, SaaS',
  openGraph: {
    title: 'RentAsst — Rental Management Software',
    description: 'One platform for all your product rental business operations.',
    type: 'website',
    url: 'https://www.rentasst.com',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
