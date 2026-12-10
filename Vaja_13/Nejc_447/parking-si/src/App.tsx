import { useCallback, useEffect, useMemo, useState, type ReactElement } from 'react';
import baseParkings from './data/parkings.json';
import { ControlsBar, Header, Overview, ParkingCard, ParkingDetails } from './components';
import { MapView } from './MapView';
import { filterAndSort, joinParkings, reportParking } from './parkingLogic';
import { loadState, saveState } from './storage';
import type { Coordinates, Parking, ParkingState } from './types';

const parkings = baseParkings as Parking[];
type ViewMode = 'list' | 'map';

/** Coordinates application state, persistence, search and the list/map/detail views. */
export default function App(): ReactElement {
  const [state, setState] = useState<ParkingState>(() => loadState(parkings));
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState<Coordinates>();
  const [locationMessage, setLocationMessage] = useState('');
  const [selectedId, setSelectedId] = useState<string>();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [mapTarget, setMapTarget] = useState<string>();

  useEffect(() => { saveState(state); }, [state]);

  const joined = useMemo(() => joinParkings(parkings, state.parkings, location), [state.parkings, location]);
  const visible = useMemo(() => filterAndSort(joined, state, search), [joined, state, search]);
  const selected = joined.find((parking) => parking.id === selectedId);
  const selectParking = useCallback((id: string) => { setSelectedId(id); setViewMode('list'); }, []);
  const updateUi = useCallback((ui: ParkingState['ui']) => setState((current) => ({ ...current, ui })), []);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) { setLocationMessage('Ta brskalnik ne podpira lokacije.'); return; }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setState((current) => ({ ...current, ui: { ...current.ui, sortMode: 'nearest' } }));
        setLocationMessage('Razdalje so izračunane glede na vašo trenutno lokacijo.');
      },
      () => setLocationMessage('Lokacije ni bilo mogoče pridobiti. Preverite dovoljenje brskalnika.'),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 },
    );
  }, []);

  const report = (parking: Parking, action: 'park' | 'leave') => setState((current) => reportParking(current, parking, action));
  const showOnMap = (id: string) => { setMapTarget(id); setSelectedId(undefined); setViewMode('map'); };
  const clearFilters = () => {
    setSearch('');
    updateUi({ sortMode: location ? 'nearest' : 'mostFree', onlyCheap: false, onlyFree: false, region: 'all' });
  };

  return (
    <main className="app-shell">
      <Header />
      <Overview parkings={joined} />
      <div className="intro-row">
        <div><p className="eyebrow-light">PARKIRANJE BREZ UGIBANJA</p><p className="intro">Poiščite parkirišče v Sloveniji in preverite zadnje ocene razpoložljivosti.</p></div>
        <span className="coverage-pill">🇸🇮 Slovenija</span>
      </div>
      <ControlsBar
        state={state}
        onUi={updateUi}
        search={search}
        setSearch={setSearch}
        onLocation={requestLocation}
        hasLocation={Boolean(location)}
        regions={['all', ...Array.from(new Set(parkings.map((parking) => parking.region))).sort((a, b) => a.localeCompare(b, 'sl'))]}
      />
      {locationMessage && <p className="notice" role="status">{locationMessage}</p>}

      <div className="view-switch" role="group" aria-label="Način prikaza parkirišč">
        <button className={viewMode === 'list' ? 'view-option active' : 'view-option'} onClick={() => { setViewMode('list'); setSelectedId(undefined); }} aria-pressed={viewMode === 'list'}><span aria-hidden="true">☷</span> Seznam</button>
        <button className={viewMode === 'map' ? 'view-option active' : 'view-option'} onClick={() => { setViewMode('map'); setSelectedId(undefined); }} aria-pressed={viewMode === 'map'}><span aria-hidden="true">⌖</span> Zemljevid</button>
      </div>

      {selected ? (
        <ParkingDetails parking={selected} parked={Boolean(state.userParked[selected.id])} onBack={() => setSelectedId(undefined)} onReport={(action) => report(selected, action)} />
      ) : viewMode === 'map' ? (
        <section id="parking-map" className="map-section map-page">
          <MapView parkings={visible} selectedId={mapTarget} onSelect={selectParking} location={location} />
          <p className="map-footnote">Izberite oznako na zemljevidu za ogled podrobnosti. Zemljevid uporablja OpenStreetMap.</p>
        </section>
      ) : (
        <section className="list-section">
          <div className="section-heading"><div><p className="eyebrow-light">PREGLED LOKACIJ</p><h2>Parkirišča v Sloveniji</h2><p>{visible.length} od {parkings.length} prikazanih lokacij</p></div><span className="result-count">{visible.length} lokacij</span></div>
          {visible.length ? <div className="parking-grid">{visible.map((parking) => <ParkingCard key={parking.id} parking={parking} parked={Boolean(state.userParked[parking.id])} onOpen={() => setSelectedId(parking.id)} onReport={(action) => report(parking, action)} onShowMap={() => showOnMap(parking.id)} />)}</div> : <div className="empty-state"><strong>Ni parkirišč za izbrane filtre.</strong><p>Poskusite spremeniti iskanje ali odstraniti filtre.</p><button className="button primary" onClick={clearFilters}>Počisti filtre</button></div>}
        </section>
      )}

      <footer><strong>Parking SI</strong><span>Podatki so demonstracijski in niso v realnem času. Poročila se shranijo samo v tej napravi.</span></footer>
    </main>
  );
}
