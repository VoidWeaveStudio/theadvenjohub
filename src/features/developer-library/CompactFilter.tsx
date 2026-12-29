"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
export type CompactOption={value:string;label:string;count?:string;group?:string;keywords?:string};
const normalized=(s:string)=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLocaleLowerCase().trim();
export default function CompactFilter({name,label,value,options,onChange,searchLabel,emptyLabel,selectedValues,triggerLabel}:{name:string;label:string;value:string;options:CompactOption[];onChange:(value:string)=>void;searchLabel:string;emptyLabel:string;selectedValues?:readonly string[];triggerLabel?:string}){
 const id=useId(),root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),search=useRef<HTMLInputElement>(null);
 const [open,setOpen]=useState(false),[query,setQuery]=useState(""),[active,setActive]=useState(0);
 const visible=options.filter(option=>normalized([option.label,option.group??"",option.keywords??"",option.value].join(" ")).includes(normalized(query)));
 const chosen=options.find(o=>o.value===value);
 const selected=(v:string)=>selectedValues?selectedValues.includes(v):v===value;
 const close=(restore=false)=>{setOpen(false);setQuery("");if(restore)trigger.current?.focus({preventScroll:true})};
 const choose=(v:string)=>{onChange(v);close(true)};
 useEffect(()=>{if(!open)return;search.current?.focus({preventScroll:true});const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))close()};document.addEventListener("pointerdown",outside);return()=>document.removeEventListener("pointerdown",outside)},[open]);
 useEffect(()=>{if(open&&visible.length){const el=document.getElementById(id+"-"+Math.min(active,visible.length-1));el?.scrollIntoView({block:"nearest",inline:"nearest"})}},[active,open,visible.length,id]);
 const key=(e:KeyboardEvent)=>{
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close(true);return}
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const n=visible.length;if(n)setActive(p=>(p+(e.key==="ArrowDown"?1:n-1))%n);return}
  if(e.key==="Enter"&&visible.length){e.preventDefault();choose(visible[Math.min(active,visible.length-1)].value)}
 };
 return <div ref={root} className={"dl-field dl-compact-filter"+(open?" dl-filter-open":"")} data-compact-filter={name} data-selected-value={value} onBlur={e=>{if(open&&e.relatedTarget instanceof Node&&!root.current?.contains(e.relatedTarget))close()}}>
  <span id={id+"-label"}>{label}</span><button type="button" ref={trigger} className="dl-compact-trigger" aria-haspopup="listbox" aria-expanded={open} aria-controls={id+"-options"} aria-labelledby={id+"-label "+id+"-selected"} onClick={()=>{if(open)close();else{setOpen(true);setQuery("");setActive(Math.max(0,options.findIndex(o=>o.value===value)))}}} onKeyDown={e=>{if(!open&&(e.key==="ArrowDown"||e.key==="ArrowUp")){e.preventDefault();setOpen(true);setActive(Math.max(0,options.findIndex(o=>o.value===value)))}}}><span id={id+"-selected"}>{triggerLabel??chosen?.label??label}</span>{chosen?.count!==undefined&&<small>{chosen.count}</small>}<ChevronDown size={17}/></button>
  {open&&<div className="dl-compact-popover" data-filter-popover>
   <label className="dl-compact-search"><Search size={16}/><input ref={search} type="text" role="combobox" aria-label={searchLabel+" — "+label} aria-expanded="true" aria-controls={id+"-options"} aria-autocomplete="list" aria-activedescendant={visible.length?id+"-"+Math.min(active,visible.length-1):undefined} value={query} placeholder={searchLabel} onChange={e=>{setQuery(e.target.value);setActive(0)}} onKeyDown={key}/></label>
   <div className="dl-compact-options" role="listbox" id={id+"-options"} aria-label={label} aria-multiselectable={!!selectedValues}>
    {visible.length?visible.map((o,i)=><div className="dl-compact-option-row" key={o.value}>{o.group&&(i===0||visible[i-1].group!==o.group)&&<div className="dl-compact-group">{o.group}</div>}<button type="button" id={id+"-"+i} role="option" aria-selected={selected(o.value)} tabIndex={-1} data-filter-option={o.value} className={i===Math.min(active,visible.length-1)?"dl-compact-option active":"dl-compact-option"} onPointerMove={()=>setActive(i)} onClick={()=>choose(o.value)} onKeyDown={key}><span>{o.label}</span>{o.count!==undefined&&<small>{o.count}</small>}{selected(o.value)&&<Check size={15}/>}</button></div>):<p className="dl-muted dl-compact-empty">{emptyLabel}</p>}
   </div>
  </div>}
 </div>
}
