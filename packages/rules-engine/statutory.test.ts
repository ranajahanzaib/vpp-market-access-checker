import {describe,expect,it} from 'vitest';
import {assessQualifyingFacility,assessSection2108,S2108_EFFECTIVE_AT} from './statutory';
const facility=(facilityId:string,ratedCapacityWatts:number)=>({facilityId,ratedCapacityWatts,behindRetailCustomerMeter:true,canDeliverElectricityWithin15Minutes:true,operatorCanDispatchAndAdjustOutput:true,meteringTelemetrySufficientForDispatchAndGridFlows:true,canDeliverElectricity:true});
describe('FPA §2108 statutory layer',()=>{
 it('accepts inclusive facility power boundaries and the 15-minute boundary',()=>{
  expect(assessQualifyingFacility(facility('min',5_000)).outcome).toBe('PASS');
  expect(assessQualifyingFacility(facility('max',5_000_000)).outcome).toBe('PASS');
  expect(assessQualifyingFacility({...facility('15m',50_000),canDeliverElectricityWithin15Minutes:true}).outcome).toBe('PASS');
 });
 it('fails facility power outside statutory bounds and response beyond 15 minutes',()=>{
  expect(assessQualifyingFacility(facility('under',4_999)).outcome).toBe('FAIL');
  expect(assessQualifyingFacility(facility('over',5_000_001)).outcome).toBe('FAIL');
  expect(assessQualifyingFacility({...facility('late',50_000),canDeliverElectricityWithin15Minutes:false}).outcome).toBe('FAIL');
 });
 it('requires at least two enumerated qualifying facilities and 100 kW',()=>{
  const base={assessmentDate:'2026-12-09',facilityInventoryComplete:true,aggregationMeteringTelemetrySufficient:true,participatingInWholesaleMarket:false,hasStateRetailProgram:false};
  expect(assessSection2108({...base,facilities:[facility('a',50_000)]}).aggregationOutcome).toBe('FAIL');
  expect(assessSection2108({...base,facilities:[facility('a',49_999),facility('b',50_000)]}).aggregationOutcome).toBe('FAIL');
  expect(assessSection2108({...base,facilities:[facility('a',50_000),facility('b',50_000)]}).aggregationOutcome).toBe('PASS');
 });
 it('keeps an unconfirmed facility inventory unknown and does not infer facilities from device counts',()=>{
  const result=assessSection2108({assessmentDate:'2026-12-09',facilities:[],facilityInventoryComplete:false,aggregationMeteringTelemetrySufficient:null,participatingInWholesaleMarket:null,hasStateRetailProgram:null});
  expect(result.aggregationOutcome).toBe('UNKNOWN');
  expect(result.qualifyingFacilities).toBe(0);
 });
 it('keeps missing metering evidence unknown and fails explicit demand-reduction-only delivery absence',()=>{
  expect(assessQualifyingFacility({...facility('unknown-meter',50_000),meteringTelemetrySufficientForDispatchAndGridFlows:null}).outcome).toBe('UNKNOWN');
  expect(assessQualifyingFacility({...facility('load-only',50_000),canDeliverElectricity:false}).outcome).toBe('FAIL');
 });
 it('activates statutory protection on June 3, 2028 without asserting tariff readiness',()=>{
  const base={facilities:[],facilityInventoryComplete:false,aggregationMeteringTelemetrySufficient:null,participatingInWholesaleMarket:null,hasStateRetailProgram:null};
  expect(assessSection2108({...base,assessmentDate:'2028-06-02'}).marketProtectionStatus).toBe('NOT_YET_EFFECTIVE');
  const effective=assessSection2108({...base,assessmentDate:S2108_EFFECTIVE_AT});
  expect(effective.marketProtectionStatus).toBe('EFFECTIVE');
  expect(effective.requirements.find(r=>r.id==='s2108-market-protection')?.detail).toContain('does not establish tariff readiness');
 });
});
