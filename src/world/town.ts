import * as THREE from "three";
import { C, Kit, letter, ribbon, roundedLoop, slab, type Materials } from "./kit";

/** Road loop: centre, half size and corner radius. The van drives along it. */
export const ROAD = { x: 0, z: 1.2, hx: 11, hz: 5.6, r: 3.2 };

/** A thing that pops up during the intro and hops when it is clicked. */
export type Piece = THREE.Group & { userData: { spring: { y: number; v: number }; hop?: boolean; act?: string } };

export function piece(kit: Kit | null, mats: Materials, x: number, z: number, act?: string): Piece {
  const g = (kit ? kit.bake(mats) : new THREE.Group()) as unknown as Piece;
  g.position.set(x, 0, z);
  g.userData.spring = { y: 0, v: 0 };
  if (act) g.userData.act = act;
  return g;
}

/** A flat sign with a word on it, drawn with the site's own font. */
export function sign(text: string, font: string, bg: string, fg: string, w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = Math.round((512 * h) / w);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = canvas.height * 0.66;
  do ctx.font = `${size}px ${font}`;
  while (ctx.measureText(text).width > canvas.width * 0.88 && (size -= 2) > 10);
  ctx.fillText(text, canvas.width / 2, canvas.height * 0.54);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map }));
}

function ground(mats: Materials) {
  const k = new Kit();
  k.add(slab(0, 0, 18.6, 13.6, 6.4, 1.1, 0.35), C.sand, { y: -0.5 });
  k.add(slab(0, 0, 17.4, 12.5, 5.8, 1.2, 0.35), C.grass);
  const loop = roundedLoop(ROAD.x, ROAD.z, ROAD.hx, ROAD.hz, ROAD.r);
  k.add(ribbon(loop, 3, 0.02), C.kerb);
  k.add(ribbon(loop, 2.2, 0.045), C.road);
  // Dashes
  const path = roadPath();
  for (let i = 0; i < 44; i++) {
    const p = path.getPointAt(i / 44);
    const t = path.getTangentAt(i / 44);
    k.add(new THREE.BoxGeometry(0.62, 0.01, 0.12), C.line, { x: p.x, y: 0.056, z: p.z, ry: -Math.atan2(t.z, t.x) });
  }
  // Yards and paths
  const pad = (x: number, z: number, hx: number, hz: number, color: string) =>
    k.add(slab(x, z, hx, hz, 0.7, 0.1, 0.02), color, { y: 0.055 });
  pad(-10, -8, 4, 3.1, C.kerb);
  pad(0.2, -8, 4.7, 3.1, "#8d97b8");
  pad(10.6, -7.6, 5, 2.7, C.kerb);
  pad(0.3, 2.4, 7.2, 2.7, "#f9e6bd");
  // Zebra crossing in front of the letters
  for (let i = 0; i < 5; i++) k.add(new THREE.BoxGeometry(0.3, 0.012, 1.9), C.line, { x: -1 + i * 0.6, y: 0.058, z: ROAD.z + ROAD.hz });
  const g = k.bake(mats);
  g.children.forEach((c) => (c.castShadow = false));
  return g;
}

export function roadPath() {
  const loop = roundedLoop(ROAD.x, ROAD.z, ROAD.hx, ROAD.hz, ROAD.r, 6).map((p) => new THREE.Vector3(p.x, 0, p.y));
  // Add points on the straights so the curve does not overshoot, and start at the depot.
  const dense: THREE.Vector3[] = [];
  loop.forEach((p, i) => {
    dense.push(p);
    const q = loop[(i + 1) % loop.length];
    const n = Math.floor(p.distanceTo(q) / 1.6);
    for (let s = 1; s < n; s++) dense.push(p.clone().lerp(q, s / n));
  });
  let first = 0;
  dense.forEach((p, i) => {
    if (p.distanceTo(new THREE.Vector3(-7, 0, ROAD.z - ROAD.hz)) < dense[first].distanceTo(new THREE.Vector3(-7, 0, ROAD.z - ROAD.hz))) first = i;
  });
  return new THREE.CatmullRomCurve3([...dense.slice(first), ...dense.slice(0, first)], true, "centripetal");
}

function depot(mats: Materials, font: string) {
  const k = new Kit();
  k.box(6.6, 2.7, 3.6, C.tomato, { y: 0.05 }, 0.14);
  k.box(6.9, 0.3, 3.9, C.white, { y: 2.65 }, 0.1);
  // Saw tooth roof
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(2.1, 0), new THREE.Vector2(2.1, 1.15)]);
    k.add(new THREE.ExtrudeGeometry(s, { depth: 3.4, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), C.tomatoDark, { x: -3.2 + i * 2.15, y: 2.95, z: -1.7 });
    k.lamp(0.08, 0.7, 2.9, { x: -3.2 + i * 2.15 + 2.18, y: 3.1 });
  }
  // Doors
  k.box(1.9, 1.9, 0.2, C.ink, { x: 1.6, y: 0.05, z: 1.76 }, 0.05);
  for (let i = 0; i < 4; i++) k.box(1.7, 0.36, 0.1, "#5a6db2", { x: 1.6, y: 0.75 + i * 0.4 - 0.4, z: 1.86 }, 0.05);
  k.lamp(0.8, 0.8, 0.12, { x: -2.5, y: 1.2, z: 1.78 });
  k.lamp(0.8, 0.8, 0.12, { x: -1.4, y: 1.2, z: 1.78 });
  // Loading belt
  k.box(3, 0.4, 0.9, C.steel, { x: -1.5, y: 0.1, z: 2.7 }, 0.08);
  k.box(2.9, 0.06, 0.74, C.ink, { x: -1.5, y: 0.48, z: 2.7 }, 0.03);
  // Chimney
  k.cyl(0.26, 0.34, 2, C.white, { x: -2.8, y: 2.9, z: -1.1 });
  k.cyl(0.3, 0.3, 0.3, C.tomato, { x: -2.8, y: 4.4, z: -1.1 });
  const g = piece(k, mats, -10, -8.6);
  const s = sign("OrderFlow", font, C.white, C.tomatoDark, 3.4, 0.72);
  s.position.set(-0.4, 2.36, 1.9);
  const back = new Kit().box(3.6, 0.9, 0.14, C.white, { x: -0.4, y: 1.91, z: 1.81 }).bake(mats);
  g.add(back, s);
  return g;
}

/** The striped arm that closes when RabbitMQ is stopped. */
function barrier(mats: Materials) {
  const g = piece(new Kit().box(0.44, 1.1, 0.44, C.ink, {}, 0.08).box(0.8, 0.12, 0.8, C.steel, {}, 0.05), mats, -4.7, -5.9);
  const arm = new Kit();
  for (let i = 0; i < 6; i++) arm.box(0.5, 0.2, 0.14, i % 2 ? C.white : C.tomato, { x: 0.3 + i * 0.49, y: -0.1 }, 0.04);
  arm.ball(0.17, C.sun, { x: 0, y: 0.05 }, 10, true);
  const pivot = arm.bake(mats);
  pivot.position.set(0, 0.98, 0.3);
  pivot.rotation.y = -Math.PI / 2;
  g.add(pivot);
  return { g, pivot };
}

function cinema(mats: Materials, font: string) {
  const k = new Kit();
  k.box(8.4, 4.9, 0.5, C.ink, { y: 1.2 }, 0.16);
  k.box(0.4, 1.5, 0.4, C.steel, { x: -2.8 }).box(0.4, 1.5, 0.4, C.steel, { x: 2.8 });
  k.box(0.3, 3.6, 0.3, C.steel, { x: -2.8, z: -1.1, rx: 0.4 }).box(0.3, 3.6, 0.3, C.steel, { x: 2.8, z: -1.1, rx: 0.4 });
  // Bulbs around the frame
  for (let i = 0; i < 15; i++) {
    k.ball(0.1, C.sun, { x: -3.99 + i * 0.57, y: 6.13, z: 0.2 }, 8, true);
  }
  // Popcorn stand
  k.box(1.3, 1.1, 0.9, C.sun, { x: 5.2, z: 1.2 }).box(1.5, 0.2, 1.1, C.tomato, { x: 5.2, y: 1.75, z: 1.2 });
  k.box(0.08, 0.8, 0.08, C.white, { x: 4.6, y: 1, z: 1.55 }, 0.02).box(0.08, 0.8, 0.08, C.white, { x: 5.8, y: 1, z: 1.55 }, 0.02);
  for (let i = 0; i < 9; i++) k.ball(0.17, C.tape, { x: 4.85 + (i % 3) * 0.33, y: 1.16 + (i % 2) * 0.1, z: 1 + Math.floor(i / 3) * 0.22 }, 8);
  const g = piece(k, mats, 0.2, -10.4);
  const s = sign("Vertex", font, C.sun, C.ink, 2.8, 0.8);
  s.position.set(0, 6.62, 0.14);
  g.add(new Kit().box(3, 1, 0.24, C.sun, { y: 6.12 }).bake(mats), s);
  // Parked cars watching the film
  const cars: Piece[] = [
    [C.blue, -2.6],
    [C.pink, 0.1],
    [C.white, 2.8],
  ].map(([color, x]) => {
    const c = new Kit();
    c.box(1.25, 0.46, 2, color as string, { y: 0.2 }, 0.2).box(1.05, 0.46, 1.05, color as string, { y: 0.58, z: 0.1 }, 0.2);
    c.box(0.9, 0.3, 1.09, C.ink, { y: 0.64, z: 0.1 }, 0.08);
    for (const wx of [-0.6, 0.6]) for (const wz of [-0.6, 0.6]) c.cyl(0.24, 0.24, 0.18, C.ink, { x: wx, y: 0.15, z: wz, rz: Math.PI / 2 }, 14);
    c.lamp(0.24, 0.12, 0.06, { x: -0.36, y: 0.42, z: 1 }, C.tomato).lamp(0.24, 0.12, 0.06, { x: 0.36, y: 0.42, z: 1 }, C.tomato);
    const car = piece(c, mats, 0.2 + (x as number), -6.9, "hop");
    car.position.y = 0.06;
    return car;
  });
  return { g, cars };
}

const AWNINGS = [C.tomato, C.sun, C.blue, C.pink, C.leaf];

/** Five market stalls, one for each API rule. The shutters open by role. */
function market(mats: Materials, font: string) {
  const k = new Kit();
  const W = 1.76;
  const shutters: THREE.Object3D[] = [];
  const g0 = new THREE.Group();
  AWNINGS.forEach((color, i) => {
    const x = (i - 2) * W;
    k.box(W, 2.5, 0.2, C.white, { x, z: -0.9 }, 0.04);
    k.box(0.14, 2.3, 1.6, C.white, { x: x - W / 2 + 0.02, z: -0.1 }, 0.04);
    if (i === 4) k.box(0.14, 2.3, 1.6, C.white, { x: x + W / 2 - 0.02, z: -0.1 }, 0.04);
    k.box(W - 0.16, 0.86, 0.7, color, { x, z: 0.32 }, 0.06);
    k.box(W - 0.06, 0.1, 0.86, C.trunk, { x, y: 0.84, z: 0.34 }, 0.04);
    k.lamp(1.2, 1.1, 0.05, { x, y: 1, z: -0.78 }, "#ffe6b0");
    // Books on the counter
    for (let b = 0; b < 4; b++) {
      k.box(0.13, 0.34 + (b % 2) * 0.08, 0.3, [C.tomato, C.blue, C.sun, C.leaf][(b + i) % 4], { x: x - 0.32 + b * 0.17, y: 0.94, z: 0.24 }, 0.02);
    }
    // Striped awning
    for (let s = 0; s < 5; s++) {
      k.box(W / 5, 0.09, 1.5, s % 2 ? C.white : color, { x: x - W / 2 + W / 10 + (s * W) / 5, y: 2.2, z: 0.52, rx: 0.36 }, 0.03);
      k.cyl(W / 10, W / 10, 0.09, s % 2 ? C.white : color, { x: x - W / 2 + W / 10 + (s * W) / 5, y: 1.9, z: 1.2, rx: Math.PI / 2 }, 12);
    }
    const sh = new Kit();
    for (let r = 0; r < 5; r++) sh.box(W - 0.2, 0.23, 0.08, r % 2 ? "#b8c4dc" : C.steel, { y: r * 0.235 }, 0.03);
    const shutter = sh.bake(mats);
    shutter.position.set(x, 0.94, 0.6);
    shutters.push(shutter);
    g0.add(shutter);
  });
  k.box(W * 5 + 0.3, 0.3, 2, C.ink, { y: 2.5, z: -0.2 }, 0.1);
  k.box(4.2, 1.15, 0.24, C.blue, { y: 2.8, z: 0.4 }, 0.1);
  const g = piece(k, mats, 10.6, -8.4);
  const s = sign("Byway", font, C.blue, C.white, 3.4, 0.86);
  s.position.set(0, 3.37, 0.54);
  g.add(s, g0);
  return { g, shutters };
}

/** A small pop-up tick over each delivery stop. */
function tick(mats: Materials, color: string, x: number, y: number, z: number) {
  const t = new Kit();
  t.disc(0.62, 0.2, color, {}, 28);
  t.box(0.17, 0.42, 0.12, C.white, { x: -0.2, y: -0.26, z: 0.1, rz: 0.78 }, 0.05);
  t.box(0.17, 0.74, 0.12, C.white, { x: 0.12, y: -0.32, z: 0.1, rz: -0.62 }, 0.05);
  const g = t.bake(mats);
  g.position.set(x, y, z);
  g.scale.setScalar(0.0001);
  g.visible = false;
  return g;
}

function stops(mats: Materials) {
  const stock = new Kit();
  stock.box(2.4, 2, 3, C.blue, { y: 0 }, 0.14).box(2.7, 0.3, 3.3, C.white, { y: 1.95 }, 0.1);
  stock.box(0.14, 1.3, 1.9, C.ink, { x: -1.2 }, 0.04);
  for (let i = 0; i < 3; i++) stock.box(0.5, 0.42, 0.5, C.parcel, { x: -1.32, y: i === 2 ? 0.42 : 0, z: i === 2 ? 0 : i * 0.6 - 0.3 }, 0.05);
  stock.lamp(0.1, 0.4, 0.5, { x: -1.22, y: 1.5, z: 0 });

  const post = new Kit();
  post.box(1.5, 0.24, 1.2, C.steel, {}, 0.08).box(0.4, 0.9, 0.4, C.ink, { y: 0.2 }, 0.06);
  post.box(1.5, 0.9, 1.05, C.tomato, { y: 1 }, 0.1).cyl(0.52, 0.52, 1.5, C.tomato, { x: 0, y: 1.13, rz: Math.PI / 2 }, 28);
  post.box(0.8, 0.12, 0.06, C.ink, { y: 1.75, z: -0.54 }, 0.02).box(0.08, 0.7, 0.12, C.sun, { x: 0.8, y: 1.6 }, 0.03).box(0.08, 0.3, 0.42, C.sun, { x: 0.8, y: 2.1, z: -0.16 }, 0.03);

  return {
    stock: piece(stock, mats, 14.6, 1.2, "hop"),
    post: piece(post, mats, 6.6, 9.1, "hop"),
    home: house(mats, C.pink, C.ink, -6.4, 9.9, Math.PI),
    ticks: [
      tick(mats, C.blue, 14.4, 3.5, 1.4),
      tick(mats, C.tomato, 6.6, 3.5, 9.2),
      tick(mats, C.leaf, -6.4, 5, 9.8),
    ],
  };
}

function house(mats: Materials, wall: string, roof: string, x: number, z: number, ry = 0) {
  const k = new Kit();
  k.box(2.6, 1.8, 2.2, wall, {}, 0.12);
  const s = new THREE.Shape([new THREE.Vector2(-1.55, 0), new THREE.Vector2(1.55, 0), new THREE.Vector2(0, 1.45)]);
  k.add(new THREE.ExtrudeGeometry(s, { depth: 2.5, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 3 }), roof, { y: 1.8, z: -1.25 });
  k.box(0.4, 1.1, 0.4, C.white, { x: 0.8, y: 2.2, z: -0.5 }, 0.06);
  for (const side of [1, -1]) {
    k.box(0.62, 1.1, 0.12, C.white, { x: -0.6 * side, z: 1.08 * side }, 0.05).box(0.48, 0.98, 0.14, roof, { x: -0.6 * side, z: 1.1 * side }, 0.05);
    k.lamp(0.66, 0.6, 0.12, { x: 0.55 * side, y: 0.75, z: 1.08 * side });
  }
  k.lamp(0.1, 0.6, 0.7, { x: 1.28, y: 0.75 }).lamp(0.1, 0.6, 0.7, { x: -1.28, y: 0.75 });
  const g = piece(k, mats, x, z, "hop");
  g.rotation.y = ry;
  return g;
}

function windmill(mats: Materials) {
  const k = new Kit();
  k.cyl(0.72, 1.15, 3.8, C.white, {}, 24).cyl(0.02, 0.98, 1.1, C.blue, { y: 3.75 }, 24);
  k.box(0.6, 1, 0.2, C.blue, { z: 1.02 }, 0.06).lamp(0.4, 0.4, 0.16, { y: 2.2, z: 0.88 });
  const g = piece(k, mats, -14.4, 2.2, "hop");
  const b = new Kit().disc(0.24, 0.3, C.tomato);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    b.box(0.12, 2.3, 0.08, C.trunk, { x: -Math.sin(a) * 1.2, y: Math.cos(a) * 1.2 - 1.15, rz: a }, 0.02);
    const px = 0.27;
    b.box(0.5, 1.7, 0.05, C.white, { x: -Math.sin(a) * 1.4 + Math.cos(a) * px, y: Math.cos(a) * 1.4 + Math.sin(a) * px - 0.85, rz: a }, 0.02);
  }
  const blades = b.bake(mats);
  blades.position.set(0, 3.7, 1.15);
  g.add(blades);
  g.rotation.y = 0.35;
  return { g, blades };
}

/** The robot stands for the AI agents. Its head and eyes follow the pointer. */
function robot(mats: Materials) {
  const g = piece(new Kit().box(0.5, 0.5, 0.66, C.ink, { x: -0.36 }, 0.14).box(0.5, 0.5, 0.66, C.ink, { x: 0.36 }, 0.14), mats, 5.5, 2.7, "robot");
  const body = new Kit()
    .box(1.6, 1.35, 1.1, C.sun, { y: 0.45 }, 0.32)
    .box(0.8, 0.5, 0.1, C.white, { y: 0.85, z: 0.52 }, 0.05)
    .cyl(0.24, 0.3, 0.3, C.ink, { y: 1.72 })
    .bake(mats);
  body.add(new Kit().ball(0.09, C.tomato, { x: -0.2, y: 1.1, z: 0.58 }, 10, true).ball(0.09, C.leafLight, { x: 0.05, y: 1.1, z: 0.58 }, 10, true).bake(mats));
  const head = new Kit()
    .box(2, 1.4, 1.3, C.sun, {}, 0.42)
    .box(1.62, 0.98, 0.2, C.ink, { y: 0.2, z: 0.6 }, 0.28)
    .cyl(0.05, 0.05, 0.5, C.ink, { y: 1.35 }, 8)
    .ball(0.17, C.tomato, { y: 1.9 }, 12, true)
    .disc(0.3, 0.2, C.tomato, { x: 0, y: 0 }, 4)
    .bake(mats);
  head.position.y = 1.96;
  for (const s of [-1, 1]) {
    const ear = new Kit().cyl(0.27, 0.27, 0.2, C.tomato, { rz: Math.PI / 2, y: -0.1 }).bake(mats);
    ear.position.set(s * 1.04, 0.7, 0);
    head.add(ear);
  }
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#8ff0ff" });
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.16, 4, 12), eyeMat);
    eye.position.set(s * 0.33, 0, 0);
    eyes.add(eye);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 14, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.y = -0.16;
  eyes.add(smile);
  eyes.position.set(0, 0.76, 0.72);
  head.add(eyes);
  const arm = (s: number) => {
    const a = new Kit().add(new THREE.CapsuleGeometry(0.17, 0.62, 4, 12), C.ink, { y: -0.4 }).ball(0.25, C.tomato, { y: -0.86 }).bake(mats);
    a.position.set(s * 0.95, 1.55, 0);
    a.rotation.z = s * 0.25;
    return a;
  };
  const left = arm(-1);
  const right = arm(1);
  body.add(left, right);
  g.add(body, head);
  g.rotation.y = 0.12;
  g.scale.setScalar(1.12);
  return { g, body, head, eyes, right, left };
}

function van(mats: Materials) {
  const k = new Kit();
  k.box(2.1, 1.25, 1.34, C.white, { x: -0.4, y: 0.32 }, 0.2);
  k.box(1.05, 0.8, 1.3, C.tomato, { x: 1, y: 0.32 }, 0.2).box(0.82, 0.62, 1.2, C.tomato, { x: 0.8, y: 0.9 }, 0.18);
  k.box(0.62, 0.42, 1.24, C.ink, { x: 0.92, y: 0.98 }, 0.08);
  k.box(1.5, 0.34, 1.38, C.tomato, { x: -0.5, y: 0.62 }, 0.04);
  k.box(3, 0.16, 1.2, C.ink, { x: 0.1, y: 0.24 }, 0.05);
  for (const z of [-0.42, 0.42]) k.lamp(0.08, 0.2, 0.26, { x: 1.52, y: 0.6, z }, "#fff3c4");
  const g = piece(k, mats, 0, 0, "van");
  const wheels: THREE.Object3D[] = [];
  for (const x of [-0.95, 0.95])
    for (const z of [-0.66, 0.66]) {
      const w = new Kit().disc(0.34, 0.24, C.ink, {}, 18).disc(0.16, 0.27, C.white, {}, 6).bake(mats);
      w.position.set(x, 0.34, z);
      wheels.push(w);
      g.add(w);
    }
  const load = parcel(mats);
  load.position.set(-0.4, 1.57, 0);
  load.visible = false;
  g.add(load);
  return { g, wheels, load };
}

export function parcel(mats: Materials) {
  return new Kit().box(0.74, 0.6, 0.66, C.parcel, {}, 0.06).box(0.16, 0.615, 0.675, C.tape, {}, 0.05).bake(mats);
}

function treeSet(mats: Materials) {
  const round = (a: string, b: string) =>
    new Kit().cyl(0.14, 0.2, 0.9, C.trunk, {}, 10).ball(0.86, a, { y: 1.5 }, 14).ball(0.58, b, { x: 0.48, y: 1.24, z: 0.26 }, 12).ball(0.52, a, { x: -0.46, y: 1.28, z: 0.2 }, 12);
  const pine = () =>
    new Kit().cyl(0.14, 0.18, 0.6, C.trunk, {}, 10).cyl(0.3, 1, 1.1, C.leaf, { y: 0.5 }, 18).cyl(0.16, 0.78, 1, C.leaf, { y: 1.2 }, 18).cyl(0.02, 0.54, 1, C.leaf, { y: 1.86 }, 18);
  const kinds = [round(C.leafLight, "#79c23c"), pine(), round(C.pink, "#ffb3ca")].map((k) => k.bake(mats));
  // kind, x, z, size
  const spots: [number, number, number, number][] = [
    [1, -15.6, -4.6, 1.15], [0, -14.4, -2.6, 0.9], [1, -5.6, -10.6, 1.2], [0, -5.4, -8.6, 0.8],
    [1, 5.7, -10.9, 1.1], [2, -13, 6.6, 1.15], [1, -14.8, 5.4, 0.95], [0, -10.6, 9.4, 1.05],
    [2, -3.2, 10.2, 0.9], [0, 1.2, 10.5, 1.1], [1, 2.9, 9.7, 0.85], [2, 10.2, 9.6, 1.1],
    [0, 12.8, 7.6, 1.15], [1, 14.6, 5.4, 1], [0, 14.6, -3.2, 0.95], [2, 16, -1.6, 0.8],
    [2, -7.4, 0.4, 0.9], [0, -7.8, 3.6, 0.8], [0, 8, -0.8, 0.72], [1, 7.9, 4.5, 0.68],
  ];
  return spots.map(([kind, x, z, size], i) => {
    const t = piece(null, mats, x, z, "hop");
    t.add(...kinds[kind].clone().children);
    t.scale.setScalar(size);
    t.rotation.y = i * 1.7;
    return t;
  });
}

function balloon(mats: Materials) {
  const k = new Kit();
  const colors = [C.tomato, C.white, C.sun, C.white];
  for (let i = 0; i < 12; i++) {
    k.add(new THREE.SphereGeometry(1.7, 5, 18, (i * Math.PI) / 6, Math.PI / 6, 0, Math.PI * 0.82), colors[i % 4], { y: 0.3, sy: 1.12 });
  }
  k.cyl(0.62, 0.5, 0.24, C.ink, { y: -1.45 }, 16);
  k.box(0.9, 0.66, 0.9, C.trunk, { y: -2.9 }, 0.12).box(1, 0.14, 1, C.parcel, { y: -2.3 }, 0.05);
  for (const x of [-0.38, 0.38]) for (const z of [-0.38, 0.38]) k.box(0.04, 0.95, 0.04, C.ink, { x, y: -2.3, z }, 0.01);
  const g = piece(k, mats, -14, -3, "hop");
  g.position.y = 9.5;
  return g;
}

function boat(mats: Materials) {
  const k = new Kit();
  k.box(2, 0.5, 0.9, C.tomato, { y: -0.1 }, 0.24).box(1.7, 0.16, 0.7, C.white, { y: 0.32 }, 0.06).cyl(0.05, 0.05, 2.4, C.trunk, { y: 0.3 }, 8);
  const sail = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.05, 0), new THREE.Vector2(0, 1.9)]);
  const jib = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-0.7, 0), new THREE.Vector2(0, 1.4)]);
  k.add(new THREE.ExtrudeGeometry(sail, { depth: 0.04, bevelEnabled: false }), C.white, { x: 0.1, y: 0.65 });
  k.add(new THREE.ExtrudeGeometry(jib, { depth: 0.04, bevelEnabled: false }), C.sun, { x: -0.1, y: 0.65 });
  return piece(k, mats, 0, 0, "hop");
}

function cloud(mats: Materials, scale: number) {
  const g = new Kit()
    .ball(1, "#ffffff", { sy: 0.8 }, 14).ball(0.76, "#ffffff", { x: 1.05, y: -0.12, sy: 0.8 }, 12)
    .ball(0.7, "#ffffff", { x: -1, y: -0.14, sy: 0.8 }, 12).ball(0.7, "#ffffff", { x: 0.4, y: 0.36, z: 0.3 }, 12)
    .bake(mats);
  g.scale.setScalar(scale);
  return g;
}

function lamps(mats: Materials) {
  const k = new Kit();
  for (const [x, z] of [[-8.6, -2.2], [8.8, -2.2], [8.8, 8.8], [-9.2, 8.8], [0.2, -2.4]]) {
    k.cyl(0.07, 0.1, 2.1, C.ink, { x, z }, 8).ball(0.26, C.tape, { x, y: 2.25, z }, 12, true);
  }
  return piece(k, mats, 0, 0);
}

export function buildTown(mats: Materials, font: string) {
  const root = new THREE.Group();
  const land = ground(mats);
  const colors = [C.tomato, C.white, C.blue];
  let x = -6.1;
  const letters = (["A", "M", "R"] as const).map((name, i) => {
    const { geometry, width } = letter(name);
    const l = piece(new Kit().add(geometry, colors[i]), mats, x + width / 2, 2.4, "hop");
    x += width + 0.28;
    return l;
  });
  const bar = barrier(mats);
  const film = cinema(mats, font);
  const stalls = market(mats, font);
  const stop = stops(mats);
  const mill = windmill(mats);
  const bot = robot(mats);
  const truck = van(mats);
  const trees = treeSet(mats);
  const air = balloon(mats);
  const sail = boat(mats);
  const clouds = [cloud(mats, 1.25), cloud(mats, 0.9), cloud(mats, 1.05)];
  const depotPiece = depot(mats, font);
  const queue = Array.from({ length: 6 }, (_, i) => {
    const p = parcel(mats);
    p.position.set(-12.4 + (i % 3) * 0.92, 0.54 + Math.floor(i / 3) * 0.62, -5.9);
    p.visible = false;
    return p;
  });
  const extra = [house(mats, C.white, C.tomato, -11.6, 11 - 3.4, 2.4), lamps(mats)];
  // Order of appearance in the intro
  const pieces: Piece[] = [
    ...letters, bot.g, depotPiece, film.g, stalls.g, stop.stock, stop.post, stop.home, mill.g,
    bar.g, ...film.cars, ...extra, truck.g, ...trees,
  ];
  root.add(land, ...pieces, ...stop.ticks, ...queue);
  return { root, land, letters, bar, depot: depotPiece, film, stalls, stop, mill, bot, truck, trees, air, sail, clouds, queue, pieces };
}

export type Town = ReturnType<typeof buildTown>;
