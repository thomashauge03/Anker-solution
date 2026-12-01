import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  feilISteg,
  forsteUferdige,
  kanBrukeFaktura,
  lesSteg,
  sjekk,
  stegForFelt,
  stegliste,
  velgVei,
} from './steg.ts'

const liste = {
  linjer: [{ slug: 'motorsag-40', antall: 1 }],
  fra: '2026-10-20',
  til: '2026-10-22',
  kundetype: 'privat',
}
const tomKunde = { navn: '', telefon: '', epost: '', firma: '', orgnr: '' }
const kunde = { navn: 'Test Testesen', telefon: '400 00 000', epost: 'test@example.com', firma: '', orgnr: '' }
const ingenAdresse = { adresse: '', postnr: '', sted: '' }

const feilFor = (vei, l, k, levering = 'henting') =>
  sjekk(vei, l, k, levering, ingenAdresse, false, false, false, '')

test('steget leses fra adressen, ukjente verdier gir null', () => {
  assert.deepEqual(
    stegliste.map((s) => s.id),
    ['utstyr', 'periode', 'levering', 'opplysninger', 'bekreft'],
  )
  assert.equal(lesSteg('levering'), 'levering')
  assert.equal(lesSteg('betal'), null)
  assert.equal(lesSteg(null), null)
})

test('hvert felt hører til ett steg, meldingen der den vises', () => {
  assert.equal(stegForFelt('til', 'bekreft'), 'periode')
  assert.equal(stegForFelt('levering.postnr', 'bekreft'), 'levering')
  assert.equal(stegForFelt('kunde.orgnr', 'bekreft'), 'opplysninger')
  assert.equal(stegForFelt('godtarVilkar', 'bekreft'), 'bekreft')
  assert.equal(stegForFelt('melding', 'opplysninger'), 'opplysninger')
  assert.equal(stegForFelt('melding', 'bekreft'), 'bekreft')
  assert.equal(stegForFelt('linjer', 'bekreft'), null)
})

test('feilene deles per steg', () => {
  const alle = feilFor('betaling', { ...liste, fra: null, til: null }, tomKunde)
  assert.deepEqual(Object.keys(feilISteg(alle, 'periode', 'bekreft')), ['fra', 'til'])
  assert.deepEqual(Object.keys(feilISteg(alle, 'opplysninger', 'bekreft')), ['kunde.navn', 'kunde.telefon', 'kunde.epost'])
  assert.deepEqual(Object.keys(feilISteg(alle, 'bekreft', 'bekreft')), ['godtarVilkar'])
  assert.deepEqual(feilISteg(alle, 'utstyr', 'bekreft'), {})
})

test('ingen kommer forbi et steg som mangler noe', () => {
  // Uten opplysninger stopper bekreftelsen på steg 4.
  assert.equal(forsteUferdige(feilFor('betaling', liste, tomKunde), 'bekreft', 'bekreft'), 'opplysninger')
  // Uten datoer stopper betaling på perioden …
  const udatert = { ...liste, fra: null, til: null }
  assert.equal(forsteUferdige(feilFor('betaling', udatert, kunde), 'bekreft', 'bekreft'), 'periode')
  // … men en forespørsel kan sendes uten datoer.
  assert.equal(forsteUferdige(feilFor('foresporsel', udatert, kunde), 'bekreft', 'opplysninger'), 'bekreft')
  // Levering uten adresse stopper på leveringssteget.
  assert.equal(forsteUferdige(feilFor('betaling', liste, kunde, 'levering'), 'bekreft', 'bekreft'), 'levering')
  // Steget kunden står på, teller ikke med.
  assert.equal(forsteUferdige(feilFor('betaling', liste, tomKunde), 'opplysninger', 'bekreft'), 'opplysninger')
  // Vilkårene krysses av på siste steg, så de stopper ingen på vei dit.
  assert.equal(forsteUferdige(feilFor('betaling', liste, kunde), 'bekreft', 'bekreft'), 'bekreft')
})

const sag = { linje: { slug: 'motorsag-40', antall: 1 }, maskin: { slug: 'motorsag-40', kunForesporsel: false } }
const graver = { linje: { slug: 'graver', antall: 1 }, maskin: { slug: 'graver', kunForesporsel: true } }
const bedrift = { ...liste, kundetype: 'bedrift' }
const firmakunde = { ...kunde, firma: 'Graving AS', orgnr: '923609016' }

test('faktura kan bare velges av bedrifter, og ikke for utstyr etter avtale', () => {
  assert.equal(kanBrukeFaktura('bedrift', [sag]), true)
  assert.equal(kanBrukeFaktura('privat', [sag]), false)
  assert.equal(kanBrukeFaktura('bedrift', [sag, graver]), false)
  assert.equal(kanBrukeFaktura('bedrift', []), false)
})

test('valgt faktura faller tilbake når den ikke lenger går', () => {
  assert.equal(velgVei('faktura', true, true), 'faktura')
  // Kunden byttet til privat etter å ha valgt faktura.
  assert.equal(velgVei('faktura', true, false), 'betaling')
  assert.equal(velgVei('faktura', false, false), 'foresporsel')
  // Faktura går selv om Vipps og kort er stengt.
  assert.equal(velgVei('faktura', false, true), 'faktura')
  assert.equal(velgVei('betaling', false, true), 'foresporsel')
  assert.equal(velgVei('foresporsel', true, true), 'foresporsel')
})

test('faktura sjekkes som en bindende bestilling', () => {
  const tom = sjekk('faktura', bedrift, { ...firmakunde, epost: '' }, 'henting', ingenAdresse, false, false, false, '')
  assert.ok(tom['kunde.epost'])
  assert.ok(tom.godtarVilkar)
  assert.equal(tom.startForAngrefrist, undefined)

  const ok = sjekk('faktura', bedrift, firmakunde, 'henting', ingenAdresse, true, false, false, '', 'PO-1')
  assert.deepEqual(ok, {})

  const utenOrgnr = sjekk('faktura', bedrift, { ...firmakunde, orgnr: '923609017' }, 'henting', ingenAdresse, true, false, false, '')
  assert.ok(utenOrgnr['kunde.orgnr'])

  const privat = sjekk('faktura', liste, kunde, 'henting', ingenAdresse, true, false, false, '')
  assert.ok(privat.metode)
  assert.equal(stegForFelt('metode', 'bekreft'), 'bekreft')

  const lang = sjekk('faktura', bedrift, firmakunde, 'henting', ingenAdresse, true, false, false, '', 'x'.repeat(61))
  assert.equal(stegForFelt('fakturareferanse', 'bekreft'), 'bekreft')
  assert.ok(lang.fakturareferanse)
})
