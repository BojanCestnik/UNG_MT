
import { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Venue } from './types';

export default function VenueMap({ venues }: { venues: Venue[] }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markerLayer = useRef<L.LayerGroup | null>(null);

  const userLayer = useRef<L.LayerGroup | null>(null);

  const locateUser = () => {
    const map = mapInstance.current;

    if (!map) return;

    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (mapInstance.current !== map) return;

        const { latitude, longitude, accuracy } =
          position.coords;

        const location: L.LatLngTuple = [
          latitude,
          longitude
        ];

        if (userLayer.current) {
          userLayer.current.remove();
        }

        userLayer.current = L.layerGroup().addTo(map);

        L.circle(location, {
          radius: accuracy,
          color: '#3388ff',
          fillColor: '#3388ff',
          fillOpacity: 0.15,
          weight: 1
        }).addTo(userLayer.current);

        L.circleMarker(location, {
          radius: 10,
          color: '#ffffff',
          weight: 3,
          fillColor: '#3388ff',
          fillOpacity: 1
        })
          .addTo(userLayer.current)
          .bindPopup('You are here!')
          .openPopup();

        map.flyTo(location, 15);
      },
      () => {
        alert(
          'Unable to access your location. Please check your location permissions.'
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000
      }
    );
  };

  useEffect(() => {
    if (!mapRef.current) return;

    const map = L.map(mapRef.current).setView(
      [46.0569, 14.5058],
      14
    );

    
const lightMap = L.tileLayer(
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }
);

const darkMap = L.tileLayer(
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
    className: 'dark-map-tiles'
  }
);

lightMap.addTo(map);

L.control.layers(
  {
    'Light Map': lightMap,
    'Dark Map': darkMap
  },
  {},
  {
    position: 'topright'
  }
).addTo(map);


    mapInstance.current = map;
    markerLayer.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapInstance.current = null;
      markerLayer.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = markerLayer.current;
    if (!layer) return;

    layer.clearLayers();

    venues.forEach((venue) => {
      const color =
        venue.crowd === 'Packed'
          ? '#b5ff36'
          : venue.crowd === 'Lively'
          ? '#7938e8'
          : '#394356';

      const marker = L.circleMarker(
        [venue.lat, venue.lng],
        {
          radius: 12,
          color: '#ffffff',
          weight: 2,
          fillColor: color,
          fillOpacity: 1
        }
      );

      const popup = document.createElement('div');

      const title = document.createElement('h3');
      title.textContent = venue.name;
      popup.appendChild(title);

      [
        `Crowd: ${venue.crowd}`,
        `Address: ${venue.address}`,
        `Music: ${venue.genre}`,
        `Hours: ${venue.hours}`,
        'Crowd status: simulated data'
      ].forEach((text) => {
        const line = document.createElement('p');
        line.textContent = text;
        popup.appendChild(line);
      });

const directions = document.createElement('a');

directions.textContent = '📍 Get Directions';

directions.href =
  `https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}`;

directions.target = '_blank';
directions.rel = 'noopener noreferrer';

Object.assign(directions.style, {
  display: 'block',
  background: '#b5ff36',
  color: '#151020',
  padding: '10px 15px',
  borderRadius: '8px',
  textAlign: 'center',
  fontWeight: 'bold',
  textDecoration: 'none',
  marginTop: '12px'
});

popup.appendChild(directions);

      marker.bindPopup(popup);
      marker.addTo(layer);
    });
  }, [venues]);

  return (
    <div className="panel">
      <p className="muted mb-3">
        Interactive Party Map · Ljubljana
      </p>

<button
  type="button"
  onClick={locateUser}
  style={{
    background: '#b5ff36',
    color: '#151020',
    padding: '10px 18px',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginBottom: '15px'
  }}
>
  📍 My Location
</button>

      <div
        ref={mapRef}
        style={{
          height: '450px',
          width: '100%',
          borderRadius: '12px',
          overflow: 'hidden',
          zIndex: 0
        }}
      />

      <p className="muted mt-3">
        Select a marker to see venue details.
      </p>


<div
  style={{
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
    marginTop: '15px',
    padding: '12px',
    background: '#151020',
    borderRadius: '8px'
  }}
>
  {[
    { color: '#b5ff36', label: 'Packed' },
    { color: '#7938e8', label: 'Lively' },
    { color: '#394356', label: 'Empty' },
    { color: '#3388ff', label: 'Your location' }
  ].map((item) => (
    <div
      key={item.label}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}
    >
      <span
        style={{
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          background: item.color,
          border: '2px solid white'
        }}
      />
      <span>{item.label}</span>
    </div>
  ))}
</div>

    </div>
  );
}

