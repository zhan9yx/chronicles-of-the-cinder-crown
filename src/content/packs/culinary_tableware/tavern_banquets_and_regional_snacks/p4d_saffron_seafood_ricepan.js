/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_saffron_seafood_ricepan.js
 * Session 5 Phase 4 - Wave P4F17 (Saffron Seafood Rice Pan).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c11_snk_saffron_seafood_ricepan` (`pack_c11_tavern_banquets_and_regional_snacks`):
 * - Wide shallow twin-handled forged black-iron paella pan (`metallic_forged`)
 *   resting on a woven cork trivet grounded flush at y = 0 across both LOD0
 *   and LOD1.
 * - Brimming with golden saffron-stained rice studded with four curved coral-red
 *   whole prawns, five opened dark-blue mussel shells (`glazed_ceramic`) with
 *   bright orange meat, diced red bell peppers, sweet green peas, and two fresh
 *   lemon wedges, topped with light rising steam wisps (`translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_saffron_seafood_ricepan';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 26;
const GRID_D = 54;
const CX = 31;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '藏红花海鲜铁盘饭',
  nameEn: 'Saffron Seafood Rice Pan',
  category: 'small_prop',
  subCategory: 'culinary_paella',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.048 }),
  serving: Object.freeze({ portions: 4, style: 'paella_pan' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['paella', 'rice', 'seafood', 'saffron', 'banquet', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.14, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.14, 0.30]),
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
 * Builds the woven cork circular trivet grounded strictly flush at gy = 0..1
 * across both LOD0 and LOD1.
 */
function buildWovenCorkTrivet(g, pal) {
  for (let y = 0; y <= 1; y += 1) {
    for (let dz = -22; dz <= 22; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > (y === 0 ? 21.4 : 21.0)) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const braid = Math.floor(r * 0.7) % 2 === 0;
        const col = y === 0
          ? pal.corkDark(x, y, z)
          : (braid ? pal.corkLight(x, y, z) : pal.corkMid(x, y, z));
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the wide shallow twin-handled forged black-iron paella pan
 * (`metallic_forged`) seated cleanly on the woven cork trivet.
 */
function buildBlackIronPaellaPan(g, pal, isLod1) {
  // Flat forged-iron pan bottom seated on cork trivet (gy = 2..3)
  lathe(
    g,
    CX,
    CZ,
    [
      [2, 19.6],
      [3, 20.4],
    ],
    pal.ironDark,
    'metallic_forged',
  );

  // Gently flared shallow paella pan walls (gy = 4..7)
  const wallProfile = [
    [4, 21.0, 19.2],
    [5, 21.6, 19.8],
    [6, 22.1, 20.3],
    [7, 22.6, 20.8],
  ];
  for (const [y, rOut, rIn] of wallProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const col = y === 7 ? pal.ironSheen(x, y, z) : pal.ironDark(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Twin wide forged-iron loop handles symmetrically on -X and +X (gy = 6..9)
  for (const side of [-1, 1]) {
    const baseX = CX + side * 22;
    for (let y = 6; y <= 9; y += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        for (let k = 0; k <= 5; k += 1) {
          const x = baseX + side * k;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;
          const isLoop = Math.abs(dz) >= 4 || k >= 3 || (y >= 8 && Math.abs(dz) <= 5);
          const isOpenCenter = Math.abs(dz) <= 3 && k >= 1 && k <= 2 && y <= 7;
          if (!isLoop || isOpenCenter) continue;
          const col = (!isLod1 && y === 9) ? pal.ironSheen(x, y, z) : pal.ironDark(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Builds the golden saffron-stained rice bed studded with diced red bell
 * pepper, sweet green peas, saffron threads, and warm olive-oil glints.
 */
function buildSaffronRiceBed(g, pal, isLod1) {
  for (let dz = -20; dz <= 20; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 20.1) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const mound = r < 14.0 ? 1 : 0;
      const topY = 6 + mound;

      for (let y = 4; y <= topY; y += 1) {
        if (y < topY) {
          g.set(x, y, z, pal.saffronRice(x, y, z), 'matte_voxel');
        } else {
          const isSocarrat = r >= 18.2;
          const h = ((x * 73 + z * 139 + 19) % 29);
          if (isSocarrat) {
            g.set(x, y, z, pal.socarratEdge(x, y, z), 'matte_voxel');
          } else if (h === 1 || h === 2) {
            // Diced red bell pepper cube
            g.set(x, y, z, pal.pepperRed(x, y, z), 'matte_voxel');
          } else if (h === 5 || h === 6) {
            // Sweet green pea
            g.set(x, y, z, pal.peaGreen(x, y, z), 'matte_voxel');
          } else if (!isLod1 && h === 11) {
            // Glossy olive-oil / saffron broth glint (`translucent_crystal`)
            g.set(x, y, z, pal.saffronBright(x, y, z), 'translucent_crystal');
          } else {
            const col = h % 3 === 0 ? pal.saffronBright(x, y, z) : pal.saffronRice(x, y, z);
            g.set(x, y, z, col, 'matte_voxel');
          }
        }
      }
    }
  }
}

/**
 * Sculpts four curved coral-red whole prawns, five opened dark-blue mussel
 * shells (`glazed_ceramic`) with orange meat, and two fresh lemon wedges.
 */
function buildSeafoodAndLemons(g, pal, isLod1) {
  // 1. Four curved coral-red whole prawns arranged radially on the rice bed
  const prawnAngles = [0.35, 1.92, 3.50, 5.05];
  for (const ang of prawnAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let i = 0; i <= 11; i += 1) {
      const t = i / 11;
      // C-curved prawn silhouette from plump head to tapered fan tail
      const u = 3.5 + t * 9.5;
      const v = Math.sin(t * Math.PI) * 3.8;
      const rad = i < 3 ? 1.8 : Math.max(0.8, 1.65 - t * 0.9);
      const cx = CX + u * ca - v * sa;
      const cz = CZ + u * sa + v * ca;
      const cy = 8 + Math.round(Math.sin(t * Math.PI) * 1.4);

      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > rad) continue;
          const x = Math.round(cx + dx);
          const z = Math.round(cz + dz);
          if (!inBounds(x, cy, z)) continue;
          const isSegmentBand = i % 2 === 0;
          const isGlossyBack = !isLod1 && isSegmentBand && Math.hypot(dx, dz) < 0.9;
          const col = isSegmentBand ? pal.prawnCoral(x, cy, z) : pal.prawnDeep(x, cy, z);
          g.set(x, cy, z, col, isGlossyBack ? 'translucent_crystal' : 'matte_voxel');
          g.set(x, cy - 1, z, pal.prawnDeep(x, cy - 1, z), 'matte_voxel');
        }
      }
      // Dark bead eye at head end
      if (i === 1) {
        const ex = Math.round(cx);
        const ez = Math.round(cz);
        if (inBounds(ex, cy + 1, ez)) g.set(ex, cy + 1, ez, pal.ironDark(ex, cy + 1, ez), 'matte_voxel');
      }
    }
  }

  // 2. Five dark-blue opened mussel shells (`glazed_ceramic`) with bright orange meat
  const musselAngles = [1.08, 2.55, 4.18, 5.72, 0.02];
  for (const ang of musselAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const mx = CX + Math.round(ca * 13.5);
    const mz = CZ + Math.round(sa * 13.5);
    // Elongated tilted navy-blue mussel shell valve (gy = 7..10)
    for (let u = -3; u <= 3; u += 1) {
      for (let v = -2; v <= 2; v += 1) {
        const d = Math.hypot(u / 3.2, v / 2.1);
        if (d > 1.0) continue;
        const x = Math.round(mx + u * ca - v * sa);
        const z = Math.round(mz + u * sa + v * ca);
        const y = Math.round(7 + Math.max(0, u + 3) * 0.48);
        if (!inBounds(x, y, z)) continue;
        const isMeat = Math.abs(u) <= 1 && Math.abs(v) <= 1 && y <= 8;
        if (isMeat) {
          g.set(x, y, z, pal.musselMeat(x, y, z), 'matte_voxel');
        } else {
          const isRim = d > 0.72;
          g.set(x, y, z, isRim ? pal.musselBlueRim(x, y, z) : pal.musselNavy(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // 3. Two fresh lemon wedges nestled on opposite sides of the pan
  const lemons = [
    { cx: CX - 13, cz: CZ + 4, yaw: 0.6 },
    { cx: CX + 13, cz: CZ - 5, yaw: -2.5 },
  ];
  for (const lm of lemons) {
    const ca = Math.cos(lm.yaw);
    const sa = Math.sin(lm.yaw);
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let u = -4; u <= 4; u += 1) {
        for (let v = 0; v <= 3; v += 1) {
          const r = Math.hypot(u / 4.2, (v + dy * 0.4) / 3.6);
          if (r > 1.0) continue;
          const x = Math.round(lm.cx + u * ca - v * sa);
          const z = Math.round(lm.cz + u * sa + v * ca);
          const y = 7 + dy;
          if (!inBounds(x, y, z)) continue;
          const isRind = r > 0.78 && dy <= 1;
          const isPith = r > 0.65 && r <= 0.78;
          if (isRind) {
            g.set(x, y, z, pal.lemonRind(x, y, z), 'matte_voxel');
          } else if (isPith) {
            g.set(x, y, z, pal.lemonPith(x, y, z), 'matte_voxel');
          } else {
            g.set(x, y, z, pal.lemonFlesh(x, y, z), 'translucent_crystal');
          }
        }
      }
    }
  }
}

/**
 * Adds gentle curling translucent steam wisps rising above the sizzling paella
 * (`translucent_crystal`), simplified for LOD1.
 */
function buildSteamWisps(g, pal, isLod1) {
  const wisps = isLod1
    ? [{ ox: CX, oz: CZ, h: 9, phase: 0.4 }]
    : [
        { ox: CX - 5, oz: CZ - 3, h: 13, phase: 0.0 },
        { ox: CX + 4, oz: CZ + 4, h: 12, phase: 2.2 },
        { ox: CX + 1, oz: CZ - 6, h: 11, phase: 4.1 },
      ];

  for (const w of wisps) {
    for (let i = 0; i < w.h; i += 1) {
      const y = 11 + i;
      const x = w.ox + Math.round(Math.sin(i * 0.55 + w.phase) * 1.8);
      const z = w.oz + Math.round(Math.cos(i * 0.48 + w.phase) * 1.5);
      if (!inBounds(x, y, z)) continue;
      if (i % 2 === 0 || i < 5) {
        g.set(x, y, z, pal.steamMist(x, y, z), 'translucent_crystal');
      }
      if (!isLod1 && i >= 2 && i <= w.h - 4 && i % 3 === 0 && inBounds(x + 1, y, z)) {
        g.set(x + 1, y, z, pal.steamMist(x + 1, y, z), 'translucent_crystal');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    corkLight: paint('thatch', 0xc9a06c),
    corkMid: paint('timber', 0xa67c4c),
    corkDark: paint('endgrain', 0x7d5832),

    ironDark: paint('metal', 0x26292e),
    ironSheen: paint('metal', 0x4b515c),

    saffronRice: paint('plaster', 0xe6ad2c),
    saffronBright: paint('glaze', 0xf7c948),
    socarratEdge: paint('plaster', 0xb8701c),

    pepperRed: paint('glaze', 0xd63229),
    peaGreen: paint('silk', 0x4ca644),

    prawnCoral: paint('glaze', 0xf0653a),
    prawnDeep: paint('plaster', 0xc43f21),

    musselNavy: paint('glaze', 0x1d2942),
    musselBlueRim: paint('glaze', 0x3b4d70),
    musselMeat: paint('silk', 0xeb8c34),

    lemonRind: paint('plaster', 0xf2d129),
    lemonPith: paint('silk', 0xf7f2dc),
    lemonFlesh: paint('glaze', 0xfae673),

    steamMist: paint('glaze', 0xf2f6fa),
  };

  // 1. Woven cork trivet grounded strictly flush at gy = 0
  buildWovenCorkTrivet(g, pal);

  // 2. Wide shallow twin-handled forged black-iron paella pan (`metallic_forged`)
  buildBlackIronPaellaPan(g, pal, isLod1);

  // 3. Golden saffron-stained rice bed with red bell pepper & green peas
  buildSaffronRiceBed(g, pal, isLod1);

  // 4. Whole coral-red prawns, opened dark-blue mussels (`glazed_ceramic`), and lemon wedges
  buildSeafoodAndLemons(g, pal, isLod1);

  // 5. Gentle rising translucent steam wisps (`translucent_crystal`)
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
  min: Object.freeze({ x: -0.165, y: 0, z: -0.138 }),
  max: Object.freeze({ x: 0.165, y: 0.144, z: 0.138 }),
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
  name: '藏红花海鲜铁盘饭',
  nameEn: 'Saffron Seafood Rice Pan',
  lore: '编织软木隔热垫上稳放一只宽口浅底双耳锻黑铁海鲜饭锅，铺满金黄藏红花焖饭，点缀整只珊瑚红大虾、深蓝釉泽开口青口贝与橙亮贝肉、红椒丁、青豌豆与两瓣鲜柠檬角，热气轻盈升腾。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'paella', 'seafood', 'saffron', 'tavern_banquet']),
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
    declaredVertices: 26000,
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
