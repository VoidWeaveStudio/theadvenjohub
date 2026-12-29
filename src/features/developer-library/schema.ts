export const REPO = "https://github.com/mrdoob/three.js";
export const REVIEW_STATUSES = ["static-reviewed", "review-required", "blocked"] as const;
export const RELEASE_STATUSES = ["verified", "pending", "quarantined", "rejected"] as const;
export const CHANGE_KINDS = ["added", "modified", "removed", "replaced"] as const;
export const RENDERERS = ["WebGL", "WebGPU", "CSS2D", "CSS3D", "SVG", "WebXR", "WebAudio", "Other"] as const;
export type ReviewStatus = typeof REVIEW_STATUSES[number];
export type ReleaseStatus = typeof RELEASE_STATUSES[number];
export type ChangeKind = typeof CHANGE_KINDS[number];
export type Renderer = typeof RENDERERS[number];
export interface Evidence { kind:string; path:string; line:number|null; detail:string; classification:"review-required"|"informational" }
export interface DecoderEvidence {configured:boolean; assets:{path:string;blob:string;primitiveCount:number;extensions:string[];sourceLine:number}[]}
export interface DescriptionFacts {
  featureKey:string; techniqueTokens:string[]; sourceSymbols:string[]; technicalKeywords:string[]; ordinarySearchTerms:string[];
  semanticMethod:string|null; decoder:DecoderEvidence|null;
}
export interface Review {
  status: ReviewStatus;
  summary: string;
  findings: string[];
  reasonCodes:string[];
  evidence:Evidence[];
}
export interface CatalogItem {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  renderer: Renderer[];
  technologies:string[];
  descriptionFacts:DescriptionFacts;
  useCases: string[];
  author: string;
  attribution:string|null;
  license: string;
  updatedAt: string | null;
  sourcePath: string;
  sourceUrl: string;
  sourceBlob:string;
  previewBlob:string|null;
  previewDimensions:[number,number]|null;
  previewUrl: string | null;
  previewImageUrl: string | null;
  audit: Review;
}
export interface RepositoryStats {
  stars: number; forks: number; openIssuesAndPRs: number; subscribers: number | null;
  observedAt: string; updatedAt: string | null; pushedAt: string | null;
}
export interface AuditCoverage {
  trackedPaths:number; sourceTextFilesScreened:number; indexedExamples:number; resolvedExampleLocalModules:number;
  verifiedOfficialJpegs:number; binaryMetadataInspected:number; manifestOnlyPaths:number;
  queriedVersions:number; externalVersions:number;
  optionalInspectorCount:number;
  advisories:{name:string;version:string;advisoryIds:string[]}[];
}
export interface Source {
  repository: typeof REPO;
  officialExamples:number;
  commit: string;
  revision: string;
  scannedAt: string;
  upstreamDate: string | null;
  license: string;
  statistics: RepositoryStats | null;
  latestRelease: { tag: string; date: string | null } | null;
  analysis: string;
  coverage: AuditCoverage;
  auditScope: string;
  limitations: string;
}
export interface Catalog { schemaVersion: 1; source: Source; items: CatalogItem[] }
export interface ReleaseChange {
  kind: ChangeKind;
  path: string;
  previousPath?: string;
  description: string;
  descriptionLocalized: Record<string,string>|null;
}
export interface ReleaseEntry {
  commit: string;
  revision: string;
  upstreamDate: string | null;
  reviewedAt: string | null;
  status: ReleaseStatus;
  summary: string;
  summaryLocalized: Record<string,string>|null;
  baseline: boolean;
  changes: ReleaseChange[];
}
export interface ReleaseLedger {
  schemaVersion: 1;
  activeCommit: string;
  releases: ReleaseEntry[];
}

const record = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected a record");
  return value as Record<string, unknown>;
};
function str(value: unknown, field: string, max = 2000): string {
  if (typeof value !== "string" || !value.trim() || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) throw new Error("Invalid " + field);
  return value.trim();
}
function list(value: unknown, field: string, max = 48): string[] {
  if (!Array.isArray(value) || value.length > max) throw new Error("Invalid " + field);
  return [...new Set(value.map(v => str(v, field, 1200)))];
}
function text(value: unknown, fallback: string): string {
  return value == null ? fallback : Array.isArray(value) ? list(value, "text", 64).join(" · ") : str(value, "text", 16000);
}
function date(value: unknown, field: string, optional = false): string | null {
  if (optional && (value == null || value === "")) return null;
  const s = str(value, field, 40);
  if (!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(s) || !Number.isFinite(Date.parse(s))) throw new Error("Invalid " + field);
  return s;
}
export function validSha(value: unknown): string {
  const s = str(value, "commit", 40);
  if (!/^[a-f0-9]{40}$/.test(s)) throw new Error("Invalid pinned commit SHA");
  return s;
}
export function safeRepoPath(value: unknown): string {
  const path = str(value, "repo path", 500);
  if (!/^[\w.\-/]+$/.test(path) || path.split("/").some(s => !s || s === "." || s === "..") || path.startsWith("/")) throw new Error("Unsafe repository path");
  return path;
}
export const pinnedSourceUrl = (commit: string, path: string) => REPO + "/blob/" + validSha(commit) + "/" + safeRepoPath(path);
export const pinnedTreeUrl = (commit: string) => REPO + "/tree/" + validSha(commit);
export const pinnedCommitUrl = (commit: string) => REPO + "/commit/" + validSha(commit);
function safePreview(value: unknown, commit: string): { previewUrl: string | null; previewImageUrl: string | null } {
  const unavailable = { previewUrl: null, previewImageUrl: null };
  if (!value) return unavailable;
  if (typeof value !== "string") throw new Error("Invalid preview URL");
  const blob = REPO + "/blob/" + commit + "/";
  const raw = "https://raw.githubusercontent.com/mrdoob/three.js/" + commit + "/";
  const prefix = value.startsWith(blob) ? blob : value.startsWith(raw) ? raw : "";
  if (!prefix) return unavailable;
  const path = safeRepoPath(value.slice(prefix.length));
  if (!/^examples\/screenshots\/[a-zA-Z0-9_.-]+\.(?:png|jpg|jpeg|webp)$/i.test(path)) return unavailable;
  return { previewUrl: pinnedSourceUrl(commit, path), previewImageUrl: raw + path };
}
function slug(value: unknown, field: string): string {
  const s = str(value, field, 80).toLowerCase().trim().replace(/[\s_]+/g, "-");
  if (!/^[a-z0-9][a-z0-9+.-]*(?:-[a-z0-9+.-]+)*$/.test(s)) throw new Error("Invalid " + field);
  return s;
}
function renderers(value: unknown, id: string): Renderer[] {
  const raw = value == null ? [] : Array.isArray(value) ? value : [value];
  const normalized = raw.map(v => RENDERERS.find(r => r.toLowerCase() === str(v, "renderer", 60).toLowerCase())).filter((v):v is Renderer=>!!v);
  if (!normalized.length) {
    const detected = RENDERERS.find(r => id.toLowerCase().startsWith(r.toLowerCase() + "_"));
    normalized.push(detected ?? "Other");
  }
  return [...new Set(normalized)];
}
const SITE_LANGUAGES=["en","ru","be","es","it","zh","zh-tw","ja","ko","vi","id","fil"];
function translations(value:unknown, field:string, required:boolean):Record<string,string>|null {
  if(value==null&&!required)return null;
  const r=record(value), keys=Object.keys(r);
  if(keys.length!==SITE_LANGUAGES.length||!SITE_LANGUAGES.every(l=>typeof r[l]==="string"))throw Error("Incomplete "+field+" localization");
  return Object.fromEntries(SITE_LANGUAGES.map(l=>[l,str(r[l],field,8000)]));
}
function status<T extends readonly string[]>(value: unknown, allowed: T, field: string): T[number] {
  if (typeof value !== "string" || !allowed.includes(value)) throw new Error("Invalid " + field);
  return value as T[number];
}
function metric(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new Error("Invalid repository metric: " + field);
  return value;
}
function stats(value: unknown): RepositoryStats | null {
  if (value == null) return null;
  const s = record(value);
  return {
    stars: metric(s.stars, "stars"), forks: metric(s.forks, "forks"),
    openIssuesAndPRs: metric(s.openIssuesAndPRs, "openIssuesAndPRs"),
    subscribers: s.subscribers == null ? null : metric(s.subscribers, "subscribers"),
    observedAt: date(s.observedAt, "statistics timestamp")!,
    updatedAt: date(s.updatedAt, "repo updatedAt", true),
    pushedAt: date(s.pushedAt, "repo pushedAt", true),
  };
}
function coverage(value:unknown):AuditCoverage{
  const a=record(value), c=record(a.coverage), dep=record(a.dependencyAudit), ext=record(a.externalDependencyAudit);
  if(!Array.isArray(dep.matchedPackages)||dep.matchedPackages.length>100)throw Error("Invalid dependency findings");
  return {
    trackedPaths:metric(c.trackedPaths,"tracked paths"),sourceTextFilesScreened:metric(c.sourceTextFilesScreened,"source files"),
    indexedExamples:metric(c.indexedExamples,"indexed examples"),resolvedExampleLocalModules:metric(c.resolvedExampleLocalModules,"local modules"),
    verifiedOfficialJpegs:metric(c.verifiedOfficialJpegs,"verified screenshots"),binaryMetadataInspected:metric(c.binaryMetadataInspected,"binary metadata"),
    manifestOnlyPaths:metric(c.manifestOnlyPaths,"manifest-only paths"), queriedVersions:metric(dep.versionsQueried,"package versions"),
    externalVersions:metric(ext.versionsQueried,"external versions"),optionalInspectorCount:metric(a.optionalInspectorExtensionCount,"Inspector extension count"),
    advisories:dep.matchedPackages.map(v=>{const d=record(v);return {name:str(d.name,"advisory package",200),version:str(d.version,"advisory version",80),advisoryIds:list(d.advisoryIds,"advisory IDs",100)}})
  };
}
function decoderEvidence(value:unknown):DecoderEvidence|null{
  if(value==null)return null;
  const r=record(value);if(typeof r.dracoConfiguredInSource!=="boolean"||!Array.isArray(r.verifiedPinnedCompressedAssets)||r.verifiedPinnedCompressedAssets.length>30)throw Error("Invalid decoder evidence");
  return {configured:r.dracoConfiguredInSource,assets:r.verifiedPinnedCompressedAssets.map(v=>{const a=record(v),path=safeRepoPath(a.path),count=metric(a.compressedPrimitiveCount,"compressed primitive count"),line=metric(a.sourceLine,"decoder source line");const extensions=list(a.extensionsUsed,"asset extensions",100);if(!path.startsWith("examples/")||count<1||line<1||!extensions.includes("KHR_draco_mesh_compression"))throw Error("Invalid pinned compression proof");return {path,blob:validSha(a.blob),primitiveCount:count,extensions,sourceLine:line};})};
}
function latestRelease(value: unknown): Source["latestRelease"] {
  if (value == null) return null;
  if (typeof value === "string") return { tag: str(value, "release tag", 80), date: null };
  const r = record(value);
  return { tag: str(r.tag ?? r.tagName ?? r.tag_name, "release tag", 80), date: date(r.date ?? r.publishedAt ?? r.published_at, "release date", true) };
}
export function validateCatalog(raw: unknown): Catalog {
  const root = record(raw), source = record(root.source);
  if (root.schemaVersion !== 1 || source.repository !== REPO) throw new Error("Unknown catalog source");
  const commit = validSha(source.commit), scannedAt = date(source.scannedAt, "scan date")!;
  const result: Source = {
    repository: REPO, commit, scannedAt, officialExamples: metric(source.officialExamples,"officialExamples"),
    revision: source.revision == null ? commit.slice(0, 12) : String(source.revision).slice(0, 80),
    upstreamDate: date(source.upstreamDate, "upstream date", true),
    license: str(source.license, "source license", 120),
    statistics: stats(source.statistics), latestRelease: latestRelease(source.latestRelease),
    coverage:coverage(root.audit),
    analysis: text(source.analysis ?? source.repositoryAnalysis ?? source.activitySummary, "See the review scope and individual example findings."),
    auditScope: text(source.auditScope ?? root.auditScope, "Pinned official repository; static source review."),
    limitations: text(source.limitations ?? root.limitations, "Static review is not a security guarantee."),
  };
  if (!Array.isArray(root.items) || root.items.length > 10000 || root.items.length!==result.officialExamples || root.items.length!==result.coverage.indexedExamples) throw new Error("Invalid item array");
  const ids = new Set<string>(), paths = new Set<string>();
  const items = root.items.map(value => {
    const i = record(value), a = record(i.audit);
    const id = str(i.id, "item id", 180), sourcePath = safeRepoPath(i.sourcePath);
    if (!/^[A-Za-z0-9_.-]+$/.test(id) || !sourcePath.startsWith("examples/") || ids.has(id) || paths.has(sourcePath)) throw new Error("Duplicate or unsafe catalog item: " + id);
    ids.add(id); paths.add(sourcePath);
    const sourceUrl = pinnedSourceUrl(commit, sourcePath);
    if (i.sourceUrl !== sourceUrl || i.commit!==commit) throw new Error("Item source URL and commit must equal pinned official file path: " + id);
    const tags = list(i.tags, "tags", 64).map(v => slug(v, "tag"));
    if (!tags.length) throw new Error("Missing tags: " + id);
    const evidence:Evidence[] = a.evidence == null ? [] : (()=>{if(!Array.isArray(a.evidence)||a.evidence.length>200)throw Error("Invalid evidence");return a.evidence.map(value=>{
      const e=record(value), line=e.line==null?null:Number(e.line);
      if(line!==null&&(!Number.isSafeInteger(line)||line<1))throw Error("Invalid line");
      return {kind:slug(e.kind,"evidence kind"),path:safeRepoPath(e.path),line,detail:e.detail===""||e.detail==null?"":str(e.detail,"technical evidence",5000),classification:status(e.classification,["review-required","informational"] as const,"classification")};
    })})();
    const reasonCodes=list(a.reasonCodes,"reason codes",64);
    const review: Review = { status: status(a.status, REVIEW_STATUSES, "review status"), summary: str(a.summary, "review summary", 6000), findings:a.findings==null?[]:list(a.findings,"review finding",100),reasonCodes:reasonCodes.map(v=>slug(v,"reason code")),evidence };
    if(review.status==="static-reviewed"&&(reasonCodes.some(code=>code!=="static-screen-limited")||review.evidence.some(e=>e.classification==="review-required")||Number(a.unresolvedModuleCount??0)>0||a.disposition!=="eligible-source-link-only"))throw Error("Restricted example cannot be marked eligible: "+id);
    if(review.status==="review-required"&&(!reasonCodes.length||!review.evidence.some(e=>e.classification==="review-required")||a.disposition!=="quarantine-review-before-recommendation"))throw Error("Incomplete restricted review "+id);
    const facts=record(i.descriptionFacts);
    const descriptionFacts:DescriptionFacts={featureKey:slug(facts.featureKey??i.category,"feature key"),
      techniqueTokens:list(facts.techniqueTokens,"technique tokens",100),
      sourceSymbols:list(facts.sourceSymbols,"source symbols",100),
      technicalKeywords:list(facts.technicalKeywords,"technical keywords",100),
      ordinarySearchTerms:list(facts.ordinarySearchTerms,"search terms",100),
      semanticMethod:facts.semanticMethod==null?null:slug(facts.semanticMethod,"semantic method"),decoder:decoderEvidence(facts.decoderConfiguration)
    };
    const proposedPreview = safePreview(i.previewUrl ?? (i.previewPath ? pinnedSourceUrl(commit, safeRepoPath(i.previewPath)) : null), commit);
    const checkedPreview=i.previewStatus==="verified-upstream-jpeg"&&proposedPreview.previewUrl;
    const preview=checkedPreview?proposedPreview:{previewUrl:null,previewImageUrl:null};
    const previewBlob=checkedPreview?validSha(i.previewBlob):null;
    const previewDimensions: [number,number]|null=checkedPreview&&Array.isArray(i.previewDimensions)&&i.previewDimensions.length===2&&i.previewDimensions.every(v=>Number.isSafeInteger(v)&&v>0&&v<=3000)?[i.previewDimensions[0],i.previewDimensions[1]]:null;
    if(checkedPreview&&!previewDimensions)throw Error("Missing verified screenshot dimensions "+id);
    return {
      id, sourcePath, sourceUrl, sourceBlob:validSha(i.sourceBlob), ...preview, previewBlob, previewDimensions, audit: review,
      title: str(i.title, "title", 300),
      description: str(i.description, "description", 8000),
      category: slug(i.category, "category"), tags: [...new Set(tags)],
      renderer: renderers([...(Array.isArray(i.renderer)?i.renderer:i.renderer?[i.renderer]:[]),...(Array.isArray(i.technologies)?i.technologies:[])].filter(v=>typeof v==="string"), id),
      technologies:list(i.technologies??[],"technologies",32), descriptionFacts,
      useCases: i.useCases == null ? [] : list(i.useCases, "use case", 40),
      author: str(i.author, "author", 300),
      attribution:i.attribution==null?null:str(i.attribution,"original attribution",6000),
      license: str(i.license ?? result.license, "license", 300),
      updatedAt: date(i.updatedAt, "updatedAt", true),
    };
  });
  const statusCounts=record(record(root.audit).statusCounts);
  for(const status of REVIEW_STATUSES){if(items.filter(i=>i.audit.status===status).length!==metric(statusCounts[status]??0,"status count"))throw Error("Incorrect audit count "+status);}
  if(items.filter(i=>i.previewUrl).length!==result.coverage.verifiedOfficialJpegs)throw Error("Verified screenshot audit count mismatch");
  return { schemaVersion: 1, source: result, items };
}

export function validateReleaseLedger(raw: unknown, catalog: Catalog): ReleaseLedger {
  const root = record(raw);
  if (root.schemaVersion !== 1 || !Array.isArray(root.releases) || root.releases.length > 500) throw new Error("Invalid release ledger");
  const activeCommit = validSha(root.activeCommit);
  const seen = new Set<string>();
  const releases = root.releases.map(value => {
    const r = record(value), commit = validSha(r.commit), state = status(r.status, RELEASE_STATUSES, "release status");
    if (seen.has(commit)) throw new Error("Duplicate release commit");
    seen.add(commit);
    if (!Array.isArray(r.changes) || r.changes.length > 50000 || typeof r.baseline !== "boolean") throw new Error("Invalid release changes");
    const changes = r.changes.map(value => {
      const c = record(value), kind = status(c.kind, CHANGE_KINDS, "change kind"), path = safeRepoPath(c.path);
      const previousPath = c.previousPath == null ? undefined : safeRepoPath(c.previousPath);
      if ((kind === "replaced") !== Boolean(previousPath) || previousPath === path) throw new Error("Invalid replacement path");
      return { kind, path, previousPath, description: str(c.description, "change description", 6000), descriptionLocalized:translations(c.descriptionLocalized,"changed file description",true) };
    });
    if (r.baseline && changes.length) throw new Error("Initial baseline cannot invent historical changes");
    const reviewedAt = date(r.reviewedAt, "review date", true);
    if (state === "verified" && !reviewedAt) throw new Error("Verified release must have review date");
    return { commit, revision: str(r.revision, "revision", 80), upstreamDate: date(r.upstreamDate, "upstream date", true), reviewedAt, status: state, summary: str(r.summary, "release summary", 8000), summaryLocalized:translations(r.summaryLocalized,"release summary",!r.baseline), baseline: r.baseline, changes };
  });
  const active = releases.find(r => r.commit === activeCommit);
  if (activeCommit !== catalog.source.commit || active?.status !== "verified" || !active.reviewedAt) throw new Error("Active catalog does not have a verified matching release. Pending, quarantined and rejected versions cannot be promoted.");
  if (releases.filter(r => r.baseline).length !== 1) throw new Error("Expected one initial audit baseline");
  return { schemaVersion: 1, activeCommit, releases };
}