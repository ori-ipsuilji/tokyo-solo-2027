/* 공유용 페이지: 날마다 들르는 곳을 보여 주고, 누르면 자세히 */
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CN={bath:'목욕탕·사우나',eat:'맛집',see:'구경'},F=[['','전체'],['bath','입수'],['eat','맛집'],['see','구경']];
const map=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
let f='';
/* 열 때마다 순서를 섞어요 */
const L=S.list.slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
const G=[['bath','목욕탕·사우나'],['eat','맛집'],['see','구경·산책']];
const cat=x=>x.id?S.spots[x.id].c:'see';
const draw=()=>{
 $('#app').innerHTML=`<div class="vh"><h1>들르는 곳 모아 보기</h1><p>목욕탕과 맛집, 구경거리를 종류별로 모았어요. 순서는 열 때마다 섞여요. 이름을 누르면 영업시간과 지도를 볼 수 있어요.</p></div>
 <div class="chips" role="group" aria-label="골라 보기">${F.map(([v,t])=>`<button data-f="${v}" aria-pressed="${f===v}">${t}</button>`).join('')}</div>
 <ol class="ov">${G.filter(g=>!f||g[0]===f).map(([c,h])=>{const M=L.filter(x=>cat(x)===c);return `<li><div class="ovc"><div class="oh"><b>${h}</b><em>${M.length}곳</em></div><ul>${M.map(x=>{const p=x.id&&S.spots[x.id];return `<li class="${c}">${p?`<button class="sp" data-id="${x.id}"><span>${esc(p.t)}</span><i>${p.st?esc(p.st):CN[p.c]}</i></button>`:`<a class="sp" href="${map(x.q||x.t)}" target="_blank" rel="noopener"><span>${esc(x.t)}</span><i>산책 · 지도 열기 ↗</i></a>`}</li>`}).join('')}</ul></div></li>`}).join('')}</ol>
 <p class="note">계획이라 현지에서 바뀔 수 있어요. 영업시간과 요금은 2026년 12월에 확인한 정보예요. 가기 전에 공식 안내를 한 번 더 확인하세요.</p>
 <p class="sig"><svg class="dk"><use href="#duck"/></svg>오리입수일지 · 오늘도 잘 담가졌습니다!</p>`};
const sheet=id=>{const p=S.spots[id];
 $('#sb').innerHTML=`<div class="nor ${p.c}" aria-hidden="true"><svg class="dk"><use href="#duck"/></svg><small>${CN[p.c]}</small><span lang="ja">${esc(p.ja||p.t)}</span></div><div class="db"><p class="m">${CN[p.c]}</p><h2>${esc(p.t)}</h2>${p.s?`<p>${esc(p.s)}</p>`:''}${p.warn?`<p class="al">${esc(p.warn)}</p>`:''}${p.d?`<p>${esc(p.d)}</p>`:''}<dl class="kv">${[['시간',p.h],['요금',p.fee],['역',p.st],['타투',p.c==='bath'?p.tat:'']].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>${p.rooms&&p.rooms.length?`<h3>시설 구성</h3><dl class="kv rm">${p.rooms.map(r=>`<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>`:''}${p.menu?`<h3>메뉴</h3><ul>${p.menu.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${p.tips?`<h3>알아 둘 것</h3><ul>${p.tips.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<div class="act"><a class="btn s" target="_blank" rel="noopener" href="${esc(p.u||map(p.q))}">구글 지도</a></div>${p.src?`<p class="note">자료: ${p.src.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(' · ')}</p>`:''}</div>`;
 const dl=$('#sheet');if(!dl.open)dl.showModal();dl.scrollTop=0};
document.addEventListener('click',e=>{const b=e.target.closest('[data-f],[data-id],[data-close]');if(!b)return;
 if(b.dataset.close!==undefined||b===$('#sheet'))return $('#sheet').close();
 if(b.dataset.id)return sheet(b.dataset.id);f=b.dataset.f;draw()});
$('#sheet').addEventListener('click',e=>{if(e.target===$('#sheet'))$('#sheet').close()});
$('#go').addEventListener('click',()=>$('#app').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
const html=document.documentElement,paint=t=>{html.dataset.theme=t;$('#theme').setAttribute('aria-label',t==='dark'?'낮 화면으로 바꾸기':'밤 화면으로 바꾸기');$('meta[name=theme-color]').content=t==='dark'?'#141d3a':'#edf6f6'};
$('#theme').addEventListener('click',()=>{const t=html.dataset.theme==='dark'?'light':'dark';paint(t);try{localStorage.setItem('ori-share-theme',t)}catch{}});
paint(html.dataset.theme==='dark'?'dark':'light');draw();
