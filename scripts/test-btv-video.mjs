import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile,stat} from 'node:fs/promises';
import {createGateway} from '../src/features/beyond-the-veil/server/gateway.mjs';
import {assets} from '../src/features/beyond-the-veil/server/asset-manifest.mjs';
const gateway=createGateway({gate:r=>{if(!r.cookies.get('fixture'))throw Object.assign(Error('beta_required'),{status:403})},gateCredential:()=>null,enabled:()=>false});
const videos=Object.keys(assets).filter(k=>(k.startsWith('assets/tempestwild/')||k.startsWith('assets/everwold/')||k.startsWith('assets/pelagor/')||k.startsWith('assets/solterra/'))&&k.endsWith('.webm'));
const request=(key,range,authorized=true,headers={})=>{const r=new Request('http://localhost/api/beyond-the-veil/static/'+key,{headers:{...(range?{range}:{}),...headers}});r.cookies={get:n=>authorized&&n==='fixture'?{value:'test'}:undefined};return gateway(r,['static',...key.split('/')])};
test('Kairen, Elvar, Morvein and Soren desktop 30FPS/mobile 60FPS video assets are authenticated streams with exact full and range bytes',async()=>{
 assert.equal(videos.length,30);
 assert.equal(videos.filter(k=>k.endsWith('-desktop-30.webm')).length,3);
 assert.equal(videos.filter(k=>k.endsWith('-mobile-60.webm')).length,3);
 assert.equal(videos.filter(k=>k.startsWith('assets/everwold/')&&k.endsWith('-desktop.webm')).length,4);
 assert.equal(videos.filter(k=>k.startsWith('assets/everwold/')&&k.endsWith('-mobile.webm')).length,4);
 assert.equal(videos.filter(k=>k.startsWith('assets/pelagor/')&&k.endsWith('-desktop.webm')).length,4);
 assert.equal(videos.filter(k=>k.startsWith('assets/pelagor/')&&k.endsWith('-mobile.webm')).length,4);
 assert.equal(videos.filter(k=>k.startsWith('assets/solterra/')&&k.endsWith('-desktop.webm')).length,4);
 assert.equal(videos.filter(k=>k.startsWith('assets/solterra/')&&k.endsWith('-mobile.webm')).length,4);
 for(const key of videos){
  const p=new URL('../src/features/beyond-the-veil/runtime/'+assets[key],import.meta.url);
  const bytes=await readFile(p),size=(await stat(p)).size;
  const full=await request(key);assert.equal(full.status,200);assert.equal(full.headers.get('content-type'),'video/webm');assert.equal(full.headers.get('content-length'),String(size));assert.equal(full.headers.get('accept-ranges'),'bytes');assert.equal(full.headers.get('cache-control'),'private, no-store, max-age=0');assert.equal(full.headers.get('cross-origin-resource-policy'),'same-origin');
  const reader=full.body.getReader();let chunks=[],length=0;while(true){const {done,value}=await reader.read();if(done)break;chunks.push(Buffer.from(value));length+=value.length;}assert.equal(length,size);assert.ok(chunks.length>1);assert.deepEqual(Buffer.concat(chunks),bytes);assert.deepEqual(bytes.subarray(0,4),Buffer.from([0x1a,0x45,0xdf,0xa3]));
  for(const [range,start,end] of [['bytes=0-1023',0,1023],['bytes=1024-',1024,size-1],['bytes=-128',size-128,size-1],['bytes='+(size-5)+'-'+(size+99),size-5,size-1]]){
   const r=await request(key,range);assert.equal(r.status,206);assert.equal(r.headers.get('content-range'),'bytes '+start+'-'+end+'/'+size);assert.equal(r.headers.get('content-length'),String(end-start+1));assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes.subarray(start,end+1));
  }
  for(const range of ['bytes=-0','bytes=10-2','bytes='+size+'-','bytes=1-2,3-4','other=0-1']){const r=await request(key,range);assert.equal(r.status,416);assert.equal(r.headers.get('content-range'),'bytes */'+size);assert.equal((await r.arrayBuffer()).byteLength,0);}
  for(const range of [undefined,'bytes=0-9']){const denied=await request(key,range,false);assert.equal(denied.status,403);assert.notEqual(denied.headers.get('content-type'),'video/webm');}
  const mismatch=await request(key,'bytes=0-9',true,{'if-range':'"obsolete"'});assert.equal(mismatch.status,200);await mismatch.body.cancel();
 }
 assert.equal((await request('assets/tempestwild/not-listed.webm','bytes=0-10')).status,404);
 assert.equal((await request('../../server/gateway.mjs')).status,404);
 const cross=await request(videos[0],undefined,true,{'sec-fetch-site':'cross-site','origin':'https://evil.example'});assert.equal(cross.status,403);
});
