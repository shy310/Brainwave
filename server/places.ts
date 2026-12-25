import { awayFrom, unpackRings } from '../shared/geo.js';
import { COUNTRIES } from './atlas/countries.js';

/** Names people and AIs use for countries that are called something else in the data. */
const ALIAS: Record<string, string> = {
  'usa': 'United States of America', 'us': 'United States of America', 'united states': 'United States of America', 'uk': 'United Kingdom', 'great britain': 'United Kingdom', 'england': 'United Kingdom', 'scotland': 'United Kingdom', 'wales': 'United Kingdom',
  'czech republic': 'Czechia', 'bosnia': 'Bosnia and Herz.', 'bosnia and herzegovina': 'Bosnia and Herz.', 'north macedonia': 'Macedonia', 'dr congo': 'Dem. Rep. Congo', 'democratic republic of the congo': 'Dem. Rep. Congo', 'republic of the congo': 'Congo',
  'ivory coast': "Côte d'Ivoire", 'dominican republic': 'Dominican Rep.', 'central african republic': 'Central African Rep.', 'equatorial guinea': 'Eq. Guinea', 'swaziland': 'eSwatini', 'burma': 'Myanmar', 'türkiye': 'Turkey', 'turkiye': 'Turkey', 'russian federation': 'Russia',
  'south sudan': 'S. Sudan', 'western sahara': 'W. Sahara', 'solomon islands': 'Solomon Is.', 'the netherlands': 'Netherlands', 'holland': 'Netherlands', 'east timor': 'Timor-Leste', 'the gambia': 'Gambia', 'the bahamas': 'Bahamas', 'the philippines': 'Philippines',
  'west bank': 'Palestine', 'gaza': 'Palestine', 'palestinian territories': 'Palestine',
};
/** Where two names are used for the same ground, either will do: this check looks for typing mistakes, not for borders. */
const EITHER: string[][] = [['Israel', 'Palestine'], ['Ukraine', 'Russia'], ['China', 'Taiwan'], ['Cyprus', 'N. Cyprus'], ['Serbia', 'Kosovo'], ['Morocco', 'W. Sahara'], ['Somalia', 'Somaliland'], ['India', 'Pakistan', 'China'], ['Sudan', 'S. Sudan']];

const names = new Map(Object.keys(COUNTRIES).map((n) => [n.toLowerCase(), n]));
/** Coasts and borders are rough in the data, about 130 km. */
const CLOSE = 1.2;

/** Is this spot in that country, today? null when we can't tell (a small state, a sea, an old empire). */
export const inCountry = (country: string, lon: number, lat: number): boolean | null => {
  const key = country.trim().toLowerCase(), name = names.get(ALIAS[key]?.toLowerCase() ?? key);
  if (!name) return null;
  const all = [...new Set([name, ...EITHER.filter((g) => g.includes(name)).flat()])];
  return all.some((n) => awayFrom(unpackRings(COUNTRIES[n], 10), lon, lat) <= CLOSE);
};
