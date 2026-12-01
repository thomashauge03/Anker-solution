'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { firma } from '@/data/firma'
import { Pil } from '../Pil'
import styles from '../Kasse.module.css'

/** Vises når en bestilling med faktura (EHF) er tatt imot. */
export function FakturaBestilt({
  referanse,
  test,
  firmanavn,
  orgnr,
  epost,
}: {
  referanse: string
  test: boolean
  firmanavn: string
  orgnr: string
  epost: string
}) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return (
    <div className={styles.kvittering}>
      <p className="etikett">Referanse {referanse}</p>
      <h2 ref={ref} tabIndex={-1} className="tittel">
        Bestillingen er sendt.
      </h2>
      <p className="ingress">
        Takk! Vi bekrefter leien {firma.svartid}. Når leien er bekreftet, sender vi faktura som EHF til {firmanavn},
        org.nr. {orgnr}. Dere betaler ingenting nå.
      </p>
      <p className="dempet">Bekreftelsen er sendt til {epost}.</p>
      {test && (
        <p className={styles.test}>
          <strong>Testmodus.</strong> E-posten ble skrevet til serverloggen i stedet for å bli sendt.
        </p>
      )}
      <div className={styles.tomKnapper}>
        <Link href="/maskiner" className="knapp">
          Se mer utstyr <Pil />
        </Link>
        <Link href="/" className="knapp knapp--omriss">
          Til forsiden
        </Link>
      </div>
    </div>
  )
}
