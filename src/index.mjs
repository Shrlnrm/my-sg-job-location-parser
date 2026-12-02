// Malaysia and Singapore location classifier for messy ATS and job-board strings.
// Strong signals (country name, ISO token, structured country, unique place names) decide country;
// weak tokens (KL, PJ, JB, SG, colliding town names) only pick state or region once country is known.

const MY = 'MY';
const SG = 'SG';

export const MY_STATES = [
  'Johor', 'Kedah', 'Kelantan', 'Kuala Lumpur', 'Labuan', 'Melaka', 'Negeri Sembilan', 'Pahang',
  'Penang', 'Perak', 'Perlis', 'Putrajaya', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu',
];

// [pattern, state, city?]. Longer and more specific place patterns must stay first.
const MY_PLACES = [
  [/\bkuala lumpur\b|\bwilayah persekutuan\b|\bfederal territory\b(?! of (?:labuan|putrajaya))|\bkl sentral\b|\bkuala lumpur city cent(?:re|er)\b|\bklcc\b/, 'Kuala Lumpur', 'Kuala Lumpur'],
  [/\bbangsar(?: south)?\b|\bmont kiara\b|\bbukit jalil\b|\bcheras\b|\bkepong\b|\bmid valley\b|\bbukit bintang\b|\bsri hartamas\b|\bdesa park(?:city)?\b|\bsetapak\b|\bwangsa maju\b|\btitiwangsa\b|\bjalan ampang\b|\bmenara\s+\w+\s+kuala\b/, 'Kuala Lumpur', 'Kuala Lumpur'],
  [/\bpetaling jaya\b|\bdamansara\b|\bbandar utama\b|\bara damansara\b|\bkelana jaya\b|\bsunway\b|\bbandar sunway\b/, 'Selangor', 'Petaling Jaya'],
  [/\bshah alam\b|\bsetia alam\b|\bkota kemuning\b|\bglenmarie\b/, 'Selangor', 'Shah Alam'],
  [/\bsubang jaya\b|\bus?j\s?\d+\b(?=.*\bsubang\b)/, 'Selangor', 'Subang Jaya'],
  [/\bcyberjaya\b/, 'Selangor', 'Cyberjaya'],
  [/\bputrajaya\b/, 'Putrajaya', 'Putrajaya'],
  [/\bpuchong\b/, 'Selangor', 'Puchong'],
  [/\bport klang\b|\bpelabuhan klang\b|\bpulau indah\b|\bklang\b/, 'Selangor', 'Klang'],
  [/\bkajang\b|\bsemenyih\b|\bbangi\b|\bbandar baru bangi\b/, 'Selangor', 'Kajang'],
  [/\bseri kembangan\b|\bserdang\b/, 'Selangor', 'Seri Kembangan'],
  [/\bampang\b|\bselayang\b|\bgombak\b|\brawang\b|\bsepang\b|\bklia\b|\bsungai buloh\b|\bbatu caves\b|\bhulu selangor\b|\bkuala selangor\b|\bdengkil\b|\bsalak tinggi\b|\bteluk panglima garang\b/, 'Selangor', null],
  [/\bselangor\b/, 'Selangor', null],
  [/\bbayan lepas\b|\bbatu kawan\b|\bbukit mertajam\b|\bseberang (?:perai|jaya)\b|\bperai\b|\bprai\b|\bsimpang ampat\b|\bbatu maung\b|\bjelutong\b|\bgelugor\b/, 'Penang', null],
  [/\bpenang\b|\bpulau pinang\b|\bp\.? pinang\b/, 'Penang', null],
  [/\bjohor bahru\b|\bjohor baru\b|\biskandar puteri\b|\bnusajaya\b|\bpasir gudang\b|\bsenai\b|\bkulai\b|\bskudai\b|\btebrau\b|\bmasai\b|\bpengerang\b/, 'Johor', 'Johor Bahru'],
  [/\bbatu pahat\b|\bmuar\b|\bkluang\b|\bsegamat\b|\bkota tinggi\b|\bpontian\b/, 'Johor', null],
  [/\bjohor\b/, 'Johor', null],
  [/\bmelaka\b|\bmalacca\b|\bayer keroh\b|\balor gajah\b/, 'Melaka', 'Melaka'],
  [/\bseremban\b|\bport dickson\b|\bnegeri sembilan\b|\bnegri sembilan\b|\benstek\b/, 'Negeri Sembilan', null],
  [/\bipoh\b|\bteluk intan\b|\blumut\b|\bmanjung\b|\bkampar\b|\btanjung malim\b|\bsitiawan\b/, 'Perak', null],
  [/\bperak\b/, 'Perak', null],
  [/\bkuantan\b|\bgebeng\b|\bbentong\b|\bgenting highlands\b|\btemerloh\b|\bpahang\b/, 'Pahang', null],
  [/\bkota bharu\b|\bkelantan\b/, 'Kelantan', null],
  [/\bkuala terengganu\b|\bkemaman\b|\bkerteh\b|\bterengganu\b/, 'Terengganu', null],
  [/\balor setar\b|\balor star\b|\bsungai petani\b|\bkulim\b|\blangkawi\b|\bkedah\b/, 'Kedah', null],
  [/\bkangar\b|\bperlis\b/, 'Perlis', null],
  [/\bkota kinabalu\b|\bsandakan\b|\btawau\b|\blahad datu\b|\bsabah\b(?!\s+al\b)/, 'Sabah', null],
  [/\bkuching\b|\bmiri\b|\bbintulu\b|\bsibu\b|\bsamarahan\b|\bsarawak\b/, 'Sarawak', null],
  [/\blabuan\b/, 'Labuan', 'Labuan'],
];

// Ambiguous abbreviations and town names that collide with other countries (Georgetown, Taiping, Subang, Sentul).
const MY_WEAK = [
  [/\bkl\b/i, 'Kuala Lumpur', 'Kuala Lumpur'],
  [/\bpj\b/i, 'Selangor', 'Petaling Jaya'],
  [/\bjb\b/i, 'Johor', 'Johor Bahru'],
  [/\bsentral\b|\bsentul\b/i, 'Kuala Lumpur', 'Kuala Lumpur'],
  [/\bsubang\b/i, 'Selangor', 'Subang Jaya'],
  [/\bnilai\b/i, 'Negeri Sembilan', 'Nilai'],
  [/\bjuru\b/i, 'Penang', null],
  [/\bgeorge ?town\b|\bbutterworth\b/i, 'Penang', null],
  [/\btaiping\b/i, 'Perak', 'Taiping'],
  [/\bsabah\b/i, 'Sabah', null],
];

export const SG_REGIONS = ['Central', 'East', 'North', 'North-East', 'West'];

const SG_PLACES = [
  [/\bmarina bay\b|\braffles place\b|\btanjong pagar\b|\bshenton way\b|\bdowntown core\b|\bsuntec\b|\bbugis\b|\bcity hall\b|\bclarke quay\b|\brobinson road\b|\bcecil street\b|\bnovena\b|\btoa payoh\b|\bbukit merah\b|\bharbou?rfront\b|\btelok blangah\b|\bpasir panjang\b|\bkallang\b|\bmapletree business city\b|\bbishan\b|\bbukit timah\b|\btiong bahru\b|\bbeach road\b/, 'Central'],
  // Reject prefixed names such as "Kent Science Park" or "Cambridge Science Park" in the UK.
  [/\bone[- ]north\b|\bbuona vista\b|\bjurong\b|\btuas\b|\bclementi\b|(?<![a-z] )\bscience park\b|\bkent ridge\b|\bboon lay\b|\bpioneer\b(?=.*singapore)|\bbukit batok\b|\bchoa chu kang\b|\bbukit panjang\b|\bfusionopolis\b|\bbiopolis\b/, 'West'],
  [/\bchangi\b|\btampines\b|\bbedok\b|\bpasir ris\b|\bpaya lebar\b|\beunos\b|\bsimei\b|\bloyang\b|\bubi\b|\bkaki bukit\b|\btai seng\b/, 'East'],
  [/\bwoodlands\b(?!,?\s*(?:ca|tx|texas|california|wa))|\byishun\b|\bsembawang\b|\bseletar\b|\bmandai\b|\bkranji\b/, 'North'],
  [/\bang mo kio\b|\bsengkang\b|\bpunggol\b|\bhougang\b|\bserangoon\b/, 'North-East'],
];

const SG_WEAK = [
  [/\bsg\b/i, null],
  [/\bcentral region\b|\bcentral singapore\b/i, 'Central'],
  [/\bqueenstown\b|\balexandra\b|\borchard\b|\bdover\b/i, 'Central'],
];

const COUNTRY_WORD = {
  [MY]: /\bmalaysia\b|\bmalaysian\b(?=\s+(?:office|entity|branch))/i,
  // Exclude company names like "Singapore Airlines" so overseas roles for those firms do not match SG.
  [SG]: /\bsingapore\b(?!\s+(?:airlines|press|exchange|pools|telecommunications|technologies engineering|power))/i,
};

// Matches standalone ISO-2/ISO-3 codes ("Penang, MY", "SG - Singapore", "(SGP)").
const ISO_TOKEN = {
  [MY]: /(?:^|[,;|(/]\s*|\s[-–]\s)(?:MY|MYS)(?=\s*(?:$|[,;|)/]|\s[-–]\s))/,
  [SG]: /(?:^|[,;|(/]\s*|\s[-–]\s)(?:SG|SGP)(?=\s*(?:$|[,;|)/]|\s[-–]\s))/,
};

// Foreign countries and US/AU states used to reject colliding place names ("Sentul, Bogor, Indonesia").
const OTHER_COUNTRY = /\b(indonesia|thailand|vietnam|viet nam|philippines|india|china|hong kong|taiwan|japan|korea|australia|new zealand|united states|usa|u\.s\.|canada|mexico|brazil|united kingdom|uk|england|ireland|germany|france|spain|italy|netherlands|poland|guyana|cayman|south africa|kuwait|uae|united arab emirates|saudi|qatar|israel|egypt|nigeria|kenya|ghana|uganda|malta|texas|california|washington|virginia|illinois|south georgia|tasmania|cambodia|myanmar|bangladesh|pakistan|sri lanka|bogor|jakarta)\b/i;

// Location strings with no concrete place; only these fall back to reading the job title.
const GENERIC_LOCATION = /^\s*(?:\d+\s+locations?|multiple locations?|various locations?|remote|hybrid|anywhere|global|worldwide|apac|asia(?:[- ]pacific)?|south[- ]?east asia|sea|emea|in[- ]office|on[- ]?site|flexible|tbd|n\/a|-)?\s*$/i;

function firstPlace(table, text) {
  for (const [re, region, city] of table) if (re.test(text)) return { region, city: city ?? null };
  return null;
}

function cityFromText(text, state) {
  const parts = String(text || '').split(/[,;|]| - /).map((s) => s.trim()).filter(Boolean);
  for (const p of parts) {
    if (/^(malaysia|singapore|my|sg|mys|sgp)$/i.test(p)) continue;
    if (state && p.toLowerCase() === state.toLowerCase()) continue;
    // Skip street addresses ("No 14 & 12", "Lot 5, Jalan ...") rather than returning them as cities.
    if (/\d/.test(p) || /\b(jalan|lorong|lot|unit|level|floor|block|blok|no\.?|persiaran|lebuh|taman)\b/i.test(p) || p.length > 40) continue;
    return p;
  }
  return null;
}

/**
 * Classify whether a job posting belongs to Malaysia (MY), Singapore (SG), both, or neither.
 * Reads `title` only when `location` and `extra` carry no concrete place.
 */
export function classifyLocation({ location = '', title = '', extra = [], country = '' } = {}) {
  const loc = String(location || '');
  const placeText = [loc, ...extra.filter(Boolean)].join(' ; ');
  const lower = placeText.toLowerCase();
  const structured = normaliseCountry(country);

  const hits = new Map();
  const add = (cc, reason, state, city) => {
    if (!hits.has(cc)) hits.set(cc, { reason, state: state ?? null, city: city ?? null });
  };

  if (structured === MY || structured === SG) add(structured, 'structured-country');

  for (const cc of [MY, SG]) {
    if (COUNTRY_WORD[cc].test(placeText)) add(cc, 'country-name');
    else if (ISO_TOKEN[cc].test(loc)) add(cc, 'iso-token');
  }
  const myPlace = firstPlace(MY_PLACES, lower);
  if (myPlace) add(MY, 'my-place', myPlace.region, myPlace.city);
  const sgPlace = firstPlace(SG_PLACES, lower);
  if (sgPlace) add(SG, 'sg-place', sgPlace.region, null);

  if (hits.size === 0 && GENERIC_LOCATION.test(loc) && !extra.some((e) => e && !GENERIC_LOCATION.test(e))) {
    const t = String(title || '');
    for (const cc of [MY, SG]) if (COUNTRY_WORD[cc].test(t)) add(cc, 'title-country');
    const tp = firstPlace(MY_PLACES, t.toLowerCase());
    if (tp && !hits.has(MY)) add(MY, 'title-place', tp.region, tp.city);
  }

  // A foreign structured country overrides place-only matches unless MY or SG is named explicitly.
  if (structured && structured !== MY && structured !== SG) {
    for (const [cc, h] of [...hits]) if (h.reason !== 'country-name' && h.reason !== 'iso-token') hits.delete(cc);
  }

  // Drop colliding place-only hits next to another country unless the place is an unambiguous MY/SG hub.
  for (const [cc, h] of [...hits]) {
    if ((h.reason === 'my-place' || h.reason === 'sg-place') && OTHER_COUNTRY.test(placeText) && !COUNTRY_WORD[cc].test(placeText)) {
      if (!/kuala lumpur|petaling jaya|penang|johor|selangor|cyberjaya|tampines|jurong|changi|one[- ]north|marina bay/i.test(placeText)) hits.delete(cc);
    }
  }

  if (hits.size === 0) return null;

  const byCountry = {};
  for (const [cc, h] of hits) {
    let state = h.state;
    let city = h.city;
    if (cc === MY) {
      if (!state) {
        const p = firstPlace(MY_PLACES, lower) || firstPlace(MY_WEAK, placeText);
        if (p) { state = p.region; city = city ?? p.city; }
      }
      if (!city && state) city = cityFromText(loc, state);
    } else {
      if (!state) {
        const p = firstPlace(SG_PLACES, lower) || firstPlace(SG_WEAK, placeText);
        state = p?.region ?? null;
      }
      city = 'Singapore';
    }
    byCountry[cc] = { state: state ?? null, city: city ?? null };
  }
  return { countries: [...hits.keys()], byCountry, reason: [...hits.values()].map((h) => h.reason).join(',') };
}

/** Normalise country strings ("Malaysia" / "MYS" -> "MY", "Singapore" / "SGP" -> "SG"). */
export function normaliseCountry(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const l = s.toLowerCase();
  if (l === 'my' || l === 'mys' || l === 'malaysia') return MY;
  if (l === 'sg' || l === 'sgp' || l === 'singapore') return SG;
  return s.length <= 3 ? s.toUpperCase() : s;
}
