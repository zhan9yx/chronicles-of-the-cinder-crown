/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_stout_roast_porkknuckle.js
 * Session 5 Phase 4 (Wave P4F18 / Seat neon02) standalone Culinary V3.2 module:
 * `c11_snk_stout_roast_porkknuckle` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Stout Roast Pork Knuckle (`黑啤烤猪肘` / `Stout Roast Pork Knuckle`):
 * - Thick dark-oak tavern trencher platter with a recessed carved juice groove
 *   holding pooled dark stout gravy drippings, grounded strictly flush at y = 0
 *   (`matte_voxel` + `glazed_ceramic`).
 * - Towering crisp-crackling mahogany-amber roasted pork knuckle with diamond
 *   scored rind, glossy dark stout gravy glaze (`glazed_ceramic`), and a proud
 *   exposed pale ivory shank bone rising from the crown.
 * - Tucked around the base with braised wine-purple red cabbage ribbons and
 *   herb-flecked golden roasted baby potatoes, plus a two-tined forged steel
 *   carving fork (`metallic_forged`) driven upright into the oak board edge.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_stout_roast_porkknuckle';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 30;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黑啤烤猪肘',
  nameEn: 'Stout Roast Pork Knuckle',
  category: 'small_prop',
  subCategory: 'culinary_roast',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.108 }),
  serving: Object.freeze({ portions: 2, style: 'oak_trencher_roast' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pork_knuckle', 'roast', 'stout', 'banquet', 'tavern', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.16, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.16, 0.24]),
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
 * Stamps the thick dark-oak trencher platter grounded strictly flush at gy = 0
 * with a carved perimeter juice groove holding glossy dark stout drippings.
 */
function buildOakTrencherPlatter(g, pal, isLod1) {
  const minX = 5;
  const maxX = 52;
  const minZ = 5;
  const maxZ = 40;

  // Solid dark-oak trencher slab (gy = 0..3)
  for (let y = 0; y <= 3; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 5 && z < minZ + 5 ? Math.hypot(minX + 5 - x, minZ + 5 - z) : 0) ||
          (x > maxX - 5 && z < minZ + 5 ? Math.hypot(x - (maxX - 5), minZ + 5 - z) : 0) ||
          (x < minX + 5 && z > maxZ - 5 ? Math.hypot(minX + 5 - x, z - (maxZ - 5)) : 0) ||
          (x > maxX - 5 && z > maxZ - 5 ? Math.hypot(x - (maxX - 5), z - (maxZ - 5)) : 0);
        if (cornerDist > 5.2 - inset * 0.5) continue;

        // Carved perimeter juice groove at gy = 3 (2 voxels inside the outer rim)
        const onGroove =
          y === 3 &&
          ((x === minX + 2 || x === maxX - 2) && z >= minZ + 4 && z <= maxZ - 4 ||
            (z === minZ + 2 || z === maxZ - 2) && x >= minX + 4 && x <= maxX - 4);
        if (onGroove) {
          // Pool dark stout gravy glaze in the carved channel at gy = 2
          setSafe(g, x, 2, z, pal.stoutGravy(x, 2, z), 'glazed_ceramic');
          continue;
        }

        const isOuterBevel = x <= minX + 1 || x >= maxX - 1 || z <= minZ + 1 || z >= maxZ - 1;
        const isPlankSeam = !isLod1 && y === 3 && (z === 17 || z === 28);
        const col = isOuterBevel || isPlankSeam
          ? pal.oakDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.65 ? pal.oakWarm(x, y, z) : pal.oakBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the towering crisp-crackling mahogany-amber roasted pork knuckle with
 * diamond-scored rind, dark stout gravy sheen (`glazed_ceramic`), and exposed
 * pale ivory shank bone protruding from the top.
 */
function buildRoastPorkKnuckle(g, pal, isLod1) {
  const kx = 26;
  const kz = 22;

  // 1. Hefty roasted knuckle meat & crisp scored rind (gy = 4..18)
  for (let y = 4; y <= 18; y += 1) {
    const t = (y - 4) / 14; // 0 = broad base, 1 = tapered crown
    const profile = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92 + 0.25);
    const rx = 5.4 + profile * 4.4;
    const rz = 4.9 + profile * 3.9;
    // Slight organic lean toward -X/+Z
    const cx = kx + (t - 0.5) * 1.1;
    const cz = kz - (t - 0.5) * 0.6;
    const span = Math.ceil(Math.max(rx, rz)) + 2;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        const ang = Math.atan2(dz, dx);
        // Subtle crackling blister undulation
        const blister = (hash3(x, y, z) - 0.5) * 0.14 + Math.sin(ang * 5 + y * 0.5) * 0.04;
        const d = Math.hypot(dx / rx, dz / rz) + blister;
        if (d > 1.0) continue;

        const isOuterRind = d > 0.80 || y === 18;
        // Diamond crackling cross-score pattern on exterior rind
        const scoreA = ((x + y) % 4 + 4) % 4 === 0;
        const scoreB = ((z - y) % 4 + 4) % 4 === 0;
        const isScoreValley = isOuterRind && !isLod1 && (scoreA || scoreB);
        const h = hash3(x, y, z);

        if (isScoreValley) {
          // Dark caramelized stout gravy settled inside score lines
          setSafe(g, x, y, z, pal.stoutGravy(x, y, z), 'glazed_ceramic');
        } else if (isOuterRind) {
          // Glossy stout-lacquered crackling rind with crisp amber blisters
          const isGlazeRun = (y >= 9 && h > 0.56) || (y <= 7 && h > 0.62);
          if (isGlazeRun) {
            const gCol = h > 0.80 ? pal.cracklingAmber(x, y, z) : pal.stoutGlaze(x, y, z);
            setSafe(g, x, y, z, gCol, 'glazed_ceramic');
          } else {
            const rCol = h > 0.65
              ? pal.cracklingBright(x, y, z)
              : (h < 0.25 ? pal.cracklingDark(x, y, z) : pal.cracklingMahogany(x, y, z));
            setSafe(g, x, y, z, rCol, 'matte_voxel');
          }
        } else {
          setSafe(g, x, y, z, pal.roastMeatInner(x, y, z), 'matte_voxel');
        }
      }
    }
  }

  // 2. Exposed pale ivory shank bone emerging cleanly from the knuckle crown (gy = 18..24)
  for (let y = 18; y <= 24; y += 1) {
    const bx = kx + 1 + (y >= 22 ? 1 : 0);
    const bz = kz - 1;
    const isJointCap = y >= 23;
    const r = isJointCap ? 2.4 : 1.7;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        // Marrow hollow dimple on very top of bone
        if (y === 24 && dist < 0.9) continue;
        const x = bx + dx;
        const z = bz + dz;
        const col = y === 18
          ? pal.boneSeared(x, y, z)
          : (isJointCap ? pal.boneJoint(x, y, z) : pal.boneIvory(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 3. Glossy dark stout gravy pool shimmering around the knuckle foot (gy = 4)
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const r = Math.hypot(dx / 11.4, dz / 10.2);
      if (r < 0.78 || r > 1.0) continue;
      const x = kx + dx;
      const z = kz + dz;
      if (hash3(x, 4, z) > 0.32) {
        setSafe(g, x, 4, z, pal.stoutGravy(x, 4, z), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Tucks braised wine-purple red cabbage ribbons and golden herb-roasted baby
 * potatoes around the knuckle base.
 */
function buildSidesCabbageAndPotatoes(g, pal, isLod1) {
  // 1. Braised red cabbage crescent on the left/rear side (x = 10..20, z = 12..32, gy = 4..7)
  for (let y = 4; y <= 7; y += 1) {
    for (let z = 12; z <= 32; z += 1) {
      for (let x = 10; x <= 20; x += 1) {
        const distFromKnuckle = Math.hypot((x - 26) / 10.5, (z - 22) / 9.8);
        if (distFromKnuckle < 0.92) continue;
        const mound = Math.hypot((x - 14.5) / 5.2, (z - 22) / 10.4, (y - 4) / 3.4);
        const ribbonWave = (hash3(x, y, z) - 0.5) * 0.32 + Math.sin(z * 0.7 + x * 0.4) * 0.12;
        if (mound + ribbonWave > 1.0) continue;

        const h = hash3(x, y, z);
        if (y >= 6 && h > 0.76) {
          setSafe(g, x, y, z, pal.cabbageGlaze(x, y, z), 'glazed_ceramic');
        } else {
          const col = h > 0.62
            ? pal.cabbageBright(x, y, z)
            : (h < 0.28 ? pal.cabbageDeep(x, y, z) : pal.cabbageWine(x, y, z));
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // 2. Roasted baby potatoes tucked along the right & front-right (gy = 4..7)
  const potatoes = [
    { cx: 37, cz: 13, rx: 2.7, ry: 2.0, rz: 2.3 },
    { cx: 41, cz: 17, rx: 2.4, ry: 1.9, rz: 2.6 },
    { cx: 38, cz: 29, rx: 2.8, ry: 2.1, rz: 2.4 },
    { cx: 32, cz: 33, rx: 2.5, ry: 1.9, rz: 2.2 },
    { cx: 22, cz: 34, rx: 2.6, ry: 2.0, rz: 2.3 },
    { cx: 34, cz: 10, rx: 2.3, ry: 1.8, rz: 2.1 },
  ];
  for (let i = 0; i < potatoes.length; i += 1) {
    const p = potatoes[i];
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx / p.rx, (dy - 1.1) / p.ry, dz / p.rz);
          if (d > 1.0) continue;
          const x = p.cx + dx;
          const y = 4 + dy;
          const z = p.cz + dz;
          const h = hash3(x, y, z);
          let col;
          if (!isLod1 && dy >= 2 && h > 0.88) {
            col = pal.herbGreen(x, y, z);
          } else if (h > 0.72) {
            col = pal.potatoFlesh(x, y, z);
          } else if (h < 0.28) {
            col = pal.potatoCrisp(x, y, z);
          } else {
            col = pal.potatoGold(x, y, z);
          }
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Drives a heavy two-tined forged steel carving fork (`metallic_forged`) with a
 * dark riveted wooden handle upright into the right edge of the oak trencher.
 */
function buildForgedCarvingFork(g, pal) {
  const fx = 46;
  const fz = 23;

  // 1. Twin forged steel tines planted into the oak board (gy = 4..10)
  for (let y = 4; y <= 10; y += 1) {
    setSafe(g, fx, y, fz - 1, pal.steelBright(fx, y, fz - 1), 'metallic_forged');
    setSafe(g, fx, y, fz + 1, pal.steelBright(fx, y, fz + 1), 'metallic_forged');
  }

  // 2. Forged fork shoulder, neck & bolster guard (gy = 10..13)
  for (let dz = -1; dz <= 1; dz += 1) {
    setSafe(g, fx, 10, fz + dz, pal.steelDark(fx, 10, fz + dz), 'metallic_forged');
    setSafe(g, fx, 11, fz + dz, pal.steelBright(fx, 11, fz + dz), 'metallic_forged');
  }
  setSafe(g, fx, 12, fz, pal.steelDark(fx, 12, fz), 'metallic_forged');
  setSafe(g, fx + 1, 12, fz, pal.steelBright(fx + 1, 12, fz), 'metallic_forged');
  for (let dz = -1; dz <= 1; dz += 1) {
    setSafe(g, fx, 13, fz + dz, pal.steelBright(fx, 13, fz + dz), 'metallic_forged');
    setSafe(g, fx + 1, 13, fz + dz, pal.steelDark(fx + 1, 13, fz + dz), 'metallic_forged');
  }

  // 3. Riveted dark walnut carving fork handle (gy = 14..20, leaning slightly +X)
  for (let y = 14; y <= 20; y += 1) {
    const ox = fx + (y >= 17 ? 1 : 0);
    for (let dx = 0; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dz) === 1 && dx === 1) continue;
        const x = ox + dx;
        const z = fz + dz;
        const isRivet = dx === 0 && dz === 0 && (y === 15 || y === 18);
        setSafe(
          g,
          x,
          y,
          z,
          isRivet ? pal.steelBright(x, y, z) : pal.handleWood(x, y, z),
          isRivet ? 'metallic_forged' : 'matte_voxel',
        );
      }
    }
  }

  // 4. Forged steel pommel cap & hanging loop (gy = 21..22)
  const px = fx + 1;
  setSafe(g, px, 21, fz - 1, pal.steelDark(px, 21, fz - 1), 'metallic_forged');
  setSafe(g, px, 21, fz, pal.steelBright(px, 21, fz), 'metallic_forged');
  setSafe(g, px, 21, fz + 1, pal.steelDark(px, 21, fz + 1), 'metallic_forged');
  setSafe(g, px, 22, fz, pal.steelBright(px, 22, fz), 'metallic_forged');
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    oakBase: paint('timber', 0x5c3e26),
    oakWarm: paint('timber', 0x734e31),
    oakDark: paint('timber', 0x3d2817),

    cracklingMahogany: paint('timber', 0x8a3816),
    cracklingBright: paint('plaster', 0xb85921),
    cracklingDark: paint('timber', 0x541d0a),
    cracklingAmber: paint('glaze', 0xc46725),
    roastMeatInner: paint('plaster', 0x9e5942),

    stoutGlaze: paint('glaze', 0x42180c),
    stoutGravy: paint('glaze', 0x2b1008),

    boneIvory: paint('plaster', 0xede6d3),
    boneJoint: paint('plaster', 0xd6ccb6),
    boneSeared: paint('plaster', 0xb59a74),

    cabbageWine: paint('silk', 0x6b1b45),
    cabbageBright: paint('silk', 0x993065),
    cabbageDeep: paint('silk', 0x450f2c),
    cabbageGlaze: paint('glaze', 0x822456),

    potatoGold: paint('plaster', 0xc99442),
    potatoCrisp: paint('timber', 0x966024),
    potatoFlesh: paint('plaster', 0xe8d08e),
    herbGreen: paint('silk', 0x4a8f3d),

    steelBright: paint('metal', 0xbcc5cf),
    steelDark: paint('metal', 0x5d6570),
    handleWood: paint('timber', 0x382114),
  };

  // 1. Thick dark-oak trencher platter with carved juice groove at gy = 0..3
  buildOakTrencherPlatter(g, pal, isLod1);

  // 2. Towering crisp-crackling mahogany-amber roasted pork knuckle & shank bone
  buildRoastPorkKnuckle(g, pal, isLod1);

  // 3. Braised red cabbage & herb-roasted baby potatoes tucked around base
  buildSidesCabbageAndPotatoes(g, pal, isLod1);

  // 4. Two-tined forged carving fork driven into the board edge
  buildForgedCarvingFork(g, pal);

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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.144, y: 0.150, z: 0.108 }),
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
  name: '黑啤烤猪肘',
  nameEn: 'Stout Roast Pork Knuckle',
  lore: '厚重深橡木刻槽食盘上高耸着一枚脆皮焦亮的琥珀黑啤烤猪肘，顶端探出乳白胫骨，深浓黑啤肉汁沿菱形脆皮纹路流淌入盘槽，肘底簇拥炖紫甘蓝与香草烤小土豆，盘沿斜插一柄锻铁双齿切肉叉。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'pork_knuckle', 'roast', 'stout', 'tavern_banquet']),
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
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged']),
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
