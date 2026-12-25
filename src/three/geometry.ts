import {
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Path,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Six plates make up the depth of the mark. World units: the mark is 2 tall. */
export const PLATES = 6;
export const THICKNESS = 0.15;
export const LID = 0.05;
/** Depth of the assembled mark. */
export const DEPTH = PLATES * THICKNESS + LID;
export const SLAB = 0.3;
const UNIT = 48; // SVG units per world unit
const BEVEL = 0.011;
const WALL = 0.05;
/** Top of the aluminum floor inside a plate, measured from the back of the plate. */
export const FLOOR = 0.052;

export type Poly = Vector2[];
export type MarkGeometry = {
  parts: Record<"leg-left" | "leg-right" | "shard-left" | "shard-right", Poly>;
  /** Recess outline of each part, used to place interior details. */
  recess: Poly[];
  plateLeft: BufferGeometry;
  plateRight: BufferGeometry;
  floor: BufferGeometry;
  lidLeft: BufferGeometry;
  lidRight: BufferGeometry;
  /** Left half as one solid block, and as a slab around a single plate, for the glass. */
  glassBlock: BufferGeometry;
  glassSlab: BufferGeometry;
  /** Thin metal trays that show inside the glass. */
  tray: BufferGeometry;
  /** Flat ribbon along the outline of every part. uv.x runs along it, uv.y across. */
  edgesLeft: BufferGeometry;
  edgesRight: BufferGeometry;
};

const cross = (a: Vector2, b: Vector2) => a.x * b.y - a.y * b.x;

/** Moves every edge of a convex, counter-clockwise polygon inward by `d`. */
function inset(poly: Poly, d: number): Poly {
  const n = poly.length;
  const lines = poly.map((p, i) => {
    const dir = poly[(i + 1) % n]!.clone().sub(p).normalize();
    return { o: p.clone().add(new Vector2(-dir.y, dir.x).multiplyScalar(d)), dir };
  });
  return lines.map((l, i) => {
    const prev = lines[(i + n - 1) % n]!;
    const t = cross(l.o.clone().sub(prev.o), l.dir) / cross(prev.dir, l.dir);
    return prev.o.clone().addScaledVector(prev.dir, t);
  });
}

export function insidePoly(poly: Poly, x: number, y: number, margin = 0) {
  return poly.every((p, i) => {
    const q = poly[(i + 1) % poly.length]!;
    const ex = q.x - p.x;
    const ey = q.y - p.y;
    return (ex * (y - p.y) - ey * (x - p.x)) / Math.hypot(ex, ey) >= margin;
  });
}

const extrude = (shape: Shape, depth: number, bevel = BEVEL, segments = 2) =>
  new ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: segments,
  }).translate(0, 0, bevel);

/**
 * Tilts the normals of flat faces outward by a small amount, as a hand-polished surface
 * would be. Without it a flat mirror reflects one color; with it, softboxes sweep across.
 */
function polish(g: BufferGeometry, poly: Poly, depth: number, amount: number) {
  const cx = poly.reduce((a, p) => a + p.x, 0) / poly.length;
  const cy = poly.reduce((a, p) => a + p.y, 0) / poly.length;
  const pos = g.getAttribute("position");
  const nor = g.getAttribute("normal");
  const n = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    n.fromBufferAttribute(nor, i);
    if (Math.abs(n.z) > 0.99) n.add(new Vector3((pos.getX(i) - cx) * amount, (pos.getY(i) - cy) * amount, 0));
    else if (Math.abs(n.z) < 0.01) n.z += (pos.getZ(i) / depth - 0.5) * amount * 0.8;
    n.normalize();
    nor.setXYZ(i, n.x, n.y, n.z);
  }
  return g;
}

const solid = (poly: Poly, depth: number, bevel: number, amount: number) =>
  polish(extrude(new Shape(poly), depth, bevel, 4), poly, depth, amount);

const merge = (list: BufferGeometry[]) => {
  const g = mergeGeometries(list);
  list.forEach((x) => x.dispose());
  return g;
};

const EDGE = 0.026;
function ribbon(poly: Poly) {
  const outer = inset(poly, -EDGE / 2 + 0.012);
  const inner = inset(poly, EDGE / 2 + 0.012);
  const total = poly.reduce((a, p, i) => a + p.distanceTo(poly[(i + 1) % poly.length]!), 0);
  const position: number[] = [];
  const uv: number[] = [];
  let run = 0;
  poly.forEach((p, i) => {
    const j = (i + 1) % poly.length;
    const u0 = run / total;
    run += p.distanceTo(poly[j]!);
    const u1 = run / total;
    const [a, b, d, e] = [outer[i]!, outer[j]!, inner[j]!, inner[i]!];
    for (const [v, x, y] of [
      [a, u0, 0],
      [b, u1, 0],
      [d, u1, 1],
      [a, u0, 0],
      [d, u1, 1],
      [e, u0, 1],
    ] as const) {
      position.push(v.x, v.y, 0);
      uv.push(x, y);
    }
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  return g;
}

let cached: Promise<MarkGeometry> | undefined;

/** Builds the object from the supplied logo file. The result is shared by every scene. */
export const loadMark = () =>
  (cached ??= fetch("/brand/mark-color.svg")
    .then((r) => {
      if (!r.ok) throw new Error(`mark-color.svg: ${r.status}`);
      return r.text();
    })
    .then(build));

function build(svg: string): MarkGeometry {
  const parts = {} as MarkGeometry["parts"];
  for (const path of new SVGLoader().parse(svg).paths) {
    const id = (path.userData as { node: SVGPathElement }).node.id as keyof typeof parts;
    let pts = path.subPaths[0]!.getPoints().map((p) => new Vector2((p.x - 61) / UNIT, (60 - p.y) / UNIT));
    pts = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]!) > 1e-4);
    if (pts[0]!.distanceTo(pts.at(-1)!) < 1e-4) pts.pop();
    const area = pts.reduce((a, p, i) => a + cross(p, pts[(i + 1) % pts.length]!), 0);
    parts[id] = area < 0 ? pts.reverse() : pts;
  }

  const shell = (poly: Poly) => {
    const ring = new Shape(poly);
    ring.holes.push(new Path(inset(poly, WALL)));
    return [extrude(ring, THICKNESS), extrude(new Shape(inset(poly, WALL - 0.012)), FLOOR - 0.004, 0.002)];
  };
  const L = [parts["leg-left"], parts["shard-left"]];
  const R = [parts["leg-right"], parts["shard-right"]];
  const recess = [...L, ...R].map((p) => inset(p, WALL + 0.008));
  return {
    parts,
    recess,
    plateLeft: merge(L.flatMap(shell)),
    plateRight: merge(R.flatMap(shell)),
    floor: merge([...L, ...R].map((p) => new ShapeGeometry(new Shape(inset(p, WALL - 0.004))))).translate(0, 0, FLOOR),
    lidLeft: merge(L.map((p) => extrude(new Shape(p), LID))),
    lidRight: merge(R.map((p) => polish(extrude(new Shape(p), LID), p, LID, 0.3))),
    glassBlock: merge(L.map((p) => solid(p, DEPTH, 0.03, 0.22))),
    glassSlab: merge(L.map((p) => solid(p, SLAB, 0.022, 0.22))),
    tray: merge(L.map((p) => extrude(new Shape(inset(p, WALL + 0.004)), 0.02, 0.004))),
    edgesLeft: merge(L.map(ribbon)),
    edgesRight: merge(R.map(ribbon)),
  };
}

/** Unit shapes shared by all instanced details. */
export const shapes = {
  box: new RoundedBoxGeometry(1, 1, 1, 2, 0.07),
  cylinder: new CylinderGeometry(0.5, 0.5, 1, 20).rotateX(Math.PI / 2),
  pin: new CylinderGeometry(0.42, 0.5, 1, 10).rotateX(Math.PI / 2),
  sphere: new SphereGeometry(0.5, 20, 14),
};

/** A ring with a squared, softly beveled section, axis along z. */
export function ringGeometry(inner: number, outer: number, height: number) {
  const b = Math.min(0.014, height / 4);
  const h = height / 2;
  const profile = [
    [inner, -h + b],
    [inner + b, -h],
    [outer - b, -h],
    [outer, -h + b],
    [outer, h - b],
    [outer - b, h],
    [inner + b, h],
    [inner, h - b],
    [inner, -h + b],
  ].map(([x, y]) => new Vector2(x, y));
  // Separate vertices per face keep the machined edges crisp.
  const g = new LatheGeometry(profile, 72).toNonIndexed();
  g.computeVertexNormals();
  return g.rotateX(Math.PI / 2);
}

export type Cell = { x: number; y: number; w: number; h: number; shear: number; row: number; col: number; leg: number };

/** Grid cells that lean with the legs of the A, so details follow the logo's angle. */
export function legCells(mark: MarkGeometry, cols: number, rowHeight: number): Cell[] {
  const out: Cell[] = [];
  (["leg-left", "leg-right"] as const).forEach((id, leg) => {
    const poly = mark.recess[leg === 0 ? 0 : 2]!;
    const shear = (leg === 0 ? 1 : -1) / 2.4;
    const bottom = Math.min(...poly.map((p) => p.y));
    const top = Math.max(...poly.map((p) => p.y));
    const base = poly.filter((p) => Math.abs(p.y - bottom) < 1e-3).map((p) => p.x);
    const x0 = Math.min(...base);
    const w = (Math.max(...base) - x0) / cols;
    const rows = Math.floor((top - bottom) / rowHeight);
    const h = (top - bottom) / rows;
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < cols; col++) {
        const y = bottom + (row + 0.5) * h;
        const x = x0 + (col + 0.5) * w + (y - bottom) * shear;
        const ok = [-1, 1].every((i) =>
          [-1, 1].every((j) => insidePoly(poly, x + (i * w) / 2 + ((j * h) / 2) * shear, y + (j * h) / 2, -0.004)),
        );
        if (ok) out.push({ x, y, w, h, shear, row, col, leg });
      }
  });
  return out;
}

export function hexPoints(mark: MarkGeometry, step: number, margin: number) {
  const out: [number, number][] = [];
  for (let r = 0, y = -1; y <= 1; r++, y += step * 0.866)
    for (let x = -1.2 + (r % 2 ? step / 2 : 0); x <= 1.2; x += step)
      if (mark.recess.some((p) => insidePoly(p, x, y, margin))) out.push([x, y]);
  return out;
}
