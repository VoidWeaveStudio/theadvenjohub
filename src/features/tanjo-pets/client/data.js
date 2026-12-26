export const elements=['fire','water','earth','air','light','shadow','lightning','arcane'];
export const signs=['brave','gentle','curious','playful','calm'];
export const artifacts=[{id:'sun',elements:['fire','light']},{id:'moon',elements:['shadow','arcane']},{id:'pearl',elements:['water','air']},{id:'leaf',elements:['earth','lightning']}];
export const rarities=['common','rare','epic','legendary'];
const entries=[
['Nyxara','Nyxara','shadow','calm','legendary'],
['Sir-Pip','Sir Pip','light','brave','common'],
['Lumi','Lumi','arcane','curious','rare'],
['Mosskin','Mosskin','earth','gentle','common'],
['Selene','Selene','water','calm','epic'],
['Ember','Ember','fire','playful','rare'],
['Aurelia','Aurelia','fire','brave','legendary'],
['Eirwood','Eirwood','earth','gentle','epic'],
['Brine','Brine','water','playful','common'],
['Vesper','Vesper','shadow','curious','rare'],
['Fenrik','Fenrik','water','brave','rare'],
['Tinker','Tinker','arcane','curious','common'],
['Wisp','Wisp','shadow','gentle','rare'],
['Omen','Omen','air','calm','rare'],
['Granite','Granite','earth','brave','common'],
['Byte','Byte','lightning','curious','rare'],
['Opal','Opal','water','gentle','common'],
['Volt','Volt','lightning','playful','rare'],
['Zephyr','Zephyr','air','calm','epic'],
['Bloomback','Bloomback','earth','gentle','common']
];
export const pets=entries.map(([slug,name,element,sign,rarity],i)=>Object.freeze({id:i+1,name,element,sign,rarity,image:'/tanjo-pets-assets/characters/'+String(i+1).padStart(2,'0')+'-'+slug+'.webp'}));
export function validSelection(s){return !!s&&Array.isArray(s.runes)&&s.runes.length===3&&new Set(s.runes).size===3&&s.runes.every(r=>elements.includes(r))&&signs.includes(s.sign)&&artifacts.some(a=>a.id===s.artifact);}
export function validName(raw){if(typeof raw!=='string')return null;const value=raw.normalize('NFC').trim();return Array.from(value).length<=24&&/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .'’・·\-]*$/u.test(value)?value:null;}
