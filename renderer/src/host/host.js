import * as THREE from 'three';

// Browser side. Node calls init once, load for each shot, and draw for each frame.
// Nothing here uses requestAnimationFrame or timers, so every frame is set explicitly.
let renderer = null;
let scene = null;
let camera = null;
let update = null;
const stage = document.getElementById('stage');
const canvas = document.getElementById('gl');
const dipEl = document.getElementById('dip');
const overlay = document.getElementById('overlay');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

window.m3d = {
  ready: true,

  init(w, h) {
    stage.style.width = `${w}px`;
    stage.style.height = `${h}px`;
    canvas.width = w;
    canvas.height = h;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x101014, 1);
    return true;
  },

  async load(url, w, h, duration, params) {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 200);
    camera.position.set(0, 2, 8);
    const mod = await import(url);
    if (typeof mod.setup !== 'function') throw new Error(`${url} must export setup()`);
    const out = mod.setup({ THREE, scene, camera, renderer, width: w, height: h, duration, params });
    update = typeof out === 'function' ? out : out && out.update;
    if (typeof update !== 'function') throw new Error(`setup() in ${url} must return update(t) or { update }`);
    return true;
  },

  draw({ localT, dip, titles }) {
    if (update) update(localT);
    renderer.render(scene, camera);
    dipEl.style.background = dip ? dip.color : '#000';
    dipEl.style.opacity = dip ? String(dip.alpha) : '0';
    overlay.innerHTML = titles.map((t) => {
      const body = t.template === 'lower-third'
        ? `<div class="t-lower"><strong>${esc(t.text)}</strong>${t.subtitle ? `<span>${esc(t.subtitle)}</span>` : ''}</div>`
        : `<div class="t-card"><h1>${esc(t.text)}</h1>${t.subtitle ? `<p>${esc(t.subtitle)}</p>` : ''}</div>`;
      return `<div style="position:absolute;inset:0;opacity:${t.opacity}">${body}</div>`;
    }).join('');
    return true;
  },
};
