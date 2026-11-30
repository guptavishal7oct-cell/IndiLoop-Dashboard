import { describe, expect, it } from 'vitest';
import { benchmarkInrKg, byproductValue } from './byproducts';
import { parseMarketJSON } from './importPrices';
const raw=JSON.stringify({price_date:'2026-10-13',currency:'USD',unit:'metric_tonne',prices:[{metal:'Copper',benchmark:'Copper metal',price:10000,price_type:'current'},{metal:'Steel',benchmark:'Steel scrap',price:500,price_type:'current'},{metal:'Aluminium',price:0,price_type:'nothing'}]});
describe('recovered metal valuation',()=>{
 it('converts USD/tonne and accepts steel without changing assay metals',()=>{
 const market=parseMarketJSON(raw,'lme',new Date('2026-10-14'));
 expect(benchmarkInrKg(market,'copper',85)).toBe(850);
 expect(benchmarkInrKg(market,'steel',85)).toBe(42.5);
 expect(benchmarkInrKg(market,'aluminium',85)).toBeNull();
 expect(benchmarkInrKg(market,'copper',null)).toBeNull();
 });
 it('calculates independent payables and rejects incomplete/invalid inputs',()=>{
 expect(byproductValue('100','850','80')).toBe(68000);
 expect(byproductValue('100','850','50')).toBe(42500);
 expect(byproductValue('100','','80')).toBeNull();
 expect(byproductValue('100','850','101')).toBeNull();
 expect(byproductValue('100','0','80')).toBe(0);
 });
});
