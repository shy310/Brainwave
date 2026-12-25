// Makes the places for the game "Where is it?" (shared/placeList.ts).
//   mkdir /tmp/cldr && cd /tmp/cldr && npm i cldr-dates-full cldr-localenames-full
//   node <repo>/scripts/geo/places.mjs /tmp/cldr
// Where each city is: zone.tab of the IANA time zone database (public domain).
// Names of cities and countries in four languages: Unicode CLDR (Unicode License v3).
// Left out on purpose: cities whose country is disputed, so the game never takes a side.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const from = createRequire(join(process.argv[2], 'x.js')), root = fileURLToPath(new URL('../..', import.meta.url));
const LANGS = ['en', 'he', 'ar', 'ru'];
/** Best known first: 1 for everyone, 2 for school, 3 for people who like a challenge. */
const PICK = {
  1: 'Europe/London Europe/Paris Europe/Rome Europe/Madrid Europe/Berlin Europe/Moscow Europe/Athens Europe/Istanbul Europe/Stockholm Europe/Lisbon Atlantic/Reykjavik Africa/Cairo Africa/Nairobi Africa/Johannesburg Africa/Lagos Asia/Tokyo Asia/Dubai Asia/Shanghai Asia/Kolkata Asia/Singapore Asia/Bangkok Asia/Seoul Australia/Sydney Pacific/Auckland Pacific/Honolulu America/New_York America/Los_Angeles America/Chicago America/Toronto America/Mexico_City America/Havana America/Sao_Paulo America/Argentina/Buenos_Aires America/Lima',
  2: 'Europe/Dublin Europe/Warsaw Europe/Vienna Europe/Kyiv Europe/Oslo Europe/Helsinki Europe/Copenhagen Europe/Budapest Europe/Brussels Europe/Amsterdam Europe/Prague Europe/Bucharest Africa/Casablanca Africa/Algiers Africa/Tunis Africa/Tripoli Africa/Addis_Ababa Africa/Kinshasa Africa/Accra Africa/Khartoum Africa/Dakar America/Vancouver America/Denver America/Anchorage America/Bogota America/Caracas America/Santiago America/Montevideo America/Panama Asia/Jakarta Asia/Manila Asia/Ho_Chi_Minh Asia/Tehran Asia/Baghdad Asia/Riyadh Asia/Beirut Asia/Amman Asia/Karachi Asia/Dhaka Asia/Kuala_Lumpur Asia/Kathmandu Asia/Kabul Australia/Perth Australia/Melbourne',
  3: 'Africa/Luanda Africa/Maputo Africa/Harare Africa/Kampala Africa/Dar_es_Salaam Africa/Windhoek Africa/Abidjan Indian/Antananarivo America/Nuuk America/Halifax America/Winnipeg America/La_Paz America/Asuncion America/Guayaquil America/Port-au-Prince America/Santo_Domingo America/Manaus America/Punta_Arenas Europe/Riga Europe/Tallinn Europe/Vilnius Europe/Sofia Europe/Belgrade Asia/Tbilisi Asia/Baku Asia/Yerevan Asia/Tashkent Asia/Almaty Asia/Colombo Asia/Yangon Asia/Ulaanbaatar Asia/Vladivostok Asia/Novosibirsk Asia/Yakutsk Asia/Pyongyang Asia/Muscat Asia/Vientiane Asia/Phnom_Penh Australia/Brisbane Australia/Darwin Australia/Adelaide Pacific/Noumea Pacific/Port_Moresby Pacific/Apia',
};
/** zone.tab writes +DDMM(SS)+DDDMM(SS). */
const degrees = (s) => { const m = s.match(/^([+-])(\d{2,3})(\d\d)(\d\d)?$/); return +((m[1] === '-' ? -1 : 1) * (+m[2] + m[3] / 60 + (m[4] ?? 0) / 3600)).toFixed(2); };
const where = new Map(readFileSync('/usr/share/zoneinfo/zone.tab', 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => {
  const [cc, at, zone] = l.split('\t'), [, lat, lon] = at.match(/^([+-]\d+)([+-]\d+)$/);
  return [zone, { cc, lat: degrees(lat), lon: degrees(lon) }];
}));
const zones = Object.fromEntries(LANGS.map((l) => [l, from(`cldr-dates-full/main/${l}/timeZoneNames.json`).main[l].dates.timeZoneNames.zone]));
const lands = Object.fromEntries(LANGS.map((l) => [l, from(`cldr-localenames-full/main/${l}/territories.json`).main[l].localeDisplayNames.territories]));
/** CLDR still files a few cities under their old names. */
const OLD = { 'Europe/Kyiv': 'Europe/Kiev', 'Asia/Kolkata': 'Asia/Calcutta', 'Asia/Ho_Chi_Minh': 'Asia/Saigon', 'Asia/Kathmandu': 'Asia/Katmandu', 'Asia/Yangon': 'Asia/Rangoon', 'America/Nuuk': 'America/Godthab', 'America/Argentina/Buenos_Aires': 'America/Buenos_Aires' };
/** Names we write differently: CLDR's Arabic list has some old or misspelt ones, and some countries have a name everybody uses. */
const FIX = {
  'America/Nuuk': { ar: 'نوك' }, 'Australia/Perth': { ar: 'بيرث' }, 'Australia/Brisbane': { ar: 'بريزبان' }, 'Australia/Darwin': { ar: 'داروين' }, 'Pacific/Port_Moresby': { ar: 'بورت مورسبي' }, 'America/Anchorage': { ar: 'أنكوريج' }, 'Asia/Ho_Chi_Minh': { ar: 'هو تشي منه' },
  'America/Panama': { en: 'Panama City', he: 'פנמה סיטי', ar: 'مدينة بنما' },
};
const FIX_LAND = {
  CD: ['DR Congo', 'הרפובליקה הדמוקרטית של קונגו', 'جمهورية الكونغو الديمقراطية', 'ДР Конго'], MM: ['Myanmar', 'מיאנמר', 'ميانمار', 'Мьянма'],
  KR: [, , , 'Южная Корея'], KP: [, , , 'Северная Корея'], US: [, , , 'США'], ZA: [, , , 'ЮАР'],
};
const city = (l, zone) => {
  if (FIX[zone]?.[l]) return FIX[zone][l];
  const path = [zone, OLD[zone]].filter(Boolean);
  for (const z of path) { const n = z.split('/').reduce((a, k) => a?.[k], zones[l])?.exemplarCity; if (n) return n; }
  if (l === 'en') return zone.split('/').at(-1).replace(/_/g, ' ');
  throw new Error(`no name for ${zone} in ${l}`);
};

const rows = [], countries = new Map();
for (const [level, list] of Object.entries(PICK)) for (const zone of list.split(' ')) {
  const w = where.get(zone);
  if (!w) throw new Error(`no place for ${zone}`);
  rows.push([zone.split('/').at(-1).toLowerCase().replace(/_/g, '-'), +level, w.cc, w.lon, w.lat, ...LANGS.map((l) => city(l, zone))]);
  countries.set(w.cc, LANGS.map((l, i) => FIX_LAND[w.cc]?.[i] ?? lands[l][w.cc]));
}
const line = (r) => `  ${JSON.stringify(r)},`;
writeFileSync(join(root, 'shared/placeList.ts'), `// Made by scripts/geo/places.mjs; don't edit by hand.
// Coordinates: IANA time zone database (public domain). Names: Unicode CLDR (Unicode License v3).

/** id, level, country, longitude, latitude, then the name in en, he, ar, ru. */
export const PLACE_ROWS: [string, 1 | 2 | 3, string, number, number, string, string, string, string][] = [
${rows.map(line).join('\n')}
];

/** Country names in en, he, ar, ru. */
export const COUNTRY_NAMES: Record<string, [string, string, string, string]> = {
${[...countries].sort().map(([cc, n]) => `  ${cc}: ${JSON.stringify(n)},`).join('\n')}
};
`);
console.log(rows.length, 'places,', countries.size, 'countries');
