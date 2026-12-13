// 輸入層：pointerId 狀態機。每根手指（或滑鼠、觸控筆）各自一條狀態：
//   down → (move…) → up | cancel
// 關卡只訂閱事件，不直接碰 PointerEvent。多指、pointercancel（iPad 系統手勢搶走）、
// 手指移出元素都在這裡統一處理。
//
// 用法：
//   const off = trackPointers(el, {
//     onDown(p) {}, onMove(p) {}, onUp(p) {}, onCancel(p) {},
//     maxPointers: 10,          // 超過的手指直接忽略（例：拖曳描寫設 1，手掌誤觸不會干擾）
//   });
//   p = { id, type, x, y, startX, startY, dx, dy, t0, path: [{x,y,t}], target }
//   x/y 是相對 el 的 CSS px。off() 解除所有監聽。

export function trackPointers(el, h = {}) {
  const max = h.maxPointers ?? 10;
  const live = new Map();

  const local = (e) => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  function down(e) {
    if (live.size >= max) return;
    const { x, y } = local(e);
    const p = { id: e.pointerId, type: e.pointerType, x, y, startX: x, startY: y, dx: 0, dy: 0,
      t0: performance.now(), path: [{ x, y, t: 0 }], target: e.target };
    live.set(e.pointerId, p);
    try { el.setPointerCapture(e.pointerId); } catch { /* 舊瀏覽器沒有也沒關係 */ }
    e.preventDefault();
    h.onDown?.(p, live);
  }

  function move(e) {
    const p = live.get(e.pointerId);
    if (!p) return;
    const { x, y } = local(e);
    Object.assign(p, { x, y, dx: x - p.startX, dy: y - p.startY });
    p.path.push({ x, y, t: performance.now() - p.t0 });
    h.onMove?.(p, live);
  }

  function end(kind) {
    return (e) => {
      const p = live.get(e.pointerId);
      if (!p) return;
      live.delete(e.pointerId);
      (kind === 'up' ? h.onUp : h.onCancel)?.(p, live);
    };
  }

  const up = end('up');
  const cancel = end('cancel');
  const opts = { passive: false };
  el.addEventListener('pointerdown', down, opts);
  el.addEventListener('pointermove', move, opts);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', cancel);
  el.addEventListener('lostpointercapture', cancel);
  // 擋掉長按選字、右鍵選單、iOS 放大鏡
  const block = (e) => e.preventDefault();
  el.addEventListener('contextmenu', block);
  el.style.touchAction = 'none';
  el.style.userSelect = el.style.webkitUserSelect = 'none';

  return () => {
    el.removeEventListener('pointerdown', down, opts);
    el.removeEventListener('pointermove', move, opts);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', cancel);
    el.removeEventListener('lostpointercapture', cancel);
    el.removeEventListener('contextmenu', block);
    live.clear();
  };
}
