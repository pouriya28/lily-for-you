import { CONFIG } from './config.js';
import { startMusic } from './music.js';

let audio;
function rustle(seconds, freq, volume) {
  audio ??= new AudioContext();
  const buf = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    const env = Math.sin(Math.PI * i / d.length);
    d[i] = (Math.random() * 2 - 1) * env * (Math.random() < 0.01 ? 1 : 0.25);
  }
  const src = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
  src.buffer = buf;
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.7;
  gain.gain.value = volume;
  src.connect(filter).connect(gain).connect(audio.destination);
  src.start();
}

export function createLetter() {
  const wrap = document.createElement('div');
  wrap.id = 'letter';
  wrap.innerHTML = `
    <button class="envelope" type="button" aria-label="باز کردن نامه">
      <span class="back"></span><span class="sheet"></span><span class="front"></span><span class="flap"></span><span class="seal">♥</span>
      <span class="hint">برای تو، لمسش کن</span>
    </button>
    <div class="paper"><button class="close" type="button" aria-label="بستن">✕</button><p></p></div>`;
  document.body.append(wrap);
  const text = wrap.querySelector('p');
  let typing, pending;

  function show(state) {
    clearInterval(typing); clearTimeout(pending);
    wrap.className = state;
  }
  wrap.querySelector('.envelope').onclick = () => {
    if (wrap.className !== 'closed') return;
    show('opening');
    startMusic();
    rustle(0.5, 1800, 0.7);
    pending = setTimeout(() => {
      rustle(1, 3200, 0.5);
      show('reading');
      text.textContent = '';
      let n = 0;
      typing = setInterval(() => {
        text.textContent = CONFIG.letter.slice(0, ++n);
        if (n >= CONFIG.letter.length) clearInterval(typing);
      }, 70);
    }, 1100);
  };
  wrap.querySelector('.close').onclick = () => { rustle(0.4, 2500, 0.5); show('mini'); setTimeout(() => wrap.className = 'closed mini', 0); };
  wrap.querySelector('.envelope').addEventListener('pointerdown', () => { if (wrap.classList.contains('mini')) wrap.className = 'closed'; });
  return { open: () => show('closed') };
}