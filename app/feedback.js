// 回饋：畫面＋音效為主，震動只當加分（iOS Safari 沒有 navigator.vibrate）。
// 每關都要能只靠畫面＋四色卡＋身體玩完，所以這裡任何一項失敗都不能影響流程。
import { audioContext } from './speech.js';

let soundOn = true;
export function setSoundEnabled(v) { soundOn = v; }

const TONES = {
  good: [[660, 0.09], [880, 0.14]],
  try: [[440, 0.12]],          // 「再想想」：低一點、不刺耳，不用錯誤音
  tap: [[520, 0.05]],
};

export function cue(kind) {
  if (soundOn) {
    const ctx = audioContext();
    if (ctx) {
      let t = ctx.currentTime;
      for (const [f, d] of TONES[kind] || []) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d + 0.02);
        t += d;
      }
    }
  }
  if (kind === 'good' && navigator.vibrate) navigator.vibrate(30);
}

// 畫面回饋：給元素加 class 一下再拿掉（CSS 定義 .fb-good／.fb-try 的動畫）
export function flash(el, kind) {
  el.classList.remove('fb-good', 'fb-try');
  void el.offsetWidth;
  el.classList.add(kind === 'good' ? 'fb-good' : 'fb-try');
}
