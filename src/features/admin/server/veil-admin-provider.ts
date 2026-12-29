import "server-only";
export type VeilAdminProvider = {
 read:()=>Promise<unknown>;
 adjust?:(validatedEnvelope:Record<string,unknown>,actorId:string)=>Promise<unknown>
};
export function getVeilAdminProvider(): VeilAdminProvider|null { return null; }

