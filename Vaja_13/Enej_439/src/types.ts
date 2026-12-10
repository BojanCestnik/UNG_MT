// Pijača: factor je odstotek, ki šteje za hidracijo (voda 100 %)
export type Drink = { id: string; name: string; emoji: string; factor: number }

// Zapis: eff je količina, ki šteje za cilj; shranimo jo ob vnosu,
// zato se zgodovina ne spremeni, če pijačo kasneje izbrišemo
export type Entry = { id: number; date: string; time: string; drinkId: string; ml: number; eff: number }
