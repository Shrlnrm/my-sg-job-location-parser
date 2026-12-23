# my-sg-job-location-parser

[![License: MIT](https://img.shields.io/badge/License-MIT-green)](./LICENSE)
[![CI](https://github.com/Shrlnrm/my-sg-job-location-parser/actions/workflows/ci.yml/badge.svg)](https://github.com/Shrlnrm/my-sg-job-location-parser/actions/workflows/ci.yml)
![JavaScript ESM](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black)
![TypeScript Types](https://img.shields.io/badge/TypeScript-Types-3178C6?logo=typescript&logoColor=white)
[![Node >=20](https://img.shields.io/badge/Node-%E2%89%A520-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen)

A small JavaScript library that takes a messy location string, job title, or job description (like `"MYS - Petaling Jaya Plant"`, `"Gelang Patah, 01, MY, 81550"`, `"CUSTOMER ASSISTANT 486 JALAN HAJI MANAN"`, or `"This is a hybrid role. Work from our Petaling Jaya office"`) and tells you if the job is in Malaysia (`MY`), Singapore (`SG`), both, or neither. It extracts the Malaysian state/city or Singapore region/planning area across layered structured, title, postcode, landmark, and description signals while ignoring false matches in travel, client, or overseas clauses.

## Why

Job boards and company career sites write locations in all kinds of inconsistent formats. Simple keyword checks break fast on global job feeds:

- `Georgetown` is in Guyana and Washington DC, not just Penang.
- `Subang` and `Sentul` exist in Indonesia, `Queenstown` is in New Zealand, `Woodlands` is in Texas, and `Science Park` is in the UK.
- `Klang Valley` refers to the broader Selangor/KL metro region, not the city of `Klang` alone.
- Short names like `KL`, `PJ`, `JB`, and `SG` show up inside random words, company names, or overseas studio names.
- Sometimes the location field just says `"Remote"`, `"Malaysia"`, or `"Singapore"` while the actual town, street, mall, postal code, or MRT station is written in the job title or description.

This library handles those cases by only trusting clear country/place names to decide `MY` or `SG`, only using short/ambiguous tokens, ISO codes, postcodes, landmarks, and titles once the country is known, and reading explicit office/location clauses in descriptions without turning travel destinations or foreign headquarters into local offices.

## How to use

Requires Node.js 20 or newer. No external packages needed. TypeScript types are included.

```js
import { classifyLocation, extractTitleLocation, extractDescLocation, reconcileLocation } from './src/index.mjs';

classifyLocation({ location: 'Bayan Lepas, Penang, Malaysia' });
// {
//   countries: ['MY'],
//   byCountry: { MY: { state: 'Penang', city: 'Bayan Lepas' } },
//   reason: 'country-name,my-place'
// }

extractTitleLocation('CUSTOMER ASSISTANT 486 JALAN HAJI MANAN', 'MY');
// {
//   primary: { state: 'Johor', city: 'Kluang', area: null },
//   places: ['Jalan Haji Manan']
// }

extractDescLocation('Hybrid role. Work from our Petaling Jaya office twice a week.', 'MY');
// {
//   primary: { state: 'Selangor', city: 'Petaling Jaya', area: null },
//   places: ['Petaling Jaya']
// }
```

### Exports

- `classifyLocation({ location, title, extra, country })` returns `{ countries, byCountry, reason }` or `null`.
- `extractTitleLocation(title, cc)` recovers canonical MY states/cities or SG regions/planning areas from a job title without turning non-place role words into cities.
- `extractDescLocation(description, cc)` recovers canonical MY states/cities or SG regions/planning areas from labelled lines, MRT/role prose, opening property headers, and postcodes.
- `reconcileLocation(job)` applies layered location recovery (`classifyLocation` -> `extractTitleLocation` -> `extractDescLocation`) onto a job record and populates `places` / `officePlaces`.
- `enrichJobPlaceFromDesc(job)` populates missing `job.places[cc]` and `job.officePlaces[cc]` fields from `description`.
- `normaliseCountry(raw)` turns `"Malaysia"` / `"MYS"` into `"MY"` and `"Singapore"` / `"SGP"` into `"SG"`.
- `MY_STATES` lists all 16 Malaysian states and federal territories.
- `SG_REGIONS` lists the 5 Singapore regions (`Central`, `East`, `North`, `North-East`, `West`).

## Tests

```bash
npm test
```

The test suite checks 133 Malaysia/Singapore strings, 135 non-MY/SG strings, `Klang Valley` vs `Klang`, compound precedence, title extraction, ISO/postcode parsing, and description office extraction rules.

## License

MIT