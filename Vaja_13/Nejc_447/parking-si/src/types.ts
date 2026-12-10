export interface Parking { id: string; name: string; city: string; region: string; address: string; lat: number; lng: number; totalSpaces: number; pricePerHour: number; openingHours: string }
export interface Coordinates { lat: number; lng: number }
export type SortMode = 'mostFree' | 'name' | 'nearest';
export type ParkingStatus = 'free' | 'fillingUp' | 'full' | 'outdated';
export interface LiveParking { id: string; freeSpaces: number; lastUpdate: number | null }
export interface ParkingState { parkings: LiveParking[]; userParked: Record<string, boolean>; ui: { sortMode: SortMode; onlyCheap: boolean; onlyFree: boolean; region: string } }
export interface ParkingView extends Parking { freeSpaces: number; lastUpdate: number | null; distance?: number }
