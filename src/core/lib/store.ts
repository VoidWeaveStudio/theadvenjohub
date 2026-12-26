import { database } from "@/features/tanjo-pets/server/database.mjs";
export type Query = (text:string,params?:unknown[])=>Promise<Record<string,any>[]>;
export const store = database as {
 read<T>(fn:(q:Query)=>Promise<T>):Promise<T>;
 write<T>(fn:(q:Query)=>Promise<T>):Promise<T>;
};
