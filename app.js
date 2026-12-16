{
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const B=Object.assign({fx:8.2,amt:{},ext:[]},load('tokyo-solo-2027-more',{}));
const saveB=()=>keep('tokyo-solo-2027-more',B);
const yen=n=>Math.round(n).toLocaleString('ko-KR')+'엔';
const I={plan:'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',sauna:'M8 3c-2 3 2 4 0 7M12 3c-2 3 2 4 0 7M16 3c-2 3 2 4 0 7M4 14h16M6 14l1 6h10l1-6',food:'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 1-3 4-3 7h3zv18',see:'M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2',wx:'M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.500 4.500 0 0 0 1 9z',move:'M6 4h12v12H6zM6 10h12M9 20l1.500-4M15 20l-1.500-4',cost:'M12 12v8M8 13h8M8 16.500h8M7 4l5 8 5-8',prep:'M6 4h12v17H6zM9 2h6v4H9zM9 11h6M9 15h6',go:'M9 5l7 7-7 7'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const T=[['plan','일정'],['sauna','사우나'],['food','식당'],['see','구경'],['wx','날씨'],['move','이동'],['cost','경비'],['prep','준비']];
const CN={bath:'사우나·목욕탕',eat:'식당',see:'구경·쇼핑'};
const ids=d=>d.p.flat(),dayOf=id=>D.find(d=>P[id].rec?d.n===P[id].dn:ids(d).includes(id));
const q=id=>P[id].q||P[id].ja,map=id=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q(id));
const route2=(a,b,walk)=>`https://www.google.com/maps/dir/?api=1&travelmode=${walk?'walking':'transit'}${a?'&origin='+encodeURIComponent(a):''}&destination=${encodeURIComponent(b)}`,dir=(a,b)=>route2(a?q(a):'',q(b));
/* 시간표에서 이동 앞뒤 장소를 찾아 길찾기를 만들어요 */
const one=x=>[x.id].flat()[0],name=x=>x.id?P[one(x)].t:x.t,where=x=>x?x.id?q(one(x)):x.r||x.q:'';
const leg=(d,i)=>{const x=d.s[i],p=d.s.slice(0,i).reverse().find(y=>!y.mv),n=d.s.slice(i+1).find(y=>!y.mv);return {x,from:x.from||(x.first?HOME:where(p)),to:x.to||(x.last?HOME:where(n)),fn:x.from?'':p?name(p):'숙소',tn:x.to?'':x.last?'숙소':n?name(n):''}};

const jst=t=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo'}).format(t),tokyo=jst(Date.now()),isTrip=tokyo>='2027-01-10'&&tokyo<='2027-01-16';
let tab='plan',day=isTrip?+tokyo.slice(8):10;const fil={};
const tags=p=>p.cover?'<span class="k tt">타투 가리기</span>':'';
const dayTabs=()=>`<div class="days" role="group" aria-label="날짜">${D.map(d=>`<button data-day="${d.n}" aria-pressed="${d.n===day}"><b>${d.n}</b>${d.w}</button>`).join('')}</div>`;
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

/* 화면 */
const item=(d,x,i)=>{
 const now=isNow(d,x);
 if(x.mv){const l=leg(d,i);return `<li class="mv"><time>${x.a}</time><div><span>${x.mv}</span>${x.x?`<small>${x.x}</small>`:''}</div>${l.to?`<a target="_blank" rel="noopener" aria-label="${x.mv} 길찾기" href="${route2(l.from,l.to,/^(걸어서|같은)/.test(x.mv))}">길찾기</a>`:''}</li>`}
 const a=x.id?[x.id].flat():[],c=x.id?P[a[0]].c:x.k==='식사'?'eat':'see',k=x.id?(c==='bath'?'온욕':c==='eat'?'식사':P[a[0]].g):x.k,tag=`<span class="k ${c}">${k}</span>`;
 return `<li class="st ${c}"><time>${x.a}${x.b?`<small>${x.b}</small>`:''}</time><div>${now?'<span class="k tt">지금</span>':''}${a.length?a.map((y,j)=>`<a class="o" href="#${tab}/${y}"><b>${P[y].t}${ic('go')}</b>${P[y].s?`<small>${P[y].s}</small>`:''}</a>`).join('<i class="or">또는</i>'):`<b>${x.t}</b>`}<p>${tag}${a.length?tags(P[a[0]]):''}${x.x}</p>${a.length===1&&P[a[0]].warn?`<p class="w">${P[a[0]].warn}</p>`:''}${a.length?'':`<a class="mp" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.q)}">지도에서 보기</a>`}${x.f?`<div class="rc"><span>${x.fl||(x.k==='식사'?'추천 맛집':'근처 명물')}</span>${x.f.map(y=>`<a href="#${tab}/${y}"><b>${P[y].t}</b><small>${P[y].s}</small></a>`).join('')}</div>`:''}</div></li>`};
const isNow=(d,x)=>{if(!x.b||tokyo!=='2027-01-'+d.n)return false;const t=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(Date.now());return t>=x.a&&(t<x.b||x.b<x.a)};
const card=([d,id,p])=>`<a class="card" href="#${tab}/${id}"><div class="nor ${p.c}${p.rec?' rec':''}" aria-hidden="true"><span lang="ja">${p.ja}</span></div><div class="cb"><p class="m">${d?`1/${d.n} ${d.w} · `:''}${p.st}</p><h2>${p.t}${p.s?` <small>${p.s}</small>`:''}</h2>${tags(p)}<p>${p.d}</p><dl class="kv">${[['시간',p.h],['요금',p.fee],[p.c==='eat'?'메뉴':'구성',p.c==='bath'?p.rooms.slice(0,3).map(r=>r[0]).join(', '):p.c==='eat'&&id!=='iseebi'&&p.menu?p.menu[0]:'']].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl></div></a>`;
const list=(c,h,s,fs)=>{
 const f=fil[tab]||'',hit=(id,p)=>!f||(f==='ok'?p.ok:f==='cover'?p.cover:f==='am'?/^0[689]:/.test(p.h||'')||id==='matsumotoyu':p.g===f);
 const L=D.flatMap(d=>ids(d).filter(id=>P[id].c===c&&hit(id,P[id])).map(id=>[d,id,P[id]]));
 return `<header class="vh"><h1>${h}</h1><p>${s}</p></header>${chips(fs)}<div class="grid">${L.map(card).join('')}</div>`};
const amt=id=>id in B.amt?B.amt[id]:P[id].y;
const V={
plan(){const d=D.find(x=>x.n===day),w=wxOf(d.n,d.c[0]);
 return dayTabs()+`<div class="dh"><h2>1/${d.n} ${d.w}</h2><b>${d.a}</b></div><p>${d.l}</p><a class="wl" href="#wx"><b>${CITY[d.c[0]][0]} ${w.b}</b><span>${w.s}</span></a><ol class="tl">${d.s.map((x,i)=>item(d,x,i)).join('')}</ol><p class="note">이동시간은 구글 지도 조회값에 여유를 더한 계획값이에요. 숙소를 오가는 시간은 하마마쓰초역 기준이에요.</p>`},
sauna:()=>list('bath','사우나·목욕탕','여성 쪽 시설을 기준으로 정리했어요. 누르면 사우나실과 냉탕, 주의할 점이 나와요.',[['','전체'],['am','아침부터'],['ok','타투 가능'],['cover','타투 가리기']]),
food:()=>{const f=fil.food||'',ar=[...new Set(REC.map(id=>P[id].ar))],R=REC.filter(id=>f===''||f==='rec'||P[id].ar===f);
 return `<header class="vh"><h1>식당</h1><p>골라둔 곳은 일정에 고정했고, 지역 명물은 비어 있는 끼니와 간식으로 골라 먹을 수 있게 모았어요.</p></header>${chips([['','전체'],['mine','골라둔 곳'],['rec','추천 전체'],...ar.map(x=>[x,x])])}${f===''||f==='mine'?`<h2 class="h2">골라둔 곳</h2><div class="grid">${D.flatMap(d=>ids(d).filter(id=>P[id].c==='eat').map(id=>[d,id,P[id]])).map(card).join('')}</div>`:''}${f==='mine'?'':`<h2 class="h2">지역 명물 추천</h2><div class="grid">${R.map(id=>[dayOf(id),id,P[id]]).map(card).join('')}</div>`}<p class="note">추천 가게의 영업시간은 2026년 12월에 조사했어요. 가기 전에 한 번 더 확인하세요.</p>`},
see:()=>list('see','구경·쇼핑','전시와 산책, 들를 가게예요.',[['','전체'],['전시','전시'],['산책','산책'],['쇼핑','쇼핑']]),
wx:()=>`<header class="vh"><h1>날씨</h1><p>예년에는 낮 10° 안팎, 아침 0° 안팎이었어요. 2주 안으로 다가온 날짜는 실제 예보로 자동으로 바뀌어요.</p></header><ul class="wx">${D.map(d=>`<li><div class="d">1/${d.n} ${d.w}</div><div><div class="ct">${d.c.map(c=>{const w=wxOf(d.n,c);return `<div>${CITY[c][0]}<b>${w.b}</b><span>${w.s}</span></div>`}).join('')}</div><p>${d.wx}</p></div></li>`).join('')}</ul><h2 class="h2">해 뜨고 지는 시각</h2><p>일주일 내내 06:50쯤 뜨고 16:50쯤 져요. 바다와 벚꽃은 이 시각에 맞추면 좋아요.</p><div class="act"><a class="btn" target="_blank" rel="noopener" href="https://www.jma.go.jp/bosai/forecast/">일본 기상청 예보</a></div><p class="note">낮 최고와 아침 최저 순서예요. 예년 평균은 2017~2026년 1월 10일~16일 기록으로 계산했어요. 자료: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p>`,
prep:()=>`<header class="vh"><h1>떠나기 전에</h1><p>예약하거나 확인할 것과 숙소에서 기억할 것을 모았어요. 예약 항목을 누르면 가게 정보가 나와요.</p></header><section class="todo"><h2>예약하고 확인할 것</h2><ul>${TODO.map(([id,t,s])=>`<li><a href="#prep/${id}"><b>${t}</b><span>${dayOf(id)?`1/${dayOf(id).n} ${dayOf(id).w} · `:''}${s}</span></a></li>`).join('')}</ul></section><section class="todo"><h2>숙소에서 기억할 것</h2><ul>${STAY.map(([t,s])=>`<li class="sr"><b>${t}</b><span>${s}</span></li>`).join('')}</ul></section>`,
move(){const d=D.find(x=>x.n===day),L=d.s.map((x,i)=>x.mv?leg(d,i):0).filter(Boolean);
 return dayTabs()+`<div class="dh"><h2>1/${d.n} ${d.w} 이동</h2><b>${d.a}</b></div><p>누르면 구글 지도 길찾기가 열려요. 출발할 때 실제 열차 시각을 확인하세요.</p><div style="margin-top:16px">${L.map(l=>`<div class="leg"><div><b>${l.x.a} ${l.fn&&l.tn?l.fn+' → '+l.tn:l.x.mv}</b>${l.fn&&l.tn?`<span>${l.x.mv}</span>`:''}</div>${l.to?`<a class="btn" target="_blank" rel="noopener" aria-label="${l.x.mv} 길찾기" href="${route2(l.from,l.to,/^(걸어서|같은)/.test(l.x.mv))}">길찾기</a>`:''}</div>`).join('')}</div>`},
cost:()=>`<header class="vh"><h1>경비</h1><p>금액은 바로 고칠 수 있고 이 기기에만 저장돼요. 빈칸은 아직 정하지 못한 금액이에요.</p></header><div class="tot" id="tot"></div>${D.map(d=>`<h2 class="h2">1/${d.n} ${d.w}</h2>${d.p.map(x=>{const a=[x].flat(),p=P[a[0]];return p.y===undefined?'':`<label class="mny"><span>${a.map(y=>P[y].t).join(' 또는 ')}<small>${p.fee||'금액 미정'}${p.from==='web'?' · 조사한 값':''}</small></span><input class="f" id="m${a[0]}" type="number" inputmode="numeric" min="0" data-amt="${a[0]}" value="${amt(a[0])??''}"><i>엔</i></label>`}).join('')}`).join('')}
 <h2 class="h2">직접 추가</h2>${B.ext.map((e,i)=>`<div class="mny"><span>${esc(e[0])}</span><b>${yen(+e[1]||0)}</b><button class="x" data-del="${i}" aria-label="${esc(e[0])} 삭제">삭제</button></div>`).join('')}<form class="add"><input class="f" id="en" aria-label="항목" placeholder="교통비, 숙소" required><input class="f" id="ey" aria-label="금액(엔)" type="number" inputmode="numeric" min="0" placeholder="엔" required><button class="btn s">추가</button></form>
 <h2 class="h2">환율</h2><label class="mny"><span>100엔에 몇 원<small>계획용 환율이에요. 실제 환율로 바꿔 쓰세요.</small></span><input class="f" id="fx" type="number" inputmode="decimal" min="1" step="any" value="${+(B.fx*100).toFixed(2)}"><i>원</i></label>`
};
const total=()=>{const el=$('#tot');if(!el)return;const s={bath:0,eat:0,see:0,ext:0};let miss=0;
 D.forEach(d=>d.p.forEach(x=>{const id=[x].flat()[0];if(P[id].y===undefined)return;const v=amt(id);if(v==null)miss++;else s[P[id].c]+=+v}));
 B.ext.forEach(e=>s.ext+=+e[1]||0);const t=s.bath+s.eat+s.see+s.ext;
 el.innerHTML=`예상 합계<b>${yen(t)}</b>약 ${Math.round(t*B.fx).toLocaleString('ko-KR')}원<div class="sp"><span>온욕 ${yen(s.bath)}</span><span>식사 ${yen(s.eat)}</span><span>구경 ${yen(s.see)}</span><span>직접 추가 ${yen(s.ext)}</span></div>${miss?`<div>미정 ${miss}건은 빠져 있어요</div>`:''}`};
const sheet=id=>{const p=P[id],d=dayOf(id),dl=$('#sheet');
 $('#sb').innerHTML=`<div class="nor ${p.c}" aria-hidden="true"><span lang="ja">${p.ja}</span></div><div class="db"><p class="m">${d?`1/${d.n} ${d.w} · `:''}${p.rec?'추천 맛집':CN[p.c]}</p><h2>${p.t}</h2>${p.s?`<p>${p.s}</p>`:''}${p.warn?`<p class="al">${p.warn}</p>`:''}<p>${p.d}</p><dl class="kv">${[['시간',p.h],['머물기',p.dur],['요금',p.fee],['역',p.st],['타투',p.c==='bath'?p.tat||'규정을 확인하지 못했어요':'']].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>${p.rooms?`<h3>시설 구성</h3><dl class="kv rm">${p.rooms.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>`:''}${p.menu?`<h3>${id==='iseebi'?'가게 후보':'메뉴'}</h3><ul>${p.menu.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${p.tips?`<h3>알아 둘 것</h3><ul>${p.tips.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<div class="act"><a class="btn s" target="_blank" rel="noopener" href="${map(id)}">구글 지도</a><a class="btn" target="_blank" rel="noopener" href="${dir('',id)}">길찾기</a></div>${p.src.length?`<h3>참고한 곳</h3><ul>${p.src.map(s=>`<li><a target="_blank" rel="noopener" href="${s[1]}">${s[0]}</a></li>`).join('')}</ul>`:''}</div>`;
 if(!dl.open)dl.showModal();dl.scrollTop=0};
const draw=()=>{$('#hero').hidden=tab!=='plan';$('#nav').innerHTML=T.map(([k,t])=>`<a href="#${k}" ${k===tab?'aria-current="page"':''}>${ic(k)}${t}</a>`).join('');$('#app').innerHTML=V[tab]();total()};
let first=true;
const route=()=>{let [t,id]=location.hash.slice(1).split('/');
 if(/^d1[0-6]$/.test(t)){day=+t.slice(1);t='plan'}
 if(!Object.hasOwn(V,t))t='plan';
 if(t!==tab||first){tab=t;draw();if(!first)scrollTo(0,0)}first=false;
 if(id&&Object.hasOwn(P,id))sheet(id);else if($('#sheet').open)$('#sheet').close()};
addEventListener('hashchange',route);
const tidy=()=>{if(location.hash.includes('/'))history.replaceState(null,'','#'+tab)},shut=()=>{$('#sheet').close();tidy()};
$('#sheet').addEventListener('close',tidy);
$('#sheet').addEventListener('click',e=>{if(e.target===$('#sheet')||e.target.closest('[data-close]'))shut()});
$('#app').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
 if(s.day){day=+s.day;const y=$('.days').getBoundingClientRect().top<=70;draw();if(y)$('#app').scrollIntoView();$(`[data-day="${day}"]`).focus({preventScroll:true})}
 else if(s.fil!=null){fil[tab]=s.fil;draw()}
 else if(s.del){B.ext.splice(+s.del,1);saveB();draw()}});
$('#app').addEventListener('input',e=>{const t=e.target;if(t.dataset.amt){B.amt[t.dataset.amt]=t.value===''?null:Math.max(0,+t.value);saveB();total()}else if(t.id==='fx'&&+t.value>0){B.fx=+t.value/100;saveB();total()}});
$('#app').addEventListener('submit',e=>{e.preventDefault();const n=$('#en').value.trim();if(!n)return;B.ext.push([n,+$('#ey').value]);saveB();draw();$('#en').focus()});
route();loadWx();
}
