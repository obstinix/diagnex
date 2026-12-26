import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Place, Spot } from '../care';

/**
 * Pictures of the map come from OpenStreetMap's own servers. Their policy (operations.osmfoundation.org/policies/tiles)
 * allows normal viewing with visible credit. It forbids loading areas nobody looks at, and saving maps for offline use,
 * so the service worker leaves these alone. To use another provider, change these two lines.
 */
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const CREDIT = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>';

export const PIN: Record<string, string> = { Hospital: '#C3201F', Clinic: '#B4460B', Doctor: '#1D5FC4', Pharmacy: '#047857' };
const LETTER: Record<string, string> = { Hospital: 'H', Clinic: 'C', Doctor: 'D', Pharmacy: 'P' };
const icon = (kind: string, on: boolean) => L.divIcon({ className: `pin ${on ? 'on' : ''}`, iconSize: [32, 40], iconAnchor: [16, 38], html: `<svg viewBox="0 0 32 40" aria-hidden="true"><path fill="${PIN[kind]}" stroke="#fff" stroke-width="2" d="M16 38.500C10 30 3 23 3 14.500a13 13 0 0 1 26 0C29 23 22 30 16 38.500z"/><text x="16" y="20" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${LETTER[kind]}</text></svg>` });

const CareMap: React.FC<{ spot: Spot; places: Place[]; active: string; onPick: (id: string) => void }> = ({ spot, places, active, onPick }) => {
  const box = useRef<HTMLDivElement>(null), map = useRef<L.Map>(null), pins = useRef(new Map<string, { m: L.Marker; kind: string }>()), pick = useRef(onPick), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  pick.current = onPick;
  useEffect(() => {
    // Leaflet focuses the map when the mouse goes down. The page must not scroll then, or the click misses its pin.
    const el = box.current!; el.focus = () => HTMLElement.prototype.focus.call(el, { preventScroll: true });
    const m = L.map(box.current!, { scrollWheelZoom: false, zoomAnimation: !calm, fadeAnimation: !calm, markerZoomAnimation: !calm }).setView([spot.lat, spot.lon], 13);
    L.tileLayer(TILES, { maxZoom: 19, attribution: CREDIT }).addTo(m); m.attributionControl.setPrefix(false);
    L.circle([spot.lat, spot.lon], { radius: 700, color: '#E85A5A', weight: 1.500, fillColor: '#FADADD', fillOpacity: .45, interactive: false }).addTo(m);
    m.on('focus click', () => m.scrollWheelZoom.enable()); m.on('blur mouseout', () => m.scrollWheelZoom.disable());
    map.current = m;
    const size = new ResizeObserver(() => m.invalidateSize()); size.observe(box.current!);
    return () => { size.disconnect(); m.remove(); map.current = null; pins.current.clear(); };
  }, [spot]);
  useEffect(() => {
    const m = map.current!; for (const { m: pin } of pins.current.values()) pin.remove(); pins.current.clear();
    for (const p of places) { const pin = L.marker([p.lat, p.lon], { icon: icon(p.kind, false), title: p.name, alt: `${p.name}, ${p.kind.toLowerCase()}`, autoPanOnFocus: false }).addTo(m); pin.on('click keypress', () => pick.current(p.id));
      // Moving the map on every focus would pull the pin away from under a mouse, so only the keyboard does that.
      const el = pin.getElement()!; el.addEventListener('focus', () => { if (el.matches(':focus-visible')) pick.current(p.id); }); pins.current.set(p.id, { m: pin, kind: p.kind }); }
    if (places.length) m.fitBounds(L.latLngBounds([[spot.lat, spot.lon], ...places.map((p) => [p.lat, p.lon] as [number, number])]), { padding: [36, 36], maxZoom: 15, animate: false });
  }, [places, spot]);
  useEffect(() => {
    for (const [id, { m, kind }] of pins.current) { m.setIcon(icon(kind, id === active)); m.setZIndexOffset(id === active ? 1000 : 0); }
    const on = pins.current.get(active); if (on && map.current && !map.current.getBounds().pad(-.1).contains(on.m.getLatLng())) map.current.panTo(on.m.getLatLng(), { animate: !calm });
  }, [active, places]);
  return <div ref={box} className="care-map" role="region" aria-label={`Map of care near ${spot.label}. The same places are in the list.`} />;
};

export default CareMap;
