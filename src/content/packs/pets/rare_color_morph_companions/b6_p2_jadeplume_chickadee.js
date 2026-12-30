import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
/**
 * @file src/content/packs/pets/rare_color_morph_companions/b6_p2_jadeplume_chickadee.js
 * Session 5 Phase 2 - Wave P2F52 Seat neon03:
 * `c9_pet_jadeplume_chickadee` (packId: `pack_c9_rare_color_morph_companions`)
 * 翠羽小山雀 / Jade-Plumed Mountain Tit (Rare Color-Morph Companion).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Plump emerald-backed mountain chickadee lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` with jade-emerald dorsal
 *   plumage, crisp snowy-white belly and cheek patches, charcoal-black crown
 *   cap and throat bib, glossy dark eyes with cream highlights, and a braided
 *   brown neck cord carrying a miniature crimson-berry & gold-bead charm.
 * - Delicate chirping songbird beak carved via `oralSculpt` (`oral: mouth.meta`),
 *   full 4-segment articulated folded avian wings
 *   (`wing_{L,R}_{shoulder,inner,wrist,tip}`) with mint wing-bars, and a
 *   3-segment wagging tail (`tail_0 -> tail_1 -> tail_2`) speckled with
 *   sky-blue tips.
 * - Slender perching songbird legs (`leg_{L,R}_{upper,lower}` + `foot_{L,R}`)
 *   strictly grounded at `y = 0` (`groundOffsetY = 0`) with `motionFit` (`humanoid`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0055,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3f32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b638",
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
        -0.03855,
        0.0055,
        0.03295
      ],
      "max": [
        -0.02755,
        0.0165,
        0.04395
      ]
    },
    "center": [
      -0.03305,
      0.011,
      0.03845
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0055,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#262f34",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03295,
        0.0055,
        0.03295
      ],
      "max": [
        0.04395,
        0.0165,
        0.04395
      ]
    },
    "center": [
      0.03845,
      0.011,
      0.03845
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0055,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#262f34",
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


export const ASSET_ID = 'c9_pet_jadeplume_chickadee';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
const VOXEL_SIZE = 0.0055; // 5.5mm per voxel (tiny plump chickadee ~0.23m tall, ~0.28m long)

/* ============================================================================
 * 1. Official 15-Shade Jade-Plume Chickadee & Mini Red-Berry Charm Palette
 * ========================================================================== */

const JADE_BASE = paint('feather', 0x10b981);
const JADE_MID = paint('feather', 0x059669);
const JADE_DORSAL = paint('feather', 0x064e3b);
const JADE_MINT = paint('feather', 0xa7f3d0);

const SNOW_BELLY = paint('feather', 0xf8fafc);
const CHEEK_WHITE = 0xffffff;
const CAP_CHARCOAL = paint('feather', 0x0f172a);
const SKY_SPECKLE = 0x38bdf8;

const BEAK_DARK = paint('plaster', 0x10182b);
const EYE_DARK = 0x1e293b;
const EYE_SPARKLE = 0xfef9c3;

const LEG_SLATE = paint('ashlar', 0x64748b);
const CLAW_SLATE = paint('ashlar', 0x334155);

const CORD_BROWN = paint('ashlar', 0x78350f);
const BEAD_GOLD = paint('metal', 0xfbbf24);
const BERRY_RED = 0xb91c1c;
const BERRY_ROSE = 0xf43f5e;

const ORAL_GUM = 0xf5405f;
const ORAL_PALATE = 0xba1d1d;
const ORAL_TONGUE = 0xfda4af;

/* ============================================================================
 * 2. Agile Mountain Tit Motion Profile, Humanoid Perch Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: false, nightGlow: 0.14, moodTint: Object.freeze([0.22, 0.34, 0.30]) });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.03855, 0.0055, 0.03295], max: [-0.02755, 0.0165, 0.04395] }, center: [-0.03305, 0.011, 0.03845], facing: [-1, 0, 0], voxelSize: 0.0055, pupilShape: 'Round', irisHex: '#1e293b', eyelidHex: '#262f34', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.03295, 0.0055, 0.03295], max: [0.04395, 0.0165, 0.04395] }, center: [0.03845, 0.011, 0.03845], facing: [1, 0, 0], voxelSize: 0.0055, pupilShape: 'Round', irisHex: '#1e293b', eyelidHex: '#262f34', nocturnal: false },
]);

function partMatOptB(boneFn, name, parent, pivot, lo, hi, draw, safeRodOffset = false) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      if (mat) g.set(ix, iy, iz, color, mat);
      else g.set(ix, iy, iz, color);
    };
    const clear = (x, y, z) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      g.clear(ix, iy, iz);
    };
    const rod = (nodes, color) => {
      const colFn = safeRodOffset && typeof color === 'function'
        ? (x, y, z) => color(x + a, y + b, z + c)
        : color;
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color: colFn, stepsPerSeg: 44 }
      );
    };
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

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  wingBind: 'folded',
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'preen', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'preen',
  strideHz: 1.95,
  sway: 0.048,
  lateral: 0.022,
  counter: 0.045,
  tailLag: 0.42,
  crestLag: 0.14,
  breathHz: 0.85,
  breath: 0.016,
  curiosity: 0.62,
  windup: 0.16,
  strike: 0.08,
  recovery: 0.2,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Delicate songbird perching feet pivot at y = 2 voxels, soles strictly at y = 0 (-2 * 0.0055 = -0.011m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((1.5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

const CHICKADEE_LEG_LIMITS = Object.freeze({
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.82, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.82, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'beak_tip',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((-1 * VOXEL_SIZE).toFixed(5)),
        Number((12 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'berry_charm',
      bone: 'torso',
      at: Object.freeze([
        0,
        Number((6 * VOXEL_SIZE).toFixed(5)),
        Number((12 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([
        0,
        Number((1 * VOXEL_SIZE).toFixed(5)),
        Number((-8 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Plump Songbird Axial Profile (Round Breast -> Short Neck -> Round Head)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-12, 16.0, 5.2, 5.0],
  [-6, 18.2, 8.6, 8.2],
  [2, 20.6, 10.6, 10.0],
  [9, 24.4, 9.6, 9.2],
  [14, 29.0, 7.6, 7.4],
  [18, 33.4, 8.2, 8.0],
  [24, 33.0, 6.2, 6.0],
  [28, 32.0, 2.8, 2.6],
  [31, 31.6, 1.4, 1.4],
]);

const MOUTH_LIP = (z) => 31.8 - Math.max(0, (z - 24) * 0.05);

function shadeChickadee(x, y, z, v, u) {
  // Small pointed charcoal songbird beak
  if (z >= 26) {
    return BEAK_DARK(x, y, z);
  }
  // Signature charcoal-black chickadee crown cap on top of head
  if (z >= 14 && z <= 25 && v > 0.36) {
    return CAP_CHARCOAL(x, y, z);
  }
  // Signature charcoal-black chin/throat bib below beak
  if (z >= 17 && z <= 25 && v < -0.32 && Math.abs(u) < 0.45) {
    return CAP_CHARCOAL(x, y, z);
  }
  // Crisp snowy-white cheek patches on sides of head
  if (z >= 15 && z <= 25 && v >= -0.32 && v <= 0.36 && Math.abs(u) > 0.32) {
    return CHEEK_WHITE;
  }
  // Plump snowy-white songbird breast & belly
  if (v < -0.18 && z < 17) {
    return SNOW_BELLY(x, y, z);
  }
  // Rich jade-emerald dorsal plumage with subtle mint shoulder highlights
  if (v > 0.56) {
    return ((z + Math.abs(x)) % 5 === 0) ? JADE_MINT(x, y, z) : JADE_DORSAL(x, y, z);
  }
  return v > 0.15 ? JADE_MID(x, y, z) : JADE_BASE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Folded Wing Layers, Mini Red-Berry Charm)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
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

function fillFeatherSheet(point, pA, pB, pC, steps = 16, shadeFn) {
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
      }
    }
  }
}

function addRedBerryNeckCharm(point) {
  // Braided brown cord wrapping around lower throat/breast (z ~ 11..15, y ~ 24..28)
  for (let i = 0; i < 20; i += 1) {
    const ang = (i / 20) * Math.PI * 2;
    const rx = 8.4;
    const ry = 7.4;
    const px = Math.round(Math.cos(ang) * rx);
    const py = Math.round(25.2 + Math.sin(ang) * 2.2);
    const pz = Math.round(11.5 + Math.sin(ang) * 2.8);
    if (Math.sin(ang) > -0.2) {
      point(px, py, pz, CORD_BROWN(px, py, pz));
      point(px, py - 1, pz, (i % 3 === 0) ? BEAD_GOLD(px, py - 1, pz) : CORD_BROWN(px, py - 1, pz));
    }
  }
  // Gold clasp bead & plump miniature red-berry pendant resting on snowy breast
  for (let dx = -1; dx <= 1; dx += 1) {
    point(dx, 24, 15, BEAD_GOLD(dx, 24, 15));
  }
  for (let dy = -2; dy <= 1; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -1; dz <= 2; dz += 1) {
        if (dx * dx + dy * dy + dz * dz <= 4.2) {
          const col = (dy >= 0 && dx >= 0) ? BERRY_ROSE : BERRY_RED;
          point(dx, 22 + dy, 15 + dz, col);
        }
      }
    }
  }
  // Tiny jade leaf accent beside the red berry
  point(2, 23, 15, JADE_MINT(2, 23, 15));
  point(3, 24, 15, JADE_BASE(3, 24, 15));
}

function fillSongbirdFoot(point, footX, footZ) {
  // Delicate 3-forward + 1-back perching songbird toes strictly grounded at y = 0..2
  point(footX, 2, footZ, LEG_SLATE(footX, 2, footZ));
  point(footX, 1, footZ, LEG_SLATE(footX, 1, footZ));
  point(footX, 0, footZ, LEG_SLATE(footX, 0, footZ));

  // 3 splayed forward toes resting on y = 0..1
  for (const [dx, dz] of [
    [-2, 3],
    [0, 4],
    [2, 3],
  ]) {
    fillTaperedTube(point, footX, 1, footZ, footX + dx, 0, footZ + dz, 0.75, 0.55, (x, y, z, t) =>
      t > 0.75 ? CLAW_SLATE(x, y, z) : LEG_SLATE(x, y, z),
    );
  }
  // Rear perching hallux toe resting on y = 0..1
  fillTaperedTube(point, footX, 1, footZ, footX, 0, footZ - 3, 0.75, 0.55, (x, y, z, t) =>
    t > 0.75 ? CLAW_SLATE(x, y, z) : LEG_SLATE(x, y, z),
  );
}

/* ============================================================================
 * 5. Articulated V3.2 Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 31.8, 24],
    lip: MOUTH_LIP,
    tip: 30,
    skin: shadeChickadee,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 10, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 10, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 16, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 16, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: CHICKADEE_LEG_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 23, tip: 29 },
    solve(n, t, clip) {
      const isFly = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide' || clip === 'land';
      const isChirp = clip === 'roar' || clip === 'special' || clip === 'attack_bite';

      if (n.name === 'jaw') {
        n.rotation.x += isChirp
          ? 0.42 * (0.5 + 0.5 * Math.sin(t * 14.0))
          : 0.04 * (0.5 + 0.5 * Math.sin(t * 3.2));
      } else if (n.name === 'head') {
        // Curious songbird head-tilt
        n.rotation.z += isChirp ? 0.16 * Math.sin(t * 5.0) : 0.12 * Math.sin(t * 2.1);
      } else if (n.name.startsWith('wing_')) {
        const s = n.name.includes('_R_') ? 1 : -1;
        const flap = isFly ? Math.sin(t * 14.0) : isGlide ? 0.12 * Math.sin(t * 3.0) : 0.04 * Math.sin(t * 2.6);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z += s * (isFly ? 0.55 * flap : isGlide ? 0.15 : -0.18 + 0.04 * flap);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z += s * (isFly ? 0.42 * Math.sin(t * 14.0 - 0.3) : isGlide ? 0.08 : -0.22);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z += s * (isFly ? 0.34 * Math.sin(t * 14.0 - 0.6) : isGlide ? 0.04 : -0.14);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z += s * (isFly ? 0.26 * Math.sin(t * 14.0 - 0.9) : 0.03 * flap);
        }
      } else if (n.name === 'tail_0') {
        n.rotation.x += 0.14 + 0.1 * Math.sin(t * 4.2);
      } else if (n.name === 'tail_1') {
        n.rotation.x += 0.08 * Math.sin(t * 4.2 - 0.4);
      } else if (n.name === 'tail_2') {
        n.rotation.x += 0.1 * Math.sin(t * 4.2 - 0.8);
      }
    },
  });

const _w14ResolveMat_LUT = [
  [16, 185, 129, 'feather', null],
  [5, 150, 105, 'feather', null],
  [6, 78, 59, 'feather', null],
  [167, 243, 208, 'feather', null],
  [248, 250, 252, 'feather', null],
  [255, 255, 255, 'feather', null],
  [15, 23, 42, 'feather', null],
  [56, 189, 248, 'feather', null],
  [16, 24, 43, 'plaster', null],
  [51, 65, 85, 'plaster', null],
  [100, 116, 139, 'scale', null],
  [120, 53, 15, 'fabric', null],
  [251, 191, 36, 'brass', null],
  [185, 28, 28, 'foliage', null],
  [244, 63, 94, 'foliage', null],
  [245, 64, 95, 'skin_living', null],
  [186, 29, 29, 'skin_living', null],
  [253, 164, 175, 'skin_living', null],
];
function _w14ResolveMat(bn, r, g, b, fallback) {
  let bestD = 1e9, bestM = fallback;
  for (let i = 0; i < _w14ResolveMat_LUT.length; i++) {
    const e = _w14ResolveMat_LUT[i];
    if (e[4] && !e[4].test(bn)) continue;
    const dr = r - e[0], dg = g - e[1], db = b - e[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; bestM = e[3]; if (d === 0) break; }
  }
  return bestM;
}
  _i6w14WrapRigMaterials(builder, 'feather', (bn, p) => _w14ResolveMat(bn, p.r, p.g, p.b, 'feather'));

  const add = sculptor(builder);

  // 1. Plump Lower Belly & Rump (`pelvis`, z = -12..-4)
  add('pelvis', 'root', [0, 17, -8], [-11, 10, -14], [11, 26, -1], ({ loft }) => {
    loft(BODY_PROFILE, -12, -4, shadeChickadee);
    pelvisToTorsoPlug.draw(loft, JADE_BASE);
  });

  // 2. Plump Snowy-Breasted & Jade-Backed Torso + Mini Red-Berry Neck Charm (`torso`, z = -4..10)
  add('torso', 'pelvis', [0, 20, -4], [-13, 10, -7], [13, 33, 18], ({ point, loft }) => {
    loft(BODY_PROFILE, -4, 10, shadeChickadee);
    torsoToPelvisPlug.draw(loft, JADE_BASE);
    torsoToNeckPlug.draw(loft, JADE_MID);
    addRedBerryNeckCharm(point);
  });

  // 3. Short Plump Chickadee Neck (`neck`, z = 10..16)
  add('neck', 'torso', [0, 26, 10], [-11, 18, 8], [11, 37, 19], ({ loft }) => {
    loft(BODY_PROFILE, 10, 16, shadeChickadee);
    neckToTorsoPlug.draw(loft, JADE_MID);
    neckToHeadPlug.draw(loft, SNOW_BELLY);
  });

  // 4. Round Chickadee Head: Charcoal Cap, Snowy Cheeks, Sparkling Eyes & Clean Upper Beak (`head`, z = 16..31)
  partMatOptB(builder.bone, 'head', 'neck', [0, 33, 16], [-10, 25, 13], [10, 43, 33], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 16, 31, (x, y, z, v, u) => {
      if (z >= 24 && y < 32) return null;
      return shadeChickadee(x, y, z, v, u);
    });
    headToNeckPlug.draw(loft, SNOW_BELLY);

    // Cute soft jade-charcoal crown fluff tuft on top of head
    fillTaperedTube(point, 0, 41, 18, 0, 42, 14, 1.8, 0.7, (x, y, z, t) =>
      t > 0.65 ? JADE_MINT(x, y, z) : CAP_CHARCOAL(x, y, z),
    );
    // Strictly enclosed interior throat bulkhead (z = 22..23) + interior-only vaulted palate (z = 25..26)
    for (let z = 22; z <= 23; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 30; y <= 34; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 25; z <= 26; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 34 : 32;
        for (let y = 26; y < yRoof; y++) clear(x, y, z);
        point(x, yRoof, z, ax === 0 ? ORAL_PALATE : BEAK_DARK(x, yRoof, z));
      }
      point(0, 35, z, CAP_CHARCOAL(0, 35, z));
    }

    // High-contrast bright amber chickadee eyes (`eye_cornea`, uniform 2x2x2 lodStep:2 bins, clear against black cap)
    for (const sx of [-1, 1]) {
      for (let dz = 24; dz <= 25; dz++) {
        for (let dy = 34; dy <= 35; dy++) {
          clear(sx * 6, dy, dz);
          clear(sx * 7, dy, dz);
        }
      }
      for (let dz = 22; dz <= 23; dz++) {
        for (let dy = 34; dy <= 35; dy++) {
          point(sx * 5, dy, dz, 0x0c1018);
          point(sx * 6, dy, dz, 0xffc233, 'eye_cornea');
          point(sx * 7, dy, dz, 0xffc233, 'eye_cornea');
        }
        // Crisp snowy white rim framing underside & outer edge against dark cap
        point(sx * 6, 33, dz, 0xf4f8fc, 1);
        point(sx * 7, 33, dz, 0xf4f8fc, 1);
        // Flush charcoal upper eyelid strictly at z=22..23
        point(sx * 6, 36, dz, 0x262f34, 'eyelid_skin');
        point(sx * 7, 36, dz, 0x262f34, 'eyelid_skin');
        point(sx * 6, 37, dz, 0x1a2024, 'eyelid_skin');
        point(sx * 7, 37, dz, 0x1a2024, 'eyelid_skin');
      }
    }
  });

  // 5. Delicate Lower Songbird Beak (`jaw` with interior-only tongue)
  partMatOptB(builder.bone, 'jaw', 'head', [0, 32, 22], [-4, 28, 22], [4, 33, 31], ({ point, clear, loft }) => {
    for (let z = 22; z <= 24; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 30; y <= 32; y++) point(x, y, z, CAP_CHARCOAL(x, y, z));
      }
    }
    loft(BODY_PROFILE, 24, 30, (x, y, z, v, u) => (y >= 32 ? null : shadeChickadee(x, y, z, v, u)));
    for (let z = 25; z <= 26; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax <= 1 ? 30 : 32;
        for (let y = yTop + 1; y <= 33; y++) clear(x, y, z);
        if (ax === 0) {
          point(0, 29, z, CAP_CHARCOAL(0, 29, z));
          point(0, 30, z, ORAL_TONGUE);
        } else {
          point(x, yTop, z, CAP_CHARCOAL(x, yTop, z));
          if (ax === 2) point(x, 31, z, CAP_CHARCOAL(x, 31, z));
        }
      }
    }
  });

  // 6. 4-Segment Articulated Folded Avian Wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const sh = [sx * 10, 24, 6];
    const el = [sx * 16, 25, 2];
    const wr = [sx * 24, 27, 4];
    const tip = [sx * 34, 24, -4];

    add(
      `wing_${sideName}_shoulder`,
      'torso',
      sh,
      [Math.min(sh[0], el[0]) - 3, 16, -6],
      [Math.max(sh[0], el[0]) + 3, 30, 10],
      ({ point }) => {
        fillTaperedTube(point, sh[0], sh[1], sh[2], el[0], el[1], el[2], 2.2, 1.7, (x, y, z) =>
          JADE_DORSAL(x, y, z),
        );
        fillFeatherSheet(point, sh, el, [sx * 11, 18, -4], 14, (x, y, z, u, v) =>
          v > 0.72 ? JADE_MINT(x, y, z) : JADE_MID(x, y, z),
        );
      },
    );

    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      el,
      [Math.min(el[0], wr[0]) - 3, 16, -8],
      [Math.max(el[0], wr[0]) + 3, 31, 9],
      ({ point }) => {
        fillTaperedTube(point, el[0], el[1], el[2], wr[0], wr[1], wr[2], 1.7, 1.3, (x, y, z) =>
          JADE_MID(x, y, z),
        );
        fillFeatherSheet(point, el, wr, [sx * 19, 18, -6], 16, (x, y, z, u, v) => {
          if (Math.abs(v - 0.5) < 0.08) return JADE_MINT(x, y, z); // Mint songbird wing-bar
          return v > 0.75 ? JADE_DORSAL(x, y, z) : JADE_BASE(x, y, z);
        });
      },
    );

    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      wr,
      [Math.min(wr[0], wr[0] + sx * 6) - 3, 17, -9],
      [Math.max(wr[0], wr[0] + sx * 6) + 3, 30, 8],
      ({ point }) => {
        const midTip = [sx * 29, 26, 1];
        fillTaperedTube(point, wr[0], wr[1], wr[2], midTip[0], midTip[1], midTip[2], 1.3, 1.0, (x, y, z) =>
          JADE_DORSAL(x, y, z),
        );
        fillFeatherSheet(point, wr, midTip, [sx * 25, 19, -7], 14, (x, y, z, u, v) =>
          v > 0.72 ? SKY_SPECKLE : JADE_MID(x, y, z),
        );
      },
    );

    const midTip = [sx * 29, 26, 1];
    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      midTip,
      [Math.min(midTip[0], tip[0]) - 3, 18, -10],
      [Math.max(midTip[0], tip[0]) + 3, 29, 5],
      ({ point }) => {
        fillTaperedTube(point, midTip[0], midTip[1], midTip[2], tip[0], tip[1], tip[2], 1.0, 0.55, (x, y, z, t) =>
          t > 0.65 ? SKY_SPECKLE : JADE_DORSAL(x, y, z),
        );
        fillFeatherSheet(point, midTip, tip, [sx * 31, 20, -8], 12, (x, y, z, u, v) =>
          v > 0.6 ? SKY_SPECKLE : JADE_BASE(x, y, z),
        );
      },
    );
  }

  // 7. 3-Segment Wagging Chickadee Tail with Sky-Blue Tip Speckles (`tail_0..tail_2`)
  add('tail_0', 'pelvis', [0, 17, -12], [-5, 13, -20], [5, 22, -10], ({ point }) => {
    fillTaperedTube(point, 0, 17, -11, 0, 18, -19, 2.6, 2.0, (x, y, z) =>
      JADE_DORSAL(x, y, z),
    );
  });

  add('tail_1', 'tail_0', [0, 18, -19], [-6, 15, -28], [6, 24, -17], ({ point }) => {
    for (const ox of [-2, 0, 2]) {
      fillTaperedTube(point, ox * 0.5, 18, -18, ox * 1.4, 20, -27, 1.3, 1.0, (x, y, z) =>
        JADE_MID(x, y, z),
      );
    }
  });

  add('tail_2', 'tail_1', [0, 20, -27], [-7, 17, -36], [7, 26, -25], ({ point }) => {
    for (const ox of [-4, -2, 0, 2, 4]) {
      fillTaperedTube(point, ox * 0.6, 20, -26, ox * 1.1, 22, -34, 1.0, 0.55, (x, y, z, t) =>
        t > 0.58 ? SKY_SPECKLE : t > 0.3 ? JADE_MINT(x, y, z) : JADE_DORSAL(x, y, z),
      );
    }
  });

  // 8. Slender Perching Songbird Legs & Feet (Grounded strictly at y = 0)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const hipX = sx * 4;
    const hipY = 12;
    const hipZ = 1;
    const kneeX = sx * 4;
    const kneeY = 7;
    const kneeZ = -1;
    const footX = sx * 4;
    const footZ = 1;

    add(
      `leg_${sideName}_upper`,
      'pelvis',
      [hipX, hipY, hipZ],
      [Math.min(hipX, 0) - 3, kneeY - 2, Math.min(hipZ, kneeZ) - 4],
      [Math.max(hipX, 0) + 3, hipY + 7, Math.max(hipZ, kneeZ) + 3],
      ({ point }) => {
        fillTaperedTube(point, hipX * 0.5, hipY + 5, hipZ - 1, hipX, hipY, hipZ, 2.6, 2.2, (x, y, z) =>
          SNOW_BELLY(x, y, z),
        );
        fillTaperedTube(point, hipX, hipY, hipZ, kneeX, kneeY, kneeZ, 2.2, 1.3, (x, y, z) =>
          y > kneeY + 2 ? SNOW_BELLY(x, y, z) : LEG_SLATE(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [kneeX, kneeY, kneeZ],
      [kneeX - 2, 2, Math.min(kneeZ, footZ) - 2],
      [kneeX + 2, kneeY + 2, Math.max(kneeZ, footZ) + 2],
      ({ point }) => {
        fillTaperedTube(point, kneeX, kneeY, kneeZ, footX, 2, footZ, 1.0, 0.85, (x, y, z) =>
          LEG_SLATE(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [footX, 2, footZ],
      [footX - 3, 0, footZ - 4],
      [footX + 3, 5, footZ + 5],
      ({ point }) => {
        fillSongbirdFoot(point, footX, footZ);
        for (let oy = 3; oy <= 4; oy++) {
          point(footX, oy, footZ, LEG_SLATE(footX, oy, footZ));
          point(footX - 1, oy, footZ, LEG_SLATE(footX - 1, oy, footZ));
          point(footX + 1, oy, footZ, LEG_SLATE(footX + 1, oy, footZ));
        }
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
  width: 0.39,
  height: 0.24,
  depth: 0.37,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 0.22, y: 0.23, z: 0.32 }),
    offset: Object.freeze({ x: 0, y: 0.115, z: -0.02 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 95000,
  maxTriangles: 65000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([0.36, 0.26, 0.42]),
  targetOffset: Object.freeze([0, 0.12, 0.02]),
  fov: 34,
});

export const CREATURE_META = Object.freeze({
  companionRole: 'companion',
  familyId: 'mountain_tit_companion',
  variantId: 'emerald_back_white_cheek_morph',
  appearanceSignature: 'morph_c9_jadeplume_chickadee_15shade',
  sizeTier: 'tiny_critter',
  bodySizeM: 0.19,
  rigCategory: 'avian',
  habitatMedium: 'air',
  dietType: 'omnivore',
  gaitStyle: 'perch_glide_hop',
  specialtyType: 'night_camp_bark_watch',
  sculptMode: 'jadeplume_chickadee',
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
  name: '翠羽小山雀',
  nameEn: 'Jade-Plumed Mountain Tit',
  lore: '翠环竹溪间偶见的翡翠背羽白颊小山雀，尾羽点缀天青微斑，颈挂迷你红果编绳坠，常停在旅人肩头叽喳引路。',
  category: 'pet',
  subCategory: 'rare_color_morph_avian',
  domain: 'pets',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'companion',
    'rare_morph',
    'jadeplume_chickadee',
    'tiny_critter',
    'avian',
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }


function _i6w14RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w14WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w14RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
