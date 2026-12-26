import { z } from 'zod';
import { createHash } from 'node:crypto';
export const elementIds=['fire','water','earth','air','light','shadow','lightning','arcane'];
export const regionIds=['whisperwood','crystal','sky','ruins'];
export const stationIds=['bench','bed','window','hearth'];
const uuid=z.string().uuid().transform(s=>s.toLowerCase());
const int=(a,b)=>z.number().int().min(a).max(b);
const element=z.enum(elementIds),region=z.enum(regionIds);
export const selectionSchema=z.object({runes:z.array(element).length(3).refine(a=>new Set(a).size===3),sign:z.enum(['brave','gentle','curious','playful','calm']),artifact:z.enum(['sun','moon','pearl','leaf'])}).strict();
const action=(type,shape={})=>z.object({type:z.literal(type),...shape}).strict();
const name=z.union([action('name',{mode:z.literal('canonical')}),action('name',{mode:z.literal('custom'),name:z.string().min(1).max(96)})]);
export const actionSchema=z.union([
  action('summon',{selection:selectionSchema}),name,action('select',{companionId:uuid}),
  action('startQuest',{quest:region,approach:int(0,2)}),action('finishQuest'),
  action('room',{station:z.enum(stationIds)}),action('claimGoal',{goal:z.enum(['journey','care','skill'])}),action('claimGift'),
  action('readMail',{mailId:uuid}),action('claimMail',{mailId:uuid}),
  action('craftCore',{element,tier:int(0,2)}),action('buyCore',{element}),action('evolve',{stage:int(0,3)}),
  action('acceptContract',{quest:region}),action('sync'),action('redeemPaid',{intentId:uuid})
]);
export const requestSchema=z.object({operationId:uuid,revision:int(0,Number.MAX_SAFE_INTEGER),action:actionSchema}).strict();
export const quoteSchema=z.object({intentId:uuid,revision:int(0,Number.MAX_SAFE_INTEGER),selection:selectionSchema}).strict();
export const verifySchema=z.object({intentId:uuid,signature:z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{80,88}$/)}).strict();
export class GameError extends Error{constructor(code,status=400){super(code);this.code=code;this.status=status;}}
export function safeNickname(value){
 if(typeof value!=='string'||value.length>96||/[\p{C}\p{Zl}\p{Zp}]/u.test(value))throw new GameError('name');
 const n=value.normalize('NFC').trim();
 if(Array.from(n).length<1||Array.from(n).length>24||Buffer.byteLength(n,'utf8')>96||!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .'’\-]*$/u.test(n)||/\p{M}{4,}/u.test(n))throw new GameError('name');
 if(/^(?:admin(?:istrator)?|moderator|system|support|owner|staff|админ(?:истратор)?|модератор|система|поддержка|管理员|管理員|管理者|관리자)$/iu.test(n))throw new GameError('name');
 return n;
}
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export function requestHash(request){return createHash('sha256').update(JSON.stringify(canonical(request))).digest('hex');}
export const sameSelection=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
export function parseRequest(schema,value){const x=schema.safeParse(value);if(!x.success)throw new GameError('invalid_request');return x.data;}
export const statusFor=code=>({changed:409,active:409,daily_done:409,claimed:409,not_ready:409,energy:409,cores:409,resources:409,level_gate:409,no_active:409,mail_full:409,inventory_full:409,progress_version:503,clock:503,choice:400,goal:400,locked:409,random:503,companion:404,no_reward:409})[code]||400;
