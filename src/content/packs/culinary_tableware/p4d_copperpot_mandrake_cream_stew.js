/**
 * @file src/content/packs/culinary_tableware/p4d_copperpot_mandrake_cream_stew.js
 * Session 5 Phase 4 (Wave P4F19 / Seat neon03) standalone Culinary V3.2 module:
 * `c2_dish_copperpot_mandrake_cream_stew` (pack_c2_culinary_tableware_feasts).
 *
 * Sculpted Copperpot Mandrake Cream Stew (`红铜锅曼德拉奶油炖` / `Copperpot Mandrake Cream Stew`):
 * - Wrought-iron trivet grounded flush at y = 0 across both LOD0 and LOD1
 *   (`metallic_forged`), supporting a gleaming riveted red-copper stew pot with
 *   forged brass loop handles (`metallic_forged`).
 * - Brimming with velvety ivory-cream herb stew (`glazed_ceramic` luster +
 *   `translucent_crystal` herb-oil sheen), bobbing carved pale-ochre mandrake
 *   root chunks, forest mushrooms, fresh thyme sprigs, and soft rising steam.
 * - Paired with a glazed stoneware side saucer (`glazed_ceramic`, grounded at
 *   y = 0) holding a thick crusty hearth bread wedge (`matte_voxel`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_dish_copperpot_mandrake_cream_stew';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 26;
const GRID_D = 48;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红铜锅曼德拉奶油炖',
  nameEn: 'Copperpot Mandrake Cream Stew',
  category: 'small_prop',
  subCategory: 'culinary_stew',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.09 }),
  serving: Object.freeze({ portions: 3, style: 'copper_stew_pot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['stew', 'copper_pot', 'mandrake', 'feast', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.15, 0.29]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.37, 0.15, 0.29]),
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
 * at gy = 0..1 beneath the copper stew pot (`metallic_forged`).
 */
function buildIronTrivet(g, pal) {
  const cx = 22;
  const cz = 24;
  for (let z = 10; z <= 38; z += 1) {
    for (let x = 8; x <= 36; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const isOuterRing = r >= 11.4 && r <= 13.4;
      const isInnerRing = r >= 4.2 && r <= 5.4;
      const isCross = r <= 13.0 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
      if (!isOuterRing && !isInnerRing && !isCross) continue;
      // Four grounded iron trivet feet at gy = 0 around outer ring
      const isFoot = isOuterRing && (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 2);
      if (isFoot || isOuterRing) {
        g.set(x, 0, z, pal.ironDark(x, 0, z), 'metallic_forged');
      }
      g.set(x, 1, z, pal.ironMid(x, 1, z), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the gleaming riveted red-copper stew pot with rolled rim and dual
 * forged brass loop handles (`metallic_forged`).
 */
function buildCopperStewPot(g, pal, isLod1) {
  const cx = 22;
  const cz = 24;

  // 1. Copper pot base, rounded hammered belly, and rolled lip (gy = 2..15)
  for (let y = 2; y <= 15; y += 1) {
    const t = (y - 2) / 13;
    const belly = Math.sin(t * Math.PI) * 1.1;
    const rOut = y === 2 ? 12.2 : (y === 15 ? 14.0 : 12.8 + belly);
    const rIn = y <= 3 ? 0 : 11.4 + belly * 0.6;

    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const gx = cx + dx;
        const gz = cz + dz;

        // Decorative brass rivets along the upper copper collar (gy = 12..13)
        const ang = Math.atan2(dz, dx);
        const isRivetBand = !isLod1 && y === 12 && r >= rOut - 1.0 && Math.abs(Math.sin(ang * 6)) > 0.94;
        const isTinInner = y >= 14 && r <= rIn + 1.0;

        let col;
        if (isRivetBand) {
          col = pal.brassBright(gx, y, gz);
        } else if (isTinInner) {
          col = pal.tinLining(gx, y, gz);
        } else if (y === 15) {
          col = pal.copperBright(gx, y, gz);
        } else if (y <= 4) {
          col = pal.copperDeep(gx, y, gz);
        } else {
          col = ((gx + y + gz) % 5 === 0) ? pal.copperBright(gx, y, gz) : pal.copperMain(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'metallic_forged');
      }
    }
  }

  // 2. Dual forged brass loop handles on -X and +X (gy = 10..14)
  for (const side of [-1, 1]) {
    const baseX = cx + side * 13;
    // Rivet mounting plate hugging pot wall
    for (let z = cz - 2; z <= cz + 2; z += 1) {
      g.set(baseX, 11, z, pal.brassMid(baseX, 11, z), 'metallic_forged');
      g.set(baseX, 12, z, pal.brassBright(baseX, 12, z), 'metallic_forged');
    }
    // Protruding curved brass loop
    for (let step = 1; step <= 4; step += 1) {
      const hx = baseX + side * step;
      const yTop = step >= 3 ? 13 : 12;
      g.set(hx, yTop, cz - 2, pal.brassMid(hx, yTop, cz - 2), 'metallic_forged');
      g.set(hx, yTop, cz + 2, pal.brassMid(hx, yTop, cz + 2), 'metallic_forged');
      if (step === 4) {
        for (let z = cz - 2; z <= cz + 2; z += 1) {
          g.set(hx, 13, z, pal.brassBright(hx, 13, z), 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Fills the copper pot with velvety ivory-cream herb stew (`glazed_ceramic` +
 * `translucent_crystal` oil sheen), bobbing carved pale-ochre mandrake root
 * chunks, forest mushrooms, thyme sprigs, and soft rising steam wisps.
 */
function buildMandrakeCreamStew(g, pal, isLod1) {
  const cx = 22;
  const cz = 24;

  // 1. Velvety ivory-cream stew base & glossy surface (gy = 4..13)
  for (let y = 4; y <= 13; y += 1) {
    const rMax = 11.4;
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r >= rMax) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        if (y === 13) {
          const isOilSheen = ((gx * 7 + gz * 11) % 7 === 0);
          const isHerbFleck = !isLod1 && !isOilSheen && ((gx * 13 + gz * 5) % 17 === 0);
          if (isOilSheen) {
            g.set(gx, y, gz, pal.herbOilSheen(gx, y, gz), 'glazed_ceramic');
          } else if (isHerbFleck) {
            g.set(gx, y, gz, pal.thymeLeaf(gx, y, gz), 'matte_voxel');
          } else {
            const cCol = ((gx + gz) % 4 === 0) ? pal.creamWarm(gx, y, gz) : pal.creamIvory(gx, y, gz);
            g.set(gx, y, gz, cCol, 'glazed_ceramic');
          }
        } else {
          g.set(gx, y, gz, pal.creamDeep(gx, y, gz), 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Carved pale-ochre mandrake root chunks bobbing in the cream (gy = 13..15)
  const mandrakes = [
    { x: cx - 4, z: cz - 3, forkDx: 1, forkDz: 1 },
    { x: cx + 4, z: cz - 2, forkDx: -1, forkDz: 1 },
    { x: cx - 1, z: cz + 4, forkDx: 1, forkDz: -1 },
    { x: cx + 5, z: cz + 4, forkDx: -1, forkDz: -1 },
  ];
  for (const m of mandrakes) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dy === 2 && Math.abs(dx) + Math.abs(dz) > 1) continue;
          const gx = m.x + dx;
          const gy = 13 + dy;
          const gz = m.z + dz;
          const isRing = dy === 2 && dx === 0 && dz === 0;
          const col = isRing ? pal.mandrakeCore(gx, gy, gz) : (dy === 1 ? pal.mandrakeOchre(gx, gy, gz) : pal.mandrakeSkin(gx, gy, gz));
          g.set(gx, gy, gz, col, 'matte_voxel');
        }
      }
    }
    // Distinctive forked root nub on each carved chunk
    g.set(m.x + m.forkDx * 2, 14, m.z + m.forkDz, pal.mandrakeSkin(m.x + m.forkDx * 2, 14, m.z + m.forkDz), 'matte_voxel');
  }

  // 3. Forest mushroom caps & pale sliced stems (gy = 13..15)
  const mushrooms = [
    { x: cx + 1, z: cz - 6 },
    { x: cx - 6, z: cz + 2 },
    { x: cx + 6, z: cz + 1 },
    { x: cx - 2, z: cz - 1 },
  ];
  for (const sh of mushrooms) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const gx = sh.x + dx;
        const gz = sh.z + dz;
        g.set(gx, 13, gz, pal.shroomStem(gx, 13, gz), 'matte_voxel');
        if (Math.abs(dx) + Math.abs(dz) <= 1) {
          g.set(gx, 14, gz, pal.shroomCap(gx, 14, gz), 'matte_voxel');
        }
      }
    }
  }

  // 4. Fresh thyme sprigs resting across the cream surface (gy = 14..15)
  const sprigs = [
    { x0: cx - 3, z0: cz + 1, dx: 1, dz: -0.4, len: 6 },
    { x0: cx + 1, z0: cz + 2, dx: 0.7, dz: 0.7, len: 5 },
  ];
  for (const s of sprigs) {
    for (let i = 0; i <= s.len; i += 1) {
      const px = Math.round(s.x0 + s.dx * i);
      const pz = Math.round(s.z0 + s.dz * i);
      g.set(px, 14, pz, pal.thymeStem(px, 14, pz), 'matte_voxel');
      if (!isLod1 && i > 0) {
        g.set(px, 15, pz, pal.thymeLeaf(px, 15, pz), 'matte_voxel');
        if (i % 2 === 0) {
          g.set(px, 14, pz + 1, pal.thymeBright(px, 14, pz + 1), 'matte_voxel');
        }
      }
    }
  }

  // 5. Soft rising translucent steam wisps (gy = 17..24)
  const wisps = isLod1
    ? [
        [cx - 3, 18, cz - 1], [cx - 2, 20, cz - 1], [cx - 2, 22, cz],
        [cx + 3, 18, cz + 2], [cx + 4, 20, cz + 1],
      ]
    : [
        [cx - 3, 17, cz - 1], [cx - 2, 18, cz - 1], [cx - 2, 19, cz], [cx - 1, 20, cz], [cx - 2, 21, cz + 1], [cx - 1, 22, cz + 1], [cx - 1, 23, cz],
        [cx + 3, 17, cz + 2], [cx + 3, 18, cz + 1], [cx + 4, 19, cz + 1], [cx + 3, 20, cz], [cx + 4, 21, cz], [cx + 3, 22, cz - 1],
        [cx, 18, cz - 3], [cx + 1, 19, cz - 3], [cx, 20, cz - 2], [cx + 1, 21, cz - 2],
      ];
  for (const [wx, wy, wz] of wisps) {
    g.set(wx, wy, wz, pal.steamWisp(wx, wy, wz), 'glazed_ceramic');
  }
  // Subtle arcane mandrake-essence bioluminescent droplets simmering on the stew surface (emissive_rune)
  const mandrakeGlow = [
    [16, 15, 22], [19, 15, 25], [22, 15, 20], [24, 15, 24], [18, 15, 19],
    [21, 15, 27], [15, 15, 25], [23, 15, 18], [20, 16, 22],
  ];
  for (const [mx, my, mz] of mandrakeGlow) {
    g.set(mx, my, mz, (mx + mz) % 2 === 0 ? 0x9cf06a : 0xd4ff85, 'emissive_rune');
  }
}

/**
 * Sculpts the glazed side saucer grounded strictly flush at gy = 0 with a
 * thick crusty hearth bread wedge resting diagonally on top.
 */
function buildBreadSideSaucer(g, pal, isLod1) {
  const sx = 49;
  const sz = 25;

  // 1. Stoneware side saucer (gy = 0..3)
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const r = Math.hypot(dx, dz);
      const gx = sx + dx;
      const gz = sz + dz;
      if (r <= 7.6) {
        g.set(gx, 0, gz, pal.saucerFoot(gx, 0, gz), 'glazed_ceramic');
      }
      if (r <= 9.2) {
        g.set(gx, 1, gz, pal.saucerMain(gx, 1, gz), 'glazed_ceramic');
      }
      if (r >= 8.0 && r <= 10.2) {
        g.set(gx, 2, gz, pal.saucerMain(gx, 2, gz), 'glazed_ceramic');
      }
      if (r >= 9.0 && r <= 10.6) {
        g.set(gx, 3, gz, pal.saucerRim(gx, 3, gz), 'glazed_ceramic');
      }
    }
  }

  // 2. Crusty triangular hearth bread wedge (gy = 2..8)
  for (let dx = -6; dx <= 6; dx += 1) {
    const t = (dx + 6) / 12;
    const zHalf = Math.round(1.5 + t * 4.5);
    const maxY = Math.round(5 + Math.sin(t * Math.PI * 0.8) * 3);
    for (let dz = -zHalf; dz <= zHalf; dz += 1) {
      const gx = sx + dx;
      const gz = sz + dz;
      for (let y = 2; y <= maxY; y += 1) {
        const isOuterCrust = y === maxY || y === 2 || dx >= 5 || Math.abs(dz) === zHalf;
        const isFlourDust = !isLod1 && y === maxY && ((gx * 7 + gz * 5) % 9 === 0);
        let col;
        if (isFlourDust) {
          col = pal.breadFlour(gx, y, gz);
        } else if (isOuterCrust) {
          col = y === maxY ? pal.breadCrustTop(gx, y, gz) : pal.breadCrust(gx, y, gz);
        } else {
          col = pal.breadCrumb(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'matte_voxel');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    ironDark: paint('metal', 0x26292e),
    ironMid: paint('metal', 0x3b4048),

    copperDeep: paint('metal', 0x8f3c1e),
    copperMain: paint('metal', 0xc75c2e),
    copperBright: paint('metal', 0xe8834d),
    tinLining: paint('metal', 0xc8d0d8),

    brassMid: paint('metal', 0xc49533),
    brassBright: paint('metal', 0xebd073),

    creamDeep: paint('glaze', 0xe0d2b4),
    creamIvory: paint('glaze', 0xf4ebd6),
    creamWarm: paint('glaze', 0xebdcb8),
    herbOilSheen: paint('glaze', 0xc2b84a),

    mandrakeSkin: paint('plaster', 0xb89658),
    mandrakeOchre: paint('plaster', 0xd6b572),
    mandrakeCore: paint('plaster', 0xf0dfb0),

    shroomCap: paint('plaster', 0x6b4226),
    shroomStem: paint('plaster', 0xd6c4a5),

    thymeStem: paint('timber', 0x4a592b),
    thymeLeaf: paint('plaster', 0x3d7332),
    thymeBright: paint('plaster', 0x5c9648),

    saucerFoot: paint('glaze', 0x9c9282),
    saucerMain: paint('glaze', 0xd9d2c5),
    saucerRim: paint('glaze', 0x7d6e5d),

    breadCrust: paint('plaster', 0x9e5e26),
    breadCrustTop: paint('plaster', 0xb86f2c),
    breadCrumb: paint('plaster', 0xf0deb4),
    breadFlour: paint('plaster', 0xf7f0df),

    steamWisp: paint('glaze', 0xedf5f7),
  };

  // 1. Wrought-iron trivet grounded flush at gy = 0
  buildIronTrivet(g, pal);

  // 2. Gleaming riveted red-copper stew pot with brass loop handles
  buildCopperStewPot(g, pal, isLod1);

  // 3. Velvety ivory-cream herb stew with mandrake root, mushrooms, thyme & steam
  buildMandrakeCreamStew(g, pal, isLod1);

  // 4. Glazed side saucer with crusty hearth bread wedge
  buildBreadSideSaucer(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.186, y: 0, z: -0.144 }),
  max: Object.freeze({ x: 0.186, y: 0.144, z: 0.144 }),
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
  name: '红铜锅曼德拉奶油炖',
  nameEn: 'Copperpot Mandrake Cream Stew',
  lore: '亮面铆钉红铜炖锅架于铸铁隔热架上，配有黄铜双耳环柄，锅内盛满乳白绵密的香草奶油炖汤，浮着切块淡赭曼德拉根、林间野菇与百里香枝，旁配陶碟与脆皮农夫面包块。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'stew', 'copper_pot', 'mandrake', 'feast']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'glazed_ceramic', 'matte_voxel', 'emissive_rune']),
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
    "id": "c2_dish_copperpot_mandrake_cream_stew_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 2.26,
    "floorY": 0.026,
    "rimY": 0.122,
    "innerBoundsM": {
      "min": [
        -0.119,
        0.026,
        -0.063
      ],
      "max": [
        0.119,
        0.122,
        0.063
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.122,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.054
    },
    "pourPort": {
      "localPos": [
        0.107,
        0.122,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.022
    }
  }),
]);
