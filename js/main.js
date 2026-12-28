const $ = id => document.getElementById(id);

/* The film of Plaintext. It only runs while it is on the screen. */
const film = $('film');
let isStopped = matchMedia('(prefers-reduced-motion:reduce)').matches;
const showState = () => { $('film-button').textContent = film.paused ? 'Play film' : 'Pause film'; };
film.onplay = film.onpause = showState;
showState();
film.onclick = () => { location.href = 'https://an3way.github.io/PlainText/'; };
$('film-button').onclick = () => {
  isStopped = !film.paused;
  if (isStopped) film.pause();
  else film.play().catch(showState);
};
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting && !isStopped) film.play().catch(showState);
  else film.pause();
}, { threshold: 0.25 }).observe(film);

/* The same first step as in Breach Checker: SHA-1, then only the first five characters.
   Everything stays on this page, nothing is sent. */
let latest = 0;
async function showCode() {
  const turn = ++latest;
  const bytes = new TextEncoder().encode($('word').value);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-1', bytes));
  if (turn !== latest) return; // a newer letter was typed
  const code = [...digest].map(byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
  const sent = document.createElement('b');
  sent.textContent = code.slice(0, 5);
  $('code').replaceChildren(sent, code.slice(5));
  $('result').textContent = `The tool would send ${code.slice(0, 5)} and keep the other 35 characters. This page sends nothing.`;
}
$('word').oninput = showCode;
showCode();

/* Real output of EXIF Scrubber for a test photo. */
const OUTPUT = {
  before: '--- photo.jpg ---\n⚠ GPS location found: 51.50736, -0.12764\n  Camera: Canon EOS 250D',
  after: '--- photo_clean.jpg ---\n✓ No GPS data found\n  Camera: Canon EOS 250D',
};
function showOutput(name) {
  $('output').textContent = OUTPUT[name];
  for (const id of ['before', 'after']) $(id).setAttribute('aria-pressed', id === name);
}
$('before').onclick = () => showOutput('before');
$('after').onclick = () => showOutput('after');
showOutput('before');

/* Petals drift slowly behind the page. The near ones are bigger and softer. */
const isCalm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const field = $('field');
const ctx = field.getContext('2d');
let petals = [];
function plantPetals() {
  const scale = Math.min(devicePixelRatio, 2);
  field.width = innerWidth * scale;
  field.height = innerHeight * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  petals = Array.from({ length: innerWidth < 700 ? 9 : 18 }, () => {
    const near = Math.random();
    return {
      x: Math.random() * innerWidth, y: Math.random() * innerHeight, size: 5 + near * near * 26,
      drift: (Math.random() - 0.5) * 9, rise: 4 + near * 9, angle: Math.random() * 6.3, turn: (Math.random() - 0.5) * 0.12,
      light: 0.12 + Math.random() * 0.16,
    };
  });
  drawPetals(0);
}
function drawPetals(seconds) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of petals) {
    p.x = (p.x + p.drift * seconds + innerWidth + 40) % (innerWidth + 40);
    p.y -= p.rise * seconds;
    if (p.y < -40) p.y = innerHeight + 40;
    p.angle += p.turn * seconds;
    ctx.save();
    ctx.translate(p.x - 20, p.y);
    ctx.rotate(p.angle);
    const shade = ctx.createLinearGradient(-p.size, 0, p.size, 0);
    shade.addColorStop(0, `rgba(242,241,238,${p.light})`);
    shade.addColorStop(1, `rgba(242,241,238,${p.light * 0.25})`);
    ctx.fillStyle = shade;
    ctx.beginPath(); // one round end and one pointed end
    ctx.moveTo(p.size, 0);
    ctx.bezierCurveTo(p.size * 0.4, p.size * 0.72, -p.size, p.size * 0.6, -p.size, 0);
    ctx.bezierCurveTo(-p.size, -p.size * 0.6, p.size * 0.4, -p.size * 0.72, p.size, 0);
    ctx.fill();
    ctx.restore();
  }
}
let plantedWidth = 0;
function onResize() {
  if (innerWidth === plantedWidth) return; // a phone changes only the height while scrolling
  plantedWidth = innerWidth;
  plantPetals();
}
onResize();
addEventListener('resize', onResize);
if (!isCalm) {
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    drawPetals(Math.min(0.05, (now - last) / 1000));
    last = now;
    requestAnimationFrame(frame);
  });

  const rising = document.querySelectorAll('.frame, .grid article, .hello');
  document.body.classList.add('moves');
  const watcher = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) { target.classList.add('seen'); watcher.unobserve(target); }
  }, { threshold: 0.08 });
  for (const card of rising) { card.classList.add('rise'); watcher.observe(card); }
}
