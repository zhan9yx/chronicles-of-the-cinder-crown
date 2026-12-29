/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_rimefeather_nightstrigid.js
 * Session 5 Phase 2 - Wave P2F47 Seat neon03:
 * `c8_end_rimefeather_nightstrigid` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 凝霜夜枭兽 / Rimefeather Night-Strigid Beast (S-Tier Endgame Subspecies).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Polar-night silent gliding owl-beast subspecies lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` with midnight-slate plumage,
 *   snowy hoarfrost belly, pale strigid facial feather disc, hooked ice-black
 *   raptor beak carved with `oralSculpt` (`oral: mouth.meta`), glowing cyan
 *   night-vision eyes, and swept frost ear-plumes (`ear_L`, `ear_R`).
 * - Full 4-segment articulated folding feathered wings
 *   (`wing_{L,R}_{shoulder,inner,wrist,tip}`) featuring layered midnight coverts,
 *   silver-frost primaries, and serrated silent rime-ice trailing feather edges.
 * - Fan-tailed strigid balance tail (`tail_0 -> tail_1 -> tail_2`) and four
 *   muscular talon-clawed beast limbs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   with `motionFit` (`preset: 'heavy'`, FL/FR/BL/BR contacts).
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
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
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
      eyelidHex: "#4a3c30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f7c234",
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
        -0.125,
        0.025,
        0.3
      ],
      "max": [
        -0.05,
        0.075,
        0.325
      ]
    },
    "center": [
      -0.0875,
      0.05,
      0.3125
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#38bdf8",
    "eyelidHex": "#334155",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.075,
        0.025,
        0.3
      ],
      "max": [
        0.15,
        0.075,
        0.325
      ]
    },
    "center": [
      0.1125,
      0.05,
      0.3125
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#38bdf8",
    "eyelidHex": "#334155",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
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


export const ASSET_ID = 'c8_end_rimefeather_nightstrigid';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
const VOXEL_SIZE = 0.025; // 25mm per voxel (S-tier large winged strigid ~3.7m wingspan, ~1.4m tall)

/* ============================================================================
 * 1. Polar-Night Midnight Plumage, Hoarfrost Down & Rime-Ice Palettes
 * ========================================================================== */

const PLUME_MIDNIGHT = paint('feather', 0x0f172a);
const PLUME_NIGHT_SLATE = paint('feather', 0x1e293b);
const PLUME_STEEL = paint('feather', 0x334155);
const PLUME_MIST_GREY = paint('feather', 0x475569);

const FROST_BELLY = paint('feather', 0xe2e8f0);
const FROST_DISC = paint('feather', 0xf1f5f9);
const FROST_SILVER = paint('feather', 0xcbd5e1);

const RIME_EDGE = 0xe0f2fe;
const RIME_CYAN = 0x7dd3fc;
const RIME_GLOW = 0x38bdf8;

const BEAK_ICE_BLACK = paint('plaster', 0x020617);
const TALON_DARK = paint('plaster', 0x0f172a);
const TALON_ICE_TIP = 0xbae6fd;
const EYE_CYAN = 0x38bdf8;
const EYE_PUPIL = 0x020617;

const ORAL_GUM = 0x4c1d4b;
const ORAL_PALATE = 0x5b2459;
const ORAL_TONGUE = 0x7c3a6e;

/* ============================================================================
 * 2. Silent Night-Strigid Motion Profile, Heavy 4-Talon Fit & Actions
 * ========================================================================== */


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
    };
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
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
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.58,
  moodTint: Object.freeze([0.22, 0.85, 0.98]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.125, 0.025, 0.3], max: [-0.05, 0.075, 0.325] }, center: [-0.0875, 0.05, 0.3125], facing: [0, 0, 1], voxelSize: 0.025, pupilShape: 'VerticalSlit', irisHex: '#38bdf8', eyelidHex: '#334155', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.075, 0.025, 0.3], max: [0.15, 0.075, 0.325] }, center: [0.1125, 0.05, 0.3125], facing: [0, 0, 1], voxelSize: 0.025, pupilShape: 'VerticalSlit', irisHex: '#38bdf8', eyelidHex: '#334155', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'heavy',
  wingBind: 'spread',
  intelligenceTier: 'Medium',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['doze', 'sleep', 'preen', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'prowl',
  strideHz: 1.52,
  sway: 0.058,
  lateral: 0.028,
  counter: 0.054,
  tailLag: 0.56,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.013,
  curiosity: 0.36,
  windup: 0.28,
  strike: 0.12,
  recovery: 0.34,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_wing_gust',
  'attack_pounce',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Broad raptor-strigid clawed paws folded into leg_*_lower (knee pivot at y = 13, soles strictly at y = 0)
const SOLE_Y_M = Number((-13 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_F_M = Number((3.5 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_B_M = Number((4.5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_F_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_F_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_B_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_B_M]),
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
        Number((14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'frost_crown',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((11 * VOXEL_SIZE).toFixed(5)),
        Number((2 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'tail_fan',
      bone: 'tail_0',
      at: Object.freeze([
        0,
        Number((-1 * VOXEL_SIZE).toFixed(5)),
        Number((-31 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Broad Owl-Beast Axial Profile (Haunches -> Chest -> Owl Head)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-26, 26.2, 6.8, 6.6],
  [-17, 27.6, 10.2, 9.6],
  [-5, 29.0, 11.4, 10.8],
  [8, 31.2, 13.0, 12.2],
  [19, 33.4, 12.4, 11.8],
  [27, 36.2, 9.8, 9.6],
  [35, 38.6, 9.2, 8.8],
  [41, 37.8, 6.6, 6.4],
  [46, 36.2, 3.6, 3.8],
]);

const MOUTH_LIP = (z) => 35.6 - Math.max(0, (z - 37) * 0.14);

function shadeNightStrigid(x, y, z, v, u) {
  // Hooked ice-black raptor beak at front of skull
  if (z >= 41 && Math.abs(u) < 0.65) {
    return BEAK_ICE_BLACK(x, y, z);
  }
  // Snowy hoarfrost chest and underbelly plumage with barred slate speckles
  if (v < -0.34) {
    const bar = Math.abs((z + Math.round(x * 0.5)) % 7) === 0;
    return bar ? FROST_SILVER(x, y, z) : FROST_BELLY(x, y, z);
  }
  // Deep midnight-slate dorsal mantle with frosted chevron barring
  if (v > 0.45) {
    const frostTip = Math.abs((z + Math.abs(x)) % 6) === 0;
    if (frostTip && z > -22 && z < 24) {
      return RIME_EDGE;
    }
    return v > 0.72 ? PLUME_MIDNIGHT(x, y, z) : PLUME_NIGHT_SLATE(x, y, z);
  }
  // Layered slate-steel flank plumage
  const featherRow = Math.abs((z + Math.round(y * 0.5)) % 5);
  if (featherRow === 0) return PLUME_MIST_GREY(x, y, z);
  return featherRow === 2 ? PLUME_STEEL(x, y, z) : PLUME_NIGHT_SLATE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Feathered Wing Webs, Facial Disc, Talons)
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

function fillFeatherSheet(point, pA, pB, pC, steps = 20, shadeFn) {
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    for (let j = 0; j <= steps - i; j += 1) {
      const v = j / steps;
      const w = 1 - u - v;
      const x = Math.round(pA[0] * w + pB[0] * u + pC[0] * v);
      const y = Math.round(pA[1] * w + pB[1] * u + pC[1] * v);
      const z = Math.round(pA[2] * w + pB[2] * u + pC[2] * v);
      const col = shadeFn(x, y, z, u, v, w);
      if (col != null) {
        point(x, y, z, col);
        point(x, y + 1, z, col);
      }
    }
  }
}

function fillStrigidTalonPaw(point, footX, footZ) {
  // Broad feathered strigid-beast paw strictly grounded at y = 0..3
  for (let y = 0; y <= 3; y += 1) {
    const padR = y === 0 ? 3.5 : y === 1 ? 3.7 : y === 2 ? 3.3 : 2.7;
    for (let dz = -3; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const dist = Math.hypot(dx * 1.0, (dz - 0.5) * 0.92);
        if (dist <= padR) {
          const px = footX + dx;
          const pz = footZ + dz;
          const col = y === 0
            ? TALON_DARK(px, y, pz)
            : y === 3
              ? FROST_SILVER(px, y, pz)
              : PLUME_STEEL(px, y, pz);
          point(px, y, pz, col);
        }
      }
    }
  }
  // 3 hooked rime-tipped raptor talons resting cleanly at y = 0..2 + rear hallux
  for (const ox of [-2, 0, 2]) {
    point(footX + ox, 2, footZ + 4, TALON_DARK(footX + ox, 2, footZ + 4));
    point(footX + ox, 1, footZ + 5, TALON_DARK(footX + ox, 1, footZ + 5));
    point(footX + ox, 0, footZ + 5, TALON_DARK(footX + ox, 0, footZ + 5));
    point(footX + ox, 0, footZ + 6, TALON_ICE_TIP);
  }
  point(footX, 1, footZ - 3, TALON_DARK(footX, 1, footZ - 3));
  point(footX, 0, footZ - 4, TALON_ICE_TIP);
}

/* ============================================================================
 * 5. Articulated V3.2 Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 36.0, 35],
    lip: MOUTH_LIP,
    tip: 46,
    skin: shadeNightStrigid,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -6, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -6, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 20, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 20, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 29, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 29, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'winged_drake', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isFly = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide' || clip === 'land';
      const isRoar = clip === 'roar' || clip === 'special';
      const isBite = clip === 'attack_bite' || clip === 'attack_pounce';

      if (n.name === 'jaw') {
        n.rotation.x += isRoar || isBite
          ? 0.54 * (0.5 + 0.5 * Math.sin(t * 6.0))
          : 0.04 * (0.5 + 0.5 * Math.sin(t * 1.7));
      } else if (n.name === 'tail_0') {
        n.rotation.x += isGlide ? -0.1 : 0.05 * Math.sin(t * 2.2);
        n.rotation.y += 0.14 * Math.sin(t * 2.2 - 0.5);
      }
    },
  });

  _i6w12WrapRigMaterials(builder, 'feather', (() => {
  const _palEntries = [
      [0x0f172a, 'feather'], [0x1e293b, 'feather'], [0x334155, 'feather'], [0x475569, 'feather'],
      [0xe2e8f0, 'feather'], [0xf1f5f9, 'feather'], [0xcbd5e1, 'feather'],
      [0xe0f2fe, 'ice'], [0x7dd3fc, 'ice'], [0x38bdf8, 'ice'], [0xbae6fd, 'ice'],
      [0x020617, 'plaster'],
      [0x4c1d4b, 'skin_living'], [0x5b2459, 'skin_living'], [0x7c3a6e, 'skin_living'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (/head|jaw/.test(bName)) {
        if (rgb === 0x4c1d4b || rgb === 0x5b2459 || rgb === 0x7c3a6e) return 'skin_living';
        if (rgb === 0x020617) return 'plaster';
      }
      if (/foot|claw|talon|leg.*lower/.test(bName) && (rgb === 0x0f172a || rgb === 0x020617)) {
        return 'plaster';
      }
      if (rgb === 0x7dd3fc || rgb === 0x38bdf8 || rgb === 0xbae6fd || rgb === 0xe0f2fe) return 'ice';
      const k = _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
      return k === 'plaster' && !/head|jaw|foot|claw|talon|leg/.test(bName) ? 'feather' : k;
    };
  })());
  const add = sculptor(builder);

  // 1. Feathered Pelvis (`pelvis`, z = -26..-6)
  add('pelvis', 'root', [0, 27, -16], [-14, 18, -29], [14, 40, -2], ({ loft }) => {
    loft(BODY_PROFILE, -26, -6, shadeNightStrigid);
    pelvisToTorsoPlug.draw(loft, PLUME_NIGHT_SLATE);
  });

  // 2. Broad Owl-Beast Chest & Rime Shoulder Mantle (`torso`, z = -6..20)
  add('torso', 'pelvis', [0, 29, -6], [-18, 17, -10], [18, 46, 24], ({ point, loft }) => {
    loft(BODY_PROFILE, -6, 20, shadeNightStrigid);
    // Wave-17C: smooth bilateral rime-feather mantle & cambered shoulder ridges (zero step=2 studs)
    for (const sx of [-1, 1]) {
      __w17cSweep(point, [
        [sx * 6.5, 41.5, 16.0, 2.6],
        [sx * 10.5, 38.5, 8.0, 3.1],
        [sx * 9.0, 35.5, -2.0, 2.6],
      ], PLUME_NIGHT_SLATE);
    }
    torsoToPelvisPlug.draw(loft, PLUME_NIGHT_SLATE);
    torsoToNeckPlug.draw(loft, FROST_SILVER);

    // Layered rime-frosted shoulder mantle plumes
    for (const sx of [-1, 1]) {
      fillTaperedTube(point, sx * 9, 36, 14, sx * 14, 38, 5, 2.8, 1.0, (x, y, z, t) =>
        t > 0.65 ? RIME_EDGE : t > 0.35 ? FROST_SILVER(x, y, z) : PLUME_NIGHT_SLATE(x, y, z),
      );
    }
  });

  // 3. Thick Fluffy Owl Neck Ruff (`neck`, z = 20..29)
  add('neck', 'torso', [0, 34, 20], [-16, 22, 16], [16, 48, 32], ({ point, loft }) => {
    loft(BODY_PROFILE, 20, 29, shadeNightStrigid);
    neckToTorsoPlug.draw(loft, PLUME_NIGHT_SLATE);
    neckToHeadPlug.draw(loft, FROST_SILVER);

    // Fluffy layered polar-frost neck collar plumes
    for (let i = 0; i < 12; i += 1) {
      const ang = (i / 12) * Math.PI * 2;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      fillTaperedTube(
        point,
        dx * 8.2,
        36 + dy * 7.8,
        25,
        dx * 12.2,
        36 + dy * 11.2,
        20,
        2.0,
        0.75,
        (x, y, z, t) => (t > 0.65 ? RIME_EDGE : dy < 0 ? FROST_BELLY(x, y, z) : PLUME_STEEL(x, y, z)),
      );
    }
  });

  // 4. Owl Head with Pale Facial Feather Disc, Night-Vision Cyan Eyes, Ear-Tufts & Hooked Beak (`head`, z = 29..46)
  sculptMatBone(builder, 'head', 'neck', [0, 38, 29], [-16, 29, 26], [16, 56, 49], ({ point, clear, loft }) => {
    const isOralNS = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    loft(BODY_PROFILE, 29, 46, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(MOUTH_LIP(z));
      if (z >= 42 && z <= 43 && Math.abs(x) <= 2) {
        if (x === 0) {
          if (y < lipZ + 3) return null;
          if (y === lipZ + 3) return ORAL_PALATE;
        } else if (Math.abs(x) === 1) {
          if (y < lipZ + 2) return null;
          if (y === lipZ + 2) return ORAL_PALATE;
        } else {
          if (y < lipZ) return null;
          if (y === lipZ) return BEAK_ICE_BLACK(x, y, z);
        }
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralNS(c) && (Math.abs(u) >= 0.52 || z >= 44)) return shadeNightStrigid(x, y, z, v, u);
      return c;
    });
    // Internal throat bulkhead strictly inside skull behind oral cavity
    for (let z = 38; z <= 40; z += 1) {
      for (let y = 34; y <= 37; y += 1) {
        for (let x = -2; x <= 2; x += 1) {
          point(x, y, z, mouth.meta.throat);
        }
      }
    }
    for (let z = 42; z <= 43; z += 1) {
      const lipZ = Math.round(MOUTH_LIP(z));
      for (const s of [-2, 2]) {
        point(s, lipZ, z, BEAK_ICE_BLACK(s, lipZ, z));
      }
      point(0, lipZ + 3, z, ORAL_PALATE);
    }
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, FROST_SILVER);

    // Iconic wide pale hoarfrost owl facial feather disc rimmed with dark slate
    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const d = (dx * dx) / 96 + (dy * dy) / 48;
        if (d <= 1.0 && d >= 0.25) {
          const px = dx;
          const py = 39 + dy;
          const pz = 40 + (d > 0.72 ? -1 : 0);
          const col = d > 0.8 ? PLUME_STEEL(px, py, pz) : FROST_DISC(px, py, pz);
          point(px, py, pz, col);
          point(px, py, pz - 1, col);
        }
      }
    }

    // Option B micro-recessed luminous polar-cyan owl eyes in facial disc
    for (const sx of [-1, 1]) {
      for (let dy = -1; dy <= 2; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          clear(sx * 4 + dx, 40 + dy, 41);
          clear(sx * 4 + dx, 40 + dy, 42);
          if (dy <= 0) {
            clear(sx * 4 + dx, 40 + dy, 43);
            clear(sx * 4 + dx, 40 + dy, 44);
          }
        }
      }
      for (let dy = -1; dy <= 0; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          point(sx * 4 + dx, 40 + dy, 39, 0x0f172a);
          const isPupil = dx === 0;
          const isGlint = dy === 0 && dx === -sx;
          const col = isGlint ? 0xffffff : isPupil ? EYE_PUPIL : EYE_CYAN;
          point(sx * 4 + dx, 40 + dy, 40, col, 'eye_cornea');
          point(sx * 4 + dx, 40 + dy, 41, col, 'eye_cornea');
        }
      }
      for (let dx = -1; dx <= 1; dx += 1) {
        point(sx * 4 + dx, 41, 41, 0x334155, 'eyelid_skin');
        point(sx * 4 + dx, 41, 42, 0x334155, 'eyelid_skin');
        point(sx * 4 + dx, 42, 41, 0x334155, 'eyelid_skin');
        point(sx * 4 + dx, 42, 42, 0x334155, 'eyelid_skin');
      }
      // Swept glowing frost owl ear-tufts sculpted onto head (saves 2 draw calls)
      const ex = sx * 6;
      fillTaperedTube(point, ex, 44, 36, ex + sx * 7, 54, 29, 2.1, 0.75, (x, y, z, t) =>
        t > 0.6 ? RIME_CYAN : t > 0.3 ? RIME_EDGE : PLUME_NIGHT_SLATE(x, y, z),
      );
    }

    // Razor hooked ice-black upper raptor beak curving down at tip (starts at z=44 to keep oral cavity clear)
    fillTaperedTube(point, 0, 38, 44, 0, 34, 48, 2.0, 0.7, (x, y, z) => BEAK_ICE_BLACK(x, y, z));
  });

  // 5. Articulated Lower Beak Mandible (`jaw`, recessed inner tongue trough + sealed black beak front)
  add('jaw', 'head', [0, 36, 35], [-5, 31, 34], [5, 37, 46], ({ point, rod, loft }) => {
    const isOralNSJaw = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    loft(BODY_PROFILE, 35, 45, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(MOUTH_LIP(z));
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 44)) return BEAK_ICE_BLACK(x, y, z);
      if (z >= 42 && z <= 43 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return ORAL_TONGUE;
          return BEAK_ICE_BLACK(x, y, z);
        }
        return BEAK_ICE_BLACK(x, y, z);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralNSJaw(c) && (Math.abs(u) >= 0.52 || z >= 44)) return BEAK_ICE_BLACK(x, y, z);
      return c;
    });
    for (let z = 42; z <= 43; z += 1) {
      const lipZ = Math.round(MOUTH_LIP(z));
      for (let x = -1; x <= 1; x += 1) {
        point(x, lipZ - 3, z, ORAL_TONGUE);
        point(x, lipZ - 4, z, BEAK_ICE_BLACK(x, lipZ - 4, z));
      }
      for (const s of [-2, 2]) {
        for (let y = lipZ - 4; y <= lipZ - 1; y += 1) {
          point(s, y, z, BEAK_ICE_BLACK(s, y, z));
        }
      }
    }
    // Solid front black lower beak wall at z=44..45 hiding internal tongue trough when closed
    for (let z = 44; z <= 45; z += 1) {
      const lipZ = Math.round(MOUTH_LIP(z));
      const hw = z === 44 ? 2 : 1;
      for (let x = -hw; x <= hw; x += 1) {
        for (let y = lipZ - 4; y <= lipZ - 1; y += 1) {
          point(x, y, z, BEAK_ICE_BLACK(x, y, z));
        }
      }
    }
    mouth.dentition({ point }, false);
    fillTaperedTube(point, 0, 34, 44, 0, 33, 45, 1.3, 0.6, (x, y, z) => BEAK_ICE_BLACK(x, y, z));
  });

  // 7. 4-Segment Folding Silent Rime-Feathered Wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const sh = [sx * 12, 36, 15];
    const el = [sx * 28, 39, 10];
    const wr = [sx * 48, 43, 14];
    const tip = [sx * 72, 40, 4];

    // 7a. Wing Shoulder (`wing_{L,R}_shoulder`)
    add(
      `wing_${sideName}_shoulder`,
      'torso',
      sh,
      [Math.min(sh[0], el[0]) - 4, 24, -4],
      [Math.max(sh[0], el[0]) + 4, 44, 20],
      ({ point }) => {
        fillTaperedTube(point, sh[0], sh[1], sh[2], el[0], el[1], el[2], 3.2, 2.5, (x, y, z) =>
          PLUME_MIDNIGHT(x, y, z),
        );
        fillFeatherSheet(point, sh, el, [sx * 16, 31, -2], 18, (x, y, z, u, v) =>
          v > 0.72 ? RIME_EDGE : v > 0.4 ? FROST_SILVER(x, y, z) : PLUME_NIGHT_SLATE(x, y, z),
        );
      },
    );

    // 7b. Wing Inner (`wing_{L,R}_inner`)
    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      el,
      [Math.min(el[0], wr[0]) - 4, 24, -10],
      [Math.max(el[0], wr[0]) + 4, 48, 18],
      ({ point }) => {
        fillTaperedTube(point, el[0], el[1], el[2], wr[0], wr[1], wr[2], 2.5, 2.0, (x, y, z) =>
          PLUME_NIGHT_SLATE(x, y, z),
        );
        fillFeatherSheet(point, el, wr, [sx * 36, 32, -8], 22, (x, y, z, u, v) => {
          if (v > 0.78) return ((Math.abs(x) + Math.abs(z)) % 3 === 0) ? RIME_GLOW : RIME_EDGE;
          if (v > 0.45) return FROST_BELLY(x, y, z);
          return PLUME_STEEL(x, y, z);
        });
      },
    );

    // 7c. Wing Wrist (`wing_{L,R}_wrist`)
    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      wr,
      [Math.min(wr[0], wr[0] + sx * 14) - 4, 25, -14],
      [Math.max(wr[0], wr[0] + sx * 14) + 4, 48, 18],
      ({ point }) => {
        const midTip = [sx * 60, 42, 10];
        fillTaperedTube(point, wr[0], wr[1], wr[2], midTip[0], midTip[1], midTip[2], 2.0, 1.5, (x, y, z) =>
          PLUME_MIDNIGHT(x, y, z),
        );
        fillFeatherSheet(point, wr, midTip, [sx * 50, 32, -12], 20, (x, y, z, u, v) => {
          if (v > 0.78) return RIME_CYAN;
          if (v > 0.48) return RIME_EDGE;
          return FROST_SILVER(x, y, z);
        });
      },
    );

    // 7d. Wing Tip with Splayed Silent Rime Primary Feathers (`wing_{L,R}_tip`)
    const midTip = [sx * 60, 42, 10];
    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      midTip,
      [Math.min(midTip[0], tip[0]) - 6, 26, -16],
      [Math.max(midTip[0], tip[0]) + 6, 47, 15],
      ({ point }) => {
        // Splayed fingered primary owl flight feathers tipped in luminous rime
        for (const [dx, dy, dz] of [
          [sx * 14, -1, -2],
          [sx * 13, -3, -8],
          [sx * 10, -5, -15],
          [sx * 6, -6, -20],
        ]) {
          fillTaperedTube(
            point,
            midTip[0],
            midTip[1],
            midTip[2],
            midTip[0] + dx,
            midTip[1] + dy,
            midTip[2] + dz,
            1.5,
            0.65,
            (x, y, z, t) => {
              if (t > 0.72) return RIME_GLOW;
              if (t > 0.42) return RIME_EDGE;
              return FROST_SILVER(x, y, z);
            },
          );
        }
      },
    );
  }

  // 8. Layered Frost-Tipped Owl Fan Tail (`tail_0`, merged single-draw fan)
  add('tail_0', 'pelvis', [0, 26, -26], [-15, 20, -64], [15, 31, -24], ({ point }) => {
    fillTaperedTube(point, 0, 26, -25, 0, 26, -37, 3.6, 2.8, (x, y, z) => PLUME_NIGHT_SLATE(x, y, z));
    for (const ox of [-5, 0, 5]) {
      fillTaperedTube(point, ox * 0.4, 26, -36, ox * 1.6, 25, -49, 2.2, 1.8, (x, y, z, t) =>
        t > 0.7 ? FROST_SILVER(x, y, z) : PLUME_STEEL(x, y, z),
      );
    }
    for (const ox of [-10, -5, 0, 5, 10]) {
      fillTaperedTube(point, ox * 0.6, 25, -48, ox * 1.2, 24, -61, 1.8, 0.9, (x, y, z, t) =>
        t > 0.65 ? RIME_CYAN : t > 0.35 ? RIME_EDGE : FROST_BELLY(x, y, z),
      );
    }
  });

  // 9. Four Muscular Feathered Talon-Clawed Strigid Limbs (2-segment with talons merged into lower, grounded at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', isFront: true, sx: -1, hipX: -10, hipY: 25, hipZ: 12, kneeX: -11, kneeY: 13, kneeZ: 13, footX: -11, footZ: 14 },
    { key: 'FR', parent: 'torso', isFront: true, sx: 1, hipX: 10, hipY: 25, hipZ: 12, kneeX: 11, kneeY: 13, kneeZ: 13, footX: 11, footZ: 14 },
    { key: 'BL', parent: 'pelvis', isFront: false, sx: -1, hipX: -10, hipY: 25, hipZ: -16, kneeX: -11, kneeY: 13, kneeZ: -19, footX: -11, footZ: -17 },
    { key: 'BR', parent: 'pelvis', isFront: false, sx: 1, hipX: 10, hipY: 25, hipZ: -16, kneeX: 11, kneeY: 13, kneeZ: -19, footX: 11, footZ: -17 },
  ];

  for (const l of legDefs) {
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [Math.min(l.hipX, l.kneeX) - 6, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 5],
      [Math.max(l.hipX, l.kneeX) + 6, l.hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.6, 3.4, (x, y, z) =>
          y > l.kneeY + 6 ? PLUME_NIGHT_SLATE(x, y, z) : PLUME_STEEL(x, y, z),
        );
      },
    );

    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [Math.min(l.kneeX, l.footX) - 5, 0, Math.min(l.kneeZ, l.footZ) - 5],
      [Math.max(l.kneeX, l.footX) + 5, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 6],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 3.2, 2.6, (x, y, z) =>
          y < 8 ? FROST_BELLY(x, y, z) : PLUME_STEEL(x, y, z),
        );
        // Rime-frosted feathered tarsus tuft
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ - 1, l.kneeX, l.kneeY - 3, l.kneeZ - 4, 1.8, 0.7, (x, y, z, t) =>
          t > 0.6 ? RIME_EDGE : FROST_SILVER(x, y, z),
        );
        fillStrigidTalonPaw(point, l.footX, l.footZ);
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
  width: 3.7,
  height: 1.4,
  depth: 2.8,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.4, y: 1.35, z: 2.6 }),
    offset: Object.freeze({ x: 0, y: 0.68, z: -0.15 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 135000,
  maxTriangles: 95000,
  maxDrawCalls: 34,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.6, 1.75, 2.75]),
  targetOffset: Object.freeze([0, 0.75, 0.05]),
  fov: 38,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'polar_night_apex_strigid',
  variantClassification: 'elemental_subspecies',
  habitatBiome: 'polar_night_taiga',
  threatTier: 'S',
  weaknessDamageType: 'fire_slashing',
  sizeTier: 'large_beast',
  bodySizeM: 2.8,
  rigCategory: 'winged_drake',
  habitatMedium: 'aerial_terrestrial',
  dietType: 'carnivore',
  circadianHabit: 'nocturnal',
  sculptMode: 'rimefeather_strigid',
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
  name: '凝霜夜枭兽',
  nameEn: 'Rimefeather Night-Strigid Beast',
  lore: '极夜寒林无声滑翔的冰霜枭兽亚种，翅缘绒羽可冻结空气消弭声响，火炬灼烧翼肩融去霜层后可剥落无声羽。',
  category: 'creature',
  subCategory: 'endgame_subspecies_strigid',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'subspecies',
    'endgame',
    'rimefeather_nightstrigid',
    'frost_strigid',
    'winged_drake',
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

function _i6w12BuildExactMap(palEntries) {
  const m = new Map();
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    if (!m.has(hex)) m.set(hex, key);
  }
  return m;
}

function _i6w12MatchPaletteKey(rgb, exactMap, palEntries, fallback) {
  const hit = exactMap.get(rgb);
  if (hit) return hit;
  const r = (rgb >>> 16) & 255;
  const g = (rgb >>> 8) & 255;
  const b = rgb & 255;
  let bestKey = fallback;
  let bestDist = Infinity;
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    const dr = r - ((hex >>> 16) & 255);
    const dg = g - ((hex >>> 8) & 255);
    const db = b - (hex & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestDist) {
      bestDist = d;
      bestKey = key;
    }
  }
  return bestKey;
}

function _i6w12WrapRigMaterials(rigObj, primaryMat, classifyBoneCell) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (!sculpt) return _origBone(name, parent, origin, dims, anchor, sculpt);
    return _origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculpt(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      const bName = String(name || '');
      for (let i = 0; i < cells.length; i += 1) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const existingMat = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (existingMat === 'eye_cornea' || existingMat === 'eyelid_skin') continue;
        const rgb = val & 0xffffff;
        const matKey = classifyBoneCell(bName, rgb, primaryMat);
        if (matKey && matKey !== existingMat) {
          cells[i] = (g._resolveMatId(matKey) << 24) | rgb;
        }
      }
    });
  };
  return rigObj;
}

export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
