
import { useState } from 'react';
import type { PartyRating as Rating } from './types';

type Props = {
  onRate: (rating: Rating) => void;
};

const categories = [
  { key: 'music', label: 'Music' },
  { key: 'atmosphere', label: 'Atmosphere' },
  { key: 'prices', label: 'Prices' },
  { key: 'location', label: 'Location' }
] as const;

const emptyRating: Rating = {
  music: 0,
  atmosphere: 0,
  prices: 0,
  location: 0
};

export default function PartyRating({ onRate }: Props) {

  const [rating, setRating] = useState<Rating>(emptyRating);
  const [isOpen, setIsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const complete = Object.values(rating).every(
    value => value > 0
  );

  const average = (
    rating.music +
    rating.atmosphere +
    rating.prices +
    rating.location
  ) / 4;

  function submitRating() {
    if (!complete) return;

    onRate({ ...rating });
    setSubmitted(true);
    setIsOpen(false);
    setRating(emptyRating);
  }

  return (
    <div className="party-rating">

      <button
        type="button"
        className="rating-toggle"
        onClick={() => {
          setIsOpen(!isOpen);
          setSubmitted(false);
        }}
      >
        {isOpen ? 'Cancel rating' : '★ Rate this party'}
      </button>

      {submitted && (
        <p className="rating-success" role="status">
          ✓ Thank you for your rating!
        </p>
      )}

      {isOpen && (
        <div className="rating-form">

          <h3 className="font-bold">
            Rate your party experience
          </h3>

          {categories.map(category => (
            <div
              className="rating-row"
              key={category.key}
            >
              <span>{category.label}</span>

              <div className="rating-stars">

                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    className={
                      star <= rating[category.key]
                        ? 'rating-star selected'
                        : 'rating-star'
                    }
                    aria-label={
                      `${category.label}: ${star} out of 5`
                    }
                    aria-pressed={
                      rating[category.key] === star
                    }
                    onClick={() =>
                      setRating(previous => ({
                        ...previous,
                        [category.key]: star
                      }))
                    }
                  >
                    ★
                  </button>
                ))}

              </div>
            </div>
          ))}

          <div className="rating-overall">
            <span>Overall rating</span>

            <strong>
              {complete
                ? `${average.toFixed(1)} / 5`
                : '— / 5'}
            </strong>
          </div>

          <button
            type="button"
            className="rating-submit"
            disabled={!complete}
            onClick={submitRating}
          >
            Submit Rating
          </button>

        </div>
      )}

    </div>
  );
}
