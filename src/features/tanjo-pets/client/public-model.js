import { pets } from './data.js';
export const maxEnergy=10;
export const quests=Object.freeze([
{id:'whisperwood',category:'exploration',duration:45,cost:2,asset:'/tanjo-pets-assets/adventure/whisperwood.webp',x:22,y:25},
{id:'crystal',category:'magic',duration:60,cost:3,asset:'/tanjo-pets-assets/adventure/crystal-caverns.webp',x:82,y:66},
{id:'sky',category:'defense',duration:75,cost:3,asset:'/tanjo-pets-assets/adventure/sky-isles.webp',x:83,y:18},
{id:'ruins',category:'craft',duration:90,cost:4,asset:'/tanjo-pets-assets/adventure/ancient-ruins.webp',x:22,y:65}
].map(Object.freeze));
export const goals=Object.freeze([{id:'journey',crystals:4,essences:1},{id:'care',crystals:2,essences:2},{id:'skill',crystals:5,essences:1}]);
export const gifts=Object.freeze([{crystals:5,essences:0},{crystals:0,essences:3},{crystals:8,essences:0},{crystals:2,essences:0},{crystals:0,essences:5},{crystals:12,essences:0},{crystals:15,essences:6}]);
export const gateLevels=[15,40,70,100];
export const merchantCost={crystals:12,essences:2};
export const achievements=['firstQuest','tenQuests','fiftyQuests','hundredQuests','level15','level40','level70','level100','firstForge','tenForge','secretMilestone','townHelper','sevenGifts','powers','allForms'];
export const levelForProgress=p=>p.level;
export const goalStatus=(p,id)=>p.goalStates[id];
export const giftStatus=p=>({index:p.gift.next,ready:p.gift.ready,core:p.gift.core});
export const evolutionStatus=p=>p.evolutionStatus;
export function calendarCore(petId,index){return {element:pets[petId-1].element,tier:[0,0,1,0,1,0,2][index-1],qty:1};}
