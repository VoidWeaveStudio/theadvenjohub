"use client";

import { useEffect, useState } from "react";
import { Alert, Badge, Empty, Field, Panel, SearchInput, Stat, formatDate, formatNumber } from "./AdminKit";

const PAGE_SIZE = 50;
type Kind = "guest" | "linked" | "wallet" | "unknown";
type Companion = { id: string; petId: number; species: string | null; name: string | null; xp: number; evolution: number; level: number };
type Account = {
    id: string; siteUserId: string | null; wallet: string | null; banned: boolean | null; kind: Kind;
    createdAt: string; walletLinkedAt: string | null; guestExpiresAt: string | null; guestSession: "valid" | "expired" | "missing" | null;
    lastSavedAt: string | null; revision: number | null; hasSave: boolean; intro: string | null; starterStage: string | null;
    summonerXp: number; summonerLevel: number | null; highestFloor: number; companions: Companion[]; companionCount?: number;
    teamSize?: number; teamIds?: string[]; shards: number; xpCores: number; cores?: Record<string, number[]>; freeSummons: number | null;
    achievementCount: number; stats: Record<string, number>;
    run: { id: string | null; kind: string | null; location: number | string | null; name: string | null; phase: string | null; wave: number } | null;
};
type List = { summary: Record<string, number>; generatedAt: string; total: number; accounts: Account[] };
type Detail = {
    account: Account;
    mail: { total: number; unread: number; claimed: number };
    recentActions: { id: string; action: string; revision: number; at: string }[];
    recentMarket: { id: string; sellerId: string; buyerId: string | null; item: string; qty: number; price: number; status: string; createdAt: string; settledAt: string | null }[];
};
const labels: Record<Kind,string> = { guest: "Guest / temporary", linked: "Guest linked to wallet", unknown: "Origin unknown", wallet: "Wallet from start" };
const endpoint = "/api/admin/the-last-summoners";
const number = formatNumber;
const display = (value: string | number | null | undefined) => value ?? "—";

async function readData<T>(params: URLSearchParams, signal: AbortSignal): Promise<T> {
    const res = await fetch(endpoint + "?" + params.toString(), { credentials: "include", cache: "no-store", signal });
    if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? "Administrator sign-in required." : res.status === 404 ? "Game profile no longer found." : res.status === 400 ? "Check the search and filters." : "Game statistics unavailable.");
    return res.json() as Promise<T>;
}

function AccountKind({ account }: { account: Account }) {
    return <Badge tone={account.kind === "guest" ? "warn" : account.kind === "linked" ? "violet" : "good"}>{labels[account.kind]}</Badge>;
}

export function AdminSummonersPanel({ refreshKey }: { refreshKey: number }) {
    const [query, setQuery] = useState("");
    const [search, setSearch] = useState("");
    const [kind, setKind] = useState("all");
    const [session, setSession] = useState("all");
    const [sort, setSort] = useState("created");
    const [dir, setDir] = useState("desc");
    const [page, setPage] = useState(0);
    const [data, setData] = useState<List | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selected, setSelected] = useState<string | null>(null);
    const [detail, setDetail] = useState<Detail | null>(null);
    const [detailError, setDetailError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        const params = new URLSearchParams({ q: search, kind, session, sort, dir, limit: String(PAGE_SIZE), offset: String(page * PAGE_SIZE) });
        setLoading(true);
        setError("");
        readData<List>(params, controller.signal)
            .then(result => { if (!controller.signal.aborted) setData(result); })
            .catch((e: Error) => { if (!controller.signal.aborted) { setData(null); setError(e.message); } })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [search, kind, session, sort, dir, page, refreshKey]);

    useEffect(() => {
        setDetail(null);
        setDetailError("");
        if (!selected) return;
        const controller = new AbortController();
        readData<Detail>(new URLSearchParams({ id: selected }), controller.signal)
            .then(result => { if (!controller.signal.aborted) setDetail(result); })
            .catch((e: Error) => { if (!controller.signal.aborted) setDetailError(e.message); });
        return () => controller.abort();
    }, [selected, refreshKey]);

    const s = data?.summary;
    return <>
        {error && <Alert>{error}</Alert>}
        {s && <Panel title="Game account statistics">
            <div className="a-grid a-grid-4">
                <Stat label="Total game identities" value={number(s.total)} hint="Separate from site user count" />
                <Stat label="Guest / temporary" value={number(s.guest)} hint={number(s.guest_valid) + " valid sessions · " + number(s.guest_expired) + " expired / missing"} tone="warn" />
                <Stat label="Linked guest identities" value={number(s.linked)} hint={number(s.linked_24h) + " linked in last 24h"} tone="violet" />
                <Stat label="Origin unknown" value={number(s.unknown)} />
                <Stat label="Wallet from start" value={number(s.wallet)} tone="good" />
                <Stat label="Created in last 24h" value={number(s.new_24h)} />
                <Stat label="Profiles with saves" value={number(s.saved)} hint={number(s.saved_24h) + " saved in last 24h"} />
                <Stat label="Companions" value={number(s.companions)} />
                <Stat label="Completed dungeons" value={number(s.completed)} hint={number(s.wins) + " wins · " + number(s.losses) + " losses"} />
            </div>
            <p className="a-dim">Account types are persisted provenance; a guest session being valid does not mean the player is online. Updated {formatDate(data?.generatedAt)}.</p>
        </Panel>}
        <Panel title="The Last Summoners — accounts">
            <form className="a-row" onSubmit={e => { e.preventDefault(); setPage(0); setSearch(query.trim()); }} style={{ flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                <SearchInput value={query} onChange={setQuery} placeholder="Exact game ID / site user ID / wallet" />
                <button type="submit" className="a-btn">Search</button>
                <button type="button" className="a-btn a-btn-ghost" onClick={() => { setQuery(""); setSearch(""); setPage(0); }}>Clear</button>
                <Field label="Account type"><select value={kind} onChange={e=> {setKind(e.target.value); setPage(0);}}>
                    <option value="all">All accounts</option><option value="guest">Guest / temporary</option><option value="linked">Linked guest</option><option value="unknown">Origin unknown</option><option value="wallet">Wallet from start</option>
                </select></Field>
                <Field label="Guest session"><select value={session} onChange={e=> {setSession(e.target.value); setPage(0);}}>
                    <option value="all">Any session</option><option value="valid">Valid guest session</option><option value="expired">Expired / missing guest session</option>
                </select></Field>
                <Field label="Sort by"><select value={sort} onChange={e=> {setSort(e.target.value); setPage(0);}}>
                    <option value="created">Created</option><option value="saved">Last saved</option><option value="linked">Wallet attached</option><option value="id">Game ID</option>
                </select></Field>
                <Field label="Order"><select value={dir} onChange={e=> {setDir(e.target.value); setPage(0);}}><option value="desc">Newest / descending</option><option value="asc">Oldest / ascending</option></select></Field>
            </form>
            {loading && <p className="a-dim" role="status">Loading accounts…</p>}
            {!loading && data && !data.accounts.length ? <Empty>No accounts match.</Empty> : data && <div className="a-table-wrap"><table className="a-table">
                <thead><tr><th>Game / site identity</th><th>Type / session</th><th>Created / wallet attached</th><th>Last game save / revision</th><th>Level / companions</th><th>Shards / clears</th><th>Details</th></tr></thead>
                <tbody>{data.accounts.map(account => <tr key={account.id}>
                    <td><div className="a-mono">{account.id}</div><div className="a-mono a-dim">{account.siteUserId ?? "No linked site user"}</div><div className="a-mono" style={{ overflowWrap:"anywhere" }}>{account.wallet ?? "—"}</div>{account.banned && <Badge tone="bad">Site banned</Badge>}</td>
                    <td><AccountKind account={account}/>{account.guestSession && <div className="a-dim">{account.guestSession} · {formatDate(account.guestExpiresAt)}</div>}</td>
                    <td>{formatDate(account.createdAt)}<div className="a-dim">{formatDate(account.walletLinkedAt)}</div></td>
                    <td>{formatDate(account.lastSavedAt)}<div className="a-dim">Revision {display(account.revision)}</div></td>
                    <td>Lv {display(account.summonerLevel)} · {number(account.companionCount)}<div className="a-dim">Floor {number(account.highestFloor)} · {display(account.starterStage ?? account.intro)}</div></td>
                    <td>{number(account.shards)} / {number(account.stats.totalCompleted)}<div className="a-dim">{number(account.stats.wins)} W / {number(account.stats.losses)} L</div></td>
                    <td><button type="button" className="a-btn" onClick={()=>setSelected(account.id)}>Inspect</button></td>
                </tr>)}</tbody>
            </table></div>}
            {data && <div className="a-row" style={{ marginTop:10, flexWrap:"wrap" }}>
                <span className="a-dim">{number(data.total)} matching · page {page+1}</span>
                <button type="button" className="a-btn" disabled={page===0||loading} onClick={()=>setPage(v=>Math.max(0,v-1))}>Previous</button>
                <button type="button" className="a-btn" disabled={(page+1)*PAGE_SIZE>=data.total||(page+1)*PAGE_SIZE>10000||loading} onClick={()=>setPage(v=>v+1)}>Next</button>
            </div>}
        </Panel>
        {selected && <Panel title={"Game profile · "+selected} actions={<button type="button" className="a-btn" onClick={()=>setSelected(null)}>Close details</button>}>
            {detailError && <Alert>{detailError}</Alert>}
            {!detail && !detailError && <p role="status">Loading profile…</p>}
            {detail && <SummonersDetail data={detail}/>}
        </Panel>}
    </>;
}

function SummonersDetail({data}:{data:Detail}) {
    const a=data.account;
    return <>
        <div className="a-row" style={{flexWrap:"wrap"}}><AccountKind account={a}/>{a.banned&& <Badge tone="bad">Site banned</Badge>}<span className="a-dim">Read-only game profile</span></div>
        <div className="a-grid a-grid-2" style={{margin:"12px 0"}}>
            <Field label="Game ID"><span className="a-mono">{a.id}</span></Field>
            <Field label="Site user ID"><span className="a-mono">{a.siteUserId??"—"}</span></Field>
            <Field label="Public wallet address"><span className="a-mono" style={{overflowWrap:"anywhere"}}>{a.wallet??"—"}</span></Field>
            <Field label="Guest session">{display(a.guestSession)} · {formatDate(a.guestExpiresAt)}</Field>
            <Field label="Created / wallet attached">{formatDate(a.createdAt)} / {formatDate(a.walletLinkedAt)}</Field>
            <Field label="Last game save / revision">{formatDate(a.lastSavedAt)} / {display(a.revision)}</Field>
            <Field label="Summoner level / XP">{display(a.summonerLevel)} / {number(a.summonerXp)}</Field>
            <Field label="Story / tutorial / dungeon">{display(a.intro)} / {display(a.starterStage)} / floor {number(a.highestFloor)}</Field>
            <Field label="Shards / XP cores / free summons">{number(a.shards)} / {number(a.xpCores)} / {display(a.freeSummons)}</Field>
            <Field label="Mail / unread / claimed">{number(data.mail.total)} / {number(data.mail.unread)} / {number(data.mail.claimed)}</Field>
            <Field label="Achievements">{number(a.achievementCount)}</Field>
            <Field label="Last recorded dungeon">{a.run ? [a.run.name,a.run.kind,a.run.phase,"wave "+a.run.wave].filter(Boolean).join(" · ") : "—"}</Field>
        </div>
        <div className="a-grid a-grid-4">{Object.entries(a.stats).map(([key,value])=><Stat key={key} label={key.replace(/([a-z])([A-Z])/g,"$1 $2")} value={number(value)}/>)}</div>
        <h3>Core inventory — common / rare / epic / legendary</h3>
        <div className="a-grid a-grid-4">{Object.entries(a.cores??{}).map(([element,qty])=><Field key={element} label={element}>{qty.map(v=>number(v)).join(" / ")}</Field>)}</div>
        <h3>Companions ({a.companions.length})</h3>
        {!a.companions.length ? <Empty>No summoned companions yet.</Empty> : <div className="a-table-wrap"><table className="a-table"><thead><tr><th>ID</th><th>Species / name</th><th>Level</th><th>XP</th><th>Evolution</th><th>Team</th></tr></thead><tbody>{a.companions.map((c,i)=><tr key={c.id??i}><td className="a-mono">{display(c.id)}</td><td>{c.species??c.petId} / {display(c.name)}</td><td>{number(c.level)}</td><td>{number(c.xp)}</td><td>{number(c.evolution)}</td><td>{a.teamIds?.includes(c.id)?"Active":"Reserve"}</td></tr>)}</tbody></table></div>}
        <h3>Most recent committed actions — up to 50</h3>
        {!data.recentActions.length ? <Empty>No committed actions.</Empty> : <div className="a-table-wrap"><table className="a-table"><thead><tr><th>Time</th><th>Action</th><th>Revision</th><th>Operation ID</th></tr></thead><tbody>{data.recentActions.map(op=><tr key={op.id}><td>{formatDate(op.at)}</td><td>{op.action}</td><td>{number(op.revision)}</td><td className="a-mono">{op.id}</td></tr>)}</tbody></table></div>}
        <h3>Most recent marketplace items — up to 30</h3>
        {!data.recentMarket.length ? <Empty>No market records.</Empty> : <div className="a-table-wrap"><table className="a-table"><thead><tr><th>Item / quantity / price</th><th>Status</th><th>Seller / buyer game IDs</th><th>Created / settled</th></tr></thead><tbody>{data.recentMarket.map(item=><tr key={item.id}><td>{item.item} · {number(item.qty)} · {number(item.price)} shards</td><td>{item.status}</td><td className="a-mono">{item.sellerId}<div>{display(item.buyerId)}</div></td><td>{formatDate(item.createdAt)}<div>{formatDate(item.settledAt)}</div></td></tr>)}</tbody></table></div>}
    </>;
}
