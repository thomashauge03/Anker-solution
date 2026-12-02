import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Kasse } from '@/components/Kasse'
import { Sidehode } from '@/components/Sidehode'
import { kortModus, vippsModus } from '@/lib/server/oppsett'
import styles from './leieliste.module.css'

export const metadata: Metadata = {
  title: 'Leieliste',
  robots: { index: false },
}

export default async function Leielisteside() {
  // Lages ved hver forespørsel, så betalingsvalgene følger miljøet. Kassen
  // leser selv steget og «avbrutt» fra adressen.
  await connection()
  return (
    <>
      <Sidehode etikett="Bestilling" tittel="Leieliste">
        <p className="ingress">Se over utstyret, velg periode, og betal eller send en forespørsel.</p>
      </Sidehode>
      <div className={`ramme ${styles.side}`}>
        <Kasse vipps={vippsModus()} kort={kortModus()} />
      </div>
    </>
  )
}
