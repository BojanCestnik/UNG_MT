// Podatkovna baza (IndexedDB v brskalniku). Samo ta datoteka pozna bazo,
// zato jo je kasneje mogoče zamenjati (npr. s Supabase), ne da bi spreminjali komponente.
const STORES = ['drinks', 'entries', 'settings']
let connection: Promise<IDBDatabase> | null = null

function open(): Promise<IDBDatabase> {
  connection ??= new Promise((resolve, reject) => {
    const req = indexedDB.open('vodni-dnevnik', 1)
    req.onupgradeneeded = () => STORES.forEach((s) => req.result.createObjectStore(s, { keyPath: 'id' }))
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return connection
}

async function run<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(store, mode).objectStore(store))
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export const getAll = <T>(store: string) => run<T[]>(store, 'readonly', (s) => s.getAll())
export const put = (store: string, value: object) => run(store, 'readwrite', (s) => s.put(value)).catch(() => undefined)
export const remove = (store: string, id: IDBValidKey) => run(store, 'readwrite', (s) => s.delete(id)).catch(() => undefined)
