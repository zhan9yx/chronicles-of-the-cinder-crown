/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_veinsilver_star_planis.js
 * Session 5 Phase 5 (Wave P5F28 / Seat neon03) standalone Relic V3.2 module:
 * `c11_col_veinsilver_star_planis` (pack_c11_music_arts_and_collectibles).
 *
 * Sculpted Veinsilver Lapis Star Planisphere
 * (`纹银星象盘` / `Veinsilver Lapis Star Planisphere`):
 * - Tilted carved dark-mahogany tabletop display easel grounded flush at y = 0
 *   across both LOD0 and LOD1, with hollowed A-frame lightening arches
 *   (`g.clear()`) and forged-brass front cradle hooks (`matte_voxel` +
 *   `metallic_forged`).
 * - Thick beveled octagonal deep lapis lazuli celestial plate (`glazed_ceramic`)
 *   inlaid with gleaming veinsilver polar coordinate rings and recognizable
 *   northern-sky constellation filaments including Ursa Major, Cassiopeia, and
 *   Cygnus (`metallic_forged`), studded with radiant starlight nodes at Polaris
 *   and key stars (`emissive_glow`).
 * - Rotating outer forged-brass solar-term vernier bezel ring with index tabs
 *   and a central hollowed (`g.clear()`) brass alidade sighting bar
 *   (`kineticParts`: `brass_solar_term_vernier`, `mode: 'rotate'`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_veinsilver_star_planis';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.012;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 44;
const GRID_D = 32;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '纹银星象盘',
  nameEn: 'Veinsilver Lapis Star Planisphere',
  category: 'relic',
  subCategory: 'collectible_astronomical_instrument',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'lapis_lazuli_and_veinsilver_inlay',
    accent: 'forged_brass_vernier_and_mahogany_easel',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'collectible', 'planisphere', 'astronomy', 'lapis', 'veinsilver']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.46, 0.46, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.46, 0.46, 0.28]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'brass_solar_term_vernier',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 0.24, 0.01]),
    speedRadPerSec: 0.35,
    description: 'Rotating forged-brass outer solar-term vernier bezel and alidade sighting bar',
  }),
]);

/**
 * Helper predicate for an octagonal cross-section in the XY plane.
 */
function inOctagon(dx, dy, halfSpan) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  return ax <= halfSpan && ay <= halfSpan && (ax + ay) <= halfSpan * 1.44;
}

/**
 * Helper computing the tilted rear-face Z coordinate of the planisphere plane
 * for a given grid Y (tilts gently backward as Y rises).
 */
function planeZForY(y) {
  return Math.round(22 - (y - 5) * 0.36);
}

/**
 * Sculpts the carved dark-mahogany tabletop display easel grounded strictly
 * flush at y = 0..2, with front cradle ledge, brass hooks, and a rear hinged
 * A-frame strut hollowed via `g.clear()`.
 */
function buildMahoganyDisplayEasel(g, pal) {
  const cx = 24;

  // 1. Wide mahogany base runner frame grounded flush at y = 0..2 (x = 12..36, z = 7..25)
  for (let y = 0; y <= 2; y += 1) {
    for (let z = 7; z <= 25; z += 1) {
      for (let x = 12; x <= 36; x += 1) {
        const isFrontBar = z >= 21 && z <= 25;
        const isSideFoot = (x <= 15 || x >= 33) && z >= 8;
        const isRearBar = z >= 7 && z <= 10 && x >= 15 && x <= 33;
        if (!isFrontBar && !isSideFoot && !isRearBar) continue;
        const isEdge = x === 12 || x === 36 || z === 7 || z === 25;
        const col = y === 2
          ? pal.woodLight(x, y, z)
          : (isEdge || y === 0 ? pal.woodDark(x, y, z) : pal.woodMain(x, y, z));
        g.set(x, y, z, col, 'timber_walnut');
      }
    }
  }

  // Front cradle retention lip & twin forged-brass retaining hooks (z = 23..25, y = 3..6)
  for (let x = 16; x <= 32; x += 1) {
    g.set(x, 3, 24, pal.woodMain(x, 3, 24), 'timber_walnut');
    g.set(x, 4, 24, pal.woodLight(x, 4, 24), 'timber_walnut');
    if (x === 18 || x === 19 || x === 29 || x === 30) {
      g.set(x, 4, 25, pal.brassMain(x, 4, 25), 'metallic_forged');
      g.set(x, 5, 24, pal.brassBright(x, 5, 24), 'metallic_forged');
      g.set(x, 5, 25, pal.brassMain(x, 5, 25), 'metallic_forged');
    }
  }

  // 2. Tilted backing spine posts supporting the planisphere from behind (y = 2..31)
  for (let y = 2; y <= 31; y += 1) {
    const pz = planeZForY(y) - 2;
    for (const sx of [17, 18, 30, 31]) {
      g.set(sx, y, pz, pal.woodMain(sx, y, pz), 'timber_walnut');
      g.set(sx, y, pz - 1, pal.woodDark(sx, y, pz - 1), 'timber_walnut');
    }
    // Horizontal cross-battens at y = 12 and y = 25
    if (y === 12 || y === 25) {
      for (let x = 17; x <= 31; x += 1) {
        g.set(x, y, pz - 1, pal.woodDark(x, y, pz - 1), 'timber_walnut');
        g.set(x, y, pz - 2, pal.woodMain(x, y, pz - 2), 'timber_walnut');
      }
    }
  }

  // 3. Rear A-frame prop leg angled down from upper cross-batten (y = 25) to rear base bar (z = 8, y = 2)
  for (let y = 2; y <= 25; y += 1) {
    const t = (y - 2) / 23;
    const rz = Math.round(8 + t * 5.5);
    for (let x = cx - 4; x <= cx + 4; x += 1) {
      const isStrutSide = Math.abs(x - cx) >= 2 || y === 25 || y === 13;
      if (!isStrutSide) continue;
      g.set(x, y, rz, pal.woodMain(x, y, rz), 'timber_walnut');
      g.set(x, y, rz + 1, pal.woodDark(x, y, rz + 1), 'timber_walnut');
    }
  }
  // Hollow the center arch of the rear A-frame strut cleanly via g.clear()
  for (let y = 4; y <= 23; y += 1) {
    if (y === 13) continue;
    const t = (y - 2) / 23;
    const rz = Math.round(8 + t * 5.5);
    for (let x = cx - 1; x <= cx + 1; x += 1) {
      g.clear(x, y, rz);
      g.clear(x, y, rz + 1);
    }
  }
  // Brass hinge pin joining the rear A-frame strut at y = 25
  for (let x = cx - 4; x <= cx + 4; x += 1) {
    g.set(x, 26, 13, pal.brassMain(x, 26, 13), 'metallic_forged');
  }
}

/**
 * Sculpts the tilted octagonal deep lapis lazuli star plate (`glazed_ceramic`),
 * inlaid veinsilver coordinate rings & northern-sky constellations
 * (`metallic_forged`), bright glowing star nodes (`emissive_glow`), and the
 * rotating outer forged-brass solar-term vernier ring & alidade sighting bar.
 */
function buildLapisPlanisphereAndBrassVernier(g, pal) {
  const cx = 24;
  const cy = 21;
  const outerSpan = 16.2;
  const lapisSpan = 13.4;

  // 1. Octagonal forged-brass outer solar-term vernier bezel & deep lapis lazuli core slab
  for (let dy = -17; dy <= 17; dy += 1) {
    const gy = cy + dy;
    if (gy < 3 || gy >= GRID_H - 1) continue;
    const frontZ = planeZForY(gy);

    for (let dx = -17; dx <= 17; dx += 1) {
      const gx = cx + dx;
      if (gx < 2 || gx >= GRID_W - 2) continue;
      if (!inOctagon(dx, dy, outerSpan)) continue;

      const inLapis = inOctagon(dx, dy, lapisSpan);
      const r = Math.hypot(dx, dy);

      if (!inLapis) {
        // Outer forged-brass solar-term vernier bezel ring (3 voxels thick: frontZ-2 .. frontZ+1)
        const ang = Math.atan2(dy, dx);
        const isVernierTick = Math.abs(Math.sin(ang * 12)) > 0.92;
        const isCardinalTab =
          (Math.abs(dx) <= 1 && Math.abs(dy) >= 15) ||
          (Math.abs(dy) <= 1 && Math.abs(dx) >= 15);

        for (let dz = -2; dz <= 1; dz += 1) {
          const gz = frontZ + dz;
          if (dz === 1 && !isVernierTick && !isCardinalTab && r < 14.8) continue;
          const col = (dz === 1 || isCardinalTab)
            ? pal.brassBright(gx, gy, gz)
            : (dz === -2 ? pal.brassDark(gx, gy, gz) : pal.brassMain(gx, gy, gz));
          g.set(gx, gy, gz, col, 'metallic_forged');
        }
      } else {
        // Deep ultramarine lapis lazuli octagonal celestial plate (frontZ-2 .. frontZ)
        const isPyriteFleck = ((gx * 13 + gy * 7) % 29 === 0) && r > 2.5;
        const isSilverCircle =
          Math.abs(r - 11.4) <= 0.45 ||
          Math.abs(r - 6.8) <= 0.42;
        const isMeridianLine =
          (dx === 0 && Math.abs(dy) <= 11 && Math.abs(dy) >= 2 && (Math.abs(dy) % 2 === 0)) ||
          (dy === 0 && Math.abs(dx) <= 11 && Math.abs(dx) >= 2 && (Math.abs(dx) % 2 === 0));

        // Rear brass backing plate at frontZ - 2
        g.set(gx, gy, frontZ - 2, pal.brassDark(gx, gy, frontZ - 2), 'metallic_forged');
        // Mid lapis body at frontZ - 1
        g.set(gx, gy, frontZ - 1, pal.lapisDeep(gx, gy, frontZ - 1), 'glazed_ceramic');

        // Front inlaid star face at frontZ
        if (isSilverCircle || isMeridianLine) {
          g.set(gx, gy, frontZ, pal.veinsilver(gx, gy, frontZ), 'metallic_forged');
        } else if (isPyriteFleck) {
          g.set(gx, gy, frontZ, pal.brassBright(gx, gy, frontZ), 'metallic_forged');
        } else {
          const col = r <= 5.5
            ? pal.lapisDeep(gx, gy, frontZ)
            : (r >= 10.5 ? pal.lapisBright(gx, gy, frontZ) : pal.lapisMain(gx, gy, frontZ));
          g.set(gx, gy, frontZ, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Helper to inlay a crisp veinsilver line segment between two (dx, dy) star coordinates
  const drawSilverFilament = (p1, p2) => {
    const steps = Math.max(Math.abs(p2[0] - p1[0]), Math.abs(p2[1] - p1[1])) * 2;
    for (let s = 0; s <= steps; s += 1) {
      const t = steps === 0 ? 0 : s / steps;
      const gx = Math.round(cx + p1[0] + (p2[0] - p1[0]) * t);
      const gy = Math.round(cy + p1[1] + (p2[1] - p1[1]) * t);
      const gz = planeZForY(gy);
      g.set(gx, gy, gz, pal.veinsilver(gx, gy, gz), 'metallic_forged');
    }
  };

  // Northern-sky constellations in (dx, dy) offsets relative to Polaris (0, 0)
  // Ursa Major (Big Dipper) — upper-left quadrant
  const bigDipper = [
    [-10, 4], [-7, 6], [-5, 5], [-3, 7], [-2, 10], [-6, 10], [-7, 7],
  ];
  for (let i = 0; i < bigDipper.length - 1; i += 1) {
    drawSilverFilament(bigDipper[i], bigDipper[i + 1]);
  }
  drawSilverFilament(bigDipper[6], bigDipper[3]);

  // Cassiopeia (W-asterism) — upper-right quadrant
  const cassiopeia = [
    [4, 9], [6, 6], [8, 8], [10, 5], [11, 8],
  ];
  for (let i = 0; i < cassiopeia.length - 1; i += 1) {
    drawSilverFilament(cassiopeia[i], cassiopeia[i + 1]);
  }

  // Cygnus (Northern Cross) — lower-right quadrant
  const cygnusAxis = [[3, -3], [6, -6], [9, -9]];
  const cygnusWings = [[3, -8], [6, -6], [9, -4]];
  for (let i = 0; i < cygnusAxis.length - 1; i += 1) {
    drawSilverFilament(cygnusAxis[i], cygnusAxis[i + 1]);
  }
  for (let i = 0; i < cygnusWings.length - 1; i += 1) {
    drawSilverFilament(cygnusWings[i], cygnusWings[i + 1]);
  }

  // Draco / Auriga arc — lower-left quadrant
  const lowerArc = [[-9, -3], [-7, -7], [-4, -9], [-2, -6]];
  for (let i = 0; i < lowerArc.length - 1; i += 1) {
    drawSilverFilament(lowerArc[i], lowerArc[i + 1]);
  }

  // 3. Bright glowing north-sky star nodes (`emissive_glow`) at Polaris & constellation vertices
  const allStars = [
    [0, 0, true],
    ...bigDipper.map((p) => [p[0], p[1], false]),
    ...cassiopeia.map((p) => [p[0], p[1], false]),
    [3, -3, false], [6, -6, true], [9, -9, false], [3, -8, false], [9, -4, false],
    ...lowerArc.map((p) => [p[0], p[1], false]),
  ];
  for (const [sx, sy, isMajor] of allStars) {
    const gx = cx + sx;
    const gy = cy + sy;
    const gz = planeZForY(gy);
    g.set(gx, gy, gz, isMajor ? pal.starCore(gx, gy, gz) : pal.starIce(gx, gy, gz), 'emissive_glow');
    if (isMajor) {
      g.set(gx, gy, gz + 1, pal.starCore(gx, gy, gz + 1), 'emissive_glow');
    }
  }

  // 4. Rotating forged-brass alidade / solar-term vernier sighting bar across the front face (angle ~ -28 deg)
  for (let t = -15; t <= 15; t += 1) {
    const vx = Math.round(cx + t * 0.88);
    const vy = Math.round(cy - t * 0.46);
    const vz = planeZForY(vy) + 1;
    const isEndPointer = Math.abs(t) >= 13;

    // Bar body (2 voxels tall along perpendicular)
    g.set(vx, vy, vz, isEndPointer ? pal.brassBright(vx, vy, vz) : pal.brassMain(vx, vy, vz), 'metallic_forged');
    if (!isEndPointer) {
      g.set(vx, vy + 1, vz, pal.brassBright(vx, vy + 1, vz), 'metallic_forged');
    }
  }
  // Hollow two sighting window slots along the brass alidade bar via g.clear()
  for (const slotT of [-8, -7, 7, 8]) {
    const vx = Math.round(cx + slotT * 0.88);
    const vy = Math.round(cy - slotT * 0.46);
    const vz = planeZForY(vy) + 1;
    g.clear(vx, vy, vz);
  }

  // Central polar brass boss ring framing glowing Polaris at (cx, cy)
  const centerZ = planeZForY(cy) + 1;
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (dx === 0 && dy === 0) continue;
      g.set(cx + dx, cy + dy, centerZ, pal.brassBright(cx + dx, cy + dy, centerZ), 'metallic_forged');
    }
  }
  g.set(cx, cy, centerZ + 1, pal.starCore(cx, cy, centerZ + 1), 'emissive_glow');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    woodDark: paint('timber', 0x331c14),
    woodMain: paint('timber', 0x572f21),
    woodLight: paint('timber', 0x784431),

    lapisDeep: paint('glaze', 0x102154),
    lapisMain: paint('glaze', 0x1b3785),
    lapisBright: paint('glaze', 0x2d54b3),

    brassDark: paint('metal', 0x6e5123),
    brassMain: paint('metal', 0xb88f3d),
    brassBright: paint('metal', 0xedd078),
    veinsilver: paint('metal', 0xdce8f2),

    starIce: paint('glaze', 0xa6ecff),
    starCore: paint('glaze', 0xfff6c7),
  };

  // 1. Tilted carved dark-mahogany tabletop display easel grounded flush at y = 0
  buildMahoganyDisplayEasel(g, pal);

  // 2. Octagonal lapis lazuli planisphere, veinsilver constellations, stars & rotating brass vernier
  buildLapisPlanisphereAndBrassVernier(g, pal);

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
  min: Object.freeze({ x: -0.198, y: 0, z: -0.12 }),
  max: Object.freeze({ x: 0.198, y: 0.456, z: 0.12 }),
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
    tag: 'prop_relic_planisphere',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '纹银星象盘',
  nameEn: 'Veinsilver Lapis Star Planisphere',
  lore: '斜倚红木展示架的八角青金石星象盘，深蓝釉面以纹银丝精细勾勒北斗、仙后与天鹅等北天星座及经纬星环，星辰节点泛出微光，外沿配可旋转黄铜节气游尺与瞄准横杆。',
  category: 'relic',
  domain: 'music_arts_and_collectibles',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'collectible', 'planisphere', 'astronomy', 'lapis', 'veinsilver']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'timber_walnut', 'emissive_glow', 'glazed_ceramic']),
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
