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
    if (field.textContent !== value) {
      const hadValue = field.textContent !== '--';
      field.textContent = value;
      if (hadValue) {
        field.classList.remove('is-ticking');
        void field.offsetWidth;
        field.classList.add('is-ticking');
      }
    }
  });
}

if (Date.now() < deadline) timer = setInterval(updateCountdown, 1000);
updateCountdown();

const snow = document.querySelector('.snow');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const snowContext = snow.getContext('2d');
let snowWidth = 0;
let snowHeight = 0;
let flakes = [];
let snowFrame;
let lastFrameTime;
let snowInView = true;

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

function drawSnow(time, elapsed) {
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
}

function animateSnow(time) {
  const elapsed = Math.min((time - (lastFrameTime ?? time)) / 1000, .05);
  lastFrameTime = time;
  drawSnow(time, elapsed);
  snowFrame = requestAnimationFrame(animateSnow);
}

function syncSnowAnimation() {
  resizeSnow();
  if (snowInView && !document.hidden && !motionPreference.matches) {
    if (snowFrame === undefined) snowFrame = requestAnimationFrame(animateSnow);
    return;
  }

  if (snowFrame !== undefined) cancelAnimationFrame(snowFrame);
  snowFrame = undefined;
  lastFrameTime = undefined;
  if (snowInView && !document.hidden) drawSnow(0, 0);
}

if (snowContext) {
  motionPreference.addEventListener('change', syncSnowAnimation);
  document.addEventListener('visibilitychange', syncSnowAnimation);
  new ResizeObserver(syncSnowAnimation).observe(snow);
  new IntersectionObserver(([entry]) => {
    snowInView = entry.isIntersecting;
    syncSnowAnimation();
  }).observe(snow);
  syncSnowAnimation();
}

import('./snow-three.js')
  .then(({ startSnowflakes }) => startSnowflakes(snow))
  .catch(() => {
    // The 2D snow still runs if the Three.js module or WebGL renderer is unavailable.
  });

const trailMap = document.querySelector('.trail-map');

trailMap.addEventListener('click', event => {
  if (event.target.closest('a')) trailMap.open = false;
});
trailMap.addEventListener('keydown', event => {
  if (event.key === 'Escape' && trailMap.open) {
    trailMap.open = false;
    trailMap.querySelector('summary').focus();
  }
});

function attach3DTilt(selector, maxTilt = 7) {
  for (const card of document.querySelectorAll(selector)) {
    card.addEventListener('pointermove', event => {
      if (motionPreference.matches || event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const ry = (px - .5) * maxTilt * 2;
      const rx = (.5 - py) * maxTilt * 2;
      card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      card.style.setProperty('--glare', '1');
    });

    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
      card.style.removeProperty('--glare');
    });
  }
}

attach3DTilt('.idea-note', 6);
attach3DTilt('.prize-note', 4.5);
