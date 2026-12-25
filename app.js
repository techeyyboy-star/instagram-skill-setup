{
const $ = id => document.getElementById(id), all = s => [...document.querySelectorAll(s)];
const video = $('vid'), player = $('player'), slot = $('slot'), steps = all('.st');
const KEY = 'ig-skill-setup';
let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch {}

// Progress ticks: kept in this browser only
function paint() {
  for (const s of steps) {
    const on = done.has(s.id), b = s.querySelector('.ok');
    s.classList.toggle('fin', on);
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? 'Ho gaya ✓' : 'Ho gaya?';
  }
  const n = steps.filter(s => done.has(s.id)).length;
  $('bar').style.width = n / steps.length * 100 + '%';
  $('count').textContent = n === steps.length ? 'Setup poora!' : n + ' / ' + steps.length + ' steps';
}
for (const s of steps) {
  s.querySelector('.ok').addEventListener('click', () => {
    done.has(s.id) ? done.delete(s.id) : done.add(s.id);
    try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch {}
    paint();
  });
  s.querySelector('.v').addEventListener('click', e => playAt(+e.currentTarget.dataset.t));
}

// Small floating player: the video stays in view while the steps are read
let slotSeen = true, shut = false;
function dock() { player.classList.toggle('dock', !slotSeen && !shut && (!video.paused || player.classList.contains('dock'))); }
function playAt(t) {
  shut = false;
  const go = () => { video.currentTime = t; video.play().catch(() => {}); };
  video.readyState ? go() : (video.addEventListener('loadedmetadata', go, { once: true }), video.load());
}
const seen = new IntersectionObserver(([e]) => { slotSeen = e.isIntersecting; dock(); }, { threshold: 0.15 });
seen.observe(slot);
video.addEventListener('play', () => { shut = false; dock(); });
$('shut').addEventListener('click', () => { shut = true; video.pause(); dock(); });
$('watch').addEventListener('click', () => { slot.scrollIntoView({ block: 'center' }); playAt(0); });

for (const b of all('.copy')) b.addEventListener('click', async () => {
  const text = b.previousElementSibling;
  try { await navigator.clipboard.writeText(text.textContent); b.textContent = 'Copied'; }
  catch {
    // In-app browsers often refuse the clipboard API: select the text and use the older copy command
    getSelection().selectAllChildren(text);
    b.textContent = document.execCommand('copy') ? 'Copied' : 'Select ho gaya';
  }
  setTimeout(() => { b.textContent = 'Copy'; }, 1600);
});
paint();
}
