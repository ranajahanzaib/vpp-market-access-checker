import {readFileSync} from 'node:fs';
import {assess,FleetSchema} from './index';
import {StatutoryAggregationInputSchema,assessSection2108} from './statutory';

function option(args:string[],name:string):string|undefined{const index=args.indexOf(name);return index<0?undefined:args[index+1]}
function usage():never{console.error('Usage:\n  pnpm assess -- --fleet fleet.json --market caiso --as-of 2026-12-09 [--format json|text]\n  pnpm assess -- --statutory aggregation.json [--format json|text]');process.exit(2)}
const args=process.argv.slice(2);
const format=option(args,'--format')??'text';
if(format!=='text'&&format!=='json')usage();
const statutoryFile=option(args,'--statutory');
const fleetFile=option(args,'--fleet')??args.find(arg=>!arg.startsWith('--'));
const file=statutoryFile??fleetFile;
if(!file)usage();
let input:unknown;
try{input=JSON.parse(readFileSync(file,'utf8'))}catch(error){console.error(error instanceof Error?error.message:'Unable to read assessment JSON');process.exit(2)}
if(statutoryFile){
 const parsed=StatutoryAggregationInputSchema.safeParse(input);
 if(!parsed.success){console.error(parsed.error.flatten());process.exit(2)}
 const result=assessSection2108(parsed.data);
 if(format==='json')console.log(JSON.stringify(result,null,2));else{
  console.log(`${result.legislation} · ${result.assessmentDate}`);
  console.log(`Aggregation criteria: ${result.aggregationOutcome}; ${result.qualifyingFacilities} confirmed facilities; ${result.qualifyingCapacityWatts.toLocaleString()} W.`);
  console.log(`Statutory protections: ${result.marketProtectionStatus} (effective ${result.marketProtectionEffectiveAt}).`);
  for(const row of result.requirements)console.log(`- ${row.outcome}: ${row.label} — ${row.detail}`);
 }
}else{
 const parsed=FleetSchema.safeParse(input);
 if(!parsed.success){console.error(parsed.error.flatten());process.exit(2)}
 const market=option(args,'--market');
 const asOf=option(args,'--as-of');
 const fleet={...parsed.data,...(market?{marketId:market}:{})};
 const result=assess(fleet);
 if(format==='json')console.log(JSON.stringify({assessmentDate:asOf??null,...result},null,2));else{
  console.log(`${fleet.name} · ${fleet.marketId} · ${asOf??'assessment date unspecified'}`);
  console.log(`Verdict: ${result.verdict}; declared nameplate ${result.capacityWatts.toLocaleString()} W.`);
  for(const row of result.results)console.log(`- ${row.outcome}: ${row.label} — ${row.detail}`);
  console.log('Products:');for(const row of result.products)console.log(`- ${row.outcome}: ${row.label}`);
 }
}
