# Vodni dnevnik

Mobilna aplikacija (PWA) za beleženje pijač: različne pijače, točna količina, lastne pijače,
dnevni cilj in zgodovina zadnjih 7 dni. React + TypeScript, Vite, Tailwind CSS v4. Brez dodatnih paketov.

## Zagon

```
npm install
npm run dev
```

Končna različica: `npm run build` (mapa `dist`). Servisni delavec deluje samo v končni različici.
Namestitev na telefon: odprite objavljeno stran v brskalniku in izberite »Dodaj na začetni zaslon«.

## Podatki

Podatki so v bazi IndexedDB v telefonu (shrani `src/db.ts`), delujejo brez interneta.
Ker bazo pozna samo `src/db.ts`, jo je mogoče zamenjati z oblačno bazo (npr. Supabase).

## Zgradba

- `src/useData.ts` stanje in zapisovanje v bazo
- `src/App.tsx` izbira zaslona
- `src/components/` TodayView, DrinksView, HistoryView, TabBar, WaterGlass
- `src/types.ts`, `src/drinks.ts` tipi in privzete pijače
- `public/` manifest, service worker, ikone
