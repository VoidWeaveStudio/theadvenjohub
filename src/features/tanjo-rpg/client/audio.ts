"use client";
import {useEffect,useRef} from 'react';
export const RPG_AUDIO_ASSETS: Readonly<Record<string,Readonly<Record<string,readonly string[]>>>>=Object.freeze({});
const safe=(path:string)=>/^\/tanjo-rpg-audio\/[a-z0-9/_-]+\.(?:mp3|ogg|webm|wav)$/i.test(path);
export function useRpgAudio(locale:string,cue:string|undefined,eventSeq:number|undefined,eventKind:string|undefined,muted:boolean,volume:number){
 const players=useRef<HTMLAudioElement[]>([]),vol=useRef(volume);vol.current=volume;
 useEffect(()=>{for(const a of players.current)a.volume=volume},[volume]);
 useEffect(()=>{if(muted)return;const keys=[cue,eventKind?`sfx.${eventKind}`:undefined].filter((x):x is string=>!!x);for(const key of keys){for(const path of RPG_AUDIO_ASSETS[locale]?.[key]??[]){if(!safe(path))continue;const a=new Audio(path);a.volume=vol.current;a.preload='auto';players.current.push(a);void a.play().catch(()=>{});}}return()=>{for(const a of players.current){a.pause();a.removeAttribute('src');a.load();}players.current=[]}},[locale,cue,eventSeq,eventKind,muted]);
 return {available:Object.keys(RPG_AUDIO_ASSETS[locale]??{}).length>0};
}
