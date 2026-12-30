import assert from 'node:assert/strict';
import fs from 'node:fs';
import {contentKeys} from '../src/features/beyond-the-veil/runtime/content-source.mjs';
import {localizeText,localizePair,localizedFields,localizedNarration} from '../src/features/beyond-the-veil/runtime/content-i18n.mjs';
const rows=JSON.parse(fs.readFileSync(new URL('./btv-content-source.json',import.meta.url),'utf8'));
const languages=['be','es','it','zh','zh-tw','ja','ko','vi','id','fil'];
assert.equal(rows.length,2146);
assert.equal(contentKeys.length,rows.length);
assert.equal(new Set(contentKeys).size,rows.length);
for(const row of rows){
 assert.equal(row.id,contentKeys.indexOf(row.en));
 assert.equal(localizeText(row.en,row.ru,'ru'),row.ru);
 assert.equal(localizeText(row.en,row.ru,'en'),row.en);
}
for(const lang of languages){
 const {default:entries}=await import('../src/features/beyond-the-veil/runtime/content-'+lang+'.mjs');
 assert.equal(entries.length,rows.length,lang);
 for(const row of rows){
  const value=entries[row.id];
  assert.ok(typeof value==='string'&&value.trim()&&!value.includes('\ufffd'),lang+': '+row.id);
  assert.equal(localizeText(row.en,row.ru,lang),value);
  for(const name of ['Granite','Lior','Saar','Naya','Mirro','Kald','Veira','Errin','Aurelia','Luma','Torven','Karb','Tavi','Siver','Somna','Kairen','Elvar','Morvein','Telis','Soren'])if(new RegExp('\\b'+name+'\\b').test(row.en))assert.ok(value.includes(name),lang+' name '+name+': '+row.id);
 }
 assert.equal(localizePair([rows[0].ru,rows[0].en],lang),entries[0]);
 assert.deepEqual(localizedFields({en:[rows[0].en,''],ru:[rows[0].ru,'']},lang),[entries[0],'']);
 assert.equal(localizedNarration(lang)[0].text,entries[0]);
}
console.log('Content translations: '+rows.length+' strings x '+languages.length+' locales; en/ru preserved.');

import {roster} from '../src/features/beyond-the-veil/runtime/roster.mjs';
import {campaign} from '../src/features/beyond-the-veil/runtime/campaign.mjs';
import {idleRoutine,idleService} from '../src/features/beyond-the-veil/runtime/idle.mjs';
import {worldBriefs} from '../src/features/beyond-the-veil/runtime/world-briefs.mjs';
import {narration} from '../src/features/beyond-the-veil/runtime/intro.mjs';
import {liorDesign} from '../src/features/beyond-the-veil/runtime/lior.mjs';
import {saarDesign} from '../src/features/beyond-the-veil/runtime/saar.mjs';
import {nayaDesign} from '../src/features/beyond-the-veil/runtime/naya.mjs';
import {mirroDesign} from '../src/features/beyond-the-veil/runtime/mirro.mjs';
import {kaldDesign} from '../src/features/beyond-the-veil/runtime/kald.mjs';
import {veiraDesign} from '../src/features/beyond-the-veil/runtime/veira.mjs';
import {errinDesign} from '../src/features/beyond-the-veil/runtime/errin.mjs';
import {aureliaDesign} from '../src/features/beyond-the-veil/runtime/aurelia.mjs';
import {lumaDesign} from '../src/features/beyond-the-veil/runtime/luma.mjs';
import {torvenDesign} from '../src/features/beyond-the-veil/runtime/torven.mjs';
import {karbDesign} from '../src/features/beyond-the-veil/runtime/karb.mjs';
import {taviDesign} from '../src/features/beyond-the-veil/runtime/tavi.mjs';
import {siverDesign} from '../src/features/beyond-the-veil/runtime/siver.mjs';
import {somnaDesign} from '../src/features/beyond-the-veil/runtime/somna.mjs';
import {kairenDesign} from '../src/features/beyond-the-veil/runtime/kairen.mjs';
import {elvarDesign} from '../src/features/beyond-the-veil/runtime/elvar.mjs';
import {morveinDesign} from '../src/features/beyond-the-veil/runtime/morvein.mjs';
import {telisDesign} from '../src/features/beyond-the-veil/runtime/telis.mjs';
import {sorenDesign} from '../src/features/beyond-the-veil/runtime/soren.mjs';
const keySet=new Set(contentKeys),observed=new Set();
function check(value){
 if(typeof value!=='string'||!value.trim())return;
 assert.ok(keySet.has(value),'Untranslated runtime content: '+value);
 observed.add(value);
}
function checkFields(value){
 if(Array.isArray(value?.en))value.en.forEach(check);
 else check(value?.en);
}
function checkPair(value){check(value?.[1])}
function checkFour(value){check(value[2]);check(value[3]);}
for(const r of Object.values(roster).filter(r=>r.availableStory)){
 [r.world,r.element,r.type,r.description].forEach(check);
 if(!['thunder-kirin','grove-guardian','sea-leviathan','time-weaver','solar-lion'].includes(r.id))for(const k of ['identity','element','roleLabel','description','world','worldBrief','lifeGoal','assignments'])checkFields(worldBriefs[r.id]?.[k]);
}
for(const c of campaign){checkFields(c);c.tasks.forEach(checkFields)}
checkFields(idleRoutine);checkFields(idleService);
for(const d of [liorDesign,saarDesign,nayaDesign,mirroDesign,kaldDesign,veiraDesign,errinDesign,aureliaDesign,lumaDesign,torvenDesign,karbDesign,taviDesign,siverDesign,somnaDesign,kairenDesign,elvarDesign,morveinDesign,telisDesign,sorenDesign]){
 for(const k of ['biography','worldDescription','lifeGoal','finalTitle','finalResult','epilogue'])checkPair(d[k]);
 for(const s of d.stops){checkFields(s);checkPair(s.desc)}
 for(const c of d.chapters){checkFields(c);c.work.forEach(checkFields);c.tasks.forEach(checkFields)}
}
narration.en.forEach(p=>check(p.text));
const app=fs.readFileSync(new URL('../src/features/beyond-the-veil/runtime/app.js',import.meta.url),'utf8').replace(/\r\n/g,'\n');
function literal(name,end){
 const prefix='const '+name+'=',begin=app.indexOf(prefix)+prefix.length;
 const finish=app.indexOf(end,begin);
 assert.ok(begin>=prefix.length&&finish>begin,'Cannot audit '+name);
 return Function('return ('+app.slice(begin,finish)+')')();
}
Object.values(literal('workNames',';function workCopy')).forEach(checkFour);
Object.values(literal('guardianLabels',';const guardianText')).forEach(checkFour);
checkFields(literal('dailyNames',';function dailyName'));
const dailyContext=app.match(/function dailyContext\(k\)\{if\(state.pet==='granite'\)\{const ru=(\[[^\n]+?\]);const en=(\[[^\n]+?\]);return /);
assert.ok(dailyContext,'Daily content not found');
checkFields(Function('return ({ru:'+dailyContext[1]+',en:'+dailyContext[2]+'})')());
const worldDescriptions=literal('worldDescriptions',';\nconst graniteStops');
for(const r of Object.values(roster).filter(r=>r.availableStory&&!['thunder-kirin','grove-guardian','sea-leviathan','time-weaver','solar-lion'].includes(r.id)))checkPair(worldDescriptions[r.id]);
for(const s of literal('graniteStops',';\nfunction draftWorldAbout')){checkFields(s);checkPair(s.desc)}
const bio=app.match(/id==='granite'\?localizeText\('([^']+)','[^']+',lang\)/);
assert.ok(bio,'Granite biography not found');
check(bio[1]);
['Life goal','Planned assignments','Story and assignments are in development.'].forEach(check);
assert.equal(observed.size,keySet.size,'All content rows must match actual runtime sources');
console.log('Coverage verified: '+observed.size+' exact visible content sources from twenty complete companions, guardians and narration.');
