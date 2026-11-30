import {describe, expect, it} from 'vitest';
import {buildMarketPricePrompt} from './aiPrompt';

describe('research prompt',()=>{
 it('requests both exact market source schemas, metal names and proper dates',()=>{
   const p=buildMarketPricePrompt();
   expect(p).toContain('https://www.metal.com/');
   expect(p).toContain('https://www.lme.com/');
   expect(p).toContain('date (YYYY-MM-DD)');
   expect(p).toContain('source_url');
   expect(p).toMatch(/previous/i);
   expect(p).toContain('\"price\":null');
   expect((p.match(/"metal":"Lithium"/g)||[]).length).toBe(2);
   expect((p.match(/"metal":"Manganese"/g)||[]).length).toBe(2);
   expect((p.match(/"unit": "metric_tonne"/g)||[]).length).toBe(2);
 });
});

describe('selected market research prompt',()=>{
 it.each(['lme','smm'] as const)('requests only %s', market=>{
   const p=buildMarketPricePrompt([market]);
   expect(p).toContain('OUTPUT EXACTLY ONE');
   expect(p).toContain(market==='lme'?'https://www.lme.com/':'https://www.metal.com/');
   expect(p).not.toContain(market==='lme'?'https://www.metal.com/':'https://www.lme.com/');
   expect((p.match(/"metal":"Lithium"/g)||[]).length).toBe(1);
   expect(p).not.toContain(market==='lme'?'For SMM choose':'For LME research');
 });
 it('returns no prompt when neither market is selected',()=>expect(buildMarketPricePrompt([])).toBe(''));
 it('returns both markets in stable order',()=>expect(buildMarketPricePrompt(['lme','smm'])).toBe(buildMarketPricePrompt(['smm','lme'])));
});

it('checks all LME categories and selects the highest verified comparable price',()=>{
 const p=buildMarketPricePrompt(['lme']);
 for (const instruction of ['ALL THREE', 'Do not stop', 'latest verified dated quotation', 'HIGHEST numeric price', 'regardless of category or quote date', "winning candidate's price, price_type, exact benchmark, actual quote date and original source_url", 'break ties', 'only like-for-like chemical products', 'only the winning row']) {
   expect(p).toContain(instruction);
 }
 expect(p).toContain('"price":0,"price_type":"nothing"');
 expect(buildMarketPricePrompt(['smm'])).not.toContain('price_type');
 expect(buildMarketPricePrompt(['smm'])).not.toContain('HIGHEST numeric price');
 expect(buildMarketPricePrompt()).toContain('HIGHEST numeric price');
});


it('researches the India steel scrap contract and labels the front-month proxy accurately',()=>{
 const p=buildMarketPricePrompt(['lme']);
 for(const instruction of ['LME Steel Scrap CFR India (Platts)', 'code SI', 'https://www.lme.com/Metals/Ferrous/LME-Steel-CFR-India-Platts', 'https://www.lme.com/en/market-data/reports-and-data/lme-closing-prices', 'M1 (front-month)', 'price_type: "current"', 'Do not select M3', 'classify Platts as Fastmarkets', 'Do not return zero merely']) expect(p).toContain(instruction);
 expect(buildMarketPricePrompt(['smm'])).not.toContain('LME STEEL EXCEPTION');
 expect(buildMarketPricePrompt()).toContain('LME STEEL EXCEPTION');
});
