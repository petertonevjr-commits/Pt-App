const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let S={v:'pt-PT',r:0.9,done:[],k:{},vid:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem('aprender')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('aprender',JSON.stringify(S))}catch(e){}};
const A=t=>`<button class="a" data-say="${esc(t)}" aria-label="Чуй: ${esc(t)}">🔊</button>`;

// Формат: португалски | български | IPA (европейски португалски, опростена) | кирилска транскрипция | категория
const row=s=>s.trim().split('\n').map(r=>r.split('|'));
let W=[],P=[],ALL=[];
let L=[];
const T=['Ежедневие|daily life','Пътувания|travel','Храна|food','Култура|culture','История|history','Произношение|pronunciation'].map(x=>x.split('|'));
const RG={f:'Вие · учтиво',i:'ти · неформално'},F={w:'Всички',p:'Всички',q:'',n:60};
let cur='w',cd={i:null,show:false};

function list(arr,key){
  const cats=['Всички',...new Set(arr.map(x=>x[4]))];
  const sh=arr.filter(x=>(F[key]==='Всички'||x[4]===F[key])&&(x[0]+x[1]).toLowerCase().includes(F.q.toLowerCase()));
  return `<p class="note">Транскрипцията е за европейски португалски (приблизителна). Натисни 🔊 за произношение.</p>
  <input type="search" id="q" placeholder="Търси…" value="${esc(F.q)}" aria-label="Търсене">
  <div class="chips">${cats.map(c=>`<button data-f="${key}|${esc(c)}" class="${F[key]===c?'on':''}">${esc(c)}</button>`).join('')}</div>
  <div class="grid">${sh.slice(0,F.n).map(x=>`<article class="c"><div><div class="pt">${esc(x[0])}${x[6]?`<span class="rg ${x[6]}">${RG[x[6]]}</span>`:''}</div><div class="ipa">[${esc(x[2])}] · ${esc(x[3])}</div><div class="bg">${esc(x[1])}</div></div>${A(x[0])}</article>`).join('')||'<p>Няма резултати.</p>'}</div>${sh.length>F.n?`<div class="row"><button class="btn o" data-more="1">Покажи още (${sh.length-F.n})</button></div>`:''}`;
}
function lessons(){
  return `<h2>Уроци</h2><p class="note">Подредени от A1 към B1. Отговори правилно на въпроса, за да отбележиш урока като завършен.</p>`+L.map((x,i)=>`<details><summary><span class="lv">${x.l}</span><b>${esc(x.t)}</b><span id="ls${i}" style="margin-left:auto;color:var(--ok)">${S.done.includes(i)?'✓':''}</span></summary><div class="in"><ul>${x.p.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>${x.d.map(d=>`<div class="dl"><div><div class="pt" style="font-size:1.05rem">${esc(d[0])}</div><div class="bg">${esc(d[1])}</div></div>${A(d[0])}</div>`).join('')}<p><b>${esc(x.q[0])}</b></p><div class="opts">${x.q[1].map((o,j)=>`<button data-ans="${i}|${j}">${esc(o)}</button>`).join('')}</div></div></details>`).join('');
}
function video(){
  const pv=S.v==='pt-BR'?'Brazilian Portuguese':'European Portuguese',lv=['A1','A2','B1'];
  const saved=S.vid.map((v,i)=>({...v,i}));
  return `<h2>Видео уроци</h2><p class="note">Търсенията по-долу отварят YouTube за избраното ниво и тема. Намереното видео постави тук — ще се вгради в приложението, без хостване.</p>
  <div class="vc"><h3>Добави видео</h3><div class="f"><input type="url" id="vu" placeholder="Линк от YouTube (https://youtu.be/…)"><input type="text" id="vt" placeholder="Заглавие (по избор)"><select id="vl">${lv.map(l=>`<option>${l}</option>`).join('')}</select><select id="vtp">${T.map(t=>`<option>${t[0]}</option>`).join('')}</select></div><button class="btn" data-add="1">Вгради видеото</button></div>
  ${lv.map(l=>`<h2 style="font-size:1.15rem"><span class="lv">${l}</span> ${l==='A1'?'Начинаещи':l==='A2'?'Основно ниво':'Средно ниво'}</h2><div class="chips">${T.map(t=>`<a class="btn o" style="white-space:nowrap;text-decoration:none;display:inline-flex;align-items:center" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('learn '+pv+' '+l+' '+t[1])}">${t[0]}</a>`).join('')}</div>${saved.filter(v=>v.l===l).map(v=>`<div class="vc"><iframe class="vid" loading="lazy" src="https://www.youtube-nocookie.com/embed/${v.id}" allowfullscreen title="${esc(v.t)}"></iframe><h3>${esc(v.t)} · ${esc(v.tp)}</h3><button class="btn o" data-del="${v.i}">Премахни</button></div>`).join('')}`).join('')}
  <p class="note">Канал за начало: <a href="https://www.youtube.com/@PortugueseWithLeo" target="_blank" rel="noopener">Portuguese With Leo</a>.</p>`;
}
function pick(){const D=DECK(),m=Math.min(...D.map(x=>S.k[x[0]]||0)),p=D.filter(x=>(S.k[x[0]]||0)===m);cd={i:p[Math.floor(Math.random()*p.length)][0],show:false}}
function cards(){
  const known=ALL.filter(x=>(S.k[x[0]]||0)>=3).length;if(cd.i===null)pick();
  const x=ALL.find(y=>y[0]===cd.i);
  return `<h2>Карти за преговор</h2><p class="note">Научени: ${known} от ${ALL.length} · Завършени уроци: ${S.done.length} от ${L.length}. Непознатите карти се връщат по-често.</p>
  <div class="card"><div class="pt">${esc(x[0])}</div><div class="row">${A(x[0])}</div>${cd.show?`<p class="ipa">[${esc(x[2])}] · ${esc(x[3])}</p><p style="font-size:1.2rem">${esc(x[1])}</p><div class="row"><button class="btn o" data-k="0">Не знам</button><button class="btn" data-k="1">Знам</button></div>`:`<div class="row"><button class="btn" data-show="1">Покажи превода</button></div>`}</div>`;
}
const V={w:()=>`<h2>Думи</h2>`+list(W,'w'),p:()=>`<h2>Изрази</h2>`+list(P,'p'),l:lessons,v:video,c:cards};
const NAV=[['w','🔤','Думи'],['p','💬','Изрази'],['l','📚','Уроци'],['v','▶️','Видео'],['c','🃏','Карти']];
function render(){$('#n').innerHTML=NAV.map(n=>`<button data-go="${n[0]}" class="${cur===n[0]?'on':''}"><span>${n[1]}</span>${n[2]}</button>`).join('');$('#m').innerHTML=V[cur]();}
document.addEventListener('click',e=>{
  const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
  if(d.say)say(d.say);
  else if(d.go){cur=d.go;F.q='';render();scrollTo(0,0)}
  else if(d.f){const[k,c]=d.f.split('|');F[k]=c;render()}
  else if(d.ans){const[i,j]=d.ans.split('|').map(Number),ok=L[i].q[2]===j;t.classList.add(ok?'ok':'no');if(ok&&!S.done.includes(i)){S.done.push(i);save();$('#ls'+i).textContent='✓'}}
  else if(d.show){cd.show=true;render()}
  else if(d.k!==undefined){mark(cd.i,d.k==='1');S.k[cd.i]=d.k==='1'?Math.min(4,(S.k[cd.i]||0)+1):0;save();pick();render()}
  else if(d.add){const m=$('#vu').value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);if(!m)return alert('Не разпознах YouTube линк.');S.vid.push({id:m[1],t:$('#vt').value||'Видео урок',l:$('#vl').value,tp:$('#vtp').value});save();render()}
  else if(d.del){S.vid.splice(+d.del,1);save();render()}
});
document.addEventListener('input',e=>{if(e.target.id==='q'){F.q=e.target.value;const p=e.target.selectionStart;render();const q=$('#q');q.focus();q.setSelectionRange(p,p)}});
$('#v').value=S.v;$('#r').value=String(S.r);
$('#v').onchange=e=>{S.v=e.target.value;save();if(cur==='v')render()};
$('#r').onchange=e=>{S.r=+e.target.value;save()};
if('speechSynthesis' in window)speechSynthesis.getVoices();
render();

async function getJSON(u){const r=await fetch(u);if(!r.ok)throw new Error(u+' → '+r.status);return r.json()}
async function loadData(){
  try{
    let B='data/',ix;try{ix=await getJSON(B+'index.json')}catch(e){B='';ix=await getJSON('index.json')}
    const seen=new Set(),w=[],p=[],bad=[];
    for(const f of ix.packs){
      const k=await getJSON(B+f);
      for(const it of k.items){
        if(!Array.isArray(it)||typeof it[0]!=='string'||typeof it[1]!=='string'||!it[0].trim()||!it[1].trim()){bad.push(f+': '+JSON.stringify(it));continue}
        if(seen.has(it[0])){bad.push(f+': дубликат '+it[0]);continue}
        seen.add(it[0]);(k.type==='phrases'?p:w).push([it[0],it[1],it[2]||'',it[3]||'',it[4]||k.cat||'Други',it[5]||k.lvl||'',it[6]||'']);
      }
    }
    const ls=[];for(const f of ix.lessons||[]){const k=await getJSON(B+f);for(const x of k.lessons)ls.push({...x,s:k.section,qs:x.q.map(q=>[q[0],q.slice(1),0])})}
    L=ls;W=w;P=p;ALL=[...W,...P];
    if(bad.length)console.warn('Пропуснати записи ('+bad.length+'):',bad);
    console.info('Заредени: '+W.length+' думи, '+P.length+' израза, '+L.length+' урока');
  }catch(e){$('#m').innerHTML='<p class="msg no">Данните не се заредиха ('+esc(e.message)+'). Провери: 1) приложението е отворено през сървър (http://localhost:8000), не от диска; 2) JSON файловете са в папка <b>data</b> до index.html.</p>';throw e}
}
