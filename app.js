const DRIVE_CLIENT_ID='612647889329-omgpb364vg7s8998popkju1d47tm9mjf.apps.googleusercontent.com';
const APP_VERSION='1.1.0';
/* ---------- онлайн-версия: офлайн-режим, постоянное хранилище, уведомление об обновлении ---------- */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
function checkUpdate(){if(!location.protocol.startsWith('http'))return;fetch('version.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
  if(!j||typeof j.version!='string'||j.version==APP_VERSION||document.getElementById('updbar'))return;
  const d=document.createElement('div');d.id='updbar';d.className='sheet';d.style.zIndex=9;
  const t=document.createElement('div');t.textContent='Доступна новая версия '+j.version.slice(0,20)+'. Ваши данные сохранятся.';
  const bt=document.createElement('button');bt.className='btn';bt.textContent='Обновить сейчас';bt.onclick=()=>{save();location.reload()};
  const bl=document.createElement('button');bl.className='btn alt';bl.textContent='Позже';bl.onclick=()=>d.remove();
  const r=document.createElement('div');r.className='row';r.append(bt,bl);d.append(t,r);document.body.append(d)}).catch(()=>{})}
if(window.top!==window.self){document.documentElement.style.display='none';try{window.top.location=window.self.location.href}catch(e){}throw new Error('framed')}
setTimeout(checkUpdate,3000);setInterval(checkUpdate,30*60*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});
const K='fin2';
const IMPDEF=[['Необходимо','#2f9e6a','без этого никак'],['Важно','#2b59ff','нужно, но можно подождать'],['Средне','#8d99ab','полезно, не критично'],['Захотелось','#e0a526','порыв, хотелось'],['Не важно','#d4476b','можно было не тратить'],['Подарок','#8a4bff','подарки другим'],['Неизвестно','#aab3c0','не помню / не определил']].map(x=>({name:x[0],color:x[1],hint:x[2]}));
let IMPS=[],IC={},IMPHINT={};
function applyImps(){IMPS=S.imps.map(i=>i.name);IC={'Доход':'#17a673'};IMPHINT={};S.imps.forEach(i=>{IC[i.name]=i.color;IMPHINT[i.name]=i.hint})}
const WDC=['#2b59ff','#17a673','#e0a526','#d4476b','#8a4bff','#f08a1c','#0b6e99'];
const WDL=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const MONS=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const SEEDCATS=[['k01','Еда','🍽️','#f08a1c','',0],['k02','Транспорт','🚌','#0b6e99','',0],['k03','Жильё и счета','🏠','#a47148','',0],['k04','Связь и интернет','📶','#17a673','',0],['k05','Здоровье','💊','#2f9e44','',0],['k06','Одежда','👕','#be4bdb','',0],['k07','Развлечения','🎮','#8a4bff','',0],['k08','Подарки','🎁','#e64980','',0],['k09','Другое','📦','#8d99ab','',0],['k10','Зарплата','💼','#17a673','',1],['k11','Подработка','🛠️','#2f9e44','',1],['k12','Возврат','↩️','#f08a1c','',1]];
const SEED=[];
/* ---------- проверка данных ---------- */
const SCHEMA=1,RID=/^[A-Za-z0-9_-]{1,40}$/,RDATE=/^\d{4}-\d{2}-\d{2}$/,RCOL=/^#[0-9a-f]{6}$/,
  RPID=/^(r:[A-Za-z0-9_-]{1,40}:\d{4}-\d{2}-\d{2}|[A-Za-z0-9_-]{1,40})$/,T1=4102444800000;
const vStr=(v,n)=>typeof v=='string'?v.replace(/[\u0000-\u001f\u007f]/g,'').slice(0,n):'';
const vNum=(v,a,b,d)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const vCol=(v,d)=>{v=typeof v=='string'?v.trim().toLowerCase():'';if(/^#[0-9a-f]{3}$/.test(v))v='#'+[...v.slice(1)].map(c=>c+c).join('');return RCOL.test(v)?v:d};
const vId=v=>typeof v=='string'&&RID.test(v)?v:'';
const vArr=(a,max)=>Array.isArray(a)?a.slice(0,max):[];
const uniq=a=>{const m=new Set();return a.filter(x=>x&&!m.has(x.id)&&m.add(x.id))};
const r2=v=>Math.round(v*100)/100;
function clipEmoji(v){v=String(v==null?'':v).trim();try{if(window.Intl&&Intl.Segmenter)return[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(v)].slice(0,2).map(x=>x.segment).join('')}catch(e){}return Array.from(v).slice(0,12).join('')}
function cleanState(x){x=x&&typeof x=='object'?x:{};const o={v:SCHEMA};
  o.cats=uniq(vArr(x.cats,1000).map(c=>c&&vId(c.id)&&{id:c.id,name:vStr(c.name,80)||'Без названия',emoji:clipEmoji(vStr(c.emoji,40)),color:vCol(c.color,'#8d99ab'),parent:vId(c.parent),inc:c.inc===true||c.inc===1,imp:vStr(c.imp,40),lock:c.lock===true}).filter(Boolean));
  const ids=new Set(o.cats.map(c=>c.id));
  o.cats.forEach(c=>{const p=o.cats.find(q=>q.id==c.parent);if(!p||p.id==c.id||p.parent)c.parent=''});
  const cid=v=>{v=vId(v);return ids.has(v)?v:(v||'')};
  o.entries=uniq(vArr(x.entries,500000).map(e=>{if(!e||!vId(e.id)||!RDATE.test(e.d))return null;const amt=r2(vNum(e.amt,0,1e12,0));if(!(amt>0))return null;const t=e.t=='i'?'i':'e';
    return{id:e.id,d:e.d,t,imp:t=='e'?(vStr(e.imp,40)||'Неизвестно'):'',cat:cid(e.cat),amt,note:vStr(e.note,200),plan:typeof e.plan=='string'&&RPID.test(e.plan)?e.plan:''}}).filter(Boolean));
  const task=(t,extra)=>{if(!t||!vId(t.id))return null;const ty=t.t=='i'?'i':'e';return{id:t.id,title:vStr(t.title,120)||'Без названия',cat:cid(t.cat),t:ty,imp:ty=='e'?(vStr(t.imp,40)||'Средне'):'',amt:r2(vNum(t.amt,0,1e12,0)),...extra}};
  o.plans=uniq(vArr(x.plans,100000).map(t=>t&&RDATE.test(t.date)?task(t,{date:t.date}):null).filter(Boolean));
  o.rec=uniq(vArr(x.rec,1000).map(t=>t&&RDATE.test(t.from)?task(t,{mode:['daily','weekly','monthly','every'].includes(t.mode)?t.mode:'monthly',wd:Math.round(vNum(t.wd,0,6,1)),md:Math.round(vNum(t.md,1,31,1)),n:Math.round(vNum(t.n,1,365,2)),from:t.from}):null).filter(Boolean));
  o.skip=[...new Set(vArr(x.skip,100000).filter(v=>typeof v=='string'&&RPID.test(v)&&v.startsWith('r:')))];
  o.pal=[...new Set(vArr(x.pal,60).map(c=>vCol(c,'')).filter(Boolean))].slice(-30);
  o.bud={};if(x.bud&&typeof x.bud=='object')Object.keys(x.bud).slice(0,1000).forEach(k=>{if(vId(k)){const v=r2(vNum(x.bud[k],0,1e12,0));if(v>0)o.bud[k]=v}});
  const c=x.cfg&&typeof x.cfg=='object'?x.cfg:{};o.cfg={cur:vStr(c.cur,6).trim()||'$',impulse:Array.isArray(c.impulse)?[...new Set(c.impulse.map(v=>vStr(v,40)).filter(Boolean))].slice(0,40):['Захотелось','Не важно']}
  {const sn=new Set();o.imps=vArr(x.imps,40).map(i=>i&&{name:vStr(i.name,40).trim(),color:vCol(i.color,'#8d99ab'),hint:vStr(i.hint,80)}).filter(i=>i&&i.name&&i.name!='Доход'&&!sn.has(i.name)&&sn.add(i.name));if(!o.imps.length)o.imps=IMPDEF.map(i=>({...i}))};
  if(x.upd&&typeof x.upd=='object'){o.upd={};Object.keys(x.upd).forEach(k=>{if(/^(meta|e\d{4}-\d{2})$/.test(k))o.upd[k]=vNum(x.upd[k],0,T1,0)})}else o.upd=null;
  return o}
const THDEF={ac:'#2b59ff',bg:'#eef1f6',tx:'#14202e',mu:'#6b7686'};
const cleanTC=c=>{c=c&&typeof c=='object'?c:{};const o={};for(const k in THDEF)o[k]=vCol(c[k],THDEF[k]);return o};
function cleanTheme(t){t=t&&typeof t=='object'?t:{};return{mode:['auto','light','dark','custom'].includes(t.mode)?t.mode:'auto',c:cleanTC(t.c),
  presets:vArr(t.presets,30).map(q=>q&&vStr(q.name,40)&&{name:vStr(q.name,40),c:cleanTC(q.c)}).filter(Boolean)}}
/* ---------- оформление ---------- */
const PRESETS=[['Океан',{ac:'#0b6e99',bg:'#e6f2f7',tx:'#0f2b38',mu:'#5b7a88'}],['Лес',{ac:'#2f7d4f',bg:'#eaf3ec',tx:'#17301f',mu:'#5f7a67'}],['Закат',{ac:'#d9562b',bg:'#fbeee6',tx:'#3a1d12',mu:'#8a6a5c'}],['Неон',{ac:'#7c5cff',bg:'#12101f',tx:'#ece9ff',mu:'#8f89b5'}],['Графит',{ac:'#e0a526',bg:'#1b1b1d',tx:'#f1f1f1',mu:'#9a9a9f'}],['Мята',{ac:'#2b7765',bg:'#e3f1eb',tx:'#23382f',mu:'#52695f'}],['Лаванда',{ac:'#6a57b8',bg:'#ece8f6',tx:'#2c2842',mu:'#605a7e'}],['Персик',{ac:'#ae4f2b',bg:'#fbeadf',tx:'#41291e',mu:'#765a4d'}],['Небо',{ac:'#2a6aa0',bg:'#e1eef8',tx:'#1f3345',mu:'#4f677b'}],['Роза',{ac:'#a8456a',bg:'#f8e6ec',tx:'#45242f',mu:'#765660'}],['Шалфей',{ac:'#557333',bg:'#eaf0df',tx:'#2b3622',mu:'#5c6a51'}],['Ваниль',{ac:'#8c6212',bg:'#f7f0dc',tx:'#3b3220',mu:'#6c6046'}],['Сумерки',{ac:'#9db4f0',bg:'#232a3d',tx:'#e6e9f5',mu:'#a2abc6'}]];
const ld=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
let TH=cleanTheme(ld('fttheme'));
const saveTheme=()=>{try{localStorage.setItem('fttheme',JSON.stringify(TH))}catch(e){}};
const rgb3=h=>{const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255]};
const hex3=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const mix3=(a,b,t)=>{const x=rgb3(a),y=rgb3(b);return hex3(x.map((v,i)=>v+(y[i]-v)*t))};
const lum3=h=>{const[r,g,b]=rgb3(h);return(r*299+g*587+b*114)/255000};
function applyTheme(){const r=document.documentElement;['--bg','--card','--tx','--mu','--ac','--bd','--on'].forEach(v=>r.style.removeProperty(v));
  if(TH.mode=='custom'){const c=TH.c,dk=lum3(c.bg)<.5;r.setAttribute('data-theme',dk?'dark':'light');
    r.style.setProperty('--bg',c.bg);r.style.setProperty('--card',mix3(c.bg,'#ffffff',dk?.07:.6));r.style.setProperty('--tx',c.tx);r.style.setProperty('--mu',c.mu);
    r.style.setProperty('--ac',c.ac);r.style.setProperty('--bd',mix3(c.bg,c.tx,.18));r.style.setProperty('--on',lum3(c.ac)>.58?'#14202e':'#ffffff')}
  else if(TH.mode=='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',TH.mode);
  setBar()}
function setBar(){try{const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();if(!/^#[0-9a-f]{6}$/i.test(bg))return;
  const all=[...document.querySelectorAll('meta[name=theme-color]')];let m=all.shift();all.forEach(x=>x.remove());
  if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m)}
  m.removeAttribute('media');if(m.getAttribute('content')!==bg)m.setAttribute('content',bg)}catch(e){}}
applyTheme();try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme)}catch(e){}
['pageshow','focus'].forEach(ev=>addEventListener(ev,setBar));document.addEventListener('visibilitychange',()=>{if(!document.hidden)setBar()});
const IC24=p=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const NAVS={add:[IC24('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'),'Запись'],plan:[IC24('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M8.5 10l2 2 3.5-3.5M8.5 16.5h7"/>'),'План'],graph:[IC24('<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4M8 14h2M14 14h2M8 17h2"/>'),'Календарь'],stats:[IC24('<path d="M6 20v-7M12 20V5M18 20v-10" stroke-width="3"/>'),'Итоги'],cats:[IC24('<path d="M3.5 12.5V4.5a1 1 0 011-1h8l8 8-9 9z"/><circle cx="8.5" cy="8.5" r="1.3"/>'),'Категории'],data:[IC24('<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.3" fill="var(--card)"/><circle cx="15" cy="17" r="2.3" fill="var(--card)"/>'),'Настройки']},NAVDEF=['add','plan','graph','stats','cats','data'],ZOOMS=[70,80,90,100,110,120,130,150];
function cleanUI(u){u=u&&typeof u=='object'?u:{};const n=(Array.isArray(u.nav)?u.nav:[]).filter((k,i,a)=>NAVDEF.includes(k)&&a.indexOf(k)==i);NAVDEF.forEach(k=>{if(!n.includes(k))n.push(k)});const z=Number(u.zoom);return{nav:n,zoom:ZOOMS.includes(z)?z:100}}
let UI=cleanUI(ld('ftui'));
const saveUI=()=>{try{localStorage.setItem('ftui',JSON.stringify(UI))}catch(e){}};
const applyUI=()=>{document.body.style.zoom=UI.zoom==100?'':String(UI.zoom/100)};applyUI();
/* ---------- вспомогательное ---------- */
function note(m){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.style.cssText='position:fixed;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top,0px));max-width:536px;margin:0 auto;background:var(--tx);color:var(--bg);padding:12px 14px;border-radius:12px;z-index:50;font-size:14px;box-shadow:0 4px 16px #0004;white-space:pre-line';document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(note.t);note.t=setTimeout(()=>{t.hidden=true},5000)}
function ask(text,btns){btns=btns||['Да','Отмена'];return new Promise(res=>{const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;background:#0007;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px';o.innerHTML='<div class="card" style="max-width:420px;width:100%;margin:0;max-height:90vh;overflow:auto"><div style="white-space:pre-line;margin-bottom:10px">'+esc(text)+'</div>'+btns.map((b,i)=>'<button class="btn '+(i?'alt':'')+'" data-i="'+i+'">'+esc(b)+'</button>').join('')+'</div>';o.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;o.remove();res(+b.dataset.i)});document.body.appendChild(o)})}
const uid=()=>Math.random().toString(36).slice(2,9);
const hid=s=>{let a=5381,b=0;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=((a<<5)+a+c)|0;b=(Math.imul(b,31)+c)|0}return(a>>>0).toString(36)+(b>>>0).toString(36)};
const esc=s=>String(s).replace(/[&<>"'`]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c]));
const $=s=>document.querySelector(s);
const ymd=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const today=()=>ymd(Date.now());
const addD=(d,n)=>ymd(new Date(d+'T12:00').getTime()+n*864e5);
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const WD=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
const wdi=d=>(new Date(d+'T12:00').getDay()+6)%7;
const nf=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
const money=v=>nf.format(v)+' '+S.cfg.cur;
const sgn=(v)=>(v>0?'+':v<0?'−':'')+money(Math.abs(v));
const short=v=>v>=1000?(v/1000).toFixed(v>=10000?0:1).replace('.',',')+'к':String(Math.round(v));
const dlab=d=>{const q=new Date(d+'T12:00');return q.getDate()+' '+MONS[q.getMonth()]+(q.getFullYear()!=new Date().getFullYear()?' '+q.getFullYear():'')};
const dlong=d=>d==today()?'сегодня':d==addD(today(),-1)?'вчера':dlab(d)+', '+WD[new Date(d+'T12:00').getDay()];
const shard=d=>'e'+d.slice(0,7);
const sum=a=>r2(a.reduce((s,e)=>s+e.amt,0));
function calc(str){const s=String(str).replace(/[\s ₺$€]/g,'').replace(/,/g,'.').replace(/[×xх]/g,'*').replace(/[÷:]/g,'/');if(!s||!/^[0-9+\-*/().]+$/.test(s))return NaN;let i=0;
  const pe=()=>{let v=pt();while(s[i]=='+'||s[i]=='-'){const o=s[i++],r=pt();v=o=='+'?v+r:v-r}return v};
  const pt=()=>{let v=pf();while(s[i]=='*'||s[i]=='/'){const o=s[i++],r=pf();v=o=='*'?v*r:v/r}return v};
  const pf=()=>{if(s[i]=='-'){i++;return-pf()}if(s[i]=='+'){i++;return pf()}if(s[i]=='('){i++;const v=pe();if(s[i]!=')')throw 0;i++;return v}const m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return parseFloat(m[0])};
  try{const v=pe();return i==s.length&&isFinite(v)?r2(v):NaN}catch(e){return NaN}}
/* ---------- состояние ---------- */
const hadLocal=!!ld(K);
let S=cleanState(ld(K)||{cats:SEEDCATS.map(c=>({id:c[0],name:c[1],emoji:c[2],color:c[3],parent:c[4],inc:!!c[5]})),entries:SEED.map(r=>({id:r[0],d:r[1],t:'e',imp:r[2],cat:r[3],amt:r[4],note:r[5]})),bud:{}});
S.plans=S.plans||[];S.rec=S.rec||[];S.skip=S.skip||[];applyImps();
const impFor=(cid,imp)=>{const c=S.cats.find(x=>x.id==cid);return c&&c.imp&&c.lock?c.imp:imp};
const cat=id=>S.cats.find(c=>c.id==id)||{id:'',name:'Без категории',emoji:'❔',color:'#8d99ab',parent:'',inc:false};
const kids=id=>S.cats.filter(c=>c.parent==id);
const roots=()=>S.cats.filter(c=>!c.parent||!S.cats.some(p=>p.id==c.parent));
const ordered=()=>roots().flatMap(r=>[r,...kids(r.id)]);
const pname=c=>{const p=c.parent&&S.cats.find(x=>x.id==c.parent);return p?p.name:''};
const match=(c,q)=>!q||(c.name+' '+pname(c)).toLowerCase().includes(q.trim().toLowerCase());
const inCat=(id,f)=>{const l=Array.isArray(f)?f:(f?[f]:[]);if(!l.length)return true;const p=(S.cats.find(c=>c.id==id)||{}).parent;return l.some(x=>id==x||p==x)};
S.pal=S.pal&&S.pal.length?S.pal:[...new Set(ordered().map(c=>c.color))];
const addPal=c=>{if(!S.pal.includes(c))S.pal.push(c);S.pal=S.pal.slice(-30)};
/* ---------- хранение и синхронизация ---------- */
S.upd=S.upd||null;let REMOTE=null,RKIND='',sync='проверяю…',dirty=new Set(),tmr=null,ch=false,needLogin=false,AUTHING=0;
const DRIVE_ON=()=>typeof DRIVE_CLIENT_ID!='undefined'&&!/^PASTE/.test(DRIVE_CLIENT_ID);
const touch=k=>{S.upd[k]=Date.now();dirty.add(k)};
let fresh=!hadLocal;
if(!S.upd){S.upd={};touch('meta');S.entries.forEach(e=>touch(shard(e.d)))}
const metaOf=()=>({imps:S.imps,cats:S.cats,plans:S.plans,rec:S.rec,skip:S.skip,pal:S.pal,bud:S.bud,cfg:S.cfg});
const SY=(()=>{let o=ld('ftsync');o=o&&typeof o=='object'?o:{};const m=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:{};return{on:o.on===true,seen:m(o.seen),base:m(o.base),mine:m(o.mine)}})();
const saveSY=()=>{try{localStorage.setItem('ftsync',JSON.stringify(SY))}catch(e){}};
let warned=false;function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){if(!warned){warned=true;note('Не удалось сохранить данные: память браузера заполнена или недоступна. Сделайте экспорт JSON на вкладке «Настройки».')}}if(REMOTE&&dirty.size){clearTimeout(tmr);tmr=setTimeout(push,1200)}}
function setSync(t){sync=t;const e=$('#sy');if(e)e.textContent=t}
const NAMEOK=/^(meta|e\d{4}-\d{2})$/;
const errTxt=e=>e&&e.needLogin?'нужно войти в Google заново':e&&e.status==403?'доступ запрещён (403)':e&&e.status==429?'слишком много запросов, повторю позже':!navigator.onLine?'нет сети, повторю позже':'ошибка синхронизации, повторю позже';
let busy=Promise.resolve();const queue=fn=>busy=busy.then(fn,fn);
const push=()=>queue(_push),pull=()=>queue(_pull);
const hmNow=()=>new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
const maybeRender=()=>{if(ch&&!/^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement||{}).tagName))render();else if(tab=='data')render();ch=false};
async function _push(){if(!REMOTE||fresh)return;try{
  if(dirty.size){const by={};(await REMOTE.list()).forEach(f=>by[f.name]=f);
    for(const k of [...dirty]){const f=by[k];if(f&&f.sum&&SY.seen[k]!==f.sum){const x=await REMOTE.read(k);if(x&&typeof x=='object')reconcile(k,x,f.sum)}}
    {const u=S.upd;Object.assign(S,cleanState(S));S.upd=u}}
  for(const k of [...dirty]){if(!NAMEOK.test(k)){dirty.delete(k);continue}const u=S.upd[k]||0;
    const sum=await REMOTE.write(k,k=='meta'?{...metaOf(),upd:u,bas:SY.seen[k]||''}:{list:S.entries.filter(e=>shard(e.d)==k),upd:u,bas:SY.seen[k]||''});
    SY.base[k]=u;if(sum){SY.seen[k]=sum;SY.mine[k]=sum}else{delete SY.seen[k];delete SY.mine[k]}if(S.upd[k]==u)dirty.delete(k)}
  saveSY();try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}setSync('синхронизировано в '+hmNow());maybeRender()}catch(e){if(e&&e.needLogin)needLogin=true;setSync(errTxt(e));if(tab=='data')render()}}
function snap(){try{const day=today(),b=ld('finbak')||{};if(b[day])return;const raw=JSON.stringify(S);if(raw.length>900000)return;
  b[day]={t:Date.now(),c:S.cats.length,e:S.entries.length,p:S.plans.length+S.rec.length,s:raw};Object.keys(b).sort().slice(0,-7).forEach(k=>delete b[k]);localStorage.setItem('finbak',JSON.stringify(b))}catch(e){}}
const unId=(a,b)=>{const m=new Map();(Array.isArray(a)?a:[]).forEach(i=>i&&i.id&&m.set(i.id,i));(Array.isArray(b)?b:[]).forEach(i=>{if(i&&i.id&&!m.has(i.id))m.set(i.id,i)});return[...m.values()]};
function adopt(k,x,r){ch=true;if(k=='meta')Object.assign(S,{imps:x.imps&&x.imps.length?x.imps:S.imps,cats:Array.isArray(x.cats)?x.cats:S.cats,plans:x.plans||[],rec:x.rec||[],skip:x.skip||[],bud:x.bud||{},cfg:x.cfg||S.cfg,pal:Array.isArray(x.pal)&&x.pal.length?x.pal:S.pal});
  else S.entries=S.entries.filter(e=>shard(e.d)!=k).concat(Array.isArray(x.list)?x.list:[]);applyImps();S.upd[k]=r;SY.base[k]=r}
function mergeKey(k,x){ch=true;
  if(k=='meta'){S.imps=S.imps.concat((x.imps||[]).filter(i=>!S.imps.some(q=>q.name==i.name)));applyImps();S.cats=unId(x.cats,S.cats);S.plans=unId(x.plans,S.plans);S.rec=unId(x.rec,S.rec);S.skip=[...new Set([...(Array.isArray(x.skip)?x.skip:[]),...S.skip])];S.pal=[...new Set([...(Array.isArray(x.pal)?x.pal:[]),...S.pal])].slice(-30);S.bud={...(x.bud||{}),...S.bud}}
  else{const mine=S.entries.filter(e=>shard(e.d)==k);S.entries=S.entries.filter(e=>shard(e.d)!=k).concat(unId(x.list,mine))}
  S.upd[k]=Date.now();dirty.add(k)}
function cleanRemote(k,x){const u=x.upd,b=typeof x.bas=='string'?x.bas.slice(0,64):'';
  if(k=='meta'){const c=cleanState({cats:x.cats,plans:x.plans,rec:x.rec,skip:x.skip,pal:x.pal,bud:x.bud,cfg:x.cfg,entries:[]});return{imps:Array.isArray(x.imps)&&x.imps.length?c.imps:null,cats:c.cats,plans:c.plans,rec:c.rec,skip:c.skip,pal:c.pal,bud:c.bud,cfg:c.cfg,upd:u,bas:b}}
  return{list:cleanState({cats:S.cats,entries:x.list}).entries,upd:u,bas:b}}
function reconcile(k,x,sum){x=cleanRemote(k,x);const r=Number.isFinite(+x.upd)?+x.upd:0,l=S.upd[k]||0,b=SY.base[k]||0;
  if(fresh)adopt(k,x,r);
  else if(!b)mergeKey(k,x);
  else{const m=SY.mine[k],blind=m&&sum&&sum!==m&&x.bas!==m,rc=r>b,lc=l>b;if(blind||(rc&&lc))mergeKey(k,x);else if(rc)adopt(k,x,r);else if(lc)dirty.add(k);if(blind||rc)delete SY.mine[k]}
  if(S.upd[k]==r)SY.base[k]=r;
  if(sum&&!dirty.has(k))SY.seen[k]=sum}
async function _pull(){if(!REMOTE)return;setSync('синхронизирую…');if(!fresh)snap();ch=false;
  try{const files=(await REMOTE.list()).filter(f=>NAMEOK.test(f.name)),seen=new Set();
    for(const f of files){const k=f.name;seen.add(k);
      if(!fresh&&f.sum&&SY.seen[k]===f.sum)continue;
      const x=await REMOTE.read(k);if(x&&typeof x=='object')reconcile(k,x,f.sum)}
    fresh=false;needLogin=false;
    {const u=S.upd;Object.assign(S,cleanState(S));S.upd=u}
    Object.keys(S.upd).forEach(k=>{if(!seen.has(k))dirty.add(k)});
    try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}saveSY();await _push();maybeRender()}
  catch(e){if(e&&e.needLogin)needLogin=true;setSync(errTxt(e));if(tab=='data')render()}}
function dbAdapter(db,id){const path='data/users/'+id,cache={};return{
  list:async()=>(await db.collection(path).get()).docs.map(d=>{const x=d.data()||{};cache[d.id]=x;return{name:d.id,sum:'u'+(x.upd||0)}}),
  read:async n=>cache[n],write:async(n,o)=>{await db.collection(path).doc(n).set(o);return 'u'+(o.upd||0)}}}
/* перенос из первой версии трекера (записи с названиями категорий) */
const CPAL=['#2b59ff','#17a673','#f08a1c','#d4476b','#8a4bff','#0b6e99','#e0a526','#2f9e44','#e64980','#868e96'];
function catByName(n,inc){n=String(n||'').trim().slice(0,80);if(!n)return'';const k=n.toLowerCase();let c=S.cats.find(x=>x.name.toLowerCase()==k&&!!x.inc==!!inc)||S.cats.find(x=>x.name.toLowerCase()==k);
  if(!c){c={id:'m'+hid(k+(inc?'i':'e')),name:n,emoji:'🔹',color:CPAL[parseInt(hid(k).slice(0,3),36)%CPAL.length],parent:'',inc:!!inc};if(!S.cats.some(x=>x.id==c.id)){S.cats.push(c);addPal(c.color);touch('meta')}}
  return c.id}
const sigE=e=>[e.d,e.t,e.cat,e.amt,e.note].join('|');
function addUnique(list){const have={},tot={};S.entries.forEach(e=>{const k=sigE(e);have[k]=(have[k]||0)+1;tot[k]=(tot[k]||0)+1});let n=0;
  list.forEach(e=>{const k=sigE(e);if(have[k]>0){have[k]--;return}const i=tot[k]=(tot[k]||0);tot[k]++;e.id='v'+hid(k+'#'+i);S.entries.push(e);touch(shard(e.d));n++});return n}
const normE=(d,t,imp,catId,amt,note)=>{amt=r2(vNum(amt,0,1e12,0));if(!(amt>0)||!RDATE.test(d))return null;t=t=='i'?'i':'e';return{id:'',d,t,imp:t=='e'?(impFor(catId,vStr(imp,40))||'Неизвестно'):'',cat:catId,amt,note:vStr(note,200),plan:''}};
function addV1(list,st){let n=0;const out=[];(Array.isArray(list)?list:[]).forEach(x=>{if(!x)return;const e=normE(x.d,x.t,x.imp,catByName(x.cat,x.t=='i'),x.amt,x.note);if(e)out.push(e)});n=addUnique(out);
  if(st&&st.budgets&&typeof st.budgets=='object')Object.keys(st.budgets).forEach(nm=>{const c=S.cats.find(q=>q.name==nm&&!q.inc),v=r2(vNum(st.budgets[nm],0,1e12,0));if(c&&v>0&&!S.bud[c.id]){S.bud[c.id]=v;touch('meta')}});
  return n}
async function migrateDb(db){if(ld('finmig'))return;try{const snapD=await db.collection('fin').get(),list=[];let st=null;
    snapD.docs.forEach(d=>{const b=d.data()||{};if(d.id=='settings')st=b;else if(/^y\d{4}$/.test(d.id)&&Array.isArray(b.entries))b.entries.forEach(x=>list.push(x))});
    const n=addV1(list,st);localStorage.setItem('finmig','1');if(n){save();render()}}catch(e){}}
/* ---------- Google Диск (скрытая папка приложения; файлы с префиксом f_, чтобы не пересекаться с другими трекерами) ---------- */
function driveAdapter(){const SCOPE='https://www.googleapis.com/auth/drive.appdata',API='https://www.googleapis.com/drive/v3',UP='https://www.googleapis.com/upload/drive/v3',PF='f_';
  let tok=null,exp=0,ids={},last=null,fail=false;
  try{const t=JSON.parse(sessionStorage.getItem('fttok')||'null');if(t&&typeof t.t=='string'&&t.e>Date.now()+120000){tok=t.t;exp=t.e}}catch(e){}
  const gis=()=>new Promise((res,rej)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return res();const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.onload=res;sc.onerror=()=>rej(new Error('Не удалось загрузить вход Google (нет сети или заблокировано)'));document.head.append(sc)});
  const auth=async prompt=>{await gis();AUTHING=Date.now();return new Promise((res,rej)=>{const bad=m=>{const e=new Error(m||'auth');e.needLogin=true;rej(e)};
    try{google.accounts.oauth2.initTokenClient({client_id:DRIVE_CLIENT_ID,scope:SCOPE,prompt,
      callback:r=>{if(!r||r.error||!r.access_token)return bad(r&&r.error);tok=r.access_token;exp=Date.now()+Math.max(60,Number(r.expires_in)||3600)*1000-60000;fail=false;AUTHING=Date.now();try{sessionStorage.setItem('fttok',JSON.stringify({t:tok,e:exp}))}catch(e){}res()},
      error_callback:e=>bad(e&&e.type)}).requestAccessToken({prompt})}catch(e){bad('init')}})};
  const ensure=async()=>{if(tok&&Date.now()<exp)return;if(fail){const e=new Error('нужно войти заново');e.needLogin=true;throw e}if(!last)last=auth('none').catch(e=>{fail=true;throw e}).finally(()=>{last=null;AUTHING=Date.now()});await last};
  const call=async(url,opt)=>{await ensure();const go=()=>fetch(url,{...opt,headers:{...(opt&&opt.headers),Authorization:'Bearer '+tok}});let r=await go();
    if(r.status==401){tok=null;try{sessionStorage.removeItem('fttok')}catch(e){}await ensure();r=await go()}
    if(!r.ok){const e=new Error('http '+r.status);e.status=r.status;throw e}return r};
  return{signIn:async()=>{await auth('');fail=false},
    signOut:()=>{try{if(tok&&window.google)google.accounts.oauth2.revoke(tok,()=>{})}catch(e){}tok=null;try{sessionStorage.removeItem('fttok')}catch(e){}},
    list:async()=>{const out=[],best={};let pt='';do{const r=await(await call(API+'/files?spaces=appDataFolder&pageSize=1000&fields='+encodeURIComponent('nextPageToken,files(id,name,md5Checksum,modifiedTime)')+(pt?'&pageToken='+encodeURIComponent(pt):''))).json();
        (r.files||[]).forEach(f=>{const raw=String(f.name||'').replace(/\.json$/,'');if(!raw.startsWith(PF))return;const n=raw.slice(PF.length);if(!best[n]||String(f.modifiedTime)>String(best[n].modifiedTime))best[n]=f});pt=r.nextPageToken||''}while(pt);
      ids={};Object.keys(best).forEach(n=>{ids[n]=best[n].id;out.push({name:n,sum:best[n].md5Checksum||null})});return out},
    read:async n=>(await call(API+'/files/'+encodeURIComponent(ids[n])+'?alt=media')).json(),
    write:async(n,o)=>{const body=JSON.stringify(o);let r;
      if(ids[n])r=await call(UP+'/files/'+encodeURIComponent(ids[n])+'?uploadType=media&fields=id,md5Checksum',{method:'PATCH',headers:{'Content-Type':'application/json'},body});
      else{const bd='ft'+Math.random().toString(36).slice(2),meta=JSON.stringify({name:PF+n+'.json',parents:['appDataFolder'],mimeType:'application/json'});
        r=await call(UP+'/files?uploadType=multipart&fields=id,md5Checksum',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body:'--'+bd+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+meta+'\r\n--'+bd+'\r\nContent-Type: application/json\r\n\r\n'+body+'\r\n--'+bd+'--'})}
      const j=await r.json();if(j.id)ids[n]=j.id;return j.md5Checksum||null}}}
async function driveConnect(){try{setSync('вход в Google…');const a=driveAdapter();await a.signIn();REMOTE=a;SY.on=true;needLogin=false;saveSY();await pull()}
  catch(e){REMOTE=null;SY.on=false;saveSY();setSync(e&&e.needLogin?'вход отменён или не удался':e&&e.message?e.message:errTxt(e))}render()}
function driveDisconnect(){ask('Отключить синхронизацию? Данные на этом устройстве и копия на Google Диске останутся.',['Отключить','Отмена']).then(i=>{if(i!==0)return;try{REMOTE&&REMOTE.signOut&&REMOTE.signOut()}catch(e){}REMOTE=null;SY.on=false;SY.seen={};SY.base={};needLogin=false;saveSY();setSync('не подключена');render()})}
async function initSync(){
  try{if(window.claude&&claude.use){const u=await claude.use('user'),id=u?await u.id():null,db=id?await claude.use('db'):null;if(db){RKIND='claude';REMOTE=dbAdapter(db,id);await pull();await migrateDb(db);return}}}catch(e){}
  if(DRIVE_ON()){RKIND='drive';if(SY.on){REMOTE=driveAdapter();await pull()}else setSync('не подключена');return}
  setSync('недоступна: данные только на этом устройстве')}
/* ---------- общие виджеты ---------- */
let tab='add',sset='',msg='',fcat=[],fq='',fimp='',grp=false,catQ='',tq='',jq='',jlim=40,editEnt=null,editPlan=null,editRec=null,editCat=null,sk='e',sdim='cat';
let ad={t:'e',imp:'Необходимо',cat:'',d:today(),amt:'',note:'',plan:''};
let per='month',off=0,gv='month',gd=today(),planDate=today(),ptype='e',pdraft={title:'',amt:''},budSel='';
const CS={};
const catSel=(id,cur,o={})=>{CS[id]=(q,v)=>(o.first!=null?`<option value="">${o.first}</option>`:'')+(o.roots?roots():ordered()).filter(c=>c.id!=o.ex&&(o.inc==null||!!c.inc==o.inc||c.id==v)&&(match(c,q)||c.id==v)).map(c=>`<option value="${c.id}" ${c.id==v?'selected':''}>${c.parent?'↳ ':''}${esc(c.emoji)} ${esc(c.name)}${o.kids&&kids(c.id).length?' (и подкатегории)':''}</option>`).join('');
  return `<input class="qs" data-for="${id}" placeholder="🔍 Поиск категории" autocomplete="off" style="margin-bottom:4px"><select id="${id}">${CS[id]('',cur)}</select>`};
const impSel=(id,cur)=>`<select id="${id}">${(IMPS.includes(cur)||!cur?IMPS:IMPS.concat(cur)).map(i=>`<option ${i==cur?'selected':''}>${esc(i)}</option>`).join('')}</select>`;
const impDot=i=>`<span class="dot" style="background:${IC[i]||'#8d99ab'}"></span>`;
const firstCat=t=>{const c=ordered().find(x=>!!x.inc==(t=='i'));return c?c.id:''};
if(!ad.cat)ad.cat=firstCat('e');
const fchips=()=>{const l=ordered().filter(c=>match(c,fq)||fcat.includes(c.id));return `<button class="chip ${fcat.length?'':'on'}" data-a="fall">Все</button>`+(l.map(c=>`<button class="chip ${fcat.includes(c.id)?'on':''}" data-a="fcat" data-id="${c.id}">${esc(c.emoji)} ${esc(c.name)}</button>`).join('')||'<span class="mu">Ничего не найдено</span>')};
const fbar=()=>`<div class="lbl">Категории (можно выбрать несколько; родительская включает подкатегории)</div><input id="fq" placeholder="🔍 Поиск категории" value="${esc(fq)}" style="margin-bottom:6px"><div class="chips" id="fchips" style="max-height:140px;overflow:auto;margin-bottom:8px">${fchips()}</div><select id="fimp"><option value="">Любая важность</option>${IMPS.map(i=>`<option ${i==fimp?'selected':''}>${esc(i)}</option>`).join('')}</select>`;
const passE=e=>inCat(e.cat,fcat)&&(!fimp||e.t=='i'||e.imp==fimp);
const matchE=(e,q)=>{q=q.trim().toLowerCase();if(!q)return true;const c=cat(e.cat);return(e.note+' '+c.name+' '+pname(c)+' '+e.imp+' '+e.amt+' '+e.d).toLowerCase().includes(q)};
const tchips=()=>{const l=ordered().filter(c=>!!c.inc==(ad.t=='i')&&(match(c,tq)||c.id==ad.cat));return l.length?l.map(c=>`<button class="chip ${c.id==ad.cat?'on':''}" data-a="acat" data-id="${c.id}">${esc(c.emoji)} ${esc(c.name)}</button>`).join(''):'<span class="mu">Ничего не найдено</span>'};
/* ---------- планы и повторы ---------- */
const modeTxt=x=>x.mode=='daily'?'каждый день':x.mode=='weekly'?'каждую неделю ('+WD[x.wd]+')':x.mode=='monthly'?'каждый месяц, '+x.md+'-го числа':'каждые '+(x.n||2)+' дн.';
function items(d){const wd=new Date(d+'T12:00').getDay(),dim=new Date(+d.slice(0,4),+d.slice(5,7),0).getDate(),dd=+d.slice(8);
  const r=S.rec.filter(x=>x.from<=d&&(x.mode=='daily'||(x.mode=='weekly'&&x.wd==wd)||(x.mode=='monthly'&&Math.min(x.md,dim)==dd)||(x.mode=='every'&&dayDiff(x.from,d)%Math.max(1,x.n||2)==0))).map(x=>({...x,id:'r:'+x.id+':'+d,recId:x.id,date:d})).filter(p=>!S.skip.includes(p.id));
  return S.plans.filter(p=>p.date==d).concat(r)}
const paidOf=id=>sum(S.entries.filter(e=>e.plan==id));
const isPaid=id=>S.entries.some(e=>e.plan==id);
/* ---------- запись ---------- */
const logRow=(e,showDate)=>{const c=cat(e.cat),ed=e.id==editEnt;
  const head=`<div class="log"><div style="min-width:0">${esc(c.emoji)} ${esc(c.name)}${e.note?' · '+esc(e.note):''}<div class="mu">${showDate?dlong(e.d)+(e.t=='e'?' · ':''):''}${e.t=='e'?impDot(e.imp)+esc(e.imp):'доход'}${e.plan?' · по плану':''}</div></div><div style="text-align:right;white-space:nowrap"><b class="${e.t=='i'?'inc':''}">${e.t=='i'?'+':''}${money(e.amt)}</b> <button class="x ${ed?'on':''}" data-a="${ed?'ecancel':'eedit'}" data-id="${e.id}">✎</button><button class="x" data-a="edel" data-id="${e.id}">✕</button></div></div>`;
  if(!ed)return head;
  return head+`<div style="padding:4px 0 10px"><div class="row"><select id="ety"><option value="e" ${e.t=='e'?'selected':''}>Расход</option><option value="i" ${e.t=='i'?'selected':''}>Доход</option></select><input id="ea" inputmode="decimal" value="${String(e.amt).replace('.',',')}" placeholder="Сумма"></div>${catSel('ec',e.cat)}${impSel('ei',e.imp||'Средне')}<input type="date" id="ed" value="${e.d}"><input id="en" placeholder="Пояснение (необязательно)" value="${esc(e.note||'')}"><button class="btn" data-a="esave" data-id="${e.id}" style="margin:0">Сохранить</button></div>`};
let REG=[];
function regulars(){const from=addD(today(),-120),m={};S.entries.filter(e=>e.t=='e'&&e.d>=from).forEach(e=>{const k=e.cat+'|'+e.imp;(m[k]=m[k]||{cat:e.cat,imp:e.imp,a:[]}).a.push(e.amt)});
  return Object.values(m).filter(x=>x.a.length>=3).sort((a,b)=>b.a.length-a.a.length).slice(0,6).map(x=>{const s=x.a.slice().sort((p,q)=>p-q);return{cat:x.cat,imp:x.imp,amt:s[s.length>>1],n:x.a.length}})}
function vAdd(){if(!IMPS.includes(ad.imp))ad.imp=IMPS[0]||'Неизвестно';const cc=cat(ad.cat),lockC=ad.t=='e'&&cc.imp&&cc.lock;if(lockC)ad.imp=cc.imp;const inc=ad.t=='i',pl=items(ad.d).filter(p=>!isPaid(p.id)&&p.t==ad.t);REG=regulars();
  let h='<h1>Новая запись</h1>'+(msg?`<div class="flash">${esc(msg)}</div>`:'');msg='';
  h+=`<div class="card"><div class="seg"><button class="chip ${!inc?'on':''}" data-a="atype" data-id="e">Расход</button><button class="chip ${inc?'on':''}" data-a="atype" data-id="i">Доход</button></div>
  <div class="lbl">Сумма (можно выражение: 120+45*2)</div><input id="aa" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(ad.amt)}" style="font-size:22px;font-weight:700;margin-bottom:2px"><div class="cres" id="ac"></div>
  <div class="lbl">Категория</div><input id="tq" placeholder="Поиск категории" value="${esc(tq)}" style="margin-bottom:6px"><div class="chips" id="tchips">${tchips()}</div>
  ${inc?'':lockC?`<div class="lbl">Важность</div><div>${impDot(ad.imp)}<b>${esc(ad.imp)}</b></div><div class="mu">Зафиксирована для категории «${esc(cc.name)}»</div>`:`<div class="lbl">Важность</div><div class="chips">${IMPS.map(i=>`<button class="chip ${ad.imp==i?'on':''}" data-a="aimp" data-id="${esc(i)}">${impDot(i)}${esc(i)}</button>`).join('')}</div><div class="mu" style="margin-top:4px">${esc(IMPHINT[ad.imp]||'')}</div>`}
  <div class="lbl">Дата</div><div class="row" style="align-items:center"><button class="chip" data-a="adate" data-id="-1" style="flex:0 0 48px">‹</button><input type="date" id="ad" value="${ad.d}" style="margin:0"><button class="chip" data-a="adate" data-id="1" style="flex:0 0 48px">›</button></div>
  <div class="chips" style="margin:8px 0"><button class="chip ${ad.d==today()?'on':''}" data-a="adate" data-id="t">Сегодня</button><button class="chip ${ad.d==addD(today(),-1)?'on':''}" data-a="adate" data-id="y">Вчера</button></div>
  <input id="an" placeholder="Пояснение (необязательно)" value="${esc(ad.note)}">
  ${pl.length?`<div class="lbl">Это платёж из плана?</div><select id="ap"><option value="">Нет, обычная запись</option>${pl.map(p=>`<option value="${p.id}" ${p.id==ad.plan?'selected':''}>${esc(p.title)}${p.amt?' · '+money(p.amt):''}</option>`).join('')}</select>`:''}
  <button class="btn" data-a="aadd">${inc?'Добавить доход':'Добавить трату'}</button></div>`;
  if(!inc&&REG.length)h+=`<div class="card"><div class="lbl">Частые траты (нажмите, чтобы подставить)</div><div class="chips">${REG.map((r,i)=>`<button class="chip" data-a="rep" data-id="${i}">${esc(cat(r.cat).emoji)} ${esc(cat(r.cat).name)} · ${nf.format(r.amt)}</button>`).join('')}</div></div>`;
  const es=S.entries.filter(e=>e.d==ad.d).reverse(),ex=sum(es.filter(e=>e.t=='e')),ix=sum(es.filter(e=>e.t=='i'));
  return h+`<div class="card"><div class="lbl">${ad.d==today()?'Сегодня':'За '+dlab(ad.d)}: расходы ${money(ex)}${ix?', доходы '+money(ix):''}</div>`+(es.length?es.map(e=>logRow(e)).join(''):'<div class="mu">За этот день записей пока нет.</div>')+'</div>'}
/* ---------- план ---------- */
const planForm=x=>`<div style="padding-top:10px"><input id="ept" value="${esc(x.title)}"><div class="row"><select id="epty"><option value="e" ${x.t=='e'?'selected':''}>Расход</option><option value="i" ${x.t=='i'?'selected':''}>Доход</option></select><input id="epa" inputmode="decimal" placeholder="Сумма" value="${x.amt?String(x.amt).replace('.',','):''}"></div>${catSel('epc',x.cat)}${impSel('epi',x.imp||'Средне')}<input type="date" id="epdt" value="${x.date}"><button class="btn" data-a="psave" data-id="${x.id}" style="margin:0">Сохранить</button></div>`;
const recForm=x=>`<div style="padding:4px 0 10px"><input id="rt" value="${esc(x.title)}"><div class="row"><select id="rty"><option value="e" ${x.t=='e'?'selected':''}>Расход</option><option value="i" ${x.t=='i'?'selected':''}>Доход</option></select><input id="ra" inputmode="decimal" placeholder="Сумма" value="${x.amt?String(x.amt).replace('.',','):''}"></div>${catSel('rc',x.cat)}${impSel('ri',x.imp||'Средне')}
  <select id="rmode"><option value="monthly" ${x.mode=='monthly'?'selected':''}>Каждый месяц</option><option value="weekly" ${x.mode=='weekly'?'selected':''}>Каждую неделю</option><option value="daily" ${x.mode=='daily'?'selected':''}>Каждый день</option><option value="every" ${x.mode=='every'?'selected':''}>Каждые N дней</option></select>
  <div id="rmdrow" style="${x.mode=='monthly'?'':'display:none'}"><div class="lbl">Число месяца (если в месяце меньше дней, будет последний день)</div><input type="number" id="rmd" min="1" max="31" value="${x.md||1}"></div>
  <select id="rwd" style="${x.mode=='weekly'?'':'display:none'}">${[1,2,3,4,5,6,0].map(d=>`<option value="${d}" ${x.wd==d?'selected':''}>${WD[d]}</option>`).join('')}</select>
  <div id="rnrow" style="${x.mode=='every'?'':'display:none'}"><div class="lbl">Повторять каждые … дней</div><input type="number" id="rn" min="1" max="365" value="${x.n||2}"></div>
  <div class="lbl">Начало повтора</div><input type="date" id="rfrom" value="${x.from}"><button class="btn" data-a="rsave" data-id="${x.id}" style="margin:0">Сохранить</button></div>`;
function monthSpent(cid,ym){return sum(S.entries.filter(e=>e.t=='e'&&e.d.startsWith(ym)&&inCat(e.cat,cid)))}
function vPlan(){const dow=wdi(planDate),mon=addD(planDate,-dow),list=items(planDate),ym=today().slice(0,7);
  let h=`<h1>План</h1><div class="row" style="margin-bottom:8px"><button class="chip" data-a="pshift" data-id="-1" style="flex:0 0 48px">‹</button><input type="date" id="pd" value="${planDate}" style="margin:0"><button class="chip" data-a="pshift" data-id="1" style="flex:0 0 48px">›</button></div>
  <div class="wk">${[0,1,2,3,4,5,6].map(i=>{const d=addD(mon,i);return `<button class="${d==planDate?'on':''}" data-a="pday" data-id="${d}">${WD[(i+1)%7]}<b>${+d.slice(8)}</b><span>${items(d).length||'·'}</span></button>`}).join('')}</div>`;
  h+=list.length?list.map(p=>{const pe=p.id==editPlan,re=p.recId&&p.recId==editRec,c=cat(p.cat),paid=isPaid(p.id),pa=paidOf(p.id);
    return `<div class="card"><div class="top"><b>${esc(p.title)}</b><b class="${p.t=='i'?'inc':''}">${p.amt?(p.t=='i'?'+':'')+money(p.amt):'сумма не указана'}</b></div>
    <div class="mu">${esc(c.emoji)} ${esc(c.name)}${p.t=='e'?' · '+impDot(p.imp)+esc(p.imp):' · доход'}${p.recId?' · 🔁 '+modeTxt(p):''}</div>
    ${paid?`<div class="bar"><i style="width:100%;background:#17a673"></i></div><div class="mu">✓ ${p.t=='i'?'Получено':'Оплачено'} ${money(pa)}</div>`:''}
    <div class="acts">${paid?'':`<button data-a="ppay" data-id="${p.id}">✓ ${p.t=='i'?'Получено':'Оплатить'}</button>`}${p.recId?`<button class="${re?'on':''}" data-a="${re?'rcancel':'redit'}" data-id="${p.recId}">✎ Изменить</button>`:`<button class="${pe?'on':''}" data-a="${pe?'pcancel':'pedit'}" data-id="${p.id}">✎ Изменить</button>`}<button data-a="pdel" data-id="${p.id}">${p.recId?'Пропустить день':'Удалить'}</button></div>${pe?planForm(p):''}</div>`}).join(''):'<div class="card mu">На этот день ничего не запланировано.</div>';
  h+=`<div class="card"><div class="lbl">Новый платёж на ${planDate.split('-').reverse().join('.')}</div><input id="pt" placeholder="Что оплатить или что ожидается?" value="${esc(pdraft.title)}">
  <div class="seg"><button class="chip ${ptype=='e'?'on':''}" data-a="ptype" data-id="e">Расход</button><button class="chip ${ptype=='i'?'on':''}" data-a="ptype" data-id="i">Доход</button></div>
  <input id="pa" inputmode="decimal" placeholder="Сумма (можно выражение)" value="${esc(pdraft.amt)}">${catSel('pc',pdraft.cat||firstCat(ptype),{inc:ptype=='i'})}${ptype=='e'?impSel('pi',pdraft.imp||'Необходимо'):''}
  <select id="prep"><option value="once">Один раз</option><option value="monthly">Каждый месяц (в это число)</option><option value="weekly">Каждую неделю в этот день</option><option value="daily">Каждый день</option><option value="every">Каждые N дней</option></select>
  <div id="pnrow" style="display:none"><div class="lbl">Повторять каждые … дней (счёт от выбранной даты)</div><input type="number" id="pn" min="1" max="365" value="2"></div>
  <button class="btn" data-a="padd">Добавить в план</button></div>`;
  if(S.rec.length)h+=`<div class="card"><div class="lbl">Повторяющиеся платежи</div>${S.rec.map(x=>`<div class="log"><span>${esc(cat(x.cat).emoji)} ${esc(x.title)}<div class="mu">${modeTxt(x)}${x.amt?' · '+money(x.amt):''}</div></span><span style="white-space:nowrap"><button class="x ${x.id==editRec?'on':''}" data-a="${x.id==editRec?'rcancel':'redit'}" data-id="${x.id}">✎</button><button class="x" data-a="rdel" data-id="${x.id}">✕</button></span></div>${x.id==editRec?recForm(x):''}`).join('')}</div>`;
  const bl=Object.keys(S.bud).filter(id=>S.cats.some(c=>c.id==id));
  h+=`<div class="card"><div class="lbl">Лимиты на месяц (${new Date().toLocaleDateString('ru',{month:'long'})})</div>${bl.length?bl.map(id=>{const c=cat(id),lim=S.bud[id],sp=monthSpent(id,ym),pc=sp/lim*100;return `<div style="margin:10px 0 12px" class="${pc>100?'over':''}"><div class="top"><span>${esc(c.emoji)} ${esc(c.name)}</span><span>${money(sp)} из ${money(lim)} <button class="x" data-a="bdel" data-id="${id}">✕</button></span></div><div class="bar"><i style="width:${Math.min(100,pc)}%;background:${pc>100?'#d4476b':pc>80?'#e0a526':c.color}"></i></div><div class="mu">${pc>100?'Перерасход '+money(sp-lim):'Осталось '+money(lim-sp)+' ('+Math.round(100-pc)+'%)'}</div></div>`}).join(''):'<div class="mu" style="margin-bottom:8px">Лимитов пока нет. Задайте предельную сумму трат на месяц для категории, например «Еда».</div>'}
  <div class="lbl">Задать или изменить лимит</div>${catSel('bc',budSel,{inc:false})}<input id="bamt" inputmode="decimal" placeholder="Сумма на месяц"><button class="btn alt" data-a="badd" style="margin-top:0">Сохранить лимит</button></div>`;
  return h}
/* ---------- календарь ---------- */
function dayMap(f,t){const m={};S.entries.filter(e=>e.d>=f&&e.d<t&&passE(e)).forEach(e=>{const o=m[e.d]=m[e.d]||{e:0,i:0};o[e.t]=r2(o[e.t]+e.amt)});return m}
function vDay(){const es=S.entries.filter(e=>e.d==gd&&passE(e)).reverse(),ex=sum(es.filter(e=>e.t=='e')),ix=sum(es.filter(e=>e.t=='i')),pl=items(gd).filter(p=>inCat(p.cat,fcat)&&!isPaid(p.id));
  return `<div class="card"><div class="g3"><div><b>${money(ex)}</b><span class="mu">расходы</span></div><div><b class="inc">${money(ix)}</b><span class="mu">доходы</span></div><div><b class="${ix-ex<0?'neg':''}">${sgn(r2(ix-ex))}</b><span class="mu">баланс</span></div></div><button class="btn alt" data-a="gaddhere">+ Добавить запись на этот день</button></div>`
  +(pl.length?`<div class="card"><div class="lbl">По плану, ещё не оплачено</div>${pl.map(p=>`<div class="log"><span>${esc(cat(p.cat).emoji)} ${esc(p.title)}<div class="mu">${p.amt?money(p.amt):'сумма не указана'}</div></span><button class="chip" data-a="ppay" data-id="${p.id}" data-d="${gd}">✓ ${p.t=='i'?'Получено':'Оплатить'}</button></div>`).join('')}</div>`:'')
  +`<div class="card"><div class="lbl">Записи дня</div>${es.length?es.map(e=>logRow(e)).join(''):'<div class="mu">Записей нет.</div>'}</div>`}
function vGraph(){const V=[['month','Месяц'],['week','Неделя'],['day','День']],q=new Date(gd+'T12:00'),mon=addD(gd,-wdi(gd)),f2=d=>d.split('-').reverse().slice(0,2).join('.'),td=today();
  const lab=gv=='month'?q.toLocaleDateString('ru',{month:'long',year:'numeric'}):gv=='week'?f2(mon)+' – '+f2(addD(mon,6)):q.toLocaleDateString('ru',{weekday:'long',day:'numeric',month:'long'});
  let h=`<h1>Календарь</h1><div class="seg">${V.map(v=>`<button class="chip ${gv==v[0]?'on':''}" data-a="gv" data-id="${v[0]}">${v[1]}</button>`).join('')}<button class="chip" data-a="gtoday">Сегодня</button></div>
  <div class="row" style="align-items:center;margin-bottom:8px"><button class="chip" data-a="gnav" data-id="-1" style="flex:0 0 48px">‹</button><div style="text-align:center;flex:3;font-weight:700">${lab}</div><button class="chip" data-a="gnav" data-id="1" style="flex:0 0 48px">›</button></div>${fbar()}`;
  if(gv=='month'){const y=q.getFullYear(),m=q.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),f=ymd(new Date(y,m,1)),t=ymd(new Date(y,m+1,1)),dm=dayMap(f,t),mx=Math.max(1,...Object.values(dm).map(v=>v.e)),tot=Object.values(dm).reduce((a,v)=>[a[0]+v.e,a[1]+v.i],[0,0]);
    h+=`<div class="card"><div class="g3"><div><b>${money(r2(tot[0]))}</b><span class="mu">расходы</span></div><div><b class="inc">${money(r2(tot[1]))}</b><span class="mu">доходы</span></div><div><b class="${tot[1]-tot[0]<0?'neg':''}">${sgn(r2(tot[1]-tot[0]))}</b><span class="mu">баланс</span></div></div></div>
    <div class="mu" style="margin-bottom:8px">Чем темнее день, тем больше трат. Точка — есть неоплаченные платежи по плану. Нажмите на день, чтобы открыть его.</div>
    <div class="mg">${WD.slice(1).concat(WD[0]).map(w=>`<div class="wh">${w}</div>`).join('')}${'<div></div>'.repeat(first)}${Array.from({length:n},(_,i)=>{const d=ymd(new Date(y,m,i+1)),v=dm[d]||{e:0,i:0},hasPl=items(d).some(p=>!isPaid(p.id)&&inCat(p.cat,fcat));
      return `<div class="mc ${d==td?'td':''} ${hasPl?'pl':''}" data-a="gday" data-id="${d}" style="background:${v.e?`color-mix(in srgb,var(--ac) ${Math.round(10+v.e/mx*55)}%,var(--card))`:'var(--card)'}"><span class="dn">${i+1}</span>${v.i?`<span class="ai">+${short(v.i)}</span>`:''}${v.e?`<span class="am">${short(v.e)}</span>`:''}</div>`}).join('')}</div>`}
  else if(gv=='week'){const dm=dayMap(mon,addD(mon,7)),mx=Math.max(1,...Object.values(dm).map(v=>v.e));let te=0,ti=0;
    h+=`<div class="card" style="padding:4px 14px">${[0,1,2,3,4,5,6].map(i=>{const d=addD(mon,i),v=dm[d]||{e:0,i:0};te+=v.e;ti+=v.i;
      const es=S.entries.filter(e=>e.d==d&&e.t=='e'&&passE(e)),by={};es.forEach(e=>{by[e.cat]=(by[e.cat]||0)+e.amt});
      return `<button class="wrow" data-a="gday" data-id="${d}"><span><b>${WD[(i+1)%7]}</b><div class="mu">${+d.slice(8)}${d==td?' •':''}</div></span><span class="hbar" style="width:${v.e/mx*100}%;min-width:${v.e?6:0}px">${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,a])=>`<i style="width:${a/v.e*100}%;background:${cat(c).color}"></i>`).join('')}</span><span style="text-align:right"><b>${v.e?money(v.e):'—'}</b>${v.i?`<div class="inc" style="font-size:12px">+${money(v.i)}</div>`:''}</span></button>`}).join('')}</div>
    <div class="card"><div class="g3"><div><b>${money(r2(te))}</b><span class="mu">расходы</span></div><div><b class="inc">${money(r2(ti))}</b><span class="mu">доходы</span></div><div><b class="${ti-te<0?'neg':''}">${sgn(r2(ti-te))}</b><span class="mu">баланс</span></div></div></div>`}
  else h+=vDay();
  return h}
/* ---------- итоги ---------- */
const L={day:'День',week:'Неделя',month:'Месяц',year:'Год',all:'Всё'};
const D3=(y,m,d)=>ymd(new Date(y,m,d));
function rng(p=per,o=off){const n=new Date(),y=n.getFullYear(),m=n.getMonth(),d=n.getDate(),w=(n.getDay()+6)%7;
  if(p=='day')return[D3(y,m,d+o),D3(y,m,d+o+1)];if(p=='week')return[D3(y,m,d-w+o*7),D3(y,m,d-w+o*7+7)];
  if(p=='month')return[D3(y,m+o,1),D3(y,m+o+1,1)];if(p=='year')return[D3(y+o,0,1),D3(y+o+1,0,1)];
  const mn=S.entries.reduce((a,e)=>e.d<a?e.d:a,today()),mx=S.entries.reduce((a,e)=>e.d>a?e.d:a,today());return[mn,addD(mx,1)]}
const gk=(e,dm)=>dm=='imp'?(e.t=='i'?'Доход':e.imp||'Неизвестно'):dm=='wd'?String(wdi(e.d)):(grp&&cat(e.cat).parent?cat(e.cat).parent:e.cat);
const gcol=(k,dm)=>dm=='imp'?(IC[k]||'#8d99ab'):dm=='wd'?WDC[+k]:cat(k).color;
const glab=(k,dm)=>dm=='imp'?impDot(k)+esc(k):dm=='wd'?esc(WDL[+k]):esc(cat(k).emoji)+' '+esc(cat(k).name);
const jlist=es=>{if(!es.length)return'<div class="mu">Ничего не найдено.</div>';const s=es.slice().reverse().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0),vis=s.slice(0,jlim);let h='',last='';
  vis.forEach(e=>{if(e.d!=last){last=e.d;const day=s.filter(x=>x.d==e.d&&x.t=='e');h+=`<div class="hd"><span>${dlong(e.d)}</span><span>${day.length?'−'+money(sum(day)):''}</span></div>`}h+=logRow(e)});
  return h+(s.length>jlim?`<button class="btn alt" data-a="jmore">Показать ещё (${s.length-jlim})</button>`:'')};
function vStats(){const[f,t]=rng(),all=S.entries.filter(e=>e.d>=f&&e.d<t&&passE(e)),E=all.filter(e=>e.t=='e'),I=all.filter(e=>e.t=='i'),cur=sk=='i'?I:E,dm=sk=='i'&&sdim=='imp'?'cat':sdim;
  const te=sum(E),ti=sum(I),last=addD(t,-1),endD=last<today()?last:today(),days=Math.max(1,dayDiff(f,endD)+1);
  let prev=null;if(per!='all'){const[pf,pt]=rng(per,off-1);prev=sum(S.entries.filter(e=>e.t=='e'&&e.d>=pf&&e.d<pt&&passE(e)))}
  const imp=sum(E.filter(e=>S.cfg.impulse.includes(e.imp))),mxE=E.reduce((a,e)=>e.amt>a.amt?e:a,{amt:0});
  const mo=per=='year'||per=='all',bk=d=>mo?d.slice(0,7):d,B={},tot=sum(cur);cur.forEach(e=>{const k=bk(e.d),y=gk(e,dm);(B[k]=B[k]||{})[y]=r2(((B[k]||{})[y]||0)+e.amt)});
  const sumK={};cur.forEach(e=>{const y=gk(e,dm);sumK[y]=r2((sumK[y]||0)+e.amt)});const rows=Object.entries(sumK).sort((a,b)=>b[1]-a[1]),rk=Object.fromEntries(rows.map((r,i)=>[r[0],i]));
  const keys=[];if(per=='day')keys.push(f);else if(!mo){for(let d=f;d<t&&keys.length<40;d=addD(d,1))keys.push(d)}else{let y=+f.slice(0,4),m=+f.slice(5,7)-1;while(keys.length<120){const k=y+'-'+String(m+1).padStart(2,'0');if(k>last.slice(0,7))break;keys.push(k);m++;if(m>11){m=0;y++}}}
  const mx=Math.max(1,...keys.map(k=>Object.values(B[k]||{}).reduce((a,v)=>a+v,0)));
  const lab=new Date(f+'T12:00').toLocaleDateString('ru',per=='day'?{day:'numeric',month:'long',year:'numeric'}:per=='week'?{day:'numeric',month:'short'}:per=='month'?{month:'long',year:'numeric'}:{year:'numeric'});
  const segs=k=>Object.entries(B[k]||{}).sort((a,b)=>rk[a[0]]-rk[b[0]]).map(([y,v])=>`<i style="height:${v/mx*100}%;background:${gcol(y,dm)}"></i>`).join('');
  let h=`<h1>Итоги</h1><div class="seg">${Object.keys(L).map(k=>`<button class="chip ${per==k?'on':''}" data-a="per" data-id="${k}">${L[k]}</button>`).join('')}</div>`;
  if(per!='all')h+=`<div class="row" style="margin-bottom:8px;align-items:center"><button class="chip" data-a="shift" data-id="-1" style="flex:0 0 48px">‹</button><div style="text-align:center;flex:3">${per=='week'?lab+' – '+new Date(last+'T12:00').toLocaleDateString('ru',{day:'numeric',month:'short'}):lab}</div><button class="chip" data-a="shift" data-id="1" style="flex:0 0 48px">›</button></div>`;
  h+=fbar()+`<div class="seg"><button class="chip ${grp?'on':''}" data-a="grp">Объединять подкатегории в родительские</button></div>`;
  const dlt=prev?Math.round((te-prev)/prev*100):null;
  h+=`<div class="card"><div class="g3"><div><b>${money(te)}</b><span class="mu">расходы</span></div><div><b class="inc">${money(ti)}</b><span class="mu">доходы</span></div><div><b class="${ti-te<0?'neg':''}">${sgn(r2(ti-te))}</b><span class="mu">баланс</span></div></div>
  <div class="g3" style="margin-top:12px"><div><b>${money(r2(te/days))}</b><span class="mu">в день</span></div><div><b>${E.length}</b><span class="mu">трат${E.length?', средняя '+money(r2(te/E.length)):''}</span></div><div><b>${mxE.amt?money(mxE.amt):'—'}</b><span class="mu">самая крупная</span></div></div>
  <div class="g3" style="margin-top:12px"><div><b>${te?Math.round(imp/te*100)+'%':'—'}</b><span class="mu">импульсные (${money(imp)})</span></div><div><b class="${dlt>0?'neg':dlt<0?'inc':''}">${dlt==null?'—':(dlt>0?'+':'')+dlt+'%'}</b><span class="mu">к прошлому периоду${prev?' ('+money(prev)+')':''}</span></div><div><b>${ti?Math.round((ti-te)/ti*100)+'%':'—'}</b><span class="mu">сохранено от доходов</span></div></div></div>`;
  h+=`<div class="card"><div class="seg"><button class="chip ${sk=='e'?'on':''}" data-a="sk" data-id="e">Расходы</button><button class="chip ${sk=='i'?'on':''}" data-a="sk" data-id="i">Доходы</button></div>
  <div class="seg">${[['cat','Категории'],['imp','Важность'],['wd','Дни недели']].map(x=>`<button class="chip ${dm==x[0]?'on':''}" data-a="sdim" data-id="${x[0]}">${x[1]}</button>`).join('')}</div>`;
  if(per=='day')h+=`<div class="chart big"><div class="col one" style="cursor:default">${segs(keys[0])}</div></div>`;
  else if(keys.length>1)h+=`<div class="chart">${keys.map(k=>`<div class="col" title="${k}" data-a="gok" data-id="${k}">${segs(k)}</div>`).join('')}</div><div class="lab">${keys.map(k=>{const n=mo?+k.slice(5):+k.slice(8),st=mo?1:keys.length>24?3:keys.length>14?2:1;return `<span data-a="gok" data-id="${k}">${(n-1)%st==0?n:''}</span>`}).join('')}</div>`;
  h+=`<div class="lbl" style="margin-top:14px">${sk=='e'?'Расходы':'Доходы'} по: ${dm=='cat'?'категориям':dm=='imp'?'важности':'дням недели'}${dm=='cat'?' (нажмите на строку, чтобы отфильтровать)':''}</div>`+(rows.length?rows.map(([id,v])=>`<div style="margin:12px 0" ${dm=='cat'?`data-a="fset" data-id="${id}"`:''}><div class="top"><span>${glab(id,dm)}</span><span>${money(v)} · ${Math.round(v/tot*100)}%</span></div><div class="bar"><i style="width:${v/tot*100}%;background:${gcol(id,dm)}"></i></div></div>`).join(''):'<div class="mu">Нет данных за этот период.</div>')+'</div>';
  /* план и факт */
  let pn=0,pp=0,pu=0,pc=0;for(let d=f;d<t&&dayDiff(f,d)<400;d=addD(d,1)){items(d).forEach(p=>{if(p.t!='e'||!inCat(p.cat,fcat))return;const a=p.amt||0;pn+=a;pc++;if(isPaid(p.id))pp+=Math.min(paidOf(p.id)||a,a||1e12);else pu+=a})}
  h+=`<div class="card"><div class="lbl">План и факт (платежи из плана)</div>${pc?`<div class="g3"><div><b>${money(r2(pn))}</b><span class="mu">запланировано (${pc})</span></div><div><b class="inc">${money(r2(pp))}</b><span class="mu">оплачено</span></div><div><b>${money(r2(pu))}</b><span class="mu">осталось</span></div></div><div class="bar"><i style="width:${pn?Math.min(100,pp/pn*100):0}%;background:var(--ac)"></i></div>`:'<div class="mu">В этом периоде нет запланированных платежей.</div>'}`;
  if(per=='month'){const ym=f.slice(0,7),bl=Object.keys(S.bud).filter(id=>S.cats.some(c=>c.id==id));if(bl.length)h+=`<div class="lbl" style="margin-top:14px">Лимиты на месяц</div>`+bl.map(id=>{const c=cat(id),lim=S.bud[id],sp=monthSpent(id,ym),p=sp/lim*100;return `<div style="margin:10px 0" class="${p>100?'over':''}"><div class="top"><span>${esc(c.emoji)} ${esc(c.name)}</span><span>${money(sp)} из ${money(lim)}</span></div><div class="bar"><i style="width:${Math.min(100,p)}%;background:${p>100?'#d4476b':p>80?'#e0a526':c.color}"></i></div></div>`}).join('')}
  h+='</div>';
  h+=`<div class="card"><div class="lbl">Записи периода (${all.length})</div><input id="jq" placeholder="🔍 Поиск по пояснению, категории, сумме" value="${esc(jq)}"><div id="jlist">${jlist(all.filter(e=>matchE(e,jq)))}</div></div>`;
  return h}
const periodEntries=()=>{const[f,t]=rng();return S.entries.filter(e=>e.d>=f&&e.d<t&&passE(e))};
/* ---------- категории ---------- */
const parseC=v=>{v=v.trim();let m=v.match(/^#?([0-9a-f]{6})$/i);if(m)return'#'+m[1].toLowerCase();m=v.match(/^#?([0-9a-f]{3})$/i);if(m)return'#'+[...m[1]].map(c=>c+c).join('').toLowerCase();m=v.match(/^(\d{1,3})\D+(\d{1,3})\D+(\d{1,3})$/);if(m&&m.slice(1).every(n=>+n<=255))return'#'+m.slice(1).map(n=>(+n).toString(16).padStart(2,'0')).join('');return null};
const colorF=(id,v)=>`<div class="row" style="margin-bottom:8px"><input id="${id}" type="color" value="${v}" style="flex:0 0 56px;padding:2px;margin:0"><input id="${id}x" value="${v}" placeholder="#RRGGBB или 255,0,0" autocapitalize="off" autocomplete="off" spellcheck="false" style="margin:0"></div>`;
const getC=id=>parseC($('#'+id+'x').value);
const palRow=id=>`<div class="chips" style="margin:0 0 8px">${S.pal.map(c=>`<button class="sw" data-a="sw" data-id="${c}" data-t="${id}" style="background:${c}"></button>`).join('')}</div>`;
const parentOpts=c=>roots().filter(r=>!c||r.id!=c.id);
const catRow=c=>{const ed=c.id==editCat;
  const head=`<div class="log" style="padding-left:${c.parent?22:0}px"><span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c.color};margin-right:8px"></span>${esc(c.emoji)} ${esc(c.name)}${c.inc?' <span class="mu">· доход</span>':''}${c.imp?` <span class="mu">· ${esc(c.imp)}${c.lock?' 🔒':''}</span>`:''}${c.parent?'':kids(c.id).length?` <span class="mu">· подкатегорий: ${kids(c.id).length}</span>`:''}</span><span style="white-space:nowrap"><button class="x" data-a="cup" data-id="${c.id}">↑</button><button class="x" data-a="cdn" data-id="${c.id}">↓</button><button class="x ${ed?'on':''}" data-a="${ed?'ccancel':'cedit'}" data-id="${c.id}">✎</button></span></div>`;
  if(!ed)return head;
  return head+`<div style="padding:4px 0 10px"><div class="row" style="margin-bottom:8px"><input id="ce2" value="${esc(c.emoji)}" style="flex:0 0 70px;margin:0"><input id="cn2" value="${esc(c.name)}" style="margin:0"></div>${colorF('cc2',c.color)}${palRow('cc2')}
  <div class="seg"><button class="chip ${!c.inc?'on':''}" data-a="cinc" data-id="0">Для расходов</button><button class="chip ${c.inc?'on':''}" data-a="cinc" data-id="1">Для доходов</button></div>
<div class="lbl">Важность по умолчанию</div><select id="ci2"><option value="">Без предустановки</option>${IMPS.map(i=>`<option ${c.imp==i?'selected':''}>${esc(i)}</option>`).join('')}</select><select id="cl2"><option value="0" ${!c.lock?'selected':''}>Подставлять, но можно менять</option><option value="1" ${c.lock?'selected':''}>Зафиксировать (менять при записи нельзя)</option></select>
  ${kids(c.id).length?'<div class="mu" style="margin-bottom:8px">У категории есть подкатегории, поэтому её нельзя вложить в другую.</div>':`<div class="lbl">Родительская категория</div>${catSel('cp2',c.parent||'',{roots:true,first:'Без родительской (верхний уровень)',ex:c.id})}`}
  <button class="btn" data-a="csave" data-id="${c.id}" style="margin:0 0 4px">Сохранить</button>
  <div class="lbl" style="margin-top:12px">Если удалять: куда перенести записи и планы этой категории${kids(c.id).length?' (подкатегории станут обычными категориями)':''}</div>${catSel('cm','',{first:'Оставить без категории',ex:c.id})}<button class="btn alt" data-a="cdel" data-id="${c.id}" style="margin:0;color:#d4476b;border-color:#d4476b">Удалить категорию</button></div>`};
const catList=()=>{const l=ordered().filter(c=>match(c,catQ)||kids(c.id).some(k=>match(k,catQ)));return l.length?l.map(catRow).join(''):'<div class="mu">Ничего не найдено.</div>'};
const orphanCard=()=>{const m={},add=(id,e)=>{if(id&&!S.cats.some(c=>c.id==id)){const o=m[id]=m[id]||{n:0,s:0,ex:[]};o.n++;if(e){o.s+=e.amt;if(o.ex.length<3&&(e.note||o.ex.length<2))o.ex.push(e)}}};
  S.entries.forEach(e=>add(e.cat,e));S.plans.forEach(x=>add(x.cat));S.rec.forEach(x=>add(x.cat));const ks=Object.keys(m);if(!ks.length)return'';
  return `<div class="card"><div class="lbl">Найдены данные удалённых категорий</div><div class="mu" style="margin-bottom:8px">Эти записи и планы потеряли свою категорию. Назовите её, и всё вернётся на место.</div>${ks.map(id=>{const o=m[id];return `<div style="border-top:1px solid var(--bd);padding:10px 0"><div class="mu">Записей и планов: ${o.n}, на ${money(r2(o.s))}${o.ex.length?'<br>например: '+o.ex.map(e=>dlab(e.d)+(e.note?' «'+esc(e.note)+'»':'')).join('; '):''}</div><div class="row" style="margin-top:6px"><input id="on_${id}" placeholder="Название категории" style="margin:0"><input id="oc_${id}" type="color" value="#8d99ab" style="flex:0 0 56px;padding:2px;margin:0"></div><button class="btn alt" data-a="orec" data-id="${id}">Вернуть категорию</button></div>`}).join('')}</div>`};
let ncInc=0,editImp='';
function vCats(){return `<h1>Категории</h1>${orphanCard()}<input id="cq" placeholder="Поиск категории" value="${esc(catQ)}"><div class="card" id="clist">${catList()}</div>
  <div class="card"><div class="lbl">Новая категория</div><div class="seg"><button class="chip ${!ncInc?'on':''}" data-a="ncinc" data-id="0">Для расходов</button><button class="chip ${ncInc?'on':''}" data-a="ncinc" data-id="1">Для доходов</button></div><div class="row" style="margin-bottom:8px"><input id="ce" placeholder="🙂" style="flex:0 0 70px;margin:0"><input id="cn" placeholder="Название" style="margin:0"></div><div class="lbl">Важность по умолчанию</div><select id="ci0"><option value="">Без предустановки</option>${IMPS.map(i=>`<option ${{}.imp==i?'selected':''}>${esc(i)}</option>`).join('')}</select><select id="cl0"><option value="0" ${!{}.lock?'selected':''}>Подставлять, но можно менять</option><option value="1" ${{}.lock?'selected':''}>Зафиксировать (менять при записи нельзя)</option></select>${catSel('cp0','',{roots:true,first:'Без родительской (верхний уровень)'})}${colorF('cc','#2b59ff')}${palRow('cc')}<button class="btn" data-a="cadd">Добавить категорию</button></div>`}
/* ---------- настройки ---------- */
const thLbl={ac:'Основной цвет (кнопки, активные вкладки)',bg:'Дополнительный цвет (фон)',tx:'Основной текст',mu:'Дополнительный текст (подписи)'};
const themeCard=()=>`<div class="card"><div class="lbl">Оформление (только на этом устройстве)</div><div class="seg">${[['auto','Как в системе'],['light','Дневной'],['dark','Ночной'],['custom','Свой']].map(m=>`<button class="chip ${TH.mode==m[0]?'on':''}" data-a="thm" data-id="${m[0]}">${m[1]}</button>`).join('')}</div>
  ${TH.mode=='custom'?`<div class="lbl">Готовые схемы</div><div class="chips" style="margin-bottom:8px">${PRESETS.map((q,i)=>`<button class="chip" data-a="thp" data-id="${i}">${q[0]}</button>`).join('')}${TH.presets.map((q,i)=>`<span class="chip" style="padding:0 0 0 12px;display:inline-flex;align-items:center"><span data-a="thu" data-id="${i}" style="padding:8px 4px 8px 0">${esc(q.name)}</span><button class="x" data-a="thdel" data-id="${i}" style="font-size:15px">✕</button></span>`).join('')}</div>${['ac','bg','tx','mu'].map(k=>`<div class="lbl">${thLbl[k]}</div>${colorF('th'+k,TH.c[k])}`).join('')}<div class="lbl">Сохранить эти цвета как свою схему</div><div class="row"><input id="thn" placeholder="Название схемы" style="margin:0"><button class="btn alt" data-a="thsave" style="margin:0">Сохранить схему</button></div>`:''}</div>`;
const backupCard=()=>{const r=ld('finbak'),b={};if(r&&typeof r=='object')Object.keys(r).forEach(k=>{const x=r[k];if(RDATE.test(k)&&x&&typeof x=='object'&&typeof x.s=='string')b[k]={c:+x.c|0,e:+x.e|0,p:+x.p|0,s:x.s}});const ks=Object.keys(b).sort().reverse();return `<div class="card"><div class="lbl">Резервные копии на этом устройстве (за 7 дней)</div>${ks.length?ks.map(k=>`<div class="log"><span>${k.split('-').reverse().join('.')}<div class="mu">категорий ${b[k].c}, записей ${b[k].e}, планов ${b[k].p}</div></span><button class="chip" data-a="bres" data-id="${k}">Восстановить</button></div>`).join(''):'<div class="mu">Копии появятся автоматически, по одной в день.</div>'}</div>`};
const barClr=()=>{const m=document.querySelector('meta[name=theme-color]'),c=m?m.content:'';return /^#[0-9a-f]{6}$/i.test(c)?c:'—'};
const isApp=()=>{try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches}catch(e){return false}};
const uiCard=()=>`<div class="card"><div class="lbl">Цвет панели браузера</div><div class="mu">Приложение сообщает браузеру цвет фона темы: <b style="color:var(--tx)">${barClr()}</b>. Режим: ${isApp()?'установленное приложение':'вкладка браузера'}.</div></div><div class="card"><div class="lbl">Порядок разделов (только на этом устройстве)</div>${UI.nav.map((k,i)=>`<div class="log"><span>${NAVS[k][0]} ${NAVS[k][1]}</span><span style="white-space:nowrap"><button class="x" data-a="nmv" data-id="${i}" data-d="-1" ${i?'':'disabled'}>↑</button><button class="x" data-a="nmv" data-id="${i}" data-d="1" ${i<UI.nav.length-1?'':'disabled'}>↓</button></span></div>`).join('')}<button class="btn alt" data-a="nreset" style="margin:8px 0 0">Вернуть обычный порядок</button></div>
  <div class="card"><div class="lbl">Масштаб приложения (только на этом устройстве)</div><div class="mu" style="margin-bottom:8px">Если что-то налезает друг на друга или текст слишком мелкий, измените масштаб. Сейчас: ${UI.zoom}%.</div><div class="chips">${ZOOMS.map(z=>`<button class="chip ${UI.zoom==z?'on':''}" data-a="zoom" data-id="${z}">${z}%</button>`).join('')}</div></div>`;
const finCard=()=>`<div class="card"><div class="lbl">Валюта</div><div class="chips" style="margin-bottom:8px">${['₺','₽','$','€','£','₸','₴'].map(c=>`<button class="chip ${S.cfg.cur==c?'on':''}" data-a="cur" data-id="${c}">${c}</button>`).join('')}</div><div class="row"><input id="curx" maxlength="6" placeholder="Свой знак" value="${esc(S.cfg.cur)}" style="margin:0"><button class="btn alt" data-a="curs" style="margin:0">Сохранить</button></div></div>
  <div class="card"><div class="lbl">Какие траты считать импульсными</div><div class="mu" style="margin-bottom:8px">В «Итогах» показывается доля трат с такой важностью. Нажмите, чтобы включить или выключить.</div><div class="chips">${IMPS.map(i=>`<button class="chip ${S.cfg.impulse.includes(i)?'on':''}" data-a="imptog" data-id="${i}">${i}</button>`).join('')}</div></div>
  <div class="card"><div class="lbl">Уровни важности (свои можно добавлять, менять и удалять)</div>${S.imps.map((m,i)=>{const ed=editImp==m.name;return `<div class="log"><span style="min-width:0">${impDot(m.name)}<b>${esc(m.name)}</b><div class="mu">${esc(m.hint)}</div></span><span style="white-space:nowrap"><button class="x" data-a="imv" data-id="${i}" data-d="-1" ${i?'':'disabled'}>↑</button><button class="x" data-a="imv" data-id="${i}" data-d="1" ${i<S.imps.length-1?'':'disabled'}>↓</button><button class="x ${ed?'on':''}" data-a="${ed?'icancel':'iedit'}" data-id="${i}">✎</button></span></div>${ed?`<div style="padding:4px 0 10px"><input id="in2" value="${esc(m.name)}" maxlength="40">${colorF('ic2',m.color)}${palRow('ic2')}<input id="ih2" value="${esc(m.hint)}" placeholder="Пояснение (необязательно)" maxlength="80"><button class="btn" data-a="isave" data-id="${i}" style="margin:0 0 4px">Сохранить</button><div class="lbl" style="margin-top:12px">Если удалять: на какой уровень перевести записи, планы и категории</div><select id="imr">${S.imps.filter(q=>q.name!=m.name).map(q=>`<option>${esc(q.name)}</option>`).join('')}</select><button class="btn alt" data-a="idel" data-id="${i}" style="margin:0;color:#d4476b;border-color:#d4476b" ${S.imps.length>1?'':'disabled'}>Удалить уровень</button></div>`:''}`}).join('')}
  <div class="lbl" style="margin-top:14px">Новый уровень</div><input id="in0" placeholder="Название" maxlength="40">${colorF('ic0','#2b59ff')}${palRow('ic0')}<input id="ih0" placeholder="Пояснение (необязательно)" maxlength="80"><button class="btn" data-a="iadd">Добавить уровень</button></div>`;
const syncCard=()=>{const drive=DRIVE_ON();let b;
  if(RKIND=='claude')b='<div class="mu" style="margin-top:6px">Работает, когда вы открываете эту страницу в одном и том же аккаунте Claude. Данные приватны и привязаны к аккаунту. Изменения отправляются через секунду-другую, новые подтягиваются при возврате на страницу.</div><button class="btn alt" data-a="syncnow">Синхронизировать сейчас</button>';
  else if(drive&&SY.on)b='<div class="mu" style="margin:6px 0">Копия данных хранится в скрытой папке приложения на вашем Google Диске (файлы с префиксом f_). Другие ваши файлы приложению недоступны.</div>'+(needLogin?'<button class="btn" data-a="dsignin">Войти в Google заново</button>':'<button class="btn alt" data-a="syncnow">Синхронизировать сейчас</button>')+'<button class="btn alt" data-a="dsignout">Отключить синхронизацию</button>';
  else if(drive)b='<div class="mu" style="margin:6px 0">Войдите в Google, чтобы хранить копию данных на своём Диске и пользоваться трекером на разных устройствах. Приложение получает доступ только к своей скрытой папке.</div><button class="btn" data-a="dsignin">Войти через Google</button>';
  else b='<div class="mu" style="margin-top:6px">Пока данные хранятся только в этом браузере. Для переноса используйте экспорт и импорт ниже.</div>';
  return `<div class="card"><div class="lbl">Синхронизация между устройствами</div><div id="sy">${esc(sync)}</div>${b}${drive?'<div class="mu" style="margin-top:8px;font-size:13px">Изменения уходят на Диск через секунду-другую, новые подтягиваются при возврате на страницу и раз в полторы минуты. Если на двух устройствах менялось одновременно, записи и категории объединяются. Токен Google живёт около часа; если обновить его тихо не получилось, появится кнопка «Войти в Google заново», данные при этом не теряются.</div>':''}</div>`};
const SSEC={ui:[IC24('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 8h4M12 12h5M12 16h3"/>'),'Оформление и интерфейс','Тема, порядок разделов, масштаб'],fin:[IC24('<circle cx="12" cy="12" r="9"/><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.6.8-2.6 2s1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.1 0-2-.4-2.5-1.2M12 6.5V8M12 16v1.5"/>'),'Деньги и важность','Валюта, импульсные траты'],data:[IC24('<path d="M7 18h10a4 4 0 00.6-7.95A5.5 5.5 0 007 8.6 4.8 4.8 0 007 18z"/>'),'Данные и синхронизация','Резервные копии, экспорт и импорт (JSON, CSV)']};
const helpCard=()=>`<div class="card"><div class="lbl">Подсказки</div><div class="mu" style="margin-bottom:8px">Кнопка «?» рядом с названием раздела кратко рассказывает, для чего он и что в нём можно делать.</div><div class="seg"><button class="chip ${helpOn?'on':''}" data-a="helpset" data-id="1">Показывать</button><button class="chip ${!helpOn?'on':''}" data-a="helpset" data-id="0">Скрыть</button></div></div>`;
function vData(){if(!SSEC[sset])return `<h1>Настройки</h1><div class="card" style="padding:6px 12px">${Object.keys(SSEC).map(k=>`<button class="srow" data-a="sset" data-id="${k}"><span class="sic">${SSEC[k][0]}</span><span><b>${SSEC[k][1]}</b><div class="mu">${SSEC[k][2]}</div></span><span class="mu" style="margin-left:auto;font-size:20px">›</span></button>`).join('')}</div>${helpCard()}`;
  return `<h1>Настройки</h1><div class="srow-h"><button class="x" data-a="sset" data-id="" aria-label="Назад" style="font-size:26px;padding:0 10px 0 0">←</button><b>${SSEC[sset][1]}</b></div>`+(sset=='ui'?themeCard()+uiCard():sset=='fin'?finCard():`${syncCard()}${backupCard()}
  <div class="card"><div class="lbl">Экспорт</div><div class="row"><button class="btn" data-a="expj" style="margin:0">JSON (полная копия)</button><button class="btn alt" data-a="expc" style="margin:0">CSV (для Excel)</button></div>
  <div class="lbl" style="margin-top:14px">Импорт: JSON-копия этого приложения или CSV-таблица (колонки: Дата, Надобность, Категория, Сумма, Пояснения; необязательная колонка «Тип» со значениями Доход/Расход). Повторный импорт того же файла дубликатов не создаёт.</div><input type="file" id="fi" accept=".json,.csv,.txt,text/csv,application/json">
  <textarea id="io" rows="4" placeholder="Или вставьте JSON / CSV сюда (также сюда выводится экспорт, если скачивание недоступно)"></textarea><button class="btn alt" data-a="impt">Импортировать из текста</button></div>`)}
/* ---------- подсказки и отрисовка ---------- */
const HELP={
 add:['Запись','Здесь вы быстро вносите расходы и доходы.',['Сумму можно вводить выражением: 120+45*2 или 1500/3. Под полем сразу видно результат.','Выберите категорию (есть поиск), для расхода ещё и важность: от «Необходимо» до «Не важно». Дата по умолчанию сегодня, но можно внести задним числом.','В пояснении можно кратко записать, на что именно ушли деньги.','«Частые траты» подставляют категорию, важность и обычную сумму одним нажатием.','Записи выбранного дня ниже можно править (✎) и удалять (✕).']],
 plan:['План','Запланированные платежи, повторяющиеся платежи и лимиты на месяц.',['Добавляйте будущие платежи и ожидаемые доходы на любую дату. Кнопка «Оплатить» превращает платёж в реальную запись.','Повторы: каждый месяц (в нужное число), каждую неделю, каждый день или каждые N дней. «Пропустить день» отменяет повтор только на выбранную дату.','Лимиты задают предельную сумму трат на месяц для категории. Полоска меняет цвет при приближении к лимиту и краснеет при перерасходе.','Неоплаченные платежи отмечены точкой в календаре.']],
 graph:['Календарь','Дни месяца и недели с суммами трат.',['Месяц: чем темнее день, тем больше потрачено. Мелкая надпись «+» — доходы дня.','Неделя: по каждому дню полоска, разбитая по категориям.','День: итоги, неоплаченные платежи по плану и все записи с правкой. Кнопка добавления подставляет эту дату в форму записи.','Фильтры по категории и важности действуют на весь календарь.']],
 stats:['Итоги','Анализ: куда уходят деньги и как это меняется.',['Периоды: день, неделя, месяц, год и всё время. Стрелки ‹ › листают периоды.','Карточки показывают расходы, доходы, баланс, траты в день, среднюю и самую крупную трату, долю импульсных трат и сравнение с прошлым периодом.','Столбики разбиты по категориям, важности или дням недели. Нажмите на столбик, чтобы открыть этот день или месяц. Нажмите на строку категории, чтобы отфильтровать по ней.','Внизу: план и факт, лимиты месяца и список всех записей периода с поиском.']],
 cats:['Категории','Ваши категории расходов и доходов: порядок, цвета, подкатегории.',['Добавляйте категории с эмодзи и цветом (палитра, сохранённые цвета или код вроде #2b59ff / 43,89,255).','Подкатегория создаётся выбором родительской. Стрелки ↑↓ меняют порядок.','Категория может быть для расходов или для доходов. ✎ открывает правку, при удалении записи можно перенести в другую категорию.','Если категория потерялась, а записи остались, сверху появится карточка восстановления.']],
 data:['Настройки','Оформление, валюта, резервные копии, синхронизация и перенос данных.',['Нажмите на пункт списка, чтобы открыть раздел, а стрелка ← возвращает назад.','«Оформление и интерфейс»: тема, порядок разделов внизу и масштаб.','«Деньги и важность»: знак валюты и что считать импульсными тратами.','«Данные и синхронизация»: синхронизация между устройствами, копии за 7 дней, экспорт и импорт JSON и CSV.']]};
let helpOn=(()=>{try{return localStorage.getItem('fthelp')!='0'}catch(e){return true}})(),helpOpen={};
const withHelp=html=>{if(!helpOn||!HELP[tab])return html;const H=HELP[tab],o=helpOpen[tab];
  return html.replace(/<h1>([^<]*)<\/h1>/,(m,t)=>`<h1>${t}<button class="qb ${o?'on':''}" data-a="help" aria-label="Подсказка о разделе" aria-expanded="${!!o}">?</button></h1>${o?`<div class="card hlp"><b>${H[0]}.</b> ${H[1]}<ul>${H[2].map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}`)};
function render(){$('#app').innerHTML=withHelp({add:vAdd,graph:vGraph,plan:vPlan,stats:vStats,cats:vCats,data:vData}[tab]());
  $('#nav').innerHTML=UI.nav.map(k=>[k,NAVS[k][0],NAVS[k][1]]).map(t=>`<button class="${tab==t[0]?'on':''}" data-a="tab" data-id="${t[0]}"><b>${t[1]}</b><span>${t[2]}</span></button>`).join('');runCalc()}
function runCalc(){const a=$('#aa'),o=$('#ac');if(!a||!o)return;const s=a.value.trim();o.className='cres';if(!s){o.textContent='';return}const v=calc(s);
  if(isNaN(v)){o.textContent='Не удалось вычислить';o.classList.add('err')}else if(/[+\-*/()×÷:xх]/.test(s.replace(/^-/,'')))o.textContent='= '+money(v);else o.textContent=v>0?'':'Сумма должна быть больше нуля'}
/* ---------- импорт / экспорт ---------- */
async function out(name,text){const io=$('#io');let ok=false;try{const d=await claude.use('downloads');if(d){await d.save({filename:name,data:text});ok=true}}catch(e){}
  if(!ok){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);ok=true}catch(e){}}
  if(io){io.value=text;if(!ok)io.select()}}
function isoWeek(d){const q=new Date(d+'T12:00');q.setDate(q.getDate()+3-(q.getDay()+6)%7);const w1=new Date(q.getFullYear(),0,4);return 1+Math.round(((q-w1)/864e5-3+(w1.getDay()+6)%7)/7)}
const csvCell=v=>'"'+String(v).replace(/^([=+\-@\t\r])/,"'$1").replace(/"/g,'""')+'"';
function parseCSV(t){t=t.replace(/^﻿/,'');const first=t.split(/\r?\n/,1)[0],dl=[';','\t',','].map(c=>[c,first.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0],rows=[];let r=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==dl){r.push(f);f=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;r.push(f);f='';if(r.some(x=>x!==''))rows.push(r);r=[]}else f+=c}
  r.push(f);if(r.some(x=>x!==''))rows.push(r);return rows}
const pDate=s=>{s=String(s).trim();let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(!m){m=s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2,4})/);if(m)m=[0,m[3].length==2?'20'+m[3]:m[3],m[2],m[1]]}if(!m)return'';const y=+m[1],mo=+m[2],d=+m[3];if(y<2000||y>2100||mo<1||mo>12||d<1||d>31)return'';return y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0')};
const pAmt=s=>{s=String(s).replace(/[\s ₺$€₽]/g,'');if(/\./.test(s)&&/,/.test(s))s=s.replace(/\./g,'');s=s.replace(',','.');const v=parseFloat(s);return isFinite(v)?v:NaN};
function importCSV(txt){const rows=parseCSV(txt);if(rows.length<2){note('В файле нет строк с данными');return}const hd=rows[0].map(x=>x.trim().toLowerCase()),ix=re=>hd.findIndex(x=>re.test(x));
  const c={d:ix(/дат/),imp:ix(/надобн|важн/),cat:ix(/категор/),amt:ix(/сумм|amount/),note:ix(/пояс|коммент|опис|прим/),typ:ix(/^тип|^вид/)};
  if(c.d<0||c.amt<0){note('Не нашёл колонки «Дата» и «Сумма» в первой строке файла');return}
  const list=[],newCats=new Set();let bad=0,total=0;const before=new Set(S.cats.map(x=>x.id));
  rows.slice(1).forEach(r=>{const d=pDate(r[c.d]||''),amt=pAmt(r[c.amt]||'');if(!d||!(amt>0)){if((r[c.amt]||'').trim()||(r[c.d]||'').trim())bad++;return}
    const t=c.typ>=0&&/дох|income|\+/i.test(r[c.typ]||'')?'i':'e',nm=c.cat>=0?(r[c.cat]||'').trim():'',cid=catByName(nm||'Другое',t=='i'),imp=c.imp>=0?(r[c.imp]||'').trim():'';
    const e=normE(d,t,IMPS.find(i=>i.toLowerCase()==imp.toLowerCase())||'Неизвестно',cid,amt,c.note>=0?r[c.note]||'':'');if(e){list.push(e);total+=amt}});
  S.cats.forEach(x=>{if(!before.has(x.id))newCats.add(x.name)});
  if(!list.length){note('Подходящих строк не найдено'+(bad?' (пропущено пустых или некорректных: '+bad+')':''));return}
  ask('Найдено записей: '+list.length+' на сумму '+nf.format(r2(total))+' '+S.cfg.cur+(newCats.size?'\nНовых категорий: '+newCats.size+' ('+[...newCats].slice(0,8).join(', ')+')':'')+(bad?'\nПропущено пустых или некорректных строк: '+bad:'')+'\n\nУже имеющиеся такие же записи повторно не добавятся. Импортировать?',['Импортировать','Отмена']).then(i=>{if(i!==0){S.cats=S.cats.filter(x=>before.has(x.id));return}
    const n=addUnique(list);Object.assign(S,cleanState(S),{upd:S.upd});save();render();note('Добавлено записей: '+n+(n<list.length?' (остальные уже были)':''))})}
function doImport(txt){if(typeof txt!='string'||txt.length>50e6){note('Файл слишком большой');return}
  if(!/^\s*[{[]/.test(txt)){importCSV(txt);return}
  let x;try{x=JSON.parse(txt)}catch(e){note('Не удалось прочитать JSON');return}
  if(!x||!Array.isArray(x.entries)||!Array.isArray(x.cats)){note('Это не файл экспорта трекера финансов');return}
  const raw=x,th=x.theme?cleanTheme(x.theme):null;x=cleanState(x);
  ask('В файле: категорий '+x.cats.length+', повторяющихся платежей '+x.rec.length+', планов '+x.plans.length+', записей '+x.entries.length+'.\n\nЗаменить категории, планы, повторы и лимиты данными из файла (записи объединятся) или только добавить то, чего у вас ещё нет?',['Заменить','Только добавить','Отмена']).then(i=>{if(i==2)return;const rep=i===0;
  x.hasImps=Array.isArray(raw.imps)&&raw.imps.length;if(rep&&x.hasImps)S.imps=x.imps;else if(x.hasImps)S.imps=S.imps.concat(x.imps.filter(m=>!S.imps.some(q=>q.name==m.name)));applyImps();
  if(rep){S.cats=x.cats;S.plans=x.plans;S.rec=x.rec;S.skip=x.skip;S.bud=x.bud;S.cfg=x.cfg}
  else{S.cats=unId(S.cats,x.cats);S.plans=unId(S.plans,x.plans);S.rec=unId(S.rec,x.rec);S.skip=[...new Set(S.skip.concat(x.skip))];S.bud={...x.bud,...S.bud}}
  if(th){if(rep){TH.mode=th.mode;TH.c=th.c;TH.presets=th.presets}else{const n=new Set(TH.presets.map(q=>q.name));TH.presets=TH.presets.concat(th.presets.filter(q=>!n.has(q.name)))}saveTheme();applyTheme()}
  S.pal=[...new Set((S.pal||[]).concat(x.pal,ordered().map(c=>c.color)))].slice(-30);S.entries=unId(S.entries,x.entries);
  Object.assign(S,cleanState(S),{upd:S.upd});touch('meta');S.entries.forEach(e=>touch(shard(e.d)));save();render();note('Импорт выполнен')})}
/* ---------- действия ---------- */
const readAdd=()=>{const g=id=>$('#'+id);if(g('aa'))ad.amt=g('aa').value;if(g('an'))ad.note=g('an').value;if(g('ad')&&g('ad').value)ad.d=g('ad').value;if(g('ap'))ad.plan=g('ap').value};
const readPlanDraft=()=>{if($('#pt')){pdraft.title=$('#pt').value;pdraft.amt=$('#pa')?$('#pa').value:'';if($('#pc'))pdraft.cat=$('#pc').value;if($('#pi'))pdraft.imp=$('#pi').value}};
const needAmt=s=>{const v=calc(s);return v>0?v:NaN};
function reImp(from,to){S.entries.forEach(e=>{if(e.imp==from){e.imp=to;touch(shard(e.d))}});S.plans.forEach(p=>{if(p.imp==from)p.imp=to});S.rec.forEach(p=>{if(p.imp==from)p.imp=to});S.cats.forEach(c=>{if(c.imp==from)c.imp=to});
  S.cfg.impulse=[...new Set(S.cfg.impulse.map(v=>v==from?to:v))];if(fimp==from)fimp=to;if(ad.imp==from)ad.imp=to}
function mkEntry(p,d){const e={id:uid(),d,t:p.t,imp:p.t=='e'?impFor(p.cat,p.imp||'Средне'):'',cat:p.cat,amt:p.amt,note:p.title,plan:p.id};S.entries.push(e);touch(shard(d));return e}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
  if(tab=='add')readAdd();if(tab=='plan')readPlanDraft();
  if(a=='tab'){if(id=='data'&&tab=='data')sset='';tab=id;scrollTo(0,0)}
  else if(a=='atype'){ad.t=id;ad.plan='';if(!S.cats.some(c=>c.id==ad.cat&&!!c.inc==(id=='i')))ad.cat=firstCat(id)}
  else if(a=='acat'){ad.cat=id;const c=cat(id);if(c.imp&&ad.t=='e')ad.imp=c.imp}else if(a=='aimp')ad.imp=id;
  else if(a=='adate'){ad.d=id=='t'?today():id=='y'?addD(today(),-1):addD(ad.d,+id);ad.plan=''}
  else if(a=='rep'){const r=REG[+id];if(r){ad.cat=r.cat;ad.imp=r.imp;ad.amt=String(r.amt).replace('.',',');ad.t='e'}}
  else if(a=='aadd'){const v=needAmt(ad.amt);if(isNaN(v)){note('Введите сумму, например 250 или 120+45*2');return}if(!ad.cat){note('Выберите категорию');return}if(!RDATE.test(ad.d)){note('Укажите дату');return}
    const en={id:uid(),d:ad.d,t:ad.t,imp:ad.t=='e'?impFor(ad.cat,ad.imp):'',cat:ad.cat,amt:v,note:ad.note.trim().slice(0,200),plan:ad.plan||''};S.entries.push(en);touch(shard(en.d));
    msg='Добавлено: '+cat(en.cat).name+' '+(en.t=='i'?'+':'')+money(v);ad.amt='';ad.note='';ad.plan='';tq=''}
  else if(a=='edel'){const en=S.entries.find(x=>x.id==id);S.entries=S.entries.filter(x=>x.id!=id);if(en)touch(shard(en.d))}
  else if(a=='eedit')editEnt=id;else if(a=='ecancel')editEnt=null;
  else if(a=='esave'){const en=S.entries.find(x=>x.id==id);if(!en)return;const v=needAmt($('#ea').value),d=$('#ed').value;if(isNaN(v)||!RDATE.test(d)){note('Проверьте сумму и дату');return}
    const old=shard(en.d),t=$('#ety').value;en.t=t;en.amt=v;en.d=d;en.cat=$('#ec').value;en.imp=t=='e'?impFor(en.cat,$('#ei').value):'';en.note=$('#en').value.trim().slice(0,200);editEnt=null;touch(old);touch(shard(en.d))}
  else if(a=='pshift')planDate=addD(planDate,+id);else if(a=='pday')planDate=id;
  else if(a=='ptype'){ptype=id;pdraft.cat=''}
  else if(a=='padd'){const t=$('#pt').value.trim(),v=$('#pa').value.trim()?needAmt($('#pa').value):0,rp=$('#prep').value;
    if(!t){note('Введите название');return}if(isNaN(v)){note('Сумма не распознана');return}
    const base={id:uid(),title:t.slice(0,120),cat:$('#pc').value,t:ptype,imp:ptype=='e'?impFor($('#pc').value,$('#pi').value):'',amt:v};pdraft={title:'',amt:'',cat:base.cat,imp:base.imp};
    if(rp=='once')S.plans.push({...base,date:planDate});else{const n=Math.min(365,Math.max(1,Math.round(+($('#pn')||{}).value)||2));S.rec.push({...base,mode:rp,wd:new Date(planDate+'T12:00').getDay(),md:+planDate.slice(8),n,from:planDate})}touch('meta')}
  else if(a=='pdel'){if(id.startsWith('r:'))S.skip.push(id);else S.plans=S.plans.filter(x=>x.id!=id);touch('meta')}
  else if(a=='ppay'){const d=b.dataset.d||planDate,p=items(d).find(x=>x.id==id);if(!p)return;if(!(p.amt>0)){note('У платежа не указана сумма. Нажмите «Изменить» и укажите её.');return}mkEntry(p,d<=today()?d:today())}
  else if(a=='pedit')editPlan=id;else if(a=='pcancel')editPlan=null;
  else if(a=='psave'){const x=S.plans.find(r=>r.id==id);if(!x)return;const t=$('#ept').value.trim(),dt=$('#epdt').value,v=$('#epa').value.trim()?needAmt($('#epa').value):0;if(!t||!dt||isNaN(v)){note('Проверьте название, сумму и дату');return}
    const ty=$('#epty').value;Object.assign(x,{title:t.slice(0,120),t:ty,amt:v,cat:$('#epc').value,imp:ty=='e'?impFor($('#epc').value,$('#epi').value):'',date:dt});planDate=dt;editPlan=null;touch('meta')}
  else if(a=='redit'){editRec=id;tab='plan'}else if(a=='rcancel')editRec=null;
  else if(a=='rsave'){const x=S.rec.find(r=>r.id==id),t=$('#rt').value.trim(),v=$('#ra').value.trim()?needAmt($('#ra').value):0;if(!t||isNaN(v)){note('Проверьте название и сумму');return}
    const ty=$('#rty').value;Object.assign(x,{title:t.slice(0,120),t:ty,amt:v,cat:$('#rc').value,imp:ty=='e'?impFor($('#rc').value,$('#ri').value):'',mode:$('#rmode').value,wd:+$('#rwd').value,md:Math.min(31,Math.max(1,Math.round(+$('#rmd').value)||1)),n:Math.min(365,Math.max(1,Math.round(+$('#rn').value)||2)),from:$('#rfrom').value||x.from});editRec=null;touch('meta')}
  else if(a=='rdel'){ask('Удалить повторяющийся платёж из всех дней?',['Удалить','Отмена']).then(i=>{if(i===0){S.rec=S.rec.filter(x=>x.id!=id);touch('meta');save();render()}});return}
  else if(a=='badd'){const cid=$('#bc').value,v=needAmt($('#bamt').value);if(!cid||isNaN(v)){note('Выберите категорию и введите сумму лимита');return}S.bud[cid]=v;budSel=cid;touch('meta')}
  else if(a=='bdel'){delete S.bud[id];touch('meta')}
  else if(a=='gv'){gv=id}else if(a=='gtoday')gd=today();
  else if(a=='gnav'){const n=+id;if(gv=='month'){const q=new Date(gd+'T12:00');gd=ymd(new Date(q.getFullYear(),q.getMonth()+n,1))}else gd=addD(gd,gv=='week'?7*n:n)}
  else if(a=='gday'){gd=id;gv='day'}
  else if(a=='gaddhere'){ad.d=gd;ad.plan='';tab='add';scrollTo(0,0)}
  else if(a=='per'){per=id;off=0;jlim=40}else if(a=='shift'){off+=+id;jlim=40}
  else if(a=='grp')grp=!grp;
  else if(a=='sk'){sk=id}else if(a=='sdim')sdim=id;
  else if(a=='fset'){fcat=[id]}else if(a=='fcat'){const i=fcat.indexOf(id);if(i<0)fcat.push(id);else fcat.splice(i,1)}else if(a=='fall')fcat=[]
  else if(a=='jmore')jlim+=60;
  else if(a=='gok'){const n=new Date();if(id.length>7){per='day';off=dayDiff(today(),id)}else{per='month';off=(+id.slice(0,4)-n.getFullYear())*12+(+id.slice(5,7)-1-n.getMonth())}scrollTo(0,0)}
  else if(a=='bres'){if(!RDATE.test(id))return;const bk=ld('finbak')||{};if(!bk[id])return;ask('Заменить текущие данные копией от '+id.split('-').reverse().join('.')+'? Текущее состояние будет потеряно (сначала сделайте экспорт, если не уверены).',['Заменить','Отмена']).then(i=>{if(i!==0)return;try{const n=cleanState(JSON.parse(bk[id].s));Object.assign(S,n);S.upd={};fresh=false;touch('meta');S.entries.forEach(e=>touch(shard(e.d)));save();render()}catch(e){note('Копия повреждена')}});return}
  else if(a=='orec'){const nm=$('#on_'+id).value.trim();if(!nm){note('Введите название категории');return}const col=parseC($('#oc_'+id).value)||'#8d99ab';S.cats.push({id,name:nm,emoji:'🔹',color:col,parent:'',inc:false});addPal(col);touch('meta')}
  else if(a=='cup'||a=='cdn'){const c=S.cats.find(x=>x.id==id),sib=c.parent&&S.cats.some(x=>x.id==c.parent)?kids(c.parent):roots(),o=sib[sib.indexOf(c)+(a=='cup'?-1:1)];if(o){const x=S.cats.indexOf(c),y=S.cats.indexOf(o);[S.cats[x],S.cats[y]]=[S.cats[y],S.cats[x]];touch('meta')}}
  else if(a=='ncinc')ncInc=+id;
  else if(a=='cadd'){const n=$('#cn').value.trim();if(!n)return;const col=getC('cc');if(!col){note('Неверный цвет. Пример: #2b59ff или 43,89,255');return}S.cats.push({id:uid(),name:n.slice(0,80),emoji:clipEmoji($('#ce').value)||'🔹',color:col,parent:ncInc?'':$('#cp0').value||'',inc:!!ncInc,imp:$('#ci0').value,lock:$('#ci0').value&&$('#cl0').value=='1'});addPal(col);touch('meta')}
  else if(a=='cedit')editCat=id;else if(a=='ccancel')editCat=null;
  else if(a=='cinc'){const c=S.cats.find(x=>x.id==id);c.inc=b.dataset.id=='1';touch('meta')}
  else if(a=='csave'){const n=$('#cn2').value.trim();if(!n)return;const col=getC('cc2');if(!col){note('Неверный цвет. Пример: #2b59ff или 43,89,255');return}const c=S.cats.find(x=>x.id==id);c.name=n.slice(0,80);c.emoji=clipEmoji($('#ce2').value)||'🔹';c.color=col;c.imp=$('#ci2').value;c.lock=!!c.imp&&$('#cl2').value=='1';const pe=$('#cp2');if(pe)c.parent=pe.value||'';addPal(col);editCat=null;touch('meta')}
  else if(a=='cdel'){const to=$('#cm').value;ask(to?'Удалить категорию и перенести её записи и планы?':'Удалить категорию? Записи останутся без категории.',['Удалить','Отмена']).then(i=>{if(i!==0)return;
    if(to){S.entries.forEach(e=>{if(e.cat==id){e.cat=to;touch(shard(e.d))}});S.plans.forEach(p=>{if(p.cat==id)p.cat=to});S.rec.forEach(p=>{if(p.cat==id)p.cat=to});if(S.bud[id]&&!S.bud[to])S.bud[to]=S.bud[id]}
    delete S.bud[id];S.cats.forEach(k=>{if(k.parent==id)k.parent=''});S.cats=S.cats.filter(x=>x.id!=id);if(ad.cat==id)ad.cat=firstCat(ad.t);fcat=fcat.filter(x=>x!=id);editCat=null;touch('meta');save();render()});return}
  else if(a=='sw'){$('#'+b.dataset.t).value=id;const cx=$('#'+b.dataset.t+'x');if(cx){cx.value=id;cx.style.borderColor=''}return}
  else if(a=='thm'){TH.mode=id;saveTheme();applyTheme()}
  else if(a=='thu'){TH.c={...TH.presets[+id].c};TH.mode='custom';saveTheme();applyTheme()}
  else if(a=='thdel'){ask('Удалить схему «'+TH.presets[+id].name+'»?',['Удалить','Отмена']).then(i=>{if(i===0){TH.presets.splice(+id,1);saveTheme();render()}});return}
  else if(a=='thsave'){const n=$('#thn').value.trim();if(!n){note('Введите название схемы');return}const i=TH.presets.findIndex(q=>q.name==n),q={name:n,c:{...TH.c}};if(i>=0)TH.presets[i]=q;else TH.presets.push(q);saveTheme()}
  else if(a=='thp'){TH.c={...PRESETS[+id][1]};TH.mode='custom';saveTheme();applyTheme()}
  else if(a=='sset')sset=SSEC[id]?id:'';
  else if(a=='nmv'){const i=+id,d=+b.dataset.d,j=i+d;if(j>=0&&j<UI.nav.length){[UI.nav[i],UI.nav[j]]=[UI.nav[j],UI.nav[i]];saveUI()}}
  else if(a=='nreset'){UI.nav=NAVDEF.slice();saveUI()}
  else if(a=='zoom'){UI=cleanUI({...UI,zoom:+id});saveUI();applyUI()}
  else if(a=='iedit')editImp=S.imps[+id].name;else if(a=='icancel')editImp='';
  else if(a=='imv'){const i=+id,j=i+ +b.dataset.d;if(j>=0&&j<S.imps.length){[S.imps[i],S.imps[j]]=[S.imps[j],S.imps[i]];applyImps();touch('meta')}}
  else if(a=='iadd'){const n=vStr($('#in0').value,40).trim(),col=getC('ic0');if(!n||n=='Доход'||S.imps.some(q=>q.name==n)){note('Введите уникальное название уровня');return}if(!col){note('Неверный цвет');return}S.imps.push({name:n,color:col,hint:vStr($('#ih0').value,80)});addPal(col);applyImps();touch('meta')}
  else if(a=='isave'){const m=S.imps[+id],n=vStr($('#in2').value,40).trim(),col=getC('ic2');if(!n||n=='Доход'||S.imps.some(q=>q!==m&&q.name==n)){note('Название должно быть уникальным');return}if(!col){note('Неверный цвет');return}
    if(n!=m.name)reImp(m.name,n);m.name=n;m.color=col;m.hint=vStr($('#ih2').value,80);addPal(col);editImp='';applyImps();touch('meta')}
  else if(a=='idel'){const m=S.imps[+id],to=$('#imr').value;if(!to)return;ask('Удалить уровень «'+m.name+'»? Записи, планы и категории с ним перейдут на «'+to+'».',['Удалить','Отмена']).then(i=>{if(i!==0)return;reImp(m.name,to);S.imps.splice(S.imps.indexOf(m),1);editImp='';applyImps();touch('meta');save();render()});return}
  else if(a=='cur'){S.cfg.cur=id;touch('meta')}
  else if(a=='curs'){const v=vStr($('#curx').value,6).trim();if(!v)return;S.cfg.cur=v;touch('meta')}
  else if(a=='imptog'){const i=S.cfg.impulse.indexOf(id);if(i<0)S.cfg.impulse.push(id);else S.cfg.impulse.splice(i,1);touch('meta')}
  else if(a=='help')helpOpen[tab]=!helpOpen[tab];
  else if(a=='helpset'){helpOn=id=='1';try{localStorage.setItem('fthelp',helpOn?'1':'0')}catch(e){}}
  else if(a=='dsignin'){driveConnect();return}
  else if(a=='dsignout'){driveDisconnect();return}
  else if(a=='syncnow'){if(REMOTE)pull();else initSync();return}
  else if(a=='expj'){out('finance-'+today()+'.json',JSON.stringify({v:1,imps:S.imps,cats:S.cats,plans:S.plans,rec:S.rec,skip:S.skip,pal:S.pal,bud:S.bud,cfg:S.cfg,theme:{mode:TH.mode,c:TH.c,presets:TH.presets},entries:S.entries}));return}
  else if(a=='expc'){const r=S.entries.slice().sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0).map(x=>[x.d.split('-').reverse().join('.'),x.t=='i'?'Доход':'Расход',x.imp,csvCell(cat(x.cat).name),String(x.amt).replace('.',','),csvCell(x.note),x.d.slice(0,4),+x.d.slice(5,7),isoWeek(x.d),WD[new Date(x.d+'T12:00').getDay()]].join(';'));out('finance-'+today()+'.csv','﻿Дата;Тип;Надобность;Категория;Сумма;Пояснения;Год;Месяц;Неделя;День недели\n'+r.join('\n'));return}
  else if(a=='impt'){doImport($('#io').value);return}
  save();render()});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id=='fsel'){fcat=t.value;render();return}
  if(t.id=='fimp'){fimp=t.value;render();return}
  if(t.id=='ap'){readAdd();const p=items(ad.d).find(x=>x.id==ad.plan);if(p){ad.cat=p.cat;ad.t=p.t;if(p.imp)ad.imp=p.imp;if(p.amt)ad.amt=String(p.amt).replace('.',',');if(!ad.note)ad.note=p.title}render();return}
  if(t.id=='ad'&&t.value){ad.d=t.value;ad.plan='';readAdd();ad.d=t.value;render();return}
  if(t.id=='pd'&&t.value){planDate=t.value;render();return}
  if(t.id=='prep'){const q=$('#pnrow');if(q)q.style.display=t.value=='every'?'':'none'}
  if(t.id=='rmode'){const sh=(i,on)=>{const q=$('#'+i);if(q)q.style.display=on?'':'none'};sh('rnrow',t.value=='every');sh('rwd',t.value=='weekly');sh('rmdrow',t.value=='monthly')}
  if(t.id=='fi'&&t.files[0]){if(t.files[0].size>50e6){note('Файл слишком большой');return}const r=new FileReader();r.onload=()=>doImport(r.result);r.readAsText(t.files[0])}});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id=='aa'){ad.amt=t.value;runCalc()}
  if(t.id=='cq'){catQ=t.value;$('#clist').innerHTML=catList()}
  if(t.id=='fq'){fq=t.value;$('#fchips').innerHTML=fchips()}
  if(t.id=='tq'){tq=t.value;$('#tchips').innerHTML=tchips()}
  if(t.id=='jq'){jq=t.value;jlim=40;$('#jlist').innerHTML=jlist(periodEntries().filter(x=>matchE(x,jq)))}
  if(t.classList.contains('qs')){const sl=$('#'+t.dataset.for);sl.innerHTML=CS[t.dataset.for](t.value,sl.value)}
  if(/^(cc|cc2|ic0|ic2)$/.test(t.id)){const x=$('#'+t.id+'x');if(x){x.value=t.value;x.style.borderColor=''}}
  if(/^(cc|cc2|ic0|ic2)x$/.test(t.id)){const c=parseC(t.value);t.style.borderColor=c?'':'#d4476b';if(c)$('#'+t.id.slice(0,-1)).value=c}
  if(/^th(ac|bg|tx|mu)$/.test(t.id)){const x=$('#'+t.id+'x');if(x){x.value=t.value;x.style.borderColor=''}TH.c[t.id.slice(2)]=t.value;saveTheme();applyTheme()}
  if(/^th(ac|bg|tx|mu)x$/.test(t.id)){const c=parseC(t.value);t.style.borderColor=c?'':'#d4476b';if(c){const k=t.id.slice(2,4);$('#th'+k).value=c;TH.c[k]=c;saveTheme();applyTheme()}}});
window.addEventListener('storage',e=>{try{
  if(e.key==K&&e.newValue){const n=cleanState(JSON.parse(e.newValue));if(!n.upd)n.upd=S.upd;S=n;render()}
  if(e.key=='fttheme'&&e.newValue){TH=cleanTheme(JSON.parse(e.newValue));applyTheme();if(tab=='data')render()}}catch(_){}});
const canAuto=()=>REMOTE&&!needLogin&&Date.now()-AUTHING>15000;
setInterval(()=>{if(canAuto()&&!document.hidden&&!dirty.size)pull()},90000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&canAuto()&&!dirty.size)pull()});
window.addEventListener('online',()=>{if(canAuto())pull()});
/* стартовый период: последний месяц, где есть записи */
(function(){if(!S.entries.length)return;const t=today().slice(0,7);if(S.entries.some(e=>e.d.startsWith(t)))return;const l=S.entries.reduce((a,e)=>e.d>a?e.d:a,'');off=(+l.slice(0,4)-new Date().getFullYear())*12+(+l.slice(5,7)-1-new Date().getMonth());gd=l})();
save();render();initSync();
