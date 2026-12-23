/**
 * @file src/content/packs/culinary_tableware/p4d_casserole_mistfen_lotus_duck_soup.js
 * Session 5 Phase 4 (Wave P4F19 / Seat neon02) standalone Culinary V3.2 module:
 * `c2_dish_casserole_mistfen_lotus_duck_soup` (pack_c2_culinary_tableware_feasts).
 *
 * Sculpted Mistfen Lotus Duck Soup Casserole (`雾沼莲藕老鸭砂锅` / `Mistfen Lotus Duck Soup Casserole`):
 * - Braided golden straw trivet resting strictly flush at y = 0 (semantic culinary/tableware materials).
 * - Round dark-glazed terracotta clay casserole pot (`glazed_ceramic`) with
 *   unglazed clay foot ring (semantic culinary/tableware materials), caramel kiln-drip glaze shoulder,
 *   and twin sculpted ear handles.
 * - Filled with clear golden-amber duck broth (`translucent_crystal`), floating
 *   pierced pale-pink lotus root slices with carved air holes, tender dark-braised
 *   duck pieces, bright red goji berries, green scallion rings, a porcelain soup
 *   ladle resting on the rim (`glazed_ceramic`), and gentle rising translucent
 *   steam wisps (`translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_dish_casserole_mistfen_lotus_duck_soup';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 32;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '雾沼莲藕老鸭砂锅',
  nameEn: 'Mistfen Lotus Duck Soup Casserole',
  category: 'small_prop',
  subCategory: 'culinary_soup',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 4, style: 'terracotta_casserole' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['casserole', 'soup', 'duck', 'lotus_root', 'feast', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.18, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.18, 0.30]),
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
 * Stamps the braided golden straw trivet grounded strictly flush at gy = 0.
 */
function buildBraidedStrawTrivet(g, pal, isLod1) {
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 18.8],
      [1, 19.8],
      [2, 19.2],
    ],
    pal.strawBase,
    'fiber_twine',
  );

  // Concentric braided rope texture & radial reed binding stitches
  for (let dz = -20; dz <= 20; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 19.8) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const ang = Math.atan2(dz, dx);
      const ringIdx = Math.floor(r / 2.6);
      const isGroove = Math.abs(r - ringIdx * 2.6) < 0.45;
      const isStitch = !isLod1 && r > 6 && Math.abs(((ang + Math.PI) * 12 / (Math.PI * 2)) % 1 - 0.5) < 0.08;

      if (isStitch) {
        setSafe(g, x, 2, z, pal.strawBind(x, 2, z), 'fiber_twine');
      } else if (isGroove) {
        setSafe(g, x, 2, z, pal.strawDark(x, 2, z), 'fiber_twine');
      } else if ((ringIdx + Math.floor(ang * 4)) % 2 === 0) {
        setSafe(g, x, 2, z, pal.strawLight(x, 2, z), 'fiber_twine');
      }
      if (r >= 18.4 && r <= 19.8) {
        setSafe(g, x, 1, z, pal.strawDark(x, 1, z), 'fiber_twine');
      }
    }
  }
}

/**
 * Outer radius profile of the round-bellied terracotta clay casserole (gy = 3..16).
 */
function casseroleRadiusAt(y) {
  if (y <= 4) return 11.4 + (y - 3) * 1.6;
  if (y <= 12) return 13.0 + Math.sin(((y - 4) / 8) * Math.PI) * 3.0;
  if (y <= 15) return 14.5 + (y - 12) * 0.2;
  return 15.6;
}

/**
 * Sculpts the dark-glazed terracotta clay casserole pot with unglazed foot ring
 * and twin sculpted ear handles (`glazed_ceramic` + semantic culinary/tableware materials).
 */
function buildTerracottaCasserole(g, pal, isLod1) {
  // 1. Solid unglazed clay pot base (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rOut = casseroleRadiusAt(y);
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rOut) continue;
        setSafe(g, CX + dx, y, CZ + dz, pal.clayRaw(CX + dx, y, CZ + dz), 'ceramic_stoneware');
      }
    }
  }

  // 2. Round-bellied dark-glazed walls & rolled ceramic rim (gy = 5..16)
  for (let y = 5; y <= 16; y += 1) {
    const rOut = casseroleRadiusAt(y);
    const rIn = y === 16 ? rOut - 2.1 : rOut - 1.8;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isInnerRim = y >= 14 && r <= rIn + 0.85;
        const isDripBand = !isLod1 && y >= 11 && y <= 13 && hash3(x, y, z) > 0.65;
        if (y === 5 && r >= rOut - 0.7) {
          // Raw terracotta foot transition
          setSafe(g, x, y, z, pal.clayRaw(x, y, z), 'ceramic_stoneware');
        } else if (isInnerRim) {
          setSafe(g, x, y, z, pal.glazeCream(x, y, z), 'glazed_ceramic');
        } else if (y === 16 || isDripBand) {
          setSafe(g, x, y, z, pal.glazeCaramel(x, y, z), 'glazed_ceramic');
        } else {
          setSafe(g, x, y, z, pal.glazeEspresso(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // 3. Twin sculpted dark-glazed ear handles at -X and +X (gy = 12..15)
  for (const sx of [-1, 1]) {
    for (let y = 12; y <= 15; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let step = 0; step <= 4; step += 1) {
          const x = CX + sx * (14 + step);
          const z = CZ + dz;
          const isEar = y === 15 || step === 4 || Math.abs(dz) >= 3;
          if (!isEar) continue;
          if (step === 4 && Math.abs(dz) === 4) continue;
          const col = y === 15 ? pal.glazeCaramel(x, y, z) : pal.glazeEspresso(x, y, z);
          setSafe(g, x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Fills the casserole with clear golden-amber duck broth (`translucent_crystal`),
 * pierced pale-pink lotus root slices, tender dark-braised duck pieces, red goji
 * berries, green scallion rings, ceramic soup ladle, and rising steam wisps.
 */
function buildSoupContentsLadleAndSteam(g, pal, isLod1) {
  const brothY = 14;

  // 1. Clear golden-amber duck broth (gy = 5..14)
  for (let y = 5; y <= brothY; y += 1) {
    const rFill = casseroleRadiusAt(y) - 1.9;
    const span = Math.ceil(rFill);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rFill) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y >= brothY - 1) {
          const h = hash3(x, y, z);
          const col = h > 0.78
            ? pal.brothGoldGleam(x, y, z)
            : (h > 0.3 ? pal.brothAmber(x, y, z) : pal.brothDeep(x, y, z));
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else {
          setSafe(g, x, y, z, pal.brothDeep(x, y, z), 'glazed_amber');
        }
      }
    }
  }

  // 2. Pierced pale-pink lotus root slices with carved radial holes (gy = 14..15)
  const lotusSlices = [
    { cx: CX - 5, cz: CZ - 4, r: 4.1 },
    { cx: CX + 4, cz: CZ - 5, r: 3.8 },
    { cx: CX - 4, cz: CZ + 5, r: 4.0 },
    { cx: CX + 6, cz: CZ + 2, r: 3.6 },
  ];
  for (const ls of lotusSlices) {
    const span = Math.ceil(ls.r);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > ls.r) continue;
        // Carve unmistakable lotus root air holes so golden broth peeks through
        const isCenterHole = d < 0.7;
        const isRingHole =
          (Math.abs(dx - 2) <= 0 && Math.abs(dz) <= 0) ||
          (Math.abs(dx + 2) <= 0 && Math.abs(dz) <= 0) ||
          (Math.abs(dx) <= 0 && Math.abs(dz - 2) <= 0) ||
          (Math.abs(dx) <= 0 && Math.abs(dz + 2) <= 0) ||
          (Math.abs(dx - 1) <= 0 && Math.abs(dz - 1) <= 0) ||
          (Math.abs(dx + 1) <= 0 && Math.abs(dz + 1) <= 0);
        if (isCenterHole || isRingHole) continue;

        const x = ls.cx + dx;
        const z = ls.cz + dz;
        const isSkin = d >= ls.r - 0.85;
        const col = isSkin ? pal.lotusSkin(x, 15, z) : pal.lotusPink(x, 15, z);
        setSafe(g, x, 14, z, col, 'matte_organic');
        setSafe(g, x, 15, z, col, 'matte_organic');
      }
    }
  }

  // 3. Tender dark-braised duck pieces bobbing in the broth (gy = 14..16)
  const duckPieces = [
    { cx: CX, cz: CZ, rx: 3.3, rz: 2.8 },
    { cx: CX - 7, cz: CZ + 1, rx: 2.7, rz: 2.4 },
    { cx: CX + 1, cz: CZ + 7, rx: 3.0, rz: 2.5 },
  ];
  for (const dp of duckPieces) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx / dp.rx, dy / 2.2, dz / dp.rz);
          if (d > 1.0) continue;
          const x = dp.cx + dx;
          const y = 14 + dy;
          const z = dp.cz + dz;
          const h = hash3(x, y, z);
          const isGlossyTop = dy === 2 && h > 0.55;
          const col = isGlossyTop
            ? pal.duckGloss(x, y, z)
            : (h > 0.45 ? pal.duckBraised(x, y, z) : pal.duckDark(x, y, z));
          setSafe(g, x, y, z, col, isGlossyTop ? 'translucent_crystal' : 'matte_organic');
        }
      }
    }
  }

  // 4. Ruby-red goji berries & fresh green scallion rings floating at gy = 15
  const gojiCoords = [
    [CX - 1, CZ - 6], [CX + 2, CZ - 2], [CX - 6, CZ - 1],
    [CX + 5, CZ + 6], [CX - 2, CZ + 3], [CX + 8, CZ - 2],
    [CX - 8, CZ + 5], [CX + 3, CZ + 9],
  ];
  for (const [gx, gz] of gojiCoords) {
    setSafe(g, gx, 15, gz, pal.gojiRed(gx, 15, gz), 'glazed_ceramic');
    if (!isLod1) setSafe(g, gx + 1, 15, gz, pal.gojiRed(gx + 1, 15, gz), 'glazed_ceramic');
  }

  const scallionCenters = [
    [CX - 3, CZ - 8], [CX + 7, CZ - 4], [CX - 8, CZ - 4],
    [CX + 1, CZ + 4], [CX - 1, CZ + 9], [CX + 6, CZ + 5],
  ];
  for (const [sx, sz] of scallionCenters) {
    setSafe(g, sx - 1, 15, sz, pal.scallionGreen(sx - 1, 15, sz), 'foliage_herb');
    setSafe(g, sx + 1, 15, sz, pal.scallionGreen(sx + 1, 15, sz), 'foliage_herb');
    setSafe(g, sx, 15, sz - 1, pal.scallionLight(sx, 15, sz - 1), 'foliage_herb');
    setSafe(g, sx, 15, sz + 1, pal.scallionLight(sx, 15, sz + 1), 'foliage_herb');
  }

  // 5. Porcelain ceramic soup ladle resting diagonally across the rim (+X/+Z, gy = 13..22)
  // Ladle spoon bowl dipping into broth at (CX + 6, CZ + 6, gy = 13..15)
  const lbx = CX + 6;
  const lbz = CZ + 6;
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 2.6) continue;
      setSafe(g, lbx + dx, 13, lbz + dz, pal.ladlePorcelain(lbx + dx, 13, lbz + dz), 'glazed_ceramic');
      if (r >= 1.7) {
        setSafe(g, lbx + dx, 14, lbz + dz, pal.ladlePorcelain(lbx + dx, 14, lbz + dz), 'glazed_ceramic');
      }
    }
  }
  // Curved ceramic ladle handle rising out over the pot rim (steps 0..12)
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    const lx = Math.round(lbx + 1 + t * 11.5);
    const lz = Math.round(lbz + 1 + t * 10.5);
    const ly = Math.round(14 + t * 8.0);
    const isBlueAccent = i === 12 || i === 10;
    const col = isBlueAccent ? pal.ladleCobalt(lx, ly, lz) : pal.ladlePorcelain(lx, ly, lz);
    setSafe(g, lx, ly, lz, col, 'glazed_ceramic');
    setSafe(g, lx, ly + 1, lz, col, 'glazed_ceramic');
    setSafe(g, lx + 1, ly, lz, pal.ladlePorcelain(lx + 1, ly, lz), 'glazed_ceramic');
  }

  // 6. Gentle rising translucent steam wisps above the hot soup (gy = 18..28)
  const wisps = isLod1
    ? [{ bx: CX - 2, bz: CZ - 1, phase: 0.4, hMax: 8 }]
    : [
        { bx: CX - 3, bz: CZ - 2, phase: 0.2, hMax: 10 },
        { bx: CX + 3, bz: CZ - 3, phase: 2.1, hMax: 9 },
        { bx: CX - 1, bz: CZ + 4, phase: 4.0, hMax: 8 },
      ];
  for (const w of wisps) {
    for (let i = 0; i <= w.hMax; i += 1) {
      const sy = 18 + i;
      const sx = Math.round(w.bx + Math.sin(i * 0.65 + w.phase) * 1.6);
      const sz = Math.round(w.bz + Math.cos(i * 0.55 + w.phase) * 1.3);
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
    strawBase: paint('plaster', 0xc49f59),
    strawLight: paint('plaster', 0xdcc07c),
    strawDark: paint('timber', 0x997437),
    strawBind: paint('timber', 0x6e4f23),

    clayRaw: paint('plaster', 0x9e583b),
    glazeEspresso: paint('glaze', 0x3b241b),
    glazeCaramel: paint('glaze', 0x734227),
    glazeCream: paint('glaze', 0xdcd4c0),

    brothAmber: paint('glaze', 0xd1942c),
    brothDeep: paint('glaze', 0x9c6516),
    brothGoldGleam: paint('glaze', 0xf0c756),

    lotusPink: paint('silk', 0xe6c1ba),
    lotusSkin: paint('plaster', 0xc79287),

    duckBraised: paint('timber', 0x733a22),
    duckDark: paint('timber', 0x4d2212),
    duckGloss: paint('glaze', 0x9c532c),

    gojiRed: paint('glaze', 0xd62418),
    scallionGreen: paint('silk', 0x3f9c42),
    scallionLight: paint('silk', 0x8cd16b),

    ladlePorcelain: paint('glaze', 0xf0ede6),
    ladleCobalt: paint('glaze', 0x2c528c),

    steamMist: paint('glaze', 0xf2f7fa),
    steamSoft: paint('glaze', 0xd8e6ed),
  };

  // 1. Braided straw trivet grounded strictly flush at gy = 0
  buildBraidedStrawTrivet(g, pal, isLod1);

  // 2. Round dark-glazed terracotta casserole pot with twin ear handles
  buildTerracottaCasserole(g, pal, isLod1);

  // 3. Golden duck broth, pierced lotus root slices, duck, goji, scallions, ladle & steam
  buildSoupContentsLadleAndSteam(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.120, y: 0, z: -0.120 }),
  max: Object.freeze({ x: 0.120, y: 0.174, z: 0.120 }),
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
  name: '雾沼莲藕老鸭砂锅',
  nameEn: 'Mistfen Lotus Duck Soup Casserole',
  lore: '深褐窑变釉陶双耳砂锅稳坐于手工草编隔热垫上，锅内盛满澄澈金黄的老鸭高汤，浮着多孔粉白莲藕片、酥烂老鸭块、朱红枸杞与翠绿葱花，青花白瓷汤勺斜倚锅沿，袅袅热气缓缓升腾。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'casserole', 'soup', 'duck', 'lotus_root']),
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
    declaredVertices: 24000,
    maxDrawCalls: 3,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['fiber_twine', 'ceramic_stoneware', 'glazed_ceramic', 'translucent_crystal', 'glazed_amber', 'matte_organic', 'foliage_herb']),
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
    "id": "c2_dish_casserole_mistfen_lotus_duck_soup_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 2.654,
    "floorY": 0.031,
    "rimY": 0.148,
    "innerBoundsM": {
      "min": [
        -0.086,
        0.031,
        -0.084
      ],
      "max": [
        0.086,
        0.148,
        0.084
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.148,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.071
    },
    "pourPort": {
      "localPos": [
        0.077,
        0.148,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.029
    }
  }),
]);
