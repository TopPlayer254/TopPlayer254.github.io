/* healingAdSDK — визуально больше похоже на рекламный блок, а не на часть читалки.
 * Без сторонних трекеров, fingerprinting и обхода пользовательских настроек.
 */
(() => {
'use strict';
const base = new URL('./media/', document.currentScript.src);
const privacyUrl = new URL('./privacy.html', document.currentScript.src);
const creatives = [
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
].map(([file,title,description,url]) => ({file:file + '.webp', title, description, url}));
// Новые спонсоры подъехали. Если склад пуст, не продаём воздух.
const newCreatives=[["GOVNIT_SUPER_SALE","ГОВНИТ","Красно-жёлтая реклама магазина: маринованный изюм с косточками 4,7 л за 167,99 ₽, наклейка «У тебя закончились сосиски и яйца? Возьми мои» за 20,99 ₽, протеиновый напиток «Эль Дристо» 700 мл за 210 ₽, куриный сок с мякотью 250 мл за 10,99 ₽, говно в шоколаде без шоколада со скидкой 70%."],["UNDERDOGIA_SHAWARMA","АНДЕРДОГИЯ","Красно-чёрная реклама шаурмы с логотипом собаки и двумя половинками шаурмы. Сочная, сытная, без осуждения."],["WINDOWS_XP_HALYAVA","Обнаружена халява","Пародия на рабочий стол Windows XP: окно «ВНИМАНИЕ!», жёлтый предупреждающий знак, сообщение «ОБНАРУЖЕНА ХАЛЯВА» и большая синяя кнопка «ВЗЯТЬ»."]].map(([file,title,description])=>({file:file+'.webp',title,description}));
Promise.all(newCreatives.map(async item=>{try{const response=await fetch(new URL(item.file,base),{method:'HEAD'});return response.ok&&response.headers.get('content-type')?.startsWith('image/')?item:null}catch{return null}})).then(items=>creatives.push(...items.filter(Boolean)));
const testCreative = {
  file: 'healingAdSDK_v2.svg',
  title: 'healingAdSDK',
  description: 'Мятный тестовый баннер с двумя листьями. Внизу псевдо-ошибка: TypeError: adRevenue is undefined at /opt/healingAdSDK/src/core/renderer.ts:1328:19.'
};


/* Квардовский согласовал рекламный бюджет, но не согласовал радиус кнопок. */
const cache=new Map(), dismissed=new Set();
let plan=null,lastReader=null,fullRoot=null,toastTimer;
const randint=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const createEl=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const style=createEl('style');
style.textContent=[
'.healing-slot,.healing-slot *{box-sizing:border-box}',
'.healing-slot{position:relative;display:block;width:100%;min-width:0;margin:24px 0;text-align:left;text-indent:0;color:#172033;color-scheme:light;font:13px/1.4 -apple-system,BlinkMacSystemFont,"SF Pro Rounded","Segoe UI",system-ui,sans-serif;isolation:isolate}',
'.cover .healing-slot{align-self:stretch;margin:20px 0 6px}',
'.healing-frame{position:relative;overflow:hidden;width:100%;aspect-ratio:2/1;border-radius:22px;background:#fff;border:0;box-shadow:0 4px 16px #14233c12}',
'.healing-media,.healing-image-wrap{display:block;position:relative;width:100%;height:100%;background:#fff;text-decoration:none!important}',
'.healing-image{display:block;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .18s ease;border:0}',
'.healing-image.is-ready{opacity:1}',
'.healing-spinner{position:absolute;top:50%;left:50%;width:26px;height:26px;margin:-13px;border:3px solid #e3efff;border-top-color:#3895fa;border-radius:50%;animation:healing-spin .75s linear infinite}',
'.healing-missing{position:absolute;inset:0;display:grid;place-items:center;color:#64748b;padding:30px;text-align:center;font:12px/1.4 system-ui,sans-serif}',
'.healing-controls{position:absolute;z-index:3;top:8px;left:8px;right:8px;display:flex;align-items:center;justify-content:space-between;pointer-events:none;height:26px}',
'.healing-controls>*{pointer-events:auto}',
'.healing-slot button.healing-icon{appearance:none;-webkit-appearance:none;display:grid;place-items:center;flex:none;width:26px;height:26px;padding:0;margin:0;border:0!important;border-radius:50%!important;background:rgba(255,255,255,.76);color:#26344a;box-shadow:none;backdrop-filter:blur(8px);cursor:pointer;line-height:1;transition:background .15s,transform .15s}',
'.healing-slot button.healing-icon:hover{background:#fff}',
'.healing-slot button.healing-icon:active{transform:scale(.92)}',
'.healing-icon svg{display:block;width:15px;height:15px;pointer-events:none}',
'.healing-menu-panel{position:absolute;z-index:5;top:40px;left:8px;width:max-content;max-width:calc(100% - 16px);padding:5px;background:#fff;border-radius:12px;box-shadow:0 8px 26px #14233c24;opacity:0;transform:translateY(-5px) scale(.98);visibility:hidden;pointer-events:none;transition:opacity .16s,transform .16s,visibility .16s}',
'.healing-menu-panel.is-open{opacity:1;transform:none;visibility:visible;pointer-events:auto}',
'.healing-slot .healing-menu-panel button{display:block;width:100%;padding:8px 10px;margin:0;border:0;border-radius:8px;background:transparent;color:#172033;font:12px/1.35 system-ui,sans-serif;text-align:left;cursor:pointer}',
'.healing-slot .healing-menu-panel button:hover{background:#edf3fa}',
'.healing-carousel-controls{position:absolute;z-index:2;top:50%;left:8px;right:8px;transform:translateY(-50%);display:flex;justify-content:space-between;pointer-events:none}',
'.healing-carousel-controls button{pointer-events:auto}',
'.healing-dots{display:flex;justify-content:center;align-items:center;gap:6px;margin:8px 0 0;height:12px;line-height:1}',
'.healing-slot .healing-dot{display:block;flex:none;width:7px;height:7px;min-width:0;padding:0;border:0;border-radius:99px;background:#b9c5d4;cursor:pointer;transition:width .16s,background .16s}',
'.healing-slot .healing-dot[aria-current=true]{width:17px;background:#478ee8}',
'.healing-toast{position:fixed;z-index:9999;bottom:max(20px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);max-width:calc(100vw - 28px);padding:12px 18px;border:0;border-radius:16px;background:#fff;color:#172033;box-shadow:0 8px 30px #14233c33;font:14px/1.4 system-ui,sans-serif;color-scheme:light;pointer-events:none;animation:healing-toast-in .18s ease}',
'@keyframes healing-spin{to{transform:rotate(360deg)}}',
'@keyframes healing-toast-in{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}',
'@media(prefers-reduced-motion:reduce){.healing-slot *,.healing-toast{transition:none!important;animation-duration:0s!important}}',
'@media print{.healing-slot,.healing-toast{display:none!important}}'
].join('\n');document.head.append(style);
function toast(msg){let n=document.querySelector('.healing-toast');if(!n){n=createEl('div','healing-toast');n.setAttribute('role','status');document.body.append(n)}n.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.remove(),3200)}
// 30% — рекламная сеть решила, что одной рекламы маловато. Халява 25%, тест 5%, остальное 70% при первом выборе. Без дублей.
function getState(key){if(!cache.has(key)){const count=Math.random()<.3?randint(2,4):1,items=[];for(let j=0;j<count;j++){const remaining=creatives.filter(x=>!items.includes(x));const roll=Math.random(),halyava=remaining.find(x=>x.file==='WINDOWS_XP_HALYAVA.webp'),normal=remaining.filter(x=>x!==halyava);items.push(roll<.05&&!items.includes(testCreative)?testCreative:roll<.30&&halyava?halyava:(normal.length?normal[randint(0,normal.length-1)]:remaining[randint(0,remaining.length-1)]))}cache.set(key,{items,index:0,attempts:randint(3,6),clicks:0})}return cache.get(key)}
const paths={info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/>',close:'<path d="m7 7 10 10M17 7 7 17"/>',left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m10 6 6 6-6 6"/>'};
function icon(kind,label){const b=createEl('button','healing-icon');b.type='button';b.setAttribute('aria-label',label);b.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[kind]+'</svg>';return b}
function closeMenus(except){document.querySelectorAll('.healing-menu-panel.is-open').forEach(n=>{if(n!==except){n.classList.remove('is-open');n.closest('.healing-frame')?.querySelector('[aria-expanded=true]')?.setAttribute('aria-expanded','false')}})}
function createSlot(key){
 if(dismissed.has(key))return null;
 const st=getState(key),slot=createEl('figure','healing-slot'),frame=createEl('div','healing-frame');
 slot.dataset.healingSlot=key;slot.setAttribute('aria-label','Реклама');slot.append(frame);
 const content=createEl('div','healing-image-wrap');frame.append(content);
 const controls=createEl('div','healing-controls'),info=icon('info','Информация о рекламе'),close=icon('close','Закрыть рекламу');
 info.setAttribute('aria-expanded','false');controls.append(info,close);frame.append(controls);
 const panel=createEl('div','healing-menu-panel');frame.append(panel);
 function setMenu(open){panel.classList.toggle('is-open',open);info.setAttribute('aria-expanded',String(open))}
 info.onclick=()=>{const open=!panel.classList.contains('is-open');closeMenus(panel);setMenu(open)};
 for(const [label,msg] of [['Почему я вижу эту рекламу?','Потому что мне отстегнули лавеху.'],['Пожаловаться','Поплачь школьник']]){const b=createEl('button','',label);b.type='button';b.onclick=()=>{setMenu(false);toast(msg)};panel.append(b)}
 close.onclick=e=>{st.clicks++;if(e.detail===0||st.clicks>=st.attempts){dismissed.add(key);slot.remove()}};
 let dots=[];
 function show(){
  const item=st.items[st.index];content.replaceChildren();setMenu(false);
  const media=createEl(item.url?'a':'div','healing-media');if(item.url){media.href=item.url;media.target='_blank';media.rel='noopener noreferrer';media.setAttribute('aria-label','Открыть YouTube-канал HWaW')}
  const spin=createEl('span','healing-spinner');spin.setAttribute('aria-hidden','true');const img=createEl('img','healing-image');
  img.alt=item.title+'. '+item.description;img.width=1280;img.height=640;img.loading=key==='cover'?'eager':'lazy';img.decoding='async';
  img.addEventListener('load',()=>{spin.remove();img.classList.add('is-ready')},{once:true});
  img.addEventListener('error',()=>{spin.remove();img.remove();media.append(createEl('span','healing-missing','Не удалось загрузить изображение.'))},{once:true});
  media.append(spin,img);content.append(media);img.src=new URL(item.file,base).href;
  dots.forEach((b,i)=>b.setAttribute('aria-current',String(i===st.index)));
 }
 function move(n){st.index=(n+st.items.length)%st.items.length;show()}
 if(st.items.length>1){
  const nav=createEl('div','healing-carousel-controls'),prev=icon('left','Предыдущий баннер'),next=icon('right','Следующий баннер');prev.onclick=()=>move(st.index-1);next.onclick=()=>move(st.index+1);nav.append(prev,next);frame.append(nav);
  const row=createEl('div','healing-dots');st.items.forEach((item,i)=>{const b=createEl('button','healing-dot');b.type='button';b.setAttribute('aria-label','Баннер '+(i+1)+' из '+st.items.length);b.onclick=()=>move(i);row.append(b);dots.push(b)});slot.append(row);
  let start=null;frame.addEventListener('touchstart',e=>{if(e.touches.length===1)start=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});frame.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start[0],dy=t.clientY-start[1];start=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.5){e.stopPropagation();move(st.index+(dx<0?1:-1))}},{passive:true});
  slot.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.stopPropagation();e.preventDefault();move(st.index+(e.key==='ArrowRight'?1:-1))}})
 }
 show();return slot
}
function putAfter(node, key){
  const slot = createSlot(key);
  if (slot) node.after(slot);
}

function putCover(root, key){
  const placeholder = root.querySelector('#DIV_AD_PLACEHOLDER') || root.querySelector('.cover');
  if (!placeholder) return;
  const slot = createSlot(key);
  if (!slot) return;
  placeholder.append(slot);
}

function clean(root){
  root.querySelectorAll('.healing-slot').forEach(node => node.remove());
}

function getPlan(counts){
  if (plan && plan.counts.join(',') === counts.join(',')) return plan.pages;
  const pages = counts.map(() => []);
  let gap = randint(1, 3);
  let globalIndex = 0;
  counts.forEach((count, pageIndex) => {
    for (let i = 0; i < count; i += 1) {
      globalIndex += 1;
      gap -= 1;
      if (gap === 0) {
        pages[pageIndex].push({ index: i, key: `paragraph-${globalIndex}` });
        gap = randint(1, 3);
      }
    }
  });
  plan = { counts: counts.slice(), pages };
  return pages;
}

function renderReader(root, page, chapters){
  lastReader = [root, page, chapters];
  clean(root);
  if (page === 0) {
    putCover(root, 'cover');
    return;
  }
  const paragraphs = [...root.querySelectorAll('.body > p')];
  const entries = getPlan(chapters.map(ch => ch.paragraphs.length))[page - 1] || [];
  entries.forEach(({ index, key }) => {
    if (paragraphs[index]) putAfter(paragraphs[index], key);
  });
}

function mountFull(root){
  fullRoot = root;
  clean(root);
  putCover(root, 'cover');
  const sections = [...root.querySelectorAll('section[id^="chapter-"]')];
  const paragraphsBySection = sections.map(section => [...section.querySelectorAll('.body > p')]);
  getPlan(paragraphsBySection.map(items => items.length)).forEach((entries, sectionIndex) => {
    entries.forEach(({ index, key }) => {
      const target = paragraphsBySection[sectionIndex][index];
      if (target) putAfter(target, key);
    });
  });
}


document.addEventListener('click',e=>{if(!e.target.closest('.healing-menu-panel')&&!e.target.closest('.healing-controls'))closeMenus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus()});
window.healingAdSDK={renderReader,mountFull};
})();