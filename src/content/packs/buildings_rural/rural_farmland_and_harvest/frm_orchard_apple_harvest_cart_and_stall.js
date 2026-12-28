/**
 * @file src/content/packs/buildings_rural/rural_farmland_and_harvest/frm_orchard_apple_harvest_cart_and_stall.js
 * Pastoral Farmland Landmark 4/4: `frm_orchard_apple_harvest_cart_and_stall`
 * (Orchard Apple Harvest Cart & Cider Stall / 果园苹果丰收篷车与苹果酒摊)
 *
 * Spoked-wheel timber orchard harvest wagon beside a rustic cider tasting stall
 * (~4.4m x 2.8m x 2.6m tall) sculpted at 0.03125m micro-voxel precision:
 * - Organic compacted orchard-earth & stepping-cobble ground apron scattered with
 *   golden hay wisps, grass tufts, and fallen crimson apples linking wagon & stall.
 * - Four spoked iron-rimmed timber orchard wheels grounded cleanly at y = 0 (10 radial
 *   spokes with `r >= 0.9` so LOD1 stays unbroken!), turned hubs, brass linchpins,
 *   slatted harvest ladder-rack sideboards, dropped rear tailgate, and twin draft yoke
 *   shafts resting on a grounded vertical oak prop stand with leather harness straps.
 * - Heaped autumn bounty inside wagon bed: slatted crates overflowing with crimson and
 *   russet-gold apples, plump ribbed golden pumpkins with woody stems, fanned braided
 *   wheat sheaves bound in crimson twine, and an iron-hooped cider keg with brass tap.
 * - Beside the wagon, a rustic timber cider tasting table dressed with a burgundy-cream
 *   linen runner, cradled apple-cider barrel with brass spigot, stoneware pitchers &
 *   mugs, framed linen price board, wooden stool, and a striped crimson-and-oat pitched
 *   harvest awning strung with apple garlands and a glowing wrought-iron lantern.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'frm_orchard_apple_harvest_cart_and_stall';

const VS = 0.03125;
const DIM_X = 148;
const DIM_Y = 90;
const DIM_Z = 92;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'thatch',
  'fabric',
  'foliage',
  'soil',
  'stone',
  'iron',
  'brass',
  'glaze',
  'fur',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '果园苹果丰收篷车与苹果酒摊',
  nameEn: 'Orchard Apple Harvest Cart and Cider Stall',
  lore: '四轮辐条铁箍果园木车满载红彤彤的苹果、金黄南瓜与红绳捆束的麦穗束，停靠在挂着条纹遮阳篷、陈列橡木苹果酒桶与陶壶杯具的乡间品酒摊旁。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  stories: 1,
  footprintW: 4.4,
  footprintD: 2.8,
  wallHeightM: 1.85,
  totalHeightM: 2.6,
  roofStyle: 'striped_linen_market_awning',
  massingTopology: 'four_wheel_spoked_wagon_beside_tasting_stall',
  signatureFeature: 'spoked_wheels_crimson_apples_pumpkins_wheat_sheaves_and_cider_table',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'dawncrest_alluvial_farmland',
    'windward_meadows',
    'alluvial',
  ]),
  tags: Object.freeze([
    'rural_farmland_and_harvest',
    'orchard',
    'apple',
    'harvest_cart',
    'cider_stall',
    'wagon',
    'pumpkin',
    'landmark',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_cider_tasting_counter',
    role: 'shop_counter',
    position: Object.freeze({ x: 1.15, y: 0.9, z: 0.65 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 4.4,
  depthM: 2.8,
  storeyHeightsM: Object.freeze([2.6]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_cider_tasting_counter', offsetM: Object.freeze([1.15, 0.9, 0.65]), widthM: 1.4, heightM: 1.2 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-2.2, -1.4]),
    Object.freeze([2.2, -1.4]),
    Object.freeze([2.2, 1.4]),
    Object.freeze([-2.2, 1.4]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'wagon_body', materialKey: 'timber' }),
    Object.freeze({ zone: 'awning', materialKey: 'fabric' }),
    Object.freeze({ zone: 'produce', materialKey: 'foliage' }),
    Object.freeze({ zone: 'cider_ware', materialKey: 'glaze' }),
  ]),
  fixtureSockets: Object.freeze([]),
  awningClearanceM: 2.05,
});

function hash3(x, y, z, seed = 79) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** 6-connected tapered beam guaranteed solid at LOD0 and LOD1 when r >= 0.9. */
function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 2.0));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.2) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    const ir = Math.ceil(r + 0.3);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.16 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
            g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function createPalettes() {
  const applePalette = [0xa8221e, 0xc93126, 0x8e1b18, 0xd45526];
  const grassPalette = [0x4c7c32, 0x62903b, 0x3e6a28];
  const pumpkinPalette = [0xd66b1a, 0xe38424, 0xbc5615];
  return {
    soil: paint('plaster', 0x6d583f, { plane: 'xz', variance: 0.11 }),
    cobble: paint('ashlar', 0x9b9384, { plane: 'xz', blockW: 6, blockD: 5, mortar: true, variance: 0.11 }),
    oak: paint('timber', 0x5c3c22, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakDark: paint('timber', 0x412916, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.09 }),
    cedar: paint('timber', 0x8d6036, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.09 }),
    crateWood: paint('timber', 0xb08752, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb88d5c, { variance: 0.08 }),
    wheat: paint('thatch', 0xdab854, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.10 }),
    straw: paint('thatch', 0xc9a348, { plane: 'xz', courseH: 2, blockW: 4, variance: 0.09 }),
    awningCream: paint('plaster', 0xe5dac2, { plane: 'xz', variance: 0.06 }),
    awningCrimson: paint('plaster', 0x942c28, { plane: 'xz', variance: 0.07 }),
    twineRed: paint('silk', 0x8e2420, { variance: 0.08 }),
    harness: paint('fur', 0x543620, { variance: 0.09 }),
    iron: paint('metal', 0x353b42, { variance: 0.08 }),
    brass: paint('metal', 0xcd9d3e, { variance: 0.06 }),
    glazeJug: paint('glaze', 0xb8663b, { variance: 0.08 }),
    glazeCream: paint('glaze', 0xd8ceb6, { variance: 0.06 }),
    apple: (x, y, z) => applePalette[Math.floor(hash3(x, y, z, 13) * applePalette.length)],
    leaf: (x, y, z) => grassPalette[Math.floor(hash3(x, y, z, 29) * grassPalette.length)],
    pumpkin: (x, y, z) => pumpkinPalette[Math.floor(hash3(x, y, z, 43) * pumpkinPalette.length)],
    lanternGlow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xffbb4d : 0xffe494),
  };
}

/** Spoked iron-rimmed timber wagon wheel grounded cleanly at y = 0 (`r >= 0.9` spokes for LOD1!). */
function buildWheel(g, wx, wz, radius, width, pal) {
  const cy = radius;
  const halfW = Math.floor(width / 2);
  const rimIn = radius - 3.6;
  const rimMid = radius - 1.3;

  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r < rimIn || r > radius + 0.15) continue;
      for (let dz = -halfW; dz <= halfW; dz += 1) {
        const isTire = r >= rimMid;
        const col = isTire ? pal.iron : pal.oak;
        g.set(wx + dx, cy + dy, wz + dz, col(wx + dx, cy + dy, wz + dz), isTire ? 'iron' : 'timber');
      }
    }
  }
  // 8 thick 6-connected radial oak spokes surviving LOD1 unbroken with zero pruned cells!
  const spokes = 8;
  for (let i = 0; i < spokes; i += 1) {
    const a = (i / spokes) * Math.PI * 2;
    for (const dz of [-1, 0, 1]) {
      drawBeam(
        g,
        [wx + Math.cos(a) * 1.4, cy + Math.sin(a) * 1.4, wz + dz],
        [wx + Math.cos(a) * (rimIn + 1.5), cy + Math.sin(a) * (rimIn + 1.5), wz + dz],
        1.05,
        1.0,
        pal.oakDark,
        'timber'
      );
    }
  }
  // Turned nave hub + brass grease collar
  for (let dz = -halfW - 2; dz <= halfW + 2; dz += 1) {
    const hr = Math.abs(dz) > halfW ? 2.8 : 4.0;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dy) <= hr) {
          const isBand = Math.abs(dz) === halfW || Math.abs(dz) === halfW + 2;
          g.set(wx + dx, cy + dy, wz + dz, isBand ? pal.brass(wx + dx, cy + dy, wz + dz) : pal.oakDark(wx + dx, cy + dy, wz + dz), isBand ? 'brass' : 'timber');
        }
      }
    }
  }
}

/** Plump ribbed golden-orange pumpkin with dark woody stem. */
function buildPumpkin(g, cx, y0, cz, rx, ry, rz, pal) {
  for (let dy = 0; dy <= ry * 2; dy += 1) {
    const t = (dy - ry) / ry;
    const baseScale = Math.sqrt(Math.max(0, 1 - t * t));
    for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx += 1) {
      for (let dz = -Math.ceil(rz + 2); dz <= Math.ceil(rz + 2); dz += 1) {
        const ang = Math.atan2(dz, dx);
        const rib = 1.0 + 0.14 * Math.cos(ang * 7);
        const d = Math.hypot(dx / (rx * rib), dz / (rz * rib));
        if (d <= baseScale + 0.05) {
          g.set(cx + dx, y0 + dy, cz + dz, pal.pumpkin(cx + dx, y0 + dy, cz + dz), 'foliage');
        }
      }
    }
  }
  // Curved stem
  drawBeam(g, [cx, y0 + ry * 2, cz], [cx + 1, y0 + ry * 2 + 4, cz + 1], 0.95, 0.75, pal.oakDark, 'timber');
}

/** Braided golden wheat sheaf tied tightly at waist with crimson linen twine. */
function buildWheatSheaf(g, cx, y0, cz, h, pal, leanX = 0) {
  for (let y = 0; y <= h; y += 1) {
    const t = y / h;
    const waist = 1 - 0.5 * Math.sin(t * Math.PI);
    const rr = 2.6 + (t > 0.65 ? (t - 0.65) * 4.5 : waist * 1.4);
    const oxC = Math.round(leanX * t);
    const isBand = y >= Math.floor(h * 0.44) && y <= Math.floor(h * 0.53);
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        if (Math.hypot(dx, dz) <= rr) {
          g.set(cx + oxC + dx, y0 + y, cz + dz, isBand ? pal.twineRed(cx, y0 + y, cz) : pal.wheat(cx + dx, y0 + y, cz + dz), isBand ? 'fabric' : 'thatch');
        }
      }
    }
  }
}

/** Slatted orchard apple crate overflowing with crimson apples & tiny green leaves. */
function buildAppleCrate(g, x0, y0, z0, x1, y1, z1, pal) {
  g.box(x0, y0, z0, x1, y0 + 1, z1, pal.crateWood, 'timber');
  for (let y = y0 + 1; y <= y1; y += 1) {
    const isRail = y <= y0 + 2 || y >= y1 - 1 || (y - y0) % 4 === 0;
    for (let x = x0; x <= x1; x += 1) {
      for (let z = z0; z <= z1; z += 1) {
        const isEdge = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1;
        const isCorner = (x <= x0 + 2 || x >= x1 - 2) && (z <= z0 + 2 || z >= z1 - 2);
        if (isEdge && (isRail || isCorner)) {
          g.set(x, y, z, pal.crateWood(x, y, z), 'timber');
        }
      }
    }
  }
  // Heap of glossy crimson & russet apples mounded inside crate!
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const rx = (x1 - x0) / 2 - 1;
  const rz = (z1 - z0) / 2 - 1;
  for (let y = y0 + 2; y <= y1 + 5; y += 1) {
    const hFade = y <= y1 ? 1.0 : Math.sqrt(Math.max(0, 1 - ((y - y1) / 5.5) ** 2));
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x += 1) {
      for (let z = Math.round(cz - rz); z <= Math.round(cz + rz); z += 1) {
        if (((x - cx) ** 2) / ((rx * hFade) ** 2 + 0.1) + ((z - cz) ** 2) / ((rz * hFade) ** 2 + 0.1) <= 1.05) {
          const isLeaf = y >= y1 + 1 && hash3(x, y, z, 97) > 0.90;
          g.set(x, y, z, isLeaf ? pal.leaf(x, y, z) : pal.apple(x, y, z), 'foliage');
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Organic compacted orchard ground & cobble apron connecting wagon + cider stall (y = 0..1, solid LOD1!)
  for (let z = 6; z <= 86; z += 1) {
    for (let x = 6; x <= 142; x += 1) {
      const dx = (x - 74) / 68;
      const dz = (z - 46) / 39;
      const wobble = Math.sin(Math.atan2(dz, dx) * 6) * 0.04;
      if (Math.hypot(dx, dz) + wobble > 1.0) continue;
      for (let y = 0; y <= 1; y += 1) {
        const isCobble = ((x >= 84 && x <= 136 && z >= 18 && z <= 74) || hash3(Math.floor(x / 3), 0, Math.floor(z / 3), 5) > 0.72);
        const isGrass = !isCobble && Math.hypot(dx, dz) > 0.78;
        if (isGrass) g.set(x, y, z, pal.leaf(x, y, z), 'foliage');
        else if (y === 0) g.set(x, y, z, pal.soil(x, y, z), 'soil');
        else if (isCobble) g.set(x, y, z, pal.cobble(x, y, z), 'stone');
        else g.set(x, y, z, pal.soil(x, y, z), 'soil');
      }
      // Subtle scattered straw wisps beneath wagon wheels
      if (x >= 18 && x <= 82 && z >= 20 && z <= 70 && hash3(x, 2, z, 37) > 0.92) {
        g.set(x, 2, z, pal.straw(x, 2, z), 'thatch');
      }
    }
  }

  // 2. Spoked-wheel timber orchard harvest wagon (aligned along X axis, x = 22..76, z = 20..68)
  const rearX = 32;  // bigger rear wheels
  const frontX = 68; // smaller front wheels
  const zW0 = 18;
  const zW1 = 70;
  buildWheel(g, rearX, zW0, 15, 5, pal);
  buildWheel(g, rearX, zW1, 15, 5, pal);
  buildWheel(g, frontX, zW0 + 1, 12, 5, pal);
  buildWheel(g, frontX, zW1 - 1, 12, 5, pal);

  // Solid axles, risers & reach beam
  g.box(rearX - 2, 13, zW0 + 2, rearX + 2, 17, zW1 - 2, pal.oakDark, 'timber');
  g.box(frontX - 2, 10, zW0 + 3, frontX + 2, 14, zW1 - 3, pal.oakDark, 'timber');
  g.box(rearX - 3, 17, 29, rearX + 3, 27, 34, pal.oakDark, 'timber');
  g.box(rearX - 3, 17, 54, rearX + 3, 27, 59, pal.oakDark, 'timber');
  g.box(frontX - 3, 14, 28, frontX + 3, 27, 60, pal.oakDark, 'timber');
  g.box(rearX, 17, 42, frontX, 20, 46, pal.oak, 'timber');

  // Heavy planked orchard wagon bed (y = 26..30)
  const bedX0 = 18;
  const bedX1 = 78;
  const bedZ0 = 23;
  const bedZ1 = 65;
  g.box(bedX0, 26, bedZ0, bedX1, 29, bedZ1, pal.cedar, 'timber');
  // Twin draft hitch shafts extending -X to x = 4 supported on grounded vertical prop leg!
  for (const sz of [35, 53]) {
    drawBeam(g, [bedX0 + 2, 24, sz], [6, 17, sz], 1.25, 1.05, pal.oak, 'timber');
    g.box(10, 16, sz - 2, 14, 19, sz + 2, pal.harness, 'fur'); // leather harness collar wrap
  }
  drawBeam(g, [9, 1, 35], [9, 19, 35], 1.15, 1.15, pal.oakDark, 'timber');
  drawBeam(g, [9, 1, 53], [9, 19, 53], 1.15, 1.15, pal.oakDark, 'timber');
  drawBeam(g, [9, 18, 34], [9, 18, 54], 1.1, 1.1, pal.oak, 'timber');

  // Slatted ladder-rack sideboards (flare gently outward, thick r >= 0.9 for unbroken LOD1!)
  for (const side of [-1, 1]) {
    const zIn = side < 0 ? bedZ0 : bedZ1;
    // Bottom & top rails
    g.box(bedX0, 29, zIn - 1, bedX1, 32, zIn + 1, pal.oak, 'timber');
    g.box(bedX0, 44, zIn + side * 3 - 1, bedX1, 47, zIn + side * 3 + 1, pal.oak, 'timber');
    g.box(bedX0, 37, zIn + side * 1 - 1, bedX1, 39, zIn + side * 1 + 1, pal.oak, 'timber');
    for (let sx = bedX0 + 2; sx <= bedX1 - 2; sx += 9) {
      drawBeam(g, [sx, 29, zIn], [sx, 47, zIn + side * 3], 1.0, 1.0, pal.cedar, 'timber');
    }
  }
  // Front headboard rail & slightly dropped rear tailgate
  g.box(bedX0, 29, bedZ0, bedX0 + 2, 46, bedZ1, pal.oak, 'timber');
  drawBeam(g, [bedX1, 29, bedZ0 + 1], [bedX1 + 10, 24, bedZ0 + 1], 1.0, 1.0, pal.iron, 'iron');
  drawBeam(g, [bedX1, 29, bedZ1 - 1], [bedX1 + 10, 24, bedZ1 - 1], 1.0, 1.0, pal.iron, 'iron');
  g.box(bedX1, 24, bedZ0, bedX1 + 10, 27, bedZ1, pal.oak, 'timber');

  // 3. Bountiful heaped harvest cargo: apple crates, pumpkins, wheat sheaves & cider keg!
  // Soft straw bed lining wagon floor
  g.box(bedX0 + 3, 30, bedZ0 + 3, bedX1 - 3, 32, bedZ1 - 3, pal.straw, 'thatch');

  // Overflowing crates of glossy crimson apples!
  buildAppleCrate(g, 24, 31, 27, 46, 42, 43, pal);
  buildAppleCrate(g, 48, 31, 28, 70, 44, 44, pal);
  buildAppleCrate(g, 38, 31, 46, 56, 41, 61, pal);
  // Extra loose crimson apples tucked cleanly on ground apron & wagon straw bed (y=32)
  for (const [ax, ay, az] of [[80, 2, 62], [83, 2, 64], [79, 2, 66], [60, 32, 48]]) {
    g.box(ax - 1, ay, az - 1, ax + 1, ay + 2, az + 1, pal.apple, 'foliage');
  }

  // Plump ribbed golden-orange pumpkins heaped in front & rear corners
  buildPumpkin(g, 66, 31, 55, 6.2, 5.2, 6.0, pal);
  buildPumpkin(g, 58, 31, 57, 4.6, 3.8, 4.4, pal);
  buildPumpkin(g, 26, 31, 55, 5.5, 4.5, 5.2, pal);
  buildPumpkin(g, 45, 44, 36, 4.2, 3.5, 4.0, pal); // perched atop crates!

  // Braided golden wheat sheaves bound in crimson twine leaning cleanly against headboard!
  buildWheatSheaf(g, 24, 32, 35, 29, pal, -4);
  buildWheatSheaf(g, 28, 32, 44, 31, pal, -3);
  buildWheatSheaf(g, 25, 32, 52, 27, pal, -5);

  // Iron-hooped oak cider barrel lashed on dropped rear tailgate corner
  for (let x = 67; x <= 79; x += 1) {
    const t = (x - 73) / 6;
    const r = 6.2 * (1 - 0.14 * t * t);
    const isHoop = x === 69 || x === 77;
    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        if (Math.hypot(dy, dz) <= r) {
          g.set(x, 34 + dy, 35 + dz, isHoop ? pal.iron(x, 34 + dy, 35 + dz) : pal.oak(x, 34 + dy, 35 + dz), isHoop ? 'iron' : 'timber');
        }
      }
    }
  }
  g.box(79, 32, 34, 82, 34, 36, pal.brass, 'brass');

  // 4. Rustic Harvest Cider Tasting Table & Striped Linen Canopy Stall (x = 92..136, z = 20..68)
  const tx0 = 96;
  const tx1 = 132;
  const tz0 = 32;
  const tz1 = 56;
  // Grounded corner canopy timber posts (y = 0..76!)
  for (const px of [tx0 - 2, tx1 + 2]) {
    for (const pz of [tz0 - 4, tz1 + 4]) {
      g.box(px - 2, 0, pz - 2, px + 2, 6, pz + 2, pal.cobble, 'stone');
      g.box(px - 1, 6, pz - 1, px + 1, pz < 44 ? 74 : 62, pz + 1, pal.oak, 'timber');
    }
  }
  // Sturdy planked cider tasting table (y = 0..29)
  for (const lx of [tx0 + 2, tx1 - 2]) {
    g.box(lx - 2, 0, tz0 + 2, lx + 2, 26, tz0 + 5, pal.oakDark, 'timber');
    g.box(lx - 2, 0, tz1 - 5, lx + 2, 26, tz1 - 2, pal.oakDark, 'timber');
    g.box(lx - 1, 9, tz0 + 3, lx + 1, 12, tz1 - 3, pal.oakDark, 'timber');
  }
  g.box(tx0 + 2, 9, 43, tx1 - 2, 12, 45, pal.oakDark, 'timber');
  g.box(tx0 - 1, 26, tz0, tx1 + 1, 29, tz1, pal.cedar, 'timber');
  // Draped burgundy-and-cream linen table runner hanging cleanly down front & rear edges!
  for (let x = tx0 + 9; x <= tx1 - 9; x += 1) {
    const col = (Math.floor(x / 3) % 2 === 0) ? pal.awningCrimson : pal.awningCream;
    g.box(x, 30, tz0 - 1, x, 30, tz1 + 1, col, 'fabric');
    g.box(x, 19, tz0 - 1, x, 29, tz0 - 1, col, 'fabric');
    g.box(x, 19, tz1 + 1, x, 29, tz1 + 1, col, 'fabric');
  }
  // Cradled oak apple-cider tasting barrel with brass tap on tabletop!
  g.box(tx0 + 3, 30, 36, tx0 + 17, 33, 50, pal.oakDark, 'timber');
  for (let z = 36; z <= 50; z += 1) {
    const t = (z - 43) / 7;
    const r = 6.5 * (1 - 0.14 * t * t);
    const isHoop = z === 38 || z === 48;
    for (let dx = -7; dx <= 7; dx += 1) {
      for (let dy = -7; dy <= 7; dy += 1) {
        if (Math.hypot(dx, dy) <= r) {
          g.set(tx0 + 10 + dx, 39 + dy, z, isHoop ? pal.iron(tx0 + 10, 39, z) : pal.oak(tx0 + 10 + dx, 39 + dy, z), isHoop ? 'iron' : 'timber');
        }
      }
    }
  }
  g.box(tx0 + 9, 36, 51, tx0 + 11, 38, 54, pal.brass, 'brass');
  g.box(tx0 + 9, 35, 53, tx0 + 11, 39, 54, pal.brass, 'brass');

  // Stoneware cider pitchers, tasting mugs & wooden apple bowl seated flush on tabletop (y=30 -> zero floating!)
  for (const [mx, mz, col] of [[116, 44, pal.glazeJug], [123, 40, pal.glazeCream], [127, 46, pal.glazeCream]]) {
    const h = col === pal.glazeJug ? 9 : 5;
    g.box(mx - 2, 30, mz - 2, mx + 2, 30 + h - 1, mz + 2, col, 'glaze');
    if (col === pal.glazeJug) g.box(mx - 1, 30 + h, mz - 1, mx + 1, 30 + h + 1, mz + 1, col, 'glaze');
  }
  // Small glazed bowl with crisp red apples resting flush on y=30
  g.box(118, 30, 35, 124, 33, 41, pal.glazeCream, 'glaze');
  g.box(119, 34, 36, 123, 36, 40, pal.apple, 'foliage');

  // Framed cider price placard resting on corner post with painted apple emblem & chalk lines
  g.box(tx1 - 2, 46, tz1 + 2, tx1 + 6, 56, tz1 + 5, pal.oak, 'timber');
  g.box(tx1 - 1, 47, tz1 + 5, tx1 + 5, 55, tz1 + 5, pal.awningCream, 'fabric');
  g.box(tx1 + 1, 51, tz1 + 5, tx1 + 3, 53, tz1 + 5, pal.apple, 'foliage');
  g.box(tx1, 49, tz1 + 5, tx1 + 4, 49, tz1 + 5, pal.oakDark, 'timber');

  // Cute round barrel stool tucked beside front tasting counter
  g.box(114, 1, 61, 122, 13, 69, pal.oak, 'timber');
  g.box(113, 13, 60, 123, 15, 70, pal.endgrain, 'endgrain');
  g.box(114, 4, 61, 122, 5, 69, pal.iron, 'iron');
  g.box(114, 10, 61, 122, 11, 69, pal.iron, 'iron');

  // Sloped timber canopy rafters & striped crimson-cream linen awning (2 vox thick for LOD1!)
  g.box(tx0 - 4, 72, tz0 - 5, tx1 + 4, 75, tz0 - 3, pal.oak, 'timber');
  g.box(tx0 - 4, 60, tz1 + 3, tx1 + 4, 63, tz1 + 5, pal.oak, 'timber');
  for (const rx of [tx0 - 2, 114, tx1 + 2]) {
    drawBeam(g, [rx, 74, tz0 - 6], [rx, 61, tz1 + 6], 1.15, 1.15, pal.oak, 'timber');
  }
  for (let z = tz0 - 6; z <= tz1 + 7; z += 1) {
    const t = (z - (tz0 - 6)) / ((tz1 + 7) - (tz0 - 6));
    const ay = Math.round(76 - t * 14);
    for (let x = tx0 - 5; x <= tx1 + 5; x += 1) {
      const col = (Math.floor((x - tx0) / 5) & 1) === 0 ? pal.awningCrimson : pal.awningCream;
      g.set(x, ay, z, col(x, ay, z), 'fabric');
      g.set(x, ay + 1, z, col(x, ay + 1, z), 'fabric');
      // Scalloped 2-vox-thick vertical valance along front & rear awning hems for crisp LOD1!
      if (z === tz1 + 7 || z === tz0 - 6) {
        const drop = 4 + ((Math.floor((x - tx0) / 5) & 1) === 0 ? 2 : 0);
        for (let d = 0; d <= drop; d += 1) {
          g.set(x, ay - d, z, col(x, ay - d, z), 'fabric');
          g.set(x, ay - d, z === tz1 + 7 ? z - 1 : z + 1, col(x, ay - d, z), 'fabric');
        }
      }
    }
  }
  // Hanging wrought-iron harvest lantern suspended under canopy center
  drawBeam(g, [114, 68, 44], [114, 55, 44], 0.9, 0.9, pal.iron, 'iron');
  g.box(112, 54, 42, 116, 55, 46, pal.iron, 'iron');
  g.box(113, 49, 43, 115, 53, 45, pal.lanternGlow, 'emissive_rune');
  g.box(112, 48, 42, 116, 48, 46, pal.iron, 'iron');
  // Small ground-stacked apple crate beside tasting table
  buildAppleCrate(g, 85, 2, 34, 96, 12, 48, pal);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    frontageSpec,
    interactionSockets,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  frontageSpec,
  interactionSockets,
  build,
  buildVisual,
  buildAtomicBuffers,
});
