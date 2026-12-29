type Query = (text: string, params?: unknown[]) => Promise<Record<string, any>[]>;
import { launchUrl,artifactPath,type profileInput,type projectInput,type projectEditInput,type revisionInput,type skuInput,type moderationInput,type saveInput,type guestImportInput } from "./contract";
import type { z } from "zod";
import type { DeliveryAdapter,LaunchGrant,LaunchScope } from "./delivery-contract";
export type Actor={userId:string;wallet:string};
type Row=Record<string,any>;
export class CreatorError extends Error {constructor(public code:string,public status:number){super(code);}}
const fail=(code:string,status=400):never=>{throw new CreatorError(code,status)};
const first=async(q:Query,query:string,params:unknown[]=[])=> (await q(query,params))[0];
const iso=(v:unknown)=>v instanceof Date?v.toISOString():typeof v==="string"?v:null;
const jsonObject=(v:unknown)=>typeof v==="object"&&v!==null&&!Array.isArray(v)?v:{};
const list=(v:unknown)=>Array.isArray(v)?v:[];
const safeInt=(v:unknown)=>Number.isSafeInteger(Number(v))?Number(v):0;
export function dtoProfile(r:Row){return {id:r.id,slug:r.slug,displayName:r.display_name,githubHandle:r.github_handle,status:r.status,payoutStatus:r.payout_version>0&&r.payout_wallet?"verified":"unverified"}}
function metadata(v:Row){const m=jsonObject(v.metadata) as Row;return {license:m.license??null,licensePath:m.licensePath??null,supportedLanguages:list(m.supportedLanguages),features:list(m.features),requirements:m.requirements??null}}
export function dtoProject(r:Row){return {...metadata(r),id:r.id,slug:r.slug,title:r.title,type:r.type,repo:r.repo,description:jsonObject(r.description),accessKind:r.access_kind,donationsEnabled:r.donations_enabled===true,priceCurrency:r.price_currency??null,priceAmountAtomic:r.price_amount_atomic??null,usdCents:r.usd_cents??null,priceVersion:safeInt(r.price_version),status:r.status,publishedRevisionId:r.published_revision_id??null,updatedAt:iso(r.updated_at)}}
export function dtoRevision(r:Row){return {id:r.id,projectId:r.project_id,commitSha:r.commit_sha,status:r.status,mediaPaths:list(r.media_paths),externalServers:list(r.external_servers),createdAt:iso(r.created_at),reviewNote:r.review_note??null,evidence:{source:!!r.source_verified_at,license:!!r.license_verified_at,dependencies:!!r.dependencies_verified_at,staticReview:!!r.static_reviewed_at,runtimePolicy:!!r.runtime_policy_verified_at,artifactSha:r.artifact_sha??null,auditReportSha:r.audit_report_sha??null}}}
function dtoSku(r:Row){return {id:r.id,projectId:r.project_id,slug:r.slug,title:r.title,kind:r.kind,status:r.status,priceCurrency:r.price_currency,priceAmountAtomic:r.price_amount_atomic??null,usdCents:r.usd_cents??null,version:safeInt(r.version),quantity:safeInt(r.quantity)}}
export function dtoPublicProject(r:Row){
 const s=jsonObject(r.snapshot) as Row;
 return {license:s.license??null,licensePath:s.licensePath??null,supportedLanguages:list(s.supportedLanguages),features:list(s.features),requirements:s.requirements??null,id:r.id,slug:r.slug,title:s.title,type:s.type,repo:r.revision_repo,description:jsonObject(s.description),accessKind:s.accessKind,donationsEnabled:s.donationsEnabled===true,priceCurrency:s.priceCurrency??null,priceAmountAtomic:s.priceAmountAtomic??null,usdCents:s.usdCents??null,priceVersion:safeInt(s.priceVersion),revisionId:r.revision_id,commitSha:r.commit_sha,publisher:{slug:r.publisher_slug,displayName:r.publisher_name},mediaPaths:list(r.media_paths),updatedAt:iso(r.revision_updated_at)}
}
export async function checkActor(q:Query,actor:Actor){
 const user=await first(q,"SELECT id FROM users WHERE id=$1 AND wallet=$2 AND is_banned IS NOT TRUE",[actor.userId,actor.wallet]);
 if(!user)fail("account_unavailable",403);
}
async function ownerProfile(q:Query,actor:Actor,lock=false){
 await checkActor(q,actor);
 const r=await first(q,"SELECT * FROM creator_profiles WHERE user_id=$1"+(lock?" FOR UPDATE":""),[actor.userId]);
 if(r?.status==="blocked")fail("creator_blocked",403);
 return r;
}
async function ownerProject(q:Query,actor:Actor,id:string,lock=false){
 await checkActor(q,actor);
 const r=await first(q,"SELECT p.* FROM creator_projects p JOIN creator_profiles c ON c.id=p.creator_id WHERE p.id=$1 AND c.user_id=$2 AND c.status<>'blocked'"+(lock?" FOR UPDATE OF p":""),[id,actor.userId]);
 if(!r)fail("not_found",404);return r;
}
export async function creatorMe(q:Query,a:Actor){
 const profile=await ownerProfile(q,a);
 const projects=profile?await q("SELECT * FROM creator_projects WHERE creator_id=$1 ORDER BY updated_at DESC LIMIT 100",[profile.id]):[];
 return {profile:profile?dtoProfile(profile):null,projects:projects.map(dtoProject)};
}
export async function createProfile(q:Query,a:Actor,input:z.infer<typeof profileInput>){
 const existing=await ownerProfile(q,a,true);if(existing)fail("profile_exists",409);
 const row=await first(q,"INSERT INTO creator_profiles(user_id,slug,display_name,github_handle) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING *",[a.userId,input.slug,input.displayName,input.githubHandle]);
 if(!row)fail("profile_conflict",409);
 return {profile:dtoProfile(row)};
}
const projectArgs=(v:z.infer<typeof projectEditInput>)=>[v.title,v.type,v.repo,JSON.stringify(v.description),JSON.stringify({license:v.license??null,licensePath:v.licensePath??null,supportedLanguages:v.supportedLanguages??[],features:v.features??[],requirements:v.requirements??null}),v.accessKind,v.priceAmountAtomic,v.priceCurrency,v.usdCents,v.donationsEnabled];
export async function createProject(q:Query,a:Actor,input:z.infer<typeof projectInput>){
 const profile=await ownerProfile(q,a,true);
 if(!profile||!["pending","verified","changes_requested"].includes(profile.status))fail("creator_profile_required",403);
 const count=await first(q,"SELECT count(*)::int AS count FROM creator_projects WHERE creator_id=$1",[profile.id]);
 if(Number(count?.count)>=100)fail("project_quota",409);
 const r=await first(q,"INSERT INTO creator_projects(creator_id,slug,title,type,repo,description,metadata,access_kind,price_amount_atomic,price_currency,usd_cents,donations_enabled) VALUES($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9,$10,$11,$12) ON CONFLICT DO NOTHING RETURNING *",[profile.id,input.slug,...projectArgs(input)]);
 if(!r)fail("project_conflict",409);
 await q("INSERT INTO creator_repository_proofs(profile_id,repo) VALUES($1,$2) ON CONFLICT DO NOTHING",[profile.id,input.repo]);
 return {project:dtoProject(r)};
}
export async function projectDetail(q:Query,a:Actor,id:string){
 const p=await ownerProject(q,a,id);
 const revisions=await q("SELECT * FROM creator_revisions WHERE project_id=$1 ORDER BY created_at DESC LIMIT 100",[id]);
 const skus=await q("SELECT * FROM creator_skus WHERE project_id=$1 ORDER BY created_at DESC LIMIT 100",[id]);
 return {project:dtoProject(p),revisions:revisions.map(dtoRevision),skus:skus.map(dtoSku)};
}
export async function editProject(q:Query,a:Actor,id:string,input:z.infer<typeof projectEditInput>){
 const p=await ownerProject(q,a,id,true);

 if(p.published_revision_id||!["draft","changes_requested","rejected"].includes(p.status))fail("project_locked",409);
 const row=await first(q,"UPDATE creator_projects SET title=$2,type=$3,repo=$4,description=$5::jsonb,metadata=$6::jsonb,access_kind=$7,price_amount_atomic=$8,price_currency=$9,usd_cents=$10,donations_enabled=$11,price_version=price_version+1,status='draft',updated_at=now() WHERE id=$1 RETURNING *",[id,...projectArgs(input)]);
 await q("INSERT INTO creator_repository_proofs(profile_id,repo) VALUES($1,$2) ON CONFLICT DO NOTHING",[row.creator_id,row.repo]);
 return {project:dtoProject(row)};
}
export async function submitRevision(q:Query,a:Actor,id:string,input:z.infer<typeof revisionInput>){
 const p=await ownerProject(q,a,id,true);
 if(p.status==="blocked")fail("project_blocked",403);
 const count=await first(q,"SELECT count(*)::int AS count FROM creator_revisions WHERE project_id=$1",[id]);
 if(Number(count?.count)>=100)fail("revision_quota",409);
 const active=await first(q,"SELECT id FROM creator_revisions WHERE project_id=$1 AND status='review_required' LIMIT 1",[id]);if(active)fail("revision_already_pending",409);
 const snap=dtoProject(p);
 const row=await first(q,"INSERT INTO creator_revisions(project_id,commit_sha,repo,snapshot,media_paths,external_servers) VALUES($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb) ON CONFLICT DO NOTHING RETURNING *",[id,input.commitSha,p.repo,JSON.stringify(snap),JSON.stringify(input.mediaPaths),JSON.stringify(input.externalServers)]);
 if(!row)fail("revision_conflict",409);
 await q("INSERT INTO creator_revision_checks(revision_id,project_id,repo,commit_sha,reason) VALUES($1,$2,$3,$4,'submission') ON CONFLICT DO NOTHING",[row.id,id,p.repo,input.commitSha]);
 if(!p.published_revision_id)await q("UPDATE creator_projects SET status='review_required',updated_at=now() WHERE id=$1",[id]);
 return {revision:dtoRevision(row)};
}
export async function createSku(q:Query,a:Actor,id:string,input:z.infer<typeof skuInput>){
 const p=await ownerProject(q,a,id,true);if(p.status==="blocked")fail("project_blocked",403);
 const count=await first(q,"SELECT count(*)::int AS count FROM creator_skus WHERE project_id=$1",[id]);if(Number(count?.count)>=100)fail("sku_quota",409);
 const row=await first(q,"INSERT INTO creator_skus(project_id,slug,title,kind,price_currency,price_amount_atomic,usd_cents,quantity) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING RETURNING *",[id,input.slug,input.title,input.kind,input.priceCurrency,input.priceAmountAtomic,input.usdCents,input.quantity]);
 if(!row)fail("sku_conflict",409);return {sku:dtoSku(row)};
}
const PUBLIC_SQL="SELECT p.id,p.slug,r.id AS revision_id,r.repo AS revision_repo,r.commit_sha,r.snapshot,r.media_paths,r.updated_at AS revision_updated_at,r.artifact_key,r.artifact_sha,c.slug AS publisher_slug,c.display_name AS publisher_name FROM creator_projects p JOIN creator_profiles c ON c.id=p.creator_id JOIN creator_revisions r ON r.id=p.published_revision_id AND r.project_id=p.id WHERE p.status='published' AND c.status='verified' AND c.github_verified_at IS NOT NULL AND r.status='approved' AND r.source_verified_at IS NOT NULL AND r.license_verified_at IS NOT NULL AND r.dependencies_verified_at IS NOT NULL AND r.static_reviewed_at IS NOT NULL AND r.runtime_policy_verified_at IS NOT NULL AND r.artifact_sha IS NOT NULL AND r.artifact_key IS NOT NULL AND r.audit_report_sha IS NOT NULL";
export async function publicList(q:Query){return {projects:(await q(PUBLIC_SQL+" ORDER BY r.updated_at DESC,p.id LIMIT 100")).map(dtoPublicProject)}}
async function publicRow(q:Query,slug:string){return first(q,PUBLIC_SQL+" AND p.slug=$1",[slug]);}
export async function publicProject(q:Query,slug:string){
 const p=await publicRow(q,slug);if(!p)fail("not_found",404);
 const skus=await q("SELECT * FROM creator_skus WHERE project_id=$1 AND status='approved' ORDER BY created_at LIMIT 100",[p.id]);
 return {project:dtoPublicProject(p),skus:skus.map(dtoSku)};
}
export async function publicPublisher(q:Query,slug:string){
 const p=await first(q,"SELECT slug,display_name,github_handle FROM creator_profiles WHERE slug=$1 AND status='verified' AND github_verified_at IS NOT NULL",[slug]);if(!p)fail("not_found",404);
 return {publisher:{slug:p.slug,displayName:p.display_name,githubHandle:p.github_handle},projects:(await q(PUBLIC_SQL+" AND c.slug=$1 ORDER BY r.updated_at DESC,p.id LIMIT 100",[slug])).map(dtoPublicProject)};
}
async function assertAccess(q:Query,a:Actor|null,projectId:string,access:string){
 if(a)await checkActor(q,a);
 if(access==="free")return;
 if(!a)fail("authentication_required",401);
 const grant=await first(q,"SELECT id FROM creator_entitlements WHERE user_id=$1 AND project_id=$2 AND sku_id IS NULL AND revoked_at IS NULL",[a!.userId,projectId]);
 if(!grant)fail("entitlement_required",403);
}
export async function claimFree(q:Query,a:Actor,slug:string){
 const p=await publicRow(q,slug);if(!p)fail("not_found",404);
 const data=dtoPublicProject(p);if(data.accessKind!=="free")fail("payment_required",403);
 await checkActor(q,a);
 await q("INSERT INTO creator_entitlements(user_id,project_id,source_kind) VALUES($1,$2,'free') ON CONFLICT DO NOTHING",[a.userId,p.id]);
 return {claimed:true,projectId:p.id};
}




export async function authorizeDeliveryScope(q:Query,a:Actor|null,scope:LaunchScope):Promise<boolean>{
 if(scope.principal!==(a?.userId??null))return false;
 try{
  const r=await first(q,"SELECT p.id,r.id AS revision_id,r.commit_sha,r.artifact_sha,r.artifact_key,r.snapshot FROM creator_projects p JOIN creator_profiles c ON c.id=p.creator_id JOIN creator_revisions r ON r.project_id=p.id WHERE p.id=$1 AND r.id=$2 AND p.status='published' AND p.published_revision_id IS NOT NULL AND c.status='verified' AND c.github_verified_at IS NOT NULL AND r.status='approved' AND r.source_verified_at IS NOT NULL AND r.license_verified_at IS NOT NULL AND r.dependencies_verified_at IS NOT NULL AND r.static_reviewed_at IS NOT NULL AND r.runtime_policy_verified_at IS NOT NULL AND r.artifact_sha IS NOT NULL AND r.artifact_key IS NOT NULL AND r.audit_report_sha IS NOT NULL",[scope.projectId,scope.revisionId]);
  if(!r||r.commit_sha!==scope.commitSha||r.artifact_sha!==scope.artifactSha||r.artifact_key!==scope.artifactKey||r.artifact_key!==artifactPath(scope.projectId,scope.commitSha))return false;
  const access=(jsonObject(r.snapshot) as Row).accessKind;
  if(access!=="free"&&access!=="paid")return false;
  await assertAccess(q,a,r.id,access);
  return true;
 }catch{return false}
}
export type WorkerGate={enabled:boolean;runtimeDomain?:string;delivery?:DeliveryAdapter;sessionRef?:string};
export async function launchProject(q:Query,a:Actor|null,slug:string,gate:WorkerGate):Promise<LaunchGrant&{projectId:string;revisionId:string;artifactSha:string}>{
 const p=await publicRow(q,slug);if(!p)fail("not_found",404);
 const pub=dtoPublicProject(p);await assertAccess(q,a,p.id,pub.accessKind);


 const {delivery,sessionRef}=gate;
 if(!gate.enabled||!delivery||!sessionRef||!launchUrl(p.id,p.commit_sha,p.artifact_key,gate.runtimeDomain))return fail("runtime_unavailable",503);
 try{
  const result=await delivery.issueLaunch({projectId:p.id,revisionId:p.revision_id,commitSha:p.commit_sha,artifactSha:p.artifact_sha,artifactKey:p.artifact_key,sessionRef,principal:a?.userId??null});
  return {projectId:p.id,revisionId:p.revision_id,artifactSha:p.artifact_sha,...result};
 }catch{return fail("runtime_unavailable",503);}
}
async function saveProject(q:Query,a:Actor,id:string){
 const p=await first(q,PUBLIC_SQL+" AND p.id=$1",[id]);if(!p)fail("not_found",404);
 await assertAccess(q,a,p.id,dtoPublicProject(p).accessKind);
 return p;
}
export async function readSave(q:Query,a:Actor,id:string){
 await saveProject(q,a,id);
 const row=await first(q,"SELECT version,data,updated_at FROM creator_cloud_saves WHERE user_id=$1 AND project_id=$2",[a.userId,id]);
 return {version:row?.version??0,data:row?.data??null,updatedAt:iso(row?.updated_at)};
}
export async function writeSave(q:Query,a:Actor,id:string,input:z.infer<typeof saveInput>){
 await saveProject(q,a,id);
 const row=input.version===0?await first(q,"INSERT INTO creator_cloud_saves(user_id,project_id,version,data) VALUES($1,$2,1,$3::jsonb) ON CONFLICT DO NOTHING RETURNING version,updated_at",[a.userId,id,JSON.stringify(input.data)]):await first(q,"UPDATE creator_cloud_saves SET data=$3::jsonb,version=version+1,updated_at=now() WHERE user_id=$1 AND project_id=$2 AND version=$4 RETURNING version,updated_at",[a.userId,id,JSON.stringify(input.data),input.version]);
 if(!row)fail("save_conflict",409);
 return {version:row.version,updatedAt:iso(row.updated_at)};
}


export async function importGuestSave(q:Query,a:Actor,id:string,input:z.infer<typeof guestImportInput>){
 if(input.expectedWallet!==a.wallet)return fail("account_mismatch",409);
 await checkActor(q,a);
 const locked=await first(q,"SELECT id,published_revision_id FROM creator_projects WHERE id=$1 FOR UPDATE",[id]);
 if(!locked)return fail("not_found",404);
 const p=await saveProject(q,a,id);
 if(locked.published_revision_id!==input.revisionId||p.revision_id!==input.revisionId)return fail("revision_conflict",409);
 return writeSave(q,a,id,{version:0,data:input.data});
}
export async function adminQueue(q:Query){
 const [profiles,projects,revisions,skus]=await Promise.all([q("SELECT * FROM creator_profiles ORDER BY created_at DESC LIMIT 100"),q("SELECT * FROM creator_projects ORDER BY created_at DESC LIMIT 100"),q("SELECT * FROM creator_revisions ORDER BY created_at DESC LIMIT 100"),q("SELECT * FROM creator_skus ORDER BY created_at DESC LIMIT 100")]);
 return {profiles:profiles.map(dtoProfile),projects:projects.map(dtoProject),revisions:revisions.map(dtoRevision),skus:skus.map(dtoSku)};
}
const stateFor=(decision:string)=>decision==="request_changes"?"changes_requested":decision==="reject"?"rejected":decision==="block"?"blocked":"quarantined";
export async function moderate(q:Query,input:z.infer<typeof moderationInput>,adminWallet:string,gate:WorkerGate){
 const {targetType,id,decision,reason}=input;
 let row:Row|undefined;
 if(targetType==="profile"){
  const p=await first(q,"SELECT * FROM creator_profiles WHERE id=$1 FOR UPDATE",[id]);if(!p)fail("not_found",404);
  if(decision==="approve"&&(!gate.enabled||!p.github_verified_at))fail("worker_evidence_required",409);
  if(decision==="quarantine")fail("invalid_decision");
  row=await first(q,"UPDATE creator_profiles SET status=$2,updated_at=now() WHERE id=$1 RETURNING *",[id,decision==="approve"?"verified":stateFor(decision)]);
 }else if(targetType==="project"){
  if(decision!=="block")fail("invalid_decision");
  row=await first(q,"UPDATE creator_projects SET status='blocked',updated_at=now() WHERE id=$1 RETURNING *",[id]);if(!row)fail("not_found",404);
 }else if(targetType==="sku"){
  const sku=await first(q,"SELECT s.*,p.status AS project_status FROM creator_skus s JOIN creator_projects p ON p.id=s.project_id WHERE s.id=$1 FOR UPDATE OF s",[id]);if(!sku)fail("not_found",404);
  if(decision!=="approve"&&decision!=="block")fail("invalid_decision");
  if(decision==="approve"&&(!gate.enabled||sku.project_status!=="published"))fail("worker_evidence_required",409);
  row=await first(q,"UPDATE creator_skus SET status=$2,updated_at=now() WHERE id=$1 RETURNING *",[id,decision==="approve"?"approved":"blocked"]);
 }else{
  const r=await first(q,"SELECT r.*,p.status AS project_status,p.published_revision_id,c.status AS creator_status,c.github_verified_at,c.id AS profile_id FROM creator_revisions r JOIN creator_projects p ON p.id=r.project_id JOIN creator_profiles c ON c.id=p.creator_id WHERE r.id=$1 FOR UPDATE OF r,p,c",[id]);if(!r)fail("not_found",404);
  if(decision==="approve"){
   const proof=await first(q,"SELECT id FROM creator_repository_proofs WHERE profile_id=$1 AND repo=$2 AND verified_at IS NOT NULL",[r.profile_id,r.repo]);
   if(!gate.enabled||!proof||r.status!=="review_required"||r.creator_status!=="verified"||!r.github_verified_at||r.project_status==="blocked"||!r.source_verified_at||!r.license_verified_at||!r.dependencies_verified_at||!r.static_reviewed_at||!r.runtime_policy_verified_at||!r.artifact_sha||!r.audit_report_sha||!launchUrl(r.project_id,r.commit_sha,r.artifact_key,gate.runtimeDomain)||r.artifact_key!==artifactPath(r.project_id,r.commit_sha))fail("worker_evidence_required",409);
   row=await first(q,"UPDATE creator_revisions SET status='approved',review_note=$2,updated_at=now() WHERE id=$1 RETURNING *",[id,reason]);
   await q("UPDATE creator_projects SET status='published',published_revision_id=$2,updated_at=now() WHERE id=$1",[r.project_id,id]);
  }else{
   const next=decision==="block"||decision==="quarantine"?"quarantined":stateFor(decision);
   row=await first(q,"UPDATE creator_revisions SET status=$2,review_note=$3,updated_at=now() WHERE id=$1 RETURNING *",[id,next,reason]);
   if(r.published_revision_id===id)await q("UPDATE creator_projects SET status='blocked',updated_at=now() WHERE id=$1",[r.project_id]);
   else if(!r.published_revision_id)await q("UPDATE creator_projects SET status=$2,updated_at=now() WHERE id=$1",[r.project_id,next==="quarantined"?"blocked":next]);
  }
 }
 await q("INSERT INTO creator_moderation_events(target_type,target_id,decision,reason,actor_wallet) VALUES($1,$2,$3,$4,$5)",[targetType,id,decision,reason,adminWallet]);
 return {status:row?.status??"unknown"};
}
export async function enqueueWebhook(q:Query,event:{delivery:string;repo:string;commitSha:string}){
 const row=await first(q,"INSERT INTO creator_webhook_events(delivery,repo,commit_sha) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING delivery",[event.delivery,event.repo,event.commitSha]);
 if(!row)return {accepted:true,duplicate:true};
 await q("INSERT INTO creator_revision_checks(project_id,repo,commit_sha,reason) SELECT p.id,p.repo,$2,'webhook' FROM creator_projects p JOIN creator_profiles c ON c.id=p.creator_id JOIN creator_repository_proofs pr ON pr.profile_id=c.id AND pr.repo=p.repo WHERE p.repo=$1 AND p.status<>'blocked' AND c.status='verified' AND pr.verified_at IS NOT NULL ON CONFLICT DO NOTHING",[event.repo,event.commitSha]);
 return {accepted:true,duplicate:false};
}




export async function recordWorkerEvidence(q:Query,input:{revisionId:string;commitSha:string;repo:string;artifactSha:string;auditReportSha:string;artifactKey:string;checks:{ownership:boolean;source:boolean;license:boolean;dependencies:boolean;staticReview:boolean;runtimePolicy:boolean}},gate:WorkerGate){
 const r=await first(q,"SELECT r.*,p.creator_id,c.user_id FROM creator_revisions r JOIN creator_projects p ON p.id=r.project_id JOIN creator_profiles c ON c.id=p.creator_id WHERE r.id=$1 FOR UPDATE OF r,c",[input.revisionId]);
 if(!r||r.status!=="review_required"||!gate.enabled||r.commit_sha!==input.commitSha||r.repo!==input.repo||!Object.values(input.checks).every(v=>v===true)||Object.keys(input.checks).length!==6||!input.checks.ownership||!input.checks.source||!input.checks.license||!input.checks.dependencies||!input.checks.staticReview||!input.checks.runtimePolicy||!/^[a-f0-9]{64}$/.test(input.artifactSha)||!/^[a-f0-9]{64}$/.test(input.auditReportSha)||input.artifactKey!==artifactPath(r.project_id,r.commit_sha)||!launchUrl(r.project_id,r.commit_sha,input.artifactKey,gate.runtimeDomain))fail("worker_evidence_required",409);


 const proof=await first(q,"UPDATE creator_repository_proofs SET verified_at=now(),method='worker_verified' WHERE profile_id=$1 AND repo=$2 RETURNING id",[r.creator_id,r.repo]);
 if(!proof)fail("repository_proof_required",409);
 await q("UPDATE creator_profiles SET github_verified_at=now(),updated_at=now() WHERE id=$1 AND status<>'blocked'",[r.creator_id]);
 const row=await first(q,"UPDATE creator_revisions SET source_verified_at=now(),license_verified_at=now(),dependencies_verified_at=now(),static_reviewed_at=now(),runtime_policy_verified_at=now(),artifact_sha=$2,audit_report_sha=$3,artifact_key=$4,updated_at=now() WHERE id=$1 RETURNING *",[r.id,input.artifactSha,input.auditReportSha,input.artifactKey]);
 await q("UPDATE creator_revision_checks SET status='completed' WHERE revision_id=$1 AND status IN ('queued','reviewing')",[r.id]);
 return {revision:dtoRevision(row)};
}
export async function creatorOperationalStats(q:Query){

 const [profiles,projects,revisions,skus,checks]=await Promise.all([
  q("SELECT status,count(*)::text AS count FROM creator_profiles GROUP BY status ORDER BY status"),
  q("SELECT status,count(*)::text AS count FROM creator_projects GROUP BY status ORDER BY status"),
  q("SELECT status,count(*)::text AS count FROM creator_revisions GROUP BY status ORDER BY status"),
  q("SELECT status,count(*)::text AS count FROM creator_skus GROUP BY status ORDER BY status"),
  q("SELECT status,count(*)::text AS count FROM creator_revision_checks GROUP BY status ORDER BY status")
 ]);
 const aggregate=(rows:Row[])=>rows.map(r=>({status:String(r.status),count:String(r.count)}));
 return {profiles:aggregate(profiles),projects:aggregate(projects),revisions:aggregate(revisions),skus:aggregate(skus),checks:aggregate(checks),quotas:{projectsPerCreator:100,revisionsPerProject:100,skusPerProject:100,saveBytes:65536,mutationsPerMinute:30}};
}
export async function creatorPaymentStats(q:Query){


 const rows=await q(`WITH refunds AS (
  SELECT order_id,sum(amount_atomic) AS amount_atomic FROM creator_refund_legs GROUP BY order_id
 ), received AS (
  SELECT o.symbol,o.kind,o.state,r.order_id,r.gross_atomic,r.creator_atomic,r.fee_atomic,
   CASE WHEN r.order_id IS NOT NULL THEN COALESCE(f.amount_atomic,0) ELSE 0 END AS refunded_atomic,
   CASE WHEN o.state='settled' AND r.order_id IS NOT NULL AND o.kind IN ('game','sku') AND EXISTS (
    SELECT 1 FROM creator_entitlements e WHERE e.source_id=o.id AND e.user_id=o.buyer_user_id
     AND e.project_id=o.project_id AND e.revoked_at IS NULL
     AND ((o.kind='game' AND e.source_kind='paid' AND e.sku_id IS NULL)
      OR (o.kind='sku' AND e.source_kind='sku' AND e.sku_id=o.sku_id))
   ) THEN 1 ELSE 0 END AS grant_count
  FROM creator_payment_orders o LEFT JOIN creator_payment_receipts r ON r.order_id=o.id
   LEFT JOIN refunds f ON f.order_id=o.id
 )
 SELECT symbol,kind,state,count(*)::text AS count,count(order_id)::text AS receipt_count,
  COALESCE(sum(gross_atomic),0)::text AS gross_received_atomic,
  COALESCE(sum(CASE WHEN state='settled' THEN gross_atomic ELSE 0 END),0)::text AS gross_atomic,
  COALESCE(sum(CASE WHEN state='settled' THEN creator_atomic ELSE 0 END),0)::text AS creator_atomic,
  COALESCE(sum(CASE WHEN state='settled' THEN fee_atomic ELSE 0 END),0)::text AS fee_atomic,
  COALESCE(sum(grant_count),0)::text AS grant_count,
  COALESCE(sum(refunded_atomic),0)::text AS refunded_atomic,
  COALESCE(sum(CASE WHEN state IN ('refund_required','partially_refunded') THEN GREATEST(COALESCE(gross_atomic,0)-refunded_atomic,0) ELSE 0 END),0)::text AS refund_pending_atomic
 FROM received GROUP BY symbol,kind,state ORDER BY symbol,kind,state`);
 return {available:true,rows:rows.map(r=>({symbol:String(r.symbol),kind:String(r.kind),state:String(r.state),count:String(r.count),receiptCount:String(r.receipt_count),grossReceivedAtomic:String(r.gross_received_atomic),grossAtomic:String(r.gross_atomic),creatorAtomic:String(r.creator_atomic),feeAtomic:String(r.fee_atomic),grantCount:String(r.grant_count),refundedAtomic:String(r.refunded_atomic),refundPendingAtomic:String(r.refund_pending_atomic)}))};
}


export async function enqueuePoll(q:Query,input:{repo:string;commitSha:string},gate:WorkerGate){
 if(!gate.enabled||!/^[a-f0-9]{40}$/.test(input.commitSha)||!/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]{1,100}$/.test(input.repo)||input.repo.endsWith("/..")||input.repo.endsWith("/."))fail("worker_unavailable",503);
 await q("INSERT INTO creator_revision_checks(project_id,repo,commit_sha,reason) SELECT p.id,p.repo,$2,'poll' FROM creator_projects p JOIN creator_profiles c ON c.id=p.creator_id JOIN creator_repository_proofs pr ON pr.profile_id=c.id AND pr.repo=p.repo WHERE p.repo=$1 AND p.status<>'blocked' AND c.status='verified' AND pr.verified_at IS NOT NULL ON CONFLICT DO NOTHING",[input.repo,input.commitSha]);
 return {queued:true};
}
