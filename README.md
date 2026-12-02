# my-sg-location

Zero-dependency JavaScript/TypeScript classifier that decides whether a messy job-posting location string belongs to Malaysia (`MY`), Singapore (`SG`), both, or neither, and extracts the Malaysian state/city or Singapore region.

## Why it works the way it does

Naive keyword matching over ATS location strings produces false positives on global feeds. `Georgetown` exists in Guyana and Washington DC, `Butterworth` is in South Africa, `Subang` and `Sentul` are in Indonesia, `Queenstown` is in New Zealand, `Woodlands` is in Texas, and `Science Park` appears across the UK. Short abbreviations (`KL`, `PJ`, `JB`, `SG`) also collide with ordinary text and studio names.

This library splits signals into two tiers:

1. Strong signals decide the country on their own: the country name (`Malaysia`, `Singapore`), standalone ISO-2/ISO-3 codes (`MY`, `MYS`, `SG`, `SGP`), a structured country field from the ATS, or an unambiguous MY/SG place name (`Petaling Jaya`, `Bayan Lepas`, `Tampines`, `one-north`).
2. Weak tokens (`KL`, `PJ`, `JB`, `SG`, `Sentral`, `Nilai`, `George Town`, `Taiping`, `Subang`, `Queenstown`, `Orchard`, `Central Region`) never decide the country alone. They only fill in the state or region once a strong signal has established `MY` or `SG`.

The job `title` is read only when `location` and `extra` carry no concrete place (such as `Remote`, `3 Locations`, or `APAC`), so a London role titled `"Singapore Market Analyst"` is not classified as Singapore.

## Usage

Requires Node.js 20+. Includes TypeScript declarations in `src/index.d.ts`.

```js
import { classifyLocation } from 'my-sg-location';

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

classifyLocation({ location: 'Tampines, Singapore' });
// {
//   countries: ['SG'],
//   byCountry: { SG: { state: 'East', city: 'Singapore' } },
//   reason: 'country-name,sg-place'
// }

classifyLocation({ location: 'Sentul, Bogor, Indonesia' });
// null
```

Multi-country postings return both codes when both appear:

```js
classifyLocation({ location: 'Kuala Lumpur (Malaysia); Singapore' });
// {
//   countries: ['MY', 'SG'],
//   byCountry: {
//     MY: { state: 'Kuala Lumpur', city: 'Kuala Lumpur' },
//     SG: { state: null, city: 'Singapore' }
//   },
//   reason: 'country-name,country-name,my-place'
// }
```

## API

### `classifyLocation(input)`

| Field | Type | Purpose |
|---|---|---|
| `location` | `string` | Primary location string from the ATS or job board |
| `title` | `string` | Optional job title, read only when `location` and `extra` are generic |
| `extra` | `string[]` | Optional secondary location strings or URL path segments |
| `country` | `string` | Optional structured country field (ISO-2, ISO-3, or country name) |

Returns `{ countries, byCountry, reason }` or `null` when the posting is neither `MY` nor `SG`.

### Other exports

- `normaliseCountry(raw)`: converts `"Malaysia"`, `"MY"`, `"MYS"` to `"MY"`, `"Singapore"`, `"SG"`, `"SGP"` to `"SG"`, and trims other values.
- `MY_STATES`: the 16 Malaysian states and federal territories.
- `SG_REGIONS`: the 5 Singapore URA planning regions (`Central`, `East`, `North`, `North-East`, `West`).

## Testing

The regression fixture in `test/fixtures/locations.json` contains 124 positive MY/SG strings and 119 negative international/collision strings.

```bash
npm test
```

## License

MIT
