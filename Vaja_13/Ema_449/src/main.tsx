import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Page = 'Domov' | 'Izdelki' | 'Trgovine' | 'Moj seznam';

interface ShoppingItem {
  id: number;
  quantity: number;
  purchased: boolean;
}

interface Offer {
  id: number;
  name: string;
  emoji: string;
  category: string;
  store: string;
  base: number;
  price: number;
  end: string;
  start: string;
}

const stores = ['Mercator', 'Spar', 'Lidl', 'Hofer', 'Tuš'];
const categories = ['Mlečni izdelki', 'Pekovski izdelki', 'Sadje in zelenjava', 'Pijače', 'Sladki izdelki', 'Mesni izdelki', 'Druga živila'];
const items = [
  ['Mleko 1 L', '🥛', 1.49, 'Mlečni izdelki'],
  ['Jajca 10 kos', '🥚', 3.49, 'Druga živila'],
  ['Kruh 500 g', '🍞', 2.29, 'Pekovski izdelki'],
  ['Banane 1 kg', '🍌', 1.99, 'Sadje in zelenjava'],
  ['Jabolka 1 kg', '🍎', 2.49, 'Sadje in zelenjava'],
  ['Testenine 500 g', '🍝', 1.89, 'Druga živila'],
  ['Riž 1 kg', '🍚', 3.29, 'Druga živila'],
  ['Jogurt 500 g', '🥛', 1.79, 'Mlečni izdelki'],
  ['Sir 250 g', '🧀', 3.99, 'Mlečni izdelki'],
  ['Kava 250 g', '☕', 5.49, 'Pijače'],
  ['Paradižnik 1 kg', '🍅', 3.49, 'Sadje in zelenjava'],
  ['Krompir 2 kg', '🥔', 3.99, 'Sadje in zelenjava'],
  ['Piščančje prsi 500 g', '🍗', 6.49, 'Mesni izdelki'],
  ['Pomaranče 1 kg', '🍊', 2.69, 'Sadje in zelenjava'],
  ['Čokolada 100 g', '🍫', 2.19, 'Sladki izdelki'],
  ['Olivno olje 1 L', '🫒', 12.99, 'Druga živila'],
  ['Moka 1 kg', '🌾', 1.39, 'Pekovski izdelki'],
  ['Sladkor 1 kg', '🧂', 1.69, 'Druga živila'],
  ['Tuna 160 g', '🐟', 2.99, 'Mesni izdelki'],
  ['Korenje 1 kg', '🥕', 1.79, 'Sadje in zelenjava'],
  ['Maslo 250 g', '🧈', 3.49, 'Mlečni izdelki'],
  ['Ovseni kosmiči 500 g', '🥣', 2.29, 'Druga živila'],
  ['Sok 1 L', '🧃', 2.49, 'Pijače'],
  ['Kumare 1 kg', '🥒', 2.59, 'Sadje in zelenjava'],
  ['Zobna pasta', '🪥', 4.29, 'Druga živila'],
] as const;

function dateFromToday(days: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

const offers: Offer[] = items.flatMap(([name, emoji, base, category], i) =>
  stores.map((store, j) => {
    const endDays = [-3, 0, 1, 3, 7, 12][(i + j) % 6];
    return {
      id: i * 5 + j,
      name,
      emoji,
      category,
      store,
      base,
      price: Math.round(base * (0.65 + ((i * 7 + j * 3) % 8) * 0.045) * 100) / 100,
      start: dateFromToday(-30),
      end: dateFromToday(endDays),
    };
  }),
);

const eur = (n: number): string => n.toFixed(2).replace('.', ',') + ' €';

function active(offer: Offer): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(offer.start + 'T00:00:00');
  const end = new Date(offer.end + 'T23:59:59');
  return today >= start && today <= end;
}

function price(offer: Offer): number {
  return active(offer) ? offer.price : offer.base;
}

function discount(offer: Offer): number {
  return active(offer) ? Math.round((1 - offer.price / offer.base) * 100) : 0;
}

function remaining(offer: Offer): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(offer.end + 'T00:00:00');
  return Math.ceil((end.getTime() - today.getTime()) / 86400000);
}

function expiration(offer: Offer): string {
  if (!active(offer)) return 'Akcija je potekla';
  const days = remaining(offer);
  if (days === 0) return 'Akcija poteče danes';
  if (days === 1) return 'Akcija poteče jutri';
  return `Še ${days} dni do konca akcije`;
}

function readShoppingList(): ShoppingItem[] {
  try {
    const saved = JSON.parse(localStorage.getItem('smart-cart') || '[]') as unknown;
    if (!Array.isArray(saved)) return [];
    if (saved.every((item) => typeof item === 'number')) {
      return (saved as number[]).map((id) => ({ id, quantity: 1, purchased: false }));
    }
    return saved.flatMap((item) => {
      if (typeof item !== 'object' || item === null || !('id' in item) || typeof item.id !== 'number') return [];
      return [{
        id: item.id,
        quantity: 'quantity' in item && typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1,
        purchased: 'purchased' in item && typeof item.purchased === 'boolean' ? item.purchased : false,
      }];
    });
  } catch {
    return [];
  }
}

function readNumbers(key: string): number[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]') as unknown;
    return Array.isArray(saved) ? saved.filter((item): item is number => typeof item === 'number') : [];
  } catch {
    return [];
  }
}

interface NavigationProps {
  page: Page;
  setPage: (page: Page) => void;
  cartCount: number;
}

function Navigation({ page, setPage, cartCount }: NavigationProps) {
  const links: Array<{ page: Page; label: string; icon: string }> = [
    { page: 'Domov', label: 'Domov', icon: '⌂' },
    { page: 'Izdelki', label: 'Izdelki', icon: '▦' },
    { page: 'Trgovine', label: 'Trgovine', icon: '◉' },
    { page: 'Moj seznam', label: 'Seznam', icon: '✓' },
  ];
  return (
    <nav className="bottom-nav" aria-label="Glavna navigacija">
      {links.map((link) => (
        <button type="button" key={link.page} className={page === link.page ? 'active' : ''} onClick={() => setPage(link.page)}>
          <span>{link.icon}</span>
          <small>{link.label}{link.page === 'Moj seznam' && cartCount ? ` (${cartCount})` : ''}</small>
        </button>
      ))}
    </nav>
  );
}

interface ProductCardProps {
  offer: Offer;
  cart: ShoppingItem[];
  favorites: number[];
  toggleCart: (id: number) => void;
  toggleFavorite: (id: number) => void;
}

function ProductCard({ offer, cart, favorites, toggleCart, toggleFavorite }: ProductCardProps) {
  const isFavorite = favorites.includes(offer.id);
  const inCart = cart.some((item) => item.id === offer.id);
  return (
    <article className="product-card">
      <button type="button" className={`favorite ${isFavorite ? 'selected' : ''}`} onClick={() => toggleFavorite(offer.id)} aria-label="Priljubljeno">
        {isFavorite ? '♥' : '♡'}
      </button>
      <div className="emoji">{offer.emoji}</div>
      <small>{offer.store}</small>
      <h3>{offer.name}</h3>
      {active(offer) ? <span className="discount">-{discount(offer)} %</span> : <span className="expired">Redna cena</span>}
      {active(offer) && <del>{eur(offer.base)}</del>}
      <strong>{eur(price(offer))}</strong>
      {active(offer) && <p className={remaining(offer) <= 1 ? 'ending' : ''}>{expiration(offer)}</p>}
      <button type="button" className="add-button" onClick={() => toggleCart(offer.id)}>
        {inCart ? '✓ Dodano' : '+ Na seznam'}
      </button>
    </article>
  );
}

function App() {
  const [page, setPage] = useState<Page>('Domov');
  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('Vse');
  const [categoryFilter, setCategoryFilter] = useState('Vse');
  const [discountOnly, setDiscountOnly] = useState(false);
  const [sort, setSort] = useState('ime');
  const [cart, setCart] = useState<ShoppingItem[]>(readShoppingList);
  const [favorites, setFavorites] = useState<number[]>(() => readNumbers('smart-favorites'));
  const [budget, setBudget] = useState<number>(() => {
    try {
      const value = Number(localStorage.getItem('smart-budget') || 0);
      return Number.isFinite(value) ? value : 0;
    } catch { return 0; }
  });

  useEffect(() => localStorage.setItem('smart-cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('smart-favorites', JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem('smart-budget', String(budget)), [budget]);

  const toggleCart = (id: number) => setCart((old) =>
    old.some((item) => item.id === id)
      ? old.filter((item) => item.id !== id)
      : [...old, { id, quantity: 1, purchased: false }],
  );
  const toggleFavorite = (id: number) => setFavorites((old) =>
    old.includes(id) ? old.filter((item) => item !== id) : [...old, id],
  );

  const resetFilters = () => {
    setStoreFilter('Vse');
    setCategoryFilter('Vse');
    setDiscountOnly(false);
    setSort('ime');
    setSearch('');
  };

  const filteredOffers = offers.filter((offer) =>
    (storeFilter === 'Vse' || offer.store === storeFilter) &&
    (categoryFilter === 'Vse' || offer.category === categoryFilter) &&
    (!discountOnly || active(offer)) &&
    offer.name.toLowerCase().includes(search.toLowerCase()),
  ).sort((a, b) => {
    if (sort === 'cena') return price(a) - price(b);
    if (sort === 'popust') return discount(b) - discount(a);
    return a.name.localeCompare(b.name, 'sl');
  });

  const activeOffers = offers.filter(active);
  const bestOffers = [...activeOffers].sort((a, b) => discount(b) - discount(a)).slice(0, 4);
  const endingSoon = [...activeOffers].filter((offer) => remaining(offer) <= 3).sort((a, b) => remaining(a) - remaining(b)).slice(0, 4);
  const selected = cart.flatMap((item) => {
    const offer = offers.find((candidate) => candidate.id === item.id);
    return offer ? [{ item, offer }] : [];
  });
  const total = selected.reduce((sum, entry) => sum + price(entry.offer) * entry.item.quantity, 0);
  const purchased = selected.filter((entry) => entry.item.purchased).length;
  const remainingCount = selected.length - purchased;

  const storeTotals = stores.map((store) => {
    const amount = selected.reduce((sum, entry) => {
      const offer = offers.find((candidate) => candidate.name === entry.offer.name && candidate.store === store);
      return sum + (offer ? price(offer) : entry.offer.base) * entry.item.quantity;
    }, 0);
    return { store, amount };
  }).sort((a, b) => a.amount - b.amount);
  const cheapestStore = storeTotals[0];
  const individualTotal = selected.reduce((sum, entry) => {
    const cheapest = Math.min(...offers.filter((offer) => offer.name === entry.offer.name).map(price));
    return sum + cheapest * entry.item.quantity;
  }, 0);
  const extraSavings = cheapestStore ? cheapestStore.amount - individualTotal : 0;

  return (
    <>
      <header>
        <button type="button" className="brand" onClick={() => setPage('Domov')}>🛒 SmartSave</button>
        <span>Nakupuj pametneje.</span>
      </header>
      <main>
        <p className="note">Študijski prototip · Cene in akcije so demonstracijski podatki.</p>

        {page === 'Domov' && (
          <>
            <section className="hero">
              <small>TVOJ PAMETNI NAKUPOVALNI POMOČNIK</small>
              <h1>Več prihrankov.<br />Manj stroškov.</h1>
              <p>Primerjaj cene in načrtuj svoj naslednji nakup.</p>
            </section>
            <input className="search" placeholder="Poišči izdelek …" value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && setPage('Izdelki')} />
            <div className="quick-grid">
              <button type="button" className="quick-card" onClick={() => setPage('Moj seznam')}><strong>{cart.length}</strong><span>izdelkov na seznamu</span></button>
              <button type="button" className="quick-card" onClick={() => setPage('Izdelki')}><strong>{favorites.length}</strong><span>priljubljenih izdelkov</span></button>
            </div>
            <section className="section">
              <div className="section-heading"><h2>Najboljše trenutne akcije</h2><button type="button" className="text-button" onClick={() => setPage('Izdelki')}>Vse akcije</button></div>
              {bestOffers.length ? <div className="products">{bestOffers.map((offer) => <ProductCard key={offer.id} offer={offer} cart={cart} favorites={favorites} toggleCart={toggleCart} toggleFavorite={toggleFavorite} />)}</div> : <p className="empty">Trenutno ni aktivnih akcij.</p>}
            </section>
            <section className="section">
              <h2>Poteče kmalu</h2>
              {endingSoon.length ? <div className="compact-list">{endingSoon.map((offer) => <div className="compact-line" key={offer.id}><span className="small-emoji">{offer.emoji}</span><div><strong>{offer.name}</strong><small>{offer.store} · {expiration(offer)}</small></div><b>{eur(price(offer))}</b></div>)}</div> : <p className="empty">Kmalu ne poteče nobena akcija.</p>}
            </section>
            <section className="section">
              <h2>Kategorije</h2>
              <div className="category-grid">{categories.map((category) => <button type="button" key={category} onClick={() => { setCategoryFilter(category); setPage('Izdelki'); }}>{category}</button>)}</div>
            </section>
          </>
        )}

        {page === 'Izdelki' && (
          <section className="section">
            <h2>Izdelki in primerjava cen</h2>
            <input className="search" placeholder="Poišči izdelek …" value={search} onChange={(event) => setSearch(event.target.value)} />
            <div className="filter-grid">
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Kategorija"><option value="Vse">Vse kategorije</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>
              <select value={storeFilter} onChange={(event) => setStoreFilter(event.target.value)} aria-label="Trgovina"><option value="Vse">Vse trgovine</option>{stores.map((store) => <option key={store}>{store}</option>)}</select>
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Razvrsti"><option value="ime">Po imenu</option><option value="cena">Po ceni</option><option value="popust">Po popustu</option></select>
            </div>
            <div className="filter-actions"><label><input type="checkbox" checked={discountOnly} onChange={(event) => setDiscountOnly(event.target.checked)} /> Samo akcijske cene</label><button type="button" onClick={resetFilters}>Ponastavi filtre</button></div>
            {filteredOffers.length ? <div className="products">{filteredOffers.map((offer) => <ProductCard key={offer.id} offer={offer} cart={cart} favorites={favorites} toggleCart={toggleCart} toggleFavorite={toggleFavorite} />)}</div> : <p className="empty">Ni izdelkov, ki bi ustrezali filtrom.</p>}
            <h2 className="comparison-heading">Primerjava cen po izdelkih</h2>
            {items.filter(([name, , , category]) => name.toLowerCase().includes(search.toLowerCase()) && (categoryFilter === 'Vse' || category === categoryFilter)).map(([name, emoji]) => {
              const rows = offers.filter((offer) => offer.name === name && (storeFilter === 'Vse' || offer.store === storeFilter)).sort((a, b) => price(a) - price(b));
              if (!rows.length) return null;
              return <section className="compare-card" key={name}><h3>{emoji} {name}</h3>{rows.map((offer, index) => <div className={`line ${index === 0 ? 'cheapest' : ''}`} key={offer.id}><span>{offer.store}{index === 0 ? ' · Najceneje' : ''}</span><span className="line-price">{active(offer) && <del>{eur(offer.base)}</del>}<b>{eur(price(offer))}</b></span><button type="button" onClick={() => toggleCart(offer.id)}>{cart.some((item) => item.id === offer.id) ? '✓' : '+'}</button></div>)}</section>;
            })}
          </section>
        )}

        {page === 'Trgovine' && (
          <section className="section">
            <h2>Trgovine in akcije</h2>
            <div className="store-filter">{['Vse', ...stores].map((store) => <button type="button" className={storeFilter === store ? 'active' : ''} key={store} onClick={() => setStoreFilter(store)}>{store}</button>)}</div>
            {activeOffers.filter((offer) => storeFilter === 'Vse' || offer.store === storeFilter).length ? <div className="products">{activeOffers.filter((offer) => storeFilter === 'Vse' || offer.store === storeFilter).map((offer) => <ProductCard key={offer.id} offer={offer} cart={cart} favorites={favorites} toggleCart={toggleCart} toggleFavorite={toggleFavorite} />)}</div> : <p className="empty">Za izbrano trgovino trenutno ni aktivnih akcij.</p>}
          </section>
        )}

        {page === 'Moj seznam' && (
          <section className="section">
            <h2>Moj nakupovalni seznam ({cart.length})</h2>
            <div className="budget-card">
              <label htmlFor="budget">Proračun (€)</label>
              <input id="budget" type="number" min="0" step="0.01" value={budget || ''} placeholder="0,00" onChange={(event) => setBudget(Number(event.target.value))} />
              <div className={`budget-total ${budget > 0 && total > budget ? 'over' : ''}`}><span>Skupni strošek</span><strong>{eur(total)}</strong></div>
              {budget > 0 && <p className={total > budget ? 'over-text' : 'within'}>{total > budget ? `Presežen proračun: ${eur(total - budget)}` : `Preostanek: ${eur(budget - total)}`}</p>}
              {budget > 0 && <div className="progress"><span className={total > budget ? 'over-bar' : ''} style={{ width: `${Math.min(total / budget * 100, 100)}%` }} /></div>}
            </div>
            {selected.length ? <>
              <div className="list-summary"><span>Kupljeno: <strong>{purchased}</strong></span><span>Preostalo: <strong>{remainingCount}</strong></span></div>
              {selected.map(({ item, offer }) => <div className={`list-line ${item.purchased ? 'purchased' : ''}`} key={item.id}>
                <input type="checkbox" checked={item.purchased} onChange={() => setCart((old) => old.map((entry) => entry.id === item.id ? { ...entry, purchased: !entry.purchased } : entry))} aria-label={`Označi kot kupljeno: ${offer.name}`} />
                <span className="small-emoji">{offer.emoji}</span>
                <div className="list-name"><strong>{offer.name}</strong><small>{offer.store} · {eur(price(offer))} kos</small></div>
                <div className="quantity"><button type="button" onClick={() => setCart((old) => old.map((entry) => entry.id === item.id ? { ...entry, quantity: Math.max(1, entry.quantity - 1) } : entry))}>−</button><span>{item.quantity}</span><button type="button" onClick={() => setCart((old) => old.map((entry) => entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry))}>+</button></div>
                <strong>{eur(price(offer) * item.quantity)}</strong>
                <button type="button" className="remove" onClick={() => toggleCart(item.id)}>Odstrani</button>
              </div>)}
              <div className="list-actions"><button type="button" onClick={() => setCart((old) => old.filter((item) => !item.purchased))} disabled={purchased === 0}>Odstrani kupljeno</button><button type="button" className="danger" onClick={() => { if (window.confirm('Ali želiš izbrisati celoten nakupovalni seznam?')) setCart([]); }}>Počisti seznam</button></div>
              <section className="optimization"><h3>Pametna optimizacija nakupa</h3>{cheapestStore && <div className="optimization-line"><span>Vse izdelke najceneje pri eni trgovini</span><strong>{eur(cheapestStore.amount)} · {cheapestStore.store}</strong></div>}<div className="optimization-line"><span>Najnizje cene posameznih izdelkov</span><strong>{eur(individualTotal)} · več trgovin</strong></div><p className="saving">Možen dodaten prihranek: <strong>{eur(Math.max(0, extraSavings))}</strong></p></section>
            </> : <p className="empty">Seznam je še prazen. Dodaj izdelke iz akcij ali primerjave cen.</p>}
            <section className="section"><div className="section-heading"><h3>Priljubljeni izdelki</h3><button type="button" className="text-button" onClick={() => setPage('Izdelki')}>Prikaži vse</button></div>{favorites.length ? <div className="favorite-grid">{favorites.flatMap((id) => { const offer = offers.find((candidate) => candidate.id === id); return offer ? [<div className="favorite-item" key={id}><button type="button" onClick={() => toggleFavorite(id)}>♥</button><span>{offer.emoji}</span><strong>{offer.name}</strong></div>] : []; })}</div> : <p className="empty">Nimaš še priljubljenih izdelkov.</p>}</section>
          </section>
        )}
      </main>
      <Navigation page={page} setPage={setPage} cartCount={cart.length} />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
