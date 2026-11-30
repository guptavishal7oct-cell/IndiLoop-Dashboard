import type { Market } from './domain';

/** Paste this prompt into a research assistant that can browse the web. It requests
 * the exact JSON schema accepted by the V3 manual-market importer. */
export function buildMarketPricePrompt(markets: readonly Market[] = ['smm', 'lme']): string {
  const selected = (['smm', 'lme'] as const).filter(m => markets.includes(m));
  if (!selected.length) return '';
  return `Research the MOST RECENT VERIFIABLE published commodity price for each of the seven materials, independently for:
${selected.map((m, i) => `${i + 1}. ${m === 'smm' ? 'Shanghai Metals Market (SMM) — https://www.metal.com/' : 'London Metal Exchange (LME) — https://www.lme.com/'}`).join('\n')}

IMPORTANT RESEARCH INSTRUCTIONS:
- Search each provider's official website carefully, including the specific contract/product price pages, and cite the exact original webpage URL in each verified positive price row.
- Prefer today's dated, publicly visible quotation. When today's quote is unavailable, use the latest PREVIOUS VERIFIED quotation for that specific metal, however old it is. Each metal may have a different quote date. Never mark an older quote as today's price.
- Use only quotations explicitly from that provider. Do not replace unavailable values with another provider, other exchanges, third-party estimates, or AI-generated numbers. If official source access is insufficient, follow the market-specific missing-price rule below.
- Return prices as NUMBERS (not strings) in USD per METRIC TONNE (1000 kg). Do not silently confuse USD/kg, USD/lb, CNY/tonne, contract month, offer/bid/settlement, or different chemical products. If the USD/tonne conversion cannot be verified reliably, treat the quotation as unavailable.
${selected.includes('smm') ? `- For SMM choose these price bases when quoted: battery-grade lithium carbonate, nickel cathode metal, cobalt metal, electrolytic manganese metal, copper cathode metal, aluminium ingot metal, and a clearly identified steel scrap benchmark. If multiple bases (tax-inclusive/exclusive) exist, label the actual choice in benchmark.\n` : ''}
${selected.includes('lme') ? `- For LME research ALL THREE quotation categories independently for EVERY metal before choosing a price: (1) verified Fastmarkets benchmark explicitly linked to or published by LME (price_type: "fastmarket"); (2) verified LME 3-month closing price (price_type: "3 month"); (3) verified LME current/cash/official settlement price (price_type: "current"). Do not stop after finding any one category. For each category use its latest verified dated quotation, even if the categories have different dates. Normalize each valid candidate to USD per metric tonne, then select the HIGHEST numeric price among all available comparable candidates for that metal, regardless of category or quote date. Use the winning candidate's price, price_type, exact benchmark, actual quote date and original source_url together in the output row. If equal highest prices occur, break ties in the order fastmarket, 3 month, current. Ignore unavailable, unverified, zero or negative candidates. If none qualifies, output price: 0 and price_type: "nothing". Do not confuse futures contract prices with Fastmarkets assessments, or 3-month official prices with 3-month closing prices. Do not use standalone Fastmarkets quotes unrelated to LME. For lithium preserve the exact chemical benchmark and contract month where applicable; compare only like-for-like chemical products, using the specified lithium hydroxide monohydrate benchmark where available, and never treat lithium carbonate or elemental lithium prices as equivalent. Do not invent an LME manganese contract. For steel, apply the India-specific contract instructions below; do not substitute rebar, hot-rolled coil or iron ore. If no comparable verified quote is available use the missing-price rule. Return only the winning row per metal in the existing JSON schema, not the three candidate rows.\n- LME STEEL EXCEPTION (mandatory): search the exact contract LME Steel Scrap CFR India (Platts), code SI, at https://www.lme.com/Metals/Ferrous/LME-Steel-CFR-India-Platts and https://www.lme.com/en/market-data/reports-and-data/lme-closing-prices (cash-settled futures table). The benchmark is Platts Shredded Scrap CFR Nhava Sheva, USD per metric tonne. On the closing prices page locate the exact India row, not Turkey or Taiwan. This contract uses monthly prompts M1–M6 rather than a conventional rolling 3-month quote. When a verified M1 (front-month) daily closing price is available, use it as the steel current-category candidate (price_type: "current"), explicitly label benchmark "LME Steel Scrap CFR India (Platts) - M1 front-month closing", and use the actual quotation date, not the page access date. This is a front-month futures proxy, not a spot/cash quote. If M1 is unavailable, check the product page and https://www.lme.com/Market-data/Reports-and-data/Historical-data-for-cash-settled-futures for the latest verified M1 closing or final settlement for the nearest available contract month; label the actual basis and month. Do not select M3 merely because it is the third column, maximize across M1–M6, or classify Platts as Fastmarkets. Check the other two categories only for genuine comparable India-contract quotations; if absent, mark them unavailable. Compare eligible category candidates under the highest-price rule above. Do not return zero merely because a conventional 3-month or Fastmarkets quotation is missing. If no verified India-contract quote is accessible after these checks, return price 0 and price_type "nothing". Never hardcode example prices.\n- LME-specific rules override all general null/recency instructions: every LME row must have price_type, price must be numeric, and unavailable rows must have price 0, price_type "nothing", date null and source_url null. Only positive verified prices qualify for the first three types.\n` : ''}
- For lithium, do not treat lithium hydroxide, lithium carbonate, and elemental lithium as the same product. The benchmark string MUST contain 'lithium carbonate' or 'lithium hydroxide monohydrate' (or explicitly 'lithium metal' if that is actually quoted). For nickel/cobalt/copper/aluminium/manganese with non-null prices, benchmark names must be METAL benchmarks, not sulphates, oxides, ore or scrap.
- Include date (YYYY-MM-DD) and source_url for EACH non-null metal row. Use date: null and source_url: null for unavailable rows.
- At the top level, price_date must be the most recent actual quote date in that JSON. If no prices are verifiable at all, use the current research date for price_date and use the market-specific unavailable value for every row. Do NOT claim price_date applies to every row; each row's date is authoritative.
- If a site is inaccessible, subscription-only, or returns no verifiable numeric price, use the market-specific unavailable value; NEVER hallucinate a price or fabricate a quotation date or URL.
- Be mindful of each publisher's terms of use. Researching quotations does not automatically give permission to publicly republish the data.

${selected.length === 2 ? 'OUTPUT EXACTLY TWO separate valid JSON code blocks in this order — SMM then LME.' : 'OUTPUT EXACTLY ONE valid JSON code block for ' + selected[0].toUpperCase() + '.'} No markdown or explanation INSIDE any JSON block. Keep exactly the given top-level field names, metal names and 7 rows. Every 'price' must be a JSON number or null. Every non-null date must be YYYY-MM-DD. Do not omit a metal.

${selected.includes('smm') ? `JSON (SMM):
{
  "source": "Shanghai Metals Market (SMM)",
  "price_date": "YYYY-MM-DD",
  "currency": "USD",
  "unit": "metric_tonne",
  "prices": [
    {"metal":"Lithium","benchmark":"Battery-grade lithium carbonate","price":null,"date":null,"source_url":null},
    {"metal":"Nickel","benchmark":"Nickel cathode metal","price":null,"date":null,"source_url":null},
    {"metal":"Cobalt","benchmark":"Cobalt metal","price":null,"date":null,"source_url":null},
    {"metal":"Manganese","benchmark":"Electrolytic manganese metal","price":null,"date":null,"source_url":null},
    {"metal":"Copper","benchmark":"Copper cathode metal","price":null,"date":null,"source_url":null},
    {"metal":"Aluminium","benchmark":"Aluminium ingot metal","price":null,"date":null,"source_url":null},
    {"metal":"Steel","benchmark":"Steel scrap","price":null,"date":null,"source_url":null}
  ]
}

` : ''}${selected.includes('lme') ? `JSON (LME):
{
  "source": "London Metal Exchange (LME)",
  "price_date": "YYYY-MM-DD",
  "currency": "USD",
  "unit": "metric_tonne",
  "prices": [
    {"metal":"Lithium","benchmark":"LME Lithium Hydroxide Monohydrate CIF (Fastmarkets)","price":0,"price_type":"nothing","date":null,"source_url":null},
    {"metal":"Nickel","benchmark":"LME Nickel metal","price":0,"price_type":"nothing","date":null,"source_url":null},
    {"metal":"Cobalt","benchmark":"LME Cobalt metal","price":0,"price_type":"nothing","date":null,"source_url":null},
    {"metal":"Manganese","benchmark":"Not an LME metal contract benchmark","price":0,"price_type":"nothing","date":null,"source_url":null},
    {"metal":"Copper","benchmark":"LME Copper Grade A metal","price":0,"price_type":"nothing","date":null,"source_url":null},
    {"metal":"Aluminium","benchmark":"LME Aluminium metal","price":0,"price_type":"nothing","date":null,"source_url":null},
    {"metal":"Steel","benchmark":"LME Steel Scrap CFR India (Platts)","price":0,"price_type":"nothing","date":null,"source_url":null}
  ]
}

` : ''}
You MUST replace the YYYY-MM-DD placeholders with valid real dates and replace each available placeholder price with its accurately verified value, plus its exact quote date and source_url. ${selected.includes('smm') ? 'For unavailable SMM metals preserve null.' : ''} ${selected.includes('lme') ? 'For unavailable LME metals preserve 0 and price_type "nothing". Replace LME placeholder zero and price_type together with the highest verified comparable candidate after checking all three categories.' : ''} Never include a fictitious date or URL.`;
}
