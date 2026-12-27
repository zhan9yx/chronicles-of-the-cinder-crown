/**
 * @file src/content/packs/settlement_layouts/coastal_and_woodland_bridges/brg_copperanvil_basalt_truss_bridge.js
 * Copperanvil Basalt-Piered Riveted Iron Truss Bridge (`terracotta_canyon` / `copper_uplands`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (8.40m L x 4.40m H x 3.40m W):
 * - Massive dwarven dark-basalt battered piers & stepped wing-wall abutments laced with
 *   warm red-terracotta sandstone ashlar trim courses, dry flood-cutwaters, weep arches &
 *   ochre canyon soil dust pockets around plinth toes
 * - Sweeping parabolic riveted dark-iron & aged-bronze arched through-truss with raised
 *   bronze rivet heads, bolted gusset plates & thick 2-vox diagonal truss web members
 *   engineered to survive LOD1 pooling cleanly
 * - Proud sculpted bronze anvil keystone crests centered on BOTH portal arches and outer
 *   midspan arch ribs, accented with warm forge-ember bevels
 * - Honest `1.80m` (36 vox) unobstructed oak-and-iron wagon deck with forged-iron track rails
 * - Twin glowing amber signal lamps (`emissive_rune` copper-amber cores inside bronze cages)
 *   flanking both bridge portal towers up to exact `4.40m` (`y = 87`) (zero static fluids!)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  finishBridgeHandle,
  hash2,
  hash3,
  lerpColorHex,
  shadeColorHex,
} from './bridge_helpers.js';

export const entryId = 'brg_copperanvil_basalt_truss_bridge';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'commonwealth_copperanvil';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'forged_metal',
  'iron',
  'brass',
  'timber',
  'endgrain',
  'soil',
  'glass',
  'emissive_rune',
]);

const DECK_Y = 22; // 1.15m top deck surface
const TRUSS_X_HALF = 56; // Truss arches span cx-56 .. cx+56 (5.60m clear span!)
const TRUSS_Z_OFF = 22; // Truss faces sit cleanly outside 1.80m clear deck!

// Honest unobstructed carriageway probe:
// 36 vox clear width (z in [cz-18..cz+17] = 1.80m!), clear height 44 vox = 2.20m above deck y=22
export const DECK_PROBE = Object.freeze({
  floorYVox: DECK_Y,
  xMinOff: -58,
  xMaxOff: 57,
  zMinOff: -18,
  zMaxOff: 17,
  minClearHeightVox: 44,
});

function upperArchY(dx) {
  const u = clamp(Math.abs(dx) / TRUSS_X_HALF, 0, 1);
  // Sweeping parabolic arch rising from pier shoes (y=36) to crown apex (y=75)
  return Math.round(75 - u * u * 39);
}

function approachTopY(absDx) {
  if (absDx <= TRUSS_X_HALF + 2) return DECK_Y;
  const t = clamp((83 - absDx) / 25, 0, 1);
  return Math.round(3 + t * (DECK_Y - 3));
}

/**
 * Iconic dwarven bronze anvil keystone emblem in crisp voxel relief.
 * Facing axis: 'z' (side arch flanks) or 'x' (West/East portal arch apexes).
 */
function drawAnvilCrest(g, ax, ay, az, axis, dirSign, bronzeFn, ironFn, emberFn) {
  // Recognizable dwarven anvil silhouette (horn, face, waist, stepped foot)
  const mask = [
    '.######.',
    '########',
    '###..###',
    '..####..',
    '.######.',
    '########',
  ];
  // Outer bronze shield backing plate (1 vox deeper than relief so it frames cleanly)
  const backX0 = axis === 'x' ? ax : ax - 5;
  const backX1 = axis === 'x' ? ax : ax + 5;
  const backZ0 = axis === 'z' ? az : az - 5;
  const backZ1 = axis === 'z' ? az : az + 5;
  g.box(backX0, ay - 4, backZ0, backX1, ay + 4, backZ1, ironFn, 'iron');
  // Subtle warm ember rune border dots at shield corners
  for (const [u, v] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) {
    const px = axis === 'x' ? ax + dirSign : ax + u;
    const pz = axis === 'z' ? az + dirSign : az + u;
    g.set(px, ay + v, pz, emberFn(px, ay + v, pz, 0.8), 'emissive_rune');
  }
  for (let r = 0; r < mask.length; r += 1) {
    const row = mask[r];
    const wy = ay + (2 - r);
    for (let c = 0; c < row.length; c += 1) {
      if (row[c] !== '#') continue;
      const u = c - 4;
      const px = axis === 'x' ? ax + dirSign : ax + u;
      const pz = axis === 'z' ? az + dirSign : az + u;
      g.set(px, wy, pz, bronzeFn(px, wy, pz), 'brass');
      // 2-vox relief thickness on central anvil face for LOD1 clarity
      if (r >= 1 && r <= 4 && c >= 2 && c <= 5) {
        const px2 = axis === 'x' ? px + dirSign : px;
        const pz2 = axis === 'z' ? pz + dirSign : pz;
        g.set(px2, wy, pz2, bronzeFn(px2, wy, pz2), 'brass');
      }
    }
  }
}

/**
 * Glowing amber dwarven caged signal lamp crowning portal towers (`exact Y_MAX = 87`).
 */
function drawAmberSignalLamp(g, lx, yBase, lz, ironFn, forgedFn, bronzeFn, glassFn, glowFn, maxY) {
  g.box(lx - 3, yBase, lz - 3, lx + 2, yBase + 1, lz + 2, forgedFn, 'forged_metal');
  g.box(lx - 2, yBase + 2, lz - 2, lx + 1, yBase + 2, lz + 1, bronzeFn, 'brass');
  const lampTop = Math.min(maxY - 3, yBase + 10);
  // 4 forged corner posts framing amber glass lantern chamber
  for (const [ox, oz] of [[-2, -2], [1, -2], [-2, 1], [1, 1]]) {
    g.box(lx + ox, yBase + 3, lz + oz, lx + ox, lampTop, lz + oz, ironFn, 'iron');
  }
  // Luminous 2x2 copper-amber emissive core framed behind gleaming translucent amber glass panes!
  g.box(lx - 1, yBase + 3, lz - 1, lx, lampTop - 1, lz, (x, y, z) => glowFn(x, y, z, (y - yBase) / 7), 'emissive_rune');
  for (let y = yBase + 3; y <= lampTop - 1; y += 1) {
    for (let d = -1; d <= 0; d += 1) {
      g.set(lx + d, y, lz + 1, glassFn(lx + d, y, lz + 1), 'glass');
      g.set(lx + d, y, lz - 2, glassFn(lx + d, y, lz - 2), 'glass');
      g.set(lx + 1, y, lz + d, glassFn(lx + 1, y, lz + d), 'glass');
      g.set(lx - 2, y, lz + d, glassFn(lx - 2, y, lz + d), 'glass');
    }
    // Corner beacon flame slits shining between iron cage posts (bright readable amber glow!)
    g.set(lx + 1, y, lz + 1, y === yBase + 3 || y === lampTop - 1 ? ironFn(lx + 1, y, lz + 1) : glowFn(lx + 1, y, lz + 1, 0.9), y === yBase + 3 || y === lampTop - 1 ? 'iron' : 'emissive_rune');
    g.set(lx - 2, y, lz + 1, y === yBase + 3 || y === lampTop - 1 ? ironFn(lx - 2, y, lz + 1) : glowFn(lx - 2, y, lz + 1, 0.9), y === yBase + 3 || y === lampTop - 1 ? 'iron' : 'emissive_rune');
    g.set(lx + 1, y, lz - 2, y === yBase + 3 || y === lampTop - 1 ? ironFn(lx + 1, y, lz - 2) : glowFn(lx + 1, y, lz - 2, 0.9), y === yBase + 3 || y === lampTop - 1 ? 'iron' : 'emissive_rune');
    g.set(lx - 2, y, lz - 2, y === yBase + 3 || y === lampTop - 1 ? ironFn(lx - 2, y, lz - 2) : glowFn(lx - 2, y, lz - 2, 0.9), y === yBase + 3 || y === lampTop - 1 ? 'iron' : 'emissive_rune');
  }
  // Solidly connected domed bronze lantern hood cap reaching exact maxY = 87 (2-vox thick!)
  g.box(lx - 3, lampTop, lz - 3, lx + 2, lampTop, lz + 2, bronzeFn, 'brass');
  g.box(lx - 2, Math.min(maxY, lampTop + 1), lz - 2, lx + 1, Math.min(maxY, lampTop + 1), lz + 1, forgedFn, 'forged_metal');
  g.box(lx - 1, Math.min(maxY, lampTop + 2), lz - 1, lx, maxY, lz, bronzeFn, 'brass');
}

function buildGrid() {
  const dimX = 176;
  const dimY = 94;
  const dimZ = 76;
  const cx = 88;
  const cz = 38;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..171] = 168 vox = 8.40m
  // y: [0..87]  =  88 vox = 4.40m
  // z: [4..71]  =  68 vox = 3.40m
  const X_MIN = 4;
  const X_MAX = 171;
  const Z_MIN = 4;
  const Z_MAX = 71;
  const Y_MAX = 87;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cohesive dwarven basalt, terracotta canyon sandstone, riveted dark-iron & aged-bronze palette
  const basaltXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x454954,
    plane: 'xy',
    courseH: 6,
    blockW: 9,
    mortarHex: 0x22252d,
    variation: 0.10,
    seed: 503,
  });
  const basaltZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x3c404a,
    plane: 'zy',
    courseH: 6,
    blockW: 9,
    mortarHex: 0x1d1f26,
    variation: 0.10,
    seed: 509,
  });
  const terracottaAshlar = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc8764c,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x763e24,
    variation: 0.10,
    seed: 521,
  });
  const canyonDustXZ = paint('plaster', 0xa6633e, { plane: 'xz', variance: 0.11 });
  const flagstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x565963,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x2d3038,
    variation: 0.08,
    seed: 523,
  });
  const darkIron = (x, y, z) => {
    const sheen = hash3(x >> 1, y >> 1, z >> 1, 557) * 0.16;
    const plateSeam = (y % 6 === 0 || (x + z) % 9 === 0) ? 0.86 : 1.0;
    return shadeColorHex(lerpColorHex(0x262b33, 0x3a414c, sheen * 4), plateSeam);
  };
  const forgedSteel = (x, y, z) => {
    const sheen = hash3(x >> 1, y >> 1, z >> 1, 563);
    const bevel = (y % 5 === 0) ? 1.08 : 0.96;
    return shadeColorHex(lerpColorHex(0x414956, 0x626c7c, sheen), bevel);
  };
  const dwarvenBronze = (x, y, z) => {
    const patina = Math.sin(x * 0.25 + y * 0.22 + z * 0.28) * 0.5 + 0.5;
    if (patina > 0.78) return lerpColorHex(0xc98f46, 0x5c8f78, 0.32); // subtle verdigris age patina
    return lerpColorHex(0xa87132, 0xd9a456, patina * 0.95);
  };
  const oiledOak = (x, y, z) => {
    const seam = (x % 3) === 0 ? 0.76 : 1.0;
    const tone = (Math.floor(x / 3) & 1) === 0 ? 0.93 : 1.06;
    const grain = hash2(x, z >> 1, 569) * 0.12 - 0.06;
    return shadeColorHex(0x61432d, seam * tone + grain);
  };
  const endgrainOak = paint('timber', 0x876242, { plane: 'zy', variance: 0.08 });
  const amberGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffcb66 : 0xd98e2b;
  const amberSignalGlow = (x, y, z, t = 0.5) => {
    if (t > 0.7) return 0xfff2ba;
    if (t > 0.3) return 0xffae38;
    return 0xd96818;
  };

  // ---------------------------------------------------------------------------
  // 1. Dwarven Basalt-Piered Abutments, Terracotta Trim & Dry Flood Cutwaters
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const xInner = cx + sx * (TRUSS_X_HALF - 4);
    const xOuter = sx < 0 ? X_MIN : X_MAX;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let x = x0; x <= x1; x += 1) {
      const absDx = Math.abs(x - cx);
      const topH = approachTopY(absDx);

      for (let z = Z_MIN; z <= Z_MAX; z += 1) {
        const dz = Math.abs(z - (cz - 0.5));
        const maxZHalf = absDx > 68 ? 24 + Math.round(((83 - absDx) / 15) * 6) : 30.5;
        if (dz > maxZHalf) continue;
        if (absDx > 78 && dz > 20) continue;

        for (let y = 0; y <= topH; y += 1) {
          const isTrimBand = y === 6 || y === 14 || y === topH - 1;
          if (y === topH && dz <= 18) {
            g.set(x, y, z, flagstoneXZ(x, y, z), 'ashlar');
          } else if (isTrimBand && dz >= 19) {
            g.set(x, y, z, terracottaAshlar(x, y, z), 'ashlar');
          } else if (Math.abs(absDx - TRUSS_X_HALF) <= 1) {
            g.set(x, y, z, basaltZY(x, y, z), 'stone');
          } else if (dz >= 27 || y <= 3) {
            g.set(x, y, z, basaltXY(x, y, z), 'stone');
          } else {
            g.set(x, y, z, basaltXY(x, y, z), 'stone');
          }
        }
      }
    }

    // Dry pointed basalt cutwater prows projecting from inner piers out to exact Z_MIN / Z_MAX!
    for (const sz of [-1, 1]) {
      const prowBaseZ = cz + (sz > 0 ? 25 : -26);
      for (let y = 0; y <= DECK_Y + 4; y += 1) {
        const reach = y < 6 ? 9 : Math.max(2, Math.round(9 - (y - 6) * 0.28));
        for (let d = 0; d < reach; d += 1) {
          const wz = clamp(prowBaseZ + sz * d, Z_MIN, Z_MAX);
          const halfW = Math.max(1, Math.round((1 - d / reach) * 7));
          g.box(cx + sx * TRUSS_X_HALF - halfW, y, wz, cx + sx * TRUSS_X_HALF + halfW, y, wz, y === 6 || y === 14 ? terracottaAshlar : basaltXY, y === 6 || y === 14 ? 'ashlar' : 'stone');
        }
      }
      // Grounded 2-vox contact footing at exact Z_MIN/Z_MAX inside pier cutwaters (zero mid-gorge pebble!)
      const zFoot0 = sz > 0 ? Z_MAX - 1 : Z_MIN;
      g.box(cx + sx * TRUSS_X_HALF - 3, 0, zFoot0, cx + sx * TRUSS_X_HALF + 3, 3, zFoot0 + 1, basaltXY, 'stone');
      g.box(cx + sx * TRUSS_X_HALF - 2, 4, zFoot0, cx + sx * TRUSS_X_HALF + 2, 4, zFoot0 + 1, terracottaAshlar, 'ashlar');

      // Recessed masonry flood-weep niche carved on outer basalt abutment wall for deep architectural AO
      const wxN = cx + sx * 66;
      const wzN = sz > 0 ? cz + 29 : cz - 30;
      g.clearBox(wxN - 3, 4, sz > 0 ? wzN - 1 : wzN, wxN + 3, 12, sz > 0 ? wzN + 2 : wzN + 1);
      g.box(wxN - 4, 13, wzN - 1, wxN + 4, 14, wzN + 2, terracottaAshlar, 'ashlar');

      // Ochre canyon soil dust drifts hugging outer abutment bases
      const dxC = cx + sx * 70;
      const dzC = clamp(cz + sz * 28, Z_MIN + 2, Z_MAX - 2);
      g.box(dxC - 5, 0, dzC - 2, dxC + 5, 2, dzC + 2, canyonDustXZ, 'soil');
      if (hash2(sx, sz, 541) >= 0) {
        g.box(dxC - 3, 2, dzC - 1, dxC + 3, 3, dzC + 1, canyonDustXZ, 'soil');
      }

      // Heavy sloped basalt & bronze-capped ramp wing parapets
      for (let absDx = TRUSS_X_HALF + 6; absDx <= 79; absDx += 1) {
        const rx = cx + sx * absDx;
        const rTop = approachTopY(absDx);
        const pz = cz + sz * 21;
        g.box(rx, rTop, pz - 1, rx, rTop + 10, pz + 1, basaltXY, 'stone');
        g.box(rx, rTop + 11, pz - 2, rx, rTop + 12, pz + 2, terracottaAshlar, 'ashlar');
      }

      // Outer portal corner stone bollard with glowing amber dwarf way-strip
      const bx = cx + sx * 79;
      const by = approachTopY(79);
      const bz = cz + sz * 21;
      g.box(bx - 2, 0, bz - 2, bx + 2, by + 13, bz + 2, basaltXY, 'stone');
      g.box(bx - 2, by + 13, bz - 2, bx + 2, by + 14, bz + 2, dwarvenBronze, 'brass');
      g.box(bx - 1, by + 15, bz - 1, bx + 1, by + 19, bz + 1, amberSignalGlow, 'emissive_rune');
      g.box(bx - 2, by + 20, bz - 2, bx + 2, by + 21, bz + 2, forgedSteel, 'forged_metal');
    }

    // Bearing shoe forged-iron pedestals on pier decks anchoring the arched iron trusses
    const pierX = cx + sx * TRUSS_X_HALF;
    for (const sz of [-1, 1]) {
      const tz = cz + sz * TRUSS_Z_OFF;
      const inClamp = (zVal) => (sz > 0 ? Math.max(cz + 18, zVal) : Math.min(cz - 19, zVal));
      const pZ0 = Math.min(inClamp(tz - 3), inClamp(tz + 3));
      const pZ1 = Math.max(inClamp(tz - 3), inClamp(tz + 3));
      g.box(pierX - 5, DECK_Y - 1, pZ0, pierX + 5, DECK_Y + 3, pZ1, forgedSteel, 'forged_metal');
      g.box(pierX - 4, DECK_Y + 4, pZ0, pierX + 4, DECK_Y + 5, pZ1, dwarvenBronze, 'brass');

      // Monumental riveted Iron & Basalt portal pier rising cleanly outside 1.80m clear deck!
      g.box(pierX - 4, DECK_Y + 6, pZ0, pierX + 4, 68, pZ1, basaltXY, 'stone');
      g.box(pierX - 5, 35, pZ0, pierX + 5, 38, pZ1, darkIron, 'iron');
      g.box(pierX - 5, 52, pZ0, pierX + 5, 55, pZ1, dwarvenBronze, 'brass');
      g.box(pierX - 5, 69, pZ0, pierX + 5, 73, pZ1, forgedSteel, 'forged_metal');
      // Twin glowing amber signal lamps crowning ALL 4 portal corners (`exact Y_MAX = 87`!)
      drawAmberSignalLamp(g, pierX, 74, tz, darkIron, forgedSteel, dwarvenBronze, amberGlass, amberSignalGlow, Y_MAX);
    }

    // Overhead riveted iron Portal Arch Beam connecting left/right portal piers (clear >= 2.25m!)
    g.box(pierX - 4, 68, cz - TRUSS_Z_OFF - 1, pierX + 4, 74, cz + TRUSS_Z_OFF, darkIron, 'iron');
    g.box(pierX - 4, 74, cz - TRUSS_Z_OFF, pierX + 4, 75, cz + TRUSS_Z_OFF - 1, dwarvenBronze, 'brass');
    // Corner gusset plates framing portal archway safely ABOVE 2.20m clear height (y >= 67)
    for (const sz of [-1, 1]) {
      drawBeam6(g, pierX - 2, 67, cz + sz * 21, pierX - 2, 72, cz + sz * 15, forgedSteel, 'forged_metal', 4, 1, 1);
    }
    // Proud sculpted bronze anvil keystone crest on BOTH West & East portal faces!
    drawAnvilCrest(g, pierX + sx * 4, 72, cz, 'x', sx, dwarvenBronze, darkIron, amberSignalGlow);
    // Grounded 2-vox ramp approach threshold locking exact X_MIN/X_MAX (zero detached pebble!)
    const ex0 = sx < 0 ? X_MIN : X_MAX - 1;
    g.box(ex0, 0, cz - 20, ex0 + 1, 2, cz + 19, basaltXY, 'stone');
    g.box(ex0, 3, cz - 18, ex0 + 1, 3, cz + 17, flagstoneXZ, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Riveted Dark-Iron & Bronze Arched Through-Truss (2-Vox Thick Diagonal Web!)
  // ---------------------------------------------------------------------------
  const bayNodes = [-56, -42, -28, -14, 0, 14, 28, 42, 56];

  for (const sz of [-1, 1]) {
    const tz = cz + sz * TRUSS_Z_OFF;

    // Lower continuous riveted iron box-girder chord running beside carriageway deck
    g.box(cx - TRUSS_X_HALF, DECK_Y - 4, tz - 2, cx + TRUSS_X_HALF, DECK_Y + 2, tz + 1, darkIron, 'iron');
    g.box(cx - TRUSS_X_HALF, DECK_Y - 3, tz + (sz > 0 ? 2 : -3), cx + TRUSS_X_HALF, DECK_Y - 2, tz + (sz > 0 ? 2 : -3), forgedSteel, 'forged_metal');

    // Continuous thick parabolic upper arched truss chord (3x3 cross section + bronze rivet row!)
    const archSegs = 68;
    let prevX = -TRUSS_X_HALF;
    let prevY = upperArchY(prevX);
    for (let i = 1; i <= archSegs; i += 1) {
      const t = i / archSegs;
      const dx = -TRUSS_X_HALF + t * (TRUSS_X_HALF * 2);
      const y = upperArchY(dx);
      drawBeam6(g, cx + prevX, prevY - 1, tz - 2, cx + dx, y - 1, tz - 2, darkIron, 'iron', 1, 2, 3);
      drawBeam6(g, cx + prevX, y + 2, tz - 1, cx + dx, y + 2, tz - 1, forgedSteel, 'forged_metal', 1, 0, 1);
      // Raised bronze rivet heads studding outer chord flange every ~6 vox
      if (i % 4 === 0) {
        const rivetZ = sz > 0 ? tz + 2 : tz - 3;
        g.box(Math.round(cx + dx), y, rivetZ, Math.round(cx + dx) + 1, y + 1, rivetZ, dwarvenBronze, 'brass');
      }
      prevX = dx;
      prevY = y;
    }

    // Thick 2-vox vertical hangers & bolted diagonal truss X-webbing between bay nodes!
    for (let i = 0; i < bayNodes.length; i += 1) {
      const dx0 = bayNodes[i];
      const topY0 = upperArchY(dx0);
      const x0 = cx + dx0;

      // Vertical heavy forged-iron stanchion column + bronze gusset plates top & bottom
      g.box(x0 - 1, DECK_Y + 1, tz - 1, x0 + 1, topY0, tz + 1, forgedSteel, 'forged_metal');
      g.box(x0 - 2, DECK_Y + 1, sz > 0 ? tz + 1 : tz - 2, x0 + 2, DECK_Y + 5, sz > 0 ? tz + 2 : tz - 1, dwarvenBronze, 'brass');
      g.box(x0 - 2, topY0 - 4, sz > 0 ? tz + 1 : tz - 2, x0 + 2, topY0 + 1, sz > 0 ? tz + 2 : tz - 1, dwarvenBronze, 'brass');

      if (i < bayNodes.length - 1) {
        const dx1 = bayNodes[i + 1];
        const topY1 = upperArchY(dx1);
        const x1 = cx + dx1;
        // Bold 2-vox thick bolted diagonal truss X-braces surviving LOD1 cleanly!
        drawBeam6(g, x0, DECK_Y + 3, tz - 1, x1 - 1, topY1 - 2, tz - 1, darkIron, 'iron', 1, 1, 2);
        drawBeam6(g, x1 - 1, DECK_Y + 3, tz - 1, x0, topY0 - 2, tz - 1, forgedSteel, 'forged_metal', 1, 1, 2);
        // Bronze bolted cross-intersection center boss plate
        const midX = Math.round((x0 + x1) * 0.5);
        const midY = Math.round((DECK_Y + 3 + (topY0 + topY1) * 0.5 - 2) * 0.5);
        g.box(midX - 1, midY - 1, tz - 2, midX + 1, midY + 1, tz + 2, dwarvenBronze, 'brass');
      }
    }

    // Proud bronze anvil keystone crest on BOTH outer midspan truss flanks!
    drawAnvilCrest(g, cx, upperArchY(0), tz + (sz > 0 ? 2 : -2), 'z', sz, dwarvenBronze, darkIron, amberSignalGlow);
  }

  // Overhead riveted iron sway cross-braces tying upper arch chords cleanly at >= 2.25m headroom!
  for (const dxOff of [-28, -14, 0, 14, 28]) {
    const sx = cx + dxOff;
    const beamY = upperArchY(dxOff) - 2;
    if (beamY < DECK_Y + 45) continue;
    g.box(sx - 2, beamY, cz - TRUSS_Z_OFF, sx + 2, beamY + 3, cz + TRUSS_Z_OFF - 1, darkIron, 'iron');
    if (dxOff === 0) {
      g.box(sx - 3, beamY - 1, cz - 4, sx + 3, beamY + 4, cz + 3, dwarvenBronze, 'brass');
    }
  }
  // Overhead diagonal X-braced wind ties between midspan cross-beams
  for (const dxA of [-28, -14, 0, 14]) {
    const dxB = dxA + 14;
    const yA = upperArchY(dxA) - 1;
    const yB = upperArchY(dxB) - 1;
    if (Math.min(yA, yB) < DECK_Y + 45) continue;
    drawBeam6(g, cx + dxA, yA, cz - 14, cx + dxB, yB, cz + 13, forgedSteel, 'forged_metal', 1, 1, 1);
    drawBeam6(g, cx + dxA, yA, cz + 13, cx + dxB, yB, cz - 14, forgedSteel, 'forged_metal', 1, 1, 1);
  }

  // ---------------------------------------------------------------------------
  // 3. Heavy Oiled-Oak & Forged-Iron Wagon Deck (`1.80m` Clear Width!)
  // ---------------------------------------------------------------------------
  for (let dx = -TRUSS_X_HALF - 2; dx <= TRUSS_X_HALF + 2; dx += 1) {
    const x = cx + dx;
    const isStringer = ((dx + 56) % 14) === 0;

    // Thick heavy timber plank deck with parallel forged-iron wagon track rails
    for (let z = cz - 18; z <= cz + 17; z += 1) {
      const dz = Math.abs(z - (cz - 0.5));
      const isRail = Math.abs(dz - 9.5) <= 1.0;
      g.set(x, DECK_Y - 1, z, darkIron(x, DECK_Y - 1, z), 'iron');
      g.set(x, DECK_Y, z, isRail ? forgedSteel(x, DECK_Y, z) : oiledOak(x, DECK_Y, z), isRail ? 'forged_metal' : 'timber');
    }

    // Transverse heavy under-deck iron I-beams & projecting oak endgrain cross-ties
    if (isStringer) {
      g.box(x - 1, DECK_Y - 5, cz - TRUSS_Z_OFF - 2, x + 1, DECK_Y - 2, cz + TRUSS_Z_OFF + 1, darkIron, 'iron');
      g.box(x - 1, DECK_Y - 4, cz - TRUSS_Z_OFF - 3, x + 1, DECK_Y - 2, cz - TRUSS_Z_OFF - 2, endgrainOak, 'endgrain');
      g.box(x - 1, DECK_Y - 4, cz + TRUSS_Z_OFF + 1, x + 1, DECK_Y - 2, cz + TRUSS_Z_OFF + 2, endgrainOak, 'endgrain');
    }
  }

  // Sweeping lower under-deck riveted steel arch brace spanning dry canyon gap below deck!
  for (const sz of [-1, 1]) {
    const fz = cz + sz * TRUSS_Z_OFF;
    drawBeam6(g, cx - TRUSS_X_HALF + 5, 7, fz - 1, cx - 22, DECK_Y - 4, fz - 1, forgedSteel, 'forged_metal', 1, 2, 1);
    drawBeam6(g, cx + TRUSS_X_HALF - 5, 7, fz - 1, cx + 22, DECK_Y - 4, fz - 1, forgedSteel, 'forged_metal', 1, 2, 1);
  }

  // Stepped under-deck riveted iron knee-brackets & recessed bronze deck ribs every 7 vox for rich silhouette & AO
  for (let dx = -TRUSS_X_HALF + 4; dx <= TRUSS_X_HALF - 4; dx += 7) {
    const bx = cx + dx;
    g.box(bx - 1, DECK_Y - 3, cz - TRUSS_Z_OFF + 1, bx + 1, DECK_Y - 2, cz + TRUSS_Z_OFF - 2, darkIron, 'iron');
    for (const sz of [-1, 1]) {
      const rz = cz + sz * 20;
      g.box(bx, DECK_Y + 1, rz - 1, bx + 1, DECK_Y + 2, rz + 1, dwarvenBronze, 'brass');
      g.box(bx - 1, DECK_Y - 5, sz > 0 ? cz + 19 : cz - 22, bx + 1, DECK_Y - 4, sz > 0 ? cz + 21 : cz - 20, forgedSteel, 'forged_metal');
    }
  }

  // Remove stray detached edge blocks; cutwaters and approach thresholds anchor exact 8.40 x 4.40 x 3.40m bounds.

  return g;
}

export function buildSurfaceSpans() {
  const deckTopM = +((DECK_Y + 1) * VOXEL_SIZE_METERS).toFixed(4);
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_west_approach`,
      minX: -4.2,
      maxX: -2.9,
      minZ: -0.9,
      maxZ: 0.9,
      topY: 0.65,
      bottomY: 0.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_deck_west`,
      minX: -2.9,
      maxX: 0.0,
      minZ: -0.9,
      maxZ: 0.9,
      topY: deckTopM,
      bottomY: +(deckTopM - 0.35).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_deck_east`,
      minX: 0.0,
      maxX: 2.9,
      minZ: -0.9,
      maxZ: 0.9,
      topY: deckTopM,
      bottomY: +(deckTopM - 0.35).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_east_approach`,
      minX: 2.9,
      maxX: 4.2,
      minZ: -0.9,
      maxZ: 0.9,
      topY: 0.65,
      bottomY: 0.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBridgeHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.14,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '铜砧玄武铆铁拱桥',
  nameEn: 'Copperanvil Basalt Truss Bridge',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  deckProbe: DECK_PROBE,
  buildVisual,
  build,
});

export default entry;
