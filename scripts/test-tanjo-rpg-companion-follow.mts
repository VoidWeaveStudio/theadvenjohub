import { test } from 'node:test';
import assert from 'node:assert/strict';
import {World} from '../src/features/tanjo-rpg/client/world3d/world';

test('companion formation does not orbit with the camera',()=>{
  const hero={body:{rotation:{y:Math.PI}}};
  const world={units:new Map([['hero',hero]]),bounds:[7.1,6.02],yaw:0};
  const positions=()=>[0,1,2].map(i=>World.prototype.followPosition.call(world as unknown as World,i,0,0));
  const initial=positions();
  for(const yaw of [Math.PI/2,Math.PI,-Math.PI/2,Math.PI*2]){
    world.yaw=yaw;
    assert.deepEqual(positions(),initial);
  }
  hero.body.rotation.y=Math.PI/2;
  assert.notDeepEqual(positions(),initial);
});

test('companion slots stay within scene bounds near walls',()=>{
  const hero={body:{rotation:{y:Math.PI/2}}};
  const world={units:new Map([['hero',hero]]),bounds:[7.1,6.02],yaw:Math.PI};
  for(const x of [-7,7])for(const z of [-6,6])for(const i of [0,1,2]){
    const pos=World.prototype.followPosition.call(world as unknown as World,i,x,z);
    assert.ok(Math.abs(pos.x)<=6.85&&Math.abs(pos.z)<=5.77);
  }
});
