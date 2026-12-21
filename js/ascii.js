// Renders the 3D scene at one pixel per character; later turns the characters into a heart.
const CW = 5, CH = 7, RAMP = ':-=+*o#%@';
const REDS = [[255, 45, 95], [220, 20, 70], [255, 110, 150], [255, 170, 195]];

export function createAscii(renderer) {
  const out = document.getElementById('ascii'), x = out.getContext('2d');
  const buf = document.createElement('canvas');
  const b = buf.getContext('2d', { willReadFrequently: true });
  let cols, rows, cells = [], heart = null, since = 0;

  function resize() {
    cols = Math.ceil(innerWidth / CW); rows = Math.ceil(innerHeight / CH);
    renderer.setPixelRatio(1);
    renderer.setSize(cols, rows, false);
    buf.width = cols; buf.height = rows;
    const r = Math.min(devicePixelRatio, 2);
    out.width = innerWidth * r; out.height = innerHeight * r;
    out.style.width = innerWidth + 'px'; out.style.height = innerHeight + 'px';
    x.setTransform(r, 0, 0, r, 0, 0);
    x.font = `bold ${CH + 1}px monospace`;
    x.textBaseline = 'top';
  }
  addEventListener('resize', resize);
  resize();

  const back = document.createElement('button');
  back.id = 'back'; back.type = 'button'; back.textContent = 'دیدن دوباره‌ی دسته‌گل';
  back.hidden = true;
  document.body.append(back);
  const scene = document.getElementById('c');

  function toHeart() {
    if (heart || !cells.length) return;
    const R = Math.min(innerWidth, innerHeight * 1.1) * 0.36;
    const TEXT = 'I LOVE YOU ';
    heart = [];
    let n = 0;
    for (let py = -1.3 * R; py <= 1.2 * R; py += 13) {
      for (let px = -1.25 * R; px <= 1.25 * R; px += 9) {
        const X = px / R, Y = -py / R;
        if ((X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 > 0) continue;
        const ch = TEXT[n++ % TEXT.length];
        if (ch === ' ') continue;
        const from = cells[Math.random() * cells.length | 0];
        heart.push({ fx: from[0], fy: from[1], color: from[2], to: REDS[(n / TEXT.length | 0) % REDS.length], hx: px, hy: py, ch });
      }
    }
    since = performance.now();
    back.hidden = false;
    scene.style.pointerEvents = 'none';
  }
  back.onclick = () => { heart = null; back.hidden = true; scene.style.pointerEvents = ''; };
  document.addEventListener('heart', toHeart);
  document.addEventListener('click', e => { if (e.target.closest('#letter .close')) setTimeout(toHeart, 1200); });

  function drawHeart() {
    const age = (performance.now() - since) / 1000;
    const m = Math.min(age / 2.5, 1), e = m * m * (3 - 2 * m);
    const phase = (age % 1.2) / 1.2;
    const thump = c => Math.exp(-((phase - c) ** 2) / 0.003);
    const beat = 1 + e * 0.1 * (thump(0.15) + 0.6 * thump(0.38));
    const cx = innerWidth / 2, cy = innerHeight / 2;
    x.clearRect(0, 0, innerWidth, innerHeight);
    x.save();
    x.translate(cx, cy); x.scale(beat, beat); x.translate(-cx, -cy);
    x.font = 'bold 13px monospace';
    x.textAlign = 'center';
    for (const p of heart) {
      const px = p.fx + (cx + p.hx - p.fx) * e;
      const py = p.fy + (cy + p.hy - p.fy) * e;
      x.fillStyle = `rgb(${p.color.map((v, k) => v + (p.to[k] - v) * e | 0)})`;
      x.fillText(m < 0.4 ? '@' : p.ch, px, py);
    }
    x.restore();
  }

  return () => {
    if (heart) return drawHeart();
    b.clearRect(0, 0, cols, rows);
    b.drawImage(renderer.domElement, 0, 0);
    const d = b.getImageData(0, 0, cols, rows).data;
    x.clearRect(0, 0, innerWidth, innerHeight);
    cells = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const k = (j * cols + i) * 4;
        if (d[k + 3] < 100) continue;
        const r = d[k], g = d[k + 1], bl = d[k + 2];
        const lum = (0.3 * r + 0.6 * g + 0.1 * bl) / 255;
        cells.push([i * CW, j * CH, [r, g, bl]]);
        x.fillStyle = `rgb(${r},${g},${bl})`;
        x.globalAlpha = 0.6;
        x.fillRect(i * CW, j * CH, CW, CH);
        x.globalAlpha = 1;
        x.fillText(RAMP[Math.min(RAMP.length - 1, lum * RAMP.length | 0)], i * CW, j * CH);
      }
    }
  };
}