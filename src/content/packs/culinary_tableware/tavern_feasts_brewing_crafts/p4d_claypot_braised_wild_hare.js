/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_claypot_braised_wild_hare.js
 * Session 5 Phase 4 - Wave P4F26 (Claypot Braised Wild Hare).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c7_tav_claypot_braised_wild_hare` (`pack_c7_tavern_feasts_brewing_crafts`):
 * - Wide earthy brown-glazed earthenware claypot with unglazed terracotta foot,
 *   twin side lug handles, and arched glazed lid leaning grounded beside it on
 *   a braided woven rush trivet (`matte_voxel` + `glazed_ceramic`), grounded
 *   strictly flush at y = 0 across both LOD0 and LOD1.
 * - Filled with rich dark-wine herb gravy (`translucent_crystal` sheen), tender
 *   braised wild hare leg and loin pieces, wine-stained pearl onions, roasted
 *   chestnut halves, dark juniper berries, fresh thyme sprigs, a rustic wooden
 *   serving spoon resting on the rim, and gentle rising translucent steam wisps.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_claypot_braised_wild_hare';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 42;
const GRID_D = 52;
const CX = 24;
const CZ = 26;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '瓦罐炖野兔',
  nameEn: 'Claypot Braised Wild Hare',
  category: 'small_prop',
  subCategory: 'culinary_tavern_stew',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'steaming_hot', foodSurfaceY: 0.078 }),
  serving: Object.freeze({ portions: 3, style: 'claypot_braise' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tavern', 'claypot', 'stew', 'wild_hare', 'braise', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.22, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.22, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Builds the braided woven rush trivet grounded strictly flush at gy = 0..2
 * across both LOD0 and LOD1.
 */
function buildWovenRushTrivet(g, pal, isLod1) {
  for (let y = 0; y <= 2; y += 1) {
    const rMax = y === 2 ? 17.8 : 18.6;
    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rMax) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const theta = Math.atan2(dz, dx);
        const braid = !isLod1 && Math.sin(r * 2.2 + theta * 12) > 0;
        const col = braid ? pal.rushLight(x, y, z) : pal.rushMid(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Builds the wide earthy brown-glazed claypot (`gy = 2..16`) with unglazed
 * terracotta foot, rounded glazed belly, rolled lip, and twin side lug handles.
 */
function buildWideClaypot(g, pal) {
  const profile = [
    [2, 11.4], [3, 12.6], [4, 13.6], [5, 14.5],
    [6, 15.1], [7, 15.5], [8, 15.6], [9, 15.5],
    [10, 15.2], [11, 14.8], [12, 14.3], [13, 13.9],
    [14, 13.7], [15, 14.2], [16, 14.4],
  ];

  for (const [y, rOut] of profile) {
    const rIn = y <= 4 ? 0 : Math.max(0, rOut - 1.75);
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || (rIn > 0 && r < rIn)) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (y <= 5) {
          g.set(x, y, z, pal.terracottaRaw(x, y, z), 'matte_voxel');
        } else {
          const isRim = y >= 15;
          const col = isRim ? pal.clayGlazeRim(x, y, z) : pal.clayGlazeMain(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Twin side clay lug handles at +/-Z (`dz = +/-15..17`, `gy = 11..13`)
  for (const side of [-1, 1]) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const arch = Math.abs(dx) <= 2 ? 1 : 0;
      for (let dr = 0; dr <= 2; dr += 1) {
        const x = CX + dx;
        const z = CZ + side * (15 + dr);
        const y = 11 + arch + (dr === 2 ? 0 : 1);
        if (inBounds(x, y, z)) {
          g.set(x, y, z, pal.clayGlazeMain(x, y, z), 'glazed_ceramic');
        }
        if (dr < 2 && inBounds(x, y - 1, z)) {
          g.set(x, y - 1, z, pal.clayGlazeMain(x, y - 1, z), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Builds the arched brown-glazed claypot lid leaning grounded at gy = 0 beside
 * the right shoulder of the pot (`CX + 18..31`).
 */
function buildLeaningClaypotLid(g, pal) {
  // Lid center tilted ~62 degrees so its bottom edge rests firmly at gy = 0
  const baseX = CX + 17;
  const baseY = 9;
  const baseZ = CZ;
  const tilt = 1.14; // ~65 deg from horizontal, leaning snugly against pot shoulder
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const rLid = 11.4;

  for (let u = -12; u <= 12; u += 1) {
    for (let v = -12; v <= 12; v += 1) {
      const r = Math.hypot(u, v);
      if (r > rLid) continue;
      // Arched dome thickness along lid normal
      const dome = Math.sqrt(Math.max(0, 1 - (r / rLid) * (r / rLid))) * 3.6;
      for (let d = 0; d <= 1; d += 1) {
        const nOff = dome + d * 0.9;
        // Local lid plane: u along tilted up-axis, v along Z, nOff outward along +X/+Y
        const wx = Math.round(baseX - u * cosT + nOff * sinT);
        const wy = Math.round(baseY + u * sinT + nOff * cosT);
        const wz = baseZ + v;
        if (wy < 0 || !inBounds(wx, wy, wz)) continue;
        const isFlange = d === 0 && r > rLid - 1.8;
        const col = isFlange ? pal.terracottaRaw(wx, wy, wz) : pal.clayGlazeMain(wx, wy, wz);
        g.set(wx, wy, wz, col, isFlange ? 'matte_voxel' : 'glazed_ceramic');
      }
    }
  }

  // Rounded clay lid knob protruding outward from the center of the arched dome
  for (let dr = 0; dr <= 3; dr += 1) {
    const rad = dr >= 2 ? 2.1 : 1.3;
    for (let du = -2; du <= 2; du += 1) {
      for (let dv = -2; dv <= 2; dv += 1) {
        if (Math.hypot(du, dv) > rad) continue;
        const nOff = 4.2 + dr;
        const wx = Math.round(baseX - du * cosT + nOff * sinT);
        const wy = Math.round(baseY + du * sinT + nOff * cosT);
        const wz = baseZ + dv;
        if (inBounds(wx, wy, wz)) {
          g.set(wx, wy, wz, pal.clayGlazeRim(wx, wy, wz), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Builds the rich dark-wine herb gravy (`gy = 11..12`, `translucent_crystal`
 * sheen) plus tender braised hare leg & loin pieces, pearl onions, chestnut
 * halves, juniper berries, and thyme sprigs.
 */
function buildBraisedHareStew(g, pal, isLod1) {
  // Rich dark-wine gravy pool filling the claypot (`gy = 11..12`)
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 12.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 12, z)) continue;
      g.set(x, 11, z, pal.wineGravyDeep(x, 11, z), 'glazed_ceramic');
      const isSheen = !isLod1 && ((dx * 19 + dz * 31) & 3) !== 0;
      g.set(
        x,
        12,
        z,
        isSheen ? pal.wineGravyGlaze(x, 12, z) : pal.wineGravyDeep(x, 12, z),
        isSheen ? 'translucent_crystal' : 'glazed_ceramic',
      );
    }
  }

  // Tender braised wild hare drumstick leg (`gy = 12..17`) with bone tip
  for (let s = -4; s <= 5; s += 1) {
    const isBone = s >= 4;
    const rSec = isBone ? 1.1 : s < 0 ? 2.6 + (s + 4) * 0.25 : 3.2 - s * 0.45;
    for (let dy = -2; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (Math.hypot(dy, dz) > rSec) continue;
        const x = CX - 3 + s;
        const y = 14 + Math.round(s * 0.28) + dy;
        const z = CZ - 2 + dz;
        if (y < 12 || !inBounds(x, y, z)) continue;
        if (isBone) {
          g.set(x, y, z, pal.boneIvory(x, y, z), 'matte_voxel');
        } else {
          const isGlazeTop = dy >= 1;
          g.set(
            x,
            y,
            z,
            isGlazeTop ? pal.hareGlaze(x, y, z) : pal.hareMeat(x, y, z),
            isGlazeTop ? 'glazed_ceramic' : 'matte_voxel',
          );
        }
      }
    }
  }

  // Three wine-lacquered braised hare loin chunks nestled in the gravy
  const loins = [
    { cx: CX + 5, cz: CZ + 2, rx: 3.3, ry: 2.2, rz: 2.7 },
    { cx: CX - 1, cz: CZ + 6, rx: 3.0, ry: 2.1, rz: 2.6 },
    { cx: CX + 4, cz: CZ - 6, rx: 2.9, ry: 2.0, rz: 2.4 },
  ];
  for (const l of loins) {
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const ell =
            (dx * dx) / (l.rx * l.rx) +
            ((dy - 1.0) * (dy - 1.0)) / (l.ry * l.ry) +
            (dz * dz) / (l.rz * l.rz);
          if (ell > 1.0) continue;
          const x = l.cx + dx;
          const y = 12 + dy;
          const z = l.cz + dz;
          if (!inBounds(x, y, z)) continue;
          const col = dy >= 2 ? pal.hareGlaze(x, y, z) : pal.hareMeat(x, y, z);
          g.set(x, y, z, col, dy >= 2 ? 'glazed_ceramic' : 'matte_voxel');
        }
      }
    }
  }

  // Five glossy wine-stained pearl onions (`gy = 12..15`)
  const onions = [
    [CX - 7, CZ + 4],
    [CX + 8, CZ - 2],
    [CX + 2, CZ + 8],
    [CX - 5, CZ - 7],
    [CX + 7, CZ + 6],
  ];
  for (const [ox, oz] of onions) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dy - 1, dz) > 1.55) continue;
          const x = ox + dx;
          const y = 12 + dy;
          const z = oz + dz;
          if (!inBounds(x, y, z)) continue;
          const col = dy === 2 ? pal.onionIvory(x, y, z) : pal.onionWineTint(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Four roasted chestnut halves (`gy = 12..15`)
  const chestnuts = [
    [CX - 8, CZ - 2],
    [CX + 1, CZ - 8],
    [CX + 9, CZ + 2],
    [CX - 5, CZ + 8],
  ];
  for (const [chx, chz] of chestnuts) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dy - 0.8, dz) > 1.5) continue;
          const x = chx + dx;
          const y = 12 + dy;
          const z = chz + dz;
          if (!inBounds(x, y, z)) continue;
          const col = dy === 2 ? pal.chestnutGold(x, y, z) : pal.chestnutSkin(x, y, z);
          g.set(x, y, z, col, dy === 2 ? 'matte_voxel' : 'glazed_ceramic');
        }
      }
    }
  }

  // Dark aromatic juniper berries + fresh green thyme sprigs
  const junipers = [
    [CX + 1, 13, CZ + 1],
    [CX - 3, 13, CZ + 4],
    [CX + 6, 13, CZ - 4],
    [CX - 2, 13, CZ - 5],
    [CX + 3, 13, CZ + 5],
  ];
  for (const [jx, jy, jz] of junipers) {
    if (inBounds(jx, jy, jz)) {
      g.set(jx, jy, jz, pal.juniperBerry(jx, jy, jz), 'glazed_ceramic');
    }
  }

  const thymeSprigs = [
    [[CX + 1, 15, CZ - 1], [CX + 2, 15, CZ - 2], [CX + 3, 16, CZ - 2], [CX + 4, 15, CZ - 3], [CX + 2, 16, CZ - 1]],
    [[CX - 4, 15, CZ + 2], [CX - 3, 15, CZ + 3], [CX - 2, 15, CZ + 3], [CX - 1, 15, CZ + 4]],
  ];
  for (const sprig of thymeSprigs) {
    for (const [tx, ty, tz] of sprig) {
      if (inBounds(tx, ty, tz)) {
        g.set(tx, ty, tz, pal.thymeLeaf(tx, ty, tz), 'matte_voxel');
      }
    }
  }
}

/**
 * Builds the rustic wooden serving spoon dipping into the claypot and resting
 * over the front-left rim (`gy = 12..21`, `matte_voxel`).
 */
function buildWoodenServingSpoon(g, pal) {
  // Spoon bowl partially submerged near (CX - 7, CZ + 5) rising along (-X, +Z)
  for (let s = 0; s <= 15; s += 1) {
    const sx = CX - 6 - Math.round(s * 0.65);
    const sz = CZ + 5 + Math.round(s * 0.52);
    const sy = 12 + Math.round(s * 0.56);
    const halfW = s <= 3 ? 2 : 1;
    for (let w = -halfW; w <= halfW; w += 1) {
      const x = sx + w;
      const z = sz;
      if (inBounds(x, sy, z)) {
        const col = s <= 2 ? pal.wineGravyDeep(x, sy, z) : pal.spoonWood(x, sy, z);
        g.set(x, sy, z, col, s <= 2 ? 'glazed_ceramic' : 'matte_voxel');
      }
    }
  }
}

/**
 * Builds gentle rising translucent steam wisps curling upward from the hot
 * claypot stew (`translucent_crystal`, LOD0 only).
 */
function buildSteamWisps(g, pal, isLod1) {
  if (isLod1) return;
  const plumes = [
    { x0: CX - 2, z0: CZ - 1, yStart: 18, yEnd: 36, ampX: 2.1, ampZ: 1.5, phase: 0.3 },
    { x0: CX + 4, z0: CZ + 2, yStart: 17, yEnd: 33, ampX: 1.6, ampZ: 1.8, phase: 2.2 },
    { x0: CX - 4, z0: CZ + 4, yStart: 18, yEnd: 31, ampX: 1.5, ampZ: 1.3, phase: 4.1 },
  ];

  for (const p of plumes) {
    for (let y = p.yStart; y <= p.yEnd; y += 1) {
      const t = (y - p.yStart) / Math.max(1, p.yEnd - p.yStart);
      const wx = Math.round(p.x0 + Math.sin(t * Math.PI * 2.1 + p.phase) * p.ampX);
      const wz = Math.round(p.z0 + Math.cos(t * Math.PI * 1.8 + p.phase) * p.ampZ);
      if (inBounds(wx, y, wz)) {
        g.set(wx, y, wz, pal.steamWisp(wx, y, wz), 'translucent_crystal');
      }
      if (t > 0.24 && t < 0.78 && inBounds(wx + 1, y, wz)) {
        g.set(wx + 1, y, wz, pal.steamWisp(wx + 1, y, wz), 'translucent_crystal');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel === 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, {
    pivotX: CX,
    pivotY: 0,
    pivotZ: CZ,
    lodStep: isLod1 ? 2 : 1,
  });

  const pal = {
    rushLight: paint('thatch', 0xd6b87c),
    rushMid: paint('timber', 0xb89658),
    terracottaRaw: paint('plaster', 0xa66242),
    clayGlazeMain: paint('glaze', 0x6b3a22),
    clayGlazeRim: paint('glaze', 0x874e30),
    wineGravyDeep: paint('glaze', 0x3b161a),
    wineGravyGlaze: paint('glaze', 0x5c2228),
    hareMeat: paint('plaster', 0x6e3722),
    hareGlaze: paint('glaze', 0x522216),
    boneIvory: paint('plaster', 0xebe2ce),
    onionIvory: paint('glaze', 0xe6d6d8),
    onionWineTint: paint('glaze', 0xa66e7a),
    chestnutGold: paint('plaster', 0xd6a64c),
    chestnutSkin: paint('glaze', 0x5c2f18),
    juniperBerry: paint('glaze', 0x262e4a),
    thymeLeaf: paint('silk', 0x436b32),
    spoonWood: paint('timber', 0xb68452),
    steamWisp: paint('glaze', 0xdfe9f0),
  };

  // 1. Woven rush trivet grounded at gy = 0..2
  buildWovenRushTrivet(g, pal, isLod1);

  // 2. Wide earthy brown-glazed claypot with lug handles
  buildWideClaypot(g, pal);

  // 3. Arched claypot lid leaning grounded beside the pot
  buildLeaningClaypotLid(g, pal);

  // 4. Rich dark-wine gravy, braised wild hare, pearl onions, chestnuts, juniper & thyme
  buildBraisedHareStew(g, pal, isLod1);

  // 5. Rustic wooden serving spoon
  buildWoodenServingSpoon(g, pal);

  // 6. Gentle rising translucent steam wisps
  buildSteamWisps(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.115, y: 0, z: -0.115 }),
  max: Object.freeze({ x: 0.215, y: 0.220, z: 0.115 }),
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
  name: '瓦罐炖野兔',
  nameEn: 'Claypot Braised Wild Hare',
  lore: '编织蒲草隔热垫上端放着宽口褐釉土陶瓦罐，拱形陶盖斜倚罐侧，罐内浓郁红酒香草浓汁泛着油亮光泽，炖煮着软烂野兔腿与里脊、珍珠小洋葱、板栗仁、杜松子与百里香枝，罐缘搭有木勺，热气袅袅升腾。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tavern', 'claypot', 'stew', 'wild_hare', 'feast']),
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
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'translucent_crystal']),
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
