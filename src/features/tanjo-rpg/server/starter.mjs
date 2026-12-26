import {STARTER_STAGES,STARTER_REWARD,starterMailKey,greatDungeonUnlocked} from '../shared/starter.mjs';
import {speciesById,levelOf} from '../shared/catalog.mjs';
import {GameError} from './protocol.mjs';
const fail=(code,status=409)=>{throw new GameError(code,status)};
export function checkStarter(s){
 if(s.starter==null&&s.intro==='home'&&!s.run&&!s.legacy.imported&&s.companions.length===1&&s.companions[0].name&&s.companions[0].xp===0&&s.companions[0].evolution===0&&s.summoner.xp===0&&/^[a-f0-9]{64}$/i.test(s.portalSeed??'')&&s.stats.summons===1&&s.stats.wins===0&&s.highestFloor===0)beginStarter(s,s.companions[0]);
 if(s.starter==null)return;
 const q=s.starter;
 if(!q||!STARTER_STAGES.includes(q.stage)||!s.companions.some(p=>p.id===q.companionId&&p.name))fail('state_invalid',503);
}
export function beginStarter(s,p){if(s.companions.length===1&&!s.legacy.imported&&s.starter==null)s.starter={stage:'mentor',companionId:p.id}}
export function meetMentor(s){if(s.intro!=='home'||s.run||s.starter?.stage!=='mentor')fail('not_ready');s.starter.stage='surface'}
export function requireStarterRift(s){if(s.starter?.stage!=='surface')fail('locked')}
export function requireGreatDungeon(s){if(!greatDungeonUnlocked(s))fail('starter_locked')}
export function starterRiftReward(s){requireStarterRift(s);const p=s.companions.find(p=>p.id===s.starter.companionId);if(!p)fail('state_invalid',503);s.starter.stage='surfaceReward';return {key:starterMailKey(p.id),kind:'quest_reward',payload:{core:{element:speciesById(p.petId).element,tier:0,qty:STARTER_REWARD.coreQty},source:'starter-rift'}}}
export function acceptStarterReward(s,key){if(s.starter?.stage==='surfaceReward'&&key===starterMailKey(s.starter.companionId))s.starter.stage='floor1'}
export function completeStarterFloor(s){if(s.starter?.stage==='floor1'){s.starter.stage='evolve';updateStarterEvolution(s)}}
export function updateStarterEvolution(s){if(s.starter?.stage!=='evolve')return;const p=s.companions.find(p=>p.id===s.starter.companionId);if(p?.evolution>=1&&levelOf(p.xp,p.evolution)>=15)s.starter.stage='complete'}
