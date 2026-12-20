/* 팔로워 공유용 사본 만들기.
   node tools/share/build.js <내보낼 폴더>
   plan.js·data.js·food.js의 기본 일정에서 '어디 가는지'만 뽑아요.
   날짜·요일·시각·이동·숙소 근처·예약할 것·경비·메모는 넣지 않아요.
   share-edits.json이 있으면 사이트에서 고른 식당·바꾼 곳·뺀 일정·넣은 곳도 반영해요
   (사이트 '준비' 탭의 ‘공유본에 반영하기’로 만드는 파일. 시각·메모는 들어 있지 않아요) */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..','..'),OUT=path.resolve(process.argv[2]||path.join(ROOT,'..','tokyo-share'));
const src=['data.js','food.js','plan.js','edit.js'].map(f=>fs.readFileSync(path.join(ROOT,f),'utf8')).join('\n');
const EF=path.join(ROOT,'share-edits.json');let ed=null;
try{if(fs.existsSync(EF)){const o=JSON.parse(fs.readFileSync(EF,'utf8'));ed=JSON.stringify({pick:o.pick||{},add:o.add||[],own:o.own||{}})}}catch(e){console.error('share-edits.json을 읽지 못해서 기본 일정으로 만들어요:',e.message)}
const ctx={localStorage:{getItem:()=>ed,setItem(){}},btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary')};
const {D,P}=vm.runInNewContext(src+'\n;({D,P})',ctx);

/* 숙소 위치나 날짜를 짐작할 수 있는 말은 빼요 */
const BAD=/숙소|체크인|하마마쓰초|다이몬|浜松町|大門|1월\s*\d|1\/1[0-6]|1[0-6]일[은에는도]|(일|월|화|수|목|금|토)요일에 (가|들러)/;
/* 일정에 맞춘 말(이날, 몇 시에 나와요 같은)은 그 문장만 빼요 */
const PLAN=/이날|인 (월|화|수|목|금|토|일)요일|(월|화|수|목|금|토|일)요일의 여성|토요일은 괜찮|에 나와요|에 나오면|자리를 잡으세요|정하지 않았|버스에 맞춰|내려와|부터 들어가면|만 있어도/;
const trim=s=>s.split(/(?<=[.요])\s+/).filter(x=>!PLAN.test(x)).join(' ').trim();
const ok=s=>typeof s==='string'&&s&&!BAD.test(s)&&!!trim(s);
const near=p=>[p.st,p.q,p.ja,p.t].some(s=>typeof s==='string'&&/다이몬|하마마쓰초|大門|浜松町|hamamatsu|daimon/i.test(s));

const S={days:[],spots:{}};
const keep=['c','g','t','s','ja','st','h','fee','d','tat','ok','rooms','menu','warn'];
/* 직접 넣은 곳은 사이트에서 글자를 바꿔 두어서(&#38; 같은) 원래 글자로 되돌려요. 화면에 넣을 때 다시 안전하게 바꿔요 */
const un=v=>typeof v==='string'?v.replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)):Array.isArray(v)?v.map(un):v;
const spot=id=>{const p=P[id];if(!p||near(p))return null;
 if(!S.spots[id]){const o={};keep.forEach(k=>{const v=un(p[k]);if(v==null)return;if(typeof v==='string'){if(ok(v))o[k]=trim(v)}else if(Array.isArray(v)){const a=v.filter(x=>Array.isArray(x)?x.every(ok):ok(x));if(a.length)o[k]=a}else o[k]=v});
  if(p.own){delete o.d;delete o.g}o.q=un(p.q||p.ja);if(p.u&&/^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]{2,8}\/maps|maps\.google\.[a-z.]{2,8})\//.test(p.u))o.u=p.u;const t=(p.tips||[]).filter(ok).map(trim);if(t.length)o.tips=t;const r=(p.src||[]).filter(x=>/^https:\/\//.test(x[1]));if(r.length)o.src=r;S.spots[id]=o}
 return id};
D.forEach((d,i)=>{const L=[];
 d.s.forEach(x=>{if(x.mv)return;
  if(x.id)[x.id].flat().slice(0,1).forEach(id=>{const k=spot(id);if(k&&!L.some(z=>z.id===k))L.push({id:k})});
  else if(x.k==='산책'&&ok(x.t))L.push({t:x.t,q:x.q})});
 /* 하루 안의 순서와 때를 알 수 없게: 밤·낮·일몰 같은 때가 드러나는 곳은 빼고, 갈 순서 대신 종류별·이름순으로 */
 const W=/밤|낮|아침|저녁|일몰|새벽|야경|만찬/,O={bath:0,eat:1,see:2};
 const M=L.filter(x=>!W.test(x.id?S.spots[x.id].t:x.t)).sort((x,y)=>{const a=x.id?S.spots[x.id]:{c:'see',t:x.t},b=y.id?S.spots[y.id]:{c:'see',t:y.t};return O[a.c]-O[b.c]||a.t.localeCompare(b.t,'ko')});
 S.days.push({n:i+1,a:d.a.split(' · ').filter(a=>!/나리타/.test(a)).sort((a,b)=>a.localeCompare(b,'ko')).join(' · '),L:M})});
/* 빠진 곳의 자세한 정보도 남기지 않아요 */
Object.keys(S.spots).forEach(id=>{if(!S.days.some(d=>d.L.some(x=>x.id===id)))delete S.spots[id]});
/* 날짜도 모르게: 날마다 나눈 것을 풀어 한 목록으로 (순서는 페이지를 열 때마다 섞어요) */
S.list=[];S.days.forEach(d=>d.L.forEach(x=>{if(!S.list.some(y=>x.id?y.id===x.id:y.t===x.t))S.list.push(x)}));
S.list.sort((x,y)=>(x.id||x.t).localeCompare(y.id||y.t));delete S.days;

/* 마지막 확인: 시각(오전·오후 일정), 날짜, 숙소가 남아 있으면 멈춰요 */
const json=JSON.stringify(S);
const leak=json.replace(/"h":"[^"]*"/g,'').replace(/https:\/\/[^"]*/g,'').match(/숙소|浜松町|하마마쓰초|다이몬|大門|1월 1[0-6]|2027/);
if(leak){const i=json.indexOf(leak[0]);console.error('빼야 할 말이 남았어요:',json.slice(Math.max(0,i-120),i+40));process.exit(1)}

/* 화면은 원래 사이트의 모양(오리, 풍경, 스타일)을 그대로 가져와요 */
const idx=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const cut=(a,b)=>{const i=idx.indexOf(a),j=idx.indexOf(b,i);if(i<0||j<0)throw new Error('index.html에서 '+a+'를 못 찾았어요');return idx.slice(i,j+b.length)};
const duck=cut('<svg width="0"','</symbol></svg>'),scene=cut('<svg class="scene"','</svg>\n<div class="in">').replace(/\n<div class="in">$/,'');
const fonts=cut('<link rel="preconnect" href="https://fonts.googleapis.com">','pretendardvariable-dynamic-subset.min.css" rel="stylesheet">');
const nb=Object.values(S.spots).filter(p=>p.c==='bath').length,ne=Object.values(S.spots).filter(p=>p.c==='eat').length;
const html=`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="theme-color" content="#edf6f6">
<script>try{var s=localStorage.getItem("ori-share-theme"),t=s||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}</script>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>오리입수일지 도쿄편 · 입수 리스트</title>
<meta name="description" content="오리입수일지가 도쿄 7일 동안 들르는 목욕탕, 맛집, 구경거리">
<meta property="og:title" content="오리입수일지 도쿄편 · 입수 리스트">
<meta property="og:description" content="도쿄 7일 동안 들르는 목욕탕 ${nb}곳과 맛집, 구경거리">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><text x='32' y='48' font-size='44' text-anchor='middle'>🐥</text></svg>">
${fonts}
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="share.css">
</head>
<body>
${duck}
<button id="theme" type="button" aria-label="밤 화면으로 바꾸기"><span class="sun">☀️</span><span class="moon">🌙</span></button>
<div id="hero">
<div class="sky">
${scene}
<div class="in">
<p class="brand up"><svg><use href="#duck"/></svg>오리입수일지</p>
<h1 class="up">도쿄에서<br>어디서 담글까?</h1>
<p class="lead up u2">오리입수일지가 도쿄 여행에서 들르는 목욕탕과 맛집, 구경거리를 모았어요. 누르면 자세한 정보와 구글 지도가 나와요.</p>
<p class="hbs up u2"><button class="hb main" id="go" type="button">리스트 보기 <svg class="ic" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button><a class="hb yz" href="https://www.instagram.com/ori.ipsuilji/" target="_blank" rel="noopener">@ori.ipsuilji</a></p>
</div>
</div>
<div class="in"><dl class="score"><div><dt>여행</dt><dd>7<small>일</small></dd></div><div><dt>목욕탕</dt><dd>${nb}<small>곳</small></dd></div><div><dt>맛집</dt><dd>${ne}<small>곳</small></dd></div></dl></div>
</div>
<main id="app" class="in"></main>
<dialog id="sheet" aria-label="자세히"><div class="cl"><button type="button" data-close>닫기</button></div><div id="sb"></div></dialog>
<script src="data.js"></script>
<script src="share.js"></script>
</body>
</html>
`;
fs.mkdirSync(OUT,{recursive:true});
fs.writeFileSync(path.join(OUT,'index.html'),html);
fs.writeFileSync(path.join(OUT,'data.js'),'/* tools/share/build.js로 만든 파일이에요. 직접 고치지 마세요 */\nconst S='+JSON.stringify(S,null,1)+';\n');
fs.copyFileSync(path.join(ROOT,'style.css'),path.join(OUT,'style.css'));
['share.js','share.css'].forEach(f=>fs.copyFileSync(path.join(__dirname,f),path.join(OUT,f)));
if(!fs.existsSync(path.join(OUT,'README.md')))fs.writeFileSync(path.join(OUT,'README.md'),'# 오리입수일지 도쿄편 · 입수 리스트\n\n팔로워 공유용 페이지예요. 원본 일정 저장소의 `tools/share/build.js`로 만들어요. 여기 파일은 직접 고치지 말고 다시 만들어 주세요.\n');
console.log('만들었어요:',OUT,'· 목록',S.list.length,'· 장소',Object.keys(S.spots).length);
