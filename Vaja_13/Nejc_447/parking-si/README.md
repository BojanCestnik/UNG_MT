# Parking SI

Parking SI is a mobile-first React web application prototype for exploring illustrative parking locations across Slovenia. It uses React, TypeScript, Vite, Tailwind CSS v4 and Leaflet/OpenStreetMap. Parking reports are stored locally in the current browser; there is no shared backend and sample availability values are not live.

## Requirements

- Node.js 20.19+ or 22.12+ (npm is included with Node.js)
- Internet connection while installing dependencies and loading OpenStreetMap tiles
- A modern browser; location lookup requires permission and a secure context (localhost is supported)

## Start the app

1. Extract `Parking-SI.zip`.
2. Open a terminal in the extracted `parking-si` folder.
3. Run:

   ```sh
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite, usually `http://localhost:5173`.

To make a production build, run `npm run build`. To preview that build, run `npm run preview`.

If you use pnpm, the equivalent commands are `pnpm install`, `pnpm dev`, `pnpm build` and `pnpm preview`.

## Project structure

- `src/App.tsx` owns application state, persistence, search, filters and list/map/detail navigation.
- `src/components.tsx` contains `Header`, `Overview`, `ControlsBar`, `ParkingCard`, `ParkingDetails`, `StatusBadge`, `OccupancyBar` and `ParkingButtons`.
- `src/MapView.tsx` creates and cleans up the Leaflet map, displays parking markers and supports map selection and focus.
- `src/parkingLogic.ts` contains pure parking, status, filtering, sorting, distance and summary functions.
- `src/storage.ts` is the only module that reads or writes `localStorage` and validates stored values against the current parking dataset.
- `src/data/parkings.json` contains the illustrative parking dataset. Add a parking there and it is added to the application automatically.

## What's included

- Refreshed responsive visual design with a navy/blue identity, lighter surfaces, improved spacing and modern cards.
- Overview panel with estimated available-space totals and a status distribution.
- Switch between a parking list and a full map view.
- Leaflet map with status-coloured markers, popups and links to parking details.
- Search by parking name, city or address; region and price/availability filters.
- Browser geolocation and nearest-parking sorting.
- Parking detail view, occupancy bars, report actions and OpenStreetMap directions.
- Responsive mobile, tablet and desktop layouts, keyboard focus styling and reduced-motion support.
- Safer local state validation and capacity clamping. A departure report can always be completed when the user is marked as parked, even if the current count is already at capacity; the count is capped at total capacity.

## Local data and limitations

The included 26 parking records are illustrative examples distributed across Slovenian towns. Their prices, capacities, opening hours, coordinates and initial availability have not been verified as authoritative live parking information. Confirm each record with its operator or another reliable source before public release.

The `parkingState` localStorage entry contains reported free-space counts and timestamps, the user's parked status per parking lot, and UI filters/sorting. Reports are private to the current browser and device; they are not sent to other drivers or synchronized across devices. The app must not be presented as a live nationwide availability service until a shared backend and trusted data sources are added.

OpenStreetMap tiles require an internet connection and are subject to the OpenStreetMap tile usage policy. Browser geolocation requires user permission.

## Build and verification

Run `npm run build` after installing dependencies to perform the TypeScript and Vite production build checks. The ZIP does not include `node_modules`; dependencies must be installed locally. No separate lint or automated test framework is configured.
