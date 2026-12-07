
import type {
  Venue,
  Crowd,
  PartyRating as Rating
} from './types';

import CrowdReport from './CrowdReport';
import PartyRating from './PartyRating';

type Props = {
  venue: Venue;
  favourite: boolean;
  onFavourite: () => void;
  onReport: (c: Crowd) => void;
  onRate: (rating: Rating) => void;
};

export default function VenueCard({
  venue: v,
  favourite,
  onFavourite,
  onReport,
  onRate
}: Props) {

  const ratings = v.ratings ?? [];

  const categories = [
    { key: 'music', label: 'Music' },
    { key: 'atmosphere', label: 'Atmosphere' },
    { key: 'prices', label: 'Prices' },
    { key: 'location', label: 'Location' }
  ] as const;

  const average = ratings.length > 0
    ? ratings.reduce(
        (sum, r) =>
          sum + r.music + r.atmosphere +
          r.prices + r.location,
        0
      ) / (ratings.length * 4)
    : 0;

  return (
    <article className="panel space-y-3">

      <div className="flex justify-between items-start gap-2">
        <div>
          <h3 className="text-xl font-bold">
            {v.name}
          </h3>

          <p className="muted">{v.address}</p>
        </div>

        <button
          aria-label={
            favourite
              ? 'Remove favourite'
              : 'Add favourite'
          }
          aria-pressed={favourite}
          onClick={onFavourite}
          className="text-2xl"
        >
          {favourite ? '♥' : '♡'}
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <span className={'pill ' + v.crowd.toLowerCase()}>
          {v.crowd}
        </span>

        <span className="pill">
          {v.genre}
        </span>
      </div>

      <p>{v.hours}</p>

      <div className="rating-summary">

        {ratings.length > 0 ? (
          <>

            <div className="rating-score">
              <strong>{average.toFixed(1)} / 5</strong>

              <span className="accent">
                {'★'.repeat(Math.round(average))}
                {'☆'.repeat(5 - Math.round(average))}
              </span>
            </div>

            <p className="muted">
              {ratings.length}{' '}
              {ratings.length === 1 ? 'rating' : 'ratings'}
            </p>

            {categories.map(category => {

              const score = ratings.reduce(
                (sum, r) => sum + r[category.key],
                0
              ) / ratings.length;

              return (
                <div
                  className="rating-stat"
                  key={category.key}
                >
                  <span>{category.label}</span>

                  <div className="rating-bar">
                    <div
                      className="rating-bar-fill"
                      style={{
                        width: `${score / 5 * 100}%`
                      }}
                    />
                  </div>

                  <strong>{score.toFixed(1)}</strong>
                </div>
              );
            })}

          </>
        ) : (
          <p className="muted">
            ☆ Not rated yet
          </p>
        )}

        <PartyRating onRate={onRate} />

      </div>

      <p className="muted">
        {v.reports} reports · {
          v.updated
            ? new Date(v.updated).toLocaleString()
            : 'Demo crowd level'
        }
      </p>

      <CrowdReport onReport={onReport} />

    </article>
  );
}
