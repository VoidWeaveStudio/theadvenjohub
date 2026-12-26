import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {hasVisibleShadowReceiver} from '../src/features/tanjo-rpg/client/world3d/shadow-policy';
test('shadow pass requires an actual visible receiver, not baked or hidden placeholders',()=>{
 const scene=new T.Scene(),caster=new T.Mesh(),baked=new T.Mesh(),hidden=new T.Group(),receiver=new T.Mesh();
 caster.castShadow=true;caster.receiveShadow=false;baked.receiveShadow=false;receiver.receiveShadow=true;hidden.add(receiver);hidden.visible=false;scene.add(caster,baked,hidden);
 assert.equal(hasVisibleShadowReceiver(scene),false);
 hidden.visible=true;assert.equal(hasVisibleShadowReceiver(scene),true);
 receiver.visible=false;assert.equal(hasVisibleShadowReceiver(scene),false);
});
