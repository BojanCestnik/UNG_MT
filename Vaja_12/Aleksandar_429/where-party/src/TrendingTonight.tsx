
import type { Venue } from './types';

type Props = {
  venues: Venue[];
};

function getAverageRating(venue: Venue): number {
  const ratings = venue.ratings ?? [];

  if (ratings.length === 0) return 0;

  return ratings.reduce(
    (sum, rating) =>
      sum +
      rating.music +
      rating.atmosphere +
      rating.prices +
      rating.location,
    0
  ) / (ratings.length * 4);
}

function getTrendingScore(venue: Venue): number {

  const average = getAverageRating(venue);

  const crowdScore = {
    Empty: 0,
    Lively: 0.5,
    Packed: 1
  };

  const ratingPoints = (average / 5) * 60;

  const crowdPoints = crowdScore[venue.crowd] * 30;

  const reportPoints = Math.min(venue.reports / 10, 1) * 10;

  return ratingPoints + crowdPoints + reportPoints;
}

export default function TrendingTonight({ venues }: Props) {

  const trending = venues
    .map(venue => ({
      venue,
      average: getAverageRating(venue),
      score: getTrendingScore(venue)
    }))
    .sort((a, b) =>
      b.score - a.score ||
      b.average - a.average ||
      a.venue.name.localeCompare(b.venue.name)
    )
    .slice(0, 5);

  return (
    <section className="trending-section">

      <div className="trending-header">

        <p className="accent uppercase tracking-widest">
          Discover your next party
        </p>

        <h2 className="text-3xl font-black">
          🔥 Trending Tonight
        </h2>

        <p className="muted">
          Discover the top 5 parties in Ljubljana.
        </p>

        <p className="muted text-sm">
          Rankings are based on local ratings,
          crowd levels and crowd reports.
        </p>

      </div>

      <div className="trending-list">

        {trending.map(({ venue, average, score }, index) => (

          <article
            key={venue.id}
            className={
              `trending-card ${index === 0 ? 'trending-first' : ''}`
            }
          >

            <div className="trending-rank">
              #{index + 1}
            </div>

            <div className="trending-info">

              {index === 0 && (
                <span className="trending-badge">
                  🔥 HOTTEST PARTY
                </span>
              )}

              <h3 className="text-xl font-bold">
                {venue.name}
              </h3>

              <p className="muted text-sm">
                {venue.address}
              </p>

              <div className="flex gap-2 flex-wrap">

                <span className="pill">
                  {venue.genre}
                </span>

                <span
                  className={'pill ' + venue.crowd.toLowerCase()}
                >
                  {venue.crowd}
                </span>

              </div>

              <p className="muted text-sm">
                {venue.ratings?.length ?? 0} ratings
                {' · '}
                {venue.reports} crowd reports
              </p>

              <div className="trending-progress">

                <div className="trending-progress-label">
                  <span>Trending score</span>
                  <strong>{score.toFixed(1)} / 100</strong>
                </div>

                <div className="trending-bar">

                  <div
                    className="trending-bar-fill"
                    style={{ width: `${score}%` }}
                  />

                </div>

              </div>

            </div>

            <div className="trending-rating">

              <strong>
                {average > 0
                  ? `★ ${average.toFixed(1)}`
                  : '☆ —'}
              </strong>

              <span className="muted text-sm">
                {average > 0 ? 'out of 5' : 'Not rated'}
              </span>

            </div>

          </article>

        ))}

      </div>

      <div className="trending-explanation">

        <h3 className="font-bold">
          How does Trending work?
        </h3>

        <p className="muted text-sm">
          Rankings automatically update when you rate
          a venue or submit a crowd report.
        </p>

        <div className="trending-weights">

          <div>
            <strong>60%</strong>
            <span>Party ratings</span>
          </div>

          <div>
            <strong>30%</strong>
            <span>Crowd level</span>
          </div>

          <div>
            <strong>10%</strong>
            <span>Crowd reports</span>
          </div>

        </div>

        <p className="muted text-sm">
          Demo mode: rankings use local data and
          simulated initial crowd levels.
        </p>

      </div>

    </section>
  );
}
