// Cuts a long screenshot into readable columns: node scripts/slice.mjs name [height=1800] [width=900]
import sharp from "sharp";
const [name, h = 1800, w = 900] = process.argv.slice(2);
const src = sharp(`.screenshots/${name}.png`);
const { width, height } = await src.metadata();
const n = Math.ceil(height / h);
const scale = w / width;
const cols = [];
for (let i = 0; i < n; i++) {
  const part = Math.min(h, height - i * h);
  const input = await sharp(`.screenshots/${name}.png`)
    .extract({ left: 0, top: i * h, width, height: part })
    .resize({ width: +w })
    .toBuffer();
  cols.push({ input, left: i * (+w + 14), top: 0 });
}
await sharp({ create: { width: n * (+w + 14), height: Math.ceil(h * scale), channels: 3, background: "#c0c" } })
  .composite(cols)
  .png()
  .toFile(`.screenshots/_${name}.png`);
