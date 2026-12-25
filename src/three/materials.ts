import {
  CanvasTexture,
  Color,
  type Material,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  type Texture,
} from "three";

const c = (hex: string) => new Color(hex);

export const palette = {
  ink: c("#0f2033"),
  ceramic: c("#e9ecee"),
  orange: c("#f05a00"),
  aluminum: c("#ccd3d9"),
  slate: c("#46566a"),
  dimLight: c("#d9dee3"),
  dimDark: c("#34475b"),
};

let brushed: Texture | undefined;
/** Fine parallel lines, used as roughness and bump so the aluminum looks brushed. */
function brushedTexture() {
  if (brushed) return brushed;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#9a9a9a";
  ctx.fillRect(0, 0, size, size);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) {
    const v = Math.floor(110 + rnd() * 110);
    ctx.fillStyle = `rgba(${v},${v},${v},.35)`;
    ctx.fillRect(rnd() * size - 60, rnd() * size, 60 + rnd() * 200, 1);
  }
  brushed = new CanvasTexture(canvas);
  brushed.wrapS = brushed.wrapT = RepeatWrapping;
  brushed.repeat.set(1.5, 1.5);
  return brushed;
}

/** One set per plate, so each plate can be dimmed on its own. */
export class MaterialSet {
  left = new MeshPhysicalMaterial({ color: palette.ink, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  right = new MeshStandardMaterial({ color: palette.orange, metalness: 0.72, roughness: 0.42 });
  floor = new MeshStandardMaterial({
    color: palette.aluminum,
    metalness: 0.9,
    roughness: 0.6,
    roughnessMap: brushedTexture(),
    bumpMap: brushedTexture(),
    bumpScale: 0.4,
  });
  /** White base: instanced details carry their own colors. */
  detail = new MeshStandardMaterial({ color: "#ffffff", metalness: 0.5, roughness: 0.34 });
  private key = "";

  /** dark: 0 in light surroundings, 1 on dark. dim: 0 full color, 1 pale and unfinished. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- the glass set uses the third value
  set(dark: number, dim = 0, glow = 0) {
    const key = `${dark.toFixed(3)}|${dim.toFixed(3)}`;
    if (key === this.key) return;
    this.key = key;
    const quiet = palette.dimLight.clone().lerp(palette.dimDark, dark);
    const d = dim * 0.98;
    this.left.color.copy(palette.ink).lerp(palette.ceramic, dark).lerp(quiet, d);
    this.right.color.copy(palette.orange).lerp(quiet, d);
    this.right.metalness = 0.72 * (1 - d);
    this.floor.color.copy(palette.aluminum).lerp(quiet, d);
    this.floor.metalness = 0.9 * (1 - d * 0.7);
    this.detail.color.set("#ffffff").lerp(quiet, d);
  }
  get all(): Material[] {
    return [this.left, this.right, this.floor, this.detail];
  }
  dispose() {
    this.all.forEach((m) => m.dispose());
  }
}

let shadowTexture: Texture | undefined;
/** Soft contact shadow: a blurred footprint drawn once, so it costs almost nothing per frame. */
export function contactShadowMaterial() {
  if (!shadowTexture) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(256, 256);
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const u = Math.max(0, Math.abs(x / 127.5 - 1) - 0.3) / 0.7;
        const v = Math.max(0, Math.abs(y / 127.5 - 1) - 0.12) / 0.88;
        const d = Math.min(1, Math.hypot(u, v));
        img.data[(y * 256 + x) * 4 + 3] = 255 * Math.pow(1 - d, 2.4);
      }
    ctx.putImageData(img, 0, 0);
    shadowTexture = new CanvasTexture(canvas);
  }
  return new MeshBasicMaterial({
    map: shadowTexture,
    color: "#0a1420",
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}
