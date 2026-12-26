"use client";

import { useEffect,useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { useAuth } from "@/core/auth/AuthProvider";
import { LoginButton } from "@/core/auth/components/LoginButton";
import { useLanguage } from "@/core/i18n/LanguageContext";
import { payTnjIntent, type TnjIntentQuote } from "@/core/blockchain/payTnj";
import { mountTanjoGame } from "./client/app.js";
import { productionText } from "./client/production-i18n.js";
import { tanjoApi } from "./client-api";
import {GAME_TITLE} from "../tanjo-rpg/shared/branding.mjs";

export function TanjoPetsGame(){
  const {language}=useLanguage();
  const {isLoading,isAuthorized,userWallet,walletMismatch}=useAuth();
  const wallet=useWallet(),router=useRouter();
  const text=productionText[language];
  const host=useRef<HTMLDivElement>(null);
  const controller=useRef<ReturnType<typeof mountTanjoGame>|null>(null);
  const current=useRef({wallet,userWallet,language,router});
  current.current={wallet,userWallet,language,router};
  const canPlay=isAuthorized&&!walletMismatch;
  useEffect(()=>{
    if(!canPlay||isLoading||!host.current)return;
    const element=host.current,shadow=element.shadowRoot??element.attachShadow({mode:"open"});
    const previous=document.body.style.overflow;document.body.style.overflow="hidden";
    const control=mountTanjoGame(shadow,{
      language:current.current.language,
      api:tanjoApi,
      exit:()=>current.current.router.push("/"),
      pay:async(quote:TnjIntentQuote)=>{
        const {wallet:active,userWallet:owner}=current.current;
        if(!active.publicKey||active.publicKey.toBase58()!==owner)throw new Error("wallet_not_connected");
        return payTnjIntent(active.wallet?.adapter,active.publicKey,quote);
      }
    });
    controller.current=control;
    return()=>{control.dispose();controller.current=null;document.body.style.overflow=previous;};
  },[isLoading,canPlay,userWallet]);
  useEffect(()=>{controller.current?.setLocale(language);},[language]);
  if(isLoading||!canPlay)return (
    <section className="holiday-panel mx-auto max-w-2xl overflow-hidden rounded-3xl border border-violet-300/30 p-8 text-center sm:p-12">
      <img src="/tanjo-pets-assets/characters/05-Selene.webp" width={180} height={180} className="mx-auto mb-5 h-44 w-44 object-contain" alt="" />
      <h1 className="mb-3 text-3xl font-bold text-foreground">{GAME_TITLE}</h1>
      <p className="mb-5 text-text-secondary">{isLoading?text.loading:text.loginNeeded}</p>
      {!isLoading&&<LoginButton className="holiday-primary mx-auto" />}
      <Link href="/" className="mt-5 inline-block text-sm text-primary">{text.returnStore}</Link>
    </section>
  );
  return <div ref={host} id="tanjo-pets-host" role="application" aria-label={GAME_TITLE} style={{position:"fixed",inset:0,zIndex:100000,width:"100vw",height:"100dvh",overflow:"hidden",background:"#0b1122"}}/>;
}
