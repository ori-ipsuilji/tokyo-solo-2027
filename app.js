{
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const B=Object.assign({fx:8.2,amt:{},ext:[]},load('tokyo-solo-2027-more',{}));
const saveB=()=>keep('tokyo-solo-2027-more',B);
const yen=n=>Math.round(n).toLocaleString('ko-KR')+'엔';
/* 교통비: s 파스모로 낼 돈, c 신칸센·택시처럼 따로 낼 돈, u 요금을 모르는 구간 수 */
const fare=d=>{let s=0,c=0,u=0;d.s.forEach(x=>{if(!x.mv)return;if(x.unk)u++;else if(x.y){if(x.cash)c+=x.y;else s+=x.y}});return {s,c,u}};
const fareAll=()=>D.reduce((t,d)=>{const f=fare(d);t.s+=f.s;t.c+=f.c;t.u+=f.u;return t},{s:0,c:0,u:0});
const fareTag=x=>x.y?`<em class="fare${x.est?' est':''}">${x.cash?(x.cash===1?'택시':x.cash)+' · ':''}${x.est?'약 ':''}${yen(x.y)}</em>`:x.inc?'<em class="fare inc">앞 구간 요금에 포함</em>':x.unk?'<em class="fare inc">요금 확인 필요</em>':'';
/* 파스모 충전: 10% 여유를 더하고, 잔액은 2만 엔까지만 들어가요 */
const plan2=(R,need)=>{const first=Math.min(need,10000);if(need<=first)return `10일 공항에서 ${yen(need)}을 한 번에 넣으면 돼요.`;
 const i=R.findIndex(r=>r[2]>first*.9),d=R[Math.max(0,i-1)][0];return `10일 공항에서 ${yen(first)}을 넣고, ${i>0?`1/${d.n} ${d.w} 밤 숙소에 들어가기 전 역 발매기에서`:'중간에'} ${yen(need-first)}을 더 넣으면 돼요.`};
const suica=()=>{const t=fareAll(),need=Math.ceil(t.s*1.1/1000)*1000;let run=0;const R=D.map(d=>{run+=fare(d).s;return [d,fare(d).s,run]});
 return `<div class="sui"><p class="m">파스모에 넣을 돈</p><b>${yen(need)}</b><p>전철·버스 예상 ${yen(t.s)}에 길을 바꾸거나 더 타는 몫으로 10%를 더했어요.${t.c?` 신칸센·스카이라이너·택시처럼 따로 내는 ${yen(t.c)}은 빼고 계산했어요.`:''}${t.u?` 요금을 모르는 구간이 ${t.u}개 있어요.`:''}</p><p class="tip">파스모 잔액은 최대 2만 엔까지 들어가요. ${plan2(R,need)} 편의점이나 코인로커에도 파스모를 쓸 거라면 그만큼 더 넣으세요.</p><ol class="run">${R.map(([d,f,c])=>`<li><span>1/${d.n} ${d.w}</span><i>${yen(f)}</i><small>누적 ${yen(c)}</small><s style="--w:${(c/Math.max(t.s,1)*100).toFixed(1)}%"></s></li>`).join('')}</ol></div>`};
const I={all:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',plan:'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',sauna:'M8 3c-2 3 2 4 0 7M12 3c-2 3 2 4 0 7M16 3c-2 3 2 4 0 7M4 14h16M6 14l1 6h10l1-6',food:'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 1-3 4-3 7h3zv18',see:'M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2',wx:'M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.500 4.500 0 0 0 1 9z',move:'M6 4h12v12H6zM6 10h12M9 20l1.500-4M15 20l-1.500-4',cost:'M12 12v8M8 13h8M8 16.500h8M7 4l5 8 5-8',plus:'M12 5v14M5 12h14',prep:'M6 4h12v17H6zM9 2h6v4H9zM9 11h6M9 15h6',go:'M9 5l7 7-7 7'};
const dk=c=>`<svg class="dk${c?' '+c:''}" aria-hidden="true"><use href="#duck"/></svg>`;
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const T=[['all','한눈에'],['plan','일정'],['sauna','사우나'],['food','식당'],['see','구경'],['wx','날씨'],['move','이동'],['cost','경비'],['prep','준비']];
const CN={bath:'사우나·목욕탕',eat:'식당',see:'구경·쇼핑'};
const ids=d=>d.p.flat(),inPlan=id=>D.find(d=>ids(d).includes(id)),dayOf=id=>inPlan(id)||D.find(d=>d.n===P[id].dn);
const q=id=>P[id].q||P[id].ja,map=id=>P[id].u||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q(id));
const route2=(a,b,walk)=>`https://www.google.com/maps/dir/?api=1&travelmode=${walk?'walking':'transit'}${a?'&origin='+encodeURIComponent(a):''}&destination=${encodeURIComponent(b)}`,dir=(a,b)=>route2(a?q(a):'',q(b));
/* 시간표에서 이동 앞뒤 장소를 찾아 길찾기를 만들어요 */
const one=x=>[x.id].flat()[0],name=x=>x.id?P[one(x)].t:x.t,where=x=>x?x.id?q(one(x)):x.r||x.q:'';
const leg=(d,i)=>{const x=d.s[i],p=d.s.slice(0,i).reverse().find(y=>!y.mv),n=d.s.slice(i+1).find(y=>!y.mv);return {x,from:x.from||(x.first?HOME:where(p)),to:x.to||(x.last?HOME:where(n)),fn:x.from?'':p?name(p):'숙소',tn:x.to?'':x.last?'숙소':n?name(n):''}};

const jst=t=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo'}).format(t),tokyo=jst(Date.now()),isTrip=tokyo>='2027-01-10'&&tokyo<='2027-01-16';
let tab='all',day=isTrip?+tokyo.slice(8):10;const fil={};
const tags=p=>p.cover?'<span class="k tt">타투 크기 제한</span>':p.ok?`<span class="k to">${p.tn||'타투 가능'}</span>`:p.ask?'<span class="k">타투 확인 필요</span>':'';
/* 고르기 버튼 */
const actBtn=(id,s)=>{
 s=s||slotFor(id,day);if(!s)return '';
 const b=(on,t,v)=>`<button class="pk" data-do="${v}" data-k="${htm(s.k)}" data-v="${id}" aria-pressed="${on}" aria-label="${P[id].t}, ${on?'일정에 있음. 누르면 빼요':t}">${on?'✓ 일정에 있음':t}</button>`;
 if(!s.pick){const a=E.add.find(x=>x.id===id&&x.k.startsWith(s.n+':'));return b(!!a,'일정에 넣기','add')}
 const df=s.x.id?[s.x.id].flat():[],c=E.pick[s.k];
 if(c===id)return b(true,'','pick');
 if(df.length===1&&df[0]===id)return c?b(false,'다시 넣기','pick'):'<span class="inp">✓ 일정에 있음</span>';
 return b(false,df.length===1?'이곳으로 바꾸기':'고르기','pick')};
const pickRow=id=>`<div class="ro ${P[id].c}"><a href="#${tab}/${id}"><b>${P[id].t}</b><small>${P[id].s||''}</small></a>${actBtn(id)}</div>`;
const dayTabs=()=>`<div class="days" role="group" aria-label="날짜">${D.map(d=>`<button data-day="${d.n}" aria-pressed="${d.n===day}" aria-label="1월 ${d.n}일 ${d.w}요일"><span class="rg"><b>${d.n}</b><small>${d.w}</small></span><i>${d.a.split(' · ')[0]}</i></button>`).join('')}</div>`;
const chips=list=>`<div class="chips" role="group" aria-label="골라 보기">${list.map(([v,t])=>`<button data-fil="${v}" aria-pressed="${(fil[tab]||'')===v}">${t}</button>`).join('')}</div>`;

/* 날씨: 2주 안으로 들어오면 예보, 그 전에는 예년 평균 */
const WX={};
const sky=c=>c===0?'맑음':c<=2?'대체로 맑음':c===3?'흐림':c<=48?'안개':c<=57?'이슬비':c<=67?'비':c<=77?'눈':c<=82?'소나기':c<=86?'소낙눈':'뇌우';
const wxOf=(n,c)=>{const f=WX[n+c],y=CITY[c];return f?{b:`${f.hi}° / ${f.lo}°`,s:`예보 · ${sky(f.code)}${f.rain==null?'':' · 강수확률 '+f.rain+'%'}`}:{b:`${y[3]}° / ${y[4]}°`,s:`예년 평균 · 비나 눈 온 날 ${y[5]}%`}};
const loadWx=()=>{
 const lim=jst(Date.now()+14*864e5),end=lim<'2027-01-16'?lim:'2027-01-16',from=tokyo>'2027-01-10'?tokyo:'2027-01-10';
 if(end<from)return;
 const k=Object.keys(CITY);
 fetch(`https://api.open-meteo.com/v1/forecast?latitude=${k.map(c=>CITY[c][1])}&longitude=${k.map(c=>CITY[c][2])}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo&start_date=${from}&end_date=${end}`)
 .then(r=>{if(!r.ok)throw 0;return r.json()}).then(r=>{
  r.forEach((x,i)=>x.daily.time.forEach((t,j)=>{const v=x.daily;if(v.temperature_2m_max[j]==null||v.weather_code[j]==null)return;WX[+t.slice(8)+k[i]]={hi:Math.round(v.temperature_2m_max[j]),lo:Math.round(v.temperature_2m_min[j]),code:v.weather_code[j],rain:v.precipitation_probability_max[j]}}));
  if(tab==='plan'||tab==='wx')draw()}).catch(()=>{})};

/* 하루 한눈에: 출발·도착, 온욕과 이동 시간, 시간 막대, 주의할 점 */
const mm=t=>{const m=+t.slice(0,2)*60+ +t.slice(3);return m<240?m+1440:m},hrs=m=>m>=60?Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':''):m+'분';
const glance=d=>{
 const S=d.s,f=S[0],l=S[S.length-1],st=mm(f.a),en=mm(l.b||l.a),A=300,Z=Math.max(1470,en+30),pc=m=>((m-A)/(Z-A)*100).toFixed(2);
 let bath=0,nb=0,mv=0;const seg=[];
 S.forEach(x=>{if(!x.b)return;const s=mm(x.a);let e=mm(x.b);if(e<s)e+=1440;const k=x.mv?'mv':x.id?P[[x.id].flat()[0]].c:x.k==='식사'?'eat':'see';
  if(k==='mv')mv+=e-s;if(k==='bath'){bath+=e-s;nb++}seg.push(`<i class="sg ${k}" style="left:${pc(s)}%;width:${pc(A+e-s)}%;--n:${seg.length}"></i>`)});
 const i=D.indexOf(d),nx=D[i+1],gap=nx?mm(nx.s[0].a)+1440-en:0,T=[];
 if(mv>=360)T.push('이동 '+hrs(mv));if(nb>=3)T.push(`온욕 ${nb}곳`);if(st<390)T.push('새벽 출발');if(en>=1410)T.push('늦은 귀가');if(nx&&gap<540)T.push(`다음 날 출발까지 ${hrs(gap)}`);
 const H=S.filter(x=>x.hard||x.k==='만남'),M=TODO.filter(t=>ids(d).includes(t[0]));
 return `<section class="gl" aria-label="하루 한눈에"><div class="gn"><div><small>출발</small><b>${f.a}</b></div><div><small>${l.last?'숙소 도착':'마지막 일정'}</small><b>${l.b||l.a}</b></div><div><small>입수</small><b>${nb}곳</b><span>${hrs(bath)}</span></div><div><small>이동·대기</small><b>${hrs(mv)}</b></div><div><small>교통비</small><b>${yen(fare(d).s)}</b>${fare(d).c?`<span>따로 내는 돈 ${yen(fare(d).c)}</span>`:''}</div></div>
 <div class="bar" role="img" aria-label="${f.a}부터 ${l.b||l.a}까지의 시간 막대">${seg.join('')}</div><div class="tk" aria-hidden="true">${[6,9,12,15,18,21,24].map(h=>`<span style="left:${pc(h*60)}%">${h}</span>`).join('')}</div>
 <div class="lg" aria-hidden="true"><span class="bath">입수</span><span class="eat">식사</span><span class="see">구경</span><span class="mv">이동</span></div>
 ${T.length?`<p class="tg">${T.map(t=>`<span>${t}</span>`).join('')}</p>`:''}${H.length?`<p class="hd">${H.map(x=>`<span><b>${x.a}</b> ${x.id?P[[x.id].flat()[0]].t:x.t}</span>`).join('')}<small>늦으면 안 되는 시각</small></p>`:''}${M.length?`<div class="tdo"><small>이날 미리 예약·확인할 것</small>${M.map(([id,t])=>`<a href="#prep/${id}">${t}</a>`).join('')}</div>`:''}</section>`};

/* 입수 회차: 여행 전체에서 몇 번째 탕인지 */
let DV={};
const dives=()=>{DV={};let n=0;D.forEach(d=>d.s.forEach(x=>{if(!x.mv&&x.id&&P[[x.id].flat()[0]].c==='bath')DV[x.key]=++n}));return n};
/* 화면 */
const item=(d,x,i)=>{
 const now=isNow(d,x);
 if(x.mv){const l=leg(d,i);return `<li class="mv"><time>${x.a}</time><div><span>${x.mv}</span>${fareTag(x)}${x.x?`<small>${x.x}</small>`:''}</div>${l.to?`<a target="_blank" rel="noopener" aria-label="${x.mv} 길찾기" href="${route2(l.from,l.to,/^(걸어서|같은)/.test(x.mv))}">길찾기</a>`:''}</li>`}
 const a=x.id?[x.id].flat():[],c=x.id?P[a[0]].c:x.k==='식사'?'eat':'see',k=x.id?(c==='bath'?'입수':c==='eat'?'식사':P[a[0]].g):x.k,tag=`<span class="k ${c}">${k}</span>`;
 const nm=a.length?P[a[0]].t:x.t,CH=chLabel(x);
 return `<li class="st ${c}${now?' now':''}"><div class="tc"><time>${x.a}${x.b?`<small>${x.b}</small>`:''}</time><button class="eb" data-do="ed" data-k="${htm(x.key)}" aria-label="${nm} 수정">수정</button></div><div class="bd">${DV[x.key]?`<span class="dv">입수 ${DV[x.key]}회차</span>`:''}${now?'<span class="k tt">지금</span>':''}${x.lab?`<small class="lab">${x.lab}</small>`:''}${a.length?a.map(y=>`<a class="o" href="#${tab}/${y}"><b>${P[y].t}${ic('go')}</b>${P[y].s?`<small>${P[y].s}</small>`:''}</a>`).join('<i class="or">또는</i>'):`<b>${x.t}</b>`}<p>${tag}${a.length?tags(P[a[0]]):''}${x.x||''}</p>${E.memo[x.key]?`<p class="me">${htm(E.memo[x.key])}</p>`:''}${x.warn.map(w=>`<p class="al">${w}</p>`).join('')}${x.late?`<p class="if">처음 계획보다 ${x.late}분 늦게 시작해요.</p>`:''}${x.idle?`<p class="if">앞 일정 뒤로 ${x.idle}분이 비어요.</p>`:''}${a.length===1&&P[a[0]].warn?`<p class="w">${P[a[0]].warn}</p>`:''}${a.length?'':`<a class="mp" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.q)}">지도에서 보기</a>`}${CH?`<button class="pk chb" data-do="choose" data-k="${htm(x.key)}" aria-haspopup="dialog">${CH}${ic('go')}</button>`:''}${x.plus?`<button class="pk chb" data-do="off" data-k="${htm(x.key)}" aria-label="${nm}, 일정에서 빼기">일정에서 빼기</button>`:''}</div></li>`};
const isNow=(d,x)=>{if(!x.b||tokyo!=='2027-01-'+d.n)return false;const t=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(Date.now());return t>=x.a&&(t<x.b||x.b<x.a)};
const card=([d,id,p,s])=>`<article class="card${s||p.rec||p.own?' ck':''}${inPlan(id)?' sel':''}"><a href="#${tab}/${id}"><div class="nor ${p.c}${p.rec?' rec':''}" aria-hidden="true">${dk()}<small>${p.rec?(p.c==='eat'?'추천 맛집':'추천 스폿'):CN[p.c]}</small><span lang="ja">${p.ja}</span></div><div class="cb"><p class="m">${d?`1/${d.n} ${d.w} · `:''}${p.st}</p><h2>${p.t}${p.s?` <small>${p.s}</small>`:''}</h2>${tags(p)}${p.lk?`<span class="k">취향 · ${p.lk}</span>`:p.c==='eat'&&!p.rec&&!p.own?'<span class="k eat">먹고 싶던 곳</span>':''}<p>${p.d}</p><dl class="kv">${[['시간',p.h],['요금',p.fee],[p.c==='eat'?'메뉴':'구성',p.c==='bath'?(p.rooms||[]).slice(0,3).map(r=>r[0]).join(', '):p.c==='eat'&&id!=='iseebi'&&p.menu?p.menu[0]:'']].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl></div></a>${s||p.rec||p.own?`<div class="ca">${actBtn(id,s)}</div>`:''}</article>`;
const list=(c,h,s,fs)=>{
 const f=fil[tab]||'',hit=(id,p)=>!f||(f==='ok'?p.ok:f==='cover'?p.cover:f==='ask'?p.ask:f==='am'?/^0[689]:/.test(p.h||'')||id==='matsumotoyu':p.g===f);
 const more=Object.keys(P).filter(id=>P[id].rec&&P[id].c===c&&!inPlan(id)),L=D.flatMap(d=>[...ids(d),...more.filter(id=>P[id].dn===d.n)].filter(id=>P[id].c===c&&hit(id,P[id])).map(id=>[d,id,P[id]]));
 return `<header class="vh"><h1>${h}</h1><p>${s}</p></header>${chips(fs)}<div class="act ownt"><button class="btn s" data-do="new" data-c="${c}">✏️ 직접 찾은 곳 넣기</button></div><div class="grid">${L.map(card).join('')}</div>`};
const amt=id=>id in B.amt?B.amt[id]:P[id].y;
/* 끼니 이름: 정해졌거나 고른 곳, 아직 안 골랐으면 후보 맨 앞 가게 [이름, 추천 여부] */
const meal=x=>{if(x.id){const a=[x.id].flat();return [P[a[0]].t,!x.got&&a.length>1]}return x.f&&x.f.length?[P[x.f[0]].t,1]:[x.t,0]};
const V={
/* 한눈에: 날마다 큰 곳(입수·식사·구경·산책)만 모아 일주일을 한 장에.
   식사는 정해졌거나 고른 곳, 아직 안 골랐으면 후보 목록 맨 앞(식당 탭 맨 위) 가게를 '추천'으로 보여 줘요 */
all(){dives();const td=isTrip?+tokyo.slice(8):0;
 return `<div class="vh"><h1>한눈에 보는 7일</h1><p>날마다 꼭 들르는 곳과 식당만 모았어요. 누르면 그날 시간표로 가요.</p><p class="lg"><span class="bath">입수</span><span class="eat">식사</span><span class="see">구경 · 산책</span></p><p class="ovn"><small class="rc">추천</small> 아직 안 고른 끼니는 식당 탭 맨 위 추천 가게를 보여 줘요. 식당 탭이나 시간표에서 바꾸면 여기도 바로 바뀌어요.</p></div><ol class="ov">${D.map((d,i)=>{
  const s=d.s.filter(x=>!x.mv),big=s.filter(x=>isMeal(x)||(x.id?['bath','see'].includes(P[one(x)].c):x.k==='산책')),nb=s.filter(x=>x.id&&P[one(x)].c==='bath').length,f=fare(d),now=d.n===td;
  return `<li><a href="#d${d.n}" class="ovc${now?' td':''}"><div class="oh"><b>1/${d.n}</b><span>${d.w}</span>${now?'<i>오늘</i>':''}<em>${i+1}일차</em></div><p class="oa">${d.a}</p><ul>${big.map(x=>{const m=isMeal(x),[t,r]=m?meal(x):[name(x),0];return `<li class="${m?'eat':x.id?P[one(x)].c:'see'}"><time>${x.a}</time><span>${t}${x.id&&DV[x.key]?` <small>입수 ${DV[x.key]}</small>`:''}${r?' <small class="rc">추천</small>':''}</span></li>`}).join('')}</ul><p class="of"><span>${d.s[0].a} – ${d.s.at(-1).b}</span><span>입수 ${nb}곳 · 교통비 ${yen(f.s)}</span></p></a></li>`}).join('')}</ol>`},
plan(){const d=D.find(x=>x.n===day),w=wxOf(d.n,d.c[0]),tot=dives(),i=D.indexOf(d);
 return dayTabs()+`<div class="dh"><p class="ep">오리입수일지 도쿄편 ${i+1}일차 · 총 ${tot}번 입수 중</p><h2>1/${d.n} <em>${d.w}</em></h2><b>${d.a}</b></div><div class="say">${dk()}<p>${d.l}</p></div><a class="wl" href="#wx"><b>${CITY[d.c[0]][0]} ${w.b}</b><span>${w.s}</span></a>${glance(d)}<div class="tlw"><span class="tlp" aria-hidden="true"></span><ol class="tl">${d.s.map((x,i)=>item(d,x,i)).join('')}</ol></div>${d.off.length?`<div class="offs"><h2>뺀 일정</h2>${d.off.map(o=>`<div><span>${o.t}</span><button class="pk" data-do="back" data-k="${htm(o.k)}" aria-label="${o.t} 다시 넣기">다시 넣기</button></div>`).join('')}</div>`:''}<div class="act"><button class="btn s" data-do="new">일정 추가</button>${touched(d.n)?'<button class="btn" data-do="reset">이날 처음대로</button>':''}<button class="btn" data-do="share">다른 기기로 옮기기</button></div><p class="note">‘수정’에서 시각과 머무는 시간, 장소를 바꾸면 뒤 일정이 함께 움직여요. 바꾼 내용은 이 기기에만 저장돼요.</p><p class="note">이동시간은 구글 지도 조회값에 여유를 더한 계획값이에요. 숙소를 오가는 시간은 하마마쓰초역 기준이에요.</p>`},
sauna:()=>list('bath','사우나·목욕탕','여성 쪽 시설을 기준으로 정리했어요. 누르면 사우나실과 냉탕, 주의할 점이 나와요.',[['','전체'],['am','아침부터'],['ok','타투 가능'],['cover','타투 크기 제한'],['ask','타투 확인 필요']]),
food(){const d=D.find(x=>x.n===day),b=BASE.find(x=>x.n===day),M=b.s.filter(x=>!x.mv&&isMeal(x)),G=b.s.flatMap(x=>x.g||[]).filter(id=>P[id].c==='eat'),am=Object.keys(P).filter(id=>P[id].am&&day>11&&day<16),more=d.s.filter(x=>x.plus&&P[x.id].own&&P[x.id].c==='eat').map(x=>x.id);
 const sec=(h,s,L,k)=>`<section class="ms"><h2 class="h2">${h}</h2>${s?`<p class="sub">${s}</p>`:''}<div class="grid">${L.map(card).join('')}</div>${k?`<button class="btn ownb" data-do="ed" data-own="1" data-k="${htm(k)}">✏️ 목록에 없는 가게 직접 넣기</button>`:''}</section>`;
 return dayTabs()+`<div class="dh"><h2>1/${d.n} ${d.w} 식당</h2><b>${d.a}</b></div><p>${M.length?'끼니마다 한 곳을 고르면 일정에 바로 들어가요.':'이날은 정해 둔 끼니가 없어요. 아래에서 넣고 싶은 곳을 고르세요.'}${b.fd?' '+b.fd:''}</p>${M.map(x=>{
  const k=keyOf(b.n,x),e=d.s.find(y=>y.key===k),c=E.pick[k],L=opts(x);if(c&&P[c]&&!L.includes(c))L.unshift(c);
  return sec(`${e?e.a:x.a} ${x.t||(min(x.a)<900?'점심':'저녁')}`,e?(e.got?`${P[c].t}로 골랐어요.`.replace(/(.)로 골랐/,(m,h)=>{const z=(h.charCodeAt(0)-44032)%28;return h+(z&&z!==8?'으로':'로')+' 골랐'}):x.id?([x.id].flat().length>1?'둘 중 한 곳을 골라요.':''):'아직 고르지 않았어요.'):'일정에서 뺐어요.',L.map(id=>[0,id,P[id],{n:b.n,x,k,pick:1}]),e?k:'')}).join('')}${G.length||more.length?sec('간식과 들를 곳','여러 곳을 넣을 수 있어요. 넣은 만큼 뒤 일정이 밀려요.',[...more,...G].map(id=>[0,id,P[id]])):''}${am.length?sec('나가기 전 아침','넣으면 그만큼 일찍 나가요.',am.map(id=>[0,id,P[id]])):''}<div class="act"><button class="btn s" data-do="new" data-c="eat">직접 찾은 식당 넣기</button></div><p class="note">추천 가게의 영업시간은 2026년 12월에 조사했어요. 가기 전에 한 번 더 확인하세요.</p>`},
see:()=>list('see','구경·쇼핑','전시와 산책, 들를 가게예요. ‘일정에 넣기’가 있는 곳은 아직 일정에 없는 추천 스폿이에요.',[['','전체'],['전시','전시'],['산책','산책'],['쇼핑','쇼핑']]),
wx:()=>`<header class="vh"><h1>날씨</h1><p>예년에는 낮 10° 안팎, 아침 0° 안팎이었어요. 2주 안으로 다가온 날짜는 실제 예보로 자동으로 바뀌어요.</p></header><ul class="wx">${D.map(d=>`<li><div class="d">1/${d.n} ${d.w}</div><div><div class="ct">${d.c.map(c=>{const w=wxOf(d.n,c);return `<div>${CITY[c][0]}<b>${w.b}</b><span>${w.s}</span></div>`}).join('')}</div><p>${d.wx}</p></div></li>`).join('')}</ul><h2 class="h2">해 뜨고 지는 시각</h2><p>일주일 내내 06:50쯤 뜨고 16:50쯤 져요. 바다와 벚꽃은 이 시각에 맞추면 좋아요.</p><div class="act"><a class="btn" target="_blank" rel="noopener" href="https://www.jma.go.jp/bosai/forecast/">일본 기상청 예보</a></div><p class="note">낮 최고와 아침 최저 순서예요. 예년 평균은 2017~2026년 1월 10일~16일 기록으로 계산했어요. 자료: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p>`,
prep:()=>`<header class="vh"><h1>떠나기 전에</h1><p>예약하거나 확인할 것과 숙소에서 기억할 것을 모았어요. 예약 항목을 누르면 가게 정보가 나와요.</p></header><section class="todo"><h2>예약하고 확인할 것</h2><ul>${TODO.filter(x=>inPlan(x[0])).map(([id,t,s])=>`<li><a href="#prep/${id}"><b>${t}</b><span>${dayOf(id)?`1/${dayOf(id).n} ${dayOf(id).w} · `:''}${s}</span></a></li>`).join('')}</ul></section><section class="todo pub"><h2>팔로워 공유본에 반영하기</h2><p>여기서 고른 식당, 바꾼 곳, 뺀 일정, 직접 넣은 곳을 공유본(tokyo-ipsu-list)에도 넣어요. 시각과 메모는 보내지 않아요.</p><button class="btn s" data-do="pub">공유본에 반영하기</button></section><section class="todo"><h2>숙소에서 기억할 것</h2><ul>${STAY.map(([t,s])=>`<li class="sr"><b>${t}</b><span>${s}</span></li>`).join('')}</ul></section>`,
move(){const d=D.find(x=>x.n===day),L=d.s.map((x,i)=>x.mv?leg(d,i):0).filter(Boolean);
 return dayTabs()+`<div class="dh"><h2>1/${d.n} ${d.w} 이동</h2><b>${d.a}</b></div><p>누르면 구글 지도 길찾기가 열려요. 출발할 때 실제 열차 시각을 확인하세요.</p><div class="fsum"><span>이날 교통비</span><b>${yen(fare(d).s)}</b>${fare(d).c?`<small>따로 내는 돈 ${yen(fare(d).c)}</small>`:''}<a href="#cost">파스모 충전 보기</a></div><div style="margin-top:16px">${L.map(l=>`<div class="leg"><div><b>${l.x.a} ${l.fn&&l.tn?l.fn+' → '+l.tn:l.x.mv}</b>${l.fn&&l.tn?`<span>${l.x.mv}</span>`:''}${fareTag(l.x)}</div>${l.to?`<a class="btn" target="_blank" rel="noopener" aria-label="${l.x.mv} 길찾기" href="${route2(l.from,l.to,/^(걸어서|같은)/.test(l.x.mv))}">길찾기</a>`:''}</div>`).join('')}</div>`},
cost:()=>`<header class="vh"><h1>경비</h1><p>금액은 바로 고칠 수 있고 이 기기에만 저장돼요. 빈칸은 아직 정하지 못한 금액이에요.</p></header><div class="tot" id="tot"></div><h2 class="h2">교통비와 파스모</h2>${suica()}<p class="note">구간 요금은 2026년 12월 21일에 조르단 환승안내에서 2027년 1월 날짜와 일정표의 경로로 조회한 IC 요금이에요. 가루이자와 동네 버스는 추정값이고, 고속버스 요금은 예약할 때 확인해요. 구간별 요금은 ‘이동’ 탭에 있어요.</p>${D.map(d=>`<h2 class="h2">1/${d.n} ${d.w}</h2>${d.p.map(x=>{const a=[x].flat(),p=P[a[0]];return p.y===undefined?'':`<label class="mny"><span>${a.map(y=>P[y].t).join(' 또는 ')}<small>${p.fee||'금액 미정'}${p.from==='web'?' · 조사한 값':''}</small></span><input class="f" id="m${a[0]}" type="number" inputmode="numeric" min="0" data-amt="${a[0]}" value="${amt(a[0])??''}"><i>엔</i></label>`}).join('')}`).join('')}
 <h2 class="h2">직접 추가</h2>${B.ext.map((e,i)=>`<div class="mny"><span>${esc(e[0])}</span><b>${yen(+e[1]||0)}</b><button class="x" data-del="${i}" aria-label="${esc(e[0])} 삭제">삭제</button></div>`).join('')}<form class="add"><input class="f" id="en" aria-label="항목" placeholder="교통비, 숙소" required><input class="f" id="ey" aria-label="금액(엔)" type="number" inputmode="numeric" min="0" placeholder="엔" required><button class="btn s">추가</button></form>
 <h2 class="h2">환율</h2><label class="mny"><span>100엔에 몇 원<small>계획용 환율이에요. 실제 환율로 바꿔 쓰세요.</small></span><input class="f" id="fx" type="number" inputmode="decimal" min="1" step="any" value="${+(B.fx*100).toFixed(2)}"><i>원</i></label>`
};
const total=()=>{const el=$('#tot');if(!el)return;const s={bath:0,eat:0,see:0,ext:0};let miss=0;
 D.forEach(d=>d.p.forEach(x=>{const id=[x].flat()[0];if(P[id].y===undefined)return;const v=amt(id);if(v==null)miss++;else s[P[id].c]+=+v}));
 B.ext.forEach(e=>s.ext+=+e[1]||0);const F=fareAll();s.mv=F.s+F.c;const t=s.bath+s.eat+s.see+s.ext+s.mv;
 el.innerHTML=`예상 합계<b>${yen(t)}</b>약 ${Math.round(t*B.fx).toLocaleString('ko-KR')}원<div class="sp"><span>온욕 ${yen(s.bath)}</span><span>식사 ${yen(s.eat)}</span><span>구경 ${yen(s.see)}</span><span>교통 ${yen(s.mv)}</span><span>직접 추가 ${yen(s.ext)}</span></div>${miss?`<div>미정 ${miss}건은 빠져 있어요</div>`:''}`};
const sheet=id=>{ed=null;const p=P[id],d=dayOf(id),dl=$('#sheet');
 $('#sb').innerHTML=`<div class="nor ${p.c}" aria-hidden="true">${dk()}<small>${CN[p.c]}</small><span lang="ja">${p.ja}</span></div><div class="db"><p class="m">${d?`1/${d.n} ${d.w} · `:''}${p.rec?(p.c==='eat'?'추천 맛집':'추천 스폿'):CN[p.c]}</p><h2>${p.t}</h2>${p.s?`<p>${p.s}</p>`:''}${p.warn?`<p class="al">${p.warn}</p>`:''}<p>${p.d}</p><dl class="kv">${[['시간',p.h],['머물기',p.dur],['요금',p.fee],['역',p.st],['타투',p.c==='bath'?p.tat||'규정을 확인하지 못했어요':'']].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>${p.rooms&&p.rooms.length?`<h3>시설 구성</h3><dl class="kv rm">${p.rooms.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>`:''}${p.menu?`<h3>${id==='iseebi'?'가게 후보':'메뉴'}</h3><ul>${p.menu.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${p.tips?`<h3>알아 둘 것</h3><ul>${p.tips.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${p.rec||p.own||p.c==='eat'?`<div class="act">${actBtn(id)}</div>`:''}<div class="act"><a class="btn s" target="_blank" rel="noopener" href="${map(id)}">구글 지도</a><a class="btn" target="_blank" rel="noopener" href="${dir('',id)}">길찾기</a></div>${p.src.length?`<h3>참고한 곳</h3><ul>${p.src.map(s=>`<li><a target="_blank" rel="noopener" href="${s[1]}">${s[0]}</a></li>`).join('')}</ul>`:''}</div>`;
 if(!dl.open)dl.showModal();dl.scrollTop=0};
/* 고르기: 일정마다 버튼 하나만 두고, 누르면 후보가 나와요 */
const chLabel=x=>{const o=x.o;if(!o)return '';const a=o.id?[o.id].flat():[],n=opts(o).length>(a.length===1?1:0),g=(o.g||[]).length;
 return n?(isMeal(o)?(a.length===1||x.got?'다른 식당 고르기':'식당 고르기'):'다른 곳 고르기')+(g?' · 들를 곳':''):g?'들를 곳 고르기':''};
/* 직접 적는 칸. 구글 지도 앱의 ‘공유 → 복사’ 내용을 이름 칸에 붙여 넣으면 이름·주소·링크로 나눠 넣어요 */
const ownF=(ni,li,lab)=>`<label>${lab}<input class="f" id="${ni}" maxlength="80" required autocomplete="off" placeholder="가게 이름, 또는 구글맵 공유 내용 붙여넣기" data-lk="${li}"></label><div class="gm"><button type="button" class="btn" data-do="gs" data-n="${ni}">구글맵에서 찾기 ↗</button><label>구글맵 링크 <small>없어도 돼요</small><input class="f" id="${li}" type="url" inputmode="url" maxlength="300" autocomplete="off" placeholder="https://maps.app.goo.gl/…"></label></div><p class="note">구글맵에서 가게를 찾아 ‘공유 → 링크 복사’를 한 뒤, 이름 칸이나 링크 칸에 붙여 넣으면 지도 버튼이 그 가게로 바로 열려요.</p>`;
const splitShare=t=>{const u=(t.match(/https:\/\/\S+/)||[''])[0],L=t.replace(/https:\/\/\S+/g,'').split(/\n+/).map(s=>s.trim()).filter(Boolean);return {u,t:L[0]||'',a:L.slice(1).join(' ')}};
const ownVal=(ni,li)=>{const n=$('#'+ni),l=$('#'+li),s=splitShare(n.value),u=(l.value.trim()||s.u),t=(s.t||'').slice(0,40);
 if(u&&!GM.test(u)){toast('구글맵 링크만 넣을 수 있어요. 비워 둬도 돼요.');return null}return t?{t,u,a:n.dataset.a||s.a}:null};
const chSheet=k=>{
 const s=stepOf(k);if(!s)return;ed={ch:k};const {d,x}=s,o=x.o,df=o.id?[o.id].flat():[],c=E.pick[k],L=opts(o),G=o.g||[],dl=$('#sheet');if(c&&P[c]&&!L.includes(c))L.unshift(c);
 const own=x.t||(x.id?[x.id].flat().map(y=>P[y].t).join(' 또는 '):''),on=id=>c?c===id:df.length===1&&df[0]===id;
 const row=(id,v,p,w)=>`<div class="ro ${P[id].c}"><button class="op" data-do="${v}" data-k="${htm(k)}" data-v="${id}" aria-pressed="${p}"><b>${P[id].t}</b><small>${p?'✓ '+w:P[id].s||P[id].st||''}</small></button>${P[id].own?'':`<a class="if2" href="#${tab}/${id}" aria-label="${P[id].t} 자세히">자세히</a>`}</div>`;
 const F=L.length>(df.length===1?1:0);
 $('#sb').innerHTML=`<div class="db ed"><p class="m">1/${d.n} ${d.w} · ${x.a}${x.b?' ~ '+x.b:''}</p><h2>${own}</h2>${F?`<h3>${isMeal(o)?'식당 하나 고르기':'한 곳 고르기'}</h3>${o.fl?`<p class="note">${o.fl}${o.fl.endsWith('면')?' 바꿔요.':''}</p>`:''}<div class="rc">${L.map(id=>row(id,'ch',on(id),'지금 일정')).join('')}</div>${df.length!==1&&c?`<button class="btn" data-do="ch" data-k="${htm(k)}" data-v="">아직 정하지 않기</button>`:''}`:''}${G.length?`<h3>들를 곳 넣기</h3><p class="note">${o.gl?o.gl+' 들를 만한 곳이에요. ':''}안 넣어도 괜찮아요.</p><div class="rc">${G.map(id=>row(id,'chg',E.add.some(z=>z.id===id&&z.k.startsWith(d.n+':')),'넣었어요. 누르면 빼요')).join('')}</div>`:''}<div class="act">${fixed(o)&&!isMeal(o)?'':`<button class="btn" data-do="ed" data-k="${htm(k)}">목록에 없는 곳 직접 넣기·시간 바꾸기</button>`}${fixed(o)?'':`<button class="btn rd" data-do="off" data-k="${htm(k)}">일정에서 빼기</button>`}</div></div>`;
 if(!dl.open)dl.showModal();dl.scrollTop=0};
/* 일정 수정 */
let ed=null,tt;
const toast=m=>{const t=$('#toast');t.textContent=m;if(t.showPopover){if(t.matches(':popover-open'))t.hidePopover();t.showPopover()}clearTimeout(tt);tt=setTimeout(()=>{if(t.hidePopover)t.hidePopover()},3200)};
const stepOf=k=>{for(const d of D){const x=d.s.find(y=>y.key===k);if(x)return {d,x}}};
const edSheet=k=>{
 const s=stepOf(k);if(!s){$('#sheet').close();return}ed={k};const {d,x}=s,o=x.o,a=x.id?[x.id].flat():[],nm=a.length?a.map(y=>P[y].t).join(' 또는 '):x.t;
 const len=E.dur[k]||x.len,dl=$('#sheet'),y=dl.open?dl.scrollTop:0;
 $('#sb').innerHTML=`<div class="db ed"><p class="m">1/${d.n} ${d.w} · ${x.a}${x.b?' ~ '+x.b:''}</p><h2>${nm}</h2>${x.warn.map(w=>`<p class="al">${w}</p>`).join('')}<div class="two"><label>시작 시각<input class="f" type="time" id="eat" value="${x.a}"></label><label>머무는 시간(분)<input class="f" type="number" inputmode="numeric" id="edu" min="5" max="600" step="5" value="${len||''}"></label></div><label>메모<input class="f" id="eme" maxlength="200" value="${htm(E.memo[k]||'')}" placeholder="예약 번호나 먹고 싶은 메뉴"></label>${chLabel(x)?`<button class="btn chs" data-do="choose" data-k="${htm(k)}">${chLabel(x)}</button>`:''}${o&&!fixed(o)||o&&isMeal(o)?`<form class="own" data-form="own"><h3>목록에 없는 곳으로 바꾸기</h3>${ownF('eow','eol','이름')}<button class="btn s">이곳으로 바꾸기</button></form>`:''}<div class="act">${x.plus||E.pick[k]||E.at[k]||E.dur[k]||E.memo[k]?(x.plus?'':`<button class="btn" data-do="undo" data-k="${htm(k)}">이 일정 처음대로</button>`):''}${x.plus||!fixed(o)?`<button class="btn rd" data-do="off" data-k="${htm(k)}">일정에서 빼기</button>`:''}</div></div>`;
 if(!dl.open)dl.showModal();dl.scrollTop=y};
const newSheet=c=>{
 ed={add:1};const d=D.find(x=>x.n===day),S=d.s.filter(x=>!x.mv),C=Object.keys(P).filter(id=>P[id].rec&&!inPlan(id)&&(!c||P[id].c===c)&&(s=>s&&!s.pick&&s.n===day)(slotFor(id,day)));
 const dl=$('#sheet'),last=S.length?S[S.length-1].key:'';
 $('#sb').innerHTML=`<div class="db ed"><p class="m">1/${d.n} ${d.w}</p><h2>${c==='eat'?'식당 넣기':'일정 추가'}</h2><div class="nd" role="group" aria-label="날짜">${D.map(z=>`<button type="button" data-do="nday" data-v="${z.n}" data-c="${c||''}" aria-pressed="${z.n===d.n}">1/${z.n} ${z.w}</button>`).join('')}</div>${C.length?`<h3>추천에서 고르기</h3><div class="rc">${C.map(pickRow).join('')}</div>`:''}<h3>직접 적기</h3><form class="own" data-form="new">${ownF('nna','nlk','이름')}<div class="two"><label>종류<select class="f" id="nty">${[['eat','식사'],['see','구경'],['bath','온욕']].map(v=>`<option value="${v[0]}"${v[0]===(c||'see')?' selected':''}>${v[1]}</option>`).join('')}</select></label><label>머무는 시간(분)<input class="f" type="number" inputmode="numeric" id="ndu" min="5" max="600" step="5" value="40" required></label></div><label>어느 일정 뒤에<select class="f" id="naf">${S.length?'':''}<option value="${d.n}:start">맨 처음</option>${S.map(x=>`<option value="${htm(x.key)}"${x.key===last?' selected':''}>${x.a} ${x.id?P[[x.id].flat()[0]].t:x.t}</option>`).join('')}</select></label><button class="btn s">일정에 넣기</button></form><p class="note">뒤 일정이 그만큼 밀려요. 이동 시간은 자동으로 더해지지 않으니 길찾기로 확인하고, 필요하면 머무는 시간에 더하세요.</p></div>`;
 if(!dl.open)dl.showModal();dl.scrollTop=0};
/* 바꾼 내용을 저장하고 화면을 다시 그려요 */
const commit=(m,n)=>{
 sweep();keep(EK,E);build();const act=document.activeElement,f=act&&act.dataset&&act.dataset.do?[act.dataset.do,act.dataset.k,act.dataset.v]:null,y=scrollY;draw();scrollTo(0,y);
 const dl=$('#sheet'),id=location.hash.split('/')[1];
 if(dl.open){if(ed&&ed.k)edSheet(ed.k);else if(ed&&ed.add)dl.close();else if(id&&Object.hasOwn(P,id)){const s=dl.scrollTop;sheet(id);dl.scrollTop=s}else dl.close()}
 if(f){const b=[...(dl.open?dl:document).querySelectorAll('[data-do]')].find(z=>z.dataset.do===f[0]&&z.dataset.k===f[1]&&z.dataset.v===f[2]);if(b)b.focus({preventScroll:true})}else if(act&&act.id&&dl.open){const b=$('#'+act.id);if(b)b.focus({preventScroll:true})}
 const w=n&&D.find(x=>x.n===n).s.some(x=>x.warn&&x.warn.length);toast(m+(w?' 시간이 맞지 않는 일정이 있으니 확인하세요.':''))};
const doing={
 choose:s=>chSheet(s.k),
 ch(s){const o=stepOf(s.k).x.o,df=o.id?[o.id].flat():[],c=E.pick[s.k]||'',v=df.length===1&&df[0]===s.v?'':s.v;ed=null;$('#sheet').close();if(c===v)return;
  if(v)E.pick[s.k]=v;else delete E.pick[s.k];commit(s.v?`${P[s.v].t}, 일정에 넣었어요.`:'아직 정하지 않은 일정으로 되돌렸어요.',+s.k.slice(0,2))},
 chg(s){ed=null;$('#sheet').close();doing.add({v:s.v})},
 ed(s){edSheet(s.k);const f=s.own&&$('#eow');if(f){f.closest('form').scrollIntoView({block:'start'});f.focus({preventScroll:true})}},new:s=>newSheet(s.c),
 nday(s){day=+s.v;newSheet(s.c)},
 gs(s){const v=splitShare(($('#'+s.n)||{}).value||'').t;window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v||(D.find(z=>z.n===day)||{}).a||''),'_blank','noopener')},
 pick(s){const n=+s.k.slice(0,2),x=BASE.find(d=>d.n===n).s.find(y=>!y.mv&&keyOf(n,y)===s.k),df=x.id?[x.id].flat():[];
  if(E.pick[s.k]===s.v||(df.length===1&&df[0]===s.v))delete E.pick[s.k];else E.pick[s.k]=s.v;
  commit(E.pick[s.k]?`${P[s.v].t}, 일정에 넣었어요.`:'처음 일정으로 되돌렸어요.',n)},
 add(s){const t=slotFor(s.v,day),a=t&&E.add.find(x=>x.id===s.v&&x.k.startsWith(t.n+':'));if(!t)return;const nm=P[s.v].t;if(a)dropAdd(a.k);else addTo(t.n,s.v,E.pick[t.k]==='off'||t.k.endsWith(':start')?t.k:t.k,t.go);commit(a?`${nm}, 일정에서 뺐어요.`:`${nm}, 일정에 넣었어요.`,t.n)},
 off(s){const x=stepOf(s.k);if(!x)return;if(x.x.plus)dropAdd(s.k);else{resetKey(s.k);E.pick[s.k]='off'}ed=null;$('#sheet').close();commit('일정에서 뺐어요.',x.d.n)},
 back(s){delete E.pick[s.k];commit('다시 넣었어요.',+s.k.slice(0,2))},
 undo(s){resetKey(s.k);commit('처음 일정으로 되돌렸어요.',+s.k.slice(0,2))},
 reset(){if(confirm(`1월 ${day}일에 바꾼 내용을 모두 지우고 처음 일정으로 되돌릴까요?`)){resetDay(day);commit('이날을 처음 일정으로 되돌렸어요.')}},
 share(){const u=location.href.split('#')[0]+'#s='+pack(E),ok=()=>toast('링크를 복사했어요. 다른 기기에서 열고 ‘적용’을 누르세요.'),no=()=>prompt('이 링크를 복사하세요',u);if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:'도쿄 혼자 목욕 여행',url:u}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,no);else no()},
 pub(){const t=JSON.stringify({pick:E.pick,add:E.add,own:E.own},null,1),u='https://github.com/ori-ipsuilji/tokyo-solo-2027/edit/main/share-edits.json',dl=$('#sheet');ed={add:1};
  $('#sb').innerHTML=`<div class="db ed"><h2>공유본에 반영하기</h2><ol class="pubs"><li><b>복사하기</b>를 눌러요.</li><li><b>GitHub에서 열기</b>를 눌러 나오는 칸을 모두 지우고 붙여 넣어요.</li><li><b>Commit changes</b>를 눌러요. 30분쯤 안에 공유본이 바뀌어요.</li></ol><div class="act"><button class="btn s" data-do="pubc">복사하기</button><a class="btn" href="${u}" target="_blank" rel="noopener">GitHub에서 열기 ↗</a></div><label class="note">복사가 안 되면 아래 내용을 길게 눌러 전체 선택해 복사하세요<textarea class="f pubt" id="pubt" readonly rows="6">${htm(t)}</textarea></label><p class="note">공유본에는 장소만 들어가요. 날짜·시각·메모·숙소 근처 가게는 빠지고, 순서는 섞여서 보여요.</p></div>`;
  if(!dl.open)dl.showModal();dl.scrollTop=0},
 pubc(){const t=$('#pubt').value,ok=()=>toast('복사했어요. 이제 GitHub에서 열기를 누르세요.');if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>{$('#pubt').select();toast('아래 내용을 길게 눌러 복사해 주세요.')});else{$('#pubt').select();document.execCommand('copy');ok()}},
 take(){if(got){E=got;got=null;$('#bar').hidden=true;commit('받은 일정을 적용했어요.')}},
 skip(){got=null;$('#bar').hidden=true}
};
let got=null;
const readLink=()=>{const m=/^#s=([\w-]+)$/.exec(location.hash);if(!m)return;
 try{got=clean(unpack(m[1]));$('#bar').innerHTML='<span>옮겨 온 일정이 있어요. 적용하면 이 기기에서 바꾼 일정은 사라져요.</span><button class="btn s" data-do="take">적용</button><button class="btn" data-do="skip">무시</button>';$('#bar').hidden=false}catch{toast('링크를 읽지 못했어요. 다시 복사해 주세요.')}
 history.replaceState(null,'','#plan')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)doing[b.dataset.do](b.dataset)});
$('#sheet').addEventListener('change',e=>{if(!ed||!ed.k)return;const k=ed.k,n=+k.slice(0,2),v=e.target.value,id=e.target.id;
 if(id==='eat'){if(!/^\d\d:\d\d$/.test(v))return;E.at[k]=v;commit('시작 시각을 바꿨어요.',n)}
 else if(id==='edu'){const m=Math.round(+v);if(!(m>=5&&m<=600)){toast('5분에서 600분 사이로 적어 주세요.');return}E.dur[k]=m;commit('머무는 시간을 바꿨어요.',n)}
 else if(id==='eme'){if(v.trim())E.memo[k]=v.trim();else delete E.memo[k];commit('메모를 저장했어요.')}});
$('#sheet').addEventListener('paste',e=>{const n=e.target;if(!n.dataset||!n.dataset.lk)return;const t=(e.clipboardData||{}).getData?e.clipboardData.getData('text'):'';if(!/https:\/\//.test(t))return;
 e.preventDefault();const s=splitShare(t),l=$('#'+n.dataset.lk);if(s.t)n.value=s.t.slice(0,40);if(s.a)n.dataset.a=s.a;if(s.u&&l)l.value=s.u;toast(s.t?'이름과 지도 링크를 나눠 넣었어요.':'지도 링크를 넣었어요. 이름도 적어 주세요.')});
$('#sheet').addEventListener('submit',e=>{e.preventDefault();const t=e.target.dataset.form;
 if(t==='own'&&ed&&ed.k){const v=ownVal('eow','eol');if(!v)return;const s=stepOf(ed.k),c=s.x.o?(isMeal(s.x.o)?'eat':s.x.o.id&&P[[s.x.o.id].flat()[0]].c||'see'):'see';E.pick[ed.k]=addOwn(v.t,c,v.u,v.a);ed=null;$('#sheet').close();commit(`${v.t}, 일정에 넣었어요.`,s.d.n)}
 else if(t==='new'){const v=ownVal('nna','nlk'),m=Math.round(+$('#ndu').value);if(!v||!(m>=5&&m<=600))return;addTo(day,addOwn(v.t,$('#nty').value,v.u,v.a),$('#naf').value);E.dur[E.add[E.add.length-1].k]=m;commit('일정에 넣었어요.',day)}});
/* 움직임: 탭이나 날짜를 바꿀 때만 스크롤에 맞춰 하나씩 나타나요. 일정을 고칠 때는 바로 보여요 */
const RM=matchMedia('(prefers-reduced-motion: reduce)');let anim=true,sx=0,io=null;
const motion=()=>{
 if(io){io.disconnect();io=null}
 const go=anim&&!RM.matches&&'IntersectionObserver' in window;anim=false;
 $('#nav').classList.toggle('bump',go);if(!go)return;
 const app=$('#app');app.style.setProperty('--sx',sx+'px');sx=0;
 io=new IntersectionObserver(es=>{let n=0;es.forEach(e=>{if(!e.isIntersecting)return;e.target.style.setProperty('--d',Math.min(n++,8)*55+'ms');e.target.classList.add('shown');io.unobserve(e.target)})},{rootMargin:'0px 0px -6% 0px'});
 app.querySelectorAll('.ov>li,.dh,.dh+p,.say,.wl,.gl,.tl>li,.card,.wx>li,.todo,.todo li,.leg,.mny,.h2,.vh,.tot,.offs,.act,.chips,.sui,.run li,.fsum').forEach(el=>{el.classList.add('rv');io.observe(el)})};
/* 스크롤: 히어로 그림은 천천히, 시간표 선은 읽은 만큼 채워요 */
let tick=0;
const onScroll=()=>{if(tick)return;tick=requestAnimationFrame(()=>{tick=0;const y=scrollY;
 const w=$('.tlw');if(w){const r=w.getBoundingClientRect(),v=innerHeight*.6;w.style.setProperty('--p',Math.max(0,Math.min(1,(v-r.top)/r.height)).toFixed(4))}
 const nb=$('#nowb');if(nb){const n=$('.tl .now');nb.hidden=!n||Math.abs(n.getBoundingClientRect().top-innerHeight/2)<innerHeight*.45}})};
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll);
const score=()=>{const f=fareAll();$('#score').innerHTML=`<div><dt>여행</dt><dd>${D.length}<small>일</small></dd></div><div><dt>입수</dt><dd>${dives()}<small>번</small></dd></div><div><dt>교통비</dt><dd>${f.s.toLocaleString()}<small>엔</small></dd></div>`};
$('#go').addEventListener('click',()=>$('#app').scrollIntoView({behavior:RM.matches?'auto':'smooth'}));
const draw=()=>{$('#hero').hidden=tab!=='all';document.body.classList.toggle('nh',tab!=='all');if(tab==='all')score();$('#nav').innerHTML=T.map(([k,t])=>`<a href="#${k}" ${k===tab?'aria-current="page"':''}>${ic(k)}${t}</a>`).join('');$('#app').innerHTML=V[tab]()+'<p class="sig">'+dk()+'김오리 · 오늘도 잘 담가졌습니다!</p>'+(isTrip&&tab==='plan'&&day===+tokyo.slice(8)?'<button id="nowb" class="nowb" hidden>지금 일정으로</button>':'');total();motion();onScroll()};
let first=true;
const route=()=>{readLink();let [t,id]=location.hash.slice(1).split('/');
 let dn=0;if(/^d1[0-6]$/.test(t)){dn=+t.slice(1)!==day;day=+t.slice(1);t='plan'}
 if(!Object.hasOwn(V,t))t='all';
 if(t!==tab&&!first&&$('#sheet').open){ed=null;$('#sheet').close()}
 if(t!==tab||first||dn){tab=t;anim=true;draw();if(!first)scrollTo(0,0)}first=false;
 if(id&&Object.hasOwn(P,id))sheet(id);else if($('#sheet').open&&!ed)$('#sheet').close()};
addEventListener('hashchange',route);
const tidy=()=>{if(location.hash.includes('/'))history.replaceState(null,'','#'+tab)},shut=()=>{$('#sheet').close();tidy()};
$('#sheet').addEventListener('close',()=>{ed=null;tidy()});
$('#sheet').addEventListener('click',e=>{if(e.target===$('#sheet')||e.target.closest('[data-close]'))shut()});
$('#app').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
 if(b.id==='nowb'){const n=$('.tl .now');if(n)n.scrollIntoView({behavior:RM.matches?'auto':'smooth',block:'center'});return}
 if(s.day){if(+s.day===day)return;sx=+s.day>day?28:-28;day=+s.day;anim=true;const y=$('.days').getBoundingClientRect().top<=70;draw();if(y)$('#app').scrollIntoView();$(`[data-day="${day}"]`).focus({preventScroll:true})}
 else if(s.fil!=null){fil[tab]=s.fil;anim=true;draw()}
 else if(s.del){B.ext.splice(+s.del,1);saveB();draw()}});
$('#app').addEventListener('input',e=>{const t=e.target;if(t.dataset.amt){B.amt[t.dataset.amt]=t.value===''?null:Math.max(0,+t.value);saveB();total()}else if(t.id==='fx'&&+t.value>0){B.fx=+t.value/100;saveB();total()}});
$('#app').addEventListener('submit',e=>{e.preventDefault();const n=$('#en').value.trim();if(!n)return;B.ext.push([n,+$('#ey').value]);saveB();draw();$('#en').focus()});
/* 낮밤 바꾸기: 고른 값은 이 기기에 기억해요. 고르기 전에는 기기 설정을 따라요 */
const TK='tokyo-solo-2027-theme',html=document.documentElement;
const paint=t=>{html.dataset.theme=t;$('#theme').setAttribute('aria-label',t==='dark'?'낮 화면으로 바꾸기':'밤 화면으로 바꾸기');$('meta[name=theme-color]').content=t==='dark'?'#141d3a':'#edf6f6'};
$('#theme').addEventListener('click',()=>{const t=html.dataset.theme==='dark'?'light':'dark';html.classList.add('tswap');paint(t);keep(TK,t);setTimeout(()=>html.classList.remove('tswap'),450)});
paint(html.dataset.theme==='dark'?'dark':'light');
route();loadWx();
}
