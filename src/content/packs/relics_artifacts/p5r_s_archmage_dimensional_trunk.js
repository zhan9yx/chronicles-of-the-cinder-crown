/**
 * @file src/content/packs/relics_artifacts/p5r_s_archmage_dimensional_trunk.js
 * Session 5 Phase 5 (Wave P5F31 / Seat neon03) standalone Relic V3.2 module:
 * `c2_relic_s_archmage_dimensional_trunk` (pack_c2_relics_artifacts_curios).
 *
 * Sculpted Archmage's Dimensional Mithril Trunk
 * (`大奥术师折叠次元秘银箱` / `Archmage's Dimensional Mithril Trunk`):
 * - Carved deep-camphorwood vaulted traveling chest grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1 on four stepped mithril-shod protective
 *   corner feet with hollowed under-chest arches (`g.clear()`), recessed panel
 *   moldings (`g.clear()`), dual rear forged-brass strap hinges, hollowed
 *   mithril side carrying handles (`g.clear()`), and a sculpted front mithril
 *   relief lock clasp with hollowed keyhole (`wood_walnut` + `metallic_forged`).
 * - Recessed geometric spatial-anchor rune grooves carved into both trunk
 *   sides (`g.clear()`) glowing with arcane azure-violet light (`emissive_glow`),
 *   paired with an arcane ward core set into the mithril lock plate.
 * - S-rank guild charter parchment scroll with hollowed rolled ends (`g.clear()`)
 *   and glossy vermilion wax seals (`glazed_ceramic`) securing the trunk.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_s_archmage_dimensional_trunk';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.020;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 36;
const GRID_D = 34;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '大奥术师折叠次元秘银箱',
  nameEn: 'Archmage Dimensional Veinsilver Trunk',
  category: 'relic',
  subCategory: 'archmage_dimensional_chest',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'carved_camphorwood_and_forged_mithril',
    accent: 'brass_hinges_wax_seal_and_spatial_runes',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'archmage', 'dimensional_trunk', 'mithril', 's_rank', 'curio']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.84, 0.60, 0.54]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.84, 0.60, 0.54]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'dimensional_trunk_lid',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 0.38, -0.22]),
    description: 'Hinged vaulted camphorwood and mithril trunk lid pivoting on dual rear brass hinges',
  }),
]);

/**
 * Sculpts the stepped protective footed base (`y = 0..5`) grounded flush at
 * y = 0 with hollowed under-chest arches (`g.clear()`), plus the carved
 * camphorwood main body (`y = 5..19`) and vaulted barrel lid (`y = 20..28`).
 */
function buildCamphorwoodBodyAndVaultedLid(g, pal) {
  const xMin = 5;
  const xMax = 42;
  const zMin = 6;
  const zMax = 27;

  // 1. Stepped protective base plinth (y = 0..4) with mithril corner shoes
  for (let y = 0; y <= 4; y += 1) {
    const pad = y <= 1 ? 1 : 0;
    for (let z = zMin - pad; z <= zMax + pad; z += 1) {
      for (let x = xMin - pad; x <= xMax + pad; x += 1) {
        const isCornerShoe =
          (x <= xMin + 3 || x >= xMax - 3) &&
          (z <= zMin + 3 || z >= zMax - 3) &&
          (x <= xMin - pad + 1 || x >= xMax + pad - 1 || z <= zMin - pad + 1 || z >= zMax + pad - 1);

        if (isCornerShoe && y <= 3) {
          const col = y === 3 ? pal.mithrilBright(x, y, z) : (y === 0 ? pal.mithrilDark(x, y, z) : pal.mithrilMain(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
        } else {
          const isOuter = x === xMin - pad || x === xMax + pad || z === zMin - pad || z === zMax + pad;
          const col = y === 4
            ? pal.woodLight(x, y, z)
            : (isOuter || y === 0 ? pal.woodDark(x, y, z) : pal.woodMain(x, y, z));
          g.set(x, y, z, col, 'wood_walnut');
        }
      }
    }
  }

  // Hollow under-chest relief arches via g.clear() leaving four sturdy stepped corner feet grounded at y = 0
  for (let y = 0; y <= 2; y += 1) {
    for (let z = zMin - 1; z <= zMax + 1; z += 1) {
      for (let x = xMin + 7; x <= xMax - 7; x += 1) {
        if (y === 2 && (x === xMin + 7 || x === xMax - 7)) continue;
        g.clear(x, y, z);
      }
    }
    for (let z = zMin + 5; z <= zMax - 5; z += 1) {
      for (let x = xMin - 1; x <= xMax + 1; x += 1) {
        if (y === 2 && (z === zMin + 5 || z === zMax - 5)) continue;
        g.clear(x, y, z);
      }
    }
  }

  // 2. Main camphorwood trunk body (y = 5..19) with mithril corner bands & strapping
  for (let y = 5; y <= 19; y += 1) {
    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        const isWall = x === xMin || x === xMax || z === zMin || z === zMax;
        if (!isWall && y >= 7 && y <= 18) continue; // Keep interior light while floor/top seam solid

        const isCornerBand =
          (x <= xMin + 2 || x >= xMax - 2) && (z <= zMin + 2 || z >= zMax - 2);
        const isStrapBand =
          (x >= 13 && x <= 15) || (x >= 32 && x <= 34);
        const isSeamRim = y === 19 || y === 5;

        if (isCornerBand || isStrapBand || isSeamRim) {
          const isRivet = (isStrapBand && (y === 8 || y === 12 || y === 16)) || (isCornerBand && y % 4 === 1);
          const col = isRivet
            ? pal.mithrilBright(x, y, z)
            : (y === 5 ? pal.mithrilDark(x, y, z) : pal.mithrilMain(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
        } else {
          const isCarvedBorder = y === 7 || y === 17;
          const col = isCarvedBorder ? pal.woodLight(x, y, z) : pal.woodMain(x, y, z);
          g.set(x, y, z, col, 'wood_walnut');
        }
      }
    }
  }

  // 3. Vaulted camphorwood barrel lid (y = 20..28) with mithril arched strapping
  const cz = (zMin + zMax) * 0.5;
  const halfZ = (zMax - zMin) * 0.5;
  for (let y = 20; y <= 28; y += 1) {
    const t = (y - 20) / 8; // 0 at seam -> 1 at lid crown
    const zSpan = Math.round(halfZ * Math.sqrt(Math.max(0.08, 1.0 - t * t * 0.92)));
    const z0 = Math.round(cz - zSpan);
    const z1 = Math.round(cz + zSpan);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        const isSurface = y === 28 || x === xMin || x === xMax || z === z0 || z === z1;
        if (!isSurface && y >= 21 && y <= 27) continue;

        const isEndCapRim = x <= xMin + 1 || x >= xMax - 1;
        const isStrapBand = (x >= 13 && x <= 15) || (x >= 32 && x <= 34);
        const isCrownCrest = y === 28 && x >= 21 && x <= 26;
        const isSeamTrim = y === 20;

        if (isEndCapRim || isStrapBand || isSeamTrim) {
          const col = y >= 26 ? pal.mithrilBright(x, y, z) : pal.mithrilMain(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        } else if (isCrownCrest) {
          g.set(x, y, z, pal.mithrilBright(x, y, z), 'metallic_forged');
        } else {
          const col = y >= 26 ? pal.woodLight(x, y, z) : pal.woodMain(x, y, z);
          g.set(x, y, z, col, 'wood_walnut');
        }
      }
    }
  }
}

/**
 * Sculpts the front mithril relief lock clasp with hollowed keyhole (`g.clear()`)
 * and arcane ward core, dual rear forged-brass strap hinges, hollowed mithril
 * side carrying handles, and recessed glowing spatial-anchor rune grooves on
 * both trunk sides.
 */
function buildMithrilClaspBrassHingesAndRunes(g, pal) {
  const xMin = 5;
  const xMax = 42;
  const zMin = 6;
  const zMax = 27;

  // 1. Front sculpted mithril relief lock escutcheon (x = 19..28, y = 13..23, z = 27..29)
  for (let y = 13; y <= 23; y += 1) {
    const dxLim = y <= 14 ? 2 : (y <= 16 ? 3 : (y <= 21 ? 4 : 3));
    for (let dx = -dxLim; dx <= dxLim; dx += 1) {
      const gx = 23 + dx + (dx >= 0 ? 1 : 0); // Centered around 23.5
      const isEdge = Math.abs(dx) === dxLim || y === 13 || y === 23;
      g.set(gx, y, zMax + 1, isEdge ? pal.mithrilBright(gx, y, zMax + 1) : pal.mithrilMain(gx, y, zMax + 1), 'metallic_forged');
      if (!isEdge && y >= 15 && y <= 21) {
        g.set(gx, y, zMax + 2, pal.mithrilBright(gx, y, zMax + 2), 'metallic_forged');
      }
    }
  }
  // Hollow keyhole slot via g.clear() at (23..24, y = 15..16, z = 28..29) & set glowing arcane ward gem above
  g.clear(23, 15, zMax + 2);
  g.clear(24, 15, zMax + 2);
  g.clear(23, 16, zMax + 2);
  g.clear(24, 16, zMax + 2);
  g.clear(23, 15, zMax + 1);
  g.clear(24, 15, zMax + 1);
  // Glowing azure-violet lock ward gem at (23..24, y = 19..20, z = 29)
  for (let y = 19; y <= 20; y += 1) {
    for (let x = 23; x <= 24; x += 1) {
      g.set(x, y, zMax + 2, pal.runeCore(x, y, zMax + 2), 'emissive_glow');
    }
  }

  // 2. Dual rear forged-brass strap hinges spanning the rear lid seam (z = 4..6, y = 14..24)
  const hingeXs = [
    [12, 16],
    [31, 35],
  ];
  for (const [hx0, hx1] of hingeXs) {
    for (let y = 14; y <= 24; y += 1) {
      const isKnuckle = y === 19 || y === 20;
      const zOut = isKnuckle ? zMin - 2 : zMin - 1;
      for (let x = hx0; x <= hx1; x += 1) {
        const isRivet = (y === 15 || y === 23) && (x === hx0 + 1 || x === hx1 - 1);
        const col = (isKnuckle || isRivet)
          ? pal.brassBright(x, y, zOut)
          : (y <= 15 ? pal.brassDark(x, y, zOut) : pal.brassMain(x, y, zOut));
        g.set(x, y, zOut, col, 'metallic_forged');
        if (isKnuckle) {
          g.set(x, y, zMin - 1, pal.brassMain(x, y, zMin - 1), 'metallic_forged');
        }
      }
    }
  }

  // 3. Recessed spatial-anchor rune grooves carved into left (x = 5) and right (x = 42) side walls via g.clear()
  const sideConfigs = [
    { wallX: xMin, innerX: xMin + 1, handleX: xMin - 2, plateX: xMin - 1 },
    { wallX: xMax, innerX: xMax - 1, handleX: xMax + 2, plateX: xMax + 1 },
  ];
  for (const cfg of sideConfigs) {
    // Carve interlocking diamond-and-anchor spatial rune channels (y = 8..16, z = 10..23)
    for (let y = 8; y <= 16; y += 1) {
      for (let z = 10; z <= 23; z += 1) {
        const dy = y - 12;
        const dz = z - 16.5;
        const isDiamond = Math.abs(Math.abs(dy) + Math.abs(dz) - 4.5) <= 0.65;
        const isCrossAxis = (dy === 0 && Math.abs(dz) <= 5.5) || (Math.abs(dz) <= 0.6 && Math.abs(dy) <= 3);
        const isCornerAnchor = Math.abs(dy) === 3 && Math.abs(dz) >= 4.5 && Math.abs(dz) <= 5.6;

        if (isDiamond || isCrossAxis || isCornerAnchor) {
          g.clear(cfg.wallX, y, z);
          const col = (Math.abs(dy) <= 1 && Math.abs(dz) <= 1.5)
            ? pal.runeCore(cfg.innerX, y, z)
            : pal.runeAzure(cfg.innerX, y, z);
          g.set(cfg.innerX, y, z, col, 'emissive_glow');
        }
      }
    }

    // Forged-mithril side carrying bail handles mounted high on each side (y = 14..18, z = 13..20)
    for (let y = 14; y <= 18; y += 1) {
      for (let z = 13; z <= 20; z += 1) {
        const isRing = y === 14 || y === 18 || z === 13 || z === 20;
        if (isRing) {
          g.set(cfg.handleX, y, z, y === 18 ? pal.mithrilBright(cfg.handleX, y, z) : pal.mithrilMain(cfg.handleX, y, z), 'metallic_forged');
        }
        if ((z === 13 || z === 20) && (y === 17 || y === 18)) {
          g.set(cfg.plateX, y, z, pal.mithrilDark(cfg.plateX, y, z), 'metallic_forged');
        }
      }
    }
    // Hollow handle loop center via g.clear()
    for (let y = 15; y <= 17; y += 1) {
      for (let z = 14; z <= 19; z += 1) {
        g.clear(cfg.handleX, y, z);
      }
    }
  }
}

/**
 * Sculpts the S-rank wax-sealed guild charter scroll slotted along the
 * front-right side of the trunk (hollowed ends via `g.clear()`) and glossy
 * vermilion wax seals (`glazed_ceramic`) on both the scroll and lid seam.
 */
function buildWaxSealedCharterScroll(g, pal) {
  const zFront = 27;

  // 1. Rolled S-rank guild charter parchment scroll slung horizontally at front-right (x = 30..40, y = 7..10, z = 28..30)
  for (let x = 30; x <= 40; x += 1) {
    const isBand = x === 34 || x === 35;
    for (let y = 7; y <= 10; y += 1) {
      for (let z = 28; z <= 30; z += 1) {
        const dy = y - 8.5;
        const dz = z - 29.0;
        if (Math.hypot(dy, dz) > 1.65) continue;
        if (isBand) {
          g.set(x, y, z, pal.waxMain(x, y, z), 'glazed_ceramic');
        } else {
          const col = y >= 9 ? pal.scrollLight(x, y, z) : pal.scrollShade(x, y, z);
          g.set(x, y, z, col, 'parchment_aged');
        }
      }
    }
  }
  // Hollow the open rolled scroll ends cleanly via g.clear()
  g.clear(30, 8, 29);
  g.clear(30, 9, 29);
  g.clear(40, 8, 29);
  g.clear(40, 9, 29);

  // Glossy vermilion wax seal medallion centered on the charter scroll (x = 34..36, y = 8..9, z = 31)
  for (let y = 8; y <= 9; y += 1) {
    for (let x = 34; x <= 36; x += 1) {
      g.set(x, y, 31, (x === 35 && y === 9) ? pal.waxBright(x, y, 31) : pal.waxMain(x, y, 31), 'glazed_ceramic');
    }
  }

  // 2. Dangling crimson-ribbon parchment seal tag crossing the front-right lid seam (x = 30..32, y = 17..22, z = 28)
  for (let y = 17; y <= 22; y += 1) {
    for (let x = 30; x <= 32; x += 1) {
      if (y === 17 && x === 31) continue; // Swallowtail notch at bottom of seal ribbon
      g.set(x, y, zFront + 1, pal.scrollLight(x, y, zFront + 1), 'parchment_aged');
    }
  }
  // Prominent glossy vermilion S-rank lid-seam wax seal (x = 30..32, y = 19..21, z = 29)
  for (let y = 19; y <= 21; y += 1) {
    for (let x = 30; x <= 32; x += 1) {
      const isCenter = x === 31 && y === 20;
      g.set(x, y, zFront + 2, isCenter ? pal.waxBright(x, y, zFront + 2) : pal.waxMain(x, y, zFront + 2), 'glazed_ceramic');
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
    woodDark: paint('timber', 0x2b1610),
    woodMain: paint('timber', 0x4d271c),
    woodLight: paint('timber', 0x6e3a2b),

    mithrilDark: paint('metal', 0x7a8a99),
    mithrilMain: paint('metal', 0xb8cad9),
    mithrilBright: paint('metal', 0xe6f2fa),

    brassDark: paint('metal', 0x6e5124),
    brassMain: paint('metal', 0xb88f3d),
    brassBright: paint('metal', 0xebd078),

    scrollLight: paint('plaster', 0xede0c2),
    scrollShade: paint('plaster', 0xcfbda0),

    waxMain: paint('glaze', 0xb8241d),
    waxBright: paint('glaze', 0xe6493c),

    runeAzure: paint('glaze', 0x5c8cff),
    runeCore: paint('glaze', 0xc2d9ff),
  };

  // 1. Stepped footed camphorwood body & vaulted barrel lid with mithril bands
  buildCamphorwoodBodyAndVaultedLid(g, pal);

  // 2. Front mithril relief clasp, dual rear brass hinges & glowing side spatial runes
  buildMithrilClaspBrassHingesAndRunes(g, pal);

  // 3. S-rank wax-sealed guild charter scroll & lid-seam vermilion wax seal
  buildWaxSealedCharterScroll(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.42, y: 0, z: -0.28 }),
  max: Object.freeze({ x: 0.42, y: 0.58, z: 0.28 }),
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
    tag: 'prop_relic_dimensional_trunk',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '大奥术师折叠次元秘银箱',
  nameEn: 'Archmage Dimensional Veinsilver Trunk',
  lore: '深樟木雕花拱盖行军秘法箱配阶梯秘银护脚底座、背部双黄铜合页与正面秘银浮雕锁扣，箱侧凹槽镌刻泛蓝紫微光的空间锚定符文，并附S级火漆封签羊皮卷轴。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'archmage', 'dimensional_trunk', 'mithril', 's_rank', 'curio']),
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
    declaredPrimitives: 4,
    maxVertices: 48000,
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['wood_walnut', 'parchment_aged', 'metallic_forged', 'glazed_ceramic', 'emissive_glow']),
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
