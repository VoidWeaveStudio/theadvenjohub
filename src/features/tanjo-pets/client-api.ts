import { refreshSession } from "@/core/api/session";
import { getCsrfToken } from "@/core/lib/clientUtils";

async function request(path:string, body?:unknown, retryNetwork=true) {
  const init=():RequestInit=>{
    const headers=new Headers();
    if(body!==undefined){
      headers.set("Content-Type","application/json");
      const csrf=getCsrfToken();
      if(csrf)headers.set("x-csrf-token",csrf);
    }
    return { method:body===undefined?"GET":"POST",headers,credentials:"include",cache:"no-store",...(body===undefined?{}:{body:JSON.stringify(body)}) };
  };
  const send=()=>fetch(path,init());
  let res:Response;
  try{res=await send();}catch(e){if(!retryNetwork)throw e;res=await send();}
  if(res.status===401&&await refreshSession())res=await send();
  const payload=await res.json().catch(()=>null);
  if(!res.ok)throw new Error(typeof payload?.error==="string"?payload.error:"unavailable");
  if(!payload||typeof payload!=="object")throw new Error("unavailable");
  return payload;
}
export const tanjoApi={
  state:(page=0)=>request("/api/tanjo-pets?mailPage="+page),
  mutate:(body:unknown,page=0)=>request("/api/tanjo-pets?mailPage="+page,body),
  quote:(body:unknown)=>request("/api/tanjo-pets/payment/quote",body,false),
  verify:(body:unknown)=>request("/api/tanjo-pets/payment/verify",body,false),
};
