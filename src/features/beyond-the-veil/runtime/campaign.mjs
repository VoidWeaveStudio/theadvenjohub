

const task=(kind,flag,value,minutes,bp,shards,ru,en)=>Object.freeze({kind,flag,value,hours:minutes/60,bp,shards,ru:Object.freeze(ru),en:Object.freeze(en)});
export const campaign=Object.freeze([
 Object.freeze({id:'G71',requiredSyncBP:1000,shardReward:15,ru:'Первый завал',en:'First Collapse',tasks:Object.freeze([
  task('g71_survey','safe_route',true,1,100,1,['Разведать Нижнюю штольню','','Найти безопасный маршрут после обвала.','Найден устойчивый обход.'],['Survey the Lower Mine','','Find a safe route after the collapse.','A stable route was found.']),
  task('g71_shore','passage_shored',true,1,100,1,['Укрепить проход','','Закрепить слабые участки прохода.','Проход укреплён.'],['Shore the passage','','Brace weak sections of the passage.','The passage is shored.']),
  task('g71_rescue','workers_rescued',true,1,200,2,['Вывести рабочих','','Вывести рабочих по проверенному маршруту.','Рабочие вернулись домой.'],['Rescue the workers','','Evacuate the crew along the checked route.','The workers returned home.'])])}),
 Object.freeze({id:'G72',requiredSyncBP:2000,shardReward:20,ru:'Дорога домой',en:'Road Home',tasks:Object.freeze([
  task('g72_detour','detour_mapped',true,1,100,2,['Найти обход','','Найти маршрут для гружёных телег.','Безопасный обход нанесён на карту.'],['Map a detour','','Find a route for loaded carts.','The safe detour is mapped.']),
  task('g72_caravan','caravan_escorted',true,1,300,2,['Провести караван','','Сопроводить караван с едой и лекарствами.','Караван прибыл без потерь.'],['Escort the caravan','','Escort a caravan carrying food and medicine.','The caravan arrived safely.']),
  task('g72_foundation','foundation_stones',3,1,300,3,['Найти три опорных камня','','Доставить три опорных камня из карьера.','Все три камня доставлены.'],['Recover three foundation stones','','Deliver three sound foundation stones from the quarry.','All three stones were delivered.'])])}),
 Object.freeze({id:'G73',requiredSyncBP:5000,shardReward:25,ru:'Сердце перевала',en:'Heart of the Pass',tasks:Object.freeze([
  task('g73_runes','design_recovered',true,1,100,2,['Восстановить чертежи','','Собрать фрагменты чертежа в Рунном зале.','Чертежи переправы восстановлены.'],['Recover the bridge plans','','Recover the plan fragments in Rune Hall.','The crossing plans are complete.']),
  task('g73_drain','drain_cleared',true,1,100,2,['Расчистить водоотвод','','Расчистить водоотвод у основания моста.','Водоотвод свободен.'],['Clear the drainage','','Clear the drainage near the bridge foundation.','The drainage channel is clear.']),
  task('g73_stonegnawer','design_certified',true,1,200,3,['Направить камнегрыза в пещеру','','Открыть безопасный путь местному существу, не причиняя вреда.','Камнегрыз ушёл в пещеру; водоотвод и чертёж проверены.'],['Guide the Stonegnawer to the cavern','','Open a safe route for the local creature without harming it.','The Stonegnawer reached its cavern; the plans and drainage are certified.'])])}),
 Object.freeze({id:'G74',requiredSyncBP:6000,shardReward:35,ru:'Семь опор',en:'Seven Supports',tasks:Object.freeze([
  task('g74_supply','materials_delivered',true,1,250,3,['Доставить материалы','','Доставить инструменты и камни на стройку.','Материалы доставлены строителям.'],['Deliver materials','','Deliver masonry and tools to the site.','The supplies reached the builders.']),
  task('g74_supports','supports_built',7,1,350,4,['Установить семь опор','','Установить семь опор нового моста.','Семь опор установлены.'],['Build seven supports','','Install seven supports for the new bridge.','Seven supports are in place.']),
  task('g74_loadtest','supports_certified',true,1,250,3,['Испытать опоры','','Проверить прочность всех опор.','Прочность опор подтверждена.'],['Load-test the supports','','Test the strength of every support.','The supports are certified.'])])}),
 Object.freeze({id:'G75',requiredSyncBP:10000,shardReward:50,ru:'Мост для всех',en:'A Bridge for Everyone',tasks:Object.freeze([
  task('g75_span','span_completed',true,1,0,2,['Соединить пролёт','','Установить последний пролёт переправы.','Последний пролёт установлен.'],['Complete the span','','Install the last crossing span.','The final span is in place.']),
  task('g75_inspection','crossing_inspected',true,1,0,2,['Проверить переправу','','Проверить мост и провести первый проход без груза.','Переправа проверена и безопасна.'],['Inspect the crossing','','Inspect the bridge and test an unloaded crossing.','The crossing is certified safe.']),
  task('bridge_final','bridge_open',true,1,0,0,['Первый караван','','Сопроводить первый караван по новому мосту.','Мост открыт. Гранит стал Смотрителем Перевала.'],['The first caravan','','Escort the first caravan across the new bridge.','The bridge is open. Granite became Keeper of the Pass.'])])})
]);
export const taskByKind=Object.freeze(Object.fromEntries(campaign.flatMap(c=>c.tasks.map((t,i)=>[t.kind,Object.freeze({...t,chapter:c.id,requiredSyncBP:c.requiredSyncBP,ordinal:i})]))));
export const campaignPatrol=Object.freeze({kind:'granite_patrol',hours:1/60,bp:500,shards:2,ru:Object.freeze(['Патруль горных троп','','Проверить тропы, помочь путникам и собрать камень.','Патруль окончен. Связь укрепилась.']),en:Object.freeze(['Mountain patrol','','Check the trail markers, help travelers and collect stone.','Patrol complete. Bond strengthened.'])});
export const campaignSteps=Object.freeze(campaign.map(c=>Object.freeze({id:c.id,requiredMission:c.tasks[0].kind,target:c.tasks.length,requiredSyncBP:c.requiredSyncBP,shardReward:c.shardReward})));
export const campaignMissionDefinitions=Object.freeze(Object.fromEntries([campaignPatrol,...Object.values(taskByKind)].filter(t=>t.kind!=='bridge_final').map(t=>[t.kind,Object.freeze({requiredSyncBP:t.requiredSyncBP??0,durations:[t.hours],syncBPPerHour:t.bp/t.hours,shardsPerHour:t.shards/t.hours,dailyLimit:t.kind==='granite_patrol'?32:24})])));
export const isCampaignMission=k=>k==='granite_patrol'||Object.hasOwn(taskByKind,k);

export function campaignFlags(index,progress,legacyThrough=0){
 const out={};
 for(let i=legacyThrough;i<campaign.length;i++){
  const count=i<index?campaign[i].tasks.length:i===index?progress:0;
  for(const t of campaign[i].tasks.slice(0,count)){out[t.flag]=t.value;if(t.kind==='g73_stonegnawer')out.drainage_restored=true;}
 }
 return out;
}

