/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_dualsand_hourglass_timer.js
 * Session 5 Phase 5 (Wave P5F26 / Seat neon02) standalone Part R relic module:
 * `c11_col_dualsand_hourglass_timer` (`pack_c11_music_arts_and_collectibles`).
 *
 * Dual-Sand Brass Hourglass Timer (双色流沙漏):
 * - Stepped octagonal ebony-walnut base plinth and matching top crown plate
 *   grounded strictly flush at y = 0 (`matte_voxel`).
 * - Four ornate turned forged-brass corner columns with bulbous collars, fluted
 *   shafts, stepped octagonal end-caps, and a central equatorial waist-ring with
 *   radial struts (`metallic_forged`).
 * - Symmetric upper and lower blown-glass bulbs (`translucent_crystal`) hollowed
 *   through their interior cavities and narrow throat via `g.clear()`.
 * - Dual-density luminous golden cinnabar and ultramarine fine sand (`emissive_glow`)
 *   sculpted as conical upper and lower mounds connected by two intertwining
 *   helical sand streams passing smoothly through the pinched glass neck.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_dualsand_hourglass_timer';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 36;
const GRID_H = 58;
const GRID_D = 36;

const CX = 18;
const CZ = 18;
const MID_Y = 28;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '双色流沙漏',
  nameEn: 'Dual-Sand Brass Hourglass Timer',
  category: 'relic',
  subCategory: 'horological_curio',
  voxelSizeMeters: VOXEL_SIZE,
  timerType: 'dual_density_sand_hourglass',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'hourglass_inspect',
      kind: 'inspect_curio',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.56 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.34 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.64 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hourglass_timer_curio',
      kind: 'clue',
      socket: 'hourglass_inspect',
      at: Object.freeze([0, 0.23, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(ix, iy, iz, col, mat);
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.clear(ix, iy, iz);
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

/**
 * Symmetric outer radius of the blown-glass hourglass bulb at height y in [7..49].
 * Pinches smoothly to r = 2.6 at MID_Y = 28 and swells to r = 9.0 in both bulbs.
 */
function glassOuterRadius(y) {
  const dy = Math.abs(y - MID_Y); // 0..21
  if (dy <= 2) return 2.55 + dy * 0.18;
  const t = (dy - 2) / 19; // 0..1
  // Smooth S-curve swelling to 9.0 around dy = 13, then tapering slightly into end-caps
  const swell = Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.68);
  const capTaper = dy > 17 ? (dy - 17) * 0.55 : 0;
  return Math.max(2.6, 2.9 + swell * 6.2 - capTaper);
}

/**
 * Builds the stepped octagonal ebony-walnut base plinth (strictly flush at y = 0),
 * matching top crown plate, brass end-caps, four ornate turned brass corner columns,
 * and the equatorial brass waist-ring with radial struts.
 */
function buildFrameAndBrassColumns(g, pal) {
  // 1. Stepped octagonal ebony-walnut base (y = 0..4) and symmetric top cap (y = 52..56)
  for (let y = 0; y <= 4; y += 1) {
    const rOct = y <= 1 ? 14.4 : (y <= 3 ? 13.4 : 12.2);
    for (let dx = -15; dx <= 15; dx += 1) {
      for (let dz = -15; dz <= 15; dz += 1) {
        const od = octDist(dx, dz);
        if (od > rOct) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isTrim = od > rOct - 1.25;
        const p = y === 0
          ? pal.ebonyDark
          : isTrim
            ? pal.ebonyWarm
            : pal.ebonyMid;
        setSafe(g, x, y, z, p(x, y, z), 'matte_voxel');

        // Mirror symmetrically onto top crown plate (yTop = 56 - y)
        const yTop = 56 - y;
        setSafe(g, x, yTop, z, p(x, yTop, z), 'matte_voxel');
      }
    }
  }

  // Brass rim inlays around the octagonal plinth & top crown edges (y = 2 and y = 54)
  for (let dx = -14; dx <= 14; dx += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      const od = octDist(dx, dz);
      if (od < 12.6 || od > 13.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      setSafe(g, x, 2, z, pal.brassMid(x, 2, z), 'metallic_forged');
      setSafe(g, x, 54, z, pal.brassMid(x, 54, z), 'metallic_forged');
    }
  }

  // 2. Stepped circular forged-brass bulb seating cups at bottom (y = 5..7) & top (y = 49..51)
  for (let dy = 0; dy <= 2; dy += 1) {
    const rCap = 9.4 - dy * 0.8;
    for (let dx = -10; dx <= 10; dx += 1) {
      for (let dz = -10; dz <= 10; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rCap) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isRim = r > rCap - 1.3;
        const p = isRim ? pal.brassBright : pal.brassAged;
        setSafe(g, x, 5 + dy, z, p(x, 5 + dy, z), 'metallic_forged');
        setSafe(g, x, 51 - dy, z, p(x, 51 - dy, z), 'metallic_forged');
      }
    }
  }

  // Hollow interior seating sockets at y = 7 & y = 49 via g.clear()
  for (let dx = -7; dx <= 7; dx += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      if (Math.hypot(dx, dz) <= 6.2) {
        clearSafe(g, CX + dx, 7, CZ + dz);
        clearSafe(g, CX + dx, 49, CZ + dz);
      }
    }
  }

  // 3. Four ornate turned & fluted forged-brass corner columns (y = 4..52)
  const colOffsets = [
    [-9, -9],
    [9, -9],
    [-9, 9],
    [9, 9],
  ];
  for (const [ox, oz] of colOffsets) {
    const px = CX + ox;
    const pz = CZ + oz;

    for (let y = 4; y <= 52; y += 1) {
      const distMid = Math.abs(y - MID_Y);
      const isBaseOrCap = y <= 7 || y >= 49;
      const isCollarBead = distMid === 0 || distMid === 1 || distMid === 12 || distMid === 19;
      const rCol = isBaseOrCap ? 1.85 : (isCollarBead ? 1.65 : 1.15);

      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          const r = Math.hypot(dx, dz);
          if (r > rCol) continue;
          const x = px + dx;
          const z = pz + dz;
          const isFlute = !isBaseOrCap && !isCollarBead && ((dx + dz + y) % 2 === 0);
          const p = isCollarBead
            ? pal.brassGold
            : isBaseOrCap
              ? pal.brassMid
              : isFlute
                ? pal.brassBright
                : pal.brassAged;
          setSafe(g, x, y, z, p(x, y, z), 'metallic_forged');
        }
      }
    }
  }

  // 4. Equatorial forged-brass waist ring at MID_Y = 28 with four radial struts to columns
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 3.2 && r <= 4.3) {
        const x = CX + dx;
        const z = CZ + dz;
        setSafe(g, x, MID_Y, z, pal.brassGold(x, MID_Y, z), 'metallic_forged');
        setSafe(g, x, MID_Y - 1, z, pal.brassMid(x, MID_Y - 1, z), 'metallic_forged');
        setSafe(g, x, MID_Y + 1, z, pal.brassMid(x, MID_Y + 1, z), 'metallic_forged');
      }
    }
  }

  // Four diagonal brass struts connecting the waist ring to the four corner columns
  for (const [ox, oz] of colOffsets) {
    const sx = Math.sign(ox);
    const sz = Math.sign(oz);
    for (let step = 3; step <= 8; step += 1) {
      const x = CX + sx * step;
      const z = CZ + sz * step;
      setSafe(g, x, MID_Y, z, pal.brassBright(x, MID_Y, z), 'metallic_forged');
    }
  }

  // Small central brass finial crest on top crown (y = 57)
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 1) continue;
      setSafe(g, CX + dx, 57, CZ + dz, pal.brassGold(CX + dx, 57, CZ + dz), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the symmetric upper and lower blown-glass bulbs (`translucent_crystal`),
 * hollows the interior chambers via `g.clear()`, and fills them with dual-density
 * luminous golden cinnabar & ultramarine fine sand (`emissive_glow`) plus twin
 * intertwining helical sand streams crossing through the pinched waist neck.
 */
function buildBlownGlassAndDualSand(g, pal) {
  // 1. Blown-glass outer shell (y = 7..49)
  for (let y = 7; y <= 49; y += 1) {
    const rOut = glassOuterRadius(y);
    const rIn = Math.max(1.25, rOut - 1.25);

    for (let dx = -10; dx <= 10; dx += 1) {
      for (let dz = -10; dz <= 10; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;

        if (r < rIn) {
          // Hollow glass bulb interior explicitly via g.clear()
          clearSafe(g, x, y, z);
        } else {
          const isHighlight = dx - dz > 3 || Math.abs(y - MID_Y) <= 2;
          const p = isHighlight ? pal.glassHighlight : pal.glassClear;
          setSafe(g, x, y, z, p(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 2. Lower bulb sand accumulation (y = 8..21):
  //    Golden cinnabar conical mound at bottom (y = 8..16) + rising ultramarine layer (y = 16..21)
  for (let y = 8; y <= 21; y += 1) {
    const rInnerMax = Math.max(1.0, glassOuterRadius(y) - 1.55);
    for (let dx = -8; dx <= 8; dx += 1) {
      for (let dz = -8; dz <= 8; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rInnerMax) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const h = hash3(x, y, z);

        // Conical peak of golden cinnabar rising in the center up to y = 17
        const goldConeH = 17.5 - r * 0.72;
        if (y <= goldConeH) {
          const pGold = y > goldConeH - 1.2
            ? pal.cinnabarBright
            : h > 0.6
              ? pal.cinnabarGold
              : pal.cinnabarWarm;
          setSafe(g, x, y, z, pGold(x, y, z), 'emissive_glow');
        } else if (y <= 19.5 - r * 0.25 && r >= 1.4) {
          // Swirling ring of lighter ultramarine sand lifting off the outer collar
          const pBlue = h > 0.65 ? pal.ultraSpark : pal.ultraMid;
          setSafe(g, x, y, z, pBlue(x, y, z), 'emissive_glow');
        }
      }
    }
  }

  // 3. Upper bulb sand reservoir (y = 33..48):
  //    Funneling golden cinnabar reservoir (y = 33..41) + buoyant ultramarine dome above (y = 42..48)
  for (let y = 33; y <= 48; y += 1) {
    const rInnerMax = Math.max(1.0, glassOuterRadius(y) - 1.55);
    for (let dx = -8; dx <= 8; dx += 1) {
      for (let dz = -8; dz <= 8; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rInnerMax) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const h = hash3(x, y, z);

        // Funnel crater dip in golden cinnabar around center draining down to the throat
        const funnelTop = 37.5 + r * 0.52;
        if (y <= funnelTop && y <= 41) {
          const pGold = h > 0.68 ? pal.cinnabarBright : pal.cinnabarGold;
          setSafe(g, x, y, z, pGold(x, y, z), 'emissive_glow');
        } else if (y >= 42 && y <= 48 - r * 0.22) {
          // Buoyant ultramarine fine sand rising & gathering in the upper glass dome
          const pBlue = y >= 46
            ? pal.ultraSpark
            : h > 0.55
              ? pal.ultraMid
              : pal.ultraDeep;
          setSafe(g, x, y, z, pBlue(x, y, z), 'emissive_glow');
        }
      }
    }
  }

  // 4. Twin intertwining helical sand streams crossing through the pinched waist (y = 17..42)
  for (let y = 17; y <= 42; y += 1) {
    const theta = (y - MID_Y) * 0.38;
    const rad = Math.abs(y - MID_Y) <= 3 ? 0.85 : 1.35;

    // Descending golden cinnabar sand stream
    const gx = Math.round(CX + Math.cos(theta) * rad);
    const gz = Math.round(CZ + Math.sin(theta) * rad);
    setSafe(g, gx, y, gz, pal.cinnabarBright(gx, y, gz), 'emissive_glow');

    // Ascending ultramarine sand stream on opposite helical phase
    const bx = Math.round(CX - Math.cos(theta) * rad);
    const bz = Math.round(CZ - Math.sin(theta) * rad);
    setSafe(g, bx, y, bz, pal.ultraSpark(bx, y, bz), 'emissive_glow');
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
    ebonyDark: paint('timber', 0x1d1614),
    ebonyMid: paint('timber', 0x2e221e),
    ebonyWarm: paint('timber', 0x453229),

    brassAged: paint('metal', 0x705324),
    brassMid: paint('metal', 0x9e7a36),
    brassBright: paint('metal', 0xc89e48),
    brassGold: paint('metal', 0xe8c25e),

    glassClear: paint('glaze', 0xb6dce8),
    glassHighlight: paint('glaze', 0xe2f5fc),

    cinnabarWarm: paint('glaze', 0xe0681e),
    cinnabarGold: paint('glaze', 0xffa62b),
    cinnabarBright: paint('glaze', 0xffdc5c),

    ultraDeep: paint('glaze', 0x1e44d8),
    ultraMid: paint('glaze', 0x3878ff),
    ultraSpark: paint('glaze', 0x7cb8ff),
  };

  buildFrameAndBrassColumns(g, pal);
  buildBlownGlassAndDualSand(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.116, y: 0, z: -0.116 }),
  max: Object.freeze({ x: 0.116, y: 0.464, z: 0.116 }),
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
    tag: 'relic_curio',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '双色流沙漏',
  nameEn: 'Dual-Sand Brass Hourglass Timer',
  lore: '四根雕花黄铜立柱与八角乌木盖座护住上下对称吹制琉璃泡，内盛比重相异的灿金辰砂与群青细砂，两股流砂于细腰处螺旋交错升降，计刻分秒不差。',
  category: 'relic',
  domain: 'music_arts_and_collectibles',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'collectible', 'hourglass', 'brass', 'dual_sand', 'horology']),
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
    maxVertices: 45000,
    declaredVertices: 20000,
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
