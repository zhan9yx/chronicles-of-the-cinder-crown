/**
 * @file src/content/packs/relics_artifacts/p5r_cracked_mithril_appraiser_loupe.js
 * Session 5 Phase 5 - Wave P5F33 (Cracked Elder-Guildmaster Veinsilver Appraiser Loupe).
 *
 * Implements the V3.2 Mastercraft relic
 * `c5_rel_cracked_mithril_appraiser_loupe`
 * (`pack_c2_relics_artifacts_curios`):
 * - Two-tier stepped molded walnut display plinth grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1, topped with a quilted indigo-violet velvet
 *   cradle (`cloth_velvet`) and fronted with a riveted veinsilver guildmaster
 *   memorial plaque (`metallic_forged`).
 * - Upright turned walnut-and-mithril handle with a pierced pommel eye
 *   (`g.clear()`) supporting a three-tier stepped octagonal veinsilver loupe
 *   bezel carved with recessed graduation notches (`g.clear()`) and a hinged
 *   openwork folding secondary magnifier arm (`metallic_forged`).
 * - Clear pale-cyan main and auxiliary appraisal crystal lenses
 *   (`translucent_crystal`) bisected by an unmistakable glowing diagonal arcane
 *   fracture line revealing true-sight mana (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_rel_cracked_mithril_appraiser_loupe';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 58;
const GRID_D = 34;
const CX = 29;
const LX = CX - 4;
const LY = 36;
const CZ = 17;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '碎裂老会长秘银鉴定单镜',
  nameEn: 'Cracked Elder-Guildmaster Veinsilver Appraiser Loupe',
  category: 'relic',
  subCategory: 'guildmaster_veinsilver_loupe',
  voxelSizeMeters: VOXEL_SIZE,
  artifact: Object.freeze({
    provenance: 'elder_guildmaster_heirloom',
    ability: 'true_sight_mana_appraisal',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['loupe', 'mithril', 'veinsilver', 'lens', 'appraiser', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.44, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.44, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'peer_through_loupe',
      kind: 'inspect',
      offset: Object.freeze([0, 0.28, 0.22]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'secondary_magnifier_arm',
    mode: 'actuator',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.85,
    speed: 0.45,
    pivot: Object.freeze([(LX + 15 - CX) * VS, LY * VS, 0]),
  }),
]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the two-tier stepped molded walnut display pedestal grounded
 * strictly flush at gy = 0..5 across both LOD0 and LOD1, riveted veinsilver
 * plaque, quilted indigo-violet velvet cradle (`cloth_velvet`), and twin
 * mithril display forks supporting the loupe upright.
 */
function buildWalnutStandAndVelvet(g, pal) {
  const tiers = [
    { y0: 0, y1: 2, rx: 22, rz: 11 },
    { y0: 3, y1: 5, rx: 19, rz: 9 },
  ];
  for (const tier of tiers) {
    for (let y = tier.y0; y <= tier.y1; y++) {
      for (let dx = -tier.rx; dx <= tier.rx; dx++) {
        for (let dz = -tier.rz; dz <= tier.rz; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > tier.rx + tier.rz - 2) continue;
          const x = CX + dx;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;

          const grain = ((x * 13 + z * 29) >>> 0) % 17;
          const isRim = Math.abs(dx) === tier.rx || Math.abs(dz) === tier.rz;
          let col = pal.walnutMid;
          if (y === 0) col = pal.walnutDark;
          else if (isRim && y === tier.y1) col = pal.walnutLight;
          else col = grain <= 4 ? pal.walnutDark : (grain >= 14 ? pal.walnutLight : pal.walnutMid);
          g.set(x, y, z, col, 'wood_walnut');
        }
      }
    }
  }

  // Riveted veinsilver guildmaster memorial plaque inlaid on the front walnut tier
  for (let dx = -7; dx <= 7; dx++) {
    for (let y = 3; y <= 4; y++) {
      const x = CX + dx;
      const z = CZ + 9;
      if (!inBounds(x, y, z)) continue;
      const isRivet = Math.abs(dx) === 6;
      g.set(
        x,
        y,
        z,
        isRivet ? pal.mithrilBright : (y === 4 ? pal.mithrilMid : pal.mithrilDark),
        'metallic_forged',
      );
    }
  }

  // Quilted deep indigo-violet velvet mirror cradle cushion (gy = 6..8)
  for (let dx = -16; dx <= 16; dx++) {
    for (let dz = -7; dz <= 7; dz++) {
      const d = Math.hypot(dx / 16.5, dz / 7.5);
      if (d > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const topY = d < 0.78 ? 8 : 7;
      for (let y = 6; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;
        const isTuft = y === topY && ((Math.abs(dx + dz) % 5 === 0) || (Math.abs(dx - dz) % 5 === 0));
        const col = isTuft
          ? pal.velvetDark
          : (y === 8 ? pal.velvetViolet : pal.velvetIndigo);
        g.set(x, y, z, col, 'cloth_velvet');
      }
    }
  }

  // Sculpted veinsilver stand collar & twin cradle prongs rising from the velvet bed (gy = 8..13)
  for (let y = 8; y <= 13; y++) {
    const r = y <= 9 ? 4.2 : 2.8;
    const lim = Math.ceil(r);
    for (let ox = -lim; ox <= lim; ox++) {
      for (let oz = -lim; oz <= lim; oz++) {
        if (Math.hypot(ox, oz) > r) continue;
        const x = LX + ox;
        const z = CZ + oz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 13 || Math.hypot(ox, oz) > r - 1.0 ? pal.mithrilBright : pal.mithrilDark, 'metallic_forged');
      }
    }
  }
}

/**
 * 2. Builds the upright turned walnut-and-veinsilver loupe handle, three-tier
 * stepped octagonal mithril bezel with `g.clear()` graduation notches, and the
 * pale-cyan appraisal crystal lens (`translucent_crystal`) crossed by a glowing
 * diagonal arcane fracture (`emissive_glow`).
 */
function buildOctagonalMithrilLoupe(g, pal) {
  // A. Turned walnut grip handle wrapped with mithril ferrule rings (gy = 11..21)
  for (let y = 11; y <= 21; y++) {
    const isRing = y === 12 || y === 16 || y === 20 || y === 21;
    const r = isRing ? 2.45 : 2.05;
    for (let ox = -3; ox <= 3; ox++) {
      for (let oz = -3; oz <= 3; oz++) {
        if (Math.hypot(ox, oz) > r) continue;
        const x = LX + ox;
        const z = CZ + oz;
        if (!inBounds(x, y, z)) continue;
        if (isRing) {
          g.set(x, y, z, oz > 0 ? pal.mithrilBright : pal.mithrilMid, 'metallic_forged');
        } else {
          g.set(x, y, z, oz > 0 ? pal.walnutLight : pal.walnutDark, 'wood_walnut');
        }
      }
    }
  }

  // B. Three-tier stepped octagonal mithril bezel (centered at LX, LY = 36, CZ)
  const rOut = 15;
  const cutOut = 21;
  const rIn = 10;
  const cutIn = 14;

  for (let dx = -rOut; dx <= rOut; dx++) {
    for (let dy = -rOut; dy <= rOut; dy++) {
      const mAbs = Math.max(Math.abs(dx), Math.abs(dy));
      const sAbs = Math.abs(dx) + Math.abs(dy);
      if (mAbs > rOut || sAbs > cutOut) continue;

      const x = LX + dx;
      const y = LY + dy;
      const inLensBore = mAbs <= rIn && sAbs <= cutIn;

      // Clear optical bore first before seating the crystal lens
      if (inLensBore) {
        for (let dz = -3; dz <= 3; dz++) {
          if (inBounds(x, y, CZ + dz)) g.clear(x, y, CZ + dz);
        }
        continue;
      }

      // Stepped depth profile: thicker inner optical housing, beveled outer octagon
      const isInnerStep = mAbs <= rIn + 2 && sAbs <= cutIn + 3;
      const isOuterRim = mAbs >= rOut - 1 || sAbs >= cutOut - 1;
      const zHalf = isInnerStep ? 3 : 2;

      for (let dz = -zHalf; dz <= zHalf; dz++) {
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Recessed graduation notches carved cleanly on the front face via g.clear()
        const isNotch =
          dz === zHalf &&
          !isOuterRim &&
          ((Math.abs(dx) + Math.abs(dy)) % 4 === 0) &&
          (Math.abs(dx) >= 4 || Math.abs(dy) >= 4);
        if (isNotch) {
          g.clear(x, y, z);
          continue;
        }

        // Subtle luminous calibration pips at the 4 cardinal points on the bezel
        const isCardinalPip =
          dz === zHalf &&
          ((dx === 0 && Math.abs(dy) === 12) || (dy === 0 && Math.abs(dx) === 12));
        if (isCardinalPip) {
          g.set(x, y, z, pal.crackCore, 'emissive_glow');
          continue;
        }

        let col = pal.mithrilMid;
        if (dz === zHalf && isOuterRim) col = pal.mithrilBright;
        else if (dz === -zHalf || (isInnerStep && Math.abs(dz) === 3)) col = pal.mithrilDark;
        else if (isInnerStep) col = pal.mithrilBlue;
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // C. Main Appraisal Crystal Lens (`translucent_crystal`) with Diagonal Arcane Fracture (`emissive_glow`)
  for (let dx = -rIn; dx <= rIn; dx++) {
    for (let dy = -rIn; dy <= rIn; dy++) {
      const mAbs = Math.max(Math.abs(dx), Math.abs(dy));
      const sAbs = Math.abs(dx) + Math.abs(dy);
      if (mAbs > rIn || sAbs > cutIn) continue;

      const x = LX + dx;
      const y = LY + dy;
      const r = Math.hypot(dx, dy);
      const thick = r < 7.2 ? 1 : 0; // Convex optical lens thickest in the center

      // Jagged diagonal crack running from upper-left (-9, +8) to lower-right (+9, -8)
      const kink = dx > 1 ? 1.2 : (dx < -3 ? -0.9 : 0);
      const crackDist = Math.abs((dx + dy * 0.92) + kink);
      const isMainCrack = crackDist < 0.72;
      // Fine secondary hairline branch splitting off the center of the crack
      const isBranchCrack = dx >= 0 && dx <= 6 && Math.abs(dy - (dx * 0.45 - 1.0)) < 0.55;

      for (let dz = -thick; dz <= thick; dz++) {
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (isMainCrack || isBranchCrack) {
          const isHotCenter = isMainCrack && r < 5.5;
          g.set(x, y, z, isHotCenter ? pal.crackCore : pal.crackViolet, 'emissive_glow');
        } else {
          // Clear pale-ice crystal glass with subtle specular optical highlight
          const isGlint = dz === thick && (dx - dy >= 6 && dx - dy <= 9);
          const col = isGlint
            ? pal.lensHighlight
            : (r > 7.8 ? pal.lensEdge : pal.lensClear);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * 3. Builds the hinged openwork folding secondary magnifier arm bolted to the
 * right side of the main octagonal bezel (`metallic_forged`, arm slot & lens
 * bore carved via `g.clear()`) with a smaller clear auxiliary crystal lens.
 */
function buildFoldingSecondaryLensArm(g, pal) {
  const hingeX = LX + 15;
  const hingeY = LY;

  // Knurled mithril hinge knuckle & graduation collar at (hingeX, hingeY, CZ)
  for (let ox = -1; ox <= 2; ox++) {
    for (let oy = -3; oy <= 3; oy++) {
      for (let oz = -2; oz <= 2; oz++) {
        if (Math.abs(oy) === 3 && Math.abs(oz) === 2) continue;
        const x = hingeX + ox;
        const y = hingeY + oy;
        const z = CZ + oz;
        if (!inBounds(x, y, z)) continue;
        const col = oz >= 1 || oy === 3 ? pal.mithrilBright : (oy === -3 ? pal.mithrilDark : pal.mithrilMid);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Openwork double-rail folding arm extending right-upward from hinge to secondary bezel
  const sx = hingeX + 10;
  const sy = hingeY + 5;
  for (let step = 2; step <= 8; step++) {
    const t = (step - 2) / 6.0;
    const x = hingeX + step;
    const yMid = Math.round(hingeY + t * 5.0);
    for (let oy = -2; oy <= 2; oy++) {
      for (let oz = -1; oz <= 1; oz++) {
        const y = yMid + oy;
        const z = CZ + oz;
        if (!inBounds(x, y, z)) continue;
        // Carve crisp openwork slot down the center of the folding arm via g.clear()
        if (oy === 0 && step >= 3 && step <= 7) {
          g.clear(x, y, z);
          continue;
        }
        g.set(x, y, z, oz === 1 ? pal.mithrilBright : pal.mithrilMid, 'metallic_forged');
      }
    }
  }

  // Smaller octagonal auxiliary magnifier bezel (R_out = 6, R_in = 4) + clear crystal lens
  for (let dx = -6; dx <= 6; dx++) {
    for (let dy = -6; dy <= 6; dy++) {
      const mAbs = Math.max(Math.abs(dx), Math.abs(dy));
      const sAbs = Math.abs(dx) + Math.abs(dy);
      if (mAbs > 6 || sAbs > 9) continue;

      const x = sx + dx;
      const y = sy + dy;
      const inBore = mAbs <= 4 && sAbs <= 6;

      if (inBore) {
        for (let dz = -2; dz <= 2; dz++) {
          if (inBounds(x, y, CZ + dz)) g.clear(x, y, CZ + dz);
        }
        // Auxiliary clear crystal lens seated at dz = 0
        if (inBounds(x, y, CZ)) {
          const col = (dx - dy >= 2) ? pal.lensHighlight : pal.lensClear;
          g.set(x, y, CZ, col, 'translucent_crystal');
        }
        continue;
      }

      for (let dz = -1; dz <= 1; dz++) {
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, dz === 1 ? pal.mithrilBright : pal.mithrilBlue, 'metallic_forged');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) =>
    rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Stepped molded walnut stand & turned handle (wood_walnut)
    walnutDark: paint('timber', 0x2b1a10),
    walnutMid: paint('timber', 0x4f301e),
    walnutLight: paint('timber', 0x784c30),
    // Quilted indigo-violet velvet mirror cradle (cloth_velvet)
    velvetDark: paint('silk', 0x1d1236),
    velvetIndigo: paint('silk', 0x352264),
    velvetViolet: paint('silk', 0x563994),
    // Octagonal veinsilver/mithril bezel, folding arm & plaque (metallic_forged)
    mithrilDark: paint('metal', 0x526074),
    mithrilMid: paint('metal', 0x92a6be),
    mithrilBlue: paint('metal', 0x7c96b8),
    mithrilBright: paint('metal', 0xd8e8f8),
    // Main & auxiliary appraisal crystal lenses (translucent_crystal)
    lensEdge: paint('glaze', 0x8cc2dc),
    lensClear: paint('glaze', 0xc8eaf8),
    lensHighlight: paint('glaze', 0xf0fbff),
    // Diagonal arcane fracture & true-sight calibration pips (emissive_glow)
    crackViolet: paint('glaze', 0x8454ff),
    crackCore: paint('glaze', 0xb8f6ff),
  };

  // 1. Stepped molded walnut pedestal, veinsilver plaque & indigo-violet velvet cradle
  buildWalnutStandAndVelvet(g, pal);

  // 2. Upright turned handle, stepped octagonal mithril bezel & cracked crystal lens
  buildOctagonalMithrilLoupe(g, pal);

  // 3. Hinged openwork folding secondary magnifier arm & auxiliary crystal lens
  buildFoldingSecondaryLensArm(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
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
  min: Object.freeze({ x: -0.22, y: 0, z: -0.1 }),
  max: Object.freeze({ x: 0.22, y: 0.44, z: 0.1 }),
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
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '碎裂老会长秘银鉴定单镜',
  nameEn: 'Cracked Elder-Guildmaster Veinsilver Appraiser Loupe',
  lore: '支立于阶梯胡桃木线脚与靛紫天鹅绒镜座上的前代公会老会长遗物：八角阶梯秘银镜圈侧面带可折叠副倍镜臂与刻度凹槽，主水晶镜片虽留有一道斜向裂纹，仍能映出伪装魔素真容。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'loupe', 'mithril', 'veinsilver', 'lens', 'appraiser']),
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
    sharedMaterialKeys: Object.freeze([
      'wood_walnut', 'cloth_velvet',
      'metallic_forged',
      'translucent_crystal',
      'emissive_glow',
    ]),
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
