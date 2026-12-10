# ShopWallet

ShopWallet is a personal wallet for keeping shopping coupons in one place. It is designed for everyday shoppers of different ages and technical experience, with clear navigation, readable coupon cards and straightforward actions.

## Features

- **Dashboard:** See active coupons, coupons expiring soon and savings recorded for used coupons.
- **Add, edit and delete coupons:** Enter store, coupon title, category, discount, validity dates and an optional code. Editing updates the existing coupon; deleting asks for confirmation.
- **Search and sorting:** Search by store, title, discount or code. On My Coupons, sort by expiration date or store name.
- **Favourite Stores:** Favourite a coupon with its heart button. Favourite brands appear once; selecting one shows its associated coupons, including used and expired coupons.
- **Expiration and archive:** Coupons can be upcoming, active, expired or used. Upcoming coupons cannot be marked as used. Expired and used coupons appear in separate Archive groups.
- **Savings:** Mark a coupon as used and optionally record the amount saved. Savings totals include only amounts the user actually records.
- **Coupon details and code copying:** View a coupon's information and copy its code when one is available.
- **Coupon photos:** Take a photo or upload an image when adding or editing a coupon. Photos are resized and compressed in the browser, saved with the coupon in localStorage, and shown as a card thumbnail and in coupon details. Photos are optional and can be replaced or removed.
- **Persistence:** Coupons remain available after refreshing the browser. A new wallet starts empty.

## React components and data flow

`App` is the main component. It owns coupon data, the current page, search and sort values, and modal selection. It calculates the coupon lists and totals, then passes data and typed callbacks to child components.

The five main components have distinct responsibilities:

- **Sidebar** displays the ShopWallet brand and navigation; it calls a typed callback when the selected page changes.
- **Header** displays the current page title and profile mark.
- **Dashboard** displays dashboard statistics, search and sorting controls, coupon lists and page-specific content.
- **CouponCard** displays an individual coupon and invokes callbacks for actions such as favouriting, marking it used, editing, deleting and viewing details.
- **App** coordinates these components and owns the shared application state.

Supporting components keep related UI focused:

- **FavouriteStores** groups favourited coupons by brand and displays each brand once.
- **AddCouponModal** handles adding and editing coupons.
- **SavingsModal** collects the amount saved when a coupon is marked as used.
- **CouponDetailsModal** displays full coupon details and handles copying an available code.

State flows down from `App` to child components through typed props. User actions flow back through callback props, so `App` can update the shared coupon state and the affected views.

## State and localStorage

Coupon data and shared interface state are managed with React `useState` in `App`. Coupon forms keep their field values in the form component. Typed `Coupon`, `CouponFormData`, page and sort types are defined in `src/types.ts`.

ShopWallet stores coupons, including optional compressed JPEG photo data, under the `shopwallet-coupons` localStorage key. Photos are limited to 16 MB before processing, resized to at most 1280 pixels on the longest edge, and compressed to fit within a 400,000-character data URL. No photo data leaves the browser. If a browser storage write fails, the interface reports the error and suggests removing or reducing the photo. On startup, the app reads and validates saved data; if no data exists, the wallet starts with an empty list. Exact known development fixtures are removed during startup while other valid saved coupons are retained. Older saved coupons without a start date remain readable. Invalid saved data is not overwritten until the user makes a coupon change. Storage errors are reported without preventing the rest of the interface from rendering.

## Design

The visual design uses deep navy `#202B3C`, warm white `#FAF9F6`, soft beige `#EAE8E2`, muted blue `#5276A5`, sage green `#78917C` and terracotta `#D97757`. White coupon cards, subtle shadows, restrained corners and responsive spacing keep the interface readable. Sage indicates positive states; terracotta is reserved for expiration warnings and errors.

## Success criteria

ShopWallet is successful when:

1. Users can add, edit and delete coupons.
2. Users can search and sort coupons.
3. Coupon information persists after refreshing the browser.
4. Users can manage favourite stores and archived coupons.
5. Total savings equal the sum of recorded savings for used coupons, without counting active coupons.
6. The interface is usable on desktop and mobile.
7. `npm run build` and `npm run lint` both pass.

## Run and check

- `npm run dev` starts the development server.
- `npm run build` checks TypeScript and creates a production build.
- `npm run lint` runs the project linter.

Keep the code clean and readable — this will be used to teach React fundamentals, so prefer clarity over cleverness.
