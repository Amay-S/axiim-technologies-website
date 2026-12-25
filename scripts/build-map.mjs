// Regenerates src/three/map-data.json: a dot grid of North America plus the office positions.
import { readFileSync, writeFileSync } from "node:fs";
import { geoAlbers, geoContains } from "d3-geo";
import { feature } from "topojson-client";

const world = JSON.parse(readFileSync("node_modules/world-atlas/land-50m.json", "utf8"));
const land = feature(world, world.objects.land);
const projection = geoAlbers().rotate([97, 0]).center([0, 43]).parallels([30, 55]).scale(3.1).translate([0, 0]);
const dots = [];
const step = 0.066;
for (let r = 0, y = -1.08; y <= 1.08; r++, y += step * 0.866)
  for (let x = -1.72 + (r % 2 ? step / 2 : 0); x <= 1.72; x += step) {
    const ll = projection.invert([x, y]);
    if (ll && geoContains(land, ll)) dots.push([+x.toFixed(3), +(-y).toFixed(3)]);
  }
const offices = Object.fromEntries(
  Object.entries({ Toronto: [-79.38, 43.65], Vancouver: [-123.12, 49.28], Phoenix: [-112.07, 33.45] }).map(([k, v]) => {
    const [x, y] = projection(v);
    return [k, [+x.toFixed(3), +(-y).toFixed(3)]];
  }),
);
writeFileSync("src/three/map-data.json", JSON.stringify({ dots, offices }));
console.log(dots.length, offices);
