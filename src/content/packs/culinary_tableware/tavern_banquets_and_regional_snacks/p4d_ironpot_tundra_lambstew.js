/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_ironpot_tundra_lambstew.js
 * Session 5 Phase 4 (Wave P4F15 / Seat neon02) standalone Culinary V3.2 module:
 * `c11_snk_ironpot_tundra_lambstew` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Ironpot Tundra Lambstew (`铸铁锅冻原炖羊肉` / `Ironpot Tundra Lambstew`):
 * - Thick rustic dark-oak circular wooden trivet resting strictly flush at
 *   y = 0 (`matte_voxel`), supporting a heavy matte-black cast-iron tripod stew
 *   pot with twin forged ring-ear handles (`metallic_forged`).
 * - Filled to the brim with rich simmering amber lamb broth topped with a
 *   glossy broth surface and golden fat droplets (`translucent_crystal`),
 *   loaded with braised bone-in lamb belly chunks, orange carrot rounds, ivory
 *   daikon turnip cubes, purple onion petals, and fresh chopped green fennel.
 * - Completed with a hand-carved long wooden ladle resting diagonally across
 *   the cast-iron rim into the steaming stew.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_ironpot_tundra_lambstew';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 30;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铸铁锅冻原炖羊肉',
  nameEn: 'Ironpot Tundra Lambstew',
  category: 'small_prop',
  subCategory: 'culinary_stew',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 4, style: 'cast_iron_stew_pot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['stew', 'lamb', 'ironpot', 'soup', 'banquet', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.17, 0.32]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.17, 0.32]),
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
 * Stamps the thick rustic oak wooden trivet grounded strictly flush at gy = 0
 * (bounds.min.y === 0 across both LOD0 and LOD1).
 */
function buildWoodenTrivet(g, pal, isLod1) {
  // Solid grounded wooden trivet base at gy = 0..2
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 19.6],
      [1, 20.6],
      [2, 20.0],
    ],
    pal.trivetOak,
    'matte_voxel',
  );

  // Dark rustic bark-rimmed bevel & subtle wood plank seam grooves in LOD0
  for (let dz = -21; dz <= 21; dz += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      const r = Math.hypot(dx, dz);
      const x = CX + dx;
      const z = CZ + dz;
      if (r >= 18.8 && r <= 20.7) {
        setSafe(g, x, 1, z, pal.trivetBark(x, 1, z), 'matte_voxel');
        if (r <= 20.1) setSafe(g, x, 2, z, pal.trivetBark(x, 2, z), 'matte_voxel');
      } else if (!isLod1 && r < 18.8 && (Math.abs(dx) === 6 || Math.abs(dx) === 12)) {
        setSafe(g, x, 2, z, pal.trivetDark(x, 2, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Computes outer radius of the heavy round-bellied cast-iron tundra stew pot (gy = 5..18).
 */
function potRadiusAt(y) {
  if (y <= 6) return 12.2 + (y - 5) * 1.4;
  if (y <= 14) return 13.6 + Math.sin(((y - 6) / 8) * Math.PI) * 2.5;
  if (y <= 17) return 15.0 + (y - 14) * 0.25;
  return 16.4;
}

/**
 * Sculpts the heavy black cast-iron tripod stew pot with twin forged loop ear
 * handles (`metallic_forged`) sitting atop the wooden trivet.
 */
function buildCastIronPot(g, pal, isLod1) {
  // Three stout cast-iron tripod feet (gy = 3..5) at 120-degree intervals
  for (let i = 0; i < 3; i += 1) {
    const ang = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const fx = Math.round(CX + Math.cos(ang) * 11.4);
    const fz = Math.round(CZ + Math.sin(ang) * 11.4);
    for (let y = 3; y <= 5; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > 2.2) continue;
          setSafe(g, fx + dx, y, fz + dz, pal.ironDark(fx + dx, y, fz + dz), 'metallic_forged');
        }
      }
    }
  }

  // Solid cast-iron pot bottom (gy = 5..6)
  for (let y = 5; y <= 6; y += 1) {
    const rOut = potRadiusAt(y);
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        setSafe(g, CX + dx, y, CZ + dz, pal.ironDark(CX + dx, y, CZ + dz), 'metallic_forged');
      }
    }
  }

  // Heavy cast-iron rounded belly walls & rolled rim collar (gy = 7..18)
  for (let y = 7; y <= 18; y += 1) {
    const rOut = potRadiusAt(y);
    const rIn = y === 18 ? rOut - 2.3 : rOut - 1.9;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isRimHighlight = y === 18 || (!isLod1 && y === 14 && r >= rOut - 0.6);
        const col = isRimHighlight ? pal.ironEdge(x, y, z) : pal.ironBase(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Twin forged cast-iron ring-ear side handles at -X and +X (gy = 14..17)
  for (const sx of [-1, 1]) {
    for (let y = 14; y <= 17; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let step = 0; step <= 4; step += 1) {
          const x = CX + sx * (15 + step);
          const z = CZ + dz;
          const isLoop = step === 4 || Math.abs(dz) >= 3 || y === 17;
          if (!isLoop) continue;
          if (step === 4 && Math.abs(dz) === 4) continue;
          setSafe(g, x, y, z, y === 17 ? pal.ironEdge(x, y, z) : pal.ironDark(x, y, z), 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Fills the stew pot with rich translucent amber lamb broth (`translucent_crystal`),
 * braised bone-in lamb chunks, orange carrots, white daikon cubes, purple onion
 * petals, fresh green fennel fronds, and a rustic wooden ladle.
 */
function buildStewContentsAndLadle(g, pal, isLod1) {
  const brothTopY = 15;

  // Simmering rich amber broth body (gy = 7..15) with glossy translucent surface
  for (let y = 7; y <= brothTopY; y += 1) {
    const rFill = potRadiusAt(y) - 2.0;
    const span = Math.ceil(rFill);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rFill) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y >= brothTopY - 1) {
          const n = hash3(x, y, z);
          const col = n > 0.78 ? pal.brothFatGleam(x, y, z) : (n > 0.35 ? pal.brothAmber(x, y, z) : pal.brothDeep(x, y, z));
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else {
          setSafe(g, x, y, z, pal.brothDeep(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 1. Braised bone-in lamb belly chunks bobbing at gy = 14..18
  const lambChunks = [
    { cx: CX - 5, cz: CZ - 3, boneDir: [-1, 1] },
    { cx: CX + 4, cz: CZ - 5, boneDir: [1, -1] },
    { cx: CX - 2, cz: CZ + 6, boneDir: [1, 1] },
    { cx: CX + 6, cz: CZ + 3, boneDir: [1, 0] },
  ];
  for (let i = 0; i < lambChunks.length; i += 1) {
    const lc = lambChunks[i];
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx / 3.1, dy / 2.2, dz / 2.9) + (hash3(lc.cx + dx, 16 + dy, lc.cz + dz) - 0.5) * 0.2;
          if (d > 1.0) continue;
          const x = lc.cx + dx;
          const y = 16 + dy;
          const z = lc.cz + dz;
          const isBone = (dx * lc.boneDir[0] + dz * lc.boneDir[1]) >= 2 && dy >= 0;
          const col = isBone
            ? pal.marrowBone(x, y, z)
            : (dy === 2 ? pal.lambGlaze(x, y, z) : (hash3(x, y, z) > 0.45 ? pal.lambBraised(x, y, z) : pal.lambDark(x, y, z)));
          setSafe(g, x, y, z, col, isBone ? 'matte_voxel' : (dy === 2 && hash3(x, y, z) > 0.65 ? 'translucent_crystal' : 'matte_voxel'));
        }
      }
    }
  }

  // 2. Rustic orange carrot chunks (gy = 15..17)
  const carrots = [
    [CX - 8, CZ + 3],
    [CX + 1, CZ - 9],
    [CX + 9, CZ - 1],
    [CX - 3, CZ - 8],
  ];
  for (const [cx0, cz0] of carrots) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > 2.0) continue;
          const col = dy === 2 ? pal.carrotBright(cx0 + dx, 15 + dy, cz0 + dz) : pal.carrotDeep(cx0 + dx, 15 + dy, cz0 + dz);
          setSafe(g, cx0 + dx, 15 + dy, cz0 + dz, col, 'matte_voxel');
        }
      }
    }
  }

  // 3. Ivory stewed white daikon / turnip cubes (gy = 15..17)
  const daikons = [
    [CX + 2, CZ + 1],
    [CX - 6, CZ - 7],
    [CX + 6, CZ + 8],
    [CX - 9, CZ - 2],
  ];
  for (const [dx0, dz0] of daikons) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 2; dz += 1) {
        for (let dx = -1; dx <= 2; dx += 1) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          const x = dx0 + dx;
          const y = 15 + dy;
          const z = dz0 + dz;
          setSafe(g, x, y, z, dy === 2 ? pal.daikonLight(x, y, z) : pal.daikonSoft(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 4. Caramelized purple onion petals (gy = 16)
  const onions = [
    [CX - 1, CZ - 1],
    [CX + 5, CZ - 2],
    [CX - 6, CZ + 6],
  ];
  for (const [ox, oz] of onions) {
    for (let i = -2; i <= 2; i += 1) {
      setSafe(g, ox + i, 16, oz + Math.abs(i) - 1, i % 2 === 0 ? pal.onionPurple(ox + i, 16, oz) : pal.onionPale(ox + i, 16, oz), 'matte_voxel');
    }
  }

  // 5. Chopped fresh green fennel / dill fronds scattered atop stew (gy = 16..18)
  const fennelStep = isLod1 ? 4 : 2;
  for (let dz = -11; dz <= 11; dz += fennelStep) {
    for (let dx = -11; dx <= 11; dx += fennelStep) {
      if (Math.hypot(dx, dz) > 11.5) continue;
      const n = hash3(CX + dx, 17, CZ + dz);
      if (n > 0.72) {
        const x = CX + dx;
        const z = CZ + dz;
        const y = n > 0.86 ? 18 : 16;
        setSafe(g, x, y, z, n > 0.82 ? pal.fennelBright(x, y, z) : pal.fennelDark(x, y, z), 'matte_voxel');
      }
    }
  }

  // 6. Hand-carved long wooden ladle resting diagonally across right-front rim
  //    Bowl submerged at (CX + 2, 14..16, CZ + 4), handle extending up to (CX + 18, 27, CZ + 14)
  for (let i = 0; i <= 22; i += 1) {
    const t = i / 22;
    const lx = Math.round((CX + 2) + t * 17);
    const ly = Math.round(15 + t * 12);
    const lz = Math.round((CZ + 3) + t * 11);
    const r = i <= 4 ? 2 : 1;
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (i > 4 && Math.abs(dx) > 0) continue;
        const col = dy === 1 ? pal.ladleLight(lx + dx, ly + dy, lz) : pal.ladleWood(lx + dx, ly + dy, lz);
        setSafe(g, lx + dx, ly + dy, lz, col, 'matte_voxel');
        if (i > 4) setSafe(g, lx + dx, ly + dy, lz + 1, col, 'matte_voxel');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    trivetOak: paint('timber', 0x7a5638),
    trivetDark: paint('timber', 0x573b24),
    trivetBark: paint('timber', 0x452d1b),

    ironDark: paint('metal', 0x1e2128),
    ironBase: paint('metal', 0x2c303a),
    ironEdge: paint('metal', 0x464d5c),

    brothAmber: paint('glaze', 0xb8661c),
    brothDeep: paint('glaze', 0x7d3d10),
    brothFatGleam: paint('glaze', 0xebaa38),

    lambBraised: paint('plaster', 0x6e351e),
    lambDark: paint('timber', 0x4a2112),
    lambGlaze: paint('glaze', 0x8f4622),
    marrowBone: paint('plaster', 0xede6d3),

    carrotBright: paint('plaster', 0xe87324),
    carrotDeep: paint('plaster', 0xc25415),

    daikonLight: paint('silk', 0xf2eee0),
    daikonSoft: paint('silk', 0xd9d2be),

    onionPurple: paint('silk', 0x853b75),
    onionPale: paint('silk', 0xd4b6cf),

    fennelBright: paint('silk', 0x4cb04c),
    fennelDark: paint('silk', 0x2a7832),

    ladleWood: paint('timber', 0xb08251),
    ladleLight: paint('timber', 0xcfa06b),
  };

  // 1. Thick dark-oak circular wooden trivet grounded flush at gy = 0
  buildWoodenTrivet(g, pal, isLod1);

  // 2. Heavy matte-black cast-iron tripod stew pot with twin loop ear handles
  buildCastIronPot(g, pal, isLod1);

  // 3. Rich amber lamb broth, bone-in lamb, carrots, daikon, purple onion, fennel & ladle
  buildStewContentsAndLadle(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.162 }),
  max: Object.freeze({ x: 0.162, y: 0.174, z: 0.162 }),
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
  name: '铸铁锅冻原炖羊肉',
  nameEn: 'Ironpot Tundra Lambstew',
  lore: '厚重黑色铸铁三足环耳炖锅稳坐于深橡木厚垫之上，锅内满盛醇厚油亮的琥珀羊肉浓汤，浮满带骨羊腩块、胡萝卜块、白萝卜块与紫洋葱瓣，表面撒满翠绿茴香碎并斜搭一柄手雕长木勺。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'stew', 'lamb', 'ironpot', 'tavern_banquet']),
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
    declaredVertices: 26000,
    maxDrawCalls: 3,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal']),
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
