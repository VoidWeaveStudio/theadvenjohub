import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newState,applyAction,publicState} from '../src/features/tanjo-rpg/server/engine.mjs';
import {ELEMENTS,ENERGIES,SPECIES} from '../src/features/tanjo-rpg/shared/catalog.mjs';
import {requestSchema} from '../src/features/tanjo-rpg/server/protocol.mjs';
import {randomUUID} from 'node:crypto';
const now=1800000000000;
const triples=a=>a.flatMap((x,i)=>a.slice(i+1).flatMap((y,j)=>a.slice(i+j+2).map(z=>[x,y,z])));
function draw(elements,energies,u,credit=false){const s=newState(now);s.intro='ritual';if(credit){const id=randomUUID();s.companions=[{id,petId:11,name:'Existing',xp:100,evolution:4,trust:0,creditEarned:true}];s.freeCredits=[id];s.team=[id];}applyAction(s,{type:'summon',elements,energies},now,{random:()=>u});if(credit){assert.equal(s.companions[0].petId,11);assert.equal(s.freeCredits.length,0)};assert.equal(publicState(s,now).summonPoolSize,2);return s.companions.at(-1).petId;}
test('1120 valid ritual choices: both beta companions reachable, no 18 unavailable ones, first and earned summon',()=>{
 assert.equal(SPECIES.length,20);let combinations=0;
 for(const elements of triples(ELEMENTS))for(const energies of triples(ENERGIES)){
 const outcomes=[0,.005,.05,.5,.95,.999999].map(u=>draw(elements,energies,u));assert.ok(outcomes.every(x=>x===7||x===15));assert.deepEqual([...new Set(outcomes)].sort((a,b)=>a-b),[7,15]);
 assert.equal(draw(elements,energies,0,true),7);assert.equal(draw(elements,energies,.999999,true),15);combinations++;
 }
 assert.equal(combinations,1120);
});
test('element and energy resonance influence beta odds without overriding either positive rarity; malformed choices rejected',()=>{
 const elements=['fire','water','air'],fury=['fury','spirit','focus'],steady=['protection','vitality','focus'];
 const counts=(el,en)=>Array.from({length:1000},(_,n)=>(n+.5)/1000).filter(u=>draw(el,en,u)===7).length;
 const fire=counts(elements,fury),earth=counts(['earth','water','air'],fury),stable=counts(elements,steady);
 assert.ok(fire>earth&&fire>stable&&earth>0&&stable>0&&fire<1000);
 for(const bad of [{elements:['fire','fire','earth'],energies:fury},{elements,energies:['fury','fury','focus']},{elements:['fire','water'],energies:fury},{elements,energies:fury,petId:1},{elements:['fire','water','fake'],energies:fury}])assert.equal(requestSchema.safeParse({operationId:randomUUID(),revision:0,action:{type:'summon',...bad}}).success,false);
});
