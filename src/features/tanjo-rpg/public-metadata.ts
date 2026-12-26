import type {Metadata} from 'next';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {LANGUAGES} from '@/core/i18n/types';
import {normaliseTag,resolveLanguage} from '@/core/i18n/detect';
import {productionText} from '../tanjo-pets/client/production-i18n.js';
import {GAME_ROUTE,GAME_TITLE} from './shared/branding.mjs';

export async function generateGameMetadata():Promise<Metadata>{
 const h=await headers(),locale=resolveLanguage({override:h.get('x-language'),cookie:h.get('cookie'),acceptLanguage:h.get('accept-language')});
 const description=GAME_TITLE+' | '+(productionText[locale]??productionText.en).storeDescription;
 const image='/tanjo-pets-assets/characters/05-Selene.webp';
 return {title:{absolute:GAME_TITLE},description,alternates:{canonical:GAME_ROUTE,languages:{...Object.fromEntries(LANGUAGES.map(l=>[l,GAME_ROUTE+'?lang='+l])),'x-default':GAME_ROUTE}},openGraph:{type:'website',title:GAME_TITLE,description,url:GAME_ROUTE,siteName:GAME_TITLE,images:[{url:image,alt:GAME_TITLE}]},twitter:{card:'summary',title:GAME_TITLE,description,images:[{url:image,alt:GAME_TITLE}]}};
}
type LegacyParams=Promise<Record<string,string|string[]|undefined>>;
export async function redirectLegacyGame({searchParams}:{searchParams:LegacyParams}){
 const params=await searchParams,raw=Array.isArray(params.lang)?params.lang[0]:params.lang,locale=normaliseTag(raw??'');
 redirect(locale?GAME_ROUTE+'?lang='+locale:GAME_ROUTE);
}
