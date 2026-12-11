import { z } from 'zod';
import { markets, products } from '../regulatory-data/index';

export const FleetSchema = z.object({ name:z.string().min(1), marketId:z.string(), deviceCount:z.number().int().positive(), ratedPowerKw:z.number().positive(), exportVerified:z.boolean(), telemetry:z.enum(['verified','partial','unknown']), utilityApproval:z.enum(['approved','pending','unknown']) });
export type Fleet = z.infer<typeof FleetSchema>;
export type RuleOutcome = 'PASS'|'FAIL'|'UNKNOWN'|'NOT_APPLICABLE';
export type Assessment = { verdict:'ELIGIBLE_NOW'|'ELIGIBLE_ON_DATE'|'BLOCKED'|'INSUFFICIENT_INFORMATION'; capacityWatts:number; results:{id:string;label:string;outcome:RuleOutcome;detail:string}[]; products:{id:string;label:string;outcome:RuleOutcome;detail:string}[]; citations:string[] };

/** Conservative deterministic scaffold. No market-specific technical rule is marked PASS without a reviewed rule bundle. */
export function assess(input: Fleet): Assessment {
  const fleet = FleetSchema.parse(input);
  const market = markets.find(m=>m.id===fleet.marketId);
  if(!market) throw new Error('Unknown market');
  const capacityWatts = Math.round(fleet.deviceCount*fleet.ratedPowerKw*1000);
  const results: Assessment['results'] = [
    {id:'geo',label:'Market geography confirmed',outcome:'UNKNOWN',detail:'State, utility territory, node, and aggregation zone have not been supplied or verified.'},
    {id:'export',label:'Export and demand-reduction capability',outcome:'UNKNOWN',detail:fleet.exportVerified?'Export is declared, but not tied to reviewed tariff evidence.':'Export is not declared. Some participation pathways may use verified load reduction; product-specific requirements are not compiled.'},
    {id:'telemetry',label:'Telemetry qualification',outcome:fleet.telemetry==='verified'?'UNKNOWN': 'UNKNOWN',detail:fleet.telemetry==='verified'?'Declared verified; product-specific metering and telemetry criteria are not yet compiled.':'Metering and telemetry evidence is incomplete.'},
    {id:'utility',label:'Distribution utility coordination',outcome:fleet.utilityApproval==='approved'?'UNKNOWN':'UNKNOWN',detail:'Specific distribution utility review and approval evidence is required.'},
    {id:'pathway',label:'Participation model and product rules',outcome:'UNKNOWN',detail:'No reviewed, current tariff rule bundle is available for this market pathway.'}
  ];
  const verdict = results.some(r=>r.outcome==='FAIL')?'BLOCKED':'INSUFFICIENT_INFORMATION';
  return {verdict,capacityWatts,results,products:products.map(label=>({id:label.toLowerCase().replaceAll(' ','-'),label,outcome:'UNKNOWN' as const,detail:`No reviewed, current ${market.short} rule bundle is available for this product.`})),citations:[market.source]};
}
