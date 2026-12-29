import {contentKeys} from './content-source.mjs';
import {narration} from './intro.mjs';
import be from './content-be.mjs';
import es from './content-es.mjs';
import it from './content-it.mjs';
import zh from './content-zh.mjs';
import zhTw from './content-zh-tw.mjs';
import ja from './content-ja.mjs';
import ko from './content-ko.mjs';
import vi from './content-vi.mjs';
import id from './content-id.mjs';
import fil from './content-fil.mjs';

const translations=Object.freeze({be,es,it,zh,'zh-tw':zhTw,ja,ko,vi,id,fil});
const index=new Map(contentKeys.map((key,i)=>[key,i]));
export function localizeText(en,ru,lang){
 if(lang==='ru')return ru??en;
 if(lang==='en'||typeof en!=='string')return en??ru;
 const n=index.get(en);
 return n===undefined?en:(translations[lang]?.[n]??en);
}
export function localizePair(value,lang){
 return Array.isArray(value)?localizeText(value[1],value[0],lang):undefined;
}
export function localizedFields(value,lang){
 if(!value)return undefined;
 if(Array.isArray(value.en))return value.en.map((en,i)=>localizeText(en,value.ru?.[i],lang));
 return localizeText(value.en,value.ru,lang);
}
export function localizedNarration(lang){
 if(lang==='ru'||lang==='en')return narration[lang];
 return narration.en.map((part,i)=>({...part,text:localizeText(part.text,narration.ru[i]?.text,lang)}));
}
