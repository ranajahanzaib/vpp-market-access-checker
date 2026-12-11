import {createHash} from 'node:crypto';
import source from '../regulatory/federal/s2108.source.json';

async function main(){
  const allowedHosts=new Set(['www.govinfo.gov']);
  const url=new URL(source.sourceUrl);
  if(!allowedHosts.has(url.hostname)||url.protocol!=='https:')throw new Error(`Source host is not allowlisted: ${url.hostname}`);
  const response=await fetch(url,{signal:AbortSignal.timeout(15000),headers:{'User-Agent':'GridAccess-source-integrity-check/0.1'}});
  if(!response.ok)throw new Error(`Source request failed: HTTP ${response.status}`);
  const data=Buffer.from(await response.arrayBuffer());
  const hash=`sha256:${createHash('sha256').update(data).digest('hex')}`;
  if(hash!==source.contentHash)throw new Error(`Source hash mismatch for ${source.id}: expected ${source.contentHash}, received ${hash}`);
  console.log(`Verified ${source.id} (${data.byteLength.toLocaleString()} bytes, ${hash}).`);
}
main().catch(error=>{console.error(error);process.exitCode=1});
