{
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const done=load('tokyo-solo-2027',{}),B=Object.assign({fx:8.2,amt:{},ext:[],todo:{}},load('tokyo-solo-2027-more',{}));
const saveB=()=>keep('tokyo-solo-2027-more',B);
const yen=n=>Math.round(n).toLocaleString('ko-KR')+'엔';
const I={plan:'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',sauna:'M8 3c-2 3 2 4 0 7M12 3c-2 3 2 4 0 7M16 3c-2 3 2 4 0 7M4 14h16M6 14l1 6h10l1-6',food:'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 1-3 4-3 7h3zv18',see:'M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2',wx:'M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.500 4.500 0 0 0 1 9z',move:'M6 4h12v12H6zM6 10h12M9 20l1.500-4M15 20l-1.500-4',cost:'M12 12v8M8 13h8M8 16.500h8M7 4l5 8 5-8',go:'M9 5l7 7-7 7'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const T=[['plan','일정'],['sauna','사우나'],['food','식당'],['see','구경'],['wx','날씨'],['move','이동'],['cost','경비']];
const CN={bath:'사우나·목욕탕',eat:'식당',see:'구경·쇼핑'};
const ids=d=>d.p.flat(),dayOf=id=>D.find(d=>ids(d).includes(id));
const q=id=>P[id].q||P[id].ja,map=id=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q(id));
const dir=(a,b)=>`https://www.google.com/maps/dir/?api=1&travelmode=transit${a?'&origin='+encodeURIComponent(q(a)):''}&destination=${encodeURIComponent(q(b))}`;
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
const item=id=>{const p=P[id];return `<a class="o" href="#${tab}/${id}"><b>${p.t}${p.s?` <small>${p.s}</small>`:''}</b><div><span class="k ${p.c}">${p.c==='bath'?'온욕':p.c==='eat'?'식사':p.g}</span>${tags(p)}</div><span>${[p.h,p.dur&&'머무는 시간 '+p.dur].filter(Boolean).join(' · ')}</span>${p.warn?`<span class="w">${p.warn}</span>`:''}</a>`};
const list=(c,h,s,fs)=>{
 const f=fil[tab]||'',hit=(id,p)=>!f||(f==='ok'?p.ok:f==='cover'?p.cover:f==='am'?/^0[689]:/.test(p.h||'')||id==='matsumotoyu':p.g===f);
 const L=D.flatMap(d=>ids(d).filter(id=>P[id].c===c&&hit(id,P[id])).map(id=>[d,id,P[id]]));
 return `<header class="vh"><h1>${h}</h1><p>${s}</p></header>${chips(fs)}<div class="grid">${L.map(([d,id,p])=>`<a class="card" href="#${tab}/${id}"><div class="nor ${c}" aria-hidden="true"><span lang="ja">${p.ja}</span></div><div class="cb"><p class="m">1/${d.n} ${d.w} · ${p.st}</p><h2>${p.t}${p.s?` <small>${p.s}</small>`:''}</h2>${tags(p)}<p>${p.d}</p><dl class="kv">${[['시간',p.h],['요금',p.fee],[c==='eat'?'메뉴':'구성',c==='bath'?p.rooms.slice(0,3).map(r=>r[0]).join(', '):c==='eat'&&id!=='iseebi'?p.menu[0]:'']].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl></div></a>`).join('')}</div>`};
const amt=id=>id in B.amt?B.amt[id]:P[id].y;
const V={
plan(){const d=D.find(x=>x.n===day),w=wxOf(d.n,d.c[0]);
 return dayTabs()+`<div class="dh"><h2>1/${d.n} ${d.w}</h2><b>${d.a}</b></div><a class="wl" href="#wx"><b>${CITY[d.c[0]][0]} ${w.b}</b><span>${w.s}</span></a><ul>${d.p.map((x,i)=>{const k=d.n+'-'+i,a=[x].flat();return `<li class="row${done[k]?' done':''}"><input type="checkbox" data-done="${k}" id="c${k}" aria-label="${a.map(y=>P[y].t).join(' 또는 ')} 다녀옴" ${done[k]?'checked':''}><div class="${a[1]?'two':''}">${a.map(item).join('')}</div>${ic('go')}</li>`}).join('')}</ul>
 <section class="todo"><h2>떠나기 전에</h2><ul>${TODO.map(([id,t,s])=>`<li><input type="checkbox" id="t${id}" data-todo="${id}" aria-label="${t}" ${B.todo[id]?'checked':''}><a href="#plan/${id}"><b>${t}</b><span>${s}</span></a></li>`).join('')}</ul></section>`},
sauna:()=>list('bath','사우나·목욕탕','여성 쪽 시설을 기준으로 정리했어요. 누르면 사우나실과 냉탕, 주의할 점이 나와요.',[['','전체'],['am','아침부터'],['ok','타투 가능'],['cover','타투 가리기']]),
food:()=>list('eat','식당','누르면 메뉴와 예산, 주의할 점이 나와요.',[['','전체'],...[...new Set(Object.values(P).filter(p=>p.c==='eat').map(p=>p.g))].map(g=>[g,g])]),
see:()=>list('see','구경·쇼핑','전시와 산책, 들를 가게예요.',[['','전체'],['전시','전시'],['산책','산책'],['쇼핑','쇼핑']]),
wx:()=>`<header class="vh"><h1>날씨</h1><p>예년에는 낮 10° 안팎, 아침 0° 안팎이었어요. 2주 안으로 다가온 날짜는 실제 예보로 자동으로 바뀌어요.</p></header><ul class="wx">${D.map(d=>`<li><div class="d">1/${d.n} ${d.w}</div><div><div class="ct">${d.c.map(c=>{const w=wxOf(d.n,c);return `<div>${CITY[c][0]}<b>${w.b}</b><span>${w.s}</span></div>`}).join('')}</div><p>${d.wx}</p></div></li>`).join('')}</ul><h2 class="h2">해 뜨고 지는 시각</h2><p>일주일 내내 06:50쯤 뜨고 16:50쯤 져요. 바다와 벚꽃은 이 시각에 맞추면 좋아요.</p><div class="act"><a class="btn" target="_blank" rel="noopener" href="https://www.jma.go.jp/bosai/forecast/">일본 기상청 예보</a></div><p class="note">낮 최고와 아침 최저 순서예요. 예년 평균은 2017~2026년 1월 10일~16일 기록으로 계산했어요. 자료: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p>`,
move(){const d=D.find(x=>x.n===day),a0=ids(d)[0];
 return dayTabs()+`<div class="dh"><h2>1/${d.n} ${d.w} 이동</h2><b>${d.a}</b></div><p>누르면 구글 지도의 대중교통 길찾기가 열려요. 걸리는 시간은 출발할 때 확인하세요.</p><h2 class="h2">첫 장소로</h2><div class="leg"><div><b>${P[a0].t}</b><span>${P[a0].st}</span></div><a class="btn s" target="_blank" rel="noopener" href="${dir('',a0)}">지금 위치에서</a></div>${d.p[1]?'<h2 class="h2">다음 장소로</h2>':''}${d.p.slice(1).map((x,i)=>{const a=[d.p[i]].flat()[0];return [x].flat().map(b=>`<div class="leg"><div><b>${P[a].t} → ${P[b].t}</b><span>${P[b].st}</span></div><a class="btn" target="_blank" rel="noopener" aria-label="${P[a].t}에서 ${P[b].t} 길찾기" href="${dir(a,b)}">길찾기</a></div>`).join('')}).join('')}<p class="note">메모에 적은 순서대로 이었어요.</p>`},
cost:()=>`<header class="vh"><h1>경비</h1><p>금액은 바로 고칠 수 있고 이 기기에만 저장돼요. 빈칸은 아직 정하지 못한 금액이에요.</p></header><div class="tot" id="tot"></div>${D.map(d=>`<h2 class="h2">1/${d.n} ${d.w}</h2>${d.p.map(x=>{const a=[x].flat(),p=P[a[0]];return p.y===undefined?'':`<label class="mny"><span>${a.map(y=>P[y].t).join(' 또는 ')}<small>${p.fee||'금액 미정'}${p.from==='web'?' · 조사한 값':''}</small></span><input class="f" id="m${a[0]}" type="number" inputmode="numeric" min="0" data-amt="${a[0]}" value="${amt(a[0])??''}"><i>엔</i></label>`}).join('')}`).join('')}
 <h2 class="h2">직접 추가</h2>${B.ext.map((e,i)=>`<div class="mny"><span>${esc(e[0])}</span><b>${yen(+e[1]||0)}</b><button class="x" data-del="${i}" aria-label="${esc(e[0])} 삭제">삭제</button></div>`).join('')}<form class="add"><input class="f" id="en" aria-label="항목" placeholder="교통비, 숙소" required><input class="f" id="ey" aria-label="금액(엔)" type="number" inputmode="numeric" min="0" placeholder="엔" required><button class="btn s">추가</button></form>
 <h2 class="h2">환율</h2><label class="mny"><span>100엔에 몇 원<small>계획용 환율이에요. 실제 환율로 바꿔 쓰세요.</small></span><input class="f" id="fx" type="number" inputmode="decimal" min="1" step="any" value="${+(B.fx*100).toFixed(2)}"><i>원</i></label>`
};
const total=()=>{const el=$('#tot');if(!el)return;const s={bath:0,eat:0,see:0,ext:0};let miss=0;
 D.forEach(d=>d.p.forEach(x=>{const id=[x].flat()[0];if(P[id].y===undefined)return;const v=amt(id);if(v==null)miss++;else s[P[id].c]+=+v}));
 B.ext.forEach(e=>s.ext+=+e[1]||0);const t=s.bath+s.eat+s.see+s.ext;
 el.innerHTML=`예상 합계<b>${yen(t)}</b>약 ${Math.round(t*B.fx).toLocaleString('ko-KR')}원<div class="sp"><span>온욕 ${yen(s.bath)}</span><span>식사 ${yen(s.eat)}</span><span>구경 ${yen(s.see)}</span><span>직접 추가 ${yen(s.ext)}</span></div>${miss?`<div>미정 ${miss}건은 빠져 있어요</div>`:''}`};
const sheet=id=>{const p=P[id],d=dayOf(id),dl=$('#sheet');
 $('#sb').innerHTML=`<div class="nor ${p.c}" aria-hidden="true"><span lang="ja">${p.ja}</span></div><div class="db"><p class="m">1/${d.n} ${d.w} · ${CN[p.c]}</p><h2>${p.t}</h2>${p.s?`<p>${p.s}</p>`:''}${p.warn?`<p class="al">${p.warn}</p>`:''}<p>${p.d}</p><dl class="kv">${[['시간',p.h],['머물기',p.dur],['요금',p.fee],['역',p.st],['타투',p.c==='bath'?p.tat||'규정을 확인하지 못했어요':'']].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>${p.rooms?`<h3>시설 구성</h3><dl class="kv rm">${p.rooms.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>`:''}${p.menu?`<h3>${id==='iseebi'?'가게 후보':'메뉴'}</h3><ul>${p.menu.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${p.tips?`<h3>알아 둘 것</h3><ul>${p.tips.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<div class="act"><a class="btn s" target="_blank" rel="noopener" href="${map(id)}">구글 지도</a><a class="btn" target="_blank" rel="noopener" href="${dir('',id)}">길찾기</a></div>${p.src.length?`<h3>참고한 곳</h3><ul>${p.src.map(s=>`<li><a target="_blank" rel="noopener" href="${s[1]}">${s[0]}</a></li>`).join('')}</ul>`:''}</div>`;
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
$('#app').addEventListener('change',e=>{const s=e.target.dataset;if(s.done){done[s.done]=e.target.checked;keep('tokyo-solo-2027',done);e.target.closest('li').classList.toggle('done',e.target.checked)}else if(s.todo){B.todo[s.todo]=e.target.checked;saveB()}});
$('#app').addEventListener('input',e=>{const t=e.target;if(t.dataset.amt){B.amt[t.dataset.amt]=t.value===''?null:Math.max(0,+t.value);saveB();total()}else if(t.id==='fx'&&+t.value>0){B.fx=+t.value/100;saveB();total()}});
$('#app').addEventListener('submit',e=>{e.preventDefault();const n=$('#en').value.trim();if(!n)return;B.ext.push([n,+$('#ey').value]);saveB();draw();$('#en').focus()});
route();loadWx();
}
