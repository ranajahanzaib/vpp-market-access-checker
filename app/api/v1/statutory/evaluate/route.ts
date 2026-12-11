import {NextResponse} from 'next/server';
import {StatutoryAggregationInputSchema,assessSection2108} from '@/packages/rules-engine/statutory';
const MAX_BODY_BYTES=64*1024;
function failure(status:number,code:string,message:string,details?:unknown){return NextResponse.json({error:{code,message,...details===undefined?{}:{details}}},{status,headers:{'Cache-Control':'no-store'}})}
export async function POST(request:Request){
  if(Number(request.headers.get('content-length')||0)>MAX_BODY_BYTES)return failure(413,'PAYLOAD_TOO_LARGE','Request body exceeds 64 KiB.');
  const text=await request.text();
  if(new TextEncoder().encode(text).byteLength>MAX_BODY_BYTES)return failure(413,'PAYLOAD_TOO_LARGE','Request body exceeds 64 KiB.');
  let body:unknown;try{body=JSON.parse(text)}catch{return failure(400,'INVALID_JSON','Request body must be valid JSON.')}
  const parsed=StatutoryAggregationInputSchema.safeParse(body);
  if(!parsed.success)return failure(422,'VALIDATION_ERROR','Request does not match the statutory assessment schema.',parsed.error.flatten());
  return NextResponse.json({assessmentId:crypto.randomUUID(),...assessSection2108(parsed.data)},{headers:{'Cache-Control':'no-store'}});
}
