import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lagFakturagrunnlag } from './faktura.ts'
import { beregnBestilling } from './pris.ts'

const maskiner = {
  graver: { kode: 'G1', navn: 'Minigraver', dognpris: 1250, ukepris: 5000 },
  sag: { kode: 'S1', navn: 'Motorsag', dognpris: 300, ukepris: 1200 },
}
const finn = (slug) => maskiner[slug]

const data = {
  linjer: [
    { slug: 'graver', antall: 1 },
    { slug: 'sag', antall: 2 },
  ],
  fra: '2026-10-08',
  til: '2026-10-10',
  levering: { type: 'levering', adresse: 'Byggeveien 2', postnr: '1234', sted: 'Sted' },
  kunde: {
    type: 'bedrift',
    navn: 'Ola Nordmann',
    telefon: '41234567',
    epost: 'ola@graving.no',
    firma: 'Graving AS',
    orgnr: '923 609 016',
  },
  metode: 'faktura',
  godtarVilkar: true,
}

test('fakturagrunnlaget har Peppol-adresse og prisen fra serveren', () => {
  const b = beregnBestilling(data, finn, 1490)
  const g = lagFakturagrunnlag('AS-1234', data, b)
  assert.equal(g.kjoper.orgnr, '923609016')
  assert.equal(g.kjoper.peppolId, '0192:923609016')
  assert.equal(g.kjoper.navn, 'Graving AS')
  assert.equal(g.ordrereferanse, 'AS-1234')
  assert.equal(g.totalInklOre, b.totalInklOre)
  assert.equal(g.totalEksOre, b.totalEksOre)
  // To maskinlinjer og levering, med eks. mva per enhet.
  assert.equal(g.linjer.length, 3)
  assert.equal(g.linjer[0].enhetsprisEksOre, 200000)
  assert.equal(g.linjer[1].antall, 2)
  assert.equal(g.linjer[1].sumEksOre, 2 * g.linjer[1].enhetsprisEksOre)
  assert.equal(g.linjer[2].beskrivelse, 'Levering og henting')
  // Linjene summerer til totalen eks. mva, med høyst noen øre i avrunding.
  const sum = g.linjer.reduce((s, l) => s + l.sumEksOre, 0)
  assert.ok(Math.abs(sum - g.totalEksOre) <= g.linjer.length)
})

test('uten fakturareferanse brukes kontaktpersonen', () => {
  const b = beregnBestilling(data, finn, 1490)
  const uten = lagFakturagrunnlag('AS-1', data, b)
  assert.equal(uten.kjopersReferanse, 'Ola Nordmann')
  assert.equal(uten.referanseFraKunde, false)
  const med = lagFakturagrunnlag('AS-1', { ...data, fakturareferanse: 'PO-4471' }, b)
  assert.equal(med.kjopersReferanse, 'PO-4471')
  assert.equal(med.referanseFraKunde, true)
})
