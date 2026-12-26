import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NextRequest} from 'next/server.js';
test('production CSP allows WASM solely on exact TANJO game routes, not JS eval and not SBS/store',async()=>{
 const old=process.env.NODE_ENV;process.env.NODE_ENV='production';
 try{
 const {middleware}=await import('../middleware.ts');
 for(const path of ['/the-last-summoners','/the-last-summoners/','/tanjo-pets','/tanjo-pets/','/tanjo-rpg','/tanjo-rpg/','/','/sbs','/sbs/','/profile','/tanjo-pets-other','/tanjo-rpg/other']){
 const csp=middleware(new NextRequest('https://theadvenjo.online'+path)).headers.get('content-security-policy');
 assert.ok(csp);assert.equal(csp.includes("'wasm-unsafe-eval'"),['/the-last-summoners','/the-last-summoners/'].includes(path),path);assert.ok(!csp.includes("'unsafe-eval'"));assert.equal(csp.includes('wss://sbs-public-arena.theadvenjo.workers.dev'),['/sbs','/sbs/'].includes(path));assert.ok(csp.includes("'strict-dynamic'"));assert.ok(csp.includes("worker-src 'self' blob:"));
 }
 }finally{if(old===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=old;}
});
