import type { ImportedMarket } from './domain';
export const BYPRODUCTS = ['copper', 'aluminium', 'steel'] as const;
export type Byproduct = typeof BYPRODUCTS[number];
export function benchmarkInrKg(market: ImportedMarket | null, metal: Byproduct, fx: number | null): number | null {
  const quote = market?.prices[metal];
  if (!quote || quote.priceUsdPerTonne <= 0 || fx === null || !Number.isFinite(fx) || fx <= 0) return null;
  return quote.priceUsdPerTonne * fx / 1000;
}
export function byproductValue(weight: string, price: string, payable: string): number | null {
  if ([weight, price, payable].some(v => v.trim() === '')) return null;
  const [w,p,r] = [weight,price,payable].map(Number);
  if (![w,p,r].every(Number.isFinite) || w < 0 || p < 0 || r < 0 || r > 100) return null;
  const value = w * p * r / 100;
  return Number.isFinite(value) ? value : null;
}
