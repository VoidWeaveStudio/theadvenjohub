import {ELEMENTS,ENERGIES} from '../shared/catalog.mjs';

export type RitualChoice={elements:string[],energies:string[]};
export const ritualGroup=(id:string)=>ELEMENTS.includes(id)?'elements':ENERGIES.includes(id)?'energies':null;
export function ritualCanToggle(selected:readonly string[],id:string,locked=false){
 const group=ritualGroup(id);
 if(locked||!group)return false;
 return selected.includes(id)||selected.filter(value=>ritualGroup(value)===group).length<3;
}
export function toggleRitualChoice(choice:RitualChoice,id:string,locked=false):RitualChoice|null{
 const group=ritualGroup(id);
 if(!group||!ritualCanToggle([...choice.elements,...choice.energies],id,locked))return null;
 const prior=choice[group],next=prior.includes(id)?prior.filter(value=>value!==id):[...prior,id];
 return {...choice,[group]:next};
}
export function completeRitual(choice:RitualChoice){
 return choice.elements.length===3&&choice.energies.length===3&&new Set(choice.elements).size===3&&new Set(choice.energies).size===3&&choice.elements.every(value=>ritualGroup(value)==='elements')&&choice.energies.every(value=>ritualGroup(value)==='energies');
}
export const ritualKey=(revision:number,choice:RitualChoice)=>[revision,...[...choice.elements].sort(),':',...[...choice.energies].sort()].join('|');
