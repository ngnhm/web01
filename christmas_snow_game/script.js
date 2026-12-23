const $ = (id) => document.getElementById(id);

// Christmas countdown: the next December 25 at local midnight.
function updateCountdown() {
  const now = new Date();
  let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
  if (now >= target) target = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0);
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000) % 24;
  const minutes = Math.floor(diff / 60000) % 60;
  const seconds = Math.floor(diff / 1000) % 60;
  $('days').textContent = String(days).padStart(2, '0');
  $('hours').textContent = String(hours).padStart(2, '0');
  $('minutes').textContent = String(minutes).padStart(2, '0');
  $('seconds').textContent = String(seconds).padStart(2, '0');
  $('countdownNote').textContent = days === 0 ? '今天就是聖誕節！祝你有閃亮的一天。' : '每一次相遇，都是冬日的小驚喜。';
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Animated snowfall canvas.
const canvas = $('snow');
const ctx = canvas.getContext('2d');
let flakes = [];
let width = 0, height = 0;
function resizeSnow() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth; height = window.innerHeight;
  canvas.width = width * dpr; canvas.height = height * dpr;
  canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  flakes = Array.from({ length: Math.min(115, Math.floor(width / 8)) }, () => ({
    x: Math.random() * width, y: Math.random() * height,
    r: Math.random() * 2.2 + .6, speed: Math.random() * .8 + .35,
    drift: Math.random() * .7 - .35, alpha: Math.random() * .55 + .2
  }));
}
function drawSnow() {
  ctx.clearRect(0, 0, width, height);
  for (const f of flakes) {
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(235,248,255,${f.alpha})`; ctx.fill();
    f.y += f.speed; f.x += f.drift + Math.sin(f.y / 45) * .18;
    if (f.y > height + 5) { f.y = -5; f.x = Math.random() * width; }
    if (f.x < -5) f.x = width + 5;
    if (f.x > width + 5) f.x = -5;
  }
  requestAnimationFrame(drawSnow);
}
window.addEventListener('resize', resizeSnow);
resizeSnow(); drawSnow();

// Collection game.
const field = $('gameField');
const hint = $('fieldHint');
const scoreEl = $('score');
const bestEl = $('best');
const caughtEl = $('caught');
const missedEl = $('missed');
const meterFill = $('meterFill');
const meterText = $('meterText');
const statusEl = $('gameStatus');
let score = 0, caught = 0, missed = 0;
let best = Number(localStorage.getItem('polarBest') || 0);
let running = false, paused = false, spawnTimer = null;
let soundOn = false;
let audioContext = null;
bestEl.textContent = best;

const drops = [
  { type: 'gold', symbol: '♬', points: 30, weight: 35, label: '金鈴 +30' },
  { type: 'blue', symbol: '❄', points: 15, weight: 35, label: '雪鈴 +15' },
  { type: 'pink', symbol: '✧', points: 50, weight: 18, label: '星鈴 +50' },
  { type: 'danger', symbol: '◆', points: -20, weight: 12, label: '冰晶 −20' }
];

function updateStats() {
  scoreEl.textContent = score;
  caughtEl.textContent = caught;
  missedEl.textContent = missed;
  const progress = Math.max(0, Math.min(100, score / 300 * 100));
  meterFill.style.width = progress + '%';
  meterText.textContent = `${Math.max(0, score)} / 300`;
  if (score > best) {
    best = score;
    bestEl.textContent = best;
    localStorage.setItem('polarBest', String(best));
  }
}
function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 1500);
}
function playTone(isGood) {
  if (!soundOn) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = isGood ? 740 : 190;
    gain.gain.setValueAtTime(.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .18);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(); oscillator.stop(audioContext.currentTime + .18);
  } catch (error) { /* Audio is optional; the game still works without it. */ }
}
function weightedDrop() {
  const total = drops.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;
  for (const item of drops) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return drops[0];
}
function showFloatingText(x, y, text, good) {
  const label = document.createElement('span');
  label.className = `float-score ${good ? 'good' : 'bad'}`;
  label.textContent = text;
  label.style.left = x + 'px'; label.style.top = y + 'px';
  field.appendChild(label);
  setTimeout(() => label.remove(), 800);
}
function collect(drop, event) {
  if (!running || paused || drop.dataset.collected) return;
  drop.dataset.collected = 'true';
  const item = JSON.parse(drop.dataset.item);
  score = Math.max(0, score + item.points);
  if (item.points < 0) missed++;
  else caught++;
  updateStats();
  const rect = field.getBoundingClientRect();
  const x = event ? event.clientX - rect.left : drop.offsetLeft;
  const y = event ? event.clientY - rect.top : drop.offsetTop;
  showFloatingText(x, y, item.points > 0 ? `+${item.points}` : `${item.points}`, item.points > 0);
  playTone(item.points > 0);
  drop.remove();
  if (item.points > 0) toast(item.label);
  else toast('碰到冰晶了！小心 −20');
}
function spawnDrop() {
  if (!running || paused) return;
  const item = weightedDrop();
  const drop = document.createElement('div');
  drop.className = `drop ${item.type}`;
  drop.textContent = item.symbol;
  drop.setAttribute('role', 'button');
  drop.setAttribute('aria-label', item.label + '，移動游標碰觸收集');
  drop.dataset.item = JSON.stringify(item);
  const maxLeft = Math.max(8, field.clientWidth - 48);
  drop.style.left = (8 + Math.random() * (maxLeft - 8)) + 'px';
  const duration = 3.8 + Math.random() * 2.6;
  drop.style.animationDuration = duration + 's';
  drop.addEventListener('mouseenter', (event) => collect(drop, event));
  drop.addEventListener('animationend', () => {
    if (drop.isConnected) drop.remove();
  });
  field.appendChild(drop);
}
function scheduleSpawns() {
  clearInterval(spawnTimer);
  spawnTimer = setInterval(spawnDrop, 650);
}
function startGame() {
  document.querySelectorAll('.drop, .float-score').forEach(el => el.remove());
  score = 0; caught = 0; missed = 0; paused = false; running = true;
  updateStats();
  hint.classList.add('hidden');
  $('pauseBtn').textContent = 'Ⅱ 暫停';
  statusEl.textContent = 'COLLECTING';
  scheduleSpawns();
  spawnDrop();
  toast('探險開始！移動游標收集鈴鐺');
}
function pauseGame() {
  if (!running) return;
  paused = !paused;
  field.querySelectorAll('.drop').forEach(drop => {
    drop.style.animationPlayState = paused ? 'paused' : 'running';
  });
  $('pauseBtn').textContent = paused ? '▶ 繼續' : 'Ⅱ 暫停';
  statusEl.textContent = paused ? 'PAUSED' : 'COLLECTING';
  toast(paused ? '遊戲已暫停' : '繼續收集！');
}
$('startBtn').addEventListener('click', startGame);
$('playBtn').addEventListener('click', startGame);
$('pauseBtn').addEventListener('click', pauseGame);
$('soundBtn').addEventListener('click', () => {
  soundOn = !soundOn;
  $('soundBtn').textContent = soundOn ? '♫' : '♪';
  $('soundBtn').title = soundOn ? '關閉音效' : '開啟音效';
  $('soundBtn').setAttribute('aria-label', $('soundBtn').title);
  toast(soundOn ? '音效已開啟' : '音效已關閉');
});
