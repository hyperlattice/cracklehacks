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
let snowEnabled = !motionPreference.matches;

function renderSnow() {
  document.body.classList.toggle('snow-off', !snowEnabled);
  snowToggle.setAttribute('aria-pressed', String(snowEnabled));
  snowToggle.disabled = motionPreference.matches;
  snowToggle.title = motionPreference.matches ? 'Snowfall is disabled by your motion preference' : 'Toggle snowfall';
}

snowToggle.addEventListener('click', () => {
  snowEnabled = !snowEnabled;
  renderSnow();
});
motionPreference.addEventListener('change', () => {
  snowEnabled = !motionPreference.matches;
  renderSnow();
});
renderSnow();

for (let index = 0; index < 32; index++) {
  const flake = document.createElement('i');
  flake.style.setProperty('--x', Math.random() * 100 + '%');
  flake.style.setProperty('--size', 2 + Math.random() * 3 + 'px');
  flake.style.setProperty('--speed', 7 + Math.random() * 10 + 's');
  flake.style.setProperty('--delay', -Math.random() * 16 + 's');
  snow.append(flake);
}

const garland = document.querySelector('.garland');
const bulbColors = ['#ff767b', '#ffdc93', '#91e3b7', '#98cbfa'];
for (let index = 0; index < 13; index++) {
  const bulb = document.createElement('i');
  bulb.style.setProperty('--bulb', bulbColors[index % bulbColors.length]);
  bulb.style.setProperty('--delay', -(index % 4) * .55 + 's');
  bulb.style.setProperty('--drop', 7 + 13 * Math.sin(Math.PI * (index + .5) / 13) + 'px');
  garland.append(bulb);
}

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
