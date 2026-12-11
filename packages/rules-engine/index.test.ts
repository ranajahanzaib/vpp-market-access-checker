import {describe,expect,it} from 'vitest';
import fc from 'fast-check';
import {assess} from './index';
const fleet={name:'Battery fleet',marketId:'caiso',deviceCount:40,ratedPowerKw:5,exportVerified:true,telemetry:'partial' as const,utilityApproval:'unknown' as const};
describe('conservative assessment engine',()=>{
 it('calculates declared nameplate capacity in integer watts',()=>{expect(assess(fleet).capacityWatts).toBe(200_000)});
 it('does not promote incomplete evidence to eligibility',()=>{expect(assess(fleet).verdict).toBe('INSUFFICIENT_INFORMATION')});
 it('keeps no-export fleets unknown until pathway rules are reviewed',()=>{expect(assess({...fleet,exportVerified:false}).verdict).toBe('INSUFFICIENT_INFORMATION')});
 it('produces a stable trace for identical input',()=>{expect(assess(fleet)).toEqual(assess(fleet))});
 it('rejects an invalid device count',()=>{expect(()=>assess({...fleet,deviceCount:0})).toThrow()});
 it('is deterministic over a range of valid fleet sizes',()=>{fc.assert(fc.property(fc.integer({min:1,max:100_000}),count=>{const input={...fleet,deviceCount:count};expect(assess(input)).toEqual(assess(input))}))});
});
