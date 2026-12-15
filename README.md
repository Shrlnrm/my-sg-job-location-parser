# my-sg-job-location-parser

[![License: MIT](https://img.shields.io/badge/License-MIT-green)](./LICENSE)
[![CI](https://github.com/Shrlnrm/my-sg-job-location-parser/actions/workflows/ci.yml/badge.svg)](https://github.com/Shrlnrm/my-sg-job-location-parser/actions/workflows/ci.yml)
![JavaScript ESM](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black)
![TypeScript Types](https://img.shields.io/badge/TypeScript-Types-3178C6?logo=typescript&logoColor=white)
[![Node >=20](https://img.shields.io/badge/Node-%E2%89%A520-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen)

A small JavaScript library that takes a messy location string from a job post (like `"MYS - Petaling Jaya Plant"` or `"Remote, Australia; Remote, Singapore"`) and tells you if the job is in Malaysia (`MY`), Singapore (`SG`), both, or neither. It also extracts the Malaysian state/city or Singapore region when possible.

## Why

Job boards and company career sites write locations in all kinds of inconsistent formats. Simple keyword checks break fast on global job feeds:

- `Georgetown` is in Guyana and Washington DC, not just Penang.
- `Subang` and `Sentul` exist in Indonesia, `Queenstown` is in New Zealand, `Woodlands` is in Texas, and `Science Park` is in the UK.
- Short names like `KL`, `PJ`, `JB`, and `SG` show up inside random words, company names, or overseas studio names.
- Sometimes the location field just says `"Remote"` or `"3 Locations"` and the actual country is only in the job title, while other times a London job has `"Singapore"` in the title (`"Singapore Market Analyst"`).

This library handles those cases by only trusting clear country/place names to decide `MY` or `SG`, and only using short/ambiguous names (`KL`, `PJ`, `Subang`, `Orchard`, etc.) to pick the state or region once the country is already known.

## How to use

Requires Node.js 20 or newer. No external packages needed. TypeScript types are included.

```js
import { classifyLocation } from './src/index.mjs';

classifyLocation({ location: 'Bayan Lepas, Penang, Malaysia' });
// {
//   countries: ['MY'],
//   byCountry: { MY: { state: 'Penang', city: 'Bayan Lepas' } },
//   reason: 'country-name,my-place'
// }

classifyLocation({ location: 'PJ, Malaysia' });
// {
//   countries: ['MY'],
//   byCountry: { MY: { state: 'Selangor', city: 'Petaling Jaya' } },
//   reason: 'country-name'
// }

classifyLocation({ location: 'Sentul, Bogor, Indonesia' });
// null
```

You can also pass `title`, `extra` (other location fields), and `country` (if the job board gave a separate country code):

```js
classifyLocation({
  location: 'Remote',
  title: 'Customer Success Manager, Singapore',
});
// { countries: ['SG'], byCountry: { SG: { state: null, city: 'Singapore' } }, reason: 'title-country' }
```

### Exports

- `classifyLocation({ location, title, extra, country })` returns `{ countries, byCountry, reason }` or `null`.
- `normaliseCountry(raw)` turns `"Malaysia"` / `"MYS"` into `"MY"` and `"Singapore"` / `"SGP"` into `"SG"`.
- `MY_STATES` lists all 16 Malaysian states and federal territories.
- `SG_REGIONS` lists the 5 Singapore regions (`Central`, `East`, `North`, `North-East`, `West`).

## Tests

```bash
npm test
```

The test file (`test/fixtures/locations.json`) checks 126 Malaysia/Singapore strings and 122 non-MY/SG strings.

## License

MIT
