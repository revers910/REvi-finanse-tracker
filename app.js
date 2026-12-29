const DRIVE_CLIENT_ID='612647889329-omgpb364vg7s8998popkju1d47tm9mjf.apps.googleusercontent.com';
const APP_VERSION='1.2.0';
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
const SCHEMA=2,RID=/^[A-Za-z0-9_-]{1,40}$/,RDATE=/^\d{4}-\d{2}-\d{2}$/,RCOL=/^#[0-9a-f]{6}$/,
  RPID=/^(r:[A-Za-z0-9_-]{1,40}:\d{4}-\d{2}-\d{2}|[A-Za-z0-9_-]{1,40})$/,T1=4102444800000;
const vStr=(v,n)=>typeof v=='string'?v.replace(/[\u0000-\u001f\u007f]/g,'').slice(0,n):'';
const vNum=(v,a,b,d)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const vCol=(v,d)=>{v=typeof v=='string'?v.trim().toLowerCase():'';if(/^#[0-9a-f]{3}$/.test(v))v='#'+[...v.slice(1)].map(c=>c+c).join('');return RCOL.test(v)?v:d};
const vId=v=>typeof v=='string'&&RID.test(v)?v:'';
const vArr=(a,max)=>Array.isArray(a)?a.slice(0,max):[];
const uniq=a=>{const m=new Set();return a.filter(x=>x&&!m.has(x.id)&&m.add(x.id))};
const r2=v=>Math.round(v*100)/100;
const vCur=v=>vStr(v,6).trim();
const vRate=v=>vNum(v,0,1e9,0);
function clipEmoji(v){v=String(v==null?'':v).trim();try{if(window.Intl&&Intl.Segmenter)return[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(v)].slice(0,2).map(x=>x.segment).join('')}catch(e){}return Array.from(v).slice(0,12).join('')}
function cleanState(x){x=x&&typeof x=='object'?x:{};const o={v:SCHEMA};
  o.cats=uniq(vArr(x.cats,1000).map(c=>c&&vId(c.id)&&{id:c.id,name:vStr(c.name,80)||'Без названия',emoji:clipEmoji(vStr(c.emoji,40)),color:vCol(c.color,'#8d99ab'),parent:vId(c.parent),inc:c.inc===true||c.inc===1,imp:vStr(c.imp,40),lock:c.lock===true}).filter(Boolean));
  const ids=new Set(o.cats.map(c=>c.id));
  o.cats.forEach(c=>{const p=o.cats.find(q=>q.id==c.parent);if(!p||p.id==c.id||p.parent)c.parent=''});
  const cid=v=>{v=vId(v);return ids.has(v)?v:(v||'')};
  o.entries=uniq(vArr(x.entries,500000).map(e=>{if(!e||!vId(e.id)||!RDATE.test(e.d))return null;const amt=r2(vNum(e.amt,0,1e12,0));if(!(amt>0))return null;const t=e.t=='i'?'i':'e';
    const n={id:e.id,d:e.d,t,imp:t=='e'?(vStr(e.imp,40)||'Неизвестно'):'',cat:cid(e.cat),amt,note:vStr(e.note,200),plan:typeof e.plan=='string'&&RPID.test(e.plan)?e.plan:''};
    const cu=vCur(e.cur),rt=vRate(e.rate),ac=vId(e.acc),aa=r2(vNum(e.aamt,0,1e12,0));if(cu)n.cur=cu;if(cu&&rt)n.rate=rt;if(ac){n.acc=ac;if(aa)n.aamt=aa}return n}).filter(Boolean));
  const task=(t,extra)=>{if(!t||!vId(t.id))return null;const ty=t.t=='i'?'i':'e',cu=vCur(t.cur),ac=vId(t.acc);return{...(cu?{cur:cu}:{}),...(ac?{acc:ac}:{}),id:t.id,title:vStr(t.title,120)||'Без названия',cat:cid(t.cat),t:ty,imp:ty=='e'?(vStr(t.imp,40)||'Средне'):'',amt:r2(vNum(t.amt,0,1e12,0)),...extra}};
  o.plans=uniq(vArr(x.plans,100000).map(t=>t&&RDATE.test(t.date)?task(t,{date:t.date}):null).filter(Boolean));
  o.rec=uniq(vArr(x.rec,1000).map(t=>t&&RDATE.test(t.from)?task(t,{mode:['daily','weekly','monthly','every'].includes(t.mode)?t.mode:'monthly',wd:Math.round(vNum(t.wd,0,6,1)),md:Math.round(vNum(t.md,1,31,1)),n:Math.round(vNum(t.n,1,365,2)),from:t.from}):null).filter(Boolean));
  o.skip=[...new Set(vArr(x.skip,100000).filter(v=>typeof v=='string'&&RPID.test(v)&&v.startsWith('r:')))];
  o.pal=[...new Set(vArr(x.pal,60).map(c=>vCol(c,'')).filter(Boolean))].slice(-30);
  o.bud={};if(x.bud&&typeof x.bud=='object')Object.keys(x.bud).slice(0,1000).forEach(k=>{if(vId(k)){const v=r2(vNum(x.bud[k],0,1e12,0));if(v>0)o.bud[k]=v}});
  const c=x.cfg&&typeof x.cfg=='object'?x.cfg:{};o.cfg={cur:vStr(c.cur,6).trim()||'$',impulse:Array.isArray(c.impulse)?[...new Set(c.impulse.map(v=>vStr(v,40)).filter(Boolean))].slice(0,40):['Захотелось','Не важно']}
  o.cfg.rates={};if(c.rates&&typeof c.rates=='object')Object.keys(c.rates).slice(0,60).forEach(k=>{const s=vCur(k);if(s&&s!=o.cfg.cur)o.cfg.rates[s]=vRate(c.rates[k])});
  o.accs=uniq(vArr(x.accs,200).map(a=>a&&vId(a.id)&&{id:a.id,name:vStr(a.name,60)||'Счёт',emoji:clipEmoji(vStr(a.emoji,40)),color:vCol(a.color,'#8d99ab'),cur:vCur(a.cur)||o.cfg.cur,start:r2(vNum(a.start,-1e12,1e12,0)),ex:a.ex===true}).filter(Boolean));
  o.moves=uniq(vArr(x.moves,100000).map(m=>m&&vId(m.id)&&RDATE.test(m.d)&&(vId(m.from)||vId(m.to))&&{id:m.id,d:m.d,from:vId(m.from),to:vId(m.to),a1:r2(vNum(m.a1,-1e12,1e12,0)),a2:r2(vNum(m.a2,-1e12,1e12,0)),note:vStr(m.note,200),adj:m.adj===true}).filter(Boolean));
  o.cfg.acc=o.accs.some(a=>a.id==c.acc)?c.acc:'';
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
const NAVS={add:[IC24('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'),'Запись'],plan:[IC24('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M8.5 10l2 2 3.5-3.5M8.5 16.5h7"/>'),'План'],graph:[IC24('<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4M8 14h2M14 14h2M8 17h2"/>'),'Календарь'],assets:[IC24('<path d="M4 7.5A2.5 2.5 0 016.5 5H17a1.5 1.5 0 011.5 1.5V8M4 7.5V17a2.5 2.5 0 002.5 2.5H18a2 2 0 002-2V10a2 2 0 00-2-2H6.5"/><circle cx="16" cy="13.8" r="1.2"/>'),'Активы'],cats:[IC24('<path d="M3.5 12.5V4.5a1 1 0 011-1h8l8 8-9 9z"/><circle cx="8.5" cy="8.5" r="1.3"/>'),'Категории'],data:[IC24('<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.3" fill="var(--card)"/><circle cx="15" cy="17" r="2.3" fill="var(--card)"/>'),'Настройки']},NAVDEF=['add','plan','graph','assets','cats','data'],ZOOMS=[70,80,90,100,110,120,130,150];
function cleanUI(u){u=u&&typeof u=='object'?u:{};const n=(Array.isArray(u.nav)?u.nav:[]).map(k=>k=='stats'?'assets':k).filter((k,i,a)=>NAVDEF.includes(k)&&a.indexOf(k)==i);NAVDEF.forEach(k=>{if(!n.includes(k))n.push(k)});const z=Number(u.zoom);return{nav:n,zoom:ZOOMS.includes(z)?z:100}}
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
const money=(v,c)=>nf.format(v)+'\u00a0'+(c||S.cfg.cur);
/* крупные суммы в плитках без копеек, чтобы помещались на телефоне */
const moneyS=(v,c)=>money(Math.abs(v)>=1000?Math.round(v):v,c);
const sgnS=v=>(v>0?'+':v<0?'−':'')+moneyS(Math.abs(v));
const num2=v=>String(v).replace('.',',');
/* валюты: rates[c] — сколько основной валюты стоит одна единица c */
const rateOf=c=>!c||c==S.cfg.cur?1:(S.cfg.rates[c]||0);
const eCur=e=>e.cur||S.cfg.cur;
const ba=e=>eCur(e)==S.cfg.cur?e.amt:e.amt*(e.rate||rateOf(e.cur));
const conv=(v,a,b)=>a==b?v:rateOf(b)?v*rateOf(a)/rateOf(b):0;
const curList=()=>[S.cfg.cur,...Object.keys(S.cfg.rates).filter(c=>c!=S.cfg.cur)];
const accOf=id=>id&&S.accs.find(a=>a.id==id)||null;
const sgn=(v)=>(v>0?'+':v<0?'−':'')+money(Math.abs(v));
const short=v=>v>=1000?(v/1000).toFixed(v>=10000?0:1).replace('.',',')+'к':String(Math.round(v));
const dlab=d=>{const q=new Date(d+'T12:00');return q.getDate()+' '+MONS[q.getMonth()]+(q.getFullYear()!=new Date().getFullYear()?' '+q.getFullYear():'')};
const dlong=d=>d==today()?'сегодня':d==addD(today(),-1)?'вчера':dlab(d)+', '+WD[new Date(d+'T12:00').getDay()];
const shard=d=>'e'+d.slice(0,7);
const sum=a=>r2(a.reduce((s,e)=>s+ba(e),0));
/* сколько операция меняет баланс счёта, в валюте счёта */
const accD=(e,a)=>(e.t=='i'?1:-1)*(eCur(e)==a.cur?e.amt:e.aamt||conv(ba(e),S.cfg.cur,a.cur));
function balances(){const m={};S.accs.forEach(a=>m[a.id]=a.start);S.entries.forEach(e=>{const a=e.acc&&accOf(e.acc);if(a)m[a.id]+=accD(e,a)});S.moves.forEach(v=>{if(v.from in m)m[v.from]-=v.a1;if(v.to in m)m[v.to]+=v.a2});Object.keys(m).forEach(k=>m[k]=r2(m[k]));return m}
/* поля валюты и счёта для новой записи; null — не хватает курса */
function moneyF(amt,cur,rate,acc,aamt){cur=cur||S.cfg.cur;const f={cur},a=accOf(acc);if(cur!=S.cfg.cur){const r=rate>0?rate:rateOf(cur);if(!(r>0))return null;f.rate=r;if(!(S.cfg.rates[cur]>0)){S.cfg.rates[cur]=r;touch('meta')}}
  if(a){f.acc=a.id;if(cur!=a.cur){const v=aamt>0?aamt:r2(conv(amt*(f.rate||1),S.cfg.cur,a.cur));if(!(v>0))return null;f.aamt=v}}return f}
/* старые записи без валюты — в прежней основной валюте */
const stampCur=(l,c)=>l.forEach(e=>{if(!e.cur)e.cur=c});
function calc(str){const s=String(str).replace(/[\s ₺₽$€£₸₴]/g,'').replace(/,/g,'.').replace(/[×xх]/g,'*').replace(/[÷:]/g,'/');if(!s||!/^[0-9+\-*/().]+$/.test(s))return NaN;let i=0;
  const pe=()=>{let v=pt();while(s[i]=='+'||s[i]=='-'){const o=s[i++],r=pt();v=o=='+'?v+r:v-r}return v};
  const pt=()=>{let v=pf();while(s[i]=='*'||s[i]=='/'){const o=s[i++],r=pf();v=o=='*'?v*r:v/r}return v};
  const pf=()=>{if(s[i]=='-'){i++;return-pf()}if(s[i]=='+'){i++;return pf()}if(s[i]=='('){i++;const v=pe();if(s[i]!=')')throw 0;i++;return v}const m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return parseFloat(m[0])};
  try{const v=pe();return i==s.length&&isFinite(v)?r2(v):NaN}catch(e){return NaN}}
/* ---------- состояние ---------- */
const hadLocal=!!ld(K);
let S=cleanState(ld(K)||{cats:SEEDCATS.map(c=>({id:c[0],name:c[1],emoji:c[2],color:c[3],parent:c[4],inc:!!c[5]})),entries:SEED.map(r=>({id:r[0],d:r[1],t:'e',imp:r[2],cat:r[3],amt:r[4],note:r[5]})),bud:{}});
S.plans=S.plans||[];S.rec=S.rec||[];S.skip=S.skip||[];S.accs=S.accs||[];S.moves=S.moves||[];applyImps();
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
const metaOf=()=>({sv:2,accs:S.accs,moves:S.moves,imps:S.imps,cats:S.cats,plans:S.plans,rec:S.rec,skip:S.skip,pal:S.pal,bud:S.bud,cfg:S.cfg});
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
    const sum=await REMOTE.write(k,k=='meta'?{...metaOf(),upd:u,bas:SY.seen[k]||''}:{sv:2,list:S.entries.filter(e=>shard(e.d)==k),upd:u,bas:SY.seen[k]||''});
    SY.base[k]=u;if(sum){SY.seen[k]=sum;SY.mine[k]=sum}else{delete SY.seen[k];delete SY.mine[k]}if(S.upd[k]==u)dirty.delete(k)}
  saveSY();try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}setSync('синхронизировано в '+hmNow());maybeRender()}catch(e){if(e&&e.needLogin)needLogin=true;setSync(errTxt(e));if(tab=='data')render()}}
function snap(){try{const day=today(),b=ld('finbak')||{};if(b[day])return;const raw=JSON.stringify(S);if(raw.length>900000)return;
  b[day]={t:Date.now(),c:S.cats.length,e:S.entries.length,p:S.plans.length+S.rec.length,s:raw};Object.keys(b).sort().slice(0,-7).forEach(k=>delete b[k]);localStorage.setItem('finbak',JSON.stringify(b))}catch(e){}}
const unId=(a,b)=>{const m=new Map();(Array.isArray(a)?a:[]).forEach(i=>i&&i.id&&m.set(i.id,i));(Array.isArray(b)?b:[]).forEach(i=>{if(i&&i.id&&!m.has(i.id))m.set(i.id,i)});return[...m.values()]};
function adopt(k,x,r){ch=true;if(k=='meta')Object.assign(S,{accs:x.accs||S.accs,moves:x.moves||S.moves,imps:x.imps&&x.imps.length?x.imps:S.imps,cats:Array.isArray(x.cats)?x.cats:S.cats,plans:x.plans||[],rec:x.rec||[],skip:x.skip||[],bud:x.bud||{},cfg:x.cfg?(x.sv?x.cfg:{...x.cfg,rates:S.cfg.rates,acc:S.cfg.acc}):S.cfg,pal:Array.isArray(x.pal)&&x.pal.length?x.pal:S.pal});
  else S.entries=S.entries.filter(e=>shard(e.d)!=k).concat(Array.isArray(x.list)?x.list:[]);applyImps();S.upd[k]=r;SY.base[k]=r}
function mergeKey(k,x){ch=true;
  if(k=='meta'){S.imps=S.imps.concat((x.imps||[]).filter(i=>!S.imps.some(q=>q.name==i.name)));applyImps();S.cats=unId(x.cats,S.cats);S.plans=unId(x.plans,S.plans);S.rec=unId(x.rec,S.rec);S.skip=[...new Set([...(Array.isArray(x.skip)?x.skip:[]),...S.skip])];S.pal=[...new Set([...(Array.isArray(x.pal)?x.pal:[]),...S.pal])].slice(-30);S.bud={...(x.bud||{}),...S.bud};S.accs=unId(x.accs||[],S.accs);S.moves=unId(x.moves||[],S.moves);if(x.cfg&&x.cfg.cur==S.cfg.cur)S.cfg.rates={...x.cfg.rates,...S.cfg.rates}}
  else{const mine=S.entries.filter(e=>shard(e.d)==k);S.entries=S.entries.filter(e=>shard(e.d)!=k).concat(unId(x.list,mine))}
  S.upd[k]=Date.now();dirty.add(k)}
function cleanRemote(k,x){const u=x.upd,b=typeof x.bas=='string'?x.bas.slice(0,64):'';
  if(k=='meta'){const c=cleanState({imps:x.imps,accs:x.accs,moves:x.moves,cats:x.cats,plans:x.plans,rec:x.rec,skip:x.skip,pal:x.pal,bud:x.bud,cfg:x.cfg,entries:[]});return{sv:x.sv?2:0,heal:!x.sv&&S.accs.length+S.moves.length+Object.keys(S.cfg.rates).length>0,accs:Array.isArray(x.accs)?c.accs:null,moves:Array.isArray(x.moves)?c.moves:null,imps:Array.isArray(x.imps)&&x.imps.length?c.imps:null,cats:c.cats,plans:c.plans,rec:c.rec,skip:c.skip,pal:c.pal,bud:c.bud,cfg:c.cfg,upd:u,bas:b}}
  const list=cleanState({cats:S.cats,entries:x.list}).entries;let heal=false;
  /* месяц записало устройство со старой версией: она не знает валют и счетов, возвращаем их из местных данных */
  if(!x.sv){const m=new Map(S.entries.map(e=>[e.id,e]));list.forEach(e=>{const q=m.get(e.id);if(q&&q.amt==e.amt&&(q.cur||q.acc)&&!e.cur&&!e.acc){['cur','rate','acc','aamt'].forEach(p=>{if(q[p])e[p]=q[p]});if((q.cur&&q.cur!=S.cfg.cur)||q.acc)heal=true}})}
  return{list,heal,upd:u,bas:b}}
function reconcile(k,x,sum){x=cleanRemote(k,x);const r=Number.isFinite(+x.upd)?+x.upd:0,l=S.upd[k]||0,b=SY.base[k]||0;
  if(fresh)adopt(k,x,r);
  else if(!b)mergeKey(k,x);
  else{const m=SY.mine[k],blind=m&&sum&&sum!==m&&x.bas!==m,rc=r>b,lc=l>b;if(blind||(rc&&lc))mergeKey(k,x);else if(rc)adopt(k,x,r);else if(lc)dirty.add(k);if(blind||rc)delete SY.mine[k]}
  if(S.upd[k]==r)SY.base[k]=r;
  if(x.heal)touch(k);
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
const sigE=e=>[e.d,e.t,e.cat,e.amt,e.note].join('|')+(e.cur&&e.cur!=S.cfg.cur?'|'+e.cur:'');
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
let ad={t:'e',imp:'Необходимо',cat:'',d:today(),amt:'',note:'',plan:'',cur:'',rate:'',acc:null,aamt:''};
let per='month',off=0,rF='',rT='',backs=[],fopen=false,facc='',selAcc='',accForm='',accInc=0,cst=(()=>{try{const v=localStorage.getItem('ftcal');return['grid','bars','rows'].includes(v)?v:'grid'}catch(e){return'grid'}})(),planDate=today(),ptype='e',pdraft={title:'',amt:''},budSel='';
const CS={};
const catSel=(id,cur,o={})=>{CS[id]=(q,v)=>(o.first!=null?`<option value="">${o.first}</option>`:'')+(o.roots?roots():ordered()).filter(c=>c.id!=o.ex&&(o.inc==null||!!c.inc==o.inc||c.id==v)&&(match(c,q)||c.id==v)).map(c=>`<option value="${c.id}" ${c.id==v?'selected':''}>${c.parent?'↳ ':''}${esc(c.emoji)} ${esc(c.name)}${o.kids&&kids(c.id).length?' (и подкатегории)':''}</option>`).join('');
  return `<input class="qs" data-for="${id}" placeholder="🔍 Поиск категории" autocomplete="off" style="margin-bottom:4px"><select id="${id}">${CS[id]('',cur)}</select>`};
const impSel=(id,cur)=>`<select id="${id}">${(IMPS.includes(cur)||!cur?IMPS:IMPS.concat(cur)).map(i=>`<option ${i==cur?'selected':''}>${esc(i)}</option>`).join('')}</select>`;
const impDot=i=>`<span class="dot" style="background:${IC[i]||'#8d99ab'}"></span>`;
const firstCat=t=>{const c=ordered().find(x=>!!x.inc==(t=='i'));return c?c.id:''};
if(!ad.cat)ad.cat=firstCat('e');
const fchips=()=>{const l=ordered().filter(c=>match(c,fq)||fcat.includes(c.id));return `<button class="chip ${fcat.length?'':'on'}" data-a="fall">Все</button>`+(l.map(c=>`<button class="chip ${fcat.includes(c.id)?'on':''}" data-a="fcat" data-id="${c.id}">${esc(c.emoji)} ${esc(c.name)}</button>`).join('')||'<span class="mu">Ничего не найдено</span>')};
const fbar=()=>`<div class="lbl">Категории (можно выбрать несколько; родительская включает подкатегории)</div><input id="fq" placeholder="🔍 Поиск категории" value="${esc(fq)}" style="margin-bottom:6px"><div class="chips" id="fchips" style="max-height:140px;overflow:auto;margin-bottom:8px">${fchips()}</div><select id="fimp"><option value="">Любая важность</option>${IMPS.map(i=>`<option ${i==fimp?'selected':''}>${esc(i)}</option>`).join('')}</select>`;
const passE=e=>(!facc||(facc=='-'?!accOf(e.acc):e.acc==facc))&&inCat(e.cat,fcat)&&(!fimp||e.t=='i'||e.imp==fimp);
const matchE=(e,q)=>{q=q.trim().toLowerCase();if(!q)return true;const c=cat(e.cat);return(e.note+' '+c.name+' '+pname(c)+' '+e.imp+' '+e.amt+' '+e.d).toLowerCase().includes(q)};
const tchips=()=>{const l=ordered().filter(c=>!!c.inc==(ad.t=='i')&&(match(c,tq)||c.id==ad.cat));return l.length?l.map(c=>`<button class="chip ${c.id==ad.cat?'on':''}" data-a="acat" data-id="${c.id}">${esc(c.emoji)} ${esc(c.name)}</button>`).join(''):'<span class="mu">Ничего не найдено</span>'};
const curSel=(id,cur)=>{const l=curList();if(cur&&!l.includes(cur))l.push(cur);return `<select id="${id}" aria-label="Валюта">${l.map(c=>`<option ${c==(cur||S.cfg.cur)?'selected':''}>${esc(c)}</option>`).join('')}</select>`};
const accSel=(id,v,first)=>`<select id="${id}" aria-label="Счёт">${first===null?'':`<option value="">${first||'Без счёта'}</option>`}${S.accs.map(a=>`<option value="${a.id}" ${a.id==v?'selected':''}>${esc(a.emoji)} ${esc(a.name)} (${esc(a.cur)})</option>`).join('')}</select>`;
const multi=()=>curList().length>1;
/* валюта и счёт в формах плана: показываются, только когда есть из чего выбирать */
const caRow=(p,x)=>multi()||S.accs.length?`<div class="row">${multi()||eCur(x)!=S.cfg.cur?curSel(p+'cu',eCur(x)):''}${S.accs.length?accSel(p+'ac',accOf(x.acc)?x.acc:'','Счёт по умолчанию'):''}</div>`:'';
const readCA=(p,x)=>{const c=$('#'+p+'cu'),a=$('#'+p+'ac');return{cur:c?c.value:(x&&x.cur)||S.cfg.cur,acc:a?a.value:(x&&x.acc)||''}};
/* ---------- планы и повторы ---------- */
const modeTxt=x=>x.mode=='daily'?'каждый день':x.mode=='weekly'?'каждую неделю ('+WD[x.wd]+')':x.mode=='monthly'?'каждый месяц, '+x.md+'-го числа':'каждые '+(x.n||2)+' дн.';
function items(d){const wd=new Date(d+'T12:00').getDay(),dim=new Date(+d.slice(0,4),+d.slice(5,7),0).getDate(),dd=+d.slice(8);
  const r=S.rec.filter(x=>x.from<=d&&(x.mode=='daily'||(x.mode=='weekly'&&x.wd==wd)||(x.mode=='monthly'&&Math.min(x.md,dim)==dd)||(x.mode=='every'&&dayDiff(x.from,d)%Math.max(1,x.n||2)==0))).map(x=>({...x,id:'r:'+x.id+':'+d,recId:x.id,date:d})).filter(p=>!S.skip.includes(p.id));
  return S.plans.filter(p=>p.date==d).concat(r)}
const paidOf=id=>sum(S.entries.filter(e=>e.plan==id));
const isPaid=id=>S.entries.some(e=>e.plan==id);
/* ---------- запись ---------- */
const logRow=(e,showDate)=>{const c=cat(e.cat),ed=e.id==editEnt;
  const head=`<div class="log"><div style="min-width:0">${esc(c.emoji)} ${esc(c.name)}${e.note?' · '+esc(e.note):''}<div class="mu">${showDate?dlong(e.d)+(e.t=='e'?' · ':''):''}${e.t=='e'?impDot(e.imp)+esc(e.imp):'доход'}${e.plan?' · по плану':''}${accOf(e.acc)?' · '+esc(accOf(e.acc).emoji)+' '+esc(accOf(e.acc).name):''}</div></div><div style="text-align:right;white-space:nowrap"><b class="${e.t=='i'?'inc':''}">${e.t=='i'?'+':''}${money(e.amt,eCur(e))}</b> <button class="x ${ed?'on':''}" data-a="${ed?'ecancel':'eedit'}" data-id="${e.id}">✎</button><button class="x" data-a="edel" data-id="${e.id}">✕</button>${eCur(e)!=S.cfg.cur?`<div class="mu">${ba(e)?'≈ '+money(r2(ba(e))):'нет курса'}</div>`:''}</div></div>`;
  if(!ed)return head;
  return head+`<div style="padding:4px 0 10px"><div class="row"><select id="ety"><option value="e" ${e.t=='e'?'selected':''}>Расход</option><option value="i" ${e.t=='i'?'selected':''}>Доход</option></select><input id="ea" inputmode="decimal" value="${String(e.amt).replace('.',',')}" placeholder="Сумма">${multi()||eCur(e)!=S.cfg.cur?curSel('ecu',eCur(e)):''}</div><div id="erow" style="${eCur(e)!=S.cfg.cur?'':'display:none'}"><div class="lbl">Курс: сколько ${esc(S.cfg.cur)} за единицу</div><input id="er" inputmode="decimal" value="${num2(e.rate||rateOf(e.cur)||'')}"></div>${S.accs.length?`<div class="lbl">Счёт</div>${accSel('eac',accOf(e.acc)?e.acc:'')}<div id="earow" style="${accOf(e.acc)&&accOf(e.acc).cur!=eCur(e)?'':'display:none'}"><div class="lbl">Сумма в валюте счёта (пусто — посчитать по курсу)</div><input id="eaa" inputmode="decimal" value="${e.aamt?num2(e.aamt):''}"></div>`:''}${catSel('ec',e.cat)}${impSel('ei',e.imp||'Средне')}<input type="date" id="ed" value="${e.d}"><input id="en" placeholder="Пояснение (необязательно)" value="${esc(e.note||'')}"><button class="btn" data-a="esave" data-id="${e.id}" style="margin:0">Сохранить</button></div>`};
let REG=[];
function regulars(){const from=addD(today(),-120),m={};S.entries.filter(e=>e.t=='e'&&e.d>=from).forEach(e=>{const k=e.cat+'|'+e.imp+'|'+eCur(e);(m[k]=m[k]||{cat:e.cat,imp:e.imp,cur:eCur(e),a:[]}).a.push(e.amt)});
  return Object.values(m).filter(x=>x.a.length>=3).sort((a,b)=>b.a.length-a.a.length).slice(0,6).map(x=>{const s=x.a.slice().sort((p,q)=>p-q);return{cat:x.cat,imp:x.imp,cur:x.cur,amt:s[s.length>>1],n:x.a.length}})}
function vAdd(){if(ad.acc===null)ad.acc=S.cfg.acc||'';if(ad.acc&&!accOf(ad.acc))ad.acc='';if(!ad.cur||!curList().includes(ad.cur))ad.cur=accOf(ad.acc)?accOf(ad.acc).cur:S.cfg.cur;const ac0=accOf(ad.acc);if(!IMPS.includes(ad.imp))ad.imp=IMPS[0]||'Неизвестно';const cc=cat(ad.cat),lockC=ad.t=='e'&&cc.imp&&cc.lock;if(lockC)ad.imp=cc.imp;const inc=ad.t=='i',pl=items(ad.d).filter(p=>!isPaid(p.id)&&p.t==ad.t);REG=regulars();
  let h='<h1>Новая запись</h1>'+(msg?`<div class="flash">${esc(msg)}</div>`:'');msg='';
  h+=`<div class="card"><div class="seg"><button class="chip ${!inc?'on':''}" data-a="atype" data-id="e">Расход</button><button class="chip ${inc?'on':''}" data-a="atype" data-id="i">Доход</button></div>
  <div class="lbl">Сумма (можно выражение: 120+45*2)</div><div class="row"><input id="aa" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(ad.amt)}" style="font-size:22px;font-weight:700;margin-bottom:2px">${multi()?curSel('acur',ad.cur).replace('<select ','<select style="flex:0 0 84px;margin-bottom:2px" '):''}</div><div class="cres" id="ac"></div>
  ${ad.cur!=S.cfg.cur?`<div class="lbl">Курс: 1 ${esc(ad.cur)} = … ${esc(S.cfg.cur)}</div><input id="arate" inputmode="decimal" placeholder="например 42,5" value="${esc(ad.rate||(rateOf(ad.cur)?num2(rateOf(ad.cur)):''))}">`:''}
  ${S.accs.length?`<div class="lbl">${inc?'На какой счёт':'С какого счёта'}</div><div class="chips"><button class="chip ${ac0?'':'on'}" data-a="aacc" data-id="">Без счёта</button>${S.accs.map(a=>`<button class="chip ${ad.acc==a.id?'on':''}" data-a="aacc" data-id="${a.id}">${esc(a.emoji)} ${esc(a.name)}</button>`).join('')}</div>${ac0&&ac0.cur!=ad.cur?`<div class="lbl">${inc?'Пришло на счёт':'Списано со счёта'}, ${esc(ac0.cur)} (пусто — посчитать по курсу)</div><input id="aaa" inputmode="decimal" value="${esc(ad.aamt)}">`:''}`:''}
  <div class="lbl">Категория</div><input id="tq" placeholder="Поиск категории" value="${esc(tq)}" style="margin-bottom:6px"><div class="chips" id="tchips">${tchips()}</div>
  ${inc?'':lockC?`<div class="lbl">Важность</div><div>${impDot(ad.imp)}<b>${esc(ad.imp)}</b></div><div class="mu">Зафиксирована для категории «${esc(cc.name)}»</div>`:`<div class="lbl">Важность</div><div class="chips">${IMPS.map(i=>`<button class="chip ${ad.imp==i?'on':''}" data-a="aimp" data-id="${esc(i)}">${impDot(i)}${esc(i)}</button>`).join('')}</div><div class="mu" style="margin-top:4px">${esc(IMPHINT[ad.imp]||'')}</div>`}
  <div class="lbl">Дата</div><div class="row" style="align-items:center"><button class="chip" data-a="adate" data-id="-1" style="flex:0 0 48px">‹</button><input type="date" id="ad" value="${ad.d}" style="margin:0"><button class="chip" data-a="adate" data-id="1" style="flex:0 0 48px">›</button></div>
  <div class="chips" style="margin:8px 0"><button class="chip ${ad.d==today()?'on':''}" data-a="adate" data-id="t">Сегодня</button><button class="chip ${ad.d==addD(today(),-1)?'on':''}" data-a="adate" data-id="y">Вчера</button></div>
  <input id="an" placeholder="Пояснение (необязательно)" value="${esc(ad.note)}">
  ${pl.length?`<div class="lbl">Это платёж из плана?</div><select id="ap"><option value="">Нет, обычная запись</option>${pl.map(p=>`<option value="${p.id}" ${p.id==ad.plan?'selected':''}>${esc(p.title)}${p.amt?' · '+money(p.amt,eCur(p)):''}</option>`).join('')}</select>`:''}
  <button class="btn" data-a="aadd">${inc?'Добавить доход':'Добавить трату'}</button></div>`;
  if(!inc&&REG.length)h+=`<div class="card"><div class="lbl">Частые траты (нажмите, чтобы подставить)</div><div class="chips">${REG.map((r,i)=>`<button class="chip" data-a="rep" data-id="${i}">${esc(cat(r.cat).emoji)} ${esc(cat(r.cat).name)} · ${multi()?money(r.amt,r.cur):nf.format(r.amt)}</button>`).join('')}</div></div>`;
  const es=S.entries.filter(e=>e.d==ad.d).reverse(),ex=sum(es.filter(e=>e.t=='e')),ix=sum(es.filter(e=>e.t=='i'));
  return h+`<div class="card"><div class="lbl">${ad.d==today()?'Сегодня':'За '+dlab(ad.d)}: расходы ${money(ex)}${ix?', доходы '+money(ix):''}</div>`+(es.length?es.map(e=>logRow(e)).join(''):'<div class="mu">За этот день записей пока нет.</div>')+'</div>'}
/* ---------- план ---------- */
const planForm=x=>`<div style="padding-top:10px"><input id="ept" value="${esc(x.title)}"><div class="row"><select id="epty"><option value="e" ${x.t=='e'?'selected':''}>Расход</option><option value="i" ${x.t=='i'?'selected':''}>Доход</option></select><input id="epa" inputmode="decimal" placeholder="Сумма" value="${x.amt?String(x.amt).replace('.',','):''}"></div>${caRow('ep',x)}${catSel('epc',x.cat)}${impSel('epi',x.imp||'Средне')}<input type="date" id="epdt" value="${x.date}"><button class="btn" data-a="psave" data-id="${x.id}" style="margin:0">Сохранить</button></div>`;
const recForm=x=>`<div style="padding:4px 0 10px"><input id="rt" value="${esc(x.title)}"><div class="row"><select id="rty"><option value="e" ${x.t=='e'?'selected':''}>Расход</option><option value="i" ${x.t=='i'?'selected':''}>Доход</option></select><input id="ra" inputmode="decimal" placeholder="Сумма" value="${x.amt?String(x.amt).replace('.',','):''}"></div>${caRow('r',x)}${catSel('rc',x.cat)}${impSel('ri',x.imp||'Средне')}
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
    return `<div class="card"><div class="top"><b>${esc(p.title)}</b><b class="${p.t=='i'?'inc':''}">${p.amt?(p.t=='i'?'+':'')+money(p.amt,eCur(p)):'сумма не указана'}</b></div>
    <div class="mu">${esc(c.emoji)} ${esc(c.name)}${p.t=='e'?' · '+impDot(p.imp)+esc(p.imp):' · доход'}${p.recId?' · 🔁 '+modeTxt(p):''}</div>
    ${paid?`<div class="bar"><i style="width:100%;background:#17a673"></i></div><div class="mu">✓ ${p.t=='i'?'Получено':'Оплачено'} ${money(pa)}</div>`:''}
    <div class="acts">${paid?'':`<button data-a="ppay" data-id="${p.id}">✓ ${p.t=='i'?'Получено':'Оплатить'}</button>`}${p.recId?`<button class="${re?'on':''}" data-a="${re?'rcancel':'redit'}" data-id="${p.recId}">✎ Изменить</button>`:`<button class="${pe?'on':''}" data-a="${pe?'pcancel':'pedit'}" data-id="${p.id}">✎ Изменить</button>`}<button data-a="pdel" data-id="${p.id}">${p.recId?'Пропустить день':'Удалить'}</button></div>${pe?planForm(p):''}</div>`}).join(''):'<div class="card mu">На этот день ничего не запланировано.</div>';
  h+=`<div class="card"><div class="lbl">Новый платёж на ${planDate.split('-').reverse().join('.')}</div><input id="pt" placeholder="Что оплатить или что ожидается?" value="${esc(pdraft.title)}">
  <div class="seg"><button class="chip ${ptype=='e'?'on':''}" data-a="ptype" data-id="e">Расход</button><button class="chip ${ptype=='i'?'on':''}" data-a="ptype" data-id="i">Доход</button></div>
  <input id="pa" inputmode="decimal" placeholder="Сумма (можно выражение)" value="${esc(pdraft.amt)}">${caRow('p',{cur:pdraft.cur,acc:pdraft.acc})}${catSel('pc',pdraft.cat||firstCat(ptype),{inc:ptype=='i'})}${ptype=='e'?impSel('pi',pdraft.imp||'Необходимо'):''}
  <select id="prep"><option value="once">Один раз</option><option value="monthly">Каждый месяц (в это число)</option><option value="weekly">Каждую неделю в этот день</option><option value="daily">Каждый день</option><option value="every">Каждые N дней</option></select>
  <div id="pnrow" style="display:none"><div class="lbl">Повторять каждые … дней (счёт от выбранной даты)</div><input type="number" id="pn" min="1" max="365" value="2"></div>
  <button class="btn" data-a="padd">Добавить в план</button></div>`;
  if(S.rec.length)h+=`<div class="card"><div class="lbl">Повторяющиеся платежи</div>${S.rec.map(x=>`<div class="log"><span>${esc(cat(x.cat).emoji)} ${esc(x.title)}<div class="mu">${modeTxt(x)}${x.amt?' · '+money(x.amt,eCur(x)):''}</div></span><span style="white-space:nowrap"><button class="x ${x.id==editRec?'on':''}" data-a="${x.id==editRec?'rcancel':'redit'}" data-id="${x.id}">✎</button><button class="x" data-a="rdel" data-id="${x.id}">✕</button></span></div>${x.id==editRec?recForm(x):''}`).join('')}</div>`;
  const bl=Object.keys(S.bud).filter(id=>S.cats.some(c=>c.id==id));
  h+=`<div class="card"><div class="lbl">Лимиты на месяц (${new Date().toLocaleDateString('ru',{month:'long'})})</div>${bl.length?bl.map(id=>{const c=cat(id),lim=S.bud[id],sp=monthSpent(id,ym),pc=sp/lim*100;return `<div style="margin:10px 0 12px" class="${pc>100?'over':''}"><div class="top"><span>${esc(c.emoji)} ${esc(c.name)}</span><span>${money(sp)} из ${money(lim)} <button class="x" data-a="bdel" data-id="${id}">✕</button></span></div><div class="bar"><i style="width:${Math.min(100,pc)}%;background:${pc>100?'#d4476b':pc>80?'#e0a526':c.color}"></i></div><div class="mu">${pc>100?'Перерасход '+money(sp-lim):'Осталось '+money(lim-sp)+' ('+Math.round(100-pc)+'%)'}</div></div>`}).join(''):'<div class="mu" style="margin-bottom:8px">Лимитов пока нет. Задайте предельную сумму трат на месяц для категории, например «Еда».</div>'}
  <div class="lbl">Задать или изменить лимит</div>${catSel('bc',budSel,{inc:false})}<input id="bamt" inputmode="decimal" placeholder="Сумма на месяц"><button class="btn alt" data-a="badd" style="margin-top:0">Сохранить лимит</button></div>`;
  return h}
/* ---------- календарь и итоги ---------- */
const L={day:'День',week:'Неделя',month:'Месяц',year:'Год',all:'Всё',range:'Период'},CSTY={grid:'Сетка',bars:'Столбики',rows:'По дням'};
const D3=(y,m,d)=>ymd(new Date(y,m,d));
/* границы периода [с, по) */
function rng(p=per,o=off){const n=new Date(),y=n.getFullYear(),m=n.getMonth(),d=n.getDate(),w=(n.getDay()+6)%7;
  if(p=='range'){const len=dayDiff(rF,rT)+1,s=(o-off)*len;return[addD(rF,s),addD(rT,s+1)]}
  if(p=='day')return[D3(y,m,d+o),D3(y,m,d+o+1)];if(p=='week')return[D3(y,m,d-w+o*7),D3(y,m,d-w+o*7+7)];
  if(p=='month')return[D3(y,m+o,1),D3(y,m+o+1,1)];if(p=='year')return[D3(y+o,0,1),D3(y+o+1,0,1)];
  const mn=S.entries.reduce((a,e)=>e.d<a?e.d:a,today()),mx=S.entries.reduce((a,e)=>e.d>a?e.d:a,today());return[mn,addD(mx,1)]}
const dm2=d=>d.split('-').reverse().slice(0,2).join('.');
function perLab(p=per,o=off){const[f,t]=rng(p,o),l=addD(t,-1),q=new Date(f+'T12:00');
  return p=='day'?q.toLocaleDateString('ru',{weekday:'short',day:'numeric',month:'long',year:'numeric'}):p=='month'?q.toLocaleDateString('ru',{month:'long',year:'numeric'}):p=='year'?q.getFullYear()+' год':p=='all'?'всё время':dlab(f)+' – '+dlab(l)}
const MONN=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
const bkLab=b=>{if(b.per!='range')return perLab(b.per,b.off);const l=dlab(b.rF)+' – '+dlab(b.rT);return l};
const pushBack=()=>{backs.push({per,off,rF,rT});backs=backs.slice(-5)};
const goDay=d=>{pushBack();per='day';off=dayDiff(today(),d);jlim=40};
const goMonth=k=>{const n=new Date();pushBack();per='month';off=(+k.slice(0,4)-n.getFullYear())*12+(+k.slice(5,7)-1-n.getMonth());jlim=40};
const gk=(e,dm)=>dm=='imp'?(e.t=='i'?'Доход':e.imp||'Неизвестно'):dm=='wd'?String(wdi(e.d)):(grp&&cat(e.cat).parent?cat(e.cat).parent:e.cat);
const gcol=(k,dm)=>dm=='imp'?(IC[k]||'#8d99ab'):dm=='wd'?WDC[+k]:cat(k).color;
const glab=(k,dm)=>dm=='imp'?impDot(k)+esc(k):dm=='wd'?esc(WDL[+k]):esc(cat(k).emoji)+' '+esc(cat(k).name);
const jlist=es=>{if(!es.length)return'<div class="mu">Ничего не найдено.</div>';const s=es.slice().reverse().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0),vis=s.slice(0,jlim);let h='',last='';
  vis.forEach(e=>{if(e.d!=last){last=e.d;const day=s.filter(x=>x.d==e.d&&x.t=='e');h+=`<div class="hd"><span>${dlong(e.d)}</span><span>${day.length?'−'+money(sum(day)):''}</span></div>`}h+=logRow(e)});
  return h+(s.length>jlim?`<button class="btn alt" data-a="jmore">Показать ещё (${s.length-jlim})</button>`:'')};
const periodEntries=()=>{const[f,t]=rng();return S.entries.filter(e=>e.d>=f&&e.d<t&&passE(e))};
const heat=(v,mx)=>v?`color-mix(in srgb,var(--ac) ${Math.round(10+v/mx*55)}%,var(--card))`:'var(--card)';
const noRateCard=l=>{const c=[...new Set(l.filter(e=>!ba(e)).map(e=>eCur(e)))];return c.length?`<div class="flash">Нет курса для ${esc(c.join(', '))}: эти суммы не вошли в итоги. <button class="chip" data-a="gofin" style="margin-top:6px">Указать курс</button></div>`:''};
/* сетка: дни по неделям, а для длинных периодов — плитки месяцев */
function calGrid(f,t,all,keys,mo){const M={};all.forEach(e=>{const k=mo?e.d.slice(0,7):e.d,o=M[k]=M[k]||{e:0,i:0};o[e.t]+=ba(e)});const mx=Math.max(1,...Object.values(M).map(v=>v.e)),td=today();
  if(mo)return `<div class="mu" style="margin-bottom:8px">Чем насыщеннее цвет месяца, тем больше трат. Нажмите на месяц, чтобы открыть его.</div><div class="mt">${keys.map(k=>{const v=M[k]||{e:0,i:0};return `<button class="mtc ${k==td.slice(0,7)?'td':''}" data-a="gok" data-id="${k}" style="background:${heat(v.e,mx)}"><span class="mu">${MONN[+k.slice(5)-1]}${keys.length>12||k.slice(5)=='01'?' '+k.slice(2,4):''}</span>${v.i?`<span class="inc" style="font-size:12px;font-weight:700">+${short(v.i)}</span>`:''}<b>${v.e?short(v.e):'—'}</b></button>`}).join('')}</div>`;
  const all1=f.slice(0,7)==addD(t,-1).slice(0,7);
  return `<div class="mu" style="margin-bottom:8px">Чем насыщеннее цвет дня, тем больше трат. Точка — есть неоплаченные платежи по плану. Нажмите на день, чтобы открыть его.</div><div class="mg">${WD.slice(1).concat(WD[0]).map(w=>`<div class="wh">${w}</div>`).join('')}${'<div></div>'.repeat(wdi(f))}${keys.map(d=>{const v=M[d]||{e:0,i:0},hasPl=items(d).some(p=>!isPaid(p.id)&&inCat(p.cat,fcat));
    return `<div class="mc ${d==td?'td':''} ${hasPl?'pl':''}" data-a="gok" data-id="${d}" style="background:${heat(v.e,mx)}"><span class="dn">${+d.slice(8)}${!all1&&(d==f||d.slice(8)=='01')?' '+MONS[+d.slice(5,7)-1]:''}</span>${v.i?`<span class="ai">+${short(v.i)}</span>`:''}${v.e?`<span class="am">${short(v.e)}</span>`:''}</div>`}).join('')}</div>`}
function vGraph(){const[f,t]=rng(),all=S.entries.filter(e=>e.d>=f&&e.d<t&&passE(e)),E=all.filter(e=>e.t=='e'),I=all.filter(e=>e.t=='i'),cur=sk=='i'?I:E,dm=sk=='i'&&sdim=='imp'?'cat':sdim,day=per=='day',td=today();
  const te=sum(E),ti=sum(I),last=addD(t,-1),len=dayDiff(f,t),endD=last<td?last:td,days=Math.max(1,dayDiff(f,endD)+1);
  let prev=null;if(per!='all'){const[pf,pt]=rng(per,off-1);prev=sum(S.entries.filter(e=>e.t=='e'&&e.d>=pf&&e.d<pt&&passE(e)))}
  const imp=sum(E.filter(e=>S.cfg.impulse.includes(e.imp))),mxE=E.reduce((a,e)=>Math.max(a,ba(e)),0);
  /* длиннее 62 дней — по месяцам */
  const mo=len>62,bk=d=>mo?d.slice(0,7):d,B={},tot=sum(cur),sumK={};cur.forEach(e=>{const k=bk(e.d),y=gk(e,dm),v=ba(e);(B[k]=B[k]||{})[y]=(B[k][y]||0)+v;sumK[y]=(sumK[y]||0)+v});
  const rows=Object.entries(sumK).sort((a,b)=>b[1]-a[1]),rk=Object.fromEntries(rows.map((r,i)=>[r[0],i])),keys=[];
  if(!mo){for(let d=f;d<t;d=addD(d,1))keys.push(d)}else{let y=+f.slice(0,4),m=+f.slice(5,7)-1;while(keys.length<240){const k=y+'-'+String(m+1).padStart(2,'0');if(k>last.slice(0,7))break;keys.push(k);m++;if(m>11){m=0;y++}}}
  const tk=k=>Object.values(B[k]||{}).reduce((a,v)=>a+v,0),mx=Math.max(1,...keys.map(tk)),ord=k=>Object.entries(B[k]||{}).sort((a,b)=>rk[a[0]]-rk[b[0]]);
  const nf1=fcat.length+(fimp?1:0)+(facc?1:0)+(grp?1:0),bk0=backs[backs.length-1];
  let h=`<h1>Календарь</h1><div class="seg six">${Object.keys(L).map(k=>`<button class="chip ${per==k?'on':''}" data-a="per" data-id="${k}">${L[k]}</button>`).join('')}</div>`;
  if(per=='range')h+=`<div class="row"><label class="mu">с<input type="date" id="rf" value="${rF}"></label><label class="mu">по<input type="date" id="rt" value="${rT}"></label></div><div class="seg six"><button class="chip" data-a="shift" data-id="-1" aria-label="Предыдущий такой же период">‹</button>${[7,30,90,365].map(n=>`<button class="chip" data-a="rlast" data-id="${n}">${n==365?'Год':n+' дней'}</button>`).join('')}<button class="chip" data-a="shift" data-id="1" aria-label="Следующий такой же период">›</button></div>`;
  else if(per!='all')h+=`<div class="row" style="margin-bottom:8px;align-items:center"><button class="chip" data-a="shift" data-id="-1" style="flex:0 0 48px" aria-label="Назад">‹</button><div style="text-align:center;flex:3;font-weight:700">${perLab()}</div><button class="chip" data-a="shift" data-id="1" style="flex:0 0 48px" aria-label="Вперёд">›</button></div>`;
  h+=`<div class="chips" style="margin-bottom:10px">${bk0?`<button class="chip" data-a="gback">← ${esc(bkLab(bk0))}</button>`:''}${off&&per!='all'&&per!='range'?'<button class="chip" data-a="gtoday">Сегодня</button>':''}<button class="chip ${fopen||nf1?'on':''}" data-a="fopen">Фильтр${nf1?': '+nf1:''} ${fopen?'▴':'▾'}</button>${nf1?'<button class="chip" data-a="fclear">Сбросить</button>':''}</div>`;
  if(fopen)h+=`<div class="card">${fbar()}${S.accs.length?`<select id="facc"><option value="">Все счета</option><option value="-" ${facc=='-'?'selected':''}>Без счёта</option>${S.accs.map(a=>`<option value="${a.id}" ${a.id==facc?'selected':''}>${esc(a.emoji)} ${esc(a.name)}</option>`).join('')}</select>`:''}<div class="seg" style="margin:0"><button class="chip ${grp?'on':''}" data-a="grp">Объединять подкатегории в родительские</button></div></div>`;
  h+=noRateCard(all)+`<div class="card"><div class="g3"><div><b>${moneyS(te)}</b><span class="mu">расходы</span></div><div><b class="inc">${moneyS(ti)}</b><span class="mu">доходы</span></div><div><b class="${ti-te<0?'neg':''}">${sgnS(r2(ti-te))}</b><span class="mu">разница</span></div></div>${day?'<button class="btn alt" data-a="gaddhere">+ Добавить запись на этот день</button>':''}</div>`;
  if(day){const pl=items(f).filter(p=>inCat(p.cat,fcat)&&!isPaid(p.id));if(pl.length)h+=`<div class="card"><div class="lbl">По плану, ещё не оплачено</div>${pl.map(p=>`<div class="log"><span>${esc(cat(p.cat).emoji)} ${esc(p.title)}<div class="mu">${p.amt?money(p.amt,eCur(p)):'сумма не указана'}</div></span><button class="chip" data-a="ppay" data-id="${p.id}" data-d="${f}">✓ ${p.t=='i'?'Получено':'Оплатить'}</button></div>`).join('')}</div>`}
  const jr=`<div class="card"><div class="lbl">${day?'Записи дня':'Записи периода'} (${all.length})</div><input id="jq" placeholder="🔍 Поиск по пояснению, категории, сумме" value="${esc(jq)}"><div id="jlist">${jlist(all.filter(e=>matchE(e,jq)))}</div></div>`;
  if(day)h+=jr;
  else{h+=`<div class="seg">${Object.keys(CSTY).map(k=>`<button class="chip ${cst==k?'on':''}" data-a="cst" data-id="${k}">${k=='rows'&&mo?'По месяцам':CSTY[k]}</button>`).join('')}</div>`;
    if(cst=='grid')h+=calGrid(f,t,all,keys,mo)+'<div style="height:12px"></div>'}
  const ctl=`<div class="seg"><button class="chip ${sk=='e'?'on':''}" data-a="sk" data-id="e">Расходы</button><button class="chip ${sk=='i'?'on':''}" data-a="sk" data-id="i">Доходы</button></div><div class="seg">${(sk=='i'?[['cat','Категории'],['wd','Дни недели']]:[['cat','Категории'],['imp','Важность'],['wd','Дни недели']]).map(x=>`<button class="chip ${dm==x[0]?'on':''}" data-a="sdim" data-id="${x[0]}">${x[1]}</button>`).join('')}</div>`;
  h+=`<div class="card">${ctl}`;
  if(!day&&cst=='bars')h+=`<div class="chart">${keys.map(k=>`<div class="col" title="${mo?k:dlab(k)}: ${money(r2(tk(k)))}" data-a="gok" data-id="${k}">${ord(k).map(([y,v])=>`<i style="height:${v/mx*100}%;background:${gcol(y,dm)}"></i>`).join('')}</div>`).join('')}</div><div class="lab">${keys.map((k,i)=>{const n=mo?+k.slice(5):+k.slice(8),st=mo?Math.ceil(keys.length/14):keys.length>24?3:keys.length>14?2:1,on=per=='month'?(n-1)%st==0:i%st==0;return `<span data-a="gok" data-id="${k}">${on?n:''}</span>`}).join('')}</div>`;
  if(!day&&cst=='rows'){const ks=per=='week'?keys:keys.filter(k=>B[k]);h+=ks.length?ks.map(k=>{const v=tk(k);return `<button class="wrow" data-a="gok" data-id="${k}"><span><b>${mo?MONN[+k.slice(5)-1]:WD[(wdi(k)+1)%7]}</b><div class="mu">${mo?k.slice(0,4):dm2(k)}${k==td?' •':''}</div></span><span class="hbar" style="width:${v/mx*100}%;min-width:${v?6:0}px">${ord(k).map(([y,a])=>`<i style="width:${a/v*100}%;background:${gcol(y,dm)}"></i>`).join('')}</span><b>${v?money(r2(v)):'—'}</b></button>`}).join(''):'<div class="mu">Нет данных за этот период.</div>'}
  h+=`<div class="lbl" style="margin-top:14px">${sk=='e'?'Расходы':'Доходы'} по: ${dm=='cat'?'категориям':dm=='imp'?'важности':'дням недели'}${dm=='cat'?' (нажмите на строку, чтобы отфильтровать)':''}</div>`+(rows.length&&tot?rows.map(([id,v])=>`<div style="margin:12px 0" ${dm=='cat'?`data-a="fset" data-id="${id}"`:''}><div class="top"><span>${glab(id,dm)}</span><span>${money(r2(v))} · ${Math.round(v/tot*100)}%</span></div><div class="bar"><i style="width:${v/tot*100}%;background:${gcol(id,dm)}"></i></div></div>`).join(''):'<div class="mu">Нет данных за этот период.</div>')+'</div>';
  if(day)return h;
  const dlt=prev?Math.round((te-prev)/prev*100):null;
  h+=`<div class="card"><div class="g3"><div><b>${moneyS(r2(te/days))}</b><span class="mu">тратится в день</span></div><div><b>${E.length}</b><span class="mu">трат${E.length?', средняя '+moneyS(r2(te/E.length)):''}</span></div><div><b>${mxE?moneyS(r2(mxE)):'—'}</b><span class="mu">самая крупная</span></div></div>
  <div class="g3" style="margin-top:12px"><div><b>${te?Math.round(imp/te*100)+'%':'—'}</b><span class="mu">импульсные (${moneyS(imp)})</span></div><div><b class="${dlt>0?'neg':dlt<0?'inc':''}">${dlt==null?'—':(dlt>0?'+':'')+dlt+'%'}</b><span class="mu">к прошлому периоду${prev?' ('+moneyS(prev)+')':''}</span></div><div><b>${ti?Math.round((ti-te)/ti*100)+'%':'—'}</b><span class="mu">сохранено от доходов</span></div></div></div>`;
  /* план и факт */
  let pn=0,pp=0,pu=0,pc=0;for(let d=f;d<t&&dayDiff(f,d)<400;d=addD(d,1)){items(d).forEach(p=>{if(p.t!='e'||!inCat(p.cat,fcat))return;const a=p.amt?ba(p):0;pn+=a;pc++;if(isPaid(p.id))pp+=Math.min(paidOf(p.id)||a,a||1e12);else pu+=a})}
  h+=`<div class="card"><div class="lbl">План и факт (платежи из плана)</div>${pc?`<div class="g3"><div><b>${moneyS(r2(pn))}</b><span class="mu">запланировано (${pc})</span></div><div><b class="inc">${moneyS(r2(pp))}</b><span class="mu">оплачено</span></div><div><b>${moneyS(r2(pu))}</b><span class="mu">осталось</span></div></div><div class="bar"><i style="width:${pn?Math.min(100,pp/pn*100):0}%;background:var(--ac)"></i></div>`:'<div class="mu">В этом периоде нет запланированных платежей.</div>'}`;
  if(per=='month'){const ym=f.slice(0,7),bl=Object.keys(S.bud).filter(id=>S.cats.some(c=>c.id==id));if(bl.length)h+=`<div class="lbl" style="margin-top:14px">Лимиты на месяц</div>`+bl.map(id=>{const c=cat(id),lim=S.bud[id],sp=monthSpent(id,ym),p=sp/lim*100;return `<div style="margin:10px 0" class="${p>100?'over':''}"><div class="top"><span>${esc(c.emoji)} ${esc(c.name)}</span><span>${money(sp)} из ${money(lim)}</span></div><div class="bar"><i style="width:${Math.min(100,p)}%;background:${p>100?'#d4476b':p>80?'#e0a526':c.color}"></i></div></div>`}).join('')}
  return h+'</div>'+jr}
/* ---------- активы ---------- */
const accOpts=(v,first)=>(first?`<option value="">${first}</option>`:'')+S.accs.map(a=>`<option value="${a.id}" ${a.id==v?'selected':''}>${esc(a.emoji)} ${esc(a.name)} (${esc(a.cur)})</option>`).join('');
const ACCT=[['Карта','💳','#2b59ff'],['Наличные','💵','#17a673'],['Вклад','🏦','#e0a526'],['Копилка','🐷','#e64980'],['Долг','🤝','#8d6e63']];
let accDraft=null;
const accFormH=a=>{const x=accDraft||a||{name:'',emoji:'💳',color:'#2b59ff',cur:S.cfg.cur,ex:false},nw=!a;
  return `<div class="card"><div class="lbl">${nw?'Новый счёт':'Изменить счёт'}</div>${nw?`<div class="chips" style="margin-bottom:8px">${ACCT.map((q,i)=>`<button class="chip" data-a="acct" data-id="${i}">${q[1]} ${q[0]}</button>`).join('')}</div>`:''}<div class="row" style="margin-bottom:8px"><input id="fe" value="${esc(x.emoji)}" aria-label="Значок" style="flex:0 0 70px;margin:0"><input id="fn" value="${esc(x.name)}" placeholder="Название" maxlength="60" style="margin:0"></div>
  ${nw?`<div class="row"><input id="fb" inputmode="decimal" placeholder="Сколько там сейчас" value="${esc(x.bal||'')}">${curSel('fc',x.cur).replace('<select ','<select style="flex:0 0 84px" ')}</div>`:`<div class="mu" style="margin-bottom:8px">Валюта счёта: ${esc(a.cur)}</div>`}${colorF('fcol',x.color)}${palRow('fcol')}
  <select id="fx"><option value="0" ${x.ex?'':'selected'}>Учитывать в общей сумме</option><option value="1" ${x.ex?'selected':''}>Не учитывать в общей сумме</option></select>
  <select id="fd"><option value="0">Обычный счёт</option><option value="1" ${a?(S.cfg.acc==a.id?'selected':''):(S.accs.length?'':'selected')}>По умолчанию для новых записей</option></select>
  <button class="btn" data-a="accsave" data-id="${nw?'':a.id}" style="margin:0">${nw?'Добавить счёт':'Сохранить'}</button><button class="btn alt" data-a="accform" data-id="">Отмена</button></div>`};
let mv={from:'',to:'',a1:'',a2:'',d:'',note:''};
const moveForm=()=>{if(!accOf(mv.from))mv.from=S.accs[0].id;if(!accOf(mv.to)||mv.to==mv.from)mv.to=(S.accs.find(a=>a.id!=mv.from)||{}).id||'';const A=accOf(mv.from),Z=accOf(mv.to),v=calc(mv.a1),c=v>0?r2(conv(v,A.cur,Z.cur)):0;
  return `<div class="card"><div class="lbl">Перевод между счетами (не считается тратой или доходом)</div><div class="lbl">Откуда</div><select id="mf">${accOpts(mv.from)}</select><div class="lbl">Куда</div><select id="mt">${accOpts(mv.to)}</select>
  <div class="lbl">Сумма, ${esc(A.cur)}</div><input id="m1" inputmode="decimal" placeholder="0" value="${esc(mv.a1)}">${A.cur!=Z.cur?`<div class="lbl">Сколько пришло, ${esc(Z.cur)} (пусто — посчитать по курсу)</div><input id="m2" inputmode="decimal" placeholder="${c?num2(c):''}" value="${esc(mv.a2)}">`:''}
  <input type="date" id="md" value="${mv.d||today()}"><input id="mn" placeholder="Пояснение (необязательно)" value="${esc(mv.note)}"><button class="btn" data-a="mvsave" style="margin:0">Перевести</button><button class="btn alt" data-a="accform" data-id="">Отмена</button></div>`};
const moveRow=(m,a)=>{const A=accOf(m.from),Z=accOf(m.to),o=a.id==m.from?Z:A,v=a.id==m.from?-m.a1:m.a2;return `<div class="log"><div style="min-width:0">${m.adj?'⚖️ Сверка остатка':(a.id==m.from?'⇄ Перевод на ':'⇄ Перевод с ')+(o?esc(o.emoji)+' '+esc(o.name):'удалённый счёт')}${m.note?' · '+esc(m.note):''}<div class="mu">${dlong(m.d)}</div></div><div style="text-align:right;white-space:nowrap"><b class="${v>0?'inc':''}">${v>0?'+':'−'}${money(Math.abs(v),a.cur)}</b> <button class="x" data-a="mvdel" data-id="${m.id}">✕</button></div></div>`};
function vAssets(){const bal=balances(),T=S.accs.filter(a=>!a.ex),inB=a=>conv(bal[a.id],a.cur,S.cfg.cur),tot=r2(T.reduce((s,a)=>s+inB(a),0)),byC={};T.forEach(a=>byC[a.cur]=(byC[a.cur]||0)+bal[a.id]);
  let h='<h1>Активы</h1>'+(msg?`<div class="flash">${esc(msg)}</div>`:'');msg='';
  if(!S.accs.length&&accForm!='new')return h+`<div class="card"><div class="mu" style="margin-bottom:8px">Добавьте счета: карту, наличные, вклад. Укажите, сколько на них сейчас, и дальше баланс будет меняться сам: трата с выбранным счётом уменьшает его, доход увеличивает. Записи, внесённые раньше, на баланс не влияют.</div><div class="chips">${ACCT.map((q,i)=>`<button class="chip" data-a="acct" data-id="${i}">${q[1]} ${q[0]}</button>`).join('')}</div><button class="btn" data-a="accform" data-id="new">Добавить счёт</button></div>`;
  if(accForm=='new')h+=accFormH(null);else if(accForm=='move'&&S.accs.length>1)h+=moveForm();
  if(!S.accs.length)return h;
  const nor=[...new Set(T.filter(a=>!rateOf(a.cur)).map(a=>a.cur))];if(nor.length)h+=`<div class="flash">Нет курса для ${esc(nor.join(', '))}: эти счета не вошли в общую сумму. <button class="chip" data-a="gofin" style="margin-top:6px">Указать курс</button></div>`;
  const pos=T.filter(a=>inB(a)>0),ps=pos.reduce((s,a)=>s+inB(a),0),cs=Object.keys(byC),ym=today().slice(0,7);
  h+=`<div class="card"><div class="mu">Всего${cs.length>1?', по текущему курсу':''}</div><div class="big ${tot<0?'neg':''}">${money(tot)}</div>${ps>0?`<div class="hbar">${pos.map(a=>`<i title="${esc(a.name)}" style="width:${inB(a)/ps*100}%;background:${a.color}"></i>`).join('')}</div>`:''}
  ${cs.length>1?`<div style="margin-top:10px">${cs.map(c=>`<div class="top" style="padding:3px 0"><span>${money(r2(byC[c]),c)}</span><span class="mu">${c==S.cfg.cur?'':rateOf(c)?'≈ '+money(r2(conv(byC[c],c,S.cfg.cur))):'нет курса'}</span></div>`).join('')}</div>`:''}</div>`;
  if(accForm!='new'&&accForm!='move')h+=`<div class="row" style="margin-bottom:12px"><button class="btn" data-a="accform" data-id="new" style="margin:0">+ Счёт</button>${S.accs.length>1?'<button class="btn alt" data-a="accform" data-id="move" style="margin:0">⇄ Перевод</button>':''}</div>`;
  h+=`<div class="card"><div class="lbl">Счета (нажмите, чтобы открыть)</div>${S.accs.map(a=>{const on=a.id==selAcc,b=bal[a.id];let r=`<button class="srow" data-a="accsel" data-id="${a.id}"><span class="sic" style="font-size:22px">${esc(a.emoji)}</span><span style="min-width:0"><b><span class="dot" style="background:${a.color}"></span>${esc(a.name)}</b><div class="mu">${S.cfg.acc==a.id?'по умолчанию':''}${S.cfg.acc==a.id&&a.ex?' · ':''}${a.ex?'не в общей сумме':''}</div></span><span style="margin-left:auto;text-align:right;white-space:nowrap"><b class="${b<0?'neg':''}">${money(b,a.cur)}</b>${a.cur!=S.cfg.cur&&rateOf(a.cur)?`<div class="mu">≈ ${money(r2(inB(a)))}</div>`:''}</span></button>`;
    if(!on)return r;
    r+=`<div class="acts" style="margin:0 0 10px"><button class="${accForm=='rec'?'on':''}" data-a="accform" data-id="${accForm=='rec'?'':'rec'}">⚖️ Сверить остаток</button><button class="${accForm=='edit'?'on':''}" data-a="accform" data-id="${accForm=='edit'?'':'edit'}">✎ Изменить</button><button data-a="accmv" data-id="${a.id}" data-d="-1" aria-label="Выше">↑</button><button data-a="accmv" data-id="${a.id}" data-d="1" aria-label="Ниже">↓</button><button data-a="accdel" data-id="${a.id}">Удалить</button></div>`;
    if(accForm=='rec')r+=`<div class="mu" style="margin-bottom:6px">Введите, сколько на счёте на самом деле. Разница запишется как сверка и не попадёт в траты.</div><div class="row" style="margin-bottom:10px"><input id="rb" inputmode="decimal" placeholder="${num2(b)}" style="margin:0"><button class="btn" data-a="accrec" data-id="${a.id}" style="margin:0">Сохранить</button></div>`;
    if(accForm=='edit')r+=accFormH(a);
    const es=S.entries.filter(e=>e.acc==a.id),ms=S.moves.filter(m=>m.from==a.id||m.to==a.id),me=es.filter(e=>e.d.startsWith(ym)),mi=r2(me.filter(e=>e.t=='i').reduce((s,e)=>s+accD(e,a),0)),mo=r2(-me.filter(e=>e.t=='e').reduce((s,e)=>s+accD(e,a),0));
    const l=es.map(e=>({d:e.d,e})).concat(ms.map(m=>({d:m.d,m}))).reverse().sort((p,q)=>p.d<q.d?1:p.d>q.d?-1:0);
    return r+`<div class="g3" style="margin:4px 0 10px"><div><b class="inc">${moneyS(mi,a.cur)}</b><span class="mu">пришло за месяц</span></div><div><b>${moneyS(mo,a.cur)}</b><span class="mu">потрачено за месяц</span></div><div><b>${l.length}</b><span class="mu">операций всего</span></div></div>${l.slice(0,jlim).map(x=>x.m?moveRow(x.m,a):logRow(x.e,true)).join('')||'<div class="mu">Операций пока нет. Выберите этот счёт при добавлении записи.</div>'}${l.length>jlim?`<button class="btn alt" data-a="jmore">Показать ещё (${l.length-jlim})</button>`:''}`}).join('')}</div>`;
  return h}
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
const orphanCard=()=>{const m={},add=(id,e)=>{if(id&&!S.cats.some(c=>c.id==id)){const o=m[id]=m[id]||{n:0,s:0,ex:[]};o.n++;if(e){o.s+=ba(e);if(o.ex.length<3&&(e.note||o.ex.length<2))o.ex.push(e)}}};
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
const CURN={'₺':'лира','₽':'рубль','$':'доллар','€':'евро','£':'фунт','₸':'тенге','₴':'гривна'};
const rTxt=v=>v?String(+v.toPrecision(6)).replace('.',','):'';
const curUsed=c=>S.entries.filter(e=>e.cur==c).length+S.accs.filter(a=>a.cur==c).length+S.plans.concat(S.rec).filter(p=>p.cur==c).length;
const finCard=()=>{const ex=Object.keys(S.cfg.rates),fr=Object.keys(CURN).filter(c=>c!=S.cfg.cur&&!ex.includes(c));
  return `<div class="card"><div class="lbl">Основная валюта: в ней считаются итоги, лимиты и общая сумма активов</div><div class="chips" style="margin-bottom:8px">${[...new Set([S.cfg.cur,...ex,...Object.keys(CURN)])].map(c=>`<button class="chip ${S.cfg.cur==c?'on':''}" data-a="cur" data-id="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="row"><input id="curx" maxlength="6" placeholder="Свой знак, например BYN" style="margin:0"><button class="btn alt" data-a="curs" style="margin:0">Сделать основной</button></div></div>
  <div class="card"><div class="lbl">Другие валюты и курс к ${esc(S.cfg.cur)}</div>${ex.length?ex.map((c,i)=>`<div style="border-top:${i?'1px solid var(--bd)':'0'};padding:8px 0"><div class="row" style="align-items:center"><span style="flex:0 0 auto;white-space:nowrap">1 ${esc(c)} =</span><input id="rt_${i}" inputmode="decimal" value="${rTxt(S.cfg.rates[c])}" placeholder="курс" style="margin:0"><span style="flex:0 0 auto">${esc(S.cfg.cur)}</span><button class="chip" data-a="rsav" data-id="${i}" style="flex:0 0 auto">Сохранить</button><button class="x" data-a="rdelc" data-id="${i}" style="flex:0 0 auto" aria-label="Удалить валюту">✕</button></div></div>`).join(''):'<div class="mu">Пока только основная. Добавьте валюту, и в форме записи появится её выбор.</div>'}
  <div class="lbl" style="margin-top:12px">Добавить валюту</div>${fr.length?`<div class="chips" style="margin-bottom:8px">${fr.map(c=>`<button class="chip" data-a="cpick" data-id="${c}">${c} ${CURN[c]}</button>`).join('')}</div>`:''}<div class="row"><input id="nc" maxlength="6" placeholder="Знак" style="margin:0"><input id="nr" inputmode="decimal" placeholder="1 единица = … ${esc(S.cfg.cur)}" style="flex:2;margin:0"></div><button class="btn" data-a="cnew">Добавить валюту</button>
  <div class="mu" style="margin-top:10px">Каждая запись запоминает курс на момент внесения, поэтому новый курс не меняет прошлые итоги. Остатки на счетах в «Активах» считаются по текущему курсу. Курсы вводятся вручную.</div></div>
  <div class="card"><div class="lbl">Какие траты считать импульсными</div><div class="mu" style="margin-bottom:8px">В «Календаре» показывается доля трат с такой важностью. Нажмите, чтобы включить или выключить.</div><div class="chips">${IMPS.map(i=>`<button class="chip ${S.cfg.impulse.includes(i)?'on':''}" data-a="imptog" data-id="${i}">${i}</button>`).join('')}</div></div>
  <div class="card"><div class="lbl">Уровни важности (свои можно добавлять, менять и удалять)</div>${S.imps.map((m,i)=>{const ed=editImp==m.name;return `<div class="log"><span style="min-width:0">${impDot(m.name)}<b>${esc(m.name)}</b><div class="mu">${esc(m.hint)}</div></span><span style="white-space:nowrap"><button class="x" data-a="imv" data-id="${i}" data-d="-1" ${i?'':'disabled'}>↑</button><button class="x" data-a="imv" data-id="${i}" data-d="1" ${i<S.imps.length-1?'':'disabled'}>↓</button><button class="x ${ed?'on':''}" data-a="${ed?'icancel':'iedit'}" data-id="${i}">✎</button></span></div>${ed?`<div style="padding:4px 0 10px"><input id="in2" value="${esc(m.name)}" maxlength="40">${colorF('ic2',m.color)}${palRow('ic2')}<input id="ih2" value="${esc(m.hint)}" placeholder="Пояснение (необязательно)" maxlength="80"><button class="btn" data-a="isave" data-id="${i}" style="margin:0 0 4px">Сохранить</button><div class="lbl" style="margin-top:12px">Если удалять: на какой уровень перевести записи, планы и категории</div><select id="imr">${S.imps.filter(q=>q.name!=m.name).map(q=>`<option>${esc(q.name)}</option>`).join('')}</select><button class="btn alt" data-a="idel" data-id="${i}" style="margin:0;color:#d4476b;border-color:#d4476b" ${S.imps.length>1?'':'disabled'}>Удалить уровень</button></div>`:''}`}).join('')}
  <div class="lbl" style="margin-top:14px">Новый уровень</div><input id="in0" placeholder="Название" maxlength="40">${colorF('ic0','#2b59ff')}${palRow('ic0')}<input id="ih0" placeholder="Пояснение (необязательно)" maxlength="80"><button class="btn" data-a="iadd">Добавить уровень</button></div>`};
const syncCard=()=>{const drive=DRIVE_ON();let b;
  if(RKIND=='claude')b='<div class="mu" style="margin-top:6px">Работает, когда вы открываете эту страницу в одном и том же аккаунте Claude. Данные приватны и привязаны к аккаунту. Изменения отправляются через секунду-другую, новые подтягиваются при возврате на страницу.</div><button class="btn alt" data-a="syncnow">Синхронизировать сейчас</button>';
  else if(drive&&SY.on)b='<div class="mu" style="margin:6px 0">Копия данных хранится в скрытой папке приложения на вашем Google Диске (файлы с префиксом f_). Другие ваши файлы приложению недоступны.</div>'+(needLogin?'<button class="btn" data-a="dsignin">Войти в Google заново</button>':'<button class="btn alt" data-a="syncnow">Синхронизировать сейчас</button>')+'<button class="btn alt" data-a="dsignout">Отключить синхронизацию</button>';
  else if(drive)b='<div class="mu" style="margin:6px 0">Войдите в Google, чтобы хранить копию данных на своём Диске и пользоваться трекером на разных устройствах. Приложение получает доступ только к своей скрытой папке.</div><button class="btn" data-a="dsignin">Войти через Google</button>';
  else b='<div class="mu" style="margin-top:6px">Пока данные хранятся только в этом браузере. Для переноса используйте экспорт и импорт ниже.</div>';
  return `<div class="card"><div class="lbl">Синхронизация между устройствами</div><div id="sy">${esc(sync)}</div>${b}${drive?'<div class="mu" style="margin-top:8px;font-size:13px">Изменения уходят на Диск через секунду-другую, новые подтягиваются при возврате на страницу и раз в полторы минуты. Если на двух устройствах менялось одновременно, записи и категории объединяются. Токен Google живёт около часа; если обновить его тихо не получилось, появится кнопка «Войти в Google заново», данные при этом не теряются.</div>':''}</div>`};
const SSEC={ui:[IC24('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 8h4M12 12h5M12 16h3"/>'),'Оформление и интерфейс','Тема, порядок разделов, масштаб'],fin:[IC24('<circle cx="12" cy="12" r="9"/><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.6.8-2.6 2s1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.1 0-2-.4-2.5-1.2M12 6.5V8M12 16v1.5"/>'),'Деньги и важность','Валюты и курсы, уровни важности, импульсные траты'],data:[IC24('<path d="M7 18h10a4 4 0 00.6-7.95A5.5 5.5 0 007 8.6 4.8 4.8 0 007 18z"/>'),'Данные и синхронизация','Резервные копии, экспорт и импорт (JSON, CSV)']};
const helpCard=()=>`<div class="card"><div class="lbl">Подсказки</div><div class="mu" style="margin-bottom:8px">Кнопка «?» рядом с названием раздела кратко рассказывает, для чего он и что в нём можно делать.</div><div class="seg"><button class="chip ${helpOn?'on':''}" data-a="helpset" data-id="1">Показывать</button><button class="chip ${!helpOn?'on':''}" data-a="helpset" data-id="0">Скрыть</button></div></div>`;
function vData(){if(!SSEC[sset])return `<h1>Настройки</h1><div class="card" style="padding:6px 12px">${Object.keys(SSEC).map(k=>`<button class="srow" data-a="sset" data-id="${k}"><span class="sic">${SSEC[k][0]}</span><span><b>${SSEC[k][1]}</b><div class="mu">${SSEC[k][2]}</div></span><span class="mu" style="margin-left:auto;font-size:20px">›</span></button>`).join('')}</div>${helpCard()}`;
  return `<h1>Настройки</h1><div class="srow-h"><button class="x" data-a="sset" data-id="" aria-label="Назад" style="font-size:26px;padding:0 10px 0 0">←</button><b>${SSEC[sset][1]}</b></div>`+(sset=='ui'?themeCard()+uiCard():sset=='fin'?finCard():`${syncCard()}${backupCard()}
  <div class="card"><div class="lbl">Экспорт</div><div class="row"><button class="btn" data-a="expj" style="margin:0">JSON (полная копия)</button><button class="btn alt" data-a="expc" style="margin:0">CSV (для Excel)</button></div>
  <div class="lbl" style="margin-top:14px">Импорт: JSON-копия этого приложения или CSV-таблица (колонки: Дата, Надобность, Категория, Сумма, Пояснения; необязательные колонки: «Тип» со значениями Доход/Расход, «Валюта», «Курс», «Счёт»). Повторный импорт того же файла дубликатов не создаёт.</div><input type="file" id="fi" accept=".json,.csv,.txt,text/csv,application/json">
  <textarea id="io" rows="4" placeholder="Или вставьте JSON / CSV сюда (также сюда выводится экспорт, если скачивание недоступно)"></textarea><button class="btn alt" data-a="impt">Импортировать из текста</button></div>`)}
/* ---------- подсказки и отрисовка ---------- */
const HELP={
 add:['Запись','Здесь вы быстро вносите расходы и доходы.',['Сумму можно вводить выражением: 120+45*2 или 1500/3. Под полем сразу видно результат.','Выберите категорию (есть поиск), для расхода ещё и важность: от «Необходимо» до «Не важно». Дата по умолчанию сегодня, но можно внести задним числом.','В пояснении можно кратко записать, на что именно ушли деньги.','Если добавлены валюты или счета, здесь выбирается, в чём и откуда вы платили. Если валюта траты и счёта разные, можно указать, сколько списалось на самом деле.','«Частые траты» подставляют категорию, важность и обычную сумму одним нажатием.','Записи выбранного дня ниже можно править (✎) и удалять (✕).']],
 plan:['План','Запланированные платежи, повторяющиеся платежи и лимиты на месяц.',['Добавляйте будущие платежи и ожидаемые доходы на любую дату. Кнопка «Оплатить» превращает платёж в реальную запись.','Повторы: каждый месяц (в нужное число), каждую неделю, каждый день или каждые N дней. «Пропустить день» отменяет повтор только на выбранную дату.','Лимиты задают предельную сумму трат на месяц для категории. Полоска меняет цвет при приближении к лимиту и краснеет при перерасходе.','Неоплаченные платежи отмечены точкой в календаре.']],
 graph:['Календарь','Траты и доходы за любой период: сетка, столбики или список по дням, и весь разбор под ними.',['Период: день, неделя, месяц, год, всё время или свои даты «с … по …». Стрелки ‹ › листают периоды.','Вид: «Сетка» — чем насыщеннее цвет, тем больше трат; «Столбики» и «По дням» — с разбивкой по категориям, важности или дням недели. Если период длиннее 62 дней, данные показаны по месяцам.','Нажмите на день или месяц, чтобы открыть его. Кнопка ← возвращает к прошлому периоду.','«Фильтр» оставляет нужные категории, важность и счёт. Нажатие на строку категории тоже фильтрует.','Ниже: средние траты, сравнение с прошлым периодом, план и факт, лимиты и записи с поиском.']],
 assets:['Активы','Сколько денег на картах, наличными и в других местах.',['Добавьте счёт и укажите, сколько на нём сейчас. Дальше трата с этим счётом уменьшает баланс, доход увеличивает.','У каждого счёта своя валюта. Общая сумма пересчитывается в основную валюту по текущему курсу из настроек.','«Перевод» двигает деньги между счетами, в том числе при обмене валюты. Он не считается тратой.','«Сверить остаток» исправляет баланс, если он разошёлся с реальным.','Долг можно вести как счёт с отрицательной суммой.']],
 cats:['Категории','Ваши категории расходов и доходов: порядок, цвета, подкатегории.',['Добавляйте категории с эмодзи и цветом (палитра, сохранённые цвета или код вроде #2b59ff / 43,89,255).','Подкатегория создаётся выбором родительской. Стрелки ↑↓ меняют порядок.','Категория может быть для расходов или для доходов. ✎ открывает правку, при удалении записи можно перенести в другую категорию.','Если категория потерялась, а записи остались, сверху появится карточка восстановления.']],
 data:['Настройки','Оформление, валюта, резервные копии, синхронизация и перенос данных.',['Нажмите на пункт списка, чтобы открыть раздел, а стрелка ← возвращает назад.','«Оформление и интерфейс»: тема, порядок разделов внизу и масштаб.','«Деньги и важность»: основная и другие валюты с курсами, уровни важности и что считать импульсными тратами.','«Данные и синхронизация»: синхронизация между устройствами, копии за 7 дней, экспорт и импорт JSON и CSV.']]};
/* курс: число с любым количеством знаков */
const rnum=s=>{const v=parseFloat(String(s).replace(/\s/g,'').replace(',','.'));return Number.isFinite(v)&&v>0?v:NaN};
let helpOn=(()=>{try{return localStorage.getItem('fthelp')!='0'}catch(e){return true}})(),helpOpen={};
const withHelp=html=>{if(!helpOn||!HELP[tab])return html;const H=HELP[tab],o=helpOpen[tab];
  return html.replace(/<h1>([^<]*)<\/h1>/,(m,t)=>`<h1>${t}<button class="qb ${o?'on':''}" data-a="help" aria-label="Подсказка о разделе" aria-expanded="${!!o}">?</button></h1>${o?`<div class="card hlp"><b>${H[0]}.</b> ${H[1]}<ul>${H[2].map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}`)};
function render(){$('#app').innerHTML=withHelp({add:vAdd,graph:vGraph,plan:vPlan,assets:vAssets,cats:vCats,data:vData}[tab]());
  $('#nav').innerHTML=UI.nav.map(k=>[k,NAVS[k][0],NAVS[k][1]]).map(t=>`<button class="${tab==t[0]?'on':''}" data-a="tab" data-id="${t[0]}"><b>${t[1]}</b><span>${t[2]}</span></button>`).join('');runCalc()}
function runCalc(){const a=$('#aa'),o=$('#ac');if(!a||!o)return;const s=a.value.trim();o.className='cres';if(!s){o.textContent='';return}const v=calc(s),cu=ad.cur||S.cfg.cur;
  if(isNaN(v)){o.textContent='Не удалось вычислить';o.classList.add('err');return}if(!(v>0)){o.textContent='Сумма должна быть больше нуля';return}
  const r=cu==S.cfg.cur?1:($('#arate')&&calc($('#arate').value)>0?rnum($('#arate').value):rateOf(cu)),ex=/[+\-*/()×÷:xх]/.test(s.replace(/^-/,''))?'= '+money(v,cu):'',e2=cu==S.cfg.cur?'':r>0?(ex?'  ':'')+'≈ '+money(r2(v*r)):(ex?'  ':'')+'укажите курс';o.textContent=ex+e2;
  const A=accOf(ad.acc),q=$('#aaa');if(q&&A)q.placeholder=r>0?num2(r2(conv(v*r,S.cfg.cur,A.cur)))||'':''}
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
  const c={d:ix(/дат/),imp:ix(/надобн|важн/),cat:ix(/категор/),amt:ix(/сумм|amount/),note:ix(/пояс|коммент|опис|прим/),typ:ix(/^тип|^вид/),cur:ix(/валют/),acc:ix(/сч[её]т/),rate:ix(/^курс/)};
  if(c.d<0||c.amt<0){note('Не нашёл колонки «Дата» и «Сумма» в первой строке файла');return}
  const list=[],newCats=new Set(),newCur=new Set();let bad=0,total=0;const before=new Set(S.cats.map(x=>x.id));
  rows.slice(1).forEach(r=>{const d=pDate(r[c.d]||''),amt=pAmt(r[c.amt]||'');if(!d||!(amt>0)){if((r[c.amt]||'').trim()||(r[c.d]||'').trim())bad++;return}
    const t=c.typ>=0&&/дох|income|\+/i.test(r[c.typ]||'')?'i':'e',nm=c.cat>=0?(r[c.cat]||'').trim():'',cid=catByName(nm||'Другое',t=='i'),imp=c.imp>=0?(r[c.imp]||'').trim():'';
    const e=normE(d,t,IMPS.find(i=>i.toLowerCase()==imp.toLowerCase())||'Неизвестно',cid,amt,c.note>=0?r[c.note]||'':'');if(e){const cu=c.cur>=0?vCur(r[c.cur]):'';e.cur=cu||S.cfg.cur;if(cu&&cu!=S.cfg.cur){if(!(cu in S.cfg.rates))newCur.add(cu);const rt=c.rate>=0?rnum(r[c.rate]):NaN;if(rt>0)e.rate=rt}const nm2=c.acc>=0?(r[c.acc]||'').trim().toLowerCase():'',ac=nm2&&S.accs.find(a=>a.name.toLowerCase()==nm2);if(ac){e.acc=ac.id;if(ac.cur!=e.cur){const v=r2(conv(ba(e),S.cfg.cur,ac.cur));if(v>0)e.aamt=v}}list.push(e);total+=ba(e)}});
  S.cats.forEach(x=>{if(!before.has(x.id))newCats.add(x.name)});
  if(!list.length){note('Подходящих строк не найдено'+(bad?' (пропущено пустых или некорректных: '+bad+')':''));return}
  ask('Найдено записей: '+list.length+' на сумму '+nf.format(r2(total))+' '+S.cfg.cur+(newCats.size?'\nНовых категорий: '+newCats.size+' ('+[...newCats].slice(0,8).join(', ')+')':'')+(newCur.size?'\nНовые валюты: '+[...newCur].join(', ')+'. Курс к '+S.cfg.cur+' укажите потом в «Настройках».':'')+(bad?'\nПропущено пустых или некорректных строк: '+bad:'')+'\n\nУже имеющиеся такие же записи повторно не добавятся. Импортировать?',['Импортировать','Отмена']).then(i=>{if(i!==0){S.cats=S.cats.filter(x=>before.has(x.id));return}
    newCur.forEach(q=>{S.cfg.rates[q]=0;touch('meta')});const n=addUnique(list);Object.assign(S,cleanState(S),{upd:S.upd});save();render();note('Добавлено записей: '+n+(n<list.length?' (остальные уже были)':''))})}
function doImport(txt){if(typeof txt!='string'||txt.length>50e6){note('Файл слишком большой');return}
  if(!/^\s*[{[]/.test(txt)){importCSV(txt);return}
  let x;try{x=JSON.parse(txt)}catch(e){note('Не удалось прочитать JSON');return}
  if(!x||!Array.isArray(x.entries)||!Array.isArray(x.cats)){note('Это не файл экспорта трекера финансов');return}
  const raw=x,th=x.theme?cleanTheme(x.theme):null;x=cleanState(x);
  ask('В файле: категорий '+x.cats.length+', повторяющихся платежей '+x.rec.length+', планов '+x.plans.length+', записей '+x.entries.length+'.\n\nЗаменить категории, планы, повторы и лимиты данными из файла (записи объединятся) или только добавить то, чего у вас ещё нет?',['Заменить','Только добавить','Отмена']).then(i=>{if(i==2)return;const rep=i===0;
  x.hasImps=Array.isArray(raw.imps)&&raw.imps.length;if(rep&&x.hasImps)S.imps=x.imps;else if(x.hasImps)S.imps=S.imps.concat(x.imps.filter(m=>!S.imps.some(q=>q.name==m.name)));applyImps();
  /* у файла может быть другая основная валюта: суммы без пометки остаются в своей */
  const fc=x.cfg.cur,oc=S.cfg.cur;if(fc!=oc){stampCur(x.entries,fc);stampCur(x.plans,fc);stampCur(x.rec,fc);
    const re=(l,q,base)=>l.forEach(e=>{const v=e.cur==base?0:q*(e.rate||0);if(v>0)e.rate=v;else delete e.rate});
    if(rep){const r=x.cfg.rates[oc]||(S.cfg.rates[fc]>0?1/S.cfg.rates[fc]:0);if(S.entries.length){stampCur(S.entries,oc);S.entries.forEach(e=>{if(e.cur==oc)e.rate=1});re(S.entries,r,fc);if(!x.cfg.rates[oc])x.cfg.rates[oc]=r}}
    else{const q=S.cfg.rates[fc]||(x.cfg.rates[oc]>0?1/x.cfg.rates[oc]:0);x.entries.forEach(e=>{if(e.cur==fc)e.rate=1});re(x.entries,q,oc);Object.keys(x.cfg.rates).concat(fc).forEach(c=>{if(c!=oc&&!S.cfg.rates[c])S.cfg.rates[c]=c==fc?q:q*x.cfg.rates[c]});x.bud={}}
    if(!(rateOf(fc)>0)&&!rep||rep&&S.entries.length&&!x.cfg.rates[oc])setTimeout(()=>note('Импорт выполнен. Укажите курс '+(rep?oc+' к '+fc:fc+' к '+oc)+' в «Настройках», чтобы суммы попали в итоги.'),50)}
  else if(!rep)S.cfg.rates={...x.cfg.rates,...S.cfg.rates};
  if(rep){S.accs=x.accs;S.moves=x.moves}else{S.accs=unId(S.accs,x.accs);S.moves=unId(S.moves,x.moves)}
  if(rep){S.cats=x.cats;S.plans=x.plans;S.rec=x.rec;S.skip=x.skip;S.bud=x.bud;S.cfg=x.cfg}
  else{S.cats=unId(S.cats,x.cats);S.plans=unId(S.plans,x.plans);S.rec=unId(S.rec,x.rec);S.skip=[...new Set(S.skip.concat(x.skip))];S.bud={...x.bud,...S.bud}}
  if(th){if(rep){TH.mode=th.mode;TH.c=th.c;TH.presets=th.presets}else{const n=new Set(TH.presets.map(q=>q.name));TH.presets=TH.presets.concat(th.presets.filter(q=>!n.has(q.name)))}saveTheme();applyTheme()}
  S.pal=[...new Set((S.pal||[]).concat(x.pal,ordered().map(c=>c.color)))].slice(-30);S.entries=unId(S.entries,x.entries);
  Object.assign(S,cleanState(S),{upd:S.upd});touch('meta');S.entries.forEach(e=>touch(shard(e.d)));save();render();note('Импорт выполнен')})}
/* ---------- действия ---------- */
const readAdd=()=>{const g=id=>$('#'+id);if(g('aa'))ad.amt=g('aa').value;if(g('an'))ad.note=g('an').value;if(g('ad')&&g('ad').value)ad.d=g('ad').value;if(g('ap'))ad.plan=g('ap').value;if(g('acur'))ad.cur=g('acur').value;if(g('arate'))ad.rate=g('arate').value;if(g('aaa'))ad.aamt=g('aaa').value};
const readPlanDraft=()=>{if($('#pt')){pdraft.title=$('#pt').value;pdraft.amt=$('#pa')?$('#pa').value:'';if($('#pc'))pdraft.cat=$('#pc').value;if($('#pi'))pdraft.imp=$('#pi').value;Object.assign(pdraft,readCA('p',pdraft))}};
const readMv=()=>{const g=i=>{const q=$('#'+i);return q?q.value:''};if($('#mf'))mv={from:g('mf'),to:g('mt'),a1:g('m1'),a2:g('m2'),d:g('md'),note:g('mn')}};
const readAcc=()=>{if($('#fn')&&$('#fb'))accDraft={name:$('#fn').value,emoji:$('#fe').value,bal:$('#fb').value,cur:$('#fc').value,color:parseC($('#fcolx').value)||'#2b59ff',ex:$('#fx').value=='1'}};
const needAmt=s=>{const v=calc(s);return v>0?v:NaN};
function reImp(from,to){S.entries.forEach(e=>{if(e.imp==from){e.imp=to;touch(shard(e.d))}});S.plans.forEach(p=>{if(p.imp==from)p.imp=to});S.rec.forEach(p=>{if(p.imp==from)p.imp=to});S.cats.forEach(c=>{if(c.imp==from)c.imp=to});
  S.cfg.impulse=[...new Set(S.cfg.impulse.map(v=>v==from?to:v))];if(fimp==from)fimp=to;if(ad.imp==from)ad.imp=to}
function mkEntry(p,d){const f=moneyF(p.amt,eCur(p),0,accOf(p.acc)?p.acc:S.cfg.acc,0);if(!f){note('Нет курса для '+eCur(p)+'. Укажите его в «Настройки» → «Деньги и важность».');return null}
  const e={id:uid(),d,t:p.t,imp:p.t=='e'?impFor(p.cat,p.imp||'Средне'):'',cat:p.cat,amt:p.amt,note:p.title,plan:p.id,...f};S.entries.push(e);touch(shard(d));return e}
/* смена основной валюты: rename — просто другой знак у тех же сумм, иначе пересчёт по курсу */
function setBase(n,rename){const o=S.cfg.cur,all=[S.entries,S.plans,S.rec];
  if(rename){all.forEach(l=>l.forEach(e=>{if(!e.cur||e.cur==o)e.cur=n}));S.accs.forEach(a=>{if(a.cur==o)a.cur=n});S.cfg.cur=n}
  else{const r=rateOf(n);S.entries.forEach(e=>{const v=!e.cur||e.cur==o?1:(e.rate||rateOf(e.cur));if(!e.cur)e.cur=o;if(e.cur==n||!v)delete e.rate;else e.rate=v/r});stampCur(S.plans,o);stampCur(S.rec,o);
    const q={[o]:1/r};Object.keys(S.cfg.rates).forEach(c=>{if(c!=n)q[c]=S.cfg.rates[c]/r});Object.keys(S.bud).forEach(k=>S.bud[k]=r2(S.bud[k]/r));S.cfg.rates=q;S.cfg.cur=n}
  ad.cur='';ad.rate='';touch('meta');S.entries.forEach(e=>touch(shard(e.d)));save();render()}
function askBase(n){const o=S.cfg.cur;if(!n||n==o)return;const known=n in S.cfg.rates,r=rateOf(n);
  if(!S.entries.length&&!S.accs.length&&!S.plans.length&&!S.rec.length){setBase(n,!known);return}
  if(known&&!(r>0)){note('Сначала укажите курс '+n+' к '+o+'.');return}
  if(known)ask('Сделать '+n+' основной валютой? Все суммы останутся в своих валютах, а итоги и лимиты пересчитаются по курсу 1 '+n+' = '+rTxt(r)+' '+o+'.',['Пересчитать','Отмена']).then(i=>{if(i===0)setBase(n,false)});
  else ask('Валюты '+n+' ещё нет в списке.\n\nЕсли все ваши записи на самом деле в '+n+', замените знак: числа не изменятся.\n\nЕсли записи действительно в '+o+', нажмите «Отмена», добавьте '+n+' с курсом ниже и потом сделайте её основной.',['Заменить знак '+o+' на '+n,'Отмена']).then(i=>{if(i===0)setBase(n,true)})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
  if(tab=='add')readAdd();if(tab=='plan')readPlanDraft();if(tab=='assets'){readMv();readAcc()}
  if(a=='tab'){if(id=='data'&&tab=='data')sset='';if(id!=tab)jlim=40;tab=id;scrollTo(0,0)}
  else if(a=='atype'){ad.t=id;ad.plan='';if(!S.cats.some(c=>c.id==ad.cat&&!!c.inc==(id=='i')))ad.cat=firstCat(id)}
  else if(a=='acat'){ad.cat=id;const c=cat(id);if(c.imp&&ad.t=='e')ad.imp=c.imp}else if(a=='aimp')ad.imp=id;
  else if(a=='adate'){ad.d=id=='t'?today():id=='y'?addD(today(),-1):addD(ad.d,+id);ad.plan=''}
  else if(a=='aacc'){ad.acc=id;ad.aamt='';const A=accOf(id);if(A){if(A.cur!=ad.cur)ad.rate='';ad.cur=A.cur}}
  else if(a=='rep'){const r=REG[+id];if(r){ad.cur=r.cur;ad.rate='';ad.aamt='';ad.cat=r.cat;ad.imp=r.imp;ad.amt=String(r.amt).replace('.',',');ad.t='e'}}
  else if(a=='aadd'){const v=needAmt(ad.amt);if(isNaN(v)){note('Введите сумму, например 250 или 120+45*2');return}if(!ad.cat){note('Выберите категорию');return}if(!RDATE.test(ad.d)){note('Укажите дату');return}
    const mf=moneyF(v,ad.cur,ad.rate?rnum(ad.rate):0,ad.acc,ad.aamt?calc(ad.aamt):0);if(!mf){note('Укажите курс '+ad.cur+' к '+S.cfg.cur);return}
    const en={id:uid(),d:ad.d,t:ad.t,imp:ad.t=='e'?impFor(ad.cat,ad.imp):'',cat:ad.cat,amt:v,note:ad.note.trim().slice(0,200),plan:ad.plan||'',...mf};S.entries.push(en);touch(shard(en.d));
    msg='Добавлено: '+cat(en.cat).name+' '+(en.t=='i'?'+':'')+money(v,en.cur);ad.rate='';ad.aamt='';ad.amt='';ad.note='';ad.plan='';tq=''}
  else if(a=='edel'){const en=S.entries.find(x=>x.id==id);S.entries=S.entries.filter(x=>x.id!=id);if(en)touch(shard(en.d))}
  else if(a=='eedit')editEnt=id;else if(a=='ecancel')editEnt=null;
  else if(a=='esave'){const en=S.entries.find(x=>x.id==id);if(!en)return;const v=needAmt($('#ea').value),d=$('#ed').value;if(isNaN(v)||!RDATE.test(d)){note('Проверьте сумму и дату');return}
    const eA=$('#eac')?$('#eac').value:(en.acc||''),eC=$('#ecu')?$('#ecu').value:eCur(en),mf=moneyF(v,eC,rnum($('#er').value),eA,$('#eaa')?calc($('#eaa').value):0);if(!mf){note('Укажите курс '+eC+' к '+S.cfg.cur);return}
    const same=eA==(en.acc||'')&&eC==eCur(en)&&en.aamt&&$('#eaa')&&calc($('#eaa').value)==en.aamt;if(same&&v!=en.amt&&mf.aamt)mf.aamt=r2(en.aamt*v/en.amt);['cur','rate','acc','aamt'].forEach(p=>delete en[p]);Object.assign(en,mf);if(eA&&!accOf(eA))en.acc=eA;
    const old=shard(en.d),t=$('#ety').value;en.t=t;en.amt=v;en.d=d;en.cat=$('#ec').value;en.imp=t=='e'?impFor(en.cat,$('#ei').value):'';en.note=$('#en').value.trim().slice(0,200);editEnt=null;touch(old);touch(shard(en.d))}
  else if(a=='pshift')planDate=addD(planDate,+id);else if(a=='pday')planDate=id;
  else if(a=='ptype'){ptype=id;pdraft.cat=''}
  else if(a=='padd'){const t=$('#pt').value.trim(),v=$('#pa').value.trim()?needAmt($('#pa').value):0,rp=$('#prep').value;
    if(!t){note('Введите название');return}if(isNaN(v)){note('Сумма не распознана');return}
    const base={...readCA('p',pdraft),id:uid(),title:t.slice(0,120),cat:$('#pc').value,t:ptype,imp:ptype=='e'?impFor($('#pc').value,$('#pi').value):'',amt:v};pdraft={title:'',amt:'',cat:base.cat,imp:base.imp,cur:base.cur,acc:base.acc};
    if(rp=='once')S.plans.push({...base,date:planDate});else{const n=Math.min(365,Math.max(1,Math.round(+($('#pn')||{}).value)||2));S.rec.push({...base,mode:rp,wd:new Date(planDate+'T12:00').getDay(),md:+planDate.slice(8),n,from:planDate})}touch('meta')}
  else if(a=='pdel'){if(id.startsWith('r:'))S.skip.push(id);else S.plans=S.plans.filter(x=>x.id!=id);touch('meta')}
  else if(a=='ppay'){const d=b.dataset.d||planDate,p=items(d).find(x=>x.id==id);if(!p)return;if(!(p.amt>0)){note('У платежа не указана сумма. Нажмите «Изменить» и укажите её.');return}if(!mkEntry(p,d<=today()?d:today()))return}
  else if(a=='pedit')editPlan=id;else if(a=='pcancel')editPlan=null;
  else if(a=='psave'){const x=S.plans.find(r=>r.id==id);if(!x)return;const t=$('#ept').value.trim(),dt=$('#epdt').value,v=$('#epa').value.trim()?needAmt($('#epa').value):0;if(!t||!dt||isNaN(v)){note('Проверьте название, сумму и дату');return}
    const ty=$('#epty').value;Object.assign(x,readCA('ep',x),{title:t.slice(0,120),t:ty,amt:v,cat:$('#epc').value,imp:ty=='e'?impFor($('#epc').value,$('#epi').value):'',date:dt});planDate=dt;editPlan=null;touch('meta')}
  else if(a=='redit'){editRec=id;tab='plan'}else if(a=='rcancel')editRec=null;
  else if(a=='rsave'){const x=S.rec.find(r=>r.id==id),t=$('#rt').value.trim(),v=$('#ra').value.trim()?needAmt($('#ra').value):0;if(!t||isNaN(v)){note('Проверьте название и сумму');return}
    const ty=$('#rty').value;Object.assign(x,readCA('r',x),{title:t.slice(0,120),t:ty,amt:v,cat:$('#rc').value,imp:ty=='e'?impFor($('#rc').value,$('#ri').value):'',mode:$('#rmode').value,wd:+$('#rwd').value,md:Math.min(31,Math.max(1,Math.round(+$('#rmd').value)||1)),n:Math.min(365,Math.max(1,Math.round(+$('#rn').value)||2)),from:$('#rfrom').value||x.from});editRec=null;touch('meta')}
  else if(a=='rdel'){ask('Удалить повторяющийся платёж из всех дней?',['Удалить','Отмена']).then(i=>{if(i===0){S.rec=S.rec.filter(x=>x.id!=id);touch('meta');save();render()}});return}
  else if(a=='badd'){const cid=$('#bc').value,v=needAmt($('#bamt').value);if(!cid||isNaN(v)){note('Выберите категорию и введите сумму лимита');return}S.bud[cid]=v;budSel=cid;touch('meta')}
  else if(a=='bdel'){delete S.bud[id];touch('meta')}
  else if(a=='gtoday'){off=0;backs=[];jlim=40}
  else if(a=='gback'){const q=backs.pop();if(q){per=q.per;off=q.off;rF=q.rF;rT=q.rT}jlim=40}
  else if(a=='cst'){cst=id;try{localStorage.setItem('ftcal',id)}catch(e){}}
  else if(a=='fopen')fopen=!fopen;else if(a=='fclear'){fcat=[];fimp='';facc='';grp=false}
  else if(a=='gofin'){tab='data';sset='fin';scrollTo(0,0)}
  else if(a=='gaddhere'){ad.d=rng()[0];ad.plan='';tab='add';scrollTo(0,0)}
  else if(a=='per'){if(id=='range'&&per!='range'){const[f,t]=rng();rF=f;rT=addD(t,-1)}per=id;off=0;backs=[];jlim=40}
  else if(a=='rlast'){rT=today();rF=addD(rT,1-+id)}
  else if(a=='shift'){if(per=='range'){const n=(dayDiff(rF,rT)+1)*+id;rF=addD(rF,n);rT=addD(rT,n)}else off+=+id;jlim=40}
  else if(a=='gok'){if(id.length>7)goDay(id);else goMonth(id);scrollTo(0,0)}
  /* активы */
  else if(a=='accsel'){selAcc=selAcc==id?'':id;if(accForm=='rec'||accForm=='edit')accForm='';jlim=40}
  else if(a=='accform'){accForm=id;accDraft=null;if(id=='move'){mv={from:selAcc||S.cfg.acc,to:'',a1:'',a2:'',d:today(),note:''};scrollTo(0,0)}if(id=='new')scrollTo(0,0)}
  else if(a=='acct'){const q=ACCT[+id];accForm='new';accDraft={...(accDraft||{cur:S.cfg.cur,bal:'',ex:false}),name:q[0],emoji:q[1],color:q[2]}}
  else if(a=='accsave'){const n=vStr($('#fn').value,60).trim(),col=parseC($('#fcolx').value),em=clipEmoji($('#fe').value)||'💳',ex=$('#fx').value=='1',df=$('#fd').value=='1';if(!n){note('Введите название счёта');return}if(!col){note('Неверный цвет. Пример: #2b59ff');return}
    if(id){const A=accOf(id);Object.assign(A,{name:n,emoji:em,color:col,ex});if(df)S.cfg.acc=id;else if(S.cfg.acc==id)S.cfg.acc=''}
    else{const s=$('#fb').value.trim(),v=s?calc(s):0;if(isNaN(v)){note('Сумма не распознана');return}const A={id:uid(),name:n,emoji:em,color:col,cur:$('#fc').value,start:v,ex};S.accs.push(A);if(df)S.cfg.acc=A.id;msg='Счёт добавлен: '+n}
    if(df)ad.acc=null;addPal(col);accForm='';accDraft=null;touch('meta')}
  else if(a=='accrec'){const A=accOf(id),v=calc($('#rb').value);if(isNaN(v)){note('Введите сумму');return}const df=r2(v-balances()[id]);if(df){S.moves.push({id:uid(),d:today(),from:'',to:id,a1:0,a2:df,note:'',adj:true});touch('meta')}accForm='';msg=df?'Остаток исправлен: '+money(v,A.cur):'Остаток уже совпадает'}
  else if(a=='accmv'){const i=S.accs.findIndex(x=>x.id==id),k=i+ +b.dataset.d;if(k>=0&&k<S.accs.length){[S.accs[i],S.accs[k]]=[S.accs[k],S.accs[i]];touch('meta')}}
  else if(a=='accdel'){const A=accOf(id),n=S.entries.filter(e=>e.acc==id).length;ask('Удалить счёт «'+A.name+'»? '+(n?'Записи ('+n+') останутся в календаре, но без счёта.':'Записей на нём нет.')+' Переводы с другими счетами останутся в их истории.',['Удалить','Отмена']).then(i=>{if(i!==0)return;S.entries.forEach(e=>{if(e.acc==id){delete e.acc;delete e.aamt;touch(shard(e.d))}});S.plans.concat(S.rec).forEach(p=>{if(p.acc==id)delete p.acc});
      S.moves.forEach(m=>{if(m.from==id)m.from='';if(m.to==id)m.to=''});S.moves=S.moves.filter(m=>m.from||m.to);S.accs=S.accs.filter(x=>x.id!=id);if(S.cfg.acc==id)S.cfg.acc='';if(facc==id)facc='';ad.acc=null;selAcc='';accForm='';touch('meta');save();render()});return}
  else if(a=='mvsave'){const A=accOf(mv.from),Z=accOf(mv.to),v=calc(mv.a1);if(!A||!Z||A==Z){note('Выберите два разных счёта');return}if(!(v>0)){note('Введите сумму');return}const w=A.cur==Z.cur?v:mv.a2.trim()?calc(mv.a2):r2(conv(v,A.cur,Z.cur));if(!(w>0)){note('Укажите, сколько пришло на счёт: для этих валют нет курса');return}if(!RDATE.test(mv.d)){note('Укажите дату');return}
    S.moves.push({id:uid(),d:mv.d,from:A.id,to:Z.id,a1:v,a2:w,note:vStr(mv.note,200).trim(),adj:false});msg='Переведено: '+money(v,A.cur)+' → '+Z.name;accForm='';touch('meta')}
  else if(a=='mvdel'){const m=S.moves.find(x=>x.id==id);if(!m)return;ask(m.adj?'Удалить сверку? Баланс вернётся к прежнему.':'Удалить перевод? Деньги вернутся на исходный счёт.',['Удалить','Отмена']).then(i=>{if(i===0){S.moves=S.moves.filter(x=>x.id!=id);touch('meta');save();render()}});return}
  else if(a=='grp')grp=!grp;
  else if(a=='sk'){sk=id}else if(a=='sdim')sdim=id;
  else if(a=='fset'){fcat=[id]}else if(a=='fcat'){const i=fcat.indexOf(id);if(i<0)fcat.push(id);else fcat.splice(i,1)}else if(a=='fall')fcat=[]
  else if(a=='jmore')jlim+=60;
  else if(a=='bres'){if(!RDATE.test(id))return;const bk=ld('finbak')||{};if(!bk[id])return;ask('Заменить текущие данные копией от '+id.split('-').reverse().join('.')+'? Текущее состояние будет потеряно (сначала сделайте экспорт, если не уверены).',['Заменить','Отмена']).then(i=>{if(i!==0)return;try{const n=cleanState(JSON.parse(bk[id].s));Object.assign(S,n);S.upd={};fresh=false;touch('meta');S.entries.forEach(e=>touch(shard(e.d)));save();render()}catch(e){note('Копия повреждена')}});return}
  else if(a=='orec'){const nm=$('#on_'+id).value.trim();if(!nm){note('Введите название категории');return}const col=parseC($('#oc_'+id).value)||'#8d99ab';S.cats.push({id,name:nm,emoji:'🔹',color:col,parent:'',inc:false});addPal(col);touch('meta')}
  else if(a=='cup'||a=='cdn'){const c=S.cats.find(x=>x.id==id),sib=c.parent&&S.cats.some(x=>x.id==c.parent)?kids(c.parent):roots(),o=sib[sib.indexOf(c)+(a=='cup'?-1:1)];if(o){const x=S.cats.indexOf(c),y=S.cats.indexOf(o);[S.cats[x],S.cats[y]]=[S.cats[y],S.cats[x]];touch('meta')}}
  else if(a=='ncinc')ncInc=+id;
  else if(a=='cadd'){const n=$('#cn').value.trim();if(!n)return;const col=getC('cc');if(!col){note('Неверный цвет. Пример: #2b59ff или 43,89,255');return}S.cats.push({id:uid(),name:n.slice(0,80),emoji:clipEmoji($('#ce').value)||'🔹',color:col,parent:ncInc?'':$('#cp0').value||'',inc:!!ncInc,imp:$('#ci0').value,lock:$('#ci0').value&&$('#cl0').value=='1'});addPal(col);touch('meta')}
  else if(a=='cedit')editCat=id;else if(a=='ccancel')editCat=null;
  else if(a=='cinc'){const c=S.cats.find(x=>x.id==editCat);if(!c)return;c.inc=id=='1';touch('meta')}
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
  else if(a=='cur'){askBase(id);return}
  else if(a=='cpick'){$('#nc').value=id;$('#nr').focus();return}
  else if(a=='cnew'){const c=vCur($('#nc').value),r=rnum($('#nr').value);if(!c){note('Введите знак валюты');return}if(curList().includes(c)){note('Такая валюта уже есть');return}if(!(r>0)){note('Введите курс: сколько '+S.cfg.cur+' стоит 1 '+c);return}S.cfg.rates[c]=r;touch('meta')}
  else if(a=='rsav'){const c=Object.keys(S.cfg.rates)[+id],r=rnum($('#rt_'+id).value);if(!(r>0)){note('Введите курс больше нуля');return}S.cfg.rates[c]=r;touch('meta');note('Курс сохранён: 1 '+c+' = '+rTxt(r)+' '+S.cfg.cur)}
  else if(a=='rdelc'){const c=Object.keys(S.cfg.rates)[+id],n=curUsed(c);if(n){note('В этой валюте есть записи или счета ('+n+'), поэтому удалить её нельзя.');return}delete S.cfg.rates[c];touch('meta')}
  else if(a=='curs'){const v=vStr($('#curx').value,6).trim();askBase(v);return}
  else if(a=='imptog'){const i=S.cfg.impulse.indexOf(id);if(i<0)S.cfg.impulse.push(id);else S.cfg.impulse.splice(i,1);touch('meta')}
  else if(a=='help')helpOpen[tab]=!helpOpen[tab];
  else if(a=='helpset'){helpOn=id=='1';try{localStorage.setItem('fthelp',helpOn?'1':'0')}catch(e){}}
  else if(a=='dsignin'){driveConnect();return}
  else if(a=='dsignout'){driveDisconnect();return}
  else if(a=='syncnow'){if(REMOTE)pull();else initSync();return}
  else if(a=='expj'){out('finance-'+today()+'.json',JSON.stringify({v:2,imps:S.imps,cats:S.cats,plans:S.plans,rec:S.rec,skip:S.skip,pal:S.pal,bud:S.bud,cfg:S.cfg,accs:S.accs,moves:S.moves,theme:{mode:TH.mode,c:TH.c,presets:TH.presets},entries:S.entries}));return}
  else if(a=='expc'){const r=S.entries.slice().sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0).map(x=>[x.d.split('-').reverse().join('.'),x.t=='i'?'Доход':'Расход',x.imp,csvCell(cat(x.cat).name),String(x.amt).replace('.',','),csvCell(x.note),x.d.slice(0,4),+x.d.slice(5,7),isoWeek(x.d),WD[new Date(x.d+'T12:00').getDay()],csvCell(eCur(x)),x.rate?num2(x.rate):'',csvCell(accOf(x.acc)?accOf(x.acc).name:'')].join(';'));out('finance-'+today()+'.csv','﻿Дата;Тип;Надобность;Категория;Сумма;Пояснения;Год;Месяц;Неделя;День недели;Валюта;Курс;Счёт\n'+r.join('\n'));return}
  else if(a=='impt'){doImport($('#io').value);return}
  save();render()});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id=='fsel'){fcat=t.value;render();return}
  if(t.id=='fimp'){fimp=t.value;render();return}
  if(t.id=='facc'){facc=t.value;render();return}
  if(t.id=='acur'){readAdd();ad.rate='';ad.aamt='';render();return}
  if((t.id=='rf'||t.id=='rt')&&RDATE.test(t.value)){if(t.id=='rf')rF=t.value;else rT=t.value;if(rF>rT)[rF,rT]=[rT,rF];jlim=40;render();return}
  if(t.id=='mf'||t.id=='mt'){readMv();mv.a2='';render();return}
  if(t.id=='ecu'||t.id=='eac'){const c=$('#ecu')?$('#ecu').value:eCur(S.entries.find(x=>x.id==editEnt)||{}),A=$('#eac')&&accOf($('#eac').value),z=$('#erow'),y=$('#earow');if(z){z.style.display=c==S.cfg.cur?'none':'';if(t.id=='ecu')$('#er').value=rateOf(c)&&c!=S.cfg.cur?num2(rateOf(c)):''}if(y){y.style.display=A&&A.cur!=c?'':'none';$('#eaa').value=''}return}
  if(t.id=='ap'){readAdd();const p=items(ad.d).find(x=>x.id==ad.plan);if(p){ad.cat=p.cat;ad.t=p.t;if(p.imp)ad.imp=p.imp;if(p.amt)ad.amt=String(p.amt).replace('.',',');ad.cur=eCur(p);ad.rate='';ad.aamt='';if(accOf(p.acc))ad.acc=p.acc;if(!ad.note)ad.note=p.title}render();return}
  if(t.id=='ad'&&t.value){ad.d=t.value;ad.plan='';readAdd();ad.d=t.value;render();return}
  if(t.id=='pd'&&t.value){planDate=t.value;render();return}
  if(t.id=='prep'){const q=$('#pnrow');if(q)q.style.display=t.value=='every'?'':'none'}
  if(t.id=='rmode'){const sh=(i,on)=>{const q=$('#'+i);if(q)q.style.display=on?'':'none'};sh('rnrow',t.value=='every');sh('rwd',t.value=='weekly');sh('rmdrow',t.value=='monthly')}
  if(t.id=='fi'&&t.files[0]){if(t.files[0].size>50e6){note('Файл слишком большой');return}const r=new FileReader();r.onload=()=>doImport(r.result);r.readAsText(t.files[0])}});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id=='aa'){ad.amt=t.value;runCalc()}
  if(t.id=='arate'){ad.rate=t.value;runCalc()}
  if(t.id=='m1'&&$('#m2')){const v=calc(t.value),A=accOf($('#mf').value),Z=accOf($('#mt').value);$('#m2').placeholder=v>0?num2(r2(conv(v,A.cur,Z.cur))):''}
  if(t.id=='cq'){catQ=t.value;$('#clist').innerHTML=catList()}
  if(t.id=='fq'){fq=t.value;$('#fchips').innerHTML=fchips()}
  if(t.id=='tq'){tq=t.value;$('#tchips').innerHTML=tchips()}
  if(t.id=='jq'){jq=t.value;jlim=40;$('#jlist').innerHTML=jlist(periodEntries().filter(x=>matchE(x,jq)))}
  if(t.classList.contains('qs')){const sl=$('#'+t.dataset.for);sl.innerHTML=CS[t.dataset.for](t.value,sl.value)}
  if(/^(cc|cc2|ic0|ic2|fcol)$/.test(t.id)){const x=$('#'+t.id+'x');if(x){x.value=t.value;x.style.borderColor=''}}
  if(/^(cc|cc2|ic0|ic2|fcol)x$/.test(t.id)){const c=parseC(t.value);t.style.borderColor=c?'':'#d4476b';if(c)$('#'+t.id.slice(0,-1)).value=c}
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
(function(){if(!S.entries.length)return;const t=today().slice(0,7);if(S.entries.some(e=>e.d.startsWith(t)))return;const l=S.entries.reduce((a,e)=>e.d>a?e.d:a,'');off=(+l.slice(0,4)-new Date().getFullYear())*12+(+l.slice(5,7)-1-new Date().getMonth())})();
save();render();initSync();
