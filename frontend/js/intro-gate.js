/* Runs in <head>: decides, before the first paint, whether to play the grand opening. */
(() => {
  'use strict';
  let arrived = false;
  try { arrived = sessionStorage.getItem('adx-arrived') === '1'; sessionStorage.removeItem('adx-arrived'); } catch { /* storage blocked */ }
  const nav = performance.getEntriesByType('navigation')[0];
  if (!arrived && !location.hash && nav?.type !== 'back_forward') document.documentElement.classList.add('intro-on');
})();
