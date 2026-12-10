import type { ReactNode } from 'react';
import type { Parking, ParkingState, ParkingStatus, ParkingView } from './types';
import { formatTimeAgo, getStatus } from './parkingLogic';

const labels: Record<ParkingStatus, string> = { free: 'Prosto', fillingUp: 'Polni se', full: 'Polno', outdated: 'Brez novejših poročil' };

/** Displays the Parking SI logo and product name. */
export function Header(): ReactNode { return <header className="header"><div className="brand-mark" aria-hidden="true"><span>P</span><i>SI</i></div><div className="brand-copy"><strong>Parking<span>SI</span></strong><span>Pametnejše parkiranje po Sloveniji</span></div><div className="header-tag">SLOVENIJA</div></header>; }

/** Displays free-space total and the all-country status distribution. */
export function Overview({ parkings }: { parkings: ParkingView[] }): ReactNode {
  const counts: Record<ParkingStatus, number> = { free: 0, fillingUp: 0, full: 0, outdated: 0 };
  let free = 0;
  for (const parking of parkings) { const status = getStatus({ id: parking.id, freeSpaces: parking.freeSpaces, lastUpdate: parking.lastUpdate }, parking.totalSpaces); counts[status] += 1; if (status !== 'outdated') free += parking.freeSpaces; }
  const total = parkings.length || 1;
  return <section className="overview" aria-label="Pregled parkirišč"><div className="overview-top"><div><span className="eyebrow">PROSTA MESTA PO SLOVENIJI</span><div className="big-number">{free.toLocaleString('sl-SI')}</div><span className="overview-caption">po nedavnih poročilih voznikov</span></div><div className="live-pill"><span /> Demo podatki</div></div><div className="segments" aria-label="Razporeditev stanj">{(['free', 'fillingUp', 'full', 'outdated'] as ParkingStatus[]).map((status) => <span key={status} className={`segment ${status}`} style={{ width: `${counts[status] / total * 100}%` }} />)}</div><div className="legend">{(['free', 'fillingUp', 'full', 'outdated'] as ParkingStatus[]).map((status) => <span key={status}><i className={`dot ${status}`} />{labels[status]} <b>{counts[status]}</b></span>)}</div></section>;
}

/** Provides search, location, region, sorting and price filters. */
export function ControlsBar({ state, onUi, search, setSearch, onLocation, hasLocation, regions }: { state: ParkingState; onUi: (ui: ParkingState['ui']) => void; search: string; setSearch: (value: string) => void; onLocation: () => void; hasLocation: boolean; regions: string[] }): ReactNode {
  const update = (patch: Partial<ParkingState['ui']>) => onUi({ ...state.ui, ...patch });
  return <div className="controls-wrap"><div className="search-line"><label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Išči parkirišče, kraj ali naslov" placeholder="Išči kraj ali parkirišče" value={search} onChange={(event) => setSearch(event.target.value)} />{search && <button className="clear-search" aria-label="Počisti iskanje" onClick={() => setSearch('')}>×</button>}</label><button className={`location-button ${hasLocation ? 'location-active' : ''}`} onClick={onLocation} title="Uporabi mojo lokacijo">⌖ <span>{hasLocation ? 'Moja lokacija' : 'Lokacija'}</span></button></div><div className="filter-line"><select aria-label="Regija" value={state.ui.region} onChange={(event) => update({ region: event.target.value })}>{regions.map((region) => <option key={region} value={region}>{region === 'all' ? 'Vse regije' : region}</option>)}</select><select aria-label="Razvrsti" value={state.ui.sortMode} onChange={(event) => update({ sortMode: event.target.value as ParkingState['ui']['sortMode'] })}><option value="mostFree">Največ prostih</option><option value="name">Ime A–Ž</option><option value="nearest" disabled={!hasLocation}>Najbližje</option></select><button className={`chip ${state.ui.onlyCheap ? 'active' : ''}`} aria-pressed={state.ui.onlyCheap} onClick={() => update({ onlyCheap: !state.ui.onlyCheap })}>Pod 1 €/h</button><button className={`chip ${state.ui.onlyFree ? 'active' : ''}`} aria-pressed={state.ui.onlyFree} onClick={() => update({ onlyFree: !state.ui.onlyFree })}>Ima prosta mesta</button></div></div>;
}

/** Shows the status badge with a text label in addition to its colour. */
export function StatusBadge({ status }: { status: ParkingStatus }): ReactNode { return <span className={`status-badge ${status}`}>{labels[status]}</span>; }

/** Shows free spaces as a compact visual occupancy bar. */
export function OccupancyBar({ parking }: { parking: ParkingView }): ReactNode {
  const status = getStatus({ id: parking.id, freeSpaces: parking.freeSpaces, lastUpdate: parking.lastUpdate }, parking.totalSpaces);
  return <div className="occupancy-track" role="img" aria-label={`${Math.round(parking.freeSpaces / parking.totalSpaces * 100)} odstotkov mest je prostih`}><div className={`occupancy-fill ${status}`} style={{ width: `${Math.max(0, Math.min(100, parking.freeSpaces / parking.totalSpaces * 100))}%` }} /></div>;
}

/** Renders the two mutually constrained parking report actions. */
export function ParkingButtons({ parking, parked, onReport }: { parking: Parking & { freeSpaces?: number }; parked: boolean; onReport: (action: 'park' | 'leave') => void }): ReactNode {
  return <div className="action-row"><button className="button primary" disabled={parked || parking.totalSpaces <= 0 || parking.freeSpaces === 0} onClick={() => onReport('park')}>Parkiral/a sem</button><button className="button secondary" disabled={!parked} onClick={() => onReport('leave')}>Odpeljal/a sem</button></div>;
}

/** Renders a clickable car-park preview with reporting and map actions. */
export function ParkingCard({ parking, parked, onOpen, onReport, onShowMap }: { parking: ParkingView; parked: boolean; onOpen: () => void; onReport: (action: 'park' | 'leave') => void; onShowMap: () => void }): ReactNode {
  const status = getStatus({ id: parking.id, freeSpaces: parking.freeSpaces, lastUpdate: parking.lastUpdate }, parking.totalSpaces);
  return <article className="parking-card"><button className="card-main" onClick={onOpen} aria-label={`Podrobnosti: ${parking.name}, ${parking.city}`}><div className="card-heading"><div><h3>{parking.name}</h3><span className="muted">{parking.city} · {parking.region}</span></div><StatusBadge status={status} /></div><div className="free-count">{parking.freeSpaces}<span> / {parking.totalSpaces} prostih</span></div><OccupancyBar parking={parking} /><div className="card-meta"><span><b aria-hidden="true">€</b> {parking.pricePerHour === 0 ? 'Brezplačno' : `${parking.pricePerHour.toFixed(2).replace('.', ',')} €/h`}</span><span>{formatTimeAgo(parking.lastUpdate)}</span></div>{parking.distance !== undefined && <div className="distance">⌖ {parking.distance.toFixed(1)} km stran</div>}</button><div className="card-bottom"><ParkingButtons parking={parking} parked={parked} onReport={onReport} /><button className="map-link" onClick={onShowMap}><span aria-hidden="true">⌖</span> Pokaži na zemljevidu <span aria-hidden="true">↗</span></button></div></article>;
}

/** Displays the full information and report controls for one car park. */
export function ParkingDetails({ parking, parked, onBack, onReport }: { parking: ParkingView; parked: boolean; onBack: () => void; onReport: (action: 'park' | 'leave') => void }): ReactNode {
  const status = getStatus({ id: parking.id, freeSpaces: parking.freeSpaces, lastUpdate: parking.lastUpdate }, parking.totalSpaces);
  const mapUrl = `https://www.openstreetmap.org/?mlat=${parking.lat}&mlon=${parking.lng}#map=17/${parking.lat}/${parking.lng}`;
  return <section className="detail-view"><button className="back-button" onClick={onBack}>← Nazaj na seznam</button><article className="detail-card"><div className="detail-title"><div><span className="muted">{parking.city} · {parking.region}</span><h2>{parking.name}</h2><p>{parking.address}</p></div><StatusBadge status={status} /></div><div className="detail-free">{parking.freeSpaces}<span> / {parking.totalSpaces} prostih mest</span></div><OccupancyBar parking={parking} /><dl className="detail-grid"><div><dt>Cena</dt><dd>{parking.pricePerHour === 0 ? 'Brezplačno' : `${parking.pricePerHour.toFixed(2).replace('.', ',')} €/h`}</dd></div><div><dt>Odpiralni čas</dt><dd>{parking.openingHours}</dd></div><div><dt>Zadnja posodobitev</dt><dd>{formatTimeAgo(parking.lastUpdate)}</dd></div>{parking.distance !== undefined && <div><dt>Razdalja</dt><dd>{parking.distance.toFixed(1)} km</dd></div>}</dl><ParkingButtons parking={parking} parked={parked} onReport={onReport} /><a className="open-maps" href={mapUrl} target="_blank" rel="noreferrer">Odpri v zemljevidu ↗</a></article></section>;
}
