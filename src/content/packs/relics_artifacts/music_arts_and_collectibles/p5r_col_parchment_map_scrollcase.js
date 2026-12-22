/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_parchment_map_scrollcase.js
 * Session 5 Phase 5 (Wave P5F27 / Seat neon03) standalone Relic V3.2 module:
 * `c11_col_parchment_map_scrollcase` (pack_c11_music_arts_and_collectibles).
 *
 * Sculpted Parchment Map Scrollcase & Sea Chart
 * (`羊皮古图筒` / `Embossed Leather Scrollcase & Sea Chart`):
 * - Carved oak twin-cradle stand grounded flush at y = 0 across both LOD0 and
 *   LOD1 (hollowed arch and asymmetric U-yokes via `g.clear()`) supporting a
 *   tilted embossed-cowhide map scrollcase fitted with forged-brass endcaps,
 *   cinch buckles, and an open brass mouth hollowed via `g.clear()`
 *   (`matte_voxel` + `metallic_forged`).
 * - Removed forged-brass cap hollowed via `g.clear()` resting beside the stand
 *   alongside a glossy vermilion sealing-wax stick (`metallic_forged` +
 *   `glazed_ceramic`).
 * - Half-unrolled outer-sea parchment nautical chart grounded flush at y = 0..2
 *   with a hollow rolled left scroll edge (`g.clear()`), hand-drawn sepia
 *   archipelagos, ocean-wash contours, vermilion trade route, compass rose,
 *   glossy vermilion corner wax seal (`glazed_ceramic`), and a pair of splayed
 *   forged-brass nautical dividers (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_parchment_map_scrollcase';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.012;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 26;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '羊皮古图筒',
  nameEn: 'Embossed Leather Scrollcase & Sea Chart',
  category: 'relic',
  subCategory: 'collectible_cartography_set',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'embossed_cowhide_and_aged_parchment',
    accent: 'forged_brass_dividers_and_vermilion_wax_seal',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'collectible', 'scrollcase', 'sea_chart', 'cartography', 'nautical']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.52, 0.25, 0.40]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.52, 0.25, 0.40]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'brass_nautical_dividers',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.05, 0.04, 0.04]),
    description: 'Hinged forged-brass nautical dividers resting across the sea-chart route corner',
  }),
]);

/**
 * Sculpts the carved oak twin-cradle stand grounded flush at y = 0..2, plus
 * the removed open forged-brass endcap and vermilion wax stick resting nearby.
 */
function buildOakStandAndRemovedCap(g, pal) {
  const cz = 11;

  // 1. Stepped oak plinth base (x = 9..36, z = 6..16, y = 0..2)
  for (let y = 0; y <= 2; y += 1) {
    const zHalf = y === 0 ? 5 : 4;
    const x0 = y === 0 ? 9 : 10;
    const x1 = y === 0 ? 36 : 35;
    for (let z = cz - zHalf; z <= cz + zHalf; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const isEdge = x === x0 || x === x1 || z === cz - zHalf || z === cz + zHalf;
        const col = y === 2
          ? pal.oakLight(x, y, z)
          : (isEdge || y === 0 ? pal.oakDark(x, y, z) : pal.oakMain(x, y, z));
        g.set(x, y, z, col, 'timber_oak');
      }
    }
  }
  // Hollow decorative central arch under the oak stand via g.clear() (x = 16..29, y = 0..1)
  for (let y = 0; y <= 1; y += 1) {
    for (let z = cz - 5; z <= cz + 5; z += 1) {
      for (let x = 16; x <= 29; x += 1) {
        if (y === 1 && (x === 16 || x === 29)) continue;
        g.clear(x, y, z);
      }
    }
  }

  // 2. Asymmetric twin oak U-cradle pillars leaning the scrollcase gently downward left->right
  const pillars = [
    { x0: 12, x1: 14, topY: 13, centerY: 14.4 },
    { x0: 31, x1: 33, topY: 9, centerY: 11.2 },
  ];
  for (const p of pillars) {
    for (let y = 2; y <= p.topY; y += 1) {
      const zHalf = y <= 5 ? 3 : 5;
      for (let z = cz - zHalf; z <= cz + zHalf; z += 1) {
        for (let x = p.x0; x <= p.x1; x += 1) {
          const isBrassPin = y === p.topY && Math.abs(z - cz) === zHalf;
          if (isBrassPin) {
            g.set(x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
          } else {
            const isOuter = x === p.x0 || x === p.x1 || Math.abs(z - cz) === zHalf;
            g.set(x, y, z, isOuter ? pal.oakDark(x, y, z) : pal.oakMain(x, y, z), 'timber_oak');
          }
        }
      }
    }
    // Hollow semicircular U-cradle seat cleanly via g.clear()
    for (let y = p.topY - 3; y <= p.topY; y += 1) {
      for (let z = cz - 4; z <= cz + 4; z += 1) {
        if (Math.hypot(y - p.centerY, z - cz) <= 4.35) {
          for (let x = p.x0; x <= p.x1; x += 1) {
            g.clear(x, y, z);
          }
        }
      }
    }
  }

  // 3. Removed forged-brass cylindrical scrollcase cap resting upright at back-right (cx = 44, cz = 10, y = 0..5)
  const capCx = 44;
  const capCz = 10;
  for (let y = 0; y <= 5; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 4.2) continue;
        const gx = capCx + dx;
        const gz = capCz + dz;
        const col = y === 5
          ? pal.brassBright(gx, y, gz)
          : (y === 0 ? pal.brassDark(gx, y, gz) : pal.brassMain(gx, y, gz));
        g.set(gx, y, gz, col, 'metallic_forged');
      }
    }
  }
  // Hollow the open interior of the resting brass cap via g.clear()
  for (let y = 2; y <= 5; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= 3.0) {
          g.clear(capCx + dx, y, capCz + dz);
        }
      }
    }
  }

  // 4. Glossy vermilion sealing-wax stick resting diagonally beside the cap (x = 40..47, z = 15..16, y = 0..1)
  for (let x = 40; x <= 47; x += 1) {
    g.set(x, 0, 15, pal.waxDark(x, 0, 15), 'glazed_ceramic');
    g.set(x, 0, 16, pal.waxMain(x, 0, 16), 'glazed_ceramic');
    g.set(x, 1, 15, pal.waxBright(x, 1, 15), 'glazed_ceramic');
    if (x <= 46) {
      g.set(x, 1, 16, pal.waxMain(x, 1, 16), 'glazed_ceramic');
    }
  }
}

/**
 * Sculpts the tilted embossed-cowhide map scrollcase (`x = 6..38`) with
 * forged-brass endcaps, twin cinch strap buckles, hollowed open brass mouth
 * (`g.clear()`), and a protruding coiled parchment scroll stub.
 */
function buildEmbossedLeatherScrollcase(g, pal) {
  const cz = 11;
  const rOuter = 4.45;

  for (let x = 6; x <= 38; x += 1) {
    const t = (x - 6) / 32;
    const cy = 15.6 - t * 5.2; // Natural downward lean left -> right
    const isClosedCap = x <= 9;
    const isMouthCollar = x >= 36;
    const isStrapBand = x === 16 || x === 17 || x === 27 || x === 28;
    const isEmbossRing = x === 12 || x === 22 || x === 32;

    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dy = -5; dy <= 5; dy += 1) {
        const r = Math.hypot(dy, dz);
        const effR = (isStrapBand || isClosedCap || isMouthCollar) ? rOuter + 0.35 : rOuter;
        if (r > effR) continue;
        const gy = Math.round(cy + dy);
        const gz = cz + dz;
        if (gy < 1 || gy >= GRID_H - 1) continue;

        if (isClosedCap || isMouthCollar) {
          const col = dy > 1.5 ? pal.brassBright(x, gy, gz) : (dy < -1.5 ? pal.brassDark(x, gy, gz) : pal.brassMain(x, gy, gz));
          g.set(x, gy, gz, col, 'metallic_forged');
        } else if (isStrapBand) {
          const isBuckle = dy >= 2 && Math.abs(dz) <= 1;
          if (isBuckle) {
            g.set(x, gy, gz, pal.brassBright(x, gy, gz), 'metallic_forged');
          } else {
            g.set(x, gy, gz, pal.leatherDark(x, gy, gz), 'leather_dark');
          }
        } else {
          let col = pal.leatherMain(x, gy, gz);
          if (isEmbossRing && ((dy + dz) % 2 === 0)) {
            col = pal.leatherEmboss(x, gy, gz);
          } else if (dy > 2) {
            col = pal.leatherLight(x, gy, gz);
          } else if (dy < -2) {
            col = pal.leatherDark(x, gy, gz);
          }
          g.set(x, gy, gz, col, 'leather_dark');
        }
      }
    }
  }

  // Hollow the open front mouth of the scrollcase via g.clear() (x = 34..38)
  for (let x = 34; x <= 38; x += 1) {
    const t = (x - 6) / 32;
    const cy = 15.6 - t * 5.2;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        if (Math.hypot(dy, dz) <= 3.1) {
          g.clear(x, Math.round(cy + dy), cz + dz);
        }
      }
    }
  }

  // Coiled parchment scroll protruding slightly out of the open brass mouth (x = 35..41)
  for (let x = 35; x <= 41; x += 1) {
    const t = (x - 6) / 32;
    const cy = 15.6 - t * 5.2;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        const r = Math.hypot(dy, dz);
        if (r > 2.8 || r < 1.35) continue;
        const gy = Math.round(cy + dy);
        const gz = cz + dz;
        const col = r >= 2.2 ? pal.parchmentTop(x, gy, gz) : pal.parchmentShade(x, gy, gz);
        g.set(x, gy, gz, col, 'parchment_aged');
      }
    }
  }
}

/**
 * Sculpts the half-unrolled outer-sea parchment nautical chart grounded flush
 * at y = 0..2 with a hollowed rolled left scroll edge (`g.clear()`), hand-drawn
 * islands, ocean wash, crimson trade route, compass rose, glossy vermilion
 * corner wax seal (`glazed_ceramic`), and splayed forged-brass nautical
 * dividers (`metallic_forged`).
 */
function buildSeaChartWaxSealAndDividers(g, pal) {
  const xMin = 9;
  const xMax = 46;
  const zMin = 19;
  const zMax = 37;

  // 1. Rolled parchment scroll cylinder along left edge of unrolled chart (x = 6..9, z = 19..37, y = 0..4)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let y = 0; y <= 4; y += 1) {
      for (let x = 6; x <= 9; x += 1) {
        const r = Math.hypot(x - 7.5, y - 2.0);
        if (r <= 2.25) {
          const col = (z === zMin || z === zMax)
            ? pal.parchmentEdge(x, y, z)
            : (y >= 3 ? pal.parchmentTop(x, y, z) : pal.parchmentShade(x, y, z));
          g.set(x, y, z, col, 'parchment_aged');
        }
      }
    }
    // Hollow central scroll core at the ends via g.clear()
    if (z <= zMin + 1 || z >= zMax - 1) {
      g.clear(7, 2, z);
      g.clear(8, 2, z);
    }
  }

  // 2. Flat double-layer unrolled sea-chart sheet grounded strictly flush at y = 0..2
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      g.set(x, 0, z, pal.parchmentEdge(x, 0, z), 'parchment_aged');
      g.set(x, 1, z, pal.parchmentShade(x, 1, z), 'parchment_aged');

      const isBorder = x === xMin || x === xMax || z === zMin || z === zMax;
      const isInnerRule =
        ((x === xMin + 2 || x === xMax - 2) && z >= zMin + 2 && z <= zMax - 2) ||
        ((z === zMin + 2 || z === zMax - 2) && x >= xMin + 2 && x <= xMax - 2);

      let col = pal.parchmentTop(x, 2, z);
      if (isBorder) {
        col = pal.parchmentEdge(x, 2, z);
      } else if (isInnerRule) {
        col = pal.inkSepia(x, 2, z);
      } else if (x >= xMin + 3 && x <= xMax - 3 && z >= zMin + 3 && z <= zMax - 3) {
        // Hand-drawn outer-sea chart artwork inside the border
        const dIsl1 = Math.hypot((x - 19) * 0.75, z - 25);
        const dIsl2 = Math.hypot((x - 31) * 0.85, z - 24);
        const dIsl3 = Math.hypot((x - 37) * 0.8, z - 31);
        const dRose = Math.hypot(x - 21, z - 32);

        if (dIsl1 <= 3.1 || dIsl2 <= 2.6 || dIsl3 <= 2.9) {
          // Hand-drawn sepia archipelago islands with darker coastlines
          const isCoast = (dIsl1 >= 2.3 && dIsl1 <= 3.1) || (dIsl2 >= 1.8 && dIsl2 <= 2.6) || (dIsl3 >= 2.1 && dIsl3 <= 2.9);
          col = isCoast ? pal.inkSepia(x, 2, z) : pal.islandOchre(x, 2, z);
        } else if (dRose <= 2.5 && (x === 21 || z === 32 || Math.abs(x - 21) === Math.abs(z - 32))) {
          // Crisp 8-point nautical compass rose
          col = (x === 21 && z < 32) ? pal.inkRouteRed(x, 2, z) : pal.inkSepia(x, 2, z);
        } else if ((z === 28 && x % 3 === 0) || (x === 26 && z % 3 === 0)) {
          // Faint rhumb lines
          col = pal.seaWash(x, 2, z);
        } else if (dIsl1 <= 4.3 || dIsl2 <= 3.8 || dIsl3 <= 4.1) {
          // Pale blue-teal coastal ocean wash
          col = pal.seaWash(x, 2, z);
        }
      }
      g.set(x, 2, z, col, 'parchment_aged');
    }
  }

  // 3. Dotted crimson outer-sea navigation route arcing between the islands (y = 2)
  for (let x = 15; x <= 40; x += 2) {
    const rz = Math.round(28 - Math.sin((x - 15) * 0.14) * 3.8 + (x - 15) * 0.12);
    if (rz >= zMin + 3 && rz <= zMax - 3) {
      g.set(x, 2, rz, pal.inkRouteRed(x, 2, rz), 'parchment_aged');
    }
  }

  // 4. Glossy vermilion wax seal pressed onto the front-left chart corner (cx = 14, cz = 33, y = 3..4)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = 14 + dx;
      const gz = 33 + dz;
      if (r <= 2.25) {
        g.set(gx, 3, gz, pal.waxMain(gx, 3, gz), 'glazed_ceramic');
        if (r >= 1.2 && r <= 2.0) {
          g.set(gx, 4, gz, pal.waxBright(gx, 4, gz), 'glazed_ceramic');
        } else if (r <= 0.8) {
          g.set(gx, 4, gz, pal.waxDark(gx, 4, gz), 'glazed_ceramic');
        }
      }
    }
  }

  // 5. Forged-brass nautical dividers resting obliquely on the front-right chart corner (y = 3..5)
  // Circular brass hinge crown at (31, 24)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 1) continue;
      g.set(31 + dx, 3, 24 + dz, pal.brassDark(31 + dx, 3, 24 + dz), 'metallic_forged');
      g.set(31 + dx, 4, 24 + dz, pal.brassBright(31 + dx, 4, 24 + dz), 'metallic_forged');
    }
  }
  g.set(31, 5, 24, pal.brassMain(31, 5, 24), 'metallic_forged');

  // Two splayed forged-brass measuring legs terminating in honed steel tips
  // Leg A: (31, 24) -> (43, 27), Leg B: (31, 24) -> (37, 35)
  for (let t = 1; t <= 12; t += 1) {
    const ax = Math.round(31 + t * 1.0);
    const az = Math.round(24 + t * 0.28);
    const bx = Math.round(31 + t * 0.52);
    const bz = Math.round(24 + t * 0.92);

    const isTip = t >= 10;
    const legColA = isTip ? pal.steelTip(ax, 3, az) : (t <= 4 ? pal.brassBright(ax, 3, az) : pal.brassMain(ax, 3, az));
    const legColB = isTip ? pal.steelTip(bx, 3, bz) : (t <= 4 ? pal.brassBright(bx, 3, bz) : pal.brassMain(bx, 3, bz));

    g.set(ax, 3, az, legColA, 'metallic_forged');
    g.set(bx, 3, bz, legColB, 'metallic_forged');
    if (t <= 7) {
      g.set(ax, 4, az, pal.brassMain(ax, 4, az), 'metallic_forged');
      g.set(bx, 4, bz, pal.brassMain(bx, 4, bz), 'metallic_forged');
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
    oakDark: paint('timber', 0x3b2416),
    oakMain: paint('timber', 0x5e3b24),
    oakLight: paint('timber', 0x7d5133),

    leatherDark: paint('timber', 0x361e14),
    leatherMain: paint('timber', 0x613521),
    leatherLight: paint('timber', 0x7d472e),
    leatherEmboss: paint('timber', 0x995f3d),

    parchmentTop: paint('plaster', 0xe8d8b5),
    parchmentShade: paint('plaster', 0xd4c098),
    parchmentEdge: paint('plaster', 0xb39b74),

    inkSepia: paint('plaster', 0x4f3d2d),
    islandOchre: paint('plaster', 0xc9ab79),
    seaWash: paint('plaster', 0x8db2b8),
    inkRouteRed: paint('silk', 0xb83025),

    brassDark: paint('metal', 0x705324),
    brassMain: paint('metal', 0xb88f3d),
    brassBright: paint('metal', 0xebc870),
    steelTip: paint('metal', 0xc8d2db),

    waxDark: paint('glaze', 0x851a17),
    waxMain: paint('glaze', 0xc22820),
    waxBright: paint('glaze', 0xe6493c),
  };

  // 1. Carved oak twin-cradle stand, removed brass cap & vermilion wax stick
  buildOakStandAndRemovedCap(g, pal);

  // 2. Tilted embossed-cowhide map scrollcase with brass fittings & open mouth
  buildEmbossedLeatherScrollcase(g, pal);

  // 3. Half-unrolled outer-sea parchment chart, wax seal & brass nautical dividers
  buildSeaChartWaxSealAndDividers(g, pal);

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
  min: Object.freeze({ x: -0.258, y: 0, z: -0.192 }),
  max: Object.freeze({ x: 0.258, y: 0.252, z: 0.192 }),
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
    tag: 'prop_relic_scrollcase',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '羊皮古图筒',
  nameEn: 'Embossed Leather Scrollcase & Sea Chart',
  lore: '压花牛皮地图收纳筒斜倚橡木双叉托座，取下的黄铜筒盖与朱红火漆棒置放一侧，筒口半抽出绘有外海岛屿、航线与罗盘玫瑰的羊皮海图，图角压着火漆朱印与黄铜航海分规。',
  category: 'relic',
  domain: 'music_arts_and_collectibles',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'collectible', 'scrollcase', 'sea_chart', 'cartography', 'nautical']),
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
    maxVertices: 48000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['parchment_aged', 'metallic_forged', 'glazed_ceramic', 'leather_dark', 'timber_oak']),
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
