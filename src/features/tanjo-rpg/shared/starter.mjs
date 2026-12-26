export const STARTER_RIFT=Object.freeze({id:'starter-rift',name:'Whisperwood Training Rift',theme:'forest',element:'earth',ability:'bite',difficulty:1,recommended:1,power:45,mapX:43,mapY:64});
export const STARTER_STAGES=Object.freeze(['mentor','surface','surfaceReward','floor1','evolve','complete']);
export const STARTER_REWARD=Object.freeze({xp:300,shards:18,coreQty:2});
export const starterMailKey=id=>'starter:surface:'+id;
export const greatDungeonUnlocked=s=>!s.starter||STARTER_STAGES.indexOf(s.starter.stage)>=STARTER_STAGES.indexOf('floor1');
