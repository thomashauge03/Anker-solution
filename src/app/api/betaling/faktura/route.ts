import { firma } from '@/data/firma'
import { finnMaskin } from '@/data/maskiner'
import { lagFakturagrunnlag } from '@/lib/faktura'
import { beregnBestilling } from '@/lib/pris'
import { firmaInnboks, sendEpost } from '@/lib/server/epost'
import { fakturabestillingKvittering, fakturabestillingTilFirma } from '@/lib/server/epostmaler'
import { overforTilRegnskap } from '@/lib/server/faktura'
import { innenforGrense, klientIp } from '@/lib/server/grense'
import { nettstedUrl } from '@/lib/server/oppsett'
import { lagReferanse } from '@/lib/server/referanse'
import { erRobot, lesJson, maaLeveres, sjekkUtstyr, svar } from '@/lib/server/sjekk'
import { fakturaskjema, feltfeil } from '@/lib/validering'

/**
 * Bestilling med faktura (EHF) for bedrifter. Ingenting betales nå. Firmaet
 * får bestillingen og fakturagrunnlaget på e-post, bekrefter leien og sender
 * så fakturaen som EHF fra regnskapssystemet.
 */
export async function POST(req: Request) {
  if (!innenforGrense(`faktura:${klientIp(req)}`, 10, 10 * 60_000)) {
    return svar({ feil: `For mange forsøk på kort tid. Vent litt, eller ring oss på ${firma.telefonVisning}.` }, 429)
  }

  const kropp = await lesJson(req)
  if (erRobot(kropp)) return svar({ feil: 'Bestillingen ble avvist. Prøv igjen.' }, 400)

  const r = fakturaskjema().safeParse(kropp)
  if (!r.success) {
    const felt = feltfeil(r.error)
    return svar({ feil: felt.metode ?? 'Sjekk feltene som er merket.', felt }, 400)
  }
  const d = r.data

  const utstyrsfeil = sjekkUtstyr(d.linjer, true)
  if (utstyrsfeil) return svar({ feil: utstyrsfeil.feil }, utstyrsfeil.status)

  const leveres = maaLeveres(d.linjer)
  if (leveres.length > 0 && d.levering.type === 'henting') {
    return svar(
      { feil: 'Noe av utstyret må leveres av oss.', felt: { levering: `${leveres.join(', ')} må leveres. Velg levering.` } },
      400,
    )
  }

  // Prisen regnes alltid her. Beløp fra nettleseren brukes ikke.
  const b = beregnBestilling(d, finnMaskin, firma.levering.prisInklMva)
  const referanse = lagReferanse()
  const grunnlag = lagFakturagrunnlag(referanse, d, b)
  // Hentes før noe sendes. Feiler oppsettet, skal ikke firmaet ha fått en
  // bestilling som kunden tror gikk galt og sender på nytt.
  const base = nettstedUrl(req.url)

  const utsending = await sendEpost({
    til: firmaInnboks(),
    ...fakturabestillingTilFirma(referanse, d, b, grunnlag),
    svarTil: d.kunde.epost,
  })

  // Uten database finnes bestillingen bare i e-posten. Gikk den ikke, må
  // kunden få vite det. Ellers forsvinner den i stillhet.
  if (utsending === 'feilet' || utsending === 'ikke-satt-opp') {
    return svar(
      { feil: `Vi fikk ikke sendt bestillingen. Ring oss på ${firma.telefonVisning}, eller prøv igjen om litt.` },
      503,
    )
  }

  // Regnskapskoblingen er ikke på plass ennå. Feiler den senere, er
  // bestillingen likevel tatt imot, for e-posten har alt firmaet trenger.
  const overforing = await overforTilRegnskap(grunnlag)
  if (overforing === 'feilet') console.error(`[faktura] Kunne ikke overføre ${referanse} til regnskapssystemet`)

  await sendEpost({ til: d.kunde.epost, ...fakturabestillingKvittering(referanse, d, b, base) })

  return svar({ ok: true, referanse, test: utsending === 'test' })
}
