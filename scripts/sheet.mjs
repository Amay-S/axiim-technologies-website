// Tiles screenshots side by side: node scripts/sheet.mjs out.png height name name...
import sharp from "sharp";
const [out, h, ...names] = process.argv.slice(2);
const imgs = await Promise.all(
  names.map(async (n) => {
    const { data, info } = await sharp(`.screenshots/${n}.png`)
      .resize({ height: Number(h), width: 1000, fit: "inside" })
      .toBuffer({ resolveWithObject: true });
    return { data, w: info.width, h: info.height };
  }),
);
let x = 0;
const composite = imgs.map((i) => ({ input: i.data, left: (x += i.w + 12) - i.w - 12, top: 0 }));
await sharp({ create: { width: x, height: Math.max(...imgs.map((i) => i.h)), channels: 3, background: "#888" } })
  .composite(composite)
  .png()
  .toFile(`.screenshots/${out}`);
