/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_crimsonmane_crag_lion.js
 * Session 5 Phase 2 - Wave P2F34 Seat neon03:
 * `c11_mhb_mon_crimsonmane_crag_lion` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 赤鬃裂岩狮 / Crimson-Mane Canyon Crag Lion.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Canyon crag apex lion lofted continuously via `axialProfile` + `sculptor`
 *   + `loftSocketPlug` with ochre-brown muscular feline coat, thick layered
 *   dark-crimson mane wrapping neck and shoulders, and embedded grey-brown
 *   crag keratin ridge plates along the spine, shoulders, and forelimbs.
 * - Roaring fanged jaws carved via `oralSculpt` (`oral: mouth.meta`), crag
 *   brow plates, amber eyes, alert feline ears (`ear_L`, `ear_R`), and a
 *   3-segment lion tail (`tail_0 -> tail_1 -> tail_2`) ending in a lush
 *   crimson mane tuft.
 * - Heavy clawed feline limbs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   with `motionFit` (`preset: 'canid'`, FL/FR/BL/BR contacts).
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
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 crag-lion dorsal-keel sculpting helpers (Wave-13A anti-clone)
function __cragLionSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r * 1.03, ryTop: r * 1.06, ryBot: r * 0.98, p: 2.32, dorsalKeel: 0.08,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __cragLionLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry * 1.03, ryBot: ry * 0.98,
      p: 2.32, dorsalKeel: 0.16, ventralKeel: 0.05,
      flankFlat: 0.23, pearBias: 0.11, croupGroove: 0.09,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.19, 0.24, 19),
  });
}
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "cat_felid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f5be32",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.154,
        0.044,
        0.198
      ],
      "max": [
        -0.11,
        0.088,
        0.242
      ]
    },
    "center": [
      -0.132,
      0.066,
      0.22
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.022,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f4a62a",
    "eyelidHex": "#423532",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f4a62a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.11,
        0.044,
        0.198
      ],
      "max": [
        0.154,
        0.088,
        0.242
      ]
    },
    "center": [
      0.132,
      0.066,
      0.22
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.022,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f4a62a",
    "eyelidHex": "#423532",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f4a62a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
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


export const ASSET_ID = 'c11_mhb_mon_crimsonmane_crag_lion';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE = 0.022; // 22mm per voxel (~2.68m long, ~0.96m wide, ~1.25m tall)

/* ============================================================================
 * 1. Coherent Ochre-Crag, Dark-Crimson Mane & Basalt-Plate Palettes
 * ========================================================================== */

const FUR_OCHRE = paint('fur', 0xa87d56);
const FUR_WARM_SAND = paint('fur', 0xba8c61);
const FUR_UMBER = paint('fur', 0x6e4f38);
const BELLY_SAND = paint('fur', 0xd9bf9c);

const MANE_DEEP_CRIMSON = paint('fur', 0x75261c);
const MANE_CRIMSON = paint('fur', 0x9e3426);
const MANE_SCARLET = paint('fur', 0xb83d2e);
const MANE_FLAME_TIP = 0xd94b38;

const CRAG_PLATE_MID = paint('ashlar', 0x5c4e46);
const CRAG_PLATE_DARK = paint('ashlar', 0x3b2f29);
const CRAG_PLATE_EDGE = paint('ashlar', 0x76665b);

const NOSE_DARK = paint('ashlar', 0x2b1f18);
const CLAW_IVORY = paint('ashlar', 0xf2eadc);
const FANG_IVORY = 0xf5efe2;
const EYE_AMBER = 0xffc83b;
const EYE_PUPIL = 0x1a120e;

const ORAL_GUM = 0xa3424a;
const ORAL_PALATE = 0xbc5860;
const ORAL_TONGUE = 0xd46770;

/* ============================================================================
 * 2. Canyon Crag Lion Motion Profile, Canid Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.132, 0.022, 0.154]),
      max: Object.freeze([-0.088, 0.132, 0.286]),
    }),
    center: Object.freeze([-0.11, 0.066, 0.22]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'VerticalSlit',
    irisHex: '#f4a62a',
    eyelidHex: '#423532',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.11, 0.022, 0.154]),
      max: Object.freeze([0.154, 0.132, 0.286]),
    }),
    center: Object.freeze([0.132, 0.066, 0.22]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'VerticalSlit',
    irisHex: '#f4a62a',
    eyelidHex: '#423532',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'feline_pounce_rake',
  emergentActions: Object.freeze(['hiss_arch_back', 'paw_lick_groom', 'sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.88,
  sway: 0.064,
  lateral: 0.026,
  counter: 0.058,
  tailLag: 0.54,
  crestLag: 0.18,
  breathHz: 0.48,
  breath: 0.013,
  curiosity: 0.32,
  windup: 0.25,
  strike: 0.12,
  recovery: 0.3,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Broad crag-lion paws pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.022 = -0.066m)
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2.5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((-1.5 * VOXEL_SIZE).toFixed(5)),
        Number((15 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'mane_crown',
      bone: 'neck',
      at: Object.freeze([
        0,
        Number((16 * VOXEL_SIZE).toFixed(5)),
        Number((2 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Muscular Crag-Lion Axial Profile (Haunches -> Mane -> Muzzle)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 28.2, 6.6, 7.0],
  [-20, 29.2, 9.8, 9.6],
  [-8, 29.4, 9.0, 9.0],
  [6, 30.6, 11.8, 11.4],
  [18, 32.0, 13.0, 12.6],
  [27, 34.4, 11.6, 11.6],
  [35, 36.6, 9.4, 9.0],
  [43, 35.4, 7.0, 6.8],
  [49, 34.4, 4.8, 4.5],
]);

const MOUTH_LIP = (z) => 33.4 - Math.max(0, (z - 38) * 0.06);

function shadeCragLion(x, y, z, v, u) {
  // Dark feline nose leather at snout tip
  if (z >= 48 && v > 0.1 && Math.abs(x) <= 2) {
    return NOSE_DARK(x, y, z);
  }
  // Pale sandy-cream underbelly and chin
  if (v < -0.46) {
    return BELLY_SAND(x, y, z);
  }
  // Thick dark-crimson & scarlet mane collar around shoulders and neck (z = 15..34)
  if (z >= 15 && z <= 34) {
    // Embedded grey-brown crag ridge armor along dorsal neck-shoulder spine
    if (v > 0.68 && Math.abs(u) < 0.38) {
      return ((z + Math.abs(x)) % 4 === 0) ? CRAG_PLATE_EDGE(x, y, z) : CRAG_PLATE_MID(x, y, z);
    }
    const streak = Math.abs((z + Math.round(y * 0.5)) % 4);
    if (streak === 0 && v > 0.05) {
      return MANE_SCARLET(x, y, z);
    }
    return v > 0.1 ? MANE_CRIMSON(x, y, z) : MANE_DEEP_CRIMSON(x, y, z);
  }
  // Dorsal grey-brown crag ridge band along back
  if (v > 0.62 && Math.abs(u) < 0.42 && z > -24 && z < 15) {
    return (z % 5 === 0) ? CRAG_PLATE_DARK(x, y, z) : CRAG_PLATE_MID(x, y, z);
  }
  // Subtle dark umber flank muscle striping over warm ochre canyon coat
  const stripe = Math.abs((z + Math.round(y * 0.25)) % 9);
  if (Math.abs(u) > 0.5 && stripe === 0 && z > -24 && z < 14) {
    return FUR_UMBER(x, y, z);
  }
  if (v > 0.35) {
    return FUR_WARM_SAND(x, y, z);
  }
  return FUR_OCHRE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Layered Crimson Mane, Crag Plates, Paws)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

function addCrimsonManeCollar(point, zCenter, yCenter, rBase, spikeLen, count) {
  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const x0 = dx * rBase;
    const y0 = yCenter + dy * rBase;
    const x1 = dx * (rBase + spikeLen);
    const y1 = yCenter + dy * (rBase + spikeLen * (dy < -0.2 ? 0.85 : 1.05));
    const z1 = zCenter - 5.2 - (i % 2) * 2.2;
    const isFlame = i % 3 === 0;
    fillTaperedTube(point, x0, y0, zCenter, x1, y1, z1, 2.5, 0.8, (x, y, z, t) => {
      if (t > 0.78) return isFlame ? MANE_FLAME_TIP : MANE_SCARLET(x, y, z);
      if (t > 0.35) return MANE_CRIMSON(x, y, z);
      return MANE_DEEP_CRIMSON(x, y, z);
    });
  }
}

function addCragRidgePlate(point, cx, cy, cz, halfW, height, halfL) {
  for (let dz = -halfL; dz <= halfL; dz += 1) {
    const zRatio = 1 - Math.abs(dz) / (halfL + 1);
    const localH = Math.max(1, Math.round(height * zRatio));
    for (let dy = 0; dy <= localH; dy += 1) {
      const hRatio = 1 - dy / (localH + 1);
      const localW = Math.max(0, Math.round(halfW * hRatio));
      for (let dx = -localW; dx <= localW; dx += 1) {
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        const pz = Math.round(cz + dz);
        const col = dy === localH
          ? CRAG_PLATE_EDGE(px, py, pz)
          : Math.abs(dx) === localW
            ? CRAG_PLATE_DARK(px, py, pz)
            : CRAG_PLATE_MID(px, py, pz);
        point(px, py, pz, col);
      }
    }
  }
}

function fillCragLionPaw(point, footX, footZ) {
  // Broad heavy rock-crushing feline paw pad strictly grounded at y = 0..3
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -2; dz <= 4; dz += 1) {
      if (dx * dx + (dz - 1) * (dz - 1) <= 11) {
        for (let y = 0; y <= 3; y += 1) {
          const col = y === 0
            ? CRAG_PLATE_DARK(footX + dx, y, footZ + dz)
            : y === 3
              ? FUR_OCHRE(footX + dx, y, footZ + dz)
              : FUR_UMBER(footX + dx, y, footZ + dz);
          point(footX + dx, y, footZ + dz, col);
        }
      }
    }
  }
  // Four thick curved ivory claws extending forward at y = 0..1
  for (const dx of [-3, -1, 1, 3]) {
    point(footX + dx, 0, footZ + 5, CLAW_IVORY(footX + dx, 0, footZ + 5));
    point(footX + dx, 1, footZ + 4, CLAW_IVORY(footX + dx, 1, footZ + 4));
  }
}

/* ============================================================================
 * 5. Articulated Crimson-Mane Canyon Crag Lion Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 33.2, 38],
    lip: MOUTH_LIP,
    tip: 49,
    skin: shadeCragLion,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 21, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 21, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 32, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 32, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isRoar = clip === 'roar' || clip === 'special';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_pounce';
      const isFast = clip === 'run' || clip === 'attack_charge' || clip === 'attack_pounce';
      const isSleep = clip === 'sleep';

      if (n.name === 'jaw') {
        n.rotation.x += isSleep
          ? 0.02
          : isRoar || isBite
            ? 0.42 * (0.5 + 0.5 * Math.sin(t * 6.2))
            : 0.04 * (0.5 + 0.5 * Math.sin(t * 1.7));
      } else if (n.name === 'neck' && isRoar) {
        n.rotation.x -= 0.22 * (0.5 + 0.5 * Math.sin(t * 3.6));
      } else if (n.name === 'tail_0') {
        n.rotation.y += (isFast ? 0.25 : 0.15) * Math.sin(t * (isFast ? 5.8 : 2.3));
      } else if (n.name === 'tail_1') {
        n.rotation.y += (isFast ? 0.35 : 0.22) * Math.sin(t * (isFast ? 5.8 : 2.3) - 0.5);
      } else if (n.name === 'tail_2') {
        n.rotation.y += (isFast ? 0.46 : 0.3) * Math.sin(t * (isFast ? 5.8 : 2.3) - 1.0);
        n.rotation.x += 0.11 * Math.sin(t * 3.0);
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * (isSleep ? -0.06 : isRoar ? -0.22 : 0.07 * Math.sin(t * 2.6 + (s > 0 ? 0.5 : 0)));
      }
    },
  });


function sculptorWithHeadMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const __legacySweep = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
      );
      function loft(profile, start, end, shade) {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null) point(x, y, z, color);
            }
          }
        }
      }
      draw({ point, sweepLegacy: __legacySweep, loft, clear });
    });
  };
}

  const add = sculptorWithHeadMat(builder);

  // 1. Pelvis: Muscular Canyon Lion Haunches with Dorsal Crag Plates
  add('pelvis', 'root', [0, 29, -15], [-13, 18, -30], [13, 44, -1], ({ point, loft }) => {
    __cragLionLoft(point, BODY_PROFILE, -28, -4, shadeCragLion);
    pelvisToTorsoPlug.draw(loft, FUR_OCHRE);
    addCragRidgePlate(point, 0, 38, -20, 3, 4, 3);
    addCragRidgePlate(point, 0, 38, -11, 3, 4, 3);
  });

  // 2. Torso: Broad Muscular Chest, Dorsal Crag Crest & Rear Crimson Mane Collar
  add('torso', 'pelvis', [0, 30, -4], [-22, 18, -8], [22, 54, 25], ({ point, loft }) => {
    __cragLionLoft(point, BODY_PROFILE, -4, 21, shadeCragLion);
    torsoToPelvisPlug.draw(loft, FUR_OCHRE);
    torsoToNeckPlug.draw(loft, MANE_CRIMSON);

    // Embedded grey-brown crag ridge plates along thoracic spine
    addCragRidgePlate(point, 0, 39, -1, 3, 4, 3);
    addCragRidgePlate(point, 0, 41, 8, 4, 5, 4);
    addCragRidgePlate(point, 0, 44, 17, 4, 6, 4);

    // Armored shoulder crag plates flanking the mane
    for (const sx of [-1, 1]) {
      addCragRidgePlate(point, sx * 10, 38, 15, 3, 4, 4);
    }

    // Rear thick crimson mane collar wrapping shoulders
    addCrimsonManeCollar(point, 19, 32, 11.0, 8.2, 13);
  });

  // 3. Neck: Towering Layered Crimson Mane Corona with Embedded Crag Spines
  add('neck', 'torso', [0, 33, 21], [-22, 18, 13], [22, 57, 36], ({ point, loft }) => {
    __cragLionLoft(point, BODY_PROFILE, 21, 32, shadeCragLion);
    neckToTorsoPlug.draw(loft, MANE_CRIMSON);
    neckToHeadPlug.draw(loft, MANE_CRIMSON);

    // Heavy central crag ridge plates erupting through the upper crimson mane
    addCragRidgePlate(point, 0, 45, 25, 4, 6, 4);
    addCragRidgePlate(point, 0, 46, 31, 3, 5, 3);

    // Full flared crimson mane corona around neck
    addCrimsonManeCollar(point, 28, 35, 9.8, 9.6, 14);
  });

  // 4. Head: Regal Crag-Armored Lion Cranium, Amber Eyes, Cheek Mane & Upper Fangs
  add('head', 'neck', [0, 36, 32], [-14, 27, 29], [14, 48, 51], ({ point, loft, clear}) => {
    __cragLionLoft(point, BODY_PROFILE, 32, 49, mouth.upper);
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, MANE_CRIMSON);

    // Crag keratin nasal-brow crest plate
    addCragRidgePlate(point, 0, 44, 38, 3, 3, 4);

      // Recessed eye socket cavity + solid dark backing strictly behind z<=40 + symmetric 1-vox brow overhang
      for (const _es of [-1, 1]) {
        for (let _ey = 38; _ey <= 39; _ey++) {
          for (let _ez = 41; _ez <= 44; _ez++) {
            for (let _ex = 5; _ex <= 9; _ex++) clear(_es * _ex, _ey, _ez);
          }
          point(_es * 4, _ey, 40, 0x111014);
          point(_es * 5, _ey, 40, 0x111014);
          point(_es * 6, _ey, 40, 0x111014);
        }
        for (let _ex = 5; _ex <= 6; _ex++) {
          for (let _ez = 41; _ez <= 42; _ez++) {
            point(_es * _ex, 40, _ez, 0x423532, 'eyelid_skin');
          }
        }
      }
    // Fierce symmetric amber eyes, crag brow ridges, crimson cheek ruffs & upper fangs
    for (const sx of [-1, 1]) {
      for (let z = 40; z <= 43; z += 1) {
        point(sx * 6, 40, z, CRAG_PLATE_DARK(sx * 6, 40, z), 'eyelid_skin');
        point(sx * 5, 40, z, CRAG_PLATE_MID(sx * 5, 40, z), 'eyelid_skin');
      }
      // Uniform bright amber iris across BOTH eye blocks so lodStep:2 never drops or darkens either eye
      for (let z = 41; z <= 43; z += 1) {
        for (let y = 38; y <= 39; y += 1) {
          for (let dx = 5; dx <= 6; dx += 1) {
            point(sx * dx, y, z, EYE_AMBER, 'eye_cornea');
          }
        }
      }

      // Swept dark-crimson cheek ruffs
      fillTaperedTube(point, sx * 7, 35, 36, sx * 13, 33, 30, 2.0, 0.8, (x, y, z, t) =>
        t > 0.65 ? MANE_FLAME_TIP : MANE_CRIMSON(x, y, z),
      );

      // Heavy upper lion canine fangs
      point(sx * 3, 33, 46, FANG_IVORY);
      point(sx * 3, 32, 46, FANG_IVORY);
      point(sx * 3, 31, 46, FANG_IVORY);
    }
    // Strictly interior oral roof vault (z=44..46) & throat bulkhead (z=42..43), enclosed by muzzle
    for (let z = 42; z <= 43; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 32; y <= 37; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 44; z <= 46; z++) {
      for (let y = 33; y <= 36; y++) clear(0, y, z);
      point(0, 37, z, ORAL_PALATE);
      for (const sx of [-1, 1]) {
        for (let y = 33; y <= 35; y++) clear(sx, y, z);
        point(sx, 36, z, ORAL_PALATE);
        clear(sx * 2, 33, z);
        point(sx * 2, 34, z, ORAL_GUM);
      }
    }
    // Clear lower chin overlap on head so it never z-fights with jaw's sandy-cream chin
    for (let z = 41; z <= 49; z++) {
      for (let x = -5; x <= 5; x++) {
        for (let y = 27; y <= 30; y++) clear(x, y, z);
      }
    }
  });

  // 5. Jaw: Articulated Roaring Lower Mandible with Lower Canines & Chin Beard
  add('jaw', 'head', [0, 33, 38], [-6, 27, 37], [6, 36, 50], ({ point, loft, clear }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __cragLionSweep(point, [[-1.831, 33.2, 38, 3.75], [1.831, 33.2, 38, 3.75]], mouth.meta.gum);
    __cragLionLoft(point, BODY_PROFILE, 38, 49, mouth.lower);
    mouth.dentition({ point }, false);
    // Strictly interior tongue trough (z=44..46, x=-2..2), enclosed by solid feline chin & lips
    for (let z = 44; z <= 46; z++) {
      for (let y = 32; y <= 34; y++) clear(0, y, z);
      point(0, 31, z, ORAL_TONGUE);
      for (const sx of [-1, 1]) {
        for (let y = 33; y <= 34; y++) clear(sx, y, z);
        point(sx, 32, z, ORAL_TONGUE);
        point(sx * 2, 34, z, ORAL_GUM);
      }
    }
    for (const sx of [-1, 1]) {
      point(sx * 2, 34, 46, FANG_IVORY);
      point(sx * 2, 35, 46, FANG_IVORY);
    }
    // Solid sandy-cream front chin cap to eliminate stray dark/z-fighting chin voxel
    for (let z = 44; z <= 47; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, 30, z, BELLY_SAND(x, 30, z));
      }
    }
    // Small crimson chin beard tuft tucked symmetrically beneath the chin
    fillTaperedTube(point, 0, 29, 43, 0, 28, 40, 1.5, 0.8, (x, y, z) =>
      MANE_DEEP_CRIMSON(x, y, z),
    );
  });

  // 6. Alert Rounded Feline Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 6;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 43, 35],
      [Math.min(ex, ex + sx * 4) - 2, 42, 32],
      [Math.max(ex, ex + sx * 4) + 2, 49, 38],
      ({ point }) => {
        fillTaperedTube(point, ex, 43, 35, ex + sx * 3, 47, 35, 2.0, 1.1, (x, y, z, t) =>
          t > 0.6 ? CRAG_PLATE_DARK(x, y, z) : FUR_OCHRE(x, y, z),
        );
      },
    );
  }

  // 7. 3-Segment Crag-Studded Long Lion Tail with Lush Crimson Tuft (`tail_0..tail_2`)
  add('tail_0', 'pelvis', [0, 29, -28], [-4, 21, -44], [4, 34, -26], ({ point }) => {
    fillTaperedTube(point, 0, 29, -27, 0, 25, -42, 2.5, 1.9, (x, y, z) =>
      z % 6 === 0 ? CRAG_PLATE_MID(x, y, z) : FUR_OCHRE(x, y, z),
    );
  });

  add('tail_1', 'tail_0', [0, 25, -42], [-4, 17, -58], [4, 29, -40], ({ point }) => {
    fillTaperedTube(point, 0, 25, -41, 0, 21, -56, 1.9, 1.5, (x, y, z) =>
      z % 6 === 0 ? CRAG_PLATE_DARK(x, y, z) : FUR_UMBER(x, y, z),
    );
  });

  add('tail_2', 'tail_1', [0, 21, -56], [-7, 15, -72], [7, 29, -54], ({ point }) => {
    // Rich flared crimson tail plume with bright scarlet tips
    fillTaperedTube(point, 0, 21, -55, 0, 23, -64, 1.6, 3.4, (x, y, z) =>
      MANE_DEEP_CRIMSON(x, y, z),
    );
    fillTaperedTube(point, 0, 23, -64, 0, 25, -71, 3.4, 0.9, (x, y, z, t) =>
      t > 0.6 ? MANE_FLAME_TIP : t > 0.25 ? MANE_SCARLET(x, y, z) : MANE_CRIMSON(x, y, z),
    );
    for (const sx of [-1, 1]) {
      fillTaperedTube(point, 0, 22, -62, sx * 5, 24, -67, 1.5, 0.6, (x, y, z, t) =>
        t > 0.55 ? MANE_FLAME_TIP : MANE_CRIMSON(x, y, z),
      );
    }
  });

  // 8. Heavy Crag-Armored Feline Limbs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', isFront: true, sx: -1, hipX: -9, hipY: 26, hipZ: 14, kneeX: -9, kneeY: 14, kneeZ: 15, footX: -9, footZ: 16 },
    { key: 'FR', parent: 'torso', isFront: true, sx: 1, hipX: 9, hipY: 26, hipZ: 14, kneeX: 9, kneeY: 14, kneeZ: 15, footX: 9, footZ: 16 },
    { key: 'BL', parent: 'pelvis', isFront: false, sx: -1, hipX: -9, hipY: 26, hipZ: -17, kneeX: -9, kneeY: 14, kneeZ: -20, footX: -9, footZ: -18 },
    { key: 'BR', parent: 'pelvis', isFront: false, sx: 1, hipX: 9, hipY: 26, hipZ: -17, kneeX: 9, kneeY: 14, kneeZ: -20, footX: 9, footZ: -18 },
  ];

  for (const l of legDefs) {
    // 8a. Upper muscular shoulder/thigh with crag shoulder plate on forelimbs
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [l.hipX - 6, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 5],
      [l.hipX + 6, l.hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.6, 3.4, (x, y, z) =>
          y > l.kneeY + 6 ? FUR_UMBER(x, y, z) : FUR_OCHRE(x, y, z),
        );
        if (l.isFront) {
          // Rugged rock-ridge guard on outer upper foreleg
          addCragRidgePlate(point, l.hipX + l.sx * 3, l.hipY - 3, l.hipZ + 1, 2, 3, 3);
        }
      },
    );

    // 8b. Lower rock-slamming forearm/shin with crimson elbow/hock fringe & crag guard
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [l.kneeX - 5, 2, Math.min(l.kneeZ, l.footZ) - 5],
      [l.kneeX + 5, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 3.2, 2.7, (x, y, z) =>
          l.isFront && z > l.footZ + 1 ? CRAG_PLATE_MID(x, y, z) : FUR_OCHRE(x, y, z),
        );
        // Swept crimson elbow/hock fur tuft
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ - 1, l.kneeX, l.kneeY - 3, l.kneeZ - 4, 1.6, 0.7, (x, y, z, t) =>
          t > 0.55 ? MANE_SCARLET(x, y, z) : MANE_DEEP_CRIMSON(x, y, z),
        );
      },
    );

    // 8c. Broad clawed crag-lion paw strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 4, 0, l.footZ - 3],
      [l.footX + 4, 4, l.footZ + 6],
      ({ point }) => {
        fillCragLionPaw(point, l.footX, l.footZ);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.96,
  height: 1.25,
  depth: 2.68,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 0.92, y: 1.2, z: 2.6 }),
    offset: Object.freeze({ x: 0, y: 0.6, z: -0.15 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 115000,
  maxTriangles: 82000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([1.85, 1.3, 2.0]),
  targetOffset: Object.freeze([0, 0.6, 0.1]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'steppe_canyon_predator',
  polityId: 'kingdom_morningstar',
  sizeTier: 'large',
  bodySizeM: 2.6,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  sculptMode: 'crested_prowler',
});

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w7b_orig_createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    packId: PACK_ID,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    category: ASSET_ENTRY.category,
    subCategory: ASSET_ENTRY.subCategory,
    bounds: DEFAULT_BOUNDS,
    colliders: COLLIDERS,
    config,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '赤鬃裂岩狮',
  nameEn: 'Crimson-Mane Canyon Crag Lion',
  lore: '统领峡谷台地狮群的赤鬃雄兽，前爪猛拍岩地可震起碎石冲击波，激怒时赤鬃蓬张如火，冰霜投掷物可压制其狂暴。',
  category: 'creature',
  subCategory: 'apex_feline',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'steppe_canyon',
    'crimsonmane_lion',
    'quadruped',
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
