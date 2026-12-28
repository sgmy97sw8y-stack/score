export const timerDefault=()=>({mode:'countdown',status:'idle',duration:180000,elapsed:0,startedAt:null});
export const elapsed=(t,n=Date.now())=>Math.max(0,t.elapsed+(t.status==='running'&&t.startedAt!==null?Math.max(0,n-t.startedAt):0));
export const remaining=(t,n=Date.now())=>t.mode==='countdown'?Math.max(0,t.duration-elapsed(t,n)):elapsed(t,n);
export function start(t,n=Date.now()){if(t.status==='finished')t.elapsed=0;t.startedAt=n;t.status='running';return t;}
export function pause(t,n=Date.now()){if(t.status==='running'){t.elapsed=elapsed(t,n);t.startedAt=null;t.status='paused';}return t;}
export function reset(t){t.status='idle';t.elapsed=0;t.startedAt=null;return t;}
export function tick(t,n=Date.now()){if(t.mode==='countdown'&&t.status==='running'&&remaining(t,n)===0){t.elapsed=t.duration;t.startedAt=null;t.status='finished';return true;}return false;}
export function formatTime(ms,ceil=false){const secs=Math.max(0,ceil?Math.ceil(ms/1000):Math.floor(ms/1000)),h=Math.floor(secs/3600),m=Math.floor(secs%3600/60),s=secs%60;return (h?`${h}:`:'')+`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;}
