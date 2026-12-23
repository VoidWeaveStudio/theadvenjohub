
export const palette=['#ff9961','#59e4ff','#bb9cff','#7df6a3']
export const sector=[[-1,-1],[1,-1],[-1,1],[1,1]]
export const homes=Array.from({length:80},(_,i)=>{
 const team=Math.floor(i/20),u=i%20, [sx,sz]=sector[team]
 return {id:i+1,team,x:sx*(4.15+(u%5)*1.36),z:sz*(3.9+Math.floor(u/5)*1.7),face:(team&1?-.52:.52)+(i%5)*.1}
})
export const teamColor=i=>palette[i]??'#b1a6c9'
export function playerState(p){
 if(!p)return 'unknownMark'
 if(p.status==='out')return 'out'
 if(p.unknown>0)return 'unknownMark'
 if(p.status==='funds_locked')return 'fundsLocked'
 return 'active'
}
