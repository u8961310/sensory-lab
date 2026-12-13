// PWA 外殼：版面參數、班級模式、開始鍵（解鎖音訊）、關卡選單、Service Worker 註冊。
import { unlock, hasVoice } from './speech.js';

// 版面參數：一套響應式畫面，只換參數不換畫面。觸控尺寸是暫定值，Phase 0 現場量完再定。
export const LAYOUTS = {
  tablet: { touch: 68, font: 32 },
  board: { touch: 96, font: 44 },   // 教室觸控大屏／單槍
};

const params = new URLSearchParams(location.search);
export const mode = params.get('mode') === 'class' ? 'class' : 'solo';
export const layout = params.get('layout') || (Math.min(innerWidth, innerHeight) >= 1000 && mode === 'class' ? 'board' : 'tablet');

export function applyLayout(root = document.documentElement) {
  const L = LAYOUTS[layout] || LAYOUTS.tablet;
  root.style.setProperty('--touch', L.touch + 'px');
  root.style.setProperty('--font', L.font + 'px');
  root.dataset.layout = layout;
  root.dataset.mode = mode;
}

// 關卡清單：MVP 兩款還沒做（M5），先列出來，點了只顯示「準備中」
export const LEVELS = [
  { id: 'frog-number-line', title: '數線青蛙跳', subject: '數學', ready: false },
  { id: 'trace-light', title: '跟著寫寫光', subject: '國語', ready: false },
];

export function registerSW() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  navigator.serviceWorker.register('./sw.js').catch(() => { /* 註冊失敗就純線上，不影響使用 */ });
}

export function initShell() {
  applyLayout();
  registerSW();
  const start = document.getElementById('start');
  const menu = document.getElementById('menu');
  start.addEventListener('click', () => {
    unlock();
    start.hidden = true;
    menu.hidden = false;
    const note = document.getElementById('voice-note');
    setTimeout(() => { note.hidden = hasVoice(); }, 600);
  });
  const list = document.getElementById('levels');
  for (const L of LEVELS) {
    const b = document.createElement('button');
    b.className = 'level';
    b.innerHTML = `<span class="subj">${L.subject}</span><span class="name">${L.title}</span>`;
    b.addEventListener('click', () => {
      if (L.ready) location.href = `levels/${L.id}/` + location.search;
      else b.querySelector('.subj').textContent = '準備中';
    });
    list.appendChild(b);
  }
}
