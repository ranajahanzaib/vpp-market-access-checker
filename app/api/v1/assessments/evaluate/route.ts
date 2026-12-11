import {randomUUID} from 'node:crypto';
import {NextResponse} from 'next/server';
import {z} from 'zod';
import {FleetSchema,assess} from '@/packages/rules-engine';

const AssessmentRequestSchema=FleetSchema.extend({assessmentDate:z.string().date()});
const MAX_BODY_BYTES=32*1024;
function errorResponse(status:number,code:string,message:string,details?:unknown){return NextResponse.json({error:{code,message,...details===undefined?{}:{details}}},{status,headers:{'Cache-Control':'no-store'}})}
export async function POST(request:Request){
  const declared=Number(request.headers.get('content-length')||0);
  if(declared>MAX_BODY_BYTES)return errorResponse(413,'PAYLOAD_TOO_LARGE','Request body exceeds 32 KiB.');
  const text=await request.text();
  if(new TextEncoder().encode(text).byteLength>MAX_BODY_BYTES)return errorResponse(413,'PAYLOAD_TOO_LARGE','Request body exceeds 32 KiB.');
  let body:unknown;
  try{body=JSON.parse(text)}catch{return errorResponse(400,'INVALID_JSON','Request body must be valid JSON.')}
  const parsed=AssessmentRequestSchema.safeParse(body);
  if(!parsed.success)return errorResponse(422,'VALIDATION_ERROR','Request does not match the assessment schema.',parsed.error.flatten());
  try{
    const result=assess(parsed.data);
    return NextResponse.json({assessmentId:randomUUID(),marketId:parsed.data.marketId,assessmentDate:parsed.data.assessmentDate,bundleVersion:'timeline-summary-only-0.1.0',engineVersion:'0.1.0',...result},{status:200,headers:{'Cache-Control':'no-store'}});
  }catch(error){return errorResponse(422,'ASSESSMENT_ERROR',error instanceof Error?error.message:'Unable to evaluate request.')}
}
