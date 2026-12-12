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
const testCreative = {
  file: 'healingAdSDK_v2.svg',
  title: 'healingAdSDK',
  description: 'Мятный тестовый баннер с двумя листьями. Внизу псевдо-ошибка: TypeError: adRevenue is undefined at /opt/healingAdSDK/src/core/renderer.ts:1328:19.'
};

const cache = new Map();
const dismissed = new Set();
let lastReader = null;
let fullRoot = null;
let plan = null;

const randint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickCreative = () => Math.random() < 0.2 ? testCreative : creatives[randint(0, creatives.length - 1)];
const createEl = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
};

const style = document.createElement('style');
style.textContent = `
.healing-slot,
.healing-slot *{
  box-sizing:border-box;
}
.healing-slot{
  --ad-bg:#ffffff;
  --ad-fg:#0f172a;
  --ad-soft:#5b6b82;
  --ad-ui:rgba(255,255,255,.82);
  --ad-ui-hover:rgba(255,255,255,.96);
  --ad-shadow:0 12px 30px rgba(44,73,119,.10),0 2px 8px rgba(44,73,119,.08);
  --ad-radius:22px;
  --ad-spinner:#60a5fa;
  position:relative;
  display:block;
  width:100%;
  min-width:0;
  margin:24px 0;
  text-align:left;
  font:13px/1.4 -apple-system,BlinkMacSystemFont,"SF Pro Rounded","SF Pro Text","Inter","Segoe UI",system-ui,sans-serif;
  color:var(--ad-fg);
  color-scheme:light;
}
.cover .healing-slot{
  align-self:stretch;
  max-width:100%;
  margin:20px 0 6px;
}
.healing-frame{
  position:relative;
  overflow:hidden;
  border-radius:var(--ad-radius);
  background:var(--ad-bg);
  aspect-ratio:2/1;
  box-shadow:var(--ad-shadow);
}
.healing-media{
  display:block;
  width:100%;
  height:100%;
  text-decoration:none !important;
  background:#fff;
}
.healing-image-wrap{
  position:relative;
  width:100%;
  height:100%;
  background:#fff;
}
.healing-spinner{
  position:absolute;
  inset:50% auto auto 50%;
  width:28px;
  height:28px;
  margin:-14px 0 0 -14px;
  border-radius:999px;
  border:3px solid rgba(96,165,250,.20);
  border-top-color:var(--ad-spinner);
  animation:healing-spin .9s linear infinite;
}
.healing-image{
  width:100%;
  height:100%;
  object-fit:contain;
  display:block;
  border:0;
  position:relative;
  z-index:1;
  opacity:0;
  transition:opacity .18s ease;
  background:#fff;
}
.healing-image.is-ready{
  opacity:1;
}
.healing-missing{
  position:absolute;
  inset:0;
  display:grid;
  place-items:center;
  padding:32px;
  color:#64748b;
  text-align:center;
  font:12px/1.45 -apple-system,BlinkMacSystemFont,"SF Pro Rounded","SF Pro Text","Inter","Segoe UI",system-ui,sans-serif;
  background:#fff;
  z-index:1;
}
.healing-controls{
  position:absolute;
  top:10px;
  left:10px;
  right:10px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  z-index:3;
  pointer-events:none;
}
.healing-controls > *{
  pointer-events:auto;
}
.healing-menu{
  position:relative;
}
.healing-menu > summary,
.healing-close{
  appearance:none;
  -webkit-appearance:none;
  width:32px;
  height:32px;
  padding:0;
  border:0;
  border-radius:999px;
  display:grid;
  place-items:center;
  background:var(--ad-ui);
  backdrop-filter:blur(8px);
  color:#334155;
  cursor:pointer;
  font:15px/1 -apple-system,BlinkMacSystemFont,"SF Pro Rounded","SF Pro Text","Inter","Segoe UI",system-ui,sans-serif;
  box-shadow:0 4px 16px rgba(15,23,42,.10);
}
.healing-menu > summary:hover,
.healing-close:hover{
  background:var(--ad-ui-hover);
}
.healing-menu > summary::-webkit-details-marker{
  display:none;
}
.healing-menu-panel{
  position:absolute;
  top:38px;
  left:0;
  min-width:220px;
  max-width:min(260px,72vw);
  padding:6px;
  border-radius:14px;
  background:rgba(255,255,255,.98);
  box-shadow:0 14px 36px rgba(15,23,42,.14),0 2px 8px rgba(15,23,42,.08);
  opacity:0;
  transform:translateY(-4px);
  pointer-events:none;
}
.healing-menu[open] .healing-menu-panel{
  opacity:1;
  transform:translateY(0);
  pointer-events:auto;
  animation:healing-fade .16s ease;
}
.healing-menu-link{
  display:block;
  width:100%;
  border:0;
  border-radius:10px;
  padding:9px 10px;
  text-decoration:none;
  color:#0f172a;
  background:transparent;
  font:12px/1.35 -apple-system,BlinkMacSystemFont,"SF Pro Rounded","SF Pro Text","Inter","Segoe UI",system-ui,sans-serif;
}
.healing-menu-link:hover,
.healing-menu-link:focus-visible{
  background:#f1f5f9;
  outline:none;
}
.healing-crawl-only{
  position:absolute !important;
  width:1px !important;
  height:1px !important;
  margin:-1px !important;
  padding:0 !important;
  overflow:hidden !important;
  clip:rect(0 0 0 0) !important;
  clip-path:inset(50%) !important;
  border:0 !important;
  white-space:nowrap !important;
}
@keyframes healing-spin{
  to{transform:rotate(360deg)}
}
@keyframes healing-fade{
  from{opacity:0;transform:translateY(-4px)}
  to{opacity:1;transform:translateY(0)}
}
@media print{
  .healing-slot{display:none !important}
}
`;
document.head.append(style);

function getState(key){
  if (!cache.has(key)) {
    cache.set(key, {
      item: pickCreative(),
      attempts: randint(3, 6),
      clicks: 0
    });
  }
  return cache.get(key);
}

function closeMenus(except){
  document.querySelectorAll('.healing-menu[open]').forEach(menu => {
    if (menu !== except) menu.open = false;
  });
}

function createSlot(key){
  if (dismissed.has(key)) return null;
  const state = getState(key);
  const item = state.item;

  const slot = createEl('figure', 'healing-slot');
  slot.setAttribute('aria-label', 'Сатирический рекламный баннер');
  slot.dataset.healingSlot = key;

  const crawlText = createEl('div', 'healing-crawl-only', `${item.title}. ${item.description}`);
  crawlText.setAttribute('data-healing-description', 'true');
  slot.append(crawlText);

  const frame = createEl('div', 'healing-frame');
  const media = item.url ? createEl('a', 'healing-media') : createEl('div', 'healing-media');
  if (item.url) {
    media.href = item.url;
    media.target = '_blank';
    media.rel = 'noopener noreferrer';
    media.setAttribute('aria-label', `Открыть внешнюю ссылку: ${item.title}`);
  }

  const wrap = createEl('div', 'healing-image-wrap');
  const spinner = createEl('span', 'healing-spinner');
  spinner.setAttribute('aria-hidden', 'true');

  const img = createEl('img', 'healing-image');
  img.alt = `${item.title}. ${item.description}`;
  img.width = 1280;
  img.height = 640;
  img.loading = key === 'cover' ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.src = new URL(item.file, base).href;
  img.addEventListener('load', () => {
    spinner.remove();
    img.classList.add('is-ready');
  }, { once: true });
  img.addEventListener('error', () => {
    spinner.remove();
    wrap.append(createEl('span', 'healing-missing', `Баннер временно не загрузился. Проверь наличие файла ${item.file}.`));
  }, { once: true });

  wrap.append(spinner, img);
  media.append(wrap);
  frame.append(media);

  const controls = createEl('div', 'healing-controls');
  const menu = createEl('details', 'healing-menu');
  const summary = createEl('summary', '', 'i');
  summary.setAttribute('aria-label', 'Информация о рекламе');
  menu.append(summary);

  const panel = createEl('div', 'healing-menu-panel');
  const why = createEl('a', 'healing-menu-link', 'Почему я вижу эту рекламу?');
  why.href = privacyUrl.href + '#why';
  const complain = createEl('a', 'healing-menu-link', 'Пожаловаться');
  complain.href = privacyUrl.href + '#complaint';
  panel.append(why, complain);
  menu.append(panel);

  menu.addEventListener('toggle', () => {
    if (menu.open) closeMenus(menu);
  });

  const close = createEl('button', 'healing-close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Закрыть рекламу');
  close.addEventListener('click', (event) => {
    state.clicks += 1;
    if (event.detail === 0 || state.clicks >= state.attempts) {
      dismissed.add(key);
      slot.remove();
    }
  });

  controls.append(menu, close);
  frame.append(controls);
  slot.append(frame);
  return slot;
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

document.addEventListener('click', event => {
  document.querySelectorAll('.healing-menu[open]').forEach(menu => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    document.querySelectorAll('.healing-menu[open]').forEach(menu => {
      menu.open = false;
    });
  }
});

window.healingAdSDK = { renderReader, mountFull };
})();
