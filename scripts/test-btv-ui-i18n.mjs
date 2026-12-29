import assert from 'node:assert/strict';
import fs from 'node:fs';
import {locales,localeNames,uiWords,validLocale} from '../src/features/beyond-the-veil/runtime/ui-i18n.mjs';
const runtime=fs.readFileSync(new URL('../src/features/beyond-the-veil/runtime/app.js',import.meta.url),'utf8');
const wallet=fs.readFileSync(new URL('../src/features/beyond-the-veil/BtvWalletPanel.tsx',import.meta.url),'utf8');
const bounds=[runtime.indexOf('const copy='),runtime.indexOf('const regions=')];
assert(bounds[0]>=0&&bounds[1]>bounds[0]);
const base=new Function(runtime.slice(...bounds)+';return copy')();
const runtimeKeys=new Set([...runtime.matchAll(/\bt\(\)\.([a-zA-Z]+)\b/g)].map(x=>x[1]));
for(const k of ['care','protect','craft','scout','home','map','about','daily','collection','halfBoost','instantBoost','busyError','dailyLimitError','staleError','bondError','chapterError','durationError'])runtimeKeys.add(k);
const walletKeys=new Set([...wallet.matchAll(/\bt\('([A-Za-z_]+)'\)/g)].map(x=>x[1]));
for(const k of ['wallet_required','wallet_not_linked','link_conflict','price_unavailable','payment_pending','quote_pending','boost_unavailable','payment_disabled','user_rejected','verification_pending','paymentConfirmed','paymentReview','halfBoost','instantBoost','linked','restored','pairWaiting','pairExpired'])walletKeys.add(k);
assert.deepEqual(locales,['en','ru','be','es','it','zh','zh-tw','ja','ko','vi','id','fil']);
for(const lang of locales){
 assert(localeNames[lang]);
 assert.equal(validLocale(lang),lang);
 for(const k of runtimeKeys)assert(typeof (uiWords[lang]?.[k]??(['en','ru'].includes(lang)?base[lang][k]:undefined))==='string',lang+':runtime:'+k);
 for(const k of walletKeys)assert(typeof uiWords[lang]?.[k]==='string',lang+':wallet:'+k);
}
assert.equal(validLocale('zh-Hant'),'zh-tw');
assert.equal(validLocale('ru-RU'),'ru');
assert.equal(validLocale('be-BY'),'be');
assert(runtime.includes("const name=id=>lang==='ru'?roster[id]?.nameRu:roster[id]?.name;"));
assert(runtime.includes('state.collectionLimit'));
assert(wallet.includes("post('link/finish'"));
assert(wallet.includes("post('boost/pending'"));
assert(wallet.includes("post('wallet/link-current'"));
console.log(JSON.stringify({locales:locales.length,runtimeKeys:runtimeKeys.size,walletKeys:walletKeys.size,checks:locales.length*(runtimeKeys.size+walletKeys.size),status:'passed'}));
