export type RenderSettings={graphics:'low'|'medium'|'high';shadows:boolean;fpsLimit:30|45|60};
export const renderDefaults=(mobile=false):RenderSettings=>mobile?{graphics:'low',shadows:false,fpsLimit:30}:{graphics:'medium',shadows:true,fpsLimit:45};
export function loadRenderSettings():RenderSettings{
 const fallback=renderDefaults(typeof window!=='undefined'&&matchMedia('(pointer:coarse)').matches);
 try{const r=JSON.parse(localStorage.getItem('tanjo-rpg-render-settings-v1')??'null');if(!r||typeof r!=='object')return fallback;return {graphics:['low','medium','high'].includes(r.graphics)?r.graphics:fallback.graphics,shadows:typeof r.shadows==='boolean'?r.shadows:fallback.shadows,fpsLimit:[30,45,60].includes(r.fpsLimit)?r.fpsLimit:fallback.fpsLimit};}catch{return fallback}
}
export function storeRenderSettings(settings:RenderSettings){try{localStorage.setItem('tanjo-rpg-render-settings-v1',JSON.stringify(settings))}catch{}}
