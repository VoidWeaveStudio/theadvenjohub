export type StickVector={x:number;z:number;knobX:number;knobY:number};
const clamp01=(value:number)=>Math.max(0,Math.min(1,value));
export const HERO_WALK_METERS=1.38/(34/30);
export const HERO_RUN_METERS=3;
export const HERO_JUMP_SECONDS=1.6;

export function joystickVector(dx:number,dy:number,radius:number,deadZone=.13):StickVector{
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Number.isFinite(radius)||radius<=0)return {x:0,z:0,knobX:0,knobY:0};
 const distance=Math.hypot(dx,dy),length=clamp01(distance/radius),zone=Math.max(0,Math.min(.8,deadZone));
 if(!distance)return {x:0,z:0,knobX:0,knobY:0};
 const x=dx/distance,z=dy/distance,magnitude=clamp01((length-zone)/(1-zone));
 return {x:x*magnitude,z:z*magnitude,knobX:x*length*radius,knobY:z*length*radius};
}
export function movementIntent(keyX:number,keyZ:number,touchX:number,touchZ:number,touchRun:boolean,keyWalk=false){
 const keyboard=!!(keyX||keyZ),x=keyboard?keyX:touchX,z=keyboard?keyZ:touchZ;
 if(!Number.isFinite(x)||!Number.isFinite(z))return {x:0,z:0,speed:0};
 const length=Math.hypot(x,z);
 if(length<.01)return {x:0,z:0,speed:0};
 const speed=(keyboard?(keyWalk?HERO_WALK_METERS:HERO_RUN_METERS):(touchRun?HERO_RUN_METERS:HERO_WALK_METERS))*Math.min(1,length);
 return {x:x/length,z:z/length,speed};
}

// The rig's jump includes its vertical displacement. Only the primitive fallback needs lifting.
export function fallbackJumpHeight(seconds:number){
 const takeoff=.5,land=1.2333333333333334;
 if(seconds<takeoff||seconds>=land)return 0;
 const phase=(seconds-takeoff)/(land-takeoff);
 return 4*.47*phase*(1-phase);
}
