
import { useState, useEffect } from 'react';
import { venues as initial, events } from './data';

import type {
  Crowd,
  Filters,
  Venue,
  PartyRating
} from './types';

import VenueList from './VenueList';
import FilterBar from './FilterBar';
import EventList from './EventList';
import VenueMap from './VenueMap';
import TrendingTonight from './TrendingTonight';

function load<T,>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {

  const [venues, setVenues] = useState<Venue[]>(() => {
    const saved = load<Venue[]>('wtp-venues-v2', []);

    return initial.map(venue => {
      const previous = saved.find(v => v.id === venue.id);

      return previous
        ? {
            ...venue,
            crowd: previous.crowd,
            reports: previous.reports,
            updated: previous.updated,
            ratings: previous.ratings ?? []
          }
        : {
            ...venue,
            ratings: []
          };
    });
  });

  const [favourites, setFavourites] = useState<number[]>(
    () => load('wtp-favourites-v2', [])
  );

  const [filters, setFilters] = useState<Filters>(
    () => load('wtp-filters-v2', {
      search: '',
      genre: '',
      crowd: '',
      sort: false,
      favourites: false
    })
  );

  const [warning, setWarning] = useState(false);
  const [tab, setTab] = useState('Explore');

  useEffect(() => {
    try {
      localStorage.setItem(
        'wtp-venues-v2',
        JSON.stringify(venues)
      );

      localStorage.setItem(
        'wtp-favourites-v2',
        JSON.stringify(favourites)
      );

      localStorage.setItem(
        'wtp-filters-v2',
        JSON.stringify(filters)
      );

    } catch {
      setWarning(true);
    }
  }, [venues, favourites, filters]);

  const filtered = venues.filter(v =>
    v.name.toLowerCase().includes(
      filters.search.toLowerCase().trim()
    ) &&
    (!filters.genre || v.genre === filters.genre) &&
    (!filters.crowd || v.crowd === filters.crowd) &&
    (!filters.favourites || favourites.includes(v.id))
  );

  const rank = {
    Empty: 0,
    Lively: 1,
    Packed: 2
  };

  if (filters.sort) {
    filtered.sort(
      (a, b) => rank[b.crowd] - rank[a.crowd]
    );
  }

  function report(id: number, c: Crowd) {
    setVenues(old =>
      old.map(v =>
        v.id === id
          ? {
              ...v,
              crowd: c,
              reports: v.reports + 1,
              updated: new Date().toISOString()
            }
          : v
      )
    );
  }

  function rateVenue(id: number, rating: PartyRating) {

    const values = [
      rating.music,
      rating.atmosphere,
      rating.prices,
      rating.location
    ];

    const valid = values.every(
      value =>
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 5
    );

    if (!valid) return;

    setVenues(old =>
      old.map(v =>
        v.id === id
          ? {
              ...v,
              ratings: [
                ...(v.ratings ?? []),
                rating
              ]
            }
          : v
      )
    );
  }

  return (
    <main className="max-w-6xl mx-auto p-4 sm:p-8 space-y-6">

      <header className="flex justify-between items-center">

        <span className="font-black tracking-widest accent">
          WTP / NIGHTLIFE
        </span>

        <span className="muted">
          DEMO MODE
        </span>

      </header>

      <section className="hero">

        <p className="accent uppercase tracking-widest">
          Find your night
        </p>

        <h1 className="text-4xl sm:text-6xl font-black mt-2">
          Where's the <span className="accent">Party?</span>
        </h1>

        <p className="muted mt-3">
          Find the crowd. Feel the music. Make tonight count.
        </p>

        <p className="muted mt-3 text-sm">
          Real venues in Ljubljana. Events and initial crowd
          levels are simulated. Crowd reports and party
          ratings stay on this device.
        </p>

      </section>

      {warning && (
        <p role="alert">
          Storage unavailable. Changes may not survive a reload.
        </p>
      )}

      <nav
        className="flex gap-2 flex-wrap"
        aria-label="Main navigation"
      >
        {['Explore', 'Tonight', 'Map', 'Trending'].map(t => (
          <button
            key={t}
            aria-pressed={tab === t}
            className={tab === t ? 'active' : 'small'}
            onClick={() => setTab(t)}
          >
            {t === 'Trending' ? '🔥 Trending' : t}
          </button>
        ))}
      </nav>

      {tab === 'Explore' && (
        <>

          <FilterBar
            value={filters}
            onChange={setFilters}
            genres={[
              ...new Set(venues.map(v => v.genre))
            ]}
          />

          <h2 className="text-2xl font-bold">
            Explore venues{' '}
            <span className="muted text-base">
              ({filtered.length})
            </span>
          </h2>

          <VenueList
            venues={filtered}
            favourites={favourites}
            onFavourite={id =>
              setFavourites(old =>
                old.includes(id)
                  ? old.filter(x => x !== id)
                  : [...old, id]
              )
            }
            onReport={report}
            onRate={rateVenue}
          />

        </>
      )}

      {tab === 'Tonight' && (
        <>

          <h2 className="text-2xl font-bold">
            Tonight's events
          </h2>

          <EventList
            events={events}
            venues={venues}
          />

        </>
      )}

      {tab === 'Map' && (
        <>

          <h2 className="text-2xl font-bold">
            Venue map
          </h2>

          <VenueMap venues={venues} />

        </>
      )}

      {tab === 'Trending' && (
        <TrendingTonight venues={venues} />
      )}

      <footer className="muted text-sm">
        Where's the Party · University project
      </footer>

    </main>
  );
}
