export type Page = 'Domov' | 'Izdelki' | 'Trgovine' | 'Moj seznam';

export interface Store {
  name: string;
  emoji: string;
}

export interface Product {
  id: number;
  name: string;
  emoji: string;
  category: string;
  regularPrice: number;
}

export interface Offer {
  id: number;
  productId: number;
  name: string;
  emoji: string;
  category: string;
  store: string;
  regularPrice: number;
  price: number;
  discountStart: string;
  discountEnd: string;
}

export interface ShoppingItem {
  offerId: number;
  quantity: number;
  purchased: boolean;
}

export const stores: Store[] = [
  { name: 'Mercator', emoji: 'M' },
  { name: 'Spar', emoji: 'S' },
  { name: 'Lidl', emoji: 'L' },
  { name: 'Hofer', emoji: 'H' },
  { name: 'Tuš', emoji: 'T' },
];

export const products: Product[] = [
  { id: 1, name: 'Mleko 1 L', emoji: '🥛', category: 'Mlečni izdelki', regularPrice: 1.49 },
  { id: 2, name: 'Jajca 10 kos', emoji: '🥚', category: 'Druga živila', regularPrice: 3.49 },
  { id: 3, name: 'Kruh 500 g', emoji: '🍞', category: 'Pekovski izdelki', regularPrice: 2.29 },
  { id: 4, name: 'Banane 1 kg', emoji: '🍌', category: 'Sadje in zelenjava', regularPrice: 1.99 },
  { id: 5, name: 'Jabolka 1 kg', emoji: '🍎', category: 'Sadje in zelenjava', regularPrice: 2.49 },
  { id: 6, name: 'Testenine 500 g', emoji: '🍝', category: 'Druga živila', regularPrice: 1.89 },
  { id: 7, name: 'Riž 1 kg', emoji: '🍚', category: 'Druga živila', regularPrice: 3.29 },
  { id: 8, name: 'Jogurt 500 g', emoji: '🥛', category: 'Mlečni izdelki', regularPrice: 1.79 },
  { id: 9, name: 'Sir 250 g', emoji: '🧀', category: 'Mlečni izdelki', regularPrice: 3.99 },
  { id: 10, name: 'Kava 250 g', emoji: '☕', category: 'Pijače', regularPrice: 5.49 },
  { id: 11, name: 'Paradižnik 1 kg', emoji: '🍅', category: 'Sadje in zelenjava', regularPrice: 3.49 },
  { id: 12, name: 'Krompir 2 kg', emoji: '🥔', category: 'Sadje in zelenjava', regularPrice: 3.99 },
  { id: 13, name: 'Piščančje prsi 500 g', emoji: '🍗', category: 'Mesni izdelki', regularPrice: 6.49 },
  { id: 14, name: 'Pomaranče 1 kg', emoji: '🍊', category: 'Sadje in zelenjava', regularPrice: 2.69 },
  { id: 15, name: 'Čokolada 100 g', emoji: '🍫', category: 'Sladki izdelki', regularPrice: 2.19 },
  { id: 16, name: 'Olivno olje 1 L', emoji: '🫒', category: 'Druga živila', regularPrice: 12.99 },
  { id: 17, name: 'Moka 1 kg', emoji: '🌾', category: 'Pekovski izdelki', regularPrice: 1.39 },
  { id: 18, name: 'Sladkor 1 kg', emoji: '🧂', category: 'Druga živila', regularPrice: 1.69 },
  { id: 19, name: 'Tuna 160 g', emoji: '🐟', category: 'Mesni izdelki', regularPrice: 2.99 },
  { id: 20, name: 'Korenje 1 kg', emoji: '🥕', category: 'Sadje in zelenjava', regularPrice: 1.79 },
  { id: 21, name: 'Maslo 250 g', emoji: '🧈', category: 'Mlečni izdelki', regularPrice: 3.49 },
  { id: 22, name: 'Ovseni kosmiči 500 g', emoji: '🥣', category: 'Druga živila', regularPrice: 2.29 },
  { id: 23, name: 'Sok 1 L', emoji: '🧃', category: 'Pijače', regularPrice: 2.49 },
  { id: 24, name: 'Kumare 1 kg', emoji: '🥒', category: 'Sadje in zelenjava', regularPrice: 2.59 },
  { id: 25, name: 'Zobna pasta', emoji: '🪥', category: 'Druga živila', regularPrice: 4.29 },
];

export const categories = [
  'Mlečni izdelki',
  'Pekovski izdelki',
  'Sadje in zelenjava',
  'Pijače',
  'Sladki izdelki',
  'Mesni izdelki',
  'Druga živila',
];

function dateFromToday(days: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export const offers: Offer[] = products.flatMap((product, productIndex) =>
  stores.map((store, storeIndex) => {
    const daysToEnd = [-2, 0, 1, 3, 7, 12, 20][(productIndex + storeIndex) % 7];
    const discountFactor = 0.68 + ((productIndex * 7 + storeIndex * 3) % 8) * 0.035;
    const price = Math.round(product.regularPrice * discountFactor * 100) / 100;
    return {
      id: productIndex * 5 + storeIndex + 1,
      productId: product.id,
      name: product.name,
      emoji: product.emoji,
      category: product.category,
      store: store.name,
      regularPrice: product.regularPrice,
      price,
      discountStart: dateFromToday(-30),
      discountEnd: dateFromToday(daysToEnd),
    };
  }),
);
