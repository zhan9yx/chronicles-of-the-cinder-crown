/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_bamboo_tally_chip_tray.js
 * Session 5 Phase 5 (Wave P5F25 / Seat neon03) standalone Relic V3.2 module:
 * `c11_col_bamboo_tally_chip_tray` (pack_c11_music_arts_and_collectibles).
 *
 * Sculpted Carved-Bamboo Tally Chip Tray
 * (`竹筹记分盘` / `Carved-Bamboo Tally Chip Tray`):
 * - Solid aged spotted Xiang-bamboo four-compartment parlor game tray grounded
 *   flush at y = 0 across both LOD0 and LOD1, carved with four deep tally bays,
 *   thumb-scoop notches, and exterior bamboo-node rings via `g.clear()`, and
 *   reinforced with forged-brass corner bindings and hollowed (`g.clear()`)
 *   side carrying bails (`matte_voxel` + `metallic_forged`).
 * - Four sorted rows of engraved long scoring tally chips stacked at staggered
 *   mid-game heights: glossy cinnabar-lacquer tallies (`glazed_ceramic`),
 *   translucent celadon-jade tallies (`translucent_crystal`), ink-pipped aged
 *   bone tallies (`matte_voxel`), and beveled forged-brass tallies
 *   (`metallic_forged`), plus loose tallied chips resting across the rim.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_bamboo_tally_chip_tray';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.010;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 16;
const GRID_D = 38;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '竹筹记分盘',
  nameEn: 'Carved-Bamboo Tally Chip Tray',
  category: 'relic',
  subCategory: 'collectible_game_tray',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'aged_spotted_bamboo_and_carved_bone',
    accent: 'forged_brass_cinnabar_lacquer_and_celadon_jade',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'collectible', 'bamboo_tray', 'tally_chips', 'parlor_game', 'scoring']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.44, 0.10, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.44, 0.10, 0.30]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'brass_tray_bail_left',
    mode: 'actuator',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-0.21, 0.04, 0]),
    description: 'Hinged forged-brass carrying bail mounted to the bamboo tray side wall',
  }),
]);

/**
 * Sculpts the carved aged Xiang-bamboo tray body grounded strictly flush at
 * y = 0..6, carves the four tally bays, thumb-scoop notches, and outer bamboo
 * node grooves via `g.clear()`, and mounts forged-brass corner bindings and
 * side carrying bails.
 */
function buildCarvedBambooTrayAndBrassTrim(g, pal) {
  const xMin = 4;
  const xMax = 43;
  const zMin = 4;
  const zMax = 33;

  // 1. Solid aged spotted Xiang-bamboo block (y = 0..6) with rounded outer corners
  for (let y = 0; y <= 6; y += 1) {
    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        const isExtremeCorner =
          (x === xMin || x === xMax) && (z === zMin || z === zMax);
        if (isExtremeCorner && y >= 1) continue;

        const isOuterWall = x === xMin || x === xMax || z === zMin || z === zMax;
        // Characteristic dark tea-brown Xiang-bamboo freckle spots
        const isSpot = ((x * 7 + z * 13 + y * 5) % 19 === 0) || ((x * 11 + z * 3 + y * 7) % 23 === 0);

        let col = pal.bambooMain(x, y, z);
        if (y === 0) {
          col = pal.bambooDark(x, y, z);
        } else if (isSpot && isOuterWall) {
          col = pal.bambooSpot(x, y, z);
        } else if (y === 6) {
          col = pal.bambooLight(x, y, z);
        } else if (isOuterWall) {
          col = pal.bambooWarm(x, y, z);
        }
        g.set(x, y, z, col, 'bamboo_aged');
      }
    }
  }

  // 2. Carve four deep lengthwise tally compartments via g.clear() (y = 3..6)
  // Bays: [7..13], [16..22], [25..31], [34..40], separated by 2-voxel bamboo dividers
  const bays = [
    [7, 13],
    [16, 22],
    [25, 31],
    [34, 40],
  ];
  for (const [bx0, bx1] of bays) {
    for (let y = 3; y <= 6; y += 1) {
      for (let z = zMin + 2; z <= zMax - 2; z += 1) {
        for (let x = bx0; x <= bx1; x += 1) {
          g.clear(x, y, z);
        }
      }
    }
    // Carve thumb-scoop notch in the front wall (z = zMax - 1..zMax, y = 5..6) for each bay
    const midX = Math.floor((bx0 + bx1) / 2);
    for (let x = midX - 1; x <= midX + 1; x += 1) {
      g.clear(x, 6, zMax - 1);
      g.clear(x, 6, zMax);
      if (x === midX) {
        g.clear(x, 5, zMax - 1);
        g.clear(x, 5, zMax);
      }
    }
  }

  // 3. Carve crisp exterior bamboo-node horizontal groove rings via g.clear() (y = 3 along outer perimeter)
  for (let x = xMin + 4; x <= xMax - 4; x += 1) {
    if ((x - xMin) % 6 === 0) continue;
    g.clear(x, 3, zMin);
    g.clear(x, 3, zMax);
  }
  for (let z = zMin + 4; z <= zMax - 4; z += 1) {
    if ((z - zMin) % 6 === 0) continue;
    g.clear(xMin, 3, z);
    g.clear(xMax, 3, z);
  }
  // Darken bamboo-node rims immediately above/below the carved grooves
  for (let x = xMin + 4; x <= xMax - 4; x += 1) {
    g.set(x, 2, zMin, pal.bambooDark(x, 2, zMin), 'bamboo_aged');
    g.set(x, 2, zMax, pal.bambooDark(x, 2, zMax), 'bamboo_aged');
  }

  // 4. Forged-brass corner bindings clasping all four corners (y = 0..6)
  const corners = [
    [xMin, zMin, 1, 1],
    [xMin, zMax, 1, -1],
    [xMax, zMin, -1, 1],
    [xMax, zMax, -1, -1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = 0; y <= 6; y += 1) {
      for (let d = 0; d <= 3; d += 1) {
        if (d === 0 && y >= 1) continue;
        const pts = [
          [cx + d * sx, cz],
          [cx, cz + d * sz],
        ];
        for (const [gx, gz] of pts) {
          const col = y === 6
            ? pal.brassBright(gx, y, gz)
            : (y <= 1 ? pal.brassDark(gx, y, gz) : pal.brassMain(gx, y, gz));
          g.set(gx, y, gz, col, 'metallic_forged');
        }
      }
    }
  }

  // 5. Twin forged-brass side carrying bail handles (x = 2..3 and x = 44..45, z = 15..22, y = 2..5)
  const sideXs = [
    [2, 3],
    [44, 45],
  ];
  for (const [outerX, innerX] of sideXs) {
    // Mounting plate on tray wall
    for (let z = 15; z <= 22; z += 1) {
      for (let y = 2; y <= 5; y += 1) {
        const isRingEdge = z === 15 || z === 22 || y === 2 || y === 5;
        if (isRingEdge) {
          g.set(outerX, y, z, y === 5 ? pal.brassBright(outerX, y, z) : pal.brassMain(outerX, y, z), 'metallic_forged');
        }
        if (z === 15 || z === 22) {
          g.set(innerX, y, z, pal.brassDark(innerX, y, z), 'metallic_forged');
        }
      }
    }
    // Hollow the handle loop center cleanly via g.clear()
    for (let z = 16; z <= 21; z += 1) {
      g.clear(outerX, 3, z);
      g.clear(outerX, 4, z);
    }
  }
}

/**
 * Populates the four carved bamboo compartments with staggered stacks of
 * engraved long tally chips: cinnabar lacquer (`glazed_ceramic`), celadon jade
 * (`translucent_crystal`), ink-pipped bone (`matte_voxel`), and beveled forged
 * brass (`metallic_forged`), plus loose counted tallies & dice on the rim.
 */
function buildFourColorTallyChips(g, pal) {
  // Helper to place a vertical stack of long lengthwise tally sticks inside a bay
  const fillBay = (x0, x1, z0, z1, heights, styleFn) => {
    // 3 columns of chips per bay, each 2 voxels wide (x0..x0+1, x0+2..x0+3, x0+5..x0+6)
    const cols = [
      [x0, x0 + 1],
      [x0 + 2, x0 + 3],
      [x0 + 5, x0 + 6],
    ];
    for (let c = 0; c < cols.length; c += 1) {
      const [cx0, cx1] = cols[c];
      const maxH = heights[c];
      for (let layer = 0; layer < maxH; layer += 1) {
        const y = 3 + layer;
        for (let z = z0; z <= z1; z += 1) {
          for (let x = cx0; x <= cx1; x += 1) {
            if (x > x1) continue;
            // Subtle chamfer at tally stick tips
            if ((z === z0 || z === z1) && x === cx1 && layer === maxH - 1) continue;
            styleFn(x, y, z, layer, maxH, z - z0, z1 - z0);
          }
        }
      }
    }
  };

  // Bay 1 (x = 7..13): Cinnabar Lacquer Tally Chips (`glazed_ceramic`) with gold-notched ends
  fillBay(7, 13, 7, 30, [4, 5, 3], (x, y, z, layer, maxH, dz, len) => {
    const isTop = layer === maxH - 1;
    const isNotch = isTop && (dz === 4 || dz === len - 4 || dz === Math.floor(len / 2));
    if (isNotch) {
      g.set(x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
    } else {
      const col = isTop
        ? (dz <= 2 || dz >= len - 2 ? pal.lacquerBright(x, y, z) : pal.lacquerMain(x, y, z))
        : pal.lacquerDark(x, y, z);
      g.set(x, y, z, col, 'glazed_ceramic');
    }
  });

  // Bay 2 (x = 16..22): Celadon Jade Tally Chips (`translucent_crystal`)
  fillBay(16, 22, 7, 30, [5, 4, 4], (x, y, z, layer, maxH, dz, len) => {
    const isTop = layer === maxH - 1;
    const isFret = isTop && (dz === 3 || dz === len - 3);
    const col = isFret
      ? pal.jadeBright(x, y, z)
      : (isTop ? pal.jadeMain(x, y, z) : pal.jadeDeep(x, y, z));
    g.set(x, y, z, col, 'translucent_crystal');
  });

  // Bay 3 (x = 25..31): Carved Aged Bone Tally Chips (`matte_voxel`) with black-ink value pips
  fillBay(25, 31, 7, 30, [4, 4, 5], (x, y, z, layer, maxH, dz, len) => {
    const isTop = layer === maxH - 1;
    const isPip = isTop && x % 2 === 1 && (dz === 5 || dz === 9 || dz === 13 || dz === len - 5);
    const isRedPip = isTop && x % 2 === 1 && dz === 17;
    let col = isTop ? pal.boneBright(x, y, z) : pal.boneShade(x, y, z);
    if (isPip) col = pal.inkPip(x, y, z);
    else if (isRedPip) col = pal.inkRedPip(x, y, z);
    g.set(x, y, z, col, 'bone_antler');
  });

  // Bay 4 (x = 34..40): Beveled Forged-Brass Tally Chips (`metallic_forged`)
  fillBay(34, 40, 7, 30, [3, 5, 4], (x, y, z, layer, maxH, dz) => {
    const isTop = layer === maxH - 1;
    const col = isTop
      ? (dz % 5 === 0 ? pal.brassBright(x, y, z) : pal.brassMain(x, y, z))
      : pal.brassDark(x, y, z);
    g.set(x, y, z, col, 'metallic_forged');
  });

  // Loose counted tally sticks resting obliquely across the top divider walls (y = 7..8)
  // 1. Loose cinnabar lacquer tally chip across bays 1 & 2 (z = 11..25)
  for (let t = 0; t <= 14; t += 1) {
    const lx = 11 + Math.round(t * 0.45);
    const lz = 10 + t;
    g.set(lx, 8, lz, (t === 3 || t === 11) ? pal.brassBright(lx, 8, lz) : pal.lacquerBright(lx, 8, lz), (t === 3 || t === 11) ? 'metallic_forged' : 'glazed_ceramic');
    g.set(lx + 1, 8, lz, pal.lacquerMain(lx + 1, 8, lz), 'glazed_ceramic');
  }

  // 2. Loose celadon jade tally chip resting diagonally over bays 2 & 3 (z = 18..29)
  for (let t = 0; t <= 12; t += 1) {
    const jx = 20 + Math.round(t * 0.55);
    const jz = 18 + t;
    g.set(jx, 8, jz, pal.jadeBright(jx, 8, jz), 'translucent_crystal');
    g.set(jx + 1, 8, jz, pal.jadeMain(jx + 1, 8, jz), 'translucent_crystal');
  }

  // 3. Pair of tiny carved bone game dice resting on the rear-right bamboo rim (y = 7..8)
  const diceCenters = [
    [35, 5],
    [39, 5],
  ];
  for (const [dx0, dz0] of diceCenters) {
    for (let y = 7; y <= 8; y += 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          const isDot = y === 8 && dx === 0 && dz === 0;
          g.set(dx0 + dx, y, dz0 + dz, isDot ? pal.inkRedPip(dx0 + dx, y, dz0 + dz) : pal.boneBright(dx0 + dx, y, dz0 + dz), 'bone_antler');
        }
      }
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
    bambooDark: paint('timber', 0x614423),
    bambooMain: paint('timber', 0x99703b),
    bambooWarm: paint('timber', 0xb5884a),
    bambooLight: paint('endgrain', 0xcfa563),
    bambooSpot: paint('timber', 0x452c16),

    brassDark: paint('metal', 0x705324),
    brassMain: paint('metal', 0xb88f3d),
    brassBright: paint('metal', 0xe8c46d),

    lacquerDark: paint('glaze', 0x801a16),
    lacquerMain: paint('glaze', 0xb82820),
    lacquerBright: paint('glaze', 0xde4033),

    jadeDeep: paint('glaze', 0x3b7a62),
    jadeMain: paint('glaze', 0x6bb094),
    jadeBright: paint('glaze', 0xa6dec4),

    boneShade: paint('plaster', 0xd6ccb6),
    boneBright: paint('plaster', 0xf0e9d8),
    inkPip: paint('ashlar', 0x242220),
    inkRedPip: paint('silk', 0xb52b22),
  };

  // 1. Carved aged Xiang-bamboo four-slot tray, bamboo nodes & forged-brass trim
  buildCarvedBambooTrayAndBrassTrim(g, pal);

  // 2. Four sorted rows of lacquer, jade, bone & brass tally chips + loose pieces
  buildFourColorTallyChips(g, pal);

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
  min: Object.freeze({ x: -0.22, y: 0, z: -0.15 }),
  max: Object.freeze({ x: 0.22, y: 0.09, z: 0.15 }),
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
    tag: 'prop_relic_tally_tray',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '竹筹记分盘',
  nameEn: 'Carved-Bamboo Tally Chip Tray',
  lore: '老湘竹整体挖槽而成的四格记分收纳盘，盘身带竹节凹槽与锻铜包角双环，格内分门码放朱漆、青玉、点墨白骨与黄铜四色长筹，盘缘斜置散筹与骨骰。',
  category: 'relic',
  domain: 'music_arts_and_collectibles',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'collectible', 'bamboo_tray', 'tally_chips', 'parlor_game', 'scoring']),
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
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'bamboo_aged', 'glazed_ceramic', 'translucent_crystal', 'bone_antler']),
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
