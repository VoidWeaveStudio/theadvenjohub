const work=(kind,stop,ru,en)=>({kind,stop,hours:8,bp:800,shards:0,ru:[ru[0],"",ru[1],ru[2]],en:[en[0],"",en[1],en[2]]});
const task=(kind,stop,hours,bp,ru,en,value=true)=>({kind,flag:kind+"_done",value,hours,bp,shards:0,ru:[ru[0],"",ru[1],ru[2]],en:[en[0],"",en[1],en[2]],stop});
const chapter=(id,requiredSyncBP,ru,en,work,tasks)=>({id,requiredSyncBP,ru,en,shardReward:0,work,tasks});

const chapters=[
 chapter("S191",1000,"Незнакомое эхо","An Unfamiliar Echo",[
  work("siver_prep_s191_01","ice-guide-hall",
   ["Сверить карты проводников","Сивер сопоставляет старые карты подземных переходов с последними отметками о трещинах.","Карты переходов сверены."],
   ["Compare the guides' maps","Siver compares old underground route maps with the latest records of cracks.","Passage maps compared."]),
  work("siver_prep_s191_02","ice-guide-hall",
   ["Подготовить светящиеся метки","Сивер выбирает мягкие резонансные метки, которые не потревожат местных обитателей.","Безопасные метки готовы."],
   ["Prepare luminous markers","Siver selects gentle resonance markers that will not disturb the cave's inhabitants.","Safe markers ready."])
 ],[
  task("siver_s191_01","fractured-spiral",3,250,
   ["Отметить три трещины","Сивер обследует три повреждённых изгиба Треснувшей спирали и записывает их положение.","Три трещины нанесены на карту."],
   ["Mark three fractures","Siver surveys three damaged bends in the Fractured Spiral and records their positions.","Three fractures charted."],3),
  task("siver_s191_02","fractured-spiral",4,250,
   ["Распознать изменившееся эхо","Сивер прислушивается к волшебному эху ледяных стен и отмечает участки, где резонанс стал нестабильным.","Изменившееся эхо распознано."],
   ["Identify the altered echo","Siver listens to the magical echo of the ice walls and marks the places where resonance has become unstable.","Altered echo identified."]),
  task("siver_s191_03","fractured-spiral",6,250,
   ["Наметить безопасный спуск","Сивер прокладывает обходную тропу к подземной реке, не заходя в повреждённые проходы.","Обходной спуск обозначен."],
   ["Chart a safe descent","Siver traces a detour toward the underground river without entering the damaged passages.","Safe descent marked."])
 ]),
 chapter("S192",2000,"Путь у замёрзшей реки","The Frozen River Route",[
  work("siver_prep_s192_01","fractured-spiral",
   ["Уточнить выходы к реке","Сивер переносит на карту старые ориентиры и выходы из спиральных пещер к берегу.","Выходы к реке уточнены."],
   ["Locate the river exits","Siver transfers old landmarks and exits from the spiral caverns to the riverbank map.","River exits located."])
 ],[
  task("siver_s192_01","frozen-river",4,250,
   ["Обследовать старую береговую тропу","Сивер находит сохранившиеся сухие ниши вдоль замёрзшей подземной реки и отмечает закрытые участки.","Береговая тропа обследована."],
   ["Survey the old riverside path","Siver locates the surviving dry recesses beside the frozen underground river and marks closed sections.","Riverside path surveyed."]),
  task("siver_s192_02","frozen-river",6,250,
   ["Вернуть путевой кристалл","Сивер возвращает погасшему путевому кристаллу мягкое свечение, чтобы обозначить поворот к сухому обходу.","Путевой кристалл вновь светится."],
   ["Restore the route crystal","Siver restores the waystone's gentle glow to mark the turn toward the dry detour.","Route crystal glowing again."]),
  task("siver_s192_03","frozen-river",8,250,
   ["Связать береговые обходы","Сивер соединяет безопасные ниши в непрерывный путь, оставляя воду и подлёдную жизнь нетронутыми.","Береговые обходы соединены."],
   ["Connect the riverside detours","Siver joins the safe recesses into a continuous route while leaving the water and its life undisturbed.","Riverside detours connected."])
 ]),
 chapter("S193",5000,"Своды держат путь","Vaults That Hold the Way",[
  work("siver_prep_s193_01","frozen-river",
   ["Изучить записи о сводах","Сивер изучает старые карты опор и отметки о том, как изменилось волшебное эхо после разрушений.","Записи о сводах изучены."],
   ["Study vault records","Siver studies old brace maps and records of how magical echoes changed after the damage.","Vault records studied."]),
  work("siver_prep_s193_02","frozen-river",
   ["Проверить запас резонансных кристаллов","Сивер выбирает совместимые кристаллы из старых запасов, не извлекая живые образования из стен.","Подходящий запас проверен."],
   ["Check the resonance crystal reserve","Siver selects compatible crystals from existing reserves without removing living formations from the walls.","Suitable reserve checked."]),
  work("siver_prep_s193_03","frozen-river",
   ["Подготовить мягкие опоры","Сивер доставляет к маршруту волшебные гибкие опоры и направляющие метки для предстоящего восстановления.","Опоры и метки готовы."],
   ["Prepare gentle braces","Siver brings magical flexible braces and guide markers to the route for the coming restoration.","Braces and markers ready."])
 ],[
  task("siver_s193_01","vault-braces",6,250,
   ["Восстановить опорные узлы","Сивер возвращает устойчивость старым волшебным опорам, обходя места обитания пещерных существ.","Опорные узлы восстановлены."],
   ["Restore the brace nodes","Siver stabilises old magical braces while avoiding the cave creatures' habitats.","Brace nodes restored."]),
  task("siver_s193_02","vault-braces",6,250,
   ["Согласовать резонанс сводов","Сивер соединяет резонансные метки с восстановленными опорами, чтобы ледяные своды больше не отзывались тревожным эхом.","Резонанс сводов согласован."],
   ["Harmonise the vault resonance","Siver links resonance markers to the restored braces until the ice vaults no longer answer with a troubled echo.","Vault resonance harmonised."]),
  task("siver_s193_03","vault-braces",8,250,
   ["Проверить укреплённые переходы","Сивер последовательно проверяет волшебные ориентиры укреплённых переходов и отмечает путь к колодцам.","Укреплённые переходы проверены."],
   ["Verify the strengthened passages","Siver checks the magical landmarks of the strengthened passages in sequence and marks the way to the wells.","Strengthened passages verified."])
 ]),
 chapter("S194",6000,"Согласие колодцев","Harmony of the Wells",[
  work("siver_prep_s194_01","vault-braces",
   ["Нанести на карту тихие узлы","Сивер отмечает погасшие резонансные узлы между опорами сводов и подземными колодцами.","Тихие узлы нанесены на карту."],
   ["Map the silent nodes","Siver marks dormant resonance nodes between the vault braces and the underground wells.","Silent nodes charted."])
 ],[
  task("siver_s194_01","resonance-wells",4,250,
   ["Пробудить два боковых колодца","Сивер возвращает мягкое волшебное эхо двум боковым колодцам, не нарушая их водный покой.","Два боковых колодца пробуждены."],
   ["Awaken two side wells","Siver restores a gentle magical echo to two side wells without disturbing their waters.","Two side wells awakened."],2),
  task("siver_s194_02","resonance-wells",8,250,
   ["Согласовать ритм колодцев","Сивер постепенно соединяет отклики колодцев с устойчивым резонансом сводов.","Ритм колодцев согласован."],
   ["Align the rhythm of the wells","Siver gradually connects the wells' echoes with the steady resonance of the vaults.","Well rhythm aligned."]),
  task("siver_s194_03","resonance-wells",4,250,
   ["Подтвердить связь с ядром","Сивер прослеживает волшебный отклик от восстановленных колодцев до закрытого зала Кристального ядра.","Связь с ядром подтверждена."],
   ["Confirm the connection to the Core","Siver traces the magical response from the restored wells to the sealed Crystal Core chamber.","Connection to the Core confirmed."])
 ]),
 chapter("S195",10000,"Сердце Белокристаля","Heart of Glaciercoil",[
  work("siver_prep_s195_01","resonance-wells",
   ["Объединить карты восстановленных путей","Сивер собирает отметки спирали, реки и опор сводов в единую карту безопасных переходов.","Единая карта путей готова."],
   ["Unite the restored route maps","Siver combines the spiral, river and vault-brace records into one map of safe passages.","Unified route map ready."]),
  work("siver_prep_s195_02","resonance-wells",
   ["Проверить тихие убежища","Сивер отмечает защищённые места обитателей пещер и сохраняет обходы вдали от них.","Тихие убежища сохранены."],
   ["Check the quiet shelters","Siver marks the sheltered habitats of cave dwellers and keeps the detours away from them.","Quiet shelters preserved."]),
  work("siver_prep_s195_03","resonance-wells",
   ["Подготовить долговечные путевые знаки","Сивер выбирает устойчивые волшебные ориентиры, которыми проводники смогут пользоваться и после завершения путешествия.","Долговечные знаки готовы."],
   ["Prepare enduring waymarks","Siver selects lasting magical landmarks that guides can use even after the journey ends.","Enduring waymarks ready."]),
  work("siver_prep_s195_04","resonance-wells",
   ["Сохранить атлас проводников","Сивер объединяет наблюдения о трещинах, безопасных проходах и резонансных колодцах в будущий атлас.","Атлас проводников сохранён."],
   ["Preserve the guides' atlas","Siver gathers observations of fractures, safe passages and resonance wells into an atlas for future guides.","Guides' atlas preserved."]),
  work("siver_prep_s195_05","resonance-wells",
   ["Сверить отклики резонансных узлов","Сивер проверяет карту восстановленных волшебных откликов перед последним спуском к ядру.","Отклики узлов сверены."],
   ["Compare the resonance nodes' echoes","Siver checks the map of restored magical echoes before the final descent to the Core.","Node echoes compared."])
 ],[
  task("siver_s195_01","crystal-core",6,0,
   ["Соединить восстановленные узлы с ядром","Сивер направляет согласованное волшебное эхо сводов и колодцев к Кристальному ядру.","Узлы соединены с ядром."],
   ["Connect the restored nodes to the Core","Siver guides the harmonised magical echoes of the vaults and wells toward the Crystal Core.","Restored nodes connected to the Core."]),
  task("siver_s195_02","crystal-core",8,0,
   ["Проверить устойчивость Кристального ядра","Сивер убеждается, что спокойный резонанс достигает укреплённых сводов, а вода и местная жизнь остаются нетронутыми.","Устойчивость Кристального ядра подтверждена."],
   ["Verify the Crystal Core's stability","Siver confirms that the steady resonance reaches the strengthened vaults while water and local life remain undisturbed.","Crystal Core stability confirmed."]),
  task("siver_crystal_core_restore","crystal-core",3,0,
   ["Восстановить Кристальное ядро","Сивер завершает восстановление ядра и отмечает открытые безопасные пути для поколений своего народа.","Кристальное ядро восстановлено. Безопасные пути открыты."],
   ["Restore the Crystal Core","Siver completes the restoration of the Core and marks the reopened safe routes for generations of his people.","Crystal Core restored. Safe routes reopened."])
 ])
];

const ordered=chapters.flatMap(c=>[...c.work.map(t=>({t,gate:c.requiredSyncBP})),...c.tasks.map(t=>({t,gate:null}))]);
let bond=0;
const schedule=Array.from({length:14},(_,day)=>({day:day+1,visits:[0,1].map(visit=>{
 const index=day*2+visit,previous=ordered[index-1];
 if(previous)bond=previous.gate===null?Math.min(10000,bond+previous.t.bp):Math.min(previous.gate,bond+previous.t.bp);
 return {time:visit===0?"08:00":"16:00",settled:previous?.t.kind??null,bondBP:bond,start:ordered[index]?.t.kind??null};
})}));

export const siverDesign={
 schemaVersion:1,
 species:"ice-serpent",
 nameRu:"Сивер",
 nameEn:"Siver",
 rarity:"rare",
 role:"support",
 elementRu:"Лёд",
 elementEn:"Ice",
 worldRu:"Белокристаль",
 worldEn:"Glaciercoil",
 contentStatus:"r28_local_candidate",
 source:"Canonical worldBriefs.ice-serpent, R23 pacing",
 biography:[
  "Сивер — разумный проводник змеиного народа. Он знает спиральные пещеры Белокристаля и хочет вновь сделать подземные дороги своего народа безопасными.",
  "Siver is a sapient guide of the serpentfolk. He knows Glaciercoil's spiral caverns and wants to make his people's underground routes safe again."
 ],
 worldDescription:[
  "Белокристаль — подземный мир ледяных сводов, резонансных кристаллов, замёрзших рек и поселений змеиного народа. Нарушенное эхо угрожает устойчивости Кристального ядра и старых переходов.",
  "Glaciercoil is an underground world of ice vaults, resonant crystals, frozen rivers and serpentfolk settlements. Disrupted echoes threaten the Crystal Core and the ancient passages."
 ],
 lifeGoal:[
  "Укрепить ледяные своды, восстановить устойчивость Кристального ядра и обозначить безопасные пути, не уничтожая местную жизнь.",
  "Stabilise the ice vaults, restore the Crystal Core's stability and mark safe routes without destroying local life."
 ],
 finalKind:"siver_crystal_core_restore",
 finalTitle:["Кристальное ядро","Crystal Core"],
 finalResult:[
  "Кристальное ядро восстановлено. Своды снова устойчивы, безопасные подземные пути открыты, а воды и жизнь Белокристаля сохранены.",
  "The Crystal Core is restored. The vaults are stable again, safe underground routes have reopened, and Glaciercoil's waters and life have been preserved."
 ],
 epilogue:[
  "Сивер продолжал сопровождать путников и передал молодым проводникам свой атлас. Когда его естественная жизнь подошла к концу, хранитель сохранил его душу за Завесой. Безопасные пути остались его народу.",
  "Siver continued guiding travellers and passed his atlas on to young guides. When his natural life reached its end, the guardian preserved his soul beyond the Veil. The safe passages remained with his people."
 ],
 stops:[
  {id:"ice-guide-hall",ru:"Зал проводников",en:"Ice Guide Hall",req:0,desc:["Дом Сивера: обжитые ледяные залы подземного поселения, карты, мягкие кристальные светильники и старые путевые знаки.","Siver's home: inhabited ice halls of the underground settlement, with maps, gentle crystal lamps and old waymarks."]},
  {id:"fractured-spiral",ru:"Треснувшая спираль",en:"Fractured Spiral",req:1000,desc:["Глубокий извилистый проход с повреждёнными ледяными арками и тихими волшебными отголосками в стенах.","A deep winding passage with fractured ice arches and faint magical echoes in its walls."]},
  {id:"frozen-river",ru:"Замёрзшая река",en:"Frozen River",req:2000,desc:["Подземное русло под ледяными сводами, где мерцает вода, а вдоль берега скрываются сухие ниши и старые путевые кристаллы.","An underground river beneath ice vaults, where water shimmers beside dry recesses and old route crystals."]},
  {id:"vault-braces",ru:"Опоры сводов",en:"Vault Braces",req:5000,desc:["Большие пещерные залы со старыми волшебными опорами, которые удерживают переходы между поселениями.","Vast cavern halls with ancient magical braces that hold the passages between settlements."]},
  {id:"resonance-wells",ru:"Резонансные колодцы",en:"Resonance Wells",req:6000,desc:["Круглые подземные колодцы с неподвижной водой и резонансными кристаллами, связанными с ядром.","Circular underground wells of still water and resonant crystals linked to the Core."]},
  {id:"crystal-core",ru:"Кристальное ядро",en:"Crystal Core",req:10000,desc:["Глубочайший зал Белокристаля с древним ядром, чьё спокойное сияние поддерживает ледяные своды и подземные пути.","Glaciercoil's deepest chamber, housing the ancient Core whose gentle glow sustains the ice vaults and underground routes."]}
 ],
 chapters,
 dailyPolicy:"existing_account_wide_guardian_4_slots_8_energy_unchanged",
 reviewPolicy:"100% unlocks final chapter; after all three final tasks and real server claim create one pending manual review only; no auto NFT, test/mock/admin changes held",
 constraints:["autonomous timed jobs","no NPC scenes","no dialogue","no combat in this campaign","one ordered next assignment","no replay award","no global probability or prior campaign changes","underground cavern setting","fictional magical resonance","preserve local life"],
 timing:{
  preparationHours:8,preparationNominalBP:800,clipAtChapterGate:true,storyBP:250,finalChapterBP:0,visitsPerDay:2,completionDay:14,
  prepTasks:12,storyTasks:15,timedWorkHours:180,totalTasks:27,elapsedHoursFromFirstStart:320,
  schedule,
  expectedBondAfterEachChapter:[{id:"S191",bp:1750},{id:"S192",bp:2750},{id:"S193",bp:5750},{id:"S194",bp:6750},{id:"S195",bp:10000}]
 }
};
