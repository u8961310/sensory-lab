// 出題邏輯測試：node tools/test-questions.mjs
import { makeRound, choices, MIN, MAX } from '../levels/frog-number-line/questions.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };

for (let t = 0; t < 2000; t++) {
  const r = makeRound();
  ok(r.length === 5, `一回合 5 題，實際 ${r.length}`);
  ok(r[0].dir === 1 && r[1].dir === 1, '前兩題要往前');
  ok(new Set(r.map((q) => `${q.start},${q.dir},${q.n}`)).size === r.length, '同回合不重複');
  for (const q of r) {
    ok(q.n >= 1 && q.n <= 5, `格數 1～5：${JSON.stringify(q)}`);
    ok(q.start >= MIN && q.start <= MAX && q.answer >= MIN && q.answer <= MAX, `起點與答案都在 0～20：${JSON.stringify(q)}`);
    ok(q.answer === q.start + q.dir * q.n, `答案算對：${JSON.stringify(q)}`);
    const c = choices(q);
    ok(c.length === 4 && new Set(c).size === 4, `四個不同選項：${c}`);
    ok(c.includes(q.answer), `選項含正解：${c}`);
    ok(c.every((v) => v >= MIN && v <= MAX), `選項都在 0～20：${c}`);
  }
}
// 邊界：從 0 往前 1 格、從 20 往後 5 格
for (const q of [{ start: 0, dir: 1, n: 1, answer: 1 }, { start: 20, dir: -1, n: 5, answer: 15 }, { start: 1, dir: -1, n: 1, answer: 0 }]) {
  const c = choices(q);
  ok(c.length === 4 && new Set(c).size === 4 && c.includes(q.answer) && c.every((v) => v >= MIN && v <= MAX), `邊界題選項：${JSON.stringify(q)} → ${c}`);
}
console.log(fail ? `共 ${fail} 項失敗` : '全部通過');
process.exit(fail ? 1 : 0);
