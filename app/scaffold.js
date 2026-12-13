// 三段鷹架：示範 → 引導 → 獨立。關卡在每一段給自己的畫面，這裡只管「現在在哪一段、何時往前或退回」。
// （不沿用 edtech-portfolio 的 2／4／6 次失手提示；這裡是「先看我做 → 一起做 → 自己做」。）
//
//   const s = createScaffold({ onStage(stage) {} });
//   s.stage          // 'demo' | 'guided' | 'solo'
//   s.next()         // 示範看完／引導做對 → 往下一段
//   s.miss()         // 獨立段連錯 2 次 → 退回引導段
//   s.success()      // 獨立段做對：連對 2 次算通過，回傳 true

export const STAGES = ['demo', 'guided', 'solo'];

export function createScaffold({ onStage = () => {}, missToBack = 2, passStreak = 2 } = {}) {
  let i = 0, misses = 0, streak = 0;
  const set = (n) => { i = n; misses = 0; streak = 0; onStage(STAGES[i]); };
  return {
    get stage() { return STAGES[i]; },
    start() { set(0); },
    next() { if (i < 2) set(i + 1); },
    miss() {
      streak = 0;
      if (i === 2 && ++misses >= missToBack) set(1);
    },
    success() {
      misses = 0;
      if (i < 2) { set(i + 1); return false; }
      return ++streak >= passStreak;
    },
  };
}
