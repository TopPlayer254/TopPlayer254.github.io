/* healingAdSDK — Квардовский тоже хочет кушать.
 * Никаких сторонних SDK, cookies, fingerprinting или подмены настроек блокировщика.
 */
(() => {
'use strict';
const base = new URL('./media/', document.currentScript.src);
const creative = [
 ['VS_MALINE_COPTER','Обезоруженные Силы Малиносклонска','Бежево-бордовый плакат с квадрокоптером и гербом с кучкой. «Копрокоптер. Купи 2 — получи 0. Поставщик на связь выходит (иногда)». Мелко: «Пау-пау в комплект не входят. Для использования требуется особое разрешение Даниэля 2 кошачиих лотка».'],
 ['YANDERX_FOURTYK','Яндекс Реклама','Жёлто-красная пародия с пачками рублей и маскотом Я в очках. «Вступительный буст 40 тыс. рублей», кнопка «ОТДАТЬ». erid:19216801KYC1328HAHA.'],
 ['UNLITENERGY_YATEROCHKA','Ятерочко — Unlit Energy','Чёрно-зелёная банка энергетика, магазин, кот с горящими глазами и двор в режиме ночного видения. «Одна банка — ночное зрение навсегда».'],
 ['HWAW_PROCRASTINATE_AMBASS','HWaW','Фиолетовое превью со стримером в наушниках. «Новый видос НЕ запилил», «ОН ХИТРЕЕ И УМНЕЕ →». Панель: «Видео недоступно. Автор его не сделал».','https://www.youtube.com/channel/UCJdjAa5Kc3VNhP1mrIGxcJg'],
 ['DMS_ARBUSER','DMS — Abuser','Оранжевый магазин электроники, чёрные наушники и крайне недовольная модель. «Умоподавляющие наушники Abuser». Подавление навязчивых мыслей, отключение внутреннего диалога, лёгкая деградация уже с первой песни.'],
 ['HETERI_AI','Geteri 1328','Сиреневый баннер с растерянным роботом. «Meet Geteri 1328 — our dumbest AI model. Try Later.» В окне ошибки: «Thinking… Error: brain not found».'],
 ['ONLINE_COURSES_SALE','Bundle pack','Фиолетовая реклама онлайн-курсов с гипнотизёром, маятником и изображением мозга. «Гипноз за 10 дней», «Чтение мыслей за 3 дня», «Скидка 40% только сегодня».'],
 ['KINOOO_WELCOME_BONUS','KINOOO','Красно-чёрная реклама кинотеатра. «Скидка специально для нищего тебя». Фильмы: «Слишком поздний обед», «Месть табуретки», «Очень странный подъезд», «Пельмени судьбы», «Три дня без вайфая». Цена 28 RUB зачёркнута, новая 13 RUB.'],
 ['SLAVUSHKIN_DELIVUNS_FEAR','Славушкин','Голубая молочная реклама с йогуртом, чесноком и пузырящимися шариками. «Вкуснейший йогуртный десерт из белковых выделений с чесночными шипучками». Нежная текстура, пикантное послевкусие, выбор гурманов.'],
 ['FEMBOY_CHAT_MAPLE','Maple Chat','Фиолетово-розовый баннер с аниме-персонажем в наушниках. «Фембой друг навсегда: 19 RUB/час». Поговорит о чём угодно, поддержит и погладит онлайн, поиграет с тобой и не осудит.']
].map(([file,title,description,url])=>({file:file+'.webp',title,description,url}));
const test={file:'healingAdSDK_v2.svg',title:'healingAdSDK',description:'Мятный тестовый баннер с двумя листьями. TypeError: adRevenue is undefined at /opt/healingAdSDK/src/core/renderer.ts:1328:19.'};
const randint=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
// 20% — SDK упал. Остальные 80% — Квардовский нашёл спонсоров.
const pick=()=>Math.random()<.2?test:creative[randint(0,creative.length-1)];
const cache=new Map(), dismissed=new Set();
let disabled=false,toastTimer;
try{disabled=sessionStorage.getItem('healingAdSDK:hidden')==='1'}catch{}
const css=document.createElement('style');
css.textContent=[
 '.healing-slot[hidden],.healing-restore[hidden]{display:none!important}',
 '.healing-slot{position:relative;display:block;width:100%;min-width:0;margin:22px 0;text-align:left;font:13px/1.4 system-ui,sans-serif;box-sizing:border-box}',
 '.cover .healing-slot{align-self:stretch;max-width:100%;margin:22px 0 4px}',
 '.healing-frame{position:relative;overflow:hidden;border-radius:7px;background:var(--hover,#e7e7e7);aspect-ratio:2/1}',
 '.healing-frame img{width:100%;height:100%;object-fit:contain;display:block;border:0}',
 '.healing-media{display:block;width:100%;height:100%;text-decoration:none!important}',
 '.healing-menu,.healing-close{position:absolute;top:6px;z-index:2;box-sizing:border-box}',
 '.healing-menu{left:6px}.healing-close{right:6px}',
 '.healing-close,.healing-menu>summary{display:grid;place-items:center;list-style:none;width:29px;height:29px;border:0;border-radius:5px;background:#151515c9;color:#fff;font:18px/1 system-ui,sans-serif;cursor:pointer;padding:0;text-indent:0}',
 '.healing-menu>summary::-webkit-details-marker{display:none}',
 '.healing-menu-panel{position:absolute;top:34px;left:0;width:max-content;max-width:min(250px,70vw);padding:5px;background:#222;color:white;border-radius:7px;box-shadow:0 4px 16px #0004}',
 '.healing-menu-panel button{display:block;width:100%;border:0;background:transparent;text-align:left;color:inherit;font:12px/1.35 system-ui,sans-serif;padding:9px;border-radius:4px;white-space:normal;cursor:pointer}',
 '.healing-menu-panel button:hover,.healing-menu-panel button:focus-visible{background:#ffffff20}',
 '.healing-description{margin:5px 0 0;color:var(--muted,#777);font:10px/1.4 system-ui,sans-serif;text-align:right}',
 '.healing-description summary{cursor:pointer;display:inline-block}.healing-description[open]{text-align:left}',
 '.healing-description p{font:12px/1.45 system-ui,sans-serif;margin:6px 0 0;text-indent:0}',
 '.healing-toast{position:fixed;bottom:max(20px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);max-width:calc(100vw - 32px);padding:12px 18px;border-radius:10px;background:#242424;color:white;box-shadow:0 5px 24px #0004;z-index:1000;font:14px/1.4 system-ui,sans-serif;pointer-events:none;text-align:center}',
 '.healing-missing{display:grid;place-items:center;height:100%;padding:36px;color:var(--muted,#555);text-align:center;font:12px/1.4 system-ui,sans-serif}',
 '.healing-restore{display:block;margin:8px auto;border:0;background:none;color:var(--muted,#777);font:11px system-ui,sans-serif;text-decoration:underline;cursor:pointer}',
 '@media print{.healing-slot,.healing-restore,.healing-toast{display:none!important}}'
].join('\n');document.head.append(css);
function elem(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function toast(msg){let n=document.querySelector('.healing-toast');if(!n){n=elem('div','healing-toast');n.setAttribute('role','status');n.setAttribute('aria-live','polite');document.body.append(n)}n.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.remove(),3200)}
function setHidden(value){disabled=value;try{sessionStorage.setItem('healingAdSDK:hidden',value?'1':'0')}catch{};document.querySelectorAll('.healing-slot').forEach(n=>n.hidden=value);document.querySelectorAll('.healing-restore').forEach(n=>n.hidden=!value);if(!value){if(lastReader)renderReader(...lastReader);if(fullRoot)mountFull(fullRoot)}}
function restoreControl(){if(document.querySelector('.healing-restore'))return;const f=document.querySelector('footer')||document.body;const b=elem('button','healing-restore','Показать сатирическую рекламу');b.type='button';b.hidden=!disabled;b.onclick=()=>setHidden(false);f.prepend(b)}
// Шанс рассчитывается один раз на место: при листании бабки не печатаются повторно.
function state(key){if(!cache.has(key))cache.set(key,{item:pick(),attempts:randint(3,6),clicks:0});return cache.get(key)}
function slot(key){
 if(disabled||dismissed.has(key))return null;
 const st=state(key),item=st.item;
 const fig=elem('figure','healing-slot');fig.setAttribute('aria-label','Сатирический рекламный баннер');fig.dataset.healingSlot=key;
 const frame=elem('div','healing-frame');
 const media=elem(item.url?'a':'div','healing-media');
 if(item.url){media.href=item.url;media.target='_blank';media.rel='noopener noreferrer';media.setAttribute('aria-label','Открыть YouTube-канал HWaW')}
 const img=elem('img');img.alt=item.title+'. '+item.description;img.width=1280;img.height=640;img.loading=key.includes('cover')?'eager':'lazy';img.decoding='async';
 img.addEventListener('error',()=>{media.replaceChildren(elem('span','healing-missing','Изображение недоступно. '+item.title))},{once:true});
 img.src=new URL(item.file,base).href;media.append(img);frame.append(media);
 const menu=elem('details','healing-menu'),summary=elem('summary','','⋯');summary.setAttribute('aria-label','Меню рекламы');menu.append(summary);
 const panel=elem('div','healing-menu-panel');
 for(const [label,msg] of [['Почему я вижу эту рекламу?','Потому что мне отстегнули лавеху.'],['Пожаловаться','Поплачь школьник']]){
  const b=elem('button','',label);b.type='button';b.onclick=()=>{menu.open=false;toast(msg)};panel.append(b)
 }
 const hide=elem('button','','Скрыть все баннеры');hide.type='button';hide.onclick=()=>{menu.open=false;setHidden(true);toast('Реклама скрыта.')};panel.append(hide);menu.append(panel);frame.append(menu);
 const close=elem('button','healing-close','×');close.type='button';close.setAttribute('aria-label','Закрыть рекламу');close.onclick=e=>{
  // Крестик изображает из себя рекламную сеть. Клавиатура не обязана участвовать в цирке.
  st.clicks++;if(e.detail===0||st.clicks>=st.attempts){dismissed.add(key);fig.remove()}
 };frame.append(close);fig.append(frame);
 const details=elem('details','healing-description');details.append(elem('summary','','Пародия · описание'),elem('p','',item.title+'. '+item.description));fig.append(details);
 return fig
}
function putAfter(node,key){const n=slot(key);if(n)node.after(n)}
function putCover(root,key){const placeholder=root.querySelector('#DIV_AD_PLACEHOLDER')||root.querySelector('.cover');if(!placeholder)return;const n=slot(key);if(n)placeholder.id==='DIV_AD_PLACEHOLDER'?placeholder.append(n):placeholder.append(n)}
function clean(root){root.querySelectorAll('.healing-slot').forEach(n=>n.remove())}
let plan=null,lastReader=null,fullRoot=null;
function getPlan(counts){
 if(plan&&plan.counts.join(',')===counts.join(','))return plan.pages;
 const pages=counts.map(()=>[]);let gap=randint(1,3),global=0;
 counts.forEach((n,i)=>{for(let j=0;j<n;j++){global++;gap--;if(gap===0){pages[i].push({index:j,key:'paragraph-'+global});gap=randint(1,3)}}});
 plan={counts:counts.slice(),pages};return pages
}
function renderReader(root,page,chapters){
 lastReader=[root,page,chapters];restoreControl();clean(root);if(disabled)return;
 if(page===0){putCover(root,'cover');return}
 const ps=[...root.querySelectorAll('.body > p')];
 const entries=getPlan(chapters.map(c=>c.paragraphs.length))[page-1]||[];
 entries.forEach(({index,key})=>{if(ps[index])putAfter(ps[index],key)})
}
function mountFull(root){
 fullRoot=root;restoreControl();clean(root);if(disabled)return;
 putCover(root,'cover');const sections=[...root.querySelectorAll('section[id^="chapter-"]')];const paragraphs=sections.map(n=>[...n.querySelectorAll('.body > p')]);
 getPlan(paragraphs.map(p=>p.length)).forEach((entries,i)=>entries.forEach(({index,key})=>{if(paragraphs[i][index])putAfter(paragraphs[i][index],key)}))
}
document.addEventListener('click',e=>document.querySelectorAll('.healing-menu[open]').forEach(n=>{if(!n.contains(e.target))n.open=false}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.healing-menu[open]').forEach(n=>n.open=false)});
window.healingAdSDK={renderReader,mountFull};
})();