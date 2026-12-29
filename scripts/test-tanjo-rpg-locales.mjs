import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import {rpgText} from '../src/features/tanjo-rpg/client/rpg-i18n.mjs';
import {starterTexts,starterLabel} from '../src/features/tanjo-rpg/client/starter-i18n.mjs';
import {accountLabels,betaPoolLabel} from '../src/features/tanjo-rpg/client/account-i18n.mjs';
import {growthText} from '../src/features/tanjo-pets/client/growth-i18n.js';
import {adventureText,regionText} from '../src/features/tanjo-pets/client/adventure-i18n.js';
import {roomText} from '../src/features/tanjo-pets/client/room-i18n.js';
import {traitLabels,petName} from '../src/features/tanjo-pets/client/i18n.js';
import {productionText} from '../src/features/tanjo-pets/client/production-i18n.js';
import {lore} from '../src/features/tanjo-pets/client/lore.js';
import {achievements} from '../src/features/tanjo-pets/server/engine/growth.js';
import {INTRO_CUES,REFUSAL_CUES,ACCEPTANCE_CUES} from '../src/features/tanjo-rpg/shared/intro.mjs';
import {SPECIES,SKILLS,FLOORS,PORTALS,ELEMENTS,ENERGIES,ROLES,TIERS,QUESTS} from '../src/features/tanjo-rpg/shared/catalog.mjs';
import {bossName,enemyName,skillName} from '../src/features/tanjo-rpg/shared/content-names.mjs';
import {STARTER_STAGES} from '../src/features/tanjo-rpg/shared/starter.mjs';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const parse=f=>{const s=read(f);return ts.createSourceFile(f,s,ts.ScriptTarget.ESNext,true,f.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS)};
const find=(f,pred)=>{const out=[];const walk=n=>{if(pred(n))out.push(n);ts.forEachChild(n,walk)};walk(parse(f));return out};
function initializer(file,name){const n=find(file,n=>ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.name.text===name);assert.equal(n.length,1,file+': '+name);return Function('return ('+n[0].initializer.getText()+')')();}
const languages=initializer('src/core/i18n/types.ts','LANGUAGES');
const sorted=a=>[...a].sort();
const good=(s,desc)=>assert.ok(typeof s==='string'&&s.trim()&&!/[\uFFFD]|\?{2,}|\u0000/.test(s),desc);
const maps=[starterTexts,rpgText,growthText,adventureText,roomText,traitLabels];
const tr=(locale,key)=>maps.map(m=>m[locale]?.[key]).find(v=>typeof v==='string'&&v.trim());
const parity=(dict,label)=>{
 assert.deepEqual(sorted(Object.keys(dict)),sorted(languages),label+' locales');
 const keys=Object.keys(dict.en);
 for(const l of languages){assert.deepEqual(sorted(Object.keys(dict[l])),sorted(keys),label+' '+l);for(const key of keys)good(dict[l][key],label+' '+l+' '+key);}
 return keys.length*languages.length;
};
test('all twelve site dictionaries, RPG translation maps, store card, account/gate and panel labels have full key parity',()=>{
 const site={};
 for(const l of languages){
  const f='src/core/i18n/locales/'+l+'.ts';
  site[l]=Object.fromEntries(find(f,n=>ts.isPropertyAssignment(n)&&ts.isStringLiteral(n.name)&&ts.isStringLiteral(n.initializer)).map(n=>[n.name.text,n.initializer.text]));
 }
 assert.ok(Object.keys(site.en).length>=2778);
 const siteKeys=Object.keys(site.en);
 for(const l of languages){
  assert.deepEqual(sorted(Object.keys(site[l])),sorted(siteKeys),l);
  for(const key of ['nav.more','nav.marketShort','store.closedBeta','store.btvDescription','header.logout','common.changeLanguage','auth.connectTimeout','auth.walletNotSupported','auth.signatureCancelled','auth.sessionExpired','auth.connectionError','auth.noWalletsHint','auth.connecting','auth.signing','auth.switchAccount','auth.connect','auth.loadingWallets','auth.detected','auth.mobileContinueTitle','auth.mobileContinueHint','auth.openInApp','auth.mobileInstallHint','auth.noWalletsTitle','auth.afterInstallHint','auth.install','auth.selectWallet','auth.walletHint.phantom','auth.walletHint.solflare','auth.walletHint.backpack','auth.walletHint.okx'])good(site[l][key],l+' '+key);
 }
 let cells=0;
 for(const [name,m] of Object.entries({rpgText,starterTexts,growthText,adventureText,roomText,traitLabels,productionText}))cells+=parity(m,name);
 for(const [file,name,size] of [['src/features/tanjo-rpg/RpgPasswordGate.tsx','messages',9],['src/features/tanjo-rpg/client/RpgPanels.tsx','extras',19]]){
  const obj=initializer(file,name);assert.deepEqual(sorted(Object.keys(obj)),sorted(languages));
  for(const l of languages){assert.equal(obj[l].length,size);obj[l].forEach((v,i)=>good(v,file+' '+l+' '+i));}
  cells+=size*languages.length;
 }
 for(const l of languages){const t=accountLabels(l);assert.equal(Object.keys(t).length,7);Object.values(t).forEach(v=>good(v,'account '+l));const pool=betaPoolLabel(l,2);good(pool,'pool '+l);assert.ok(pool.includes('2')&&!pool.includes('{n}'))}
 cells+=8*languages.length;
 console.log('LOCALE_DICTIONARIES',JSON.stringify({languages:languages.length,siteKeys:siteKeys.length,siteCells:siteKeys.length*languages.length,gameDictionaryCells:cells}));
});
test('every referenced RPG UI key including computed quest, mail, state, element, skill and error labels is resolved in every language',()=>{
 const keys=new Set();
 const files=['RpgClient.tsx','RpgPanels.tsx','RpgWorldMap.tsx','StarterQuests.tsx'];
 function collect(arg){if(ts.isStringLiteral(arg))keys.add(arg.text);else if(ts.isConditionalExpression(arg)){collect(arg.whenTrue);collect(arg.whenFalse)}else if(ts.isBinaryExpression(arg)&&arg.operatorToken.kind===ts.SyntaxKind.QuestionQuestionToken)collect(arg.right);}
 for(const f of files){
  const file='src/features/tanjo-rpg/client/'+f;
  for(const n of find(file,n=>ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&n.expression.text==='tr'&&n.arguments.length===1))collect(n.arguments[0]);
 }
 const dynamic=[
  ...ELEMENTS,...ENERGIES,...ROLES,...TIERS,...SKILLS.map(s=>s.id),
  'world','home','dungeon','map','portals','collection','inventory','quests','mail','market','calendar','profile','settings','merchant','companionDetails','mentorName','townHall','summoner','menu','cameraHint','refuse','accept','candidate','master','narrator','player','active','open','breach','closed','contained','manual','auto','won','lost','retreat','travel','free','core',
  'statistics','totalQuest','crafted','roomVisits','abilityUses','gifts','firstVictory','floor5','floor10','floor15','level100','legacyAchievement','starterTitle','trainingRift','trainingBoss','defaultCompanionName','sessionRefresh','starter_locked','mapDungeon','dungeonMap','mapHome','mapSettlement','returnHome','baseReward','recommendedLevel',
  ...achievements.filter(x=>x.id!=='maxTrust').map(x=>x.id),
  ...QUESTS.map(q=>'quest_'+q.id),
  ...['market_sale','dungeon_reward','quest_reward','calendar','evolution','welcome','legacy_letter'].flatMap(s=>['mail_'+s,'mailBody_'+s]),
  ...STARTER_STAGES.flatMap(s=>['starter_'+s,'hint_'+s])
 ];
 dynamic.forEach(k=>keys.add(k));
 for(const l of languages)for(const k of keys)good(tr(l,k),l+' unresolved RPG key '+k);
 for(const l of languages)for(const k of [...ELEMENTS,...ENERGIES,'cameraHint'])good(rpgText[l][k],'3D world direct '+l+' '+k);
 console.log('LOCALE_UI_KEYS',keys.size,'x',languages.length);
});
test('all cinematic subtitles, companion lore/names, regional map descriptions, all ability and enemy/boss names are localized',()=>{
 let count={cues:0,companions:0,regionFields:0,skills:0,bosses:0,enemies:0};
 for(const l of languages){
  for(const cue of [...INTRO_CUES,...REFUSAL_CUES,...ACCEPTANCE_CUES]){assert.deepEqual(sorted(Object.keys(cue.texts)),sorted(languages));good(cue.texts[l],l+' cue '+cue.id);count.cues++}
  assert.equal(lore[l].length,SPECIES.length);
  SPECIES.forEach((p,i)=>{good(petName(p,l),l+' companion '+p.id);good(lore[l][i].greeting,l+' greeting '+p.id);good(lore[l][i].story,l+' lore '+p.id);count.companions+=3});
  const regions=Object.entries(regionText[l]);assert.equal(regions.length,Object.keys(regionText.en).length);
  for(const [id,region] of regions){good(region.name,l+' region '+id);good(region.tagline,l+' region hint '+id);count.regionFields+=2}
  for(const p of [{id:0},...SPECIES])for(const k of SKILLS){good(skillName(p.id,k.id,l),l+' skill '+p.id+' '+k.id);count.skills++}
  for(const x of [...FLOORS,...PORTALS]){const portal=typeof x.id==='string';good(bossName(x.id,portal,l),l+' boss '+x.id);count.bosses++;
   for(let wave=0;wave<3;wave++)for(let index=0;index<(wave===2?3:2);index++){good(enemyName({siteId:x.id,wave,index,boss:wave===2&&index===0,portal},l),l+' enemy '+x.id);count.enemies++}
  }
 }
 console.log('LOCALE_CONTENT',JSON.stringify(count));
 const audio=read('src/features/tanjo-rpg/client/audio.ts');
 assert.ok(audio.includes('RPG_AUDIO_ASSETS')&&audio.includes('Object.freeze({})'),'Audio manifest deliberately empty; no voice claims');
});
test('the site language is authoritative and valid URL override persists across reload; wallet/gate errors render current locale',()=>{
 const det=ts.transpileModule(read('src/core/i18n/detect.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,ex={};
 Function('exports','require',det)(ex,n=>{assert.equal(n,'./types');return {LANGUAGES:languages}});
 for(const l of languages){assert.equal(ex.resolveLanguage({override:l,cookie:'language=en',acceptLanguage:'ja'}),l);assert.equal(ex.resolveLanguage({cookie:'language='+l,acceptLanguage:'en'}),l)}
 assert.equal(ex.resolveLanguage({override:'invalid',cookie:'language=ru',acceptLanguage:'ja'}),'ru');
 assert.equal(ex.resolveLanguage({override:'zhello',cookie:'language=ru',acceptLanguage:'ja'}),'ru');
 assert.equal(ex.resolveLanguage({cookie:'language=%ZZ',acceptLanguage:'ja'}),'ja');
 assert.equal(ex.resolveLanguage({override:'zh-Hant',cookie:'language=ja'}),'zh-tw');
 assert.equal(ex.resolveLanguage({override:'tl-PH',cookie:'language=en'}),'fil');
 const provider='src/core/i18n/LanguageContext.tsx',func=find(provider,n=>ts.isFunctionDeclaration(n)&&n.name?.text==='keepLanguageQueryInSync')[0];assert.ok(func);
 const js=ts.transpileModule(func.getText(),{compilerOptions:{target:ts.ScriptTarget.ES2020}}).outputText;
 const fake=url=>{let newUrl;const win={location:{href:url},history:{state:{safe:true},replaceState:(state,title,v)=>{assert.deepEqual(state,{safe:true});newUrl=v}}};const f=Function('window',js+';return keepLanguageQueryInSync;')(win);return {f,result:()=>newUrl}};
 const h=fake('https://example.test/?lang=ru&theme=dark#x');h.f('ja');assert.equal(h.result(),'/?lang=ja&theme=dark#x');
 const no=fake('https://example.test/tanjo-pets?account=a');no.f('ru');assert.equal(no.result(),undefined);
 const same=fake('https://example.test/tanjo-pets?lang=be');same.f('be');assert.equal(same.result(),undefined);
 const src=read(provider),layout=read('app/layout.tsx'),gate=read('src/features/tanjo-rpg/RpgPasswordGate.tsx'),wallet=read('src/core/auth/components/LoginButton.tsx');
 assert.match(src,/if \(override \|\| !stored\) \{\s*setLanguageCookie\(initial\);/);
 assert.match(src,/setLanguageCookie\(next\);\s*broadcastLanguage\(next\);\s*keepLanguageQueryInSync\(next\);/);
 assert.match(layout,/<LanguageProvider initialLanguage=\{language\}>/);
 assert.match(gate,/window\.location\.reload\(\)/);
 assert.match(gate,/error===null\?'':t\[error\]/);
 assert.doesNotMatch(gate,/setError\(t\[/);
 assert.match(wallet,/\{t\(error\)\}/);
 assert.doesNotMatch(wallet,/setError\(err\.message|setError\(t\("auth\./);
 for(const f of ['src/features/tanjo-rpg/RpgGate.tsx','src/features/tanjo-rpg/RpgPasswordGate.tsx','src/features/tanjo-rpg/client/RpgClient.tsx','src/features/tanjo-pets/TanjoPetsCard.tsx'])assert.match(read(f),/language.*useLanguage\(\)/,f);
});
