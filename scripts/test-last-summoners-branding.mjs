
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {GAME_ROUTE,GAME_TITLE} from '../src/features/tanjo-rpg/shared/branding.mjs';
import {productionText} from '../src/features/tanjo-pets/client/production-i18n.js';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const locales=['en','ru','be','es','it','zh','zh-tw','ja','ko','vi','id','fil'];
const options={module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020};
function evaluate(source,require){
 const ex={};Function('exports','require',ts.transpileModule(source,{compilerOptions:options}).outputText)(ex,require);return ex;
}
const detect=evaluate(read('src/core/i18n/detect.ts'),module=>{assert.equal(module,'./types');return {LANGUAGES:locales}});
function metadataHarness(requestHeaders){
 let redirectTarget=null;
 const result=evaluate(read('src/features/tanjo-rpg/public-metadata.ts'),name=>{
  switch(name){
   case 'next/headers':return {headers:async()=>new Headers(requestHeaders)};
   case 'next/navigation':return {redirect:path=>{redirectTarget=path}};
   case '@/core/i18n/types':return {LANGUAGES:locales};
   case '@/core/i18n/detect':return detect;
   case '../tanjo-pets/client/production-i18n.js':return {productionText};
   case './shared/branding.mjs':return {GAME_TITLE,GAME_ROUTE};
   default:throw new Error('Unexpected metadata dependency '+name);
  }
 });
 return {...result,target:()=>redirectTarget};
}
test('exact public title and canonical SEO metadata across all twelve site languages',async()=>{
 assert.equal(GAME_TITLE,'The Last Summoners');assert.equal(GAME_ROUTE,'/the-last-summoners');
 for(const locale of locales){
  const h=metadataHarness({'x-language':locale,cookie:'language=en','accept-language':'ru'}),m=await h.generateGameMetadata();
  assert.equal(m.title.absolute,GAME_TITLE,locale);
  assert.equal(m.description,GAME_TITLE+' | '+productionText[locale].storeDescription,locale);
  assert.ok(productionText[locale].storeDescription.length>20);
  assert.equal(m.alternates.canonical,GAME_ROUTE);
  assert.deepEqual(Object.keys(m.alternates.languages).sort(),[...locales,'x-default'].sort());
  for(const l of locales)assert.equal(m.alternates.languages[l],GAME_ROUTE+'?lang='+l);
  assert.equal(m.alternates.languages['x-default'],GAME_ROUTE);
  for(const k of ['openGraph','twitter']){assert.equal(m[k].title,GAME_TITLE);assert.equal(m[k].description,m.description);assert.equal(m[k].images[0].alt,GAME_TITLE)}
  assert.equal(m.openGraph.url,GAME_ROUTE);assert.equal(m.openGraph.siteName,GAME_TITLE);
 }
 const cookie=await metadataHarness({cookie:'language=ja'}).generateGameMetadata();
 assert.equal(cookie.description,GAME_TITLE+' | '+productionText.ja.storeDescription);
});
test('canonical route remains password-gated; old routes redirect without loading old gameplay and preserve a valid language',async()=>{
 const route=read('app/the-last-summoners/page.tsx');
 assert.match(route,/RpgAccessPage/);assert.match(route,/<RpgAccessPage\/>/);assert.match(route,/generateMetadata=generateGameMetadata/);
 for(const f of ['app/tanjo-rpg/page.tsx']){
  const src=read(f);assert.match(src,/export default redirectLegacyGame/);assert.doesNotMatch(src,/<RpgAccessPage/);
 }
 const petsRoute=read('app/tanjo-pets/page.tsx');assert.match(petsRoute,/redirect\('\/beyond-the-veil'\)/);assert.doesNotMatch(petsRoute,/<RpgAccessPage/);
 for(const lang of locales){const h=metadataHarness({});await h.redirectLegacyGame({searchParams:Promise.resolve({lang})});assert.equal(h.target(),GAME_ROUTE+'?lang='+lang);}
 const fallback=metadataHarness({});await fallback.redirectLegacyGame({searchParams:Promise.resolve({lang:'invalid',account:'legacy'})});assert.equal(fallback.target(),GAME_ROUTE);
 const h=metadataHarness({});await h.redirectLegacyGame({searchParams:Promise.resolve({lang:['zh-Hant','ru']})});assert.equal(h.target(),GAME_ROUTE+'?lang=zh-tw');
 const gate=read('src/features/tanjo-rpg/RpgAccessPage.tsx');assert.match(gate,/verifyBetaToken/);assert.match(gate,/RpgPasswordGate/);assert.match(gate,/RpgGate/);
});
test('store card, loading screen, gate, legacy visual labels and accessible game name use one shared title',()=>{
 const files=['src/features/tanjo-pets/TanjoPetsCard.tsx','src/features/tanjo-pets/TanjoPetsGame.tsx','src/features/tanjo-pets/client/app.js','src/features/tanjo-rpg/RpgGate.tsx','src/features/tanjo-rpg/RpgPasswordGate.tsx','src/features/tanjo-rpg/client/RpgClient.tsx'];
 for(const f of files){const s=read(f);assert.match(s,/GAME_TITLE/,f);assert.doesNotMatch(s,/\bTANJO\s+Pets\b|\bTANJO\s+RPG\b|Zealous Summoners/i,f);}
 const card=read(files[0]);assert.match(card,/href=\{GAME_ROUTE\}/);
 const client=read('src/features/tanjo-rpg/client/RpgClient.tsx');assert.match(client,/aria-label=\{GAME_TITLE\}/);assert.match(client,/endpoint='\/api\/the-last-summoners'/);assert.doesNotMatch(client,/\/api\/tanjo-rpg/);
 const gate=read('src/features/tanjo-rpg/RpgPasswordGate.tsx');assert.match(gate,/fetch\('\/api\/the-last-summoners\/access'/);assert.doesNotMatch(gate,/\/api\/tanjo-rpg/);
 assert.match(read('src/core/ui/SiteBackground.tsx'),/\[GAME_ROUTE, "store"\]/);
 for(const locale of locales){assert.doesNotMatch(productionText[locale].storeDescription,/\bTANJO\s+Pets\b|\bTANJO\s+RPG\b|Zealous Summoners/i);}
});
