import {cookies,headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {getBetaConfig,betaCookieName,verifyBetaToken} from '@/features/tanjo-rpg/server/beta-access.mjs';
import {validLocale} from '@/features/beyond-the-veil/runtime/ui-i18n.mjs';
import {BtvAccessGate} from '@/features/beyond-the-veil/BtvAccessGate';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const metadata={title:'Beyond the Veil',robots:{index:false,follow:false}};
export default async function BeyondTheVeilPage({searchParams}:{searchParams:Promise<{lang?:string}>}){
 const config=getBetaConfig();
 if(!config)return <BtvAccessGate available={false}/>;
 if(!verifyBetaToken((await cookies()).get(betaCookieName(config))?.value,config))return <BtvAccessGate available/>;
 const lang=validLocale((await searchParams).lang||(await headers()).get('x-language'));
 redirect('/api/beyond-the-veil/play?lang='+lang);
}
