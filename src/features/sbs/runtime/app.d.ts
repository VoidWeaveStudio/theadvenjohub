type ArenaStream = {active:(yes:boolean)=>void;fresh:()=>boolean;dispose:()=>void};
type ArenaOptions = {language?:string;apiPath?:string;pollMs?:number;streamFactory?:(update:(value:any)=>void)=>ArenaStream};
export function startSbs(root:Document|ShadowRoot,options?:ArenaOptions):{setLanguage:(value:string)=>void;dispose:()=>void};
