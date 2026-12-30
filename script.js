/* Веб-програмування — логіка курсу */
'use strict';
/* ---------- стан і сховище ---------- */
const K='wpc:';
/* шкільний режим: прогрес у sessionStorage (зникає після закриття браузера) */
const SKEY=K+'school';
function keysOf(st){const a=[];try{for(let i=0;i<st.length;i++){const k=st.key(i);if(k&&k.startsWith(K)&&k!==SKEY)a.push(k)}}catch(e){}return a}
function wipe(st){keysOf(st).forEach(k=>{try{st.removeItem(k)}catch(e){}})}
const SCH=(()=>{try{
 const u=new URL(location.href),q=u.searchParams.get('school');
 if(q==='1'){localStorage.setItem(SKEY,'1');wipe(localStorage)}
 if(q==='0')localStorage.removeItem(SKEY);
 if(q!==null){u.searchParams.delete('school');history.replaceState(null,'',u.pathname+u.search+u.hash)}
 return localStorage.getItem(SKEY)==='1'}catch(e){return false}})();
const ST=(()=>{try{return SCH?sessionStorage:localStorage}catch(e){return null}})();
const store={
 get(k,d){try{const v=ST.getItem(K+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{ST.setItem(K+k,JSON.stringify(v))}catch(e){}},
 del(k){try{ST.removeItem(K+k)}catch(e){}}
};
/* Спершу 12 уроків стали 16-ма, потім 36-ма (за навчальною програмою). Старі номери переводимо в нові, щоб прогрес, код і здані роботи не загубилися. */
const N=LESSONS.length,P=N,OLD=[1,3,4,5,6,7,8,10,11,12,13,15,16];
const O16=[[0],[2],[3],[4,5],[6,7],[8,9],[10,11],[12],[13,16],[17],[18,19],[20,21],[22,23],[24,25],[26],[27],[36]]; // який урок з 16 → які з 36
const C16=[0,2,3,4,7,8,10,12,16,17,18,21,23,25,26,27,36]; // куди переїхав код
(()=>{
 if(!ST||store.get('ver',1)>=2)return;
 const c=store.get('cur',null),d=store.get('done',null),mv=[];
 keysOf(ST).forEach(k=>{const m=/^(code|sub):(\d+)(:[hcj])?$/.exec(k.slice(K.length));
  if(m&&OLD[m[2]]!==undefined){mv.push([m[1]+':'+OLD[m[2]]+(m[3]||''),ST.getItem(k)]);try{ST.removeItem(k)}catch(e){}}});
 mv.forEach(x=>{try{ST.setItem(K+x[0],x[1])}catch(e){}});
 if(Array.isArray(d))store.set('done',d.map(i=>OLD[i]).filter(i=>i!==undefined));
 if(Number.isInteger(c)&&(c>0||mv.length||(d&&d.length)))store.set('cur',OLD[c]??0);
 store.set('ver',2);
})();
(()=>{
 if(!ST||store.get('ver',1)>=3)return;
 const c=store.get('cur',null),d=store.get('done',null),mv=[];
 keysOf(ST).forEach(k=>{const m=/^(code|sub):(\d+)(:[hcj])?$/.exec(k.slice(K.length));if(!m)return;
  const v=ST.getItem(k);try{ST.removeItem(k)}catch(e){}
  if(m[1]==='code'){if(C16[m[2]]!==undefined)mv.push(['code:'+C16[m[2]]+m[3],v])}else (O16[m[2]]||[]).forEach(i=>mv.push(['sub:'+i,v]))});
 mv.forEach(x=>{try{ST.setItem(K+x[0],x[1])}catch(e){}});
 if(Array.isArray(d))store.set('done',[...new Set(d.flatMap(i=>O16[i]||[]))]);
 if(Number.isInteger(c)&&O16[c])store.set('cur',O16[c][0]);
 store.set('ver',3);
})();
/* профіль: теми завдань і стартовий код */
let prof=store.get('prof','');if(!PROFILES.some(p=>p[0]===prof))prof='';
const val=(f,v)=>typeof f==='function'?f(v):f;
const les=(i,pr)=>{const l=LESSONS[i],v=l.v?l.v[pr||prof]||l.v.lit:{};
 return Object.assign({},l,{v,task:val(l.task,v),h:val(l.h,v),c:val(l.c,v),j:val(l.j,v),ok:l.ok.map(o=>val(o[0],v)),ru:l.ok.map(o=>o[1])})};
const isEd=i=>i<N&&!LESSONS[i].kind;
const note=k=>String(store.get('n:'+k,'')||'');
let cur=store.get('cur',0),lang='h',done=store.get('done',[]);
if(!(cur>=0&&cur<=P))cur=0;
const $=s=>document.querySelector(s);
const ta=$('#ta'),gut=$('#gut'),pv=$('#pv'),hl=$('#hl');
const ICON={moon:'<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'};
const CHECK='<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

let tt;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),1800)}

/* ---------- Піксельний сніг на головній (темна тема, з 20 листопада по 1 березня) ---------- */
// Повертає рік початку зими (0 — не сезон снігу).
function winterSeason(d){const m=d.getMonth(),day=d.getDate(),y=d.getFullYear();
 if(m===10&&day>=20||m===11)return y;if(m<=1||m===2&&day===1)return y-1;return 0}
const WINTER=winterSeason(new Date());
const snowBox=document.createElement('div');snowBox.id='snow';snowBox.hidden=true;document.body.prepend(snowBox);
let snowCtl=null,snowState=0; // 0 — не завантажено, 1 — завантажується, 2 — готово, 3 — недоступно
function snowSync(){
 const on=!!WINTER&&snowState!==3&&document.body.classList.contains('home')&&document.documentElement.dataset.theme==='dark'&&!!window.WebGL2RenderingContext;
 snowBox.hidden=!on;
 if(!on)return;
 if(snowState===2){snowCtl.wake();return}
 if(snowState===1)return;
 snowState=1;
 const s=document.createElement('script');s.src='snow.js';s.async=true;
 s.onload=()=>{try{snowCtl=window.PixelSnow&&PixelSnow.mount(snowBox,{color:'#ece8ff',density:.15,opacity:.75,dpr:document.documentElement.classList.contains('lite')?1:0})}catch(e){snowCtl=null}
  snowState=snowCtl?2:3;if(!snowCtl)snowBox.remove();else snowSync()};
 s.onerror=()=>{snowState=3;snowBox.remove()};
 document.head.appendChild(s);
}
function setTheme(t,manual){document.documentElement.dataset.theme=t;$('#theme').innerHTML='<button type="button" data-t="light" aria-pressed="'+(t==='light')+'">'+ICON.sun+'Світла</button><button type="button" data-t="dark" aria-pressed="'+(t==='dark')+'">'+ICON.moon+'Темна</button>';if(manual)store.set('themeC',t);snowSync()}
$('#theme').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.t!==document.documentElement.dataset.theme){setTheme(b.dataset.t,true);preview()}};
// Темна тема — за замовчуванням; світла лише якщо учень сам її обрав (themeC).
setTheme(store.get('themeC','dark')==='light'?'light':'dark');

/* ---------- підсвітка синтаксису ---------- */
const E=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const W=(c,s)=>'<span class="'+c+'">'+E(s)+'</span>';
function hlHtml(s){
 return s.replace(/(<!--[\s\S]*?(?:-->|$))|(<\/?[A-Za-z!][^>]*>?)|([^<]+|<)/g,(m,c,t,x)=>{
  if(c)return W('c',c);
  if(!t)return E(x);
  const p=t.match(/^(<\/?!?)([\w-]*)([\s\S]*?)(\/?>?)$/);
  const at=p[3].replace(/([^\s=]+)(\s*=\s*)?("[^"]*"|'[^']*'|[^\s"']+)?/g,(a,n,eq,v)=>W('a',n)+(eq?E(eq):'')+(v?W('s',v):''));
  return E(p[1])+W('t',p[2])+at+E(p[4]);
 });
}
function hlCss(s){
 let d=0;
 return s.replace(/(\/\*[\s\S]*?(?:\*\/|$))|("[^"\n]*"?|'[^'\n]*'?)|(@[\w-]+)|(#[0-9a-fA-F]{3,8}\b)|(-?\d*\.?\d+(?:px|em|rem|%|s|ms|vh|vw|deg|fr)?)|([{}])|([.#][\w-]+)|(:{1,2}[A-Za-z-][\w-]*)|([\w-]+)(?=\s*:)|([A-Za-z_-][\w-]*)|([\s\S])/g,
 (m,c,st,at,hx,n,br,sel,ps,pr,w)=>{
  if(c)return W('c',m);if(st)return W('s',m);if(at)return W('k',m);if(hx||n)return W('n',m);
  if(br){d+=m==='{'?1:-1;return E(m)}
  if(sel)return d?E(m):W('f',m);
  if(ps)return d?E(m):W('k',m);
  if(pr)return d?W('p',m):W('t',m);
  if(w)return d?E(m):W('t',m);
  return E(m);
 });
}
const JK=/^(?:const|let|var|function|return|if|else|for|while|new|this|true|false|null|undefined|break|continue|of|in|typeof)$/;
const JB=/^(?:document|console|window|Math|Number|String|Array|Date|JSON)$/;
function hlJs(s){
 return s.replace(/(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|(\b\d+\.?\d*\b)|(\.\s*[A-Za-z_$][\w$]*)|([A-Za-z_$][\w$]*)|([\s\S])/g,
 (m,c,st,n,pr,w,o,off,str)=>{
  if(c)return W('c',m);if(st)return W('s',m);if(n)return W('n',m);
  const call=/^\s*\(/.test(str.slice(off+m.length));
  if(pr){const nm=m.match(/[A-Za-z_$][\w$]*$/)[0];return E(m.slice(0,m.length-nm.length))+W(call?'f':'p',nm)}
  if(w){return JK.test(m)?W('k',m):JB.test(m)?W('o',m):call?W('f',m):E(m)}
  return E(m);
 });
}
const HL={h:hlHtml,c:hlCss,j:hlJs};

/* ---------- код ---------- */
/* уроки «Афіші» і проєкту продовжують одну роботу; код звичайних уроків окремий для кожного профілю */
const baseOf=i=>LESSONS[i].same??i;
const oldKey=(i,l)=>'code:'+baseOf(i)+':'+l;
const codeKey=(i,l)=>i===P?'code:p'+plv+':'+l:oldKey(i,l)+(LESSONS[i].pr?'':':'+prof);
const starter=(i,l)=>i===P?pStarter(l):les(baseOf(i))[l];
let shared=null;
/* Сторінка з уроку 3 переноситься в урок 9, лише якщо в ній уже є вміст;
   порожній каркас (урок 3 не виконано) — тоді береться шаблон уроку 9. */
const hasBody=src=>{
 if(typeof src!=='string'||!src.trim())return false;
 const m=src.match(/<body[^>]*>([\s\S]*?)(<\/body>|$)/i),b=(m?m[1]:src).replace(/<!--[\s\S]*?-->/g,'');
 return /<(img|video|audio|iframe|svg|canvas|input|button|table|hr)\b/i.test(b)||b.replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim()!=='';
};
const getCode=(i,l)=>{
 if(shared)return shared[l]||'';
 const v=store.get(codeKey(i,l),null);if(v!==null)return v;
 if(i<P){const o=store.get(oldKey(i,l),null);if(o!==null)return o; // код, написаний до появи профілів
  const f=LESSONS[i].from;if(f!==undefined&&l==='h'){const p=getCode(f,'h');if(hasBody(p))return p}}
 return starter(i,l);
};
let gutN=0,pend=null,saveT=0;
function flushSave(){if(pend){store.set(pend[0],pend[1]);pend=null}clearTimeout(saveT);saveT=0}
addEventListener('pagehide',flushSave);
function updateGutter(){
 let n=1;for(let i=ta.value.indexOf('\n');i>=0;i=ta.value.indexOf('\n',i+1))n++;
 if(n!==gutN){gutN=n;let s='';for(let i=1;i<=n;i++)s+=i+'\n';gut.textContent=s}
 gut.scrollTop=ta.scrollTop;
 hl.innerHTML=HL[lang](ta.value)+'\n';hl.scrollTop=ta.scrollTop;hl.scrollLeft=ta.scrollLeft;
}
function loadEditor(){flushSave();ta.value=getCode(cur,lang);updateGutter();ta.scrollTop=0;
 document.querySelectorAll('#tabs .tab').forEach(b=>{const on=b.dataset.l===lang;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
 ta.setAttribute('aria-label','Код '+{h:'HTML',c:'CSS',j:'JavaScript'}[lang]);}
ta.addEventListener('scroll',()=>{gut.scrollTop=ta.scrollTop;hl.scrollTop=ta.scrollTop;hl.scrollLeft=ta.scrollLeft});
new ResizeObserver(()=>{gut.scrollTop=ta.scrollTop}).observe(ta);
ta.addEventListener('input',()=>{edited=true;pend=[codeKey(cur,lang),ta.value];clearTimeout(saveT);saveT=setTimeout(flushSave,250);updateGutter();schedule();clearTimeout(chkT);chkT=setTimeout(()=>evalChecks(true),600)});
ta.addEventListener('keydown',e=>{
 if(ta.readOnly)return;
 const s=ta.selectionStart,en=ta.selectionEnd,v=ta.value;
 if(e.key==='Tab'){e.preventDefault();ins('    ',s,en)}
 else if(e.key==='Enter'){
  e.preventDefault();
  const ls=v.lastIndexOf('\n',s-1)+1,line=v.slice(ls,s);
  let ind=line.match(/^\s*/)[0];
  if(/[{(\[]\s*$/.test(line)||/<(?!\/|!|meta|link|br|img|input|hr)[a-z][^>]*>\s*$/i.test(line)&&!/<\/[^>]+>\s*$/.test(line))ind+='    ';
  ins('\n'+ind,s,en);
 }
});
function ins(t,s,e){ta.focus();if(!document.execCommand||!document.execCommand('insertText',false,t)){ta.setRangeText(t,s,e,'end');ta.dispatchEvent(new Event('input'))}}
/* ---------- Підказки в редакторі ---------- */
const AC=(()=>{
 const h_=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const sp=s=>s?s.split(' '):[];
 /* --- HTML: тег: 'атрибути ; опис' --- */
 const GA='id class style title hidden';
 const TG={};
 Object.entries({
  html:'lang ; корінь документа',head:' ; службова частина сторінки',title:' ; назва вкладки браузера',
  meta:'charset name content ; службові дані',link:'rel href ; підключає файл (CSS, іконку)',
  style:' ; CSS усередині сторінки',script:'src ; JavaScript усередині сторінки',body:' ; усе, що бачить користувач',
  h1:' ; заголовок 1 рівня (головний)',h2:' ; заголовок 2 рівня',h3:' ; заголовок 3 рівня',h4:' ; заголовок 4 рівня',h5:' ; заголовок 5 рівня',h6:' ; заголовок 6 рівня',
  p:' ; абзац',strong:' ; важливий (жирний) текст',em:' ; виділений (курсивний) текст',br:' ; перенос рядка',hr:' ; горизонтальна лінія',
  ul:' ; маркований список',ol:'type start ; нумерований список',li:' ; пункт списку',
  a:'href target ; посилання',img:'src alt width height ; зображення',
  table:'border ; таблиця',tr:' ; рядок таблиці',th:'colspan rowspan ; комірка-заголовок',td:'colspan rowspan ; комірка з даними',
  form:'action method ; форма',label:'for ; підпис до поля',
  input:'type name placeholder value required min max step checked disabled ; поле введення',
  select:'name required ; список для вибору',option:'value selected ; варіант у списку',
  textarea:'name rows cols placeholder required ; багаторядкове поле',
  button:'type disabled ; кнопка',div:' ; блок-контейнер',span:' ; рядковий контейнер',
  header:' ; шапка сторінки',nav:' ; меню навігації',main:' ; основний вміст',section:' ; розділ',article:' ; окрема стаття чи картка',footer:' ; підвал сторінки'
 }).forEach(([k,v])=>{const [a,d]=v.split(' ; ');TG[k]={a:sp(a),d}});
 const VOID=/^(meta|link|br|hr|img|input)$/;
 const AD={id:'унікальне ім\'я елемента (#id)',class:'клас для CSS (.клас)',style:'CSS прямо в тегу',title:'підказка при наведенні',hidden:'сховати елемент',
  lang:'мова сторінки',charset:'кодування символів',name:'назва поля / тип meta',content:'значення meta',rel:'тип підключеного файлу',href:'адреса посилання або файлу',
  src:'адреса файлу',target:'де відкрити посилання',alt:'текст замість зображення',width:'ширина в пікселях',height:'висота в пікселях',
  border:'рамка таблиці',colspan:'об\'єднати стовпці',rowspan:'об\'єднати рядки',action:'куди надіслати форму',method:'спосіб надсилання',for:'id поля, до якого підпис',
  type:'тип',placeholder:'сірий текст-підказка в полі',value:'значення',required:'обов\'язкове поле',min:'найменше значення',max:'найбільше значення',step:'крок',
  checked:'позначено',disabled:'вимкнено',selected:'вибрано',rows:'кількість рядків',cols:'кількість символів у рядку',start:'з якого числа почати'};
 const BOOL=/^(hidden|required|checked|disabled|selected)$/;
 const AV={
  'input type':'text email number password checkbox radio date color range file submit',
  'button type':'button submit reset','ol type':'1 a A i I','a target':'_blank _self','form method':'get post',
  'link rel':'stylesheet icon','meta name':'viewport description author','meta charset':'UTF-8',
  'meta content':'width=device-width,~initial-scale=1.0','html lang':'uk en'
 };
 /* --- CSS: властивість: значення через пробіл (~ — пробіл усередині значення) --- */
 const COL='black white red green blue gray orange purple pink yellow transparent #ffffff rgb() rgba()';
 const CP={
  color:[COL,'колір тексту'],background:[COL+' linear-gradient() url()','фон'],'background-color':[COL,'колір фону'],
  'font-size':['16px 1.2rem 2em','розмір шрифту'],'font-family':['sans-serif serif monospace Arial system-ui','шрифт'],
  'font-weight':['normal bold 400 600 700','товщина шрифту'],'font-style':['normal italic','курсив'],'line-height':['1.5 normal','висота рядка'],
  'text-align':['left center right justify','вирівнювання тексту'],'text-decoration':['none underline line-through','підкреслення'],
  'text-transform':['uppercase lowercase capitalize none','регістр літер'],'letter-spacing':['1px normal','відстань між літерами'],
  width:['auto 100% 200px 50vw','ширина'],height:['auto 100% 200px 100vh','висота'],'max-width':['100% 600px none','найбільша ширина'],
  'min-height':['100vh 200px','найменша висота'],margin:['0 10px 0~auto auto','зовнішній відступ'],padding:['0 10px 10px~20px','внутрішній відступ'],
  'margin-top':['0 10px auto','відступ зверху'],'margin-bottom':['0 10px auto','відступ знизу'],'margin-left':['0 10px auto','відступ зліва'],'margin-right':['0 10px auto','відступ справа'],
  'padding-top':['0 10px','внутрішній відступ зверху'],'padding-bottom':['0 10px','внутрішній відступ знизу'],
  border:['1px~solid~#ccc 2px~dashed~red none','рамка'],'border-radius':['8px 50% 0','заокруглення кутів'],'border-bottom':['1px~solid~#ccc none','рамка знизу'],
  'box-sizing':['border-box content-box','як рахувати розмір'],'box-shadow':['0~4px~12px~rgba(0,0,0,.15) none','тінь'],
  display:['block inline inline-block flex grid none','як показувати елемент'],position:['static relative absolute fixed sticky','спосіб позиціювання'],
  top:['0 10px 50%','відступ від верху'],left:['0 10px 50%','відступ зліва'],right:['0 10px','відступ справа'],bottom:['0 10px','відступ знизу'],
  'z-index':['1 10 100','що вище при накладанні'],
  'justify-content':['flex-start center flex-end space-between space-around space-evenly','розподіл по головній осі'],
  'align-items':['stretch flex-start center flex-end baseline','вирівнювання по поперечній осі'],
  'flex-direction':['row column row-reverse column-reverse','напрямок flex'],'flex-wrap':['nowrap wrap','перенос на новий рядок'],
  flex:['1 1~1~200px none','як елемент росте й стискається'],gap:['10px 20px','проміжок між елементами'],
  'grid-template-columns':['repeat(3,~1fr) 1fr~1fr','стовпці сітки'],
  opacity:['0 0.5 1','прозорість'],cursor:['pointer default not-allowed','вигляд курсора'],overflow:['hidden auto scroll visible','що робити з тим, що не вміщується'],
  visibility:['visible hidden','видимість'],'list-style':['none disc decimal','маркери списку'],'object-fit':['cover contain','як вписати зображення'],
  transition:['all~.3s transform~.2s background~.3s','плавна зміна'],transform:['scale(1.1) rotate(10deg) translateX(10px) translateY(-5px) none','перетворення'],
  animation:['назва~2s~infinite назва~1s~ease','анімація з @keyframes'],'user-select':['none auto','чи можна виділяти текст']
 };
 const PSEUDO=':hover :active :focus :first-child :last-child :nth-child() ::before ::after';
 const AT='@media @keyframes @import';
 /* --- JavaScript: члени об'єктів. 'параметри через | ; опис ; тип результату' або '=prop ; опис ; тип' --- */
 const M=o=>{const r={};for(const k in o){const [p,d,t]=o[k].split(' ; ');r[k]=p==='='?{prop:1,d,r:t}:{p:p?p.split('|'):[],d,r:t}}return r};
 const T={};
 T.element=M({textContent:'= ; текст усередині елемента ; string',innerHTML:'= ; HTML усередині елемента ; string',value:'= ; що введено в поле ; string',
  style:'= ; CSS-стилі елемента ; style',classList:'= ; класи елемента ; classList',disabled:'= ; вимкнений (true/false) ; ',checked:'= ; чи позначено прапорець ; ',
  src:'= ; адреса картинки ; string',href:'= ; адреса посилання ; string',id:'= ; id елемента ; string',className:'= ; класи одним рядком ; string',
  hidden:'= ; сховати (true/false) ; ',children:'= ; дочірні елементи ; nodelist',parentElement:'= ; батьківський елемент ; element',
  addEventListener:'подія|функція ; реакція на подію: "click", "input"… ; ',removeEventListener:'подія|функція ; прибрати реакцію ; ',
  append:'елемент… ; додати в кінець ; ',prepend:'елемент… ; додати на початок ; ',remove:' ; видалити елемент ; ',
  setAttribute:'атрибут|значення ; задати атрибут ; ',getAttribute:'атрибут ; значення атрибута ; string',
  querySelector:'селектор ; перший елемент усередині ; element',querySelectorAll:'селектор ; усі елементи всередині ; nodelist',
  closest:'селектор ; найближчий батьківський за селектором ; element',focus:' ; поставити курсор у поле ; ',click:' ; натиснути програмно ; '});
 T.document=Object.assign({},M({querySelector:'селектор ; перший елемент: "#id", ".клас", "тег" ; element',querySelectorAll:'селектор ; усі елементи за селектором ; nodelist',
  getElementById:'id ; елемент за id (без #) ; element',createElement:'тег ; новий елемент: "li", "div"… ; element',
  body:'= ; елемент <body> ; element',title:'= ; назва вкладки ; string',addEventListener:'подія|функція ; реакція на подію ; '}));
 T.classList=M({add:'клас… ; додати клас ; ',remove:'клас… ; прибрати клас ; ',toggle:'клас ; додати, якщо нема, і прибрати, якщо є ; ',contains:'клас ; чи є клас (true/false) ; '});
 T.style=M({color:'= ; колір тексту ; string',backgroundColor:'= ; колір фону ; string',background:'= ; фон ; string',display:'= ; "none", "block", "flex" ; string',
  width:'= ; ширина: "200px" ; string',height:'= ; висота ; string',fontSize:'= ; розмір шрифту ; string',transform:'= ; "scale(1.2)" ; string',
  opacity:'= ; прозорість 0…1 ; string',left:'= ; відступ зліва ; string',top:'= ; відступ зверху ; string',margin:'= ; зовнішній відступ ; string',
  padding:'= ; внутрішній відступ ; string',border:'= ; рамка ; string',borderRadius:'= ; заокруглення ; string'});
 T.console=M({log:'значення… ; вивести в консоль браузера (F12) ; ',error:'значення… ; вивести помилку ; ',warn:'значення… ; попередження ; ',table:'дані ; вивести таблицею ; ',clear:' ; очистити консоль ; '});
 T.math=M({random:' ; випадкове число від 0 до 1 ; number',floor:'x ; округлити вниз ; number',ceil:'x ; округлити вгору ; number',round:'x ; округлити ; number',
  abs:'x ; модуль числа ; number',max:'a|b… ; найбільше ; number',min:'a|b… ; найменше ; number',sqrt:'x ; квадратний корінь ; number',pow:'x|y ; x у степені y ; number',
  trunc:'x ; відкинути дробову частину ; number',PI:'= ; число π ; number'});
 T.storage=M({setItem:'ключ|значення ; зберегти в браузері (рядком) ; ',getItem:'ключ ; прочитати збережене або null ; string',removeItem:'ключ ; видалити ; ',clear:' ; видалити все ; '});
 T.json=M({stringify:'значення ; перетворити на рядок JSON ; string',parse:'рядок ; перетворити JSON на дані ; '});
 T.string=M({length:'= ; кількість символів ; number',toUpperCase:' ; ВЕЛИКІ ЛІТЕРИ ; string',toLowerCase:' ; малі літери ; string',trim:' ; прибрати пробіли з країв ; string',
  includes:'підрядок ; чи містить (true/false) ; ',indexOf:'підрядок ; позиція або -1 ; number',slice:'початок|кінець ; частина рядка ; string',
  split:'роздільник ; розбити на масив ; array',replace:'що|на_що ; замінити перше входження ; string',replaceAll:'що|на_що ; замінити всі ; string',
  startsWith:'початок ; чи починається з ; ',endsWith:'кінець ; чи закінчується на ; ',repeat:'n ; повторити n разів ; string',
  padStart:'довжина|символ ; доповнити зліва: "5" → "05" ; string',charAt:'позиція ; символ за номером ; string'});
 T.array=M({length:'= ; кількість елементів ; number',push:'елемент… ; додати в кінець ; number',pop:' ; забрати останній ; ',shift:' ; забрати перший ; ',
  unshift:'елемент… ; додати на початок ; number',includes:'елемент ; чи є в масиві ; ',indexOf:'елемент ; позиція або -1 ; number',
  join:'роздільник ; з\'єднати в рядок ; string',slice:'початок|кінець ; частина масиву ; array',splice:'позиція|скільки|нові… ; видалити / вставити ; array',
  forEach:'функція ; для кожного елемента ; ',map:'функція ; новий масив з результатів ; array',filter:'функція ; лише ті, що підходять ; array',
  find:'функція ; перший, що підходить ; ',sort:'функція ; відсортувати ; array',reverse:' ; у зворотному порядку ; array',concat:'масив ; об\'єднати масиви ; array'});
 T.nodelist=M({length:'= ; кількість елементів ; number',forEach:'функція ; для кожного елемента ; '});
 T.number=M({toFixed:'знаків ; рядок з n знаками після коми ; string',toString:' ; перетворити на рядок ; string'});
 T.event=M({target:'= ; елемент, з яким сталася подія ; element',key:'= ; натиснута клавіша: "Enter", "a" ; string',code:'= ; код клавіші: "KeyA", "Space" ; string',
  type:'= ; назва події ; string',clientX:'= ; x курсора ; number',clientY:'= ; y курсора ; number',preventDefault:' ; скасувати дію за замовчуванням ; '});
 T.date=M({getHours:' ; години ; number',getMinutes:' ; хвилини ; number',getSeconds:' ; секунди ; number',getFullYear:' ; рік ; number',
  getDate:' ; день місяця ; number',getDay:' ; день тижня (0 — неділя) ; number',getTime:' ; мілісекунди від 1970 р. ; number',toLocaleDateString:' ; дата текстом ; string',toLocaleTimeString:' ; час текстом ; string'});
 T.window=M({innerWidth:'= ; ширина вікна ; number',innerHeight:'= ; висота вікна ; number',addEventListener:'подія|функція ; "resize", "keydown"… ; ',
  alert:'текст ; вікно з повідомленням ; ',scrollTo:'x|y ; прокрутити ; ',localStorage:'= ; сховище браузера ; storage'});
 T.numberCls=M({isInteger:'значення ; чи ціле число ; ',parseInt:'рядок ; ціле число з рядка ; number',parseFloat:'рядок ; дробове число з рядка ; number'});
 const G=Object.assign(M({
  alert:'текст ; вікно з повідомленням ; ',prompt:'питання|за_замовчуванням ; запитати в користувача (рядок або null) ; string',confirm:'питання ; так → true, ні → false ; ',
  Number:'значення ; перетворити на число ; number',String:'значення ; перетворити на рядок ; string',parseInt:'рядок ; ціле число з рядка ; number',parseFloat:'рядок ; дробове число з рядка ; number',
  isNaN:'значення ; чи це «не число» ; ',setTimeout:'функція|мс ; виконати один раз через мс ; number',setInterval:'функція|мс ; виконувати кожні мс, повертає id ; number',
  clearInterval:'id ; зупинити setInterval ; ',clearTimeout:'id ; скасувати setTimeout ; ',Date:' ; дата й час: new Date() ; date'}),
  {document:{prop:1,d:'сторінка (DOM)',r:'document'},console:{prop:1,d:'консоль браузера',r:'console'},Math:{prop:1,d:'математика',r:'math'},
   localStorage:{prop:1,d:'сховище браузера',r:'storage'},JSON:{prop:1,d:'перетворення даних у рядок і назад',r:'json'},window:{prop:1,d:'вікно браузера',r:'window'}});
 const KW='const let var function return if else for while do of in new true false null undefined break continue typeof switch case default try catch this class'.split(' ');
 const EVENTS={click:'клік',dblclick:'подвійний клік',input:'зміна тексту в полі',change:'зміна значення (після вибору)',submit:'надсилання форми',
  keydown:'натискання клавіші',keyup:'відпускання клавіші',mouseover:'наведення миші',mouseout:'миша пішла з елемента',mouseenter:'миша зайшла',mouseleave:'миша вийшла',
  mousemove:'рух миші',focus:'фокус на полі',blur:'поле втратило фокус',load:'усе завантажилось',DOMContentLoaded:'сторінку побудовано',scroll:'прокрутка',resize:'зміна розміру вікна'};

 /* --- збір імен із коду учня --- */
 const CHAIN=/((?:[A-Za-z_$][\w$]*(?:\([^()]*\)|\[[^\[\]]*\])*\.)*[A-Za-z_$][\w$]*(?:\([^()]*\)|\[[^\[\]]*\])*)$/;
 function resolve(chain,S){
  const parts=chain.split('.');let t=null;
  parts.forEach((raw,i)=>{
   const idx=/\[[^\]]*\]$/.test(raw),n=raw.replace(/(\([^()]*\)|\[[^\[\]]*\])+$/,'');
   if(i===0){
    if(S.types[n])t=S.types[n];else if(n==='Number')t=/\(/.test(raw)?'number':'numberCls';
    else if(G[n])t=G[n].r||null;else if(S.vars.has(n))t=S.types[n]||null;else t=null;
    if(n==='Date'&&/^new\s/.test(chain))t='date';
   }else{const mm=t&&T[t]&&T[t][n];t=mm?mm.r||null:null}
   if(idx)t=t==='array'?null:t==='nodelist'?'element':t==='string'?'string':null;
  });
  return t;
 }
 function infer(rhs,S){
  rhs=rhs.trim();
  if(/^["'`]/.test(rhs))return /^["'`][^"'`]*["'`]\s*$/.test(rhs)||/^[`"']/.test(rhs)?'string':null;
  if(/^\[/.test(rhs))return 'array';if(/^-?\d/.test(rhs))return 'number';if(/^new\s+Date\b/.test(rhs))return 'date';
  const m=/^[A-Za-z_$][\w$]*(?:\([^()]*\)|\[[^\[\]]*\])*(?:\.[A-Za-z_$][\w$]*(?:\([^()]*\)|\[[^\[\]]*\])*)*/.exec(rhs);
  return m?resolve(m[0],S):null;
 }
 function scanJs(code){
  const S={types:{},vars:new Set(),defs:{}};
  code=code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,'');
  for(const m of code.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/g))S.defs[m[1]]={p:m[2].split(',').map(s=>s.trim()).filter(Boolean),d:'твоя функція',own:1};
  for(const m of code.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\s*\(([^)]*)\)|\(([^)]*)\)\s*=>|([A-Za-z_$][\w$]*)\s*=>)/g))
   S.defs[m[1]]={p:(m[2]||m[3]||m[4]||'').split(',').map(s=>s.trim()).filter(Boolean),d:'твоя функція',own:1};
  for(const m of code.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?:=\s*([^;\n]*))?/g)){
   S.vars.add(m[1]);if(m[2]!==undefined&&!S.defs[m[1]]){const t=infer(m[2],S);if(t)S.types[m[1]]=t}
  }
  for(const m of code.matchAll(/\bfor\s*\(\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s+of\s+([A-Za-z_$][\w$.]*)/g)){const t=resolve(m[2],S);if(t==='nodelist')S.types[m[1]]='element';else if(t==='string')S.types[m[1]]='string'}
  for(const m of code.matchAll(/(?:function\s*[\w$]*\s*\(([^)]*)\)|\(([^()]*)\)\s*=>|\b([A-Za-z_$][\w$]*)\s*=>)/g))
   (m[1]||m[2]||m[3]||'').split(',').forEach(x=>{const n=x.split('=')[0].trim();if(/^[A-Za-z_$][\w$]*$/.test(n)){S.vars.add(n);if(/^(e|ev|evt|event)$/.test(n))S.types[n]='event'}});
  for(const m of code.matchAll(/\.forEach\(\s*(?:function\s*\(\s*|\(\s*)?([A-Za-z_$][\w$]*)/g)){
   const before=code.slice(Math.max(0,m.index-120),m.index),c=CHAIN.exec(before);const t=c&&resolve(c[1],S);if(t==='nodelist')S.types[m[1]]='element'}
  return S;
 }
 function sel(html){
  const ids=new Set(),cls=new Set(),tags=new Set();
  html=html.replace(/<!-[-][\s\S]*?-->/g,'');
  for(const m of html.matchAll(/<([a-z][a-z0-9]*)\b([^>]*)>/gi)){tags.add(m[1].toLowerCase());
   const i=/\bid\s*=\s*["']([^"']+)/i.exec(m[2]);if(i)ids.add(i[1]);
   const c=/\bclass\s*=\s*["']([^"']+)/i.exec(m[2]);if(c)c[1].split(/\s+/).filter(Boolean).forEach(x=>cls.add(x))}
  return {ids:[...ids],cls:[...cls],tags:[...tags]};
 }
 function cssNames(css){
  const ids=new Set(),cls=new Set();
  css=css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\{[^{}]*\}/g,'{}');
  for(const m of css.matchAll(/\.([A-Za-z_-][\w-]*)/g))cls.add(m[1]);
  for(const m of css.matchAll(/#([A-Za-z_-][\w-]*)/g))if(!/^[0-9a-f]{3,8}$/i.test(m[1]))ids.add(m[1]);
  return {ids:[...ids],cls:[...cls]};
 }
 const htmlCode=()=>lang==='h'?ta.value:getCode(cur,'h');
 const cssCode=()=>(lang==='c'?ta.value:getCode(cur,'c'))+'\n'+[...htmlCode().matchAll(/<style\b[^>]*>([\s\S]*?)(?:<\/style>|$)/gi)].map(m=>m[1]).join('\n');
 const jsCode=()=>(lang==='j'?ta.value:getCode(cur,'j'))+'\n'+[...htmlCode().matchAll(/<script\b[^>]*>([\s\S]*?)(?:<\/script>|$)/gi)].map(m=>m[1]).join('\n');

 /* --- стан JS до курсора: рядки, коментарі, відкриті дужки --- */
 function jsCtx(text){
  const st=[];let q=null,qs=0,com=0;
  for(let i=0;i<text.length;i++){
   const c=text[i];
   if(com===1){if(c==='\n')com=0;continue}
   if(com===2){if(c==='*'&&text[i+1]==='/'){com=0;i++}continue}
   if(q){if(c==='\\'){i++;continue}if(c===q||c==='\n'&&q!=='`')q=null;continue}
   if(c==='/'&&text[i+1]==='/'){com=1;i++;continue}
   if(c==='/'&&text[i+1]==='*'){com=2;i++;continue}
   if(c==='"'||c==="'"||c==='`'){q=c;qs=i+1;continue}
   if(c==='('||c==='['||c==='{'){const m=c==='('&&CHAIN.exec(text.slice(Math.max(0,i-200),i).replace(/\s+$/,''));st.push({c,callee:m?m[1]:'',arg:0,start:i+1});continue}
   if(c===')'||c===']'||c==='}'){st.pop();continue}
   if(c===','&&st.length){const t=st[st.length-1];t.arg++;t.start=i+1}
  }
  let f=null;for(let k=st.length-1;k>=0;k--)if(st[k].c==='('){f=st[k];break}
  const top=st.length?st[st.length-1]:null;
  return {q,str:q?text.slice(qs):'',com:!!com,frame:f,top};
 }
 function lookup(callee,S){
  const i=callee.lastIndexOf('.');
  const name=(i<0?callee:callee.slice(i+1)).replace(/(\([^()]*\)|\[[^\[\]]*\])+$/,'');
  if(i<0)return S.defs[name]||(G[name]&&!G[name].prop?G[name]:null);
  const t=resolve(callee.slice(0,i),S);
  if(t&&T[t])return T[t][name]&&!T[t][name].prop?T[t][name]:null;
  for(const k of ['element','document','classList','string','array','console','math','storage','json'])if(T[k][name]&&!T[k][name].prop)return T[k][name];
  return null;
 }

 /* --- що підказати в цьому місці --- */
 const ent=(o,f)=>Object.entries(o).map(([n,x])=>[n,f?f(x,n):x]);
 const vals=s=>sp(s).map(v=>[v.replace(/~/g,' '),{d:''}]);
 function cssCands(text,inline){
  // text — CSS від початку файлу / <style> / атрибута style="" до курсора
  if(/\/\*(?![\s\S]*\*\/)/.test(text))return null;
  const clean=text.replace(/\/\*[\s\S]*?\*\//g,m=>' '.repeat(m.length)).replace(/"[^"\n]*"|'[^'\n]*'/g,m=>'"'+' '.repeat(m.length-2)+'"');
  const st=inline?['rule']:[];let last=0;
  for(let i=0;i<clean.length;i++){const c=clean[i];
   if(c==='{'){const h=clean.slice(last,i).trim();st.push(/^@(media|supports)/.test(h)?'group':/^@[\w-]*keyframes/.test(h)?'kf':'rule');last=i+1}
   else if(c==='}'){st.pop();last=i+1}else if(c===';')last=i+1}
  const decl=clean.slice(last),top=st[st.length-1];
  if(/"[^"]*$/.test(decl)||/\/\*/.test(decl))return null;
  let m;
  if(top!=='rule'){
   if(top==='kf'||(decl.match(/\(/g)||[]).length>(decl.match(/\)/g)||[]).length)return null;
   if((m=/(?:^|[\s,])(@[\w-]*)$/.exec(decl)))return {pref:m[1],c:vals(AT).map(([n])=>[n,{d:n==='@media'?'стилі для певної ширини екрана':n==='@keyframes'?'кроки анімації':'підключити інший CSS'}])};
   if((m=/[\w\])*-](:{1,2}[\w-]*)$/.exec(decl)))return {pref:m[1],c:vals(PSEUDO).map(([n])=>[n,{d:{':hover':'під курсором',':active':'під час натискання',':focus':'у фокусі',':nth-child()':'елемент за номером',':first-child':'перший',':last-child':'останній'}[n]||''}])};
   return null;
  }
  if((m=/^\s*([\w-]+)\s*:\s*(?:[^:]*\s)?([\w#().%-]*)$/.exec(decl))){const p=CP[m[1]];return p?{pref:m[2],c:vals(p[0]+' inherit')}:null}
  if((m=/^\s*([a-z-]+)$/.exec(decl)))return {pref:m[1],c:ent(CP,x=>({d:x[1],css:1}))};
  return null;
 }
 function jsCands(text,S){
  const c=jsCtx(text);if(c.com)return null;
  if(c.q){
   // у лапках: назви подій, селектори, класи, теги
   const f=c.frame;if(!f||!f.callee||c.q==='`'||f.arg!==0||text.slice(f.start).trim()[0]!==c.q)return null;
   const fn=f.callee.split('.').pop(),pref=c.str;
   if(fn==='addEventListener')return {pref,c:ent(EVENTS,d=>({d}))};
   const H=sel(htmlCode()),C=cssNames(cssCode());
   if(fn==='getElementById')return {pref,c:H.ids.map(n=>[n,{d:'id з HTML'}])};
   if(/^(add|remove|toggle|contains)$/.test(fn)&&/classList$/.test(f.callee.slice(0,f.callee.lastIndexOf('.'))))return {pref,c:[...new Set([...C.cls,...H.cls])].map(n=>[n,{d:'клас'}])};
   if(fn==='createElement')return {pref,c:ent(TG,x=>({d:x.d}))};
   if(/^(querySelector|querySelectorAll|closest)$/.test(fn))return {pref,c:[...H.ids.map(n=>['#'+n,{d:'id з HTML'}]),...[...new Set([...H.cls,...C.cls])].map(n=>['.'+n,{d:'клас'}]),...H.tags.map(n=>[n,{d:'тег'}])]};
   return null;
  }
  const line=text.slice(text.lastIndexOf('\n')+1);let m;
  if(/\d[\w.]*$/.test(line)&&!/[A-Za-z_$][\w$]*$/.test(line))return null;
  if((m=/\.\s*([A-Za-z_$][\w$]*)?$/.exec(line))){
   const pref=m[1]||'',head=line.slice(0,line.length-m[0].length).replace(/\s+$/,''),ch=CHAIN.exec(head);
   if(!ch)return null;
   const t=resolve(ch[1],S);
   if(t&&T[t])return {pref,c:ent(T[t])};
   if(!pref)return null;
   const u={};for(const k of ['element','string','array','classList'])for(const [n,x] of Object.entries(T[k]))if(!u[n])u[n]=x;
   return {pref,c:ent(u)};
  }
  if((m=/(?:^|[^\w$.])([A-Za-z_$][\w$]*)$/.exec(line))){
   const pref=m[1];
   if(/\b(?:const|let|var|function|class)\s+[\w$]*$/.test(line)||/\bfor\s*\(\s*(?:const|let|var)\s+\w*$/.test(line))return null;
   if(pref.length<2)return null;
   const seen=new Map();
   Object.entries(S.defs).forEach(([n,x])=>seen.set(n,x));
   S.vars.forEach(n=>{if(!seen.has(n))seen.set(n,{prop:1,d:'змінна',own:1})});
   Object.entries(G).forEach(([n,x])=>{if(!seen.has(n))seen.set(n,x)});
   KW.forEach(n=>{if(!seen.has(n))seen.set(n,{kw:1,d:''})});
   return {pref,c:[...seen]};
  }
  return null;
 }
 function htmlCands(text){
  // усередині <style>/<script> — інша мова
  const lc=text.toLowerCase();
  const ci=lc.lastIndexOf('<!-'+'-');if(ci>=0&&ci>lc.lastIndexOf('-->'))return null;
  for(const [tg,l] of [['style','c'],['script','j']]){
   const re=new RegExp('<'+tg+'\\b[^>]*>','gi');let open=-1,mm;while((mm=re.exec(lc)))open=mm.index+mm[0].length;
   if(open>=0&&lc.indexOf('</'+tg,open)<0){const code=text.slice(open);return l==='c'?cssCands(code,false):jsCands(code,scanJs(jsCode()))}
  }
  const lt=text.lastIndexOf('<');if(lt<0||lt<text.lastIndexOf('>'))return null;   // звичайний текст між тегами
  const t=text.slice(lt);let m;
  if((m=/^<(\/?)([a-zA-Z][\w-]*)?$/.exec(t))){
   const pref=m[2]||'';
   if(m[1]){const stack=[];for(const x of text.slice(0,lt).replace(/<!-[-][\s\S]*?-->/g,'').matchAll(/<(\/?)([a-zA-Z][\w-]*)[^>]*>/g)){const n=x[2].toLowerCase();if(VOID.test(n))continue;if(x[1]){const k=stack.lastIndexOf(n);if(k>=0)stack.length=k}else stack.push(n)}
    return stack.length?{pref,c:[[stack[stack.length-1],{d:'закрити тег'}]],close:1}:null}
   return {pref,c:ent(TG,x=>({d:x.d,tag:1}))};
  }
  m=/^<([a-zA-Z][\w-]*)(\s[\s\S]*)?$/.exec(t);if(!m||!m[2])return null;
  const tag=m[1].toLowerCase(),rest=m[2];
  const qs=rest.replace(/"[^"]*"|'[^']*'/g,'');
  if((m=/([\w-]+)\s*=\s*(["'])([^"']*)$/.exec(rest))&&/["'][^"']*$/.test(qs)){
   const at=m[1].toLowerCase(),pref=m[3];
   if(at==='style'){const r=cssCands(pref,true);return r}
   if(at==='class'){const C=cssNames(cssCode()),w=pref.split(/\s+/).pop();return {pref:w,c:C.cls.map(n=>[n,{d:'клас із CSS'}])}}
   if(at==='id'&&tag!=='label'){const C=cssNames(cssCode());return {pref,c:C.ids.map(n=>[n,{d:'id із CSS'}])}}
   if(at==='for')return {pref,c:sel(htmlCode()).ids.map(n=>[n,{d:'id поля'}])};
   if(at==='href'&&tag==='link'&&/stylesheet/i.test(rest))return {pref,c:[['style.css',{d:''}]]};
   const v=AV[tag+' '+at];return v?{pref,c:vals(v)}:null;
  }
  if(/["']/.test(qs)||/=\s*$/.test(rest))return null;
  if((m=/\s([\w-]*)$/.exec(rest))){
   const pref=m[1],used=new Set([...rest.matchAll(/([\w-]+)\s*=/g)].map(x=>x[1].toLowerCase()));
   const own=(TG[tag]?TG[tag].a:[]).concat(sp(GA)).filter(a=>!used.has(a));
   return {pref,c:own.map(a=>[a,{d:AD[a]||'',attr:1}])};
  }
  return null;
 }
 function cands(){
  const s=ta.selectionStart,text=ta.value.slice(Math.max(0,s-6000),s);
  if(lang==='h')return htmlCands(text);
  if(lang==='c')return cssCands(text,false);
  return jsCands(text,scanJs(jsCode()));
 }

 /* --- інтерфейс --- */
 const KEY='lw:ac';
 let on=true;try{on=localStorage.getItem(KEY)!=='0'}catch(e){}
 const box=document.createElement('div');box.className='acl';box.hidden=true;box.setAttribute('role','listbox');
 const tip=document.createElement('div');tip.className='act';tip.hidden=true;
 document.body.append(box,tip);
 let items=[],sel_=0,moved=false,rng=null,cw=0,cur_=null;
 function charW(){
  if(cw)return cw;const cs=getComputedStyle(ta),c=document.createElement('canvas').getContext('2d');
  c.font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;cw=c.measureText('M'.repeat(20)).width/20||8.4;return cw;
 }
 function caretXY(){
  const s=ta.selectionStart,v=ta.value,ls=v.lastIndexOf('\n',s-1)+1,line=(v.slice(0,s).match(/\n/g)||[]).length,r=ta.getBoundingClientRect();
  const cs=getComputedStyle(ta),lh=parseFloat(cs.lineHeight)||21;
  return {x:r.left+parseFloat(cs.paddingLeft)+(s-ls)*charW()-ta.scrollLeft,y:r.top+parseFloat(cs.paddingTop)+line*lh-ta.scrollTop,lh,r};
 }
 function place(el,below){
  const c=caretXY();if(c.y<c.r.top-c.lh/2||c.y>c.r.bottom-c.lh/2){el.hidden=true;return}
  el.style.left='0px';el.style.top='0px';
  const w=el.offsetWidth,h=el.offsetHeight,vw=document.documentElement.clientWidth,vh=innerHeight;
  const x=Math.max(8,Math.min(Math.max(c.r.left,Math.min(c.x,c.r.right))-4,vw-w-8));let y;
  if(below){y=c.y+c.lh+2;if(y+h>vh-4)y=c.y-h-4-(tip.hidden?0:tip.offsetHeight+4)}
  else{y=c.y-h-4;if(y<4)y=c.y+c.lh+2+(box.hidden?0:box.offsetHeight+4)}
  el.style.left=x+'px';el.style.top=Math.max(4,y)+'px';
 }
 const hideList=()=>{box.hidden=true;items=[]};
 const hide=()=>{hideList();tip.hidden=true};
 function sigHTML(sg,name,fr,curArg){
  const ps=sg.p;let a=fr.arg,act=a<ps.length?a:-1;
  if(act<0){const r=ps.findIndex(p=>p.endsWith('…'));if(r>=0&&a>=r)act=r}
  return '<code>'+h_(name)+'(<span>'+ps.map((p,i)=>i===act?'<b>'+h_(p)+'</b>':h_(p)).join(', ')+'</span>)</code>'+(sg.d?'<small>'+h_(sg.d)+'</small>':'');
 }
 function updateTip(){
  const s=ta.selectionStart;if(s!==ta.selectionEnd){tip.hidden=true;return}
  let text=ta.value.slice(Math.max(0,s-6000),s);
  if(lang==='h'){
   const lc=text.toLowerCase(),re=/<script\b[^>]*>/gi;let open=-1,mm;while((mm=re.exec(lc)))open=mm.index+mm[0].length;
   if(open<0||lc.indexOf('<\/script',open)>=0){tip.hidden=true;return}
   const ci=lc.lastIndexOf('<!-'+'-');if(ci>open){tip.hidden=true;return}
   text=text.slice(open);
  }else if(lang!=='j'){tip.hidden=true;return}
  const c=jsCtx(text),fr=c.frame;
  if(c.com||!fr||!fr.callee||c.top&&c.top.c==='{'&&c.top.start>fr.start){tip.hidden=true;return}
  const sg=lookup(fr.callee,scanJs(jsCode()));if(!sg||!sg.p||!sg.p.length){tip.hidden=true;return}
  tip.innerHTML=sigHTML(sg,fr.callee.split('.').pop().replace(/(\([^()]*\)|\[[^\[\]]*\])+$/,''),fr);
  tip.hidden=false;place(tip,false);
 }
 function updateList(){
  const s=ta.selectionStart;if(s!==ta.selectionEnd){hideList();return}
  const r=cands();if(!r){hideList();return}
  const low=r.pref.toLowerCase();
  items=r.c.filter(([n])=>n.toLowerCase().startsWith(low)&&n!==r.pref)
   .sort((a,b)=>(b[1].own?1:0)-(a[1].own?1:0)||(low?a[0].length-b[0].length:0)||(low?a[0].localeCompare(b[0]):0)).slice(0,40);
  if(!items.length){hideList();return}
  cur_=r;rng=[s-r.pref.length,s];sel_=0;moved=false;render();
 }
 function render(){
  box.innerHTML=items.map(([n,x],i)=>'<div class="aci'+(i===sel_?' on':'')+'" data-i="'+i+'" role="option"><code>'+h_(n)+(x.p?'('+')':'')+'</code>'+(x.d?'<span>'+h_(x.d)+'</span>':'')+'</div>').join('');
  box.hidden=false;place(box,true);
  const a=box.children[sel_];if(a)a.scrollIntoView({block:'nearest'});
 }
 let busy=false;
 function accept(i){
  const [n,x]=items[i],r=cur_;hideList();
  busy=true;ta.setSelectionRange(rng[0],rng[1]);
  const v=ta.value,after=v[rng[1]]||'';let t=n,back=0,again=false;
  if(x.p&&!x.prop&&!x.kw&&after!=='('){t=n+'()';back=x.p.length?1:0}
  else if(x.css){t=n+(after===':'?'':': ');again=after!==':'}
  else if(x.attr&&!BOOL.test(n)&&after!=='='){t=n+'=""';back=1;again=true}
  else if(r&&r.close&&after!=='>')t=n+'>';
  ins(t);if(back)ta.setSelectionRange(ta.selectionStart-back,ta.selectionStart-back);
  busy=false;refresh(again);
 }
 function refresh(list){
  if(!on||ta.readOnly){hide();return}
  if(list||!box.hidden)updateList();
  updateTip();
 }
 const TRIG=/[\w$.<\/ "'=:#@-]$/;
 ta.addEventListener('input',e=>{if(busy)return;const d=e.data,it=e.inputType||'';
  refresh((it==='insertText'||it==='insertCompositionText')&&d&&TRIG.test(d)||it==='deleteContentBackward'&&!box.hidden)});
 ta.addEventListener('click',()=>{hideList();refresh(false)});
 ta.addEventListener('keyup',e=>{if(/^(Arrow(Left|Right)|Home|End|PageUp|PageDown)$/.test(e.key)){hideList();refresh(false)}});
 ta.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==ta)hide()},150));
 const repos=()=>{if(!box.hidden)place(box,true);if(!tip.hidden)place(tip,false)};
 ta.addEventListener('scroll',repos);addEventListener('scroll',repos,true);
 addEventListener('resize',()=>{cw=0;hide()});
 box.addEventListener('pointerdown',e=>{e.preventDefault();const r=e.target.closest('.aci');if(r)accept(+r.dataset.i)});
 box.addEventListener('mousedown',e=>e.preventDefault());
 // перехоплюємо клавіші раніше за Tab/Enter редактора
 ta.parentNode.addEventListener('keydown',e=>{
  if(e.target!==ta||!on||ta.readOnly||e.isComposing)return;
  let done=false;
  if(!box.hidden&&items.length){
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){sel_=(sel_+(e.key==='ArrowDown'?1:items.length-1))%items.length;moved=true;render();done=true}
   else if(e.key==='Tab'&&!e.shiftKey||e.key==='Enter'&&moved&&!e.shiftKey&&!e.ctrlKey){accept(sel_);done=true}
   else if(e.key==='Escape'){hideList();done=true}
   else if(e.key==='Enter')hideList();
  }else if(e.key==='Escape'&&!tip.hidden){tip.hidden=true;done=true}
  if(done){e.preventDefault();e.stopPropagation()}
 },true);
 return {hide,get on(){return on},set on(v){on=!!v;try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}if(!on)hide()}};
})();

/* ---------- попередній перегляд ---------- */
let pt;
function schedule(){clearTimeout(pt);pt=setTimeout(preview,400)}
function before(html,tag,add){const i=html.toLowerCase().lastIndexOf(tag);return i<0?html+add:html.slice(0,i)+add+html.slice(i)}
function themeBase(){
 const d=document.documentElement.dataset.theme==='dark';
 const bg=d?'#1f2025':'#fcfcff',tx=d?'#e6e6ee':'#23232e',ln=d?'#ff8a6e':'#c93f18';
 return '<style>/* тема за замовчуванням: перекривається стилями учня */\n:where(:root){color-scheme:'+(d?'dark':'light')+';scrollbar-color:'+(d?'#555a66':'#c3c0d8')+' transparent}\n:where(body){background:'+bg+';color:'+tx+';font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5}\n:where(a){color:'+ln+'}\n</style>\n';
}
/* Перегляд ізольований від сайту, тому localStorage учня живе в пам'яті курсу, доки відкрито сторінку.
   Повідомлення про помилки показуємо внизу сторінки. */
const lsMem={};
const boot=()=>'<script>(()=>{let d='+JSON.stringify(lsMem[cur]||{}).replace(/</g,'\\u003c')+';const s=()=>parent.postMessage({lw:"ls",d},"*"),o={getItem:k=>Object.hasOwn(d,k)?d[k]:null,setItem(k,v){d[k]=String(v);s()},removeItem(k){delete d[k];s()},clear(){d={};s()},key:i=>Object.keys(d)[i]??null,get length(){return Object.keys(d).length}};try{Object.defineProperty(window,"localStorage",{value:o})}catch(e){}'+
 'const w=()=>parent.postMessage({lw:"w",sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth},"*");addEventListener("load",()=>setTimeout(w,60));addEventListener("resize",w);let n=0;addEventListener("error",e=>{if(e.message)parent.postMessage({lw:"err"},"*");if(!e.message||n++>2)return;const p=document.createElement("pre");p.style.color="#c0392b";p.style.whiteSpace="pre-wrap";p.textContent="Помилка: "+e.message.replace(/^Uncaught (\\w*Error: )?/,"");(document.body||document.documentElement).append(p)})})()<\/script>';
/* pvW — чи вміщається сторінка на 360 px (null — ще не перевіряли), pvErr — чи були помилки в JavaScript */
let pvW=null,pvErr=null,ph360=false,edited=false;
addEventListener('message',e=>{if(e.source!==pv.contentWindow||!e.data)return;const m=e.data;
 if(m.lw==='ls'&&m.d&&typeof m.d==='object')lsMem[cur]=m.d;
 else if(m.lw==='err'){pvErr=true;evalChecks(edited)}
 else if(m.lw==='w'){if(pvErr===null)pvErr=false;if(ph360&&m.cw>=300&&m.cw<=360)pvW=m.sw<=m.cw+1;evalChecks(edited)}
});
function setPhone(on){ph360=on;$('#p-pv').classList.toggle('ph3',on);$('#pvP').setAttribute('aria-pressed',on)}
$('#pvP').onclick=()=>{setPhone(!ph360);edited=true;preview()};
function preview(){
 flushSave();
 if(cur>P)return;
 const at=shared?shared.l:cur;if(at<N&&!isEd(at))return;
 pvErr=null;if(ph360)pvW=null;
 let h=getCode(cur,'h');const j=getCode(cur,'j'),dk=document.documentElement.dataset.theme==='dark';
 /* темна тема учня вмикається разом із темою курсу */
 const c=getCode(cur,'c').replace(/\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/g,(m,t)=>(t==='dark')===dk?'(min-width:0px)':'(max-width:0px)');
 h=before(h,'</head>',boot()+themeBase()+'<style>\n'+c.replace(/<\/style/gi,'<\\/style')+'\n</style>\n');
 h=before(h,'</body>','<script>\ntry {\n'+j.replace(/<\/script/gi,'<\\/script')+'\n} catch (e) { document.body.insertAdjacentHTML("beforeend", "<pre style=\\"color:#c0392b\\">Помилка: " + e.message + "</pre>"); parent.postMessage({lw:"err"},"*"); }\n<\/script>\n');
 pv.srcdoc=h;
}

/* ---------- дії ---------- */
function copyText(t){
 return (navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t):Promise.reject()).catch(()=>{
  const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.append(x);x.select();
  const ok=document.execCommand('copy');x.remove();if(!ok)throw new Error('copy');
 });
}
const tryCopy=(t)=>copyText(t).then(()=>toast('Код скопійовано'),()=>toast('Не вдалося скопіювати'));
$('#copy').onclick=()=>tryCopy(ta.value);
$('#pvR').onclick=preview;
$('#pvT').onclick=()=>{setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark',true);preview()};
/* завантаження поточної вкладки: urok-N.html / .css / .js */
$('#dl').onclick=()=>{
 const ext={h:'html',c:'css',j:'js'}[lang],type={h:'text/html',c:'text/css',j:'text/javascript'}[lang];
 const u=URL.createObjectURL(new Blob([ta.value],{type:type+';charset=utf-8'})),a=document.createElement('a');
 a.href=u;a.download=(cur===P?'praktyka-'+(plv+1):'urok-'+(cur+1))+'.'+ext;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Файл збережено');
};
let rstT=0;
$('#reset').onclick=()=>{
 /* у проєкті один код на чотири уроки — питаємо ще раз */
 if(cur<P&&LESSONS[cur].pr&&Date.now()-rstT>6000){rstT=Date.now();toast('Це зітре код проєкту. Щоб підтвердити, натисни ще раз');return}
 rstT=0;pend=null;store.del(codeKey(cur,lang));if(cur<P)store.del(oldKey(cur,lang));loadEditor();preview();toast('Код скинуто')};
$('#tabs').onclick=e=>{const b=e.target.closest('.tab');if(b){lang=b.dataset.l;loadEditor()}};


/* ---------- промо Python ---------- */
const QGO='<svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg>';
const QUESTS=[
 {u:'https://whyuxavier.github.io/it-maysternia/apps/ghost-in-html/',t:'Ghost in HTML',d:'Квест: виправ код сайту й визволи привида',i:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20.5V11a7 7 0 0 1 14 0v9.5l-2.3-1.6-2.4 1.6-2.3-1.6-2.3 1.6-2.4-1.6z" fill="#a9b8ec"/><circle cx="9.5" cy="11" r="1.4" fill="#2b3150"/><circle cx="14.5" cy="11" r="1.4" fill="#2b3150"/><path d="M10.5 14.5h3" stroke="#2b3150" stroke-width="1.4" stroke-linecap="round"/><path d="M1.5 6.5 3.5 5 1.5 3.5M22.5 3.5 20.5 5l2 1.5" stroke="#f0c75e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'},
 {u:'https://whyuxavier.github.io/it-maysternia/apps/bug-storm/',t:'Баг-шторм',d:'Гра й тест: виправ помилки в HTML і CSS',i:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5a3 3 0 0 1 6 0z" fill="#f0c75e"/><rect x="6.5" y="7.5" width="11" height="13" rx="5.5" fill="#6f8ad6"/><path d="M12 8.5v11" stroke="#fff" stroke-width="1.4"/><path d="M6.5 11H3.5M6.5 15H3M7.5 19l-2.5 2M17.5 11h3M17.5 15h3.5M16.5 19l2.5 2M10 4.5 8.5 2.5M14 4.5l1.5-2" stroke="#6f8ad6" stroke-width="1.6" stroke-linecap="round" fill="none"/><circle cx="9.5" cy="12" r="1" fill="#fff"/><circle cx="14.5" cy="16" r="1" fill="#fff"/></svg>'}];
const qcard=q=>'<a class="card qc" href="'+q.u+'" target="_blank" rel="noopener noreferrer"><span class="qi">'+q.i+'</span><span><b>'+esc(q.t)+'</b></span><span class="go">'+QGO+'</span></a>';
const PROMO='<a class="card promo" href="https://whyuxavier.github.io/learn-python-7/" target="_blank" rel="noopener noreferrer"><span class="pi"><svg viewBox="361 102 24 24" aria-hidden="true"><path d="M373 103c-4 0-5 1.4-5 3.2v2.6h5.3v1.3h-7.5c-2.2 0-3.6 1.8-3.6 4.4s1.4 4.4 3.6 4.4h2.2v-3.1c0-2.2 1.3-3.5 3.5-3.5h4.8c1.8 0 3.1-1.3 3.1-3.1v-3c0-1.8-1.8-3.2-6.4-3.2z" fill="#6f8ad6"/><path d="M373 125c4 0 5-1.4 5-3.2v-2.6h-5.3v-1.3h7.5c2.2 0 3.6-1.8 3.6-4.4s-1.4-4.4-3.6-4.4H378v3.1c0 2.2-1.3 3.5-3.5 3.5h-4.8c-1.8 0-3.1 1.3-3.1 3.1v3c0 1.8 1.8 3.2 6.4 3.2z" fill="#f0c75e"/></svg></span><span class="pt"><b>Python з нуля</b></span><span class="btn">Відкрити курс</span></a>';

/* ---------- бонус ---------- */
const NB='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',NF='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',NH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6"/></svg>';
const STAR='<svg viewBox="0 0 24 24"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z"/></svg>';
const TOOLS=[
 ['https://code.visualstudio.com/','Visual Studio Code','Безкоштовний редактор коду'],
 ['https://developer.mozilla.org/uk/','MDN Web Docs','Довідник з HTML, CSS, JS (українською)'],
 ['https://uk.javascript.info/','Сучасний підручник JavaScript','Українською, з прикладами'],
 ['https://codepen.io/','CodePen','Онлайн-пісочниця для вебекспериментів'],
 ['https://jsfiddle.net/','JSFiddle','Швидкі тести HTML/CSS/JS'],
 ['https://caniuse.com/','Can I use','Підтримка можливостей у браузерах'],
 ['https://flexboxfroggy.com/#uk','Flexbox Froggy','Гра для вивчення Flexbox'],
 ['https://flukeout.github.io/','CSS Diner','Гра для вивчення CSS-селекторів'],
 ['https://fonts.google.com/','Google Fonts','Безкоштовні шрифти'],
 ['https://coolors.co/','Coolors','Генератор палітр'],
 ['https://www.figma.com/','Figma','Дизайн інтерфейсів'],
 ['https://github.com/','GitHub','Зберігання коду та публікація сайтів']];
const VIDEO=[
 ['https://www.youtube.com/@freelancerlifestyle','Фрілансер по життю','Верстка сайтів, HTML, CSS, JavaScript і фриланс'],
 ['https://www.youtube.com/@codymoSolo/courses',"Кодимо солов'їною",'HTML, CSS, JavaScript і Astro'],
 ['https://www.youtube.com/@itmentor/courses','ITMENTOR','Створення сайтів, графіка, Scratch, робототехніка'],
 ['https://www.youtube.com/@savchukit1454/courses','SavchukIT','Frontend-розробка та JavaScript'],
 ['https://www.youtube.com/@ProgerSchool/courses','Школа програмування','Python, Java, C#, C++, розробка ігор'],
 ['https://www.youtube.com/@CodeUA/courses','CodeUA','Розробка, тестування, вебдизайн, DevOps']];
const LNK=a=>a.map(x=>'<a class="lk" href="'+x[0]+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x[1])+'</b><span>'+esc(x[2])+'</span></a>').join('');
function bonusHtml(){
 return '<div class="card"><h2>Інструменти веброзробника</h2><div class="lks">'+LNK(TOOLS)+'</div></div>'+
 '<div class="card"><h2>Безкоштовні відеокурси на YouTube</h2><div class="lks">'+LNK(VIDEO)+'</div></div>'+
 '<div class="card"><h2>Що можна створити</h2><p>Ця міні-гра написана лише на HTML, CSS і JavaScript. Лопай бульбашки — клікай або торкайся. Повзунками змінюй кількість і швидкість.</p><div class="gctl"><label>Кількість <input type="range" id="gN" min="1" max="10" step="1"><output id="gNo"></output></label><label>Швидкість <input type="range" id="gV" min="1" max="10" step="1"><output id="gVo"></output></label><button class="ib" id="gSnd" aria-pressed="true"></button></div><canvas id="bg" width="640" height="340" aria-label="Міні-гра: лопай бульбашки"></canvas><div class="bar"><b id="bsc">Лопнуто: 0</b><button class="btn" id="bre">Спочатку</button></div></div>';
}
const SND_ON='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
 SND_OFF='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
let actx=null;
function popSound(){
 if(!store.get('snd',true))return;
 try{
  actx=actx||new (window.AudioContext||window.webkitAudioContext)();
  if(actx.state==='suspended')actx.resume();
  const t=actx.currentTime,o=actx.createOscillator(),g=actx.createGain();
  const f=520+Math.random()*380;
  o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.2,t+.07);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.28,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.13);
  o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.15);
 }catch(e){}
}
function bonusGame(){
 const cv=$('#bg'),x=cv.getContext('2d'),out=$('#bsc'),W=cv.width,H=cv.height;
 const gN=$('#gN'),gV=$('#gV'),sb=$('#gSnd');
 gN.value=store.get('gN',4);gV.value=store.get('gV',4);
 const sync=()=>{$('#gNo').textContent=gN.value;$('#gVo').textContent=gV.value;store.set('gN',+gN.value);store.set('gV',+gV.value)};
 gN.oninput=gV.oninput=sync;sync();
 const sSync=()=>{const on=store.get('snd',true);sb.innerHTML=on?SND_ON:SND_OFF;sb.setAttribute('aria-pressed',on);sb.setAttribute('aria-label',on?'Вимкнути звук':'Увімкнути звук');sb.title=on?'Звук увімкнено':'Звук вимкнено'};
 sb.onclick=()=>{store.set('snd',!store.get('snd',true));sSync()};sSync();
 let score=0,st=[],ps=[],last=0,n=0;
 const cs=getComputedStyle(document.documentElement),C=[cs.getPropertyValue('--ac').trim()||'#ff6b4a',cs.getPropertyValue('--ac2').trim()||'#7ea6d8',cs.getPropertyValue('--mint').trim()||'#8fd1bd'];
 cv.onpointerdown=e=>{
  const b=cv.getBoundingClientRect(),mx=(e.clientX-b.left)*W/b.width,my=(e.clientY-b.top)*H/b.height;
  for(let i=st.length-1;i>=0;i--){const q=st[i];
   if(Math.hypot(q.x-mx,q.y-my)<q.r+8){st.splice(i,1);score++;popSound();out.textContent='Лопнуто: '+score;
    for(let k=0;k<12;k++)ps.push({x:q.x,y:q.y,vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5,l:1,c:q.c});break}}
 };
 $('#bre').onclick=()=>{score=0;st=[];ps=[];out.textContent='Лопнуто: 0'};
 function loop(t){
  if(!cv.isConnected)return;
  if(!document.body.classList.contains('home')){last=t;requestAnimationFrame(loop);return}
  const N=+gN.value,V=+gV.value;if(t-last>1800/N&&st.length<N*3){last=t;st.push({x:30+Math.random()*(W-60),y:-20,r:14+Math.random()*10,v:(.4+Math.random()*.7)*V*.45,c:C[n++%3]})}
  x.clearRect(0,0,W,H);
  st=st.filter(q=>(q.y+=q.v)<H+30);
  st.forEach(q=>{x.globalAlpha=.9;x.fillStyle=q.c;x.beginPath();x.arc(q.x,q.y,q.r,0,6.283);x.fill()});
  ps=ps.filter(p=>(p.l-=.03)>0);
  ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;x.globalAlpha=p.l;x.fillStyle=p.c;x.fillRect(p.x,p.y,4,4)});
  x.globalAlpha=1;requestAnimationFrame(loop);
 }
 requestAnimationFrame(loop);
}

/* ---------- інтерфейс уроків ---------- */
function renderNav(){
 let h='',last=-1;
 LESSONS.forEach((l,i)=>{
  if(l.m!==last){last=l.m;h+='<div class="mod">'+MODS[last]+'</div>'}
  h+='<button class="li'+(done.includes(i)?' d':'')+'" data-i="'+i+'" aria-current="'+(i===cur)+'"><b>'+CHECK+'</b><span>'+(i+1)+'. '+esc(l.sh)+'</span></button>';
 });
 h+='<div class="mod">Практика</div><button class="li'+(pdone.length?' d':'')+'" data-i="'+P+'" aria-current="'+(cur===P)+'"><b>'+CHECK+'</b><span>Практичне завдання</span></button>';
 h+='<div class="mod">Інструменти</div><a class="li lx" href="https://whyuxavier.github.io/html-maysternia/" target="_blank" rel="noopener"><span>HTML Майстерня: писати код без уроків</span></a>';
 $('#nav').innerHTML=h;
 const p=Math.round(done.filter(i=>i<N).length/N*100);
 $('#pct').textContent=p+'%';$('#cnt').textContent='Пройдено '+done.filter(i=>i<N).length+' з '+N;
 $('#pbar').firstElementChild.style.width=p+'%';$('#pbar').setAttribute('aria-valuenow',p);
}
/* ---------- Автоперевірка вимог «Перевір себе» ----------
   Для кожного уроку — правила в тому ж порядку, що й пункти вимог.
   null — учень відмічає сам; функція отримує x = {h, c, j, doc}:
   h/c/j — HTML, CSS і JS учня без коментарів, doc — розібрана сторінка. */
const has=(s,re)=>re.test(s);
/* змінні CSS: [світла тема, темна тема]; contrast — за формулою WCAG */
const cssVars=c=>{
 const rd=(t,o)=>{for(const m of t.matchAll(/:root\s*\{([^}]*)\}/g))for(const d of m[1].matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g))o[d[1]]=d[2].trim();return o};
 let dark='',light='',i=0;const re=/@media[^{]*prefers-color-scheme\s*:\s*dark[^{]*\{/g;let m;
 while((m=re.exec(c))){light+=c.slice(i,m.index);let k=re.lastIndex,n=1;while(k<c.length&&n){if(c[k]==='{')n++;else if(c[k]==='}')n--;k++}dark+=c.slice(re.lastIndex,k-1);i=re.lastIndex=k}
 light+=c.slice(i);return [rd(light,{}),rd(dark,{})]};
const contrast=(a,b)=>{
 const L=v=>{if(!v||!window.CSS||!CSS.supports('color',v))return NaN;const e=document.createElement('i');e.style.color=v;document.body.append(e);const q=getComputedStyle(e).color.match(/[\d.]+/g);e.remove();if(!q||q.length>3&&+q[3]<1)return NaN;
  const f=q.slice(0,3).map(z=>{z/=255;return z<=.03928?z/12.92:((z+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const imgs=x=>[...x.doc.querySelectorAll('img')].filter(i=>(i.getAttribute('src')||'').trim());
const fields=x=>[...x.doc.querySelectorAll('input:not([type=submit]):not([type=button]):not([type=reset]):not([type=hidden]),select,textarea')];
const sameCls=x=>{const n={};x.doc.body&&x.doc.body.querySelectorAll('[class]').forEach(e=>e.classList.forEach(k=>n[k]=(n[k]||0)+1));return Math.max(0,...Object.values(n))};
/* блок «Джерела»: заголовок і хоч якийсь власний текст після нього */
const srcBlock=x=>[...x.doc.querySelectorAll('section,article,footer,div')].some(e=>{const t=e.querySelector('h2,h3');return !!t&&/джерел/i.test(t.textContent)&&e.textContent.replace(t.textContent,'').trim().length>=10});
/* оголошення для селектора поза медіазапитами: {властивість: значення} */
const cssOf=(c,sel)=>{
 let out='',i=0;while(i<c.length){const a=c.indexOf('@',i);if(a<0){out+=c.slice(i);break}
  out+=c.slice(i,a);let k=c.indexOf('{',a);const sc=c.indexOf(';',a);if(k<0||sc>=0&&sc<k){i=sc<0?c.length:sc+1;continue}
  let n=1;k++;while(k<c.length&&n){if(c[k]==='{')n++;else if(c[k]==='}')n--;k++}i=k}
 const o={};for(const m of out.matchAll(/([^{}]+)\{([^}]*)\}/g))if(m[1].split(',').some(q=>q.trim()===sel))for(const d of m[2].split(';')){const p=d.indexOf(':');if(p>0)o[d.slice(0,p).trim().toLowerCase()]=d.slice(p+1).trim()}
 return o};
const isColor=v=>!!(v&&window.CSS&&CSS.supports('color',v));
const cssColor=(x,sel,prop)=>{
 const o=cssOf(x.c,sel),vars=cssVars(x.c)[0];
 let v=prop==='background'?(o['background-color']||o.background||(sel==='body'?cssColor(x,'html','background'):'')):o.color;if(!v)return sel==='h1'&&prop==='color'?cssColor(x,'body','color'):'';
 for(let n=0;n<4&&/var\(/.test(v);n++)v=v.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]*))?\)/g,(m,a,b)=>vars[a]||b||'');
 v=v.replace(/!important/,'').trim();if(isColor(v))return v;
 return (v.match(/#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^)]*\)|[a-z]+/gi)||[]).find(isColor)||''};
const bodyContrast=x=>{const t=cssColor(x,'body','color')||'#000';return contrast(cssColor(x,'body','background')||'#fff',t)};
const stripC=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
const stripJ=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:"'\\])\/\/[^\n]*/g,'$1');
const stripH=s=>s.replace(/<!--[\s\S]*?-->/g,'');

const isBonus=x=>/^\s*Бонус/i.test(String(x));
let chkAll=false,chkT=0;
const AUTO_ICON='<svg class="ai" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/></svg>';
function checkCtx(){
 let h=getCode(cur,'h');const inl=(re)=>[...h.matchAll(re)].map(m=>m[1]).join('\n');
 const c=stripC(getCode(cur,'c')+'\n'+inl(/<style[^>]*>([\s\S]*?)<\/style>/gi)),j=stripJ(getCode(cur,'j')+'\n'+inl(/<script[^>]*>([\s\S]*?)<\/script>/gi));
 h=stripH(h);let doc;try{doc=new DOMParser().parseFromString(h,'text/html')}catch(e){doc=document.implementation.createHTMLDocument('')}
 const at=shared?shared.l:cur;return {h,c,j,doc,v:at<N?les(at,shared&&shared.pr).v:{}};
}
/* пункти, які учень позначає сам */
const manOf=i=>{const a=store.get('man:'+i,[]);return Array.isArray(a)?a:[]};
function evalChecks(fromEdit){
 if(shared||!$('#lesson .chk'))return;
 if(cur===P){evalPractice(fromEdit);return}
 flushSave();
 if(!isEd(cur))return;
 const l=les(cur),rules=l.ru,man=manOf(cur),sub=!!store.get('sub:'+cur,0);let x=null,all=true;
 l.ok.forEach((o,i)=>{
  let a=sub;if(rules[i]==='m')a=man.includes(i);else if(rules[i]){a=false;x=x||checkCtx();try{a=!!rules[i](x)}catch(e){a=false}}
  const on=a,el=$('#lesson .chk input[data-c="'+i+'"]');if(el)el.checked=on;
  if(!isBonus(o)&&!on)all=false;
 });
 if(fromEdit&&all&&!chkAll&&!done.includes(cur)){setDone(cur);toast('Усі вимоги виконано — урок завершено!')}
 chkAll=all;
}
function setDone(i){done=done.concat(i);store.set('done',done);renderNav();
 const m=$('#mark');if(m&&i===cur){m.classList.add('done');m.setAttribute('aria-pressed','true');m.textContent='Виконано'}}
/* ---------- Практичне завдання: випадкова тема сайту, 3 рівні ---------- */
const PLV=['Базовий','Середній','Складний'];
const PLV_NOTE=['Уроки 3–6: текст, списки, зображення, посилання.','Уроки 3–11: + підзаголовки, обидва списки, CSS-оформлення.','Уроки 3–17: + картки, flex, анімація наведення, адаптивність.'];
const PREROLL=2;
/* t — назва теми, d — що має бути на сайті, i — ідеї для вмісту */
const TOPICS=[
 {t:'Рецепт млинців',d:'Сайт із рецептом, за яким будь-хто зможе приготувати млинці.',i:['Список інгредієнтів','Кроки приготування по порядку','Фото готової страви','Посилання на інші рецепти']},
 {t:'Лайфхаки для підготовки до НМТ',d:'Сайт із порадами для старшокласників, як підготуватися до НМТ без стресу.',i:['Список порад','План підготовки по тижнях','Фото робочого місця','Посилання на сайт УЦОЯО й онлайн-тренажери']},
 {t:'Путівник рідним містом',d:'Сайт для туристів: що варто побачити у твоєму місті.',i:['Список цікавих місць','Фото головної пам\'ятки','Порада, як дістатися','Посилання на карту']},
 {t:'Догляд за домашнім улюбленцем',d:'Сайт-пам\'ятка для тих, хто щойно завів кота, собаку чи хом\'ячка.',i:['Що купити перед появою улюбленця','Розпорядок дня','Фото тварини','Посилання на корисні статті']},
 {t:'Моя улюблена гра',d:'Сайт-огляд гри, у яку ти граєш: чим вона цікава й з чого почати новачку.',i:['Опис гри','Список порад для новачків','Скриншот або обкладинка','Посилання на офіційний сайт']},
 {t:'Книга, яку раджу прочитати',d:'Сайт-відгук про книгу, щоб друзі захотіли її прочитати.',i:['Про що книга (без спойлерів)','Список головних героїв','Обкладинка','Посилання, де її знайти']},
 {t:'Тренування вдома',d:'Сайт із простим комплексом вправ, який можна виконати без тренажерів.',i:['Список вправ','Скільки повторів робити','Фото або схема вправи','Посилання на відео з технікою']},
 {t:'Збираємо рюкзак у похід',d:'Сайт-чекліст для першого походу з ночівлею.',i:['Список речей','Що взяти з їжі','Фото спорядження','Посилання на прогноз погоди']},
 {t:'Мій плейлист для навчання',d:'Сайт із музикою, яка допомагає зосередитися.',i:['Список пісень або виконавців','Чому саме ця музика','Обкладинка альбому','Посилання на прослуховування']},
 {t:'Безпека в інтернеті',d:'Сайт із правилами, як захистити свої акаунти й не потрапити на шахраїв.',i:['Список правил','Як створити надійний пароль','Ілюстрація','Посилання на корисні ресурси']},
 {t:'Подорож Сонячною системою',d:'Пізнавальний сайт про планети для молодших школярів.',i:['Список планет по порядку','Цікаві факти','Фото планети','Посилання на сайт NASA']},
 {t:'Домашня пекарня',d:'Сайт невеликої пекарні: меню, ціни й контакти.',i:['Меню з цінами','Як зробити замовлення','Фото випічки','Посилання на соцмережі']},
 {t:'Як зібрати комп\'ютер',d:'Сайт-інструкція для тих, хто вперше збирає ПК.',i:['Список комплектуючих','Кроки збирання','Фото системного блока','Посилання на магазини або огляди']},
 {t:'Сортуємо сміття',d:'Сайт, що пояснює, як правильно сортувати відходи вдома й у школі.',i:['Види відходів','Що куди викидати','Фото контейнерів','Посилання на пункти прийому']},
 {t:'Шкільний гурток',d:'Сайт-запрошення до гуртка (робототехніка, малювання, театр — обери сам).',i:['Чим займаються на гуртку','Розклад занять','Фото з заняття','Посилання на форму запису']},
 {t:'Корисні сайти для навчання',d:'Добірка сайтів, які допомагають учитися.',i:['Список сайтів з описом','Для яких предметів','Скриншот одного з сайтів','Посилання на кожен сайт']},
 {t:'Письменник рідного краю',d:'Сторінка про людину, яка писала там, де ти живеш.',i:['Коротка біографія','Список творів','Портрет з автором і ліцензією','Цитата з посиланням на джерело']},
 {t:'Словник рідкісних слів',d:'Сайт, який повертає до життя забуті українські слова.',i:['Слова з поясненнями','Приклади речень','Ілюстрація','Посилання на словники']},
 {t:'Стрічка часу події',d:'Сайт, де подію видно крок за кроком: що було до, під час і після.',i:['Дати по порядку','Що змінилося','Архівне зображення','Посилання на джерела']},
 {t:'Порівняння джерел',d:'Сайт, що показує, як різні джерела розповідають про одну подію.',i:['Таблиця: хто, коли, що пише','Де джерела збігаються','Чому є розбіжності','Посилання на кожне джерело']},
 {t:'Журнал спостережень',d:'Сайт із твоїми вимірами: погода, рослина, зірки або щось інше.',i:['Таблиця з даними','Як ти вимірював','Фото','Висновок']},
 {t:'Калькулятор для формули',d:'Сайт, який рахує за формулою і пояснює, що вона означає.',i:['Формула і її величини','Поля для чисел','Приклад із життя','Де це використовують']},
 {t:'Тренажер або гра',d:'Проста гра або тренажер, у який захочеться зіграти ще раз.',i:['Правила','Кнопка старту','Підрахунок очок','Найкращий результат']},
 {t:'Каталог із пошуком',d:'Сайт, у якому легко знайти потрібне: книги, деталі, ігри чи фільми.',i:['Картки з описами','Поле пошуку','Скільки знайдено','Посилання на подробиці']},
 {t:'Портфоліо',d:'Сайт із найкращими роботами або досягненнями.',i:['Хто ти і що вмієш','Галерея робіт','Опис кожної роботи','Як з тобою зв\'язатися без зайвих даних']},
 {t:'Афіша події',d:'Сайт концерту, виставки чи змагань, який переконає прийти.',i:['Що, де й коли','Програма','Фото або плакат','Як потрапити']}
];
/* приклади тем для кожного профілю з навчальної програми */
const PTOP={lit:[5,16,17],soc:[2,18,19],sci:[20,21,10],stem:[22,23,14],art:[24,6,25]};
/* тема сайту: з переліку або власна (prac[0].own) */
function myTopic(){const s=prac[0]||{};if(s.own)return {t:s.own,d:'Сайт на власну тему.',i:[]};const n=pst(0).t;return n>=0?TOPICS[n]:null}
const topicList=pick=>{const m=PTOP[prof]||[],bt=i=>'<button type="button" class="pt-btn'+(i===pick?' on':'')+'" data-p="'+i+'">'+esc(TOPICS[i].t)+'</button>';
 return (m.length?'<h3 class="sub">Для твого профілю</h3><div class="plist">'+m.map(bt).join('')+'</div><details class="more"'+(pick>=0&&!m.includes(pick)?' open':'')+'><summary>Інші теми</summary>':'')+'<div class="plist">'+TOPICS.map((t,i)=>i).filter(i=>!m.includes(i)).map(bt).join('')+'</div>'+(m.length?'</details>':'')};
const cnt=(doc,s)=>doc.querySelectorAll(s).length;
const txtN=(doc,s)=>[...doc.querySelectorAll(s)].filter(e=>e.textContent.trim()).length;
const liN=(doc,s)=>Math.max(0,...[...doc.querySelectorAll(s)].map(e=>e.querySelectorAll(':scope>li').length));
const imgOk=doc=>[...doc.querySelectorAll('img')].some(i=>(i.getAttribute('src')||'').trim()&&(i.getAttribute('alt')||'').trim());
const lnkN=doc=>[...doc.querySelectorAll('a[href]')].filter(a=>a.getAttribute('href').trim()&&a.getAttribute('href').trim()!=='#').length;
const usedCls=x=>[...x.c.matchAll(/\.([a-zA-Z_][\w-]*)[^{};]*\{([^}]*)\}/g)].filter(m=>{try{return !!x.doc.querySelector('.'+CSS.escape(m[1]))}catch(e){return false}});
const struct=x=>/<!doctype html>/i.test(x.h)&&/<head[\s>]/i.test(x.h)&&/<body[\s>]/i.test(x.h)&&x.doc.title.trim().length>0;
/* вимоги рівнів: [текст, перевірка]; «Бонус:» — необов'язкова */
const PREQ=[
 [['Структура сторінки і назва вкладки в <title>',struct],
  ['Заголовок <h1> з назвою сайту',x=>txtN(x.doc,'h1')>=1],
  ['Щонайменше 2 абзаци <p> з текстом',x=>txtN(x.doc,'p')>=2],
  ['Список <ul> або <ol> щонайменше з 4 пунктів',x=>liN(x.doc,'ul,ol')>=4],
  ['Зображення <img> з атрибутом alt',x=>imgOk(x.doc)],
  ['Посилання <a href> на корисний сайт',x=>lnkN(x.doc)>=1],
  ['Бонус: важливе слово виділено <strong>',x=>!!x.doc.querySelector('strong,b')]],
 [['Структура, <title> і заголовок <h1>',x=>struct(x)&&txtN(x.doc,'h1')>=1],
  ['Щонайменше 2 підзаголовки <h2> і 3 абзаци <p>',x=>txtN(x.doc,'h2')>=2&&txtN(x.doc,'p')>=3],
  ['Маркований <ul> і нумерований <ol> списки',x=>liN(x.doc,'ul')>=2&&liN(x.doc,'ol')>=2],
  ['Зображення з alt і 2 посилання, одне з target="_blank"',x=>imgOk(x.doc)&&lnkN(x.doc)>=2&&!!x.doc.querySelector('a[target="_blank"]')],
  ['CSS: колір тексту, шрифт і фон сторінки',x=>has(x.c,/(^|[;{\s])color\s*:/)&&has(x.c,/font-family\s*:/)&&has(x.c,/background(-color)?\s*:/)],
  ['CSS: блок із класом, у якого є padding і border-radius',x=>usedCls(x).some(m=>/padding\s*:/.test(m[2])&&/border-radius\s*:/.test(m[2]))],
  ['Бонус: тінь box-shadow',x=>has(x.c,/box-shadow\s*:/)]],
 [['Структура, <title>, <h1> і щонайменше 2 підзаголовки <h2>',x=>struct(x)&&txtN(x.doc,'h1')>=1&&txtN(x.doc,'h2')>=2],
  ['Список, зображення з alt і 2 посилання',x=>liN(x.doc,'ul,ol')>=3&&imgOk(x.doc)&&lnkN(x.doc)>=2],
  ['Щонайменше 3 картки з однаковим класом',x=>{const n={};x.doc.body&&x.doc.body.querySelectorAll('[class]').forEach(e=>e.classList.forEach(k=>n[k]=(n[k]||0)+1));return Object.values(n).some(v=>v>=3)}],
  ['Картки в контейнері з display: flex, gap і flex-wrap',x=>has(x.c,/display\s*:\s*flex/)&&has(x.c,/\bgap\s*:/)&&has(x.c,/flex-wrap\s*:\s*wrap|flex-flow\s*:[^;}]*wrap/)],
  ['Ефект при наведенні: :hover і transition',x=>has(x.c,/:hover/)&&has(x.c,/transition\s*:/)],
  ['Адаптивність: @media (max-width: …)',x=>has(x.c,/@media[^{]*max-width/)],
  ['Бонус: кнопка з JavaScript, яка щось змінює на сторінці',x=>has(x.j,/addEventListener\s*\(|onclick\s*=/)]]
];
let plv=store.get('plv',0);if(!(plv>=0&&plv<=2))plv=0;
let prac=store.get('prac',{});if(typeof prac!=='object'||!prac)prac={};
let pdone=store.get('pdone',[]);if(!Array.isArray(pdone))pdone=[];
const pst=lv=>{const s=prac[lv]||{};return {t:Number.isInteger(s.t)&&TOPICS[s.t]?s.t:-1,r:+s.r||0,seen:Array.isArray(s.seen)?s.seen:[]}};
const pTopic=()=>shared&&shared.l===P?shared.t:pst(plv).t;
function pStarter(l){
 const t=TOPICS[pst(plv).t];
 if(l==='h')return D(t?t.t:'Мій сайт','    <!-- Тема: '+(t?t.t:'—')+'. Створи сайт тут -->');
 if(l==='c')return plv?'/* Стилі твого сайту */\n':'';
 return plv===2?'// Бонус: додай кнопку, яка щось змінює на сторінці\n':'';
}
function pChecks(lv){
 let x=null;
 return PREQ[lv].map(r=>{let a=false;try{x=x||checkCtx();a=!!r[1](x)}catch(e){}return a});
}
function evalPractice(fromEdit){
 if(!$('#lesson .chk'))return;
 flushSave();
 const res=pChecks(plv);let all=true;
 res.forEach((a,i)=>{const el=$('#lesson .chk input[data-c="'+i+'"]');if(el)el.checked=a;if(!isBonus(PREQ[plv][i][0])&&!a)all=false});
 if(fromEdit&&all&&!chkAll&&!pdone.includes(plv)){pdone=pdone.concat(plv);store.set('pdone',pdone);renderNav();
  const m=$('#pstat');if(m)m.hidden=false;toast('Сайт готовий — практичне завдання виконано!')}
 chkAll=all;
}
const chkList=(lv,res)=>'<ul class="chk">'+PREQ[lv].map((r,i)=>'<li><label><input type="checkbox" data-c="'+i+'" disabled tabindex="-1"'+(res&&res[i]?' checked':'')+'><span>'+esc(r[0])+'</span></label></li>').join('')+'</ul>';
const DICE='<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.1"/><circle cx="15" cy="15" r="1.1"/><circle cx="15" cy="9" r="1.1"/><circle cx="9" cy="15" r="1.1"/></svg>';
function topicCard(t){return '<p class="ptd">'+esc(t.d)+'</p>'+(t.i.length?'<h3 class="sub">Ідеї для вмісту</h3><ul class="pid">'+t.i.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>':'')}
/* Практична робота: один екран — обрати тему, змінити, підтвердити; далі сайт створюємо в HTML Майстерні */
let pEditing=false,pPick=-1;
const workshopUrl=t=>'https://whyuxavier.github.io/html-maysternia/#proj='+encodeURIComponent(JSON.stringify({name:'Практична робота — '+t.t,html:'<h1>'+t.t+'</h1>\n  <p>'+t.d+'</p>\n  <!-- Створи сайт тут -->'}));
function renderPractice(){
 const conf=pst(0).t,mine=myTopic(),list=!mine||pEditing;
 let h='<div class="lp" id="p-tk"><div class="card"><h2 class="t">Практична робота</h2>';
 if(!list){
  const t=mine;
  h+='<p class="pln">Тему підтверджено. Сайт створюємо в HTML Майстерні.</p></div>'+
   '<div class="card task"><span class="pk">Твоя тема</span><div class="ptopic">'+esc(t.t)+'</div>'+topicCard(t)+
   '<h2>Що має бути на сайті</h2><ul class="chk">'+PREQ[0].map(r=>'<li><span>'+esc(r[0])+'</span></li>').join('')+'</ul>'+
   '<div class="prow2"><button class="btn" id="pChange">Змінити тему</button><a class="btn pr" href="'+workshopUrl(t)+'" target="_blank" rel="noopener">Відкрити в HTML Майстерні</a></div></div>';
 }else{
  const sel=pPick>=0?TOPICS[pPick]:null;
  h+='<p class="pln">Обери тему свого сайту і підтверди її.</p></div>'+
   '<div class="card">'+topicList(pPick)+'</div>';
  if(sel)h+='<div class="card task"><span class="pk">Обрано</span><div class="ptopic">'+esc(sel.t)+'</div>'+topicCard(sel)+
   '<div class="prow2"><button class="btn pr" id="pConfirm">Підтвердити тему</button>'+(mine?'<button class="btn" id="pKeep">Залишити «'+esc(mine.t)+'»</button>':'')+'</div></div>';
 }
 h+='<div class="nav"><button class="btn ib" id="prev" aria-label="Попередній урок" title="Попередній урок">'+NB+'</button><span class="sp"></span><button class="btn pr ib" id="next" aria-label="На головну" title="На головну">'+NH+'</button></div></div>';
 $('#lesson').innerHTML=h;
 document.querySelectorAll('#lesson .lp').forEach(p=>p.hidden=false);
 $('#prev').onclick=()=>go(N-1);$('#next').onclick=()=>showHome();
 const ch=$('#pChange');if(ch)ch.onclick=()=>{pEditing=true;pPick=conf;renderPractice()};
 const kp=$('#pKeep');if(kp)kp.onclick=()=>{pEditing=false;pPick=-1;renderPractice()};
 const cf=$('#pConfirm');if(cf)cf.onclick=()=>{prac[0]={t:pPick,r:0,seen:[]};store.set('prac',prac);pEditing=false;pPick=-1;renderPractice();toast('Тему підтверджено: '+TOPICS[pst(0).t].t)};
 document.querySelectorAll('#lesson [data-p]').forEach(bt=>bt.onclick=()=>{pPick=+bt.dataset.p;renderPractice()});
}
/* ---------- урок 1: сучасні тренди вебу (без редактора коду) ---------- */
const FACTS=[
 {q:'JavaScript користуються 62 % опитаних розробників.',f:1,w:'Є хто, коли і скільки: Stack Overflow, 2026 рік, десятки тисяч відповідей.',u:'https://stackoverflow.blog/2026/10/06/the-results-of-the-2026-developer-survey-are-here/'},
 {q:'Наш конструктор за 10 секунд створить ідеальний сайт без жодної помилки!',f:0,w:'Обіцянка «ідеально» й «жодної помилки» без перевірки. Хто це виміряв?'},
 {q:'Лише 31 % мобільних сайтів мають достатній контраст тексту.',f:1,w:'Дослідження Web Almanac 2025 перевірило мільйони сайтів.',u:'https://almanac.httparchive.org/en/2025/accessibility'},
 {q:'ШІ вже повністю замінив програмістів.',f:0,w:'Джерела немає. Дані кажуть інше: 66 % опитаних розробників користуються ШІ-помічниками, тобто працюють разом із ними.',u:'https://stackoverflow.blog/2026/10/06/the-results-of-the-2026-developer-survey-are-here/'},
 {q:'Цей шрифт зробить твій сайт удвічі популярнішим.',f:0,w:'Немає ні дослідження, ні пояснення, як рахували популярність.'},
 {q:'Перевірку на текстовий опис проходять 69 % зображень на сайтах.',f:1,w:'Web Almanac 2025. Отже, майже третину картинок незрячі люди «не бачать».',u:'https://almanac.httparchive.org/en/2025/accessibility'},
 {q:'Анімація подобається 100 % користувачів.',f:0,w:'«100 %» майже завжди реклама. Комусь від руху на екрані стає зле, тому в системі є налаштування «зменшити рух».'},
 {q:'Сайт можна встановити на телефон, і він працюватиме без інтернету.',f:1,w:'Це легко перевірити самому: відкрий панель керування цього курсу й натисни «Встановити застосунок».'}];
let inA=store.get('in:a',[]),inS=store.get('in:s',[]);if(!Array.isArray(inA))inA=[];if(!Array.isArray(inS))inS=[];
let inY=2006,inD=innerWidth<620?'dph':'dpc';
const inText=()=>String(store.get('in:t','')||'');
const inOk=()=>[inS.includes(2006)&&inS.includes(2026),FACTS.every((f,i)=>inA[i]===0||inA[i]===1),inText().trim().length>=20];
const SITE_=y=>y===2006?
 '<div class="s06"><div class="s06h">*** ПЕКАРНЯ «КОЛОСОК» ***</div><div class="s06b"><div class="s06m"><u>Головна</u><u>Ціни</u><u>Гостьова книга</u></div><div class="s06c"><b>Ласкаво просимо на наш сайт!!!</b><p>Хліб та булочки щодня з 8:00. Замовлення за телефоном або факсом.</p><p class="s06n">НОВИНКА! Круасани</p><p>Ви 1024-й відвідувач</p></div></div><div class="s06f">Найкраще дивитися в Internet Explorer 6, 1024 × 768</div></div>':
 '<div class="s26"><div class="s26h"><b>Колосок</b><span>Меню</span><span>Контакти</span></div><div class="s26t">Свіжий хліб щоранку</div><div class="s26p">Печемо з 8:00. Замов онлайн і забери без черги.</div><span class="s26b">Замовити</span><div class="s26g"><i><em></em>Хліб</i><i><em></em>Круасан</i><i><em></em>Булочка</i></div></div>';
const NOTE={2006:'Ширина незмінна, літери дрібні, меню зі звичайного підкресленого тексту. На телефоні сторінка просто зменшується.',2026:'Макет підлаштовується під екран, текст великий, головна дія помітна одразу.'};
function forecastCard(){const t=inText().trim();return t?'<div class="card fc"><h2>Твій прогноз з уроку 1</h2><p>'+esc(t)+'</p><p class="pln">Що вже змінилося, поки тривав курс?</p></div>':''}
function renderIntro(){
 const l=les(0),n=FACTS.findIndex((f,i)=>inA[i]!==0&&inA[i]!==1);
 if(!inS.includes(inY)){inS=inS.concat(inY);store.set('in:s',inS)}
 $('#lesson').innerHTML='<div class="lp" id="p-tk"><div class="card"><h2 class="t">'+esc(l.t)+'</h2><p>'+esc(l.task)+'</p></div>'+
 deckCard(0)+'<div class="card" id="inTN"></div>'+
 '<div class="card"><h2>Що змінює веб зараз</h2><div class="trs">'+l.cm.map(c=>'<div class="tr"><b>'+esc(c[0])+'</b><span>'+esc(c[1])+'</span></div>').join('')+'</div></div>'+
 '<div class="card" id="inF"></div>'+
 '<div class="card"><h2>Веб через 5 років</h2><label class="fl" for="inT">Через 5 років сайти…, бо…</label><textarea class="fi" id="inT" rows="4" maxlength="600" placeholder="Мій прогноз">'+esc(inText())+'</textarea><p class="pln" id="inTs"></p></div>'+
 '<div class="nav"><button class="btn ib" id="prev" aria-label="Попередній урок" title="Попередній урок" disabled>'+NB+'</button><span class="sp"></span><button class="btn pr ib" id="next" aria-label="Наступний урок" title="Наступний урок">'+NF+'</button></div></div>';
 introSite();introFact(n);deckWatch();
 $('#inT').oninput=e=>{store.set('in:t',e.target.value);introDone()};
 $('#next').onclick=()=>go(1);introDone(true);
}
function introDone(quiet){
 const ok=inOk().every(Boolean),s=$('#inTs');
 if(s)s.textContent=inOk()[2]?'Збережено. Повернешся до прогнозу в уроці 35.':'Напиши щонайменше одне речення.';
 if(ok&&!done.includes(0)){done=done.concat(0);store.set('done',done);renderNav();if(!quiet)toast('Урок завершено!')}
}
function introSite(){
 const seg=(id,a,v)=>'<div class="seg" id="'+id+'">'+a.map(x=>'<button type="button" data-v="'+x[0]+'" aria-pressed="'+(String(x[0])===String(v))+'">'+x[1]+'</button>').join('')+'</div>';
 $('#inTN').innerHTML='<div class="inh"><h2>Тоді й тепер</h2>'+seg('inY',[[2006,'2006'],[2026,'2026']],inY)+seg('inD',[['dpc','Комп\'ютер'],['dph','Телефон']],inD)+'</div>'+
 '<div class="frm '+inD+'" role="img" aria-label="Сайт вигаданої пекарні, '+inY+' рік"><div class="scr">'+SITE_(inY)+'</div></div><p class="pln">'+NOTE[inY]+'</p>';
 $('#inY').onclick=e=>{const b=e.target.closest('button');if(!b)return;inY=+b.dataset.v;if(!inS.includes(inY)){inS=inS.concat(inY);store.set('in:s',inS)}introSite();introDone();$('#inY [aria-pressed=true]').focus()};
 $('#inD').onclick=e=>{const b=e.target.closest('button');if(!b)return;inD=b.dataset.v;introSite();$('#inD [aria-pressed=true]').focus()};
}
function introFact(i,ans){
 const box=$('#inF'),right=FACTS.filter((f,k)=>inA[k]===f.f).length;
 if(i<0||i>=FACTS.length){
  box.innerHTML='<h2>Факт чи реклама?</h2><p class="big">Правильно '+right+' з '+FACTS.length+'</p><p class="pln">Перевіряючи новину, шукай три відповіді: хто дослідив, коли і скільки сайтів чи людей.</p><button class="btn" id="inR">Спробувати ще раз</button>';
  $('#inR').onclick=()=>{inA=[];store.set('in:a',inA);introFact(0)};return}
 const f=FACTS[i],on=ans!==undefined;
 box.innerHTML='<div class="inh"><h2>Факт чи реклама?</h2><span class="pln">'+(i+1)+' з '+FACTS.length+'</span></div><p class="big">'+esc(f.q)+'</p>'+
 (on?'<div class="fb '+(ans===f.f?'ok':'no')+'" role="status"><b>'+(ans===f.f?'Правильно: ':'Ні, ')+(f.f?'це факт.':'це реклама.')+'</b> '+esc(f.w)+(f.u?' <a href="'+f.u+'" target="_blank" rel="noopener noreferrer">Джерело</a>':'')+'</div><button class="btn pr" id="inN">'+(i===FACTS.length-1?'Результат':'Наступна')+'</button>':
 '<div class="ab"><button class="btn" data-a="1">Факт</button><button class="btn" data-a="0">Реклама</button></div>');
 if(on){$('#inN').onclick=()=>{introFact(i+1);const b=box.querySelector('button');if(b)b.focus()};$('#inN').focus({preventScroll:true})}
 else box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{inA[i]=+b.dataset.a;store.set('in:a',inA);introFact(i,inA[i]);introDone()});
}
/* сторінки зі слайдами: slides/<назва>.html; назва — поле sl в уроці, ss — з якого слайда відкрити */
/* слайди всередині уроку; якщо не завантажились (немає інтернету) — картка ховається */
const deckCard=i=>!LESSONS[i].sl?'':'<div class="card deck" id="bk-sl"><h2>Презентація</h2><div class="dkf"><iframe src="slides/'+LESSONS[i].sl+'?embed=1'+(LESSONS[i].ss?'#'+LESSONS[i].ss:'')+'" title="Презентація до уроку" loading="lazy" allow="fullscreen" allowfullscreen></iframe></div></div>';
function deckWatch(){
 const f=$('#bk-sl iframe');if(!f||location.protocol==='file:')return;
 f.onload=()=>{let ok=false;try{const d=f.contentDocument;ok=d.URL==='about:blank'||!!d.getElementById('pl')}catch(e){}$('#bk-sl')&&($('#bk-sl').hidden=!ok)};
}
function renderLesson(){
 $('#lhn').textContent='';document.body.classList.toggle('prk',cur===P);document.body.classList.toggle('intro',!isEd(cur));document.body.classList.toggle('dm',cur<N&&!!LESSONS[cur].dm);
 if(!shared)ta.readOnly=cur===P;
 if(cur===P){renderPractice();return}
 if(!isEd(cur)){({intro:renderIntro,plan:renderPlan,talk:renderTalk,self:renderSelf,res:renderReserve})[LESSONS[cur].kind]();return}
 const l=les(cur),d=done.includes(cur),man=manOf(cur);
 $('#lesson').innerHTML=
 '<div class="lp book" id="p-th" role="dialog" aria-label="Теорія уроку" hidden>'+
 '<div class="bkh"><span>Теорія</span><b>'+esc(l.t)+'</b><button class="btn bkx" id="bkX" aria-label="Закрити теорію" title="Закрити (Esc)">✕</button></div>'+
 deckCard(cur)+
 '<div class="card" id="bk-th">'+l.th+'</div>'+
 '<div class="card" id="bk-cm"><h2>Команди та теги</h2>'+l.cm.map(c=>'<div class="cmd"><code>'+esc(c[0])+'</code><span>'+esc(c[1])+'</span></div>').join('')+'</div>'+
 (l.ex?'<div class="card" id="bk-ex"><div class="exh"><h2>Приклад коду</h2><button class="btn cpx" id="cpex">Копіювати</button></div><pre><code>'+esc(l.ex)+'</code></pre></div>':'')+
 '<button class="btn pr tonext" id="toTask">Закрити теорію</button></div>'+
 '<div class="lp" id="p-tk" role="tabpanel" aria-labelledby="t-tk">'+
 '<div class="card task"><h2 class="t">'+esc(l.t)+'</h2><p><b>'+esc(l.task)+'</b></p><h3 class="sub">Вимоги</h3><ul class="chk">'+
  l.ok.map((x,i)=>{const m=l.ru[i]==='m';return '<li'+(m?' class="mck" title="Познач, коли зробиш"':' title="Перевіряється автоматично"')+'><label><input type="checkbox" data-c="'+i+'"'+(m?' data-m'+(man.includes(i)?' checked':''):' disabled tabindex="-1"')+'><span>'+esc(x)+(m?'':AUTO_ICON)+'</span></label></li>'}).join('')+'</ul>'+
 (l.bp?'<button class="btn pr" id="cpbp">Копіювати HTML-структуру</button>':'')+
 '<p class="bookl">'+BOOKI+'Не пам\'ятаєш, як це працює? <a href="#" data-book="th">Пояснення</a> · <a href="#" data-book="cm">Команди та теги</a>'+(l.ex?' · <a href="#" data-book="ex">Приклад коду</a>':'')+'</p></div>'+(CARDS[l.bot]?CARDS[l.bot]():'')+(CARDS[l.top]?CARDS[l.top]():'')+
 '<div class="nav"><button class="btn ib" id="prev" aria-label="Попередній урок" title="Попередній урок"'+(cur?'':' disabled')+'>'+NB+'</button><span class="sp"></span>'+
 '<button class="btn'+(d?' done':'')+'" id="mark" aria-pressed="'+d+'">'+(d?'Виконано':'Завершити')+'</button>'+
 '<button class="btn pr ib" id="next" aria-label="Наступний урок" title="Наступний урок">'+NF+'</button></div></div>';
 $('#lhn').append($('#lesson .nav')); // кнопки уроку — у шапці, щоб завжди були на видноті
 setTab('tk',true);deckWatch();
 $('#toTask').onclick=()=>setTab('tk');$('#bkX').onclick=()=>setTab('tk');
 document.querySelectorAll('#lesson [data-book]').forEach(a=>a.onclick=e=>{e.preventDefault();openBook(a.dataset.book)});
 $('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
 $('#mark').onclick=()=>{done=done.includes(cur)?done.filter(x=>x!==cur):done.concat(cur);store.set('done',done);renderNav();renderLesson();toast(done.includes(cur)?'Урок завершено':'Позначку знято')};
 chkAll=false;setTimeout(()=>evalChecks(false),0);
 document.querySelectorAll('#lesson [data-m]').forEach(b=>b.onchange=()=>{const i=+b.dataset.c,a=manOf(cur).filter(v=>v!==i);if(b.checked)a.push(i);store.set('man:'+cur,a);evalChecks(true)});
 bindCards();
 if(l.bp)$('#cpbp').onclick=()=>copyText(BP).then(()=>toast('Структуру скопійовано'),()=>toast('Не вдалося скопіювати'));
 if(l.ex)$('#cpex').onclick=()=>copyText(l.ex).then(()=>toast('Приклад скопійовано'),()=>toast('Не вдалося скопіювати'));
}
/* ---------- картки уроків без готового правила: нотатки, тема, макет, захист ---------- */
const field=(k,label,ph,rows)=>'<label class="fl" for="n-'+k+'">'+esc(label)+'</label><textarea class="fi" id="n-'+k+'" data-n="'+k+'" rows="'+(rows||2)+'" maxlength="600" placeholder="'+esc(ph||'')+'">'+esc(note(k))+'</textarea>';
const LVL=['Бачу код уперше','Щось уже пробував','Робив сторінки'];
const LVL_T=['Починай із готового коду й дивись у «Теорію»: там є приклад до кожного завдання.','Спробуй виконати вимоги без підказок, а «Теорію» відкривай лише для перевірки.','Виконуй бонуси й обери складніший проєкт: пошук, збереження даних, власна гра.'];
const CARDS={
 roles:()=>'<div class="card"><h2>Хто робить сайти</h2><div class="trs">'+[['Дизайнер макета','Вирішує, що де стоятиме. Спробуєш в уроці 29.'],['Розробник інтерфейсу','Пише код. Уроки 30–32.'],['Контент-редактор','Відповідає за тексти, зображення й ліцензії. Урок 30.'],['Тестувальник','Шукає помилки й перевіряє доступність. Урок 33.']].map(r=>'<div class="tr"><b>'+r[0]+'</b><span>'+r[1]+'</span></div>').join('')+'</div></div>'+
  '<div class="card"><h2>Мій досвід</h2><div class="seg wr" id="lvl" role="group" aria-label="Мій досвід">'+LVL.map((t,i)=>'<button type="button" data-v="'+i+'" aria-pressed="'+(store.get('lvl',-1)===i)+'">'+t+'</button>').join('')+'</div><p class="pln" id="lvlT">'+(LVL_T[store.get('lvl',-1)]||'')+'</p></div>',
 topic:()=>{const s=prac[0]||{};return '<div class="card" id="tpc"><h2>Тема мого сайту</h2>'+topicList(s.own?-1:pst(0).t)+'<label class="fl" for="own">Або своя тема</label><input class="fi" id="own" maxlength="60" value="'+esc(s.own||'').replace(/"/g,'&quot;')+'"></div>'+
  '<div class="card"><h2>Чесна робота</h2><div class="trs"><div class="tr"><b>Можна</b><span>Довідник, MDN, свої роботи, обговорення ідей.</span></div><div class="tr"><b>Можна, якщо вказати</b><span>Чужий код, зображення, шрифт, допомога однокласника.</span></div><div class="tr"><b>Не можна</b><span>Здавати чуже як своє й користуватися ШІ.</span></div></div></div>'},
 why:()=>'<div class="card"><h2>Поясни два своїх рішення</h2>'+field('why:a','Рішення 1','Я зробив(-ла) так, бо…')+field('why:b','Рішення 2','Я зробив(-ла) так, бо…')+'</div>',
 peer:()=>'<div class="card"><h2>Відгук, який я отримав(-ла)</h2>'+field('peer:a','Мені було легко…')+field('peer:b','Мені завадило…')+field('peer:c','Раджу спробувати…')+'</div>'
};
/* відповіді, які йдуть учителю разом із кодом */
const NOTES={'why:a':'Рішення 1','why:b':'Рішення 2','pl:who':'Для кого сайт','pl:need':'Що потрібно цій людині','peer:a':'Було легко','peer:b':'Завадило','peer:c':'Радять'};
const notesFor=i=>{if(i>=P)return [];const l=LESSONS[i],ks=l.bot==='why'?['why:a','why:b']:l.pr?['pl:who','pl:need'].concat(l.bot==='peer'?['peer:a','peer:b','peer:c']:[]):[];
 return ks.filter(k=>note(k).trim()).map(k=>[NOTES[k],note(k).trim()])};
function bindCards(after){
 document.querySelectorAll('#lesson [data-n]').forEach(t=>t.oninput=()=>{store.set('n:'+t.dataset.n,t.value);after?after():evalChecks(true)});
 const lv=$('#lvl');if(lv)lv.onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=+b.dataset.v;store.set('lvl',v);lv.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#lvlT').textContent=LVL_T[v]};
 const tp=$('#tpc');if(tp){
  const set=o=>{prac[0]=o;store.set('prac',prac);tp.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',!o.own&&+b.dataset.p===o.t));evalChecks(true)};
  tp.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{$('#own').value='';set({t:+b.dataset.p,r:0,seen:[]})});
  $('#own').oninput=e=>{const v=e.target.value.trim();set(v.length>=3?{t:-1,own:v}:{t:-1})}}
}
const navRow=(mark)=>'<div class="nav"><button class="btn ib" id="prev" aria-label="Попередній урок" title="Попередній урок">'+NB+'</button><span class="sp"></span>'+
 '<button class="btn'+(done.includes(cur)?' done':'')+'" id="mark" aria-pressed="'+done.includes(cur)+'">'+(done.includes(cur)?'Виконано':'Завершити')+'</button>'+
 '<button class="btn pr ib" id="next" aria-label="'+(cur===N-1?'На головну':'Наступний урок')+'" title="'+(cur===N-1?'На головну':'Наступний урок')+'">'+(cur===N-1?NH:NF)+'</button></div>';
function wideLesson(html,after){
 const l=les(cur);
 $('#lesson').innerHTML='<div class="lp" id="p-tk"><div class="card"><h2 class="t">'+esc(l.t)+'</h2><p>'+esc(l.task)+'</p></div>'+html+deckCard(cur)+navRow()+'</div>';
 $('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>cur===N-1?showHome():go(cur+1);
 $('#mark').onclick=()=>{if(done.includes(cur)){done=done.filter(x=>x!==cur);store.set('done',done);renderNav();const m=$('#mark');m.classList.remove('done');m.setAttribute('aria-pressed','false');m.textContent='Завершити';toast('Позначку знято')}else{setDone(cur);toast('Урок завершено')}};
 bindCards(after);deckWatch();
}
const autoDone=ok=>{if(ok&&!done.includes(cur)){setDone(cur);toast('Урок завершено!')}};
/* --- урок 29: задум і макет --- */
const planB=()=>{const a=store.get('pl:b',[]);return Array.isArray(a)?a.filter(k=>BLOCKS.some(b=>b[0]===k)):[]};
const blk=k=>BLOCKS.find(b=>b[0]===k);
const planOk=()=>note('pl:who').trim().length>=10&&note('pl:need').trim().length>=10&&planB().length>=4&&!!store.get('pl:m',0);
function renderPlan(){
 const t=myTopic();
 wideLesson('<div class="card"><h2>Картка проєкту</h2><p class="ptopic">'+esc(t?t.t:'Тему ще не обрано')+'</p><button class="btn" id="plT">'+(t?'Змінити тему':'Обрати тему')+'</button>'+
  field('pl:who','Для кого цей сайт?','Наприклад: шестикласники, які вперше йдуть у гурток')+field('pl:need','Що цій людині потрібно на сайті?','Наприклад: швидко дізнатися, коли й куди приходити')+'</div>'+
  '<div class="card" id="plM"></div>'+
  '<div class="card"><h2>Обов\'язковий мінімум</h2><ul class="pid"><li>Щонайменше чотири змістові блоки й навігація</li><li>Зображення з описом</li><li>Адаптивність: телефон і комп\'ютер</li><li>Одна інтерактивна дія</li><li>Блок «Джерела»</li></ul><ul class="chk"><li class="mck"><label><input type="checkbox" id="plP"'+(store.get('pl:m',0)?' checked':'')+'><span>Макет для телефона й комп\'ютера намальовано на папері</span></label></li></ul></div>',()=>autoDone(planOk()));
 $('#plT').onclick=()=>go(1);
 $('#plP').onchange=e=>{store.set('pl:m',e.target.checked?1:0);autoDone(planOk())};
 planMock();
}
const UP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',XI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function planMock(){
 const a=planB(),t=myTopic(),row=(k,i)=>'<li><span>'+esc(blk(k)[1])+'</span><button type="button" class="btn ib" data-up="'+i+'" aria-label="Вище: '+esc(blk(k)[1])+'"'+(i?'':' disabled')+'>'+UP+'</button><button type="button" class="btn ib" data-rm="'+i+'" aria-label="Прибрати: '+esc(blk(k)[1])+'">'+XI+'</button></li>';
 const wf=c=>'<div class="wf '+c+'" aria-hidden="true"><i class="wh">'+esc(t?t.t:'Мій сайт')+'</i><i>Меню</i><div>'+a.map(k=>'<i>'+esc(blk(k)[1])+'</i>').join('')+'</div><i>Джерела</i></div>';
 $('#plM').innerHTML='<h2>Макет</h2><p class="pln">Обери щонайменше чотири блоки й постав головне вище.</p><div class="plist">'+BLOCKS.filter(b=>!a.includes(b[0])).map(b=>'<button type="button" class="pt-btn" data-add="'+b[0]+'">'+esc(b[1])+'</button>').join('')+'</div>'+
  (a.length?'<ol class="plo">'+a.map(row).join('')+'</ol><div class="wfs">'+wf('m')+wf('d')+'</div>':'');
 const put=n=>{store.set('pl:b',n);planMock();autoDone(planOk())};
 $('#plM').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=planB(),d=b.dataset;
  if(d.add)n.push(d.add);else if(d.rm!==undefined)n.splice(+d.rm,1);else if(d.up!==undefined&&+d.up>0)n.splice(+d.up-1,0,n.splice(+d.up,1)[0]);put(n)};
}
/* стартова розмітка проєкту — з картки й макета */
function projectHtml(){
 const t=myTopic(),n=t?t.t:'Мій сайт',a=planB().length?planB():['about','list','gallery','links'],safe=s=>esc(s).replace(/--/g,'—');
 return D(safe(n),'    <!-- Для кого: '+safe(note('pl:who')||'допиши в уроці 29')+' -->\n    <header>\n        <h1>'+safe(n)+'</h1>\n        <nav>\n            <!-- <a href="#'+a[0]+'">'+blk(a[0])[1]+'</a> -->\n        </nav>\n    </header>\n\n    <main>\n'+
  a.map(k=>'        <section id="'+k+'">\n            <h2>'+blk(k)[1]+'</h2>\n            <!-- '+blk(k)[2]+' -->\n        </section>\n').join('\n')+'\n        <section id="sources">\n            <h2>Джерела</h2>\n            <!-- Автори, ліцензії, хто допомагав -->\n        </section>\n    </main>\n\n    <footer>\n    </footer>');
}
/* --- урок 34: захист --- */
let tmId=0,tmL=180;
function renderTalk(){
 clearInterval(tmId);tmId=0;tmL=180;
 const ks=['tk:a','tk:b','tk:c','tk:d'];
 wideLesson('<div class="card"><h2>План виступу</h2>'+field('tk:a','1. Для кого сайт і яку потребу розв\'язує',note('pl:who')||'')+field('tk:b','2. Що показати насамперед','Одна дія, заради якої варто відкрити сайт')+field('tk:c','3. Рішення, яким я пишаюся','Я зробив(-ла) так, бо…')+field('tk:d','4. Що б я покращив(-ла)')+'</div>'+
  '<div class="card tm"><h2>Репетиція</h2><div class="big" id="tmV" role="timer">3:00</div><button class="btn pr" id="tmB">Почати</button><p class="pln">Після виступу буде одне запитання про будь-який фрагмент твого коду.</p></div>',()=>autoDone(ks.every(k=>note(k).trim().length>=10)));
 const show=()=>{const v=$('#tmV');if(!v){clearInterval(tmId);tmId=0;return}v.textContent=Math.floor(tmL/60)+':'+String(tmL%60).padStart(2,'0')};
 $('#tmB').onclick=()=>{const b=$('#tmB');if(tmId){clearInterval(tmId);tmId=0;tmL=180;show();b.textContent='Почати';return}
  const end=Date.now()+180000;b.textContent='Спочатку';tmId=setInterval(()=>{tmL=Math.max(0,Math.round((end-Date.now())/1000));show();if(!tmL){clearInterval(tmId);tmId=0;tmL=180;const x=$('#tmB');if(x)x.textContent='Ще раз';toast('Три хвилини минули')}},250)};
}
/* --- урок 35: прогноз і самооцінювання --- */
function renderSelf(){
 const get=()=>{const a=store.get('rub',[]);return Array.isArray(a)?a:[]};
 const chk=()=>autoDone(RUBRIC.every((r,i)=>[0,1,2].includes(get()[i]))&&note('ref').trim().length>=10);
 wideLesson(forecastCard()+'<div class="card"><h2>Оціни свій сайт</h2><div id="rub"></div></div><div class="card"><h2>Підсумок року</h2>'+field('ref','Що мені сподобалося робити найбільше?','Малювати макет, писати код, шукати помилки…',3)+'</div>',chk);
 const draw=()=>{const a=get(),all=RUBRIC.every((r,i)=>[0,1,2].includes(a[i])),sum=a.reduce((x,y)=>x+(y||0),0);
  $('#rub').innerHTML=RUBRIC.map((r,i)=>'<fieldset class="rb"><legend>'+esc(r[0])+'</legend>'+[2,1,0].map(p=>'<label><input type="radio" name="r'+i+'" value="'+p+'"'+(a[i]===p?' checked':'')+'><b>'+p+'</b><span>'+esc(r[3-p])+'</span></label>').join('')+'</fieldset>').join('')+
   '<p class="big" role="status">'+(all?'Моя оцінка: '+Math.max(1,sum)+' з 12':'')+'</p>'+(all?'<p class="pln">Якщо вчитель оцінив інакше на 2 бали чи більше, це привід поговорити.</p>':'')};
 draw();
 $('#rub').onchange=e=>{const i=+e.target.name.slice(1),p=+e.target.value,a=RUBRIC.map((r,k)=>get()[k]??null);a[i]=p;store.set('rub',a);draw();const f=$('#rub input[name=r'+i+'][value="'+p+'"]');if(f)f.focus({preventScroll:true});chk()};
}
/* --- урок 36: резерв --- */
function renderReserve(){
 const left=LESSONS.map((l,i)=>i).filter(i=>i!==cur&&!done.includes(i));
 wideLesson('<div class="card"><h2>'+(left.length?'Ще не завершено':'Усі уроки завершено')+'</h2>'+(left.length?'<div class="stl rs">'+left.map(i=>'<button class="ml" data-go="'+i+'"><b>'+(i+1)+'</b><span>'+esc(LESSONS[i].sh)+'</span></button>').join('')+'</div>':'<p>Можна повторити будь-яку тему або зіграти.</p>')+'</div><div class="qs">'+QUESTS.map(q=>qcard(q)).join('')+'</div>'+PROMO);
 document.querySelectorAll('#lesson [data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
}
let mtReady=false;
function go(i){if(i<0||i>P)return;flushSave();cur=i;store.set('cur',i);lang='h';pvW=null;pvErr=null;edited=false;renderNav();renderLesson();loadEditor();preview();closeMenu();window.scrollTo(0,0);$('#lw').scrollTop=0;if(typeof setMt==='function'&&mtReady)setMt('tk');syncHash()}
$('#nav').onclick=e=>{const b=e.target.closest('.li');if(!b||b.dataset.i===undefined)return;hideSide();go(+b.dataset.i)};

/* ---------- «Завдання» + теорія-книжечка ---------- */
/* урок одразу відкривається завданням; «Теорія» — панель збоку поверх редактора */
const BOOKI='<svg class="bki" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 0-2 2z"/><path d="M20 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2z"/></svg>';
let ltab='tk';
function setTab(t,fresh){
 ltab=t;const open=t==='th'&&cur!==P;
 const hd=document.querySelector('header');document.documentElement.style.setProperty('--bk-top',(hd?Math.max(0,hd.getBoundingClientRect().bottom):64)+'px');
 document.body.classList.toggle('bookon',open);if(open)document.documentElement.style.setProperty('--bk-w',Math.max(440,innerWidth-$('.ws').getBoundingClientRect().left+8)+'px');
 const th=$('#p-th'),tk=$('#p-tk');if(tk)tk.hidden=false;if(th)th.hidden=!open;
 const bt=$('#t-th'),tt=$('#t-tk');
 if(tt){tt.setAttribute('aria-selected','true');tt.tabIndex=0;tt.innerHTML='Завдання'+(done.includes(cur)?'<i aria-label="виконано"></i>':'')}
 if(bt){bt.setAttribute('aria-selected','false');bt.setAttribute('aria-pressed',open);bt.classList.toggle('on',open);bt.innerHTML=BOOKI+'Теорія'}
 if(open&&th)th.scrollTop=0;
}
function openBook(sec){
 setTab('th');const el=$('#bk-'+sec),th=$('#p-th');if(!el||!th)return;
 th.scrollTop=el.getBoundingClientRect().top-th.getBoundingClientRect().top+th.scrollTop-56;
}
$('#ltabs').onclick=e=>{const b=e.target.closest('.tab');if(!b)return;if(b.dataset.t==='th')setTab(ltab==='th'?'tk':'th');else setTab('tk')};
$('#ltabs').onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setTab(ltab==='th'?'tk':'th')}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&ltab==='th'&&!document.querySelector('dialog[open]')&&(typeof modal==='undefined'||modal.hidden)){setTab('tk')}});

/* ---------- головна сторінка ---------- */
/* головна: як у курсі Python 7 — заголовок, три модулі з уроками і практика */
const STI={
 wb:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
 html:'<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>',
 css:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/></svg>',
 js:'<svg viewBox="0 0 24 24"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg>',
 pr:'<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="3"/><path d="M8 10l3 2-3 2M13 14h3"/></svg>'
};
function renderHome(){
 const started=done.length>0||cur>0;
 $('#startTx').textContent=!started?'Почати навчання':cur===P?'Продовжити практику':'Продовжити: урок '+(cur+1);
 const nx=LESSONS.findIndex((l,i)=>!done.includes(i));
 const lesson=i=>'<button class="ml'+(done.includes(i)?' d':'')+(i===nx?' nx':'')+'" data-i="'+i+'"><b>'+(done.includes(i)?CHECK:(i+1))+'</b><span>'+esc(LESSONS[i].sh)+'</span></button>';
 const stage=(t,ic,ids)=>{const dn=ids.filter(i=>done.includes(i)).length;
  return '<div class="card stg'+(dn===ids.length?' full':'')+'"><div class="sth"><span class="sti">'+STI[ic]+'</span><div class="stn"><b>'+esc(t)+'</b>'+
   '<div class="stb"><i style="width:'+Math.round(dn/ids.length*100)+'%"></i></div></div></div><div class="stl">'+ids.map(lesson).join('')+'</div></div>'};
 const of=m=>LESSONS.map((l,i)=>i).filter(i=>LESSONS[i].m===m);
 const extra='<button class="ml'+(done.includes(P)?' d':'')+'" data-i="'+P+'"><b>'+(done.includes(P)?CHECK:'★')+'</b><span>Практичне завдання</span></button>';
 $('#mods').innerHTML=['wb','html','css','js','pr'].map((ic,m)=>stage(MODS[m],ic,of(m))).join('').replace(/<\/div><\/div>$/,extra+'</div></div>');
}
/* окреме посилання на кожен урок: …/learn-web/#lesson-3-first-web-page (назви — SLUGS у kurs.js); старі #urok/3 теж працюють.
   Давні посилання #urok-3 (коли уроків було 16) ведуть на ту саму тему в новій нумерації. */
const LH=i=>i===P?'#practice':'#lesson-'+(i+1)+(SLUGS[i]?'-'+SLUGS[i]:'');
const hashLesson=()=>{if(location.hash==='#practice'||location.hash==='#praktyka')return P;const w=/^#lesson-(\d+)(?:-[a-z0-9-]*)?$/.exec(location.hash);if(w)return +w[1]-1;const m=/^#urok([-/])(\d+)$/.exec(location.hash);if(!m)return -1;if(m[1]==='/')return +m[2]-1;const o=O16[m[2]-1];return o&&+m[2]<=16?o[0]:-1};
const isCourse=()=>location.hash==='#course'||hashLesson()>=0;
let routed=false;
function syncHash(){if(routed&&!shared&&isCourse()&&location.hash!==LH(cur))history.replaceState(null,'',location.pathname+location.search+LH(cur))}
let homeSeen=false;
function route(){
 if(location.hash.startsWith('#s=')){openShared(location.hash.slice(3));return}
 if(shared){shared=null;document.body.classList.remove('sv');ta.readOnly=false;go(cur)}
 const h=hashLesson();if(h>=0&&h<=P&&h!==cur)go(h);
 routed=true;syncHash();
 const c=isCourse();
 document.body.classList.toggle('home',!c);
 /* після переходу з головної сторінки перегляд малюємо щойно панель стала видимою */
 if(c){requestAnimationFrame(()=>{if(isCourse())preview()});if(!prof)askProf()}
 snowSync();
 if(!c)renderHome();
 window.scrollTo(0,0);
}
function openCourse(i){if(i!==undefined&&i!==cur)go(i);if(isCourse())route();else location.hash=LH(cur).slice(1)}
function showHome(){if(isCourse()||shared)history.pushState(null,'',location.pathname+location.search);route()}
$('#mods').onclick=e=>{const b=e.target.closest('.ml');if(b)openCourse(+b.dataset.i)};
$('#start').onclick=()=>openCourse();
$('#logo').onclick=showHome;$('#homeBtn').onclick=showHome;
addEventListener('popstate',route);addEventListener('hashchange',route);
$('#bonus').innerHTML=bonusHtml();bonusGame();
/* після вибору уроку меню ховається й на ПК; відкрити знову — кнопкою ☰ */
function hideSide(){if(!matchMedia('(max-width:1100px)').matches&&!ui.side){ui.side=true;store.set('ui',ui);applyUI();$('#menu').setAttribute('aria-expanded','false')}}
function closeMenu(){$('#side').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
const ui=store.get('ui',{});if(ui.side===undefined)ui.side=true; // меню уроків відкривається кнопкою ☰
function applyUI(){
 [['lw','lw'],['ed','p-ed'],['pv','p-pv']].forEach(([k,id])=>{
  $('#'+id).classList.remove('shut');
 });
 $('main').classList.toggle('nol',!!ui.lw);
 $('.app').classList.toggle('noside',!!ui.side);
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.cv');if(!b)return;ui[b.dataset.k]=!ui[b.dataset.k];store.set('ui',ui);applyUI()});
$('#menu').onclick=()=>{
 if(matchMedia('(max-width:1100px)').matches){const o=$('#side').classList.toggle('open');$('#menu').setAttribute('aria-expanded',o)}
 else{ui.side=!ui.side;store.set('ui',ui);applyUI();$('#menu').setAttribute('aria-expanded',!ui.side)}
};
function setFs(v){v=[1,1.15,1.3].includes(+v)?+v:1;document.documentElement.style.setProperty('--fs',v);store.set('fs',v);
 document.querySelectorAll('#fsz button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===v))}
$('#fsz').onclick=e=>{const b=e.target.closest('button');if(b)setFs(b.dataset.v)};
setFs(store.get('fs',1));
/* ---------- профіль ---------- */
const prm=$('#prm');
$('#profS').innerHTML=PROFILES.map(p=>'<option value="'+p[0]+'">'+esc(p[1])+'</option>').join('');
$('#prl').innerHTML=PROFILES.map(p=>'<button type="button" class="btn" data-v="'+p[0]+'">'+esc(p[1])+'</button>').join('');
function syncProf(){$('#profS').value=prof}
function setProf(v){flushSave();prof=v;store.set('prof',v);syncProf();if(!shared){go(cur);if(!isCourse())renderHome()}}
function askProf(){prm.hidden=false;$('#prl button').focus()}
$('#prl').onclick=e=>{const b=e.target.closest('button');if(!b)return;prm.hidden=true;setProf(b.dataset.v)};
prm.onkeydown=e=>{if(e.key!=='Tab')return;const a=[...prm.querySelectorAll('button')],f=e.shiftKey?a[0]:a[a.length-1];if(document.activeElement===f){e.preventDefault();(e.shiftKey?a[a.length-1]:a[0]).focus()}};
$('#profS').onchange=e=>{setProf(e.target.value);toast('Профіль: '+PROFILES.find(p=>p[0]===prof)[1])};
syncProf();
const modal=$('#modal');
function openInfo(){modal.hidden=false;$('#mclose').focus()}
function closeInfo(){modal.hidden=true;$('#info').focus()}
const rz=$('#rz'),mainEl=$('main');
/* ширина коду (ліворуч) і висота завдання (праворуч); подвійний клік повертає звичайний розмір */
function setCw(w){const m=mainEl.getBoundingClientRect().width-32-22-380;w=Math.max(320,Math.min(w,m));mainEl.style.setProperty('--cw',w+'px');ui.cw=w}
const drag=(el,cls,mv0)=>{el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);document.body.classList.add(cls);
 const mv=mv0(e),up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);document.body.classList.remove(cls);store.set('ui',ui)};
 el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}};
drag(rz,'drag',()=>ev=>setCw(ev.clientX-mainEl.getBoundingClientRect().left-19));
rz.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setCw($('#p-ed').getBoundingClientRect().width+(e.key==='ArrowRight'?24:-24));store.set('ui',ui)}};
rz.ondblclick=()=>{mainEl.style.removeProperty('--cw');delete ui.cw;store.set('ui',ui)};
const rzh=$('#rzh'),wsEl=$('.ws'),lwH=()=>$('#lw').getBoundingClientRect().height;
function setTr(v){v=Math.max(.15,Math.min(.8,v));wsEl.style.setProperty('--tr',(v*100).toFixed(1)+'%');wsEl.classList.add('sized');ui.tr=v}
drag(rzh,'dragy',e=>{const y0=e.clientY,h0=lwH();return ev=>setTr((h0+ev.clientY-y0)/wsEl.getBoundingClientRect().height)});
rzh.onkeydown=e=>{if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;e.preventDefault();setTr((lwH()+(e.key==='ArrowDown'?40:-40))/wsEl.getBoundingClientRect().height);store.set('ui',ui)};
rzh.ondblclick=()=>{wsEl.classList.remove('sized');wsEl.style.removeProperty('--tr');delete ui.tr;store.set('ui',ui)};
if(ui.tr)setTr(ui.tr);
/* телефон: внизу перемикач «Завдання · Код · Перегляд» */
function setMt(t){document.body.dataset.mt=t;document.querySelectorAll('#mt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
 if(t==='pv')preview();if(t==='ed')updateGutter()}
$('#mt').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(ltab==='th')setTab('tk');setMt(b.dataset.t)};
/* перегляд на весь екран */
function setPf(on){document.body.classList.toggle('pvfull',on);const b=$('#pvF');b.setAttribute('aria-pressed',on);b.title=on?'Звичайний розмір (Esc)':'Перегляд на весь екран';b.setAttribute('aria-label',b.title)}
$('#pvF').onclick=()=>setPf(!document.body.classList.contains('pvfull'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('pvfull')){setPf(false);$('#pvF').focus()}});
/* ---------- прогрес: файл і шкільний режим ---------- */
$('#schB').hidden=!SCH;$('#schB').onclick=()=>openInfo();
$('#acT').checked=AC.on;$('#acT').onchange=e=>{AC.on=e.target.checked};
$('#schT').checked=SCH;
$('#schT').onchange=e=>{try{if(e.target.checked){localStorage.setItem(SKEY,'1');wipe(localStorage)}else localStorage.removeItem(SKEY)}catch(x){}location.reload()};
$('#pSave').onclick=()=>{
 const data={};keysOf(ST).forEach(k=>{data[k.slice(K.length)]=ST.getItem(k)});
 const d=new Date(),dt=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const b=new Blob([JSON.stringify({app:K,v:1,d:Date.now(),data})],{type:'application/json'});
 const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download='learn-web-progres-'+dt+'.json';
 document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(l.href),1000);toast('Прогрес збережено у файл');
};
$('#pLoad').onclick=()=>$('#pFile').click();
$('#pFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 f.text().then(t=>{const j=JSON.parse(t);if(!j||j.app!==K||typeof j.data!=='object')throw 0;
  wipe(ST);Object.keys(j.data).forEach(k=>{try{ST.setItem(K+k,String(j.data[k]))}catch(x){}});location.reload()})
 .catch(()=>toast('Це не файл прогресу цього курсу'));
};
$('#info').onclick=openInfo;$('#mclose').onclick=closeInfo;modal.onclick=e=>{if(e.target===modal)closeInfo()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();if(!modal.hidden)closeInfo();if(!shm.hidden)closeShare()}});

/* ---------- здача роботи посиланням ---------- */
const b64u=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const ub64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const b=atob(s+'==='.slice((s.length+3)%4));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const pipe=(u,t)=>new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer().then(b=>new Uint8Array(b));
async function pack(o){
 const u=new TextEncoder().encode(JSON.stringify(o));
 if(window.CompressionStream){try{return '1'+b64u(await pipe(u,new CompressionStream('deflate-raw')))}catch(e){}}
 return '0'+b64u(u);
}
async function unpack(s){
 let u=ub64(decodeURIComponent(s.slice(1)));
 if(s[0]==='1'){if(!window.DecompressionStream)throw new Error('old');u=await pipe(u,new DecompressionStream('deflate-raw'))}
 return JSON.parse(new TextDecoder().decode(u));
}
const shm=$('#shm');
function openShare(){
 $('#shl').textContent=cur===P?'Практичне завдання · '+PLV[plv]+(pst(plv).t>=0?' · '+TOPICS[pst(plv).t].t:''):'Урок '+(cur+1)+'. '+LESSONS[cur].sh;
 $('#shn').value=store.get('name','');$('#shres').hidden=true;$('#shgo').style.display='';shm.hidden=false;$('#shn').focus();
}
function closeShare(){shm.hidden=true;$('#share').focus()}
const mm=$('#mm'),moreB=$('#more');
function closeMore(){mm.hidden=true;moreB.setAttribute('aria-expanded','false')}
moreB.onclick=e=>{e.stopPropagation();mm.hidden=!mm.hidden;moreB.setAttribute('aria-expanded',!mm.hidden);if(!mm.hidden)mm.querySelector('.mi').focus()};
mm.addEventListener('click',()=>closeMore());
document.addEventListener('click',e=>{if(!mm.hidden&&!e.target.closest('.more'))closeMore()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mm.hidden){closeMore();moreB.focus()}});
$('#share').onclick=openShare;$('#shclose').onclick=closeShare;shm.onclick=e=>{if(e.target===shm)closeShare()};
$('#shn').oninput=()=>{$('#shres').hidden=true;$('#shgo').style.display=''};
$('#shn').onkeydown=e=>{if(e.key==='Enter')$('#shgo').click()};
$('#shgo').onclick=async()=>{
 const n=$('#shn').value.trim().replace(/\s+/g,' ');
 if(n.length<3){toast('Введи прізвище та ім\'я');$('#shn').focus();return}
 store.set('name',n);
 const o={v:3,n,l:cur,pr:prof,d:Date.now(),h:getCode(cur,'h'),c:getCode(cur,'c'),j:getCode(cur,'j')};
 if(cur===P){o.p=plv;o.t=pst(plv).t}
 const nt=notesFor(cur);if(nt.length)o.nt=nt;
 const url=location.origin+location.pathname+'#s='+await pack(o);
 $('#shu').value=url;$('#shres').hidden=false;$('#shgo').style.display='none';$('#shcp').focus();
 if(cur!==P&&!store.get('sub:'+cur,0)){store.set('sub:'+cur,1);evalChecks(true)}
};
$('#shcp').onclick=()=>copyText($('#shu').value).then(()=>toast('Посилання скопійовано'),()=>{$('#shu').select();toast('Скопіюй вручну: Ctrl+C')});

async function openShared(s){
 let o;
 try{o=await unpack(s);if(o.v!==2&&o.v!==3)o.l=OLD[o.l];if(o.v!==3)o.l=C16[o.l];if(!(Number.isInteger(o.l)&&o.l>0&&o.l<=P))throw 0;if(o.l===P&&!([0,1,2].includes(o.p)&&TOPICS[o.t])||o.l<P&&!isEd(o.l))throw 0}
 catch(e){toast(e&&e.message==='old'?'Онови браузер, щоб відкрити роботу':'Посилання пошкоджене');history.replaceState(null,'',location.pathname+location.search);route();return}
 shared={pr:PROFILES.some(p=>p[0]===o.pr)?o.pr:'',nt:Array.isArray(o.nt)?o.nt.slice(0,20).map(x=>[String((x||[])[0]||''),String((x||[])[1]||'')]):[],n:String(o.n||'Без імені').slice(0,60),l:o.l,p:o.p,t:o.t,d:o.d,h:String(o.h||''),c:String(o.c||''),j:String(o.j||'')};
 document.body.classList.remove('home');document.body.classList.add('sv');snowSync();closeMenu();
 ta.readOnly=true;lang='h';renderShared();loadEditor();preview();window.scrollTo(0,0);setMt('tk');
}
function renderShared(){
 $('#lhn').textContent='';
 document.body.classList.remove('prk','intro');
 if(shared.l===P){renderSharedP();return}
 const l=les(shared.l,shared.pr),pn=(PROFILES.find(p=>p[0]===shared.pr)||[])[1],dt=shared.d?new Date(shared.d).toLocaleString('uk-UA',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'';
 $('#lesson').innerHTML='<div class="card svh"><span class="meta">Робота учня</span><div class="who">'+esc(shared.n)+'</div><div class="meta">Урок '+(shared.l+1)+'. '+esc(l.sh)+(dt?' · '+dt:'')+(pn?'<br>Профіль: '+esc(pn):'')+'</div>'+
 '<div class="acts"><button class="btn pr" id="svEd">Відкрити в редакторі</button><button class="btn" id="svX">Закрити перегляд</button></div></div>'+
 '<div class="card task"><h2>Завдання</h2><p><b>'+esc(l.task)+'</b></p><ul>'+l.ok.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>'+
 (shared.nt.length?'<div class="card"><h2>Відповіді учня</h2>'+shared.nt.map(x=>'<p><span class="pln">'+esc(x[0])+'</span><br>'+esc(x[1])+'</p>').join('')+'</div>':'');
 $('#lw').scrollTop=0;
 let armed=false;
 $('#svEd').onclick=e=>{
  if(!armed){armed=true;e.target.textContent='Замінити мій код уроку '+(shared.l+1)+'?';return}
  if(shared.pr&&shared.pr!==prof){prof=shared.pr;store.set('prof',prof);syncProf()}
  ['h','c','j'].forEach(k=>store.set(codeKey(shared.l,k),shared[k]));
  cur=shared.l;store.set('cur',cur);location.hash='course';
 };
 $('#svX').onclick=()=>{history.pushState(null,'',location.pathname+location.search);route()};
}
function renderSharedP(){
 const t=TOPICS[shared.t],dt=shared.d?new Date(shared.d).toLocaleString('uk-UA',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'';
 const res=pChecks(shared.p),ok=res.filter((a,i)=>a&&!isBonus(PREQ[shared.p][i][0])).length,tot=PREQ[shared.p].filter(r=>!isBonus(r[0])).length;
 $('#lesson').innerHTML='<div class="card svh"><span class="meta">Робота учня</span><div class="who">'+esc(shared.n)+'</div><div class="meta">Практичне завдання · '+PLV[shared.p]+(dt?' · '+dt:'')+'</div>'+
 '<div class="acts"><button class="btn pr" id="svEd">Відкрити в редакторі</button><button class="btn" id="svX">Закрити перегляд</button></div></div>'+
 '<div class="card task"><span class="pk">Тема</span><div class="ptopic">'+esc(t.t)+'</div><p class="ptd">'+esc(t.d)+'</p></div>'+
 '<div class="card task"><h2>Вимоги · виконано '+ok+' з '+tot+'</h2>'+chkList(shared.p,res)+'</div>';
 $('#lw').scrollTop=0;
 let armed=false;
 $('#svEd').onclick=e=>{
  if(!armed){armed=true;e.target.textContent='Замінити мій сайт рівня «'+PLV[shared.p]+'»?';return}
  const sv=shared;plv=sv.p;store.set('plv',plv);prac[plv]=Object.assign(pst(plv),{t:sv.t});store.set('prac',prac);
  ['h','c','j'].forEach(k=>store.set(codeKey(P,k),sv[k]));
  cur=P;store.set('cur',cur);location.hash='practice';
 };
 $('#svX').onclick=()=>{history.pushState(null,'',location.pathname+location.search);route()};
}
mtReady=true;applyUI();if(ui.cw)setCw(ui.cw);go(cur);route();

/* ---------- Офлайн-режим (PWA) ---------- */
(()=>{
 if(!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return;
 const warm=reg=>{const w=reg&&(reg.active||reg.waiting||reg.installing);if(w&&navigator.onLine)w.postMessage({type:'warm'})};
 addEventListener('load',()=>{
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'})
   .then(()=>navigator.serviceWorker.ready).then(reg=>{
    warm(reg);
    addEventListener('online',()=>{reg.update().catch(()=>{});warm(reg)});
   }).catch(()=>{});
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}
 });
})();
/* ---------- Встановлення як застосунок ---------- */
(()=>{
 const ib=$('#instB'),go=$('#instGo'),sec=$('#instM'),insm=$('#insm');
 const ua=navigator.userAgent,
  ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
  mac=!ios&&/Macintosh/.test(ua)&&/Safari/.test(ua)&&!/Chrome|Chromium|Edg|OPR|Firefox/.test(ua),
  ff=/Firefox|FxiOS/.test(ua),andr=/Android/.test(ua);
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: window-controls-overlay)').matches||navigator.standalone===true;
 const ok=/^https?:$/.test(location.protocol);
 let dp=null;
 const ic=d=>'<span class="ki"><svg viewBox="0 0 24 24">'+d+'</svg></span>';
 const SH=ic('<path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1"/>'),PL=ic('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>'),DOT=ic('<path d="M12 6h.01M12 12h.01M12 18h.01"/>');
 function help(){
  let h;
  if(ios)h='<p>У Safari на iPhone чи iPad:</p><ol><li>Натисни '+SH+' <b>Поділитися</b> внизу або вгорі екрана.</li><li>Обери '+PL+' <b>На екран «Додому»</b> (прогорни список донизу).</li><li>Натисни <b>Додати</b>.</li></ol>';
  else if(mac)h='<p>У Safari на Mac:</p><ol><li>Відкрий меню <b>Файл</b> або натисни '+SH+' <b>Поділитися</b>.</li><li>Обери <b>Додати в Dock</b>.</li></ol>';
  else if(ff&&!andr)h='<p>Firefox на комп\'ютері поки не вміє встановлювати сайти як застосунки. Відкрий курс у <b>Chrome</b> або <b>Edge</b> і натисни кнопку встановлення ще раз.</p>';
  else if(andr)h='<p>На Android:</p><ol><li>Відкрий меню браузера '+DOT+'.</li><li>Обери <b>Додати на головний екран</b> або <b>Встановити застосунок</b>.</li></ol>';
  else h='<p>У Chrome або Edge:</p><ol><li>Натисни значок встановлення праворуч в адресному рядку або відкрий меню '+DOT+'.</li><li>Обери <b>Встановити «Веб-програмування»</b> (в Edge: <b>Застосунки → Установити цей сайт як застосунок</b>).</li></ol>';
  $('#insBody').innerHTML=h;
 }
 function openHelp(){help();if(!modal.hidden)modal.hidden=true;insm.hidden=false;$('#insclose').focus()}
 function closeHelp(){insm.hidden=true;(ib.hidden?$('#info'):ib).focus()}
 function sync(){
  const inst=standalone();
  sec.hidden=inst||!ok;
  ib.hidden=inst||!ok||!(dp||ios);
 }
 async function install(){
  if(!dp){openHelp();return}
  const p=dp;dp=null;p.prompt();
  try{const r=await p.userChoice;if(r&&r.outcome==='accepted'){modal.hidden=true}}catch(e){}
  sync();
 }
 ib.onclick=install;go.onclick=install;
 $('#insclose').onclick=closeHelp;insm.onclick=e=>{if(e.target===insm)closeHelp()};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!insm.hidden)closeHelp()});
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;sync()});
 addEventListener('appinstalled',()=>{dp=null;modal.hidden=true;insm.hidden=true;sync();toast('Застосунок встановлено')});
 matchMedia('(display-mode: standalone)').addEventListener?.('change',sync);
 sync();
})();
