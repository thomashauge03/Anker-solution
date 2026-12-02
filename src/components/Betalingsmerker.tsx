import { useId } from 'react'
import styles from './Betalingsmerker.module.css'

// Merkene for betalingsmåtene vi tar imot: Vipps, Visa, Mastercard og
// faktura (EHF) for bedrifter. Hvert merke står på en hvit brikke, så de
// kan stå på alle flater.
//
// Kilder:
// - Vipps: den offisielle ordlogoen fra Vipps sin egen WooCommerce-utvidelse
//   (github.com/vippsas/vipps-woocommerce, recurring/assets/images/vipps-logo.svg).
// - Visa: ordmerket fra Simple Icons (CC0), i Visa-blått.
// - Mastercard: sirklene med proporsjonene fra Simple Icons (CC0), i
//   Mastercard sine tre farger.
// - EHF: tekst. Bytt med EHF-merket fra Digdir hvis det skal brukes.
// Merkene er varemerker som tilhører eierne. De brukes bare for å vise at vi
// tar imot betalingsmåten.

const vippsSti =
  'M805.55,145.19c-9.07-34.59-31.08-48.31-61.12-48.31-24.33,0-54.88,13.72-54.88,46.78,0,21.36,14.76,38.15,38.83,42.47l22.79,4.07c15.54,2.79,19.94,8.64,19.94,16.53,0,8.89-9.58,14-23.82,14-18.64,0-30.3-6.61-32.11-25.18l-32.88,5.09c5.17,35.85,37.28,50.61,66.28,50.61,27.45,0,56.7-15.77,56.7-47.56,0-21.61-13.2-37.37-37.8-42l-25.11-4.57c-14-2.54-18.65-9.41-18.65-16,0-8.39,9.06-13.73,21.49-13.73,15.8,0,26.93,5.34,27.45,22.88Zm-731,54.41,34.17-98.91h40.13L89.33,247.41H59.55L0,100.69H40.13Zm210-56.95c0,11.69-9.32,19.83-20.19,19.83s-20.2-8.14-20.2-19.83,9.32-19.83,20.2-19.83,20.2,8.13,20.2,19.83Zm6.22,51.87c-13.47,17.29-27.71,29.24-52.83,29.24-25.62,0-45.56-15.26-61.1-37.63-6.21-9.16-15.79-11.19-22.79-6.36-6.47,4.58-8,14.24-2.07,22.63,21.49,32.3,51.27,51.11,86,51.11,31.85,0,56.71-15.25,76.13-40.68,7.25-9.41,7-19.07,0-24.41C307.6,183.33,298,185.11,290.78,194.52Zm89.34-20.85c0,30,17.6,45.77,37.28,45.77,18.64,0,37.81-14.75,37.81-45.77,0-30.52-19.17-45.26-37.55-45.26C397.72,128.41,380.12,142.39,380.12,173.67Zm0-52.63v-20.1H343.61V298.26h36.51V228.08c12.17,16.28,28,23.15,45.82,23.15,33.41,0,66-25.94,66-79.34,0-51.11-33.92-75-62.92-75C406,96.88,390.22,107.3,380.12,121Zm175.3,52.63c0,30,17.6,45.77,37.28,45.77,18.64,0,37.8-14.75,37.8-45.77,0-30.52-19.16-45.26-37.54-45.26-19.94,0-37.54,14-37.54,45.26Zm0-52.63v-20.1H518.91V298.26h36.51V228.08c12.17,16.28,28,23.15,45.82,23.15,33.41,0,66-25.94,66-79.34,0-51.11-33.92-75-62.92-75C581.31,96.88,565.52,107.3,555.42,121Z'

const visaSti =
  'M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z'

function Vipps() {
  return (
    <span className={styles.brikke} role="img" aria-label="Vipps">
      <svg viewBox="0 92 806 211" className={styles.vipps} aria-hidden="true" focusable="false">
        <path d={vippsSti} fill="#ff5b24" fillRule="evenodd" />
      </svg>
    </span>
  )
}

function Visa() {
  return (
    <span className={styles.brikke} role="img" aria-label="Visa">
      <svg viewBox="0 8 24 8" className={styles.visa} aria-hidden="true" focusable="false">
        <path d={visaSti} fill="#1a1f71" />
      </svg>
    </span>
  )
}

function Mastercard() {
  // Egen id per forekomst, så flere merkerader på samme side ikke deler klipp.
  const klipp = `mastercard-${useId().replace(/:/g, '')}`
  return (
    <span className={styles.brikke} role="img" aria-label="Mastercard">
      <svg viewBox="0 4.4 24 15.2" className={styles.mastercard} aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={klipp}>
            <circle cx="7.416" cy="12" r="7.416" />
          </clipPath>
        </defs>
        <circle cx="7.416" cy="12" r="7.416" fill="#eb001b" />
        <circle cx="16.584" cy="12" r="7.416" fill="#f79e1b" />
        <circle cx="16.584" cy="12" r="7.416" fill="#ff5f00" clipPath={`url(#${klipp})`} />
      </svg>
    </span>
  )
}

function Ehf() {
  return (
    <span className={`${styles.brikke} ${styles.ehf}`} role="img" aria-label="Faktura med EHF for bedrifter">
      <span className={styles.ehfNavn}>EHF</span>
      <span className={styles.ehfTekst}>faktura</span>
    </span>
  )
}

export function Betalingsmerker({
  faktura = true,
  className,
}: {
  /** Ta med faktura (EHF). Gjelder bare bedrifter. */
  faktura?: boolean
  className?: string
}) {
  return (
    <ul role="list" className={`${styles.merker} ${className ?? ''}`} aria-label="Betalingsmåter">
      <li>
        <Vipps />
      </li>
      <li>
        <Visa />
      </li>
      <li>
        <Mastercard />
      </li>
      {faktura && (
        <li>
          <Ehf />
        </li>
      )}
    </ul>
  )
}
