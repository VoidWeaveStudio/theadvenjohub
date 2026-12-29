"use client";
import {useMemo} from "react";
import {AdminGamesOverview,Transport} from "./AdminGamesOverview";
import {AdminSummonersPanel} from "./AdminSummonersPanel";
import {useAdminSignature} from "../lib/useAdminSignature";
import "./game-analytics.css";
const route="/api/admin/game-analytics";
export function AdminGamesPanel({refreshKey}:{refreshKey:number}){
 const {signedFetch}=useAdminSignature();
 const transport:Transport=useMemo(()=>({
 async read<T>(params:URLSearchParams,signal:AbortSignal):Promise<T>{const res=await fetch(route+"?"+params.toString(),{credentials:"include",cache:"no-store",signal});if(!res.ok)throw Error(res.status===401?"Administrator sign-in required.":res.status===503?"Beyond the Veil analytics provider is not connected.":res.status===404?"Player not found.":"Statistics unavailable.");return res.json()},
 async mutate(p){const res=await signedFetch(route,"game_admin_adjustment",`game:${p.game}:player:${p.playerId}`,p,"PATCH");if(!res.ok)throw Error("Adjustment failed: "+res.status)}
 }),[signedFetch]);
 return <AdminGamesOverview transport={transport} refreshKey={refreshKey} tlsPanel={<AdminSummonersPanel refreshKey={refreshKey}/>}/>;
}

