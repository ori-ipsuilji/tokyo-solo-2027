/* 일정 고치기. plan.js의 기본 시간표(BASE)에 이 기기에서 고른 내용(E)을 얹어 D를 다시 만들어요.
   pick 일정별로 고른 장소('off'는 뺀 일정), at 시작 시각, dur 머무는 분, memo 메모, add 끼워 넣은 곳, own 직접 적은 곳 */
const BASE=D.slice();
const min=t=>+t.slice(0,2)*60+ +t.slice(3),hm=m=>{m=(m%1440+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const span=x=>x.b?(min(x.b)-min(x.a)+1440)%1440:0;
/* 구글 지도 링크만 받아요 (공유 링크, 검색·장소 주소) */
const GM=/^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]{2,8}\/maps|maps\.google\.[a-z.]{2,8})\/[^\s"'<>]{0,280}$/;
const htm=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const keyOf=(n,x)=>n+':'+(x.ky||[x.id].flat()[0]||x.t);
const opts=x=>[...(x.id?[x.id].flat():[]),...(x.f||[])];
const isMeal=x=>x.id?P[[x.id].flat()[0]].c==='eat':x.k==='식사';
const fixed=x=>/^(도착|만남)$/.test(x.k||'')||!!x.fix;
const EK='tokyo-solo-2027-plan',blank=()=>({pick:{},at:{},dur:{},memo:{},add:[],own:{}});
let E=blank();

/* 저장된 값이나 링크로 받은 값은 형식이 맞는 것만 받아요 */
const clean=o=>{
 const r=blank(),obj=v=>v&&typeof v==='object'?Object.entries(v):[],ok=k=>/^1[0-6]:.{1,60}$/.test(k);
 o=o&&typeof o==='object'?o:{};
 obj(o.own).slice(0,60).forEach(([k,v])=>{if(/^c[a-z0-9]{3,12}$/.test(k)&&v&&v.t){r.own[k]={t:String(v.t).slice(0,40),c:['eat','see','bath'].includes(v.c)?v.c:'see'};if(typeof v.u==='string'&&GM.test(v.u))r.own[k].u=v.u;if(typeof v.a==='string'&&v.a.trim())r.own[k].a=v.a.trim().slice(0,80)}});
 const has=id=>Object.hasOwn(r.own,id)||(Object.hasOwn(P,id)&&!P[id].own);
 obj(o.pick).forEach(([k,v])=>{if(ok(k)&&(v==='off'||has(v)))r.pick[k]=v});
 obj(o.at).forEach(([k,v])=>{if(ok(k)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v))r.at[k]=v});
 obj(o.dur).forEach(([k,v])=>{if(ok(k)&&+v>=5&&+v<=600)r.dur[k]=Math.round(+v)});
 obj(o.memo).forEach(([k,v])=>{if(ok(k)&&v)r.memo[k]=String(v).slice(0,200)});
 (Array.isArray(o.add)?o.add:[]).slice(0,80).forEach(a=>{if(a&&ok(a.k)&&ok(a.after)&&a.k.slice(0,2)===a.after.slice(0,2)&&has(a.id)&&!r.add.some(b=>b.k===a.k))r.add.push({k:a.k,id:a.id,after:a.after,go:a.go?1:0})});
 return r};

/* 장소의 영업시간 글에서 시간대를 읽어, 머무는 시간의 절반 이상이 밖이면 알려요 */
const shut_=(p,s,e)=>{
 if(p.nh||!p.h)return false;
 const R=[...p.h.matchAll(/(\d\d:\d\d) ~ (?:익일 )?(\d\d:\d\d)/g)].map(m=>{const a=min(m[1]);let b=min(m[2]);if(b<=a)b+=1440;return [a,b]});
 if(!R.length||e<=s)return false;
 return R.reduce((n,[a,b])=>n+Math.max(0,Math.min(e,b)-Math.max(s,a)),0)<(e-s)/2};

const make=d0=>{
 const n=d0.n,out=[],off=[],seen=new Set();let next=null;
 const adds=k=>E.add.forEach(a=>{
  if(a.after!==k||seen.has(a.k)||!P[a.id])return;seen.add(a.k);const p=P[a.id];
  if(a.go&&p.go)out.push({mv:p.go[0],m:p.go[1]});
  out.push({id:a.id,key:a.k,plus:1,len:p.stay||(p.c==='eat'?40:p.c==='bath'?90:30),x:''});adds(a.k)});
 adds(n+':start');
 d0.s.forEach(x=>{
  if(x.mv){const y={...x,m:span(x)};if(next){y.mv=next[0];y.m=next[1];delete y.x;delete y.y;delete y.inc;y.unk=1;next=null}out.push(y);return}
  const k=keyOf(n,x),v=E.pick[k],y={...x,key:k,plan:min(x.a),len:span(x),o:x};
  if(v==='off'){off.push({k,t:x.id?P[[x.id].flat()[0]].t:x.t});out.push({gap:1})}
  else{
   if(v&&P[v]){
    y.id=v;y.got=1;y.lab=x.t||'';delete y.t;if(x.id&&![x.id].flat().includes(v))y.x='';
    const al=(x.alt||{})[v],pre=out[out.length-1];
    if(al){if(pre&&pre.mv){pre.mv=al[0];pre.m=al[1];delete pre.x;delete pre.y;delete pre.inc;pre.unk=1}next=[al[2],al[3]];y.plan=min(al[4]);if(al[5])y.len=al[5]}}
   out.push(y)}
  adds(k)});
 /* 뺀 일정의 앞뒤 이동을 하나로 이어요 */
 const s=[];
 for(let i=0;i<out.length;i++){
  const y=out[i],p=s[s.length-1],q=out[i+1];
  if(!y.gap){s.push(y);continue}
  if(p&&p.mv&&q&&q.mv){
   const st=out.slice(i+2).find(z=>!z.mv&&!z.gap),to=q.to||(st?(st.id?P[[st.id].flat()[0]].q||P[[st.id].flat()[0]].ja:st.r||st.q):'');
   s.pop();i++;
   if((p.first&&q.last)||(p.from&&p.from===to))continue;
   const w=/^걸어서/.test(p.mv)&&/^걸어서/.test(q.mv);
   s.push({mv:w?'걸어서 이동':q.last?'숙소로 이동':p.first?'하마마쓰초에서 이동':'전철로 이동',x:'앞뒤 일정이 바뀌었어요. 걸리는 시간은 길찾기로 확인하세요.',unk:w?0:1,m:Math.max(p.m,q.m),first:p.first,last:q.last,from:p.from,to:q.to})}}
 /* 시각 계산: 일정은 계획한 시각보다 일찍 시작하지 않고, 앞이 늦으면 같이 밀려요 */
 const want=y=>E.at[y.key]?min(E.at[y.key]):y.plan,len=y=>y.mv?y.m:E.dur[y.key]||y.len;
 const f=s.findIndex(y=>!y.mv&&want(y)!=null);
 let t=f<0?min(d0.s[0].a):want(s[f])-s.slice(0,f).reduce((a,y)=>a+len(y),0);
 s.forEach(y=>{
  if(!y.mv){const w=want(y);y.warn=[];
   if(w!=null){if(w-t>=20)y.idle=w-t;
    if(t>w){if(y.hard)y.warn.push(`입장 시각보다 ${t-w}분 늦어요. 늦으면 못 들어가니 앞 일정을 줄이세요`);else if(E.at[y.key]||y.k==='만남')y.warn.push(`정한 시각보다 ${t-w}분 늦어요`);else if(t-w>=10)y.late=t-w}
    t=Math.max(t,w)}
   if(y.sun&&t>1000)y.warn.push('해가 16:51에 져요. 앞 일정을 줄여 16:30까지는 와야 해요');
   if(y.id){const p=P[[y.id].flat()[0]];if(shut_(p,t,t+len(y)))y.warn.push(`영업시간(${p.h})과 맞지 않아요`)}}
  if(y.last&&t>=1430)y.x='나오는 시각이 늦어요. 막차를 확인하고, 앞 일정을 조금 줄이는 게 좋아요.';
  y.a=hm(t);t+=len(y);y.b=!y.mv&&!len(y)?'':hm(t)});
 return {...d0,s,off,p:s.filter(y=>y.id).map(y=>y.id)}};
const build=()=>{
 Object.keys(P).forEach(k=>{if(P[k].own)delete P[k]});
 Object.entries(E.own).forEach(([k,v])=>{P[k]={own:1,c:v.c,g:'직접 추가',t:htm(v.t),ja:htm(v.t),q:v.a?v.t+' '+v.a:v.t,st:v.a?htm(v.a):'직접 추가',d:v.u?'직접 넣은 곳이에요. ‘구글 지도’를 누르면 붙여 넣은 링크로 열려요.':'직접 넣은 곳이에요.',y:null,src:[]};if(v.u)P[k].u=v.u;if(v.c==='bath')P[k].rooms=[]});
 BASE.forEach((d,i)=>{D[i]=make(d)})};
const touched=n=>[E.pick,E.at,E.dur,E.memo].some(o=>Object.keys(o).some(k=>k.startsWith(n+':')))||E.add.some(a=>a.k.startsWith(n+':'));
/* 쓰지 않게 된 직접 추가 장소는 지워요 */
const sweep=()=>Object.keys(E.own).forEach(k=>{if(!Object.values(E.pick).includes(k)&&!E.add.some(a=>a.id===k))delete E.own[k]});
const resetKey=k=>{delete E.pick[k];delete E.at[k];delete E.dur[k];delete E.memo[k]};
const dropAdd=k=>{const a=E.add.find(x=>x.k===k);if(!a)return;E.add.forEach(x=>{if(x.after===k)x.after=a.after});E.add=E.add.filter(x=>x!==a);resetKey(k)};
const resetDay=n=>{[E.pick,E.at,E.dur,E.memo].forEach(o=>Object.keys(o).forEach(k=>{if(k.startsWith(n+':'))delete o[k]}));E.add=E.add.filter(a=>!a.k.startsWith(n+':'))};
const rid=()=>Math.random().toString(36).slice(2,9).padEnd(7,'0');
const addOwn=(t,c,u,a)=>{const id='c'+rid();E.own[id]={t:t.trim().slice(0,40),c};if(u&&GM.test(u))E.own[id].u=u;if(a&&a.trim())E.own[id].a=a.trim().slice(0,80);return id};
const addTo=(n,id,after,go)=>E.add.push({k:`${n}:+${rid()}`,id,after,go:go?1:0});
/* 장소가 들어갈 자리: 바꿔 고르는 자리(pick)이거나 뒤에 끼워 넣는 자리(add) */
const slotFor=(id,n)=>{
 if(P[id].am&&n>11&&n<16)return {n,k:n+':start'};
 for(const d of BASE)for(const x of d.s){if(x.mv)continue;if(opts(x).includes(id))return {n:d.n,x,k:keyOf(d.n,x),pick:1};if((x.g||[]).includes(id))return {n:d.n,x,k:keyOf(d.n,x),go:1}}
 return null};
const pack=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unpack=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));
try{E=clean(JSON.parse(localStorage.getItem(EK)))}catch{E=blank()}
build();
