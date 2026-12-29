"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import type {Language} from "@/core/i18n/types";
import {useLanguage} from "@/core/i18n/LanguageContext";
import {useAdminSignature} from "@/features/admin/lib/useAdminSignature";
import {Alert,Badge,Empty,Panel} from "@/features/admin/ui/AdminKit";

const words=["title","back","pending","published","hidden","reload","loading","empty","approve","hide","stale","failed","signHint","previous","next","signing"] as const;
type Word=typeof words[number];
type Copy=Record<Word,string>;
const copy=(values:readonly string[])=>Object.fromEntries(words.map((key,i)=>[key,values[i]])) as Copy;
const langs:Record<Language,Copy>={
 en:copy(["Developer Library review moderation","Admin dashboard","Pending","Published","Hidden","Refresh","Loading reviews","No reviews on this page","Approve text","Hide text","The review changed or can no longer be published. Refresh and check it again.","Could not complete the request; check the session or database.","Approve or hide review text only after reading it. Your admin wallet must sign the decision; the rating itself is not changed.","Previous","Next","Signing"]),
 ru:copy(["Модерация отзывов библиотеки разработчиков","Панель администратора","На проверке","Опубликованы","Скрыты","Обновить","Загрузка отзывов","На этой странице нет отзывов","Одобрить текст","Скрыть текст","Отзыв изменился или больше не допускается к публикации. Обновите и проверьте его снова.","Не удалось выполнить запрос; проверьте сессию или базу данных.","Одобряйте или скрывайте текст после прочтения. Решение подписывается кошельком администратора; сама оценка не меняется.","Назад","Далее","Подписание"]),
 be:copy(["Мадэрацыя водгукаў бібліятэкі распрацоўшчыкаў","Панэль адміністратара","На праверцы","Апублікаваны","Схаваныя","Абнавіць","Загрузка водгукаў","На гэтай старонцы няма водгукаў","Ухваліць тэкст","Схаваць тэкст","Водгук змяніўся або больш не можа быць апублікаваны. Абнавіце і праверце зноў.","Не ўдалося выканаць запыт; праверце сесію або базу даных.","Ухваляйце або хавайце тэкст пасля чытання. Рашэнне падпісваецца кашальком адміністратара; сама ацэнка не змяняецца.","Назад","Далей","Падпісанне"]),
 es:copy(["Moderación de reseñas de la biblioteca","Panel de administración","Pendientes","Publicadas","Ocultas","Actualizar","Cargando reseñas","No hay reseñas en esta página","Aprobar texto","Ocultar texto","La reseña cambió o ya no se puede publicar. Actualice y revísela de nuevo.","No se pudo completar la solicitud; compruebe la sesión o la base de datos.","Lea el texto antes de aprobarlo u ocultarlo. Su cartera de administrador debe firmar la decisión; la valoración no cambia.","Anterior","Siguiente","Firmando"]),
 it:copy(["Moderazione recensioni della libreria","Pannello amministratore","In attesa","Pubblicate","Nascoste","Aggiorna","Caricamento recensioni","Nessuna recensione in questa pagina","Approva testo","Nascondi testo","La recensione è cambiata o non può più essere pubblicata. Aggiorna e ricontrolla.","Richiesta non riuscita; verifica sessione o database.","Leggi il testo prima di approvarlo o nasconderlo. Il wallet admin firma la decisione; il voto non cambia.","Precedente","Successiva","Firma"]),
 zh:copy(["开发者库评论审核","管理面板","待审核","已发布","已隐藏","刷新","正在加载评论","此页没有评论","批准文本","隐藏文本","评论已更改或不可发布。请刷新并重新审核。","请求失败；请检查会话或数据库。","阅读后再批准或隐藏评论文本。管理员钱包须签署决定；评分不变。","上一页","下一页","正在签名"]),
 "zh-tw":copy(["開發者庫評論審核","管理面板","待審核","已發布","已隱藏","重新整理","正在載入評論","此頁沒有評論","核准文字","隱藏文字","評論已變更或不可發布。請重新整理並再次審核。","請求失敗；請檢查工作階段或資料庫。","閱讀後再核准或隱藏評論文字。管理員錢包須簽署決定；評分不變。","上一頁","下一頁","正在簽署"]),
 ja:copy(["開発者ライブラリのレビュー管理","管理ダッシュボード","保留","公開済み","非表示","更新","レビューを読み込み中","このページにレビューはありません","本文を承認","本文を非表示","レビューが更新されたか公開できません。更新して再確認してください。","処理できませんでした。セッションまたはデータベースを確認してください。","本文を読んでから承認・非表示にしてください。管理者ウォレットによる署名が必要です。評価は変更しません。","前へ","次へ","署名中"]),
 ko:copy(["개발자 라이브러리 리뷰 검토","관리자 대시보드","대기 중","게시됨","숨김","새로 고침","리뷰 로딩 중","이 페이지에는 리뷰가 없습니다","텍스트 승인","텍스트 숨기기","리뷰가 변경되었거나 게시할 수 없습니다. 새로 고침 후 다시 확인하세요.","요청 실패. 세션 또는 데이터베이스를 확인하세요.","텍스트를 읽고 승인하거나 숨기세요. 관리자 지갑 서명이 필요하며 평점 자체는 변경되지 않습니다.","이전","다음","서명 중"]),
 vi:copy(["Kiểm duyệt đánh giá thư viện nhà phát triển","Bảng quản trị","Đang chờ","Đã đăng","Đã ẩn","Làm mới","Đang tải đánh giá","Không có đánh giá trên trang này","Duyệt văn bản","Ẩn văn bản","Đánh giá đã thay đổi hoặc không thể đăng. Hãy làm mới và xem lại.","Không thể hoàn thành yêu cầu; kiểm tra phiên hoặc cơ sở dữ liệu.","Đọc rồi duyệt hoặc ẩn văn bản. Ví quản trị phải ký quyết định; điểm số không thay đổi.","Trước","Tiếp","Đang ký"]),
 id:copy(["Moderasi ulasan pustaka pengembang","Dasbor admin","Menunggu","Terbit","Tersembunyi","Muat ulang","Memuat ulasan","Tidak ada ulasan di halaman ini","Setujui teks","Sembunyikan teks","Ulasan berubah atau tak dapat diterbitkan. Muat ulang dan periksa kembali.","Gagal menyelesaikan permintaan; periksa sesi atau basis data.","Baca teks sebelum menyetujui atau menyembunyikan. Dompet admin menandatangani keputusan; rating tidak berubah.","Sebelumnya","Berikutnya","Menandatangani"]),
 fil:copy(["Moderasyon ng mga review sa developer library","Admin dashboard","Naghihintay","Nailathala","Nakatago","I-refresh","Nilo-load ang mga review","Walang review sa pahinang ito","Aprubahan ang teksto","Itago ang teksto","Nagbago ang review o hindi na maaaring ilathala. I-refresh at suriin muli.","Hindi nakumpleto ang request; suriin ang session o database.","Basahin muna ang teksto bago aprubahan o itago. Pipirma ang admin wallet sa desisyon; hindi binabago ang rating.","Nakaraan","Susunod","Pumipirma"])
};
type Status="pending"|"published"|"hidden";
type Review={id:string;itemId:string;rating:number;text:string;moderationStatus:Status;revision:number;updatedAt:string};
const PATH="/api/admin/developer-library/reviews",PAGE_SIZE=20;
export function AdminLibraryReviews(){
  const {language}=useLanguage(),t=langs[language]||langs.en;
  const {signedFetch}=useAdminSignature();
  const [status,setStatus]=useState<Status>("pending"),[rows,setRows]=useState<Review[]>([]),[loading,setLoading]=useState(true),[loaded,setLoaded]=useState(false);
  const [offset,setOffset]=useState(0),[hasMore,setHasMore]=useState(false),[refresh,setRefresh]=useState(0);
  const [error,setError]=useState<"failed"|"stale"|null>(null),[busy,setBusy]=useState<string|null>(null);
  const lock=useRef(false);
  useEffect(()=>{
    const controller=new AbortController();const params=new URLSearchParams({status,offset:String(offset),limit:String(PAGE_SIZE)});
    setLoading(true);setLoaded(false);setRows([]);setHasMore(false);
    fetch(PATH+"?"+params,{credentials:"include",cache:"no-store",signal:controller.signal})
      .then(async res=>{if(!res.ok)throw Error("Unavailable");const data=await res.json();if(!controller.signal.aborted&&Array.isArray(data.reviews)){setRows(data.reviews);setHasMore(data.hasMore===true);setLoaded(true);}else if(!controller.signal.aborted)throw Error("Invalid response");})
      .catch(()=>{if(!controller.signal.aborted)setError("failed");})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return()=>controller.abort();
  },[status,offset,refresh]);
  function change(value:Status){if(lock.current)return;setError(null);setOffset(0);setStatus(value);setRefresh(n=>n+1);}
  async function moderate(row:Review,decision:"approve"|"hide"){
    if(lock.current||!loaded)return;
    lock.current=true;setBusy(row.id);setError(null);
    try{
      const res=await signedFetch(PATH,"developer_library_review_moderate",row.id,{id:row.id,revision:row.revision,decision},"PUT");
      if(!res.ok){setError(res.status===409?"stale":"failed");if(res.status===409)setRefresh(n=>n+1);return;}
      setOffset(0);setRefresh(n=>n+1);
    }catch{setError("failed");}
    finally{lock.current=false;setBusy(null);}
  }
  return <div style={{maxWidth:1100,margin:"0 auto",display:"grid",gap:12}}>
    <Link href="/admin" className="a-btn" style={{justifySelf:"start"}}>{t.back}</Link>
    <Panel title={t.title} actions={<button type="button" className="a-btn" disabled={busy!==null||loading} onClick={()=>{setError(null);setRefresh(n=>n+1);}}>{t.reload}</button>}>
      <p className="a-hint">{t.signHint}</p>
      <div className="a-row" style={{flexWrap:"wrap",margin:"12px 0"}}>
        {(["pending","published","hidden"] as const).map(s=><button key={s} type="button" className="a-chip" data-active={status===s} aria-pressed={status===s} disabled={busy!==null} onClick={()=>change(s)}>{t[s]}</button>)}
      </div>
      {error&&<Alert tone="bad">{t[error]}</Alert>}
      {loading?<Empty>{t.loading}</Empty>:loaded&&rows.length===0?<Empty>{t.empty}</Empty>:loaded&&<div className="a-list">
        {rows.map(row=><article key={row.id} className="a-item" style={{flexDirection:"column",alignItems:"stretch",gap:8,padding:12,minWidth:0}}>
          <div className="a-row" style={{flexWrap:"wrap"}}>
            <strong style={{overflowWrap:"anywhere"}}>{row.itemId}</strong>
            <span>★ {row.rating}/5</span><span className="a-spacer"/>
            <Badge tone={row.moderationStatus==="pending"?"warn":row.moderationStatus==="published"?"good":"neutral"}>{t[row.moderationStatus]}</Badge>
          </div>
          <p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{row.text}</p>
          <div className="a-hint">{new Date(row.updatedAt).toLocaleString(language==="zh-tw"?"zh-TW":language)} · r{row.revision}</div>
          <div className="a-row" style={{flexWrap:"wrap"}}>
            {row.moderationStatus==="pending"&&<button type="button" className="a-btn a-btn-primary" disabled={busy!==null} onClick={()=>void moderate(row,"approve")}>{busy===row.id?t.signing:t.approve}</button>}
            {row.moderationStatus!=="hidden"&&<button type="button" className="a-btn" disabled={busy!==null} onClick={()=>void moderate(row,"hide")}>{busy===row.id?t.signing:t.hide}</button>}
          </div>
        </article>)}
      </div>}
      {loaded&&<div className="a-row" style={{justifyContent:"space-between",marginTop:12}}>
        <button type="button" className="a-btn" disabled={offset===0||busy!==null||loading} onClick={()=>{setError(null);setOffset(n=>Math.max(0,n-PAGE_SIZE));}}>{t.previous}</button>
        <span className="a-hint">{offset/PAGE_SIZE+1}</span>
        <button type="button" className="a-btn" disabled={!hasMore||busy!==null||loading||offset>=5000} onClick={()=>{setError(null);setOffset(n=>n+PAGE_SIZE);}}>{t.next}</button>
      </div>}
    </Panel>
  </div>;
}
