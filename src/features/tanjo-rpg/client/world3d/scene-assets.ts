export type AssetStage={status:'loading'|'ready'|'error';loaded:number;total:number;downloadedBytes?:number;failure?:string};
export const initialAssetStage:AssetStage={status:'loading',loaded:0,total:0};
export class SceneAssetGate{
 private required=new Set<string>();
 private settled=new Set<string>();
 private failed=new Map<string,string>();
 private revealed=false;
 reset(keys:Iterable<string>){this.required=new Set(keys);this.settled.clear();this.failed.clear();this.revealed=false}
 settle(key:string,success:boolean,failure?:string){if(!this.required.has(key))return false;if(success){this.failed.delete(key);this.settled.add(key)}else{this.settled.delete(key);this.failed.set(key,failure??"contract")}return true}
 get canRender(){return this.settled.size===this.required.size&&!this.failed.size}
 get rendered(){return this.revealed}
 reveal(){if(!this.canRender)return false;this.revealed=true;return true}
 snapshot():AssetStage{return {status:this.failed.size?'error':this.revealed?'ready':'loading',loaded:this.settled.size,total:this.required.size,...(this.failed.size?{failure:this.failed.values().next().value}: {})}}
}

export async function settleAll<T extends readonly unknown[]>(promises:{[K in keyof T]:Promise<T[K]>}):Promise<T>{
 const results=await Promise.allSettled(promises);const rejected=results.find(r=>r.status==='rejected');
 if(rejected?.status==='rejected')throw rejected.reason;
 return results.map(r=>(r as PromiseFulfilledResult<unknown>).value) as unknown as T;
}
