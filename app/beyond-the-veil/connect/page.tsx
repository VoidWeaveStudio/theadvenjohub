import {cookies,headers} from 'next/headers';
import {getBetaConfig,betaCookieName,verifyBetaToken} from '@/features/tanjo-rpg/server/beta-access.mjs';
import {validLocale} from '@/features/beyond-the-veil/runtime/ui-i18n.mjs';
import {BtvAccessGate} from '@/features/beyond-the-veil/BtvAccessGate';
import {BtvWalletPanel} from '@/features/beyond-the-veil/BtvWalletPanel';
export const dynamic='force-dynamic';
export const metadata={title:'Beyond the Veil',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{boost?:string,lang?:string}>}){
 const config=getBetaConfig();
 if(!config||!verifyBetaToken((await cookies()).get(betaCookieName(config))?.value,config))return <BtvAccessGate available={!!config}/>;
 const params=await searchParams;
 return <BtvWalletPanel boost={params.boost==='half'||params.boost==='instant'?params.boost:null} language={validLocale(params.lang||(await headers()).get('x-language'))}/>;
}
