import { applyFrame, LIVE_OFFLINE_MS, MAX_FRAME, SBS_PUBLIC_HOST, SBS_PUBLIC_ORIGIN, SOCKET_PATH } from './live-frame.mjs';

export function startArenaStream(url,onUpdate){
 let socket,timer,first,retries=0,active=false,closed=false,liveSince=0,received=0,prior=null;
 const enabled=typeof WebSocket==='function'&&
  url==='wss://'+SBS_PUBLIC_HOST+SOCKET_PATH&&window.location.origin===SBS_PUBLIC_ORIGIN;
 function release(){
  clearTimeout(timer);clearTimeout(first);
  const ws=socket;socket=undefined;prior=null;liveSince=0;received=0;
  if(ws){ws.onopen=ws.onmessage=ws.onerror=ws.onclose=null;try{ws.close(1000)}catch{}}
 }
 function later(){
  release();
  if(!closed&&active&&enabled)timer=setTimeout(connect,Math.min(120_000,4000*2**Math.min(5,retries++))+Math.random()*3000);
 }
 function connect(){
  if(!enabled||closed||!active||socket)return;
  let ws;
  try{ws=new WebSocket(url)}catch{later();return;}
  socket=ws;
  first=setTimeout(()=>{if(socket===ws&&ws.readyState===WebSocket.CONNECTING)later()},12_000);
  ws.onopen=()=>{if(socket===ws){clearTimeout(first);liveSince=Date.now()}};
  ws.onclose=ws.onerror=()=>{if(socket===ws)later()};
  ws.onmessage=e=>{
   if(socket!==ws)return;
   try {
    if(typeof e.data!=='string'||e.data.length>MAX_FRAME)throw Error('invalid_frame');
    const frame=JSON.parse(e.data),next=applyFrame(prior,frame);
    if(next.asOf>Date.now()+5000||
       (prior&&(next.asOf<=prior.asOf||
        next.round.start<prior.round.start||
        (prior.final&&next.round.start===prior.round.start)))||
       (!next.final&&Date.now()-next.asOf>=7*86_400_000))throw Error('invalid_order');
    prior=next;received=Date.now();retries=0;onUpdate(next);
   }catch{later();}
  };
 }
 return {
  active(yes){if(active===yes)return;active=yes;if(yes)connect();else release();},
  fresh(){return !!socket&&socket.readyState===WebSocket.OPEN&&
   (prior?.final||received>0&&Date.now()-prior.asOf<LIVE_OFFLINE_MS||!received&&Date.now()-liveSince<12_000);},
  dispose(){closed=true;release();},
 };
}
