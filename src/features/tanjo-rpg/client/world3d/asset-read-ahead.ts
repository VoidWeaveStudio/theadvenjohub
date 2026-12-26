export class AssetReadAhead{
 private readonly pending=new Map<string,Promise<ArrayBuffer>>();
 constructor(private readonly load:(url:string)=>Promise<ArrayBuffer>,private readonly max=2){}
 start(url:string){if(this.pending.has(url)||this.pending.size>=this.max)return false;const p=Promise.resolve().then(()=>this.load(url));this.pending.set(url,p);void p.catch(()=>{if(this.pending.get(url)===p)this.pending.delete(url)});return true}
 take(url:string){const p=this.pending.get(url);if(p){this.pending.delete(url);return p}return this.load(url)}
 clear(){this.pending.clear()}
}
export type ReadAheadConnection={saveData?:boolean;effectiveType?:string};
export function readAheadAllowed(connection?:ReadAheadConnection){return !connection?.saveData&&!['slow-2g','2g'].includes(connection?.effectiveType??'')}
