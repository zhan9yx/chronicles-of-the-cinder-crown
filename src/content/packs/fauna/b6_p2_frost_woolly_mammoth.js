/**
 * @file src/content/packs/fauna/b6_p2_frost_woolly_mammoth.js
 * Session 5 Phase 2 - Wave P2F07 Seat neon03:
 * `c2_fauna_frost_woolly_mammoth` (packId: `pack_c2_fauna_natural_wildlife`)
 * 冰原长毛猛犸象 / Frost Woolly Mammoth.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - High-domed woolly mammoth cranium and sloping shoulder-to-rump dorsal line
 *   continuously lofted via `axialProfile` + `sculptor` + `loftSocketPlug` across
 *   `pelvis -> torso -> neck -> head`, draped in layered shaggy deep-auburn brown
 *   fur skirts dusted with tundra frost and snow.
 * - Three-segment flexible prehensile trunk (`trunk_1 -> trunk_2 -> trunk_3`),
 *   grand double-curved banded ivory tusks with frost-dusted tips, small thick
 *   cold-adapted ears (`ear_L`, `ear_R`), and tufted short tail (`tail_0 -> tail_1`).
 * - Authentic lower oral cavity beneath the trunk base sculpted via `oralSculpt`
 *   with articulated `jaw` hinge (`oral: mouth.meta`).
 * - Four massive shaggy columnar pillar legs (`leg_{FL,FR,BL,BR}_upper/lower -> paw_{FL,FR,BL,BR}`)
 *   with cushioned soles strictly grounded at `y = 0` (`groundOffsetY = 0`) and
 *   calibrated `motionFit` (`preset: 'ungulate'`, `contacts: FL/FR/BL/BR`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "megafauna_proboscidean",
  archetype: "ungulate_quadruped",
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
      lashHex: '#221b18',
      eyelidHex: "#4e423a",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#f0be56",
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
        -0.375,
        -0.075,
        0.275
      ],
      "max": [
        -0.275,
        0.075,
        0.4
      ]
    },
    "center": [
      -0.3375,
      -0.0125,
      0.3375
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0be56",
    "eyelidHex": 4929578,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0be56",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.3,
        -0.075,
        0.275
      ],
      "max": [
        0.4,
        0.075,
        0.4
      ]
    },
    "center": [
      0.3625,
      -0.0125,
      0.3375
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0be56",
    "eyelidHex": 4929578,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0be56",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c2_fauna_frost_woolly_mammoth';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE = 0.025; // 2.5cm per voxel (~2.45m tall Ice Age mammoth)

/* ============================================================================
 * 1. Coherent Woolly Coat, Frost Dusting & Banded Ivory Palettes
 * ========================================================================== */

const FUR_MAIN = paint('fur', 0x523120);
const FUR_AUBURN = paint('fur', 0x6b3d26);
const FUR_DARK = paint('fur', 0x361f14);
const FUR_SKIRT = paint('fur', 0x452819);
const FROST_DUST = paint('plaster', 0xc9dce6);
const SNOW_TIP = 0xe8f4fa;
const TUSK_IVORY = paint('ashlar', 0xece3ce);
const TUSK_RING = paint('ashlar', 0xc7b99e);
const SKIN_TRUNK = paint('scale', 0x47342b);
const NAIL_HORN = paint('ashlar', 0x2c2623);
const EYE_DARK = 0x1a1310;
const EYE_GLINT = 0xe6eff5;

const ORAL_GUM = 0x874b54;
const ORAL_PALATE = 0x9e5c66;
const ORAL_TONGUE = 0xb86c77;

/* ============================================================================
 * 2. Mammoth Motion Profile, Heavy Contact Fit & Action Repertoire
 * ========================================================================== */

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'eye_L' || name === 'eye_R') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) {
        eyeG.clear(lx, ly, lz);
        eyeG.set(lx, ly, lz, 0x161414, 1);
        eyeG.set(lx, ly, lz, c, mat);
      }
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  return { part, eyeSet, eyeBox };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'warm_amber',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.375, -0.075, 0.275]),
      max: Object.freeze([-0.275, 0.075, 0.4]),
    }),
    center: Object.freeze([-0.3375, -0.0125, 0.3375]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.025,
    pupilShape: 'HorizontalRect',
    irisHex: 0x5c3a1e,
    eyelidHex: 0x4b382a,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.3, -0.075, 0.275]),
      max: Object.freeze([0.4, 0.075, 0.4]),
    }),
    center: Object.freeze([0.3625, -0.0125, 0.3375]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.025,
    pupilShape: 'HorizontalRect',
    irisHex: 0x5c3a1e,
    eyelidHex: 0x4b382a,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'colossal_boss',
  idle: 'graze',
  strideHz: 0.84,
  sway: 0.042,
  lateral: 0.02,
  counter: 0.055,
  tailLag: 0.6,
  crestLag: 0.25,
  breathHz: 0.32,
  breath: 0.016,
  curiosity: 0.14,
  windup: 0.68,
  strike: 0.24,
  recovery: 0.72,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'attack_claw_l',
  'attack_claw_r',
  'graze',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

// All four pillar foot pivots sit at y = 10 voxels, cushioned soles strictly at y = 0 (-10 * 0.025 = -0.25m)
const SOLE_Y_M = Number((-10 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-4 * VOXEL_SIZE).toFixed(5)), Number((18 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'trunk_tip',
      bone: 'trunk_3',
      at: Object.freeze([0, Number((-10 * VOXEL_SIZE).toFixed(5)), Number((5 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Axial Spine Profile (Sloped Rump -> Shoulder Hump -> High Dome)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-46, 52.0, 7.5, 7.5],
  [-34, 57.0, 17.5, 16.5],
  [-20, 61.0, 21.0, 19.5],
  [-8, 64.0, 23.0, 21.5],
  [6, 68.0, 25.0, 23.5],
  [20, 72.0, 25.8, 24.5],
  [30, 70.0, 20.5, 20.5],
  [38, 72.0, 17.2, 18.5],
  [46, 75.0, 16.2, 21.5],
  [52, 68.0, 13.4, 15.5],
  [58, 60.0, 9.2, 9.5],
]);

const MOUTH_LIP = (z) => 56.5 - Math.max(0, (z - 44) * 0.12);

function shadeMammothCoat(x, y, z, v) {
  // Frost and snow dusting across the high shoulder crest and dorsal ridge
  if (v > 0.78) {
    return ((x * 5 + z * 3) & 3) === 0 ? SNOW_TIP : FROST_DUST(x, y, z);
  }
  if (v > 0.56 && ((x + z) & 3) === 0) return FROST_DUST(x, y, z);
  // Shaggy layered auburn-brown wool with darker undercoat
  if (v < -0.45) return FUR_DARK(x, y, z);
  if (((x + y + z) & 3) === 0) return FUR_AUBURN(x, y, z);
  return FUR_MAIN(x, y, z);
}

function shadeHeadCoat(x, y, z, v) {
  const ax = Math.abs(x);
  // Small dark eyes tucked beneath thick shaggy brow fur
  if (z >= 49 && z <= 51 && ax >= 11 && ax <= 12 && y >= 70 && y <= 71) {
    return z === 51 && y === 71 && ax === 11 ? EYE_GLINT : EYE_DARK;
  }
  // Snow-dusted domed woolly crown
  if (v > 0.74) return ((x + z) & 1) === 0 ? FROST_DUST(x, y, z) : SNOW_TIP;
  if (v > 0.45) return FUR_AUBURN(x, y, z);
  if (v < -0.45) return FUR_DARK(x, y, z);
  return FUR_MAIN(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Columnar Limbs, Shaggy Skirt & Curved Tusks)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.3));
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

/* ============================================================================
 * 5. Articulated Woolly Mammoth Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 56, 44],
    lip: MOUTH_LIP,
    tip: 57,
    skin: shadeHeadCoat,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis <-> torso <-> neck <-> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -8, 1, 0.32, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -8, -1, 0.32, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 30, 1, 0.32, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 30, -1, 0.32, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 38, 1, 0.32, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 38, -1, 0.32, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      // Expressive flexible prehensile trunk animation (foraging sway, stomp curl, trumpet raise)
      if (n.name === 'trunk_1') {
        if (clip === 'roar' || clip === 'special') {
          n.rotation.x -= 0.72 + 0.14 * Math.sin(t * 5.2);
        } else if (clip === 'attack_stomp' || clip === 'attack') {
          n.rotation.x -= 0.45 * Math.sin(t * 4.5);
        } else if (clip === 'graze' || clip === 'idle') {
          n.rotation.x += 0.18 + 0.10 * Math.sin(t * 1.4);
          n.rotation.y += 0.16 * Math.sin(t * 0.9);
        } else {
          n.rotation.x += 0.12 * Math.sin(t * 2.2);
          n.rotation.y += 0.10 * Math.cos(t * 1.6);
        }
      } else if (n.name === 'trunk_2') {
        if (clip === 'roar' || clip === 'special') {
          n.rotation.x -= 0.52 + 0.16 * Math.sin(t * 5.2 - 0.5);
        } else {
          n.rotation.x += 0.20 * Math.sin(t * 1.8 - 0.6);
          n.rotation.z += 0.12 * Math.cos(t * 1.3);
        }
      } else if (n.name === 'trunk_3') {
        if (clip === 'roar' || clip === 'special') {
          n.rotation.x -= 0.42 + 0.18 * Math.sin(t * 5.2 - 1.0);
        } else {
          n.rotation.x += 0.28 + 0.18 * Math.sin(t * 2.1 - 1.1);
        }
      }
    },
  });

  const { part: add, eyeBox } = createEyeSculptor(builder);

  // 1. Torso: Towering Sloping Woolly Shoulder Hump + Layered Hanging Fur Skirt
  add('torso', 'root', [0, 68, 10], [-28, 28, -20], [28, 98, 40], ({ point, loft }) => {
    loft(BODY_PROFILE, -8, 30, shadeMammothCoat);
    torsoToPelvisPlug.draw(loft, FUR_DARK);
    torsoToNeckPlug.draw(loft, FUR_DARK);
    for (const sx of [-1, 1]) {
      fillTaperedLimb(point, sx * 13, 56, 16, sx * 16, 44, 16, 10.5, 9.8, (x, y, z) => FUR_DARK(x, y, z));
    }

    // Layered hanging shaggy woolly fur skirt along lower flanks (y = 30..46)
    for (let z = -6; z <= 26; z += 1) {
      const [cy, rx, ry] = BODY_PROFILE(z);
      const baseDropY = Math.round(cy - ry + 4);
      for (const sx of [-1, 1]) {
        const edgeX = Math.round(sx * (rx - 1));
        const lockLen = 9 + ((Math.abs(z * 7 + sx * 3)) % 5);
        for (let dy = 0; dy <= lockLen; dy += 1) {
          const y = baseDropY - dy;
          if (y < 29) continue;
          const isFrostTip = dy >= lockLen - 1 && (z & 1) === 0;
          const col = isFrostTip
            ? FROST_DUST(edgeX, y, z)
            : dy > lockLen - 3
              ? FUR_DARK(edgeX, y, z)
              : FUR_SKIRT(edgeX, y, z);
          point(edgeX, y, z, col);
          point(edgeX - sx, y, z, FUR_SKIRT(edgeX - sx, y, z));
        }
      }
    }
  });

  // 2. Pelvis: Sloped Woolly Hindquarters + Hanging Rear Fur Fringe
  add('pelvis', 'torso', [0, 61, -8], [-24, 30, -48], [24, 86, 4], ({ point, loft }) => {
    loft(BODY_PROFILE, -46, -8, shadeMammothCoat);
    pelvisToTorsoPlug.draw(loft, FUR_DARK);

    for (let z = -38; z <= -10; z += 1) {
      const [cy, rx, ry] = BODY_PROFILE(z);
      const baseDropY = Math.round(cy - ry + 4);
      for (const sx of [-1, 1]) {
        const edgeX = Math.round(sx * (rx - 1));
        const lockLen = 7 + (Math.abs(z * 5) % 4);
        for (let dy = 0; dy <= lockLen; dy += 1) {
          const y = baseDropY - dy;
          if (y < 31) continue;
          point(edgeX, y, z, dy >= lockLen - 1 ? FROST_DUST(edgeX, y, z) : FUR_SKIRT(edgeX, y, z));
          point(edgeX - sx, y, z, FUR_DARK(edgeX - sx, y, z));
        }
      }
    }
  });

  // 3. Neck: Short Thick Shaggy Mammoth Neck
  add('neck', 'torso', [0, 70, 30], [-22, 46, 20], [22, 95, 48], ({ loft }) => {
    loft(BODY_PROFILE, 30, 38, shadeMammothCoat);
    neckToTorsoPlug.draw(loft, FUR_DARK);
    neckToHeadPlug.draw(loft, FUR_DARK);
  });

  // 4. Head: High-Domed Mammoth Cranium, Oral Vault & Grand Double-Curved Ivory Tusks
  add('head', 'neck', [0, 72, 38], [-32, 38, 28], [32, 99, 98], ({ point, loft }) => {
    loft(BODY_PROFILE, 38, 58, (x, y, z, v, u, depth) => {
      if (z >= 51 && z <= 54 && Math.abs(x) <= 2) {
        const yRoof = Math.abs(x) <= 1 ? 58 : 56;
        if (y < yRoof) return null;
      }
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === ORAL_PALATE || col === ORAL_GUM) {
        return shadeHeadCoat(x, y, z, v, u, depth);
      }
      return col;
    });
    // Interior-only throat bulkhead (z = 45..46) wrapped below/sides in shaggy head fur
    for (let z = 45; z <= 46; z++) {
      for (let x = -3; x <= 3; x++) point(x, 53, z, FUR_DARK(x, 53, z));
      for (let y = 54; y <= 58; y++) {
        for (const sx of [-3, 3]) point(sx, y, z, FUR_DARK(sx, y, z));
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
      }
    }
    // Interior-only vaulted palate roof (z = 51..54) flanked by natural fur cheek walls
    for (let z = 51; z <= 54; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 56; y <= 58; y++) point(sx, y, z, FUR_DARK(sx, y, z));
      }
      for (let x = -1; x <= 1; x++) {
        point(x, 58, z, x === 0 ? ORAL_PALATE : FUR_DARK(x, 58, z));
        point(x, 59, z, FUR_MAIN(x, 59, z));
      }
    }
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, FUR_DARK);
    // Expressive dark mammoth eyes (`eye_cornea`) framed beneath thick shaggy brow ridges (`eyelid_skin`)
    for (const s of [-1, 1]) {
      eyeBox(s * 12, 73, 49, s * 15, 74, 53, FUR_DARK, 'eyelid_skin');
      eyeBox(s * 12, 69, 49, s * 15, 69, 53, FUR_DARK, 'eyelid_skin');
      eyeBox(s * 13, 70, 50, s * 15, 72, 52, (x, y, z) => (
        z === 52 && y === 72 && Math.abs(x) === 15 ? EYE_GLINT : EYE_DARK
      ), 'eye_cornea');
    }

    // Grand double-curved woolly mammoth ivory tusks with growth rings and frost-dusted tips
    for (const sx of [-1, 1]) {
      const tuskPts = [
        [sx * 8, 58, 54, 3.6],
        [sx * 14, 49, 64, 3.2],
        [sx * 22, 44, 76, 2.7],
        [sx * 27, 50, 88, 2.2],
        [sx * 24, 62, 95, 1.6],
        [sx * 16, 72, 93, 0.9],
      ];
      for (let i = 1; i < tuskPts.length; i += 1) {
        const [x0, y0, z0, r0] = tuskPts[i - 1];
        const [x1, y1, z1, r1] = tuskPts[i];
        fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, (x, y, z, t) => {
          if (i === tuskPts.length - 1 && t > 0.45) return SNOW_TIP;
          return (Math.round(z) % 5 === 0) ? TUSK_RING(x, y, z) : TUSK_IVORY(x, y, z);
        });
      }
    }
  });

  // 5. Jaw: Articulated Lower Oral Cavity Beneath Trunk Base
  add('jaw', 'head', [0, 56, 44], [-13, 48, 40], [13, 60, 58], ({ point, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-1.884, 56, 44, 1.25], [1.884, 56, 44, 1.25]], FUR_DARK);
    loft(BODY_PROFILE, 43, 57, (x, y, z, v, u, depth) => {
      if (z >= 51 && z <= 54 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 55 : 53;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === ORAL_TONGUE || col === ORAL_GUM) {
        return shadeHeadCoat(x, y, z, v, u, depth);
      }
      return col;
    });
    for (let z = 51; z <= 54; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 52; y <= 55; y++) point(sx, y, z, FUR_DARK(sx, y, z));
      }
      for (let x = -1; x <= 1; x++) {
        point(x, 52, z, FUR_DARK(x, 52, z));
        point(x, 53, z, x === 0 ? ORAL_TONGUE : FUR_DARK(x, 53, z));
      }
    }
    for (let z = 55; z <= 56; z++) {
      for (let x = -2; x <= 2; x++) point(x, 53, z, FUR_DARK(x, 53, z));
    }
    mouth.dentition({ point }, false);
  });

  // 6. Small Thick Cold-Adapted Mammoth Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 15;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 76, 42],
      [ex - 7, 64, 36],
      [ex + 7, 84, 46],
      ({ point }) => {
        for (let dy = -9; dy <= 5; dy += 1) {
          const halfZ = Math.max(1, Math.round(3.5 * Math.cos((dy / 11) * Math.PI * 0.45)));
          for (let dz = -halfZ; dz <= halfZ; dz += 1) {
            for (let dx = -2; dx <= 2; dx += 1) {
              const px = ex + sx * 2 + dx;
              const isFrostRim = dy >= 3 || Math.abs(dz) === halfZ;
              point(px, 76 + dy, 42 + dz, isFrostRim ? FROST_DUST(px, 76 + dy, 42 + dz) : FUR_DARK(px, 76 + dy, 42 + dz));
            }
          }
        }
      },
    );
  }

  // 7. Three-Segment Flexible Prehensile Trunk (`trunk_1 -> trunk_2 -> trunk_3`)
  add('trunk_1', 'head', [0, 62, 56], [-8, 40, 50], [8, 69, 71], ({ point }) => {
    fillTaperedLimb(point, 0, 63, 55, 0, 44, 66, 5.6, 4.3, (x, y, z) =>
      y % 4 === 0 ? FUR_DARK(x, y, z) : z > 62 ? FUR_AUBURN(x, y, z) : SKIN_TRUNK(x, y, z),
    );
  });

  add('trunk_2', 'trunk_1', [0, 44, 66], [-7, 22, 60], [7, 48, 74], ({ point }) => {
    fillTaperedLimb(point, 0, 45, 66, 0, 26, 68, 4.4, 3.3, (x, y, z) =>
      y % 3 === 0 ? FUR_DARK(x, y, z) : SKIN_TRUNK(x, y, z),
    );
  });

  add('trunk_3', 'trunk_2', [0, 26, 68], [-6, 11, 63], [6, 30, 77], ({ point }) => {
    fillTaperedLimb(point, 0, 27, 68, 0, 15, 72, 3.3, 2.2, (x, y, z, t) =>
      t > 0.7 ? SKIN_TRUNK(x, y, z) : FUR_DARK(x, y, z),
    );
    // Two-lipped prehensile woolly mammoth trunk tip
    fillTaperedLimb(point, 0, 15, 72, 0, 13, 75, 1.4, 0.8, (x, y, z) => SKIN_TRUNK(x, y, z));
    fillTaperedLimb(point, 0, 15, 72, 0, 16, 75, 1.2, 0.7, (x, y, z) => FROST_DUST(x, y, z));
  });

  // 8. Tufted Short Mammoth Tail (`tail_0 -> tail_1`)
  add('tail_0', 'pelvis', [0, 52, -44], [-5, 34, -55], [5, 56, -40], ({ point }) => {
    fillTaperedLimb(point, 0, 53, -43, 0, 38, -51, 3.0, 2.0, (x, y, z) => FUR_MAIN(x, y, z));
  });

  add('tail_1', 'tail_0', [0, 38, -51], [-5, 22, -59], [5, 42, -47], ({ point }) => {
    fillTaperedLimb(point, 0, 39, -51, 0, 25, -55, 2.0, 2.9, (x, y, z, t) =>
      t > 0.75 ? FROST_DUST(x, y, z) : FUR_DARK(x, y, z),
    );
  });

  // 9. Four Massive Shaggy Columnar Pillar Legs (`leg_{FL,FR,BL,BR}_upper/lower -> paw_{FL,FR,BL,BR}`)
  const legSpecs = [
    { side: 'FL', lx: -16, lz: 16, hipY: 46, kneeY: 25, rTop: 9.2, rMid: 7.4 },
    { side: 'FR', lx: 16, lz: 16, hipY: 46, kneeY: 25, rTop: 9.2, rMid: 7.4 },
    { side: 'BL', lx: -15, lz: -26, hipY: 45, kneeY: 25, rTop: 9.6, rMid: 7.4 },
    { side: 'BR', lx: 15, lz: -26, hipY: 45, kneeY: 25, rTop: 9.6, rMid: 7.4 },
  ];

  for (const leg of legSpecs) {
    const { side, lx, lz, hipY, kneeY, rTop, rMid } = leg;

    const sxIn = lx < 0 ? 1 : -1;
    add(
      `leg_${side}_upper`,
      side.startsWith('F') ? 'torso' : 'pelvis',
      [lx, hipY, lz],
      [lx - 13, kneeY - 4, lz - 12],
      [lx + 13, hipY + 16, lz + 12],
      ({ point }) => {
        fillTaperedLimb(point, lx + sxIn * 4, hipY + 11, lz, lx, hipY + 4, lz, rTop + 1.2, rTop, (x, y, z) =>
          FUR_DARK(x, y, z),
        );
        fillTaperedLimb(point, lx, hipY + 7, lz, lx, kneeY - 2, lz, rTop, rMid, (x, y, z, t) =>
          t > 0.65 ? FUR_DARK(x, y, z) : FUR_MAIN(x, y, z),
        );
      },
    );

    add(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, kneeY, lz],
      [lx - 10, 6, lz - 10],
      [lx + 10, kneeY + 5, lz + 10],
      ({ point }) => {
        fillTaperedLimb(point, lx, kneeY + 3, lz, lx, 8, lz, rMid + 0.3, 6.6, (x, y, z, t) =>
          t > 0.78 ? FROST_DUST(x, y, z) : FUR_SKIRT(x, y, z),
        );
      },
    );

    // Broad Cushioned Pillar Foot strictly grounded at y = 0 with 4 stout keratin toenails
    add(
      `paw_${side}`,
      `leg_${side}_lower`,
      [lx, 10, lz],
      [lx - 10, 0, lz - 10],
      [lx + 10, 14, lz + 11],
      ({ point }) => {
        // Thick shaggy ankle overlap into leg_lower
        fillTaperedLimb(point, lx, 12, lz, lx, 5, lz, 6.8, 7.2, (x, y, z) =>
          y >= 9 ? FUR_DARK(x, y, z) : FUR_SKIRT(x, y, z),
        );
        // Broad flat cylindrical cushioned sole strictly at y = 0..5
        for (let y = 0; y <= 5; y += 1) {
          const r = 7.4 - y * 0.1;
          for (let dz = -8; dz <= 8; dz += 1) {
            for (let dx = -8; dx <= 8; dx += 1) {
              if (dx * dx + dz * dz <= r * r) {
                const col = y === 0 ? NAIL_HORN(lx + dx, y, lz + dz) : SKIN_TRUNK(lx + dx, y, lz + dz);
                point(lx + dx, y, lz + dz, col);
              }
            }
          }
        }
        // Four broad rounded mammoth toenails along the front rim (y = 0..2)
        for (const tx of [-4.2, -1.4, 1.4, 4.2]) {
          for (let z = lz + 6; z <= lz + 9; z += 1) {
            for (let y = 0; y <= 2; y += 1) {
              for (let dx = -1; dx <= 1; dx += 1) {
                point(Math.round(lx + tx + dx), y, z, NAIL_HORN(Math.round(lx + tx + dx), y, z));
              }
            }
          }
        }
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Asset Entry & Lazy Factory Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.76, y: 0, z: -1.96 }),
  max: Object.freeze({ x: 0.76, y: 2.48, z: 1.96 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.72, y: 0, z: -1.30 }),
      max: Object.freeze({ x: 0.72, y: 2.45, z: 1.55 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-4 * VOXEL_SIZE).toFixed(5)), Number((18 * VOXEL_SIZE).toFixed(5))]),
  }),
  trunk_tip: Object.freeze({
    bone: 'trunk_3',
    offset: Object.freeze([0, Number((-10 * VOXEL_SIZE).toFixed(5)), Number((5 * VOXEL_SIZE).toFixed(5))]),
  }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 240000,
  maxDrawCalls: 28,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c2_fauna_frost_woolly_mammoth',
  kind: 'creature_portrait',
  coatHex: 0x523120,
  tuskHex: 0xece3ce,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'colossal',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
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
}

function _w8aOrig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '冰原长毛猛犸象',
    nameEn: 'Frost Woolly Mammoth',
    lore: '驰骋极北冻土冰原的远古巨兽，高耸圆顶颅骨与斜坡肩背覆满霜雪长毛裙摆，双弧弯曲象牙与三段灵活长鼻可掘雪觅食与昂首长鸣。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'natural_wildlife', 'mammoth', 'tundra', 'heavy_quadruped'],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '冰原长毛猛犸象',
  nameEn: 'Frost Woolly Mammoth',
  lore: '驰骋极北冻土冰原的远古巨兽，高耸圆顶颅骨与斜坡肩背覆满霜雪长毛裙摆，双弧弯曲象牙与三段灵活长鼻可掘雪觅食与昂首长鸣。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'natural_wildlife',
    'mammoth',
    'tundra',
    'heavy_quadruped',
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
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
