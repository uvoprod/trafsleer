// The scene kit: places, props and characters, all made from simple blocks.
// Each builder fills an empty group "g" with shapes. y = 0 is the floor, and the camera looks toward negative z.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// ---------- building blocks ----------
export const flat = c => new THREE.MeshLambertMaterial({ color: c });
export function add(parent, geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, typeof m === 'string' ? flat(m) : m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
}
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n);
const ball = r => new THREE.SphereGeometry(r, 20, 14);
// draw on a hidden 2D canvas, then wrap it onto a 3D surface as a "texture"
export function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function sign(g, w, h, back, color, lines, x, y, z) { // a flat board with writing on it
  const map = tex(1024, Math.round(1024 * h / w), c => {
    c.fillStyle = back; c.fillRect(0, 0, 1024, 1024); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
    const row = 1024 * h / w / (lines.length + 0.5); c.font = `800 ${Math.min(row * 0.75, 130)}px system-ui`;
    lines.forEach((l, i) => c.fillText(l, 512, row * (i + 0.75), 940));
  });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map })); o.position.set(x, y, z); g.add(o);
}

// ---------- places ----------
// A room is a floor and a back wall. The sky has the wall's color, so tall shots never show an edge.
function room(g, wall, floor) {
  add(g, box(80, 1, 80), floor, 0, -0.5, 0); add(g, box(80, 40, 0.5), wall, 0, 20, -9.5); add(g, box(80, 0.5, 0.2), '#ffffff', 0, 0.25, -9.15);
  return { sky: wall, fog: 0 };
}
const PLACE_BUILDERS = {
  street(g) {
    add(g, box(160, 1, 160), '#7fae62', 0, -0.55, 0); add(g, box(9, 0.1, 160), '#5d6169', 0, 0, 0);
    for (const x of [-5.2, 5.2]) add(g, box(1.4, 0.25, 160), '#c9c4b8', x, 0.05, 0);
    for (let z = 8; z > -60; z -= 4) add(g, box(0.25, 0.02, 1.8), '#f5f5f5', 0, 0.07, z);
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
      const h = new THREE.Group(); h.position.set(side * 9, 0, 0 - i * 7); h.rotation.y = -side * Math.PI / 2; g.add(h);
      add(h, box(5, 4.4, 4), ['#e86a5c', '#f2b84b', '#5b8fd6', '#12b5a5'][(i + side + 4) % 4], 0, 2.2, 0); add(h, box(5.6, 0.6, 4.6), '#6b3f34', 0, 4.7, 0);
      add(h, box(1.2, 2.2, 0.12), '#4a2d1f', 0, 1.1, 2.02); for (const x of [-1.6, 1.6]) add(h, box(1, 1, 0.1), '#ffe9a8', x, 2.7, 2.02);
    }
    for (const [x, z] of [[-5.6, -4], [5.6, -10], [-5.6, -17], [5.6, -24]]) { add(g, cyl(0.2, 0.25, 2.2), '#6b4426', x, 1.1, z); add(g, box(1.9, 1.9, 1.9), '#4c8a45', x, 2.9, z); }
    return { sky: '#9fd3f5', fog: 0.008 };
  },
  school(g) {
    const back = room(g, '#9fcfc2', '#d9c49a');
    add(g, box(9.4, 4.4, 0.15), '#8a5a34', 0, 5.4, -9.2); sign(g, 9, 4, '#234a3a', '#f0f4ee', ['TODAY: 2 + 2 = 5', 'TOMORROW: NAP'], 0, 5.4, -9.1);
    for (const x of [-3.6, 3.6]) for (const z of [-6, -2.5]) {
      add(g, box(2, 0.15, 1.3), '#c98d4e', x, 1.5, z); for (const lx of [-0.85, 0.85]) add(g, box(0.12, 1.5, 0.9), '#6d7480', x + lx, 0.75, z);
      add(g, box(0.7, 0.12, 0.5), '#e86a5c', x, 1.63, z);
    }
    return back;
  },
  office(g) {
    const back = room(g, '#d5dbe3', '#7d8794');
    for (const x of [-6, 0, 6]) { add(g, box(4.4, 4.2, 0.12), '#ffffff', x, 5.6, -9.2); add(g, box(4, 3.8, 0.1), '#8cc7ee', x, 5.6, -9.12); add(g, box(0.12, 3.8, 0.12), '#ffffff', x, 5.6, -9.05); }
    for (const x of [-3.8, 3.8]) for (const z of [-6.5, -3]) {
      add(g, box(2.6, 0.15, 1.4), '#efe7d8', x, 1.6, z); add(g, box(2.4, 1.5, 0.1), '#b9b2a3', x, 0.8, z + 0.5);
      add(g, box(1.2, 0.8, 0.1), '#22262e', x, 2.3, z); add(g, box(0.2, 0.3, 0.2), '#22262e', x, 1.8, z);
    }
    return back;
  },
  bedroom(g) {
    const back = room(g, '#f3c795', '#b98352');
    add(g, cyl(3.2, 3.2, 0.06, 32), '#12b5a5', 0, 0.03, 0); // rug
    add(g, box(3.4, 0.8, 5), '#7a4a2b', 4, 0.4, -5.8); add(g, box(3.2, 0.6, 4.8), '#ffffff', 4, 1, -5.8); add(g, box(3.3, 0.65, 3.2), '#5b8fd6', 4, 1.05, -4.9);
    add(g, box(2, 0.4, 1), '#fff6dd', 4, 1.45, -7.5); add(g, box(3.6, 2.4, 0.3), '#7a4a2b', 4, 1.2, -8.4);
    add(g, box(1.4, 1.5, 1.2), '#7a4a2b', -4, 0.75, -7.6); add(g, cyl(0.08, 0.08, 0.9), '#444444', -4, 1.9, -7.6); add(g, cyl(0.45, 0.7, 0.8), '#ffe48a', -4, 2.6, -7.6);
    add(g, box(3.4, 3.4, 0.12), '#ffffff', -2.4, 6, -9.2); add(g, box(3, 3, 0.1), '#8cc7ee', -2.4, 6, -9.1); add(g, box(0.12, 3, 0.1), '#ffffff', -2.4, 6, -9.02);
    return back;
  },
  space(g) {
    add(g, box(200, 1, 200), '#9a9ca3', 0, -0.5, 0);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 5 + i * 1.3, c = add(g, cyl(0.5 + (i % 4) * 0.4, 0.8 + (i % 4) * 0.4, 0.12, 18), i % 2 ? '#84868e' : '#7a7c84', Math.cos(a) * r, 0.03, Math.sin(a) * r - 6); c.castShadow = false; }
    const at = []; for (let i = 0; i < 500; i++) { const a = i * 2.39996, y = ((i * 37) % 500) / 500; at.push(Math.cos(a) * 150, y * 130 + 2, -Math.abs(Math.sin(a)) * 150 - 20); }
    const stars = new THREE.BufferGeometry(); stars.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    g.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: '#ffffff', size: 1.1, fog: false })));
    const earth = add(g, ball(7), '#3f86d8', -11, 26, -62); for (const [x, y, z, s] of [[2, 2, 5.5, 2.6], [-3, -1, 5.4, 2.2], [1, -4, 5, 1.8]]) add(earth, ball(s), '#58b368', x, y, z).scale.z = 0.5;
    return { sky: '#0c0f1f', fog: 0 };
  },
};

// ---------- props: about 1.6 units across, sitting on y = 0 ----------
const PROP_BUILDERS = {
  car(g) { add(g, box(1.1, 0.4, 2), '#e23d3d', 0, 0.42, 0); add(g, box(0.95, 0.4, 1), '#8cc7ee', 0, 0.8, -0.1); add(g, box(1, 0.08, 1.05), '#e23d3d', 0, 1.02, -0.1); for (const x of [-0.55, 0.55]) for (const z of [-0.62, 0.62]) { const w = add(g, cyl(0.25, 0.25, 0.2), '#1d1d22', x, 0.25, z); w.rotation.z = Math.PI / 2; } for (const x of [-0.35, 0.35]) add(g, box(0.22, 0.14, 0.05), '#fff3b0', x, 0.48, 1.01); },
  rocket(g) { add(g, cyl(0.4, 0.4, 1.3), '#f4f6fb', 0, 0.95, 0); add(g, new THREE.ConeGeometry(0.4, 0.6, 16), '#e23d3d', 0, 1.9, 0); add(g, cyl(0.17, 0.17, 0.1), '#5b8fd6', 0, 1.2, 0.38).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const f = new THREE.Group(); f.rotation.y = i * Math.PI * 2 / 3; g.add(f); add(f, box(0.1, 0.6, 0.45), '#e23d3d', 0, 0.4, 0.5); } add(g, new THREE.ConeGeometry(0.28, 0.5, 12), '#ff9a2e', 0, 0.1, 0).rotation.x = Math.PI; },
  phone(g) { add(g, box(0.9, 1.7, 0.12), '#1d1d22', 0, 0.85, 0); add(g, box(0.78, 1.45, 0.02), '#8cc7ee', 0, 0.87, 0.07); for (let i = 0; i < 9; i++) add(g, box(0.17, 0.17, 0.02), ['#e86a5c', '#f2b84b', '#12b5a5'][i % 3], -0.24 + (i % 3) * 0.24, 1.35 - Math.floor(i / 3) * 0.27, 0.09); },
  pizza(g) { const p = new THREE.Group(); p.position.y = 0.85; p.rotation.x = Math.PI / 2; g.add(p); add(p, cyl(0.85, 0.85, 0.14, 24), '#d99a4e'); add(p, cyl(0.74, 0.74, 0.16, 24), '#ffd257'); for (const [x, z] of [[0, 0], [0.42, 0.2], [-0.35, 0.35], [-0.3, -0.35], [0.25, -0.42]]) add(p, cyl(0.15, 0.15, 0.2), '#c9352b', x, 0, z); },
  burger(g) { add(g, cyl(0.75, 0.68, 0.3, 24), '#d99a4e', 0, 0.15, 0); add(g, cyl(0.82, 0.82, 0.2, 24), '#5e3420', 0, 0.4, 0); add(g, box(1.45, 0.07, 1.45), '#ffd257', 0, 0.54, 0); add(g, cyl(0.88, 0.88, 0.1, 9), '#6cbf4b', 0, 0.63, 0); add(g, cyl(0.45, 0.76, 0.5, 24), '#d99a4e', 0, 0.93, 0); },
  banana(g) { const b = add(g, new THREE.TorusGeometry(0.75, 0.19, 10, 16, Math.PI * 0.8), '#ffd92e', 0, 1.05, 0); b.rotation.z = Math.PI * 1.1; add(g, box(0.14, 0.24, 0.14), '#5e3420', 0.72, 1.36, 0); },
  crown(g) { add(g, cyl(0.62, 0.62, 0.4, 20), '#ffc629', 0, 0.2, 0); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; add(g, new THREE.ConeGeometry(0.17, 0.5, 4), '#ffc629', Math.sin(a) * 0.5, 0.62, Math.cos(a) * 0.5); add(g, ball(0.09), '#e23d3d', Math.sin(a) * 0.62, 0.2, Math.cos(a) * 0.62); } },
  money(g) { for (let i = 0; i < 5; i++) { const b = add(g, box(1.5, 0.17, 0.75), i % 2 ? '#5fae5a' : '#79c472', 0, 0.09 + i * 0.18, 0); b.rotation.y = (i % 3 - 1) * 0.12; add(b, box(0.3, 0.19, 0.77), '#f6efd2'); } },
  trophy(g) { add(g, box(0.8, 0.3, 0.8), '#5e3420', 0, 0.15, 0); add(g, cyl(0.12, 0.25, 0.5), '#ffc629', 0, 0.55, 0); add(g, cyl(0.6, 0.3, 0.8, 20), '#ffc629', 0, 1.2, 0); for (const x of [-0.6, 0.6]) add(g, new THREE.TorusGeometry(0.24, 0.06, 8, 16), '#ffc629', x, 1.25, 0); },
  bomb(g) { add(g, ball(0.7), '#22242c', 0, 0.7, 0); add(g, cyl(0.2, 0.2, 0.2), '#4a4e5a', 0, 1.42, 0); add(g, cyl(0.04, 0.04, 0.4), '#d8c79c', 0.08, 1.65, 0).rotation.z = -0.4; add(g, ball(0.12), '#ff9a2e', 0.18, 1.86, 0); },
  toilet(g) { add(g, cyl(0.45, 0.35, 0.7), '#f7f9fc', 0, 0.35, 0.1); add(g, cyl(0.62, 0.5, 0.22, 20), '#ffffff', 0, 0.78, 0.15); add(g, cyl(0.42, 0.42, 0.24, 20), '#8cc7ee', 0, 0.79, 0.15); add(g, box(1.1, 0.95, 0.4), '#f7f9fc', 0, 1.2, -0.5); add(g, box(0.25, 0.08, 0.05), '#9aa3b5', 0.3, 1.45, -0.28); },
  tv(g) { add(g, box(1.7, 1.1, 0.3), '#2b2d36', 0, 0.75, 0); add(g, box(1.45, 0.88, 0.02), '#8cc7ee', 0, 0.77, 0.16); add(g, box(0.7, 0.12, 0.5), '#2b2d36', 0, 0.08, 0); add(g, box(0.12, 0.2, 0.12), '#2b2d36', 0, 0.2, 0); for (const s of [-1, 1]) add(g, cyl(0.03, 0.03, 0.7), '#9aa3b5', s * 0.22, 1.6, 0).rotation.z = -s * 0.5; },
  gift(g) { add(g, box(1.3, 1, 1.3), '#e23d3d', 0, 0.5, 0); add(g, box(1.4, 0.25, 1.4), '#e23d3d', 0, 1.1, 0); add(g, box(0.25, 1.26, 1.44), '#ffd257', 0, 0.62, 0); add(g, box(1.44, 1.26, 0.25), '#ffd257', 0, 0.62, 0); for (const x of [-0.22, 0.22]) add(g, new THREE.TorusGeometry(0.2, 0.07, 8, 14), '#ffd257', x, 1.42, 0); },
  chair(g) { add(g, box(1.1, 0.15, 1.1), '#c98d4e', 0, 0.8, 0); add(g, box(1.1, 1.2, 0.15), '#c98d4e', 0, 1.45, -0.48); for (const x of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) add(g, box(0.14, 0.8, 0.14), '#7a4a2b', x, 0.4, z); },
  mic(g) { add(g, cyl(0.14, 0.1, 1), '#2b2d36', 0, 0.5, 0); add(g, ball(0.32), '#9aa3b5', 0, 1.2, 0); add(g, cyl(0.33, 0.33, 0.08), '#e23d3d', 0, 1.12, 0); },
};

// ---------- characters: everyone shares one body; the kind changes the head and colors ----------
const LOOK = {
  person: { skin: '#f5cd30' }, cat: { skin: '#f0a04b' }, dog: { skin: '#b98352' }, robot: { skin: '#aab4c4' }, alien: { skin: '#7ed957' },
};
const HEAD_EXTRAS = {
  person(head, g, { hair = '#3a2414' }) { add(head, box(1.2, 0.32, 1.15), hair, 0, 0.55, -0.02); add(head, box(1.2, 0.8, 0.3), hair, 0, 0.1, -0.52); },
  cat(head, g, { skin }) { for (const x of [-0.34, 0.34]) { add(head, new THREE.ConeGeometry(0.24, 0.5, 4), skin, x, 0.66, 0); add(head, new THREE.ConeGeometry(0.12, 0.3, 4), '#ffb3b8', x, 0.62, 0.12); } add(head, box(0.16, 0.1, 0.1), '#e8737f', 0, -0.04, 0.56); const tail = add(g, box(0.18, 1.3, 0.18), skin, 0, 1.9, -0.6); tail.rotation.x = -0.5; },
  dog(head, g, { skin }) { for (const x of [-0.62, 0.62]) add(head, box(0.18, 0.75, 0.45), '#7a4a2b', x, 0.12, 0); add(head, box(0.2, 0.12, 0.12), '#22180f', 0, 0.02, 0.58); const tail = add(g, box(0.2, 0.7, 0.2), skin, 0, 1.7, -0.55); tail.rotation.x = -0.9; },
  robot(head) { add(head, cyl(0.04, 0.04, 0.5), '#6d7480', 0, 0.7, 0); add(head, ball(0.14), '#e23d3d', 0, 1, 0); for (const x of [-0.6, 0.6]) add(head, box(0.16, 0.36, 0.36), '#6d7480', x, 0, 0); },
  alien(head, g, { skin }) { for (const x of [-0.3, 0.3]) { add(head, cyl(0.04, 0.04, 0.55), skin, x, 0.7, 0).rotation.z = -x; add(head, ball(0.13), '#ffd92e', x * 1.5, 1, 0); } },
};
const faceTex = mood => tex(256, 256, x => {
  x.lineCap = 'round'; x.strokeStyle = x.fillStyle = '#151515'; x.lineWidth = 14;
  for (const ex of [80, 176]) { x.beginPath(); x.ellipse(ex, 105, mood === 'shock' ? 24 : 14, mood === 'shock' ? 30 : 24, 0, 0, 7); x.fill(); }
  if (mood === 'angry') { x.beginPath(); x.moveTo(48, 52); x.lineTo(108, 80); x.moveTo(208, 52); x.lineTo(148, 80); x.stroke(); }
  x.beginPath();
  if (mood === 'shock') x.ellipse(128, 195, 28, 36, 0, 0, 7), x.fill();
  else if (mood === 'sad' || mood === 'angry') x.arc(128, 225, 42, Math.PI * 1.15, Math.PI * 1.85), x.stroke();
  else x.arc(128, 162, 52, 0.15, Math.PI - 0.15), x.stroke();
});
const FACES = Object.fromEntries(['happy', 'sad', 'shock', 'angry'].map(m => [m, faceTex(m)]));
export function character(scene, info) {
  const { name, kind = 'person', shirt = '#e23d3d', pants = '#20283f', number = '' } = info, skin = info.skin ?? LOOK[kind].skin;
  const g = new THREE.Group(); scene.add(g);
  const limb = (x, y, w, h, d, top, end) => { const j = new THREE.Group(); j.position.set(x, y, 0); g.add(j); add(j, box(w, h, d), top, 0, -h / 2 + 0.1, 0); add(j, box(w + 0.02, 0.3, d + 0.02), end, 0, -h + 0.25, 0); return j; };
  const legs = [-0.27, 0.27].map(x => limb(x, 1.3, 0.5, 1.4, 0.55, skin, '#f2f2f2'));
  add(g, box(1.18, 0.5, 0.66), pants, 0, 1.45, 0); add(g, box(1.15, 1.05, 0.62), shirt, 0, 2.2, 0);
  if (number !== '') {
    const plate = new THREE.MeshBasicMaterial({ map: tex(128, 128, x => { x.fillStyle = shirt; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.font = '900 86px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(number, 64, 68); }) });
    for (const side of [1, -1]) { const n = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), plate); n.position.set(0, 2.2, side * 0.32); n.rotation.y = side < 0 ? Math.PI : 0; g.add(n); }
  }
  const arms = [-0.82, 0.82].map(x => limb(x, 2.6, 0.42, 1.25, 0.48, skin, skin));
  const head = new THREE.Group(); head.position.y = 3.2; g.add(head);
  add(head, cyl(0.55, 0.55, 0.92, 24), skin);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.556, 0.556, 0.86, 24, 1, true, -0.95, 1.9), new THREE.MeshBasicMaterial({ map: FACES.happy, transparent: true })); head.add(face);
  HEAD_EXTRAS[kind](head, g, { ...info, skin });
  return { name, g, legs, arms, head, mood: m => face.material.map = FACES[m] };
}

export function place(scene, name) { const g = new THREE.Group(); scene.add(g); return { g, ...PLACE_BUILDERS[name](g) }; }
export function prop(parent, name) {
  const g = new THREE.Group(); PROP_BUILDERS[name](g);
  g.userData.height = new THREE.Box3().setFromObject(g).max.y; // so characters can sit on top of anything
  parent.add(g); return g;
}
