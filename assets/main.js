// Small enhancements only. The page is fully readable without this file.
const root = document.documentElement;
const $ = (selector) => document.querySelector(selector);

// Theme: follows the device until the visitor chooses
const dark = matchMedia('(prefers-color-scheme: dark)');
const themeButton = $('.theme');
function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', theme === 'dark' ? 'Use light theme' : 'Use dark theme');
}
function savedTheme() {
  try { return localStorage.getItem('theme'); } catch { return null; }
}
setTheme(savedTheme() || (dark.matches ? 'dark' : 'light'));
dark.addEventListener('change', (e) => { if (!savedTheme()) setTheme(e.matches ? 'dark' : 'light'); });
themeButton.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem('theme', next); } catch { /* private mode */ }
});

// Phone menu
const nav = $('#nav');
const menu = $('.menu');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) toggleMenu(false); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
});

// Mark the section being read in the navigation
const links = [...nav.querySelectorAll('a')];
const spy = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    const link = links.find((a) => a.hash === '#' + target.id);
    if (isIntersecting) link?.setAttribute('aria-current', 'true');
    else link?.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -54% 0px' });
document.querySelectorAll('section[id]').forEach((s) => spy.observe(s));

// Fade in content that starts below the first screen
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) { target.classList.replace('hide', 'show'); reveal.unobserve(target); }
    }
  });
  document.querySelectorAll('main section > .wrap').forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('hide'); reveal.observe(el); }
  });
}
