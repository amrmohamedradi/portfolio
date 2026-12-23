import * as THREE from "three";
import { bywayRules, vertexHits, type Slug } from "@/content/site";
import { C, makeMaterials, ribbon, roundedLoop } from "./kit";
import { town as store } from "./store";
import { buildTown, roadPath, type Piece } from "./town";

/*
  Camera shots. Every <section data-view="name"> on the page has one.
  fit: how many units of the town must be visible across the free space.
  shift: where the subject sits on screen, as a share of the screen size.
  phone: the same as fit, for phones. There the town sits between the title
  and the buttons, so it needs no shift.
*/
type Shot = { at: [number, number, number]; turn: number; tilt: number; fit: number; tall: number; shift: [number, number]; phone: number };

const SHOTS: Record<string, Shot> = {
  home: { at: [0, 0.6, 0.2], turn: 0.36, tilt: 0.5, fit: 41, tall: 26, shift: [0, 0.22], phone: 25 },
  orderflow: { at: [-6.5, 1, -4], turn: 0.5, tilt: 0.42, fit: 29, tall: 14, shift: [0.2, 0.02], phone: 14 },
  vertex: { at: [0.2, 2.9, -9.2], turn: -0.2, tilt: 0.3, fit: 20, tall: 10, shift: [-0.2, 0.02], phone: 11 },
  byway: { at: [10.6, 1.5, -7.6], turn: -0.12, tilt: 0.42, fit: 18, tall: 9, shift: [0.2, 0.02], phone: 11 },
  contact: { at: [0.4, 1.4, 1.6], turn: -0.36, tilt: 0.44, fit: 38, tall: 24, shift: [0, 0.22], phone: 19 },
};

/** How tall the whole town looks from above, in town units. */
const TOWN_HEIGHT = 22;

/** Eases a towards b. An infinite speed jumps there at once. */
const damp = (a: number, b: number, speed: number, dt: number) => (speed === Infinity ? b : THREE.MathUtils.damp(a, b, speed, dt));
const lerp = THREE.MathUtils.lerp;
const smooth = (x: number) => x * x * (3 - 2 * x);

export type World = { dispose: () => void };

export function createWorld(canvas: HTMLCanvasElement, options: { font: string; film: string; still: boolean }): World {
  // The same rule as the "compact" screens in globals.css.
  const compact = matchMedia("(width < 48rem) or (height < 35rem) or (aspect-ratio < 9/10)");
  const phone = () => compact.matches;
  const small = phone();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  // Shadows are drawn once and kept. Only moving things get a soft dot under them.
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const day = new THREE.Color(C.sea);
  const dark = new THREE.Color(C.seaNight);

  const camera = new THREE.PerspectiveCamera(26, 1, 5, 220);
  const sun = new THREE.DirectionalLight("#fff0d2", 2.5);
  sun.position.set(-16, 30, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 20, bottom: -20, near: 5, far: 75 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  const sky = new THREE.HemisphereLight("#e9f5ff", "#b9b3a0", 1.75);
  scene.add(sun, sky);

  const mats = makeMaterials();
  const t = buildTown(mats, options.font);
  scene.add(t.root, t.air, t.sail, ...t.clouds);

  // Pools of light under lamps and windows at night, and soft dots under moving things
  const dot = (stops: [number, string][]) => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    stops.forEach(([at, color]) => grad.addColorStop(at, color));
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  };
  const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const poolMat = new THREE.MeshBasicMaterial({ map: dot([[0, "#ffb95e"], [0.4, "#8a5a22"], [1, "#000000"]]), blending: THREE.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false });
  for (const [x, z, w, d] of [[-8.6, -2.2, 6, 5], [8.8, -2.2, 6, 5], [8.8, 8.8, 6, 5], [-9.2, 8.8, 6, 5], [0.2, -2.4, 6, 5], [-10, -5.6, 9, 5], [0.2, -7.4, 12, 6], [10.6, -5.9, 11, 5], [-1, 3.6, 13, 6], [5.5, 3.4, 6, 5]]) {
    const m = new THREE.Mesh(flat, poolMat);
    m.position.set(x, 0.075, z);
    m.scale.set(w, 1, d);
    t.root.add(m);
  }
  const dotMat = new THREE.MeshBasicMaterial({ map: dot([[0, "rgba(16,32,80,.5)"], [0.5, "rgba(16,32,80,.34)"], [1, "rgba(16,32,80,0)"]]), transparent: true, depthWrite: false });
  const under = new THREE.Mesh(flat, dotMat);
  under.position.y = 0.07;
  under.scale.set(4.3, 1, 2.7);
  t.truck.g.add(under);
  for (const o of [t.truck.g, t.bar.pivot, t.mill.blades, ...t.stalls.shutters, ...t.stop.ticks, ...t.queue, ...t.clouds, t.air, t.sail]) o.traverse((c) => (c.castShadow = false));

  // Sea with two foam rings that breathe
  const seaMat = new THREE.MeshBasicMaterial({ color: day });
  const foamMat = new THREE.MeshBasicMaterial({ color: C.foam, transparent: true, opacity: 0.75 });
  const foamMat2 = foamMat.clone();
  const foam = new THREE.Mesh(ribbon(roundedLoop(0, 0, 19.3, 14.3, 6.9), 0.5, 0), foamMat);
  const foam2 = new THREE.Mesh(ribbon(roundedLoop(0, 0, 20.8, 15.8, 8), 0.22, 0), foamMat2);
  foam.position.y = foam2.position.y = -1.25;
  scene.background = seaMat.color;
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.ShadowMaterial({ opacity: 0.16, color: "#0a2a66" }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = -1.3;
  shade.receiveShadow = true;
  scene.add(foam, foam2, shade);

  /* ---------- Vertex screen ---------- */
  const film = document.createElement("canvas");
  film.width = 1024;
  film.height = 576;
  const pen = film.getContext("2d")!;
  const filmMap = new THREE.CanvasTexture(film);
  filmMap.colorSpace = THREE.SRGBColorSpace;
  filmMap.anisotropy = 8;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.5), new THREE.MeshBasicMaterial({ map: filmMap, toneMapped: false }));
  screen.position.set(0, 3.65, 0.27);
  t.film.g.add(screen);
  const poster = new Image();
  let shown = -2;
  function paintFilm(hit: number) {
    shown = hit;
    if (hit < 0) {
      pen.fillStyle = "#fff";
      pen.fillRect(0, 0, 1024, 576);
      if (poster.complete && poster.naturalWidth) {
        const h = (1024 / poster.naturalWidth) * poster.naturalHeight;
        pen.drawImage(poster, 0, 0, 1024, h);
      }
    } else {
      const r = vertexHits[hit];
      const bg = [C.blue, C.tomato, C.ink, "#1c8a63"][hit % 4];
      pen.fillStyle = bg;
      pen.fillRect(0, 0, 1024, 576);
      pen.fillStyle = "#fff";
      pen.font = `230px ${options.font}`;
      pen.textBaseline = "alphabetic";
      pen.fillText(r.time, 56, 268);
      pen.beginPath();
      pen.roundRect(812, 92, 152, 152, 76);
      pen.fill();
      pen.fillStyle = bg;
      pen.beginPath();
      pen.moveTo(868, 128);
      pen.lineTo(868, 208);
      pen.lineTo(926, 168);
      pen.fill();
      pen.fillStyle = "#fff";
      pen.font = `52px ${options.font}`;
      const words = r.title.split(" ");
      let line = "";
      let y = 372;
      for (const w of words) {
        if (pen.measureText(line + w).width > 900) {
          pen.fillText(line, 60, y);
          line = "";
          y += 64;
        }
        line += `${w} `;
      }
      pen.fillText(line, 60, y);
      const [m, s] = r.time.split(":").map(Number);
      pen.globalAlpha = 0.35;
      pen.fillRect(60, 520, 904, 14);
      pen.globalAlpha = 1;
      pen.fillRect(60, 520, 904 * Math.min(0.9, (m * 60 + s) / 480), 14);
    }
    filmMap.needsUpdate = true;
  }
  poster.onload = () => {
    if (store.get().hit < 0) paintFilm(-1);
    dirty = true;
  };
  poster.src = options.film;

  /* ---------- Van ---------- */
  const path = roadPath();
  const length = path.getLength();
  const nearest = (x: number, z: number) => {
    let best = 0;
    let d = Infinity;
    for (let i = 0; i < 300; i++) {
      const p = path.getPointAt(i / 300);
      const e = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (e < d) [d, best] = [e, i / 300];
    }
    return best;
  };
  const marks = [nearest(-7.6, -4.4), nearest(11, 1.2), nearest(6.6, 6.8), nearest(-6.4, 6.8)];
  const van = { u: 0.94, speed: 0, wait: 0, next: 0 };
  const ticks = t.stop.ticks.map(() => ({ y: 0, v: 0, hold: 0 }));
  const flying = { on: false, k: 0, from: new THREE.Vector3() };

  function driveVan(dt: number) {
    const s = store.get();
    const busy = s.stage >= 0 || s.waiting > 0;
    const goal = s.stage < 0 ? 0 : s.stage + 1;
    const markU = marks[goal];
    let ahead = (markU - van.u + 1) % 1;
    if (ahead > 0.985) ahead = 0;
    let top = busy ? 11.5 : 2.6;
    if (!s.brokerUp) {
      // The barrier stands right after the depot.
      const gate = (marks[0] - van.u + 1) % 1;
      const d = gate > 0.985 ? 0 : gate * length;
      top = Math.min(top, Math.max(0, d * 1.6 - 0.05));
    }
    if (van.wait > 0) {
      van.wait -= dt;
      top = 0;
      if (van.wait <= 0 && s.brokerUp) {
        van.next = 0.2;
      }
    } else if (busy && s.brokerUp) {
      const d = ahead * length;
      top = Math.min(top, d * 2.4 + 0.25);
      if (d < 0.16 && van.next <= 0) {
        const stage = store.advance();
        if (stage === 0) {
          const p = t.queue[store.get().waiting];
          flying.on = true;
          flying.k = 0;
          p.getWorldPosition(flying.from);
        } else if (stage > 0) {
          const tick = ticks[stage - 1];
          tick.hold = 2.4;
          tick.v = 9;
          [t.stop.stock, t.stop.post, t.stop.home][stage - 1].userData.spring.v = 5;
          if (stage === 3) t.truck.load.visible = false;
        }
        van.wait = 0.6;
        top = 0;
      }
    }
    if (van.next > 0) van.next -= dt;
    van.speed = damp(van.speed, top, top < van.speed ? 9 : 4, dt);
    van.u = (van.u + (van.speed * dt) / length) % 1;
    const p = path.getPointAt(van.u);
    const tan = path.getTangentAt(van.u);
    t.truck.g.position.x = p.x;
    t.truck.g.position.z = p.z;
    t.truck.g.rotation.y = -Math.atan2(tan.z, tan.x);
    t.truck.wheels.forEach((w) => (w.rotation.z -= (van.speed * dt) / 0.34));
    if (flying.on) {
      flying.k = Math.min(1, flying.k + dt / 0.55);
      const load = t.truck.load;
      load.visible = true;
      const end = new THREE.Vector3(-0.4, 1.57, 0);
      const start = t.truck.g.worldToLocal(flying.from.clone());
      load.position.lerpVectors(start, end, smooth(flying.k));
      load.position.y += Math.sin(flying.k * Math.PI) * 1.7;
      load.rotation.y = (1 - flying.k) * 3;
      if (flying.k === 1) flying.on = false;
    }
    t.queue.forEach((q, i) => (q.visible = i < s.waiting));
  }

  /* ---------- Pointer ---------- */
  const mouse = new THREE.Vector2(0, 0);
  const look = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  const targets: Piece[] = [...t.pieces.filter((p) => p.userData.act), t.air, t.sail];
  // On phones the three project buildings are buttons too.
  const buildings = new Map<THREE.Object3D, Slug>([[t.depot, "orderflow"], [t.film.g, "vertex"], [t.stalls.g, "byway"]]);
  const touchable = [...targets, ...(buildings.keys() as Iterable<Piece>)];
  let hoverCheck = false;
  let hello = 0;
  const pick = () => {
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(phone() ? touchable : targets, true)[0];
    let o: THREE.Object3D | null = hit?.object ?? null;
    while (o && !(o as Piece).userData.spring) o = o.parent;
    return o as Piece | null;
  };
  const place = (e: PointerEvent) => mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / (canvas.clientHeight || innerHeight)) * 2 + 1);
  const free = (e: Event) => !(e.target as Element).closest?.("a,button,[data-solid]");
  const onMove = (e: PointerEvent) => {
    place(e);
    hoverCheck = e.pointerType === "mouse" && free(e);
    if (!hoverCheck) document.body.style.cursor = "";
    dirty = true;
  };
  const onClick = (e: MouseEvent) => {
    if (!free(e) || covered) return;
    place(e as PointerEvent);
    const p = pick();
    if (!p) return;
    p.userData.spring.v = 9;
    const slug = buildings.get(p);
    if (slug) {
      // The first tap goes there, the next ones do what its button does.
      if (here === slug) store.play(slug);
      else document.getElementById(slug)?.scrollIntoView();
    }
    if (p.userData.act === "van") honk();
    if (p.userData.act === "robot") hello = 2.6;
    dirty = true;
  };
  let audio: AudioContext | null = null;
  function honk() {
    try {
      audio ??= new AudioContext();
      const a = audio;
      [0, 0.17].forEach((at) =>
        [392, 494].forEach((f) => {
          const o = a.createOscillator();
          const g = a.createGain();
          o.type = "triangle";
          o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, a.currentTime + at);
          g.gain.exponentialRampToValueAtTime(0.09, a.currentTime + at + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + 0.13);
          o.connect(g).connect(a.destination);
          o.start(a.currentTime + at);
          o.stop(a.currentTime + at + 0.15);
        }),
      );
    } catch {
      // No sound is fine.
    }
  }

  /* ---------- Page and camera ---------- */
  type View = { name: string; mid: number };
  let views: View[] = [];
  let cover: [number, number] = [Infinity, Infinity];
  let covered = false;
  /** The section the camera is looking at. */
  let here = "home";
  let quality = 1;
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const room: Record<string, { shift: [number, number]; dist: number }> = {};
  /** Wide screens: sections with a [data-text] block show the whole town in the space under it. */
  function fitText(h: number, top: (el: Element) => number) {
    const end = document.documentElement.scrollHeight - innerHeight;
    const lowest: Record<string, number> = {};
    document.querySelectorAll<HTMLElement>("[data-view] [data-text]").forEach((el) => {
      const name = el.closest<HTMLElement>("[data-view]")!.dataset.view!;
      const under = Math.max(top(el) + el.offsetHeight - (name === "home" ? 0 : end), lowest[name] ?? 0);
      lowest[name] = under;
      const free = Math.max(innerHeight - under, 120);
      const byWidth = SHOTS[name].fit / 2 / (tan * camera.aspect);
      room[name] = { shift: [SHOTS[name].shift[0], (under + free / 2) / h - 0.5], dist: Math.max(byWidth, (TOWN_HEIGHT * h) / free / 2 / tan) };
    });
  }

  /** Phones: the subject fills the space between the title and the buttons, or beside them when the phone is on its side. */
  function fitPhone(w: number, h: number) {
    const bar = (document.querySelector(".phone-bar")?.getBoundingClientRect().top ?? innerHeight) - 8;
    const lid = document.querySelector<HTMLElement>("dialog[open]");
    document.querySelectorAll<HTMLElement>("[data-scene]").forEach((el) => {
      const name = el.closest<HTMLElement>("[data-view]")!.dataset.view!;
      const s = SHOTS[name];
      const start = el.getBoundingClientRect().top;
      const text = el.querySelector("[data-scene-top]")!.getBoundingClientRect();
      const foot = el.querySelector("[data-scene-bottom]")!.getBoundingClientRect();
      let [x1, x2, y1, y2] = [0, w, text.bottom - start, foot.top - start];
      if (lid) [y1, y2] = [60, innerHeight - lid.offsetHeight];
      else if (w > innerHeight) {
        [y1, y2] = [60, bar];
        if (text.left + text.right < w) x1 = text.right;
        else x2 = text.left;
      }
      const [fw, fh] = [x2 - x1, Math.max(y2 - y1, 90)];
      const byWidth = (s.phone * w) / fw / 2 / (tan * camera.aspect);
      const byHeight = (s.tall * h) / fh / 2 / tan;
      room[name] = { shift: [(x1 + x2) / 2 / w - 0.5, (y1 + fh / 2) / h - 0.5], dist: Math.max(byWidth, byHeight) };
    });
  }

  function measure() {
    const top = (el: Element) => el.getBoundingClientRect().top + scrollY;
    views = [...document.querySelectorAll<HTMLElement>("[data-view]")].map((el) => ({ name: el.dataset.view!, mid: top(el) + el.offsetHeight / 2 }));
    if (views[0]) views[0].mid = innerHeight / 2;
    const c = document.querySelector<HTMLElement>("[data-cover]");
    cover = c ? [top(c), top(c) + c.offsetHeight] : [Infinity, Infinity];
    const w = innerWidth;
    const h = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone() ? 1.75 : 1.5) * quality);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    for (const name in room) delete room[name];
    if (phone()) fitPhone(w, h);
    else fitText(h, top);
    dirty = true;
  }

  const cam = { at: new THREE.Vector3(), turn: 0, tilt: 0, dist: 0, sx: 0, sy: 0, night: 0, ready: false };
  const aim = new THREE.Vector3();
  const distance = (name: string) => {
    const s = SHOTS[name];
    return room[name]?.dist ?? Math.max(s.fit / 2 / (tan * camera.aspect), s.tall / 2 / tan / 0.72);
  };

  function moveCamera(dt: number) {
    const y = scrollY + innerHeight / 2;
    let i = 0;
    while (i < views.length - 2 && y > views[i + 1].mid) i++;
    const a = views[i];
    const b = views[i + 1] ?? a;
    if (!a) return;
    const f = b === a ? 0 : THREE.MathUtils.clamp((y - a.mid) / (b.mid - a.mid), 0, 1);
    const k = smooth(THREE.MathUtils.clamp((f - 0.22) / 0.56, 0, 1));
    const A = SHOTS[a.name];
    const B = SHOTS[b.name];
    const mix = (p: number, q: number) => lerp(p, q, options.still ? Math.round(k) : k);
    const sh = (name: string) => room[name]?.shift ?? SHOTS[name].shift;
    here = k > 0.5 ? b.name : a.name;
    aim.set(mix(A.at[0], B.at[0]), mix(A.at[1], B.at[1]), mix(A.at[2], B.at[2]));
    // Follow the van while it delivers.
    const s = store.get();
    const onOrder = (a.name === "orderflow" ? 1 - k : 0) + (b.name === "orderflow" ? k : 0);
    if (s.stage >= 0 && onOrder > 0.5) {
      aim.x = lerp(aim.x, t.truck.g.position.x, 0.8);
      aim.z = lerp(aim.z, t.truck.g.position.z, 0.8);
    }
    const night = s.night ?? (b.name === "contact" && k > 0.4);
    const speed = cam.ready && !options.still ? 4.2 : Infinity;
    cam.at.x = damp(cam.at.x, aim.x, speed * 0.7, dt);
    cam.at.y = damp(cam.at.y, aim.y, speed, dt);
    cam.at.z = damp(cam.at.z, aim.z, speed * 0.7, dt);
    cam.turn = damp(cam.turn, mix(A.turn, B.turn) + (options.still ? 0 : look.x * 0.07), speed, dt);
    cam.tilt = damp(cam.tilt, mix(A.tilt, B.tilt) - (options.still ? 0 : look.y * 0.03), speed, dt);
    cam.dist = damp(cam.dist, mix(distance(a.name), distance(b.name)), speed, dt);
    cam.sx = damp(cam.sx, mix(sh(a.name)[0], sh(b.name)[0]), speed, dt);
    cam.sy = damp(cam.sy, mix(sh(a.name)[1], sh(b.name)[1]), speed, dt);
    cam.night = damp(cam.night, night ? 1 : 0, options.still ? Infinity : 2.4, dt);
    cam.ready = true;
    camera.position.set(
      cam.at.x + Math.sin(cam.turn) * Math.cos(cam.tilt) * cam.dist,
      cam.at.y + Math.sin(cam.tilt) * cam.dist,
      cam.at.z + Math.cos(cam.turn) * Math.cos(cam.tilt) * cam.dist,
    );
    camera.lookAt(cam.at);
    const w = innerWidth;
    const h = canvas.clientHeight || innerHeight;
    camera.setViewOffset(w, h, -cam.sx * w, -cam.sy * h, w, h);

    // Day and night
    const n = cam.night;
    seaMat.color.lerpColors(day, dark, n);
    document.documentElement.style.setProperty("--sea-now", `#${seaMat.color.getHexString()}`);
    document.documentElement.dataset.night = n > 0.5 ? "yes" : "no";
    store.setDark(night);
    sun.intensity = lerp(2.5, 0.55, n);
    sun.color.set("#fff1d6").lerp(new THREE.Color("#8fa8ff"), n);
    sky.intensity = lerp(1.75, 0.75, n);
    mats.glow.emissiveIntensity = n * 2.2;
    poolMat.opacity = n * 0.5;
    foamMat.opacity = lerp(0.75, 0.3, n);
  }

  /* ---------- Loop ---------- */
  let last = 0;
  let time = 0;
  let intro = options.still ? 99 : -0.15;
  let frame = 0;
  let dirty = true;
  let shadows = 0;

  function tickAll(dt: number) {
    time += dt;
    intro += dt;
    const s = store.get();
    look.x = damp(look.x, mouse.x, 5, dt);
    look.y = damp(look.y, mouse.y, 5, dt);

    if (s.hit !== shown) paintFilm(s.hit);

    // Island rises, then every piece pops up in turn.
    const rise = THREE.MathUtils.clamp(intro / 0.8, 0, 1);
    const up = 1 - (1 - rise) ** 4;
    t.root.position.y = lerp(-5, 0, up);
    t.pieces.forEach((p, i) => {
      const k = THREE.MathUtils.clamp((intro - 0.35 - i * 0.045) / 0.75, 0, 1);
      const spring = p.userData.spring;
      spring.v += (-spring.y * 190 - spring.v * 11) * Math.min(dt, 0.03);
      spring.y += spring.v * Math.min(dt, 0.03);
      const grown = k >= 1 ? 1 : k <= 0 ? 0.0001 : 1 + 1.9 * (k - 1) ** 3 + 0.9 * (k - 1) ** 2;
      p.visible = k > 0;
      p.userData.size ??= p.scale.x;
      p.userData.base ??= p.position.y;
      const squash = spring.y * 0.22;
      p.scale.set(p.userData.size * grown * (1 - squash), p.userData.size * grown * (1 + squash), p.userData.size * grown * (1 - squash));
      p.position.y = p.userData.base + Math.max(0, spring.y) * 1.5;
    });

    if (!options.still) {
      t.mill.blades.rotation.z -= dt * 1.1;
      const breathe = (Math.sin(time * 1.2) + 1) / 2;
      foam.scale.setScalar(1 + breathe * 0.012);
      foam2.scale.setScalar(1 + ((time * 0.22) % 1) * 0.07);
      foamMat2.opacity = (1 - ((time * 0.22) % 1)) * foamMat.opacity;
      const a = time * 0.05 + 0.9;
      t.sail.position.set(Math.cos(a) * 25, -1.15 + Math.sin(time * 1.6) * 0.08, Math.sin(a) * 19.5);
      t.sail.rotation.set(Math.sin(time * 1.3) * 0.05, -Math.atan2(Math.cos(a) * 19.5, -Math.sin(a) * 25), 0);
      t.trees.forEach((tree, i) => (tree.rotation.z = Math.sin(time * 1.1 + i) * 0.025));
    } else {
      t.sail.position.set(16, -1.15, 17);
    }
    t.air.position.set(-19 + Math.sin(time * 0.16) * 1.5, 7.6 + Math.sin(time * 0.7) * 0.35, 2 + Math.cos(time * 0.13) * 2);
    t.air.rotation.y = time * 0.1;
    [t.air, t.sail].forEach((p) => {
      const spring = p.userData.spring;
      spring.v += (-spring.y * 120 - spring.v * 6) * Math.min(dt, 0.03);
      spring.y += spring.v * Math.min(dt, 0.03);
      p.position.y += spring.y * 1.4;
    });
    // Clouds stay over the sea, so they never hide the town.
    t.clouds.forEach((c, i) => {
      const [x, y, z] = [[23, 3, -9], [25, 1.5, 7], [-25, 1, 9]][i];
      c.position.set(x + Math.sin(time * 0.09 + i * 2) * 2.2, y + Math.sin(time * 0.5 + i) * 0.2, z + Math.cos(time * 0.07 + i) * 1.5);
    });

    // Robot: looks at the pointer, blinks, waves
    const { head, eyes, right, left, body } = t.bot;
    head.rotation.y = damp(head.rotation.y, look.x * 0.75 - 0.1, 6, dt);
    head.rotation.x = damp(head.rotation.x, -look.y * 0.32 - 0.04, 6, dt);
    eyes.position.x = damp(eyes.position.x, look.x * 0.16, 8, dt);
    eyes.position.y = 0.76 + look.y * 0.07;
    const blink = time % 3.7;
    eyes.scale.y = blink < 0.13 ? 0.12 : 1;
    if (intro > 1.2 && intro < 1.3) hello = 2.8;
    hello = Math.max(0, hello - dt);
    const wave = hello > 0 && !options.still;
    right.rotation.z = damp(right.rotation.z, wave ? 2.5 + Math.sin(time * 13) * 0.38 : 0.25, 9, dt);
    left.rotation.x = Math.sin(time * 1.6) * 0.12;
    body.position.y = Math.sin(time * 1.8) * 0.02;
    head.position.y = 1.96 + Math.sin(time * 1.8 - 0.4) * 0.03;

    driveVan(Math.min(dt, 0.05));

    // Barrier, shutters and delivery ticks
    t.bar.pivot.rotation.z = damp(t.bar.pivot.rotation.z, s.brokerUp ? 1.35 : 0, 7, dt);
    t.stalls.shutters.forEach((sh, i) => {
      const open = bywayRules[i][s.role];
      sh.scale.y = damp(sh.scale.y, open ? 0.12 : 1, 7 - i * 0.6, dt);
      sh.position.y = 0.94 + (1 - sh.scale.y) * 1.16;
    });
    t.stop.ticks.forEach((g, i) => {
      const k = ticks[i];
      k.hold -= dt;
      const goal = k.hold > 0 ? 1 : 0;
      k.v += ((goal - k.y) * 160 - k.v * 13) * Math.min(dt, 0.03);
      k.y += k.v * Math.min(dt, 0.03);
      g.visible = k.y > 0.02;
      g.scale.setScalar(Math.max(0.0001, k.y));
      g.rotation.y = cam.turn + Math.sin(time * 2) * 0.2;
    });
  }

  /*
    Slow graphics card? Draw fewer pixels, step by step, until most frames are
    on time. One late frame now and then does not count.
  */
  let before = 0;
  let frames = 0;
  let late = 0;
  function judge(ms: number) {
    if (ms > 900 || options.still || intro < 3) return;
    frames++;
    if (ms > 28) late++;
    if (frames < 50) return;
    if (late > 30 && quality > 0.5) {
      quality = Math.max(0.5, quality * 0.8);
      measure();
    }
    frames = late = 0;
  }

  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    // The first frame can carry a time from before the loop started.
    const dt = THREE.MathUtils.clamp((now - last) / 1000, 0, 0.25);
    last = now;
    const top = scrollY;
    covered = top > cover[0] + 40 && top + innerHeight < cover[1] - 40;
    if (covered) return;
    judge(now - before);
    before = now;
    if (options.still && !dirty && !settling()) return;
    dirty = false;
    tickAll(dt);
    moveCamera(dt);
    if (hoverCheck) {
      hoverCheck = false;
      document.body.style.cursor = pick() ? "pointer" : "";
    }
    if (shadows < 2 && intro > (shadows ? 3.2 : 0.9)) {
      shadows++;
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
    if (process.env.NODE_ENV === "development") Object.assign(window, { townInfo: { ...renderer.info.render, quality, intro, renderer, camera, scene, cam, van, t } });
  }
  // With reduced motion, only draw while something the visitor asked for is happening.
  const settling = () => store.get().stage >= 0 || store.get().waiting > 0 || performance.now() < wake;
  let wake = performance.now() + 1500;
  const stir = () => {
    dirty = true;
    wake = performance.now() + 1200;
  };

  const onVisible = () => {
    cancelAnimationFrame(frame);
    if (!document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  };

  const resize = new ResizeObserver(measure);
  resize.observe(document.body);
  addEventListener("resize", measure);
  addEventListener("scroll", stir, { passive: true });
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("click", onClick);
  document.addEventListener("visibilitychange", onVisible);
  const off = store.subscribe(stir);
  measure();
  paintFilm(-1);
  last = performance.now();
  frame = requestAnimationFrame(loop);

  return {
    dispose() {
      cancelAnimationFrame(frame);
      off();
      resize.disconnect();
      removeEventListener("resize", measure);
      removeEventListener("scroll", stir);
      removeEventListener("pointermove", onMove);
      removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisible);
      document.body.style.cursor = "";
      document.documentElement.style.removeProperty("--sea-now");
      delete document.documentElement.dataset.night;
      store.setDark(false);
      void audio?.close();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
      });
      filmMap.dispose();
      renderer.dispose();
    },
  };
}
