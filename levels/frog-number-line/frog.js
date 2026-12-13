// 數線青蛙跳：從 start 往前／往後一格一格點，青蛙每點一下跳一格、念出數字；
// 孩子自己決定什麼時候按「停在這裡」——「跳幾次就停」正是要學的數數。
// 刻意不做長按蓄力（放手時機的誤差會跟數量概念的錯混在一起）。
//
// 鷹架（app/scaffold.js）：第一題示範（青蛙自己跳）→ 引導（亮下一格、顯示已跳幾格）→ 獨立（都收起來）。
// 獨立段停錯 2 次退回引導。點錯格子只提示、不算錯（那是手的問題，不是數的問題）。
//
// 大屏（layout=board）：上方是給全班看的大數線＋四色卡，能點的東西全部在下方互動帶；
// 互動帶高度＝大屏下緣往上 20 cm（最矮約 100 cm 的孩子不墊腳碰得到），依老師選的尺寸換算，預設最嚴的 86 吋。
import { unlock, say, hasVoice } from '../../app/speech.js';
import { cue, flash } from '../../app/feedback.js';
import { createScaffold } from '../../app/scaffold.js';
import { applyLayout, layout, mode } from '../../app/shell.js';
import { makeRound, choices, MIN, MAX } from './questions.js';

const $ = (id) => document.getElementById(id);
const board = layout === 'board';
const showCards = board || mode === 'class';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const LETTERS = ['A', 'B', 'C', 'D'];

applyLayout();
for (const a of document.querySelectorAll('a[href="../../"]')) a.href = '../../' + location.search;

// ---- 大屏互動帶高度 ----
const INCH_KEY = 'sensory-lab.boardInch';
const REACH_CM = 20;
function layoutBand() {
  if (!board) return;
  const inch = Number(localStorage.getItem(INCH_KEY)) || 86;
  $('inch').value = String(inch);
  const screenCm = inch * 2.54 * 9 / Math.hypot(16, 9);       // 16:9 可觸控區的高度
  const want = innerHeight * Math.min(0.3, REACH_CM / screenCm);
  document.documentElement.style.setProperty('--band', Math.round(want) + 'px');
}
$('inch').addEventListener('change', (e) => { localStorage.setItem(INCH_KEY, e.target.value); layoutBand(); placeFrog(st.at, false); });

// ---- 數線 ----
function buildLine(el, interactive) {
  el.textContent = '';
  const cells = [];
  for (let i = MIN; i <= MAX; i++) {
    const c = document.createElement(interactive ? 'button' : 'div');
    c.className = 'cell';
    c.textContent = String(i);
    if (interactive) { c.type = 'button'; c.addEventListener('click', () => onCell(i)); }
    el.appendChild(c);
    cells.push(c);
  }
  return cells;
}
// 平板：場景裡的數線就是可以點的那條；大屏：場景裡的只給全班看，可以點的在互動帶
const shown = buildLine($('line'), !board);
const pad = board ? buildLine($('pad'), true) : null;
const tapCells = pad || shown;

// ---- 狀態 ----
let round = [], qi = 0, q = null;
let st = { at: 0, hops: 0, trail: [], locked: true };
const scaffold = createScaffold({ onStage(s) { document.body.dataset.stage = s; paint(); } });

const qText = (x) => `從 ${x.start} 往${x.dir > 0 ? '前' : '後'}跳 ${x.n} 格`;
function setMsg(t) { $('msg').textContent = t; }
function speak(t) { if (!say(t)) $('voice-note').hidden = false; }

function paint() {
  if (!q) return;
  const guided = scaffold.stage === 'guided';
  for (const set of [shown, pad]) {
    if (!set) continue;
    set.forEach((c, i) => {
      c.classList.toggle('at', i === st.at);
      c.classList.toggle('trail', st.trail.includes(i) && i !== st.at);
      c.classList.toggle('start', i === q.start && i !== st.at);
      c.classList.toggle('next', guided && !st.locked && i === st.at + q.dir);
    });
  }
  $('bubble').textContent = `已經跳了 ${st.hops} 格`;
}

function placeFrog(i, hop) {
  const frog = $('frog-el'), scene = $('scene'), cell = shown[i];
  if (!cell) return;
  const sr = scene.getBoundingClientRect(), cr = cell.getBoundingClientRect();
  const w = frog.getBoundingClientRect().width, h = w * 0.75;
  const x = cr.left - sr.left + cr.width / 2 - w / 2;
  const y = cr.top - sr.top - h * (board ? 0.92 : 0.78);   // 大屏格子小，青蛙站高一點才不會蓋住數字
  const ox = parseFloat(frog.style.left), oy = parseFloat(frog.style.top);
  frog.style.left = x + 'px';
  frog.style.top = y + 'px';
  if (hop && !reduced && Number.isFinite(ox)) {
    const dx = ox - x, dy = oy - y;
    frog.animate([
      { transform: `translate(${dx}px, ${dy}px)` },
      { transform: `translate(${dx / 2}px, ${dy / 2 - Math.max(40, h * 0.5)}px)` },
      { transform: 'none' },
    ], { duration: 360, easing: 'ease-out' });
  }
}

function renderCards() {
  if (!showCards) return;
  const box = $('cards');
  box.textContent = '';
  choices(q).forEach((v, k) => {
    const d = document.createElement('div');
    d.className = `card card-${LETTERS[k].toLowerCase()}`;
    d.dataset.v = String(v);
    const l = document.createElement('span'); l.className = 'letter'; l.textContent = LETTERS[k];
    const n = document.createElement('span'); n.className = 'num'; n.textContent = String(v);
    d.append(l, n);
    box.appendChild(d);
  });
}

function renderDots() {
  const box = $('dots');
  box.textContent = '';
  round.forEach((_, k) => {
    const i = document.createElement('i');
    if (k < qi) i.className = 'on'; else if (k === qi) i.className = 'now';
    box.appendChild(i);
  });
  $('qnum').textContent = `第 ${qi + 1} 題，共 ${round.length} 題`;
}

function load() {
  q = round[qi];
  st = { at: q.start, hops: 0, trail: [], locked: false };
  $('q').textContent = qText(q);
  renderDots();
  renderCards();
  setMsg('');
  $('stop').hidden = false; $('next').hidden = true; $('try').hidden = true;
  placeFrog(q.start, false);
  paint();
  if (scaffold.stage === 'demo') demo();
}

// ---- 示範：青蛙自己跳一遍 ----
async function demo() {
  st.locked = true; paint();
  setMsg('看青蛙示範');
  speak(qText(q));
  await wait(2400);
  for (let k = 0; k < q.n; k++) { hop(); await wait(950); }
  flash($('stop'), 'good');
  const t = `答對了，青蛙停在 ${q.answer}`;
  setMsg(t); speak(t);
  markCard();
  $('stop').hidden = true; $('try').hidden = false;
}
$('try').addEventListener('click', () => { scaffold.next(); load(); });

// ---- 互動 ----
function hop() {
  st.at += q.dir; st.hops++; st.trail.push(st.at);
  cue('tap');
  placeFrog(st.at, true);
  speak(String(st.at));
  paint();
}

function onCell(i) {
  if (st.locked || scaffold.stage === 'demo' || i === st.at) return;
  if (i === st.at + q.dir && i >= MIN && i <= MAX) { setMsg(''); hop(); return; }
  cue('try'); flash(tapCells[i], 'try');
  if (i === st.at - q.dir) setMsg(q.dir > 0 ? '要往前跳喔' : '要往後跳喔');
  else setMsg('要點旁邊那一格喔');
}

$('stop').addEventListener('click', () => {
  if (st.locked || scaffold.stage === 'demo') return;
  if (st.hops === q.n) return win();
  cue('try'); flash($('stop'), 'try');
  if (st.hops === 0) { setMsg('先點一格讓青蛙跳'); return; }
  if (st.hops < q.n) { setMsg('還沒跳完喔'); scaffold.miss(); return; }
  // 跳太多：回起點重來
  setMsg('跳太多了，回到起點再跳一次');
  scaffold.miss();
  st.locked = true;
  setTimeout(() => { st = { at: q.start, hops: 0, trail: [], locked: false }; placeFrog(q.start, true); paint(); }, 1200);
});

function markCard() {
  for (const c of $('cards').children) c.classList.toggle('right', Number(c.dataset.v) === q.answer);
}

function win() {
  st.locked = true;
  cue('good'); flash(shown[st.at], 'good'); if (pad) flash(pad[st.at], 'good');
  const t = `答對了，青蛙停在 ${q.answer}`;
  setMsg(t); speak(t);
  markCard();
  scaffold.success();
  paint();
  $('stop').hidden = true; $('next').hidden = false;
  $('next').focus({ preventScroll: true });
}

$('next').addEventListener('click', () => {
  qi++;
  if (qi >= round.length) { $('play').hidden = true; $('done').hidden = false; speak('五題都完成了'); return; }
  load();
});

$('listen').addEventListener('click', () => speak(qText(q)));

function newRound() { round = makeRound(); qi = 0; load(); }

$('go').addEventListener('click', () => {
  unlock();
  $('gate').hidden = true; $('play').hidden = false;
  if (board) { $('inch-box').hidden = false; }
  $('class').hidden = !showCards;
  layoutBand();
  scaffold.start();
  requestAnimationFrame(newRound);
  setTimeout(() => { if (!hasVoice()) $('voice-note').hidden = false; }, 800);
});

$('again').addEventListener('click', () => { $('done').hidden = true; $('play').hidden = false; newRound(); });

addEventListener('resize', () => { layoutBand(); if (q) placeFrog(st.at, false); });

// 測試用：讓自動化測試能讀狀態（不影響使用）
window.__frog = { get q() { return q; }, get st() { return st; }, get stage() { return scaffold.stage; }, get qi() { return qi; } };
