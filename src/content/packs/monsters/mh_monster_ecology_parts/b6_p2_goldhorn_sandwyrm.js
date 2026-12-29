
function _semWrapRigBones(rigObj, bonePrimaryFn, hexTable, overrideFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const bn = String(bName || '');
      const primary = bonePrimaryFn(bn);
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      const out = sculptFn(g, ...rest);
      if (g && g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          let mk = overrideFn ? overrideFn(bn, rgb) : null;
          if (!mk) {
            let bestDist = Infinity;
            mk = primary;
            const r = (rgb >> 16) & 255, gr = (rgb >> 8) & 255, b = rgb & 255;
            for (let j = 0; j < hexTable.length; j += 1) {
              const hx = hexTable[j][0];
              const dr = r - ((hx >> 16) & 255);
              const dg = gr - ((hx >> 8) & 255);
              const db = b - (hx & 255);
              const d = dr * dr + dg * dg + db * db;
              if (d < bestDist) {
                bestDist = d;
                mk = hexTable[j][1];
              }
            }
          }
          if (mk === 'eye_cornea' || mk === 'eyelid_skin') continue;
          if (mk && mk !== primary) {
            g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
          }
        }
      }
      return out;
    }
  );
  return rigObj;
}

/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_goldhorn_sandwyrm.js
 * Session 5 Phase 2 - Wave P2F28 Seat neon03:
 * `c6_mhe_goldhorn_sandwyrm` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 金角沙蛟 / Goldhorn Dune Sandwyrm.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Colossal desert burrowing sandwyrm lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across overlapping ochre-sand and burnished
 *   bronze armor scales, pale grooved dune-gliding belly plates, and a wedge
 *   ramming skull crowned with twin heavy curved golden horns (`horn_L`, `horn_R`).
 * - 9-segment flexible serpentine spine chain
 *   (`spine_0 -> spine_1 -> spine_2 -> spine_3 -> spine_4 -> tail_0 -> tail_1 -> tail_2 -> tail_3`)
 *   terminating in a broad bladed sand-spade tail paddle.
 * - Powerful articulated sand-chewing jaws sculpted via `oralSculpt`
 *   (`oral: mouth.meta`) for breaching lunges and tremors.
 * - Heavy shovel-clawed burrowing forelimbs (`arm_{L,R}_upper -> arm_{L,R}_lower -> claw_{L,R}`)
 *   strictly grounded at `y = 0` (`groundOffsetY = 0`) with `motionFit`
 *   (`preset: 'humanoid'`, L/R forelimb contacts + `muzzle` and `tail_spade` anchors).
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
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "draconic_wyrm_serpent",
  archetype: "serpentine_limbless",
  intelligenceTier: "Medium",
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
      eyelidHex: "#36382c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f2b830",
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
        -0.161,
        0.046,
        0.23
      ],
      "max": [
        -0.138,
        0.092,
        0.276
      ]
    },
    "center": [
      -0.1495,
      0.069,
      0.253
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.023,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8a428",
    "eyelidHex": "#4e3c28",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8a428",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.161,
        0.046,
        0.23
      ],
      "max": [
        0.184,
        0.092,
        0.276
      ]
    },
    "center": [
      0.1725,
      0.069,
      0.253
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.023,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8a428",
    "eyelidHex": "#4e3c28",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8a428",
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


export const ASSET_ID = 'c6_mhe_goldhorn_sandwyrm';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE = 0.023; // 23mm per voxel (~3.15m long, ~1.35m wide, ~0.95m tall)

/* ============================================================================
 * 1. Coherent Desert Bronze Scale, Golden Horn & Dune Belly Palettes
 * ========================================================================== */

const SCALE_OCHRE = paint('ashlar', 0xb68b4c);
const SCALE_BRONZE = paint('ashlar', 0x865d2e);
const SCALE_UMBER = paint('ashlar', 0x54391c);
const SCALE_CREST = paint('ashlar', 0xcfa45e);
const BELLY_DUNE = paint('fur', 0xe2cda0);
const BELLY_RIB = paint('fur', 0xc9b07e);
const HORN_GOLD = paint('ashlar', 0xe8b938);
const HORN_BRIGHT = paint('ashlar', 0xf8d868);
const HORN_BAND = paint('ashlar', 0x996d1e);
const CLAW_BRONZE = paint('ashlar', 0x3c2c1c);
const SPADE_EDGE = paint('ashlar', 0xd6ae5c);
const EYE_AMBER = 0xff981a;
const EYE_PUPIL = 0x14100c;

const ORAL_GUM = 0x9e4e4a;
const ORAL_PALATE = 0xb86660;
const ORAL_TONGUE = 0xcc7268;

/* ============================================================================
 * 2. Serpentine Sandwyrm Motion Profile, Forelimb Contact Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.72, nightGlow: 0.55, moodTint: 'predator_gold' });

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.161, 0.023, 0.207]),
      max: Object.freeze([-0.115, 0.115, 0.299]),
    }),
    center: Object.freeze([-0.138, 0.069, 0.253]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.023,
    pupilShape: 'VerticalSlit',
    irisHex: '#e8a428',
    eyelidHex: '#4e3c28',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.138, 0.023, 0.207]),
      max: Object.freeze([0.184, 0.115, 0.299]),
    }),
    center: Object.freeze([0.161, 0.069, 0.253]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.023,
    pupilShape: 'VerticalSlit',
    irisHex: '#e8a428',
    eyelidHex: '#4e3c28',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'serpentine',
  idle: 'coil',
  strideHz: 1.48,
  sway: 0.095,
  lateral: 0.052,
  counter: 0.064,
  tailLag: 0.74,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.012,
  curiosity: 0.28,
  windup: 0.3,
  strike: 0.14,
  recovery: 0.34,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'attack_breach_slam',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Shovel foreclaw pivots sit at y = 3 voxels, soles strictly at y = 0 (-3 * 0.023 = -0.069m)
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((4 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['arm_L_upper', 'arm_L_lower', 'claw_L']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['arm_R_upper', 'arm_R_lower', 'claw_R']),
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
        Number((-1.0 * VOXEL_SIZE).toFixed(5)),
        Number((18 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'tail_spade',
      bone: 'tail_3',
      at: Object.freeze([
        0,
        0,
        Number((-13 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Long-Bodied Sandwyrm Axial Profile (Tail Base -> Ramming Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-62, 6.2, 4.2, 3.6],
  [-48, 7.2, 5.8, 4.8],
  [-34, 8.2, 7.4, 6.2],
  [-20, 9.0, 8.8, 7.4],
  [-6, 9.6, 10.2, 8.6],
  [8, 10.4, 11.2, 9.4],
  [22, 12.2, 11.4, 9.6],
  [34, 14.5, 9.8, 8.4],
  [44, 15.2, 8.4, 6.8],
  [52, 14.4, 5.8, 4.8],
  [58, 13.8, 3.6, 3.2],
]);

const MOUTH_LIP = (z) => 13.4 - Math.max(0, (z - 44) * 0.08);

function shadeSandwyrmScale(x, y, z, v, u) {
  // Grooved sand-gliding pale belly plates
  if (v < -0.42) {
    return Math.abs(z % 3) === 0 ? BELLY_RIB(x, y, z) : BELLY_DUNE(x, y, z);
  }
  // Overlapping lamellar bronze-ochre scale rings along the elongated body
  const ring = Math.abs((z + Math.floor(Math.abs(x) * 0.4)) % 5);
  if (ring === 0) {
    return SCALE_UMBER(x, y, z);
  }
  if (v > 0.48) {
    return ring === 2 ? SCALE_CREST(x, y, z) : SCALE_BRONZE(x, y, z);
  }
  return Math.abs(u) > 0.65 && ring === 3
    ? SCALE_BRONZE(x, y, z)
    : SCALE_OCHRE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Spiral Golden Horns, Shovel Foreclaws)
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

function addDorsalBronzeFin(point, zStart, zEnd, yBase, height) {
  for (let z = zStart; z <= zEnd; z += 1) {
    const u = (z - zStart) / Math.max(1, zEnd - zStart);
    const h = Math.max(1, Math.round(height * Math.sin(u * Math.PI)));
    for (let i = 0; i <= h; i += 1) {
      const py = yBase + i;
      const col = i === h
        ? HORN_GOLD(0, py, z)
        : i > h * 0.5
          ? SCALE_CREST(0, py, z)
          : SCALE_BRONZE(0, py, z);
      point(0, py, z, col);
      if (i <= 1) {
        point(-1, py, z, SCALE_UMBER(-1, py, z));
        point(1, py, z, SCALE_UMBER(1, py, z));
      }
    }
  }
}

function fillShovelForeclaw(point, clawX, clawZ, sx) {
  // Broad muscular digging palm strictly grounded at y = 0..3
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dz = -2; dz <= 4; dz += 1) {
      if (dx * dx + (dz - 1) * (dz - 1) <= 18) {
        for (let y = 0; y <= 3; y += 1) {
          const col = y === 3
            ? SCALE_BRONZE(clawX + dx, y, clawZ + dz)
            : y === 0
              ? CLAW_BRONZE(clawX + dx, y, clawZ + dz)
              : SCALE_OCHRE(clawX + dx, y, clawZ + dz);
          point(clawX + dx, y, clawZ + dz, col);
        }
      }
    }
  }

  // Three heavy broad shovel claws projecting forward and slightly outward at y = 0
  const blades = [
    [sx * 4, 8],
    [sx * 1, 9],
    [-sx * 2, 8],
  ];
  for (const [tx, tz] of blades) {
    const steps = 8;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const px = Math.round(clawX + tx * t);
      const pz = Math.round(clawZ + tz * t);
      const isBlade = t > 0.45;
      const col = isBlade
        ? (t > 0.78 ? HORN_GOLD(px, 0, pz) : CLAW_BRONZE(px, 0, pz))
        : SCALE_BRONZE(px, 0, pz);
      point(px, 0, pz, col);
      point(px + sx, 0, pz, col);
      if (t < 0.7) {
        point(px, 1, pz, isBlade ? CLAW_BRONZE(px, 1, pz) : SCALE_OCHRE(px, 1, pz));
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Goldhorn Dune Sandwyrm Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 13.2, 43],
    lip: MOUTH_LIP,
    tip: 57,
    skin: shadeSandwyrmScale,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across head + spine_0..spine_4 + tail_0..tail_2
  const s0ToHeadPlug = loftSocketPlug(BODY_PROFILE, 36, 1, 0.2, 2);
  const headToS0Plug = loftSocketPlug(BODY_PROFILE, 36, -1, 0.2, 2);
  const s0ToS1Plug = loftSocketPlug(BODY_PROFILE, 16, -1, 0.2, 2);
  const s1ToS0Plug = loftSocketPlug(BODY_PROFILE, 16, 1, 0.2, 2);
  const s1ToS2Plug = loftSocketPlug(BODY_PROFILE, 2, -1, 0.2, 2);
  const s2ToS1Plug = loftSocketPlug(BODY_PROFILE, 2, 1, 0.2, 2);
  const s2ToS3Plug = loftSocketPlug(BODY_PROFILE, -12, -1, 0.2, 2);
  const s3ToS2Plug = loftSocketPlug(BODY_PROFILE, -12, 1, 0.2, 2);
  const s3ToS4Plug = loftSocketPlug(BODY_PROFILE, -26, -1, 0.2, 2);
  const s4ToS3Plug = loftSocketPlug(BODY_PROFILE, -26, 1, 0.2, 2);
  const s4ToT0Plug = loftSocketPlug(BODY_PROFILE, -40, -1, 0.2, 2);
  const t0ToS4Plug = loftSocketPlug(BODY_PROFILE, -40, 1, 0.2, 2);
  const t0ToT1Plug = loftSocketPlug(BODY_PROFILE, -52, -1, 0.2, 2);
  const t1ToT0Plug = loftSocketPlug(BODY_PROFILE, -52, 1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 43, tip: 56 },
    limits: {
      arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.35, 0], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
      arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.35, 0], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
    },
    solve(n, t, clip) {
      const isSurge =
        clip === 'run' ||
        clip === 'attack' ||
        clip === 'attack_charge' ||
        clip === 'attack_breach_slam' ||
        clip === 'special';
      const isSweep = clip === 'attack_tail_sweep' || clip === 'special';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'roar';
      const freq = isSurge ? 5.8 : clip === 'walk' || clip === 'swim' ? 3.4 : 1.9;
      const amp = isSurge ? 0.28 : clip === 'walk' || clip === 'swim' ? 0.18 : 0.08;

      if (n.name === 'spine_0') {
        n.rotation.y += amp * 0.22 * Math.sin(t * freq);
        if (clip === 'dive') n.rotation.x += 0.34;
        else if (clip === 'surface' || clip === 'attack_breach_slam') n.rotation.x -= 0.36;
      } else if (n.name === 'spine_1') {
        n.rotation.y += amp * 0.38 * Math.sin(t * freq - 0.45);
      } else if (n.name === 'spine_2') {
        n.rotation.y += amp * 0.54 * Math.sin(t * freq - 0.9);
      } else if (n.name === 'spine_3') {
        n.rotation.y += amp * 0.7 * Math.sin(t * freq - 1.35);
      } else if (n.name === 'spine_4') {
        n.rotation.y += amp * 0.84 * Math.sin(t * freq - 1.8);
      } else if (n.name === 'tail_0') {
        n.rotation.y += (isSweep ? 0.48 : amp * 0.96) * Math.sin(t * freq - 2.25);
      } else if (n.name === 'tail_1') {
        n.rotation.y += (isSweep ? 0.58 : amp * 1.1) * Math.sin(t * freq - 2.7);
      } else if (n.name === 'tail_2') {
        n.rotation.y += (isSweep ? 0.66 : amp * 1.22) * Math.sin(t * freq - 3.15);
      } else if (n.name === 'tail_3') {
        n.rotation.y += (isSweep ? 0.74 : amp * 1.32) * Math.sin(t * freq - 3.6);
      } else if (n.name === 'jaw') {
        n.rotation.x += isBite
          ? 0.52 * (0.5 + 0.5 * Math.sin(t * 6.8))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 1.8));
      } else if (n.name === 'horn_L' || n.name === 'horn_R') {
        if (clip === 'roar' || clip === 'special') {
          const s = n.name.endsWith('_R') ? 1 : -1;
          n.rotation.z += s * 0.04 * Math.sin(t * 18.0);
        }
      } else if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        const s = n.name.includes('_R_') ? 1 : -1;
        const p = t * freq + (s > 0 ? Math.PI : 0);
        n.rotation.x += (isSurge ? 0.45 : 0.24) * Math.sin(p);
      }
    },
  });
  _semWrapRigBones(builder, (b) => b.startsWith('horn') ? 'plaster' : (b.startsWith('claw') ? 'plaster' : 'scale'), [[0xb68b4c, 'scale'], [0x865d2e, 'scale'], [0x54391c, 'scale'], [0xcfa45e, 'scale'], [0xe2cda0, 'scale'], [0xc9b07e, 'scale'], [0xd6ae5c, 'scale'], [0xe8b938, 'plaster'], [0xf8d868, 'plaster'], [0x996d1e, 'plaster'], [0x3c2c1c, 'plaster'], [0x9e4e4a, 'skin_living'], [0xb86660, 'skin_living'], [0xcc7268, 'skin_living']], null);

  const add = sculptor(builder);
  const addEye = (name, parent, pivot, lo, hi, fn) =>
    builder.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat = 1) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. Spine 0 (Massive Armored Chest & Shoulder Segment, Ventral Scales Grounded at y = 0)
  add('spine_0', 'root', [0, 12, 26], [-14, 0, 12], [14, 27, 40], ({ point, loft }) => {
    loft(BODY_PROFILE, 16, 36, shadeSandwyrmScale);
    s0ToHeadPlug.draw(loft, SCALE_BRONZE);
    s0ToS1Plug.draw(loft, SCALE_BRONZE);
    addDorsalBronzeFin(point, 18, 34, 21, 5);
    // Guarantee exact y = 0 belly contact across both LOD0 and LOD1
    for (let z = 18; z <= 28; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        point(x, 0, z, BELLY_DUNE(x, 0, z));
      }
    }
  });

  // 2. Head: Armored Wedge Ramming Skull, Fierce Amber Eyes & Upper Jaw
  addEye('head', 'spine_0', [0, 14, 36], [-11, 7, 33], [11, 25, 60], ({ point, loft }, setMat, clearMat) => {
    loft(BODY_PROFILE, 36, 58, mouth.upper);
    mouth.dentition({ point }, true);
    headToS0Plug.draw(loft, SCALE_BRONZE);

    // Armored brow plates, glowing amber eyes & sand-parting nasal ridge
    for (const sx of [-1, 1]) {
      for (let z = 42; z <= 49; z += 1) {
        point(sx * 7, 19, z, SCALE_CREST(sx * 7, 19, z));
        point(sx * 8, 18, z, SCALE_UMBER(sx * 8, 18, z));
      }
      for (let x = Math.min(sx * 6, sx * 7); x <= Math.max(sx * 6, sx * 7); x++) {
        for (let y = 15; y <= 18; y++) {
          for (let z = 45; z <= 48; z++) {
            const isCore = y >= 16 && y <= 17 && z >= 46 && z <= 47;
            if (isCore) {
              setMat(x, y, z, z === 47 ? EYE_PUPIL : EYE_AMBER, 'eye_cornea');
            } else if (y === 18 || y === 15 || z === 45 || z === 48) {
              setMat(x, y, z, SCALE_UMBER, 'eyelid_skin');
            }
          }
        }
      }
    }
    addDorsalBronzeFin(point, 44, 55, 18, 3);
    // Internal throat bulkhead & vaulted upper palate roof strictly inside snout
    for (let z = 41; z <= 44; z++) {
      for (let x = -5; x <= 5; x++) {
        for (let y = 10; y <= 17; y++) setMat(x, y, z, mouth.meta.throat, 1);
      }
    }
    for (let z = 45; z <= 53; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 14 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 14; y < roofY; y++) clearMat(x, y, z);
        setMat(x, roofY, z, ORAL_PALATE, 1);
      }
    }
    for (let z = 54; z <= 56; z++) clearMat(0, 13, z);
  });

  // 3. Jaw: Heavy Articulated Sand-Crushing Lower Mandible
  addEye('jaw', 'head', [0, 13, 43], [-8, 8, 42], [8, 15, 59], ({ point, rod, loft }, setMat, clearMat) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-1.769, 13.2, 43, 3.75], [1.769, 13.2, 43, 3.75]], mouth.meta.gum);
    loft(BODY_PROFILE, 43, 57, mouth.lower);
    mouth.dentition({ point }, false);
    // Contoured lower tongue trough strictly inside jaw
    for (let z = 45; z <= 53; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = 13 - (ax === 0 ? 2 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 13; y++) clearMat(x, y, z);
        setMat(x, floorY, z, ax === 2 ? ORAL_GUM : ORAL_TONGUE, 1);
      }
    }
  });

  // 4. Twin Heavy Curved Golden Horns (`horn_L`, `horn_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const baseX = sx * 6;
    const midX = sx * 13;
    const tipX = sx * 15;
    add(
      `horn_${sideName}`,
      'head',
      [baseX, 20, 41],
      [Math.min(baseX, tipX) - 4, 17, 36],
      [Math.max(baseX, tipX) + 4, 38, 60],
      ({ point }) => {
        // Thick spiral golden horn sweeping outward, upward, then curving forward to a sharp lance tip
        fillTaperedTube(point, baseX, 20, 41, midX, 27, 45, 3.2, 2.5, (x, y, z, t) =>
          Math.floor(t * 8) % 2 === 0 ? HORN_BAND(x, y, z) : HORN_GOLD(x, y, z),
        );
        fillTaperedTube(point, midX, 27, 45, tipX, 34, 56, 2.5, 0.9, (x, y, z, t) =>
          t > 0.6 ? HORN_BRIGHT(x, y, z) : Math.floor(t * 7) % 2 === 0 ? HORN_BAND(x, y, z) : HORN_GOLD(x, y, z),
        );
      },
    );
  }

  // 5. Spine 1..4 (Continuous Multi-Segment Armored Serpentine Body)
  add('spine_1', 'spine_0', [0, 10, 16], [-13, 1, -2], [13, 25, 20], ({ point, loft }) => {
    loft(BODY_PROFILE, 2, 16, shadeSandwyrmScale);
    s1ToS0Plug.draw(loft, SCALE_BRONZE);
    s1ToS2Plug.draw(loft, SCALE_BRONZE);
    addDorsalBronzeFin(point, 4, 14, 19, 4);
  });

  add('spine_2', 'spine_1', [0, 10, 2], [-12, 1, -16], [12, 24, 6], ({ point, loft }) => {
    loft(BODY_PROFILE, -12, 2, shadeSandwyrmScale);
    s2ToS1Plug.draw(loft, SCALE_BRONZE);
    s2ToS3Plug.draw(loft, SCALE_BRONZE);
    addDorsalBronzeFin(point, -10, 0, 18, 4);
  });

  add('spine_3', 'spine_2', [0, 9, -12], [-11, 1, -30], [11, 22, -8], ({ point, loft }) => {
    loft(BODY_PROFILE, -26, -12, shadeSandwyrmScale);
    s3ToS2Plug.draw(loft, SCALE_BRONZE);
    s3ToS4Plug.draw(loft, SCALE_BRONZE);
    addDorsalBronzeFin(point, -24, -14, 16, 3);
  });

  add('spine_4', 'spine_3', [0, 8, -26], [-9, 1, -44], [9, 20, -22], ({ point, loft }) => {
    loft(BODY_PROFILE, -40, -26, shadeSandwyrmScale);
    s4ToS3Plug.draw(loft, SCALE_BRONZE);
    s4ToT0Plug.draw(loft, SCALE_BRONZE);
    addDorsalBronzeFin(point, -38, -28, 14, 3);
  });

  // 6. Multi-Segment Tail (`tail_0 -> tail_1 -> tail_2 -> tail_3` Sand-Spade Paddle)
  add('tail_0', 'spine_4', [0, 7, -40], [-8, 1, -56], [8, 17, -36], ({ loft }) => {
    loft(BODY_PROFILE, -52, -40, shadeSandwyrmScale);
    t0ToS4Plug.draw(loft, SCALE_BRONZE);
    t0ToT1Plug.draw(loft, SCALE_BRONZE);
  });

  add('tail_1', 'tail_0', [0, 6, -52], [-6, 1, -65], [6, 15, -49], ({ loft }) => {
    loft(BODY_PROFILE, -62, -52, shadeSandwyrmScale);
    t1ToT0Plug.draw(loft, SCALE_BRONZE);
  });

  add('tail_2', 'tail_1', [0, 6, -62], [-6, 2, -76], [6, 12, -60], ({ point }) => {
    fillTaperedTube(point, 0, 6, -61, 0, 6, -74, 4.0, 2.8, (x, y, z) =>
      z % 3 === 0 ? SCALE_UMBER(x, y, z) : SCALE_BRONZE(x, y, z),
    );
  });

  // 6d. Tail 3: Broad Bladed Sand-Spade Tail Paddle for Propelling Through Dunes
  add('tail_3', 'tail_2', [0, 6, -74], [-10, 3, -90], [10, 10, -72], ({ point }) => {
    for (let z = -89; z <= -73; z += 1) {
      const u = (-73 - z) / 16; // 0 at base -> 1 at spade tip
      const halfW = Math.max(1, Math.round(2.5 + 6.5 * Math.sin(u * Math.PI * 0.88)));
      const halfH = u < 0.35 ? 2 : 1;
      for (let x = -halfW; x <= halfW; x += 1) {
        for (let dy = -halfH; dy <= halfH; dy += 1) {
          const py = 6 + dy;
          const isEdge = Math.abs(x) >= halfW - 1 || z <= -87;
          const col = isEdge
            ? SPADE_EDGE(x, py, z)
            : Math.abs(x) <= 1
              ? SCALE_UMBER(x, py, z)
              : SCALE_BRONZE(x, py, z);
          point(x, py, z, col);
        }
      }
    }
  });

  // 7. Heavy Shovel-Clawed Burrowing Forelimbs (`arm_{L,R}_upper -> lower -> claw_{L,R}`, y = 0)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 11;
    const elX = sx * 20;
    const clX = sx * 22;

    add(
      `arm_${sideName}_upper`,
      'spine_0',
      [shX, 11, 26],
      [Math.min(shX, elX) - 5, 5, 20],
      [Math.max(shX, elX) + 5, 17, 32],
      ({ point }) => {
        fillTaperedTube(point, shX, 11, 26, elX, 9, 28, 4.4, 3.6, (x, y, z) =>
          y > 10 ? SCALE_BRONZE(x, y, z) : SCALE_OCHRE(x, y, z),
        );
      },
    );

    add(
      `arm_${sideName}_lower`,
      `arm_${sideName}_upper`,
      [elX, 9, 28],
      [Math.min(elX, clX) - 4, 2, 23],
      [Math.max(elX, clX) + 4, 13, 34],
      ({ point }) => {
        fillTaperedTube(point, elX, 9, 28, clX, 3, 30, 3.5, 3.2, (x, y, z) =>
          y % 3 === 0 ? SCALE_UMBER(x, y, z) : SCALE_BRONZE(x, y, z),
        );
      },
    );

    add(
      `claw_${sideName}`,
      `arm_${sideName}_lower`,
      [clX, 3, 30],
      [clX - 6, 0, 27],
      [clX + 6, 4, 41],
      ({ point }) => {
        fillShovelForeclaw(point, clX, 30, sx);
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
  width: 1.32,
  height: 0.9,
  depth: 3.45,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.28, y: 0.88, z: 3.4 }),
    offset: Object.freeze({ x: 0, y: 0.44, z: -0.35 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 120000,
  maxTriangles: 85000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.2, 1.4, 2.3]),
  targetOffset: Object.freeze([0, 0.35, -0.25]),
  fov: 36,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'desert_dune_megafauna',
  polityId: 'neutral_dune_wastes',
  sizeTier: 'colossal_megafauna',
  bodySizeM: 3.2,
  rigCategory: 'serpentine',
  habitatMedium: 'terrestrial',
  dietType: 'predator',
  sculptMode: 'goldhorn_sandwyrm',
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
  name: '金角沙蛟',
  nameEn: 'Goldhorn Dune Sandwyrm',
  lore: '贴着流沙层高速游弋冲撞商队，螺旋金角能导引地脉震波，趁其破沙跃起时投掷音爆最奏效。',
  category: 'creature',
  subCategory: 'sandwyrm',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'c6_mh_monster_ecology',
    'goldhorn_sandwyrm',
    'sandwyrm',
    'serpentine',
    'desert',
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
