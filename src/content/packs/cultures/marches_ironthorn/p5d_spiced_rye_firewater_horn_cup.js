/**
 * @file src/content/packs/cultures/marches_ironthorn/p5d_spiced_rye_firewater_horn_cup.js
 * Session 5 Phase 5 (Wave P5F04 / Seat neon02) standalone Culinary V3.2 module:
 * `c3_it_dish_spiced_rye_firewater_horn_cup` (pack_c3_culture_marches_ironthorn).
 *
 * Sculpted Iron-Claw Stand Oxhorn Cup of Northern Spiced Rye Firewater
 * (`铁座牛角杯北境烈性黑麦烧酒` / `Iron-Stand Oxhorn Cup Northern Spiced Rye Firewater`):
 * - Heavy charred-pine tavern plank tray with hammered black-iron corner brackets
 *   grounded strictly flush at y = 0 (`matte_voxel`, `metallic_forged`).
 * - Three-claw forged black-iron cradle stand holding a sweeping dark-brown
 *   steppe oxhorn drinking cup with natural bone striations, riveted forged-iron
 *   rim collar, and a mid-horn iron rune hoop inlaid with warm ember-amber runes
 *   (`metallic_forged`, `matte_voxel`, `emissive_rune`).
 * - Brimming with fiery amber spiced rye firewater (`translucent_crystal`)
 *   garnished with frost-pine needle sprigs.
 * - Accompanied on the wooden tray by thick rustic dark rye bread chunks and
 *   fanned slices of air-dried smoked meat (`matte_voxel`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_it_dish_spiced_rye_firewater_horn_cup';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_marches_ironthorn';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 40;
const GRID_D = 44;

const HORN_Z = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铁座牛角杯北境烈性黑麦烧酒',
  nameEn: 'Iron-Stand Oxhorn Cup Northern Spiced Rye Firewater',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.186 }),
  serving: Object.freeze({ portions: 1, style: 'iron_stand_oxhorn_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['oxhorn', 'firewater', 'rye_spirit', 'iron_stand', 'ironthorn', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.21, 0.20]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.21, 0.20]),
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
 * Stamps the heavy northern charred-pine plank tray grounded flush at gy = 0
 * with hammered black-iron corner brackets.
 */
function buildNorthernPlankTray(g, pal) {
  const minX = 4;
  const maxX = 57;
  const minZ = 6;
  const maxZ = 37;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 4 && z < minZ + 4 ? Math.hypot(minX + 4 - x, minZ + 4 - z) : 0) ||
          (x > maxX - 4 && z < minZ + 4 ? Math.hypot(x - (maxX - 4), minZ + 4 - z) : 0) ||
          (x < minX + 4 && z > maxZ - 4 ? Math.hypot(minX + 4 - x, z - (maxZ - 4)) : 0) ||
          (x > maxX - 4 && z > maxZ - 4 ? Math.hypot(x - (maxX - 4), z - (maxZ - 4)) : 0);
        if (cornerDist > 4.2 - inset * 0.4) continue;

        const isCornerIron =
          y === 2 &&
          ((x <= minX + 3 || x >= maxX - 3) && (z <= minZ + 3 || z >= maxZ - 3));
        if (isCornerIron) {
          const isRivet = (x === minX + 2 || x === maxX - 2) && (z === minZ + 2 || z === maxZ - 2);
          setSafe(g, x, y, z, isRivet ? pal.ironEdge(x, y, z) : pal.ironForged(x, y, z), 'metallic_forged');
          continue;
        }

        const isBorder = x === minX || x === maxX || z === minZ || z === maxZ;
        const isSeam = y === 2 && (z === 16 || z === 27);
        const col = y === 0 || isBorder || isSeam
          ? pal.trayDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.6 ? pal.trayWarm(x, y, z) : pal.trayBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Parametric centerline & outer radius of the curved steppe oxhorn (t in [0, 1]):
 * t = 0: pointed dark tip curled up on the left (x = 9, y = 13)
 * t = 0.38: low belly resting in the iron claw cradle (x = 18, y = 9.5)
 * t = 1.0: wide open drinking rim pointing up-right (x = 26, y = 32)
 */
function hornPoint(t) {
  // Quadratic/cubic smooth sweep in XY plane
  const u = 1 - t;
  const x = u * u * u * 9 + 3 * u * u * t * 14 + 3 * u * t * t * 25 + t * t * t * 26;
  const y = u * u * u * 14 + 3 * u * u * t * 6.5 + 3 * u * t * t * 14 + t * t * t * 32;
  const r = 1.15 + Math.pow(t, 1.12) * 5.65; // 1.15 -> 6.80 voxels
  return { x, y, r };
}

/**
 * Sculpts the forged black-iron three-claw cradle stand supporting the curved oxhorn.
 */
function buildIronClawStand(g, pal) {
  const sx = 21;
  const sz = HORN_Z;

  // 1. Heavy forged iron base ring & three flared beast-claw feet (gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    const rOut = y === 3 ? 7.8 : (y === 4 ? 6.8 : 5.8);
    const rIn = y === 3 ? 4.4 : 4.2;
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = sx + dx;
        const z = sz + dz;
        const col = y === 5 ? pal.ironEdge(x, y, z) : pal.ironForged(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Three forged talon feet extending outward at 0, 120, 240 deg on y = 3..4
  const clawAngles = [0.15, 2.25, -1.95];
  for (const ang of clawAngles) {
    for (let step = 4; step <= 9; step += 1) {
      const cx = Math.round(sx + Math.cos(ang) * step);
      const cz = Math.round(sz + Math.sin(ang) * step);
      const cy = step <= 7 ? 4 : 3;
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > 1) continue;
          const x = cx + dx;
          const z = cz + dz;
          setSafe(g, x, 3, z, pal.ironDark(x, 3, z), 'metallic_forged');
          if (cy === 4) {
            setSafe(g, x, 4, z, pal.ironEdge(x, 4, z), 'metallic_forged');
          }
        }
      }
    }
  }

  // 2. Twin rising forged-iron cradle yokes gripping the horn belly (gy = 5..17)
  const yokes = [
    { xBase: 17, yTop: 14, halfSpanZ: 4.5 },
    { xBase: 25, yTop: 18, halfSpanZ: 5.5 },
  ];
  for (const yk of yokes) {
    // Central riser stem
    for (let y = 5; y <= yk.yTop - 5; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        setSafe(g, yk.xBase, y, sz + dz, pal.ironForged(yk.xBase, y, sz + dz), 'metallic_forged');
        setSafe(g, yk.xBase - 1, y, sz + dz, pal.ironDark(yk.xBase - 1, y, sz + dz), 'metallic_forged');
      }
    }
    // Curved U-cradle prongs wrapping +/-Z around the horn
    for (let a = -12; a <= 12; a += 1) {
      const theta = (a / 12) * (Math.PI * 0.56);
      const pz = Math.round(sz + Math.sin(theta) * yk.halfSpanZ);
      const py = Math.round(yk.yTop - Math.cos(theta) * (yk.halfSpanZ * 0.95));
      for (let dx = -1; dx <= 0; dx += 1) {
        const x = yk.xBase + dx;
        const isTip = Math.abs(a) >= 10;
        const col = isTip ? pal.ironEdge(x, py, pz) : pal.ironForged(x, py, pz);
        setSafe(g, x, py, pz, col, 'metallic_forged');
        setSafe(g, x, py - 1, pz, pal.ironDark(x, py - 1, pz), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the sweeping steppe oxhorn drinking cup with forged-iron rim collar,
 * rune-inlaid mid-hoop, fiery amber rye firewater surface, and frost-pine sprigs.
 */
function buildOxhornCup(g, pal) {
  const steps = 110;

  // 1. Solid outer sweep of curved oxhorn + iron bands + rune inlays
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = hornPoint(t);
    const pNext = hornPoint(Math.min(1, t + 0.01));
    let tx = pNext.x - p.x;
    let ty = pNext.y - p.y;
    const tLen = Math.hypot(tx, ty) || 1;
    tx /= tLen;
    ty /= tLen;
    // Normal in XY plane
    const nx = -ty;
    const ny = tx;

    const isTipCap = t <= 0.07;
    const isRuneBand = t >= 0.54 && t <= 0.64;
    const isRimCollar = t >= 0.89;
    const rOut = p.r + (isRuneBand || isRimCollar ? 0.55 : 0);
    const span = Math.ceil(rOut) + 1;

    for (let a = -span; a <= span; a += 1) {
      for (let b = -span; b <= span; b += 1) {
        const d = Math.hypot(a, b);
        if (d > rOut) continue;
        const x = Math.round(p.x + nx * a);
        const y = Math.round(p.y + ny * a);
        const z = Math.round(HORN_Z + b);
        if (y < 3) continue;

        const ang = Math.atan2(b, a);

        if (isTipCap) {
          setSafe(g, x, y, z, pal.ironEdge(x, y, z), 'metallic_forged');
        } else if (isRimCollar) {
          const isRivet = t >= 0.93 && t <= 0.96 && Math.abs(Math.sin(ang * 4)) < 0.16 && d >= rOut - 0.9;
          const col = isRivet
            ? pal.brassAccent(x, y, z)
            : (t > 0.97 ? pal.ironEdge(x, y, z) : pal.ironForged(x, y, z));
          setSafe(g, x, y, z, col, 'metallic_forged');
        } else if (isRuneBand) {
          // Forged iron hoop with glowing ember-amber rune glyphs around the front & sides
          const isMidBand = t >= 0.57 && t <= 0.61;
          const runeSlot = Math.abs(Math.sin(ang * 3));
          const isRune = isMidBand && runeSlot < 0.24 && d >= rOut - 0.95;
          if (isRune) {
            setSafe(g, x, y, z, pal.runeEmber(x, y, z), 'emissive_rune');
          } else {
            const col = (t < 0.555 || t > 0.625) ? pal.ironEdge(x, y, z) : pal.ironForged(x, y, z);
            setSafe(g, x, y, z, col, 'metallic_forged');
          }
        } else {
          // Polished oxhorn with natural dark tip -> warm umber/bone striations
          const ribWave = Math.sin(t * 42 + ang * 2);
          let col;
          if (t < 0.28) {
            col = pal.hornTip(x, y, z);
          } else if (ribWave > 0.55 && t > 0.42) {
            col = pal.hornBoneStreak(x, y, z);
          } else {
            col = hash3(x, y, z) > 0.65 ? pal.hornWarm(x, y, z) : pal.hornDark(x, y, z);
          }
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // 2. Carve upper interior cavity of horn mouth & fill with fiery amber rye firewater
  const mouthCenter = hornPoint(0.95);
  const liquidY = 30;
  for (let i = Math.floor(steps * 0.52); i <= steps; i += 1) {
    const t = i / steps;
    const p = hornPoint(t);
    const pNext = hornPoint(Math.min(1, t + 0.01));
    let tx = pNext.x - p.x;
    let ty = pNext.y - p.y;
    const tLen = Math.hypot(tx, ty) || 1;
    tx /= tLen;
    ty /= tLen;
    const nx = -ty;
    const ny = tx;
    const rIn = Math.max(0, p.r - 1.55);
    const span = Math.ceil(rIn);

    for (let a = -span; a <= span; a += 1) {
      for (let b = -span; b <= span; b += 1) {
        if (Math.hypot(a, b) > rIn) continue;
        const x = Math.round(p.x + nx * a);
        const y = Math.round(p.y + ny * a);
        const z = Math.round(HORN_Z + b);
        if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) continue;
        if (y > liquidY) {
          g.clear(x, y, z);
        } else if (y >= liquidY - 2) {
          const h = hash3(x, y, z);
          const col = h > 0.68 ? pal.firewaterGold(x, y, z) : pal.firewaterAmber(x, y, z);
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else {
          setSafe(g, x, y, z, pal.firewaterDeep(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 3. Frost-pine sprig & tiny spice clove floating near the fiery amber rim (gy = 30..32)
  const mx = Math.round(mouthCenter.x);
  const pinePts = [
    [-2, 31, -1], [-1, 31, 0], [0, 31, 0], [1, 31, 1],
    [-1, 32, -2], [0, 32, -1], [1, 32, 0], [2, 31, 0],
  ];
  for (const [dx, y, dz] of pinePts) {
    setSafe(g, mx + dx, y, HORN_Z + dz, pal.pineNeedle(mx + dx, y, HORN_Z + dz), 'matte_voxel');
  }
}

/**
 * Sculpts the thick dark-crust rye bread chunks and fanned slices of air-dried
 * smoked meat resting on the right side of the wooden plank tray.
 */
function buildRyeBreadAndSmokedMeat(g, pal) {
  // 1. Two thick rustic dark rye bread chunks (x = 38..50, z = 10..21, gy = 3..9)
  const chunks = [
    { x0: 38, x1: 45, z0: 10, z1: 18, h: 6 },
    { x0: 44, x1: 52, z0: 14, z1: 21, h: 5 },
  ];
  for (const ch of chunks) {
    const cx = (ch.x0 + ch.x1) * 0.5;
    const cz = (ch.z0 + ch.z1) * 0.5;
    const rx = (ch.x1 - ch.x0) * 0.5 + 0.6;
    const rz = (ch.z1 - ch.z0) * 0.5 + 0.6;
    for (let y = 3; y <= 3 + ch.h; y += 1) {
      const topTaper = y >= 3 + ch.h - 1 ? 0.84 : 1.0;
      for (let z = ch.z0; z <= ch.z1; z += 1) {
        for (let x = ch.x0; x <= ch.x1; x += 1) {
          const d = Math.hypot((x - cx) / (rx * topTaper), (z - cz) / (rz * topTaper));
          if (d > 1.08) continue;
          const isCrust = y >= 3 + ch.h - 1 || x === ch.x0 || z === ch.z0 || d > 0.86;
          let col;
          if (isCrust) {
            const isFlour = y === 3 + ch.h && hash3(x, y, z) > 0.78;
            col = isFlour ? pal.ryeFlour(x, y, z) : pal.ryeCrust(x, y, z);
          } else {
            col = hash3(x, y, z) > 0.7 ? pal.ryeSeed(x, y, z) : pal.ryeCrumb(x, y, z);
          }
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // 2. Fanned slices of air-dried smoked meat / jerky (x = 37..53, z = 24..34, gy = 3..6)
  const slices = [
    { ox: 41, oz: 27, y0: 3, tilt: 0 },
    { ox: 45, oz: 29, y0: 4, tilt: 1 },
    { ox: 49, oz: 30, y0: 3, tilt: -1 },
  ];
  for (const sl of slices) {
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dx / 4.4, dz / 2.4) > 1.0) continue;
        const x = sl.ox + dx;
        const z = sl.oz + dz + Math.round(dx * 0.25 * sl.tilt);
        for (let dy = 0; dy <= 1; dy += 1) {
          const y = sl.y0 + dy;
          const isEdge = Math.abs(dx) >= 3 || Math.abs(dz) >= 2;
          const isMarble = !isEdge && Math.abs((dx + dz) % 4) === 0 && hash3(x, y, z) > 0.45;
          const col = isEdge
            ? pal.meatBark(x, y, z)
            : (isMarble ? pal.meatFat(x, y, z) : pal.meatSmoked(x, y, z));
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    trayBase: paint('timber', 0x543824),
    trayWarm: paint('timber', 0x6e4b31),
    trayDark: paint('timber', 0x332014),

    ironForged: paint('metal', 0x2a2f38),
    ironEdge: paint('metal', 0x525b69),
    ironDark: paint('metal', 0x1a1d24),
    brassAccent: paint('metal', 0xc9963a),

    hornTip: paint('timber', 0x261a14),
    hornDark: paint('timber', 0x4a2f1d),
    hornWarm: paint('timber', 0x734a2c),
    hornBoneStreak: paint('plaster', 0xc7ab83),

    runeEmber: paint('glaze', 0xff8a24),

    firewaterAmber: paint('glaze', 0xd46211),
    firewaterGold: paint('glaze', 0xffaa2b),
    firewaterDeep: paint('glaze', 0x802e06),
    pineNeedle: paint('plaster', 0x2f6b3c),

    ryeCrust: paint('timber', 0x3d2415),
    ryeCrumb: paint('timber', 0x78543a),
    ryeSeed: paint('plaster', 0x9e7d5e),
    ryeFlour: paint('plaster', 0xdcd2be),

    meatSmoked: paint('plaster', 0x7a221d),
    meatBark: paint('timber', 0x3b120e),
    meatFat: paint('plaster', 0xe0c8b0),
  };

  // 1. Heavy northern charred-pine plank tray grounded flush at gy = 0
  buildNorthernPlankTray(g, pal);

  // 2. Forged black-iron three-claw cradle stand
  buildIronClawStand(g, pal);

  // 3. Curved oxhorn drinking cup with iron rim, rune hoop & fiery rye firewater
  buildOxhornCup(g, pal);

  // 4. Rustic dark rye bread chunks & air-dried smoked meat slices
  buildRyeBreadAndSmokedMeat(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.096 }),
  max: Object.freeze({ x: 0.162, y: 0.21, z: 0.096 }),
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
  name: '铁座牛角杯北境烈性黑麦烧酒',
  nameEn: 'Iron-Stand Oxhorn Cup Northern Spiced Rye Firewater',
  lore: '以黑铁三爪底座托起的打磨荒原牦牛角饮杯，杯口包镶铆钉铁箍、腰箍嵌暖金符文，盛满浸过寒松嫩芽的琥珀烈性黑麦烧酒，旁配风干熏肉片与粗粮黑麦面包块木托盘。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'oxhorn', 'firewater', 'rye_spirit', 'ironthorn']),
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
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'emissive_rune']),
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
