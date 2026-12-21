/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_birchsap_clear_carafe.js
 * Session 5 Phase 4 (Wave P4F11 / Seat neon02) standalone Culinary V3.2 module:
 * `c11_snk_birchsap_clear_carafe` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Birchsap Clear Carafe (`白桦树汁清澄玻璃壶` / `Birchsap Clear Carafe`):
 * - Pale turned round birchwood serving tray with a strictly flat foot ring
 *   grounded at y = 0 (`matte_voxel`), featuring subtle pale-cream wood grain
 *   and a bark-flecked rim edge.
 * - Slender-necked, softly curved clear glass decanter (`translucent_crystal`)
 *   filled with luminous pale silver-green spring birch sap, topped with
 *   floating fresh mint leaves and faceted crushed ice crystals.
 * - Coiled natural hemp twine wrapped around the carafe neck with a hanging
 *   pale birch-bark label tag marked by dark horizontal lenticel dashes.
 * - Matching clear glass tasting tumbler beside the carafe, half-filled with
 *   chilled birch sap, a floating ice shard, and a fresh mint sprig.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_birchsap_clear_carafe';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 44;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '白桦树汁清澄玻璃壶',
  nameEn: 'Birchsap Clear Carafe',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.12 }),
  serving: Object.freeze({ portions: 4, style: 'beverage_carafe_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'carafe', 'glass', 'birchsap', 'tray', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.26, 0.32]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.26, 0.32]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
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
 * Stamps the pale round birchwood serving tray with a strictly flat grounded
 * foot ring at gy = 0 (bounds.min.y === 0 across both LOD0 and LOD1).
 */
function buildBirchTray(g, pal, isLod1) {
  // Flat grounded birch foot ring at gy = 0..1 (solid 2-vox base stability)
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 12.2 && r <= 17.6) {
        const x = CX + dx;
        const z = CZ + dz;
        setSafe(g, x, 0, z, pal.birchFoot(x, 0, z), 'matte_voxel');
      }
    }
  }

  // Smooth turned birchwood tray floor (gy = 1..2)
  lathe(
    g,
    CX,
    CZ,
    [
      [1, 19.6],
      [2, 21.8],
    ],
    pal.birchPale,
    'matte_voxel',
  );

  // Raised beveled birch tray rim (gy = 3..4) with subtle bark-flecked outer band
  for (let dz = -23; dz <= 23; dz += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 19.6 || r > 22.8) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const isOuter = r >= 21.6;
      const isBarkDash = isOuter && hash2D(x >> 1, z >> 1, 17) > 0.78;
      const col3 = isBarkDash ? pal.barkDash(x, 3, z) : (isOuter ? pal.birchEdge(x, 3, z) : pal.birchPale(x, 3, z));
      setSafe(g, x, 3, z, col3, 'matte_voxel');
      if (r >= 20.6) {
        setSafe(g, x, 4, z, isOuter ? pal.birchEdge(x, 4, z) : pal.birchCream(x, 4, z), 'matte_voxel');
      }
    }
  }

  // Subtle decorative turned wood inlay ring in LOD0
  if (!isLod1) {
    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r >= 18.2 && r <= 19.0) {
          const x = CX + dx;
          const z = CZ + dz;
          setSafe(g, x, 2, z, pal.birchEdge(x, 2, z), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Computes the outer radius of the graceful teardrop glass carafe by height gy (3..41).
 */
function carafeRadiusAt(y) {
  if (y <= 5) return 9.4 + (y - 3) * 0.7;
  if (y <= 13) return 10.8 + Math.sin(((y - 5) / 8) * (Math.PI * 0.5)) * 1.6;
  if (y <= 24) {
    const t = (y - 13) / 11;
    return 12.4 - (12.4 - 4.7) * (0.5 - 0.5 * Math.cos(t * Math.PI));
  }
  if (y <= 34) return 4.7 - Math.sin(((y - 24) / 10) * Math.PI) * 0.35;
  const t = (y - 34) / 7;
  return 4.7 + t * t * 1.9;
}

/**
 * Sculpts the slender-necked, softly curved clear glass decanter (`translucent_crystal`),
 * filled with pale silver-green birch sap, floating fresh mint leaves, crushed ice cubes,
 * and neck-tied hemp twine with a hanging birch-bark tag.
 */
function buildClearCarafe(g, cx, cz, pal, isLod1) {
  const sapTopY = 20;

  // Solid thick crystal glass base (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rOut = carafeRadiusAt(y);
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = cx + dx;
        const z = cz + dz;
        setSafe(g, x, y, z, r > rOut - 1.5 ? pal.glassRim(x, y, z) : pal.glassBase(x, y, z), 'translucent_crystal');
      }
    }
  }

  // Hollow curved clear glass walls + shimmering birch sap fill (gy = 5..41)
  for (let y = 5; y <= 41; y += 1) {
    const rOut = carafeRadiusAt(y);
    const wallThick = y >= 37 ? 1.3 : 1.55;
    const rIn = Math.max(2.2, rOut - wallThick);
    const span = Math.ceil(rOut) + 2;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        // Gentle pouring spout pinch on +X/+Z rim at y >= 38
        const spoutBonus = (y >= 38 && dx > 0 && Math.abs(dz) <= 2) ? (y - 37) * 0.45 : 0;
        const r = Math.hypot(dx - spoutBonus * 0.5, dz);
        const x = cx + dx;
        const z = cz + dz;

        if (r >= rIn && r <= rOut + spoutBonus * 0.35) {
          const isHighlight = (dx + dz) >= rOut * 0.65 || y === 41;
          const gCol = isHighlight ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z);
          setSafe(g, x, y, z, gCol, 'translucent_crystal');
        } else if (r < rIn && y <= sapTopY) {
          // Clear pale silver-green birch sap liquid with subtle luminous meniscus
          const isMeniscus = y >= sapTopY - 1;
          const isCoreGleam = !isLod1 && r < rIn * 0.55 && y >= 10 && y <= 18 && ((x + y + z) % 7 === 0);
          if (isCoreGleam) {
            setSafe(g, x, y, z, 0xd8f5e8, 'translucent_crystal');
          } else {
            const sCol = isMeniscus ? pal.sapSilver(x, y, z) : pal.sapPaleGreen(x, y, z);
            setSafe(g, x, y, z, sCol, 'translucent_crystal');
          }
        }
      }
    }
  }

  // Floating faceted crushed ice crystals on the birch sap surface (gy = 19..21)
  const iceCubes = isLod1
    ? [
        [cx - 3, 20, cz - 2],
        [cx + 3, 20, cz + 2],
        [cx - 1, 20, cz + 3],
      ]
    : [
        [cx - 4, 20, cz - 2],
        [cx + 3, 20, cz + 2],
        [cx - 1, 20, cz + 4],
        [cx + 2, 20, cz - 3],
        [cx - 3, 19, cz + 1],
      ];
  for (const [ix, iy, iz] of iceCubes) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          const col = dy === 1 ? pal.iceBright(ix + dx, iy + dy, iz + dz) : pal.iceClear(ix + dx, iy + dy, iz + dz);
          setSafe(g, ix + dx, iy + dy, iz + dz, col, 'translucent_crystal');
        }
      }
    }
  }

  // Floating fresh emerald mint leaves resting atop the sap meniscus (gy = 20..21)
  const mintLeaves = [
    { ox: cx - 2, oz: cz - 1, dx: 1, dz: 1 },
    { ox: cx + 2, oz: cz - 1, dx: -1, dz: 1 },
  ];
  for (const leaf of mintLeaves) {
    for (let i = 0; i <= 4; i += 1) {
      const lx = leaf.ox + Math.round(leaf.dx * i * 0.8);
      const lz = leaf.oz + Math.round(leaf.dz * i * 0.8);
      const w = i === 0 || i === 4 ? 0 : 1;
      for (let p = -w; p <= w; p += 1) {
        const px = lx + p;
        const pz = lz - p;
        const mCol = p === 0 ? pal.mintBright(px, 21, pz) : pal.mintMid(px, 21, pz);
        setSafe(g, px, 21, pz, mCol, 'matte_voxel');
      }
    }
  }

  // Coiled natural hemp twine around slender carafe neck (gy = 27..30)
  for (let y = 27; y <= 30; y += 1) {
    const rNeck = carafeRadiusAt(y) + 0.55;
    const span = Math.ceil(rNeck) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r >= rNeck - 0.5 && r <= rNeck + 0.85) {
          const x = cx + dx;
          const z = cz + dz;
          const isDark = (y + dx + dz) % 2 === 0;
          setSafe(g, x, y, z, isDark ? pal.twineDark(x, y, z) : pal.twineWarm(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // Twine knot & hanging pale birch-bark tag on front-right of carafe neck (+Z/+X)
  const knotX = cx + 4;
  const knotZ = cz + 4;
  setSafe(g, knotX, 28, knotZ, pal.twineWarm(knotX, 28, knotZ), 'matte_voxel');
  setSafe(g, knotX + 1, 28, knotZ + 1, pal.twineDark(knotX + 1, 28, knotZ + 1), 'matte_voxel');
  setSafe(g, knotX + 1, 27, knotZ + 1, pal.twineWarm(knotX + 1, 27, knotZ + 1), 'matte_voxel');

  // Birch-bark hanging label tag (gy = 21..26) with authentic dark lenticel dashes
  for (let y = 21; y <= 26; y += 1) {
    for (let dx = 0; dx <= 3; dx += 1) {
      const tx = knotX + dx;
      const tz = knotZ + 2;
      if (y === 26 && (dx === 0 || dx === 3)) continue;
      const isLenticel = (y === 24 && dx >= 1 && dx <= 2) || (y === 22 && dx === 1);
      const tCol = isLenticel ? pal.barkDash(tx, y, tz) : pal.barkPaper(tx, y, tz);
      setSafe(g, tx, y, tz, tCol, 'matte_voxel');
    }
  }
}

/**
 * Sculpts the matching clear glass tasting tumbler beside the carafe,
 * half-filled with chilled pale silver-green birch sap, an ice shard, and a mint sprig.
 */
function buildTastingTumbler(g, cx, cz, pal, isLod1) {
  const cupSapTopY = 10;

  // Solid crystal glass base (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 5.6) continue;
        const x = cx + dx;
        const z = cz + dz;
        setSafe(g, x, y, z, pal.glassBase(x, y, z), 'translucent_crystal');
      }
    }
  }

  // Gently flared clear glass walls + half-filled birch sap (gy = 5..16)
  for (let y = 5; y <= 16; y += 1) {
    const t = (y - 5) / 11;
    const rOut = 5.6 + t * 1.1;
    const rIn = rOut - 1.25;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        const x = cx + dx;
        const z = cz + dz;
        if (r >= rIn && r <= rOut) {
          const isRim = y === 16 || (dx + dz) >= rOut * 0.7;
          setSafe(g, x, y, z, isRim ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z), 'translucent_crystal');
        } else if (r < rIn && y <= cupSapTopY) {
          const sCol = y === cupSapTopY ? pal.sapSilver(x, y, z) : pal.sapPaleGreen(x, y, z);
          setSafe(g, x, y, z, sCol, 'translucent_crystal');
        }
      }
    }
  }

  // Floating ice cube inside tumbler (gy = 10..11)
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = 0; dz <= 1; dz += 1) {
      for (let dx = 0; dx <= 1; dx += 1) {
        setSafe(g, cx - 1 + dx, 10 + dy, cz - 1 + dz, pal.iceBright(cx + dx, 10 + dy, cz + dz), 'translucent_crystal');
      }
    }
  }

  // Fresh miniature mint sprig resting on tumbler rim (LOD0 & LOD1)
  const sprig = isLod1
    ? [
        [cx + 3, 16, cz + 2],
        [cx + 4, 17, cz + 3],
        [cx + 5, 17, cz + 3],
      ]
    : [
        [cx + 2, 15, cz + 2],
        [cx + 3, 16, cz + 2],
        [cx + 4, 17, cz + 3],
        [cx + 5, 17, cz + 3],
        [cx + 4, 17, cz + 2],
        [cx + 3, 17, cz + 4],
      ];
  for (const [mx, my, mz] of sprig) {
    setSafe(g, mx, my, mz, (mx + mz) % 2 === 0 ? pal.mintBright(mx, my, mz) : pal.mintDark(mx, my, mz), 'matte_voxel');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    birchPale: paint('timber', 0xe6dac4),
    birchCream: paint('timber', 0xf2ead9),
    birchEdge: paint('timber', 0xc9b595),
    birchFoot: paint('timber', 0xb8a17f),
    barkPaper: paint('plaster', 0xf5efe4),
    barkDash: paint('timber', 0x5c4b3c),

    glassClear: paint('glaze', 0xd8eef5),
    glassHighlight: paint('glaze', 0xf2fbff),
    glassBase: paint('glaze', 0xb8d9e6),
    glassRim: paint('glaze', 0xe6f6fc),

    sapPaleGreen: paint('glaze', 0xc2ebd6),
    sapSilver: paint('glaze', 0xdff7ec),

    iceClear: paint('glaze', 0xc8eefc),
    iceBright: paint('glaze', 0xf0fbff),

    mintDark: paint('silk', 0x206e3b),
    mintMid: paint('silk', 0x359e56),
    mintBright: paint('silk', 0x67cf82),

    twineWarm: paint('timber', 0xb89668),
    twineDark: paint('timber', 0x8f6f47),
  };

  // 1. Round pale birchwood serving tray grounded strictly flush at gy = 0
  buildBirchTray(g, pal, isLod1);

  // 2. Slender-necked clear glass carafe with birch sap, floating mint, ice & neck tag
  buildClearCarafe(g, CX - 5, CZ - 2, pal, isLod1);

  // 3. Matching clear glass tasting tumbler half-filled with birch sap & mint sprig
  buildTastingTumbler(g, CX + 11, CZ + 6, pal, isLod1);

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
  max: Object.freeze({ x: 0.162, y: 0.252, z: 0.162 }),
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
  name: '白桦树汁清澄玻璃壶',
  nameEn: 'Birchsap Clear Carafe',
  lore: '浅色白桦木圆盘之上立有细颈弧腹透明玻璃分酒壶，壶内盛满微泛淡绿银光的清澄白桦树汁并漂浮鲜嫩薄荷叶与碎冰晶，壶颈系麻绳与白桦皮小签，一侧配同款透明小玻璃杯盛半杯树汁。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'beverage', 'carafe', 'birchsap', 'tavern_banquet']),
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
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'translucent_crystal']),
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
    "id": "c11_snk_birchsap_clear_carafe_vessel",
    "kind": "beverage_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 4.993,
    "floorY": 0.045,
    "rimY": 0.214,
    "innerBoundsM": {
      "min": [
        -0.097,
        0.045,
        -0.097
      ],
      "max": [
        0.097,
        0.214,
        0.097
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.214,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.082
    },
    "pourPort": {
      "localPos": [
        0.087,
        0.214,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.034
    }
  }),
]);
