import Link from 'next/link'
import { Betalingsmerker } from '@/components/Betalingsmerker'
import { Logo } from '@/components/Logo'
import { Piktogram } from '@/components/Piktogram'
import { Pil } from '@/components/Pil'
import { Pris } from '@/components/Pris'
import { firma } from '@/data/firma'
import { kategorier, maskiner, maskinerIKategori } from '@/data/maskiner'
import { flertall } from '@/lib/format'
import styles from './page.module.css'

const steg = [
  {
    tittel: 'Velg utstyr og datoer',
    tekst: 'Pris per døgn. Leier du fire døgn eller mer, betaler du ukepris.',
  },
  {
    tittel: 'Gå gjennom kassen',
    tekst: 'Ett steg om gangen. Betal med Vipps eller kort, eller send en forespørsel om store maskiner og fører.',
  },
  {
    tittel: 'Hent eller få det levert',
    tekst: `Hent på lageret, eller få utstyret levert innen ${firma.levering.radiusKm} km.`,
  },
]

export default function Forside() {
  // Fire kort: fire i bredden på stor skjerm, to og to på mobil.
  const ofteLeid = maskiner.filter((m) => m.ofteLeid).slice(0, 4)

  return (
    <>

      <div className={styles.merkeflate}>
        {/* ---------- Hero ---------- */}
        <section className={styles.hero} aria-labelledby="hero-tittel">
          <Logo variant="merke" dekorativ className={styles.heroMerke} />
          <div className={`ramme ${styles.heroInnhold}`}>
            <div className={styles.heroTekst}>
              <p className={styles.heroEtikett}>Maskinutleie for privat og bedrift</p>
              <h1 id="hero-tittel" className={styles.heroTittel}>
                Lei maskiner og utstyr
              </h1>
              <p className={styles.ingress}>
                Fra gravemaskin til motorsag, per døgn eller uke. Betal med Vipps eller kort, eller send en
                forespørsel om store maskiner, fører og levering.
              </p>
              <div className={styles.heroKnapper}>
                <Link href="/maskiner" className={`${styles.knapp} ${styles.knappHvit}`}>
                  Se utvalget <Pil />
                </Link>
                <Link href="/#slik-leier-du" className={styles.pilLenke}>
                  Slik leier du <Pil />
                </Link>
              </div>
              <div className={styles.heroBetaling}>
                <p>Betal med</p>
                <Betalingsmerker />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Faktastripa på grafitt, rett under merkeflaten. */}
      <div className={styles.faktaBand}>
        <div className="ramme">
          <dl className={styles.fakta}>
            <div>
              <dt>{maskiner.length}</dt>
              <dd>maskiner og verktøy i {kategorier.length} kategorier</dd>
            </div>
            <div>
              <dt>Ukepris</dt>
              <dd>fra fire døgn, resten av uka er med</dd>
            </div>
            <div>
              <dt>Vipps og kort</dt>
              <dd>Beløpet trekkes først når leien er bekreftet. Bedrifter kan få faktura (EHF).</dd>
            </div>
            <div>
              <dt>
                <Pris kr={firma.levering.prisInklMva} />
              </dt>
              <dd>Levering og henting innen {firma.levering.radiusKm}&nbsp;km</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* ---------- Utvalget ---------- */}
      <section className={`ramme ${styles.blokk}`} aria-labelledby="utvalget">
        <p className={styles.etikett}>Utvalg</p>
        <div className={styles.blokkHode}>
          <h2 id="utvalget" className={styles.overskrift}>
            Maskiner og utstyr til leie
          </h2>
          <Link href="/maskiner" className={styles.pilLenke}>
            Se alt utstyr <Pil />
          </Link>
        </div>
        <ol role="list" className={styles.indeks}>
          {kategorier.map((k) => {
            const utvalg = maskinerIKategori(k.id)
            const fra = Math.min(...utvalg.map((m) => m.dognpris))
            return (
              <li key={k.id}>
                <Link href={`/maskiner?kategori=${k.id}`} className={styles.rad}>
                  <span className={styles.radNr}>{k.nr}</span>
                  <span className={styles.radNavn}>{k.navn}</span>
                  <span className={styles.radAntall}>{flertall(utvalg.length, 'modell', 'modeller')}</span>
                  <span className={styles.radFra}>
                    fra <Pris kr={fra} />
                  </span>
                  <span className={styles.radPil} aria-hidden="true">
                    <Pil storrelse={18} />
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>
      </section>

      {/* ---------- Slik leier du ---------- */}
      <div className={styles.mork}>
        <section id="slik-leier-du" className={`ramme ${styles.blokk}`} aria-labelledby="slik-tittel">
          <p className={styles.etikett}>Slik leier du</p>
          <h2 id="slik-tittel" className={styles.overskrift}>
            Fra bestilling til henting
          </h2>
          <ol role="list" className={styles.steg}>
            {steg.map((s, i) => (
              <li key={s.tittel}>
                <span className={styles.stegNr} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className={styles.stegTittel}>{s.tittel}</h3>
                <p className={styles.stegTekst}>{s.tekst}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* ---------- Ofte leid ---------- */}
      <section className={`ramme ${styles.blokk}`} aria-labelledby="ofte-leid">
        <p className={styles.etikett}>Populært</p>
        <div className={styles.blokkHode}>
          <h2 id="ofte-leid" className={styles.overskrift}>
            Ofte leid
          </h2>
          <Link href="/maskiner" className={styles.pilLenke}>
            Alle maskiner <Pil />
          </Link>
        </div>
        <div className={styles.kortRutenett}>
          {ofteLeid.map((m) => (
            <article key={m.slug} className={styles.kort}>
              <div className={styles.kortBilde}>
                <Piktogram id={m.piktogram} skala={m.skala} />
                {m.kunForesporsel && <span className={styles.kortMerke}>Etter avtale</span>}
                <span className={styles.kortPil} aria-hidden="true">
                  <Pil storrelse={18} />
                </span>
              </div>
              <div className={styles.kortTekst}>
                <h3 className={styles.kortNavn}>
                  <Link href={`/maskiner/${m.slug}`} className={styles.kortLenke}>
                    {m.navn}
                  </Link>
                </h3>
                <p className={styles.kortPris}>
                  {m.kunForesporsel && 'fra '}
                  <Pris kr={m.dognpris} className={styles.kortBelop} />
                  <span className={styles.kortEnhet}> / døgn</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- Kontakt: merkeflate ---------- */}
      <div className={styles.merkeflate}>
        <section className={`ramme ${styles.blokk} ${styles.kontakt}`} aria-labelledby="kontakt-tittel">
          <p className={styles.etikett}>Kontakt</p>
          <div className={styles.kontaktRad}>
            <div>
              <h2 id="kontakt-tittel" className={`${styles.overskrift} ${styles.kontaktTittel}`}>
                Finner du ikke det du trenger?
              </h2>
              <p className={styles.kontaktTekst}>
                Fortell hva jobben er, så foreslår vi utstyr og gir deg en pris. Vi svarer {firma.svartid}.
              </p>
            </div>
            <div className={styles.kontaktKnapper}>
              <Link href="/kontakt" className={`${styles.knapp} ${styles.knappHvit}`}>
                Spør oss <Pil />
              </Link>
              <a href={`tel:${firma.telefon}`} className={`${styles.knapp} ${styles.knappOmriss}`}>
                Ring {firma.telefonVisning}
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
