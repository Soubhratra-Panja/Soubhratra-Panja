'use strict';
const filters = document.getElementById('filters');
const cards = [...document.querySelectorAll('#grid article')];
filters.hidden = false;
for (const button of filters.children) {
  button.onclick = () => {
    const group = button.textContent;
    let shown = 0;
    for (const item of filters.children) item.setAttribute('aria-pressed', String(item === button));
    for (const card of cards) {
      card.hidden = group !== 'All' && card.dataset.category !== group;
      if (!card.hidden) shown++;
    }
    document.getElementById('count').textContent = shown + (shown === 1 ? ' project' : ' projects');
  };
}
// The curves share moving control points. Pointer motion bends the central twist.
const canvas = document.getElementById('waves');
const ctx = canvas.getContext('2d');
let bend = 0;
function paint() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);
  const ink = ctx.createLinearGradient(0, 0, w, 0);
  for (const [position, color] of [
    [0, '#6375fa'],
    [0.34, '#67ebeb'],
    [0.52, '#a6fae8'],
    [0.74, '#ab9eff'],
    [1, '#ff8574'],
  ])
    ink.addColorStop(position, color);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 76; i++) {
    const t = i / 75;
    ctx.globalAlpha = 0.24 + 0.42 * Math.pow(Math.cos(t * 5), 2);
    ctx.beginPath();
    for (let k = 0; k <= 180; k++) {
      const x = k / 180;
      const a = x * 6.5 + t * 3.5 + 0.22 + bend;
      const y =
        0.5 +
        (0.33 * Math.sin(a) + 0.098 * Math.cos(12 * x - 6 * t)) * (0.9 + 0.14 * Math.sin(9 * x));
      if (!k) ctx.moveTo(x * w, y * h);
      else ctx.lineTo(x * w, y * h);
    }
    ctx.stroke();
  }
}
let frame = 0;
function schedule(value) {
  bend = value;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(paint);
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
canvas.onpointermove = (e) => {
  if (!reduced.matches) schedule((e.offsetY / canvas.clientHeight - 0.5) * 1.25);
};
canvas.onpointerleave = () => schedule(0);
new ResizeObserver(paint).observe(canvas);
paint();
