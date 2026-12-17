/**
 * @file src/content/packs/culinary_tableware/p4d_castiron_skillet_sausage_butter_mash.js
 * Session 5 Phase 4 (Wave P4F22 / Seat neon02) standalone Culinary V3.2 module:
 * `c5_cul_castiron_skillet_sausage_butter_mash` (pack_c2_culinary_tableware_feasts).
 *
 * Sculpted Cast-Iron Skillet Sausage & Butter Mash (`铸铁煎锅香肠黄油土豆泥` / `Cast-Iron Skillet Sausage & Butter Mash`):
 * - Heavy round dark-walnut trivet grounded strictly flush at y = 0 (`matte_voxel`),
 *   supporting a seasoned matte-black cast-iron skillet with side pour spouts,
 *   helper tab, and a long forged handle with teardrop hanging hole (`metallic_forged`).
 * - Filled with swirled creamy ivory-gold whipped buttered mashed potatoes and
 *   a central glossy caramelized onion-gravy well (`glazed_ceramic`), crowned
 *   with three plump seared coiled tavern pork sausages, bright chopped green
 *   chives, and rising translucent steam wisps (`translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_cul_castiron_skillet_sausage_butter_mash';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 26;
const GRID_D = 50;
const CX = 25;
const CZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铸铁煎锅香肠黄油土豆泥',
  nameEn: 'Cast-Iron Skillet Sausage & Butter Mash',
  category: 'small_prop',
  subCategory: 'culinary_skillet',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 2, style: 'cast_iron_skillet' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['skillet', 'sausage', 'mash', 'butter', 'feast', 'tavern', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.14, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.14, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Stamps the round dark-walnut wooden trivet grounded strictly flush at gy = 0.
 */
function buildWalnutTrivet(g, pal, isLod1) {
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 18.2],
      [1, 19.2],
      [2, 18.8],
    ],
    pal.walnutBase,
    'matte_voxel',
  );

  for (let dz = -20; dz <= 20; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 19.2) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (r >= 17.8) {
        setSafe(g, x, 1, z, pal.walnutDark(x, 1, z), 'matte_voxel');
        if (r <= 18.8) setSafe(g, x, 2, z, pal.walnutDark(x, 2, z), 'matte_voxel');
      } else if (!isLod1 && (Math.abs(dz) === 6 || Math.abs(dz) === 12)) {
        setSafe(g, x, 2, z, pal.walnutDark(x, 2, z), 'matte_voxel');
      } else if (hash3(x, 2, z >> 2) > 0.72) {
        setSafe(g, x, 2, z, pal.walnutLight(x, 2, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the heavy cast-iron skillet with sloped walls, twin side pour spouts,
 * opposite helper tab, and long forged skillet handle (`metallic_forged`).
 */
function buildCastIronSkillet(g, pal) {
  // 1. Thick cast-iron skillet floor (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rOut = y === 3 ? 15.6 : 16.2;
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        setSafe(g, CX + dx, y, CZ + dz, pal.ironDark(CX + dx, y, CZ + dz), 'metallic_forged');
      }
    }
  }

  // 2. Sloped cast-iron sidewalls & flared lip (gy = 5..10) with twin side pour spouts at ±Z
  for (let y = 5; y <= 10; y += 1) {
    const t = (y - 5) / 5;
    const rOut = 16.4 + t * 1.8;
    const rIn = rOut - 1.8;
    const span = Math.ceil(rOut) + 2;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const ang = Math.atan2(dz, dx);
        // Subtle twin pour spouts at +Z (PI/2) and -Z (-PI/2)
        const spoutBoost = (y >= 8 && Math.abs(Math.abs(ang) - Math.PI / 2) < 0.22) ? 1.4 : 0;
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut + spoutBoost) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const col = y === 10 ? pal.ironEdge(x, y, z) : pal.ironBase(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Opposite helper tab handle at -X (x = 4..7, z = CZ-3..CZ+3, gy = 9..10)
  for (let y = 9; y <= 10; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let x = 4; x <= 7; x += 1) {
        if (x === 4 && Math.abs(dz) === 3) continue;
        const col = y === 10 ? pal.ironEdge(x, y, CZ + dz) : pal.ironDark(x, y, CZ + dz);
        setSafe(g, x, y, CZ + dz, col, 'metallic_forged');
      }
    }
  }

  // 4. Long forged cast-iron skillet handle extending along +X (x = 42..58, gy = 9..11)
  for (let x = 42; x <= 58; x += 1) {
    const t = (x - 42) / 16;
    const hw = t < 0.25 ? 2.4 - t * 2.0 : (t > 0.78 ? 2.3 : 1.9);
    const yBase = 9 + Math.round(t * 1.4);
    for (let dz = -3; dz <= 3; dz += 1) {
      if (Math.abs(dz) > hw) continue;
      // Classic teardrop hanging hole near handle tip (x = 54..56, dz = 0)
      if (x >= 54 && x <= 56 && dz === 0) continue;
      if (x === 58 && Math.abs(dz) >= 2) continue;
      const z = CZ + dz;
      setSafe(g, x, yBase, z, pal.ironDark(x, yBase, z), 'metallic_forged');
      setSafe(g, x, yBase + 1, z, Math.abs(dz) >= hw - 0.8 ? pal.ironEdge(x, yBase + 1, z) : pal.ironBase(x, yBase + 1, z), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the swirled creamy ivory-gold whipped buttered mashed potatoes,
 * central glossy onion-gravy well, 3 seared coiled tavern pork sausages,
 * chopped green chives, and translucent steam wisps.
 */
function buildMashSausagesAndSteam(g, pal, isLod1) {
  // 1. Swirled whipped buttered mashed potatoes filling the skillet (gy = 5..11)
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 15.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const ang = Math.atan2(dz, dx);

      // Gentle domed mash bed with spiral spoon-swirl ridges & central gravy crater
      const swirl = Math.sin(r * 1.15 - ang * 2.0) * 0.65;
      const dome = Math.cos((r / 15.6) * (Math.PI * 0.45)) * 2.6;
      const crater = r < 5.6 ? (1 - r / 5.6) * 2.2 : 0;
      const topY = Math.max(8, Math.round(8.2 + dome + swirl - crater));

      for (let y = 5; y <= topY; y += 1) {
        const isRidge = y === topY && swirl > 0.25 && r > 5.0;
        const h = hash3(x, y, z);
        const col = isRidge
          ? pal.mashCreamLight(x, y, z)
          : (h > 0.62 ? pal.mashButterGold(x, y, z) : pal.mashIvory(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }

      // Glossy caramelized onion-gravy pool filling the central crater well (r <= 5.4)
      if (r <= 5.4) {
        const gravyY = 10;
        for (let y = topY; y <= gravyY; y += 1) {
          const h = hash3(x, y, z);
          const isOnionBit = !isLod1 && y === gravyY && h > 0.82;
          const col = isOnionBit
            ? pal.onionCaramel(x, y, z)
            : (h > 0.45 ? pal.gravyAmber(x, y, z) : pal.gravyDark(x, y, z));
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Melting golden butter pat nestled on the edge of the gravy well
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      setSafe(g, CX + 3 + dx, 11, CZ - 2 + dz, pal.butterMelt(CX + 3 + dx, 11, CZ - 2 + dz), 'glazed_ceramic');
    }
  }

  // 2. Three plump seared coiled tavern pork sausages crowned atop the mash (gy = 10..15)
  const sausages = [
    { startAng: -2.4, endAng: -0.35, rad: 8.6, yLift: 12.2 },
    { startAng: 0.25, endAng: 2.25, rad: 8.4, yLift: 12.5 },
    { startAng: -1.1, endAng: 1.05, rad: 5.2, yLift: 13.4 },
  ];
  for (let sIdx = 0; sIdx < sausages.length; sIdx += 1) {
    const s = sausages[sIdx];
    const steps = 22;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const ang = s.startAng + (s.endAng - s.startAng) * t;
      const sx = CX + Math.cos(ang) * s.rad;
      const sz = CZ + Math.sin(ang) * s.rad;
      const sy = s.yLift + Math.sin(t * Math.PI) * 1.1;
      // Taper slightly at pinched sausage ends
      const endTaper = t < 0.12 ? 0.65 + (t / 0.12) * 0.35 : (t > 0.88 ? 0.65 + ((1 - t) / 0.12) * 0.35 : 1.0);
      const tubeR = 2.15 * endTaper;
      const isSearBand = !isLod1 && (i % 5 === 2);

      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            const d = Math.hypot(dx, dy, dz);
            if (d > tubeR) continue;
            const x = Math.round(sx + dx);
            const y = Math.round(sy + dy);
            const z = Math.round(sz + dz);
            const isTopGloss = dy >= 1 && d > tubeR - 0.85 && !isSearBand;
            if (isSearBand && dy >= 0) {
              setSafe(g, x, y, z, pal.sausageChar(x, y, z), 'matte_voxel');
            } else if (isTopGloss && hash3(x, y, z) > 0.45) {
              setSafe(g, x, y, z, pal.sausageGlaze(x, y, z), 'glazed_ceramic');
            } else {
              const col = hash3(x, y, z) > 0.5 ? pal.sausageRoast(x, y, z) : pal.sausageDeep(x, y, z);
              setSafe(g, x, y, z, col, 'matte_voxel');
            }
          }
        }
      }
    }
  }

  // 3. Chopped bright green chives sprinkled over the mash & gravy well
  const chiveSpots = [
    [-2, 1], [1, -3], [4, 2], [-5, -2], [-3, 5], [6, -4],
    [-8, 3], [2, 7], [-1, -7], [7, 5], [-6, -6], [0, 0],
    [3, 4], [-4, 2], [5, -1], [-2, -4],
  ];
  for (let i = 0; i < chiveSpots.length; i += 1) {
    if (isLod1 && i % 2 === 1) continue;
    const [dx, dz] = chiveSpots[i];
    const x = CX + dx;
    const z = CZ + dz;
    // Place chive speck right on the visible top surface
    for (let y = 14; y >= 9; y -= 1) {
      if (g.get(x, y, z) !== 0) {
        setSafe(g, x, y + 1, z, i % 3 === 0 ? pal.chiveBright(x, y + 1, z) : pal.chiveGreen(x, y + 1, z), 'matte_voxel');
        break;
      }
    }
  }

  // 4. Gentle translucent steam wisps curling above the hot skillet (gy = 16..24)
  const wisps = isLod1
    ? [{ bx: CX, bz: CZ, phase: 0.5, hMax: 6 }]
    : [
        { bx: CX - 3, bz: CZ - 2, phase: 0.3, hMax: 8 },
        { bx: CX + 4, bz: CZ + 2, phase: 2.2, hMax: 7 },
        { bx: CX - 1, bz: CZ + 4, phase: 4.1, hMax: 6 },
      ];
  for (const w of wisps) {
    for (let i = 0; i <= w.hMax; i += 1) {
      const sy = 16 + i;
      const sx = Math.round(w.bx + Math.sin(i * 0.7 + w.phase) * 1.5);
      const sz = Math.round(w.bz + Math.cos(i * 0.6 + w.phase) * 1.2);
      setSafe(g, sx, sy, sz, pal.steamMist(sx, sy, sz), 'translucent_crystal');
      if (i >= 2 && i <= w.hMax - 2) {
        setSafe(g, sx + 1, sy, sz, pal.steamSoft(sx + 1, sy, sz), 'translucent_crystal');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    walnutBase: paint('timber', 0x5c3c24),
    walnutLight: paint('timber', 0x785133),
    walnutDark: paint('timber', 0x3b2415),

    ironDark: paint('metal', 0x1d2026),
    ironBase: paint('metal', 0x2c303a),
    ironEdge: paint('metal', 0x48505e),

    mashIvory: paint('plaster', 0xf2e4bd),
    mashCreamLight: paint('plaster', 0xfaefd2),
    mashButterGold: paint('plaster', 0xe8cb7d),
    butterMelt: paint('glaze', 0xf5c842),

    gravyDark: paint('glaze', 0x451e0c),
    gravyAmber: paint('glaze', 0x6e3416),
    onionCaramel: paint('glaze', 0x995224),

    sausageRoast: paint('timber', 0x8f3e1a),
    sausageDeep: paint('timber', 0x66270e),
    sausageChar: paint('timber', 0x3b1508),
    sausageGlaze: paint('glaze', 0xb85826),

    chiveGreen: paint('silk', 0x3d9c3c),
    chiveBright: paint('silk', 0x73cc52),

    steamMist: paint('glaze', 0xf2f7fa),
    steamSoft: paint('glaze', 0xd8e5ec),
  };

  // 1. Round dark-walnut trivet grounded strictly flush at gy = 0
  buildWalnutTrivet(g, pal, isLod1);

  // 2. Heavy cast-iron skillet with pour spouts, helper tab & long forged handle
  buildCastIronSkillet(g, pal);

  // 3. Swirled buttered mash, onion-gravy well, 3 seared sausages, chives & steam
  buildMashSausagesAndSteam(g, pal, isLod1);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.165, y: 0, z: -0.120 }),
  max: Object.freeze({ x: 0.165, y: 0.150, z: 0.120 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '铸铁煎锅香肠黄油土豆泥',
  nameEn: 'Cast-Iron Skillet Sausage & Butter Mash',
  lore: '厚重黑铸铁长柄煎锅稳坐于胡桃木垫上，锅内满盛螺旋搅打的奶白金黄黄油土豆泥与焦糖洋葱浓汁凹池，顶上盘卧三根焦香微卷的酒馆烤猪肉肠，点缀翠绿细香葱碎与袅袅热气。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'skillet', 'sausage', 'mash', 'tavern_banquet']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 22000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'glazed_ceramic', 'translucent_crystal']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
