import { z } from "zod";
import { boundedSave,slug } from "./contract";
export const SDK_NAMESPACE="tanjo.creator";
export const SDK_VERSION=1;
const empty=z.object({}).strict();
const common={namespace:z.literal(SDK_NAMESPACE),version:z.literal(SDK_VERSION),id:z.string().min(8).max(80).regex(/^[A-Za-z0-9_-]+$/)};
const request=z.discriminatedUnion("method",[
 z.object({...common,method:z.literal("ready"),payload:empty}).strict(),
 z.object({...common,method:z.literal("loadSave"),payload:empty}).strict(),
 z.object({...common,method:z.literal("save"),payload:z.object({version:z.number().int().min(0).max(2147483646),data:z.unknown().refine(boundedSave)}).strict()}).strict(),
 z.object({...common,method:z.literal("purchase"),payload:z.object({sku:slug}).strict()}).strict(),
 z.object({...common,method:z.literal("donate"),payload:empty}).strict(),
]);
export type BridgeRequest=z.infer<typeof request>;
export type BridgePolicy={expectedOrigin:string;exactFrameSource:boolean;fixtureOpaqueOrigin?:boolean;approvedSkuSlugs:readonly string[];donationsEnabled:boolean};
export function validateBridgeRequest(origin:string,message:unknown,policy:BridgePolicy):BridgeRequest|null{
 if(!policy.exactFrameSource)return null;
 if(origin!==policy.expectedOrigin&&!(origin==="null"&&policy.fixtureOpaqueOrigin===true))return null;
 if(!policy.fixtureOpaqueOrigin&&(!policy.expectedOrigin.startsWith("https://")||origin==="null"))return null;
 const r=request.safeParse(message);if(!r.success)return null;
 const x=r.data;
 if(x.method==="purchase"&&!policy.approvedSkuSlugs.includes(x.payload.sku))return null;
 if(x.method==="donate"&&!policy.donationsEnabled)return null;
 return x;
}
export function bridgeReply(id:string,ok:boolean,result?:unknown,error?:string){return {namespace:SDK_NAMESPACE,version:SDK_VERSION,id,ok,...(ok?{result}:{error:error??"unavailable"})};}
