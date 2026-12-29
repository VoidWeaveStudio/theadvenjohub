export type Game = "beyond-the-veil" | "the-last-summoners";
export type Player = {playerId:string; online:boolean; visits:number; activeSeconds:number; completedMissions:number; companions:number; lastSeen:string|null; suspended:boolean; revision:number; identityKind?:string; walletVerified?:boolean};
export type Companion = {species:string; name:string; bondBP:number; archived:boolean; acquiredAt:string|null; source:string; review:string};
export type Evidence = {type:string; at:string|null; details:string; source:string};
export type Audit = {operationId:string; action:string; at:string; reason:string; actor:string; before:string; after:string};
export type Detail = {player:Player; energy:number; points:number; dailyRewards?:number; summons?:number; freeSummons?:number; collection:Companion[]; evidence:Evidence[]; audit:Audit[]; review:string; reviewNotes:string[]};
export type Report = {generatedAt:string; fixture:boolean; summary:{players:number; online:number; visits:number; activeSeconds:number; completedMissions:number; companions:number; completedStories:number; heldReviews:number; dailyRewards?:number; summons?:number}; onlineWindowMs?:number; total:number; players:Player[]; canManage:boolean};
export type ActionName = "suspend"|"restore"|"grant_energy"|"grant_points"|"grant_companion"|"revoke_companion"|"restore_companion"|"adjust_bond"|"reset_progress"|"restore_progress";
export type ActionPayload = {game:Game; playerId:string; expectedRevision:number; operationId:string; action:ActionName; species?:string; amount?:number; reason:string; confirmed:true};
export const actionLabels:Record<ActionName,string> = {suspend:"Suspend",restore:"Unsuspend",grant_energy:"Grant or remove energy",grant_points:"Grant or remove summon points",grant_companion:"Grant companion",revoke_companion:"Revoke companion (recoverable)",restore_companion:"Restore revoked companion",adjust_bond:"Set Bond",reset_progress:"Reset progress (recoverable)",restore_progress:"Restore saved progress"};
export const speciesIds = ["granite","forest-hare","sand-lizard","river-spirit","mushroom-guardian","coal-salamander","ice-owl","sky-ray","aurelia","crystal-fox","thunder-ram","iron-scarab","moss-turtle","ice-serpent","dream-moth","thunder-kirin","grove-guardian","sea-leviathan","time-weaver","solar-lion","demoness","angel","shadow-assassin","astral-golem","abyss-lord"];



