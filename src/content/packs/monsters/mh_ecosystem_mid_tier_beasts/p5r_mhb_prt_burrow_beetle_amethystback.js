/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/p5r_mhb_prt_burrow_beetle_amethystback.js
 * Session 5 Phase 5 (Wave P5F23 / Seat neon03) standalone Relic V3.2 module:
 * `c11_mhb_prt_burrow_beetle_amethystback` (pack_c11_mh_ecosystem_mid_tier_beasts).
 *
 * Sculpted Burrow Beetle Amethyst Dorsal Cluster
 * (`掘地虫紫晶背` / `Burrow Beetle Amethyst Dorsal Cluster`):
 * - Octagonal forged-iron and aged-bronze relic display cradle grounded flush
 *   at y = 0 across both LOD0 and LOD1, with a hollowed base recess
 *   (`g.clear()`), riveted bronze retention hoop, and four curved claw prongs
 *   clasping the carapace rim (`metallic_forged` + `chitin_shell`).
 * - Domed, three-segment dark-brown chitinous burrow beetle dorsal carapace
 *   with recessed tergite plate seams (`g.clear()`), scalloped lateral flanges,
 *   central keel ridge, and pale mineralized eruption fissures (`chitin_shell`).
 * - Symbiotic cluster of seven tilted hexagonal-faceted amethyst crystal spires
 *   bursting from the dorsal shell (`translucent_crystal`), interlaced with
 *   luminous violet-magenta arcane conduction veins along the crystal sockets
 *   and inner crystal cores (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_mhb_prt_burrow_beetle_amethystback';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.015;

const VS = VOXEL_SIZE;
const GRID_W = 44;
const GRID_H = 40;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '掘地虫紫晶背',
  nameEn: 'Burrow Beetle Amethyst Dorsal Cluster',
  category: 'relic',
  subCategory: 'monster_part_carapace_crystal',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'dark_chitin_carapace_and_amethyst_cluster',
    accent: 'forged_bronze_cradle_and_arcane_veins',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'monster_part', 'amethyst', 'carapace', 'crystal', 'burrow_beetle']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.52, 0.54, 0.56]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.52, 0.54, 0.56]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'amethyst_resonance_cluster',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.24, 0]),
    description: 'Symbiotic amethyst dorsal carapace seated inside its four-prong forged bronze cradle',
  }),
]);

/**
 * Helper for octagonal cross-section membership.
 */
function inOctagon(dx, dz, halfSpan) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= halfSpan && az <= halfSpan && (ax + az) <= halfSpan * 1.44;
}

/**
 * Sculpts the octagonal forged-iron & aged-bronze relic cradle base grounded
 * strictly flush at y = 0..4, with a recessed cradle well (`g.clear()`) and
 * four curved bronze claw prongs rising to clasp the carapace rim.
 */
function buildBronzeRelicCradle(g, pal) {
  const cx = 22;
  const cz = 22;

  // 1. Stepped octagonal forged-iron & bronze base ring (y = 0..4)
  for (let y = 0; y <= 4; y += 1) {
    const span = y <= 1 ? 14 : (y <= 3 ? 12 : 11);
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        if (!inOctagon(dx, dz, span)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const isRim = ax >= span - 1 || az >= span - 1 || (ax + az) >= span * 1.44 - 1.3;

        if (y === 0) {
          g.set(gx, y, gz, isRim ? pal.ironDark(gx, y, gz) : pal.slateBase(gx, y, gz), isRim ? 'metallic_forged' : 'stone_basalt');
        } else if (y === 4) {
          if (isRim) {
            g.set(gx, y, gz, pal.bronzeBright(gx, y, gz), 'metallic_forged');
          }
        } else {
          const col = isRim
            ? (y === 3 ? pal.bronzeMain(gx, y, gz) : pal.ironMain(gx, y, gz))
            : pal.slateBase(gx, y, gz);
          g.set(gx, y, gz, col, isRim ? 'metallic_forged' : 'stone_basalt');
        }
      }
    }
  }

  // Hollow the central base seat recess cleanly via g.clear() (y = 2..3, r <= 7)
  for (let y = 2; y <= 3; y += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        if (Math.hypot(dx, dz) <= 7.2) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // 2. Four curved forged-bronze claw prongs rising from the octagonal rim to grip the carapace
  const clawAngles = [0.65, Math.PI - 0.65, Math.PI + 0.65, -0.65];
  for (const ang of clawAngles) {
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    for (let y = 4; y <= 13; y += 1) {
      const t = (y - 4) / 9;
      // Flare slightly outward around the carapace belly then curve inward at the claw tip
      const rad = 11.2 + Math.sin(t * Math.PI) * 2.4 - (t > 0.72 ? (t - 0.72) * 7.5 : 0);
      const px = Math.round(cx + ux * rad);
      const pz = Math.round(cz + uz * rad);

      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > (y >= 11 ? 0 : 1)) continue;
          const gx = px + dx;
          const gz = pz + dz;
          const col = y >= 11
            ? pal.bronzeBright(gx, y, gz)
            : (y <= 6 ? pal.bronzeDark(gx, y, gz) : pal.bronzeMain(gx, y, gz));
          g.set(gx, y, gz, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Sculpts the domed, three-segment dark-brown chitinous burrow beetle dorsal
 * carapace (`y = 4..18`) with recessed tergite overlaps (`g.clear()`),
 * scalloped lateral armor flanges, central keel, and mineralized fissures.
 */
function buildSegmentedChitinCarapace(g, pal) {
  const cx = 22;
  const cz = 22;
  const baseY = 4;
  const rx = 13.5;
  const rz = 16.0;

  // 1. Solid arched chitin dome shell (y = 4..18)
  for (let z = 5; z <= 39; z += 1) {
    for (let x = 7; x <= 37; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      // Slight beetle scutellum taper toward front/rear and subtle lateral flange scallops
      const scallop = Math.sin((z - cz) * 0.55) * 0.055;
      const r2 = nx * nx + nz * nz - scallop;
      if (r2 > 1.0) continue;

      const domeH = Math.sqrt(Math.max(0, 1.0 - r2)) * 12.5;
      // Subtle central dorsal keel ridge along x = cx
      const keel = Math.abs(x - cx) <= 1 ? (1.4 - Math.abs(x - cx) * 0.5) : 0;
      const topY = Math.round(baseY + 2 + domeH + keel);
      const minY = r2 > 0.72 ? baseY + 1 : baseY;

      for (let y = minY; y <= topY; y += 1) {
        const isRim = r2 >= 0.84;
        const isKeel = Math.abs(x - cx) <= 1 && y >= topY - 1;
        const isPlateBand = Math.abs(z - 16) <= 1 || Math.abs(z - 27) <= 1;
        const isFissureZone = Math.hypot(x - cx, z - cz) <= 7.5 && y >= topY - 1 && ((x * 3 + z * 5) % 7 === 0);

        let col = pal.chitinMain(x, y, z);
        if (isFissureZone) {
          col = pal.chitinMineral(x, y, z);
        } else if (isRim) {
          col = pal.chitinOchre(x, y, z);
        } else if (isKeel) {
          col = pal.chitinRidge(x, y, z);
        } else if (isPlateBand || y <= baseY + 2) {
          col = pal.chitinDark(x, y, z);
        } else if (y === topY) {
          col = pal.chitinWarm(x, y, z);
        }
        g.set(x, y, z, col, 'chitin_shell');
      }
    }
  }

  // 2. Carve two curved recessed tergite segment grooves across the carapace via g.clear()
  for (let x = 9; x <= 35; x += 1) {
    const archCurve = Math.round(Math.pow((x - cx) / 9, 2) * 2.2);
    const seams = [16 - archCurve, 27 + archCurve];
    for (const sz of seams) {
      if (sz < 7 || sz > 37) continue;
      for (let y = 11; y <= 19; y += 1) {
        const nx = (x - cx) / rx;
        const nz = (sz - cz) / rz;
        if (nx * nx + nz * nz > 0.92) continue;
        // Clear only the topmost 1-voxel outer seam layer to create crisp chitin overlap relief
        const approxTop = Math.round(baseY + 2 + Math.sqrt(Math.max(0, 1.0 - (nx * nx + nz * nz))) * 12.5);
        if (y >= approxTop) {
          g.clear(x, y, sz);
        }
      }
    }
  }
}

/**
 * Sculpts a tilted hexagonal-prism amethyst crystal spire with pyramidal tip
 * (`translucent_crystal`) and optional glowing internal arcane conduction core
 * (`emissive_glow`).
 */
function addAmethystSpire(g, pal, opts) {
  const {
    bx, by, bz,
    dxStep, dzStep,
    height, radius,
    glowCore = true,
  } = opts;

  for (let h = 0; h <= height; h += 1) {
    const t = h / height;
    const cx = bx + dxStep * h;
    const cz = bz + dzStep * h;
    const gy = by + h;
    if (gy < 1 || gy >= GRID_H - 1) continue;

    // Hexagonal prism shaft tapering to a sharp faceted pyramid point in the top 30%
    const curR = t < 0.68
      ? radius * (1.0 - t * 0.14)
      : radius * 0.905 * Math.max(0.18, (1.0 - t) / 0.32);

    const bound = Math.ceil(curR) + 1;
    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const gx = Math.round(cx + dx);
        const gz = Math.round(cz + dz);
        if (gx < 1 || gx >= GRID_W - 1 || gz < 1 || gz >= GRID_D - 1) continue;

        // Hexagonal distance metric for crisp 6-sided crystal facets
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const hexDist = Math.max(az, ax * 0.866 + az * 0.5);
        if (hexDist > curR) continue;

        const isFacetEdge = hexDist >= curR - 0.65;
        const isCoreAxis = glowCore && hexDist <= Math.max(0.75, curR * 0.34) && t <= 0.76;
        const isRootSocket = glowCore && h <= 2 && hexDist >= curR - 0.85;

        if (isRootSocket || (isCoreAxis && (h % 2 === 0 || t <= 0.25))) {
          const col = t <= 0.22 ? pal.veinBright(gx, gy, gz) : pal.veinViolet(gx, gy, gz);
          g.set(gx, gy, gz, col, 'emissive_glow');
        } else {
          let col = pal.amethystMid(gx, gy, gz);
          if (t >= 0.72 || isFacetEdge) {
            col = pal.amethystLight(gx, gy, gz);
          } else if (t <= 0.25) {
            col = pal.amethystDeep(gx, gy, gz);
          }
          g.set(gx, gy, gz, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Sculpts the symbiotic cluster of seven faceted amethyst spires and glowing
 * violet arcane conduction veins coursing across the dorsal shell fissures.
 */
function buildAmethystClusterAndArcaneVeins(g, pal) {
  // 1. Hero central tall amethyst spire rising cleanly to y = 36
  addAmethystSpire(g, pal, {
    bx: 22, by: 14, bz: 21,
    dxStep: 0.08, dzStep: -0.06,
    height: 22, radius: 4.1,
    glowCore: true,
  });

  // 2. Two dramatic flanking mid-spires angled outward
  addAmethystSpire(g, pal, {
    bx: 17, by: 13, bz: 19,
    dxStep: -0.32, dzStep: -0.18,
    height: 16, radius: 3.1,
    glowCore: true,
  });
  addAmethystSpire(g, pal, {
    bx: 26, by: 13, bz: 25,
    dxStep: 0.28, dzStep: 0.22,
    height: 15, radius: 3.0,
    glowCore: true,
  });

  // 3. Four lower satellite crystal shards emerging along the carapace ridges
  addAmethystSpire(g, pal, {
    bx: 25, by: 12, bz: 17,
    dxStep: 0.34, dzStep: -0.28,
    height: 11, radius: 2.3,
    glowCore: false,
  });
  addAmethystSpire(g, pal, {
    bx: 18, by: 12, bz: 26,
    dxStep: -0.28, dzStep: 0.30,
    height: 11, radius: 2.3,
    glowCore: false,
  });
  addAmethystSpire(g, pal, {
    bx: 22, by: 11, bz: 29,
    dxStep: 0.04, dzStep: 0.36,
    height: 9, radius: 2.0,
    glowCore: false,
  });
  addAmethystSpire(g, pal, {
    bx: 21, by: 11, bz: 14,
    dxStep: -0.06, dzStep: -0.35,
    height: 9, radius: 2.0,
    glowCore: false,
  });

  // 4. Luminous arcane conduction veins radiating out from the crystal root sockets across the carapace
  const veinPaths = [
    [[22, 16, 17], [22, 15, 16], [22, 14, 14], [22, 13, 12]],
    [[22, 16, 25], [22, 15, 27], [22, 14, 29], [22, 12, 31]],
    [[18, 15, 21], [16, 14, 21], [14, 12, 22], [12, 10, 22]],
    [[26, 15, 22], [28, 14, 22], [30, 12, 21], [32, 10, 21]],
  ];
  for (const path of veinPaths) {
    for (let i = 0; i < path.length; i += 1) {
      const [vx, vy, vz] = path[i];
      g.set(vx, vy, vz, i === 0 ? pal.veinBright(vx, vy, vz) : pal.veinViolet(vx, vy, vz), 'emissive_glow');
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
    slateBase: paint('ashlar', 0x26282e),
    ironDark: paint('metal', 0x353942),
    ironMain: paint('metal', 0x565d6b),
    bronzeDark: paint('metal', 0x6b4e27),
    bronzeMain: paint('metal', 0xa67e3c),
    bronzeBright: paint('metal', 0xdcb360),

    chitinDark: paint('scale', 0x2b1e16),
    chitinMain: paint('scale', 0x4a3324),
    chitinWarm: paint('scale', 0x614430),
    chitinRidge: paint('scale', 0x7a573d),
    chitinOchre: paint('scale', 0x8f6b47),
    chitinMineral: paint('ashlar', 0x8c7b91),

    amethystDeep: paint('glaze', 0x4b1d78),
    amethystMid: paint('glaze', 0x8238bd),
    amethystLight: paint('glaze', 0xc482f2),

    veinViolet: paint('glaze', 0xc44dff),
    veinBright: paint('glaze', 0xf2b8ff),
  };

  // 1. Octagonal forged-iron & bronze relic cradle grounded flush at y = 0
  buildBronzeRelicCradle(g, pal);

  // 2. Domed three-segment dark-brown chitin dorsal carapace with tergite seams
  buildSegmentedChitinCarapace(g, pal);

  // 3. Symbiotic cluster of seven hexagonal amethyst crystal spires & arcane veins
  buildAmethystClusterAndArcaneVeins(g, pal);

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
  min: Object.freeze({ x: -0.24, y: 0, z: -0.2625 }),
  max: Object.freeze({ x: 0.24, y: 0.555, z: 0.2625 }),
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
    tag: 'prop_relic_monster_part',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '掘地虫紫晶背',
  nameEn: 'Burrow Beetle Amethyst Dorsal Cluster',
  lore: '取自晶背掘地虫的三节暗褐几丁质背甲被稳固承托于四爪青铜铁箍底座之上，七簇六棱紫晶柱自甲壳裂隙共生而出，晶根与核心流转着清晰的紫红魔导灵纹。',
  category: 'relic',
  domain: 'mh_ecosystem_mid_tier_beasts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'monster_part', 'amethyst', 'carapace', 'crystal', 'burrow_beetle']),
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
    sharedMaterialKeys: Object.freeze(['stone_basalt', 'chitin_shell', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
