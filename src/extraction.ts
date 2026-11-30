export const OUTPUTS = ['blackMass','copper','aluminium','steel'] as const;
export type Output = typeof OUTPUTS[number];
export const DEFAULT_DEFECTIVE = '5';
export const DEFAULT_YIELDS: Record<Output,string> = {blackMass:'50',copper:'8',aluminium:'5',steel:'17'};
export function calculateExtraction(input:string, defective:string, yields:Record<Output,string>) {
  const validNumber = (s:string,min:number,max:number) => s.trim()!=='' && Number.isFinite(Number(s)) && Number(s)>=min && Number(s)<=max;
  const usable = validNumber(input,0,Number.MAX_SAFE_INTEGER/1000) && validNumber(defective,0,100) ? Number(input)*(1-Number(defective)/100) : null;
  const total = OUTPUTS.reduce((sum,id)=>sum+Number(yields[id]),0);
  const valid = usable!==null && OUTPUTS.every(id=>validNumber(yields[id],0,100)) && total<=100+1e-9;
  const weights = Object.fromEntries(OUTPUTS.map(id=>[id,valid ? usable!*Number(yields[id])/100 : null])) as Record<Output,number|null>;
  return {usable,weights,valid,total};
}
