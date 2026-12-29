"use client";
import {useState} from "react";
import {Badge,Panel} from "./AdminKit";
import {AdminBtvPanel} from "./AdminBtvPanel";
import {AdminSummonersPanel} from "./AdminSummonersPanel";
import "./game-analytics.css";
export function AdminGamesPanel({refreshKey}:{refreshKey:number}){
 const [game,setGame]=useState<"beyond-the-veil"|"the-last-summoners">("beyond-the-veil");
 return <div className="ga-root">
  <Panel title="Games" actions={<Badge tone="info">Administrator only</Badge>}>
   <div className="ga-games">
    <button className="a-btn" data-active={game==="beyond-the-veil"} onClick={()=>setGame("beyond-the-veil")}>Beyond the Veil</button>
    <button className="a-btn" data-active={game==="the-last-summoners"} onClick={()=>setGame("the-last-summoners")}>The Last Summoners</button>
   </div>
  </Panel>
  {game==="beyond-the-veil"?<AdminBtvPanel refreshKey={refreshKey}/>:<AdminSummonersPanel refreshKey={refreshKey}/>}
 </div>;
}

