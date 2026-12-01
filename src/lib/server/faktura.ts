import 'server-only'
import type { Fakturagrunnlag } from '@/lib/faktura'

export type Overforing = 'ikke-koblet' | 'overfort' | 'feilet'

/**
 * Her kobles et regnskapssystem på, når det er på plass.
 *
 * I dag gjør funksjonen ingenting: grunnlaget går til firmaet på e-post, og
 * fakturaen lages for hånd i regnskapssystemet. EHF sendes gjennom
 * Peppol-nettverket, og det krever et regnskapssystem eller et aksesspunkt.
 * Nettsiden kan ikke sende EHF selv.
 *
 * En ekte integrasjon (f.eks. Fiken eller Tripletex) bør
 *  1. opprette kunden (finn den på org.nr. først, så den ikke dobles),
 *  2. lage et fakturautkast med linjene, kjøpers referanse og ordrereferansen,
 *  3. la utkastet ligge til firmaet har bekreftet leien. Først da sendes
 *     fakturaen som EHF til `kjoper.peppolId`.
 *
 * Nøkler legges i .env.local og Vercel, med navnet i .env.example. Gikk
 * overføringen ikke, skal bestillingen likevel tas imot: e-posten til
 * firmaet har alt som trengs for å lage fakturaen for hånd.
 */
export async function overforTilRegnskap(grunnlag: Fakturagrunnlag): Promise<Overforing> {
  void grunnlag
  return 'ikke-koblet'
}
