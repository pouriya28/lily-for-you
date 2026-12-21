const song = new Audio('./assets/audio/song.mp3');
song.loop = true;

const button = document.createElement('button');
button.id = 'gramophone';
button.type = 'button';
button.setAttribute('aria-label', 'پخش یا توقف آهنگ');
button.innerHTML = '<img src="./assets/images/gramophone.png" alt="">';
document.body.append(button);

const symbols = ['♪', '♫', '♩', '♬'];
const colors = ['#f7b6cc', '#ffd98a', '#8fd0ff', '#fff'];
const pick = list => list[Math.random() * list.length | 0];
let timer;

function addNote() {
  const note = document.createElement('span');
  note.className = 'note';
  note.textContent = pick(symbols);
  note.style.color = pick(colors);
  note.style.setProperty('--x', `${40 + Math.random() * 80}px`);
  note.style.setProperty('--y', `${-10 + Math.random() * 90}px`);
  note.onanimationend = () => note.remove();
  button.append(note);
}

song.onplay = () => {
  clearInterval(timer);
  button.classList.add('playing');
  timer = setInterval(addNote, 350);
};
song.onpause = () => {
  clearInterval(timer);
  button.classList.remove('playing');
};
song.onerror = () => button.title = 'فایل assets/audio/song.mp3 پیدا نشد';

export const startMusic = () => song.play().catch(() => {});
button.onclick = () => song.paused ? startMusic() : song.pause();