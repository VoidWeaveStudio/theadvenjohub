'use client';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/core/auth/AuthProvider';
import { LoginButton } from '@/core/auth/components/LoginButton';
import { useLanguage } from '@/core/i18n/LanguageContext';
import { RpgClient } from './client/RpgClient';
import { rpgText } from './client/rpg-i18n.mjs';
import { GAME_TITLE } from './shared/branding.mjs';
export function RpgGate(){
 const router=useRouter(),{language,t:translate}=useLanguage(),{isAuthorized,isLoading,walletMismatch,userWallet,logout}=useAuth(),t=(rpgText as Record<string,Record<string,string>>)[language]??(rpgText as Record<string,Record<string,string>>).en;
 if(isLoading||walletMismatch)return <section className="holiday-panel mx-auto max-w-2xl rounded-3xl p-8 text-center"><img src="/tanjo-pets-assets/characters/05-Selene.webp" width={160} height={160} alt="" className="mx-auto object-contain"/><h1 className="text-3xl font-bold">{GAME_TITLE}</h1><p>{isLoading?t.loading:t.loginNeeded}</p>{!isLoading&&<LoginButton className="holiday-primary mx-auto"/>}<button className="holiday-primary" onClick={()=>router.push('/')}>{t.exit}</button></section>;
 return <RpgClient key={isAuthorized&&userWallet?'wallet:'+userWallet:'guest'} walletLink={isAuthorized?<button type="button" className="holiday-primary mx-auto" onClick={()=>void logout()}>{translate("header.logout")}</button>:<LoginButton className="holiday-primary mx-auto"/>} onExit={()=>router.push('/')}/>;
}
