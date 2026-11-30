import {describe,it,expect} from 'vitest';
import {combinedSale} from './saleSummary';
describe('combined sale',()=>{
 it('adds INR values for each market independently',()=>{
  expect(combinedSale(3375000,94920,false,false)).toEqual({total:3469920,partial:false});
  expect(combinedSale(3000000,85000,false,false).total).toBe(3085000);
 });
 it('does not imply complete totals when inputs are missing',()=>{
  expect(combinedSale(null,94920,false,false).total).toBeNull();
  expect(combinedSale(100,200,true,false).partial).toBe(true);
  expect(combinedSale(100,200,false,true).partial).toBe(true);
  expect(combinedSale(0,0,false,false).total).toBe(0);
 });
});
