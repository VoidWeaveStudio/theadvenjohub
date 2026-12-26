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
export const pets=entries.map(([slug,name,element,sign,rarity],i)=>Object.freeze({id:i+1,name,element,sign,rarity,image:'assets/characters/'+String(i+1).padStart(2,'0')+'-'+slug+'.webp'}));
const base={common:100,rare:50,epic:20,legendary:8};
export function validSelection(s){return !!s&&Array.isArray(s.runes)&&s.runes.length===3&&new Set(s.runes).size===3&&s.runes.every(r=>elements.includes(r))&&signs.includes(s.sign)&&artifacts.some(a=>a.id===s.artifact);}
export function weights(s){const runeSet=new Set(s?.runes||[]); const art=artifacts.find(a=>a.id===s?.artifact); return pets.map(p=>base[p.rarity]*(runeSet.has(p.element)?1.9:1)*(p.sign===s?.sign?1.6:1)*(art?.elements.includes(p.element)?1.5:1));}
export function rarityOdds(s){const w=weights(s),total=w.reduce((a,b)=>a+b,0);return Object.fromEntries(rarities.map(r=>[r,pets.reduce((a,p,i)=>a+(p.rarity===r?w[i]:0),0)/total]));}
export function draw(s,rng=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296){if(!validSelection(s))throw new Error('selection');const w=weights(s),u=rng();if(!Number.isFinite(u)||u<0||u>=1)throw new Error('random');let n=u*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){n-=w[i];if(n<0)return pets[i];}return pets.at(-1);}
export const saveKey='tanjo-pets-save-v1';
export function validName(raw){if(typeof raw!=='string')return null;const value=raw.normalize('NFC').trim();return Array.from(value).length<=24&&/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .'’・·\-]*$/u.test(value)?value:null;}
export function parseSave(raw){if(!raw)return null;try{const s=JSON.parse(raw);const p=pets.find(p=>p.id===s.petId);const modeOk=s.nameMode===undefined||(s.name!==null&&['canonical','custom'].includes(s.nameMode)&&(s.nameMode!=='canonical'||s.name===p?.name));return s.version===1&&p&&modeOk&&validSelection(s.selection)&&(s.name===null||validName(s.name)===s.name)?s:null;}catch{return null;}}
