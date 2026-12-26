import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AssetLoadError,transferAsset} from '../src/features/tanjo-rpg/client/world3d/asset-transfer';
import {SceneAssetGate} from '../src/features/tanjo-rpg/client/world3d/scene-assets';
const asFetch=(fn:(url:string,init?:RequestInit)=>Promise<Response>)=>fn as typeof fetch;
test('slow continuous transfer survives more than idle interval and counts exact bytes',async()=>{
 let count=0,received=0,timer:ReturnType<typeof setInterval>;
 const fetcher=asFetch(async()=>new Response(new ReadableStream<Uint8Array>({
  start(c){timer=setInterval(()=>{c.enqueue(Uint8Array.of(++count));if(count===6){clearInterval(timer);c.close()}},30)},cancel(){clearInterval(timer)}
 })));
 const result=await transferAsset('/local.glb',{fetcher,idleMs:100,maxMs:1000,retryCount:0,onBytes:n=>received+=n});
 assert.deepEqual([...new Uint8Array(result)],[1,2,3,4,5,6]);assert.equal(received,6);
});
test('a stalled response is aborted and retried once; completed transfer recovers',async()=>{
 let calls=0,cancelled=false;
 const fetcher=asFetch(async()=>++calls===1?new Response(new ReadableStream<Uint8Array>({cancel(){cancelled=true}})):new Response(Uint8Array.of(7,8)));
 const result=await transferAsset('/local.glb',{fetcher,idleMs:40,maxMs:500,retryDelayMs:1});
 assert.deepEqual([...new Uint8Array(result)],[7,8]);assert.equal(calls,2);assert.equal(cancelled,true);
});
test('transient 503 retries and permanent 404 does not retry',async()=>{
 let calls=0;
 const result=await transferAsset('/local.glb',{fetcher:asFetch(async()=>++calls===1?new Response(null,{status:503}):new Response('ok')),retryDelayMs:1});
 assert.equal(new TextDecoder().decode(result),'ok');assert.equal(calls,2);
 calls=0;await assert.rejects(transferAsset('/missing.glb',{fetcher:asFetch(async()=>{calls++;return new Response(null,{status:404})}),retryDelayMs:1}),e=>e instanceof AssetLoadError&&e.code==='http');assert.equal(calls,1);
});
test('session abort stops transfer and suppresses retries',async()=>{
 const controller=new AbortController();let calls=0;
 const fetcher=asFetch(async()=>{calls++;return new Response(new ReadableStream<Uint8Array>())});
 const p=transferAsset('/local.glb',{fetcher,signal:controller.signal,idleMs:1000,retryDelayMs:1});
 setTimeout(()=>controller.abort(),20);await assert.rejects(p,e=>e instanceof AssetLoadError&&e.code==='network');assert.equal(calls,1);
});
test('specific scene error has no per-player information and resets after retry',()=>{
 const gate=new SceneAssetGate();gate.reset(['hero','pet:fixture']);
 gate.settle('pet:fixture',false,'companion-stall');assert.equal(gate.snapshot().failure,'companion-stall');
 gate.reset(['hero','pet:fixture']);gate.settle('hero',true);gate.settle('pet:fixture',true);gate.reveal();assert.equal(gate.snapshot().failure,undefined);assert.equal(gate.snapshot().status,'ready');
});

test('total deadline terminates an otherwise active transfer without another full wait',async()=>{
 let calls=0,timer:ReturnType<typeof setInterval>;
 const fetcher=asFetch(async()=>{calls++;return new Response(new ReadableStream<Uint8Array>({start(c){timer=setInterval(()=>c.enqueue(Uint8Array.of(1)),10)},cancel(){clearInterval(timer)}}))});
 await assert.rejects(transferAsset('/local.glb',{fetcher,idleMs:100,maxMs:50,retryDelayMs:1}),e=>e instanceof AssetLoadError&&e.code==='deadline');
 assert.equal(calls,1);
});

test('persistent GLB validation requires exact header and content hash',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {validGlbBytes}=await import('../src/features/tanjo-rpg/client/world3d/asset-storage');
 const fixture=await readFile('public/tanjo-pets-assets/glb/hero/AstralCompass-Weapon.glb');
 const bytes=new Uint8Array(fixture).buffer;
 const {versionedAssetUrl}=await import('../src/features/tanjo-rpg/client/world3d/asset-release-version');
 const version=new URL(versionedAssetUrl('/tanjo-pets-assets/glb/hero/AstralCompass-Weapon.glb'),'https://fixture.test').searchParams.get('v')!;
 assert.match(version,/^[a-f0-9]{16}$/);
 assert.equal(await validGlbBytes(bytes,version),true);
 const corrupt=bytes.slice(0);new Uint8Array(corrupt)[200]^=1;
 assert.equal(await validGlbBytes(corrupt,version),false);
 assert.equal(await validGlbBytes(bytes.slice(0,32),version),false);
});


test('asset read-ahead shares in-flight transfer, is bounded and retries a speculative failure',async()=>{
 const {AssetReadAhead,readAheadAllowed}=await import('../src/features/tanjo-rpg/client/world3d/asset-read-ahead');
 let calls=0,resolve!: (value:ArrayBuffer)=>void;const bytes=new ArrayBuffer(24);
 const warm=new AssetReadAhead(url=>{calls++;if(url==='hero')return new Promise<ArrayBuffer>(r=>resolve=r);if(url==='bad'&&calls===2)return Promise.reject(new Error('network'));return Promise.resolve(bytes)},2);
 assert.equal(warm.start('hero'),true);assert.equal(warm.start('hero'),false);assert.equal(warm.start('bad'),true);assert.equal(warm.start('unused'),false);
 const hero=warm.take('hero');await new Promise(r=>setTimeout(r,0));resolve(bytes);assert.equal(await hero,bytes);assert.equal(calls,2);
 assert.equal(await warm.take('bad'),bytes);assert.equal(calls,3);
 assert.equal(readAheadAllowed({saveData:true}),false);assert.equal(readAheadAllowed({effectiveType:'2g'}),false);assert.equal(readAheadAllowed({effectiveType:'3g'}),true);assert.equal(readAheadAllowed(),true);warm.clear();
});
