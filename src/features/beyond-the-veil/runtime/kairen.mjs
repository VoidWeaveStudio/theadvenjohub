import {somnaDesign} from './somna.mjs';
const base=structuredClone(somnaDesign);
const chapters=[
 {title:['Голоса далёких островов','Voices of Distant Isles'],prep:[
 ['Сверить журнал гроз','Review the storm journal','Отметь безопасные окна между грозовыми фронтами.','Mark the safe intervals between storm fronts.'],
 ['Подготовить резонатор','Prepare the resonator','Настрой кристалл посоха на сигналы маяков.','Tune the staff crystal to beacon signals.']],tasks:[
 ['Принять три сигнала','Receive three signals','Собери отклики от трёх поселений.','Collect replies from three settlements.'],
 ['Найти расхождения','Find the discrepancies','Сравни сообщения с записями старого архива.','Compare the messages with the old archive records.'],
 ['Восстановить связь','Restore contact','Передай каждому острову подтверждение безопасного маршрута.','Send every isle confirmation of a safe route.']]},
 {title:['Переправа над облаками','The Cloud Crossing'],prep:[
 ['Проверить опоры моста','Inspect the bridge supports','Наметь участки, где переход ещё неустойчив.','Mark the sections where the crossing is unstable.']],tasks:[
 ['Проверить старые руны','Inspect the ancient runes','Узнай, какие руны удерживают мост между островами.','Identify the runes that anchor the bridge between the isles.'],
 ['Направить бурю мимо моста','Divert the storm','Используй посох, чтобы направить грозовой поток вдоль ущелья.','Use the staff to guide the storm current along the ravine.'],
 ['Провести первый караван','Escort the first caravan','Помоги посланникам пройти по восстановленному мосту.','Help the envoys cross the restored bridge.']]},
 {title:['Договор трёх общин','The Three Communities'],prep:[
 ['Собрать просьбы жителей','Gather the residents’ requests','Выслушай представителей трёх поселений.','Listen to representatives of the three settlements.'],
 ['Подготовить зал встречи','Prepare the meeting hall','Обеспечь каждой общине место за общим столом.','Give each community a place at the shared table.'],
 ['Доставить образцы кристаллов','Deliver crystal samples','Принеси образцы для изучения грозовой энергии.','Bring samples for studying storm energy.']],tasks:[
 ['Обсудить правила переправы','Discuss crossing rules','Согласуй доступ к мосту для жителей всех островов.','Agree on bridge access for residents of every isle.'],
 ['Создать общий резерв','Create a shared reserve','Помоги общинам распределить запасы и защитные кристаллы.','Help the communities distribute supplies and protective crystals.'],
 ['Закрепить соглашение','Ratify the agreement','Запиши добровольно принятые обязательства каждого поселения.','Record the commitments freely accepted by every settlement.']]},
 {title:['Сердце грозового маяка','Heart of the Storm Beacon'],prep:[
 ['Подготовить линзы маяка','Prepare the beacon lenses','Очисти и настрой линзы старой обсерватории.','Clean and align the lenses of the old observatory.']],tasks:[
 ['Разбудить кристаллическое ядро','Awaken the crystal core','Подай энергию посохом, сохранив устойчивый резонанс.','Feed energy through the staff while maintaining stable resonance.'],
 ['Согласовать частоты маяков','Synchronize the beacons','Сведи сигналы островов в единый ритм.','Bring the signals of the isles into a shared rhythm.'],
 ['Проверить сеть маяков','Test the beacon network','Убедись, что любое поселение может передать ясный сигнал.','Ensure every settlement can transmit a clear signal.']]},
 {title:['Круг согласия','Circle of Concord'],prep:[
 ['Составить карту новых путей','Chart the new routes','Нанеси на карту все восстановленные связи.','Mark all restored connections on the map.'],
 ['Подготовить архив договора','Prepare the treaty archive','Собери копии соглашений для каждого острова.','Gather copies of the agreements for every isle.'],
 ['Обучить смотрителей маяков','Train the beacon keepers','Передай знания о посохе и резонаторах новым смотрителям.','Teach the new keepers about the staff and resonators.'],
 ['Проверить резервные маршруты','Test the alternate routes','Убедись, что у каждой общины есть второй путь.','Make sure every community has a second route.'],
 ['Пригласить делегатов','Invite the delegates','Передай приглашения на открытие Круга согласия.','Send invitations to the opening of the Circle of Concord.']],tasks:[
 ['Активировать защитный вихрь','Activate the protective vortex','Успокой грозовой поток над храмом перед встречей.','Calm the storm current above the temple before the meeting.'],
 ['Передать управление общинам','Entrust the network to the communities','Передай смотрителям ключи от маяков и право совместно управлять ими.','Entrust the keepers with the beacon keys and shared governance.'],
 ['Открыть Круг согласия','Open the Circle of Concord','Прими первый общий сигнал нового союза островов.','Receive the first shared signal of the new union of isles.']]}
];
const stops=[
 ['watch-terrace','Смотровая терраса','Watch Terrace','Дом Кайрена над облачным морем.','Kairen’s home above the sea of clouds.'],
 ['thunder-archive','Грозовой архив','Thunder Archive','Здесь хранятся записи о старых связях островов.','Records of the isles’ ancient connections are kept here.'],
 ['cloud-bridge','Облачный мост','Cloud Bridge','Древняя переправа, связывающая общины.','An ancient crossing connecting the communities.'],
 ['sheltered-village','Укрытое поселение','Sheltered Village','Место встречи делегатов и обмена припасами.','A meeting place for delegates and shared supplies.'],
 ['lightning-observatory','Грозовая обсерватория','Lightning Observatory','Маяк, направляющий сигналы через бурю.','A beacon guiding signals through the storm.'],
 ['concord-temple','Храм согласия','Temple of Concord','Общая площадка свободного союза островов.','The common gathering place of the free union of isles.']
];
const keys=new Map(),oldStop=new Map(base.stops.map((v,i)=>[v.id,stops[i][0]]));
const convert=(x,a,ci,i,work)=>{const kind='kairen_'+(work?'prep_':'')+'kt19'+(ci+1)+'_'+(i+1);keys.set(x.kind,kind);return {...x,kind,...(!work?{flag:kind+'_done'}:{}),stop:oldStop.get(x.stop),ru:[a[0],'',a[2],'Завершено'],en:[a[1],'',a[3],'Completed']}};
const result={...base,species:'thunder-kirin',nameRu:'Кайрен',nameEn:'Kairen',rarity:'mythic',role:'ranged',elementRu:'Молния',elementEn:'Lightning',worldRu:'Вечный шторм',worldEn:'Tempestwild',source:'Canonical Kairen story and local mythic design',biography:['Кайрен — грозовой кирин, странник и дипломат. Он слышит отклики далёких маяков и мечтает соединить островные общины без принуждения.','Kairen is a thunder kirin, a wanderer and diplomat. He hears distant beacon signals and dreams of connecting the island communities without coercion.'],worldDescription:['Вечный шторм — парящие острова, древние мосты и обсерватории над океаном облаков. Разрозненные поселения потеряли связь во время затяжной грозы.','Tempestwild is a realm of floating isles, ancient bridges and observatories above an ocean of clouds. Scattered settlements lost contact during a prolonged storm.'],lifeGoal:['Соединить поселения сетью маяков и создать добровольный союз островов.','Connect the settlements through a beacon network and establish a voluntary union of isles.'],finalTitle:['Круг согласия','Circle of Concord'],finalResult:['Круг согласия открыт. Маяки снова связывают острова, а жители самостоятельно управляют общими путями.','The Circle of Concord is open. Beacons connect the isles again, and residents govern their shared routes.'],epilogue:['Кайрен передал посох и знания новым смотрителям. Завершив свою историю, он сохранил связь с хранителем за Завесой. Союз островов продолжил жить без него.','Kairen passed his staff and knowledge to the new keepers. At the end of his journey, his bond with the guardian endured beyond the Veil. The union of isles lived on without him.'],stops:base.stops.map((s,i)=>({...s,id:stops[i][0],ru:stops[i][1],en:stops[i][2],desc:[stops[i][3],stops[i][4]]})),chapters:base.chapters.map((c,ci)=>({...c,id:'KT19'+(ci+1),ru:chapters[ci].title[0],en:chapters[ci].title[1],work:c.work.map((x,i)=>convert(x,chapters[ci].prep[i],ci,i,true)),tasks:c.tasks.map((x,i)=>convert(x,chapters[ci].tasks[i],ci,i,false))}))};
result.finalKind=result.chapters.at(-1).tasks.at(-1).kind;
result.timing.schedule=result.timing.schedule.map(d=>({...d,visits:d.visits.map(v=>({...v,settled:v.settled?keys.get(v.settled):null,start:v.start?keys.get(v.start):null}))}));
result.timing.expectedBondAfterEachChapter=result.timing.expectedBondAfterEachChapter.map((v,i)=>({...v,id:result.chapters[i].id}));
export const kairenDesign=result;
