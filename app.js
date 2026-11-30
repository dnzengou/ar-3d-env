// Innoplaya Makerspace — overlay UI, onboarding tour, point-of-interest popups,
// and a lightweight offline AI guide stub.

const scene = document.querySelector('a-scene');
const loading = document.getElementById('loading');

if (scene) {
  const hide = () => loading && loading.classList.add('done');
  scene.addEventListener('loaded', hide);
  // Safety net: hide loader after 8s even if a model hangs.
  setTimeout(hide, 8000);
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

// ---------- Onboarding tour ----------

const TOUR = [
  { title: 'Move around', body: 'Use WASD (or arrow keys) to walk. Drag with your mouse — or your finger on a phone — to look around.' },
  { title: 'Interact', body: 'Click a point of interest (the astronaut, the logo wall, the workbench) to read what it is and how to swap it.' },
  { title: 'Enter VR', body: 'Tap the goggles icon at the bottom-right. On a WebXR headset you’ll walk inside the space.' },
];

function initTour() {
  const tour = document.getElementById('tour');
  const title = document.getElementById('tour-title');
  const body = document.getElementById('tour-body');
  const next = document.getElementById('tour-next');
  const skip = document.getElementById('tour-skip');
  let i = 0;

  const show = () => {
    const step = TOUR[i];
    title.textContent = `${i + 1}. ${step.title}`;
    body.textContent = step.body;
    next.textContent = i === TOUR.length - 1 ? 'Got it' : 'Next';
    tour.hidden = false;
  };
  const done = () => {
    tour.hidden = true;
    try { localStorage.setItem('innoplaya-tour-done', '1'); } catch {}
  };

  next.addEventListener('click', () => {
    if (i < TOUR.length - 1) { i++; show(); } else done();
  });
  skip.addEventListener('click', done);
  document.getElementById('help-btn').addEventListener('click', () => { i = 0; show(); });

  let seen = false;
  try { seen = localStorage.getItem('innoplaya-tour-done') === '1'; } catch {}
  if (!seen) show();
}

// ---------- AI guide (local keyword stub) ----------

const AI_SUGGEST = [
  'What is this place?',
  'How do I move?',
  'Can I enter in VR?',
  'How do I customize it?',
];

function answer(q) {
  const t = q.toLowerCase().trim();
  if (!t) return 'Ask me about the space.';
  if (/what|place|here/.test(t))
    return 'This is Innoplaya — an open, walkable makerspace built with A-Frame. Explore the furniture, screens, and logo wall; swap any mesh with your own.';
  if (/move|walk|control|wasd/.test(t))
    return 'WASD or arrow keys to walk. Drag with your mouse (or finger) to look. Click points of interest.';
  if (/vr|headset|goggle|webxr|ar/.test(t))
    return 'Click the goggles icon (bottom-right) to enter VR on a WebXR headset. WebXR AR is experimental — the model-viewer sibling project is better for on-device AR.';
  if (/customi|change|swap|replace|brand|logo/.test(t))
    return 'Each mesh is a plain glTF/GLB in assets/. Replace the file, keep the same id, and the scene picks it up. The backdrop logo is assets/img/innoplaya.png + assets/logga.gltf.';
  if (/licens|source|credit|from/.test(t))
    return 'Scene content is CC BY 4.0. Models and textures are community-contributed references — see /llms.txt and /.well-known/agent.json.';
  if (/mobile|phone|touch/.test(t))
    return 'Touch works too: one finger to look, pinch to zoom. Movement on phones is easier with the gyroscope — rotate your device.';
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

initTour();
initAI();
