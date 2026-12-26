export const FPS_LIMITS=[30,45,60,90,120,144] as const;
export type RenderSettings={graphics:'low'|'medium'|'high';shadows:boolean;fpsLimit:(typeof FPS_LIMITS)[number]};
export const renderDefaults=(mobile=false):RenderSettings=>mobile?{graphics:'medium',shadows:false,fpsLimit:60}:{graphics:'medium',shadows:true,fpsLimit:45};
export function loadRenderSettings():RenderSettings{
 const fallback=renderDefaults(typeof window!=='undefined'&&matchMedia('(pointer:coarse)').matches);
 try{const r=JSON.parse(localStorage.getItem('tanjo-rpg-render-settings-v1')??'null');if(!r||typeof r!=='object')return fallback;return {graphics:['low','medium','high'].includes(r.graphics)?r.graphics:fallback.graphics,shadows:typeof r.shadows==='boolean'?r.shadows:fallback.shadows,fpsLimit:FPS_LIMITS.includes(r.fpsLimit)?r.fpsLimit:fallback.fpsLimit};}catch{return fallback}
}
export function storeRenderSettings(settings:RenderSettings){try{localStorage.setItem('tanjo-rpg-render-settings-v1',JSON.stringify(settings))}catch{}}

export function renderPixelRatio({graphics,mobile,weak,dpr,width,height}:{graphics:RenderSettings['graphics'];mobile:boolean;weak:boolean;dpr:number;width:number;height:number}){
 const cap=mobile?{low:1.25,medium:2,high:3}[graphics]:{low:1,medium:1.5,high:2}[graphics];
 const budget=mobile?{low:1_150_000,medium:1_800_000,high:2_800_000}[graphics]:weak?{low:750_000,medium:1_100_000,high:1_900_000}[graphics]:{low:1_800_000,medium:3_000_000,high:4_600_000}[graphics];
 return Math.min(Math.max(1,Number.isFinite(dpr)?dpr:1),cap,Math.sqrt(budget/Math.max(1,width*height)));
}
