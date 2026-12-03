import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const HF = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
const px = (f, w) => `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(HF + f)}&w=${w}&q=85`;
const A = {
  poster: "hf_20261203_110247_1c233d48-f978-443f-b68a-6f1085fb7098.png",
  clipA: "hf_20261203_110520_af03bfb7-b779-46ab-bf3a-d5153167e9cb.mp4",
  clipB: "hf_20261203_110524_30f8b3f6-b9ee-47e6-8146-a3eef7d87e11.mp4",
  story: "hf_20261203_110526_347468cc-5a8d-4f36-b0c7-4fb8c9aaed48.mp4",
  storyPoster: "hf_20261203_110405_4bf4c657-74df-4f8c-86a6-9b1183e7d58a.png",
  chunks: "hf_20261203_110558_92470c32-4ba7-4f45-a855-64eddfb0a0b8.png",
};
const KEYS = ["classic", "pandan", "gula", "coffee", "salted", "ube"];
const GLB = (k) => `https://cdn.jsdelivr.net/gh/MahumSamar/kalapa-jars@v1/jar-${k}.glb`;
const DEF = [
  ["Classic", "Fresh coconut milk and eggs, stirred until silky.", "#E0A85C", "#EBBE7C"],
  ["Pandan", "Fresh pandan leaves, stirred in for a soft green perfume.", "#86BC52", "#AED482"],
  ["Gula Melaka", "Dark palm sugar, cooked low until deep and glossy.", "#B0612C", "#D9965E"],
  ["Coffee", "Slow-roasted kopi beans folded into silky kaya.", "#8A5534", "#CFA07A"],
  ["Salted", "A pinch of sea salt over fresh coconut cream.", "#EDE3CC", "#F4EDDF"],
  ["Ube", "Purple yam, cooked low until smooth and velvety.", "#8C4FD4", "#BE92F2"],
].map(([name, desc, glow, ink], i) => ({ id: KEYS[i], name, desc, glow, ink }));
const CROPS = [[117, 395, 533, 556], [775, 322, 513, 650], [1425, 439, 521, 518], [345, 1126, 556, 585], [1124, 1141, 565, 585]];
const CH_POS = [[-.62, -.6, 14], [.6, -.62, -22], [.98, .1, 8], [.66, .66, -12], [-.7, .62, 18]];
const CO_D = [[-1.14, -.5, 1], [1.05, -.78, 0], [-1.12, .5, 1], [1.13, .42, 0], [.5, 1.02, 0]];
const CO_M = [[-.48, -1.32, 1], [.52, -1.16, 0], [-.5, 1.2, 1], [.5, 1.36, 0], [0, 1.56, 0]];
const DUR = [1.2, 1.8, 1.6, .75, .75, .75, .75, .75, 2.0];
const SPLIT = .66;
const C = { hero: "#DED5C4", white: "#F6F3EE", orbit: "#EEE8DC", dark: "#17130A", story: "#E7DFD2" };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const eOC = (t) => 1 - (1 - t) ** 3, eOQ = (t) => 1 - (1 - t) ** 4;
const eIO = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const eOB = (t, s) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(",")})`; };
const lerpArr = (arr, v) => { const i = Math.min(Math.floor(v), arr.length - 1), j = Math.min(i + 1, arr.length - 1); return lerp(arr[i], arr[j], v - i); };

export function startKalapa({ apiUrl, onAdd, onMenu }) {
  const $ = (id) => document.getElementById(id);
  const el = Object.fromEntries(["bg", "heroImg", "heroCv", "storyVid", "story", "dissA", "dissB", "glow", "orbitBack", "gl", "orbit", "chunks", "car", "storyUI", "nav", "hint", "oT", "oS", "cT", "cS", "cN", "cD", "cR", "prev", "next", "add", "menu", "storyText"].map((k) => [k, $(k)]));
  const callouts = [...document.querySelectorAll("[data-co]")];
  const chunks = [...el.chunks.children];
  const sItems = [...document.querySelectorAll("#storyText [data-i]")];
  const sTitle = document.querySelector("#storyText [data-t]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let F = DEF, VW = 0, VH = 0, U = 1, uM = 1, mob = false, WPP = 1, dirty = true;
  let T = 0, Tt = 0, heroP = 0, heroTarget = 0, dead = false, raf = 0, last = performance.now();
  let lastStep = 0, queued = 0, queuedAt = 0, gestureOpen = false, lastWheel = 0, peak = 0, lastDir = 1, curFlav = 0;
  let heroRect = { x0: 0, y0: 0, fw: 1, fh: 1 }, storyStarted = false;

  fetch(`${apiUrl}/api/flavours`).then((r) => r.json()).then((d) => { if (Array.isArray(d) && d.length === 6) F = d; }).catch(() => {});
  el.heroImg.src = px(A.poster, 1920);
  chunks.forEach((c, i) => { const [x, y, w, h] = CROPS[i]; c.dataset.r = h / w; c.style.backgroundImage = `url(${px(A.chunks, 2048)})`; });

  /* ---------- three.js ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas: el.gl, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const sun = new THREE.DirectionalLight(0xffffff, .9); sun.position.set(-3, 5, 6); scene.add(sun);
  const cam = new THREE.PerspectiveCamera(18, 1, 1, 50); cam.position.z = 10;
  const jars = KEYS.map(() => null);

  function build(g) {
    let m; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !m) m = o; });
    const geo = m.geometry.clone();
    for (const n of ["position", "normal", "uv"]) {
      const a = geo.attributes[n]; if (!a) continue;
      const f = new Float32Array(a.count * a.itemSize);
      for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) f[i * a.itemSize + k] = a.getComponent(i, k);
      geo.setAttribute(n, new THREE.BufferAttribute(f, a.itemSize));
    }
    geo.applyMatrix4(m.matrixWorld); geo.computeBoundingBox();
    const bb = geo.boundingBox, c = bb.getCenter(new THREE.Vector3()), sc = 1 / (bb.max.y - bb.min.y);
    geo.translate(-c.x, -c.y, -c.z); geo.scale(sc, sc, sc);
    const ng = geo.index ? geo.toNonIndexed() : geo;
    const P = ng.attributes.position, N = ng.attributes.normal, UV = ng.attributes.uv;
    const parts = { b: { p: [], n: [], u: [] }, l: { p: [], n: [], u: [] } };
    for (let t = 0; t < P.count; t += 3) {
      const cy = (P.getY(t) + P.getY(t + 1) + P.getY(t + 2)) / 3, o = cy > .365 ? parts.l : parts.b;
      for (let k = 0; k < 3; k++) {
        o.p.push(P.getX(t + k), P.getY(t + k), P.getZ(t + k));
        if (N) o.n.push(N.getX(t + k), N.getY(t + k), N.getZ(t + k));
        if (UV) o.u.push(UV.getX(t + k), UV.getY(t + k));
      }
    }
    const mk = (o) => { const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(o.p, 3)); if (o.n.length) gg.setAttribute("normal", new THREE.Float32BufferAttribute(o.n, 3)); if (o.u.length) gg.setAttribute("uv", new THREE.Float32BufferAttribute(o.u, 2)); return gg; };
    const body = new THREE.Mesh(mk(parts.b), m.material.clone()), lid = new THREE.Mesh(mk(parts.l), m.material.clone());
    const root = new THREE.Group(), spin = new THREE.Group(), lidG = new THREE.Group();
    lidG.add(lid); spin.add(body, lidG); root.add(spin); root.visible = false; scene.add(root);
    return { root, spin, lidG, body, lid };
  }
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const nextFrame = () => new Promise((r) => requestAnimationFrame(r));
  (async () => {
    for (let i = 0; i < KEYS.length && !dead; i++) {
      try { jars[i] = build(await loader.loadAsync(GLB(KEYS[i]))); dirty = true; } catch (e) { console.warn("jar failed", KEYS[i], e); }
      await nextFrame();
    }
    jars.forEach((j) => j && (j.root.visible = true)); try { await renderer.compileAsync(scene, cam); } catch {}
    jars.forEach((j) => j && (j.root.visible = false)); dirty = true;
  })();

  function setJar(i, p) {
    const j = jars[i]; if (!j) return false;
    j.root.visible = p.vis; if (!p.vis) return false;
    j.root.position.set((p.x - VW / 2) * WPP, (VH / 2 - p.y) * WPP, 0);
    j.root.scale.setScalar(p.h * WPP); j.root.rotation.z = p.rz * Math.PI / 180;
    j.spin.rotation.y = p.spin || 0; j.lidG.position.y = p.lift || 0; j.lidG.visible = p.lid !== false;
    const b = p.b ?? 1; j.body.material.color.setScalar(b); j.lid.material.color.setScalar(b);
    return true;
  }

  /* ---------- hero frames (25 fps fallback pipeline: capture to JPEG blobs, decode on demand) ---------- */
  const clips = { A: { url: HF + A.clipA, n: 130, blobs: [] }, B: { url: HF + A.clipB, n: 130, blobs: [] } };
  async function capture(c) {
    const v = document.createElement("video"); v.crossOrigin = "anonymous"; v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = c.url;
    await new Promise((r) => { v.onloadedmetadata = r; v.onerror = r; });
    if (v.duration) c.n = Math.round(v.duration * 25);
    const cv = document.createElement("canvas"); cv.width = 1280; cv.height = 720; const x = cv.getContext("2d");
    v.playbackRate = 2;
    await new Promise((res) => {
      const cb = (_n, m) => { if (dead) return res(); x.drawImage(v, 0, 0, 1280, 720); const i = Math.round(m.mediaTime * 25); cv.toBlob((b) => { if (b) { c.blobs[i] = b; heroDirty = true; } }, "image/jpeg", .85); if (!v.ended) v.requestVideoFrameCallback(cb); };
      v.onended = () => setTimeout(res, 300); v.onerror = res;
      if (!v.requestVideoFrameCallback) return res();
      v.requestVideoFrameCallback(cb); v.play().catch(res);
    });
  }
  (async () => { await capture(clips.A); await capture(clips.B); })();
  const bm = new Map(), pend = new Set(); let heroDirty = true, drawn = "";
  const idxOf = (p) => p <= SPLIT ? ["A", Math.round(p / SPLIT * (clips.A.n - 1))] : ["B", Math.round((p - SPLIT) / (1 - SPLIT) * (clips.B.n - 1))];
  const nearestBlob = (c, i) => { const bl = clips[c].blobs; for (let d = 0; d < clips[c].n; d++) for (const j of [i - d, i + d]) if (bl[j]) return j; return -1; };
  function want(k) {
    if (bm.has(k) || pend.has(k)) return; const b = clips[k[0]].blobs[+k.slice(1)]; if (!b) return;
    pend.add(k);
    createImageBitmap(b).then((x) => { pend.delete(k); if (dead) return x.close(); bm.set(k, x); if (bm.size > 40) { const f = bm.keys().next().value; bm.get(f).close(); bm.delete(f); } heroDirty = true; });
  }
  const hctx = el.heroCv.getContext("2d");
  function fitHero() {
    const s = mob ? Math.min(1.9 * VW, 1.15 * VH) / 1920 : Math.max(VW / 1920, VH / 1080);
    const fw = 1920 * s, fh = 1080 * s; heroRect = { x0: (VW - fw) / 2, y0: mob ? .46 * VH - fh / 2 : (VH - fh) / 2, fw, fh };
  }
  function drawHero() {
    const [c, i] = idxOf(heroP), j = nearestBlob(c, i); if (j < 0) return;
    for (const ii of [j, ...Array.from({ length: 12 }, (_, k) => { const [c2, i2] = idxOf(heroTarget); return c2 === c ? j + (i2 >= j ? k + 1 : -k - 1) : -1; })]) if (ii >= 0 && ii < clips[c].n) want(c + ii);
    let key = c + j, b = bm.get(key);
    if (!b) { let best = 1e9; for (const [k, v] of bm) if (k[0] === c && Math.abs(+k.slice(1) - i) < best) { best = Math.abs(+k.slice(1) - i); b = v; key = k; } }
    if (!b || (key === drawn && !heroDirty)) return;
    drawn = key; heroDirty = false;
    const r = heroRect; hctx.fillStyle = C.hero; hctx.fillRect(0, 0, VW, VH);
    try { hctx.drawImage(b, r.x0, r.y0, r.fw, r.fh); } catch { return; }
    if (mob) for (const [y, a, bb] of [[r.y0, C.hero, "rgba(222,213,196,0)"], [r.y0 + r.fh - 90, "rgba(222,213,196,0)", C.hero]]) { const g = hctx.createLinearGradient(0, y, 0, y + 90); g.addColorStop(0, a); g.addColorStop(1, bb); hctx.fillStyle = g; hctx.fillRect(0, y, VW, 90); }
    el.heroImg.style.display = "none";
  }
  const heroPose = () => { const r = heroRect, bw = .209 * r.fw, h = bw / .735; return { x: r.x0 + .4995 * r.fw, y: r.y0 + .8 * r.fh - h / 2, h, rz: 0 }; };

  /* ---------- dissolves ---------- */
  let rnd = [], cs = 9, cols = 0, rows = 0;
  function mkDiss(cv) {
    const ctx = cv.getContext("2d"); let key = "";
    return (p, col, cx, cy) => {
      if (reduced && p > 0) p = p >= .5 ? 1 : 0;
      if (p <= 0) { cv.style.visibility = "hidden"; key = ""; return; }
      cv.style.visibility = "visible"; const k = `${p.toFixed(3)}${col}${cx | 0}${cy | 0}${VW}${VH}`; if (k === key) return; key = k;
      ctx.clearRect(0, 0, VW, VH); ctx.fillStyle = col;
      const md = Math.max(Math.hypot(cx, cy), Math.hypot(VW - cx, cy), Math.hypot(cx, VH - cy), Math.hypot(VW - cx, VH - cy));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const d = Math.hypot((c + .5) * cs - cx, (r + .5) * cs - cy) / md;
        if (.6 * d + .4 * rnd[r * cols + c] < p) ctx.fillRect(c * cs, r * cs, cs + 1, cs + 1);
      }
    };
  }
  const dissA = mkDiss(el.dissA), dissB = mkDiss(el.dissB);

  function resize() {
    VW = innerWidth; VH = innerHeight; U = Math.min(VW / 1440, VH / 900); uM = Math.min(VW / 390, VH / 844);
    mob = VW < 820 && VH > VW; WPP = 2 * 10 * Math.tan(9 * Math.PI / 180) / VH;
    document.documentElement.style.setProperty("--u", U + "px");
    for (const c of [el.heroCv, el.dissA, el.dissB]) { c.width = VW; c.height = VH; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(VW, VH, false);
    cam.aspect = VW / VH; cam.updateProjectionMatrix();
    cs = Math.max(9, Math.round(.012 * VW)); cols = Math.ceil(VW / cs); rows = Math.ceil(VH / cs);
    let s = 7; rnd = Array.from({ length: cols * rows }, () => { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; });
    fitHero(); heroDirty = true; drawn = ""; dirty = true; dissA(0, "#000", 0, 0); dissB(0, "#000", 0, 0);
  }

  /* ---------- poses ---------- */
  const orbitPose = () => mob ? { x: VW / 2, y: .4 * VH, h: 210 * uM, rz: -15 } : { x: VW / 2, y: .455 * VH, h: 420 * U, rz: -15 };
  const carPose = () => mob ? { x: VW / 2, y: .43 * VH, h: 230 * uM, rz: 0 } : { x: VW / 2, y: .45 * VH, h: 340 * U, rz: 0 };
  const SLX = [0, .17, .29, .39, .475, .55], SLS = [1, .68, .64, .6, .57, .54];
  const SLM = [0, .62, 1.05, 1.4, 1.7, 2.0].map((v) => v * .55);
  const carPos = (t) => { if (t < 3) return { pos: 0, frac: 0 }; if (t >= 8) return { pos: 5, frac: 0 }; const k = Math.min(Math.floor(t - 3), 4), f = t - 3 - k; return { pos: k + eOQ(f), frac: f }; };
  const lerpPose = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), h: lerp(a.h, b.h, t), rz: lerp(a.rz, b.rz, t) });

  function jarParams(i) {
    const cp = carPos(T), car = carPose();
    if (i === 0 && T < 3) {
      if (T <= 1) { const h = heroPose(), lp = seg(T, .45, .85); return { ...h, vis: T > 0, lid: T >= .45, lift: (1 - eOB(lp, 1.15)) * ((h.y + h.h) / h.h + .2) }; }
      if (T <= 2) return { ...lerpPose(heroPose(), orbitPose(), eIO(seg(T, 1, 1.4))), vis: true };
      return { ...lerpPose(orbitPose(), car, eIO(seg(T, 2.2, 2.8))), vis: true };
    }
    if (i > 0 && T <= 2.3) return { vis: false };
    const d = i - cp.pos, ad = Math.abs(d), sg = Math.sign(d), sc = lerpArr(SLS, ad);
    const e = T < 3 ? eOQ(clamp(seg(T, 2.3, 3) * 1.3 - .06 * i)) : 1;
    let spin = (T >= 3 && T < 8 ? -2 * Math.PI * (1 - eOQ(cp.frac)) : 0) + (1 - e) * 2 * Math.PI - clamp(d * .22, -.5, .5);
    let rz = -sg * (12 * Math.min(ad, 1) + 2 * Math.max(ad - 1, 0));
    if (ad < .5) rz += Math.sin(2 * Math.PI * cp.frac) * (1 - cp.frac) * 5;
    return {
      vis: T <= 8.45, x: car.x + sg * lerpArr(mob ? SLM : SLX, ad) * VW + (1 - e) * .75 * VW, y: car.y - (1 - sc) * car.h * .06,
      h: car.h * sc, rz, spin, b: Math.max(.18, lerp(1, .3, clamp(ad)) - .04 * Math.max(ad - 1, 0)),
    };
  }

  /* ---------- UI ---------- */
  const rv = (e, p, dy = 0, bl = 0, tx = "") => { const k = eOC(clamp(p)); e.style.opacity = k; e.style.transform = `${tx}translateY(${(1 - k) * dy * Math.max(U, .6)}px)`; e.style.filter = bl ? `blur(${(1 - k) * bl}px)` : ""; };
  const show = (e, v) => { const d = v ? "" : "none"; if (e.style.display !== d) e.style.display = d; };

  function updateUI(now) {
    const t = now / 1000, bg = T <= .45 ? C.hero : T <= 1 ? C.white : T <= 2.35 ? mix(C.white, C.orbit, eOC(seg(T, 1, 1.15))) : T > 8.45 ? C.story : C.dark;
    el.bg.style.background = T > 1 && T <= 2.35 ? mix(C.white, C.orbit, eOC(seg(T, 1, 1.15))) : bg;
    show(el.heroCv, T < .45); show(el.heroImg, T < .45 && drawn === "");
    el.nav.style.opacity = 1 - seg(T, 0, .3); el.nav.style.pointerEvents = T < .3 ? "auto" : "none";
    el.hint.style.opacity = T > 0 ? 0 : .6 * (1 - seg(heroP, 0, .06));
    const hp = heroPose();
    dissA(T < 1 ? eIO(seg(T, 0, .45)) : T >= 2 && T < 2.35 ? eIO(seg(T, 2, 2.35)) : 0, T < 1 ? C.white : C.dark, T < 1 ? hp.x : orbitPose().x, T < 1 ? hp.y : orbitPose().y);
    const car = carPose(), cp = carPos(T);
    dissB(T >= 8 && T < 8.45 ? eIO(seg(T, 8, 8.45)) : 0, C.story, car.x, car.y);

    /* orbit */
    const on = T > 1 && T < 2.35, o = orbitPose(), r = o.h * (mob ? .66 : .64);
    show(el.orbit, on); show(el.chunks, on); show(el.orbitBack, on);
    if (on) {
      const fade = 1 - seg(T, 2, 2.2);
      el.orbit.style.opacity = fade; el.chunks.style.opacity = fade;
      el.orbitBack.style.opacity = eOC(seg(T, 1.1, 1.4)) * fade;
      const svg = el.orbitBack.firstChild; svg.setAttribute("width", 2 * r + 4); svg.setAttribute("height", 2 * r + 4);
      svg.style.left = o.x - r - 2 + "px"; svg.style.top = o.y - r - 2 + "px";
      const ci = svg.firstChild; ci.setAttribute("cx", r + 2); ci.setAttribute("cy", r + 2); ci.setAttribute("r", r);
      const tt = o.y + r + (mob ? .78 * r : 58 * U);
      el.oT.style.top = tt + "px"; el.oT.style.fontSize = mob ? 20 * uM + "px" : ""; rv(el.oT, seg(T, 1.05, 1.5), 0, 10, "translateX(-50%) ");
      el.oS.style.top = tt + el.oT.offsetHeight + 10 * Math.max(U, .6) + "px"; rv(el.oS, seg(T, 1.12, 1.55), 0, 8, "translateX(-50%) ");
      callouts.forEach((c, i) => {
        const [cx, cy, after] = (mob ? CO_M : CO_D)[i];
        c.style.left = clamp(o.x + cx * r, 8, VW - 8 - (after ? 0 : 0)) + "px"; c.style.top = o.y + cy * r + "px";
        if (mob) c.style.fontSize = 15 * uM + "px";
        c.style.flexDirection = after ? "row" : "row-reverse"; c.style.justifyContent = after ? "flex-end" : "flex-start";
        rv(c, seg(T, 1.22 + .12 * i, 1.48 + .12 * i), 0, 6, after ? "translate(-100%,-50%) " : "translate(0,-50%) ");
        c.style.transform = c.style.transform.replace("translateY(0px)", "");
      });
      chunks.forEach((c, i) => {
        const [cx, cy, rot] = CH_POS[i], w = (mob ? 54 * uM : 78 * U), h = w * c.dataset.r, [bx, by, bw] = CROPS[i];
        const p = seg(T, 1.12 + .05 * i, 1.35 + .05 * i), sc = lerp(.6, 1, eOB(p, 1.6));
        c.style.width = w + "px"; c.style.height = h + "px"; c.style.backgroundSize = `${2048 / bw * w}px auto`; c.style.backgroundPosition = `${-bx * w / bw}px ${-by * w / bw}px`;
        const bob = Math.sin(2.1 * t + 1.7 * i) * 4 * Math.max(U, .6), rr = rot + Math.sin(1.6 * t + i) * 4;
        c.style.transform = `translate(${o.x + cx * r - w / 2}px,${o.y + cy * r - h / 2 + bob}px) rotate(${rr}deg) scale(${sc})`;
        c.style.opacity = eOC(p);
      });
    }

    /* carousel */
    const cOn = T > 2.3 && T < 8.5; show(el.car, cOn);
    if (cOn) {
      const out = 1 - seg(T, 8, 8.25), m = Math.max(U, .6), base = car.y + car.h / 2;
      const tt = (mob ? .08 : .075) * VH;
      el.cT.style.top = tt + "px"; rv(el.cT, seg(T, 2.55, 2.95) * out, 14, 6, "translateX(-50%) ");
      el.cS.style.top = tt + el.cT.offsetHeight + 12 * m + "px"; rv(el.cS, seg(T, 2.6, 3) * out, 14, 0, "translateX(-50%) ");
      const ni = Math.round(cp.pos), f = F[ni], op = seg(T, 2.65, 3) * out * (1 - Math.sin(Math.PI * cp.frac));
      curFlav = ni; el.cN.textContent = f.name; el.cN.style.color = f.ink; el.cD.textContent = f.desc;
      const nt = base + (mob ? 34 : 46) * Math.max(U, .55); el.cN.style.top = nt + "px";
      el.cN.style.opacity = el.cD.style.opacity = op; el.cN.style.transform = el.cD.style.transform = `translateX(-50%) translateY(${(1 - op) * 10}px)`;
      el.cD.style.top = nt + el.cN.offsetHeight + 10 * m + "px";
      el.cR.style.top = nt + el.cN.offsetHeight + 10 * m + el.cD.offsetHeight + 22 * m + "px";
      rv(el.cR, seg(T, 2.7, 3.05) * out, 14, 0, "translateX(-50%) "); el.cR.style.pointerEvents = T >= 3 && T <= 8 ? "auto" : "none";
      const g0 = F[Math.floor(cp.pos)].glow, g1 = F[Math.ceil(cp.pos)].glow, gl = el.glow.style;
      gl.width = 1.25 * car.h + "px"; gl.height = .3 * car.h + "px"; gl.left = car.x - .625 * car.h + "px"; gl.top = car.y + .47 * car.h - .15 * car.h + "px";
      gl.background = `radial-gradient(closest-side, ${mix(g0, g1, cp.pos - Math.floor(cp.pos))}, transparent)`; gl.opacity = seg(T, 2.5, 3) * (1 - seg(T, 8, 8.3));
    } else { el.glow.style.opacity = 0; }

    /* story */
    const sOn = T > 8.4; show(el.story, sOn); show(el.storyUI, sOn);
    if (sOn) {
      if (!storyStarted) { storyStarted = true; el.storyVid.poster = px(A.storyPoster, 1920); el.storyVid.src = HF + A.story; }
      el.storyVid.play?.().catch(() => {});
      el.storyVid.style.opacity = eOC(seg(T, 8.45, 8.7)); rv(sTitle, seg(T, 8.55, 8.8), 0, 10);
      sItems.forEach((e, i) => rv(e, seg(T, 8.6 + .035 * i, 8.8 + .03 * i), 16));
    } else if (storyStarted) el.storyVid.pause();
    el.gl.style.opacity = 1 - seg(T, 8.25, 8.45);
  }

  /* ---------- input ---------- */
  const canStep = (now, dir) => {
    if (T !== Tt) return false; const nx = Tt + dir, car = Tt >= 3 || nx >= 3;
    return now - lastStep > (car && nx >= 3 && Tt <= 8 ? 1100 : 350);
  };
  function step(dir, now) {
    if (dir < 0 && Tt === 0) return; if (dir > 0 && Tt === 0) return; if (dir > 0 && Tt >= 9) return;
    Tt = clamp(Tt + dir, 0, 9); lastStep = now; gestureOpen = false;
    if (Tt === 0) heroTarget = .97;
  }
  function attempt(dir, now) { if (canStep(now, dir)) step(dir, now); else { queued = dir; queuedAt = now; } gestureOpen = false; }
  const inHero = () => T === 0 && Tt === 0;
  const heroAdd = (d) => { heroTarget = clamp(heroTarget + d); };

  function onWheel(e) {
    e.preventDefault(); const now = performance.now(), d = e.deltaY * (e.deltaMode === 1 ? 40 : 1), ad = Math.abs(d);
    const spike = ad > Math.max(14, 1.8 * peak); peak = Math.max(ad, peak * .9);
    const fresh = now - lastWheel > 180 || spike || (ad > 8 && now - lastStep > 1500); lastWheel = now;
    if (d !== 0) lastDir = Math.sign(d);
    if (inHero()) { if (d < 0 || heroTarget < 1) heroAdd(d / 2400); return; }
    if (fresh) gestureOpen = true;
    if (gestureOpen && ad > 2) attempt(Math.sign(d), now);
  }
  let ty = 0, acc = 0, stepped = false;
  const onTS = (e) => { ty = e.touches[0].clientY; acc = 0; stepped = false; };
  function onTM(e) {
    e.preventDefault(); const y = e.touches[0].clientY, dy = ty - y; ty = y; lastDir = Math.sign(dy) || lastDir;
    if (inHero()) return heroAdd(dy * 2.4 / 2400);
    acc += dy; if (!stepped && Math.abs(acc) > 70) { stepped = true; attempt(Math.sign(acc), performance.now()); }
  }
  function onKey(e) {
    const fw = ["ArrowDown", "PageDown", " "].includes(e.key), bk = ["ArrowUp", "PageUp"].includes(e.key); if (!fw && !bk) return; e.preventDefault();
    const dir = fw ? 1 : -1; lastDir = dir; if (inHero()) return heroAdd(dir * .16); attempt(dir, performance.now());
  }
  const arrow = (dir) => () => { const n = performance.now(); if (T >= 3 && T <= 8 && Tt + dir >= 3 && Tt + dir <= 8) attempt(dir, n); };
  el.prev.onclick = arrow(-1); el.next.onclick = arrow(1); el.menu.onclick = onMenu; el.add.onclick = () => onAdd(F[curFlav].id);
  addEventListener("wheel", onWheel, { passive: false }); addEventListener("touchstart", onTS, { passive: true });
  addEventListener("touchmove", onTM, { passive: false }); addEventListener("keydown", onKey); addEventListener("resize", resize);

  /* ---------- loop ---------- */
  let glKey = "";
  function tick(now) {
    if (dead) return; raf = requestAnimationFrame(tick);
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    heroP += (heroTarget - heroP) * (1 - Math.exp(-7 * dt)); if (Math.abs(heroTarget - heroP) < 1e-4) heroP = heroTarget;
    if (inHero() && heroTarget >= 1 && heroP > .985 && lastDir > 0 && canStep(now, 1)) { Tt = 1; lastStep = now; gestureOpen = false; }
    if (queued && T === Tt) { if (now - queuedAt > 1600) queued = 0; else if (canStep(now, queued)) { const q = queued; queued = 0; step(q, now); } }
    if (T !== Tt) {
      const up = Tt > T, s = up ? Math.floor(T + 1e-9) : Math.ceil(T - 1e-9) - 1, D = reduced ? .25 : DUR[clamp(s, 0, 8)], dd = dt / D;
      T = up ? Math.min(Tt, s + 1, T + dd) : Math.max(Tt, s, T - dd);
    }
    if (T === 0) drawHero(); else if (T < .45) drawHero();
    updateUI(now);
    let any = false; const k = `${T.toFixed(4)}|${VW}x${VH}|${jars.filter(Boolean).length}`;
    const render = k !== glKey; glKey = k;
    for (let i = 0; i < 6; i++) { const p = jarParams(i); if (setJar(i, p)) any = true; }
    el.gl.style.visibility = any ? "visible" : "hidden";
    if (any && (render || dirty)) { renderer.render(scene, cam); dirty = false; }
  }
  resize(); raf = requestAnimationFrame(tick);

  return () => {
    dead = true; cancelAnimationFrame(raf);
    removeEventListener("wheel", onWheel); removeEventListener("touchstart", onTS); removeEventListener("touchmove", onTM);
    removeEventListener("keydown", onKey); removeEventListener("resize", resize);
    bm.forEach((b) => b.close()); renderer.dispose();
  };
}
