/**
 * @file src/content/packs/relics_artifacts/p5r_royal_wax_cipher_scroll_case.js
 * Session 5 Phase 5 (Wave P5F33 / Seat neon03) standalone Relic V3.2 module:
 * `c5_rel_royal_wax_cipher_scroll_case` (pack_c2_relics_artifacts_curios).
 *
 * Sculpted Royal Twin-Griffin Wax Cipher Scroll Case
 * (`火漆双狮鹫密令卷轴铜匣` / `Royal Twin-Griffin Wax Cipher Scroll Case`):
 * - Stepped ogee-molded dark-walnut display cradle grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1, with a hollowed under-bridge arch
 *   (`g.clear()`), semicircular U-yokes (`g.clear()`), and plush deep-burgundy
 *   velvet cradle liners (`matte_voxel` + `metallic_forged`).
 * - Horizontal octagonal chased forged-brass cipher scroll cylinder hollowed
 *   internally (`g.clear()`), fitted with crowned octagonal endcaps, turned
 *   finials, four rotating shift-cipher dial rings separated by recessed
 *   grooves (`g.clear()`, `kineticParts`: `cipher_dial_rings`, `mode: 'rotate'`),
 *   and subtle glowing amber-gold cipher alignment ticks (`emissive_glow`).
 * - Half-draped royal parchment decree emerging from the central cylinder slot
 *   (`g.clear()`) with sepia calligraphy and crimson trim (`matte_voxel`),
 *   stamped with a bold 3D vermilion twin-griffin wax seal (`glazed_ceramic`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_rel_royal_wax_cipher_scroll_case';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.012;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 28;
const GRID_D = 34;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '火漆双狮鹫密令卷轴铜匣',
  nameEn: 'Royal Twin-Griffin Wax Cipher Scroll Case',
  category: 'relic',
  subCategory: 'royal_cipher_scroll_case',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'chased_brass_and_walnut_velvet_cradle',
    accent: 'vermilion_twin_griffin_wax_seal_and_cipher_ticks',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'royal', 'cipher', 'scroll_case', 'wax_seal', 'brass']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.58, 0.28, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.58, 0.28, 0.30]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'cipher_dial_rings',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 0.204, -0.05]),
    speedRadPerSec: 0.45,
    description: 'Rotating chased-brass shift-cipher dial rings encircling the octagonal scroll case',
  }),
]);

/**
 * Helper predicate for an octagonal cross-section in the YZ plane.
 */
function inOctagon(dy, dz, halfSpan) {
  const ay = Math.abs(dy);
  const az = Math.abs(dz);
  return ay <= halfSpan && az <= halfSpan && (ay + az) <= halfSpan * 1.45;
}

/**
 * Sculpts the stepped molded dark-walnut and deep-burgundy velvet display
 * cradle grounded strictly flush at y = 0..3 with hollowed central arch and
 * semicircular velvet-lined U-yokes (`g.clear()`).
 */
function buildWalnutVelvetCradle(g, pal) {
  const cz = 13;

  // 1. Stepped ogee-molded walnut plinth (x = 7..46, z = 6..20, y = 0..3)
  for (let y = 0; y <= 3; y += 1) {
    const zHalf = y <= 1 ? 7 : (y === 2 ? 6 : 5);
    const x0 = y <= 1 ? 7 : 8;
    const x1 = y <= 1 ? 46 : 45;
    for (let z = cz - zHalf; z <= cz + zHalf; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const isEdge = x === x0 || x === x1 || z === cz - zHalf || z === cz + zHalf;
        const isPin = y === 1 && (x === x0 + 1 || x === x1 - 1) && (z === cz - zHalf + 1 || z === cz + zHalf - 1);
        if (isPin) {
          g.set(x, y, z, pal.brassBright(x, y, z), 'metallic_forged');
        } else {
          const col = y === 3
            ? pal.walnutLight(x, y, z)
            : (isEdge || y === 0 ? pal.walnutDark(x, y, z) : pal.walnutMain(x, y, z));
          g.set(x, y, z, col, 'timber_walnut');
        }
      }
    }
  }

  // Hollow decorative under-bridge arch via g.clear() (x = 16..37, y = 0..1)
  for (let y = 0; y <= 1; y += 1) {
    for (let z = cz - 7; z <= cz + 7; z += 1) {
      for (let x = 16; x <= 37; x += 1) {
        if (y === 1 && (x === 16 || x === 37)) continue;
        g.clear(x, y, z);
      }
    }
  }

  // 2. Twin curved walnut upright yokes lined with deep-burgundy velvet (x = 10..13 and x = 40..43)
  const yokes = [
    [10, 13],
    [40, 43],
  ];
  for (const [x0, x1] of yokes) {
    for (let y = 3; y <= 15; y += 1) {
      const zHalf = y <= 6 ? 4 : (y <= 10 ? 5 : 6);
      for (let z = cz - zHalf; z <= cz + zHalf; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const isOuter = x === x0 || x === x1 || Math.abs(z - cz) === zHalf;
          const isTrim = y === 5 && isOuter;
          if (isTrim) {
            g.set(x, y, z, pal.brassMain(x, y, z), 'metallic_forged');
          } else {
            g.set(x, y, z, isOuter ? pal.walnutDark(x, y, z) : pal.walnutMain(x, y, z), 'timber_walnut');
          }
        }
      }
    }

    // Hollow semicircular cradle U-seat via g.clear() and line with plush crimson velvet
    for (let y = 10; y <= 15; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dist = Math.hypot(y - 17, z - cz);
        if (dist <= 5.5) {
          for (let x = x0; x <= x1; x += 1) {
            g.clear(x, y, z);
          }
        } else if (dist <= 6.45) {
          for (let x = x0; x <= x1; x += 1) {
            g.set(x, y, z, pal.velvetMain(x, y, z), 'cloth_velvet');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the horizontal octagonal chased-brass cipher scroll cylinder
 * (`x = 5..48, cy = 17, cz = 13`) with crowned endcaps, turned finials,
 * hollowed scroll interior (`g.clear()`), four rotating shift-cipher dial rings
 * separated by recessed grooves (`g.clear()`), and glowing alignment ticks.
 */
function buildOctagonalBrassCipherCylinder(g, pal) {
  const cy = 17;
  const cz = 13;

  // 1. Main octagonal chased-brass scroll tube & four rotating shift-cipher dial rings (x = 5..48)
  for (let x = 5; x <= 48; x += 1) {
    const isEndCap = x <= 8 || x >= 45;
    const isCipherRing =
      (x >= 11 && x <= 13) ||
      (x >= 15 && x <= 17) ||
      (x >= 36 && x <= 38) ||
      (x >= 40 && x <= 42);
    const isCipherGroove = x === 10 || x === 14 || x === 18 || x === 35 || x === 39 || x === 43;
    const span = isEndCap ? 5.9 : (isCipherRing ? 5.85 : (isCipherGroove ? 4.9 : 5.35));

    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dy = -6; dy <= 6; dy += 1) {
        if (!inOctagon(dy, dz, span)) continue;
        const gy = cy + dy;
        const gz = cz + dz;
        const ay = Math.abs(dy);
        const az = Math.abs(dz);
        const isOuter = ay >= span - 1.0 || az >= span - 1.0 || (ay + az) >= span * 1.45 - 1.2;

        // Subtle glowing cipher alignment ticks along the front-upper reading line (dy = 2, dz > 0)
        const isAlignmentTick =
          isCipherRing && isOuter && dz >= 4 && dy >= 1 && dy <= 2 && (x === 12 || x === 16 || x === 37 || x === 41);

        if (isAlignmentTick) {
          g.set(x, gy, gz, pal.tickGlow(x, gy, gz), 'emissive_glow');
        } else {
          let col = pal.brassMain(x, gy, gz);
          if (isCipherGroove) {
            col = pal.brassDark(x, gy, gz);
          } else if (isCipherRing && isOuter && ((dy + dz) % 2 === 0)) {
            col = pal.brassBright(x, gy, gz);
          } else if (isEndCap && isOuter && (x === 5 || x === 8 || x === 45 || x === 48)) {
            col = pal.brassBright(x, gy, gz);
          } else if (dy > 2) {
            col = pal.brassBright(x, gy, gz);
          } else if (dy < -2) {
            col = pal.brassDark(x, gy, gz);
          }
          g.set(x, gy, gz, col, 'metallic_forged');
        }
      }
    }
  }

  // 2. Carve clean recessed circumferential cipher grooves via g.clear() at the dial boundaries
  for (const gx of [14, 39]) {
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dy = -6; dy <= 6; dy += 1) {
        if (inOctagon(dy, dz, 5.9) && !inOctagon(dy, dz, 4.7)) {
          g.clear(gx, cy + dy, cz + dz);
        }
      }
    }
  }

  // 3. Hollow the central interior scroll chamber via g.clear() (x = 9..44)
  for (let x = 9; x <= 44; x += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        if (Math.hypot(dy, dz) <= 3.1) {
          g.clear(x, cy + dy, cz + dz);
        }
      }
    }
  }

  // 4. Carve horizontal decree extraction slot along front center of cylinder via g.clear() (x = 20..33, y = 14..16, z = 17..19)
  for (let x = 20; x <= 33; x += 1) {
    for (let y = 14; y <= 16; y += 1) {
      for (let z = 16; z <= 19; z += 1) {
        g.clear(x, y, z);
      }
    }
    // Raised brass slot lip framing the decree exit
    g.set(x, 17, 19, pal.brassBright(x, 17, 19), 'metallic_forged');
    g.set(x, 13, 19, pal.brassDark(x, 13, 19), 'metallic_forged');
  }

  // 5. Turned forged-brass endcap finials at left (x = 2..4) and right (x = 49..51)
  for (const [fx0, fx1, tipX] of [[2, 4, 2], [49, 51, 51]]) {
    for (let x = fx0; x <= fx1; x += 1) {
      const rLim = x === tipX ? 1.4 : (Math.abs(x - tipX) === 1 ? 2.4 : 3.2);
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dy = -3; dy <= 3; dy += 1) {
          if (Math.hypot(dy, dz) > rLim) continue;
          const col = dy > 0 ? pal.brassBright(x, cy + dy, cz + dz) : pal.brassMain(x, cy + dy, cz + dz);
          g.set(x, cy + dy, cz + dz, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Sculpts the half-draped royal parchment decree emerging from the central
 * brass cylinder slot (`x = 20..33`) curving down onto the front tabletop
 * (`y = 0..2, z = 20..30`), stamped with a bold 3D vermilion twin-griffin wax
 * seal (`glazed_ceramic`).
 */
function buildDrapedDecreeAndTwinGriffinSeal(g, pal) {
  const xMin = 20;
  const xMax = 33;

  // 1. Softly curved waterfall drape of the royal parchment emerging from cylinder slot (y = 1..15)
  for (let y = 1; y <= 15; y += 1) {
    const t = (15 - y) / 14; // 0 at cylinder slot -> 1 at tabletop landing
    // Smooth ease-out S-curve flowing gently forward onto the tabletop
    const fz = Math.round(18 + (1 - Math.cos(t * Math.PI * 0.5)) * 4.4);
    for (let x = xMin; x <= xMax; x += 1) {
      const isEdge = x === xMin || x === xMax;
      const isGoldRule = x === xMin + 1 || x === xMax - 1;
      const isScript = !isEdge && !isGoldRule && y >= 4 && y <= 13 && (y % 2 === 1) && ((x + y) % 4 !== 0);

      let col = pal.parchmentTop(x, y, fz);
      if (isEdge) col = pal.parchmentEdge(x, y, fz);
      else if (isGoldRule) col = pal.ribbonRed(x, y, fz);
      else if (isScript) col = pal.inkSepia(x, y, fz);

      g.set(x, y, fz, col, 'parchment_aged');
      // Subtle single-voxel backing on steep upper section for zero gaps
      if (y >= 3) {
        g.set(x, y, fz - 1, pal.parchmentShade(x, y, fz - 1), 'parchment_aged');
      }
    }
  }

  // 2. Thin, elegant forward-extended lower royal decree tongue resting flush at y = 0 (z = 21..30)
  for (let z = 21; z <= 30; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const isFrontCurl = z === 30;
      const isEdge = x === xMin || x === xMax || z === 30;
      const isRedBorder = (x === xMin + 1 || x === xMax - 1 || z === 29) && !isEdge;
      const isScript = !isEdge && !isRedBorder && z >= 22 && z <= 27 && (z % 2 === 0) && ((x + z) % 3 !== 0);

      const topY = isFrontCurl ? 1 : 0;
      if (isFrontCurl) {
        g.set(x, 0, z, pal.parchmentShade(x, 0, z), 'parchment_aged');
      }
      // Slight gentle scroll arch right where the waterfall meets the tabletop (z = 21..22)
      if (z === 21) {
        g.set(x, 0, z, pal.parchmentShade(x, 0, z), 'parchment_aged');
        g.set(x, 1, z, isEdge ? pal.parchmentEdge(x, 1, z) : (isRedBorder ? pal.ribbonRed(x, 1, z) : pal.parchmentTop(x, 1, z)), 'parchment_aged');
        continue;
      }

      let col = pal.parchmentTop(x, topY, z);
      if (isEdge) col = pal.parchmentEdge(x, topY, z);
      else if (isRedBorder) col = pal.ribbonRed(x, topY, z);
      else if (isScript) col = pal.inkSepia(x, topY, z);
      g.set(x, topY, z, col, 'parchment_aged');
    }
  }

  // 3. Delicate 3D Vermilion Twin-Griffin Royal Wax Seal stamped flush onto thinned decree (cx = 26.5, cz = 25.5, y = 1..3)
  const sealCx = 26.5;
  const sealCz = 25.5;
  for (let z = 22; z <= 29; z += 1) {
    for (let x = 23; x <= 30; x += 1) {
      const dx = x - sealCx;
      const dz = z - sealCz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      // Organic scalloped molten wax outer puddle rim
      const waxLim = 3.55 + Math.sin(ang * 5) * 0.25;
      if (r > waxLim) continue;

      // Thin base wax cushion at y = 1
      g.set(x, 1, z, r >= 2.9 ? pal.waxDark(x, 1, z) : pal.waxMain(x, 1, z), 'glazed_ceramic');

      // Raised outer circular seal lip (r = 2.2..3.15) & sculpted inner twin-griffin relief (y = 2..3)
      if (r >= 2.2 && r <= 3.15) {
        g.set(x, 2, z, pal.waxBright(x, 2, z), 'glazed_ceramic');
      } else if (r < 2.2) {
        const isTwinGriffinWing = (Math.abs(dx) >= 0.9 && Math.abs(dx) <= 1.95 && dz <= 0.6 && dz >= -1.5);
        const isGriffinCrest = (Math.abs(dx) <= 0.65 && dz >= -1.1 && dz <= 1.1);
        if (isTwinGriffinWing || isGriffinCrest) {
          g.set(x, 2, z, pal.waxBright(x, 2, z), 'glazed_ceramic');
          if (Math.abs(dx) >= 1.0 && Math.abs(dx) <= 1.75 && dz <= 0.2 && dz >= -1.0) {
            g.set(x, 3, z, pal.waxHighlight(x, 3, z), 'glazed_ceramic');
          }
        } else {
          g.set(x, 2, z, pal.waxDark(x, 2, z), 'glazed_ceramic');
        }
      }
    }
  }

  // Twin crimson wax-sealed ribbon tails peeking flush past the front scroll edge (z = 30..32, y = 0)
  for (const rx of [25, 28]) {
    for (let z = 30; z <= 32; z += 1) {
      g.set(rx, 0, z, pal.ribbonRed(rx, 0, z), 'cord_hemp');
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
    walnutDark: paint('timber', 0x2e1b12),
    walnutMain: paint('timber', 0x52311f),
    walnutLight: paint('timber', 0x73472e),

    velvetMain: paint('silk', 0x6b1826),

    brassDark: paint('metal', 0x6e5124),
    brassMain: paint('metal', 0xb88f3d),
    brassBright: paint('metal', 0xedd078),

    parchmentTop: paint('plaster', 0xeee0c0),
    parchmentShade: paint('plaster', 0xd6c39c),
    parchmentEdge: paint('plaster', 0xb59e77),
    inkSepia: paint('plaster', 0x4d3a2b),
    ribbonRed: paint('silk', 0x9e211b),

    waxDark: paint('glaze', 0x801815),
    waxMain: paint('glaze', 0xc22720),
    waxBright: paint('glaze', 0xe64639),
    waxHighlight: paint('glaze', 0xff705c),

    tickGlow: paint('glaze', 0xffc84d),
  };

  // 1. Stepped molded dark-walnut & burgundy velvet cradle grounded flush at y = 0
  buildWalnutVelvetCradle(g, pal);

  // 2. Horizontal octagonal chased-brass cipher scroll cylinder & rotating dial rings
  buildOctagonalBrassCipherCylinder(g, pal);

  // 3. Half-draped royal parchment decree & 3D vermilion twin-griffin wax seal
  buildDrapedDecreeAndTwinGriffinSeal(g, pal);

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
  min: Object.freeze({ x: -0.30, y: 0, z: -0.162 }),
  max: Object.freeze({ x: 0.30, y: 0.288, z: 0.162 }),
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
    tag: 'prop_relic_cipher_scroll_case',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '火漆双狮鹫密令卷轴铜匣',
  nameEn: 'Royal Twin-Griffin Wax Cipher Scroll Case',
  lore: '横卧于阶梯线脚胡桃木与暗红天鹅绒托架上的八角錾刻黄铜密令卷轴筒，筒身两侧设四道带发光校准刻度的旋转移位密码环，中部垂展半截羊皮密函并钤盖立体朱红双狮鹫火漆大印。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'royal', 'cipher', 'scroll_case', 'wax_seal', 'brass']),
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
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'timber_walnut', 'cloth_velvet', 'cord_hemp', 'glazed_ceramic', 'parchment_aged', 'emissive_glow']),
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
