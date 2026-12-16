import type { Metadata, Viewport } from 'next'
import { Schibsted_Grotesk } from 'next/font/google'
import type { ReactNode } from 'react'
import { Demobaand } from '@/components/Demobaand'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { firma } from '@/data/firma'
import { erDemo, nettstedBase } from '@/lib/miljo'
import './globals.css'
import { Feilmelder } from '@/components/feilmelder'

// Schibsted Grotesk er en norsk grotesk som tåler å stå stort og tungt i
// overskrifter og er rolig i brødtekst. next/font laster den ned ved
// bygging og serverer den selv, så ingen forespørsler går til Google fra
// nettleseren.
const grotesk = Schibsted_Grotesk({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-skrift',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(nettstedBase() ?? 'http://localhost:5180'),
  // En demo med plassholdere skal ikke dukke opp i søk under firmaets navn.
  robots: erDemo ? { index: false, follow: false } : undefined,
  title: {
    default: `${firma.navn}: utleie av maskiner og verktøy`,
    template: `%s · ${firma.navn}`,
  },
  description:
    'Lei gravemaskin, minigraver, vibroplate, motorsag og annet utstyr per døgn eller uke. Betal med Vipps eller kort, eller send en forespørsel.',
  openGraph: {
    type: 'website',
    locale: 'nb_NO',
    siteName: firma.navn,
  },
}

export const viewport: Viewport = {
  themeColor: '#15335e',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="nb" className={grotesk.variable}>
      <head>
        <Feilmelder />
      </head>
      <body>
        <a href="#innhold" className="hopp-til-innhold">
          Hopp til innholdet
        </a>
        {erDemo && <Demobaand />}
        <Header />
        <main id="innhold">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
