/**
 * One location matcher for Malaysia and Singapore.
 *
 * The two old scripts disagreed: Singapore read location, title, bullets and path;
 * Malaysia read only location and title but accepted bare words (`kl`, `pj`, `jb`,
 * `nilai`, `cheng`, `juru`, `sentral`, even `text.includes('my')`), so it missed rows and
 * invented others. Here:
 *
 *  - STRONG signals decide on their own: the country name, its ISO code as a whole
 *    location token ("Penang, MY"), a structured country field from the ATS, or a place
 *    name that exists nowhere else that matters (Petaling Jaya, Tampines).
 *  - WEAK tokens (kl, pj, jb, sg, nilai, juru, cheng, sentral, and place names that
 *    collide with other countries: Georgetown, Butterworth, Taiping, Subang, Queenstown,
 *    Central Region...) never decide alone. They only pick the state/city once a strong
 *    signal or the ATS's own country field has said MY/SG.
 *  - The TITLE is read only when the location says nothing usable ("3 Locations",
 *    "Remote", "APAC"), because a title such as "Singapore Airlines account lead" on a
 *    London posting is not a Singapore job.
 *  - A posting that names another country and no MY/SG place is rejected even when a
 *    weak token appears ("Sentul, Bogor, Indonesia").
 */

const MY = 'MY';
const SG = 'SG';

/* ── Malaysia ─────────────────────────────────────────────────────────────── */

export const MY_STATES = [
  'Johor', 'Kedah', 'Kelantan', 'Kuala Lumpur', 'Labuan', 'Melaka', 'Negeri Sembilan', 'Pahang',
  'Penang', 'Perak', 'Perlis', 'Putrajaya', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu',
];

/** [pattern, state, city?]. Order matters: longer names first. All are STRONG. */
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

/** Weak MY tokens: pick a state once MY is established, never decide on their own. */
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

/* ── Singapore ────────────────────────────────────────────────────────────── */

export const SG_REGIONS = ['Central', 'East', 'North', 'North-East', 'West'];

/** [pattern, region]. STRONG: these names are Singapore's. */
const SG_PLACES = [
  [/\bmarina bay\b|\braffles place\b|\btanjong pagar\b|\bshenton way\b|\bdowntown core\b|\bsuntec\b|\bbugis\b|\bcity hall\b|\bclarke quay\b|\brobinson road\b|\bcecil street\b|\bnovena\b|\btoa payoh\b|\bbukit merah\b|\bharbou?rfront\b|\btelok blangah\b|\bpasir panjang\b|\bkallang\b|\bmapletree business city\b|\bbishan\b|\bbukit timah\b|\btiong bahru\b|\bbeach road\b/, 'Central'],
  // "Science Park" only when no word comes right before it: "Kent Science Park" and "Cambridge
  // Science Park" are UK; "THE ALPHA, SCIENCE PARK ROAD", "SGP - Science Park" are ours.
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

/* ── shared ───────────────────────────────────────────────────────────────── */

const COUNTRY_WORD = {
  [MY]: /\bmalaysia\b|\bmalaysian\b(?=\s+(?:office|entity|branch))/i,
  [SG]: /\bsingapore\b(?!\s+(?:airlines|press|exchange|pools|telecommunications|technologies engineering|power))/i,
};
/** ISO-2/3 code as a standalone location token: "Penang, MY", "SG - Singapore", "(SGP)".
 *  Rejects subdivision collisions followed by a foreign ISO-2 country code ("Ballina, MY, IE", "St. Gallen, SG, CH"). */
const ISO_TOKEN = {
  [MY]: /(?:^|[,;|(/]\s*|\s[-–]\s)(?:MY|MYS)(?!\s*,\s*(?!(?:MY|SG)\b)[A-Z]{2}\b)(?=\s*(?:$|[,;|)/]|\s[-–]\s))/,
  [SG]: /(?:^|[,;|(/]\s*|\s[-–]\s)(?:SG|SGP)(?!\s*,\s*(?!(?:MY|SG)\b)[A-Z]{2}\b)(?=\s*(?:$|[,;|)/]|\s[-–]\s))/,
};

/** Other countries, so "Sentul, Bogor, Indonesia" or "Georgetown, Guyana" is not ours. */
const OTHER_COUNTRY = /\b(indonesia|thailand|vietnam|viet nam|philippines|india|china|hong kong|taiwan|japan|korea|australia|new zealand|united states|usa|u\.s\.|canada|mexico|brazil|united kingdom|uk|england|ireland|germany|france|spain|italy|netherlands|poland|guyana|cayman|south africa|kuwait|uae|united arab emirates|saudi|qatar|israel|egypt|nigeria|kenya|ghana|uganda|malta|texas|california|washington|virginia|illinois|south georgia|tasmania|cambodia|myanmar|bangladesh|pakistan|sri lanka|bogor|jakarta|switzerland|austria|belgium|sweden|norway|denmark|finland|romania|czech(?:ia| republic)?|hungary|portugal|greece|ukraine|russia|turkey|türkiye|bahrain|oman|jordan|argentina|chile|colombia|peru|segovia|st\.?\s*gallen|bangkok|manila|shanghai|beijing|shenzhen|chengdu|bangalore|bengaluru|gurgaon|pune|chennai|hyderabad|mumbai|tokyo|seoul|taipei|sydney|melbourne|london|paris|dubai|abu dhabi|san francisco|new york|seattle|ho chi minh|hanoi|yangon|songkhla|south carolina)\b/i;

/** Location text that names no place: read the title instead. */
const GENERIC_LOCATION = /^\s*(?:\d+\s+locations?|multiple locations?|various locations?|remote|hybrid|anywhere|global|worldwide|apac|asia(?:[- ]pacific)?|south[- ]?east asia|sea|emea|in[- ]office|on[- ]?site|flexible|tbd|n\/a|-)?\s*$/i;

const MY_STATE_WORDS = /^(?:johor|kedah|kelantan|kuala lumpur|labuan|melaka|malacca|negeri sembilan|negri sembilan|pahang|penang|pulau pinang|p\.?\s*pinang|perak|perlis|putrajaya|sabah|sarawak|selangor|terengganu|wilayah persekutuan(?:\s+(?:kuala lumpur|labuan|putrajaya))?|federal territory(?:\s+of\s+(?:kuala lumpur|labuan|putrajaya))?)$/i;
const GENERIC_PART = /^(?:remote|hybrid|on-?site|in-?office|home[- ]?(?:office|working)|wfh|anywhere|global|worldwide|apac|sea|asia(?:[- ]pacific)?|multiple locations?|various locations?|flexible|hq|city area)$/i;

function firstPlace(table, text) {
  for (const [re, region, city] of table) if (re.test(text)) return { region, city: city ?? null };
  return null;
}

function hasIsoToken(cc, text) {
  const placeTable = cc === MY ? MY_PLACES : SG_PLACES;
  for (const seg of String(text || '').split(/[;|]/)) {
    const s = seg.trim();
    if (!s || !ISO_TOKEN[cc].test(s)) continue;
    if (OTHER_COUNTRY.test(s) && !COUNTRY_WORD[cc].test(s) && !firstPlace(placeTable, s.toLowerCase())) continue;
    return true;
  }
  return false;
}

function cityFromText(segment, state) {
  // The first comma part inside a single MY segment that is not a state, country, foreign place, or generic label.
  const parts = String(segment || '').split(/,| - /).map((s) => s.trim()).filter(Boolean);
  for (const p of parts) {
    const cleaned = p.replace(/\s*\([^)]*\)/g, '').trim();
    if (!cleaned) continue;
    if (/^(malaysia|singapore|my|sg|mys|sgp)$/i.test(cleaned)) continue;
    if (state && cleaned.toLowerCase() === state.toLowerCase()) continue;
    if (MY_STATE_WORDS.test(cleaned) || OTHER_COUNTRY.test(p) || OTHER_COUNTRY.test(cleaned)) continue;
    if (/^[A-Z]{2}$/.test(cleaned) || GENERIC_PART.test(cleaned)) continue;
    // Street addresses ("No 14 & 12", "Lot 5, Jalan ...") are not cities.
    if (/\d/.test(p) || /\b(jalan|lorong|lot|unit|level|floor|block|blok|no\.?|persiaran|lebuh|taman)\b/i.test(p) || p.length > 40) continue;
    return p;
  }
  return null;
}

/**
 * Decide which of MY / SG a posting belongs to.
 *
 * @param {object} input
 * @param {string}   input.location     the ATS's location text (may join several places with "; ")
 * @param {string}   [input.title]
 * @param {string[]} [input.extra]      other place-bearing fields (Workday path, secondary locations)
 * @param {string}   [input.country]    the ATS's structured country (ISO-2 or a name), if any
 * @returns {{ countries: string[], byCountry: Record<string, {state: string|null, city: string|null}>, reason: string } | null}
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

  // 1. The ATS's own country field.
  if (structured === MY || structured === SG) add(structured, 'structured-country');

  // 2. Strong signals in the place text.
  for (const cc of [MY, SG]) {
    if (COUNTRY_WORD[cc].test(placeText)) add(cc, 'country-name');
    else if (hasIsoToken(cc, loc)) add(cc, 'iso-token');
  }
  const myPlace = firstPlace(MY_PLACES, lower);
  if (myPlace) add(MY, 'my-place', myPlace.region, myPlace.city);
  const sgPlace = firstPlace(SG_PLACES, lower);
  if (sgPlace) add(SG, 'sg-place', sgPlace.region, null);

  // 3. Title, only when the place text says nothing usable.
  if (hits.size === 0 && GENERIC_LOCATION.test(loc) && !extra.some((e) => e && !GENERIC_LOCATION.test(e))) {
    const t = String(title || '');
    for (const cc of [MY, SG]) if (COUNTRY_WORD[cc].test(t)) add(cc, 'title-country');
    const tp = firstPlace(MY_PLACES, t.toLowerCase());
    if (tp && !hits.has(MY)) add(MY, 'title-place', tp.region, tp.city);
  }

  // A structured country that is NOT ours wins over a weak or place match in text,
  // unless the text names MY/SG outright (multi-location postings).
  if (structured && structured !== MY && structured !== SG) {
    for (const [cc, h] of [...hits]) if (h.reason !== 'country-name' && h.reason !== 'iso-token') hits.delete(cc);
  }

  // A place-only hit next to another country's name and no MY/SG name is a collision.
  for (const [cc, h] of [...hits]) {
    if ((h.reason === 'my-place' || h.reason === 'sg-place') && OTHER_COUNTRY.test(placeText) && !COUNTRY_WORD[cc].test(placeText)) {
      // "Kuala Lumpur; Jakarta, Indonesia" is still KL: keep only unique, long place names.
      if (!/kuala lumpur|petaling jaya|penang|johor|selangor|cyberjaya|tampines|jurong|changi|one[- ]north|marina bay/i.test(placeText)) hits.delete(cc);
    }
  }

  if (hits.size === 0) return null;

  // 4. Fill state/city, using weak tokens now that the country is known.
  const locSegments = loc.split(/[;|]/).map((s) => s.trim()).filter(Boolean);
  const extraSegments = extra.flatMap((e) => String(e || '').split(/[;|]/)).map((s) => s.trim()).filter(Boolean);
  const allSegments = [...locSegments, ...extraSegments];

  const byCountry = {};
  for (const [cc, h] of hits) {
    let state = h.state;
    let city = h.city;
    if (cc === MY) {
      let matchedSeg = null;
      for (const seg of allSegments) {
        const segLower = seg.toLowerCase();
        const p = firstPlace(MY_PLACES, segLower);
        if (p && (!OTHER_COUNTRY.test(seg) || COUNTRY_WORD[MY].test(seg) || /kuala lumpur|petaling jaya|penang|johor|selangor|cyberjaya/i.test(seg))) {
          state = p.region;
          city = p.city;
          matchedSeg = seg;
          break;
        }
        const segIsMy = COUNTRY_WORD[MY].test(seg) || hasIsoToken(MY, seg) || (structured === MY && !OTHER_COUNTRY.test(seg));
        if (segIsMy) {
          const w = firstPlace(MY_WEAK, seg);
          if (w) {
            state = w.region;
            city = w.city;
            matchedSeg = seg;
            break;
          }
          if (!matchedSeg) matchedSeg = seg;
        }
      }
      if (!state) {
        const p = firstPlace(MY_PLACES, lower) || firstPlace(MY_WEAK, placeText);
        if (p) { state = p.region; city = city ?? p.city; }
      }
      if (!city && state && matchedSeg) city = cityFromText(matchedSeg, state);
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

/** "Malaysia" / "MY" / "MYS" → "MY"; any other country → its ISO-2 or upper name. */
export function normaliseCountry(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const l = s.toLowerCase();
  if (l === 'my' || l === 'mys' || l === 'malaysia') return MY;
  if (l === 'sg' || l === 'sgp' || l === 'singapore') return SG;
  return s.length <= 3 ? s.toUpperCase() : s;
}
