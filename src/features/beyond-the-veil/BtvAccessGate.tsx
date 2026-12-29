'use client';
import Link from 'next/link';
import {useState,type FormEvent} from 'react';
import {useLanguage} from '@/core/i18n/LanguageContext';

const messages:Record<string,readonly string[]>={
 en:['Private preview','Password','Enter game','Incorrect password or access unavailable.','Back to store','Game temporarily unavailable.'],
 ru:['Закрытое тестирование','Пароль','Войти в игру','Неверный пароль или доступ недоступен.','Вернуться в магазин','Игра временно недоступна.'],
 be:['Закрытае тэсціраванне','Пароль','Увайсці ў гульню','Няправільны пароль або доступ недаступны.','Вярнуцца ў краму','Гульня часова недаступная.'],
 es:['Prueba privada','Contraseña','Entrar al juego','Contraseña incorrecta o acceso no disponible.','Volver a la tienda','Juego temporalmente no disponible.'],
 it:['Anteprima privata','Password','Entra nel gioco','Password errata o accesso non disponibile.','Torna al negozio','Gioco temporaneamente non disponibile.'],
 zh:['私人测试','密码','进入游戏','密码错误或无法访问。','返回商店','游戏暂时无法使用。'],
 'zh-tw':['私人測試','密碼','進入遊戲','密碼錯誤或無法存取。','返回商店','遊戲暫時無法使用。'],
 ja:['非公開テスト','パスワード','ゲームを開始','パスワードが違うかアクセスできません。','ストアに戻る','ゲームは一時的に利用できません。'],
 ko:['비공개 테스트','비밀번호','게임 시작','비밀번호가 잘못되었거나 접근할 수 없습니다.','스토어로 돌아가기','게임을 일시적으로 사용할 수 없습니다.'],
 vi:['Thử nghiệm riêng tư','Mật khẩu','Vào trò chơi','Mật khẩu sai hoặc không thể truy cập.','Quay về cửa hàng','Trò chơi tạm thời không khả dụng.'],
 id:['Uji coba tertutup','Kata sandi','Masuk ke game','Kata sandi salah atau akses tidak tersedia.','Kembali ke toko','Game sementara tidak tersedia.'],
 fil:['Pribadong pagsubok','Password','Pumasok sa laro','Maling password o hindi available ang access.','Bumalik sa tindahan','Pansamantalang hindi available ang laro.']
};
export function BtvAccessGate({available}:{available:boolean}){
 const {language}=useLanguage(),t=messages[language]??messages.en,[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 async function submit(e:FormEvent){e.preventDefault();if(!available||busy||!password)return;setBusy(true);setError(false);try{const r=await fetch('/api/the-last-summoners/access',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});setPassword('');if(r.ok&&(await r.json()).ok===true){window.location.reload();return;}setError(true);}catch{setError(true);}finally{setBusy(false);}}
 return <section className="holiday-panel mx-auto mt-8 max-w-md rounded-3xl p-6 text-center sm:p-8"><h1 className="text-3xl font-bold">Beyond the Veil</h1><h2 className="mt-3 text-lg font-semibold">{t[0]}</h2>{available?<form onSubmit={submit} className="mt-4 flex flex-col gap-4"><label htmlFor="btv-password" className="text-left">{t[1]}</label><input id="btv-password" type="password" autoComplete="current-password" maxLength={128} required disabled={busy} value={password} onChange={e=>setPassword(e.target.value)} className="w-full rounded-xl border border-current bg-transparent p-3"/><button type="submit" disabled={busy||!password} className="holiday-primary rounded-xl p-3">{t[2]}</button><p role="alert">{error?t[3]:''}</p></form>:<p role="status" className="mt-4">{t[5]}</p>}<Link href="/" className="holiday-primary mt-4 inline-block rounded-xl p-3">{t[4]}</Link></section>
}
