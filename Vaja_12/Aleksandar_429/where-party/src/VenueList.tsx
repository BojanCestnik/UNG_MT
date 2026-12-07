
import type {
  Venue,
  Crowd,
  PartyRating
} from './types';

import VenueCard from './VenueCard';

type Props = {
  venues: Venue[];
  favourites: number[];
  onFavourite: (id: number) => void;
  onReport: (id: number, c: Crowd) => void;
  onRate: (id: number, rating: PartyRating) => void;
};

export default function VenueList({
  venues,
  favourites,
  onFavourite,
  onReport,
  onRate
}: Props) {

  return venues.length ? (

    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

      {venues.map(v => (
        <VenueCard
          key={v.id}
          venue={v}
          favourite={favourites.includes(v.id)}
          onFavourite={() => onFavourite(v.id)}
          onReport={c => onReport(v.id, c)}
          onRate={rating => onRate(v.id, rating)}
        />
      ))}

    </div>

  ) : (

    <p className="panel">
      No venues match your filters.
    </p>

  );
}
