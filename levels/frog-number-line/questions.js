// 出題：數線 0～20，從 start 往前（dir=1）或往後（dir=-1）跳 n 格（1～5）。純函式，可在 node 測。
// 前兩題一律往前（先建立「往前＝數字變大」），之後前後混合。同一回合不重複。

export const MIN = 0, MAX = 20;

export function makeRound(rand = Math.random, count = 5) {
  const qs = [], seen = new Set();
  let guard = 0;
  while (qs.length < count && guard++ < 1000) {
    const dir = qs.length < 2 ? 1 : (rand() < 0.5 ? 1 : -1);
    const n = 1 + Math.floor(rand() * 5);
    const lo = dir > 0 ? MIN : MIN + n, hi = dir > 0 ? MAX - n : MAX;
    const start = lo + Math.floor(rand() * (hi - lo + 1));
    const key = `${start},${dir},${n}`;
    if (seen.has(key)) continue;
    seen.add(key);
    qs.push({ start, dir, n, answer: start + dir * n });
  }
  return qs;
}

// 大屏全班舉卡的四個選項：正解＋三種常見錯誤
//   起點也數進去（少一格）、多跳一格、方向相反、把「格數」當成「位置」
export function choices(q, rand = Math.random) {
  const cands = [q.answer, q.answer - q.dir, q.answer + q.dir, q.start - q.dir * q.n, q.n];
  const out = [];
  for (const c of cands) if (c >= MIN && c <= MAX && !out.includes(c) && out.length < 4) out.push(c);
  for (let k = 2; out.length < 4; k++) {
    for (const c of [q.answer + k, q.answer - k]) if (c >= MIN && c <= MAX && !out.includes(c) && out.length < 4) out.push(c);
  }
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
