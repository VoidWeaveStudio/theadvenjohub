import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {joystickVector,movementIntent,HERO_WALK_METERS,HERO_RUN_METERS,HERO_JUMP_SECONDS,fallbackJumpHeight} from '../src/features/tanjo-rpg/client/world3d/touch-movement';
import {mobileLabels} from '../src/features/tanjo-rpg/client/world3d/mobile-labels';
import {World} from '../src/features/tanjo-rpg/client/world3d/world';

const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-9,`${a} differs from ${b}`);
test('analog dead zone, steering, diagonal clamp and release',()=>{
 assert.deepEqual(joystickVector(0,0,50),{x:0,z:0,knobX:0,knobY:0});
 const dead=joystickVector(5,0,50);near(dead.x,0);near(dead.z,0);
 const up=joystickVector(0,-100,50);near(up.x,0);near(up.z,-1);near(up.knobY,-50);
 const diagonal=joystickVector(50,50,50);near(Math.hypot(diagonal.x,diagonal.z),1);near(Math.hypot(diagonal.knobX,diagonal.knobY),50);
 const halfway=joystickVector(25,0,50);assert.ok(halfway.x>0&&halfway.x<1);
 assert.deepEqual(joystickVector(NaN,0,50),{x:0,z:0,knobX:0,knobY:0});
});
test('movement speeds respect analog input, walk/run and keyboard without double input',()=>{
 const walk=movementIntent(0,0,0,-1,false);near(walk.speed,HERO_WALK_METERS);near(walk.z,-1);
 const run=movementIntent(0,0,1,0,true);near(run.speed,HERO_RUN_METERS);
 const half=movementIntent(0,0,0,.5,true);near(half.speed,HERO_RUN_METERS/2);
 const keyboard=movementIntent(1,-1,1,1,false);near(keyboard.speed,HERO_RUN_METERS);near(Math.hypot(keyboard.x,keyboard.z),1);assert.ok(keyboard.z<0);
 near(movementIntent(0,-1,0,0,true,true).speed,HERO_WALK_METERS);
 assert.deepEqual(movementIntent(0,0,0,0,true),{x:0,z:0,speed:0});
});
test('mobile input and jump reject paused or combat scenes, reset atomically',()=>{
 const world=Object.assign(Object.create(World.prototype),{p:{cameraPaused:false},sceneType:'home',units:new Map([['hero',{}]]),keys:new Set(['KeyA']),touchX:0,touchZ:0,jumpSequence:0,jumpElapsed:-1,held:false,pointerId:-1,care:{id:'hearth'},cancel(){this.held=false;this.pointerId=-1}}) as World;
 world.setTouchMovement(10,10);near(Math.hypot(world.touchX,world.touchZ),1);assert.equal(world.care,undefined);
 world.requestJump();assert.equal(world.jumpElapsed,0);assert.equal(world.jumpSequence,1);
 world.requestJump();assert.equal(world.jumpSequence,1);
 world.resetMovement();assert.equal(world.keys.size,0);assert.equal(world.touchX,0);assert.equal(world.touchZ,0);
 world.p.cameraPaused=true;world.jumpElapsed=-1;world.requestJump();world.setTouchMovement(1,1);assert.equal(world.jumpElapsed,-1);assert.equal(world.touchX,0);
 world.p.cameraPaused=false;world.sceneType='battle';world.requestJump();world.setTouchMovement(1,1);assert.equal(world.jumpElapsed,-1);assert.equal(world.touchX,0);
});
test('rig jump duration and baked vertical movement match runtime; procedural fallback lands',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../public/tanjo-pets-assets/glb/hero/GameplayClips.json',import.meta.url),'utf8'));
 assert.equal(manifest.clips.jump.duration_s,HERO_JUMP_SECONDS);
 assert.equal(manifest.clips.jump.root_motion.vertical_motion,'self_contained_in_clip_do_not_apply_twice');
 near(fallbackJumpHeight(0),0);near(fallbackJumpHeight(.8666666666666667),.47);near(fallbackJumpHeight(HERO_JUMP_SECONDS),0);
});
test('touch controls and portrait guidance translated for all supported locales',()=>{
 const en=mobileLabels();for(const locale of ['ru','be','es','it','zh','zh-tw','ja','ko','vi','id','fil']){
  const row=mobileLabels(locale);assert.deepEqual(Object.keys(row),Object.keys(en));assert.ok(Object.values(row).every(s=>s.trim().length>0));assert.notEqual(row.rotate,en.rotate);
 }
});
