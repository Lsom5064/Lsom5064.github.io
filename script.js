'use strict';

const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const themeColor = document.querySelector('meta[name="theme-color"]');

function effectiveTheme() {
  return root.dataset.theme || (systemTheme.matches ? 'dark' : 'light');
}

function syncThemeControls() {
  const dark = effectiveTheme() === 'dark';
  themeToggle.dataset.dark = String(dark);
  const title = root.lang === 'ko' ? (dark ? '밝은 테마로 전환' : '어두운 테마로 전환')
    : `Switch to ${dark ? 'light' : 'dark'} theme`;
  themeToggle.setAttribute('aria-label', title);
  themeToggle.title = title;
  themeColor.setAttribute('content', dark ? '#101526' : '#fcfcf9');
}

themeToggle.hidden = false;
syncThemeControls();
systemTheme.addEventListener('change', syncThemeControls);
themeToggle.addEventListener('click', () => {
  root.dataset.theme = effectiveTheme() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch { /* The toggle still works without storage. */ }
  syncThemeControls();
});

const menuToggle = document.getElementById('menu-toggle');
const navigation = document.getElementById('navigation');
const mobileLayout = window.matchMedia('(max-width: 800px)');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  navigation.dataset.open = String(open);
  menuToggle.querySelector('span').textContent = open ? '−' : '+';
}

// Keep navigation visible if JavaScript is disabled or fails to initialize.
menuToggle.hidden = false;
navigation.dataset.collapsible = 'true';
setMenu(false);
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const target = document.querySelector(link.getAttribute('href'));
  if (mobileLayout.matches) {
    setMenu(false);
    // Move focus out of the collapsed menu to the selected section.
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
});
mobileLayout.addEventListener('change', () => {
  if (!mobileLayout.matches && document.activeElement === menuToggle) navigation.querySelector('a').focus();
  if (mobileLayout.matches && navigation.contains(document.activeElement)) menuToggle.focus();
  setMenu(false);
});

const navLinks = [...navigation.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
let scrollQueued = false;

function updateActiveSection() {
  const headerHeight = document.querySelector('.site-header').getBoundingClientRect().height;
  const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  const current = atPageEnd ? sections[sections.length - 1] : sections.reduce((active, section) => section.getBoundingClientRect().top <= headerHeight + 100 ? section : active, sections[0]);
  for (const link of navLinks) {
    if (link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  scrollQueued = false;
}

window.addEventListener('scroll', () => {
  if (!scrollQueued) {
    scrollQueued = true;
    requestAnimationFrame(updateActiveSection);
  }
}, { passive: true });
window.addEventListener('resize', updateActiveSection);
updateActiveSection();
document.getElementById('year').textContent = new Date().getFullYear();

// Keep each translation next to the corresponding English copy.
const language = document.getElementById('language');
const translations = [...document.querySelectorAll('[data-ko]')];
for (const node of translations) node.dataset.en = node.textContent;

function applyLanguage(lang) {
  root.lang = lang;
  for (const node of translations) node.textContent = node.dataset[lang];
  for (const node of document.querySelectorAll('[data-copy]')) node.hidden = node.dataset.copy !== lang;
  language.lang = lang === 'ko' ? 'en' : 'ko';
  language.textContent = lang === 'ko' ? 'EN' : '한국어';
  navigation.setAttribute('aria-label', lang === 'ko' ? '주 메뉴' : 'Main navigation');
  document.getElementById('demo').setAttribute('aria-label', lang === 'ko' ? '타이머 화면' : 'Timer layout');
  syncThemeControls();
  updateActiveSection();
}

language.hidden = false;
let preferredLanguage = 'en';
try {
  if (localStorage.getItem('portfolio-lang') === 'ko') preferredLanguage = 'ko';
} catch { /* The page is usable without storage. */ }
applyLanguage(preferredLanguage);
language.addEventListener('click', () => {
  applyLanguage(root.lang === 'ko' ? 'en' : 'ko');
  try { localStorage.setItem('portfolio-lang', root.lang); } catch { /* Skip persistence. */ }
});

// This is an illustration of an edit. It does not call the generation service.
const example = document.getElementById('example');
const demo = document.getElementById('demo');
const layout = document.getElementById('layout');
const before = { en: layout.dataset.en, ko: layout.dataset.ko };
const after = { en: 'The start button is now at the bottom of the screen.', ko: '시작 버튼이 화면 맨 아래로 이동했습니다.' };
demo.hidden = false;
const states = [...demo.querySelectorAll('button')];
states.forEach((button, index) => {
  button.addEventListener('click', () => {
    example.classList.toggle('is-after', index === 1);
    for (const item of states) item.setAttribute('aria-pressed', String(item === button));
    Object.assign(layout.dataset, index === 1 ? after : before);
    layout.textContent = layout.dataset[root.lang];
  });
});

// Preserve direct links to the older system overview.
const details = document.getElementById('vibefactory-details');
const explain = document.getElementById('explain');
explain.hidden = false;
const detailsHash = '#' + details.id;
explain.setAttribute('aria-controls', details.id);
function showDetails(open) {
  details.hidden = !open;
  explain.setAttribute('aria-expanded', String(open));
  explain.querySelector('.expand').textContent = open ? '−' : '+';
}
showDetails(location.hash === detailsHash);
explain.addEventListener('click', () => {
  showDetails(details.hidden);
  if (details.hidden && location.hash === detailsHash) history.replaceState(null, '', '#vibefactory');
});
window.addEventListener('hashchange', () => {
  if (location.hash === detailsHash) {
    showDetails(true);
    details.scrollIntoView();
  }
});
