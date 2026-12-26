'use client';
import { useRouter } from 'next/navigation';
import { useState,type FormEvent } from 'react';
import { LockKeyhole } from 'lucide-react';
import { useLanguage } from '@/core/i18n/LanguageContext';
import {GAME_TITLE} from './shared/branding.mjs';

const messages:Record<string,readonly string[]>={
 en:['Private preview','Enter the game access password. You can play as a guest and connect a wallet later to preserve your progress on other devices.','Password','Enter game','Incorrect password.','Too many attempts. Try again in a few minutes.','Game temporarily unavailable.','Back to store','Checking…'],
 ru:['Закрытое тестирование','Введите пароль для доступа к игре. Можно играть гостем и позже привязать кошелёк, чтобы сохранять прогресс на других устройствах.','Пароль','Войти в игру','Неверный пароль.','Слишком много попыток. Попробуйте через несколько минут.','Игра временно недоступна.','Вернуться в магазин','Проверка…'],
 be:['Закрытае тэсціраванне','Увядзіце пароль доступу да гульні. Можна гуляць госцем і пазней прывязаць кашалёк для іншых прылад.','Пароль','Увайсці ў гульню','Няправільны пароль.','Зашмат спроб. Паспрабуйце праз некалькі хвілін.','Гульня часова недаступная.','Вярнуцца ў краму','Праверка…'],
 es:['Prueba privada','Introduce la contraseña del juego. Puedes jugar como invitado y conectar una cartera más tarde para guardar tu progreso en otros dispositivos.','Contraseña','Entrar al juego','Contraseña incorrecta.','Demasiados intentos. Vuelve a intentarlo en unos minutos.','Juego temporalmente no disponible.','Volver a la tienda','Comprobando…'],
 it:['Anteprima privata','Inserisci la password del gioco. Puoi giocare come ospite e collegare un portafoglio in seguito per salvare i progressi su altri dispositivi.','Password','Entra nel gioco','Password errata.','Troppi tentativi. Riprova tra qualche minuto.','Gioco temporaneamente non disponibile.','Torna al negozio','Verifica…'],
 zh:['封闭测试','请输入游戏访问密码。您可以先以游客身份游玩，之后连接钱包以在其他设备上保存进度。','密码','进入游戏','密码错误。','尝试次数过多，请几分钟后重试。','游戏暂时无法使用。','返回商店','验证中…'],
 'zh-tw':['封閉測試','請輸入遊戲存取密碼。您可以先以訪客身分遊玩，之後連接錢包以在其他裝置上保留進度。','密碼','進入遊戲','密碼錯誤。','嘗試次數過多，請幾分鐘後重試。','遊戲暫時無法使用。','返回商店','驗證中…'],
 ja:['クローズドテスト','ゲームのアクセスパスワードを入力してください。ゲストで遊び、後からウォレットを連携して他の端末でも進行状況を保存できます。','パスワード','ゲームに入る','パスワードが違います。','試行回数が多すぎます。数分後にお試しください。','ゲームは一時的に利用できません。','ストアに戻る','確認中…'],
 ko:['비공개 테스트','게임 접속 비밀번호를 입력하세요. 게스트로 플레이하고 나중에 지갑을 연결하여 다른 기기에서도 진행 상황을 저장할 수 있습니다.','비밀번호','게임 입장','비밀번호가 틀렸습니다.','시도 횟수가 너무 많습니다. 몇 분 후 다시 시도하세요.','게임을 일시적으로 이용할 수 없습니다.','상점으로 돌아가기','확인 중…'],
 vi:['Thử nghiệm riêng tư','Nhập mật khẩu trò chơi. Bạn có thể chơi với tư cách khách và kết nối ví sau để lưu tiến độ trên thiết bị khác.','Mật khẩu','Vào trò chơi','Mật khẩu không đúng.','Quá nhiều lần thử. Hãy thử lại sau vài phút.','Trò chơi tạm thời không khả dụng.','Quay về cửa hàng','Đang kiểm tra…'],
 id:['Uji coba tertutup','Masukkan kata sandi game. Anda bisa bermain sebagai tamu dan menghubungkan dompet nanti untuk menyimpan progres di perangkat lain.','Kata sandi','Masuk ke game','Kata sandi salah.','Terlalu banyak percobaan. Coba lagi dalam beberapa menit.','Game sementara tidak tersedia.','Kembali ke toko','Memeriksa…'],
 fil:['Pribadong pagsubok','Ilagay ang password ng laro. Maaari kang maglaro bilang bisita at ikonekta ang wallet sa ibang pagkakataon para mapanatili ang progreso sa ibang device.','Password','Pumasok sa laro','Maling password.','Sobra ang mga pagtatangka. Subukan muli pagkalipas ng ilang minuto.','Pansamantalang hindi available ang laro.','Bumalik sa tindahan','Sinusuri…']
};
export function RpgPasswordGate({available}:{available:boolean}){
 const router=useRouter(),{language}=useLanguage(),t=messages[language]??messages.en;
 const [password,setPassword]=useState(''),[error,setError]=useState<4|5|6|null>(null),[busy,setBusy]=useState(false);
 async function submit(e:FormEvent){e.preventDefault();if(busy||!available||!password)return;setBusy(true);setError(null);
 try{const res=await fetch('/api/the-last-summoners/access',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});const v=await res.json().catch(()=>null);
 setPassword('');if(res.ok&&v?.ok===true){window.location.reload();return;}setError(res.status===429?5:v?.error==='wrong_password'?4:6);}catch{setError(6);}finally{setBusy(false);}}
 return <section className="holiday-panel mx-auto mt-8 max-w-md rounded-3xl p-6 text-center sm:p-8"><LockKeyhole className="mx-auto mb-4 h-12 w-12" aria-hidden="true"/><h1 className="text-3xl font-bold">{GAME_TITLE}</h1><h2 className="mt-3 text-lg font-semibold">{t[0]}</h2>{available?<form onSubmit={submit} className="mt-4 flex flex-col gap-4"><p>{t[1]}</p><label htmlFor="tanjo-beta-password" className="text-left">{t[2]}</label><input id="tanjo-beta-password" type="password" name="password" autoComplete="current-password" autoCapitalize="none" spellCheck={false} value={password} onChange={e=>setPassword(e.target.value)} minLength={1} maxLength={128} required disabled={busy} className="w-full rounded-xl border border-current bg-transparent p-3"/><button type="submit" className="holiday-primary rounded-xl p-3" disabled={busy||!password}>{busy?t[8]:t[3]}</button><p role="alert" aria-live="polite">{error===null?'':t[error]}</p></form>:<p role="status" className="mt-4">{t[6]}</p>}<button type="button" className="holiday-primary mt-4 rounded-xl p-3" onClick={()=>router.push('/')}>{t[7]}</button></section>;
}
