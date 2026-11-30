const kickoff = Date.parse('2026-12-20T11:15:00-05:00');
const deadline = Date.parse('2026-12-30T17:00:00-05:00');
const countdown = document.querySelector('.countdown-values');
const countdownStatus = document.querySelector('#countdown-status');
const timeFields = ['days', 'hours', 'minutes', 'seconds'].map(id => document.getElementById(id));
let timer;

function updateCountdown() {
  const now = Date.now();
  if (now >= deadline) {
    countdownStatus.textContent = 'THE 2026 HACKATHON HAS ENDED';
    countdown.hidden = true;
    clearInterval(timer);
    return;
  }
  const inProgress = now >= kickoff;
  const status = inProgress ? 'SUBMISSION COUNTDOWN' : 'KICKOFF COUNTDOWN';
  if (countdownStatus.textContent !== status) countdownStatus.textContent = status;

  const remaining = Math.ceil(((inProgress ? deadline : kickoff) - now) / 1000);
  const values = [
    Math.floor(remaining / 86400),
    Math.floor(remaining / 3600) % 24,
    Math.floor(remaining / 60) % 60,
    remaining % 60,
  ];
  timeFields.forEach((field, index) => {
    const value = String(values[index]).padStart(2, '0');
    if (field.textContent !== value) field.textContent = value;
  });
}

if (Date.now() < deadline) timer = setInterval(updateCountdown, 1000);
updateCountdown();

const snow = document.querySelector('.snow');
const snowToggle = document.querySelector('.snow-toggle');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const snowContext = snow.getContext('2d');
let snowEnabled = Boolean(snowContext) && !motionPreference.matches;
let snowWidth = 0;
let snowHeight = 0;
let flakes = [];
let snowFrame;
let lastFrameTime;

function makeFlake(initial = false) {
  const depth = Math.random() ** 2;
  const radius = .55 + depth * 2.45;
  return {
    x: Math.random() * snowWidth,
    y: initial ? Math.random() * snowHeight : -radius * 4,
    depth,
    radius,
    speed: 17 + depth * 47 + Math.random() * 9,
    sway: Math.random() * Math.PI * 2,
    opacity: .23 + depth * .46 + Math.random() * .16,
  };
}

function resizeSnow() {
  const {width, height} = snow.getBoundingClientRect();
  if (width === snowWidth && height === snowHeight) return;

  snowWidth = width;
  snowHeight = height;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  snow.width = Math.round(width * pixelRatio);
  snow.height = Math.round(height * pixelRatio);
  snowContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const count = Math.max(42, Math.min(145, Math.round(width * height / 6200)));
  flakes = Array.from({length: count}, () => makeFlake(true));
}

function drawSnow(time) {
  const elapsed = Math.min((time - (lastFrameTime ?? time)) / 1000, .05);
  lastFrameTime = time;
  const wind = 7 + Math.sin(time / 2900) * 10;

  snowContext.clearRect(0, 0, snowWidth, snowHeight);
  snowContext.fillStyle = '#edf7ee';
  snowContext.shadowColor = '#e2f1e7';
  for (let index = 0; index < flakes.length; index++) {
    const flake = flakes[index];
    flake.sway += elapsed * (1 + flake.depth);
    flake.x += elapsed * (wind * (.5 + flake.depth) + Math.sin(flake.sway) * (8 + 14 * flake.depth));
    flake.y += elapsed * flake.speed;
    if (flake.y > snowHeight + 12) {
      flakes[index] = makeFlake();
      continue;
    }
    if (flake.x > snowWidth + 12) flake.x = -12;
    if (flake.x < -12) flake.x = snowWidth + 12;

    snowContext.globalAlpha = flake.opacity;
    snowContext.shadowBlur = flake.depth > .55 ? flake.radius * 1.9 : 0;
    snowContext.beginPath();
    snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    snowContext.fill();
  }

  snowFrame = requestAnimationFrame(drawSnow);
}

function syncSnowAnimation() {
  if (snowEnabled && !document.hidden) {
    resizeSnow();
    if (snowFrame === undefined) snowFrame = requestAnimationFrame(drawSnow);
    return;
  }

  cancelAnimationFrame(snowFrame);
  snowFrame = undefined;
  lastFrameTime = undefined;
}

function renderSnow() {
  snow.hidden = !snowEnabled;
  snowToggle.setAttribute('aria-pressed', String(snowEnabled));
  snowToggle.disabled = !snowContext || motionPreference.matches;
  snowToggle.title = motionPreference.matches ? 'Snowfall is disabled by your motion preference' : 'Toggle snowfall';
  syncSnowAnimation();
}

snowToggle.addEventListener('click', () => {
  snowEnabled = !snowEnabled;
  renderSnow();
});
motionPreference.addEventListener('change', () => {
  snowEnabled = Boolean(snowContext) && !motionPreference.matches;
  renderSnow();
});
document.addEventListener('visibilitychange', syncSnowAnimation);
new ResizeObserver(() => {
  if (snowEnabled) resizeSnow();
}).observe(snow);
renderSnow();

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? '×' : '☰';
}

menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
