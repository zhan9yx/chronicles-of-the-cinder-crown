/**
 * @file src/content/packs/culinary_tableware/p4d_copper_pot_beef_root_hot_stew.js
 * Session 5 Phase 4 (Wave P4F22 / Seat neon03) standalone Culinary V3.2 module:
 * `c5_cul_copper_pot_beef_root_hot_stew` (pack_c2_culinary_tableware_feasts).
 *
 * Sculpted Copper Pot Beef & Root Hot Stew (`红铜锅牛肉根茎热炖` / `Copper Pot Beef & Root Hot Stew`):
 * - Wrought-iron trivet grounded flush at y = 0 across both LOD0 and LOD1
 *   (`metallic_forged`), supporting a deep hammered red-copper stewpot with
 *   riveted twin forged brass loop handles (`metallic_forged`).
 * - Filled with rich dark-mahogany braised beef broth (`translucent_crystal`
 *   surface sheen) crowded with tender braised beef chunks, bright orange
 *   carrot coins, golden parsnip and potato cubes, and a floating bay leaf.
 * - Finished with a forged brass ladle hooked over the copper rim and soft
 *   curling translucent steam wisps rising from the hot stew.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_cul_copper_pot_beef_root_hot_stew';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 30;
const GRID_D = 50;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红铜锅牛肉根茎热炖',
  nameEn: 'Copper Pot Beef & Root Hot Stew',
  category: 'small_prop',
  subCategory: 'culinary_stew',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 4, style: 'deep_copper_stewpot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['stew', 'beef', 'copper_pot', 'feast', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.17, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.17, 0.30]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the wrought-iron trivet ring and crossbars grounded strictly flush
 * at gy = 0..1 beneath the deep copper stewpot (`metallic_forged`).
 */
function buildIronTrivet(g, pal) {
  const cx = 25;
  const cz = 24;
  for (let z = 9; z <= 39; z += 1) {
    for (let x = 10; x <= 40; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const isOuterRing = r >= 12.4 && r <= 14.4;
      const isInnerRing = r >= 4.5 && r <= 5.7;
      const isCross = r <= 14.0 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
      if (!isOuterRing && !isInnerRing && !isCross) continue;
      if (isOuterRing) {
        g.set(x, 0, z, pal.ironDark(x, 0, z), 'metallic_forged');
      }
      g.set(x, 1, z, pal.ironMid(x, 1, z), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the deep hammered red-copper stewpot with tin inner collar, rolled
 * rim, hammered dimple accents, and twin forged brass loop handles.
 */
function buildDeepCopperStewpot(g, pal, isLod1) {
  const cx = 25;
  const cz = 24;

  // 1. Deep hammered copper body (gy = 2..17)
  for (let y = 2; y <= 17; y += 1) {
    const t = (y - 2) / 15;
    const swell = Math.sin(t * Math.PI) * 0.9;
    const rOut = y === 2 ? 13.0 : (y === 17 ? 15.1 : 13.8 + swell);
    const rIn = y <= 3 ? 0 : (12.4 + swell * 0.55);

    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const gx = cx + dx;
        const gz = cz + dz;

        const isTinInner = y >= 16 && r <= rIn + 0.95;
        const isHammerHighlight = !isLod1 && y >= 5 && y <= 15 && ((gx * 5 + y * 7 + gz * 3) % 7 === 0);
        let col;
        if (isTinInner) {
          col = pal.tinLining(gx, y, gz);
        } else if (y === 17) {
          col = pal.copperBright(gx, y, gz);
        } else if (y <= 4) {
          col = pal.copperDeep(gx, y, gz);
        } else if (isHammerHighlight) {
          col = pal.copperBright(gx, y, gz);
        } else {
          col = pal.copperMain(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'metallic_forged');
      }
    }
  }

  // 2. Twin riveted forged brass loop handles on -X and +X (gy = 12..16)
  for (const side of [-1, 1]) {
    const baseX = cx + side * 14;
    // Brass rivet escutcheon plate
    for (let z = cz - 2; z <= cz + 2; z += 1) {
      g.set(baseX, 13, z, pal.brassMid(baseX, 13, z), 'metallic_forged');
      g.set(baseX, 14, z, pal.brassBright(baseX, 14, z), 'metallic_forged');
    }
    // Protruding curved brass loop
    for (let step = 1; step <= 4; step += 1) {
      const hx = baseX + side * step;
      const hy = step >= 3 ? 15 : 14;
      g.set(hx, hy, cz - 2, pal.brassMid(hx, hy, cz - 2), 'metallic_forged');
      g.set(hx, hy, cz + 2, pal.brassMid(hx, hy, cz + 2), 'metallic_forged');
      if (step === 4) {
        for (let z = cz - 2; z <= cz + 2; z += 1) {
          g.set(hx, 15, z, pal.brassBright(hx, 15, z), 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Fills the deep copper pot with dark-mahogany braised beef broth
 * (`translucent_crystal`), tender beef chunks, orange carrot coins, golden
 * parsnip & potato cubes, a floating bay leaf, a brass ladle hooked on the
 * rim, and rising translucent steam.
 */
function buildBeefRootStewAndLadle(g, pal, isLod1) {
  const cx = 25;
  const cz = 24;

  // 1. Rich dark-mahogany braised beef broth (gy = 4..15)
  for (let y = 4; y <= 15; y += 1) {
    const rMax = 12.3;
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        if (Math.hypot(dx, dz) >= rMax) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        if (y === 15) {
          const isFatPearl = !isLod1 && ((gx * 11 + gz * 7) % 13 === 0);
          const col = isFatPearl ? pal.brothGoldPearl(gx, y, gz) : pal.brothMahogany(gx, y, gz);
          g.set(gx, y, gz, col, 'translucent_crystal');
        } else {
          g.set(gx, y, gz, pal.brothDeep(gx, y, gz), 'translucent_crystal');
        }
      }
    }
  }

  // 2. Tender braised beef chunks bobbing above the broth (gy = 15..17)
  const beefChunks = [
    { x: cx - 5, z: cz - 3 },
    { x: cx + 2, z: cz - 5 },
    { x: cx - 2, z: cz + 3 },
    { x: cx + 5, z: cz + 1 },
    { x: cx - 6, z: cz + 4 },
    { x: cx + 1, z: cz - 1 },
  ];
  for (const b of beefChunks) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dy === 2 && Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const gx = b.x + dx;
          const gy = 15 + dy;
          const gz = b.z + dz;
          const isGlaze = dy === 2 && dx === 0 && dz === 0;
          g.set(
            gx,
            gy,
            gz,
            isGlaze ? pal.beefGlaze(gx, gy, gz) : (dy === 2 ? pal.beefSear(gx, gy, gz) : pal.beefBraised(gx, gy, gz)),
            isGlaze ? 'glazed_ceramic' : 'matte_voxel',
          );
        }
      }
    }
  }

  // 3. Vibrant orange carrot coins (gy = 15..16)
  const carrots = [
    { x: cx - 2, z: cz - 6 },
    { x: cx + 6, z: cz - 3 },
    { x: cx - 7, z: cz + 0 },
    { x: cx + 2, z: cz + 6 },
    { x: cx - 1, z: cz - 3 },
    { x: cx - 4, z: cz + 7 },
  ];
  for (const c of carrots) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        const gx = c.x + dx;
        const gz = c.z + dz;
        const isCore = dx === 0 && dz === 0;
        g.set(gx, 16, gz, isCore ? pal.carrotCore(gx, 16, gz) : pal.carrotBright(gx, 16, gz), 'matte_voxel');
      }
    }
  }

  // 4. Golden parsnip & potato cubes (gy = 15..17)
  const roots = [
    { x: cx - 4, z: cz - 7, parsnip: true },
    { x: cx + 4, z: cz - 7, parsnip: false },
    { x: cx - 8, z: cz - 3, parsnip: false },
    { x: cx - 4, z: cz + 1, parsnip: true },
    { x: cx + 3, z: cz + 3, parsnip: false },
    { x: cx - 2, z: cz + 8, parsnip: true },
  ];
  for (const rt of roots) {
    for (let oz = 0; oz <= 1; oz += 1) {
      for (let ox = 0; ox <= 1; ox += 1) {
        const gx = rt.x + ox;
        const gz = rt.z + oz;
        const col = rt.parsnip ? pal.parsnipCream(gx, 16, gz) : pal.potatoGold(gx, 16, gz);
        g.set(gx, 16, gz, col, 'matte_voxel');
      }
    }
  }

  // 5. Floating aromatic bay leaf near front-center (gy = 16)
  for (let i = -2; i <= 2; i += 1) {
    const gx = cx + i;
    const gz = cz + 5 + Math.round(i * 0.3);
    g.set(gx, 16, gz, pal.bayMidrib(gx, 16, gz), 'matte_voxel');
    if (Math.abs(i) <= 1) {
      g.set(gx, 16, gz - 1, pal.bayLeaf(gx, 16, gz - 1), 'matte_voxel');
      g.set(gx, 16, gz + 1, pal.bayLeaf(gx, 16, gz + 1), 'matte_voxel');
    }
  }

  // 6. Forged brass ladle dipped in stew and hooked over the +X/+Z rim (`metallic_forged`)
  // Ladle cup resting near (cx + 7, cz + 7, gy = 13..16)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 2.4) continue;
      const gx = cx + 7 + dx;
      const gz = cz + 7 + dz;
      g.set(gx, 14, gz, pal.brassDeep(gx, 14, gz), 'metallic_forged');
      if (d >= 1.4) {
        g.set(gx, 15, gz, pal.brassMid(gx, 15, gz), 'metallic_forged');
        g.set(gx, 16, gz, pal.brassBright(gx, 16, gz), 'metallic_forged');
      }
    }
  }
  // Long rising brass ladle handle leaning over the rim with hooked end
  for (let i = 0; i <= 11; i += 1) {
    const lx = Math.round(cx + 8 + i * 0.85);
    const lz = Math.round(cz + 8 + i * 0.85);
    const ly = Math.round(16 + i * 0.75);
    if (lx >= GRID_W - 1 || lz >= GRID_D - 1 || ly >= GRID_H - 1) break;
    g.set(lx, ly, lz, pal.brassBright(lx, ly, lz), 'metallic_forged');
    g.set(lx, ly - 1, lz, pal.brassMid(lx, ly - 1, lz), 'metallic_forged');
  }
  // Curved hanging hook tip at top of ladle handle
  g.set(cx + 18, 24, cz + 18, pal.brassBright(cx + 18, 24, cz + 18), 'metallic_forged');
  g.set(cx + 18, 23, cz + 19, pal.brassMid(cx + 18, 23, cz + 19), 'metallic_forged');

  // 7. Rising translucent steam wisps (gy = 19..28)
  const wisps = isLod1
    ? [
        [cx - 3, 20, cz - 2], [cx - 2, 22, cz - 2], [cx - 2, 24, cz - 1],
        [cx + 3, 20, cz + 1], [cx + 2, 22, cz + 2], [cx + 3, 24, cz + 2],
      ]
    : [
        [cx - 3, 19, cz - 2], [cx - 2, 20, cz - 2], [cx - 2, 21, cz - 1], [cx - 1, 22, cz - 1], [cx - 2, 23, cz], [cx - 1, 24, cz], [cx - 2, 25, cz + 1], [cx - 1, 26, cz + 1],
        [cx + 3, 19, cz + 1], [cx + 3, 20, cz + 2], [cx + 2, 21, cz + 2], [cx + 3, 22, cz + 1], [cx + 2, 23, cz + 1], [cx + 3, 24, cz], [cx + 2, 25, cz],
        [cx, 20, cz - 5], [cx + 1, 21, cz - 5], [cx, 22, cz - 4], [cx + 1, 23, cz - 4],
      ];
  for (const [wx, wy, wz] of wisps) {
    g.set(wx, wy, wz, pal.steamWisp(wx, wy, wz), 'translucent_crystal');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    ironDark: paint('metal', 0x24272c),
    ironMid: paint('metal', 0x3a3f47),

    copperDeep: paint('metal', 0x8c3a1d),
    copperMain: paint('metal', 0xc2592c),
    copperBright: paint('metal', 0xe8824c),
    tinLining: paint('metal', 0xcad2da),

    brassDeep: paint('metal', 0x9c7224),
    brassMid: paint('metal', 0xc99a36),
    brassBright: paint('metal', 0xf0d475),

    brothDeep: paint('glaze', 0x3b180b),
    brothMahogany: paint('glaze', 0x5c2410),
    brothGoldPearl: paint('glaze', 0xc98228),

    beefBraised: paint('plaster', 0x5c2817),
    beefSear: paint('plaster', 0x421a0e),
    beefGlaze: paint('glaze', 0x7d361d),

    carrotBright: paint('plaster', 0xe86c1a),
    carrotCore: paint('plaster', 0xf7993b),
    parsnipCream: paint('plaster', 0xf2e3b8),
    potatoGold: paint('plaster', 0xe0bd6c),

    bayLeaf: paint('plaster', 0x4b7034),
    bayMidrib: paint('plaster', 0x769952),

    steamWisp: paint('glaze', 0xedf5f7),
  };

  // 1. Wrought-iron trivet grounded flush at gy = 0
  buildIronTrivet(g, pal);

  // 2. Deep hammered copper stewpot with twin brass loop handles
  buildDeepCopperStewpot(g, pal, isLod1);

  // 3. Dark-mahogany beef & root stew, brass ladle & rising steam
  buildBeefRootStewAndLadle(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.15 }),
  max: Object.freeze({ x: 0.162, y: 0.168, z: 0.15 }),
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
  name: '红铜锅牛肉根茎热炖',
  nameEn: 'Copper Pot Beef & Root Hot Stew',
  lore: '锻铁隔热架托起一口锤纹红铜深炖锅与黄铜双耳环柄，浓醇红褐牛肉炖汤内翻涌着软烂牛肉块、橙亮胡萝卜片、防风草与金黄土豆丁及香叶，锅沿挂一把黄铜汤勺并袅袅升腾热气。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'stew', 'beef', 'copper_pot', 'feast']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'translucent_crystal', 'matte_voxel', 'glazed_ceramic']),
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c5_cul_copper_pot_beef_root_hot_stew_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 2.081,
    "floorY": 0.029,
    "rimY": 0.138,
    "innerBoundsM": {
      "min": [
        -0.08,
        0.029,
        -0.076
      ],
      "max": [
        0.08,
        0.138,
        0.076
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.138,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.065
    },
    "pourPort": {
      "localPos": [
        0.072,
        0.138,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.027
    }
  }),
]);
