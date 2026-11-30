'use client';
/* 3D ward columns: 13 hexagonal columns, one per ward, height = projects delivered.
   Drag to turn, tap to select. Shows 2D bars when WebGL is unavailable. */
import { useEffect, useRef, useState } from 'react';
import { COUNTS, WARDS } from '@/lib/data';

// axial hex layout: centre, a ring of 6, and 6 outer corner cells
const ORDER = ['Bende', 'Itumbauzo', 'Ozuitem', 'Uzuakoli', 'Umuimenyi', 'Umuhu/Ezechi', 'Igbere A', 'Igbere B', 'Ugwueke/Ezeukwu', 'Item A', 'Item B', 'Item C', 'Amankalu/Akoliufu'];
const AXIAL: [number, number][] = [[0, 0], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1], [2, 0], [2, -2], [0, -2], [-2, 0], [-2, 2], [0, 2]];

type Props = { selected: string; onSelect: (ward: string) => void };

export default function WardStage({ selected, onSelect }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const [noGl, setNoGl] = useState(false);
  // the 3D scene reads these through refs so it is built once, not on every selection
  const selectedRef = useRef(selected);
  const onSelectRef = useRef(onSelect);
  const paintRef = useRef<() => void>(() => {});
  onSelectRef.current = onSelect;

  useEffect(() => { selectedRef.current = selected; paintRef.current(); }, [selected]);

  useEffect(() => {
    const stage = stageRef.current, labelsEl = labelsRef.current;
    if (!stage || !labelsEl) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      let THREE: typeof import('three');
      try { THREE = await import('three'); } catch { if (!disposed) setNoGl(true); return; }
      if (disposed) return;

      let renderer: import('three').WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        if (!renderer.getContext()) throw new Error('no context');
      } catch { setNoGl(true); return; }

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const small = () => stage.clientWidth < 560;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small() ? 1.5 : 1.75));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const el = renderer.domElement;
      el.setAttribute('aria-hidden', 'true');
      stage.prepend(el);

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
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.01;
      scene.add(ring);

      const group = new THREE.Group();
      scene.add(group);

      const size = 1.08, gap = 0.9;
      const max = Math.max(...ORDER.map(w => COUNTS[w] || 1));
      const COL = { side: new THREE.Color(0x8e1a22), sideSel: new THREE.Color(0xc0303a), top: new THREE.Color(0xf3dfb0), topSel: new THREE.Color(0xf2c14e) };
      type Col = { mesh: import('three').Mesh; side: import('three').MeshStandardMaterial; top: import('three').MeshStandardMaterial; lab: HTMLDivElement; h: number; lift: number; liftTo: number; grow: number };
      const cols: Col[] = [];
      const geos: import('three').BufferGeometry[] = [];

      ORDER.forEach((w, i) => {
        const [q, r] = AXIAL[i];
        const x = size * Math.sqrt(3) * (q + r / 2), z = size * 1.5 * r;
        const h = 0.35 + ((COUNTS[w] || 0) / max) * 3.6;
        const geo = new THREE.CylinderGeometry(size * gap, size * gap, h, 6, 1);
        geo.translate(0, h / 2, 0);
        geos.push(geo);
        const side = new THREE.MeshStandardMaterial({ color: COL.side.clone(), roughness: 0.55, metalness: 0.05 });
        const top = new THREE.MeshStandardMaterial({ color: COL.top.clone(), roughness: 0.4, metalness: 0.05, emissive: new THREE.Color(0xf2c14e), emissiveIntensity: 0 });
        const mesh = new THREE.Mesh(geo, [side, top, side]);
        mesh.position.set(x, 0, z);
        mesh.rotation.y = Math.PI / 6;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.ward = w;
        group.add(mesh);
        const lab = document.createElement('div');
        lab.className = 'hexlab';
        lab.textContent = w.replace('/', ' / ');
        const b = document.createElement('b');
        b.textContent = String(COUNTS[w] || 0);
        lab.appendChild(b);
        labelsEl.appendChild(lab);
        cols.push({ mesh, side, top, lab, h, lift: 0, liftTo: 0, grow: 0 });
      });

      let hovered: string | null = null;
      const paint = () => {
        cols.forEach(c => {
          const w = c.mesh.userData.ward as string, sel = w === selectedRef.current, hov = w === hovered;
          c.side.color.copy(sel ? COL.sideSel : COL.side);
          c.top.color.copy(sel ? COL.topSel : COL.top);
          c.top.emissiveIntensity = sel ? 0.35 : hov ? 0.12 : 0;
          c.liftTo = sel ? 0.35 : hov ? 0.18 : 0;
          c.lab.classList.toggle('is-sel', sel);
        });
      };
      paintRef.current = paint;
      paint();

      const resize = () => {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.fov = w < 560 ? 31 : 34;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(stage);
      resize();

      // drag to turn (horizontal only, so the page still scrolls), tap to pick
      const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
      let down: { x: number; rot: number; moved: boolean } | null = null;
      let rotTarget = -0.35, rot = -0.35, lastMove = 0;
      group.rotation.y = rot;
      const pickAt = (ev: PointerEvent) => {
        const r = el.getBoundingClientRect();
        ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(group.children, false)[0];
        return hit ? (hit.object.userData.ward as string) : null;
      };
      const onDown = (ev: PointerEvent) => { down = { x: ev.clientX, rot: rotTarget, moved: false }; };
      const onMove = (ev: PointerEvent) => {
        if (down) {
          const dx = ev.clientX - down.x;
          if (Math.abs(dx) > 5) down.moved = true;
          if (down.moved) { rotTarget = down.rot + dx * 0.008; lastMove = performance.now(); }
        } else if (ev.target === el && ev.pointerType === 'mouse') {
          const w = pickAt(ev);
          if (w !== hovered) { hovered = w; el.style.cursor = w ? 'pointer' : 'grab'; paint(); }
        }
      };
      const onUp = (ev: PointerEvent) => {
        if (down && !down.moved && ev.target === el) {
          const w = pickAt(ev);
          if (w) { selectedRef.current = w; paint(); onSelectRef.current(w); }
        }
        down = null;
      };
      const onLeave = () => { if (hovered) { hovered = null; paint(); } };
      el.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      el.addEventListener('pointerleave', onLeave);
      const onLost = (e: Event) => { e.preventDefault(); setNoGl(true); };
      el.addEventListener('webglcontextlost', onLost);

      // render only while visible
      let visible = false, started = false, t0 = 0, raf = 0;
      const v = new THREE.Vector3();
      const loop = (now: number) => {
        if (!visible) return;
        const t = (now - t0) / 1000;
        if (!reduce && !down && now - lastMove > 2500) rotTarget += 0.0016;
        rot += (rotTarget - rot) * 0.08;
        group.rotation.y = rot;
        const w = stage.clientWidth, h = stage.clientHeight;
        cols.forEach(c => { c.mesh.position.y = c.lift; });
        scene.updateMatrixWorld(true);
        cols.forEach((c, i) => {
          const g = reduce ? 1 : Math.min(1, Math.max(0, (t - i * 0.06) / 0.9));
          c.grow = 1 - Math.pow(1 - g, 3);
          c.lift += (c.liftTo - c.lift) * 0.15;
          c.mesh.scale.y = Math.max(0.001, c.grow);
          c.mesh.position.y = c.lift;
          v.set(0, c.h * c.grow + c.lift + 0.15, 0).applyMatrix4(c.mesh.matrixWorld).project(camera);
          c.lab.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px) translate(-50%,-100%)`;
          c.lab.style.opacity = c.grow > 0.6 ? '1' : '0';
          c.lab.style.zIndex = String(Math.round((1 - v.z) * 1000));
        });
        renderer.render(scene, camera);
        raf = requestAnimationFrame(loop);
      };
      const io = new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible && !started) { started = true; t0 = performance.now(); }
        cancelAnimationFrame(raf);
        if (visible) raf = requestAnimationFrame(loop);
      }, { threshold: 0.05 });
      io.observe(stage);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        el.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointerleave', onLeave);
        el.removeEventListener('webglcontextlost', onLost);
        geos.forEach(g => g.dispose());
        cols.forEach(c => { c.side.dispose(); c.top.dispose(); c.lab.remove(); });
        ground.geometry.dispose(); (ground.material as import('three').Material).dispose();
        ring.geometry.dispose(); (ring.material as import('three').Material).dispose();
        renderer.dispose();
        el.remove();
        paintRef.current = () => {};
      };
      if (disposed) cleanup();
    })();

    return () => { disposed = true; cleanup(); };
  }, []);

  const maxN = Math.max(...WARDS.map(w => COUNTS[w] || 0));
  return (
    <div className={`stage${noGl ? ' stage--flat' : ''}`} id="stage" ref={stageRef}>
      <div className="stage__labels" ref={labelsRef} aria-hidden="true" />
      {!noGl && <p className="stage__hint" aria-hidden="true">Drag to turn · tap a ward</p>}
      {noGl && (
        <div className="stage__bars">
          {WARDS.map(w => (
            <button key={w} type="button" className={`bar${w === selected ? ' is-sel' : ''}`} onClick={() => onSelect(w)}>
              <span>{w}</span>
              <i style={{ width: `${Math.round(((COUNTS[w] || 0) / maxN) * 100)}%` }} />
              <b>{COUNTS[w] || 0}</b>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
