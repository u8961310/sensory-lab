// 語音與音訊解鎖。iOS／Android 要在使用者點擊當下才能出聲，所以外殼的「開始」鍵呼叫 unlock()。
// 沒有 zh-TW 語音的裝置：say() 回傳 false，關卡要改顯示文字＋提示老師朗讀（語音備援）。

let ctx = null;
let voice = null;
let enabled = true;

export function unlock() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b; s.connect(ctx.destination); s.start(0);
  } catch { /* 沒有 Web Audio 就只剩語音 */ }
  if ('speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
}

function pickVoice() {
  const vs = speechSynthesis.getVoices();
  voice = vs.find((v) => v.lang === 'zh-TW') || vs.find((v) => /zh[-_]TW|Taiwan/i.test(v.lang + v.name)) || null;
}

export const hasVoice = () => !!voice;
export const audioContext = () => ctx;
export function setVoiceEnabled(v) { enabled = v; if (!v && 'speechSynthesis' in window) speechSynthesis.cancel(); }

// IVS 選擇符（U+E0100–E01EF）是給注音字型看的，念之前拿掉
const stripIVS = (s) => s.replace(/[\u{E0100}-\u{E01EF}]/gu, '');

export function say(text, { rate = 0.9 } = {}) {
  if (!enabled || !voice || !('speechSynthesis' in window)) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(stripIVS(text));
  u.voice = voice; u.lang = 'zh-TW'; u.rate = rate;
  speechSynthesis.speak(u);
  return true;
}
