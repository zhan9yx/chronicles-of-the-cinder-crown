/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_thermgale_wingsand_ray.js
 * Session 5 Phase 2 - Wave P2F39 Seat neon03:
 * `c11_mhb_mon_thermgale_wingsand_ray` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 热风翼沙鳐 / Thermal-Gale Winged Sand-Ray.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Streamlined desert dune-gliding manta-ray beast lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` with sand-gold and russet
 *   dorsal plating, cream-sand belly etched with glowing thermal-heat fissures,
 *   and a broad flattened rostrum with cephalic glider scoops.
 * - Articulated wide sub-terminal ray mouth sculpted via `oralSculpt`
 *   (`oral: mouth.meta`), mirage-cyan eyes, 4-segment folding wing-fin chains
 *   (`wing_{L,R}_{shoulder,inner,wrist,tip}`) that sweep and fold for sandstorm
 *   wing gusts and thermal gliding, and a 5-segment continuous flexible
 *   whip-tail spine (`tail_0..tail_4`).
 * - Grounded cleanly on its ventral sand-skimming keel (`y = 0`,
 *   `groundOffsetY = 0`) with `motionFit` (`preset: 'gel'`).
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#38464c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#ecc03c",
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
        -0.22,
        0.022,
        0.176
      ],
      "max": [
        -0.176,
        0.066,
        0.22
      ]
    },
    "center": [
      -0.198,
      0.044,
      0.198
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#38d9f0",
    "eyelidHex": "#7c684a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.198,
        0.022,
        0.176
      ],
      "max": [
        0.242,
        0.066,
        0.22
      ]
    },
    "center": [
      0.22,
      0.044,
      0.198
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#38d9f0",
    "eyelidHex": "#7c684a",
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


export const ASSET_ID = 'c11_mhb_mon_thermgale_wingsand_ray';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE = 0.022; // 22mm per voxel (~2.72m wingspan, ~0.48m body height, ~2.75m length)

/* ============================================================================
 * 1. Coherent Sand-Gold, Russet Wing-Fin & Thermal-Fissure Palettes
 * ========================================================================== */

const HIDE_RUSSET_DARK = paint('scale', 0x543f2b);
const HIDE_RUSSET = paint('scale', 0x6b5238);
const HIDE_OCHRE = paint('scale', 0x876847);
const HIDE_SAND_MID = paint('scale', 0xa88359);
const HIDE_SAND_GOLD = paint('scale', 0xcfa778);
const HIDE_GOLD_LIGHT = paint('scale', 0xe3be8f);
const WING_MEMBRANE = paint('scale', 0xb89265);
const WING_EDGE = paint('scale', 0x7a5c3e);
const BELLY_CREAM = paint('fur', 0xded0ba);

const THERMAL_EMBER = 0xe86b2c;
const THERMAL_GLOW = 0xffa838;
const EYE_CYAN = 0x54d4e8;
const EYE_PUPIL = 0x16242b;

const ORAL_GUM = 0x9e5948;
const ORAL_PALATE = 0xb86d58;
const ORAL_TONGUE = 0xcf7c66;

/* ============================================================================
 * 2. Thermal Glider Motion Profile, Ventral Keel Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: "Round",
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: "natural_amber",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.242, 0, 0.176]),
      max: Object.freeze([-0.154, 0.088, 0.22]),
    }),
    center: Object.freeze([-0.198, 0.044, 0.198]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: '#38d9f0',
    eyelidHex: '#7c684a',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.176, 0, 0.176]),
      max: Object.freeze([0.264, 0.088, 0.22]),
    }),
    center: Object.freeze([0.22, 0.044, 0.198]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: '#38d9f0',
    eyelidHex: '#7c684a',
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "tail_whip",
  emergentActions: Object.freeze(["sun_bask", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'gel',
  bendSign: 1,
  wingBind: "spread",

  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.68,
  sway: 0.056,
  lateral: 0.028,
  counter: 0.05,
  tailLag: 0.64,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.011,
  curiosity: 0.28,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.28,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'attack_tail_sweep',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Ventral sand-keel base pivot at y = 7 voxels, resting strictly at y = 0 (-7 * 0.022 = -0.154m)
const BASE_SOLE_Y_M = Number((-7 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['torso']),
      at: Object.freeze([0, BASE_SOLE_Y_M, 0]),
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
        Number((-0.5 * VOXEL_SIZE).toFixed(5)),
        Number((14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_4',
      at: Object.freeze([
        0,
        Number((0.5 * VOXEL_SIZE).toFixed(5)),
        Number((-14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Flattened Sand-Ray Axial Profile (Tail Base -> Rostrum)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-22, 6.8, 4.4, 3.4],
  [-12, 7.0, 9.8, 5.4],
  [0, 6.8, 13.6, 6.8],
  [12, 6.8, 13.0, 6.8],
  [21, 7.0, 10.6, 5.4],
  [29, 6.8, 9.2, 4.4],
  [35, 6.4, 7.0, 3.2],
  [39, 6.0, 4.2, 2.2],
]);

const MOUTH_LIP = (z) => 5.6 - Math.max(0, (z - 25) * 0.05);

function shadeSandRay(x, y, z, v, u) {
  // Pale cream-sand underbelly with glowing thermal-heat fissure veins
  if (v < -0.35) {
    const fissure = Math.abs((z + Math.round(Math.abs(x) * 0.7)) % 7);
    if (fissure === 0 && Math.abs(x) > 2 && z > -14 && z < 26) {
      return Math.abs(x) % 3 === 0 ? THERMAL_GLOW : THERMAL_EMBER;
    }
    return BELLY_CREAM(x, y, z);
  }
  // Dorsal russet ridge spine and desert-dune chevron striping
  if (v > 0.65 && Math.abs(u) < 0.25) {
    return HIDE_RUSSET_DARK(x, y, z);
  }
  const chevron = Math.abs((z - Math.round(Math.abs(x) * 0.55)) % 8);
  if (chevron === 0 && v > 0.1) {
    return HIDE_RUSSET(x, y, z);
  }
  if (chevron === 1 && v > 0.2) {
    return HIDE_GOLD_LIGHT(x, y, z);
  }
  return v > 0.35 ? HIDE_SAND_GOLD(x, y, z) : HIDE_SAND_MID(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes & Aerodynamic Sand-Ray Wing Panels)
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

function fillRayWingPanel(point, sx, xStart, xEnd, zLeadStart, zLeadEnd, zTrailStart, zTrailEnd, yMid, thickStart, thickEnd) {
  const stepsX = Math.max(6, Math.abs(xEnd - xStart));
  for (let i = 0; i <= stepsX; i += 1) {
    const u = i / stepsX;
    const px = Math.round(sx * (xStart + (xEnd - xStart) * u));
    const zLead = zLeadStart + (zLeadEnd - zLeadStart) * u;
    const zTrail = zTrailStart + (zTrailEnd - zTrailStart) * u;
    const halfThick = Math.max(0.6, thickStart + (thickEnd - thickStart) * u);
    const zMin = Math.round(Math.min(zLead, zTrail));
    const zMax = Math.round(Math.max(zLead, zTrail));

    for (let pz = zMin; pz <= zMax; pz += 1) {
      const chordT = (pz - zMin) / Math.max(1, zMax - zMin); // 0 = trailing, 1 = leading
      // Airfoil thickness tapers toward trailing edge
      const localHalfT = Math.max(0.5, halfThick * (0.35 + 0.65 * Math.sin(chordT * Math.PI * 0.85)));
      const yBot = Math.max(2, Math.round(yMid - localHalfT));
      const yTop = Math.round(yMid + localHalfT);

      for (let py = yBot; py <= yTop; py += 1) {
        let col;
        if (py === yBot && chordT > 0.25 && chordT < 0.8 && (Math.abs(px) % 6 === 0)) {
          col = (pz % 2 === 0) ? THERMAL_GLOW : THERMAL_EMBER;
        } else if (py === yBot) {
          col = BELLY_CREAM(px, py, pz);
        } else if (chordT > 0.86) {
          col = HIDE_RUSSET_DARK(px, py, pz);
        } else if (chordT < 0.14) {
          col = WING_EDGE(px, py, pz);
        } else if ((Math.abs(px) + pz) % 9 === 0) {
          col = HIDE_RUSSET(px, py, pz);
        } else {
          col = py === yTop ? HIDE_SAND_GOLD(px, py, pz) : WING_MEMBRANE(px, py, pz);
        }
        point(px, py, pz, col);
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Thermal-Gale Winged Sand-Ray Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 5.4, 25],
    lip: MOUTH_LIP,
    tip: 37,
    skin: shadeSandRay,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plug across torso <-> head
  const torsoToHeadPlug = loftSocketPlug(BODY_PROFILE, 21, 1, 0.2, 2);
  const headToTorsoPlug = loftSocketPlug(BODY_PROFILE, 21, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isFlap = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust' || clip === 'special';
      const isGlide = clip === 'fly_glide';
      const isSweep = clip === 'attack_tail_sweep';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'roar';

      if (n.name === 'jaw') {
        n.rotation.x += isBite
          ? 0.48 * (0.5 + 0.5 * Math.sin(t * 6.5))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 1.8));


      } else if (n.name.startsWith('wing_')) {
        const s = n.name.includes('_R_') ? 1 : -1;
        const flapFreq = clip === 'attack_wing_gust' ? 7.4 : 4.6;
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z += s * (isFlap ? 0.42 * Math.sin(t * flapFreq) : isGlide ? 0.08 * Math.sin(t * 1.8) : 0.04 * Math.sin(t * 1.4));
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z += s * (isFlap ? 0.36 * Math.sin(t * flapFreq - 0.35) : isGlide ? 0.06 * Math.sin(t * 1.8 - 0.3) : 0.05);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z += s * (isFlap ? 0.44 * Math.sin(t * flapFreq - 0.7) : isGlide ? -0.05 : -0.14);
          n.rotation.y += s * (isFlap ? 0.14 * Math.cos(t * flapFreq) : isGlide ? 0 : -0.18);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z += s * (isFlap ? 0.52 * Math.sin(t * flapFreq - 1.05) : isGlide ? -0.08 : -0.16);
        }
      } else if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.slice(5)) || 0;
        const freq = isSweep ? 6.4 : isFlap ? 4.0 : 2.2;
        const amp = (isSweep ? 0.36 : 0.16) * (1 + idx * 0.24);
        n.rotation.y += amp * Math.sin(t * freq - idx * 0.52);
        n.rotation.x += 0.06 * Math.sin(t * freq * 0.7 - idx * 0.4);
      }
    },
  });

    const _origBone = builder.bone.bind(builder);
  builder.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (boneName === 'jaw' && typeof drawFn === 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        drawFn(g);
        const lx0 = pivot[0] - origin[0], ly0 = pivot[1] - origin[1], lz0 = pivot[2] - origin[2];
        const clearSem = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0), gy = Math.round(wy - ly0), gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) g.clear(gx, gy, gz);
        };
        const stampSem = (wx, wy, wz, col, mat) => {
          const gx = Math.round(wx - lx0), gy = Math.round(wy - ly0), gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) g.set(gx, gy, gz, col, mat);
        };
        for (let z = 29; z <= 34; z += 1) {
          for (let x = -2; x <= 2; x += 1) {
            const ax = Math.abs(x);
            const yTop = 5 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
            for (let y = yTop + 1; y <= 7; y += 1) clearSem(x, y, z);
            stampSem(x, yTop, z, ax <= 1 && yTop >= 3 ? ORAL_TONGUE : HIDE_SAND_GOLD(x, yTop, z));
          }
        }
      });
    }
    if (boneName !== 'head' || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      {
        const lx0 = pivot[0] - origin[0];
        const ly0 = pivot[1] - origin[1];
        const lz0 = pivot[2] - origin[2];
        const clearSem = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.clear(gx, gy, gz);
          }
        };
        const stampSem = (wx, wy, wz, col, mat) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.set(gx, gy, gz, col, mat);
          }
        };
        for (let z = 29; z <= 34; z += 1) {
          for (let x = -2; x <= 2; x += 1) {
            const ax = Math.abs(x);
            const yRoof = 6 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
            for (let y = 5; y < yRoof; y += 1) clearSem(x, y, z);
            stampSem(x, yRoof, z, ax <= 1 && yRoof <= 8 ? ORAL_PALATE : HIDE_SAND_GOLD(x, yRoof, z));
          }
        }
                // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 9;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 8 + oy, 29 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 8 + oy, 29 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 8 + oy, 29 + oz, isPupil ? 0x101c24 : 0x38d9f0, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 8 + 2, 29 + oz, 0x7c684a, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 8 - 1, 29 + oz, 0x7c684a, 'eyelid_skin');
            }
          }
        }
      }
    });
  };
  const _pbrOrigBone = builder.bone.bind(builder);
  builder.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _pbrOrigBone(bName, parent, origin, dims, anchor, sculptFn) : _pbrOrigBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x543f2b, 'scale'], [0x6b5238, 'scale'], [0x876847, 'scale'], [0xa88359, 'scale'], [0xcfa778, 'scale'], [0xe3be8f, 'scale'], [0xb89265, 'skin_living'], [0x7a5c3e, 'scale'], [0xded0ba, 'skin_living'], [0xe86b2c, 'emissive_rune'], [0xffa838, 'emissive_rune'], [0x9e5948, 'skin_living'], [0xb86d58, 'skin_living'], [0xcf7c66, 'skin_living']];
function _i6w12PickMat(rgb, fallback) {
  const r = (rgb >>> 16) & 255, gr = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback;
  let bestD = 1e9;
  for (let k = 0; k < _I6W12_SEM_PAL.length; k += 1) {
    const [hx, mk] = _I6W12_SEM_PAL[k];
    const dr = r - ((hx >>> 16) & 255);
    const dg = gr - ((hx >>> 8) & 255);
    const db = b - (hx & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = mk;
    }
  }
  return best;
}
      const primary = /wing|fin/.test(bn) ? 'skin_living' : 'scale';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = typeof sculptFn === 'function' ? sculptFn(g, ...rest) : undefined;
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          const mk = _i6w12PickMat(rgb, primary);
          if (mk !== primary) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

  const add = sculptor(builder);

  // 1. Torso (Root Flattened Sand-Ray Disc Body Grounded at y = 0)
  add('torso', 'root', [0, 7, 6], [-16, 0, -24], [16, 17, 25], ({ point, loft }) => {
    loft(BODY_PROFILE, -22, 21, shadeSandRay);
    torsoToHeadPlug.draw(loft, HIDE_SAND_GOLD);

    // Smooth grounded ventral sand-skimming keel strip strictly at y = 0..1
    for (let z = -4; z <= 14; z += 1) {
      for (let x = -4; x <= 4; x += 1) {
        if ((x * x) / 18 + ((z - 5) * (z - 5)) / 90 <= 1.0) {
          point(x, 0, z, BELLY_CREAM(x, 0, z));
          point(x, 1, z, (z % 4 === 0 && Math.abs(x) === 2) ? THERMAL_EMBER : BELLY_CREAM(x, 1, z));
        }
      }
    }

    // Streamlined dorsal thermal-fin ridge along centerline
    for (let z = -18; z <= 16; z += 1) {
      const crestH = z > -10 && z < 10 ? 3 : 2;
      for (let dy = 0; dy <= crestH; dy += 1) {
        point(0, 13 + dy, z, dy === crestH ? HIDE_RUSSET_DARK(0, 13 + dy, z) : HIDE_OCHRE(0, 13 + dy, z));
      }
    }
  });

  // 2. Head (Flattened Ray Rostrum, Cephalic Glider Lobes & Mirage-Cyan Eyes)
  add('head', 'torso', [0, 7, 21], [-14, 2, 18], [14, 14, 43], ({ point, loft }) => {
    loft(BODY_PROFILE, 21, 39, mouth.upper);
    mouth.dentition({ point }, true);
    headToTorsoPlug.draw(loft, HIDE_SAND_GOLD);

    for (const sx of [-1, 1]) {
      // Swept forward cephalic glider horn-lobes framing the flattened snout
      fillTaperedTube(point, sx * 7, 7, 30, sx * 10, 6, 41, 2.0, 0.8, (x, y, z, t) =>
        t > 0.65 ? HIDE_RUSSET_DARK(x, y, z) : HIDE_SAND_GOLD(x, y, z),
      );

      // Lateral mirage-cyan desert eyes recessed under russet brow hoods
      point(sx * 9, 9, 29, HIDE_RUSSET_DARK(sx * 9, 9, 29));
      point(sx * 9, 8, 29, EYE_CYAN);
      point(sx * 9, 8, 30, EYE_CYAN);
      point(sx * 9, 8, 31, EYE_PUPIL);
    }
  });

  // 3. Jaw (Articulated Wide Ventral Sand-Ray Mouth)
  add('jaw', 'head', [0, 5, 25], [-8, 2, 24], [8, 7, 38], ({ point, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-3.821, 5.4, 25, 2], [3.821, 5.4, 25, 2]], mouth.meta.gum);
    loft(BODY_PROFILE, 25, 37, mouth.lower);
    mouth.dentition({ point }, false);
  });

  // 4. Four-Segment Folding Wing-Fins (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    // 4a. Wing Shoulder (x = 10..24)
    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [sx * 11, 7, 10],
      [Math.min(sx * 9, sx * 25) - 2, 2, -16],
      [Math.max(sx * 9, sx * 25) + 2, 13, 23],
      ({ point }) => {
        fillRayWingPanel(point, sx, 10, 24, 21, 17, -14, -12, 7.5, 3.2, 2.6);
      },
    );

    // 4b. Wing Inner (x = 24..39)
    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [sx * 24, 7, 6],
      [Math.min(sx * 23, sx * 40) - 2, 2, -15],
      [Math.max(sx * 23, sx * 40) + 2, 12, 19],
      ({ point }) => {
        fillRayWingPanel(point, sx, 24, 39, 17, 11, -12, -9, 7.5, 2.5, 1.9);
      },
    );

    // 4c. Wing Wrist (x = 39..53)
    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [sx * 39, 7, 2],
      [Math.min(sx * 38, sx * 54) - 2, 2, -12],
      [Math.max(sx * 38, sx * 54) + 2, 11, 13],
      ({ point }) => {
        fillRayWingPanel(point, sx, 39, 53, 11, 4, -9, -7, 7.5, 1.8, 1.3);
      },
    );

    // 4d. Wing Tip (x = 53..64, swept-back aerodynamic sand-wing blade)
    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [sx * 53, 7, -1],
      [Math.min(sx * 52, sx * 66) - 2, 2, -11],
      [Math.max(sx * 52, sx * 66) + 2, 10, 6],
      ({ point }) => {
        fillRayWingPanel(point, sx, 53, 64, 4, -4, -7, -9, 7.5, 1.2, 0.7);
      },
    );
  }

  // 5. Five-Segment Continuous Flexible Whip-Tail Spine (`tail_0..tail_4`)
  add('tail_0', 'torso', [0, 7, -21], [-5, 3, -36], [5, 14, -19], ({ point }) => {
    fillTaperedTube(point, 0, 7, -20, 0, 7, -34, 3.6, 2.7, (x, y, z) =>
      y > 8 ? HIDE_RUSSET(x, y, z) : HIDE_SAND_MID(x, y, z),
    );
    // Dorsal glider keel fin on tail base
    for (let z = -22; z >= -33; z -= 1) {
      for (let y = 9; y <= 13; y += 1) {
        point(0, y, z, y === 13 ? HIDE_RUSSET_DARK(0, y, z) : HIDE_OCHRE(0, y, z));
      }
    }
  });

  add('tail_1', 'tail_0', [0, 7, -34], [-4, 3, -49], [4, 13, -32], ({ point }) => {
    fillTaperedTube(point, 0, 7, -33, 0, 7, -47, 2.6, 2.0, (x, y, z) =>
      z % 4 === 0 ? HIDE_RUSSET_DARK(x, y, z) : HIDE_SAND_GOLD(x, y, z),
    );
  });

  add('tail_2', 'tail_1', [0, 7, -47], [-4, 3, -62], [4, 12, -45], ({ point }) => {
    fillTaperedTube(point, 0, 7, -46, 0, 7, -60, 2.0, 1.5, (x, y, z) =>
      z % 4 === 0 ? HIDE_RUSSET_DARK(x, y, z) : HIDE_OCHRE(x, y, z),
    );
  });

  add('tail_3', 'tail_2', [0, 7, -60], [-3, 3, -75], [3, 12, -58], ({ point }) => {
    fillTaperedTube(point, 0, 7, -59, 0, 7, -73, 1.5, 1.1, (x, y, z) =>
      HIDE_RUSSET(x, y, z),
    );
  });

  add('tail_4', 'tail_3', [0, 7, -73], [-3, 3, -90], [3, 13, -71], ({ point }) => {
    fillTaperedTube(point, 0, 7, -72, 0, 7, -88, 1.1, 0.55, (x, y, z, t) =>
      t > 0.65 ? HIDE_RUSSET_DARK(x, y, z) : HIDE_GOLD_LIGHT(x, y, z),
    );
    // Vertical sand-rudder whip-fin vane at tail tip
    for (let z = -74; z >= -87; z -= 1) {
      const span = Math.max(1, Math.round(3.5 * Math.sin(((z + 87) / 13) * Math.PI)));
      for (let dy = -1; dy <= span; dy += 1) {
        point(0, 7 + dy, z, dy === span ? THERMAL_EMBER : WING_EDGE(0, 7 + dy, z));
      }
    }
  });

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 2.86,
  height: 0.42,
  depth: 2.94,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 2.75, y: 0.42, z: 2.85 }),
    offset: Object.freeze({ x: 0, y: 0.21, z: -0.4 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 98000,
  maxTriangles: 70000,
  maxDrawCalls: 24,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.2, 1.85, 2.15]),
  targetOffset: Object.freeze([0, 0.2, -0.2]),
  fov: 36,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'dune_redrock_glider',
  polityId: 'neutral_clockwork_relic_expedition',
  sizeTier: 'large',
  bodySizeM: 2.8,
  rigCategory: 'avian',
  habitatMedium: 'aerial',
  dietType: 'carnivore',
  sculptMode: 'raptor_glider',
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '热风翼沙鳐',
  nameEn: 'Thermal-Gale Winged Sand-Ray',
  lore: '借沙漠正午热浪贴着沙脊滑翔的宽翼沙鳐，拍翼即可扬起遮蔽视线的砂暴，趁其落地换气斩伤翼膜便难以再起飞。',
  category: 'creature',
  subCategory: 'sand_ray_glider',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'dune_redrock',
    'wingsand_ray',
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
