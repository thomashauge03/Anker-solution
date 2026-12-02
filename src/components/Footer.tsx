import Link from 'next/link'
import { adresseLinje, firma } from '@/data/firma'
import { Betalingsmerker } from './Betalingsmerker'
import { Logo } from './Logo'
import styles from './Footer.module.css'

export function Footer() {
  const aar = new Date().getFullYear()
  const aapne = firma.apningstider.filter((a) => a.tid !== 'Stengt')
  return (
    <footer className={styles.bunn}>
      <div className={`ramme ${styles.bunnRutenett}`}>
        <Logo variant="hel" className={styles.bunnLogo} />

        <div className={styles.bunnKolonner}>
          <div>
            <h2 className={styles.bunnTittel}>Kontakt</h2>
            <ul role="list" className={styles.bunnListe}>
              <li>
                <a href={`tel:${firma.telefon}`}>{firma.telefonVisning}</a>
              </li>
              <li>
                <a href={`mailto:${firma.epost}`}>{firma.epost}</a>
              </li>
              <li className={styles.bunnDempet}>{adresseLinje}</li>
            </ul>
          </div>
          <div>
            <h2 className={styles.bunnTittel}>Åpent</h2>
            <ul role="list" className={styles.bunnListe}>
              {aapne.map((a) => (
                <li key={a.dager}>
                  {a.kort} {a.tid}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={styles.bunnTittel}>Mer</h2>
            <ul role="list" className={styles.bunnListe}>
              <li>
                <Link href="/maskiner">Maskiner og utstyr</Link>
              </li>
              <li>
                <Link href="/vilkar">Leievilkår og angrerett</Link>
              </li>
              <li>
                <Link href="/personvern">Personvern</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className={`ramme ${styles.bunnBetaling}`}>
        <h2 className={styles.bunnTittel}>Betaling</h2>
        <Betalingsmerker />
        <p className={styles.bunnDempet}>Faktura med EHF gjelder bedrifter.</p>
      </div>

      <p className={`ramme ${styles.bunnLinje}`}>
        © {aar} {firma.juridiskNavn} · Org.nr. {firma.orgnr}
        {firma.mvaRegistrert ? ' MVA' : ''} · {firma.register} · Forretningskontor {firma.forretningskontor}
      </p>
    </footer>
  )
}
