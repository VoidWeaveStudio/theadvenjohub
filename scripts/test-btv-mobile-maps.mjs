import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {newAccount,publicState} from '../src/features/beyond-the-veil/server/account-service.mjs';
import {newState,apply} from '../src/features/beyond-the-veil/runtime/engine.mjs';
import {roster,summonPool} from '../src/features/beyond-the-veil/runtime/roster.mjs';
import {locales} from '../src/features/beyond-the-veil/runtime/ui-i18n.mjs';
import {localizeText,localizedNarration} from '../src/features/beyond-the-veil/runtime/content-i18n.mjs';
import {assets} from '../src/features/beyond-the-veil/server/asset-manifest.mjs';
const candidates=[process.env.BTV_CHROME,...(process.platform==='win32'?['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe','C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe']:process.platform==='darwin'?['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium']:['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'])].filter(Boolean);
let chrome;for(const binary of candidates){try{await fs.access(binary);chrome=binary;break}catch{}}
if(!chrome){console.log('SKIP BTV headless UI: Chrome/Chromium unavailable (set BTV_CHROME to run).');process.exit(0)}
const root=fileURLToPath(new URL('../src/features/beyond-the-veil/runtime/',import.meta.url));
const ready=summonPool.filter(p=>roster[p.id].availableStory);
const time=Date.now(),owner=randomUUID();
const fixtures=ready.map(p=>{const s=newState(time),offset=summonPool.slice(0,summonPool.findIndex(x=>x.id===p.id)).reduce((a,x)=>a+x.weightBP,0);apply(s,{type:'summon',revision:s.revision,star:0},time,()=>offset,{development:false});assert.equal(s.pet,p.id);const a=newAccount(owner,time),id=randomUUID();a.pets=[{id,species:p.id,state:s,world:roster[p.id].world,acquiredAt:time}];a.firstPetId=id;a.activePetId=id;return publicState(a,time)});
let state=fixtures[0],confirmBody=null,quoteBody=null;
const typ={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.wav':'audio/wav','.svg':'image/svg+xml'};
const srv=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');if(req.method==='POST'&&['/api/beyond-the-veil/link/confirm','/api/beyond-the-veil/boost/quote'].includes(u.pathname)){const chunks=[];for await(const chunk of req)chunks.push(chunk);const body=JSON.parse(Buffer.concat(chunks).toString());res.writeHead(200,{'Content-Type':'application/json'});if(u.pathname.endsWith('/confirm')){confirmBody=body;state={...state,linkRequest:null,walletLinked:true};res.end(JSON.stringify({state}));return}quoteBody=body;const quote={id:randomUUID(),action:body.action,usdCents:body.action==='half'?150:300,amountAtomic:'12345000000',decimals:6,recipient:'R'.repeat(44),expiresAt:Date.now()+120000};state={...state,boost:{...state.boost,pending:quote}};res.end(JSON.stringify({quote}));return}if(u.pathname==='/api/beyond-the-veil/state'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({sessionMode:'cookie',state}));return}let rel;if(u.pathname==='/api/beyond-the-veil/play')rel='index.html';if(u.pathname.startsWith('/api/beyond-the-veil/static/'))rel=assets[decodeURIComponent(u.pathname.slice('/api/beyond-the-veil/static/'.length))];if(!rel){res.writeHead(404);res.end();return}const file=path.resolve(root,rel);assert(file.startsWith(path.resolve(root)+path.sep));const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':typ[path.extname(file)]??'application/octet-stream'});res.end(data)}catch(e){res.writeHead(500);res.end(String(e.message))}});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+srv.address().port;
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'btv-i18n-qa-'));
const child=spawn(chrome,['--headless=new','--disable-gpu','--remote-debugging-port=0','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-default-apps','--disable-sync','--no-proxy-server','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
try{
 let port;for(let i=0;i<100;i++){try{port=(await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split(/\s/)[0];break}catch{await sleep(100)}}assert(port,'Chrome debugger did not start');
 const pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json(),page=pages.find(p=>p.type==='page');
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 let id=0;const calls=new Map(),errors=[];
 ws.onmessage=e=>{const j=JSON.parse(e.data);if(j.id){const c=calls.get(j.id);if(c){calls.delete(j.id);j.error?c.reject(Error(JSON.stringify(j.error))):c.resolve(j.result)}}else if(j.method==='Runtime.exceptionThrown')errors.push(j.params.exceptionDetails.exception?.description??j.params.exceptionDetails.text)};
 const call=(method,params={})=>new Promise((resolve,reject)=>{const i=++id;calls.set(i,{resolve,reject});ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async(expression)=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
 await call('Runtime.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:true,screenWidth:360,screenHeight:800});
 const wait=async(expression)=>{for(let i=0;i<80;i++){if(await ev(expression))return;await sleep(100)}throw Error('timeout '+expression+' errors='+JSON.stringify(errors))};

 const results=[],baseline=process.env.BTV_MAP_BASELINE==='1';
 for(const fixture of fixtures){state=fixture;await call('Page.navigate',{url:base+'/api/beyond-the-veil/play?lang=ru'});await wait('document.documentElement.dataset.world==='+JSON.stringify(state.pet)+'&&!!document.querySelector(".game-shell")');await ev('document.querySelector("[data-tab=map]").click()');await wait('!!document.querySelector(".world-route .route-art")');const check=await ev('(async()=>{const details=document.querySelector(".world-route"),route=details.querySelector(".route-art"),opened=details.open;if(!opened)details.open=true;const cs=getComputedStyle(route),rect=route.getBoundingClientRect(),url=cs.backgroundImage.split(String.fromCharCode(34)).find(v=>v.startsWith("http")||v.startsWith("/"));let assetOk=false;try{assetOk=!!url&&(await fetch(url)).ok}catch{}return {opened,asset:url?.split("/").at(-1),assetOk,markers:route.querySelectorAll(".waypoint").length,top:Math.round(rect.top),width:Math.round(rect.width),height:Math.round(rect.height),banner:Math.round(document.querySelector(".map-banner").getBoundingClientRect().top),overflow:document.documentElement.scrollWidth>innerWidth}})()');results.push({pet:fixture.pet,...check});if(process.env.BTV_MAP_SCREENSHOT_DIR){await fs.mkdir(process.env.BTV_MAP_SCREENSHOT_DIR,{recursive:true});const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(path.join(process.env.BTV_MAP_SCREENSHOT_DIR,fixture.pet+'-map-mobile.png'),Buffer.from(shot.data,'base64'))}assert(check.assetOk&&check.asset?.endsWith('-map-mobile.webp'),fixture.pet+' mobile map '+JSON.stringify(check));assert.equal(check.markers,6,fixture.pet);assert(check.height>150&&!check.overflow,fixture.pet+' geometry');if(!baseline){assert.equal(check.opened,true,fixture.pet+' map collapsed');assert(check.top<check.banner&&check.top<800,fixture.pet+' map not immediately visible '+JSON.stringify(check));}}
 assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify({baseline,worlds:results.length,results,errors}));
  await call('Browser.close').catch(()=>{});
}finally{try{ws?.close()}catch{}child.kill();await new Promise(resolve=>srv.close(resolve));const absolute=path.resolve(profile),temp=path.resolve(os.tmpdir());if(path.dirname(absolute)===temp&&path.basename(absolute).startsWith('btv-i18n-qa-'))for(let i=0;i<5;i++){try{await fs.rm(absolute,{recursive:true,force:true});break}catch{await sleep(100)}}}
