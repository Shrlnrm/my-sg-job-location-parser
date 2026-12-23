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

/** [pattern, state, city?]. Order matters: longer/compound names BEFORE generic names. All are STRONG. */
const MY_PLACES = [
  // Compound overrides that would otherwise hit the wrong state/town (e.g. Sunway Velocity in KL vs Sunway in PJ).
  [/\bsunway velocity\b|\bjalan genting klang\b|\bgenting klang\b|\bbukit damansara\b|\bdamansara heights\b/, 'Kuala Lumpur', 'Kuala Lumpur'],
  [/\bsunway big box\b|\bmid valley southkey\b|\btoppen\b|\bjbcc\b|\bgalleria kotaraya\b|\beco botanic\b/, 'Johor', 'Johor Bahru'],
  [/\bsunway carnival\b/, 'Penang', 'Seberang Jaya'],
  [/\bksl esplanade\b/, 'Selangor', 'Klang'],
  [/\bioi mall,?\s*senai\b|\bioi mall kulai\b/, 'Johor', 'Kulai'],
  [/\bcheras selatan\b|\bmahkota cheras\b|\bbandar tun hussein onn\b|\btun hussein onn\b/, 'Selangor', 'Kajang'],
  [/\bioi city mall\b|\bpresint\s+\d+\b/, 'Putrajaya', 'Putrajaya'],

  [/\bkuala lumpur\b|\bwilayah persekutuan\b|\bfederal territory\b(?! of (?:labuan|putrajaya))|\bkl sentral\b|\bkuala lumpur city cent(?:re|er)\b|\bklcc\b/, 'Kuala Lumpur', 'Kuala Lumpur'],
  [/\bbangsar(?: south)?\b|\bmont kiara\b|\bbukit jalil\b|\bcheras\b|\bkepong\b|\bmid valley\b|\bbukit bintang\b|\bsri hartamas\b|\bdesa park(?:city)?\b|\bsetapak\b|\bdesa setapak\b|\bwangsa maju\b|\btitiwangsa\b|\bjalan ampang\b|\bmenara\s+\w+\s+kuala\b|\bsri petaling\b|\bsri rampai\b|\bdanau desa\b|\bdesa pandan\b|\bsungai besi\b|\bsg\.?\s*besi\b|\bsetiawangsa\b|\btaman tun dr ismail\b|\bttdi\b|\bkuchai lama\b|\bsegambut\b|\btaman pertama\b|\bmenara ocbc\b|\bwisma lee rubber\b|\ball asia broadcast centre\b|\bbangunan risda\b|\bthe gardens (?:north|south) tower\b/, 'Kuala Lumpur', 'Kuala Lumpur'],
  [/\bpetaling jaya\b|\bdamansara\b|\bkota damansara\b|\bbandar utama\b|\bara damansara\b|\bkelana jaya\b|\bsunway\b|\bbandar sunway\b/, 'Selangor', 'Petaling Jaya'],
  [/\bshah alam\b|\bsetia alam\b|\bsetia city\b|\bkota kemuning\b|\bglenmarie\b|\bseksyen \d+\s+shah alam\b/, 'Selangor', 'Shah Alam'],
  [/\bsubang jaya\b|\bus?j\s?\d+\b(?=.*\bsubang\b)/, 'Selangor', 'Subang Jaya'],
  [/\bcyberjaya\b/, 'Selangor', 'Cyberjaya'],
  [/\bputrajaya\b/, 'Putrajaya', 'Putrajaya'],
  [/\bpuchong\b/, 'Selangor', 'Puchong'],
  [/\bport klang\b|\bpelabuhan klang\b|\bpulau indah\b|\bklang\b(?!\s+valley)/, 'Selangor', 'Klang'],
  [/\bklang valley\b/, 'Selangor', null],
  [/\bbanting\b|\bjenjarom\b|\btel[ou]k panglima garang\b/, 'Selangor', 'Banting'],
  [/\bkajang\b|\bsemenyih\b|\bbangi\b|\bbandar baru bangi\b/, 'Selangor', 'Kajang'],
  [/\bseri kembangan\b|\bserdang\b/, 'Selangor', 'Seri Kembangan'],
  [/\bampang\b|\bselayang\b|\bgombak\b|\brawang\b|\bpuncak alam\b|\beco grandeur\b|\bsepang\b|\bklia\b|\bsungai buloh\b|\bbatu caves\b|\bhulu selangor\b|\bkuala selangor\b|\bdengkil\b|\bsalak tinggi\b/, 'Selangor', null],
  [/\bselangor\b/, 'Selangor', null],
  [/\bbayan lepas\b|\bbandar bayan baru\b|\bbayan baru\b|\bbatu kawan\b|\bbukit mertajam\b|\bseberang (?:perai|jaya)\b|\bperai\b|\bprai\b|\bsimpang ampat\b|\bbatu maung\b|\bjelutong\b|\bgelugor\b|\btanjung tokong\b|\btanjung bungah\b|\bair itam\b|\bsungai ara\b|\bbalik pulau\b|\bnibong tebal\b|\bkepala batas\b/, 'Penang', null],
  [/\bpenang\b|\bpulau pinang\b|\bp\.? pinang\b/, 'Penang', null],
  [/\bjohor bahru\b|\bjohor baru\b|\biskandar puteri\b|\bnusajaya\b|\bpasir gudang\b|\bsenai\b|\bkulai(?:jaya)?\b|\bskudai\b|\btebrau\b|\bmasai\b|\bpengerang\b|\bgelang patah\b|\bulu tiram\b|\bdesa cemerlang\b|\bjohor jaya\b|\b(?:mount|crest) austin\b|\bbukit indah\b|\btaman molek\b|\btaman nusantara\b|\bnusa idaman\b|\bperling\b/, 'Johor', 'Johor Bahru'],
  [/\bbatu pahat\b/, 'Johor', 'Batu Pahat'],
  [/\bmuar\b/, 'Johor', 'Muar'],
  [/\bkluang\b/, 'Johor', 'Kluang'],
  [/\bsegamat\b/, 'Johor', 'Segamat'],
  [/\bdesaru\b|\bkota tinggi\b|\bpontian\b|\byong peng\b|\btangkak\b|\bmersing\b/, 'Johor', null],
  [/\bjohor\b/, 'Johor', null],
  [/\bmelaka\b|\bmalacca\b|\bayer keroh\b|\balor gajah\b|\bjasin\b|\bmasjid tanah\b/, 'Melaka', 'Melaka'],
  [/\bseremban\b|\bsenawang\b/, 'Negeri Sembilan', 'Seremban'],
  [/\bport dickson\b|\bnegeri sembilan\b|\bnegri sembilan\b|\benstek\b/, 'Negeri Sembilan', null],
  [/\bipoh\b/, 'Perak', 'Ipoh'],
  [/\bkamunting\b|\bkuala kangsar\b|\bteluk intan\b|\blumut\b|\bmanjung\b|\bseri manjung\b|\bkampar\b|\btanj[ou]ng malim\b|\bsitiawan\b|\bbatu gajah\b|\bparit buntar\b|\bsungai siput\b/, 'Perak', null],
  [/\bperak\b/, 'Perak', null],
  [/\bkuantan\b/, 'Pahang', 'Kuantan'],
  [/\btemerloh\b|\bmentakab\b/, 'Pahang', 'Temerloh'],
  [/\bgebeng\b|\bbentong\b|\bjerantut\b|\bgenting highlands\b|\bcameron highlands\b|\bkuala rompin\b|\bmuadzam shah\b|\bpahang\b/, 'Pahang', null],
  [/\bkota bharu\b/, 'Kelantan', 'Kota Bharu'],
  [/\btanah merah\b|\bpasir mas\b|\bkuala krai\b|\bgua musang\b|\bkubang kerian\b|\bkelantan\b/, 'Kelantan', null],
  [/\bkuala terengganu\b/, 'Terengganu', 'Kuala Terengganu'],
  [/\bkemaman\b|\bkerteh\b|\bdungun\b|\bterengganu\b/, 'Terengganu', null],
  [/\balor setar\b|\balor star\b/, 'Kedah', 'Alor Setar'],
  [/\bsungai petani\b/, 'Kedah', 'Sungai Petani'],
  [/\bkulim\b/, 'Kedah', 'Kulim'],
  [/\blangkawi\b|\bpekan kuah\b/, 'Kedah', 'Langkawi'],
  [/\bkedah\b/, 'Kedah', null],
  [/\bkangar\b/, 'Perlis', 'Kangar'],
  [/\bperlis\b/, 'Perlis', null],
  [/\bkota kinabalu\b/, 'Sabah', 'Kota Kinabalu'],
  [/\bsandakan\b/, 'Sabah', 'Sandakan'],
  [/\btawau\b/, 'Sabah', 'Tawau'],
  [/\blahad datu\b|\bkeningau\b|\bsabah\b(?!\s+al\b)/, 'Sabah', null],
  [/\bkuching\b/, 'Sarawak', 'Kuching'],
  [/\bmiri\b/, 'Sarawak', 'Miri'],
  [/\bbintulu\b/, 'Sarawak', 'Bintulu'],
  [/\bsibu\b/, 'Sarawak', 'Sibu'],
  [/\bsamarahan\b|\bsarawak\b/, 'Sarawak', null],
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

/**
 * Country-scoped MY districts, towers, malls, and named streets:
 * ONLY evaluated once country MY is established (never decides country alone).
 */
const MY_LANDMARKS = [
  [/\bhong leong tower\b|\bmenara ocbc\b|\bwisma lee rubber\b|\bmenara ge2\b|\bmenara great eastern\b|\ball asia broadcast centre\b|\bthe gardens (?:north|south) tower\b|\bthe intermark\b|\bintegra tower\b|\bmenara uem\b|\bmenara hap seng\b|\bmenara prestige\b|\bq sentral\b|\bkl trillion\b|\bmenara technip\b|\bmenara generali\b|\bwisma sdb\b|\bwisma selangor dredging\b|\bwisma capital a\b|\bbangunan risda\b|\bwisma star travel\b|\bjalan raja abdullah\b|\bavenue k\b|\bsuria klcc\b|\b118 mall\b|\bmerdeka 118\b|\blot 10\b|\balpha angle\b|\baeon au2\b|\bplaza crystalville\b|\bkl festival city\b|\bkipmall setapak\b|\bwisma hb\b|\bpavilion (?:kl|kuala lumpur|bukit jalil|damansara)\b|\bmytown\b|\bnu sentral\b|\bkl eco city\b|\btrx\b|\btun razak exchange\b|\bbangsar south\b/i, 'Kuala Lumpur', 'Kuala Lumpur', null],
  [/\bkelana centre point\b|\bjalan othman\b|\b1 utama\b|\bsunway pyramid\b|\bparadigm mall\b|\bpersada plus\b|\bmenara dana 13\b|\bioi mall damansara\b|\btropicana indah\b/i, 'Selangor', 'Petaling Jaya', null],
  [/\bjalan kolam ayer lama\b|\bampang point\b/i, 'Selangor', 'Ampang', null],
  [/\bsetia city mall\b|\bsetia city\b/i, 'Selangor', 'Shah Alam', null],
  [/\bioi mall\b|\bpuchong\b/i, 'Selangor', 'Puchong', null],
  [/\bolive hill\b/i, 'Selangor', 'Seri Kembangan', null],
  [/\bksl esplanade\b|\bbandar botanic\b|\bbukit tinggi\b/i, 'Selangor', 'Klang', null],
  [/\bjalan diplomatik\b/i, 'Putrajaya', 'Putrajaya', null],
  [/\bjalan haji manan\b/i, 'Johor', 'Kluang', 'Jalan Haji Manan'],
  [/\bjalan al-?bakri\b/i, 'Johor', 'Muar', 'Jalan Al-Bakri'],
  [/\btaman ponderosa\b|\bksl city\b|\bksl 2\b|\bksl\b|\bcity square\b|\bplaza pelangi\b|\banjung iskandar\b|\bhorizon mall\b|\baeon tebrau\b|\b(?:aeon|tesco|lotus) bukit indah\b/i, 'Johor', 'Johor Bahru', null],
  [/\bjohore? premium outlets\b|\bthe commune\b|\bioi mall,?\s*senai\b/i, 'Johor', 'Kulai', null],
  [/\blebuh bishop\b|\bprangin mall\b|\bgurney paragon\b|\bgurney plaza\b|\bqueensbay mall\b|\bprima tanjung\b/i, 'Penang', 'George Town', null],
  [/\bauto city\b|\bbertam\b/i, 'Penang', null, null],
  [/\baman central\b|\blot[ou]s stargate\b/i, 'Kedah', 'Alor Setar', null],
  [/\blagenda heights\b|\bsp selatan\b/i, 'Kedah', 'Sungai Petani', null],
  [/\bserai wangi mall\b|\bserai wangi\b/i, 'Kedah', 'Kulim', null],
  [/\bcenang\b/i, 'Kedah', 'Langkawi', null],
  [/\beast coast mall\b|\bkuantan parade\b|\bkuantan city mall\b|\bkotasas\b/i, 'Pahang', 'Kuantan', null],
  [/\btemerloh mall\b/i, 'Pahang', 'Temerloh', null],
  [/\bbera\b|\bpekan\b(?!\s+(?:kuah|sentral)\b)|\btriang\b|\braub\b|\bkuala lipis\b/i, 'Pahang', null, null],
  [/\bmydin meru\b|\btambun\b/i, 'Perak', 'Ipoh', null],
  [/\bbidor\b/i, 'Perak', 'Bidor', null],
  [/\blintas plaza\b/i, 'Sabah', 'Kota Kinabalu', null],
  [/\bkudat\b|\bpapar\b|\btuaran\b|\branau\b|\bsemporna\b|\bbeaufort\b|\bpenampang\b|\bputatan\b|\bkota marudu\b/i, 'Sabah', null, null],
  [/\bfinancial park labuan\b/i, 'Labuan', 'Labuan', null],
  [/\baeon kuching\b/i, 'Sarawak', 'Kuching', null],
  [/\blimbang\b|\bkapit\b|\bsarikei\b|\bsri aman\b|\bmukah\b|\bbetong\b|\bserian\b|\bpadawan\b|\bpetra jaya\b/i, 'Sarawak', null, null],
  [/\brembau\b|\btampin\b|\bbahau\b|\bkuala pilah\b|\bgemas\b/i, 'Negeri Sembilan', null, null],
  [/\bmachang\b|\btumpat\b|\bbachok\b|\bpasir puteh\b/i, 'Kelantan', null, null],
  [/\bbesut\b|\bmarang\b|\bpaka\b|\bchukai\b/i, 'Terengganu', null, null],
  [/\bjitra\b|\bbaling\b|\bpendang\b/i, 'Kedah', null, null],
  [/\bbatu berendam\b|\bcheng\b/i, 'Melaka', null, null],
];

const ISO_3166_2_MY = {
  '01': 'Johor', '02': 'Kedah', '03': 'Kelantan', '04': 'Melaka',
  '05': 'Negeri Sembilan', '06': 'Pahang', '07': 'Penang', '08': 'Perak',
  '09': 'Perlis', '10': 'Selangor', '11': 'Terengganu', '12': 'Sabah',
  '13': 'Sarawak', '14': 'Kuala Lumpur', '15': 'Labuan', '16': 'Putrajaya',
};

function myStateFromIsoCode(text) {
  const s = String(text || '');
  const m = /(?:^|[,;|]\s*)(0[1-9]|1[0-6])\s*(?:[,;|]\s*)?(?:MY|MYS)\b/.exec(s)
    || /(?:^|[,;|\s])(?:MY|MYS)[-\s](0[1-9]|1[0-6])(?=\s*(?:$|[,;|]))/i.exec(s);
  return m ? ISO_3166_2_MY[m[1]] || null : null;
}

function myStateFromPostcode(codeStr) {
  const n = Number(String(codeStr || '').slice(0, 2));
  if (!Number.isInteger(n)) return null;
  if (n >= 1 && n <= 2) return 'Perlis';
  if (n >= 5 && n <= 9) return 'Kedah';
  if (n >= 10 && n <= 14) return 'Penang';
  if (n >= 15 && n <= 18) return 'Kelantan';
  if (n >= 20 && n <= 24) return 'Terengganu';
  if ((n >= 25 && n <= 28) || n === 39) return 'Pahang';
  if (n >= 30 && n <= 36) return 'Perak';
  if ((n >= 40 && n <= 48) || (n >= 63 && n <= 68)) return 'Selangor';
  if (n === 49 || n === 69) return 'Pahang';
  if (n >= 50 && n <= 60) return 'Kuala Lumpur';
  if (n === 62) return 'Putrajaya';
  if (n >= 70 && n <= 73) return 'Negeri Sembilan';
  if (n >= 75 && n <= 78) return 'Melaka';
  if (n >= 79 && n <= 86) return 'Johor';
  if (n === 87) return 'Labuan';
  if (n >= 88 && n <= 91) return 'Sabah';
  if (n >= 93 && n <= 98) return 'Sarawak';
  return null;
}

/* ── Singapore ────────────────────────────────────────────────────────────── */

export const SG_REGIONS = ['Central', 'East', 'North', 'North-East', 'West'];

/** [pattern, region]. STRONG: these names are Singapore's.
 * "City Hall", "Science Park", "Beach Road", "Harbourfront", "Woodlands" and the like are not here: Texas, New
 * Haven, Hsinchu and Toronto have them too, so they place an ad only once Singapore is known (SG_AREA_PLACES). */
const SG_PLACES = [
  [/\bmarina bay\b|\braffles place\b|\btanjong pagar\b|\bshenton way\b|\bdowntown core\b|\bsuntec\b|\bbugis\b|\bclarke qu[ae]y\b|\bnovena\b|\btoa payoh\b|\bbukit merah\b|\btelok blangah\b|\bpasir panjang\b|\bkallang\b|\bmapletree business city\b|\bbishan\b|\bbukit timah\b|\btiong bahru\b/, 'Central'],
  [/\bone[- ]north\b|(?<![a-z] )\bscience park i{1,3}\b|\bbuona vista\b|\bjurong\b|\btuas\b|\bclementi\b|\bkent ridge\b|\bboon lay\b|\bpioneer\b(?=.*singapore)|\bbukit batok\b|\bchoa chu kang\b|\bbukit panjang\b|\bfusionopolis\b|\bbiopolis\b|\btoh guan\b/, 'West'],
  [/\bchangi\b|\bonechangi\b|\bsingapore expo\b|\btampines\b|\bbedok\b|\bpasir ris\b|\bpaya lebar\b|\beunos\b|\bsimei\b|\bloyang\b|\bubi\b|\bkaki bukit\b|\btai seng\b/, 'East'],
  [/\bwoodlands (?:(?:ave(?:nue)?|dr(?:ive)?|st(?:reet)?|industrial park|sector) [a-z]?\d|checkpoint\b)|\byishun\b|\bsembawang\b|\bseletar\b|\bmandai\b|\bkranji\b/, 'North'],
  [/\bang mo kio\b|\bsengkang\b|\bpunggol\b|\bhougang\b|\bserangoon\b/, 'North-East'],
];

/** Canonical [pattern, region, URA planning area] for SG description/office recovery. */
const SG_AREA_PLACES = [
  [/\bmarina bay\b|\braffles place\b|\btanjong pagar\b|\bshenton way\b|\bdowntown core\b|\bsuntec\b|\bcity hall\b|\bclarke qu[ae]y\b|\bboat quay\b|\brobertson quay\b|\brobinson road\b|\bcecil street\b|\bbeach road\b/, 'Central', 'Downtown Core'],
  [/\borchard\b|\bsomerset\b|\bdhoby ghaut\b/, 'Central', 'Orchard'],
  [/\boutram\b|\bchinatown\b/, 'Central', 'Outram'],
  [/\bnovena\b|\bnewton\b/, 'Central', 'Novena'],
  [/\btoa payoh\b|\bbraddell\b|\bpotong pasir\b|\bwoodleigh\b/, 'Central', 'Toa Payoh'],
  [/\bbishan\b|\bmarymount\b|\bcaldecott\b/, 'Central', 'Bishan'],
  [/\bbukit merah\b|\bredhill\b|\bharbou?rfront\b|\btelok blangah\b|\bmapletree business city\b|\btiong bahru\b/, 'Central', 'Bukit Merah'],
  [/\bbukit timah\b|\bstevens\b|\bfarrer road\b|\bbotanic gardens\b/, 'Central', 'Bukit Timah'],
  [/\btanglin\b|\bholland village\b/, 'Central', 'Tanglin'],
  [/\bmarine parade\b|\bkatong\b|\bsiglap\b|\bbayshore\b|\btanjong rhu\b/, 'Central', 'Marine Parade'],
  [/\bkallang\b|\bbendemeer\b|\bboon keng\b|\blavender\b|\bbugis\b/, 'Central', 'Kallang'],
  [/\brochor\b|\bfarrer park\b|\bjalan besar\b/, 'Central', 'Rochor'],
  [/\bgeylang\b|\baljunied\b|\bmacpherson\b|\beunos\b/, 'Central', 'Geylang'],
  [/\bqueenstown\b|\bcommonwealth\b|\balexandra\b|\bdover\b|\bone[- ]north\b|\bbuona vista\b|\bbouna vista\b|(?:\bsingapore\s+science\s+park\b|(?<![a-z] )\bscience\s+park\b)|\bkent ridge\b|\bfusionopolis\b|\bbiopolis\b|\bpasir panjang\b/, 'Central', 'Queenstown'],
  [/\bjurong east\b|\btoh guan\b|\bjurong island\b|\bjurong pier\b/, 'West', 'Jurong East'],
  [/\bjurong west\b|\bjoo koon\b/, 'West', 'Jurong West'],
  [/\bjurong\b/, 'West', null],
  [/\btuas\b/, 'West', 'Tuas'],
  [/\bclementi\b/, 'West', 'Clementi'],
  [/\bboon lay\b/, 'West', 'Boon Lay'],
  [/\bpioneer\b|\bgul circle\b/, 'West', 'Pioneer'],
  [/\bbukit batok\b|\bhillview\b|\bbukit gombak\b/, 'West', 'Bukit Batok'],
  [/\bchoa chu kang\b|\byew tee\b/, 'West', 'Choa Chu Kang'],
  [/\bbukit panjang\b|\bcashew\b/, 'West', 'Bukit Panjang'],
  [/\bwestern water catchment\b/, 'West', 'Western Water Catchment'],
  [/\bchangi(?: business park)?\b|\bonechangi\b|\bsingapore expo\b|\bexpo\b|\bloyang\b/, 'East', 'Changi'],
  [/\btampines(?:\s+west)?\b|\bsimei\b/, 'East', 'Tampines'],
  [/\bbedok\b|\bkembangan\b|\btanah merah\b|\bubi\b|\bkaki bukit\b/, 'East', 'Bedok'],
  [/\bpaya lebar\b/, 'East', 'Paya Lebar'],
  [/\bpasir ris\b/, 'East', 'Pasir Ris'],
  [/\bwoodlands\b(?!,?\s*(?:ca|tx|texas|california|wa))|\bmarsiling\b|\bwoodgrove\b|\badmiralty\b/, 'North', 'Woodlands'],
  [/\byishun\b|\bkhatib\b/, 'North', 'Yishun'],
  [/\bsembawang\b|\bcanberra\b/, 'North', 'Sembawang'],
  [/\bmandai\b/, 'North', 'Mandai'],
  [/\bkranji\b|\bsungei kadut\b/, 'North', 'Sungei Kadut'],
  [/\bseletar\b/, 'North-East', 'Seletar'],
  [/\bang mo kio\b|\blentor\b|\btagore\b|\byio chu kang\b/, 'North-East', 'Ang Mo Kio'],
  [/\bsengkang\b/, 'North-East', 'Sengkang'],
  [/\bpunggol\b/, 'North-East', 'Punggol'],
  [/\bhougang\b|\bkovan\b|\bbuangkok\b|\btai seng\b|\bdefu\b/, 'North-East', 'Hougang'],
  [/\bserangoon\b|\blorong chuan\b/, 'North-East', 'Serangoon'],
];

/**
 * Country-scoped SG campuses, fabs, hospitals, towers, and malls:
 * ONLY evaluated once country SG is established.
 */
const SG_LANDMARKS = [
  [/\bntu(?: main campus)?\b|\bnanyang technological university\b/i, 'West', 'Western Water Catchment', 'NTU Main Campus'],
  [/\bfab\s*10[a-z/]*\b/i, 'North', 'Woodlands', 'Fab 10'],
  [/\bmsb\b/i, 'Central', 'Kallang', null],
  [/\b3\s*c?h?urch\s*st(?:reet)?\b|\bchurch\s+st(?:reet)?\b|\bmas\s+building\b|\bmbfc\b|\basia square\b|\bcapital tower\b|\bcapitaspring\b|\bcapitagreen\b|\bone raffles (?:quay|place)\b|\brepublic plaza\b|\buob plaza\b|\bocbc centre\b|\braffles city\b|\bfunan\b|\bbugis junction\b|\bsmu\b|\bsingapore management university\b|\braffles hospital\b|\bone marina boulevard\b|\bmarina one\b|\bone temasek avenue\b|\bcentennial tower\b|\bguoco midtown\b|\bodeon 331\b|\bge centre\b|\bmanulife tower\b|\bmarket street\b/i, 'Central', 'Downtown Core', null],
  [/\bsingapore general hospital\b|\bsgh\b/i, 'Central', 'Outram', 'Singapore General Hospital'],
  [/\bkk women\b|\bkkh\b/i, 'Central', 'Kallang', 'KKH'],
  [/\bchangi general hospital\b|\bcgh\b|\bsutd\b/i, 'East', 'Tampines', null],
  [/\btan tock seng\b|\bttsh\b/i, 'Central', 'Novena', 'Tan Tock Seng Hospital'],
  [/\bunited square\b/i, 'Central', 'Novena', null],
  [/\bnational university of singapore\b|\bnational university hospital\b|\bstar vista\b/i, 'Central', 'Queenstown', null],
  [/\bsengkang general hospital\b|\bskh\b/i, 'North-East', 'Sengkang', 'Sengkang General Hospital'],
  [/\bkhoo teck puat\b|\bktph\b|\bnorthpoint\b/i, 'North', 'Yishun', null],
  [/\bng teng fong\b|\bntfgh\b|\bjem\b|\bwestgate\b/i, 'West', 'Jurong East', null],
  [/\bchestnut drive\b/i, 'West', 'Bukit Panjang', null],
  [/\bwoodlands health\b|\bcauseway point\b/i, 'North', 'Woodlands', null],
  [/\bmount elizabeth\b|\bgleneagles\b|\bion orchard\b|\bngee ann city\b|\bliat towers\b|\bscotts road\b/i, 'Central', 'Orchard', null],
  [/\bvivocity\b|\bresorts world sentosa\b|\bsentosa\b/i, 'Central', 'Bukit Merah', null],
  [/\bpaya lebar quarter\b|\bplq\b/i, 'East', 'Paya Lebar', 'Paya Lebar Quarter'],
  [/\bjewel changi\b|\bchangi airport\b/i, 'East', 'Changi', null],
  [/\bparkway parade\b/i, 'Central', 'Marine Parade', null],
];

const SG_WEAK = [
  [/\bsg\b/i, null],
  [/\bcentral region\b|\bcentral singapore\b/i, 'Central'],
  [/\bqueenstown\b|\balexandra\b|\borchard\b|\bdover\b/i, 'Central'],
];

/** SG bare/CDC regions: ONLY inside explicit `location` segments, `Location:` lines, or framed title markers. */
const SG_BARE_REGION_RES = [
  [/\b(?:north[- ]?east)(?:\s+(?:region|side|sg|singapore))?\b/i, 'North-East'],
  [/\b(?:north[- ]?west|north(?:\s+(?:region|side))?)\b/i, 'North'],
  [/\b(?:south[- ]?west|west(?:\s+(?:region|side))?)\b/i, 'West'],
  [/\b(?:south[- ]?east|east(?:\s+(?:region|side))?)\b/i, 'East'],
  [/\b(?:central business district|cbd|central(?:\s+(?:region|side))?|city hall|town)\b/i, 'Central'],
];

/** Empirically verified 2-digit postal sector -> [region, URA area (when purity >= 75%)]. */
const SG_POSTAL_SECTORS = {
  '01': ['Central', 'Downtown Core'], '02': ['Central', 'Downtown Core'], '03': ['Central', 'Downtown Core'],
  '04': ['Central', 'Downtown Core'], '05': ['Central', null], '06': ['Central', 'Downtown Core'],
  '07': ['Central', 'Downtown Core'], '08': ['Central', null], '09': ['Central', 'Bukit Merah'],
  '10': ['Central', 'Bukit Merah'], '11': ['West', 'Queenstown'], '12': ['West', 'Clementi'],
  '13': ['West', 'Queenstown'], '14': ['Central', 'Queenstown'], '15': ['Central', 'Bukit Merah'],
  '16': ['Central', null], '17': ['Central', 'Downtown Core'], '18': ['Central', null],
  '19': ['Central', 'Downtown Core'], '20': ['Central', null], '21': ['Central', null],
  '22': ['Central', 'Orchard'], '23': ['Central', 'Orchard'], '24': ['Central', null],
  '25': ['Central', 'Tanglin'], '26': ['Central', 'Bukit Timah'], '27': ['Central', null],
  '28': ['Central', 'Bukit Timah'], '29': ['Central', 'Toa Payoh'], '30': ['Central', 'Novena'],
  '31': ['Central', 'Toa Payoh'], '32': ['Central', null], '33': ['Central', 'Kallang'],
  '34': ['Central', 'Geylang'], '35': ['Central', 'Toa Payoh'], '36': ['Central', 'Toa Payoh'],
  '37': ['Central', 'Geylang'], '38': ['Central', 'Geylang'], '39': ['Central', null],
  '40': ['Central', 'Geylang'], '41': ['Central', 'Bedok'], '42': ['Central', null],
  '43': ['Central', null], '44': ['Central', 'Marine Parade'], '45': ['Central', 'Bedok'],
  '46': ['East', 'Bedok'], '47': ['East', 'Bedok'], '48': ['East', 'Tampines'],
  '49': ['East', 'Changi'], '50': ['East', 'Pasir Ris'], '51': ['East', 'Pasir Ris'],
  '52': ['East', 'Tampines'], '53': ['North-East', 'Hougang'], '54': ['North-East', null],
  '55': ['North-East', 'Serangoon'], '56': ['Central', null], '57': ['Central', 'Bishan'],
  '58': ['West', 'Bukit Timah'], '59': ['West', null], '60': ['West', 'Jurong East'],
  '61': ['West', null], '62': ['West', null], '63': ['West', 'Tuas'],
  '64': ['West', 'Jurong West'], '65': ['West', 'Bukit Batok'], '66': ['West', 'Bukit Batok'],
  '67': ['West', 'Bukit Panjang'], '68': ['West', 'Choa Chu Kang'], '69': ['West', 'Western Water Catchment'],
  '70': ['West', 'Western Water Catchment'], '71': ['West', 'Lim Chu Kang'], '72': ['North', 'Sungei Kadut'],
  '73': ['North', null], '75': ['North', null], '76': ['North', 'Yishun'],
  '77': ['North', 'Yishun'], '78': ['North', 'Ang Mo Kio'], '79': ['North-East', null],
  '80': ['North-East', 'Serangoon'], '81': ['East', 'Changi'], '82': ['North-East', 'Punggol'],
};

function sgPlaceFromPostcode(text, { requirePrefix = false } = {}) {
  const s = String(text || '');
  const m = requirePrefix
    ? /\b(?:singapore|s)\s*\(?\s*([0-8]\d)\d{4}\s*\)?/i.exec(s)
    : /(?:(?:singapore|s)\s*\(?\s*|\b)([0-8]\d)\d{4}\b/i.exec(s);
  if (!m) return null;
  const hit = SG_POSTAL_SECTORS[m[1]];
  return hit ? { state: hit[0], area: hit[1] } : null;
}

function sgBareRegion(text) {
  const s = String(text || '');
  if (!s || OTHER_COUNTRY.test(s)) return null;
  if (/\b(?:central asia|east asia|south[- ]?east asia|north america|north asia|east coast|north macedonia|north korea|south korea|south africa|east timor|west africa|west virginia|north carolina|south carolina|north dakota|south dakota|west bengal|eastern europe|western australia)\b/i.test(s)) return null;
  for (const [re, region] of SG_BARE_REGION_RES) if (re.test(s)) return region;
  return null;
}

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
const GENERIC_PART = /^(?:remote|hybrid|on-?site|in-?office|home[- ]?(?:office|working)|wfh|anywhere|global|worldwide|apac|sea|asia(?:[- ]pacific)?|multiple locations?|various locations?|flexible|hq|city area|klang valley)$/i;
const FAKE_CITY_RE = /\b(?:tower|menara|wisma|bangunan|building|plaza|mall|hub|cent(?:re|er)|campus|fab|office|branch|hospital|hotel|resort|outlet|store|point|square|avenue|exchange|city area|region|district|singapore)\b|^[A-Z]{2,4}-/i;

/** "SGP-Robinson Road", "MYS Kuala Lumpur": the ISO-3 code in front of a place. */
const ISO_PREFIX = { [MY]: /^MYS[\s-]+[A-Za-z0-9]/, [SG]: /^SGP[\s-]+[A-Za-z0-9]/ };

/** Names both countries have (Tanah Merah is in Kelantan and in Singapore, Penang Road is in Orchard). */
const SHARED_NAMES = {
  [MY]: /\btanah merah\b|\b(?:bukit )?gombak\b|\b(?:penang|malacca|kelantan|perak|pahang|kedah|perlis|selangor|johore?|ipoh|klang|muar) (?:road|rd|lane|street|st|court|centre)\b/g,
  [SG]: /\bkaki bukit\b|\bpasir panjang\b|\bbukit merah\b/g,
};

function firstPlace(table, text) {
  for (const [re, region, city] of table) if (re.test(text)) return { region, city: city ?? null };
  return null;
}

function hasIsoToken(cc, text) {
  const placeTable = cc === MY ? MY_PLACES : SG_PLACES;
  for (const seg of String(text || '').split(/[;|]/)) {
    const s = seg.trim();
    if (!s || !(ISO_TOKEN[cc].test(s) || ISO_PREFIX[cc].test(s))) continue;
    if (OTHER_COUNTRY.test(s) && !COUNTRY_WORD[cc].test(s) && !firstPlace(placeTable, s.toLowerCase())) continue;
    return true;
  }
  return false;
}

/** The first strong place of `cc` in `text`. A shared name is the other country's when only that one is named. */
function strongPlace(cc, text, structured) {
  const other = cc === MY ? SG : MY;
  const named = (c) => structured === c || COUNTRY_WORD[c].test(text) || hasIsoToken(c, text);
  const lower = text.toLowerCase();
  return firstPlace(cc === MY ? MY_PLACES : SG_PLACES, named(other) && !named(cc) ? lower.replace(SHARED_NAMES[cc], ' ') : lower);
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
    if (/^[A-Z]{2}$/.test(cleaned) || GENERIC_PART.test(cleaned) || FAKE_CITY_RE.test(cleaned) || FAKE_CITY_RE.test(p)) continue;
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
  const loc = String(location || '').replace(/_/g, ' ');
  const placeText = [loc, ...extra.filter(Boolean).map((e) => String(e).replace(/_/g, ' '))].join(' ; ');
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
  const myPlace = strongPlace(MY, placeText, structured);
  if (myPlace) add(MY, 'my-place', myPlace.region, myPlace.city);
  const sgPlace = strongPlace(SG, placeText, structured);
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
    let area = null;
    if (cc === MY) {
      let matchedSeg = null;
      for (const seg of allSegments) {
        const segLower = seg.toLowerCase();
        const p = strongPlace(MY, seg, structured);
        if (p && (!OTHER_COUNTRY.test(seg) || COUNTRY_WORD[MY].test(seg) || /kuala lumpur|petaling jaya|penang|johor|selangor|cyberjaya/i.test(seg))) {
          state = p.region;
          city = p.city;
          matchedSeg = seg;
          break;
        }
        const segIsMy = COUNTRY_WORD[MY].test(seg) || hasIsoToken(MY, seg) || (structured === MY && !OTHER_COUNTRY.test(seg));
        if (segIsMy) {
          const w = firstPlace(MY_WEAK, seg) || firstPlace(MY_LANDMARKS, segLower);
          if (w) {
            state = w.region;
            city = w.city;
            matchedSeg = seg;
            break;
          }
          const isoState = myStateFromIsoCode(seg);
          if (isoState) {
            state = isoState;
            matchedSeg = seg;
            break;
          }
          if (!matchedSeg) matchedSeg = seg;
        }
      }
      if (!state) {
        const lm = firstPlace(MY_LANDMARKS, lower);
        const p = firstPlace(MY_PLACES, lower) || firstPlace(MY_WEAK, placeText) || lm;
        if (p) {
          state = p.region;
          city = city ?? p.city;
        } else {
          const isoState = myStateFromIsoCode(placeText);
          if (isoState) state = isoState;
          else {
            const pc = /(?<![A-Za-z0-9-])((?:0[1-9]|[1-9]\d)\d{3})(?![A-Za-z0-9]|-\s*[A-Za-z])/.exec(placeText);
            if (pc) state = myStateFromPostcode(pc[1]);
          }
        }
      }
      if (!city && state && matchedSeg) city = cityFromText(matchedSeg, state);
      byCountry[cc] = { state: state ?? null, city: city ?? null };
    } else {
      const areaHit = firstPlace(SG_AREA_PLACES, lower) || firstPlace(SG_LANDMARKS, lower);
      if (areaHit) {
        state = state || areaHit.region;
        area = areaHit.city ?? null;
      }
      if (!state) {
        const p = firstPlace(SG_PLACES, lower) || firstPlace(SG_WEAK, placeText);
        if (p?.region) state = p.region;
      }
      if (!state) {
        for (const seg of allSegments) {
          if (OTHER_COUNTRY.test(seg) && !COUNTRY_WORD[SG].test(seg)) continue;
          const pc = sgPlaceFromPostcode(seg);
          if (pc) {
            state = pc.state;
            area = area || pc.area;
            break;
          }
          if (!OTHER_COUNTRY.test(seg) && (COUNTRY_WORD[SG].test(seg) || hasIsoToken(SG, seg) || seg.length <= 35)) {
            const bare = sgBareRegion(seg);
            if (bare) {
              state = bare;
              break;
            }
          }
        }
      }
      city = 'Singapore';
      byCountry[cc] = area ? { state: state ?? null, city, area } : { state: state ?? null, city };
    }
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

/* ── Layer 1–3: Title, Description & Unified Location Reconciler ───────────── */

const DESC_LABEL_LOC_RE =
  /^[\s*_#>•\-–—]*(?:📍\s*)?(?:(?:work(?:ing|place)?|office|job|role|hq|headquarters?|branch|site)\s+)?(?:location|lokasi|alamat|address|venue|tempat(?:\s+kerja)?|base|hq|headquarters?|nearest\s+mrt|mrt)\s*[:：\-–]\s*(.+)$/i;
const DESC_PIN_LOC_RE = /^[\s*_#>•\-–—]*📍\s*([^\n]{2,120})$/;
const DESC_ROLE_LOC_RE =
  /\b(?:(?:this\s+(?:role|position|opportunity)\s+is\s+|you(?:'ll|\s+will)\s+be\s+)?(?:based|located|situated|stationed)\s+(?:in|at|out\s+of)|work(?:ing)?\s+(?:from|at|in)\s+our\s+|on[- ]?site\s+at\s+our\s+|(?:our\s+)?(?:hq|headquarters?|office|branch|campus|hub|data\s+cent(?:re|er)|plant|factory|warehouse)\s+(?:is\s+)?(?:located\s+|based\s+)?(?:in|at)\s+)([^\n.;]{2,110})/gi;
const DESC_MRT_RE =
  /(?:near(?:est|by)?|walk(?:ing)?(?:\s+distance)?\s+(?:from|to)|next\s+to|\d+\s*mins?\s+(?:walk\s+)?from)\s+([A-Za-z][A-Za-z\s'-]{2,28})\s+MRT\b/gi;
const DESC_HIRE_LOC_RE =
  /\b(?:join\s+(?:our\s+team|[A-Z][A-Za-z0-9& ]{1,25})\s+in|to\s+work\s+in)\s+(?:at\s+)?([^\n.;]{2,80})/gi;

const DESC_LOC_NOISE_RE =
  /\b(?:travel(?:ling|ing)?\s+(?:to|between|across)|clients?\s+(?:in|across)|customers?\s+(?:in|across)|markets?\s+in|serving\b|expanding\s+(?:to|into)|founded\s+in|born\s+in|across\s+(?:asia|apac|sea|southeast\s+asia|the\s+region)|worldwide|global)\b/i;

const ABROAD_FOR_CC = {
  MY: /\b(?:singapore|indonesia|jakarta|thailand|bangkok|philippines|manila|vietnam|hanoi|ho chi minh|india|china|hong kong|taiwan|japan|korea|australia|uk|london|united states|usa|san francisco|new york|dubai|cambodia|myanmar)\b/i,
  SG: /\b(?:malaysia|kuala lumpur|selangor|penang|johor|indonesia|jakarta|thailand|bangkok|philippines|manila|vietnam|hanoi|ho chi minh|india|china|hong kong|taiwan|japan|korea|australia|uk|london|united states|usa|san francisco|new york|dubai|cambodia|myanmar)\b/i,
};

function scanCanonicalMy(clauseLower, { allowWeak = true, allowLandmarks = true, framedOnlyWeak = false } = {}) {
  const hits = [];
  const claimed = []; // { start, end, hasCity, hit }
  const addHit = (start, end, state, city, label) => {
    const overlappingIdx = claimed.findIndex((c) => start < c.end && end > c.start);
    if (overlappingIdx !== -1) {
      const prev = claimed[overlappingIdx];
      // Allow a wider canonical landmark/district with an explicit city to upgrade an overlapping state-only match (e.g. "aeon kuching" over "kuching").
      if (prev.hasCity || !city || (end - start) <= (prev.end - prev.start)) return false;
      prev.start = start;
      prev.end = end;
      prev.hasCity = true;
      prev.hit.state = state;
      prev.hit.city = city;
      prev.hit.label = label || city || state;
      return true;
    }
    const hit = { state, city: city ?? null, area: null, label: label || city || state };
    claimed.push({ start, end, hasCity: Boolean(city), hit });
    hits.push(hit);
    return true;
  };
  for (const [re, state, city] of MY_PLACES) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
    let m;
    while ((m = g.exec(clauseLower)) !== null) {
      addHit(m.index, m.index + m[0].length, state, city, city || (m[0] === 'klang valley' ? null : state));
    }
  }
  if (allowLandmarks) {
    for (const [re, state, city, explicitLabel] of MY_LANDMARKS) {
      const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
      let m;
      while ((m = g.exec(clauseLower)) !== null) {
        const tok = m[0].toLowerCase();
        if (framedOnlyWeak && /^(?:pekan|nilai|juru|cheng|bau)$/.test(tok)) {
          const prev = m.index > 0 ? clauseLower[m.index - 1] : '';
          if (!/[@(\-,/\[]/.test(prev) && m.index > 0) continue;
        }
        addHit(m.index, m.index + m[0].length, state, city, explicitLabel || m[0].replace(/\b\w/g, (c) => c.toUpperCase()));
      }
    }
  }
  if (allowWeak) {
    for (const [re, state, city] of MY_WEAK) {
      const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
      let m;
      while ((m = g.exec(clauseLower)) !== null) {
        const tok = m[0].toLowerCase();
        if (framedOnlyWeak && /^(?:nilai|juru|sentral|sentul)$/.test(tok)) {
          const prev = m.index > 0 ? clauseLower[m.index - 1] : '';
          if (!/[@(\-,/\[]/.test(prev)) continue;
        }
        addHit(m.index, m.index + m[0].length, state, city, city || state);
      }
    }
  }
  return hits;
}

function scanCanonicalSg(clauseLower, { allowBareRegion = false, framedOnly = false } = {}) {
  const hits = [];
  const claimed = [];
  const addHit = (start, end, state, area, rawTok) => {
    const overlappingIdx = claimed.findIndex((c) => start < c.end && end > c.start);
    const label = area || rawTok;
    if (overlappingIdx !== -1) {
      const prev = claimed[overlappingIdx];
      if (prev.hasArea || !area || (end - start) <= (prev.end - prev.start)) return false;
      prev.start = start;
      prev.end = end;
      prev.hasArea = true;
      prev.hit.state = state;
      prev.hit.area = area;
      prev.hit.label = label;
      return true;
    }
    const hit = { state, city: 'Singapore', area: area ?? null, label };
    claimed.push({ start, end, hasArea: Boolean(area), hit });
    hits.push(hit);
    return true;
  };
  for (const [re, state, area] of SG_AREA_PLACES) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
    let m;
    while ((m = g.exec(clauseLower)) !== null) {
      // Guard "Pioneer" in job titles ("Pioneer Software Engineer") unless followed by MRT/Road or preceded by location punctuation
      if (framedOnly && m[0].toLowerCase() === 'pioneer') {
        const before = m.index > 0 ? clauseLower[m.index - 1] : '';
        const after = clauseLower.slice(m.index + m[0].length, m.index + m[0].length + 12);
        if (!/[@(\-,/\[]/.test(before) && !/^\s*(?:mrt|road|rd|sector|circle|crescent)\b/.test(after)) continue;
      }
      if (framedOnly && m[0].toLowerCase() === 'expo') {
        const after = clauseLower.slice(m.index + m[0].length, m.index + m[0].length + 8);
        const before = clauseLower.slice(Math.max(0, m.index - 12), m.index);
        if (!/\bsingapore\s+$/.test(before) && !/^\s*(?:mrt|hall|sg)\b/.test(after) && !/[@(\-,/\[]$/.test(before.trim())) continue;
      }
      const tok = m[0].replace(/\b\w/g, (c) => c.toUpperCase());
      addHit(m.index, m.index + m[0].length, state, area, area || tok);
    }
  }
  for (const [re, state, area, explicitLabel] of SG_LANDMARKS) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
    let m;
    while ((m = g.exec(clauseLower)) !== null) {
      addHit(m.index, m.index + m[0].length, state, area, explicitLabel || area || m[0].replace(/\b\w/g, (c) => c.toUpperCase()));
    }
  }
  if (allowBareRegion) {
    const bare = sgBareRegion(clauseLower);
    if (bare) hits.push({ state: bare, city: 'Singapore', area: null, label: bare });
  }
  return hits;
}

function matchDescClause(clause, cc, { allowBareRegion = false } = {}) {
  const cleaned = String(clause || '')
    .split(/(?<=[a-z0-9)])\.(?=\s+[A-Z])|\s{2,}|\b(?:salary|gaji|jika|if interested|working hours|waktu kerja|apply|benefit)\b/i)[0]
    .trim();
  if (!cleaned || cleaned.length < 2 || DESC_LOC_NOISE_RE.test(cleaned)) return [];
  const lower = cleaned.toLowerCase();
  if (ABROAD_FOR_CC[cc]?.test(cleaned)) {
    // Allow only if the segment specifically naming our country has a local hit (e.g. "Singapore; Kuala Lumpur").
    const segs = cleaned.split(/[;|]/).map((s) => s.trim()).filter(Boolean);
    if (segs.length <= 1) return [];
    const localOnly = segs.filter((s) => !ABROAD_FOR_CC[cc].test(s) || COUNTRY_WORD[cc].test(s));
    if (localOnly.length === 0) return [];
    const subLower = localOnly.join(' ; ').toLowerCase();
    const hits = cc === MY
      ? scanCanonicalMy(subLower, { allowWeak: true, allowLandmarks: true })
      : scanCanonicalSg(subLower, { allowBareRegion });
    if (hits.length) return hits;
    if (cc === SG) {
      const pc = sgPlaceFromPostcode(subLower);
      if (pc) return [{ state: pc.state, city: 'Singapore', area: pc.area, label: pc.area || pc.state }];
    }
    return [];
  }
  const hits = cc === MY
    ? scanCanonicalMy(lower, { allowWeak: true, allowLandmarks: true })
    : scanCanonicalSg(lower, { allowBareRegion });
  if (hits.length) return hits;
  if (cc === SG) {
    const pc = sgPlaceFromPostcode(lower);
    if (pc) return [{ state: pc.state, city: 'Singapore', area: pc.area, label: pc.area || pc.state }];
  } else if (cc === MY) {
    const m = /\b((?:0[1-9]|[1-9]\d)\d{3})\b/.exec(cleaned);
    if (m) {
      const s = myStateFromPostcode(m[1]);
      if (s) return [{ state: s, city: null, area: null, label: s }];
    }
  }
  return [];
}

/**
 * Layer 1 (title canonical scanner): recovers canonical MY state/city or SG region/area and
 * landmark/street venue from a job title without ever running free-text `cityFromText` on titles.
 */
export function extractTitleLocation(title, cc = MY) {
  const raw = String(title || '').trim();
  if (!raw || (cc !== MY && cc !== SG)) return { primary: null, places: [] };

  // Split multi-branch titles cautiously; ignore clauses naming abroad countries unless paired with local words.
  const normalized = raw.replace(/[@/|]/g, ' , ').replace(/_/g, ' ');
  if (ABROAD_FOR_CC[cc]?.test(normalized) && !COUNTRY_WORD[cc].test(normalized)) {
    const segs = normalized.split(/,| - /).map((s) => s.trim()).filter(Boolean);
    if (segs.length <= 1) return { primary: null, places: [] };
  }
  const lower = normalized.toLowerCase();
  const hits = cc === MY
    ? scanCanonicalMy(lower, { allowWeak: true, allowLandmarks: true, framedOnlyWeak: true })
    : scanCanonicalSg(lower, { allowBareRegion: false, framedOnly: true });

  // Framed SG bare regions in titles: e.g. "(Central)", "- East", "@West", "- North East"
  if (cc === SG && hits.length === 0) {
    const framedRe = /(?:^|[@(\-,/]\s*)(north[- ]?east|north[- ]?west|south[- ]?east|south[- ]?west|central|cbd|east|west|north)(?:\s+(?:region|side|area|sg|branch))?(?=\s*(?:$|[),/\-]))/gi;
    let fm;
    while ((fm = framedRe.exec(raw)) !== null) {
      const bare = sgBareRegion(fm[1]);
      if (bare) hits.push({ state: bare, city: 'Singapore', area: null, label: bare });
    }
  }

  if (hits.length === 0) return { primary: null, places: [] };
  const firstSpecific = hits.find((h) => (cc === MY ? h.city : h.area));
  const first = firstSpecific || hits[0];
  const places = [];
  const seen = new Set();
  for (const h of hits) {
    if (!h.label) continue;
    const k = h.label.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      places.push(h.label);
      if (places.length >= 3) break;
    }
  }
  return {
    primary: { state: first.state ?? null, city: first.city ?? null, area: first.area ?? null },
    places,
  };
}

/**
 * Layer 2 (labelled lines, MRT/role prose, opening property headers & postcodes) extractor.
 * Uses only canonical place tables so arbitrary prose cannot become fake cities.
 *
 * @returns {{ primary: { state: string|null, city: string|null, area: string|null } | null, places: string[] }}
 */
export function extractDescLocation(description, cc = MY) {
  const raw = String(description || '');
  if (!raw || (cc !== MY && cc !== SG)) return { primary: null, places: [] };

  const allHits = [];
  const lines = raw.split('\n');

  // 2a. Labelled lines (`Location:`, `Working Location:`, `📍 ...`, `HQ:`, `Nearest MRT:`)
  for (const line of lines) {
    const lm = DESC_LABEL_LOC_RE.exec(line) || DESC_PIN_LOC_RE.exec(line);
    if (!lm) continue;
    allHits.push(...matchDescClause(lm[1], cc, { allowBareRegion: cc === SG }));
  }

  // 2b. Role-office, MRT proximity & clear opening hire-location clauses
  for (const re of [DESC_ROLE_LOC_RE, DESC_MRT_RE, DESC_HIRE_LOC_RE]) {
    re.lastIndex = 0;
    let cm;
    while ((cm = re.exec(raw)) !== null) {
      allHits.push(...matchDescClause(cm[1], cc, { allowBareRegion: false }));
    }
  }

  // 2c. Opening property/hotel/hospital header lines (first 2 non-empty lines <= 180 chars)
  const headerLines = lines.map((l) => l.trim()).filter(Boolean).slice(0, 2).filter((l) => l.length <= 180);
  for (const hl of headerLines) {
    if (DESC_LOC_NOISE_RE.test(hl) || ABROAD_FOR_CC[cc]?.test(hl)) continue;
    const hlHits = cc === MY
      ? scanCanonicalMy(hl.toLowerCase(), { allowWeak: false, allowLandmarks: true })
      : scanCanonicalSg(hl.toLowerCase(), { allowBareRegion: false, framedOnly: true });
    allHits.push(...hlHits);
  }

  // 2d. Postcode fallback (`Singapore 049483`, `S(609602)`, or delimited MY 5-digit postcode)
  if (allHits.length === 0) {
    if (cc === SG) {
      const pc = sgPlaceFromPostcode(raw, { requirePrefix: true });
      if (pc) allHits.push({ state: pc.state, city: 'Singapore', area: pc.area, label: pc.area || pc.state });
    } else if (cc === MY) {
      const m = /(?:^|[,;\n]\s*|\bmalaysia\s+)(?!(?:rm|myr)\s*)((?:0[1-9]|[1-9]\d)\d{3})(?=\s*(?:[,.;\n]|$|[A-Z][a-z]+))/m.exec(raw);
      if (m) {
        const s = myStateFromPostcode(m[1]);
        if (s) allHits.push({ state: s, city: null, area: null, label: s });
      }
    }
  }

  if (allHits.length === 0) return { primary: null, places: [] };

  // Prefer the first hit that resolves to a specific city/area over a bare state/region
  const firstSpecific = allHits.find((h) => (cc === MY ? h.city : h.area));
  const first = firstSpecific || allHits[0];
  const primary = { state: first.state ?? null, city: first.city ?? null, area: first.area ?? null };

  const places = [];
  const seenPlace = new Set();
  for (const h of allHits) {
    if (!h.label) continue;
    const k = h.label.toLowerCase();
    if (!seenPlace.has(k)) {
      seenPlace.add(k);
      places.push(h.label);
      if (places.length >= 4) break;
    }
  }
  return { primary, places };
}

function mergePlaceAndOffice(job, cc, result) {
  if (!result?.primary && (!result?.places || result.places.length === 0)) return false;
  let updated = false;
  job.places = job.places || {};
  const p = job.places[cc] || (job.places[cc] = { state: null, city: cc === SG ? 'Singapore' : null });
  if (result.primary) {
    if (cc === MY) {
      if (!p.state && result.primary.state) { p.state = result.primary.state; updated = true; }
      if (!p.city && result.primary.city) { p.city = result.primary.city; updated = true; }
      if (cc === job.country) {
        if (!job.state && p.state) job.state = p.state;
        if (!job.city && p.city) job.city = p.city;
      }
    } else if (cc === SG) {
      if (!p.state && result.primary.state) { p.state = result.primary.state; updated = true; }
      if (!p.area && result.primary.area) { p.area = result.primary.area; updated = true; }
      if (cc === job.country && !job.state && p.state) job.state = p.state;
    }
  }
  const existingCore = new Set(
    [p.city, p.area, p.state, cc === MY ? 'malaysia' : 'singapore']
      .filter(Boolean)
      .map((s) => String(s).toLowerCase())
  );
  const currentExtra = Array.isArray(job.officePlaces?.[cc]) ? job.officePlaces[cc] : [];
  const merged = [];
  const seen = new Set(existingCore);
  for (const x of [...currentExtra, ...(result.places || [])]) {
    if (!x) continue;
    const k = x.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      merged.push(x);
      if (merged.length >= 3) break;
    }
  }
  if (merged.length) {
    const prevStr = JSON.stringify(currentExtra);
    if (prevStr !== JSON.stringify(merged)) {
      job.officePlaces = { ...(job.officePlaces || {}), [cc]: merged };
      updated = true;
    }
  } else if (job.officePlaces?.[cc]) {
    delete job.officePlaces[cc];
  }
  return updated;
}

/**
 * Fills missing `places[cc]` (`state`/`city`/`area`) from description office clauses and
 * attaches extra recovered office names to `job.officePlaces[cc]` before `placeAreas()` / `attachVenues()`.
 */
export function enrichJobPlaceFromDesc(job) {
  if (!job?.description) return false;
  let updated = false;
  for (const cc of job.countries || []) {
    const dl = extractDescLocation(job.description, cc);
    if (mergePlaceAndOffice(job, cc, dl)) updated = true;
  }
  return updated;
}

/**
 * Unified 5-layer location resolver for a harvested or stored job:
 *  - Layer 0: ATS `location` + `address` + ISO 3166-2:MY + postcodes + country landmarks (also cleans leaked fake cities)
 *  - Layer 1: `title` canonical place / district / landmark / MRT / street scan when `state` or `city`/`area` is still missing
 *  - Layer 2: `description` labelled lines, MRT/role prose, opening headers & postcodes
 */
export function reconcileLocation(job) {
  if (!job) return false;
  let updated = false;
  for (const cc of job.countries || []) {
    job.places = job.places || {};
    const p = job.places[cc] || (job.places[cc] = { state: null, city: cc === SG ? 'Singapore' : null });

    // Clean any legacy fake city strings (e.g. "HLT-Hong Leong Tower")
    if (cc === MY && p.city && FAKE_CITY_RE.test(p.city)) {
      p.city = null;
      if (cc === job.country) job.city = null;
      updated = true;
    }

    // Layer 0: Re-evaluate ATS location + address with upgraded rules
    if (!p.state || (cc === MY ? !p.city : !p.area)) {
      const l0 = classifyLocation({
        location: job.location || '',
        extra: job.address ? [job.address] : [],
        country: cc,
      });
      const hit = l0?.byCountry?.[cc];
      if (hit) {
        if (!p.state && hit.state) { p.state = hit.state; updated = true; }
        if (cc === MY && !p.city && hit.city && !FAKE_CITY_RE.test(hit.city)) { p.city = hit.city; updated = true; }
        if (cc === SG && !p.area && hit.area) { p.area = hit.area; updated = true; }
        if (cc === job.country) {
          if (!job.state && p.state) job.state = p.state;
          if (cc === MY && !job.city && p.city) job.city = p.city;
        }
      }
    }

    // Layer 1: Canonical title scan when state or specific city/area is still missing
    if (!p.state || (cc === MY ? !p.city : !p.area)) {
      const tl = extractTitleLocation(job.title || '', cc);
      if (mergePlaceAndOffice(job, cc, tl)) updated = true;
    }

    // Layer 2: Description recovery (labelled lines, MRT, prose, opening headers, postcodes)
    if (job.description && (!p.state || (cc === MY ? !p.city : !p.area) || !job.officePlaces?.[cc])) {
      const dl = extractDescLocation(job.description, cc);
      if (mergePlaceAndOffice(job, cc, dl)) updated = true;
    }
  }
  return updated;
}
