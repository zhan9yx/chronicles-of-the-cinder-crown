/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_faceted_prism_kaleido.js
 * Session 5 Phase 5 (Wave P5F26 / Seat neon03) standalone Relic V3.2 module:
 * `c11_col_faceted_prism_kaleido` (pack_c11_music_arts_and_collectibles).
 *
 * Sculpted Faceted Prism Kaleidoscope
 * (`琉璃万花筒` / `Faceted Prism Kaleidoscope`):
 * - Twin-pillar carved walnut and forged-brass optical cradle stand grounded
 *   flush at y = 0 across both LOD0 and LOD1, featuring a hollowed central
 *   base arch (`g.clear()`), semicircular brass-lined yokes (`g.clear()`), and
 *   an engraved front brass plaque (`matte_voxel` + `metallic_forged`).
 * - Octagonal brass-bound walnut kaleidoscope barrel hollowed cleanly via
 *   `g.clear()` to house three angled silvered internal mirrors, fitted at the
 *   rear with a turned forged-brass eyepiece and optical ocular lens
 *   (`matte_voxel` + `metallic_forged` + `translucent_crystal`).
 * - Rotating front faceted octagonal crystal bead chamber mounted on a knurled
 *   brass rotation collar (`kineticParts`: `front_prism_chamber`, `mode:
 *   'rotate'`), hollowed internally (`g.clear()`) and filled with luminous
 *   multicolored crystal beads arranged in a radiant symmetrical rose-window
 *   pattern (`translucent_crystal` + `emissive_glow` + `metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_faceted_prism_kaleido';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.012;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 26;
const GRID_D = 26;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '琉璃万花筒',
  nameEn: 'Faceted Prism Kaleidoscope',
  category: 'relic',
  subCategory: 'collectible_optical_instrument',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'walnut_wood_and_forged_brass',
    accent: 'faceted_crystal_prism_and_luminous_beads',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'collectible', 'kaleidoscope', 'prism', 'optical', 'brass']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.54, 0.27, 0.20]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.54, 0.27, 0.20]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'front_prism_chamber',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0.20, 0.18, 0]),
    speedRadPerSec: 0.65,
    description: 'Rotating front faceted crystal chamber packed with luminous stained-glass beads',
  }),
]);

/**
 * Helper predicate for an octagonal cross-section in the YZ plane.
 */
function inOctagon(dy, dz, halfSpan) {
  const ay = Math.abs(dy);
  const az = Math.abs(dz);
  return ay <= halfSpan && az <= halfSpan && (ay + az) <= halfSpan * 1.44;
}

/**
 * Sculpts the carved walnut and forged-brass optical cradle stand grounded
 * strictly flush at y = 0..3 with a hollowed central arch (`g.clear()`) and
 * two U-notched brass-lined supporting yokes.
 */
function buildWalnutOpticalCradle(g, pal) {
  const cz = 13;

  // 1. Stepped beveled walnut base plinth (x = 12..39, z = 6..20, y = 0..3)
  for (let y = 0; y <= 3; y += 1) {
    const zHalf = y <= 1 ? 7 : (y === 2 ? 6 : 5);
    const x0 = y <= 1 ? 12 : 13;
    const x1 = y <= 1 ? 39 : 38;
    for (let z = cz - zHalf; z <= cz + zHalf; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const isEdge = x === x0 || x === x1 || z === cz - zHalf || z === cz + zHalf;
        const isCornerStud = y === 1 && (x === x0 + 1 || x === x1 - 1) && (z === cz - zHalf + 1 || z === cz + zHalf - 1);
        if (isCornerStud) {
          g.set(x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
        } else {
          const col = y === 3
            ? pal.walnutLight(x, y, z)
            : (isEdge || y === 0 ? pal.walnutDark(x, y, z) : pal.walnutMain(x, y, z));
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // Hollow central decorative under-arch via g.clear() (x = 19..32, y = 0..1)
  for (let y = 0; y <= 1; y += 1) {
    for (let z = cz - 7; z <= cz + 7; z += 1) {
      for (let x = 19; x <= 32; x += 1) {
        if (y === 1 && (x === 19 || x === 32)) continue;
        g.clear(x, y, z);
      }
    }
  }

  // Front forged-brass nameplate centered on the bridge (x = 22..29, z = 19, y = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    for (let x = 22; x <= 29; x += 1) {
      g.set(x, y, 19, (x === 22 || x === 29) ? pal.brassBright(x, y, 19) : pal.brassMain(x, y, 19), 'metallic_forged');
    }
  }

  // 2. Two curved brass-lined upright cradle yokes supporting the barrel at x = 15..17 and x = 33..35
  const yokeXs = [
    [15, 17],
    [33, 35],
  ];
  for (const [x0, x1] of yokeXs) {
    for (let y = 3; y <= 13; y += 1) {
      const zHalf = y <= 6 ? 3 : (y <= 9 ? 4 : 6);
      for (let z = cz - zHalf; z <= cz + zHalf; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const isBrassTrim = y === 5 || y >= 11;
          if (isBrassTrim) {
            g.set(x, y, z, y === 13 ? pal.brassBright(x, y, z) : pal.brassMain(x, y, z), 'metallic_forged');
          } else {
            const isOuter = x === x0 || x === x1 || z === cz - zHalf || z === cz + zHalf;
            g.set(x, y, z, isOuter ? pal.walnutDark(x, y, z) : pal.walnutMain(x, y, z), 'matte_voxel');
          }
        }
      }
    }

    // Hollow semicircular cradle seat via g.clear() to nestle the octagonal barrel cleanly
    for (let y = 10; y <= 13; y += 1) {
      for (let z = cz - 5; z <= cz + 5; z += 1) {
        const dist = Math.hypot(y - 15, z - cz);
        if (dist <= 5.1) {
          for (let x = x0; x <= x1; x += 1) {
            g.clear(x, y, z);
          }
        }
      }
    }
  }
}

/**
 * Sculpts the octagonal brass-bound walnut kaleidoscope barrel (`x = 10..38`),
 * hollows the optical bore (`g.clear()`) with three internal silvered mirrors,
 * and adds the turned forged-brass rear eyepiece (`x = 5..10`).
 */
function buildOctagonalBarrelAndEyepiece(g, pal) {
  const cy = 15;
  const cz = 13;

  // 1. Octagonal walnut barrel with forged-brass ferrule rings & 8 longitudinal edge inlays (x = 10..38)
  const barrelSpan = 5.2;
  for (let x = 10; x <= 38; x += 1) {
    const isBrassRing = x <= 11 || x === 24 || x >= 37;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dy = -6; dy <= 6; dy += 1) {
        if (!inOctagon(dy, dz, barrelSpan)) continue;
        const gy = cy + dy;
        const gz = cz + dz;
        const ay = Math.abs(dy);
        const az = Math.abs(dz);
        const isCornerRib = (ay >= 4 && az >= 2) || (az >= 4 && ay >= 2);

        if (isBrassRing) {
          const col = dy > 2 ? pal.brassBright(x, gy, gz) : (dy < -2 ? pal.brassDark(x, gy, gz) : pal.brassMain(x, gy, gz));
          g.set(x, gy, gz, col, 'metallic_forged');
        } else if (isCornerRib) {
          g.set(x, gy, gz, dy > 0 ? pal.brassBright(x, gy, gz) : pal.brassMain(x, gy, gz), 'metallic_forged');
        } else {
          const col = dy > 2 ? pal.walnutLight(x, gy, gz) : (dy < -2 ? pal.walnutDark(x, gy, gz) : pal.walnutMain(x, gy, gz));
          g.set(x, gy, gz, col, 'matte_voxel');
        }
      }
    }
  }

  // 2. Hollow the internal optical bore via g.clear() and line with three silvered mirror planes
  for (let x = 10; x <= 38; x += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        if (Math.hypot(dy, dz) <= 3.15) {
          g.clear(x, cy + dy, cz + dz);
        }
      }
    }
    // Triangular arrangement of three silvered reflective mirror strips inside the bore
    for (let dz = -2; dz <= 2; dz += 1) {
      g.set(x, cy - 2, cz + dz, pal.silverMirror(x, cy - 2, cz + dz), 'metallic_forged');
    }
    for (let step = 0; step <= 4; step += 1) {
      const my = cy - 2 + step;
      const mzOff = Math.max(0, 2 - Math.floor(step * 0.5));
      g.set(x, my, cz - mzOff, pal.silverMirror(x, my, cz - mzOff), 'metallic_forged');
      g.set(x, my, cz + mzOff, pal.silverMirror(x, my, cz + mzOff), 'metallic_forged');
    }
  }

  // 3. Turned forged-brass rear eyepiece cup (x = 5..9) with hollowed peephole & ocular crystal lens
  for (let x = 5; x <= 9; x += 1) {
    const rOuter = x === 5 ? 2.6 : (x === 6 ? 3.1 : (x === 7 ? 3.5 : 4.2));
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dy = -5; dy <= 5; dy += 1) {
        const r = Math.hypot(dy, dz);
        if (r > rOuter) continue;
        const gy = cy + dy;
        const gz = cz + dz;
        const col = dy > 1 ? pal.brassBright(x, gy, gz) : (dy < -1 ? pal.brassDark(x, gy, gz) : pal.brassMain(x, gy, gz));
        g.set(x, gy, gz, col, 'metallic_forged');
      }
    }
    // Hollow viewing peephole cleanly via g.clear()
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dy = -2; dy <= 2; dy += 1) {
        if (Math.hypot(dy, dz) <= 1.55) {
          g.clear(x, cy + dy, cz + dz);
        }
      }
    }
  }
  // Seated optical ocular crystal lens inside the brass eyepiece at x = 8
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      if (Math.hypot(dy, dz) <= 1.45) {
        g.set(8, cy + dy, cz + dz, pal.glassClear(8, cy + dy, cz + dz), 'translucent_crystal');
      }
    }
  }
}

/**
 * Sculpts the rotating front faceted crystal bead chamber (`x = 39..48`):
 * knurled forged-brass rotation collar, octagonal faceted crystal drum framed
 * by brass ribs, hollowed interior (`g.clear()`), and luminous multicolored
 * stained-glass crystal beads arranged in a symmetrical rose-window bloom.
 */
function buildRotatingCrystalPrismChamber(g, pal) {
  const cy = 15;
  const cz = 13;

  // 1. Knurled forged-brass rotation gear collar (x = 39..40)
  for (let x = 39; x <= 40; x += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dy = -6; dy <= 6; dy += 1) {
        const r = Math.hypot(dy, dz);
        if (r > 6.15 || r < 4.3) continue;
        // Knurled thumb-grip gear notches around outer rim
        const ang = Math.atan2(dz, dy);
        if (r > 5.55 && Math.sin(ang * 12) < 0) continue;
        const gy = cy + dy;
        const gz = cz + dz;
        const col = r > 5.4 ? pal.brassBright(x, gy, gz) : pal.brassMain(x, gy, gz);
        g.set(x, gy, gz, col, 'metallic_forged');
      }
    }
  }

  // 2. Faceted octagonal crystal prism drum (x = 41..47, halfSpan = 6.0)
  const drumSpan = 6.0;
  for (let x = 41; x <= 47; x += 1) {
    const isFrontBezel = x === 47;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dy = -6; dy <= 6; dy += 1) {
        if (!inOctagon(dy, dz, drumSpan)) continue;
        const gy = cy + dy;
        const gz = cz + dz;
        const ay = Math.abs(dy);
        const az = Math.abs(dz);
        const isOuter = ay >= 5 || az >= 5 || (ay + az) >= drumSpan * 1.44 - 1.1;
        const isCornerRib = isOuter && ((ay >= 5 && az >= 2) || (az >= 5 && ay >= 2));

        if ((isFrontBezel && isOuter) || isCornerRib) {
          const col = dy > 2 ? pal.brassBright(x, gy, gz) : pal.brassMain(x, gy, gz);
          g.set(x, gy, gz, col, 'metallic_forged');
        } else if (isFrontBezel || isOuter) {
          const col = isFrontBezel ? pal.glassClear(x, gy, gz) : pal.glassFacet(x, gy, gz);
          g.set(x, gy, gz, col, 'translucent_crystal');
        }
      }
    }
  }

  // 3. Hollow the bead-chamber core via g.clear() (x = 41..46) before placing the luminous rose-window beads
  for (let x = 41; x <= 46; x += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dy = -4; dy <= 4; dy += 1) {
        if (inOctagon(dy, dz, 4.6)) {
          g.clear(x, cy + dy, cz + dz);
        }
      }
    }
  }

  // 4. Symmetrical rose-window kaleidoscope crystal bead cluster inside the chamber (x = 42..46)
  for (let x = 42; x <= 46; x += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dy = -4; dy <= 4; dy += 1) {
        const r = Math.hypot(dy, dz);
        if (r > 4.4) continue;
        const gy = cy + dy;
        const gz = cz + dz;
        const ay = Math.abs(dy);
        const az = Math.abs(dz);

        if (r <= 1.25) {
          // Radiant golden-amber center star bead
          g.set(x, gy, gz, pal.beadGold(x, gy, gz), 'emissive_glow');
        } else if (ay === 0 || az === 0) {
          // Cardinal ruby-magenta flower petals
          const isGlow = x >= 44 || r <= 2.6;
          g.set(x, gy, gz, isGlow ? pal.beadRuby(x, gy, gz) : pal.glassRuby(x, gy, gz), isGlow ? 'emissive_glow' : 'translucent_crystal');
        } else if (ay === az) {
          // Diagonal sapphire-cyan prism rays
          const isGlow = x >= 44 || r <= 3.0;
          g.set(x, gy, gz, isGlow ? pal.beadCyan(x, gy, gz) : pal.glassCyan(x, gy, gz), isGlow ? 'emissive_glow' : 'translucent_crystal');
        } else if (r >= 2.8 && ((ay + az) % 2 === 1)) {
          // Outer emerald-mint stained-glass crystal fragments
          g.set(x, gy, gz, (x === 45) ? pal.beadEmerald(x, gy, gz) : pal.glassClear(x, gy, gz), (x === 45) ? 'emissive_glow' : 'translucent_crystal');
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
    walnutDark: paint('timber', 0x362014),
    walnutMain: paint('timber', 0x593622),
    walnutLight: paint('timber', 0x7a4e32),

    brassDark: paint('metal', 0x705324),
    brassMain: paint('metal', 0xb88f3d),
    brassBright: paint('metal', 0xebc870),
    silverMirror: paint('metal', 0xd8e2eb),

    glassClear: paint('glaze', 0xdcf2f7),
    glassFacet: paint('glaze', 0xb3dce8),
    glassRuby: paint('glaze', 0xd9487b),
    glassCyan: paint('glaze', 0x3db5d9),

    beadGold: paint('glaze', 0xffd24d),
    beadRuby: paint('glaze', 0xff4d88),
    beadCyan: paint('glaze', 0x4de6ff),
    beadEmerald: paint('glaze', 0x52f29c),
  };

  // 1. Carved walnut & forged-brass optical cradle stand grounded flush at y = 0
  buildWalnutOpticalCradle(g, pal);

  // 2. Octagonal brass-bound walnut barrel, silvered mirrors & brass eyepiece
  buildOctagonalBarrelAndEyepiece(g, pal);

  // 3. Rotating front faceted crystal chamber packed with luminous stained-glass beads
  buildRotatingCrystalPrismChamber(g, pal);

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
  min: Object.freeze({ x: -0.258, y: 0, z: -0.09 }),
  max: Object.freeze({ x: 0.258, y: 0.264, z: 0.09 }),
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
    tag: 'prop_relic_kaleidoscope',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '琉璃万花筒',
  nameEn: 'Faceted Prism Kaleidoscope',
  lore: '双柱胡桃木铜饰托架承托八棱包铜胡桃木镜筒，筒内嵌设三面镀银反射长镜与黄铜目镜，前端滚花铜环衔接可旋转八棱琉璃盒，盒内彩晶碎珠迎光绽现对称玫瑰花窗。',
  category: 'relic',
  domain: 'music_arts_and_collectibles',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'collectible', 'kaleidoscope', 'prism', 'optical', 'brass']),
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
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
