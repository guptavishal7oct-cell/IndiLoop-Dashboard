export function combinedSale(blackMassInr: number | null, recoveredInr: number, blackMassPartial: boolean, recoveredPartial: boolean) {
  const sum = blackMassInr === null ? null : blackMassInr + recoveredInr;
  return {total: sum !== null && Number.isFinite(sum) ? sum : null, partial: blackMassPartial || recoveredPartial};
}
