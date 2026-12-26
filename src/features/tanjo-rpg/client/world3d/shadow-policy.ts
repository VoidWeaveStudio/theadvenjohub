import type {Object3D} from 'three';
export function hasVisibleShadowReceiver(root:Object3D):boolean{
 let found=false;root.traverseVisible(node=>{if((node as Object3D&{isMesh?:boolean}).isMesh&&node.receiveShadow)found=true});return found;
}
