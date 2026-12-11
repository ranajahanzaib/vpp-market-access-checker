import { z } from 'zod';
import bundle from '../../regulatory/federal/s2108.bundle.json';

function addUtcDays(isoDate:string,days:number):string { const date=new Date(`${isoDate}T00:00:00Z`);date.setUTCDate(date.getUTCDate()+days);return date.toISOString().slice(0,10); }
export const S2108_ENACTED_AT = bundle.enactedAt;
export const S2108_EFFECTIVE_AT = bundle.marketAccessEffectiveAt;
export const S2108_FILING_DUE_AT = addUtcDays(S2108_ENACTED_AT,bundle.fixedFilingDeadlineDays);
export const S2108_SOURCE = 'https://www.govinfo.gov/content/pkg/BILLS-119hr2347enr/pdf/BILLS-119hr2347enr.pdf';

const NullableBoolean = z.boolean().nullable();
export const QualifyingFacilitySchema = z.object({
  facilityId: z.string().min(1),
  ratedCapacityWatts: z.number().int().nonnegative().nullable(),
  behindRetailCustomerMeter: NullableBoolean,
  canDeliverElectricityWithin15Minutes: NullableBoolean,
  operatorCanDispatchAndAdjustOutput: NullableBoolean,
  meteringTelemetrySufficientForDispatchAndGridFlows: NullableBoolean,
  canDeliverElectricity: NullableBoolean
});
export type QualifyingFacilityInput = z.infer<typeof QualifyingFacilitySchema>;
export type StatutoryRuleOutcome = 'PASS' | 'FAIL' | 'UNKNOWN' | 'NOT_APPLICABLE';
export type FacilityTrace = {
  facilityId: string;
  outcome: StatutoryRuleOutcome;
  capacityWatts: number | null;
  checks: Array<{id:string;label:string;outcome:StatutoryRuleOutcome;detail:string;citation:string}>;
};
export type StatutoryAssessment = {
  legislation: 'Public Law 119-155, §2108';
  assessmentDate: string;
  marketProtectionStatus: 'NOT_YET_EFFECTIVE'|'EFFECTIVE';
  marketProtectionEffectiveAt: string;
  facilityInventoryComplete: boolean;
  qualifyingFacilities: number;
  qualifyingCapacityWatts: number;
  aggregationOutcome: StatutoryRuleOutcome;
  facilityTraces: FacilityTrace[];
  requirements: Array<{id:string;label:string;outcome:StatutoryRuleOutcome;detail:string;citation:string}>;
  milestones: Array<{id:string;label:string;date:string|null;status:'ENACTED'|'FIXED_DEADLINE'|'TRIGGER_DATE_UNKNOWN'|'EFFECTIVE';detail:string;citation:string}>;
  citations: string[];
  limitations: string[];
};

const CITE_FACILITY = `H.R. 2347, enrolled bill, §2108(a), adding FPA §3(30), pp. 108–109 · ${bundle.sourceId}`;
const CITE_AGGREGATION = `H.R. 2347, enrolled bill, §2108(a), adding FPA §3(31), p. 109 · ${bundle.sourceId}`;
const CITE_PROTECTION = `H.R. 2347, enrolled bill, §2108(c), adding FPA §230(b)–(c), pp. 109–110 · ${bundle.sourceId}`;
const CITE_FILINGS = `H.R. 2347, enrolled bill, §2108(c), adding FPA §230(d), p. 110 · ${bundle.sourceId}`;
const CITE_DOUBLE_COMP = `H.R. 2347, enrolled bill, §2108(c), adding FPA §230(f)–(g), pp. 110–113 · ${bundle.sourceId}`;
const CITE_ANNUAL_REPORT = `H.R. 2347, enrolled bill, §2108(c), adding FPA §230(g), p. 113 · ${bundle.sourceId}`;

type Check = FacilityTrace['checks'][number];
function check(id:string,label:string,value:boolean|null,detailPass:string,detailFail:string,citation:string):Check {
  return {id,label,outcome:value===true?'PASS':value===false?'FAIL':'UNKNOWN',detail:value===true?detailPass:value===false?detailFail:'The fleet record does not establish this statutory condition.',citation};
}
function outcome(checks:Check[]):StatutoryRuleOutcome { return checks.some(c=>c.outcome==='FAIL')?'FAIL':checks.every(c=>c.outcome==='PASS')?'PASS':'UNKNOWN'; }

export function assessQualifyingFacility(input:QualifyingFacilityInput):FacilityTrace {
  const facility=QualifyingFacilitySchema.parse(input);
  const capacity=facility.ratedCapacityWatts;
  const capacityCheck:Check={id:'s2108-facility-capacity',label:'Facility rated capacity is 5 kW–5 MW inclusive',outcome:capacity===null?'UNKNOWN':capacity>=bundle.facilityCriteria.minRatedCapacityWatts&&capacity<=bundle.facilityCriteria.maxRatedCapacityWatts?'PASS':'FAIL',detail:capacity===null?'Rated facility capacity has not been verified.':capacity>=bundle.facilityCriteria.minRatedCapacityWatts&&capacity<=bundle.facilityCriteria.maxRatedCapacityWatts?'Rated capacity falls within the statutory range.':'Rated facility capacity falls outside the statutory range.',citation:CITE_FACILITY};
  const checks=[
    capacityCheck,
    check('s2108-behind-meter','Behind a retail customer meter',facility.behindRetailCustomerMeter,'Behind-meter status is documented.','The facility is not behind a retail customer meter.',CITE_FACILITY),
    check('s2108-fast-response','Can deliver electricity within 15 minutes',facility.canDeliverElectricityWithin15Minutes,'The facility can deliver within 15 minutes.','The facility cannot deliver within 15 minutes.',CITE_FACILITY),
    check('s2108-dispatch-adjust','Output can be dispatched and adjusted at operator signal',facility.operatorCanDispatchAndAdjustOutput,'Dispatchable and adjustable output is documented.','Output is not dispatchable and adjustable at operator signal.',CITE_FACILITY),
    check('s2108-delivery','Can deliver electricity',facility.canDeliverElectricity,'Electricity delivery capability is documented.','Electricity delivery capability is absent; demand-reduction-only capability is not assumed to satisfy this definition.',CITE_FACILITY),
    check('s2108-facility-metering','Facility metering/telemetry supports dispatch and grid withdrawals/injections',facility.meteringTelemetrySufficientForDispatchAndGridFlows,'Facility metering and telemetry are documented as sufficient for dispatch and grid-flow accounting.','Facility metering and telemetry are documented as insufficient.',CITE_FACILITY)
  ];
  return {facilityId:facility.facilityId,outcome:outcome(checks),capacityWatts:capacity,checks};
}

export const StatutoryAggregationInputSchema=z.object({
  assessmentDate:z.string().date(),
  facilities:z.array(QualifyingFacilitySchema),
  facilityInventoryComplete:z.boolean(),
  aggregationMeteringTelemetrySufficient:NullableBoolean,
  participatingInWholesaleMarket:z.boolean().nullable(),
  hasStateRetailProgram:NullableBoolean
});
export type StatutoryAggregationInput=z.infer<typeof StatutoryAggregationInputSchema>;

export function assessSection2108(input:StatutoryAggregationInput):StatutoryAssessment {
  const data=StatutoryAggregationInputSchema.parse(input);
  const facilityTraces=data.facilities.map(assessQualifyingFacility);
  const confirmed=facilityTraces.filter(f=>f.outcome==='PASS');
  const unresolved=facilityTraces.some(f=>f.outcome==='UNKNOWN');
  const qualifyingCapacityWatts=confirmed.reduce((sum,f)=>sum+(f.capacityWatts??0),0);
  const enoughFacilities=confirmed.length>=bundle.aggregationCriteria.minQualifyingFacilities;
  const enoughCapacity=qualifyingCapacityWatts>=bundle.aggregationCriteria.minCombinedCapacityWatts;
  const inventoryCanChangeResult=!data.facilityInventoryComplete||unresolved;
  const populationOutcome:StatutoryRuleOutcome=enoughFacilities&&enoughCapacity?'PASS':inventoryCanChangeResult?'UNKNOWN':'FAIL';
  const aggregationTelemetryOutcome:StatutoryRuleOutcome=data.aggregationMeteringTelemetrySufficient===true?'PASS':data.aggregationMeteringTelemetrySufficient===false?'FAIL':'UNKNOWN';
  const aggregationOutcome:StatutoryRuleOutcome=populationOutcome==='FAIL'||aggregationTelemetryOutcome==='FAIL'?'FAIL':populationOutcome==='PASS'&&aggregationTelemetryOutcome==='PASS'?'PASS':'UNKNOWN';
  const effective=data.assessmentDate>=S2108_EFFECTIVE_AT;
  const requirements:StatutoryAssessment['requirements']=[
    {id:'s2108-facility-inventory',label:'At least two qualifying facilities with combined rated capacity ≥100 kW',outcome:populationOutcome,detail:`${confirmed.length} facility records are confirmed qualifying, totaling ${qualifyingCapacityWatts} W. ${data.facilityInventoryComplete?'Facility inventory is marked complete.':'Facility inventory is not confirmed complete; device count is not treated as facility count.'}`,citation:CITE_AGGREGATION},
    {id:'s2108-aggregation-telemetry',label:'Aggregation-level metering and telemetry sufficient for dispatch and settlement',outcome:aggregationTelemetryOutcome,detail:data.aggregationMeteringTelemetrySufficient===true?'Aggregation-level capability is declared sufficient; confirm against implementation guidance.':data.aggregationMeteringTelemetrySufficient===false?'Aggregation-level capability is declared insufficient.':'Aggregation-level capability is not confirmed.',citation:CITE_AGGREGATION},
    {id:'s2108-market-protection',label:'Statutory wholesale market access protections in effect',outcome:effective?'PASS':'UNKNOWN',detail:effective?`The statutory date has arrived (${S2108_EFFECTIVE_AT}); this does not establish tariff readiness, enrollment, or operational qualification.`:`The statutory protection effective date is ${S2108_EFFECTIVE_AT}; this is not a present operational enrollment right.`,citation:CITE_PROTECTION},
    {id:'s2108-dual-participation',label:'Retail participation and double-compensation protocol',outcome:data.hasStateRetailProgram===false?'NOT_APPLICABLE':'UNKNOWN',detail:data.hasStateRetailProgram===false?'No state-jurisdictional retail program is declared.':data.hasStateRetailProgram===true?'Retail program participation is declared. Retail participation does not by itself disqualify a qualifying facility, but the same service in the same interval cannot receive double compensation. Market protocols and interval data are not evaluated here.':'Retail program participation is not recorded; double-compensation controls remain unknown.',citation:CITE_DOUBLE_COMP},
    {id:'s2108-annual-report',label:'Annual public report obligation',outcome:data.participatingInWholesaleMarket===false?'NOT_APPLICABLE':'UNKNOWN',detail:data.participatingInWholesaleMarket===true?'Participation is declared; the statutory annual report is due by March 30 and report completion is not tracked here.':data.participatingInWholesaleMarket===false?'No wholesale participation is declared.':'Wholesale participation is unknown; report applicability cannot be determined.',citation:CITE_ANNUAL_REPORT}
  ];
  const milestones:StatutoryAssessment['milestones']=[
    {id:'enactment',label:'Enactment',date:S2108_ENACTED_AT,status:'ENACTED',detail:'Public Law 119-155 signed December 3, 2026.',citation:CITE_FACILITY},
    {id:'to-filing',label:'Transmission Organization compliance filing deadline',date:S2108_FILING_DUE_AT,status:'FIXED_DEADLINE',detail:'180 days after enactment; applies to covered Transmission Organizations.',citation:CITE_FILINGS},
    {id:'dual-participation-filing',label:'Tariff settlement, metering, and telemetry protocol filing deadline',date:S2108_FILING_DUE_AT,status:'FIXED_DEADLINE',detail:'180 days after enactment; actual filing and Commission disposition require source monitoring.',citation:CITE_DOUBLE_COMP},
    {id:'ferc-action',label:'FERC action on each compliance filing',date:null,status:'TRIGGER_DATE_UNKNOWN',detail:`The statutory ${bundle.fercActionDeadlineDaysAfterFiling}-day action period runs from each filing date; filing dates have not been verified in this bundle.`,citation:CITE_FILINGS},
    {id:'protections-effective',label:'Statutory market-access protections effective',date:S2108_EFFECTIVE_AT,status:effective?'EFFECTIVE':'FIXED_DEADLINE',detail:'18 months after enactment; statutory protection does not itself confirm market tariff/software readiness.',citation:CITE_PROTECTION},
    {id:'annual-report',label:'Annual public service report (when participating)',date:null,status:'TRIGGER_DATE_UNKNOWN',detail:`Statute requires a report by ${bundle.annualReportDueMonthDay} each year summarizing prior-year wholesale and retail services for participating qualifying facilities/aggregations.`,citation:CITE_ANNUAL_REPORT}
  ];
  return {legislation:'Public Law 119-155, §2108',assessmentDate:data.assessmentDate,marketProtectionStatus:effective?'EFFECTIVE':'NOT_YET_EFFECTIVE',marketProtectionEffectiveAt:S2108_EFFECTIVE_AT,facilityInventoryComplete:data.facilityInventoryComplete,qualifyingFacilities:confirmed.length,qualifyingCapacityWatts,aggregationOutcome,facilityTraces,requirements,milestones,citations:[S2108_SOURCE],limitations:['This statutory assessment is separate from tariff-based operational eligibility.','A device count is not treated as a confirmed count of statutory facilities.','No market-specific tariff, FERC compliance order, enrollment window, or operating readiness is inferred.','Facility capacity is assessed per facility. Aggregation capacity is summed only for facilities individually confirmed to satisfy this statutory definition.']};
}
