import {describe,it,expect} from 'vitest';
import {calculateExtraction,DEFAULT_DEFECTIVE,DEFAULT_YIELDS} from './extraction';
describe('battery extraction',()=>{
  it('defaults to five percent defective batteries',()=>{
    expect(DEFAULT_DEFECTIVE).toBe('5');
    const r=calculateExtraction('48',DEFAULT_DEFECTIVE,DEFAULT_YIELDS);
    expect(r.usable).toBeCloseTo(45.6);
    expect(r.weights.blackMass).toBeCloseTo(22.8);
    expect(r.weights.copper).toBeCloseTo(3.648);
    expect(r.weights.aluminium).toBeCloseTo(2.28);
    expect(r.weights.steel).toBeCloseTo(7.752);
  });
  it('deducts defective batteries before applying yields',()=>{
    const r=calculateExtraction('10','10',DEFAULT_YIELDS);
    expect(r.usable).toBe(9);expect(r.weights).toEqual({blackMass:4.5,copper:0.72,aluminium:0.45,steel:1.53});
  });
  it('rejects invalid inputs and excess recovery',()=>{
    expect(calculateExtraction('10','101',DEFAULT_YIELDS).valid).toBe(false);
    expect(calculateExtraction('10','0',{...DEFAULT_YIELDS,blackMass:'99'}).valid).toBe(false);
    expect(calculateExtraction('','0',DEFAULT_YIELDS).valid).toBe(false);
  });
  it('supports zero usable material',()=>expect(calculateExtraction('10','100',DEFAULT_YIELDS).weights.blackMass).toBe(0));
});
