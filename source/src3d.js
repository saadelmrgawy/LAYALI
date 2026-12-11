// Layali 3D runway: a stylised hijabi model in a real Layali outfit, turning on a pedestal.
// window.Layali3D.mount(el, look) -> { set(look), destroy() }
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, Float32BufferAttribute,
  MeshStandardMaterial, MeshBasicMaterial, SphereGeometry, TorusGeometry, BoxGeometry, CylinderGeometry, TubeGeometry, PlaneGeometry,
  CatmullRomCurve3, Vector3, Color, HemisphereLight, DirectionalLight, CanvasTexture, RepeatWrapping, SRGBColorSpace,
  ACESFilmicToneMapping, DoubleSide, MathUtils
} from 'three';
import LOOKS from './looks.json';

const TAU = Math.PI * 2;
const SKIN = '#f0c9a3';
const col = h => new Color(h);

// ---------- textures (tiny canvases, made once) ----------
let TEX = null;
function textures() {
  if (TEX) return TEX;
  const mk = (w, h, draw, rep = [1, 1]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(...rep); t.colorSpace = SRGBColorSpace; return t; };
  TEX = {
    weave: mk(64, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; for (let i = -64; i < 128; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); } }, [6, 6]),
    print: mk(64, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? 'rgba(47,74,102,.55)' : 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 0, TAU); g.fill(); } }, [5, 5]),
    shadow: mk(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }),
  };
  return TEX;
}

// ---------- a painted cartoon face, wrapped on the front of the head ----------
const FACES = {};
function faceTex(shut) {
  if (FACES[shut]) return FACES[shut];
  const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#f1caa4'; g.fillRect(0, 0, W, H);
  const cx = W * .25, cy = H * .5; // +z (front) of a three.js sphere is u = .25
  // soft cheek shading + chin light
  let r = g.createRadialGradient(cx, cy + 40, 20, cx, cy + 40, 260); r.addColorStop(0, 'rgba(255,236,214,.65)'); r.addColorStop(1, 'rgba(255,236,214,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H);
  for (const s of [-1, 1]) { r = g.createRadialGradient(cx + s * 92, cy + 70, 4, cx + s * 92, cy + 70, 58); r.addColorStop(0, 'rgba(255,120,120,.45)'); r.addColorStop(1, 'rgba(255,120,120,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(cx + s * 92, cy + 70, 70, 44, 0, 0, Math.PI * 2); g.fill(); }
  g.save(); g.translate(cx, cy + 30); g.scale(1.3, 1.3); g.translate(-cx, -(cy + 30));
  const ex = 60, ey = cy - 4;
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    // brow
    g.strokeStyle = '#4a2b1c'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - s * 38, ey - 62); g.quadraticCurveTo(x + s * 2, ey - 84, x + s * 44, ey - 66); g.stroke();
    if (shut) {
      g.strokeStyle = '#2a140a'; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 40, ey + 4); g.quadraticCurveTo(x, ey + 26, x + 40, ey + 4); g.stroke();
      for (let k = -2; k <= 2; k++) { g.lineWidth = 4; g.beginPath(); g.moveTo(x + k * 15, ey + 18 - Math.abs(k) * 4); g.lineTo(x + k * 17, ey + 30 - Math.abs(k) * 4); g.stroke(); }
      continue;
    }
    // eye white (almond)
    g.save(); g.beginPath(); g.moveTo(x - 46, ey + 4); g.bezierCurveTo(x - 30, ey - 40, x + 32, ey - 42, x + 48, ey + 2); g.bezierCurveTo(x + 30, ey + 30, x - 28, ey + 32, x - 46, ey + 4); g.closePath();
    g.fillStyle = '#fffaf4'; g.fill(); g.clip();
    // iris
    const ig = g.createRadialGradient(x - 6, ey - 8, 4, x, ey, 34); ig.addColorStop(0, '#b07a48'); ig.addColorStop(.55, '#5a2f17'); ig.addColorStop(1, '#2a1208');
    g.fillStyle = ig; g.beginPath(); g.arc(x, ey, 33, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(20,8,2,.7)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#120703'; g.beginPath(); g.arc(x, ey, 15, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,214,160,.35)'; g.beginPath(); g.ellipse(x + 6, ey + 14, 16, 9, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(80,40,20,.25)'; g.fillRect(x - 60, ey - 40, 120, 14); // lid shadow
    g.restore();
    // highlights
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 11, ey - 13, 10, 8, -.5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x + 12, ey + 10, 4.5, 0, Math.PI * 2); g.fill();
    // upper lash line + flick + lashes
    g.strokeStyle = '#1e0d06'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 48, ey + 6); g.bezierCurveTo(x - 30, ey - 42, x + 32, ey - 44, x + 50, ey + 2); g.stroke();
    g.lineWidth = 7; g.beginPath(); g.moveTo(x + s * 46, ey + (s > 0 ? 2 : 6)); g.quadraticCurveTo(x + s * 60, ey - 6, x + s * 66, ey - 18); g.stroke();
    g.lineWidth = 4; for (const k of [.55, .75]) { const lx = x + s * 46 * k; g.beginPath(); g.moveTo(lx, ey - 30 * (1 - k * .5)); g.lineTo(lx + s * 10, ey - 44 * (1 - k * .45)); g.stroke(); }
    // lower lid + crease
    g.strokeStyle = 'rgba(90,45,25,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 36, ey + 20); g.quadraticCurveTo(x, ey + 34, x + 38, ey + 18); g.stroke();
    g.strokeStyle = 'rgba(120,70,40,.4)'; g.beginPath(); g.moveTo(x - 36, ey - 40); g.quadraticCurveTo(x, ey - 58, x + 40, ey - 40); g.stroke();
  }
  // nose
  g.strokeStyle = 'rgba(170,100,70,.75)'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + 4, cy + 30); g.quadraticCurveTo(cx + 12, cy + 62, cx - 2, cy + 68); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(cx - 4, cy + 50, 5, 10, 0, 0, Math.PI * 2); g.fill();
  // smile: lips
  const my = cy + 104;
  g.fillStyle = '#7a2230'; g.beginPath(); g.moveTo(cx - 44, my - 6); g.quadraticCurveTo(cx, my + 6, cx + 44, my - 6); g.quadraticCurveTo(cx + 20, my + 40, cx, my + 40); g.quadraticCurveTo(cx - 20, my + 40, cx - 44, my - 6); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx - 36, my - 3); g.quadraticCurveTo(cx, my + 8, cx + 36, my - 3); g.lineTo(cx + 30, my + 8); g.quadraticCurveTo(cx, my + 16, cx - 30, my + 8); g.fill();
  g.fillStyle = '#e2727b'; g.beginPath(); g.ellipse(cx, my + 28, 20, 9, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c0606a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 44, my - 6); g.quadraticCurveTo(cx, my + 6, cx + 44, my - 6); g.stroke();
  g.restore();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; FACES[shut] = t; return t;
}

// ---------- geometry helpers ----------
// A lathe with an elliptical section, per-vertex colour from a callback (y, theta) -> Color
function shell({ profile, seg = 96, rows = 60, zs = .78, fold = 0, color }) {
  const pos = [], cols = [], uv = [], idx = [];
  const ys = profile.map(p => p[0]);
  const rAt = y => { for (let i = 0; i < profile.length - 1; i++) { const [y0, r0] = profile[i], [y1, r1] = profile[i + 1]; if (y <= y0 && y >= y1) { const t = (y0 - y) / (y0 - y1); const s = t * t * (3 - 2 * t); return r0 + (r1 - r0) * s; } } return profile[profile.length - 1][1]; };
  const yTop = ys[0], yBot = ys[ys.length - 1];
  for (let j = 0; j <= rows; j++) {
    const y = yTop + (yBot - yTop) * (j / rows);
    const r0 = rAt(y);
    for (let i = 0; i <= seg; i++) {
      const th = (i / seg) * TAU - Math.PI; // 0 = front (+z)
      const depth = Math.max(0, (yTop - y) / (yTop - yBot));
      const r = r0 + fold * depth * depth * (Math.sin(th * 13 + 1.3) * .6 + Math.sin(th * 7) * .4);
      pos.push(Math.sin(th) * r, y, Math.cos(th) * r * zs);
      const c = color(y, th); cols.push(c.r, c.g, c.b);
      uv.push(i / seg * 4, y * 4);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(cols, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g;
}
// a tapered sleeve between two points
function sleeve(a, b, r0, r1, color) {
  const prof = [[0, r0], [-.35, r0 * 1.15], [-.8, (r0 + r1) / 2], [-1, r1]];
  const len = a.distanceTo(b);
  const g = shell({ profile: prof.map(([y, r]) => [y * len, r]), seg: 40, rows: 24, zs: 1, color: (y) => color(-y / len) });
  const m = new Mesh(g); m.position.copy(a);
  const dir = new Vector3().subVectors(b, a).normalize();
  m.quaternion.setFromUnitVectors(new Vector3(0, -1, 0), dir);
  return m;
}

// ---------- the model ----------
function build(key) {
  const L = LOOKS[key] || LOOKS.cocoa;
  const C = L.c, F = new Set(L.f);
  const ab = col(C.ab), dr = col(C.dr || C.ab), trim = col(C.trim || C.gold), lap = col(C.lap || C.ab), cuff = col(C.cuff || C.ab), gold = col(C.gold);
  const WHITE = new Color('#ffffff');
  const stripes = F.has('bpin') ? (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d'); g.fillStyle = C.ab; g.fillRect(0, 0, 64, 8); g.fillStyle = '#d9d4cf'; for (let x = 2; x < 64; x += 11) g.fillRect(x, 0, 1, 8); const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1.4, 1); t.colorSpace = SRGBColorSpace; return t; })() : null;
  const lighten = (c, k) => c.clone().lerp(new Color('#ffffff'), k);
  const T = textures();
  const root = new Group();
  const mat = (o = {}) => new MeshStandardMaterial(Object.assign({ roughness: .78, metalness: 0, vertexColors: true }, o));
  const solid = (c, o = {}) => new MeshStandardMaterial(Object.assign({ color: col(c), roughness: .7, metalness: 0 }, o));
  const goldM = solid(C.gold, { metalness: .85, roughness: .32 });

  // abaya body
  const panelHalf = y => .1 + (1.22 - y) * .1;
  const body = shell({
    profile: [[1.43, .07], [1.39, .165], [1.31, .19], [1.16, .17], [1.0, .145], [.8, .2], [.45, .3], [.02, .41]],
    fold: .012, zs: .74,
    color: (y, th) => {
      const a = Math.abs(th);
      let c = F.has('bpin') ? WHITE : ab;
      if (y < 1.22) {
        const ph = panelHalf(y);
        if (a < ph) c = F.has('bpin') && C.dr === C.ab ? WHITE : dr;
        if (F.has('stripe') && a < .012) c = new Color('#ffffff');
        if (F.has('trim') && Math.abs(a - ph) < .02) c = trim;
        if (F.has('lap') && y > .96 && a > ph && a < ph + .17 - (1.22 - y) * .2) { c = lap; if (F.has('pin') && ((th * 50 / TAU % 1) + 1) % 1 < .12) c = lighten(lap, .35); }
      }
      return c;
    }
  });
  const bodyMesh = new Mesh(body, mat({ map: stripes }));
  root.add(bodyMesh);

  if (F.has('stripe')) {
    const PR = [[1.22, .168], [1.0, .145], [.8, .2], [.45, .3], [.02, .41]];
    const rr = y => { for (let i = 0; i < PR.length - 1; i++) { const [y0, r0] = PR[i], [y1, r1] = PR[i + 1]; if (y <= y0 && y >= y1) { const t = (y0 - y) / (y0 - y1), q = t * t * (3 - 2 * t); return r0 + (r1 - r0) * q; } } return .41; };
    const pts = []; for (let y = 1.22; y > .03; y -= .04) pts.push(new Vector3(0, y, rr(y) * .74 + .004));
    root.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(pts), 60, .006, 6, false), solid('#f4f1ec')));
  }
  // sleeves + hands
  const arms = [];
  for (const s of [-1, 1]) {
    const a = new Vector3(.175 * s, 1.36, 0), b = new Vector3(.27 * s, .8, .07);
    const sl = sleeve(a, b, .055, .105, t => (F.has('cuff') && t > .86) ? cuff : (F.has('bpin') ? WHITE : ab));
    sl.material = mat({ map: stripes }); root.add(sl); arms.push(sl);
    const hand = new Mesh(new SphereGeometry(.034, 20, 16), solid(SKIN, { roughness: .6 }));
    hand.scale.set(.8, 1.25, .8); hand.position.set(.27 * s, .755, .07); root.add(hand);
    if (F.has('gcuff')) { const r = new Mesh(new TorusGeometry(.1, .006, 8, 40), goldM); r.position.copy(b); r.quaternion.copy(sl.quaternion); r.rotateX(Math.PI / 2); root.add(r); }
    if (F.has('cbtn')) for (const k of [-.03, .03]) { const bt = new Mesh(new SphereGeometry(.009, 10, 8), goldM); bt.position.set(.27 * s + k, .84, .15); root.add(bt); }
    if (F.has('emb')) for (let k = 0; k < 5; k++) { const fl = new Mesh(new SphereGeometry(.009, 8, 6), solid('#e58fa0')); const ang = (k / 5) * TAU; fl.position.set(.27 * s + Math.sin(ang) * .09, .83, .07 + Math.cos(ang) * .09); root.add(fl); }
  }

  // front details
  if (F.has('emb')) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    const y = 1.15 - i * .12; const ph = panelHalf(y); const r = .16 + (1.15 - y) * .2;
    const th = s * ph; const fl = new Mesh(new SphereGeometry(.011, 8, 6), solid(i % 2 ? '#e58fa0' : '#f2a7b5'));
    fl.position.set(Math.sin(th) * r * 1.02, y, Math.cos(th) * r * .74 * 1.05 + .005); root.add(fl);
    const lf = new Mesh(new SphereGeometry(.007, 6, 5), solid('#8fa77a')); lf.position.copy(fl.position).add(new Vector3(-.012 * s, -.01, 0)); root.add(lf);
  }
  if (F.has('btn')) for (const y of [1.1, 1.03]) for (const s of [-1, 1]) { const b = new Mesh(new SphereGeometry(.011, 10, 8), goldM); b.position.set(.045 * s, y, .125); root.add(b); }
  if (F.has('placket')) for (let i = 0; i < 9; i++) { const y = 1.2 - i * .07; const r = .17 + (1.16 - y) * .12; const b = new Mesh(new SphereGeometry(.011, 10, 8), goldM); b.position.set(0, y, Math.max(.11, r * .74) + .004); root.add(b); }

  // belts
  const waistRing = (h, c, m) => { const g = new CylinderGeometry(.152, .15, h, 64, 1, true); const ms = new Mesh(g, m || solid(c, { side: DoubleSide })); ms.scale.z = .76; ms.position.y = .99; return ms; };
  if (F.has('band') || F.has('buckle') || F.has('bow')) root.add(waistRing(F.has('bow') ? .05 : .04, C.belt || C.gold));
  if (F.has('buckle')) { const bk = new Mesh(new TorusGeometry(.028, .006, 8, 4), goldM); bk.rotation.z = Math.PI / 4; bk.scale.set(1.4, 1, 1); bk.position.set(0, .99, .118); root.add(bk); }
  if (F.has('band')) for (const s of [-1, 1]) { const t = new Mesh(new CylinderGeometry(.006, .006, .3, 6), solid(C.belt)); t.position.set(.02 * s, .84, .125); t.rotation.z = s * .12; root.add(t); }
  if (F.has('bow')) {
    for (const s of [-1, 1]) { const lp = new Mesh(new TorusGeometry(.035, .012, 8, 20), solid(C.belt)); lp.scale.set(1.4, .8, .5); lp.position.set(.045 * s, 1.0, .125); root.add(lp);
      const tl = new Mesh(new BoxGeometry(.03, .22, .006), solid(C.belt)); tl.position.set(.025 * s, .87, .125); tl.rotation.z = s * .18; root.add(tl); }
    const kn = new Mesh(new SphereGeometry(.018, 12, 10), solid(C.belt)); kn.position.set(0, 1.0, .128); root.add(kn);
  }

  // cape
  if (F.has('cape')) {
    const cg = shell({ profile: [[1.44, .09], [1.38, .2], [1.25, .29], [1.08, .35]], fold: .01, zs: .86, color: () => col(C.cape) });
    const cm = new Mesh(cg, mat({ map: T.weave, side: DoubleSide })); root.add(cm);
    const bt = new Mesh(new SphereGeometry(.014, 12, 10), goldM); bt.position.set(0, 1.33, .175); root.add(bt);
  }
  // scarf over the shoulder
  if (F.has('scarf')) {
    const curve = new CatmullRomCurve3([new Vector3(.2, 1.4, -.05), new Vector3(.16, 1.33, .12), new Vector3(0, 1.2, .16), new Vector3(-.17, 1.06, .14), new Vector3(-.24, .95, .1), new Vector3(-.26, .7, .1)]);
    const sg = new TubeGeometry(curve, 60, .035, 10, false); const sm = new Mesh(sg, solid(C.scarf, { map: T.weave, roughness: .9 })); sm.scale.set(1, 1, .7); sm.position.z = .02; root.add(sm);
  }

  // head
  const head = new Group(); head.position.set(0, 1.585, 0); root.add(head);
  const F0 = faceTex(false), F1 = faceTex(true);
  const skinM = new MeshStandardMaterial({ map: F0, roughness: .55 });
  const skin = new Mesh(new SphereGeometry(.098, 64, 48), skinM); skin.scale.set(.92, 1.08, .95); head.add(skin);
  const eyes = { open: F0, shut: F1, mat: skinM };
  // hijab: a shell around the head with an oval face opening
  const hj = col(C.hj);
  const hjMat = solid(C.hj, { roughness: .85, map: F.has('hprint') ? T.print : null, side: DoubleSide });
  const hg = new SphereGeometry(.116, 96, 72); const p = hg.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (z <= 0) continue;
    const d = Math.sqrt((x * x) / (.07 * .07) + ((y + .016) * (y + .016)) / (.086 * .086));
    if (d < 1.22) { const k = d < 1 ? .72 : .72 + (d - 1) / .22 * .28; const q = k * k * (3 - 2 * k) * 0 + k; p.setXYZ(i, x * q, y * q, z * q * (d < 1 ? .9 : 1)); }
  }
  hg.computeVertexNormals();
  const hood = new Mesh(hg, hjMat); hood.scale.set(.96, 1.07, 1); head.add(hood);
  const wrap = F.has('wrap');
  const drape = shell({ profile: wrap ? [[1.5, .085], [1.46, .14], [1.4, .185], [1.36, .195]] : [[1.5, .085], [1.45, .15], [1.35, .215], [1.2, .235]], seg: 72, rows: 24, zs: .82, fold: .004, color: () => hj });
  const dm = new Mesh(drape, mat({ map: F.has('hprint') ? T.print : null, side: DoubleSide, roughness: .85 })); root.add(dm);
  if (wrap) { const tail = new CatmullRomCurve3([new Vector3(.09, 1.52, -.06), new Vector3(.17, 1.42, .02), new Vector3(.2, 1.3, .1), new Vector3(.19, 1.17, .14)]); const tm = new Mesh(new TubeGeometry(tail, 30, .03, 8, false), hjMat); tm.scale.z = .7; root.add(tm); }
  const pin = new Mesh(new SphereGeometry(.007, 10, 8), goldM); pin.position.set(.075, 1.53, .07); root.add(pin);

  // bag in the left hand
  const bag = new Group(); bag.position.set(-.27, .66, .09);
  const bb = new Mesh(new BoxGeometry(.11, .075, .04), solid(C.bag || C.gold, { roughness: .5 })); bag.add(bb);
  const bh = new Mesh(new TorusGeometry(.03, .004, 6, 20, Math.PI), goldM); bh.position.y = .04; bag.add(bh);
  root.add(bag);
  // shoes
  for (const s of [-1, 1]) { const sh = new Mesh(new SphereGeometry(.04, 12, 8), solid('#2a160c')); sh.scale.set(.8, .4, 1.4); sh.position.set(.07 * s, .02, .3); root.add(sh); }

  return { root, head, eyes, arms, bag };
}

function mount(el, look) {
  if (!el || el.__l3d) return el && el.__l3d;
  let renderer;
  try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3; renderer.outputColorSpace = SRGBColorSpace;
  const cv = renderer.domElement; cv.className = 'm3d__canvas'; el.appendChild(cv);
  const scene = new Scene();
  const cam = new PerspectiveCamera(26, 1, .1, 30); cam.position.set(0, 1.0, 4.4); cam.lookAt(0, .86, 0);
  scene.add(new HemisphereLight('#fff4e2', '#4a2a1a', 1.5));
  const key = new DirectionalLight('#ffe9c7', 2.3); key.position.set(1.6, 2.6, 2.4); scene.add(key);
  const rim = new DirectionalLight('#e8c07c', 1.6); rim.position.set(-2, 1.8, -2.2); scene.add(rim);
  const fill = new DirectionalLight('#c9d4ff', .35); fill.position.set(-2, .6, 2); scene.add(fill);
  const floor = new Mesh(new PlaneGeometry(1.6, 1.6), new MeshBasicMaterial({ map: textures().shadow, transparent: true, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = .002; scene.add(floor);
  const ring = new Mesh(new TorusGeometry(.62, .006, 8, 90), new MeshStandardMaterial({ color: '#c9a063', metalness: .9, roughness: .3 })); ring.rotation.x = Math.PI / 2; ring.scale.z = 1; ring.position.y = .004; scene.add(ring);

  let model = null, cur = '';
  const set = k => { if (k === cur) return; cur = k; if (model) { scene.remove(model.root); model.root.traverse(o => { o.geometry && o.geometry.dispose(); }); } model = build(k); model.root.rotation.y = rotY; scene.add(model.root); kick(); };

  // turntable + drag
  let rotY = 0, vel = .55, drag = false, lastX = 0, idle = 0, visible = false, raf = 0, last = 0, blinkAt = 1.5, t = 0;
  const onDown = e => { drag = true; lastX = e.clientX; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); el.classList.add('is-drag'); };
  const onMove = e => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; rotY += dx * .012; vel = dx * .6; kick(); };
  const onUp = () => { drag = false; idle = 0; el.classList.remove('is-drag'); };
  cv.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove, { passive: true }); addEventListener('pointerup', onUp);
  cv.style.touchAction = 'pan-y';

  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; const fit = Math.max(1, 0.62 / (w / h)); cam.position.z = 4.4 * Math.max(fit, 1); cam.updateProjectionMatrix(); kick(); };
  const ro = new ResizeObserver(size); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { threshold: .05 }); io.observe(el);

  function frame(now) {
    raf = 0; if (!visible || document.hidden) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; t += dt;
    if (!drag) { idle += dt; vel += ((idle > 1.2 ? .55 : vel * .9) - vel) * Math.min(1, dt * 2); rotY += vel * dt; }
    if (model) {
      model.root.rotation.y = rotY;
      model.root.position.y = Math.sin(t * 1.6) * .004;
      model.head.rotation.z = Math.sin(t * .9) * .03; model.head.rotation.x = Math.sin(t * .7) * .02;
      model.bag.rotation.z = Math.sin(t * 1.8) * .08;
      blinkAt -= dt; const bl = blinkAt < .13 && blinkAt > 0; const want = bl ? model.eyes.shut : model.eyes.open; if (model.eyes.mat.map !== want) { model.eyes.mat.map = want; model.eyes.mat.needsUpdate = true; }
      if (blinkAt <= 0) blinkAt = 2.5 + Math.random() * 3;
    }
    renderer.render(scene, cam);
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', kick);
  set(look || 'cocoa'); size();
  el.classList.add('is-3d-ready');
  const api = { _cam: cam, set, destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); cv.remove(); el.__l3d = null; }, spin() { vel = 7; idle = -1.2; kick(); } };
  el.__l3d = api; return api;
}

window.Layali3D = { mount, looks: LOOKS };
document.dispatchEvent(new CustomEvent('layali:3d'));
