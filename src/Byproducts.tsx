import { useState } from 'react';
import type { ImportedMarket, Market } from './domain';
import type { ValuationSide } from './valuation';
import { convertedInr } from './exchangeRate';
import { combinedSale } from './saleSummary';
import { BYPRODUCTS, benchmarkInrKg, byproductValue, type Byproduct } from './byproducts';
const names: Record<Byproduct,string> = {copper:'Copper', aluminium:'Aluminium', steel:'Steel'};
const money = (v: number | null) => v === null ? '—' : v.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2});
const defaults = (value:string): Record<Byproduct,string> => ({copper:value,aluminium:value,steel:value});
export function Byproducts({markets, smm, lme, fx, extractedWeights, valuation}: {markets: Market[]; smm: ImportedMarket | null; lme: ImportedMarket | null; fx:number|null; extractedWeights:Record<Byproduct,number|null>; valuation:Record<Market,ValuationSide>}) {
  const [weightOverrides,setWeights] = useState<Partial<Record<Byproduct,string>>>({});
  const weights = Object.fromEntries(BYPRODUCTS.map(id=>[id,weightOverrides[id] ?? (extractedWeights[id]===null?'':String(Number((extractedWeights[id]!*1000).toFixed(9))))])) as Record<Byproduct,string>;
  const [payables,setPayables] = useState(defaults('80'));
  const [overrides,setOverrides] = useState<Partial<Record<`${Market}:${Byproduct}`,string>>>({});
  const active = (['lme','smm'] as const).filter(m=>markets.includes(m));
  function price(m:Market,id:Byproduct) {
    const auto = benchmarkInrKg(m==='lme'?lme:smm,id,fx);
    return overrides[`${m}:${id}`] ?? (auto===null?'':String(Number(auto.toFixed(6))));
  }
  const total = (m:Market) => BYPRODUCTS.reduce((sum,id)=>sum+(byproductValue(weights[id],price(m,id),payables[id])??0),0);
  const partial = (m:Market) => BYPRODUCTS.some(id=>byproductValue(weights[id],price(m,id),payables[id])===null && weights[id]!=='0');
  return <><section className="table-panel byproduct-panel"><div className="panel-heading table-heading"><div><span className="overline">STEP 06</span><h2>Recovered metals valuation</h2><p>Estimate separate copper, aluminium and steel sale proceeds. These values are not included in black mass valuation.</p></div></div>
    {active.length===0 ? <p className="result-note">Select LME or SMM above to enter recovered-metal prices.</p> : <><div className="table-wrap"><table className="metal-table byproduct-table"><thead><tr><th>METAL</th><th>WEIGHT (KG)</th><th>PAYABLE (%)</th>{active.map(m=><th key={m} colSpan={3} className={`${m}-head`}>{m.toUpperCase()}</th>)}</tr><tr><th/><th/><th/>{active.map(m=><ByproductHeaders key={m}/>)}</tr></thead><tbody>{BYPRODUCTS.map(id=><tr key={id}><td><strong>{names[id]}</strong></td><td><input aria-label={`${names[id]} weight kg`} type="number" min="0" step="any" value={weights[id]} onChange={e=>setWeights(old=>({...old,[id]:e.target.value}))}/><small>{weightOverrides[id]!==undefined?'Manual override':'Linked to Step 04'}</small>{weightOverrides[id]!==undefined&&<button type="button" className="mini-action" onClick={()=>setWeights(old=>{const next={...old};delete next[id];return next;})}>Use extracted weight</button>}</td><td><input aria-label={`${names[id]} payable percent`} type="number" min="0" max="100" step="any" value={payables[id]} onChange={e=>setPayables(old=>({...old,[id]:e.target.value}))}/></td>{active.map(m=>{const key=`${m}:${id}` as const; const p=price(m,id); const effective=byproductValue('1',p,payables[id]); return <PriceCells key={key} label={`${m.toUpperCase()} ${names[id]}`} value={p} manual={overrides[key]!==undefined} onChange={v=>setOverrides(old=>({...old,[key]:v}))} onReset={()=>setOverrides(old=>{const next={...old};delete next[key];return next;})} effective={effective} total={byproductValue(weights[id],p,payables[id])}/>;})}</tr>)}</tbody><tfoot><tr><td colSpan={3}>KNOWN SALE PROCEEDS</td>{active.map(m=><TotalCells key={m} value={total(m)} partial={partial(m)}/>)}</tr></tfoot></table></div><div className="table-bottom"><span>Gross INR/kg = USD/tonne × USD/INR ÷ 1,000. Net INR/kg = gross INR/kg × payable %. Sale proceeds = weight × net INR/kg. Blank prices are unavailable; enter a manual price or reset to the imported benchmark. Market totals are separate alternatives, not additive. Imported steel benchmarks may differ from recovered scrap grades.</span></div></>}
  </section>
  {active.length > 0 && <section className="results-section sale-summary" aria-labelledby="sale-summary-title">
    <div className="results-heading"><div><span className="overline">STEP 07</span><h2 id="sale-summary-title">Total estimated sale amount</h2></div><span className="basis-chip">INR · GROSS SALE PROCEEDS</span></div>
    <div className={`sale-summary-grid ${active.length===1?'single-market':''}`}>
      {active.map(m=>{const bm=fx===null?null:convertedInr(valuation[m].totalUsd,fx); const recovered=total(m); const result=combinedSale(bm,recovered,valuation[m].missing.length>0,partial(m)); return <div key={m} className={`sale-summary-card ${m}`}>
        <span className="overline">{m==='lme'?'LONDON METAL EXCHANGE · LME':'SHANGHAI METALS MARKET · SMM'}</span>
        <dl><div><dt>Black mass value · Step 05</dt><dd>{money(bm)}</dd></div><div><dt>Recovered metals value · Step 06</dt><dd>{money(recovered)}</dd></div></dl>
        <span className="sale-total-label">TOTAL SALE AMOUNT (INR)</span><strong className="sale-total" aria-live="polite">{money(result.total)}</strong>
        {result.total===null?<p className="result-note warn">Total unavailable until black mass valuation and exchange rate are available.</p>:result.partial?<p className="result-note warn">Partial estimate — some quotations or recovered-metal inputs are missing or invalid.</p>:null}
        {(m==='lme'?lme:smm)?.isExample && <p className="result-note warn">Fictional sample prices — not a live valuation.</p>}
      </div>;})}
    </div><p className="result-note">Black mass plus recovered copper, aluminium and steel. Market estimates are separate alternatives, not additive. Gross proceeds before operating costs, taxes or other deductions.</p>
  </section>}
  </>;
}
function ByproductHeaders(){return <><th>PRICE (₹/KG)</th><th>NET (₹/KG)</th><th>SALE VALUE (₹)</th></>;}
function PriceCells({label,value,manual,onChange,onReset,effective,total}:{label:string;value:string;manual:boolean;onChange:(v:string)=>void;onReset:()=>void;effective:number|null;total:number|null}){return <><td><input aria-label={`${label} price INR per kg`} type="number" min="0" step="any" value={value} placeholder="Enter price" onChange={e=>onChange(e.target.value)}/><small>{manual?'Manual override':value===''?'No usable quote / FX':'Imported benchmark'}</small>{manual&&<button className="mini-action" type="button" onClick={onReset}>Use benchmark</button>}</td><td className="mono">{money(effective)}</td><td className="mono value-cell">{money(total)}</td></>;}
function TotalCells({value,partial}:{value:number;partial:boolean}){return <><td colSpan={2}>{partial?'Partial · check inputs':'After payable %'}</td><td className="value-cell">{money(value)}</td></>;}
