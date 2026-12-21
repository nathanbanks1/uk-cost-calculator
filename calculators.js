/* Each calculator is one object. To add another, add an object to CALCULATORS.
   field: {id, label, value (worked example), min, type, options, when}
   calculate(v) returns rows of [label, result]. */
const gbp = n => new Intl.NumberFormat('en-GB', {style:'currency', currency:'GBP'}).format(n);
const num = (n, unit) => n.toLocaleString('en-GB', {maximumFractionDigits:3}) + ' ' + unit;
const pct = n => (n > 0 ? '+' : '') + n.toFixed(2) + '%';

/* One bid per line, "Name: amount" */
function parseBids(text) {
  const bids = text.split('\n').filter(l => l.trim()).map(line => {
    const i = line.lastIndexOf(':');
    const name = line.slice(0, i).trim(), amount = parseNumber(line.slice(i + 1));
    if (i < 1 || !name || !(amount > 0)) throw new Error(`Write this line as "Name: amount", with an amount above 0: ${line}`);
    return {name, amount};
  });
  if (bids.length < 2) throw new Error('Enter at least two bids.');
  return bids.sort((a, b) => a.amount - b.amount);
}

/* Accepts 1250000, 1,250,000 or £1,250,000.50. Returns NaN for anything else. */
function parseNumber(text) {
  const s = String(text).trim().replace('£', '');
  return /^-?(\d{1,3}(,\d{3})+|\d*\.?\d+)(\.\d+)?$/.test(s) ? Number(s.replace(/,/g, '')) : NaN;
}

const CALCULATORS = [
{ id:'concrete', name:'Concrete',
  help:'Net volume = length × width × thickness (mm ÷ 1000). Order volume = net × (1 + wastage ÷ 100).',
  example:'A 6 m × 4 m slab, 150 mm thick, is 3.6 m³ net. With 5% wastage, order 3.78 m³.',
  fields:[{id:'l',label:'Length (m)',value:6},{id:'w',label:'Width (m)',value:4},
    {id:'d',label:'Thickness (mm)',value:150},{id:'waste',label:'Wastage (%)',value:5,min:0}],
  calculate(v) { const net = v.l * v.w * v.d / 1000;
    return [['Net volume', num(net,'m³')], ['Volume including wastage', num(net*(1+v.waste/100),'m³')]]; } },
{ id:'earthworks', name:'Earthworks',
  help:'Bank volume (in the ground) = length × width × depth. Loose volume = bank × (1 + bulking ÷ 100). Bulking depends on the soil, so take it from site investigation data. Use 0 if not needed. Battered sides and working space are not included.',
  example:'A 12 m × 0.6 m trench, 1.2 m deep, is 8.64 m³. At 25% bulking, cart away 10.8 m³.',
  fields:[{id:'l',label:'Length (m)',value:12},{id:'w',label:'Width (m)',value:0.6},
    {id:'d',label:'Depth (m)',value:1.2},{id:'bulk',label:'Bulking (%)',value:25,min:0}],
  calculate(v) { const bank = v.l * v.w * v.d;
    return [['Bank volume', num(bank,'m³')], ['Loose (bulked) volume', num(bank*(1+v.bulk/100),'m³')]]; } },
{ id:'materials', name:'Materials',
  help:'Cost = quantity × unit rate. The quantity and rate must use the same unit. Add any wastage to the quantity first. VAT is not added.',
  example:'250 m² of blockwork material at £18.50 per m² costs £4,625.00.',
  fields:[{id:'q',label:'Quantity',value:250},{id:'unit',label:'Unit',type:'select',options:['m²','m³','m','nr','kg','t']},
    {id:'rate',label:'Unit rate (£ per unit, excluding VAT)',value:18.5,min:0}],
  calculate(v) { return [['Quantity', num(v.q,v.unit)], ['Total excluding VAT', gbp(v.q*v.rate)]]; } },
{ id:'tender', name:'Tenders',
  help:'Difference from lowest = (bid − lowest) ÷ lowest × 100. Compare like with like: check arithmetic, exclusions and qualifications first. The lowest price is not necessarily the best value.',
  example:'Against a lowest bid of £468,200, a bid of £485,000 is 3.59% higher.',
  fields:[{id:'bids',label:'Bids, one per line as Name: amount (£)',type:'textarea',value:'Contractor A: 485,000\nContractor B: 512,500\nContractor C: 468,200'}],
  calculate(v) { const bids = parseBids(v.bids), low = bids[0].amount;
    const mean = bids.reduce((s,b) => s + b.amount, 0) / bids.length;
    return [...bids.map(b => [b.name, `${gbp(b.amount)} (${pct((b.amount-low)/low*100)})`]), ['Mean bid', gbp(mean)]]; } },
{ id:'inflation', name:'Inflation',
  help:'By annual rate: future cost = cost × (1 + rate ÷ 100) ^ years. By index: adjusted cost = cost × target index ÷ base index. Both indices must come from the same series and base year, for example ONS Construction Output Price Indices or BCIS. No index data or forecast is built in.',
  example:'£250,000 at 4% a year for 3 years becomes £281,216.00.',
  fields:[{id:'cost',label:'Original cost (£)',value:250000,min:0},
    {id:'method',label:'Method',type:'select',options:['Annual rate','Index numbers']},
    {id:'rate',label:'Annual inflation rate (%)',value:4,min:-99,when:'Annual rate'},
    {id:'years',label:'Years',value:3,min:0,when:'Annual rate'},
    {id:'base',label:'Base date index',value:100,when:'Index numbers'},
    {id:'target',label:'Target date index',value:112,when:'Index numbers'}],
  calculate(v) { const out = v.method === 'Annual rate' ? v.cost*(1+v.rate/100)**v.years : v.cost*v.target/v.base;
    return [['Adjusted cost', gbp(out)], ['Change', gbp(out-v.cost)]]; } }
];
