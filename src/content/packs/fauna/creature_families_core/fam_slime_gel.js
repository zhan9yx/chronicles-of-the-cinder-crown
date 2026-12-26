/**
 * @file src/content/packs/fauna/creature_families_core/fam_slime_gel.js
 * Session 5 Priority 1 Creature Family Modeling - Mire Translucent Gel Slime (`slime`, 6 of 6 looks).
 *
 * Implements `cfam_slime_mire_gel` (`ArticulatedCreatureSculptBase`, `v3_mastercraft`)
 * combining Skill 13 multi-channel runtime materials (`translucent_gel`, `emissive_rune`, `opaque_voxel`)
 * with `VoxelV3RigKernel` (`slime_elemental` -> `floating_ethereal` locomotor) across:
 *   - 3 growth ranks: `small`, `mature`, `massive`
 *   - 2 colony morphologies: `base` (cohesive single-dome gel), `double_lobe` (bilobed fission body)
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amorphous_slime_elemental",
  archetype: "amorphous_slime",
  intelligenceTier: "Instinct",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3b2c24",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#7ef0a8",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "torso",
    "bounds": {
      "min": [
        -0.09,
        0.24,
        0.12
      ],
      "max": [
        -0.045,
        0.285,
        0.165
      ]
    },
    "center": [
      -0.0675,
      0.2625,
      0.1425
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "Round",
    "irisHex": "#7ef0a8",
    "eyelidHex": "#3b2c24",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "torso",
    "bounds": {
      "min": [
        0.06,
        0.24,
        0.12
      ],
      "max": [
        0.105,
        0.285,
        0.165
      ]
    },
    "center": [
      0.0825,
      0.2625,
      0.1425
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "Round",
    "irisHex": "#7ef0a8",
    "eyelidHex": "#3b2c24",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---


const ASSET_ID = 'cfam_slime_mire_gel';
const ASSET_NAME_ZH = '沼泽凝胶史莱姆';
const ASSET_NAME_EN = 'Mire Translucent Gel Slime';
const ASSET_LORE_ZH =
  '栖息于湿洼与岩洞的半透明胶体魔物，外膜包裹悬浮魔力内核与气泡，雨季常成群聚集吸附矿屑杂物，受击向后回弹，畏惧干旱暴晒并具双叶分裂形态。';
const VOXEL_SIZE_M = 0.015;

const MAT_GEL = 'glass';
const MAT_CORE = 'emissive_rune';
const MAT_DETAIL = 'ashlar';

const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  idle: 'perch',
  strideHz: 0.74,
  sway: 0.068,
  lateral: 0.024,
  counter: 0.046,
  tailLag: 0.52,
  crestLag: 0.24,
  breathHz: 0.56,
  breath: 0.012,
  curiosity: 0.10,
  windup: 0.38,
  strike: 0.19,
  recovery: 0.46,
});

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_charge',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'slime',
  ranks: Object.freeze(['small', 'mature', 'massive']),
  forms: Object.freeze(['base', 'double_lobe']),
});

const DEFAULT_LOOK = Object.freeze({
  familyId: 'slime',
  rank: 'mature',
  specialty: null,
  form: 'base',
  regional: null,
});

export const HIGH_TIER_VARIANTS = Object.freeze([
  Object.freeze({
    key: 'acid_mire',
    labelZh: '酸沼腐蚀史莱姆',
    labelEn: 'Acid Mire Slime',
    look: Object.freeze({ familyId: 'slime', rank: 'mature', specialty: 'acid_mire', form: 'base', regional: null }),
  }),
  Object.freeze({
    key: 'magma_core',
    labelZh: '熔岩核心史莱姆',
    labelEn: 'Magma Core Slime',
    look: Object.freeze({ familyId: 'slime', rank: 'mature', specialty: 'magma_core', form: 'base', regional: null }),
  }),
  Object.freeze({
    key: 'crystal_spire',
    labelZh: '晶簇尖塔史莱姆',
    labelEn: 'Crystal-Spire Slime',
    look: Object.freeze({ familyId: 'slime', rank: 'mature', specialty: 'crystal_spire', form: 'base', regional: null }),
  }),
  Object.freeze({
    key: 'split_gel_brood',
    labelZh: '双核分裂母体史莱姆',
    labelEn: 'Split-Gel Brood',
    look: Object.freeze({ familyId: 'slime', rank: 'massive', specialty: 'split_gel_brood', form: 'double_lobe', regional: null }),
  }),
]);

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'small_base',
    labelZh: '幼生沼泽凝胶体',
    look: Object.freeze({ familyId: 'slime', rank: 'small', specialty: null, form: 'base', regional: null }),
  }),
  Object.freeze({
    key: 'small_double_lobe',
    labelZh: '幼生双叶分裂凝胶体',
    look: Object.freeze({ familyId: 'slime', rank: 'small', specialty: null, form: 'double_lobe', regional: null }),
  }),
  Object.freeze({
    key: 'mature_base',
    labelZh: '成熟沼泽凝胶史莱姆',
    look: DEFAULT_LOOK,
  }),
  Object.freeze({
    key: 'mature_double_lobe',
    labelZh: '成熟双叶分裂史莱姆',
    look: Object.freeze({ familyId: 'slime', rank: 'mature', specialty: null, form: 'double_lobe', regional: null }),
  }),
  Object.freeze({
    key: 'massive_base',
    labelZh: '巨型泥沼聚落母体',
    look: Object.freeze({ familyId: 'slime', rank: 'massive', specialty: null, form: 'base', regional: null }),
  }),
  Object.freeze({
    key: 'massive_double_lobe',
    labelZh: '巨型双核分裂母体',
    look: Object.freeze({ familyId: 'slime', rank: 'massive', specialty: null, form: 'double_lobe', regional: null }),
  }),
  ...HIGH_TIER_VARIANTS,
]);

// Layered mire-bog aqua, marsh-emerald, lagoon-teal, and pale seafoam gel surface painters (>= 18 tones)
const gelBogBase = paint('glaze', 0x165e63);
const gelMarshDeep = paint('glaze', 0x1d7574);
const gelMireEmerald = paint('glaze', 0x24917f);
const gelLagoonTeal = paint('glaze', 0x2cad96);
const gelJadeMid = paint('glaze', 0x3bc4a8);
const gelCeladonUpper = paint('glaze', 0x57d7ba);
const gelSeafoamCrown = paint('glaze', 0x7ee8ce);
const gelMintCrest = paint('glaze', 0xa6f5df);

// Emissive arcane nucleus tones (`emissive_rune`)
const CORE_OUTER_LIME = 0x6ce874;
const CORE_MID_AMBER = 0xd6f56c;
const CORE_HOT_GOLD = 0xffcf5c;
const CORE_HEART_CREAM = 0xfff7c2;

// Suspended eye, swamp-gas bubble, and adsorbed mineral fleck tones (`opaque_voxel`)
const EYE_BOG_OBSIDIAN = 0x12262e;
const EYE_DEEP_SLATE = 0x1d3b42;
const EYE_AMBER_RIM = 0xd99b38;
const EYE_HIGHLIGHT = 0xfaf7e6;

const BUBBLE_AQUA_PALE = 0xc9fff3;
const BUBBLE_MINT_FOAM = 0x9ef0e2;
const BUBBLE_FROST_WHITE = 0xeafffa;
const MINERAL_PYRITE_OCHRE = 0xb88444;
const MINERAL_BOG_IRON = 0x4b5960;
const MINERAL_QUARTZ_SILT = 0xd4e2da;

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  const rank = CREATURE_FAMILY.ranks.includes(rawLook.rank) ? rawLook.rank : 'mature';
  const form = rawLook.form === 'double_lobe' ? 'double_lobe' : 'base';
  return {
    familyId: 'slime',
    rank,
    specialty: null,
    form,
    regional: null,
  };
}

function getMorphSpec(look) {
  const doubleLobe = look.form === 'double_lobe';
  if (look.rank === 'small') {
    return {
      rank: 'small',
      doubleLobe,
      rxBase: doubleLobe ? 13.6 : 14.2,
      rzBase: 13.8,
      domeH: 26,
      lobeSep: doubleLobe ? 4.4 : 0,
      coreR: 3.7,
      coreY: 10,
      armX: doubleLobe ? 11 : 10,
      armY: 6,
      armZ: 2,
      armReachX: doubleLobe ? 17 : 16,
      tailY: 5,
      tailZ: -9,
      tailReachZ: -16,
      eyeX: doubleLobe ? 5 : 4,
      eyeY: 13,
      eyeZ: 7,
      hasCrestRipples: false,
    };
  }
  if (look.rank === 'massive') {
    return {
      rank: 'massive',
      doubleLobe,
      rxBase: doubleLobe ? 19.8 : 20.6,
      rzBase: 19.6,
      domeH: 38,
      lobeSep: doubleLobe ? 6.4 : 0,
      coreR: 5.3,
      coreY: 15,
      armX: doubleLobe ? 16 : 15,
      armY: 9,
      armZ: 2,
      armReachX: doubleLobe ? 24 : 23,
      tailY: 7,
      tailZ: -14,
      tailReachZ: -24,
      eyeX: doubleLobe ? 7 : 6,
      eyeY: 20,
      eyeZ: 10,
      hasCrestRipples: true,
    };
  }
  return {
    rank: 'mature',
    doubleLobe,
    rxBase: doubleLobe ? 16.8 : 17.5,
    rzBase: 17.8,
    domeH: 34,
    lobeSep: doubleLobe ? 5.4 : 0,
    coreR: 4.5,
    coreY: 13,
    armX: doubleLobe ? 14 : 13,
    armY: 8,
    armZ: 2,
    armReachX: doubleLobe ? 20 : 19,
    tailY: 6,
    tailZ: -12,
    tailReachZ: -21,
    eyeX: doubleLobe ? 6 : 5,
    eyeY: 17,
    eyeZ: 9,
    hasCrestRipples: false,
  };
}

function sampleGelShade(bx, by, bz, domeH, rxBase, doubleLobe) {
  const hNorm = by / Math.max(1, domeH - 1);
  const radial = Math.hypot(bx, bz) / Math.max(1, rxBase);
  const ripple = Math.sin(bx * 0.28 + bz * 0.24 + by * 0.35);
  if (by <= 1) return gelBogBase(bx, by, bz);
  if (by <= 4 || (hNorm < 0.20 && radial > 0.82)) return gelMarshDeep(bx, by, bz);
  if (doubleLobe && Math.abs(bx) <= 2 && hNorm > 0.36) {
    return hNorm > 0.70 ? gelLagoonTeal(bx, by, bz) : gelMireEmerald(bx, by, bz);
  }
  if (hNorm < 0.34) return ripple > 0.35 ? gelLagoonTeal(bx, by, bz) : gelMireEmerald(bx, by, bz);
  if (hNorm < 0.54) return ripple > 0.25 ? gelJadeMid(bx, by, bz) : gelLagoonTeal(bx, by, bz);
  if (hNorm < 0.74) return ripple > 0.20 ? gelCeladonUpper(bx, by, bz) : gelJadeMid(bx, by, bz);
  if (hNorm < 0.90) return ripple > 0.15 ? gelSeafoamCrown(bx, by, bz) : gelCeladonUpper(bx, by, bz);
  return gelMintCrest(bx, by, bz);
}

/**
 * Verify that local cell `(gx, gy, gz)` is completely enclosed by at least `margin` cells
 * of non-empty voxels on every side so inner inclusions never pierce the translucent membrane.
 */
function hasEnclosedGelMargin(g, gx, gy, gz, margin) {
  if (gy < 4) return false;
  for (let dy = -margin; dy <= margin; dy += 1) {
    for (let dz = -margin; dz <= margin; dz += 1) {
      for (let dx = -margin; dx <= margin; dx += 1) {
        if (g.get(gx + dx, gy + dy, gz + dz) === 0) return false;
      }
    }
  }
  return true;
}

/**
 * Even-origin bone registration helper so bind-space `(2k)` coordinates align 1:1
 * with `downsample(2)` supercells at LOD1 without half-cell drift across joints.
 */
function addAlignedBone(r, name, parent, origin, minCorner, maxCorner, fn) {
  const x0 = Math.floor(minCorner[0] / 2) * 2;
  const y0 = Math.floor(minCorner[1] / 2) * 2;
  const z0 = Math.floor(minCorner[2] / 2) * 2;
  const x1 = Math.ceil(maxCorner[0] / 2) * 2;
  const y1 = Math.ceil(maxCorner[1] / 2) * 2;
  const z1 = Math.ceil(maxCorner[2] / 2) * 2;
  const dims = [x1 - x0 + 2, y1 - y0 + 2, z1 - z0 + 2];
  const anchor = [origin[0] - x0, origin[1] - y0, origin[2] - z0];

  r.bone(name, parent, origin, dims, anchor, (g) => {
    const put = (bx, by, bz, color, mat = MAT_GEL) => {
      g.set(bx - x0, by - y0, bz - z0, color, mat);
    };
    const fillEllipsoid = (cx, cy, cz, rx, ry, rz, colorFn, mat = MAT_GEL, minBy = 0) => {
      const ix0 = Math.floor(cx - rx);
      const ix1 = Math.ceil(cx + rx);
      const iy0 = Math.max(minBy, Math.floor(cy - ry));
      const iy1 = Math.ceil(cy + ry);
      const iz0 = Math.floor(cz - rz);
      const iz1 = Math.ceil(cz + rz);
      for (let by = iy0; by <= iy1; by += 1) {
        const dy = (by - cy) / ry;
        for (let bz = iz0; bz <= iz1; bz += 1) {
          const dz = (bz - cz) / rz;
          for (let bx = ix0; bx <= ix1; bx += 1) {
            const dx = (bx - cx) / rx;
            if (dx * dx + dy * dy + dz * dz <= 1.0) {
              const col = typeof colorFn === 'function' ? colorFn(bx, by, bz, dx, dy, dz) : colorFn;
              g.set(bx - x0, by - y0, bz - z0, col, mat);
            }
          }
        }
      }
    };
    fn({ g, x0, y0, z0, put, fillEllipsoid });
    g.pruneFloatingVoxels();
  });
}

function sculptTorsoBone(r, spec) {
  const {
    rxBase,
    rzBase,
    domeH,
    doubleLobe,
    lobeSep,
    coreR,
    coreY,
    armX,
    armY,
    armZ,
    tailY,
    tailZ,
    eyeX,
    eyeY,
    eyeZ,
    hasCrestRipples,
  } = spec;

  const boundX = Math.ceil(rxBase + lobeSep + 4);
  const boundZ = Math.ceil(rzBase + 4);

  addAlignedBone(
    r,
    'torso',
    'root',
    [0, 0, 0],
    [-boundX, 0, -boundZ],
    [boundX, domeH + 4, boundZ],
    ({ g, x0, y0, z0, put, fillEllipsoid }) => {
      // 1. Sculpt flat-bottomed (`by = 0`) continuous translucent mire gel dome or bilobed fission body
      for (let by = 0; by < domeH; by += 1) {
        const t = by / Math.max(1, domeH - 1);
        // Teardrop dome profile: wide grounded meniscus base, fullest lower belly at t ~ 0.18, smooth crown dome
        const profile =
          t < 0.18
            ? 0.94 + 0.06 * Math.sin((t / 0.18) * (Math.PI * 0.5))
            : Math.sqrt(Math.max(0, 1 - ((t - 0.18) / 0.835) ** 2)) * (1 - 0.08 * t);
        if (profile <= 0.04) continue;

        const sliceRx = rxBase * profile;
        const sliceRz = rzBase * profile;
        // Subtle forward lean on upper crown for attentive organic posture
        const zLean = 1.1 * t * t;

        if (!doubleLobe) {
          const maxIx = Math.ceil(sliceRx + 1);
          const maxIz = Math.ceil(sliceRz + 2);
          for (let bz = -maxIz; bz <= maxIz; bz += 1) {
            for (let bx = -maxIx; bx <= maxIx; bx += 1) {
              const u = bx / Math.max(0.5, sliceRx);
              const v = (bz - zLean) / Math.max(0.5, sliceRz);
              // Gentle organic 4-fold mire membrane undulation near lower skirt
              const skirtWave = 1 + 0.035 * (1 - t) * Math.cos(Math.atan2(bz, bx) * 4);
              if (u * u + v * v <= skirtWave * skirtWave) {
                put(bx, by, bz, sampleGelShade(bx, by, bz, domeH, rxBase, false), MAT_GEL);
              }
            }
          }
        } else {
          // Bilobed fission body: twin left-right gel hemispheres joined by a lower-mid waist with deep top saddle furrow
          const lobeRx = sliceRx * 0.72;
          const lobeRz = sliceRz * 0.95;
          const sep = lobeSep * (0.68 + 0.44 * t);
          const bridgeTopRatio = 0.74;
          const maxIx = Math.ceil(sep + lobeRx + 2);
          const maxIz = Math.ceil(lobeRz + 2);

          for (let bz = -maxIz; bz <= maxIz; bz += 1) {
            for (let bx = -maxIx; bx <= maxIx; bx += 1) {
              const v = (bz - zLean) / Math.max(0.5, lobeRz);
              const uL = (bx + sep) / Math.max(0.5, lobeRx);
              const uR = (bx - sep) / Math.max(0.5, lobeRx);
              const inLobe = uL * uL + v * v <= 1.0 || uR * uR + v * v <= 1.0;

              // Central connecting waist with front/rear vertical cleavage pinch & deep top sagittal furrow
              let inBridge = false;
              if (t < bridgeTopRatio && Math.abs(bx) <= sep + 1) {
                const bridgeProfile = Math.sqrt(Math.max(0, 1 - (t / bridgeTopRatio) ** 2));
                const pinchZ = lobeRz * (0.76 - 0.14 * t) * bridgeProfile;
                if (pinchZ > 1.5 && Math.abs(bz - zLean * 0.5) <= pinchZ) {
                  inBridge = true;
                }
              }

              if (inLobe || inBridge) {
                put(bx, by, bz, sampleGelShade(bx, by, bz, domeH, rxBase, true), MAT_GEL);
              }
            }
          }
        }
      }

      // Massive elder colony slime: sculpted dorsal gel crest ripples & raised bog-crown ridges
      if (hasCrestRipples) {
        const ridgeOffsets = doubleLobe ? [-Math.round(lobeSep * 0.95), Math.round(lobeSep * 0.95)] : [-4, 0, 4];
        for (const cx of ridgeOffsets) {
          const lift = cx === 0 ? 1 : 0;
          const localPts = [
            [cx - x0, domeH - 5 + lift - y0, -7 - z0],
            [cx - x0, domeH - 2 + lift - y0, -2 - z0],
            [cx - x0, domeH - 1 + lift - y0, 2 - z0],
            [cx - x0, domeH - 4 + lift - y0, 7 - z0],
          ];
          strand(g, localPts, gelMintCrest, 2, MAT_GEL);
        }
      }

      // Reinforce internal joint bolsters inside torso at arm_L, arm_R, and tail_0 pivots
      for (const s of [-1, 1]) {
        fillEllipsoid(
          s * armX,
          armY,
          armZ,
          4.8,
          4.6,
          4.8,
          (bx, by, bz) => sampleGelShade(bx, by, bz, domeH, rxBase, doubleLobe),
          MAT_GEL,
          1
        );
      }
      fillEllipsoid(
        0,
        tailY,
        tailZ,
        4.8,
        4.2,
        4.8,
        (bx, by, bz) => sampleGelShade(bx, by, bz, domeH, rxBase, doubleLobe),
        MAT_GEL,
        1
      );

      // Helper writing interior cells strictly when enclosed by >= `margin` cells of outer gel
      const safePutInterior = (bx, by, bz, color, mat, margin) => {
        const gx = bx - x0;
        const gy = by - y0;
        const gz = bz - z0;
        if (hasEnclosedGelMargin(g, gx, gy, gz, margin)) {
          g.set(gx, gy, gz, color, mat);
        }
      };

      // 2. Carve suspended glowing arcane nucleus (`emissive_rune`, >= 4 cells above y=0, >= 3 cells gel margin)
      if (!doubleLobe) {
        const ir0 = Math.ceil(coreR);
        for (let dy = -ir0; dy <= ir0; dy += 1) {
          for (let dz = -ir0; dz <= ir0; dz += 1) {
            for (let dx = -ir0; dx <= ir0; dx += 1) {
              const dist = Math.hypot(dx / coreR, dy / coreR, dz / coreR);
              if (dist > 1.0) continue;
              const col =
                dist < 0.36
                  ? CORE_HEART_CREAM
                  : dist < 0.64
                    ? CORE_HOT_GOLD
                    : dist < 0.84
                      ? CORE_MID_AMBER
                      : CORE_OUTER_LIME;
              safePutInterior(dx, coreY + dy, dz, col, MAT_CORE, 3);
            }
          }
        }
      } else {
        // Stretched dividing mitotic twin-lobed nucleus connected by an arcane plasma bridge
        const dCoreX = Math.max(3, Math.round(lobeSep * 0.68));
        const subR = Math.max(2.8, coreR * 0.78);
        const ir = Math.ceil(subR);
        for (const s of [-1, 1]) {
          const ncx = s * dCoreX;
          for (let dy = -ir; dy <= ir; dy += 1) {
            for (let dz = -ir; dz <= ir; dz += 1) {
              for (let dx = -ir; dx <= ir; dx += 1) {
                const dist = Math.hypot(dx / subR, dy / subR, dz / subR);
                if (dist > 1.0) continue;
                const col =
                  dist < 0.38
                    ? CORE_HEART_CREAM
                    : dist < 0.68
                      ? CORE_HOT_GOLD
                      : dist < 0.86
                        ? CORE_MID_AMBER
                        : CORE_OUTER_LIME;
                safePutInterior(ncx + dx, coreY + dy, dz, col, MAT_CORE, 3);
              }
            }
          }
        }
        // Central mitotic bridge (2x2x2 supercell-safe thickness so it survives LOD1 downsample)
        for (let bx = -dCoreX; bx <= dCoreX; bx += 1) {
          for (let dy = -1; dy <= 1; dy += 1) {
            for (let dz = -1; dz <= 1; dz += 1) {
              const bridgeCol = Math.abs(dy) + Math.abs(dz) === 0 ? CORE_HOT_GOLD : CORE_MID_AMBER;
              safePutInterior(bx, coreY + dy, dz, bridgeCol, MAT_CORE, 3);
            }
          }
        }
      }

      // 3. Embed two expressive suspended eyes (`eye_cornea`, 3x3x3 luminous mint-iris orbs surviving LOD1 downsample)
      for (const s of [-1, 1]) {
        const ex = s * eyeX;
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            for (let dx = -1; dx <= 1; dx += 1) {
              let eyeCol = 0x7ef0a8;
              if (dx === -s && dy === 1 && dz >= 0) {
                eyeCol = EYE_HIGHLIGHT;
              } else if (dx === 0 && dy === 0 && dz >= 0) {
                eyeCol = EYE_BOG_OBSIDIAN;
              } else if (dz === -1) {
                eyeCol = EYE_DEEP_SLATE;
              }
              safePutInterior(ex + dx, eyeY + dy, eyeZ + dz, eyeCol, 'eye_cornea', 2);
            }
          }
        }
      }

      // 4. Embed 7-10 staggered suspended bubbles & adsorbed ore/mineral flecks (`opaque_voxel`, >= 2x2x2 aligned)
      const inclusions = [
        // Swamp-gas bubbles (upper & mid gel)
        [-Math.round(rxBase * 0.46), Math.round(domeH * 0.36), Math.round(rzBase * 0.24), 2, BUBBLE_AQUA_PALE],
        [Math.round(rxBase * 0.44), Math.round(domeH * 0.48), -Math.round(rzBase * 0.26), 3, BUBBLE_MINT_FOAM],
        [-Math.round(rxBase * 0.28), Math.round(domeH * 0.66), -Math.round(rzBase * 0.24), 2, BUBBLE_FROST_WHITE],
        [Math.round(rxBase * 0.26), Math.round(domeH * 0.70), Math.round(rzBase * 0.16), 2, BUBBLE_AQUA_PALE],
        [0, Math.round(domeH * 0.56), -Math.round(rzBase * 0.42), 2, BUBBLE_FROST_WHITE],
        // Adsorbed mire mineral & ore vent flecks (lower & mid-lateral gel)
        [-Math.round(rxBase * 0.48), Math.max(5, Math.round(domeH * 0.22)), -Math.round(rzBase * 0.28), 2, MINERAL_PYRITE_OCHRE],
        [Math.round(rxBase * 0.46), Math.max(5, Math.round(domeH * 0.24)), Math.round(rzBase * 0.26), 2, MINERAL_BOG_IRON],
        [Math.round(rxBase * 0.20), Math.max(5, Math.round(domeH * 0.20)), -Math.round(rzBase * 0.46), 2, MINERAL_QUARTZ_SILT],
      ];
      if (hasCrestRipples) {
        inclusions.push(
          [-Math.round(rxBase * 0.52), Math.round(domeH * 0.52), 0, 3, MINERAL_PYRITE_OCHRE],
          [Math.round(rxBase * 0.52), Math.round(domeH * 0.38), 0, 2, BUBBLE_FROST_WHITE]
        );
      }

      for (const [ixRaw, iyRaw, izRaw, size, col] of inclusions) {
        // Align 2x2x2 base corner to even bind coordinates so LOD1 downsample(2) preserves every inclusion
        const bx0 = Math.floor(ixRaw / 2) * 2;
        const by0 = Math.max(4, Math.floor(iyRaw / 2) * 2);
        const bz0 = Math.floor(izRaw / 2) * 2;
        const span = size >= 3 ? 2 : 1;
        for (let dy = 0; dy <= span; dy += 1) {
          for (let dz = 0; dz <= span; dz += 1) {
            for (let dx = 0; dx <= span; dx += 1) {
              if (span === 2 && dx === 2 && dy === 2 && dz === 2) continue;
              const gx = bx0 + dx - x0;
              const gy = by0 + dy - y0;
              const gz = bz0 + dz - z0;
              const cur = g.get(gx, gy, gz);
              // Do not overwrite the glowing arcane nucleus
              if (cur !== 0 && g.materialKeys[(cur >>> 24) - 1] === MAT_CORE) continue;
              safePutInterior(bx0 + dx, by0 + dy, bz0 + dz, col, MAT_DETAIL, 2);
            }
          }
        }
      }
    }
  );
}

function sculptLateralPseudopodBone(r, sideSign, spec) {
  const side = sideSign < 0 ? 'L' : 'R';
  const { armX, armY, armZ, armReachX, domeH, rxBase, doubleLobe, hasCrestRipples } = spec;
  const origin = [sideSign * armX, armY, armZ];
  const tipX = sideSign * armReachX;
  const xMin = Math.min(origin[0] - 6, tipX - 3);
  const xMax = Math.max(origin[0] + 6, tipX + 3);

  addAlignedBone(
    r,
    `arm_${side}`,
    'torso',
    origin,
    [xMin, 0, armZ - 9],
    [xMax, armY + 9, armZ + 11],
    ({ fillEllipsoid }) => {
      const shade = (bx, by, bz) => sampleGelShade(bx, Math.max(1, by), bz, domeH, rxBase, doubleLobe);
      // Deeply embedded 5x5x5-safe socket hub inside lower-lateral torso flank (lowest cell >= y = 1)
      fillEllipsoid(origin[0], origin[1], origin[2], 4.6, 4.4, 4.6, shade, MAT_GEL, 1);

      // Swept lateral adsorption / elastic-rebound pseudopod lobe curving outward & slightly forward
      const midX = sideSign * ((armX + armReachX) * 0.5);
      fillEllipsoid(midX, Math.max(4, armY - 1.5), armZ + 1.5, 4.4, 3.8, 4.8, shade, MAT_GEL, 1);
      fillEllipsoid(
        tipX - sideSign * 2.2,
        4.2,
        armZ + 2.8,
        hasCrestRipples ? 4.2 : 3.4,
        3.1,
        hasCrestRipples ? 4.8 : 4.2,
        shade,
        MAT_GEL,
        1
      );
    }
  );
}

function sculptTrailingSkirtBone(r, spec) {
  const { tailY, tailZ, tailReachZ, domeH, rxBase, doubleLobe, lobeSep, hasCrestRipples } = spec;
  const origin = [0, tailY, tailZ];
  const halfW = Math.ceil(rxBase * 0.66 + lobeSep * 0.5 + 4);

  addAlignedBone(
    r,
    'tail_0',
    'torso',
    origin,
    [-halfW, 0, tailReachZ - 3],
    [halfW, tailY + 8, tailZ + 6],
    ({ fillEllipsoid }) => {
      const shade = (bx, by, bz) => sampleGelShade(bx, Math.max(1, by), bz, domeH, rxBase, doubleLobe);
      // Deeply embedded socket hub centered at `origin` inside rear torso
      fillEllipsoid(0, tailY, tailZ, 4.5, 4.2, 4.5, shade, MAT_GEL, 1);

      // Trailing rippled gel wake skirt lobe (`by >= 1` so flat torso base at `by = 0` anchors ground plane)
      const midZ = (tailZ + tailReachZ) * 0.5;
      if (!doubleLobe) {
        fillEllipsoid(
          0,
          Math.max(4, tailY - 1.2),
          midZ,
          rxBase * 0.44,
          3.4,
          Math.abs(tailReachZ - tailZ) * 0.48,
          shade,
          MAT_GEL,
          1
        );
        fillEllipsoid(
          0,
          3.4,
          tailReachZ + 2.4,
          hasCrestRipples ? rxBase * 0.38 : rxBase * 0.32,
          2.3,
          3.5,
          shade,
          MAT_GEL,
          1
        );
      } else {
        // Bilobed trailing gel wake matching fission cleavage furrow
        const wakeSep = Math.max(2.6, lobeSep * 0.62);
        for (const s of [-1, 1]) {
          fillEllipsoid(
            s * wakeSep,
            Math.max(4, tailY - 1.2),
            midZ,
            rxBase * 0.30,
            3.3,
            Math.abs(tailReachZ - tailZ) * 0.48,
            shade,
            MAT_GEL,
            1
          );
          fillEllipsoid(s * (wakeSep * 1.05), 3.4, tailReachZ + 2.4, rxBase * 0.23, 2.3, 3.3, shade, MAT_GEL, 1);
        }
        // Cross-bridge near pivot so tail_0 remains 100% single 6-connected component
        fillEllipsoid(0, Math.max(4, tailY - 0.8), tailZ - 2.2, wakeSep + 2.2, 3.0, 3.2, shade, MAT_GEL, 1);
      }
    }
  );
}

function solveSlimeMotion(n, t, clip) {
  const key = n.name;
  const r = n.rotation;
  const p = n.position;
  const s = n.side;

  if (n.main) {
    // Expressive mire gel buoyancy, ore-vent grazing lean, drought/hit elastic rebound, and pulse wave
    if (clip === 'graze') {
      p.y -= 0.018;
      p.z += 0.022 + 0.012 * Math.sin(t * 3.2);
      r.x += 0.16 + 0.05 * Math.sin(t * 3.2);
    } else if (clip === 'pulse' || clip === 'special') {
      p.y += 0.032 * Math.sin(t * 5.2);
      r.x += 0.08 * Math.cos(t * 5.2);
    } else if (clip === 'hit_flinch') {
      const decay = Math.exp(-3.2 * (t % 1.2));
      p.z -= 0.055 * decay;
      r.x -= 0.24 * Math.cos(t * 14) * decay;
    } else if (clip === 'backstep') {
      p.z -= 0.035;
      r.x -= 0.14;
    } else if (clip === 'stagger') {
      r.z += 0.18 * Math.sin(t * 7.5);
      r.x -= 0.10 * Math.cos(t * 5.0);
    } else if (clip === 'sleep') {
      p.y -= 0.036;
      r.x += 0.04 * Math.sin(t * 1.4);
    } else if (clip === 'death') {
      p.y -= 0.075;
      r.x += 0.18;
    }
    return;
  }

  if (key === 'arm_L' || key === 'arm_R') {
    // Lateral gel pseudopod adsorption, paddling drift, and elastic hit-rebound waves
    const phase = t * 3.6 + (s < 0 ? 0 : Math.PI * 0.65);
    if (clip === 'idle') {
      r.z += s * (0.06 + 0.05 * Math.sin(phase * 0.6));
      r.y += s * 0.05 * Math.cos(phase * 0.6);
    } else if (clip === 'walk' || clip === 'prowl') {
      r.y += s * 0.22 * Math.sin(phase);
      r.z += s * 0.14 * Math.cos(phase);
    } else if (clip === 'run') {
      r.y += s * 0.34 * Math.sin(t * 6.4);
      r.z += s * 0.22 * Math.cos(t * 6.4);
    } else if (clip === 'graze') {
      // Spread pseudopods forward & downward onto mineral vent to adsorb ore flecks
      r.x += 0.22 + 0.08 * Math.sin(t * 4.0 + s);
      r.y -= s * (0.24 + 0.07 * Math.cos(t * 4.0));
      r.z += s * 0.16;
    } else if (clip === 'attack' || clip === 'attack_charge') {
      r.y -= s * 0.32 * Math.sin(t * 5.0);
      r.x += 0.24;
    } else if (clip === 'pulse' || clip === 'special') {
      r.z += s * 0.28 * Math.sin(t * 5.2);
      r.y += s * 0.18 * Math.cos(t * 5.2);
    } else if (clip === 'hit_flinch' || clip === 'backstep') {
      r.y += s * 0.30;
      r.z += s * 0.24 * Math.sin(t * 11.0);
    } else if (clip === 'sleep' || clip === 'death') {
      r.z += s * 0.26;
      r.x += 0.10;
    }
    return;
  }

  if (key === 'tail_0') {
    if (clip === 'graze') {
      r.x -= 0.14 + 0.05 * Math.sin(t * 3.2);
    } else if (clip === 'pulse' || clip === 'special') {
      r.x += 0.18 * Math.sin(t * 5.2 - 0.7);
    } else if (clip === 'hit_flinch' || clip === 'backstep') {
      r.x += 0.22;
    } else if (clip === 'sleep' || clip === 'death') {
      r.x -= 0.16;
    }
  }
}

export function buildMireGelSlimeVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const spec = getMorphSpec(look);

  const r = rig(ASSET_ID, VOXEL_SIZE_M, 'slime_elemental', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    solve: solveSlimeMotion,
  });

  r.bone('root', null, [0, 0, 0]);
  sculptTorsoBone(r, spec);
  sculptLateralPseudopodBone(r, -1, spec);
  sculptLateralPseudopodBone(r, 1, spec);
  sculptTrailingSkirtBone(r, spec);

  return r.complete();
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.3075, y: 0, z: -0.3075 }),
  max: Object.freeze({ x: 0.3075, y: 0.51, z: 0.3075 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    bounds: DEFAULT_BOUNDS,
  }),
]);

const CREATURE_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'core.inclusion',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.195, z: 0 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'crest.top',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.495, z: 0.015 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 36,
  elevationDeg: 24,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.86,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
});

const BUDGET = Object.freeze({
  category: 'creature',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 64,
  sharedMaterialKeys: Object.freeze([MAT_GEL, MAT_CORE, MAT_DETAIL]),
  instanced: false,
  voxelSizeMeters: VOXEL_SIZE_M,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

const CREATURE_META = Object.freeze({
  rigCategory: 'slime_elemental',
  sizeTier: 'small_colony_ooze',
  voxelSizeMeters: VOXEL_SIZE_M,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  plainNamingVerified: true,
  animateStates: AVAILABLE_ACTIONS,
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'creature',
    'slime',
    'mire_slime',
    'translucent_gel',
    'colony_ooze',
    'floating_ethereal',
    'creature_family',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  createInstance() {
    return new ArticulatedCreatureSculptBase({
      id: ASSET_ID,
      name: ASSET_NAME_ZH,
      nameEn: ASSET_NAME_EN,
      lore: ASSET_LORE_ZH,
      icon: ICON_RECIPE.recipeId,
      tags: [...ASSET_ENTRY.tags],
      rigCategory: 'slime_elemental',
      voxelSize: VOXEL_SIZE_M,
      buildRigFn() {
        return buildMireGelSlimeVisual({
          lodLevel: 0,
          motionProfile: MOTION_PROFILE,
          availableActions: AVAILABLE_ACTIONS,
        });
      },
      animateRigFn(handle, animState = 'idle', elapsed = 0) {
        if (handle && typeof handle.animate === 'function') {
          handle.animate(elapsed, animState);
        }
      },
    });
  },
  buildVisual(ctx = {}) {
    const handle = buildMireGelSlimeVisual({
      ...ctx,
      motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
      availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    });
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
