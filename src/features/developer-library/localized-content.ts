import type { Language } from "@/core/i18n/types";
import type { CatalogItem } from "./schema";
import { libraryCopy } from "./i18n";
import { featureCopy, featureTemplates } from "./localized-feature-copy";
import { techniquePhraseGlossary } from "./localized-technique-phrases";
import { auditCopy } from "./localized-audit-copy";
import { tagCopy, technicalTags } from "./localized-tag-copy";
import { exampleOverrides } from "./localized-example-overrides";

const technical=new Set(technicalTags);
export function tagLabel(tag:string,language:Language):string {
  const translated=tagCopy[language]?.[tag]??techniquePhraseGlossary[language]?.[tag.replaceAll("-","_")];
  if(translated)return translated;
  if(technical.has(tag))return tag;
  const tokens=tag.split("-");
  if(tokens.length>1){
    const parts=tokens.map(v=>tagCopy[language]?.[v]??techniquePhraseGlossary[language]?.[v]??(technical.has(v)?v:null));
    if(parts.every(Boolean))return parts.join(" ");
  }
  return tag;
}
export function localizedExample(item:CatalogItem,language:Language){
  const t=libraryCopy[language],facts=item.descriptionFacts,override=exampleOverrides[language]?.[item.id];
  const feature=featureCopy[language][facts.featureKey]??featureCopy[language][item.category]??featureCopy[language].other;
  const templates=featureTemplates[language];
  const category=featureCopy[language][item.category];
  const label=category?.featureLabel??category?.description??item.category;
  const rawTokens=facts.techniqueTokens.filter(v=>v!==item.category&&v!==facts.featureKey), translatedTokens:string[]=[];
  for(let at=0;at<rawTokens.length;){
    let phrase:string|undefined,len=1;
    for(let size=Math.min(5,rawTokens.length-at);size>=1;size--){
      const key=rawTokens.slice(at,at+size).join("_").replaceAll("-","_");
      if(techniquePhraseGlossary[language]?.[key]){phrase=techniquePhraseGlossary[language][key];len=size;break;}
    }
    translatedTokens.push(phrase??tagLabel(rawTokens[at],language));at+=len;
  }
  const tokenLabels=[...new Set(translatedTokens)].filter(Boolean);
  const technique=tokenLabels.join(" · ");
  const relatedKeywords=facts.technicalKeywords.map(keyword=>keyword.toLowerCase().replace(/\s+/g,"-")).filter(keyword=>keyword!==item.category&&!rawTokens.includes(keyword)&&!item.renderer.some(r=>r.toLowerCase()===keyword)).map(keyword=>tagCopy[language]?.[keyword]??techniquePhraseGlossary[language]?.[keyword.replaceAll("-","_")]).filter((v):v is string=>!!v&&!tokenLabels.includes(v));
  const related=[...new Set(relatedKeywords)].slice(0,5).join(" · ");
  const symbols=facts.sourceSymbols.slice(0,10);
  const title=language==="en"?item.title:(feature.featureLabel??label)+(technique?" · "+technique:"");
  const purpose=override?.description??(language==="en"?item.description.replace(/\s+The source uses [^.!?]+[.!?]/g,"").trim():feature.description);
  const description=purpose+((language!=="en"||override)&&technique?" "+templates.techniques+": "+technique+".":"");
  const useCases=language==="en"?item.useCases.filter(v=>!/\p{Script=Cyrillic}/u.test(v)): [override?.useCase??feature.useCase];
  const audit=auditCopy[language],summary=language==="en"?item.audit.summary:audit[item.audit.status==="static-reviewed"?"reviewedSummary":item.audit.status==="review-required"?"requiredSummary":"blockedSummary"];
  const reasons=item.audit.reasonCodes.map(code=>({code,label:audit[code]??code}));
  const evidence=item.audit.evidence.map(e=>({
    ...e,label:audit[e.kind]??e.kind,
    category:e.classification==="informational"?audit.information:audit.conditional,
    technicalDetails:[...new Set(e.detail.match(/(?:https?:\/\/)?(?:[a-zA-Z0-9-]+\.)+(?:com|net|org|xyz|io|dev)(?:\/[^; ,)]+)?|[A-Za-z][A-Za-z0-9_./-]+\.(?:js|mjs|html|wasm)(?::[\d,–-]+)?|new Function|eval\(/g)??[])].slice(0,8),
  }));
  return { title,description,useCases,technique,related,symbols,category:label,reasonLabels:reasons,evidence,summary,tagLabels:item.tags.map(v=>tagLabel(v,language)) };
}
