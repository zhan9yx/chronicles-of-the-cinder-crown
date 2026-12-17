/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_oilherb_fish_preserve.js
 * Session 5 Phase 4 (Wave P4F16 / Seat neon03) standalone Culinary V3.2 module:
 * `c11_snk_oilherb_fish_preserve` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Oil & Herb Fish Preserve (`香草油渍鱼罐` / `Oil & Herb Fish Preserve`):
 * - Speckled stoneware saucer grounded flush at y = 0 across both LOD0 and LOD1
 *   (`glazed_ceramic`).
 * - Wide-mouth clear glass preserve jar (`translucent_crystal`) fitted with a
 *   hinged forged wire-bail metal clasp (`metallic_forged`), filled with golden
 *   herb-infused olive oil (`translucent_crystal`) suspending silver-skinned
 *   cured fish fillets, a fresh rosemary sprig, peppercorns, and sliced garlic.
 * - Cork-lined glass clamp lid resting open beside the jar, accompanied by a
 *   small forged steel tasting fork on the saucer rim.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_oilherb_fish_preserve';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 30;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '香草油渍鱼罐',
  nameEn: 'Oil & Herb Fish Preserve',
  category: 'small_prop',
  subCategory: 'culinary_preserve',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.126 }),
  serving: Object.freeze({ portions: 2, style: 'preserve_jar_saucer' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['preserve', 'fish', 'jar', 'herbs', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.16, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.16, 0.26]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the speckled stoneware saucer grounded strictly flush at gy = 0
 * with a gentle raised rim (`glazed_ceramic`).
 */
function buildStonewareSaucer(g, pal, isLod1) {
  const cx = 26;
  const cz = 22;
  for (let z = 2; z <= 42; z += 1) {
    for (let x = 6; x <= 46; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      // Flat foot ring grounded flush at gy = 0
      if (r <= 14.5) {
        g.set(x, 0, z, pal.stoneFoot(x, 0, z), 'glazed_ceramic');
      }
      // Solid saucer floor at gy = 1
      if (r <= 17.5) {
        const isSpeck = !isLod1 && ((x * 13 + z * 7) % 19 === 0);
        g.set(x, 1, z, isSpeck ? pal.stoneSpeck(x, 1, z) : pal.stoneMain(x, 1, z), 'glazed_ceramic');
      }
      // Curved saucer rim at gy = 2..3
      if (r >= 15.6 && r <= 19.2) {
        g.set(x, 2, z, pal.stoneMain(x, 2, z), 'glazed_ceramic');
      }
      if (r >= 17.6 && r <= 19.8) {
        g.set(x, 3, z, r >= 19.0 ? pal.stoneRim(x, 3, z) : pal.stoneBright(x, 3, z), 'glazed_ceramic');
      }
      if (!isLod1 && r >= 19.0 && r <= 19.9) {
        g.set(x, 4, z, pal.stoneRim(x, 4, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Sculpts the wide-mouth clear glass preserve jar (`translucent_crystal`),
 * golden herb-infused olive oil interior, suspended silver-skinned fish
 * fillets, rosemary sprig, peppercorns, sliced garlic clove, and hinged
 * wire-bail metal clasp (`metallic_forged`).
 */
function buildPreserveJarAndContents(g, pal, isLod1) {
  const jx = 19;
  const jz = 21;

  // 1. Thick glass base & cylindrical glass body + neck + wide-mouth lip (gy = 2..22)
  for (let y = 2; y <= 22; y += 1) {
    let rOut = 8.8;
    let rIn = 7.3;
    if (y === 2) {
      rOut = 8.0;
      rIn = 0;
    } else if (y === 3) {
      rOut = 8.6;
      rIn = 0;
    } else if (y === 19) {
      rOut = 8.2;
      rIn = 6.9;
    } else if (y === 20) {
      rOut = 7.7;
      rIn = 6.5;
    } else if (y >= 21) {
      rOut = 8.3;
      rIn = 6.6;
    }

    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = jx + dx;
        const gz = jz + dz;

        if (r >= rIn) {
          const isRim = y >= 21 || y <= 3;
          g.set(gx, y, gz, isRim ? pal.glassRim(gx, y, gz) : pal.glassClear(gx, y, gz), 'translucent_crystal');
        } else if (y >= 4 && y <= 18) {
          // Golden herb-infused olive oil filling the jar interior
          const oilCol = y === 18 ? pal.oliveOilTop(gx, y, gz) : pal.oliveOil(gx, y, gz);
          g.set(gx, y, gz, oilCol, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Three plump silver-skinned cured fish fillets suspended inside the oil (gy = 5..16)
  const fillets = [
    { ox: -2.6, oz: -1.8, y0: 5, y1: 15, tiltX: 0.14 },
    { ox: 2.2, oz: -1.4, y0: 5, y1: 16, tiltX: -0.10 },
    { ox: 0.2, oz: 2.6, y0: 6, y1: 15, tiltX: 0.06 },
  ];
  for (const f of fillets) {
    for (let y = f.y0; y <= f.y1; y += 1) {
      const t = (y - f.y0) / Math.max(1, f.y1 - f.y0);
      const rad = 1.9 * Math.sin(t * Math.PI * 0.85 + 0.15) + 0.6;
      const fx = jx + f.ox + (y - f.y0) * f.tiltX;
      const fz = jz + f.oz;
      const rInt = Math.ceil(rad);
      for (let dz = -rInt; dz <= rInt; dz += 1) {
        for (let dx = -rInt; dx <= rInt; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > rad) continue;
          const gx = Math.round(fx + dx);
          const gz = Math.round(fz + dz);
          if (Math.hypot(gx - jx, gz - jz) >= 6.8) continue;
          // Outer flank displays iridescent silver-blue skin (`metallic_forged`)
          const isSkin = d >= rad - 0.85 && (dx * f.ox + dz * f.oz >= 0);
          if (isSkin) {
            g.set(gx, y, gz, pal.fishSilver(gx, y, gz), 'metallic_forged');
          } else {
            g.set(gx, y, gz, pal.fishFlesh(gx, y, gz), 'matte_voxel');
          }
        }
      }
    }
  }

  // 3. Aromatic green rosemary sprig rising diagonally inside the oil (gy = 5..17)
  for (let i = 0; i <= 12; i += 1) {
    const px = Math.round(jx - 3 + i * 0.45);
    const py = 5 + i;
    const pz = Math.round(jz + 4 - i * 0.28);
    if (Math.hypot(px - jx, pz - jz) >= 6.8) continue;
    g.set(px, py, pz, pal.herbStem(px, py, pz), 'matte_voxel');
    if (!isLod1 && i > 0 && i < 12) {
      g.set(px + 1, py, pz, pal.rosemaryLeaf(px + 1, py, pz), 'matte_voxel');
      g.set(px, py, pz - 1, pal.rosemaryBright(px, py, pz - 1), 'matte_voxel');
    }
  }

  // 4. Sliced garlic cloves leaning near the glass wall (gy = 6..12)
  const garlicSlices = [
    { x: jx + 4, y: 8, z: jz + 2 },
    { x: jx - 4, y: 11, z: jz + 2 },
  ];
  for (const s of garlicSlices) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dy) === 1 && Math.abs(dz) === 1) continue;
        g.set(s.x, s.y + dy, s.z + dz, pal.garlicSlice(s.x, s.y + dy, s.z + dz), 'matte_voxel');
      }
    }
  }

  // 5. Whole black & pink peppercorns resting near the jar floor (gy = 4..6)
  const peppercorns = [
    { x: jx - 4, y: 4, z: jz - 2, pink: false },
    { x: jx + 1, y: 4, z: jz - 5, pink: true },
    { x: jx + 5, y: 4, z: jz - 1, pink: false },
    { x: jx - 1, y: 5, z: jz + 5, pink: true },
    { x: jx + 3, y: 5, z: jz + 4, pink: false },
    { x: jx - 5, y: 4, z: jz + 1, pink: false },
  ];
  for (const p of peppercorns) {
    g.set(p.x, p.y, p.z, p.pink ? pal.pepperPink(p.x, p.y, p.z) : pal.pepperBlack(p.x, p.y, p.z), 'matte_voxel');
  }

  // 6. Hinged wire-bail metal clasp around jar neck (`metallic_forged`, gy = 13..21)
  for (let dz = -9; dz <= 9; dz += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 7.8 && r <= 8.9) {
        g.set(jx + dx, 20, jz + dz, pal.wireSteel(jx + dx, 20, jz + dz), 'metallic_forged');
      }
    }
  }
  // Front wire latch lever hanging down -X side (x = jx - 9, gy = 13..20)
  for (let y = 13; y <= 20; y += 1) {
    g.set(jx - 9, y, jz - 2, pal.wireBright(jx - 9, y, jz - 2), 'metallic_forged');
    g.set(jx - 9, y, jz + 2, pal.wireBright(jx - 9, y, jz + 2), 'metallic_forged');
  }
  for (let z = jz - 2; z <= jz + 2; z += 1) {
    g.set(jx - 9, 13, z, pal.wireSteel(jx - 9, 13, z), 'metallic_forged');
    g.set(jx - 9, 17, z, pal.wireBright(jx - 9, 17, z), 'metallic_forged');
  }
  // Rear hinge knuckles on +X side facing the opened lid
  for (let z = jz - 2; z <= jz + 2; z += 1) {
    g.set(jx + 9, 20, z, pal.wireSteel(jx + 9, 20, z), 'metallic_forged');
    g.set(jx + 9, 21, z, pal.wireBright(jx + 9, 21, z), 'metallic_forged');
  }
}

/**
 * Sculpts the opened cork-lined glass clamp lid resting on the right-rear
 * quadrant of the stoneware saucer (`matte_voxel` cork + `translucent_crystal`
 * glass cap + `metallic_forged` wire hinge arch).
 */
function buildOpenedCorkLid(g, pal) {
  const lx = 35;
  const lz = 16;

  // Cork sealing gasket & plug facing down/slightly tilted on saucer (gy = 2..3)
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = lx + dx;
      const gz = lz + dz;
      if (r <= 6.2) {
        g.set(gx, 2, gz, pal.corkMain(gx, 2, gz), 'matte_voxel');
      }
      if (r <= 6.6) {
        g.set(gx, 3, gz, r >= 5.2 ? pal.corkRim(gx, 3, gz) : pal.corkMain(gx, 3, gz), 'matte_voxel');
      }
      // Clear glass clamp lid cap atop the cork seal (gy = 4..5)
      if (r <= 7.2) {
        g.set(gx, 4, gz, pal.glassRim(gx, 4, gz), 'translucent_crystal');
      }
      if (r <= 5.4) {
        g.set(gx, 5, gz, pal.glassClear(gx, 5, gz), 'translucent_crystal');
      }
    }
  }

  // Wire-bail clamp arch hugging the top edge of the opened lid (`metallic_forged`)
  for (let z = lz - 3; z <= lz + 3; z += 1) {
    g.set(lx - 7, 4, z, pal.wireSteel(lx - 7, 4, z), 'metallic_forged');
    g.set(lx - 6, 5, z, pal.wireBright(lx - 6, 5, z), 'metallic_forged');
  }
  for (let x = lx - 6; x <= lx + 6; x += 1) {
    g.set(x, 5, lz - 3, pal.wireBright(x, 5, lz - 3), 'metallic_forged');
    g.set(x, 5, lz + 3, pal.wireBright(x, 5, lz + 3), 'metallic_forged');
  }
}

/**
 * Sculpts a small forged steel tasting fork resting across the front-right
 * section of the stoneware saucer (`metallic_forged`).
 */
function buildSteelTastingFork(g, pal) {
  const fz = 32;
  // Slender forged handle (x = 22..35, gy = 2)
  for (let x = 22; x <= 35; x += 1) {
    const col = x <= 25 ? pal.wireBright(x, 2, fz) : pal.wireSteel(x, 2, fz);
    g.set(x, 2, fz, col, 'metallic_forged');
    if (x <= 27) {
      g.set(x, 2, fz + 1, pal.wireSteel(x, 2, fz + 1), 'metallic_forged');
    }
  }
  // Flared fork shoulder (x = 36..37, z = fz-1 .. fz+1)
  for (let x = 36; x <= 37; x += 1) {
    for (let z = fz - 1; z <= fz + 1; z += 1) {
      g.set(x, 2, z, pal.wireSteel(x, 2, z), 'metallic_forged');
    }
  }
  // Three small curved tasting tines (x = 38..43, gy = 2..3)
  for (let x = 38; x <= 43; x += 1) {
    const y = x >= 42 ? 3 : 2;
    g.set(x, y, fz - 1, pal.wireBright(x, y, fz - 1), 'metallic_forged');
    g.set(x, y, fz, pal.wireBright(x, y, fz), 'metallic_forged');
    g.set(x, y, fz + 1, pal.wireBright(x, y, fz + 1), 'metallic_forged');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    stoneMain: paint('glaze', 0xd6cfc2),
    stoneBright: paint('glaze', 0xe6e0d4),
    stoneFoot: paint('glaze', 0xa69b8a),
    stoneRim: paint('glaze', 0x8c7b68),
    stoneSpeck: paint('glaze', 0x6e6255),

    glassClear: paint('glaze', 0xcde8e3),
    glassRim: paint('glaze', 0xe3f5f2),

    oliveOil: paint('glaze', 0xc99c28),
    oliveOilTop: paint('glaze', 0xe6bc3c),

    fishFlesh: paint('plaster', 0xf0e1cc),
    fishSilver: paint('metal', 0x9cb2c4),

    herbStem: paint('timber', 0x3b5926),
    rosemaryLeaf: paint('plaster', 0x457830),
    rosemaryBright: paint('plaster', 0x669e46),
    garlicSlice: paint('plaster', 0xf5ebd3),
    pepperBlack: paint('plaster', 0x2b2623),
    pepperPink: paint('plaster', 0xb8464d),

    corkMain: paint('timber', 0xb58652),
    corkRim: paint('timber', 0x94683b),

    wireSteel: paint('metal', 0x949ea8),
    wireBright: paint('metal', 0xcfd8e0),
  };

  // 1. Stoneware saucer grounded flush at gy = 0
  buildStonewareSaucer(g, pal, isLod1);

  // 2. Wide-mouth clear glass preserve jar with olive oil, fish, herbs & wire clasp
  buildPreserveJarAndContents(g, pal, isLod1);

  // 3. Opened cork-lined glass clamp lid resting beside the jar
  buildOpenedCorkLid(g, pal);

  // 4. Small forged steel tasting fork resting on the saucer
  buildSteelTastingFork(g, pal);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.162, y: 0.138, z: 0.132 }),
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
  name: '香草油渍鱼罐',
  nameEn: 'Oil & Herb Fish Preserve',
  lore: '宽口透明玻璃卡扣保鲜罐坐于粗陶浅碟上，金黄香草橄榄油中浸渍着银皮鱼柳、迷迭香枝、胡椒粒与蒜片，旁置带软木密封垫的翻盖与小巧锻钢品尝叉。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'preserve', 'fish', 'jar', 'tavern_banquet']),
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
    sharedMaterialKeys: Object.freeze(['translucent_crystal', 'glazed_ceramic', 'metallic_forged', 'matte_voxel']),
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
