/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p5d_winter_spiced_mulled_brew.js
 * Session 5 Phase 5 (Wave P5F10 / Seat neon03) standalone Culinary V3.2 module:
 * `c7_tav_winter_spiced_mulled_brew` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Winter Spiced Mulled Wine
 * (`冬暖香料热酒` / `Winter Spiced Mulled Wine`):
 * - Three-legged cast-iron brazier stand with vented coal pan, iron trivet
 *   prongs, charred coals, and glowing red-orange embers grounded flush at
 *   y = 0 across both LOD0 and LOD1 (`metallic_forged` + semantic culinary/tableware materials +
 *   `emissive_glow`).
 * - Hammered red-copper two-handled mulled wine pot seated atop the iron
 *   brazier with riveted twin loop handles and a hooked long-handled copper
 *   ladle (`metallic_forged`).
 * - Filled with glossy deep ruby-crimson spiced mulled wine garnished with
 *   floating fresh orange slices, rolled cinnamon sticks, star anise, and
 *   clove buds (`glazed_ceramic` + semantic culinary/tableware materials).
 * - Accompanied beside the brazier by a small winter stoneware tasting mug
 *   filled with hot mulled wine and a cinnamon stick grounded flush at y = 0.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_winter_spiced_mulled_brew';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 30;
const GRID_D = 50;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '冬暖香料热酒',
  nameEn: 'Winter Spiced Mulled Wine',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.108 }),
  serving: Object.freeze({ portions: 3, style: 'brazier_copper_mulled_pot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'mulled_wine', 'brazier', 'copper_pot', 'tavern', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.16, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.16, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'copper_mulled_ladle',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.054, 0.126, 0]),
    minOffsetMeters: 0,
    maxOffsetMeters: 0.042,
    description: 'Long-handled hammered copper ladle hooked onto the mulled wine pot rim',
  }),
]);

/**
 * Sculpts the three-legged cast-iron brazier stand grounded strictly flush at
 * gy = 0..9, loaded with charred charcoal and glowing red-orange embers.
 */
function buildIronBrazierAndEmbers(g, pal) {
  const bx = 24;
  const bz = 25;

  // 1. Three sturdy splayed cast-iron legs at 120-degree intervals (gy = 0..8)
  const legAngles = [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2];
  for (const ang of legAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let y = 0; y <= 8; y += 1) {
      // Splay slightly wider at the foot (y = 0) for stable tripod stance
      const rLeg = 9.4 - y * 0.28;
      const lx = Math.round(bx + ca * rLeg);
      const lz = Math.round(bz + sa * rLeg);
      const pad = y <= 1 ? 1 : 0;
      for (let dz = -pad; dz <= pad; dz += 1) {
        for (let dx = -pad; dx <= pad; dx += 1) {
          const gx = lx + dx;
          const gz = lz + dz;
          g.set(gx, y, gz, y <= 1 ? pal.ironDark(gx, y, gz) : pal.ironMain(gx, y, gz), 'metallic_forged');
        }
      }
      // Extra structural thickness along leg stem
      const ix = Math.round(bx + ca * (rLeg - 1));
      const iz = Math.round(bz + sa * (rLeg - 1));
      g.set(ix, y, iz, pal.ironMain(ix, y, iz), 'metallic_forged');
    }
    // Raised wrought-iron trivet prong supporting the copper pot (gy = 8..9)
    const px = Math.round(bx + ca * 8.2);
    const pz = Math.round(bz + sa * 8.2);
    g.set(px, 8, pz, pal.ironHighlight(px, 8, pz), 'metallic_forged');
    g.set(px, 9, pz, pal.ironHighlight(px, 9, pz), 'metallic_forged');
  }

  // 2. Lower cast-iron stretcher ring uniting the 3 legs (gy = 2)
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 7.6 && r <= 9.0) {
        g.set(bx + dx, 2, bz + dz, pal.ironDark(bx + dx, 2, bz + dz), 'metallic_forged');
      }
    }
  }

  // 3. Perforated cast-iron brazier coal pan (gy = 4..8)
  for (let y = 4; y <= 8; y += 1) {
    const rOut = y === 4 ? 7.6 : (8.0 + (y - 4) * 0.45);
    const rIn = y === 4 ? 0 : (rOut - 1.45);
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = bx + dx;
        const gz = bz + dz;
        const ang = Math.atan2(dz, dx);

        if (r >= rIn) {
          // Air-vent slots at gy = 6 so glowing red-orange embers peek through
          const isVentSlot = y === 6 && Math.sin(ang * 9) > 0.35;
          if (isVentSlot) {
            g.clear(gx, y, gz);
            continue;
          }
          const col = y === 8 ? pal.ironHighlight(gx, y, gz) : pal.ironMain(gx, y, gz);
          g.set(gx, y, gz, col, 'metallic_forged');
        } else if (y >= 5 && y <= 7) {
          // Bed of charred coals & glowing red-orange embers (`emissive_glow`)
          const emberHash = (gx * 7 + y * 11 + gz * 13) % 7;
          const isHotCore = r < 5.8 && (emberHash <= 3 || y === 6);
          if (isHotCore) {
            const eCol = emberHash <= 1 ? pal.emberBright(gx, y, gz) : pal.emberRed(gx, y, gz);
            g.set(gx, y, gz, eCol, 'emissive_glow');
          } else {
            g.set(gx, y, gz, pal.charcoalDark(gx, y, gz), 'charcoal_dark');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the hammered red-copper two-handled mulled wine pot seated atop the
 * brazier, filled with deep ruby spiced wine, floating orange slices, cinnamon
 * sticks, star anise, cloves, and a hooked long-handled copper ladle.
 */
function buildCopperPotWineAndLadle(g, pal) {
  const bx = 24;
  const bz = 25;

  // 1. Hammered red-copper mulled wine pot (gy = 9..20)
  for (let y = 9; y <= 20; y += 1) {
    const t = (y - 9) / 11;
    // Rounded hammered copper belly tapering slightly at neck, flaring at rolled rim
    const rOut = y <= 10
      ? 8.5 + (y - 9) * 1.1
      : (y <= 18 ? 9.8 + Math.sin(t * Math.PI * 0.9) * 2.1 : 10.7 + (y - 18) * 0.55);
    const rIn = y <= 10 ? 0 : (rOut - 1.55);

    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = bx + dx;
        const gz = bz + dz;

        if (r >= rIn) {
          const isBrassLip = y === 20;
          const hammerDimple = ((gx * 5 + y * 9 + gz * 7) % 6) === 0;
          const col = isBrassLip
            ? pal.brassBright(gx, y, gz)
            : (y <= 10
              ? pal.copperSoot(gx, y, gz)
              : (hammerDimple ? pal.copperBright(gx, y, gz) : pal.copperMain(gx, y, gz)));
          g.set(gx, y, gz, col, 'metallic_forged');
        } else if (y >= 11 && y <= 17) {
          // Glossy deep ruby-crimson spiced mulled wine (`glazed_ceramic`)
          const ripple = Math.sin(r * 0.9 + Math.atan2(dz, dx) * 3) > 0.35;
          const col = y === 17
            ? (ripple ? pal.wineRubyBright(gx, y, gz) : pal.wineRubyDeep(gx, y, gz))
            : pal.wineBurgundy(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Twin riveted arched brass-copper loop handles on -X and +X (gy = 14..18)
  for (const side of [-1, 1]) {
    for (let y = 14; y <= 18; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const reach = (y >= 15 && y <= 17) ? 3 : 2;
        for (let step = 0; step <= reach; step += 1) {
          if (y >= 15 && y <= 17 && Math.abs(dz) <= 1 && step === 1) continue;
          const gx = bx + side * (11 + step);
          const gz = bz + dz;
          const col = (y === 18 || step === reach) ? pal.brassBright(gx, y, gz) : pal.brassMain(gx, y, gz);
          g.set(gx, y, gz, col, 'metallic_forged');
        }
      }
    }
  }

  // 3. Two floating fresh round orange slices atop the mulled wine (gy = 18)
  const oranges = [
    { ox: -3, oz: -3, r: 3.1 },
    { ox: -4, oz: 4, r: 2.8 },
  ];
  for (const org of oranges) {
    const rInt = Math.ceil(org.r);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > org.r) continue;
        const gx = bx + org.ox + dx;
        const gz = bz + org.oz + dz;
        let col;
        if (d >= org.r - 0.85) {
          col = pal.orangeRind(gx, 18, gz);
        } else if (d >= org.r - 1.45 || dx === 0 || dz === 0) {
          col = pal.orangePith(gx, 18, gz);
        } else {
          col = pal.orangeFlesh(gx, 18, gz);
        }
        g.set(gx, 18, gz, col, 'matte_organic');
      }
    }
  }

  // 4. Two rolled cinnamon bark sticks & sculpted star anise pod + cloves (gy = 18..19)
  // Cinnamon stick 1 floating obliquely across rear-right
  for (let i = 0; i <= 6; i += 1) {
    const gx = bx + 1 + i;
    const gz = bz - 4 + Math.round(i * 0.4);
    const gy = i >= 5 ? 19 : 18;
    g.set(gx, gy, gz, pal.cinnamonBark(gx, gy, gz), 'matte_organic');
    g.set(gx, gy, gz + 1, pal.cinnamonHighlight(gx, gy, gz + 1), 'matte_organic');
  }
  // Cinnamon stick 2 tucked near front-center
  for (let i = 0; i <= 5; i += 1) {
    const gx = bx - 1 + i;
    const gz = bz + 4 - Math.round(i * 0.35);
    g.set(gx, 18, gz, pal.cinnamonBark(gx, 18, gz), 'matte_organic');
  }

  // Star anise pod near center (bx + 1, bz + 1, gy = 18..19)
  const aniseArms = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]];
  for (const [ax, az] of aniseArms) {
    const gx = bx + 1 + ax;
    const gz = bz + 1 + az;
    const isCenter = ax === 0 && az === 0;
    g.set(gx, 18, gz, isCenter ? pal.aniseCenter(gx, 18, gz) : pal.anisePod(gx, 18, gz), 'matte_organic');
    if (isCenter) {
      g.set(gx, 19, gz, pal.aniseCenter(gx, 19, gz), 'matte_organic');
    }
  }
  // Clove buds floating near the orange slices
  for (const [cx, cz] of [[bx - 1, bz - 1], [bx - 6, bz + 1], [bx + 3, bz + 5]]) {
    g.set(cx, 18, cz, pal.cloveDark(cx, 18, cz), 'matte_organic');
  }

  // 5. Long-handled hammered copper ladle hooked over the right rim (gy = 16..26)
  // Ladle scoop dipped into the right side of the mulled wine (x = 29..33, z = 25, gy = 16..18)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dz) > 2.3) continue;
      const gx = 30 + dx;
      const gz = bz + dz;
      g.set(gx, 16, gz, pal.copperMain(gx, 16, gz), 'metallic_forged');
      if (Math.hypot(dx, dz) >= 1.5) {
        g.set(gx, 17, gz, pal.copperBright(gx, 17, gz), 'metallic_forged');
      }
    }
  }
  // Slanted long forged-copper ladle handle rising out over the right rim (step = 0..8)
  for (let step = 0; step <= 8; step += 1) {
    const gx = 32 + step;
    const gy = 18 + step;
    g.set(gx, gy, bz, step % 2 === 0 ? pal.copperBright(gx, gy, bz) : pal.copperMain(gx, gy, bz), 'metallic_forged');
    g.set(gx + 1, gy, bz, pal.brassMain(gx + 1, gy, bz), 'metallic_forged');
  }
  // Curved brass hook finial at top of ladle handle (x = 41..42, gy = 25..26)
  g.set(41, 26, bz, pal.brassBright(41, 26, bz), 'metallic_forged');
  g.set(42, 26, bz, pal.brassBright(42, 26, bz), 'metallic_forged');
  g.set(42, 25, bz, pal.brassMain(42, 25, bz), 'metallic_forged');
}

/**
 * Sculpts a companion glazed stoneware winter mug brimming with hot mulled
 * wine and a cinnamon stick grounded strictly flush at gy = 0..8.
 */
function buildWinterTastingMug(g, pal) {
  const mx = 48;
  const mz = 26;

  for (let y = 0; y <= 8; y += 1) {
    const rOut = y === 0 ? 4.4 : (y <= 6 ? 4.8 : 4.6);
    const rIn = y <= 1 ? 0 : (rOut - 1.3);
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = mx + dx;
        const gz = mz + dz;
        if (r >= rIn) {
          const isRimGlaze = y >= 6;
          const col = isRimGlaze ? pal.mugCream(gx, y, gz) : pal.mugBrown(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        } else if (y >= 2 && y <= 7) {
          const col = y === 7 ? pal.wineRubyBright(gx, y, gz) : pal.wineRubyDeep(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Ceramic loop handle on +X side of mug (x = 53..55, gy = 2..7)
  for (let y = 2; y <= 7; y += 1) {
    if (y === 2 || y === 7) {
      g.set(53, y, mz, pal.mugCream(53, y, mz), 'glazed_ceramic');
      g.set(54, y, mz, pal.mugBrown(54, y, mz), 'glazed_ceramic');
    } else {
      g.set(55, y, mz, pal.mugBrown(55, y, mz), 'glazed_ceramic');
    }
  }

  // Tiny cinnamon stick & orange wedge garnish sticking out of the mug (gy = 8..10)
  g.set(mx - 1, 8, mz, pal.orangeRind(mx - 1, 8, mz), 'matte_organic');
  g.set(mx, 8, mz, pal.orangeFlesh(mx, 8, mz), 'matte_organic');
  g.set(mx + 1, 8, mz - 1, pal.cinnamonBark(mx + 1, 8, mz - 1), 'matte_organic');
  g.set(mx + 2, 9, mz - 1, pal.cinnamonHighlight(mx + 2, 9, mz - 1), 'matte_organic');
  g.set(mx + 2, 10, mz - 1, pal.cinnamonBark(mx + 2, 10, mz - 1), 'matte_organic');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    ironDark: paint('metal', 0x2b2e33),
    ironMain: paint('metal', 0x454a52),
    ironHighlight: paint('metal', 0x676f7a),

    charcoalDark: paint('ashlar', 0x262220),
    emberRed: paint('glaze', 0xe83b14),
    emberBright: paint('glaze', 0xff8c1a),

    copperSoot: paint('metal', 0x7a3f22),
    copperMain: paint('metal', 0xb85e30),
    copperBright: paint('metal', 0xde814b),
    brassMain: paint('metal', 0xc29234),
    brassBright: paint('metal', 0xe8be58),

    wineBurgundy: paint('glaze', 0x4a0b19),
    wineRubyDeep: paint('glaze', 0x731024),
    wineRubyBright: paint('glaze', 0x9c1c36),

    orangeRind: paint('plaster', 0xe86c14),
    orangeFlesh: paint('plaster', 0xf59d2a),
    orangePith: paint('plaster', 0xf7e3b5),

    cinnamonBark: paint('timber', 0x783e1c),
    cinnamonHighlight: paint('timber', 0xa15a2d),
    anisePod: paint('timber', 0x522914),
    aniseCenter: paint('timber', 0x8c5127),
    cloveDark: paint('timber', 0x381c0e),

    mugBrown: paint('glaze', 0x6e4730),
    mugCream: paint('glaze', 0xe8dcc5),
  };

  // 1. Three-legged cast-iron brazier with charred coals & glowing embers grounded at gy = 0
  buildIronBrazierAndEmbers(g, pal);

  // 2. Hammered red-copper two-handled pot, ruby mulled wine, spices & hooked copper ladle
  buildCopperPotWineAndLadle(g, pal);

  // 3. Companion glazed stoneware winter tasting mug grounded flush at gy = 0
  buildWinterTastingMug(g, pal);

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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.078 }),
  max: Object.freeze({ x: 0.144, y: 0.162, z: 0.078 }),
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
  name: '冬暖香料热酒',
  nameEn: 'Winter Spiced Mulled Wine',
  lore: '三足铸铁炭盆内炽红炭火余烬微燃，稳托红铜双耳热酒锅；深红热酒液面浮着鲜橙片、桂皮卷、八角与丁香，锅沿斜挂长柄红铜汤勺，旁配热酒陶杯。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'beverage', 'mulled_wine', 'brazier', 'copper_pot', 'tavern']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'emissive_glow', 'charcoal_dark', 'glazed_ceramic', 'matte_organic']),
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
