import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Every colour in the town. Change one here and it changes everywhere. */
export const C = {
  sea: "#57b7f2",
  seaNight: "#12235a",
  foam: "#d9f2ff",
  grass: "#7fd05c",
  grassDark: "#57ad3b",
  soil: "#c98a5b",
  sand: "#f7dfae",
  road: "#4b5680",
  kerb: "#f3ecdf",
  line: "#ffffff",
  white: "#fffaf2",
  ink: "#17265a",
  tomato: "#f4492f",
  tomatoDark: "#cf3420",
  sun: "#ffc83a",
  pink: "#ff93b4",
  blue: "#2f6bff",
  sky: "#a9e0ff",
  leaf: "#3f9e4d",
  leafLight: "#8ed14f",
  trunk: "#94603f",
  parcel: "#dfa468",
  tape: "#fff0cf",
  steel: "#c9d3e6",
  glass: "#bfeaff",
} as const;

const unit = {
  cyl: (top: number, bottom: number, h: number, seg: number) => new THREE.CylinderGeometry(top, bottom, h, seg),
  ball: (r: number, detail: number) => new THREE.SphereGeometry(r, detail, Math.round(detail * 0.7)),
};

type Place = { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; sx?: number; sy?: number; sz?: number };

/**
 * Collects simple shapes and bakes them into one mesh, so a whole
 * building costs one draw call.
 */
export class Kit {
  private solid: THREE.BufferGeometry[] = [];
  private lights: THREE.BufferGeometry[] = [];

  add(geometry: THREE.BufferGeometry, color: string, at: Place = {}, glow = false) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute("uv");
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(at.x ?? 0, at.y ?? 0, at.z ?? 0),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(at.rx ?? 0, at.ry ?? 0, at.rz ?? 0)),
        new THREE.Vector3(at.sx ?? 1, at.sy ?? 1, at.sz ?? 1),
      ),
    );
    const c = new THREE.Color(color);
    const n = g.attributes.position.count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(colors, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    (glow ? this.lights : this.solid).push(g);
    return this;
  }

  /** A box standing on y, with soft edges. */
  box(w: number, h: number, d: number, color: string, at: Place = {}, r = 0.1, glow = false) {
    const radius = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
    // Tiny parts get plain boxes. Nobody sees the edge, and it is nine times lighter.
    const shape = radius < 0.055 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, radius);
    return this.add(shape, color, { ...at, y: (at.y ?? 0) + h / 2 }, glow);
  }

  /** A cylinder or cone standing on y. */
  cyl(top: number, bottom: number, h: number, color: string, at: Place = {}, seg = 20, glow = false) {
    return this.add(unit.cyl(top, bottom, h, seg), color, { ...at, y: (at.y ?? 0) + h / 2 }, glow);
  }

  /** A wheel or disc facing z. */
  disc(r: number, depth: number, color: string, at: Place = {}, seg = 24, glow = false) {
    return this.add(unit.cyl(r, r, depth, seg), color, { ...at, rx: Math.PI / 2 }, glow);
  }

  ball(r: number, color: string, at: Place = {}, detail = 16, glow = false) {
    return this.add(unit.ball(r, detail), color, at, glow);
  }

  /** A window or lamp: normal by day, lit at night. */
  lamp(w: number, h: number, d: number, at: Place = {}, color: string = C.glass) {
    return this.box(w, h, d, color, at, 0.05, true);
  }

  bake(mats: Materials) {
    const group = new THREE.Group();
    const make = (parts: THREE.BufferGeometry[], material: THREE.Material) => {
      if (!parts.length) return;
      const mesh = new THREE.Mesh(mergeGeometries(parts), material);
      mesh.castShadow = material === mats.toy;
      mesh.receiveShadow = true;
      parts.forEach((part) => part.dispose());
      group.add(mesh);
    };
    make(this.solid, mats.toy);
    make(this.lights, mats.glow);
    return group;
  }
}

export type Materials = { toy: THREE.MeshLambertMaterial; glow: THREE.MeshLambertMaterial };

export function makeMaterials(): Materials {
  return {
    toy: new THREE.MeshLambertMaterial({ vertexColors: true }),
    glow: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: "#ffb648", emissiveIntensity: 0 }),
  };
}

/** Points along a rounded rectangle, clockwise seen from above, starting at the back left. */
export function roundedLoop(cx: number, cz: number, hx: number, hz: number, r: number, corner = 14) {
  const points: THREE.Vector2[] = [];
  const arc = (x: number, z: number, from: number) => {
    for (let i = 0; i <= corner; i++) {
      const a = from + (i / corner) * (Math.PI / 2);
      points.push(new THREE.Vector2(x + Math.cos(a) * r, z + Math.sin(a) * r));
    }
  };
  arc(cx + hx - r, cz - hz + r, -Math.PI / 2);
  arc(cx + hx - r, cz + hz - r, 0);
  arc(cx - hx + r, cz + hz - r, Math.PI / 2);
  arc(cx - hx + r, cz - hz + r, Math.PI);
  return points;
}

/** A flat band that follows a closed loop: roads, kerbs and foam. */
export function ribbon(loop: THREE.Vector2[], width: number, y: number) {
  const pos: number[] = [];
  const n = loop.length;
  const side = (i: number, s: number) => {
    const before = loop[(i - 1 + n) % n];
    const after = loop[(i + 1) % n];
    const dir = after.clone().sub(before).normalize();
    const p = loop[i % n];
    return [p.x - dir.y * s, y, p.y + dir.x * s];
  };
  for (let i = 0; i < n; i++) {
    const a = side(i, width / 2);
    const b = side(i, -width / 2);
    const c = side((i + 1) % n, width / 2);
    const d = side((i + 1) % n, -width / 2);
    pos.push(...a, ...b, ...c, ...c, ...b, ...d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) {
    for (let i = 0; i < pos.length; i += 9) {
      for (let k = 0; k < 3; k++) [pos[i + 3 + k], pos[i + 6 + k]] = [pos[i + 6 + k], pos[i + 3 + k]];
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
  }
  return g;
}

/** A slab with rounded corners, top at y = 0. */
export function slab(cx: number, cz: number, hx: number, hz: number, r: number, depth: number, bevel: number) {
  const shape = new THREE.Shape(roundedLoop(cx, -cz, hx - bevel, hz - bevel, r));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -depth + bevel, 0);
  return g;
}

/** Letters drawn by hand on a 10 unit tall grid. */
export function letter(which: "A" | "M" | "R") {
  const s = new THREE.Shape();
  const path = (points: number[][], target: THREE.Path = s) => {
    points.forEach(([x, y], i) => (i ? target.lineTo(x, y) : target.moveTo(x, y)));
    target.closePath();
  };
  const hole = new THREE.Path();
  if (which === "A") {
    path([[0, 0], [2.8, 10], [6.4, 10], [9.2, 0], [6, 0], [5.5, 2], [3.7, 2], [3.2, 0]]);
    path([[4.05, 4.3], [4.6, 6.8], [5.15, 4.3]], hole);
    s.holes.push(hole);
  } else if (which === "M") {
    path([[0, 0], [0, 10], [3, 10], [5.2, 5.4], [7.4, 10], [10.4, 10], [10.4, 0], [7.4, 0], [7.4, 4.9], [6.1, 2.2], [4.3, 2.2], [3, 4.9], [3, 0]]);
  } else {
    s.moveTo(0, 0);
    s.lineTo(0, 10);
    s.lineTo(4.8, 10);
    s.bezierCurveTo(9.4, 10, 9.4, 4.7, 6.2, 3.8);
    s.lineTo(8.9, 0);
    s.lineTo(5.4, 0);
    s.lineTo(3.5, 3.1);
    s.lineTo(3, 3.1);
    s.lineTo(3, 0);
    s.closePath();
    hole.moveTo(3, 5.6);
    hole.lineTo(4.4, 5.6);
    hole.bezierCurveTo(5.7, 5.6, 5.7, 7.6, 4.4, 7.6);
    hole.lineTo(3, 7.6);
    hole.closePath();
    s.holes.push(hole);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelSize: 0.35, bevelThickness: 0.4, bevelSegments: 3, curveSegments: 10 });
  g.computeBoundingBox();
  const w = g.boundingBox!.max.x;
  g.translate(-w / 2, 0.35, -1.2);
  g.scale(0.27, 0.27, 0.27);
  return { geometry: g, width: w * 0.27 };
}
