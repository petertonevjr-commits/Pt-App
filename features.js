/* Разширения: аудио, сесии/отчет, тестове, раздели с уроци, практика, PWA */
S.log=S.log||[];S.st=S.st||{};S.res=S.res||{};S.a=S.a||'g';
const shuf=a=>[...a].sort(()=>Math.random()-.5),pick1=a=>a[Math.floor(Math.random()*a.length)];
const fmt=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const NM={w:'Думи',p:'Изрази',l:'Уроци',v:'Видео',c:'Практика',q:'Тест',r:'Отчет'};

/* ---------- Аудио ---------- */
const AU=new Audio();let warned=false,lastT='';
function tts(t){
  if(!('speechSynthesis' in window))return;
  const pt=speechSynthesis.getVoices().filter(x=>x.lang.replace('_','-').toLowerCase().startsWith('pt'));
  if(!pt.length&&!warned){warned=true;alert('На устройството няма португалски глас, затова думите може да се четат буква по буква. Инсталирай португалски глас (Настройки → Синтез на реч) или избери „Аудио: Google“.')}
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=S.v;u.rate=S.r;
  const vo=pt.find(x=>x.lang.replace('_','-')===S.v)||pt[0];if(vo)u.voice=vo;speechSynthesis.speak(u);
}
function say(t){
  tick('audio');lastT=t;
  if(S.a==='b')return tts(t);
  if('speechSynthesis' in window)speechSynthesis.cancel();AU.pause();
  AU.src='https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl='+S.v+'&q='+encodeURIComponent(t);
  AU.playbackRate=S.r;AU.play().catch(()=>tts(t));
}
AU.onerror=()=>tts(lastT);
$('#a').value=S.a;$('#a').onchange=e=>{S.a=e.target.value;save()};

/* ---------- Трудни думи ---------- */
function mark(id,ok){const s=S.st[id]||(S.st[id]={ok:0,bad:0});ok?s.ok++:s.bad++;save();drill(ok)}
const hard=id=>{const s=S.st[id];return !!s&&s.bad>=1&&s.bad>=s.ok};
const DECK=()=>{const h=ALL.filter(x=>hard(x[0]));return S.deck==='h'&&h.length?h:ALL};

/* ---------- Сесии ---------- */
let ses=S.ses||null;
function tick(k){if(ses){ses.n[k]=(ses.n[k]||0)+1}}
function drill(ok){if(ses){const k=PR+(cur==='c'?'':'');const d=ses.dr[k]||(ses.dr[k]=[0,0]);d[ok?0:1]++}}
function acc(){if(!ses)return;const n=Date.now();ses.t[ses.lv]=(ses.t[ses.lv]||0)+n-ses.ls;ses.ls=n;ses.lv=cur}
function sbar(){$('#sb').innerHTML=ses?`<button class="btn" data-ses="stop">⏹ Край на сесията</button><span id="tm">${fmt(Date.now()-ses.s)}</span>`:`<button class="btn" data-ses="start">▶ Нова обучителна сесия</button>`}
setInterval(()=>{if(ses&&$('#tm'))$('#tm').textContent=fmt(Date.now()-ses.s)},1000);
function sesStart(){ses=S.ses={s:Date.now(),ls:Date.now(),lv:cur,t:{},n:{},dr:{},tests:[]};save();sbar()}
function sesStop(){acc();ses.e=Date.now();S.log.unshift(ses);S.log=S.log.slice(0,50);ses=S.ses=null;save();sbar();cur='r';render()}
const pc=(a,b)=>b?Math.round(100*a/b)+'%':'-';
function repHTML(x,live){
  acc();const dur=(x.e||Date.now())-x.s,DN={c:'Карти',d:'Диктовка',s:'Слушане',h:'Трудни'};
  const tm=Object.entries(x.t).filter(e=>e[1]>=1000).map(e=>`<tr><td>${NM[e[0]]||e[0]}</td><td>${fmt(e[1])}</td></tr>`).join('');
  const ts=x.tests.map(t=>`<tr><td>${esc(t.n)}</td><td>${t.k}/${t.m} (${pc(t.k,t.m)})</td></tr>`).join('');
  const dr=Object.entries(x.dr).map(e=>`<tr><td>${DN[e[0]]||e[0]}</td><td>${e[1][0]} верни, ${e[1][1]} грешни (${pc(e[1][0],e[1][0]+e[1][1])})</td></tr>`).join('');
  return `<div class="vc"><h3>${live?'Текуща сесия':new Date(x.s).toLocaleString('bg-BG')} · ${fmt(dur)} мин</h3>
  <table>${tm?`<tr><th colspan=2>Време по раздели</th></tr>${tm}`:''}${ts?`<tr><th colspan=2>Тестове</th></tr>${ts}`:''}${dr?`<tr><th colspan=2>Упражнения</th></tr>${dr}`:''}<tr><th>Пускания на аудио</th><td>${x.n.audio||0}</td></tr></table></div>`;
}
V.r=()=>`<h2>Отчет</h2>`+(ses?repHTML(ses,1):'<p class="note">Няма активна сесия. Натисни „Нова обучителна сесия“ най-горе.</p>')+S.log.map(x=>repHTML(x)).join('');

/* ---------- Тестове ---------- */
let Q=null;
function startQ(title,qs,key){Q={title,key,qs:shuf(qs).slice(0,10),i:0,ok:0,a:null};Q.o=shuf(Q.qs[0][1].map((t,j)=>[t,j===Q.qs[0][2]]));cur='q';render()}
V.q=()=>{
  if(!Q)return'';
  if(Q.i>=Q.qs.length){const p=Math.round(100*Q.ok/Q.qs.length);return `<h2>${esc(Q.title)}</h2><div class="card"><div class="pt">${Q.ok} / ${Q.qs.length} (${p}%)</div><p>${p>=70?'Отлично! Урокът е отбелязан като преминат.':'Прегледай материала и опитай пак (нужни са поне 70%).'}</p><div class="row"><button class="btn" data-go="l">Към уроците</button></div></div>`}
  const q=Q.qs[Q.i];
  return `<h2>${esc(Q.title)}</h2><p class="note">Въпрос ${Q.i+1} от ${Q.qs.length}</p><p><b>${esc(q[0])}</b></p><div class="opts">${Q.o.map((o,j)=>`<button class="big ${Q.a===null?'':o[1]?'ok':Q.a===j?'no':''}" data-qa="${j}">${esc(o[0])}</button>`).join('')}</div>${Q.a!==null?`<div class="row"><button class="btn" data-qn="1">${Q.i+1<Q.qs.length?'Напред':'Резултат'}</button></div>`:''}`;
};
function qFinish(){const p=Math.round(100*Q.ok/Q.qs.length);S.res[Q.key]=Math.max(S.res[Q.key]||0,p);if(ses)ses.tests.push({n:Q.title,k:Q.ok,m:Q.qs.length});save()}

/* ---------- Уроци по раздели ---------- */
const SEC=()=>[...new Set(L.map(x=>x.s))];
V.l=()=>`<h2>Уроци</h2><p class="note">Всеки урок завършва с тест, а всеки раздел — с обобщителен тест. Преминаване: поне 70%.</p>`+SEC().map(s=>{
  const ls=L.filter(x=>x.s===s),all=ls.flatMap(x=>x.qs);
  return `<h2 class="sec">${s}</h2>`+ls.map(x=>`<details><summary><span class="lv">${x.l}</span><b>${esc(x.t)}</b><span style="margin-left:auto;color:var(--ok)">${S.res[x.t]!==undefined?(S.res[x.t]>=70?'✓ ':'')+S.res[x.t]+'%':''}</span></summary><div class="in"><ul>${x.p.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>${x.d.map(d=>`<div class="dl"><div><div class="pt" style="font-size:1.05rem">${esc(d[0])}</div><div class="bg">${esc(d[1])}</div></div>${A(d[0])}</div>`).join('')}<div class="row"><button class="btn" data-lt="${esc(x.t)}">Тест на урока (${x.qs.length} въпроса)</button></div></div></details>`).join('')+`<button class="btn o" data-st="${esc(s)}">Обобщителен тест: ${esc(s)}${S.res['§'+s]!==undefined?' · '+S.res['§'+s]+'%':''}</button>`}).join('');

/* ---------- Практика: карти, диктовка, слушане, трудни ---------- */
let PR='c',D={i:null,r:null},LS={i:null,o:[],a:null};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim(),loose=s=>s.toLowerCase().replace(/[.,!?¿¡]/g,'').replace(/\s+/g,' ').trim();
const item=id=>ALL.find(y=>y[0]===id);
function dNext(){D={i:pick1(DECK())[0],r:null}}
function lNext(){const x=pick1(DECK());LS={i:x[0],a:null,o:shuf([[x[1],1],...shuf(ALL.filter(y=>y[1]!==x[1])).slice(0,3).map(y=>[y[1],0])])}}
function dict(){if(D.i===null)dNext();const x=item(D.i);
  return `<p class="note">Чуй и напиши на португалски. Без ударения също се зачита, но с бележка.</p><div class="card"><div class="row"><button class="a" style="width:72px;height:72px" data-say="${esc(x[0])}" aria-label="Чуй">🔊</button></div><input class="dv" id="dv" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="pt" placeholder="Напиши тук…" ${D.r?'disabled':''}>${D.r?`<div class="msg ${D.r==='no'?'no':'ok'}">${D.r==='ok'?'Вярно!':D.r==='near'?'Почти, внимавай с ударенията.':'Грешно.'} Правилно: <b>${esc(x[0])}</b> · ${esc(x[1])}</div><div class="row"><button class="btn" data-dn="1">Следваща</button></div>`:`<div class="row"><button class="btn" data-dc="1">Провери</button></div>`}</div>`}
function listen(){if(LS.i===null)lNext();const x=item(LS.i);
  return `<p class="note">Чуй и избери верния превод.</p><div class="card"><div class="row"><button class="a" style="width:72px;height:72px" data-say="${esc(x[0])}" aria-label="Чуй">🔊</button></div><div class="opts" style="justify-content:center">${LS.o.map((o,j)=>`<button class="big ${LS.a===null?'':o[1]?'ok':LS.a===j?'no':''}" data-sa="${j}">${esc(o[0])}</button>`).join('')}</div>${LS.a!==null?`<div class="row"><button class="btn" data-sn="1">Следваща</button></div>`:''}</div>`}
function hardv(){const h=ALL.filter(x=>hard(x[0])).sort((a,b)=>S.st[b[0]].bad-S.st[a[0]].bad);
  return `<p class="note">Думите и изразите, в които греша повече, отколкото уцелвам. Режимът важи за картите, диктовката и слушането.</p><div class="row" style="margin:0 0 12px"><button class="btn ${S.deck==='h'?'':'o'}" data-deck="h">Тренирай само трудните (${h.length})</button><button class="btn ${S.deck==='h'?'o':''}" data-deck="a">Всички</button></div><div class="grid">${h.map(x=>`<article class="c"><div><div class="pt">${esc(x[0])}</div><div class="bg">${esc(x[1])} · ✓${S.st[x[0]].ok} ✕${S.st[x[0]].bad}</div></div>${A(x[0])}</article>`).join('')||'<p>Още няма трудни думи. Те се появяват след грешни отговори.</p>'}</div>`}
V.c=()=>`<h2>Практика</h2><div class="chips">${[['c','Карти'],['d','Диктовка'],['s','Слушане'],['h','Трудни']].map(t=>`<button data-pr="${t[0]}" class="${PR===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>`+(S.deck==='h'?'<p class="note">Активен режим: само трудни думи.</p>':'')+({c:cards,d:dict,s:listen,h:hardv}[PR])();

/* ---------- Събития ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.go){acc();if(Q&&cur!=='q')Q=null}
  else if(d.ses==='start'){sesStart()}
  else if(d.ses==='stop'){sesStop()}
  else if(d.more){F.n+=60;render()}
  else if(d.pr){PR=d.pr;acc();render()}
  else if(d.deck){S.deck=d.deck;save();pick();D.i=null;LS.i=null;render()}
  else if(d.lt){const l=L.find(x=>x.t===d.lt);startQ(l.t,l.qs,l.t);acc()}
  else if(d.st){startQ('Обобщителен тест: '+d.st,L.filter(x=>x.s===d.st).flatMap(x=>x.qs),'§'+d.st);acc()}
  else if(d.qa&&Q&&Q.a===null){const j=+d.qa;Q.a=j;if(Q.o[j][1])Q.ok++;render()}
  else if(d.qn){Q.i++;Q.a=null;if(Q.i<Q.qs.length)Q.o=shuf(Q.qs[Q.i][1].map((x,j)=>[x,j===Q.qs[Q.i][2]]));else qFinish();render()}
  else if(d.dc){const v=$('#dv').value;if(!v.trim())return;const x=item(D.i);D.r=loose(v)===loose(x[0])?'ok':norm(v)===norm(x[0])?'near':'no';mark(D.i,D.r!=='no');render()}
  else if(d.dn){dNext();render();say(D.i)}
  else if(d.sa&&LS.a===null){LS.a=+d.sa;mark(LS.i,LS.o[LS.a][1]===1);render()}
  else if(d.sn){lNext();render();say(LS.i)}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='dv'){const b=document.querySelector('[data-dc]');if(b)b.click()}});
NAV.splice(4,1,['c','🎯','Практика']);NAV.push(['r','📊','Отчет']);
sbar();loadData().then(render).catch(()=>{});
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
