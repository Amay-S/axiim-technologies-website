import {
  type BufferGeometry,
  Color,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  PlaneGeometry,
} from "three";
import {
  FLOOR,
  hexPoints,
  legCells,
  LID,
  type MarkGeometry,
  PLATES,
  ringGeometry,
  shapes,
  THICKNESS,
} from "./geometry";
import { contactShadowMaterial, MaterialSet, palette } from "./materials";

const m4 = new Matrix4();
type Update = (t: number) => void;
type Detail = { objects: (Mesh | Group)[]; update: Update };

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

export function instanced(geometry: BufferGeometry, material: Material, count: number, color?: (i: number) => Color) {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  if (color) for (let i = 0; i < count; i++) mesh.setColorAt(i, color(i));
  return mesh;
}

/** Box centered at x,y standing from z0 to z0+d, leaning with the leg. */
export function place(
  mesh: InstancedMesh,
  i: number,
  x: number,
  y: number,
  z0: number,
  w: number,
  h: number,
  d: number,
  shear = 0,
) {
  m4.set(w, h * shear, 0, x, 0, h, 0, y, 0, 0, d, z0 + d / 2, 0, 0, 0, 1);
  mesh.setMatrixAt(i, m4);
}

const ROOM = THICKNESS - FLOOR;
/** Orange reads on the dark leg, slate on the orange one. */
const accent = (leg: number) => (leg === 0 ? palette.orange : palette.slate);

/* 1. Product engineering: interlocking machined blocks */
function blocks(mark: MarkGeometry, mat: MaterialSet): Detail {
  const cells = legCells(mark, 3, 0.155);
  const used = new Set<string>();
  const list: { x: number; y: number; w: number; h: number; shear: number; leg: number; n: number }[] = [];
  const at = (leg: number, row: number, col: number) =>
    cells.find((c) => c.leg === leg && c.row === row && c.col === col);
  for (const c of cells) {
    const key = `${c.leg}.${c.row}.${c.col}`;
    if (used.has(key)) continue;
    used.add(key);
    // Alternate wide, tall and single blocks so neighbors lock together.
    const wide = (c.row + c.leg) % 3 !== 1 && at(c.leg, c.row, c.col + 1);
    const tall = !wide && at(c.leg, c.row + 1, c.col);
    const other = wide || tall;
    const otherKey = other ? `${other.leg}.${other.row}.${other.col}` : "";
    const joined = other && !used.has(otherKey) ? other : undefined;
    if (joined) used.add(otherKey);
    list.push({
      x: joined ? (c.x + joined.x) / 2 : c.x,
      y: joined ? (c.y + joined.y) / 2 : c.y,
      w: joined && wide ? c.w * 2 : c.w,
      h: joined && !wide ? c.h * 2 : c.h,
      shear: c.shear,
      leg: c.leg,
      n: list.length,
    });
  }
  const mesh = instanced(shapes.box, mat.detail, list.length, (i) =>
    i % 4 === 1 ? accent(list[i]!.leg) : palette.aluminum,
  );
  return {
    objects: [mesh],
    update: (t) => {
      list.forEach((b, i) => {
        const lift = 0.5 + 0.5 * Math.sin(t * 0.9 + b.n * 2.4);
        place(mesh, i, b.x, b.y, FLOOR, b.w - 0.013, b.h - 0.013, ROOM * (0.45 + 0.75 * smooth(lift)), b.shear);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/* 2. Cloud & DevOps: a grid of channels with moving carriers */
function channels(mark: MarkGeometry, mat: MaterialSet): Detail {
  const cells = legCells(mark, 3, 0.2);
  const walls = cells.flatMap((c) => (c.col < 2 ? [c] : []));
  const lanes = [0, 1].flatMap((leg) =>
    [0, 1, 2].map((col) => cells.filter((c) => c.leg === leg && c.col === col)).filter((l) => l.length > 2),
  );
  const wall = instanced(shapes.box, mat.detail, walls.length + cells.length, () => palette.aluminum);
  walls.forEach((c, i) => place(wall, i, c.x + c.w / 2, c.y, FLOOR, 0.03, c.h * 0.72, ROOM * 0.62, c.shear));
  cells.forEach((c, i) => place(wall, walls.length + i, c.x, c.y - c.h * 0.5, FLOOR, c.w * 0.5, 0.012, ROOM * 0.14, 0));
  const per = 3;
  const cars = instanced(shapes.box, mat.detail, lanes.length * per, (i) =>
    accent(lanes[Math.floor(i / per)]![0]!.leg),
  );
  return {
    objects: [wall, cars],
    update: (t) => {
      lanes.forEach((lane, l) => {
        const a = lane[0]!;
        const b = lane.at(-1)!;
        for (let k = 0; k < per; k++) {
          let p = (t * 0.075 * (1 + (l % 3) * 0.22) + k / per + l * 0.17) % 1;
          if (l % 2) p = 1 - p;
          const end = smooth(Math.min(p, 1 - p) * 14);
          place(
            cars,
            l * per + k,
            a.x + (b.x - a.x) * p,
            a.y + (b.y - a.y) * p,
            FLOOR + 0.006,
            a.w * 0.52 * end + 1e-4,
            0.13 * end + 1e-4,
            ROOM * 0.72 * end + 1e-4,
            a.shear,
          );
        }
      });
      cars.instanceMatrix.needsUpdate = true;
    },
  };
}

/* 3. UI/UX & design systems: a modular tile grid */
function tiles(mark: MarkGeometry, mat: MaterialSet): Detail {
  const cells = legCells(mark, 4, 0.108);
  const mesh = instanced(shapes.box, mat.detail, cells.length, (i) => {
    const c = cells[i]!;
    const n = (c.row * 5 + c.col * 3) % 11;
    return n === 0 || n === 3
      ? accent(c.leg)
      : n === 6
        ? palette.slate.clone().lerp(palette.aluminum, 0.55)
        : palette.aluminum;
  });
  return {
    objects: [mesh],
    update: (t) => {
      cells.forEach((c, i) => {
        const wave = Math.sin(t * 1.1 - (c.row * 0.42 + c.col * 0.5));
        const lift = smooth((wave - 0.35) / 0.65);
        const s = 0.016 - lift * 0.004;
        place(mesh, i, c.x, c.y, FLOOR + lift * 0.075, c.w - s, c.h - s, 0.042, c.shear);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/* 4. Data & AI: pins that rise and fall like a surface plot */
function pins(mark: MarkGeometry, mat: MaterialSet): Detail {
  const pts = hexPoints(mark, 0.066, 0.02);
  const mesh = instanced(shapes.pin, mat.detail, pts.length, () => palette.aluminum);
  const col = new Color();
  return {
    objects: [mesh],
    update: (t) => {
      pts.forEach(([x, y], i) => {
        const v = 0.5 + 0.27 * Math.sin(x * 3.1 + t * 0.7) + 0.23 * Math.cos(y * 4.2 - t * 0.55 + x * 1.7);
        const h = 0.03 + 0.2 * v * v;
        place(mesh, i, x, y, FLOOR, 0.046, 0.046, h);
        mesh.setColorAt(
          i,
          col.copy(palette.aluminum).lerp(x < 0 ? palette.orange : palette.slate, smooth((v - 0.5) / 0.4)),
        );
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    },
  };
}

/* 5. Staff augmentation: matching inserts that slot into empty seats */
function seats(mark: MarkGeometry, mat: MaterialSet): Detail {
  const cells = legCells(mark, 2, 0.235);
  const ring = ringGeometry(0.066, 0.092, 0.034);
  const rings = instanced(ring, mat.detail, cells.length, () => palette.aluminum);
  const wells = instanced(shapes.cylinder, mat.detail, cells.length, () => palette.slate);
  const pegs = instanced(shapes.cylinder, mat.detail, cells.length, (i) =>
    i % 3 === 1 ? accent(cells[i]!.leg) : palette.aluminum,
  );
  cells.forEach((c, i) => {
    m4.makeTranslation(c.x, c.y, FLOOR + 0.017);
    rings.setMatrixAt(i, m4);
    place(wells, i, c.x, c.y, FLOOR, 0.135, 0.135, 0.006);
  });
  return {
    objects: [rings, wells, pegs],
    update: (t) => {
      cells.forEach((c, i) => {
        // Most seats are filled. The accent inserts arrive, rest, and lift out in turn.
        const wait = i % 3 === 1 ? 0.5 + 0.5 * Math.sin(t * 0.8 + i * 1.3) : 0;
        const z = smooth((wait - 0.3) / 0.7) * 0.24;
        place(pegs, i, c.x, c.y, FLOOR + 0.008 + z, 0.118, 0.118, 0.075);
      });
      pegs.instanceMatrix.needsUpdate = true;
    },
  };
}

/* 6. Support & maintenance: a slow rotating ring and bearing */
function bearing(mark: MarkGeometry, mat: MaterialSet): Detail {
  const g = new Group();
  g.position.set(0, -0.36, THICKNESS + 0.045);
  const add = (geo: BufferGeometry, material: Material) => {
    const mesh = new Mesh(geo, material);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };
  add(ringGeometry(0.5, 0.6, 0.1), mat.floor);
  add(ringGeometry(0.29, 0.385, 0.1), mat.floor);
  add(ringGeometry(0.385, 0.5, 0.03), mat.left).position.z = -0.03;
  const n = 14;
  const balls = instanced(shapes.sphere, mat.detail, n, (i) => (i % 7 === 0 ? palette.orange : palette.aluminum));
  const notches = instanced(shapes.cylinder, mat.detail, 6, () => palette.slate);
  g.add(balls, notches);
  const cells = legCells(mark, 1, 0.24).filter((c) => Math.hypot(c.x, c.y + 0.36) > 0.68);
  const bolts = instanced(shapes.cylinder, mat.detail, cells.length, () => palette.aluminum);
  cells.forEach((c, i) => place(bolts, i, c.x, c.y, FLOOR, 0.1, 0.1, 0.045));
  return {
    objects: [g, bolts],
    update: (t) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + t * 0.16;
        place(balls, i, Math.cos(a) * 0.4425, Math.sin(a) * 0.4425, -0.045, 0.098, 0.098, 0.098);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + t * 0.32;
        place(notches, i, Math.cos(a) * 0.3375, Math.sin(a) * 0.3375, 0.046, 0.04, 0.04, 0.008);
      }
      balls.instanceMatrix.needsUpdate = notches.instanceMatrix.needsUpdate = true;
    },
  };
}

const builders = [blocks, channels, tiles, pins, seats, bearing];

export class Plate {
  group = new Group();
  left: Mesh;
  right: Mesh;
  inner = new Group();
  private detail?: Detail;

  constructor(
    mark: MarkGeometry,
    public index: number,
    interior = true,
    public materials = new MaterialSet(),
  ) {
    this.left = new Mesh(mark.plateLeft, this.materials.left);
    this.right = new Mesh(mark.plateRight, this.materials.right);
    const floor = new Mesh(mark.floor, this.materials.floor);
    this.inner.add(floor);
    if (interior) {
      this.detail = builders[index]!(mark, this.materials);
      this.inner.add(...this.detail.objects);
    }
    this.group.add(this.left, this.right, this.inner);
    [this.left, this.right, floor].forEach((m) => (m.castShadow = m.receiveShadow = true));
    this.update(index * 3 + 2);
  }
  /** `offset` keeps the plates out of step with each other. */
  update(t: number) {
    this.detail?.update(t);
  }
  dispose() {
    this.materials.dispose();
    this.group.traverse((o) => {
      if (o instanceof InstancedMesh) o.dispose();
    });
  }
}

/** All six plates and the front cover. Plate 1 is at the front. */
export class Mark {
  group = new Group();
  plates: Plate[];
  lid = new Group();
  lidMaterials = new MaterialSet();
  shadow: Mesh;

  /** Leave out the interiors when the mark never opens; they are most of the geometry. */
  constructor(mark: MarkGeometry, interiors = true) {
    this.plates = Array.from({ length: PLATES }, (_, i) => new Plate(mark, i, interiors));
    const l = new Mesh(mark.lidLeft, this.lidMaterials.left);
    const r = new Mesh(mark.lidRight, this.lidMaterials.right);
    [l, r].forEach((m) => (m.castShadow = m.receiveShadow = true));
    this.lid.add(l, r);
    this.shadow = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), contactShadowMaterial());
    this.shadow.position.y = -1.012;
    this.group.add(...this.plates.map((p) => p.group), this.lid, this.shadow);
    this.assemble(0);
  }

  /**
   * gap: space between plates. slide: how far the left and right halves are apart.
   * Both are zero for the finished mark.
   */
  assemble(gap: number, slide = 0) {
    const pitch = THICKNESS + gap;
    const depth = PLATES * THICKNESS + LID;
    this.plates.forEach((p, i) => {
      p.group.position.set(0, 0, ((PLATES - 1) / 2) * pitch - i * pitch - THICKNESS / 2 - LID / 2);
      const s = slide * (1 + i * 0.35);
      p.left.position.set(-s, -s * 0.5, 0);
      p.right.position.set(s, s * 0.5, 0);
      p.inner.visible = gap > 0.004;
    });
    this.lid.position.set(0, 0, this.plates[0]!.group.position.z + THICKNESS + gap);
    this.lid.scale.setScalar(1);
    this.lid.children[0]!.position.set(-slide * 1.4, -slide * 0.7, 0);
    this.lid.children[1]!.position.set(slide * 1.4, slide * 0.7, 0);
    this.shadow.scale.set(3.3, 1, (depth + gap * PLATES) * 2.3);
  }
  tone(dark: number) {
    this.plates.forEach((p) => p.materials.set(dark));
    this.lidMaterials.set(dark);
    (this.shadow.material as Material).opacity = 0.42 + dark * 0.33;
  }
  dispose() {
    this.plates.forEach((p) => p.dispose());
    this.lidMaterials.dispose();
    this.shadow.geometry.dispose();
    (this.shadow.material as Material).dispose();
  }
}
