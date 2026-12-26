import postgres from 'postgres';
import { GameError } from './protocol.mjs';
let client;
function connection(){
 if(client)return client;
 const url=process.env.DATABASE_URL;
 if(!url)throw new GameError('unavailable',503);
 const host=new URL(url).hostname,local=process.env.NODE_ENV!=='production'&&['localhost','127.0.0.1','[::1]'].includes(host);
 client=postgres(url,{ssl:local?false:'verify-full',max:2,prepare:false,connect_timeout:5,idle_timeout:15,max_lifetime:60*8});
 return client;
}
function adapter(tx){return async(text,values=[])=>Array.from(await tx.unsafe(text,values));}
export const database={
 read:fn=>connection().begin(async tx=>{await tx.unsafe("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY");await tx.unsafe("SET LOCAL statement_timeout = '5000ms'");return fn(adapter(tx));}),
 write:fn=>connection().begin(async tx=>{await tx.unsafe("SET LOCAL lock_timeout = '2500ms'");await tx.unsafe("SET LOCAL statement_timeout = '7000ms'");return fn(adapter(tx));})
};
