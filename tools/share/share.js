/* 공유용 페이지: 날마다 들르는 곳을 보여 주고, 누르면 자세히 */
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CN={bath:'목욕탕·사우나',eat:'맛집',see:'구경'},F=[['','전체'],['bath','입수'],['eat','맛집'],['see','구경']];
const map=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
let f='',DV={};{let n=0;S.days.forEach(d=>d.L.forEach(x=>{if(x.id&&S.spots[x.id].c==='bath'&&!(x.id in DV))DV[x.id]=++n}))}
const cat=x=>x.id?S.spots[x.id].c:'see';
const draw=()=>{
 $('#app').innerHTML=`<div class="vh"><h1>날마다 들르는 곳</h1><p>일주일 동안 들르는 목욕탕과 맛집, 구경거리예요. 이름을 누르면 영업시간과 지도를 볼 수 있어요.</p></div>
 <div class="chips" role="group" aria-label="골라 보기">${F.map(([v,t])=>`<button data-f="${v}" aria-pressed="${f===v}">${t}</button>`).join('')}</div>
 <ol class="ov">${S.days.map(d=>{const L=d.L.filter(x=>!f||cat(x)===f);return L.length?`<li><div class="ovc"><div class="oh"><b>${d.n}일차</b></div><p class="oa">${esc(d.a)}</p><ul>${L.map(x=>{const p=x.id&&S.spots[x.id];return `<li class="${cat(x)}">${p?`<button class="sp" data-id="${x.id}"><span>${esc(p.t)}${DV[x.id]?` <small>입수 ${DV[x.id]}</small>`:''}</span><i>${CN[p.c]}${p.st?' · '+esc(p.st):''}</i></button>`:`<a class="sp" href="${map(x.q||x.t)}" target="_blank" rel="noopener"><span>${esc(x.t)}</span><i>산책 · 지도 열기 ↗</i></a>`}</li>`}).join('')}</ul></div></li>`:''}).join('')}</ol>
 <p class="note">계획한 일정이라 현지에서 바뀔 수 있어요. 영업시간과 요금은 2026년 12월에 확인한 정보예요. 가기 전에 공식 안내를 한 번 더 확인하세요.</p>
 <p class="sig"><svg class="dk"><use href="#duck"/></svg>오리입수일지 · 오늘도 잘 담가졌습니다!</p>`};
const sheet=id=>{const p=S.spots[id];
 $('#sb').innerHTML=`<div class="nor ${p.c}" aria-hidden="true"><svg class="dk"><use href="#duck"/></svg><small>${CN[p.c]}</small><span lang="ja">${esc(p.ja||p.t)}</span></div><div class="db"><p class="m">${CN[p.c]}${DV[id]?` · 입수 ${DV[id]}번째`:''}</p><h2>${esc(p.t)}</h2>${p.s?`<p>${esc(p.s)}</p>`:''}${p.warn?`<p class="al">${esc(p.warn)}</p>`:''}${p.d?`<p>${esc(p.d)}</p>`:''}<dl class="kv">${[['시간',p.h],['요금',p.fee],['역',p.st],['타투',p.c==='bath'?p.tat:'']].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>${p.rooms&&p.rooms.length?`<h3>시설 구성</h3><dl class="kv rm">${p.rooms.map(r=>`<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>`:''}${p.menu?`<h3>메뉴</h3><ul>${p.menu.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${p.tips?`<h3>알아 둘 것</h3><ul>${p.tips.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<div class="act"><a class="btn s" target="_blank" rel="noopener" href="${map(p.q)}">구글 지도</a></div>${p.src?`<p class="note">자료: ${p.src.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(' · ')}</p>`:''}</div>`;
 const dl=$('#sheet');if(!dl.open)dl.showModal();dl.scrollTop=0};
document.addEventListener('click',e=>{const b=e.target.closest('[data-f],[data-id],[data-close]');if(!b)return;
 if(b.dataset.close!==undefined||b===$('#sheet'))return $('#sheet').close();
 if(b.dataset.id)return sheet(b.dataset.id);f=b.dataset.f;draw()});
$('#sheet').addEventListener('click',e=>{if(e.target===$('#sheet'))$('#sheet').close()});
$('#go').addEventListener('click',()=>$('#app').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
const html=document.documentElement,paint=t=>{html.dataset.theme=t;$('#theme').setAttribute('aria-label',t==='dark'?'낮 화면으로 바꾸기':'밤 화면으로 바꾸기');$('meta[name=theme-color]').content=t==='dark'?'#141d3a':'#edf6f6'};
$('#theme').addEventListener('click',()=>{const t=html.dataset.theme==='dark'?'light':'dark';paint(t);try{localStorage.setItem('ori-share-theme',t)}catch{}});
paint(html.dataset.theme==='dark'?'dark':'light');draw();
