/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/p5d_ginseng_cordyceps_turtle_broth.js
 * Session 5 Phase 5 (Wave P5F04 / Seat neon04) standalone dish_tableware module:
 * `c3_mf_dish_ginseng_cordyceps_turtle_broth` (`pack_c3_culture_mistfen_apothecary_coven`).
 *
 * Black-Pottery Hundred-Herb Poria Simmered Softshell-Turtle Broth
 * (黑陶药罐百草茯苓清炖甲鱼汤):
 * - Slatted bamboo serving tray strictly grounded at y = 0 (`timber`),
 *   carrying a coarse dark zisha/black-clay double-eared apothecary stew pot
 *   with a leaning tilted clay lid resting beside it.
 * - Brimming with clear golden-amber tonic broth (`glaze`),
 *   braised softshell-turtle rim pieces, crimson jujubes, and goji berries
 *   (`glaze`), mountain ginseng rootlets, cordyceps stalks, and white
 *   poria cubes (`timber`) imbued with subtle pale-gold apothecary elixir
 *   shimmer (`emissive_rune`).
 * - Accompanied by a curved celadon porcelain soup spoon on a matching rest
 *   (`glaze`) and slender wisps of rising herbal steam (`glaze`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c3_mf_dish_ginseng_cordyceps_turtle_broth';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_mistfen_apothecary_coven';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 30;
const GRID_D = 42;
const TRAY_CX = 29;
const TRAY_CZ = 21;
const POT_CX = 21;
const POT_CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黑陶药罐百草茯苓清炖甲鱼汤',
  nameEn: 'Black-Pottery Hundred-Herb Poria Simmered Softshell-Turtle Broth',
  category: 'small_prop',
  subCategory: 'apothecary_tonic_stew',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 2, style: 'apothecary_clay_stew_pot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'broth',
      'stew',
      'apothecary',
      'ginseng',
      'cordyceps',
      'turtle',
      'poria',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.18, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.18, 0.24]),
      }),
    ]),
  }),
});

const DEFAULT_RECIPE = 'ginseng_cordyceps_turtle_broth';
const FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'clay_stew_pot',
    shape: 'cylinder',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacity_ml: 950,
    rim_y: 0.102,
    min: Object.freeze([-0.062, 0.036, -0.062]),
    max: Object.freeze([0.062, 0.102, 0.062]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers: FLUID_CONTAINERS,
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel and color hex.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 1;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 1;
              let score = dy === 0 ? (2 - oy) : (oy + 1);
              if (matKey === 'emissive_rune') score += 8;
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Stamps the slatted bamboo serving tray strictly grounded at gy = 0..2
 * with bound dark-bamboo perimeter rails (`timber`).
 */
function buildBambooTray(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const hx = y === 0 ? 25.8 : 26.8;
    const hz = y === 0 ? 17.2 : 18.2;
    for (let z = 1; z <= GRID_D - 2; z += 1) {
      for (let x = 1; x <= GRID_W - 2; x += 1) {
        const d = roundedRectSDF(x, z, TRAY_CX, TRAY_CZ, hx, hz, 3.6);
        if (d > 0) continue;

        const isRim = d >= -1.8;
        if (y === 2 && !isRim) continue;

        const isSlatGroove = y === 1 && !isRim && (z % 4 === 0);
        const isNodeJoint = y === 1 && !isRim && ((x + (z >> 2) * 7) % 13 === 0);
        let col = pal.bambooMid(x, y, z);
        if (y === 0 || isRim) col = pal.bambooRim(x, y, z);
        else if (isSlatGroove) col = pal.bambooDark(x, y, z);
        else if (isNodeJoint) col = pal.bambooLight(x, y, z);
        else if (hash3D(x, y, z, 19) > 0.72) col = pal.bambooLight(x, y, z);

        g.set(x, y, z, col, 'timber');
      }
    }
  }
}

/**
 * Stamps the coarse dark-clay / zisha double-eared apothecary stew pot
 * (`gy = 2..17`) and the tilted clay lid leaning against its right flank.
 */
function buildClayStewPotAndLid(g, pal) {
  // 1. Solid thick stew pot base (gy = 2..5)
  const baseRadii = [
    [2, 9.8],
    [3, 11.4],
    [4, 12.6],
    [5, 13.3],
  ];
  for (const [y, rOut] of baseRadii) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const col = r >= rOut - 1.3 ? pal.clayDark(x, y, z) : pal.clayMid(x, y, z);
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Curved hollow clay walls (gy = 6..17) with stepped lid seat & subtle rune flecks
  const wallProfile = [
    [6, 13.7, 10.6],
    [7, 13.9, 10.9],
    [8, 14.0, 11.0],
    [9, 13.9, 11.0],
    [10, 13.7, 10.8],
    [11, 13.4, 10.6],
    [12, 13.1, 10.5],
    [13, 12.8, 10.4],
    [14, 12.6, 10.3],
    [15, 12.6, 10.4],
    [16, 12.9, 10.7],
    [17, 12.4, 10.6],
  ];

  for (const [y, rOut, rIn] of wallProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;

        const ang = Math.atan2(dz, dx);
        const isRuneMark = y === 12 && r >= rOut - 1.0 && Math.abs(Math.sin(ang * 4)) < 0.14;
        if (isRuneMark) {
          g.set(x, y, z, pal.elixirGlow(x, y, z), 'emissive_rune');
          continue;
        }

        const isRim = y >= 16;
        const isInner = r <= rIn + 1.0;
        const n = hash3D(x, y, z, 37);
        let col = pal.clayMid(x, y, z);
        if (isInner) col = pal.clayDark(x, y, z);
        else if (isRim) col = pal.clayLip(x, y, z);
        else if (n > 0.72) col = pal.claySpeck(x, y, z);
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 3. Twin arched rustic clay loop-ear handles on -Z and +Z sides (gy = 11..15)
  for (const side of [-1, 1]) {
    const baseZ = POT_CZ + side * 13;
    for (let y = 11; y <= 15; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let k = 0; k <= 3; k += 1) {
          const isHole = y >= 12 && y <= 13 && Math.abs(dx) <= 1 && k >= 1 && k <= 2;
          if (isHole) continue;
          const x = POT_CX + dx;
          const z = baseZ + side * k;
          if (z < 2 || z >= GRID_D - 2) continue;
          const col = k >= 2 || y === 15 ? pal.clayLip(x, y, z) : pal.clayDark(x, y, z);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // 4. Tilted leaning clay lid resting on the right-back of the bamboo tray (gy = 2..15)
  const lidCenterX = 41.5;
  const lidCenterY = 7.5;
  const lidCenterZ = 14.5;
  const tilt = 0.68; // leaned toward the pot (-X)
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  for (let u = -9; u <= 9; u += 1) {
    for (let v = -9; v <= 9; v += 1) {
      const r = Math.hypot(u, v);
      if (r > 9.4) continue;
      // Gently domed clay lid profile + central lotus-bud knob
      const dome = r <= 2.0 ? 3.2 : Math.max(0, (1 - (r / 9.4) * (r / 9.4)) * 2.2);
      for (let th = 0; th <= Math.ceil(dome); th += 1) {
        const localY = th;
        const wx = Math.round(lidCenterX + u * cosT + localY * sinT);
        const wy = Math.round(lidCenterY - u * sinT + localY * cosT);
        const wz = Math.round(lidCenterZ + v);
        if (wx < 2 || wx >= GRID_W - 2 || wy < 2 || wy >= GRID_H - 2 || wz < 2 || wz >= GRID_D - 2) continue;
        const isKnob = r <= 2.0 && th >= 2;
        const isEdge = r >= 8.2;
        const col = isKnob ? pal.clayLip(wx, wy, wz)
          : (isEdge ? pal.clayDark(wx, wy, wz) : pal.clayMid(wx, wy, wz));
        g.set(wx, wy, wz, col, 'stone');
      }
    }
  }
}

/**
 * Rule #9: Dry empty closed-shell vessel.
 * Static golden-amber broth fill (`gy = 11..13`), floating garnishes, and steam
 * wisps are stripped so runtime fluid simulation fills the hollow black-clay
 * stew pot cavity (`gy = 6..17`, interior floor `gy = 5`).
 */
function buildBrothAndHerbs() {
  // Intentionally empty for Rule #9 dry-shell compliance.
}

/**
 * Stamps the curved celadon porcelain Chinese soup spoon resting on a small
 * celadon spoon-rest on the front-right of the bamboo tray (`glaze`).
 */
function buildCeladonSoupSpoon(g, pal) {
  const sx = 43;
  const sz = 29;

  // Small celadon oval spoon-rest grounded on the tray floor (gy = 2)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.hypot(dx / 3.8, dz / 2.2) > 1.0) continue;
      g.set(sx + dx, 2, sz + dz, pal.celadonDeep(sx + dx, 2, sz + dz), 'glaze');
    }
  }

  // Deep oval celadon soup spoon bowl (x = 37..43, z = 27..31, gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const ell = Math.hypot(dx / 3.2, dz / 2.2);
        if (ell > 1.0) continue;
        if (y >= 4 && ell < 0.62) continue;
        const x = 40 + dx;
        const z = sz + dz;
        const col = y === 5 ? pal.celadonLight(x, y, z) : pal.celadonMid(x, y, z);
        g.set(x, y, z, col, 'glaze');
      }
    }
  }

  // Curved upswept celadon spoon handle extending toward +X (x = 43..51, gy = 4..7)
  const handlePts = [
    [43, 4, sz],
    [46, 5, sz],
    [49, 6, sz],
    [51, 7, sz],
  ];
  strand(g, handlePts, (x, y, z) => pal.celadonLight(x, y, z), 0, 'glaze');
  strand(
    g,
    handlePts.map(([px, py, pz]) => [px, py, pz + 1]),
    (x, y, z) => pal.celadonMid(x, y, z),
    0,
    'glaze',
  );
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const pal = {
    bambooDark: paint('timber', 0x7d5d32),
    bambooMid: paint('timber', 0xb89254),
    bambooLight: paint('timber', 0xd6b478),
    bambooRim: paint('timber', 0x5c3e1e),

    clayDark: paint('ashlar', 0x261d1c),
    clayMid: paint('ashlar', 0x3d2c2a),
    clayLip: paint('ashlar', 0x59403b),
    claySpeck: paint('ashlar', 0x4f3a36),

    brothDeep: paint('glaze', 0x995811),
    brothAmber: paint('glaze', 0xcf841d),
    brothBright: paint('glaze', 0xedb442),

    turtleMeatDark: paint('glaze', 0x4f3524),
    turtleMeatLight: paint('glaze', 0x7a563b),
    turtleRim: paint('glaze', 0x8f7a53),

    ginsengCream: paint('plaster', 0xebe0c7),
    ginsengWarm: paint('plaster', 0xd1bd94),
    cordycepsGold: paint('plaster', 0xc97b24),
    poriaWhite: paint('plaster', 0xf2ece1),

    jujubeDeep: paint('glaze', 0x6e1419),
    jujubeBright: paint('glaze', 0xa62128),
    gojiRed: paint('glaze', 0xe03124),

    celadonDeep: paint('glaze', 0x4a7d6d),
    celadonMid: paint('glaze', 0x76ad99),
    celadonLight: paint('glaze', 0xa6d4c2),

    elixirGlow: paint('glaze', 0xffd56b),
    elixirBright: paint('glaze', 0xfff0a8),

    steamWisp: paint('silk', 0xeaf2f7),
  };

  // 1. Slatted bamboo serving tray grounded strictly at gy = 0
  buildBambooTray(g, pal);

  // 2. Coarse black-clay / zisha double-eared stew pot & tilted leaning lid
  buildClayStewPotAndLid(g, pal);

  // 3. Golden-amber broth, turtle rim, ginseng, cordyceps, poria, jujubes, goji & steam
  buildBrothAndHerbs(g, pal);

  // 4. Curved celadon porcelain soup spoon on matching spoon-rest
  buildCeladonSoupSpoon(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving all silhouettes
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers: FLUID_CONTAINERS,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  handle.dryShell = true;
  handle.dryShellOnly = true;
  handle.initialVolumeLiters = 0;
  handle.defaultRecipe = DEFAULT_RECIPE;
  handle.fluidContainers = FLUID_CONTAINERS;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.159, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.159, y: 0.168, z: 0.108 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '黑陶药罐百草茯苓清炖甲鱼汤',
  nameEn: 'Black-Pottery Hundred-Herb Poria Simmered Softshell-Turtle Broth',
  lore: '选用雾沼粗砂黑陶双耳药罐，以文火慢煨迷宫溪泽软壳甲鱼裙边，佐以老林山参、白茯苓块与枸杞红枣熬足三个时辰，汤色清亮琥珀，最善固本培元与祛除寒湿。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'broth',
    'stew',
    'apothecary',
    'ginseng',
    'cordyceps',
    'turtle',
    'small_prop',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers: FLUID_CONTAINERS,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
