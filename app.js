// Open 3D Studio — overlay UI, point-of-interest popups, and a
// lightweight AI companion that doubles as the onboarding.

const scene = document.querySelector('a-scene');
const loading = document.getElementById('loading');

if (scene) {
  const hide = () => loading && loading.classList.add('done');
  scene.addEventListener('loaded', hide);
  setTimeout(hide, 8000); // safety net if a model hangs
}

// ---------- Point-of-interest popups ----------

const popup = document.getElementById('poi-popup');
const poiTitle = document.getElementById('poi-title');
const poiBody = document.getElementById('poi-body');
document.getElementById('poi-close').addEventListener('click', () => (popup.hidden = true));

document.querySelectorAll('.clickable').forEach(el => {
  el.addEventListener('click', () => {
    poiTitle.textContent = el.dataset.poiTitle || 'Point of interest';
    poiBody.textContent = el.dataset.poiBody || '';
    popup.hidden = false;
  });
});

// ---------- AI companion (local keyword guide) ----------

const AI_SUGGEST = [
  'What is this place?',
  'How do I move?',
  'Can I enter in VR?',
  'How do I customize it?',
];

const WELCOME = "Hi! I'm your guide. Use WASD or arrow keys to walk, drag to look, and click a point of interest. Ask me anything below, or tap a suggestion.";

function answer(q) {
  const t = q.toLowerCase().trim();
  if (!t) return 'Ask me about the space.';
  if (/what|place|here|about/.test(t))
    return 'An open, walkable 3D studio built with A-Frame. Explore the furniture, screens, and workbench; swap any mesh with your own.';
  if (/move|walk|control|wasd|keys/.test(t))
    return 'WASD or arrow keys to walk. Drag with your mouse — or your finger on a phone — to look. Click points of interest.';
  if (/vr|headset|goggle|webxr|ar/.test(t))
    return 'Tap the goggles icon at the bottom-right to enter VR on a WebXR headset. For on-device AR of individual models, see the sibling AR Anatomy Viewer.';
  if (/customi|change|swap|replace|brand|logo/.test(t))
    return 'Each mesh is a plain glTF/GLB in assets/. Replace the file, keep the same id, and the scene picks it up automatically.';
  if (/licens|source|credit|from/.test(t))
    return 'Scene content is CC BY 4.0. Third-party meshes keep their own licenses — see /llms.txt and /.well-known/agent.json.';
  if (/mobile|phone|touch/.test(t))
    return 'Touch works too: one finger to look, pinch to zoom. Rotate your device to use the gyroscope.';
  return 'I don\'t have that answer locally. Try: "what is this place", "how do I move", "how do I customize it".';
}

function initAI() {
  const panel = document.getElementById('ai-panel');
  const openBtn = document.getElementById('ai-btn');
  const closeBtn = document.getElementById('ai-close');
  const form = document.getElementById('ai-form');
  const input = document.getElementById('ai-input');
  const log = document.getElementById('ai-log');
  const suggest = document.getElementById('ai-suggest');

  const open = () => {
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    input.focus();
  };
  const close = () => {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
  };

  openBtn.addEventListener('click', () => (panel.classList.contains('open') ? close() : open()));
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  suggest.innerHTML = AI_SUGGEST.map(s => `<button type="button" class="chip">${s}</button>`).join('');
  suggest.addEventListener('click', e => {
    const b = e.target.closest('button.chip');
    if (b) { input.value = b.textContent; form.requestSubmit(); }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    const a = answer(q);
    log.insertAdjacentHTML('beforeend', `
      <div class="msg user"><span>${escapeHTML(q)}</span></div>
      <div class="msg bot"><span>${escapeHTML(a)}</span></div>
    `);
    log.scrollTop = log.scrollHeight;
    input.value = '';
  });
}

function escapeHTML(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function greetOnce() {
  const log = document.getElementById('ai-log');
  log.insertAdjacentHTML('beforeend', `<div class="msg bot"><span>${escapeHTML(WELCOME)}</span></div>`);
  let seen = false;
  try { seen = localStorage.getItem('companion-greeted') === '1'; } catch {}
  if (seen) return;
  const panel = document.getElementById('ai-panel');
  const openBtn = document.getElementById('ai-btn');
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  openBtn.setAttribute('aria-expanded', 'true');
  try { localStorage.setItem('companion-greeted', '1'); } catch {}
}

initAI();
greetOnce();
