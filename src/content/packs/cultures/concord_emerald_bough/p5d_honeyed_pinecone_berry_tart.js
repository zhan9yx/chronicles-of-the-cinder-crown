/**
 * @file src/content/packs/cultures/concord_emerald_bough/p5d_honeyed_pinecone_berry_tart.js
 * Session 5 Phase 5 (Wave P5F02 / Seat neon04) standalone dish_tableware module:
 * `c3_eb_dish_honeyed_pinecone_berry_tart` (`pack_c3_culture_concord_emerald_bough`).
 *
 * Bentwood Leaf-Platter Honeyed Pine-Nut Blueberry Tart (曲木叶盘松子蓝莓花蜜挞):
 * - Broadleaf birch-bentwood dessert platter with scalloped celadon-jade glazed
 *   rim strictly grounded at y = 0 (`matte_voxel` + `glazed_ceramic`).
 * - Golden fluted sawtooth-crimped pastry tart shell filled with toasted almond
 *   custard (`matte_voxel`), topped with overlapping caramelized pine-nut scales
 *   arranged in a pinecone rosette, plump wild blueberries and ruby forest berries
 *   (`glazed_ceramic`), glistening golden linden-honey glaze & drips
 *   (`translucent_crystal`), fresh emerald mint leaves, and a slender hammered
 *   brass dessert fork resting on the right ledge (`metallic_forged`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c3_eb_dish_honeyed_pinecone_berry_tart';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_concord_emerald_bough';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 22;
const GRID_D = 44;
const PLATTER_CX = 27;
const PLATTER_CZ = 22;
const TART_CX = 23;
const TART_CZ = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '曲木叶盘松子蓝莓花蜜挞',
  nameEn: 'Bentwood Leaf-Platter Honeyed Pine-Nut Blueberry Tart',
  category: 'small_prop',
  subCategory: 'forest_teahouse_pastry',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 2, style: 'bentwood_leaf_tart_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tart',
      'pastry',
      'pinecone',
      'pinenut',
      'blueberry',
      'honey',
      'teahouse',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.12, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.12, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel and color hex.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 1;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 1;
              let score = dy === 0 ? (2 - oy) : (oy + 1);
              if (matKey === 'metallic_forged') score += 3;
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Evaluates a normalized broadleaf platter SDF (< 1.0 inside the leaf).
 */
function leafPlatterMetric(x, z, scale) {
  const dx = (x - PLATTER_CX) / (23.0 * scale);
  const dz = (z - PLATTER_CZ) / (17.2 * scale);
  // Subtle taper toward the -X leaf tip and fuller lobe on +X
  const widthFactor = dx < 0 ? Math.max(0.42, 1.0 + dx * 0.45) : 1.0 - dx * 0.08;
  const angle = Math.atan2(dz, dx);
  const scallop = Math.cos(angle * 14) * 0.025;
  return Math.hypot(dx, dz / widthFactor) - scallop;
}

/**
 * Stamps the bentwood birch & celadon-rimmed broadleaf platter grounded
 * strictly at gy = 0..3.
 */
function buildLeafPlatter(g, pal) {
  for (let y = 0; y <= 3; y += 1) {
    const scale = y === 0 ? 0.94 : (y === 1 ? 0.99 : (y === 2 ? 1.02 : 1.04));
    for (let z = 2; z <= GRID_D - 3; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const m = leafPlatterMetric(x, z, scale);
        if (m > 1.0) continue;

        // Raised scalloped celadon-and-bentwood lip at gy = 2..3
        if (y === 2 && m < 0.84) continue;
        if (y === 3 && m < 0.90) continue;

        const isCeladonRim = y >= 2 || m >= 0.88;
        if (isCeladonRim) {
          const isHighlight = y === 3 && Math.sin(x * 0.4 + z * 0.3) > 0.25;
          const col = isHighlight ? pal.celadonLight(x, y, z)
            : (y === 3 ? pal.celadonMid(x, y, z) : pal.celadonDeep(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
          continue;
        }

        // Birch bentwood interior with carved central and lateral leaf veins
        const dz = Math.abs(z - PLATTER_CZ);
        const isMainVein = y === 1 && dz <= 0.7 && x >= 7 && x <= 46;
        const isSideVein = y === 1 && Math.abs((x - PLATTER_CX) * 0.55 - dz) % 6 < 0.8 && m < 0.82;
        let col = pal.birchMid(x, y, z);
        if (y === 0) col = pal.birchDark(x, y, z);
        else if (isMainVein || isSideVein) col = pal.birchVein(x, y, z);
        else if (hash3D(x, y, z, 19) > 0.72) col = pal.birchLight(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Short bentwood leaf-stem tab extending off the -X tip at gy = 1..2
  strand(
    g,
    [[3, 1, PLATTER_CZ], [1, 2, PLATTER_CZ]],
    (x, y, z) => pal.birchDark(x, y, z),
    0,
    'matte_voxel',
  );
}

/**
 * Stamps the golden fluted sawtooth-crimped pastry tart shell and rich
 * almond-frangipane custard bed (`gy = 2..8`).
 */
function buildFlutedTartShell(g, pal) {
  for (let y = 2; y <= 8; y += 1) {
    const baseR = y <= 3 ? 11.4 : 11.8 + (y - 3) * 0.28;
    const innerR = y <= 3 ? 0 : baseR - 2.1;
    const span = Math.ceil(baseR) + 2;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const flute = Math.cos(angle * 16) * 0.78;
        const effOut = baseR + flute;
        if (r > effOut) continue;

        const x = TART_CX + dx;
        const z = TART_CZ + dz;

        if (r >= innerR) {
          // Golden fluted sawtooth pastry crust
          const isToastedCrest = y >= 7 && r >= effOut - 1.2;
          const n = hash3D(x, y, z, 37);
          let col = pal.crustGold(x, y, z);
          if (isToastedCrest) col = pal.crustToasted(x, y, z);
          else if (y === 2 || n < 0.28) col = pal.crustDeep(x, y, z);
          else if (n > 0.76) col = pal.crustLight(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
        } else if (y >= 4 && y <= 6) {
          // Warm almond-custard tart filling bed
          const n = hash3D(x, y, z, 41);
          const col = y === 6 && n > 0.55 ? pal.custardCream(x, y, z) : pal.custardWarm(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Stamps layered caramelized pine-nut scales arranged in a pinecone rosette
 * crowning the center of the tart (`gy = 7..13`).
 */
function buildPineconeNutScales(g, pal) {
  const rings = [
    { radius: 8.6, count: 14, yBase: 7, scaleLen: 2.8, scaleW: 1.5, h: 2 },
    { radius: 5.8, count: 10, yBase: 8, scaleLen: 2.6, scaleW: 1.4, h: 2 },
    { radius: 3.1, count: 6, yBase: 10, scaleLen: 2.2, scaleW: 1.3, h: 2 },
  ];

  for (let rIdx = 0; rIdx < rings.length; rIdx += 1) {
    const ring = rings[rIdx];
    const phase = rIdx * 0.35;
    for (let i = 0; i < ring.count; i += 1) {
      const ang = (i / ring.count) * Math.PI * 2 + phase;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const sx = TART_CX + cosA * ring.radius;
      const sz = TART_CZ + sinA * ring.radius;

      for (let dy = 0; dy <= ring.h; dy += 1) {
        const y = ring.yBase + dy;
        const shrink = dy === ring.h ? 0.72 : 1.0;
        for (let u = -2; u <= 2; u += 1) {
          for (let v = -2; v <= 2; v += 1) {
            const ell = Math.hypot(u / (ring.scaleLen * shrink), v / (ring.scaleW * shrink));
            if (ell > 1.0) continue;
            const gx = Math.round(sx + u * cosA - v * sinA);
            const gz = Math.round(sz + u * sinA + v * cosA);
            const isTip = u >= 1 && dy === ring.h;
            const n = hash3D(gx, y, gz, 83 + rIdx);
            const col = isTip ? pal.pineTip(gx, y, gz)
              : (n > 0.52 ? pal.pineCaramel(gx, y, gz) : pal.pineRoast(gx, y, gz));
            g.set(gx, y, gz, col, 'glazed_ceramic');
          }
        }
      }
    }
  }

  // Central domed pinecone apex crown (gy = 11..13)
  for (let dy = 0; dy <= 2; dy += 1) {
    const rLim = dy === 0 ? 2.2 : (dy === 1 ? 1.6 : 0.9);
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > rLim) continue;
        const x = TART_CX + dx;
        const y = 11 + dy;
        const z = TART_CZ + dz;
        g.set(x, y, z, dy === 2 ? pal.pineTip(x, y, z) : pal.pineCaramel(x, y, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Stamps clusters of plump wild blueberries and ruby forest berries nestled
 * among the pine-nut rosette and rim, glazed with glistening linden honey.
 */
function buildBerriesHoneyAndMint(g, pal) {
  const berries = [
    // Deep indigo wild blueberries
    { dx: -7.5, dz: -4.2, y: 9, r: 1.75, kind: 'blue' },
    { dx: -5.2, dz: -6.8, y: 9, r: 1.65, kind: 'blue' },
    { dx: 6.8, dz: -5.4, y: 9, r: 1.75, kind: 'blue' },
    { dx: 8.2, dz: 2.8, y: 9, r: 1.7, kind: 'blue' },
    { dx: 3.4, dz: 7.8, y: 9, r: 1.75, kind: 'blue' },
    { dx: -6.4, dz: 6.2, y: 9, r: 1.7, kind: 'blue' },
    { dx: -2.6, dz: -3.2, y: 11, r: 1.55, kind: 'blue' },
    { dx: 3.2, dz: 2.4, y: 11, r: 1.6, kind: 'blue' },
    // Vivid ruby forest raspberries / red currants
    { dx: -8.2, dz: 1.2, y: 9, r: 1.7, kind: 'ruby' },
    { dx: 1.2, dz: -8.0, y: 9, r: 1.75, kind: 'ruby' },
    { dx: 6.4, dz: 6.2, y: 9, r: 1.65, kind: 'ruby' },
    { dx: -2.0, dz: 8.1, y: 9, r: 1.7, kind: 'ruby' },
    { dx: 2.5, dz: -2.8, y: 11, r: 1.55, kind: 'ruby' },
    { dx: -3.4, dz: 2.6, y: 11, r: 1.55, kind: 'ruby' },
  ];

  for (let i = 0; i < berries.length; i += 1) {
    const b = berries[i];
    const cx = Math.round(TART_CX + b.dx);
    const cz = Math.round(TART_CZ + b.dz);
    for (let dy = -1; dy <= 2; dy += 1) {
      const y = b.y + dy;
      const rLayer = dy === 2 ? b.r * 0.58 : (dy === -1 ? b.r * 0.72 : b.r);
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > rLayer) continue;
          const x = cx + dx;
          const z = cz + dz;
          const n = hash3D(x, y, z, 113 + i);
          let col;
          if (b.kind === 'blue') {
            col = dy === 2 && n > 0.45 ? pal.blueberryBloom(x, y, z)
              : (n > 0.5 ? pal.blueberryMid(x, y, z) : pal.blueberryDeep(x, y, z));
          } else {
            col = dy === 2 && n > 0.45 ? pal.rubyBright(x, y, z)
              : (n > 0.5 ? pal.rubyMid(x, y, z) : pal.rubyDeep(x, y, z));
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Glistening golden linden-blossom honey glaze ribbons & crust drips (`translucent_crystal`)
  const honeyRibbons = [
    [[TART_CX - 6, 10, TART_CZ - 1], [TART_CX - 1, 13, TART_CZ], [TART_CX + 5, 11, TART_CZ + 2]],
    [[TART_CX - 2, 11, TART_CZ - 6], [TART_CX, 14, TART_CZ], [TART_CX + 2, 11, TART_CZ + 6]],
    // Honey drips cascading down the fluted crust to the platter
    [[TART_CX + 10, 9, TART_CZ + 5], [TART_CX + 12, 6, TART_CZ + 6], [TART_CX + 12, 3, TART_CZ + 6]],
    [[TART_CX - 8, 9, TART_CZ + 8], [TART_CX - 9, 6, TART_CZ + 9], [TART_CX - 9, 3, TART_CZ + 10]],
    [[TART_CX + 4, 9, TART_CZ - 11], [TART_CX + 5, 6, TART_CZ - 12], [TART_CX + 5, 3, TART_CZ - 12]],
  ];

  for (let p = 0; p < honeyRibbons.length; p += 1) {
    strand(
      g,
      honeyRibbons[p],
      (x, y, z) => (y >= 12 ? pal.honeyBright(x, y, z) : pal.honeyAmber(x, y, z)),
      0,
      'translucent_crystal',
    );
  }

  // Fresh emerald mint leaves tucked on the upper-right tart crown and platter ledge
  const mintLeaves = [
    { x0: TART_CX + 4, y0: 11, z0: TART_CZ - 3, dirX: 1, dirZ: -0.7, lift: 2 },
    { x0: TART_CX + 5, y0: 11, z0: TART_CZ - 1, dirX: 1, dirZ: 0.4, lift: 2 },
    { x0: TART_CX + 12, y0: 2, z0: TART_CZ - 9, dirX: 0.8, dirZ: -0.6, lift: 1 },
  ];

  for (let m = 0; m < mintLeaves.length; m += 1) {
    const lf = mintLeaves[m];
    for (let t = 0; t <= 5; t += 1) {
      const halfW = t === 0 || t === 5 ? 0 : (t === 2 || t === 3 ? 1.6 : 1.0);
      const cx = lf.x0 + lf.dirX * t;
      const cz = lf.z0 + lf.dirZ * t;
      const cy = lf.y0 + Math.round((t / 5) * lf.lift);
      for (let w = -2; w <= 2; w += 1) {
        if (Math.abs(w) > halfW) continue;
        const gx = Math.round(cx - lf.dirZ * w);
        const gz = Math.round(cz + lf.dirX * w);
        const isVein = w === 0;
        const col = isVein ? pal.mintLight(gx, cy, gz)
          : (t >= 3 ? pal.mintBright(gx, cy, gz) : pal.mintDeep(gx, cy, gz));
        g.set(gx, cy, gz, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps a slender hammered brass dessert fork resting neatly along the right
 * ledge of the broadleaf platter (`metallic_forged`, gy = 2..3).
 */
function buildBrassDessertFork(g, pal) {
  const fx = 41;
  // Tapered handle shaft (z = 21..33, gy = 2)
  for (let z = 21; z <= 33; z += 1) {
    const halfW = z >= 31 ? 1 : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const x = fx + dx;
      const col = z >= 31 ? pal.brassBright(x, 2, z) : pal.brassMid(x, 2, z);
      g.set(x, 2, z, col, 'metallic_forged');
      if (z === 32 && dx === 0) {
        g.set(x, 3, z, pal.brassBright(x, 3, z), 'metallic_forged');
      }
    }
  }

  // Broadened fork shoulder (z = 18..20, gy = 2)
  for (let z = 18; z <= 20; z += 1) {
    const halfW = z === 20 ? 1 : 2;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const x = fx + dx;
      g.set(x, 2, z, pal.brassMid(x, 2, z), 'metallic_forged');
    }
  }

  // Three slender forward dessert tines (z = 12..17, gy = 2..3 tip lift)
  for (const dx of [-2, 0, 2]) {
    for (let z = 12; z <= 17; z += 1) {
      const x = fx + dx;
      const y = z <= 13 ? 3 : 2;
      g.set(x, y, z, z <= 14 ? pal.brassBright(x, y, z) : pal.brassDark(x, y, z), 'metallic_forged');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    birchDark: paint('timber', 0x8f6b47),
    birchMid: paint('timber', 0xc49f70),
    birchLight: paint('timber', 0xdebf93),
    birchVein: paint('timber', 0xa68055),

    celadonDeep: paint('glaze', 0x4b7d69),
    celadonMid: paint('glaze', 0x73a88e),
    celadonLight: paint('glaze', 0xa2ccb4),

    crustDeep: paint('plaster', 0xa36426),
    crustGold: paint('plaster', 0xd6963e),
    crustLight: paint('plaster', 0xebba65),
    crustToasted: paint('plaster', 0x7d4517),

    custardWarm: paint('plaster', 0xe8c982),
    custardCream: paint('plaster', 0xf7e3ab),

    pineRoast: paint('glaze', 0x7d431b),
    pineCaramel: paint('glaze', 0xb86827),
    pineTip: paint('glaze', 0xe09b43),

    blueberryDeep: paint('glaze', 0x1e2554),
    blueberryMid: paint('glaze', 0x334085),
    blueberryBloom: paint('glaze', 0x6274b8),

    rubyDeep: paint('glaze', 0x6b1122),
    rubyMid: paint('glaze', 0xa81c36),
    rubyBright: paint('glaze', 0xd93855),

    honeyAmber: paint('glaze', 0xd98718),
    honeyBright: paint('glaze', 0xffc63d),

    mintDeep: paint('plaster', 0x246b34),
    mintBright: paint('plaster', 0x3da34d),
    mintLight: paint('plaster', 0x7ad17b),

    brassDark: paint('metal', 0x8c6720),
    brassMid: paint('metal', 0xc49635),
    brassBright: paint('metal', 0xedd06b),
  };

  // 1. Bentwood birch & celadon-rimmed broadleaf platter grounded at gy = 0
  buildLeafPlatter(g, pal);

  // 2. Golden fluted sawtooth-crimped pastry tart shell & almond custard bed
  buildFlutedTartShell(g, pal);

  // 3. Layered caramelized pine-nut scales forming a pinecone rosette crown
  buildPineconeNutScales(g, pal);

  // 4. Wild blueberries, ruby forest berries, glistening linden honey & mint
  buildBerriesHoneyAndMint(g, pal);

  // 5. Slender hammered brass dessert fork resting along the right platter ledge
  buildBrassDessertFork(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving all silhouettes
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.156, y: 0, z: -0.114 }),
  max: Object.freeze({ x: 0.156, y: 0.09, z: 0.114 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '曲木叶盘松子蓝莓花蜜挞',
  nameEn: 'Bentwood Leaf-Platter Honeyed Pine-Nut Blueberry Tart',
  lore: '以翠绿阔叶曲木浅盘托载的酥脆林间果挞，烘烤松子仁与野生蓝莓浸满金黄椴树花蜜，是星露茶叙轩最受欢迎的茶点。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'tart',
    'pastry',
    'pinecone',
    'pinenut',
    'blueberry',
    'honey',
    'small_prop',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
