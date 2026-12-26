import { cookies } from 'next/headers';
import { getBetaConfig,betaCookieName,verifyBetaToken } from './server/beta-access.mjs';
import { RpgGate } from './RpgGate';
import { RpgPasswordGate } from './RpgPasswordGate';
export async function RpgAccessPage(){
 const config=getBetaConfig();
 if(!config)return <RpgPasswordGate available={false}/>;
 const jar=await cookies();
 if(!verifyBetaToken(jar.get(betaCookieName(config))?.value,config))return <RpgPasswordGate available/>;
 return <RpgGate/>;
}
