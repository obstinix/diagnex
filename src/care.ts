/** Finds health services in OpenStreetMap. Coordinates are rounded to about a kilometre before they leave the device. */
export interface Place { id: string; kind: string; name: string; lat: number; lon: number; km: number; phone?: string; hours?: string; emergency: boolean; address?: string }
export interface Spot { lat: number; lon: number; label: string }

export class CareError extends Error {}
const round = (n: number) => Math.round(n * 100) / 100;

export function here(): Promise<Spot> {
  return new Promise((done, fail) => {
    if (!navigator.geolocation) return fail(new CareError('This browser cannot tell where you are. Enter a place instead.'));
    navigator.geolocation.getCurrentPosition((p) => done({ lat: round(p.coords.latitude), lon: round(p.coords.longitude), label: 'your area' }),
      (e) => fail(new CareError(e.code === 1 ? 'You did not share your location, and that is fine. Enter a place instead.' : 'Your location could not be found. Enter a place instead.')), { timeout: 12_000, maximumAge: 300_000 });
  });
}

async function ask(url: string, init?: RequestInit): Promise<unknown> {
  let r: Response;
  try { r = await fetch(url, { ...init, signal: AbortSignal.timeout(25_000) }); } catch { throw new CareError(navigator.onLine === false ? 'You are offline. Finding places needs a connection.' : 'The map service did not answer.'); }
  if (r.status === 429 || r.status === 504) throw new CareError('The map service is busy. Wait a minute, then try again.');
  if (!r.ok) throw new CareError('The map service had a problem.');
  return r.json().catch(() => { throw new CareError('The map service sent something unreadable.'); });
}

/**
 * Nominatim's policy (operations.osmfoundation.org/policies/nominatim) allows at most one search a second, forbids searching
 * while somebody types, and asks to remember answers. So this runs only when Search is pressed, and repeats are not sent again.
 */
const remembered = new Map<string, Spot>();
export async function findPlace(text: string): Promise<Spot> {
  const key = text.toLowerCase(), hit = remembered.get(key); if (hit) return hit;
  const found = await ask(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q: text, format: 'jsonv2', limit: '1' })}`) as { lat: string; lon: string; display_name: string }[];
  if (!found[0]) throw new CareError(`No place called "${text}" was found. Check the spelling, or add the country.`);
  const spot = { lat: round(Number(found[0].lat)), lon: round(Number(found[0].lon)), label: found[0].display_name.split(',').slice(0, 2).join(',') };
  remembered.set(key, spot); return spot;
}

const KINDS: Record<string, string> = { hospital: 'Hospital', clinic: 'Clinic', doctors: 'Doctor', pharmacy: 'Pharmacy' };
const SERVERS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];

export function distance(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const r = Math.PI / 180, h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

interface Raw { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }
export function places(raw: { elements?: Raw[] }, from: Spot): Place[] {
  const out: Place[] = [], seen = new Set<string>();
  for (const e of raw.elements ?? []) {
    const t = e.tags ?? {}, at = e.center ?? e, kind = KINDS[t.amenity ?? ''] ?? KINDS[t.healthcare ?? ''];
    if (at.lat === undefined || at.lon === undefined || !kind || !t.name) continue; // a place without a name helps nobody
    const key = `${t.name.toLowerCase()} ${round(at.lat)} ${round(at.lon)}`; if (seen.has(key)) continue; seen.add(key);
    const address = [t['addr:street'] && [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:city']].filter(Boolean).join(', ');
    out.push({ id: `${e.type}/${e.id}`, kind, name: t['name:en'] ?? t.name, lat: at.lat, lon: at.lon, km: distance(from, { lat: at.lat, lon: at.lon }), emergency: t.emergency === 'yes', ...(t.phone || t['contact:phone'] ? { phone: (t.phone ?? t['contact:phone'])!.split(';')[0]!.trim() } : {}), ...(t.opening_hours ? { hours: t.opening_hours } : {}), ...(address ? { address } : {}) });
  }
  return out.sort((a, b) => a.km - b.km);
}

export async function near(spot: Spot, km: number): Promise<Place[]> {
  const around = `(around:${km * 1000},${spot.lat},${spot.lon})`, query = `[out:json][timeout:20];(nwr["amenity"~"^(hospital|clinic|doctors|pharmacy)$"]["name"]${around};);out center tags 300;`;
  let last: unknown;
  for (const server of SERVERS) try { return places(await ask(server, { method: 'POST', body: new URLSearchParams({ data: query }) }) as { elements?: Raw[] }, spot); } catch (e) { last = e; }
  throw last;
}
export const directions = (p: Place) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;
