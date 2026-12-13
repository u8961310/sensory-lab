// PWA 外殼：版面參數、班級模式、開始鍵（解鎖音訊）、關卡選單、Service Worker 註冊。
import { unlock } from './speech.js';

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

// 關卡清單：還沒做好的 ready: false，點了只顯示「準備中」
export const LEVELS = [
  { id: 'frog-number-line', title: '數線青蛙跳', subject: '數學', ready: true },
  { id: 'trace-light', title: '跟著寫寫光', subject: '國語', ready: false },
];

export function registerSW() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  navigator.serviceWorker.register('./sw.js').catch(() => { /* 註冊失敗就純線上，不影響使用 */ });
}

export function initShell() {
  applyLayout();
  registerSW();
  // 首頁（A 版）：開始鍵直接進第一個做好的關卡；語音是否可用由各關卡開始畫面提示
  const go = (L) => { unlock(); location.href = `levels/${L.id}/` + location.search; };
  const first = LEVELS.find((L) => L.ready);
  document.getElementById('start').addEventListener('click', () => first && go(first));
  const SUBJ = { 數學: 's-math', 國語: 's-zh' };
  const list = document.getElementById('levels');
  for (const L of LEVELS) {
    const li = document.createElement('li');
    const card = document.createElement(L.ready ? 'button' : 'div');
    card.className = 'card' + (L.ready ? '' : ' locked');
    if (L.ready) { card.type = 'button'; card.addEventListener('click', () => go(L)); }
    else card.setAttribute('aria-disabled', 'true');
    card.innerHTML = `<svg class="ico" aria-hidden="true"><use href="#ico-${L.id}"/></svg>`
      + `<h3>${L.title}</h3><span class="tag ${SUBJ[L.subject] || ''}">${L.subject}</span>`
      + (L.ready ? '' : '<span class="stamp">準備中</span>');
    li.appendChild(card);
    list.appendChild(li);
  }
}
