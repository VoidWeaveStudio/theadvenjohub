import {NextResponse,type NextRequest} from 'next/server';
import {getBetaConfig,betaCookieName,requireBetaAccess} from '@/features/tanjo-rpg/server/beta-access.mjs';
import {createGateway} from '@/features/beyond-the-veil/server/gateway.mjs';
import {requireAuth,verifyCSRF} from '@/core/auth/lib/auth';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const gateway=createGateway({gate:requireBetaAccess,auth:async(req:NextRequest,mutation:boolean)=>{if(mutation&&!verifyCSRF(req))return null;const result=await requireAuth(req);return result instanceof NextResponse?null:result.user;},gateCredential:(req:NextRequest)=>{const config=getBetaConfig();return config?req.cookies.get(betaCookieName(config))?.value:null;}});
type Context={params:Promise<{path:string[]}>};
export async function GET(req:NextRequest,ctx:Context){return gateway(req,(await ctx.params).path);}
export async function POST(req:NextRequest,ctx:Context){return gateway(req,(await ctx.params).path);}
