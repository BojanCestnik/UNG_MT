import { useEffect, useRef, type ReactElement } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { ParkingStatus, ParkingView } from './types';
import { getStatus } from './parkingLogic';

const color: Record<ParkingStatus, string> = { free: '#16A36A', fillingUp: '#D97706', full: '#DC4B4B', outdated: '#8491A5' };
const label: Record<ParkingStatus, string> = { free: 'Prosto', fillingUp: 'Polni se', full: 'Polno', outdated: 'Brez novejših poročil' };
const htmlEscapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes parking text before placing it in Leaflet popup HTML. */
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => htmlEscapes[character] ?? character);
}

/** Creates the Leaflet map once and removes it when this component unmounts. */
export function MapView({ parkings, selectedId, onSelect, location }: { parkings: ParkingView[]; selectedId?: string; onSelect: (id: string) => void; location?: { lat: number; lng: number } }): ReactElement {
  const element = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef<L.LayerGroup | null>(null);
  const parkingsRef = useRef(parkings);
  const hasInitialBounds = useRef(false);
  parkingsRef.current = parkings;

  useEffect(() => {
    if (!element.current) return;
    hasInitialBounds.current = false;
    const instance = L.map(element.current, { center: [46.15, 14.9], zoom: 8, scrollWheelZoom: false, zoomControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19 }).addTo(instance);
    map.current = instance;
    markers.current = L.layerGroup().addTo(instance);
    instance.on('popupopen', (event) => {
      const button = event.popup.getElement()?.querySelector<HTMLButtonElement>('[data-parking-id]');
      button?.addEventListener('click', () => onSelect(button.dataset.parkingId ?? ''));
    });
    const focusHandler = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      const target = parkingsRef.current.find((parking) => parking.id === id);
      if (target) instance.setView([target.lat, target.lng], 16, { animate: true });
    };
    window.addEventListener('parking-focus', focusHandler);
    return () => { window.removeEventListener('parking-focus', focusHandler); instance.remove(); map.current = null; markers.current = null; };
  }, [onSelect]);

  useEffect(() => {
    if (!map.current || !markers.current) return;
    markers.current.clearLayers();
    const points: L.LatLngExpression[] = [];
    parkings.forEach((parking) => {
      const status = getStatus({ id: parking.id, freeSpaces: parking.freeSpaces, lastUpdate: parking.lastUpdate }, parking.totalSpaces);
      const selected = parking.id === selectedId;
      const size = selected ? 48 : 40;
      const icon = L.divIcon({ className: 'parking-marker-wrap', html: `<span class="parking-marker ${selected ? 'selected' : ''}" style="background:${color[status]}">${parking.freeSpaces}</span>`, iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
      const popup = `<strong>${escapeHtml(parking.name)}</strong><br/>${escapeHtml(parking.city)}<br/>${parking.freeSpaces} / ${parking.totalSpaces} prostih<br/><span>${label[status]}</span><br/><button data-parking-id="${escapeHtml(parking.id)}">Podrobnosti</button>`;
      L.marker([parking.lat, parking.lng], { icon }).bindPopup(popup).addTo(markers.current!);
      points.push([parking.lat, parking.lng]);
    });
    if (location) {
      L.circleMarker([location.lat, location.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#2563EB', fillOpacity: 1 }).bindPopup('Vaša trenutna lokacija').addTo(markers.current);
      points.push([location.lat, location.lng]);
    }
    if (points.length && !selectedId && !hasInitialBounds.current) {
      map.current.fitBounds(points, { padding: [28, 28], maxZoom: 12 });
      hasInitialBounds.current = true;
    }
  }, [parkings, selectedId, location]);

  useEffect(() => {
    if (!map.current || !selectedId) return;
    const target = parkings.find((parking) => parking.id === selectedId);
    if (target) map.current.setView([target.lat, target.lng], 15, { animate: false });
  }, [selectedId, parkings]);

  return <div className="map-shell"><div className="map-heading"><div><h2>Zemljevid parkirišč</h2><p>Razpoložljivost parkirišč po Sloveniji.</p></div><span className="map-source">OpenStreetMap</span></div><div className="map" ref={element} aria-label="Zemljevid parkirišč po Sloveniji" /></div>;
}
