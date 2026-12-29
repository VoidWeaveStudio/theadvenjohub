"use client";
import {useEffect,useState,useCallback} from "react";
import {creatorRequest} from "./client";
export function useCreatorQuery<T>(path:string|null,publicRead=false){
 const [data,setData]=useState<T|null>(null),[error,setError]=useState<unknown>(null),[loading,setLoading]=useState(!!path),[revision,setRevision]=useState(0);
 const refresh=useCallback(()=>setRevision(n=>n+1),[]);
 useEffect(()=>{if(!path){setData(null);setError(null);setLoading(false);return}
  const ac=new AbortController();let live=true;setLoading(true);setError(null);setData(null);
  creatorRequest<T>(path,{signal:ac.signal,public:publicRead}).then(value=>{if(live)setData(value)}).catch(e=>{if(live&&!ac.signal.aborted)setError(e)}).finally(()=>{if(live)setLoading(false)});
  return()=>{live=false;ac.abort()}
 },[path,publicRead,revision]);
 return {data,error,loading,refresh}
}
