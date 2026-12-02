import type { ReactNode } from 'react'
import { Logo } from './Logo'
import styles from './Sidehode.module.css'

/**
 * Toppen av en underside: en flate i merkefargen med etikett, tung tittel og
 * ingress, og ankeret fra logoen stort og beskåret til høyre, som på forsiden.
 */
export function Sidehode({
  etikett,
  tittel,
  smal = false,
  children,
}: {
  etikett: string
  tittel: string
  /** Bredere tekstkolonne, for lange dokumenter. */
  smal?: boolean
  children?: ReactNode
}) {
  return (
    <div className={`merkeflate ${styles.topp}`}>
      <Logo variant="merke" dekorativ className={styles.merke} />
      <header className={`ramme sidehode ${styles.hode}`}>
        <div className={smal ? `${styles.tekst} ${styles.smal}` : styles.tekst}>
          <p className={`etikett ${styles.etikett}`}>{etikett}</p>
          <h1 className="tittel">{tittel}</h1>
          {children}
        </div>
      </header>
    </div>
  )
}
