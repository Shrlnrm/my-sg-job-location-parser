import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  classifyLocation,
  extractDescLocation,
  extractTitleLocation,
  reconcileLocation,
  normaliseCountry,
  MY_STATES,
  SG_REGIONS,
} from '../src/index.mjs';

const fixtures = JSON.parse(fs.readFileSync(new URL('./fixtures/locations.json', import.meta.url), 'utf8'));

function verdict(row) {
  const r = classifyLocation({ location: row.l, title: row.t || '', country: row.k || '' });
  return r ? [...r.countries].sort() : [];
}

test('labelled set has at least 100 positive and 100 negative strings', () => {
  assert.ok(fixtures.positive.length >= 100, `positives: ${fixtures.positive.length}`);
  assert.ok(fixtures.negative.length >= 100, `negatives: ${fixtures.negative.length}`);
});

test('every positive is classified to its exact countries', () => {
  const wrong = fixtures.positive
    .map((row) => ({ row, got: verdict(row) }))
    .filter(({ row, got }) => JSON.stringify(got) !== JSON.stringify([...row.c].sort()));
  assert.deepEqual(wrong.map(({ row, got }) => `${row.l} => ${got.join(',') || 'none'}`), []);
});

test('no negative is classified as MY or SG', () => {
  const wrong = fixtures.negative.filter((row) => verdict(row).length > 0);
  assert.deepEqual(wrong.map((row) => row.l), []);
});

test('weak tokens alone never decide', () => {
  for (const l of ['KL', 'PJ', 'JB', 'Nilai', 'Juru', 'Cheng', 'Sentral', 'SG Hub', 'Central Region']) {
    assert.equal(classifyLocation({ location: l }), null, l);
  }
});

test('common global place names need Singapore named somewhere', () => {
  for (const l of ['Science Park', 'City Hall', 'Beach Road', 'Woodlands', 'The Woodlands', 'Harbourfront Centre', 'Cecil Street', 'Robinson Road']) {
    assert.equal(classifyLocation({ location: l }), null, l);
    const known = classifyLocation({ location: `${l}, Singapore` });
    assert.deepEqual(known.countries, ['SG'], l);
    assert.ok(known.byCountry.SG.state, `${l} still gives the region once Singapore is known`);
    assert.deepEqual(classifyLocation({ location: l, country: 'SG' }).byCountry, known.byCountry, l);
  }
  for (const l of ['11 Woodlands Avenue 9', 'Woodlands Industrial Park E5', 'Woodlands Sector 1', 'Woodlands Checkpoint', 'Science Park II']) assert.deepEqual(classifyLocation({ location: l })?.countries, ['SG'], l);
});

test('a place both countries share belongs to the one the ad names', () => {
  const at = (location, country = '') => classifyLocation({ location, country })?.countries.sort().join('+') || 'none';
  assert.equal(at('Penang Road, Singapore'), 'SG');
  assert.equal(at('Tanah Merah Coast Road', 'SG'), 'SG');
  assert.equal(at('Bukit Gombak, Singapore'), 'SG');
  assert.equal(at('Tanah Merah, Kelantan, Malaysia'), 'MY');
  assert.equal(at('Bukit Merah, Perak, Malaysia'), 'MY');
  assert.equal(at('Kaki Bukit', 'MY'), 'MY');
  assert.equal(at('Kaki Bukit'), 'SG', 'nothing named: the Singapore one, as before');
  assert.equal(at('Penang; Singapore'), 'MY+SG', 'a real list of two places');
  assert.equal(at('Tanah Merah, Singapore; Kuala Lumpur, Malaysia'), 'MY+SG');
});

test('weak tokens pick the state or region once the country is known', () => {
  assert.equal(classifyLocation({ location: 'PJ, Malaysia' }).byCountry.MY.state, 'Selangor');
  assert.equal(classifyLocation({ location: 'Remote', country: 'MY' }).byCountry.MY.state, null);
  assert.equal(classifyLocation({ location: 'Bayan Lepas, Penang, Malaysia' }).byCountry.MY.state, 'Penang');
  assert.equal(classifyLocation({ location: 'Tampines, Singapore' }).byCountry.SG.state, 'East');
});

test('per-segment state/city extraction never leaks foreign cities or wrong states', () => {
  assert.deepEqual(
    classifyLocation({ location: 'Shanghai, Shanghai, China; Bayan Lepas, Pulau Pinang, Malaysia' }).byCountry.MY,
    { state: 'Penang', city: 'Bayan Lepas' }
  );
  assert.deepEqual(
    classifyLocation({ location: 'Metro Manila, PH', extra: ['Penang, Malaysia'], country: 'MY' }).byCountry.MY,
    { state: 'Penang', city: null }
  );
  assert.deepEqual(
    classifyLocation({ location: 'Thailand (Bangkok)', extra: ['Malaysia (Selangor)'], country: 'TH' }).byCountry.MY,
    { state: 'Selangor', city: null }
  );
  assert.deepEqual(
    classifyLocation({ location: 'Sarawak, Malaysia', extra: ['Sabah, Malaysia'] }).byCountry.MY,
    { state: 'Sarawak', city: null }
  );
});

test('ISO subdivision codes followed by foreign country codes are rejected', () => {
  assert.equal(classifyLocation({ location: 'Ballina, MY, IE, F26 F3X5' }), null);
  assert.equal(classifyLocation({ location: 'St. Gallen, SG, CH' }), null);
  assert.equal(classifyLocation({ location: 'Segovia, SG, ES, 40140' }), null);
});

test('Klang Valley maps to Selangor only while Port Klang / Klang maps to Klang city', () => {
  assert.deepEqual(classifyLocation({ location: 'Klang Valley, Malaysia' }).byCountry.MY, { state: 'Selangor', city: null });
  assert.deepEqual(classifyLocation({ location: 'Klang, Selangor, Malaysia' }).byCountry.MY, { state: 'Selangor', city: 'Klang' });
  assert.deepEqual(classifyLocation({ location: 'Port Klang, Malaysia' }).byCountry.MY, { state: 'Selangor', city: 'Klang' });
});

test('extractDescLocation recovers canonical office places and rejects foreign/travel clauses', () => {
  const pj = extractDescLocation('This is a hybrid role. You are expected to work from our Petaling Jaya office twice a week.', 'MY');
  assert.deepEqual(pj.primary, { state: 'Selangor', city: 'Petaling Jaya', area: null });

  const klang = extractDescLocation('Duties include admin.\n- Location: Klang, Selangor\n', 'MY');
  assert.deepEqual(klang.primary, { state: 'Selangor', city: 'Klang', area: null });

  const valley = extractDescLocation('Work location: Klang Valley. Must travel to Penang monthly.', 'MY');
  assert.equal(valley.primary.city, null);
  assert.equal(valley.primary.state, 'Selangor');

  const hk = extractDescLocation('Role based in Hong Kong serving Southeast Asia.', 'MY');
  assert.equal(hk.primary, null);

  const sgWoodlands = extractDescLocation('Requirements: Diploma.\n• Location: Woodlands', 'SG');
  assert.deepEqual(sgWoodlands.primary, { state: 'North', city: 'Singapore', area: 'Woodlands' });

  const sgChangi = extractDescLocation('• Working Location: East – Changi North', 'SG');
  assert.deepEqual(sgChangi.primary, { state: 'East', city: 'Singapore', area: 'Changi' });

  const hotel = extractDescLocation('Grand City Hotel, Kuala Lumpur\nAs Reservation Agent you will manage bookings.', 'MY');
  assert.deepEqual(hotel.primary, { state: 'Kuala Lumpur', city: 'Kuala Lumpur', area: null });

  const mrt = extractDescLocation('5 mins walk from Raffles Place MRT\nCompetitive salary.', 'SG');
  assert.deepEqual(mrt.primary, { state: 'Central', city: 'Singapore', area: 'Downtown Core' });
});

test('compound precedence, title layer, ISO codes, postcodes, and landmarks', () => {
  assert.deepEqual(extractTitleLocation('PHARMACIST SUNWAY VELOCITY', 'MY').primary, { state: 'Kuala Lumpur', city: 'Kuala Lumpur', area: null });
  assert.deepEqual(extractTitleLocation('CUSTOMER ASSISTANT 486 JALAN HAJI MANAN', 'MY').primary, { state: 'Johor', city: 'Kluang', area: null });
  assert.deepEqual(extractTitleLocation('HR Executive @Jurong East', 'SG').primary, { state: 'West', city: 'Singapore', area: 'Jurong East' });
  assert.equal(extractTitleLocation('Pioneer Software Engineer', 'SG').primary, null);

  assert.equal(classifyLocation({ location: 'Remote, 14, MY', country: 'MY' }).byCountry.MY.state, 'Kuala Lumpur');
  assert.deepEqual(classifyLocation({ location: 'Singapore 049483', country: 'SG' }).byCountry.SG, { state: 'Central', city: 'Singapore', area: 'Downtown Core' });
  assert.equal(classifyLocation({ location: 'Remote - Lithuania; Remote - North Macedonia; Remote - Singapore', country: 'SG' }).byCountry.SG.state, null);

  const job = {
    countries: ['MY'],
    country: 'MY',
    title: 'PART TIME CUSTOMER ASSISTANT 486 JALAN HAJI MANAN',
    location: 'Malaysia',
    places: { MY: { state: null, city: null } },
  };
  assert.equal(reconcileLocation(job), true);
  assert.deepEqual(job.places.MY, { state: 'Johor', city: 'Kluang' });
});

test('building IDs do not trigger false MY postcodes; MY-XX ISO codes and commercial towers resolve cleanly', () => {
  assert.deepEqual(classifyLocation({ location: '33153-Integra Tower, Kuala Lumpur, MY-14', country: 'MY' }).byCountry.MY, { state: 'Kuala Lumpur', city: 'Kuala Lumpur' });
  assert.equal(classifyLocation({ location: '33153-Example Building', country: 'MY' }).byCountry.MY.state, null);
  assert.deepEqual(classifyLocation({ location: 'Persada PLUS, Malaysia', country: 'MY' }).byCountry.MY, { state: 'Selangor', city: 'Petaling Jaya' });
  assert.deepEqual(classifyLocation({ location: 'SG-Singapore Science Park II', country: 'SG' }).byCountry.SG, { state: 'Central', city: 'Singapore', area: 'Queenstown' });
  assert.deepEqual(classifyLocation({ location: 'One Marina Boulevard, Singapore', country: 'SG' }).byCountry.SG, { state: 'Central', city: 'Singapore', area: 'Downtown Core' });
  assert.deepEqual(classifyLocation({ location: '58 Chestnut Drive, Singapore', country: 'SG' }).byCountry.SG, { state: 'West', city: 'Singapore', area: 'Bukit Panjang' });
});

test('exports state/region lists and country normaliser', () => {
  assert.equal(MY_STATES.length, 16);
  assert.equal(SG_REGIONS.length, 5);
  assert.equal(normaliseCountry('MYS'), 'MY');
  assert.equal(normaliseCountry('Singapore'), 'SG');
  assert.equal(normaliseCountry('gb'), 'GB');
});
