// Fakturagrunnlaget for en bestilling med faktura (EHF). Nettsiden sender
// ikke EHF selv. Det krever et regnskapssystem eller et aksesspunkt i
// Peppol-nettverket (f.eks. Fiken eller Tripletex). Grunnlaget her har det
// firmaet trenger for å utstede fakturaen, og er laget slik at det kan
// sendes rett videre til et slikt system senere (se src/lib/server/faktura.ts).
//
// Ren logikk uten avhengigheter til serveren, så den kan testes med node:test.

import { MVA_SATS, eksMvaOre, type Beregning } from './pris.ts'
import type { Fakturadata } from './validering.ts'

/** Enhetsregisteret sitt identifikatorskjema i Peppol (ISO 6523 ICD 0192). */
export const PEPPOL_SKJEMA_ORGNR = '0192'

export type Fakturalinje = {
  beskrivelse: string
  antall: number
  /** Pris per enhet for hele perioden, øre eks. mva. */
  enhetsprisEksOre: number
  /** antall × enhetspris, øre eks. mva. */
  sumEksOre: number
  /** Mva-sats i prosent. */
  mvaProsent: number
}

export type Fakturagrunnlag = {
  /** Vår ordrereferanse, samme som i e-postene. */
  ordrereferanse: string
  kjoper: {
    navn: string
    /** Ni siffer uten mellomrom. */
    orgnr: string
    /** Mottakeradressen i Peppol: «0192:» og org.nr. */
    peppolId: string
    kontaktperson: string
    epost: string
    telefon: string
  }
  /**
   * Kjøpers referanse (BuyerReference i EHF). EHF krever en referanse eller
   * et bestillingsnummer. Har kunden ikke oppgitt noen, brukes navnet på
   * kontaktpersonen, slik det er vanlig.
   */
  kjopersReferanse: string
  /** True når kunden selv skrev referansen. */
  referanseFraKunde: boolean
  periode: { fra: string; til: string; dogn: number }
  levering: Fakturadata['levering']
  linjer: Fakturalinje[]
  /**
   * Totalene kunden så og godtok i kassen. Linjene er regnet om til eks. mva
   * hver for seg og kan avvike med noen øre fra totalen på grunn av
   * avrunding. Regnskapssystemet regner mva på nytt fra linjene.
   */
  totalEksOre: number
  mvaOre: number
  totalInklOre: number
}

export function rensOrgnr(orgnr: string): string {
  return orgnr.replace(/\s/g, '')
}

function linje(beskrivelse: string, antall: number, enhetInklKroner: number): Fakturalinje {
  const enhetsprisEksOre = eksMvaOre(enhetInklKroner)
  return {
    beskrivelse,
    antall,
    enhetsprisEksOre,
    sumEksOre: enhetsprisEksOre * antall,
    mvaProsent: MVA_SATS * 100,
  }
}

/** Setter sammen grunnlaget. Beregningen må være gjort på serveren. */
export function lagFakturagrunnlag(ordrereferanse: string, d: Fakturadata, b: Beregning): Fakturagrunnlag {
  const orgnr = rensOrgnr(d.kunde.orgnr ?? '')
  return {
    ordrereferanse,
    kjoper: {
      navn: d.kunde.firma ?? '',
      orgnr,
      peppolId: `${PEPPOL_SKJEMA_ORGNR}:${orgnr}`,
      kontaktperson: d.kunde.navn,
      epost: d.kunde.epost,
      telefon: d.kunde.telefon,
    },
    kjopersReferanse: d.fakturareferanse ?? d.kunde.navn,
    referanseFraKunde: !!d.fakturareferanse,
    periode: { fra: d.fra, til: d.til, dogn: b.dogn },
    levering: d.levering,
    linjer: [
      ...b.linjer.map((l) => linje(`Leie ${l.navn} (${l.kode}), ${b.dogn} døgn`, l.antall, l.enhetspris)),
      ...(b.levering ? [linje('Levering og henting', 1, b.levering)] : []),
    ],
    totalEksOre: b.totalEksOre,
    mvaOre: b.mvaOre,
    totalInklOre: b.totalInklOre,
  }
}
