import type { Language } from "@/core/i18n/types";
import type { CatalogItem, Renderer, ReviewStatus } from "./schema";
import { localizedExample, tagLabel } from "./localized-content";
import { featureCopy } from "./localized-feature-copy";
const CATEGORY_NAMES: Record<Language, Record<string,string>> = {
  "en": {
    "animation": "Animation",
    "model-loading": "Model loading",
    "materials": "Materials",
    "lighting": "Lighting",
    "physics": "Physics",
    "camera-controls": "Camera & controls",
    "post-processing": "Post-processing",
    "gpu-compute": "GPU compute",
    "geometry": "Geometry",
    "debugging": "Debugging",
    "textures": "Textures",
    "particles": "Particles",
    "interaction": "Interaction",
    "xr": "XR",
    "audio": "Audio",
    "rendering": "Rendering",
    "data-visualization": "Data visualization",
    "exporting": "Exporting",
    "shadows": "Shadows",
    "performance": "Performance",
    "ui": "UI",
    "other": "Other"
  },
  "ru": {
    "animation": "Анимация",
    "model-loading": "Загрузка моделей",
    "materials": "Материалы",
    "lighting": "Освещение",
    "physics": "Физика",
    "camera-controls": "Камера и управление",
    "post-processing": "Постобработка",
    "gpu-compute": "Вычисления GPU",
    "geometry": "Геометрия",
    "debugging": "Отладка",
    "textures": "Текстуры",
    "particles": "Частицы",
    "interaction": "Взаимодействие",
    "xr": "XR",
    "audio": "Звук",
    "rendering": "Рендеринг",
    "data-visualization": "Визуализация данных",
    "exporting": "Экспорт",
    "shadows": "Тени",
    "performance": "Производительность",
    "ui": "Интерфейс",
    "other": "Другое"
  },
  "be": {
    "animation": "Анімацыя",
    "model-loading": "Загрузка мадэляў",
    "materials": "Матэрыялы",
    "lighting": "Асвятленне",
    "physics": "Фізіка",
    "camera-controls": "Камера і кіраванне",
    "post-processing": "Постапрацоўка",
    "gpu-compute": "Вылічэнні GPU",
    "geometry": "Геаметрыя",
    "debugging": "Адладка",
    "textures": "Тэкстуры",
    "particles": "Часціцы",
    "interaction": "Узаемадзеянне",
    "xr": "XR",
    "audio": "Гук",
    "rendering": "Рэндэрынг",
    "data-visualization": "Візуалізацыя даных",
    "exporting": "Экспарт",
    "shadows": "Цені",
    "performance": "Прадукцыйнасць",
    "ui": "Інтэрфейс",
    "other": "Іншае"
  },
  "es": {
    "animation": "Animación",
    "model-loading": "Carga de modelos",
    "materials": "Materiales",
    "lighting": "Iluminación",
    "physics": "Física",
    "camera-controls": "Cámara y controles",
    "post-processing": "Posprocesado",
    "gpu-compute": "Cómputo GPU",
    "geometry": "Geometría",
    "debugging": "Depuración",
    "textures": "Texturas",
    "particles": "Partículas",
    "interaction": "Interacción",
    "xr": "XR",
    "audio": "Audio",
    "rendering": "Renderizado",
    "data-visualization": "Visualización de datos",
    "exporting": "Exportación",
    "shadows": "Sombras",
    "performance": "Rendimiento",
    "ui": "Interfaz",
    "other": "Otros"
  },
  "it": {
    "animation": "Animazione",
    "model-loading": "Caricamento modelli",
    "materials": "Materiali",
    "lighting": "Illuminazione",
    "physics": "Fisica",
    "camera-controls": "Camera e controlli",
    "post-processing": "Post-elaborazione",
    "gpu-compute": "Calcolo GPU",
    "geometry": "Geometria",
    "debugging": "Debug",
    "textures": "Texture",
    "particles": "Particelle",
    "interaction": "Interazione",
    "xr": "XR",
    "audio": "Audio",
    "rendering": "Rendering",
    "data-visualization": "Visualizzazione dati",
    "exporting": "Esportazione",
    "shadows": "Ombre",
    "performance": "Prestazioni",
    "ui": "Interfaccia",
    "other": "Altro"
  },
  "zh": {
    "animation": "动画",
    "model-loading": "模型加载",
    "materials": "材质",
    "lighting": "光照",
    "physics": "物理",
    "camera-controls": "相机与控制",
    "post-processing": "后期处理",
    "gpu-compute": "GPU 计算",
    "geometry": "几何",
    "debugging": "调试",
    "textures": "纹理",
    "particles": "粒子",
    "interaction": "交互",
    "xr": "XR",
    "audio": "音频",
    "rendering": "渲染",
    "data-visualization": "数据可视化",
    "exporting": "导出",
    "shadows": "阴影",
    "performance": "性能",
    "ui": "界面",
    "other": "其他"
  },
  "zh-tw": {
    "animation": "動畫",
    "model-loading": "模型載入",
    "materials": "材質",
    "lighting": "光照",
    "physics": "物理",
    "camera-controls": "攝影機與控制",
    "post-processing": "後製處理",
    "gpu-compute": "GPU 運算",
    "geometry": "幾何",
    "debugging": "除錯",
    "textures": "紋理",
    "particles": "粒子",
    "interaction": "互動",
    "xr": "XR",
    "audio": "音訊",
    "rendering": "渲染",
    "data-visualization": "資料視覺化",
    "exporting": "匯出",
    "shadows": "陰影",
    "performance": "效能",
    "ui": "介面",
    "other": "其他"
  },
  "ja": {
    "animation": "アニメーション",
    "model-loading": "モデル読み込み",
    "materials": "マテリアル",
    "lighting": "照明",
    "physics": "物理",
    "camera-controls": "カメラと操作",
    "post-processing": "ポスト処理",
    "gpu-compute": "GPU 計算",
    "geometry": "ジオメトリ",
    "debugging": "デバッグ",
    "textures": "テクスチャ",
    "particles": "パーティクル",
    "interaction": "操作",
    "xr": "XR",
    "audio": "音声",
    "rendering": "レンダリング",
    "data-visualization": "データ可視化",
    "exporting": "エクスポート",
    "shadows": "シャドウ",
    "performance": "パフォーマンス",
    "ui": "UI",
    "other": "その他"
  },
  "ko": {
    "animation": "애니메이션",
    "model-loading": "모델 로딩",
    "materials": "재질",
    "lighting": "조명",
    "physics": "물리",
    "camera-controls": "카메라 및 조작",
    "post-processing": "후처리",
    "gpu-compute": "GPU 연산",
    "geometry": "기하",
    "debugging": "디버깅",
    "textures": "텍스처",
    "particles": "파티클",
    "interaction": "상호 작용",
    "xr": "XR",
    "audio": "오디오",
    "rendering": "렌더링",
    "data-visualization": "데이터 시각화",
    "exporting": "내보내기",
    "shadows": "그림자",
    "performance": "성능",
    "ui": "UI",
    "other": "기타"
  },
  "vi": {
    "animation": "Hoạt ảnh",
    "model-loading": "Tải mô hình",
    "materials": "Vật liệu",
    "lighting": "Ánh sáng",
    "physics": "Vật lý",
    "camera-controls": "Camera và điều khiển",
    "post-processing": "Hậu kỳ",
    "gpu-compute": "Tính toán GPU",
    "geometry": "Hình học",
    "debugging": "Gỡ lỗi",
    "textures": "Kết cấu",
    "particles": "Hạt",
    "interaction": "Tương tác",
    "xr": "XR",
    "audio": "Âm thanh",
    "rendering": "Kết xuất",
    "data-visualization": "Trực quan hóa dữ liệu",
    "exporting": "Xuất",
    "shadows": "Bóng",
    "performance": "Hiệu năng",
    "ui": "Giao diện",
    "other": "Khác"
  },
  "id": {
    "animation": "Animasi",
    "model-loading": "Memuat model",
    "materials": "Material",
    "lighting": "Pencahayaan",
    "physics": "Fisika",
    "camera-controls": "Kamera dan kontrol",
    "post-processing": "Pascaproses",
    "gpu-compute": "Komputasi GPU",
    "geometry": "Geometri",
    "debugging": "Debugging",
    "textures": "Tekstur",
    "particles": "Partikel",
    "interaction": "Interaksi",
    "xr": "XR",
    "audio": "Audio",
    "rendering": "Rendering",
    "data-visualization": "Visualisasi data",
    "exporting": "Ekspor",
    "shadows": "Bayangan",
    "performance": "Performa",
    "ui": "Antarmuka",
    "other": "Lainnya"
  },
  "fil": {
    "animation": "Animation",
    "model-loading": "Pag-load ng modelo",
    "materials": "Materyales",
    "lighting": "Pag-iilaw",
    "physics": "Physics",
    "camera-controls": "Camera at controls",
    "post-processing": "Post-processing",
    "gpu-compute": "GPU computation",
    "geometry": "Geometry",
    "debugging": "Debugging",
    "textures": "Textures",
    "particles": "Particles",
    "interaction": "Interaksyon",
    "xr": "XR",
    "audio": "Audio",
    "rendering": "Rendering",
    "data-visualization": "Data visualization",
    "exporting": "Exporting",
    "shadows": "Mga anino",
    "performance": "Performance",
    "ui": "UI",
    "other": "Iba pa"
  }
};
export const labelCategory = (category: string, language: Language) => featureCopy[language]?.[category]?.featureLabel ?? CATEGORY_NAMES[language][category] ?? category.replaceAll("-", " ");
const normalized = (value: string) => value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu," ").trim();
const STOP = new Set("a an and to for in of with without by how can what the from on using make example create find show i want need для на по как и из с со без в во чтобы где у к под над мне хочу нужен сделать пример найти что это такое y de el la para con por en una un di il lo per con un una da e et und mit zu des les ein avec sa se ni na ng ang mga at para nang untuk yang dengan dari dan di ke sebuah va cho voi tu trong la cua".split(" "));
const ALIASES: string[][] = [
  ["animation","animated","animate","motion","moving","анимац","движен","ожив","анімац","рухан","animacion","animato","animazione","动画","動畫","アニメーション","애니메이션","hoat anh","animasi","galaw"],
  ["dynamic","animated","moving","динамич","динаміч","dinamico","dinamica","动态","動態","動的","동적"],
  ["grass","vegetation","foliage","plant","трав","растен","листв","раслін","hierba","cesped","erba","草","植物","芝生","草地","풀","잔디","co","rumput","damo"],
  ["wind","breeze","sway","swaying","ветр","ветер","вецер","viento","vento","风","風","바람","gio","angin","hangin"],
  ["shadow","shadows","shadowmap","тень","тени","теней","теня","цені","sombra","sombras","ombra","阴影","陰影","シャドウ","影","그림자","bong","bayangan","anino"],
  ["lighting","light","lights","освещ","свет","асвятл","iluminacion","luz","illuminazione","luce","光照","光源","照明","조명","anh sang","pencahayaan","ilaw"],
  ["model","model-loading","loader","loading","load","модел","загруз","мадэл","загруз","modelo","cargar","carga","modello","carica","模型","载入","載入","読み込","모델","로딩","mo hinh","memuat","mag load"],
  ["texture","textures","uv","текстур","тэкстур","textura","texture","纹理","紋理","テクスチャ","텍스처","ket cau","tekstur"],
  ["materials","material","shader","shaders","шейдер","материа","матэрыя","sombreador","materiale","材质","材質","着色器","シェーダ","재질","쉐이더","vat lieu","material"],
  ["physics","collision","rigid body","физик","столкнов","коллиз","фізік","fisica","colision","collisione","物理","碰撞","衝突","충돌","vat ly","fisika","banga"],
  ["particles","particle","points","частиц","искр","часціц","particula","particelle","粒子","パーティクル","파티클","hat","partikel"],
  ["water","ocean","waves","вода","вод","океан","волны","хвалі","agua","mar","acqua","ond","水","海","波","물","파도","nuoc","air","tubig"],
  ["fog","mist","smoke","туман","дым","niebla","fumo","nebbia","雾","霧","煙","안개","suong","kabut","usok"],
  ["sky","clouds","cloud","небо","облак","воблак","cielo","nubes","nuvole","天空","云","雲","空","하늘","구름","may","awan","ulap"],
  ["camera","controls","orbit","navigation","камера","камер","управлен","кіраван","camara","controles","controlli","相机","攝影機","控制","カメラ","카메라","조작","dieu khien","kamera","kontrol"],
  ["post-processing","postprocessing","dof","постобработ","свечение","эффект","постапрацоў","posprocesad","post elaborazione","后期处理","後製","后处理","後処理","후처리","hau ky","pascaproses"],
  ["geometry","mesh","meshlets","гeометр","геометр","меш","геамет","geometria","malla","几何","幾何","メッシュ","기하","hinh hoc","geometri"],
  ["performance","optimization","optimize","efficient","производитель","оптимиз","прадукцый","rendimiento","prestazioni","性能","效能","最適化","성능","hieu nang","performa"],
  ["interaction","pointer","touch","click","interactive","selection","picking","взаимодейств","нажат","клик","узаемадзеян","interaccion","interazione","交互","互動","操作","상호 작용","tuong tac","interaksi"],
  ["virtual reality","xr","webxr","vr","ar","реальност","виртуальн","дополненн","realidad virtual","realta virtuale","虚拟现实","虛擬實境","仮想現実","가상현실"],
  ["gpu-compute","compute","wgsl","webgpu","вычислен","вылічэн","computo","calcolo","计算","運算","計算","연산"],
  ["audio","sound","music","зву","музык","гук","sonido","suono","音频","音訊","音声","소리","am thanh","suara","tunog"],
  ["export","exporting","save","экспорт","экспарт","exportacion","esportazione","导出","匯出","書き出","내보내기","xuat","ekspor"],
  ["terrain","landscape","ground","рельеф","ландшафт","земл","terreno","paisaje","地形","景观","景觀","지형","dia hinh","medan"],
  ["character","skin","skinning","skeletal","skeleton","rigging","rig","персонаж","скелет","character","personaje","personaggio","角色","骨骼","キャラクター","캐릭터","nhan vat","karakter"],
  ["reflection","reflections","reflect","mirror","отражен","зеркал","reflejo","riflesso","反射","鏡","반사","phan xa","refleksi"]
,
["glb","gltf","glTF","binary gltf","формат glb","модел glb"],
["draco","dracoloader","decoder","geometry compression","сжати"],
["bending","bend","deformation","sway","swaying","wind","изгиб","качан","гнёт","сгиб"],
["bloom","glow","emissive","glowing","свечен","ореол","сияни"],
["instancing","instanced","instances","instancedmesh","instance","инстанс"],
["raycast","raycasting","raycaster","picking","intersect","луч","лучев","выбор"],
["gpu","webgpu","gpu-compute","вычислен","графическ процессор"]
].map(group=>group.map(normalized));
const TARGETS: Record<string,string[]> = {
  animation:["animation","animated","animate","motion","moving"],
  dynamic:["dynamic","animated","moving"],
  grass:["grass","vegetation","foliage","plant","blades"],
  wind:["wind","breeze","gust","sway","swaying","flutter"],
  shadow:["shadow","shadows","shadowmap"],
  lighting:["lighting","light","lights"],
  model:["model","model-loading","loader","loading","load"],
  texture:["texture","textures","uv"],
  materials:["materials","material","shader","shaders"],
  physics:["physics","collision","rigid body"],
  particles:["particles","particle","points"],
  water:["water","ocean","waves"],
  fog:["fog","mist","smoke"],
  sky:["sky","clouds","cloud"],
  camera:["camera","controls","orbit","navigation"],
  "post processing":["post-processing","postprocessing","dof"],
  geometry:["geometry","mesh","meshlets"],
  performance:["performance","optimization","optimize","efficient","efficiency"],
  interaction:["interaction","interactive","pointer","touch","click","selection","picking"],
  "virtual reality":["virtual reality","xr","webxr","vr","ar"],
  "gpu compute":["gpu-compute","compute","wgsl","webgpu"],
  audio:["audio","sound","music"],
  export:["export","exporting","save"],
  terrain:["terrain","landscape","ground"],
  character:["character","skin","skinning","skeletal","skeleton","rigging","rig"],
  reflection:["reflection","reflections","reflect","mirror"],
  glb:["glb","gltf","binary gltf"],
  draco:["draco","dracoloader","geometry compression"],
  bending:["bending","bend","deformation","sway","swaying","wind"],
  bloom:["bloom","glow","emissive","glowing"],
  instancing:["instancing","instanced","instances","instancedmesh","instance","batching"],
  raycast:["raycast","raycasting","raycaster","picking","intersection","intersect"],
  gpu:["gpu","webgpu","gpu-compute"]
};
function expanded(token:string,language:Language): string[] {
  const canonicalGroups = ALIASES.flatMap(group=>{
    const targets=(TARGETS[group[0]]??[group[0]]).map(normalized);
    const candidates=language==="en"?targets:group;
    return candidates.some(v=>v===token||(v.length>=4&&token.startsWith(v)))?targets:[];
  });
  return [...new Set([token,...canonicalGroups])];
}
function wordMatch(haystack:string,term:string){
  const value=term; if(!value)return false;
  if(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(value))return haystack.includes(value);
  if(value.includes(" ")||value.length<4)return (" "+haystack+" ").includes(" "+value+" ");
  return (" "+haystack).includes(" "+value);
}
export interface Filters { query:string; renderer:Renderer | "all"; category:string; tags:string[]; status:ReviewStatus | "all"; sort:"relevance" | "newest" | "name" }
export const blankFilters: Filters = { query:"", renderer:"all", category:"all", tags:[], status:"static-reviewed", sort:"relevance" };
const DISCOVERY_ORDER = [
  "webgl_shaders_ocean",
  "webgl_animation_keyframes",
  "webgl_postprocessing_unreal_bloom",
  "webgpu_loader_gltf_transmission",
  "webgl_geometry_terrain",
  "webgl_lights_rectarealight",
  "webgl_materials_toon",
  "webgl_instancing_scatter",
  "webgl_buffergeometry_custom_attributes_particles",
  "webgl_shadow_contact",
  "webgl_materials_envmaps_hdr",
  "webgl_animation_skinning_blending",
];
const discoveryPriority=new Map(DISCOVERY_ORDER.map((id,index)=>[id,index]));
export interface IndexedExample { item:CatalogItem; language:Language; displayTitle:string; haystack:string; title:string; tags:string; purpose:string; primaryPurpose:string; feature:string; ordinary:string; symbols:string }
export function createIndex(items: CatalogItem[], language:Language): IndexedExample[] {
  return items.map(item=>{
    const loc=localizedExample(item,language),f=item.descriptionFacts;
    const title=normalized([item.title,item.id,loc.title].join(" "));
    const tags=normalized([...item.tags,...loc.tagLabels,item.category,labelCategory(item.category,language),...item.renderer,...f.techniqueTokens,f.featureKey].join(" "));
    const purpose=normalized([item.description,loc.description,...item.useCases,...loc.useCases].join(" "));
    const ordinary=normalized(f.ordinarySearchTerms.join(" "));
    const primaryPurpose=normalized(item.description);const feature=f.featureKey===item.category?"":normalized(f.featureKey);
    const symbols=normalized([...f.sourceSymbols,...f.technicalKeywords].join(" "));
    return {item,language,displayTitle:loc.title,title,tags,purpose,primaryPurpose,feature,ordinary,symbols,haystack:[title,tags,purpose,ordinary,symbols,normalized(item.author+" "+item.sourcePath)].join(" ")};
  });
}
function terms(query:string): string[] {
  const words = normalized(query).split(" ").filter(v=>v&&!STOP.has(v));
  return words.length ? [...new Set(words)].slice(0,30) : normalized(query) ? [normalized(query)] : [];
}
export function findExamples(index: IndexedExample[], filters: Filters): CatalogItem[] {
  const query = terms(filters.query),phrase=normalized(filters.query),language=index[0]?.language??"en";
  const matches=query.map(t=>expanded(t,language)), collator=new Intl.Collator(language==="zh-tw"?"zh-TW":language);
  const ranked: {item:CatalogItem;score:number;displayTitle:string}[] = [];
  for (const entry of index) {
    const {item,haystack,title,tags,purpose,primaryPurpose,feature,ordinary,symbols,displayTitle} = entry;
    if (filters.renderer!== "all"&&!item.renderer.includes(filters.renderer)) continue;
    if (filters.category!=="all"&&filters.category!==item.category) continue;
    if (filters.status!=="all"&&filters.status!==item.audit.status) continue;
    if (!filters.tags.every(t=>item.tags.includes(t))) continue;
    
    if (!matches.every(options=>options.some(option=>wordMatch(haystack,option)))) continue;
    let score=query.reduce((sum,t,i)=>{
      let value=wordMatch(title,t)?11:wordMatch(ordinary,t)?10:wordMatch(tags,t)?7:wordMatch(purpose,t)?5:wordMatch(symbols,t)?1:0;
      if(!value){const alias=matches[i].slice(1);value=alias.some(a=>wordMatch(ordinary,a))?6:alias.some(a=>wordMatch(purpose,a))?5:alias.some(a=>wordMatch(title,a)||wordMatch(tags,a))?4:1;}
      const exactPrimary=(" "+primaryPurpose+" ").includes(" "+t+" ");if(exactPrimary)value+=11;
      if(feature&&matches[i].some(term=>wordMatch(feature,term)))value+=18;
      return sum+value;
    },0);
    if(query.length>1){
      if(matches.every(options=>options.some(option=>wordMatch(primaryPurpose,option))))score+=36;
      const short=query.join(" ");
      if(phrase&&ordinary.includes(phrase))score+=110;
      else if(ordinary.includes(short))score+=65;
      if(phrase&&purpose.includes(phrase))score+=38;
      else if(purpose.includes(short))score+=20;
      if(title.includes(short))score+=22;
    }
    ranked.push({item,score,displayTitle});
  }
  const name=(a:typeof ranked[number],b:typeof ranked[number])=>collator.compare(a.displayTitle,b.displayTitle)||a.item.id.localeCompare(b.item.id,"en");
  const discovery=!phrase&&filters.renderer==="all"&&filters.category==="all"&&!filters.tags.length&&filters.status==="static-reviewed";
  const prioritize=(a:typeof ranked[number],b:typeof ranked[number])=>discovery?((discoveryPriority.get(a.item.id)??Infinity)-(discoveryPriority.get(b.item.id)??Infinity)||0):0;
  return ranked.sort((a,b)=> filters.sort==="newest" ? ((Date.parse(b.item.updatedAt??"")||0)-(Date.parse(a.item.updatedAt??"")||0)) || name(a,b) : filters.sort==="name"?name(a,b): b.score-a.score||prioritize(a,b)||name(a,b)).map(v=>v.item);
}
export function countValues(items: CatalogItem[], key:"renderer"|"category"|"tags"): [string,number][] {
  const counts=new Map<string,number>();
  for (const item of items) {
    const values=key==="category"?[item.category]:item[key];
    for(const value of new Set(values))counts.set(value,(counts.get(value)??0)+1);
  }
  return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"en"));
}
