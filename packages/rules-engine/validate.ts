import {z} from 'zod';
import {markets} from '../regulatory-data/index';
import source from '../../regulatory/federal/s2108.source.json';
import bundle from '../../regulatory/federal/s2108.bundle.json';

const SourceSchema=z.object({
  id:z.string().min(1),title:z.string().min(1),authority:z.string().min(1),marketId:z.string().nullable(),docketNumber:z.string().nullable(),documentType:z.string().min(1),sourceUrl:z.string().url(),publishedAt:z.string().date().nullable(),effectiveFrom:z.string().date().nullable(),effectiveUntil:z.string().date().nullable(),retrievedAt:z.string().date(),reviewedAt:z.string().date().nullable(),contentHash:z.string().regex(/^sha256:[a-f0-9]{64}$/),status:z.enum(['CURRENT','SUPERSEDED','PENDING_REVIEW','CONFLICTING','UNAVAILABLE']),supersedesSourceId:z.string().nullable(),citations:z.array(z.object({id:z.string().min(1),section:z.string().min(1),page:z.number().int().positive().nullable(),excerpt:z.string().min(1),applicableFrom:z.string().date()})).min(1),interpretationNotes:z.array(z.string())
});
const BundleSchema=z.object({version:z.string().min(1),knowledgeCutoff:z.string().date(),legalStatus:z.enum(['PROPOSED','FILED','ACCEPTED','EFFECTIVE','ENACTED']),sourceId:z.string().min(1),enactedAt:z.string().date(),marketAccessEffectiveAt:z.string().date(),fixedFilingDeadlineDays:z.number().int().positive(),fercActionDeadlineDaysAfterFiling:z.number().int().positive(),annualReportDueMonthDay:z.string().regex(/^\d{2}-\d{2}$/),facilityCriteria:z.object({minRatedCapacityWatts:z.number().int().positive(),maxRatedCapacityWatts:z.number().int().positive(),maxResponseSeconds:z.number().int().positive(),citationId:z.string().min(1)}),aggregationCriteria:z.object({minQualifyingFacilities:z.number().int().min(2),minCombinedCapacityWatts:z.number().int().positive(),citationId:z.string().min(1)}),rules:z.array(z.object({id:z.string().min(1),citationId:z.string().min(1)})).min(1)});

const ids=new Set<string>();
for(const market of markets){
 if(ids.has(market.id))throw new Error(`Duplicate market ID: ${market.id}`);ids.add(market.id);
 if(!market.source.startsWith('https://'))throw new Error(`Invalid source URL: ${market.id}`);
 if(!market.docket)throw new Error(`Missing docket: ${market.id}`);
 if(!/^\d{4}-\d{2}$/.test(market.sourceAsOf))throw new Error(`Invalid schedule snapshot date: ${market.id}`);
}
const validatedSource=SourceSchema.parse(source);
const validatedBundle=BundleSchema.parse(bundle);
if(validatedBundle.sourceId!==validatedSource.id)throw new Error('Section 2108 source relationship does not resolve');
const citations=new Set<string>();
for(const citation of validatedSource.citations){if(citations.has(citation.id))throw new Error(`Duplicate source citation: ${citation.id}`);citations.add(citation.id)}
const ruleIds=new Set<string>();
for(const rule of validatedBundle.rules){if(ruleIds.has(rule.id))throw new Error(`Duplicate statutory rule ID: ${rule.id}`);ruleIds.add(rule.id);if(!citations.has(rule.citationId))throw new Error(`Unresolved citation ${rule.citationId} for ${rule.id}`)}
for(const citationId of [validatedBundle.facilityCriteria.citationId,validatedBundle.aggregationCriteria.citationId])if(!citations.has(citationId))throw new Error(`Unresolved threshold citation: ${citationId}`);
if(validatedBundle.facilityCriteria.minRatedCapacityWatts>=validatedBundle.facilityCriteria.maxRatedCapacityWatts)throw new Error('Invalid facility capacity range');
console.log(`Validated ${markets.length} historical market timeline records and ${validatedBundle.rules.length} Section 2108 rules/citations.`);
