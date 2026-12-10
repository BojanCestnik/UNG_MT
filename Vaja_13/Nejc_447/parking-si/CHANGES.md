# Changes in this updated version

- Refreshed the visual design with a more polished navy/blue brand, clearer typography, updated cards, softer surfaces and responsive spacing.
- Added a dedicated switch between the parking list and the interactive map.
- Made the map retain its selected parking focus instead of resetting to all markers after every state update.
- Escaped parking text before rendering it inside Leaflet popups.
- Improved deterministic sorting by using the parking name as a tie-breaker.
- Fixed the departure edge case: a user marked as parked can complete the departure action even if the free-space count is already at capacity; the count remains capped at the total capacity.
- Strengthened localStorage validation and clamps saved free-space values to the current parking capacity.
- Corrected one sample parking ID and a leading whitespace in an address.
- Updated the README with the current structure, features and sample-data limitations.

The included parking records remain illustrative examples, not a verified nationwide directory. No additional parking data has been invented or represented as verified.
