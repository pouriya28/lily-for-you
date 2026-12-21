import { NAME, MEMORIES } from './memories.js';

function layer() {
  const c = document.createElement('canvas');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
  return c;
}
const fa = n => n.toLocaleString('fa-IR');

export function createExtras(total, onAllFound) {
  const sky = layer(), rain = layer();
  const ascii = document.getElementById('ascii');
  ascii.before(sky); ascii.after(rain);
  const s = sky.getContext('2d'), r = rain.getContext('2d');
  const stars = Array.from({ length: 130 }, () => [Math.random(), Math.random(), Math.random() * 7]);
  let name = [], petals = [], raining = false, done = false;

  function buildName() {
    const c = document.createElement('canvas');
    c.width = innerWidth; c.height = innerHeight;
    const x = c.getContext('2d');
    const size = Math.min(150, innerWidth * 1.4 / Math.max(3, NAME.length));
    x.font = `700 ${size}px Vazirmatn, Tahoma`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(NAME, c.width / 2, c.height / 2);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    name = [];
    for (let j = 0; j < c.height; j += 6)
      for (let i = 0; i < c.width; i += 6)
        if (d[(j * c.width + i) * 4 + 3] > 128)
          name.push({ x: i, y: j, sx: Math.random() * c.width, sy: Math.random() * c.height });
  }
  function resize() {
    for (const c of [sky, rain]) { c.width = innerWidth; c.height = innerHeight; }
    buildName();
  }
  addEventListener('resize', resize);
  document.fonts.load('700 40px Vazirmatn', NAME).finally(resize);

  const card = document.createElement('div');
  card.id = 'memory';
  card.hidden = true;
  card.innerHTML = '<div><button type="button" aria-label="بستن">✕</button><img alt=""><h3></h3><p></p></div>';
  const count = document.createElement('div');
  count.id = 'count';
  count.hidden = true;
  document.body.append(card, count);
  const found = new Set();
  const img = card.querySelector('img');
  img.onerror = () => img.hidden = true;
  const updateCount = () => count.textContent = `لیلیوم‌ها را لمس کن: ${fa(found.size)} از ${fa(total)}`;
  updateCount();

  card.querySelector('button').onclick = () => {
    card.hidden = true;
    if (found.size === total && !done) { done = true; count.hidden = true; onAllFound(); }
  };
  document.addEventListener('click', e => { if (e.target.closest('#letter .close')) raining = true; });

  return {
    found,
    showHint() { if (!done) count.hidden = false; },
    open(i) {
      const m = MEMORIES[i % MEMORIES.length];
      found.add(i); updateCount();
      img.hidden = false;
      img.src = `./assets/photos/${m.photo}`;
      card.querySelector('h3').textContent = m.title;
      card.querySelector('p').textContent = m.text;
      card.hidden = false;
    },
    mark(x, y, time) {
      r.save();
      r.textAlign = 'center'; r.textBaseline = 'middle';
      r.shadowColor = '#ffd36b'; r.shadowBlur = 12;
      r.fillStyle = '#fff3c4';
      for (let k = 0; k < 6; k++) {
        const life = (time * 0.6 + k / 6) % 1;
        const angle = k * 2.4 + time * 0.5;
        const glow = Math.sin(Math.PI * life);
        r.globalAlpha = glow;
        r.font = `${8 + glow * 14}px sans-serif`;
        r.fillText('✦', x + Math.cos(angle) * 30, y + Math.sin(angle) * 22 - life * 24);
      }
      r.restore();
    },
    draw(now, intro) {
      s.clearRect(0, 0, sky.width, sky.height);
      s.fillStyle = '#fff';
      for (const [x, y, p] of stars) {
        s.globalAlpha = 0.25 + 0.25 * Math.sin(now * 1.5 + p);
        s.fillText(p > 6 ? '+' : '.', x * sky.width, y * sky.height);
      }
      const q = now / intro;
      if (q < 1) {
        const k = 1 - Math.pow(1 - Math.min(q / 0.45, 1), 3);
        const out = Math.max(0, (q - 0.75) / 0.25);
        s.globalAlpha = 1 - out;
        s.fillStyle = '#f7b6cc';
        s.font = 'bold 9px monospace';
        for (const p of name) {
          const x = p.sx + (p.x - p.sx) * k + (p.sx - p.x) * out * 0.4;
          const y = p.sy + (p.y - p.sy) * k + (p.sy - p.y) * out * 0.4;
          s.fillText('@', x, y);
        }
        s.font = '10px sans-serif';
      }
      r.clearRect(0, 0, rain.width, rain.height);
      if (!raining) return;
      if (petals.length < 70) petals.push({ x: Math.random(), y: -20, v: 0.6 + Math.random(), a: Math.random() * 7 });
      for (const p of petals) {
        p.y += p.v; p.a += 0.02;
        if (p.y > rain.height) p.y = -20;
        r.fillStyle = p.v > 1.1 ? '#f7b6cc' : '#e0668f';
        r.beginPath();
        r.ellipse(p.x * rain.width + Math.sin(p.a) * 30, p.y, 7, 4, p.a, 0, 7);
        r.fill();
      }
    }
  };
}