import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  betalingsskjema,
  erGyldigOrgnr,
  fakturaskjema,
  feltfeil,
  foresporselsskjema,
  kanFaktureres,
  normaliserTelefon,
  starterForAngrefrist,
} from './validering.ts'

const IDAG = '2026-10-06'

const gyldigBetaling = {
  linjer: [{ slug: 'motorsag-40', antall: 1 }],
  fra: '2026-10-28',
  til: '2026-10-30',
  levering: { type: 'henting' },
  kunde: { type: 'privat', navn: 'Kari Nordmann', telefon: '412 34 567', epost: ' Kari@Eksempel.no ' },
  metode: 'vipps',
  godtarVilkar: true,
}

test('organisasjonsnummer sjekkes med modulus 11', () => {
  assert.equal(erGyldigOrgnr('923 609 016'), true)
  assert.equal(erGyldigOrgnr('974760673'), true)
  assert.equal(erGyldigOrgnr('923609017'), false)
  assert.equal(erGyldigOrgnr('12345678'), false)
  assert.equal(erGyldigOrgnr(undefined), false)
})

test('org.nr.: ni siffer, mellomrom tillatt, bokstaver og kontrollsiffer 10 avvises', () => {
  assert.equal(erGyldigOrgnr('  923609016 '), true)
  assert.equal(erGyldigOrgnr('9236090160'), false)
  assert.equal(erGyldigOrgnr('92360901A'), false)
  assert.equal(erGyldigOrgnr('923-609-016'), false)
  assert.equal(erGyldigOrgnr(''), false)
  // Gir vektsummen rest 1, blir kontrollsifferet 10, og nummeret finnes ikke.
  for (let siste = 0; siste <= 9; siste++) assert.equal(erGyldigOrgnr(`10000013${siste}`), false)
})

const gyldigFaktura = {
  linjer: [{ slug: 'motorsag-40', antall: 1 }],
  fra: '2026-10-08',
  til: '2026-10-09',
  levering: { type: 'henting' },
  kunde: {
    type: 'bedrift',
    navn: 'Ola Nordmann',
    telefon: '412 34 567',
    epost: 'ola@graving.no',
    firma: 'Graving AS',
    orgnr: '923 609 016',
  },
  metode: 'faktura',
  godtarVilkar: true,
}

test('faktura er bare for bedrifter', () => {
  assert.equal(kanFaktureres('bedrift'), true)
  assert.equal(kanFaktureres('privat'), false)
  assert.equal(kanFaktureres(''), false)

  const ok = fakturaskjema(IDAG).safeParse(gyldigFaktura)
  assert.equal(ok.success, true)

  const kunde = { type: 'privat', navn: 'Kari Nordmann', telefon: '41234567', epost: 'kari@eksempel.no' }
  const privat = fakturaskjema(IDAG).safeParse({ ...gyldigFaktura, kunde })
  assert.equal(privat.success, false)
  assert.match(feltfeil(privat.error).metode, /bare for bedrifter/)
})

test('faktura kan ikke sendes til betalingsruten, og Vipps/kort ikke til fakturaruten', () => {
  assert.equal(betalingsskjema(IDAG).safeParse(gyldigFaktura).success, false)
  assert.equal(fakturaskjema(IDAG).safeParse({ ...gyldigFaktura, metode: 'vipps' }).success, false)
})

test('faktura krever firmanavn og gyldig org.nr.', () => {
  const r = fakturaskjema(IDAG).safeParse({
    ...gyldigFaktura,
    kunde: { ...gyldigFaktura.kunde, firma: '', orgnr: '923609017' },
  })
  assert.equal(r.success, false)
  const feil = feltfeil(r.error)
  assert.ok(feil['kunde.firma'])
  assert.ok(feil['kunde.orgnr'])
})

test('fakturareferansen er valgfri, men har en grense', () => {
  const uten = fakturaskjema(IDAG).safeParse({ ...gyldigFaktura, fakturareferanse: '   ' })
  assert.equal(uten.success, true)
  assert.equal(uten.data.fakturareferanse, undefined)

  const med = fakturaskjema(IDAG).safeParse({ ...gyldigFaktura, fakturareferanse: ' PO-4471 ' })
  assert.equal(med.data.fakturareferanse, 'PO-4471')

  const lang = fakturaskjema(IDAG).safeParse({ ...gyldigFaktura, fakturareferanse: 'x'.repeat(61) })
  assert.ok(feltfeil(lang.error).fakturareferanse)
})

test('faktura krever godkjente vilkår og gyldig periode, men ikke angreanmodning', () => {
  const skjema = fakturaskjema(IDAG)
  assert.equal(feltfeil(skjema.safeParse({ ...gyldigFaktura, godtarVilkar: false }).error).godtarVilkar, 'Du må godta leievilkårene.')
  assert.equal(feltfeil(skjema.safeParse({ ...gyldigFaktura, fra: '2026-10-01' }).error).fra, 'Hentedatoen har vært.')
  // Leien starter om to dager, og bedriften trenger ikke be om det.
  assert.equal(skjema.safeParse(gyldigFaktura).success, true)
})

test('telefonnummer renses for mellomrom og landskode', () => {
  assert.equal(normaliserTelefon('+47 412 34 567'), '41234567')
  assert.equal(normaliserTelefon('0047-41234567'), '41234567')
})

test('gyldig betaling går gjennom og renses', () => {
  const r = betalingsskjema(IDAG).safeParse(gyldigBetaling)
  assert.equal(r.success, true)
  assert.equal(r.data.kunde.telefon, '41234567')
  assert.equal(r.data.kunde.epost, 'kari@eksempel.no')
})

test('vilkårene må godtas', () => {
  const r = betalingsskjema(IDAG).safeParse({ ...gyldigBetaling, godtarVilkar: false })
  assert.equal(r.success, false)
  assert.equal(feltfeil(r.error).godtarVilkar, 'Du må godta leievilkårene.')
})

test('privat leie som starter innen 14 dager krever uttrykkelig anmodning', () => {
  assert.equal(starterForAngrefrist('2026-10-10', IDAG), true)
  assert.equal(starterForAngrefrist('2026-10-20', IDAG), false)
  const uten = betalingsskjema(IDAG).safeParse({ ...gyldigBetaling, fra: '2026-10-08', til: '2026-10-09' })
  assert.equal(uten.success, false)
  assert.ok(feltfeil(uten.error).startForAngrefrist)
  const med = betalingsskjema(IDAG).safeParse({
    ...gyldigBetaling,
    fra: '2026-10-08',
    til: '2026-10-09',
    startForAngrefrist: true,
  })
  assert.equal(med.success, true)
})

test('bedrift trenger ikke anmodningen, men gyldig org.nr.', () => {
  const kunde = { ...gyldigBetaling.kunde, type: 'bedrift', firma: 'Graving AS', orgnr: '923609017' }
  const r = betalingsskjema(IDAG).safeParse({ ...gyldigBetaling, kunde, fra: '2026-10-08', til: '2026-10-09' })
  assert.equal(r.success, false)
  const feil = feltfeil(r.error)
  assert.ok(feil['kunde.orgnr'])
  assert.equal(feil.startForAngrefrist, undefined)
})

test('periode: fortid, retur før henting og for lang leie avvises', () => {
  const skjema = betalingsskjema(IDAG)
  assert.ok(feltfeil(skjema.safeParse({ ...gyldigBetaling, fra: '2026-10-01' }).error).fra)
  assert.ok(feltfeil(skjema.safeParse({ ...gyldigBetaling, til: '2026-10-27' }).error).til)
  assert.ok(feltfeil(skjema.safeParse({ ...gyldigBetaling, til: '2027-02-01' }).error).til)
})

test('levering krever adresse', () => {
  const r = betalingsskjema(IDAG).safeParse({ ...gyldigBetaling, levering: { type: 'levering', adresse: '', postnr: '12', sted: '' } })
  const feil = feltfeil(r.error)
  assert.ok(feil['levering.adresse'])
  assert.ok(feil['levering.postnr'])
})

test('forespørsel uten utstyr må ha en melding, e-post er valgfri', () => {
  const kunde = { type: 'privat', navn: 'Ola Nordmann', telefon: '91234567', epost: '' }
  const tom = foresporselsskjema(IDAG).safeParse({ kunde, melding: 'Hei' })
  assert.ok(feltfeil(tom.error).melding)
  const ok = foresporselsskjema(IDAG).safeParse({ kunde, melding: 'Trenger en graver i to uker i november.' })
  assert.equal(ok.success, true)
  assert.equal(ok.data.kunde.epost, undefined)
})
