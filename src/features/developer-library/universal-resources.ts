import type { CatalogItem, ReviewStatus } from "./schema";
import type { RepositoryEntry } from "./repository-schema";
import { projectCopy, repoLabel, projectDefs, type ProjectSlug, type Tag } from "./repository-copy";
import type { Language } from "@/core/i18n/types";
import { localizedExample,tagLabel } from "./localized-content";
import { labelCategory, createIndex, findExamples, blankFilters } from "./search";
export type ResourceType="example"|"library"|"tool"|"project"|"course";
export type UniversalResource={id:string;source:"three";type:ResourceType;status:ReviewStatus;item:CatalogItem;category:string;languages:string[];technologies:string[];tags:string[];updated:string|null}|{id:string;source:"repo";type:ResourceType;status:ReviewStatus;item:RepositoryEntry;category:string;languages:string[];technologies:string[];tags:string[];updated:string|null};
export const kinds:Record<ProjectSlug,ResourceType>={mermaid:"library",drawdb:"tool",nx:"tool",docusaurus:"library",shadcn:"library",storybook:"tool",fastapi:"library",prisma:"library",tauri:"library",biome:"tool",playwright:"library",vitest:"library",semgrep:"tool",gitleaks:"tool",ollama:"tool",pandas:"library",n8n:"project",...Object.fromEntries(projectDefs.filter(d=>d.resourceType).map(d=>[d.slug,d.resourceType!]))};
export const codeLanguages=["JavaScript","TypeScript","Python","C++","Rust","Go","SQL","Java","C#","GLSL","R","Scala","C"] as const;
export const repoLanguages=(d:RepositoryEntry["definition"])=>{
  const selected=(d.languages??d.technologies).filter(x=>(codeLanguages as readonly string[]).includes(x));
  return d.slug==="playwright"?[...new Set([...selected,"Java","C#"])]:selected;
};
export function threeLanguages(item:CatalogItem){
  const terms=[...item.tags,...item.descriptionFacts.technicalKeywords,...item.descriptionFacts.techniqueTokens].map(x=>x.toLowerCase());
  return terms.includes("glsl")||(item.renderer.includes("WebGL")&&item.descriptionFacts.sourceSymbols.some(x=>["ShaderMaterial","RawShaderMaterial","GLSL3"].includes(x)))?["JavaScript","GLSL"]:["JavaScript"];
}
export function makeUniversal(items:CatalogItem[],repos:RepositoryEntry[]):UniversalResource[]{
  return [
    ...items.map(item=>({id:"three:"+item.id,source:"three" as const,type:"example" as const,status:item.audit.status,item,category:"three:"+item.category,languages:threeLanguages(item),technologies:[...item.renderer,...(item.tags.includes("tsl")?["TSL"]:[])],tags:item.tags,updated:item.updatedAt})),
    ...repos.map(item=>({id:"repo:"+item.definition.slug,source:"repo" as const,type:kinds[item.definition.slug],status:item.meta.status,item,category:"repo:"+item.definition.category,languages:repoLanguages(item.definition),technologies:[...item.definition.technologies],tags:[...item.definition.tags],updated:item.meta.commitDate}))
  ];
}
export type UniversalFilters={query:string;topic:string;category:string;codeLanguage:string;technology:string;type:string;tags:string[];status:ReviewStatus|"all";sort:"relevance"|"name"|"newest"|"rating"};
export const blankUniversal:UniversalFilters={query:"",topic:"all",category:"all",codeLanguage:"all",technology:"all",type:"all",tags:[],status:"all",sort:"relevance"};
const norm=(s:string)=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().trim();
export function resourceTitle(r:UniversalResource,l:Language){return r.source==="three"?localizedExample(r.item,l).title:r.item.definition.name;}
export function resourceCategory(category:string,l:Language){
  if(category.startsWith("three:"))return labelCategory(category.slice(6),l);
  return repoLabel(category.slice(5) as Tag,l);
}
export function resourceTag(r:UniversalResource,tag:string,l:Language){return r.source==="three"?tagLabel(tag,l):repoLabel(tag as Tag,l);}
export function repoMatchesQuery(item:RepositoryEntry,query:string,language:Language){
  const d=item.definition,c=projectCopy(d,language);
  const haystack=norm([d.name,d.repo,d.category,c.description,c.useCase,d.copy.en.description,d.copy.en.useCase,d.copy.ru.description,d.copy.ru.useCase,repoLabel(d.category,language),...repoLanguages(d),...d.technologies,...d.tags,...d.tags.map(t=>repoLabel(t,language)),...(d.keywords??[])].join(" "));
  return norm(query).split(/\s+/).filter(Boolean).every(word=>haystack.includes(word));
}
export function resourceMatches(resources:UniversalResource[],index:ReturnType<typeof createIndex>,f:UniversalFilters,l:Language){
  const eligible=resources.filter(r=>(f.topic==="all"||f.topic===r.source||r.category==="repo:"+f.topic)&&(f.category==="all"||r.category===f.category)&&(f.codeLanguage==="all"||r.languages.includes(f.codeLanguage))&&(f.technology==="all"||r.technologies.includes(f.technology))&&(f.type==="all"||r.type===f.type)&&f.tags.every(tag=>r.tags.includes(tag))&&(f.status==="all"||r.status===f.status));
  const wanted=new Set(eligible.filter(x=>x.source==="three").map(x=>x.id));
  const ranked=findExamples(index,{...blankFilters,query:f.query,status:f.status}).filter(i=>wanted.has("three:"+i.id));
  const byId=new Map(eligible.map(x=>[x.id,x]));
  const three=ranked.map(i=>byId.get("three:"+i.id)!);
  const repo=eligible.filter((r):r is Extract<UniversalResource,{source:"repo"}>=>r.source==="repo").filter(r=>repoMatchesQuery(r.item,f.query,l));
  const mixed:UniversalResource[]=[];
  for(let i=0;i<Math.max(three.length,repo.length);i++){if(repo[i])mixed.push(repo[i]);if(three[i])mixed.push(three[i]);}
  if(f.sort==="name")mixed.sort((a,b)=>resourceTitle(a,l).localeCompare(resourceTitle(b,l),l==="zh-tw"?"zh-TW":l));
  if(f.sort==="newest")mixed.sort((a,b)=>(Date.parse(b.updated??"")||0)-(Date.parse(a.updated??"")||0));
  return mixed;
}
