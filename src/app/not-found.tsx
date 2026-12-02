import Link from 'next/link'
import { Pil } from '@/components/Pil'
import { Piktogram } from '@/components/Piktogram'
import { Sidehode } from '@/components/Sidehode'

export default function IkkeFunnet() {
  return (
    <>
      <Sidehode etikett="Feil 404" tittel="Her var det tomt.">
        <p className="ingress">Siden finnes ikke, eller den er flyttet. Utstyret står der det pleier.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link href="/maskiner" className="knapp knapp--lys">
            Se utvalget <Pil />
          </Link>
          <Link href="/" className="knapp knapp--omriss">
            Til forsiden
          </Link>
        </div>
      </Sidehode>
      <div className="ramme" style={{ paddingBlock: 'clamp(40px, 6vw, 88px)' }}>
        <div style={{ width: 'min(100%, 360px)', background: 'var(--flate)', padding: '24px 32px 12px' }}>
          <Piktogram id="henger" />
        </div>
      </div>
    </>
  )
}
