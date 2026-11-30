import { useState } from 'react';
import type { ImportedMarket, Market } from './domain';
import { BYPRODUCTS, benchmarkInrKg, byproductValue, type Byproduct } from './byproducts';
const names: Record<Byproduct,string> = {copper:'Copper', aluminium:'Aluminium', steel:'Steel'};
const money = (v: number | null) => v === null ? '—' : v.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2});
const defaults = (value:string): Record<Byproduct,string> => ({copper:value,aluminium:value,steel:value});
export function Byproducts({markets, smm, lme, fx}: {markets: Market[]; smm: ImportedMarket | null; lme: ImportedMarket | null; fx:number|null}) {
  const [weights,setWeights] = useState(defaults('0'));
  const [payables,setPayables] = useState(defaults('80'));
  const [overrides,setOverrides] = useState<Partial<Record<`${Market}:${Byproduct}`,string>>>({});
  const active = (['lme','smm'] as const).filter(m=>markets.includes(m));
  function price(m:Market,id:Byproduct) {
    const auto = benchmarkInrKg(m==='lme'?lme:smm,id,fx);
    return overrides[`${m}:${id}`] ?? (auto===null?'':String(Number(auto.toFixed(6))));
  }
  const total = (m:Market) => BYPRODUCTS.reduce((sum,id)=>sum+(byproductValue(weights[id],price(m,id),payables[id])??0),0);
  return <section className="table-panel byproduct-panel"><div className="panel-heading"><div><span className="overline">STEP 06</span><h2>Recovered metals valuation</h2><p>Estimate separate copper, aluminium and steel sale proceeds. These values are not included in black mass valuation.</p></div></div>
    {active.length===0 ? <p className="result-note">Select LME or SMM above to enter recovered-metal prices.</p> : <><div className="table-wrap"><table className="metal-table byproduct-table"><thead><tr><th>METAL</th><th>WEIGHT (KG)</th><th>PAYABLE (%)</th>{active.map(m=><th key={m} colSpan={3} className={`${m}-head`}>{m.toUpperCase()}</th>)}</tr><tr><th/><th/><th/>{active.map(m=><ByproductHeaders key={m}/>)}</tr></thead><tbody>{BYPRODUCTS.map(id=><tr key={id}><td><strong>{names[id]}</strong></td><td><input aria-label={`${names[id]} weight kg`} type="number" min="0" step="any" value={weights[id]} onChange={e=>setWeights(old=>({...old,[id]:e.target.value}))}/></td><td><input aria-label={`${names[id]} payable percent`} type="number" min="0" max="100" step="any" value={payables[id]} onChange={e=>setPayables(old=>({...old,[id]:e.target.value}))}/></td>{active.map(m=>{const key=`${m}:${id}` as const; const p=price(m,id); const effective=byproductValue('1',p,payables[id]); return <PriceCells key={key} label={`${m.toUpperCase()} ${names[id]}`} value={p} manual={overrides[key]!==undefined} onChange={v=>setOverrides(old=>({...old,[key]:v}))} onReset={()=>setOverrides(old=>{const next={...old};delete next[key];return next;})} effective={effective} total={byproductValue(weights[id],p,payables[id])}/>;})}</tr>)}</tbody><tfoot><tr><td colSpan={3}>KNOWN SALE PROCEEDS</td>{active.map(m=><TotalCells key={m} value={total(m)} partial={BYPRODUCTS.some(id=>byproductValue(weights[id],price(m,id),payables[id])===null && weights[id]!=='0')}/>)}</tr></tfoot></table></div><div className="table-bottom"><span>Gross INR/kg = USD/tonne × USD/INR ÷ 1,000. Net INR/kg = gross INR/kg × payable %. Sale proceeds = weight × net INR/kg. Blank prices are unavailable; enter a manual price or reset to the imported benchmark. Market totals are separate alternatives, not additive. Imported steel benchmarks may differ from recovered scrap grades.</span></div></>}
  </section>;
}
function ByproductHeaders(){return <><th>PRICE (₹/KG)</th><th>NET (₹/KG)</th><th>SALE VALUE (₹)</th></>;}
function PriceCells({label,value,manual,onChange,onReset,effective,total}:{label:string;value:string;manual:boolean;onChange:(v:string)=>void;onReset:()=>void;effective:number|null;total:number|null}){return <><td><input aria-label={`${label} price INR per kg`} type="number" min="0" step="any" value={value} placeholder="Enter price" onChange={e=>onChange(e.target.value)}/><small>{manual?'Manual override':value===''?'No usable quote / FX':'Imported benchmark'}</small>{manual&&<button className="mini-action" type="button" onClick={onReset}>Use benchmark</button>}</td><td className="mono">{money(effective)}</td><td className="mono value-cell">{money(total)}</td></>;}
function TotalCells({value,partial}:{value:number;partial:boolean}){return <><td colSpan={2}>{partial?'Partial · check inputs':'After payable %'}</td><td className="value-cell">{money(value)}</td></>;}
