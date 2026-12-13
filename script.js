const contract = '31FPq989jXKUCExaFydsgipgevCYyuDPRg8n7enspump';
const mainVideo = document.querySelector('#main-video');
const soundButton = document.querySelector('#sound-button');
mainVideo.volume = 0.3;
mainVideo.muted = false;
const channelButtons = document.querySelector('.channel-buttons');
let videoFiles = [];
let currentFile = '';
function selectVideo(file, play = false) {
  currentFile = file;
  mainVideo.src = file;
  document.querySelector('#channel-label').textContent = `CH ${String(videoFiles.indexOf(file) + 1).padStart(2, '0')}`;
  document.querySelector('#video-caption').textContent = '';
  channelButtons.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.file === file));
  });
  if (play) mainVideo.play().catch(() => {});
}
function renderChannels(files) {
  if (JSON.stringify(files) === JSON.stringify(videoFiles)) return;
  videoFiles = files;
  channelButtons.replaceChildren();
  files.forEach((file, index) => {
    const button = document.createElement('button');
    button.textContent = String(index + 1).padStart(2, '0');
    button.dataset.file = file;
    button.setAttribute('aria-label', `Play video ${index + 1}`);
    button.addEventListener('click', () => selectVideo(file, true));
    channelButtons.append(button);
  });
  if (!files.length) {
    currentFile = '';
    mainVideo.removeAttribute('src');
    mainVideo.load();
    document.querySelector('#channel-label').textContent = 'NO VIDEOS';
    return;
  }
  if (!files.includes(currentFile)) selectVideo(files[0]);
  else channelButtons.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.file === currentFile)));
}
async function refreshVideos() {
  if (location.protocol === 'file:') {
    renderChannels(window.piplupVideos || []);
    return;
  }
  try {
    const response = await fetch('/api/videos', { cache: 'no-store' });
    if (!response.ok) throw new Error('Video index unavailable');
    const files = await response.json();
    if (Array.isArray(files)) renderChannels(files);
  } catch {
    if (!videoFiles.length) renderChannels(window.piplupVideos || []);
  }
}
mainVideo.addEventListener('error', () => {
  const failed = currentFile;
  renderChannels(videoFiles.filter(file => file !== failed));
});
refreshVideos();
setInterval(refreshVideos, 5000);
soundButton.addEventListener('click', () => {
  mainVideo.muted = !mainVideo.muted;
  if (!mainVideo.muted) mainVideo.play().catch(() => {});
  soundButton.textContent = mainVideo.muted ? 'sound on' : 'mute';
});
mainVideo.addEventListener('volumechange', () => {
  soundButton.textContent = mainVideo.muted ? 'sound on' : 'mute';
});
document.querySelector('#copy-ca').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(contract);
    status.textContent = 'copied!';
  } catch {
    status.textContent = contract;
  }
});
const storage = {
  read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch {}
  }
};
const pollResult = document.querySelector('#poll-result');
const oldVote = storage.read('piplup-poll-v2', '');
if (oldVote) pollResult.textContent = `you voted: ${oldVote}`;
document.querySelector('#poll-form').addEventListener('submit', event => {
  event.preventDefault();
  const vote = new FormData(event.currentTarget).get('vote');
  storage.write('piplup-poll-v2', vote);
  pollResult.textContent = `you voted: ${vote}`;
});
const notesContainer = document.querySelector('#guest-notes');
if (!storage.read('piplup-guestbook-reset-20261213', false)) {
  storage.write('piplup-notes', []);
  storage.write('piplup-guestbook-reset-20261213', true);
}
let notes = storage.read('piplup-notes', []);
if (!Array.isArray(notes)) notes = [];
function renderNotes() {
  notesContainer.replaceChildren();
  notes.forEach(note => {
    const article = document.createElement('article');
    article.className = 'guest-note';
    const name = document.createElement('strong');
    name.textContent = note.name;
    const message = document.createElement('p');
    message.textContent = note.message;
    article.append(name, message);
    notesContainer.append(article);
  });
}
renderNotes();
document.querySelector('#guest-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const name = String(data.get('name')).trim();
  const message = String(data.get('message')).trim();
  if (!name || !message) return;
  notes.unshift({ name: name.slice(0, 28), message: message.slice(0, 240) });
  notes = notes.slice(0, 30);
  storage.write('piplup-notes', notes);
  renderNotes();
  form.reset();
});
const imageDialog = document.querySelector('#image-dialog');
const galleryItems = Array.from(document.querySelectorAll('[data-full]'));
const galleryImage = document.querySelector('#full-image');
let galleryIndex = 0;
function showGalleryImage(index) {
  galleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[galleryIndex];
  galleryImage.src = item.dataset.full;
  galleryImage.alt = item.querySelector('img').alt;
  document.querySelector('#gallery-position').textContent = (galleryIndex + 1) + ' / ' + galleryItems.length;
}
galleryItems.forEach((button, index) => {
  button.addEventListener('click', () => {
    showGalleryImage(index);
    imageDialog.showModal();
  });
});
document.querySelector('#gallery-prev').addEventListener('click', () => showGalleryImage(galleryIndex - 1));
document.querySelector('#gallery-next').addEventListener('click', () => showGalleryImage(galleryIndex + 1));
imageDialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showGalleryImage(galleryIndex + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
document.querySelector('#close-dialog').addEventListener('click', () => imageDialog.close());
imageDialog.addEventListener('click', event => {
  if (event.target === imageDialog) {
    const rect = imageDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) imageDialog.close();
  }
});
const pet = document.querySelector('#roaming-piplup');
let petX = 20;
let petY = Math.max(8, innerHeight - 80);
let velocityX = 55;
let velocityY = -38;
let pausedUntil = 0;
let previousTime = 0;
let petResetTimer;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
pet.addEventListener('click', () => {
  pausedUntil = performance.now() + 3500;
  pet.classList.add('caught');
  pet.querySelector('img').src = 'assets/gifs/5.gif';
  clearTimeout(petResetTimer);
  petResetTimer = setTimeout(() => {
    pet.classList.remove('caught');
    pet.querySelector('img').src = 'assets/gifs/7.gif';
  }, 3500);
});
pet.addEventListener('pointerenter', () => {
  pausedUntil = Math.max(pausedUntil, performance.now() + 700);
});
function fly(time) {
  const delta = Math.min((time - previousTime) / 1000, 0.05);
  previousTime = time;
  const right = Math.max(8, innerWidth - pet.offsetWidth - 8);
  const bottom = Math.max(8, innerHeight - pet.offsetHeight - 8);
  if (!reducedMotion.matches && time > pausedUntil && !pet.matches(':hover') && document.activeElement !== pet) {
    petX += velocityX * delta;
    petY += velocityY * delta;
    if (petX >= right || petX <= 8) velocityX *= -1;
    if (petY >= bottom || petY <= 8) velocityY *= -1;
  }
  petX = Math.max(8, Math.min(right, petX));
  petY = Math.max(8, Math.min(bottom, petY));
  pet.style.left = petX + 'px';
  pet.style.top = petY + 'px';
  pet.querySelector('img').style.transform = 'scaleX(' + (velocityX > 0 ? 1 : -1) + ')';
  requestAnimationFrame(fly);
}
requestAnimationFrame(fly);

soundButton.textContent = mainVideo.muted ? 'sound on' : 'mute';

mainVideo.addEventListener('loadedmetadata', () => {
  if (mainVideo.videoWidth && mainVideo.videoHeight) {
    const ratio = mainVideo.videoWidth / mainVideo.videoHeight;
    mainVideo.style.width = Math.min(620, 380 * ratio) + 'px';
    document.querySelector('.player-layout').style.setProperty('--player-width', Math.min(620, 380 * ratio) + 'px');
    mainVideo.style.aspectRatio = String(ratio);
  }
});
const hoverSound = new Audio('assets/duck.mp3');
hoverSound.preload = 'none';
hoverSound.volume = 0.2;
let hoverSoundEnabled = false;
let lastDuckTime = -Infinity;
const hoverMotion = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
document.addEventListener('pointerdown', () => {
  hoverSoundEnabled = true;
}, { once: true });
document.addEventListener('keydown', () => {
  hoverSoundEnabled = true;
}, { once: true });
document.addEventListener('animationstart', event => {
  if (event.animationName !== 'piplup-hover-dance' || !hoverSoundEnabled || !hoverMotion.matches) return;
  const now = performance.now();
  if (now - lastDuckTime < 400) return;
  lastDuckTime = now;
  const sound = hoverSound.cloneNode();
  sound.volume = hoverSound.volume;
  sound.play().catch(() => {});
});
