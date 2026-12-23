/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/p5r_run_traveler_prayer_cairn.js
 * Session 5 Phase 5 (Wave P5F16 / Seat neon02) standalone Part R relic module:
 * `c10_run_traveler_prayer_cairn` (`pack_c10_ancient_ruins_and_shrines`).
 *
 * Mountain-Pass Traveler Prayer Cairn (`旅人祈福堆`):
 * - Broad alpine scree and mossy boulder base grounded strictly flush at y = 0
 *   (`matte_voxel`).
 * - Seven organically balanced tiers of hand-stacked weathered white limestone and
 *   quartzite stones placed by generations of mountain-pass travelers, accented
 *   with alpine moss cushions, bright yellow mountain wildflowers in the crevices
 *   (`matte_voxel`), and a front flat blessing stone etched with a warm wayfarer
 *   rune (`emissive_rune`).
 * - Weathered pine flagstaff wedged into the crown stones with hammered brass
 *   binding rings, finial cap, and a hanging forged-bronze traveler prayer bell
 *   (`metallic_forged`).
 * - Solid micro-voxel sculpted wind-swept faded blue-and-white prayer flags
 *   streaming from the staff (pure solid micro-voxels).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c10_run_traveler_prayer_cairn';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_ancient_ruins_and_shrines';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 72;
const GRID_D = 44;

const CX = 22;
const CZ = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '旅人祈福堆',
  nameEn: 'Mountain-Pass Traveler Prayer Cairn',
  category: 'relic',
  subCategory: 'mountain_wayshrine',
  voxelSizeMeters: VOXEL_SIZE,
  altarHeightMeters: 0.42,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'cairn_front_pray',
      kind: 'pray_altar',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.76 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.46 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.84 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cairn_stone_ledge',
      kind: 'surface',
      socket: 'cairn_front_pray',
      at: Object.freeze([0, 0.36, 0.22]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['offering', 'stone', 'small_prop']),
      clearanceM: Object.freeze([0.28, 0.24, 0.20]),
    }),
  ]),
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
 * Stamps a rounded, slightly faceted weathered white-limestone boulder/slab.
 */
function paintCairnStone(g, cx, cy, cz, rx, ry, rz, pal, seed = 0) {
  const sx = Math.ceil(rx) + 1;
  const sy = Math.ceil(ry) + 1;
  const sz = Math.ceil(rz) + 1;
  for (let dy = -sy; dy <= sy; dy += 1) {
    for (let dz = -sz; dz <= sz; dz += 1) {
      for (let dx = -sx; dx <= sx; dx += 1) {
        const y = Math.round(cy + dy);
        if (y < 0) continue;
        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        const jitter = (hash3(x + seed * 17, y, z + seed * 31) - 0.5) * 0.16;
        // Slightly flattened top/bottom for believable hand-stacked cairn stones
        const d = Math.hypot(dx / rx, (dy / ry) * 1.06, dz / rz) + jitter;
        if (d > 1.0) continue;

        const isBottomShade = dy <= -Math.floor(ry * 0.55);
        const isTopSunlit = dy >= Math.floor(ry * 0.45);
        const h = hash3(x, y, z);
        let col;
        if (isBottomShade) {
          col = pal.stoneShadow(x, y, z);
        } else if (isTopSunlit && h > 0.35) {
          col = pal.stoneBright(x, y, z);
        } else if (h > 0.72) {
          col = pal.stoneBuff(x, y, z);
        } else {
          col = pal.stoneWhite(x, y, z);
        }
        setSafe(g, x, y, z, col, 'stone_ashlar');
      }
    }
  }
}

/**
 * Stamps the alpine scree plinth grounded flush at gy = 0 and the seven-tier
 * stacked white-stone prayer cairn with wayfarer rune stone & yellow wildflowers.
 */
function buildStackedWhiteStoneCairn(g, pal) {
  // 1. Broad irregular mountain-pass scree & mossy stone base grounded strictly at gy = 0..2
  for (let y = 0; y <= 2; y += 1) {
    const rx = y === 0 ? 19.5 : (y === 1 ? 18.2 : 16.5);
    const rz = y === 0 ? 18.5 : (y === 1 ? 17.2 : 15.5);
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const wobble = Math.sin(ang * 5 + 0.5) * 1.1 + Math.cos(ang * 3) * 0.8;
        const d = Math.hypot(dx / (rx + wobble), dz / (rz + wobble));
        if (d > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const h = hash3(x >> 1, y, z >> 1);
        const isMoss = y === 2 && d > 0.72 && h > 0.52;
        const col = isMoss
          ? pal.mossAlpine(x, y, z)
          : (y === 0 ? pal.screeDark(x, y, z) : (h > 0.55 ? pal.screeLight(x, y, z) : pal.screeBase(x, y, z)));
        setSafe(g, x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // 2. Foundation ring of heavy rounded white limestone boulders (gy = 2..13)
  const baseRing = [
    { dx: -7, dy: 6, dz: -6, rx: 7.4, ry: 5.4, rz: 6.8, s: 1 },
    { dx: 7, dy: 6, dz: -5, rx: 7.2, ry: 5.2, rz: 6.8, s: 2 },
    { dx: -8, dy: 6, dz: 5, rx: 6.8, ry: 5.0, rz: 6.5, s: 3 },
    { dx: 8, dy: 6, dz: 6, rx: 7.0, ry: 5.2, rz: 6.6, s: 4 },
    { dx: 0, dy: 7, dz: 8, rx: 7.6, ry: 5.4, rz: 5.8, s: 5 },
    { dx: 0, dy: 7, dz: -8, rx: 7.5, ry: 5.5, rz: 6.0, s: 6 },
    { dx: 0, dy: 8, dz: 0, rx: 9.8, ry: 6.4, rz: 9.2, s: 7 },
  ];
  for (const st of baseRing) {
    paintCairnStone(g, CX + st.dx, st.dy, CZ + st.dz, st.rx, st.ry, st.rz, pal, st.s);
  }

  // 3. Upper hand-stacked tapering tiers of flat & rounded white stones (gy = 13..42)
  const upperTiers = [
    // Tier 2 (gy ~ 14..21)
    { dx: -4, dy: 16, dz: -3, rx: 6.6, ry: 4.2, rz: 6.2, s: 11 },
    { dx: 5, dy: 16, dz: -2, rx: 6.2, ry: 4.0, rz: 5.8, s: 12 },
    { dx: -3, dy: 16, dz: 4, rx: 6.4, ry: 4.2, rz: 5.6, s: 13 },
    { dx: 4, dy: 17, dz: 4, rx: 5.8, ry: 3.8, rz: 5.4, s: 14 },
    // Tier 3 (gy ~ 21..27)
    { dx: -2, dy: 23, dz: -2, rx: 6.8, ry: 3.5, rz: 6.4, s: 15 },
    { dx: 3, dy: 23, dz: 2, rx: 6.0, ry: 3.4, rz: 5.8, s: 16 },
    // Tier 4 (gy ~ 27..32)
    { dx: 0, dy: 28, dz: 0, rx: 7.4, ry: 3.2, rz: 6.8, s: 17 },
    // Tier 5 (gy ~ 32..36)
    { dx: -1, dy: 33, dz: 1, rx: 5.8, ry: 2.6, rz: 5.4, s: 18 },
    // Tier 6 (gy ~ 36..39)
    { dx: 1, dy: 37, dz: 0, rx: 4.6, ry: 2.2, rz: 4.4, s: 19 },
    // Crown capstone (gy ~ 39..42)
    { dx: 0, dy: 40, dz: 0, rx: 3.8, ry: 1.8, rz: 3.6, s: 20 },
  ];
  for (const st of upperTiers) {
    paintCairnStone(g, CX + st.dx, st.dy, CZ + st.dz, st.rx, st.ry, st.rz, pal, st.s);
  }

  // 4. Small flat traveler wayfarer rune-stone propped at front mid-tier (+Z, gy = 14..21)
  const rz = CZ + 11;
  for (let y = 14; y <= 20; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx / 3.4, (y - 17) / 3.6) > 1.0) continue;
      setSafe(g, CX + dx, y, rz, pal.stoneBright(CX + dx, y, rz), 'stone_ashlar');
    }
  }
  // Subtle glowing amber wayfarer compass-star blessing rune on front face
  const runePts = [
    [0, 15], [0, 16], [0, 17], [0, 18], [0, 19],
    [-2, 17], [-1, 17], [1, 17], [2, 17],
    [-1, 18], [1, 18],
  ];
  for (const [dx, y] of runePts) {
    setSafe(g, CX + dx, y, rz + 1, pal.runeGold(CX + dx, y, rz + 1), 'emissive_rune');
  }

  // 5. Clusters of bright alpine yellow wildflowers & moss tucked into stone crevices
  const flowerTufts = [
    { x: CX - 10, y: 10, z: CZ + 8 },
    { x: CX + 9, y: 11, z: CZ + 9 },
    { x: CX - 7, y: 20, z: CZ + 6 },
    { x: CX + 7, y: 21, z: CZ + 5 },
    { x: CX + 6, y: 26, z: CZ - 5 },
    { x: CX - 6, y: 27, z: CZ - 4 },
    { x: CX - 13, y: 3, z: CZ + 10 },
    { x: CX + 13, y: 3, z: CZ + 8 },
  ];
  for (const ft of flowerTufts) {
    // Mossy green leaf tuft
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        setSafe(g, ft.x + dx, ft.y, ft.z + dz, pal.mossAlpine(ft.x + dx, ft.y, ft.z + dz), 'foliage_moss');
      }
    }
    // Sunny alpine yellow wildflower blooms perched atop stems
    setSafe(g, ft.x, ft.y + 1, ft.z, pal.flowerYellow(ft.x, ft.y + 1, ft.z), 'foliage_herb');
    setSafe(g, ft.x + 1, ft.y + 1, ft.z, pal.flowerGold(ft.x + 1, ft.y + 1, ft.z), 'foliage_herb');
    setSafe(g, ft.x - 1, ft.y + 1, ft.z + 1, pal.flowerYellow(ft.x - 1, ft.y + 1, ft.z + 1), 'foliage_herb');
    setSafe(g, ft.x, ft.y + 2, ft.z, pal.flowerBright(ft.x, ft.y + 2, ft.z), 'foliage_herb');
  }
}

/**
 * Sculpts the weathered pine prayer pole wedged into the crown stones, brass
 * binding rings, hanging bronze prayer bell, and solid micro-voxel wind-swept
 * faded blue-and-white prayer flags (pure solid micro-voxels).
 */
function buildPrayerPoleBellAndWindFlags(g, pal) {
  // 1. Weathered pine flagstaff rising from crown stones (gy = 38..70)
  for (let y = 38; y <= 70; y += 1) {
    const isRing = y === 44 || y === 53 || y === 67;
    const isFinial = y >= 69;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > (isRing ? 1.35 : 1.05)) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (isRing || isFinial) {
          setSafe(g, x, y, z, y === 70 || isRing ? pal.brassBright(x, y, z) : pal.brassAged(x, y, z), 'metallic_forged');
        } else {
          const col = (dx === 0 && dz === 0) ? pal.poleBase(x, y, z) : pal.poleWeathered(x, y, z);
          setSafe(g, x, y, z, col, 'timber_oak');
        }
      }
    }
  }

  // 2. Small forged-bronze traveler prayer bell hanging from a side bracket at y = 47..53 (-X)
  for (let dx = -4; dx <= -1; dx += 1) {
    setSafe(g, CX + dx, 53, CZ, pal.brassAged(CX + dx, 53, CZ), 'metallic_forged');
  }
  const bx = CX - 4;
  setSafe(g, bx, 52, CZ, pal.brassAged(bx, 52, CZ), 'metallic_forged');
  for (let y = 48; y <= 51; y += 1) {
    const rBell = y === 51 ? 1.1 : (y === 50 ? 1.4 : (y === 49 ? 1.7 : 2.0));
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > rBell) continue;
        const x = bx + dx;
        const z = CZ + dz;
        const col = y === 48 ? pal.brassBright(x, y, z) : pal.brassAged(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Main solid micro-voxel wind-swept faded blue-and-white prayer flag (gy = 56..67, x = CX+1..CX+26)
  for (let s = 1; s <= 26; s += 1) {
    const t = s / 26;
    const x = CX + s;
    // Graceful billowing wind wave in Z and slight aerodynamic droop in Y
    const waveZ = Math.round(Math.sin(t * Math.PI * 2.1) * 2.4 + t * 1.2);
    const droopY = Math.round(t * t * 2.8);
    const topY = 67 - droopY;
    const botY = 57 - droopY + Math.round(t * 2.0);
    // Swallowtail wind-frayed notch at trailing edge (s >= 22)
    const midY = (topY + botY) * 0.5;

    for (let y = botY; y <= topY; y += 1) {
      if (s >= 22 && Math.abs(y - midY) < (s - 21) * 0.85) continue;
      const z = CZ + waveZ;
      const relY = (y - botY) / Math.max(1, topY - botY);

      // Faded indigo-blue & bleached cream-white horizontal prayer stripes + diamond emblem
      let col;
      const isDiamond = Math.abs(s - 9) + Math.abs(y - Math.round(midY)) <= 2;
      if (isDiamond) {
        col = pal.flagBlueDeep(x, y, z);
      } else if (relY < 0.28 || relY > 0.72) {
        col = hash3(x, y, z) > 0.65 ? pal.flagBlueFade(x, y, z) : pal.flagBlueMid(x, y, z);
      } else {
        col = hash3(x, y, z) > 0.65 ? pal.flagWhiteShade(x, y, z) : pal.flagWhite(x, y, z);
      }
      setSafe(g, x, y, z, col, 'cloth_linen');
      // 2-voxel thickness along inner half for crisp visibility at LOD1
      if (s <= 18) {
        setSafe(g, x, y, z + 1, col, 'cloth_linen');
      }
    }
  }

  // 4. Lower slender faded blue-white prayer streamer ribbon (gy = 47..53, x = CX..CX+19)
  // Start at s = 0 with ramped waveZ so it overlaps solidly into the wooden flagpole collar (zero air gap).
  for (let s = 0; s <= 19; s += 1) {
    const t = s / 19;
    const x = CX + s;
    const ampRamp = Math.min(1, s / 4);
    const waveZ = Math.round((Math.cos(t * Math.PI * 2.2) * 2.0 - t * 1.0) * ampRamp);
    const droopY = Math.round(t * t * 3.2);
    // Keep brass binding ring at y = 53 intact on the pole center (s === 0)
    const topY = s === 0 ? 52 : (53 - droopY);
    const botY = 49 - droopY + Math.round(t * 1.5);
    for (let y = botY; y <= topY; y += 1) {
      const z = CZ + waveZ;
      const col = ((s >> 2) & 1) === 0 ? pal.flagWhite(x, y, z) : pal.flagBlueFade(x, y, z);
      setSafe(g, x, y, z, col, 'cloth_linen');
      if (s <= 12) {
        setSafe(g, x, y, z - 1, col, 'cloth_linen');
      }
      if (s <= 1) {
        setSafe(g, x, y, z + 1, col, 'cloth_linen');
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
    screeBase: paint('plaster', 0x7c8285),
    screeLight: paint('plaster', 0x9ea6ab),
    screeDark: paint('plaster', 0x52575c),

    stoneWhite: paint('plaster', 0xe0dfd8),
    stoneBright: paint('plaster', 0xf2f0e8),
    stoneBuff: paint('plaster', 0xc9c2b2),
    stoneShadow: paint('plaster', 0x9e9c94),

    mossAlpine: paint('plaster', 0x4c7a38),
    flowerYellow: paint('plaster', 0xf2c933),
    flowerBright: paint('plaster', 0xffe666),
    flowerGold: paint('plaster', 0xd99e1e),

    poleBase: paint('timber', 0x7d654b),
    poleWeathered: paint('timber', 0x594734),
    brassBright: paint('metal', 0xdeb047),
    brassAged: paint('metal', 0x9c7426),

    flagBlueDeep: paint('plaster', 0x3b5d85),
    flagBlueMid: paint('plaster', 0x5d82ad),
    flagBlueFade: paint('plaster', 0x89aac9),
    flagWhite: paint('plaster', 0xedeae0),
    flagWhiteShade: paint('plaster', 0xcfcbbd),

    runeGold: paint('glaze', 0xffb833),
  };

  // 1. Mountain-pass scree base & seven-tier white-stone prayer cairn grounded at gy = 0
  buildStackedWhiteStoneCairn(g, pal);

  // 2. Weathered pine prayer pole, brass rings, bronze bell & solid wind-swept flags
  buildPrayerPoleBellAndWindFlags(g, pal);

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
  min: Object.freeze({ x: -0.47, y: 0, z: -0.39 }),
  max: Object.freeze({ x: 0.47, y: 1.42, z: 0.39 }),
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
    tag: 'relic_shrine',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '旅人祈福堆',
  nameEn: 'Mountain-Pass Traveler Prayer Cairn',
  lore: '山口古道旁由历代商旅顺手添垒的七层风化白石祈福堆，正面嵌刻微光行旅符石，石隙点缀高山青苔与野黄花，顶端斜插包铜环木杆、挂青铜小铃并飘扬褪色蓝白风旗。',
  category: 'relic',
  domain: 'ancient_ruins_and_shrines',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'shrine', 'cairn', 'prayer_flag', 'mountain_pass', 'wayshrine']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 3,
    maxVertices: 45000,
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['foliage_herb', 'foliage_moss', 'stone_ashlar', 'metallic_forged', 'emissive_rune', 'timber_oak', 'cloth_linen']),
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
