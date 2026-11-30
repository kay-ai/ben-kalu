/* 3D ward columns: 13 hexagonal columns, one per ward, height = projects delivered.
   Drag to turn, tap to select. Falls back to the 2D bars when WebGL is unavailable.
   A classic script (not type="module") so it also runs when index.html is opened straight
   from disk; three.js is pulled in with a dynamic import through the page's import map. */
(function () {
const stage = document.getElementById('stage');
const labelsEl = document.getElementById('stageLabels');
const section = document.getElementById('wards');

function fallback() { section.classList.add('no-gl'); }

async function boot() {
  const BK = window.BK;
  if (!BK || !stage) return;
  let THREE;
  try {
    THREE = await Promise.race([
      import('three'),
      new Promise((_, no) => setTimeout(() => no(new Error('three.js timed out')), 10000))
    ]);
  } catch (e) { return fallback(); }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return fallback(); }
  if (!renderer.getContext()) return fallback();

  const small = () => stage.clientWidth < 560;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small() ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.prepend(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 11.6, 13.4);
  camera.lookAt(0, 0.2, 0);

  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x2a0a0a, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(5, 11, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  key.shadow.bias = -0.0008;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xf2c14e, 1.1);
  rim.position.set(-6, 4, -6);
  scene.add(rim);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(7.2, 64), new THREE.ShadowMaterial({ opacity: 0.38 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.6, 5.64, 96), new THREE.MeshBasicMaterial({ color: 0xf2c14e, transparent: true, opacity: 0.35 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01;
  scene.add(ring);

  const group = new THREE.Group();
  scene.add(group);

  // axial hex layout: centre, ring of 6, and 6 outer corner cells
  const order = ['Bende', 'Itumbauzo', 'Ozuitem', 'Uzuakoli', 'Umuimenyi', 'Umuhu/Ezechi', 'Igbere A', 'Igbere B', 'Ugwueke/Ezeukwu', 'Item A', 'Item B', 'Item C', 'Amankalu/Akoliufu'];
  const axial = [[0, 0], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1], [2, 0], [2, -2], [0, -2], [-2, 0], [-2, 2], [0, 2]];
  const size = 1.08, gap = 0.9;
  const max = Math.max(...order.map(w => BK.counts[w] || 1));
  const cols = [];
  const geoCache = new Map();
  const COL = { side: new THREE.Color(0x8e1a22), sideSel: new THREE.Color(0xc0303a), top: new THREE.Color(0xf3dfb0), topSel: new THREE.Color(0xf2c14e) };

  order.forEach((w, i) => {
    const [q, r] = axial[i];
    const x = size * Math.sqrt(3) * (q + r / 2), z = size * 1.5 * r;
    const h = 0.35 + (BK.counts[w] / max) * 3.6;
    let geo = geoCache.get(h);
    if (!geo) { geo = new THREE.CylinderGeometry(size * gap, size * gap, h, 6, 1); geo.translate(0, h / 2, 0); geoCache.set(h, geo); }
    const side = new THREE.MeshStandardMaterial({ color: COL.side.clone(), roughness: 0.55, metalness: 0.05 });
    const top = new THREE.MeshStandardMaterial({ color: COL.top.clone(), roughness: 0.4, metalness: 0.05, emissive: new THREE.Color(0xf2c14e), emissiveIntensity: 0 });
    const mesh = new THREE.Mesh(geo, [side, top, side]);
    mesh.position.set(x, 0, z);
    mesh.rotation.y = Math.PI / 6;
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.userData = { ward: w, h, i, lift: 0, liftTo: 0, grow: 0 };
    group.add(mesh);
    const lab = document.createElement('div');
    lab.className = 'hexlab';
    lab.innerHTML = `${w.replace('/', ' / ')}<b>${BK.counts[w]}</b>`;
    labelsEl.appendChild(lab);
    cols.push({ mesh, side, top, lab });
  });

  let selected = 'Bende', hovered = null;
  function paint() {
    cols.forEach(({ mesh, side, top, lab }) => {
      const w = mesh.userData.ward, sel = w === selected, hov = w === hovered;
      side.color.copy(sel ? COL.sideSel : COL.side);
      top.color.copy(sel ? COL.topSel : COL.top);
      top.emissiveIntensity = sel ? 0.35 : hov ? 0.12 : 0;
      mesh.userData.liftTo = sel ? 0.35 : hov ? 0.18 : 0;
      lab.classList.toggle('is-sel', sel);
    });
  }
  paint();
  document.addEventListener('bk:ward', e => { selected = e.detail; paint(); });

  // sizing
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 560 ? 31 : 34;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  // interaction: drag to turn (horizontal only, so the page still scrolls), tap to pick
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null, rotTarget = -0.35, rot = -0.35, lastMove = 0;
  group.rotation.y = rot;
  function pickAt(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(group.children, false)[0];
    return hit ? hit.object.userData.ward : null;
  }
  const el = renderer.domElement;
  el.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY, rot: rotTarget, moved: false }; });
  window.addEventListener('pointermove', ev => {
    if (down) {
      const dx = ev.clientX - down.x;
      if (Math.abs(dx) > 5) down.moved = true;
      if (down.moved) { rotTarget = down.rot + dx * 0.008; lastMove = performance.now(); }
    } else if (ev.target === el && ev.pointerType === 'mouse') {
      const w = pickAt(ev);
      if (w !== hovered) { hovered = w; el.style.cursor = w ? 'pointer' : 'grab'; paint(); }
    }
  }, { passive: true });
  window.addEventListener('pointerup', ev => {
    if (down && !down.moved && ev.target === el) {
      const w = pickAt(ev);
      if (w) { selected = w; paint(); BK.selectWard(w, '3d'); }
    }
    down = null;
  });
  el.addEventListener('pointerleave', () => { if (hovered) { hovered = null; paint(); } });

  // render only while visible
  let visible = false, started = false, t0 = 0;
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !started) { started = true; t0 = performance.now(); }
    if (visible) requestAnimationFrame(loop);
  }, { threshold: 0.05 }).observe(stage);

  const v = new THREE.Vector3();
  function loop(now) {
    if (!visible) return;
    const t = (now - t0) / 1000;
    if (!BK.reduce && !down && now - lastMove > 2500) rotTarget += 0.0016;
    rot += (rotTarget - rot) * 0.08;
    group.rotation.y = rot;

    const w = stage.clientWidth, h = stage.clientHeight;
    cols.forEach(({ mesh }) => { mesh.position.y = mesh.userData.lift; });
    scene.updateMatrixWorld(true);
    cols.forEach(({ mesh, lab }, i) => {
      const u = mesh.userData;
      const g = BK.reduce ? 1 : Math.min(1, Math.max(0, (t - i * 0.06) / 0.9));
      u.grow = 1 - Math.pow(1 - g, 3);
      u.lift += (u.liftTo - u.lift) * 0.15;
      mesh.scale.y = Math.max(0.001, u.grow);
      mesh.position.y = u.lift;
      v.set(0, u.h * u.grow + u.lift + 0.15, 0).applyMatrix4(mesh.matrixWorld).project(camera);
      lab.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px) translate(-50%,-100%)`;
      lab.style.opacity = u.grow > 0.6 ? 1 : 0;
      lab.style.zIndex = String(Math.round((1 - v.z) * 1000));
    });
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); fallback(); });
}

boot().catch(fallback);
})();
