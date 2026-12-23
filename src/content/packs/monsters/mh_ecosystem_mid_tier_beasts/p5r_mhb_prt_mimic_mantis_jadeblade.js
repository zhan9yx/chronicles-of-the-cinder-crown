/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/p5r_mhb_prt_mimic_mantis_jadeblade.js
 * Session 5 Phase 5 (Wave P5F24 / Seat neon03) standalone Relic V3.2 module:
 * `c11_mhb_prt_mimic_mantis_jadeblade` (pack_c11_mh_ecosystem_mid_tier_beasts).
 *
 * Sculpted Mimic Mantis Translucent Jade Scythe
 * (`拟态螳翠镰刃` / `Mimic Mantis Translucent Jade Scythe`):
 * - Twin-footed dark-walnut trophy blade rack grounded flush at y = 0 across
 *   both LOD0 and LOD1, featuring a hollowed central arch span (`g.clear()`),
 *   V-notched upright cradles (`g.clear()`), forged-bronze U-clasps, collar
 *   rivets, and a front brass trophy nameplate (`matte_voxel` +
 *   `metallic_forged`).
 * - Severed deep-emerald chitinous raptorial forelimb joint with overlapping
 *   armor rings and dorsal spurs anchored in the left bronze clasp
 *   (`matte_voxel`).
 * - Sweeping willow-leaf translucent jade mantis scythe blade curving to a
 *   hooked needle tip (`translucent_crystal`), reinforced along its back ridge
 *   with dark chitin, carved along its concave inner edge with sawtooth
 *   raptorial serrations (`g.clear()`), and traced along the razor edge with
 *   subtle luminous emerald mist-glow (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_mhb_prt_mimic_mantis_jadeblade';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.015;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 34;
const GRID_D = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '拟态螳翠镰刃',
  nameEn: 'Mimic Mantis Translucent Jade Scythe',
  category: 'relic',
  subCategory: 'monster_part_jade_blade',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'translucent_jade_chitin_blade',
    accent: 'dark_walnut_rack_and_forged_bronze_clasps',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'monster_part', 'mantis', 'jade_blade', 'scythe', 'chitin']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.66, 0.44, 0.20]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.66, 0.44, 0.20]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'jade_scythe_clasp',
    mode: 'actuator',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-0.18, 0.21, 0]),
    description: 'Hinged forged-bronze retention clasp holding the mantis forelimb joint on the rack',
  }),
]);

/**
 * Sculpts the twin-footed dark-walnut blade display rack grounded strictly
 * flush at y = 0..4 with a hollowed central bridge arch (`g.clear()`), two
 * V-notched cradle uprights, forged-bronze U-clasps, and front brass plaque.
 */
function buildWalnutBladeRackAndBronzeClasps(g, pal) {
  const cz = 12;

  // 1. Twin-footed dark walnut plinth base (x = 8..45, z = 6..18, y = 0..4)
  for (let y = 0; y <= 4; y += 1) {
    const zHalf = y <= 1 ? 6 : (y <= 3 ? 4 : 3);
    const x0 = y <= 1 ? 8 : 10;
    const x1 = y <= 1 ? 45 : 43;
    for (let z = cz - zHalf; z <= cz + zHalf; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const isEdge = x === x0 || x === x1 || z === cz - zHalf || z === cz + zHalf;
        const col = y === 4
          ? pal.woodLight(x, y, z)
          : (isEdge || y === 0 ? pal.woodDark(x, y, z) : pal.woodMain(x, y, z));
        g.set(x, y, z, col, 'timber_walnut');
      }
    }
  }

  // Carve clean arched relief opening under the central bridge via g.clear() (x = 18..35, y = 0..1)
  for (let y = 0; y <= 1; y += 1) {
    for (let z = cz - 6; z <= cz + 6; z += 1) {
      for (let x = 18; x <= 35; x += 1) {
        if (y === 1 && (x === 18 || x === 35)) continue;
        g.clear(x, y, z);
      }
    }
  }

  // Front forged-brass engraved trophy plaque on the bridge crossbar (x = 22..31, z = 16, y = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    for (let x = 22; x <= 31; x += 1) {
      const isCorner = (x === 22 || x === 31);
      g.set(x, y, 16, isCorner ? pal.bronzeBright(x, y, 16) : pal.bronzeMain(x, y, 16), 'metallic_forged');
    }
  }

  // 2. Two upright wooden cradle pillars with bronze collars & hollowed U-cradles
  const posts = [
    { x0: 13, x1: 16, topY: 14 },
    { x0: 35, x1: 38, topY: 19 },
  ];
  for (const post of posts) {
    for (let y = 4; y <= post.topY; y += 1) {
      for (let z = cz - 2; z <= cz + 2; z += 1) {
        for (let x = post.x0; x <= post.x1; x += 1) {
          const isBronzeBand = y === 6 || y >= post.topY - 2;
          const isOuter = x === post.x0 || x === post.x1 || z === cz - 2 || z === cz + 2;
          if (isBronzeBand) {
            const col = y === post.topY ? pal.bronzeBright(x, y, z) : (y === 6 ? pal.bronzeDark(x, y, z) : pal.bronzeMain(x, y, z));
            g.set(x, y, z, col, 'metallic_forged');
          } else {
            g.set(x, y, z, isOuter ? pal.woodDark(x, y, z) : pal.woodMain(x, y, z), 'timber_walnut');
          }
        }
      }
    }

    // Hollow the V/U blade cradle seat at top of each post cleanly via g.clear()
    for (let y = post.topY - 2; y <= post.topY; y += 1) {
      for (let z = cz - 1; z <= cz + 1; z += 1) {
        for (let x = post.x0; x <= post.x1; x += 1) {
          if (y === post.topY - 2 && Math.abs(z - cz) === 1) continue;
          g.clear(x, y, z);
        }
      }
    }
  }
}

/**
 * Sculpts the severed deep-emerald chitinous raptorial forelimb joint stub
 * (`x = 7..17, y = 12..19`) with overlapping carapace segments, dorsal spurs,
 * and a forged-bronze retention strap clasping it to the left cradle.
 */
function buildChitinForelimbJoint(g, pal) {
  const cz = 12;

  for (let x = 7; x <= 17; x += 1) {
    const t = (x - 7) / 10;
    const cy = 14.2 + t * 2.4;
    const ry = 2.6 + Math.sin(t * Math.PI) * 1.1;
    const rz = 2.5 + Math.sin(t * Math.PI) * 0.8;

    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y += 1) {
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        const r2 = dy * dy + dz * dz;
        if (r2 > 1.0) continue;

        const isCutFace = x === 7;
        const isSegmentRing = x === 10 || x === 14;
        const isClaspStrap = x === 14 || x === 15;

        if (isClaspStrap && r2 >= 0.72) {
          const col = y > cy ? pal.bronzeBright(x, y, z) : pal.bronzeMain(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        } else if (isCutFace) {
          g.set(x, y, z, r2 <= 0.45 ? pal.jointCream(x, y, z) : pal.chitinDeep(x, y, z), 'chitin_shell');
        } else {
          let col = pal.chitinMain(x, y, z);
          if (isSegmentRing) {
            col = pal.chitinDeep(x, y, z);
          } else if (y >= cy + ry * 0.45) {
            col = pal.chitinHighlight(x, y, z);
          } else if (y <= cy - ry * 0.45) {
            col = pal.chitinDeep(x, y, z);
          }
          g.set(x, y, z, col, 'chitin_shell');
        }
      }
    }
  }

  // Two sharp dorsal raptorial chitin spurs rising from the joint top (y = 18..21)
  const spurs = [
    [[10, 18, cz], [10, 19, cz], [9, 20, cz]],
    [[13, 19, cz], [13, 20, cz], [12, 21, cz]],
  ];
  for (const spur of spurs) {
    for (let i = 0; i < spur.length; i += 1) {
      const [sx, sy, sz] = spur[i];
      g.set(sx, sy, sz, i === spur.length - 1 ? pal.jointCream(sx, sy, sz) : pal.chitinHighlight(sx, sy, sz), 'chitin_shell');
    }
  }
}

/**
 * Sculpts the sweeping willow-leaf translucent jade mantis scythe blade
 * (`x = 16..49, y = 14..30`), featuring a dark-emerald chitinous dorsal spine,
 * beveled translucent jade blade body (`translucent_crystal`), sawtooth
 * raptorial serrations carved via `g.clear()`, and a luminous emerald razor
 * edge (`emissive_glow`).
 */
function buildTranslucentJadeScytheBlade(g, pal) {
  const cz = 12;
  let prevYStart = null;
  let prevYEnd = null;

  for (let x = 16; x <= 49; x += 1) {
    const t = (x - 16) / 33; // 0 at joint -> 1 at hooked scythe tip

    // Sweeping sickle-arch dorsal spine curve peaking around t = 0.62 then hooking down to the tip
    const spineY = 17.5 + Math.sin(t * Math.PI * 0.92) * 11.2 - (t > 0.72 ? Math.pow((t - 0.72) / 0.28, 1.8) * 5.2 : 0);

    // Willow-leaf blade depth: widens gracefully through the belly, thickened at distal tip for continuous solid integrity
    const minTipDepth = x >= 39 ? 2.8 : 1.8;
    const bladeDepth = Math.max(minTipDepth, (5.8 * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.95) + 1.4) * (1.0 - Math.pow(t, 3.2) * 0.85));
    const edgeY = spineY - bladeDepth;

    let yStart = Math.floor(edgeY);
    let yEnd = Math.ceil(spineY);
    // Bridge vertical overlap with previous column so steep curved tip stays face-connected (never diagonal-only!)
    if (prevYStart !== null && yEnd < prevYStart) {
      yEnd = prevYStart;
    }
    if (prevYEnd !== null && yStart > prevYEnd) {
      yStart = prevYEnd;
    }
    prevYStart = yStart;
    prevYEnd = yEnd;

    for (let y = yStart; y <= yEnd; y += 1) {
      // Normalized position across blade width: 0 = razor lower edge, 1 = thick dorsal spine
      const frac = Math.max(0, Math.min(1, (y - edgeY) / Math.max(0.8, spineY - edgeY)));

      // Taper thickness from 3 voxels at the dorsal spine down to 1 voxel at the cutting edge
      const halfThick = frac >= 0.72 ? 1 : 0;

      for (let dz = -halfThick; dz <= halfThick; dz += 1) {
        const gz = cz + dz;

        if (frac >= 0.84) {
          // Dark emerald-chitin reinforced dorsal ridge
          const col = dz === 0 ? pal.chitinHighlight(x, y, gz) : pal.chitinMain(x, y, gz);
          g.set(x, y, gz, col, 'chitin_shell');
        } else if (frac <= 0.18 || x >= 47) {
          // Razor-sharp inner cutting edge & needle tip with subtle emerald mist-glow
          const col = (x >= 47 || frac <= 0.10) ? pal.edgeGlowBright(x, y, gz) : pal.edgeGlowSoft(x, y, gz);
          g.set(x, y, gz, col, 'emissive_glow');
        } else {
          // Translucent emerald-jade willow-leaf blade body
          const isMidVein = Math.abs(frac - 0.55) <= 0.08 && dz === 0;
          let col = pal.jadeMid(x, y, gz);
          if (isMidVein || frac >= 0.66) {
            col = pal.jadeDeep(x, y, gz);
          } else if (frac <= 0.36) {
            col = pal.jadeBright(x, y, gz);
          }
          g.set(x, y, gz, col, 'translucent_crystal');
        }
      }
    }

    // Carve crisp raptorial sawtooth serration notches along the concave inner edge via g.clear()
    if (x >= 20 && x <= 39 && (x % 3 === 0)) {
      const notchY = Math.floor(edgeY);
      g.clear(x, notchY, cz);
      // Re-highlight the tooth tip immediately behind the carved serration notch
      if (notchY + 1 <= yEnd) {
        g.set(x, notchY + 1, cz, pal.edgeGlowBright(x, notchY + 1, cz), 'emissive_glow');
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
    woodDark: paint('timber', 0x332015),
    woodMain: paint('timber', 0x523523),
    woodLight: paint('timber', 0x704a32),

    bronzeDark: paint('metal', 0x6b4e27),
    bronzeMain: paint('metal', 0xa8803c),
    bronzeBright: paint('metal', 0xdeb764),

    chitinDeep: paint('scale', 0x153624),
    chitinMain: paint('scale', 0x225438),
    chitinHighlight: paint('scale', 0x367852),
    jointCream: paint('plaster', 0xc7cfa8),

    jadeDeep: paint('glaze', 0x1d7850),
    jadeMid: paint('glaze', 0x32ab72),
    jadeBright: paint('glaze', 0x76e3a8),

    edgeGlowSoft: paint('glaze', 0x66f5b0),
    edgeGlowBright: paint('glaze', 0xb8ffda),
  };

  // 1. Twin-footed dark walnut blade stand & forged-bronze U-clasps
  buildWalnutBladeRackAndBronzeClasps(g, pal);

  // 2. Severed deep-emerald chitinous mantis forelimb joint & dorsal spurs
  buildChitinForelimbJoint(g, pal);

  // 3. Sweeping willow-leaf translucent jade mantis scythe blade & serrated luminous edge
  buildTranslucentJadeScytheBlade(g, pal);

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
  min: Object.freeze({ x: -0.3225, y: 0, z: -0.0975 }),
  max: Object.freeze({ x: 0.3225, y: 0.45, z: 0.0975 }),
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
    tag: 'prop_relic_jade_blade',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '拟态螳翠镰刃',
  nameEn: 'Mimic Mantis Translucent Jade Scythe',
  lore: '双足胡桃木刀架以锻铜卡扣稳托雾林拟态螳前肢最外节翠绿镰刃，深绿几丁质关节衔接柳叶形半透明翠玉刃身，内缘雕有密致锯齿并泛出细微翠色刃光。',
  category: 'relic',
  domain: 'mh_ecosystem_mid_tier_beasts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'monster_part', 'mantis', 'jade_blade', 'scythe', 'chitin']),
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
    sharedMaterialKeys: Object.freeze(['chitin_shell', 'metallic_forged', 'timber_walnut', 'translucent_crystal', 'emissive_glow']),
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
