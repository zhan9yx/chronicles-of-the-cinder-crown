/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_sanddive_sickle_scorpion.js
 * Session 5 Phase 2 - Wave P2F38 Seat neon03:
 * `c11_mhb_mon_sanddive_sickle_scorpion` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 沙潜镰尾蝎 / Sand-Dive Sickle Stinger Scorpion.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Giant dune-redrock ambush scorpion lofted continuously via `axialProfile`
 *   + `sculptor` + `loftSocketPlug` across sand-gold and burnt-ochre chitin
 *   armor plates, segmented mesosoma tergites, and a broad prosoma shield.
 * - Articulated chelicerae oral apparatus sculpted via `oralSculpt`
 *   (`oral: mouth.meta`), crimson median/lateral ocelli, twin massive
 *   sickle-bladed pedipalp pincers (`pincer_{L,R}_{arm,claw}`), and a
 *   5-segment high-arching venomous metasoma tail (`tail_0..tail_3` +
 *   `tail_stinger`) terminating in a glowing-venom curved sickle stinger.
 * - Four pairs of multi-jointed desert-chitin walking legs
 *   (`leg_{L,R}{1..4}_{upper,lower}`) with all eight tarsi strictly grounded
 *   at `y = 0` (`groundOffsetY = 0`) and 4-corner `motionFit` (`preset: 'heavy'`).
 */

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

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.02,
  channels: {
    eyelids: {
      eyeWidthV: 2,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3b322e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#ffbe44",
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
        -0.12,
        0.06,
        0.1
      ],
      "max": [
        -0.08,
        0.1,
        0.14
      ]
    },
    "center": [
      -0.1,
      0.08,
      0.12
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Compound",
    "irisHex": "#ffbe44",
    "eyelidHex": "#8a6b42",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffbe44",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.1,
        0.06,
        0.1
      ],
      "max": [
        0.14,
        0.1,
        0.14
      ]
    },
    "center": [
      0.12,
      0.08,
      0.12
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Compound",
    "irisHex": "#ffbe44",
    "eyelidHex": "#8a6b42",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffbe44",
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


export const ASSET_ID = 'c11_mhb_mon_sanddive_sickle_scorpion';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE = 0.02; // 20mm per voxel (~1.84m leg span, ~1.22m tail height, ~2.12m deep)

/* ============================================================================
 * 1. Coherent Sand-Gold, Ochre Chitin & Acid-Venom Sickle Palettes
 * ========================================================================== */

const CHITIN_DARK = paint('ashlar', 0x2e2318);
const CHITIN_UMBER = paint('ashlar', 0x473625);
const CHITIN_OCHRE = paint('ashlar', 0x8c6942);
const CHITIN_SAND = paint('ashlar', 0xa88052);
const CHITIN_GOLD = paint('ashlar', 0xba8f5e);
const CHITIN_HIGHLIGHT = paint('ashlar', 0xd4a874);
const CHITIN_RUST = paint('ashlar', 0x5e3b24);
const CHITIN_TERRACOTTA = paint('ashlar', 0x7d4c2c);
const BELLY_PALE = paint('ashlar', 0xcfa068);

const VENOM_GLOW = 0x9df249;
const EYE_CRIMSON = 0xff5238;
const EYE_PUPIL = 0x1a0c08;

const ORAL_GUM = 0x6b3a28;
const ORAL_PALATE = 0x874c35;
const ORAL_TONGUE = 0x9e5c40;

/* ============================================================================
 * 2. Arachnid Scorpion Motion Profile, 4-Corner Ground Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: "Compound",
  nocturnalDilate: 0.15,
  nightGlow: 0.1,
  moodTint: "amber_chitin",
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.04, 0.1]),
      max: Object.freeze([-0.06, 0.12, 0.14]),
    }),
    center: Object.freeze([-0.1, 0.08, 0.12]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Compound',
    irisHex: '#d92e2e',
    eyelidHex: '#8a6b42',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.04, 0.1]),
      max: Object.freeze([0.16, 0.12, 0.14]),
    }),
    center: Object.freeze([0.12, 0.08, 0.12]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Compound',
    irisHex: '#d92e2e',
    eyelidHex: '#8a6b42',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Instinct",
  attackStyle: "spider_fang_stab",
  emergentActions: Object.freeze(["doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'heavy',

  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.044,
  lateral: 0.04,
  counter: 0.048,
  tailLag: 0.42,
  crestLag: 0.18,
  breathHz: 0.42,
  breath: 0.009,
  curiosity: 0.22,
  windup: 0.26,
  strike: 0.11,
  recovery: 0.28,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Corner scorpion lower-leg knees sit at y = 18 voxels, tips strictly at y = 0 (-18 * 0.02 = -0.36m)
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']),
      at: Object.freeze([Number((-14 * VOXEL_SIZE).toFixed(5)), Number((-18 * VOXEL_SIZE).toFixed(5)), Number((8 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']),
      at: Object.freeze([Number((14 * VOXEL_SIZE).toFixed(5)), Number((-18 * VOXEL_SIZE).toFixed(5)), Number((8 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L4_upper', 'leg_L4_lower']),
      at: Object.freeze([Number((-14 * VOXEL_SIZE).toFixed(5)), Number((-18 * VOXEL_SIZE).toFixed(5)), Number((-10 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R4_upper', 'leg_R4_lower']),
      at: Object.freeze([Number((14 * VOXEL_SIZE).toFixed(5)), Number((-18 * VOXEL_SIZE).toFixed(5)), Number((-10 * VOXEL_SIZE).toFixed(5))]),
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
        Number((10 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'stinger_tip',
      bone: 'tail_stinger',
      at: Object.freeze([
        0,
        Number((-4 * VOXEL_SIZE).toFixed(5)),
        Number((14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Segmented Scorpion Body Profile (Mesosoma -> Prosoma -> Chelicerae)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 16.5, 5.2, 4.4],
  [-20, 17.2, 10.6, 6.2],
  [-10, 17.6, 13.4, 7.2],
  [0, 17.4, 13.8, 7.2],
  [10, 17.0, 12.6, 6.6],
  [19, 16.4, 10.2, 5.8],
  [26, 15.8, 7.2, 4.6],
  [31, 15.2, 4.4, 3.4],
]);

const MOUTH_LIP = (z) => 14.8 - Math.max(0, (z - 23) * 0.1);

function shadeScorpionCarapace(x, y, z, v, u) {
  // Pale sandy-ochre ventral sternum & pectines underside
  if (v < -0.45) {
    return BELLY_PALE(x, y, z);
  }
  // Segmented horizontal tergite plate seams across dorsal carapace
  const seg = Math.abs((z + 40) % 6);
  if (v > 0.18 && seg === 0) {
    return CHITIN_UMBER(x, y, z);
  }
  if (v > 0.18 && seg === 1) {
    return CHITIN_HIGHLIGHT(x, y, z);
  }
  // Dorsal keel ridge along center back
  if (v > 0.65 && Math.abs(u) < 0.28) {
    return CHITIN_TERRACOTTA(x, y, z);
  }
  // Burnt-rust armor trim along lateral carapace edges
  if (Math.abs(u) > 0.65) {
    return CHITIN_RUST(x, y, z);
  }
  return v > 0.35 ? CHITIN_GOLD(x, y, z) : CHITIN_SAND(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Chitin Ridges, Sickle Pincers)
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

function addDorsalChitinKeel(point, z, yBase, halfW, height) {
  for (let h = 0; h <= height; h += 1) {
    const u = h / Math.max(1, height);
    const w = Math.max(0, Math.round(halfW * (1 - u)));
    const py = yBase + h;
    const pz = Math.round(z - u * 1.4);
    for (let dx = -w; dx <= w; dx += 1) {
      point(dx, py, pz, h === height ? CHITIN_DARK(dx, py, pz) : CHITIN_TERRACOTTA(dx, py, pz));
    }
  }
}

/* ============================================================================
 * 5. Articulated Sand-Dive Sickle Stinger Scorpion Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 14.6, 23],
    lip: MOUTH_LIP,
    tip: 30,
    skin: shadeScorpionCarapace,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across abdomen -> cephalothorax -> head
  const abdomenToThoraxPlug = loftSocketPlug(BODY_PROFILE, 2, 1, 0.18, 2);
  const thoraxToAbdomenPlug = loftSocketPlug(BODY_PROFILE, 2, -1, 0.18, 2);
  const thoraxToHeadPlug = loftSocketPlug(BODY_PROFILE, 20, 1, 0.18, 2);
  const headToThoraxPlug = loftSocketPlug(BODY_PROFILE, 20, -1, 0.18, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 25, tip: 30 },
    solve(n, t, clip) {
      const isSting = clip === 'special' || clip === 'attack_tail_sweep' || clip === 'roar';
      const isClaw = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_claw_l' || clip === 'attack_claw_r';
      const isMove = clip === 'walk' || clip === 'run' || clip === 'prowl' || clip === 'backstep';
      const legFreq = clip === 'run' ? 8.2 : 4.8;

      if (n.name === 'jaw') {
        n.rotation.x += isClaw || isSting
          ? 0.42 * (0.5 + 0.5 * Math.sin(t * 7.2))
          : 0.08 * (0.5 + 0.5 * Math.sin(t * 2.4));
      } else if (n.name === 'tail_0') {
        n.rotation.x += isSting ? 0.22 * (0.5 + 0.5 * Math.sin(t * 5.2)) : 0.04 * Math.sin(t * 1.8);
      } else if (n.name === 'tail_1' || n.name === 'tail_2') {
        n.rotation.x += isSting ? 0.28 * (0.5 + 0.5 * Math.sin(t * 5.2 - 0.3)) : 0.05 * Math.sin(t * 1.8 - 0.4);
      } else if (n.name === 'tail_3' || n.name === 'tail_stinger') {
        n.rotation.x += isSting ? 0.36 * (0.5 + 0.5 * Math.sin(t * 5.2 - 0.6)) : 0.06 * Math.sin(t * 1.8 - 0.8);
      } else if (n.name === 'pincer_L_arm' || n.name === 'pincer_R_arm') {
        const s = n.name.includes('_R_') ? 1 : -1;
        const activeSide = (clip === 'attack_claw_l' && s < 0) || (clip === 'attack_claw_r' && s > 0) || isClaw;
        n.rotation.y += s * (activeSide ? 0.34 * Math.sin(t * 6.5) : 0.06 * Math.sin(t * 2.0 + s));
      } else if (n.name === 'pincer_L_claw' || n.name === 'pincer_R_claw') {
        const s = n.name.includes('_R_') ? 1 : -1;
        n.rotation.y += s * (isClaw ? -0.4 * (0.5 + 0.5 * Math.sin(t * 7.5)) : 0.05 * Math.sin(t * 2.2));
      } else if (n.name.startsWith('leg_') && (n.name.includes('2_') || n.name.includes('3_'))) {
        // Middle two pairs alternate smoothly in desert scorpion tripod gait
        const isRight = n.name.includes('_R');
        const idx = n.name.includes('2_') ? 2 : 3;
        const phase = (isRight ? Math.PI : 0) + idx * 1.45;
        const amp = isMove ? 0.24 : 0.03;
        if (n.name.endsWith('_upper')) {
          n.rotation.y += amp * Math.sin(t * legFreq + phase);
          n.rotation.z += (isRight ? 1 : -1) * amp * 0.45 * Math.max(0, Math.cos(t * legFreq + phase));
        } else {
          n.rotation.z += (isRight ? -1 : 1) * amp * 0.35 * Math.max(0, Math.cos(t * legFreq + phase));
        }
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
        for (let z = 23; z <= 25; z += 1) {
          for (let x = -2; x <= 2; x += 1) {
            for (let y = 12; y <= 16; y += 1) stampSem(x, y, z, mouth.meta.throat);
          }
        }
        for (let z = 26; z <= 29; z += 1) {
          for (let x = -2; x <= 2; x += 1) {
            const ax = Math.abs(x);
            const yTop = 14 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
            for (let y = yTop + 1; y <= 16; y += 1) clearSem(x, y, z);
            stampSem(x, yTop, z, ax <= 1 && yTop >= 12 ? ORAL_TONGUE : CHITIN_DARK(x, yTop, z));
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
        for (let z = 26; z <= 29; z += 1) {
          for (let x = -2; x <= 2; x += 1) {
            const ax = Math.abs(x);
            const yRoof = 15 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
            for (let y = 12; y < yRoof; y += 1) clearSem(x, y, z);
            stampSem(x, yRoof, z, ax <= 1 ? ORAL_PALATE : CHITIN_DARK(x, yRoof, z));
          }
        }
        for (let z = 26; z <= 30; z += 1) { clearSem(0, 14, z); clearSem(0, 15, z); }
                // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 5;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 19 + oy, 25 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 19 + oy, 25 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                // Wave-16C: glossy obsidian arachnid ocelli with crisp amber catchlight
                const isCatchlight = ox === 0 && oy === 1 && oz === 1;
                const eyeCol = isCatchlight ? 0x9e6a2e : 0x0b0a0d;
                stampSem(ex + s * ox, 19 + oy, 25 + oz, eyeCol, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 19 + 2, 25 + oz, 0x8a6b42, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 19 - 1, 25 + oz, 0x8a6b42, 'eyelid_skin');
            }
          }
        }
      }
    });
  };

  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_builder = builder.bone.bind(builder);
  const _w12PrimaryMat = (b) => {
    return 'scale';
  };
  const _w12PalMap = [
    [0x9df249, 'emissive_rune', null],
    [0x6b3a28, 'skin_living', 'oral'],
    [0x874c35, 'skin_living', 'oral'],
    [0x9e5c40, 'skin_living', 'oral'],
    [0x2e2318, 'scale', null],
    [0x473625, 'scale', null],
    [0x8c6942, 'scale', null],
    [0xa88052, 'scale', null],
    [0xba8f5e, 'scale', null],
    [0xd4a874, 'scale', null],
    [0x5e3b24, 'scale', null],
    [0x7d4c2c, 'scale', null],
    [0xcfa068, 'scale', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const isOral = b === 'head' || b === 'jaw';
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = 'scale';
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      if (e[2] === 'oral' && !isOral) continue;
      const hx = e[0];
      const dr = r - ((hx >>> 16) & 0xff), dg = gr - ((hx >>> 8) & 0xff), db = bl - (hx & 0xff);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestM = e[1]; }
    }
    return bestM;
  };
  const _w12Classify = (g, b) => {
    const cells = g?.cells;
    if (!cells) return;
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== 'scale') cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  builder.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_builder(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_builder(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
    });
  const add = sculptor(builder);

  // 1. Cephalothorax (Root Armored Prosoma Shield)
  add('cephalothorax', 'root', [0, 17, 11], [-16, 9, -2], [16, 28, 24], ({ point, loft }) => {
    loft(BODY_PROFILE, 2, 20, shadeScorpionCarapace);
    thoraxToAbdomenPlug.draw(loft, CHITIN_OCHRE);
    thoraxToHeadPlug.draw(loft, CHITIN_OCHRE);
    // Dorsal carapace crest keels
    addDorsalChitinKeel(point, 6, 23, 2, 3);
    addDorsalChitinKeel(point, 14, 22, 2, 3);
  });

  // 2. Abdomen (Broad Segmented 7-Tergite Armored Mesosoma)
  add('abdomen', 'cephalothorax', [0, 17, 2], [-16, 9, -30], [16, 29, 5], ({ point, loft }) => {
    loft(BODY_PROFILE, -28, 2, shadeScorpionCarapace);
    abdomenToThoraxPlug.draw(loft, CHITIN_OCHRE);
    for (const tz of [-4, -10, -16, -22]) {
      addDorsalChitinKeel(point, tz, 23, 2, 3);
    }
  });

  // 3. Head (Front Prosoma Ocelli Shield & Upper Chelicerae)
  add('head', 'cephalothorax', [0, 16, 20], [-11, 10, 18], [11, 24, 33], ({ point, loft }) => {
    loft(BODY_PROFILE, 20, 31, mouth.upper);
    mouth.dentition({ point }, true);
    headToThoraxPlug.draw(loft, CHITIN_OCHRE);

    // Wave-16C: TRUE 6 glossy obsidian scorpion ocelli (median dorsal pair + lateral arcs)
    for (const sx of [-1, 1]) {
      for (const [ox, oy, oz, glint] of [
        [2, 22, 22, 0xb8762e],
        [4, 19, 26, 0x995a22],
        [6, 19, 24, 0x774418],
      ]) {
        const px = sx * ox;
        point(px, oy, oz, 0x09080b);
        point(px, oy, oz + 1, glint);
        point(px, oy + 1, oz, 0x5c462b);
      }
      __w16cSweep(point, [
        [sx * 5.2, 20.8, 25.5, 1.25],
        [sx * 7.4, 19.8, 19.5, 1.45],
        [sx * 7.2, 19.0, 12.5, 1.35],
        [sx * 5.8, 18.6, 7.5, 1.15],
      ], 0x8a6b42);
      __w16cSweep(point, [
        [sx * 2.6, 22.8, 22.0, 1.15],
        [sx * 3.8, 22.4, 16.5, 1.35],
        [sx * 4.2, 21.8, 10.0, 1.2],
      ], 0x9c7b4e);
    }
    // Paired central dorsal ocelli & lateral crimson desert eyes
    for (const sx of [-1, 1]) {
      point(sx * 2, 21, 24, EYE_CRIMSON);
      point(sx * 2, 21, 25, EYE_PUPIL);
      point(sx * 6, 19, 25, EYE_CRIMSON);
      point(sx * 6, 19, 26, EYE_CRIMSON);

      // Serrated upper chelicera pincer fangs
      fillTaperedTube(point, sx * 3, 15, 29, sx * 2, 14, 33, 1.3, 0.5, (x, y, z) =>
        CHITIN_DARK(x, y, z),
      );
    }
  });

  // 4. Jaw (Articulated Lower Chelicerae & Oral Plate)
  add('jaw', 'head', [0, 14, 23], [-6, 10, 22], [6, 16, 31], ({ point, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w16cSweep(point, [[-3.523, 14.6, 23, 2.25], [3.523, 14.6, 23, 2.25]], mouth.meta.gum);
    loft(BODY_PROFILE, 23, 30, mouth.lower);
    mouth.dentition({ point }, false);
  });

  // 5. Twin Massive Sickle-Bladed Pedipalp Pincers (`pincer_{L,R}_arm -> pincer_{L,R}_claw`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    // 5. Armored brachial pedipalp arm + massive curved scythe/sickle-bladed scorpion pincer claw
    add(
      `pincer_${sideName}_arm`,
      'cephalothorax',
      [sx * 10, 17, 18],
      [Math.min(sx * 10, sx * 30) - 5, 11, 14],
      [Math.max(sx * 10, sx * 30) + 5, 25, 60],
      ({ point }) => {
        fillTaperedTube(point, sx * 10, 17, 18, sx * 22, 18, 25, 3.2, 2.8, (x, y, z, t) =>
          t > 0.7 ? CHITIN_TERRACOTTA(x, y, z) : CHITIN_OCHRE(x, y, z),
        );
        fillTaperedTube(point, sx * 22, 18, 25, sx * 24, 17, 36, 3.0, 3.4, (x, y, z, t) =>
          t > 0.5 ? CHITIN_GOLD(x, y, z) : CHITIN_SAND(x, y, z),
        );
        fillTaperedTube(point, sx * 24, 17, 36, sx * 23, 17, 45, 4.4, 3.8, (x, y, z, t) =>
          t < 0.25 ? CHITIN_UMBER(x, y, z) : CHITIN_HIGHLIGHT(x, y, z),
        );
        fillTaperedTube(point, sx * 25, 17, 44, sx * 25, 18, 53, 2.8, 1.8, (x, y, z) =>
          CHITIN_TERRACOTTA(x, y, z),
        );
        fillTaperedTube(point, sx * 25, 18, 53, sx * 14, 18, 58, 1.8, 0.7, (x, y, z, t) =>
          t > 0.55 ? CHITIN_DARK(x, y, z) : CHITIN_RUST(x, y, z),
        );
        fillTaperedTube(point, sx * 19, 17, 44, sx * 15, 17, 52, 2.2, 0.7, (x, y, z, t) =>
          t > 0.6 ? CHITIN_DARK(x, y, z) : CHITIN_OCHRE(x, y, z),
        );
      },
    );
  }

  // 6. High-Arching 5-Segment Continuous Venom Tail & Curved Sickle Stinger
  add('tail_0', 'abdomen', [0, 17, -27], [-7, 12, -43], [7, 29, -25], ({ point }) => {
    fillTaperedTube(point, 0, 17, -26, 0, 23, -40, 4.6, 3.8, (x, y, z, t) =>
      t > 0.85 ? CHITIN_UMBER(x, y, z) : CHITIN_OCHRE(x, y, z),
    );
  });

  add('tail_1', 'tail_0', [0, 23, -40], [-6, 20, -49], [6, 42, -36], ({ point }) => {
    fillTaperedTube(point, 0, 23, -40, 0, 39, -45, 3.8, 3.3, (x, y, z, t) =>
      t > 0.85 ? CHITIN_UMBER(x, y, z) : CHITIN_GOLD(x, y, z),
    );
  });

  add('tail_2', 'tail_1', [0, 39, -45], [-6, 37, -48], [6, 65, -10], ({ point }) => {
    fillTaperedTube(point, 0, 39, -45, 0, 54, -32, 3.3, 2.9, (x, y, z, t) =>
      t > 0.85 ? CHITIN_UMBER(x, y, z) : CHITIN_SAND(x, y, z),
    );
    addDorsalChitinKeel(point, -39, 49, 1, 3);
    fillTaperedTube(point, 0, 54, -32, 0, 59, -13, 2.9, 2.6, (x, y, z, t) =>
      t > 0.85 ? CHITIN_TERRACOTTA(x, y, z) : CHITIN_HIGHLIGHT(x, y, z),
    );
    addDorsalChitinKeel(point, -22, 59, 1, 3);
  });

  add('tail_stinger', 'tail_2', [0, 59, -13], [-6, 44, -16], [6, 66, 12], ({ point }) => {
    // Swollen glowing acid-venom telson bulb
    fillTaperedTube(point, 0, 59, -13, 0, 59, -3, 3.2, 4.4, (x, y, z, t) =>
      t > 0.45 && Math.abs(x) >= 2 ? VENOM_GLOW : CHITIN_TERRACOTTA(x, y, z),
    );
    // Razor-curved forward-and-downward sickle stinger hook dripping venom
    fillTaperedTube(point, 0, 59, -3, 0, 55, 6, 3.0, 1.7, (x, y, z) =>
      CHITIN_DARK(x, y, z),
    );
    fillTaperedTube(point, 0, 55, 6, 0, 47, 9, 1.7, 0.7, (x, y, z, t) =>
      t > 0.65 ? VENOM_GLOW : CHITIN_DARK(x, y, z),
    );
  });

  // 7. Four Pairs of Multi-Jointed Desert Chitin Walking Legs (All 8 tarsi strictly at y = 0)
  const legPairs = [
    { idx: 1, parent: 'cephalothorax', hipZ: 13, kneeX: 25, kneeY: 18, kneeZ: 18, footX: 39, footZ: 26 },
    { idx: 2, parent: 'cephalothorax', hipZ: 6, kneeX: 28, kneeY: 18, kneeZ: 8, footX: 44, footZ: 11 },
    { idx: 3, parent: 'abdomen', hipZ: -4, kneeX: 28, kneeY: 18, kneeZ: -6, footX: 44, footZ: -10 },
    { idx: 4, parent: 'abdomen', hipZ: -14, kneeX: 25, kneeY: 18, kneeZ: -19, footX: 39, footZ: -29 },
  ];

  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    for (const lp of legPairs) {
      const hipX = sx * 10;
      const hipY = 15;
      const kneeX = sx * lp.kneeX;
      const kneeY = lp.kneeY;
      const footX = sx * lp.footX;

      if (lp.idx === 2 || lp.idx === 3) {
        add(
          `leg_${sideName}${lp.idx}_upper`,
          lp.parent,
          [hipX, hipY, lp.hipZ],
          [Math.min(hipX, kneeX, footX) - 4, 0, Math.min(lp.hipZ, lp.kneeZ, lp.footZ) - 4],
          [Math.max(hipX, kneeX, footX) + 4, Math.max(hipY, kneeY) + 4, Math.max(lp.hipZ, lp.kneeZ, lp.footZ) + 4],
          ({ point }) => {
            fillTaperedTube(point, hipX, hipY, lp.hipZ, kneeX, kneeY, lp.kneeZ, 2.3, 1.9, (x, y, z, t) =>
              t > 0.85 ? CHITIN_UMBER(x, y, z) : CHITIN_OCHRE(x, y, z),
            );
            fillTaperedTube(point, kneeX, kneeY, lp.kneeZ, footX, 1, lp.footZ, 1.8, 1.0, (x, y, z, t) =>
              t > 0.85 ? CHITIN_DARK(x, y, z) : CHITIN_SAND(x, y, z),
            );
            point(footX, 0, lp.footZ, CHITIN_DARK(footX, 0, lp.footZ));
            point(footX + sx, 0, lp.footZ, CHITIN_UMBER(footX + sx, 0, lp.footZ));
          },
        );
      } else {
        // 7a. Upper arched chitin femur
        add(
          `leg_${sideName}${lp.idx}_upper`,
          lp.parent,
          [hipX, hipY, lp.hipZ],
          [Math.min(hipX, kneeX) - 4, Math.min(hipY, kneeY) - 4, Math.min(lp.hipZ, lp.kneeZ) - 4],
          [Math.max(hipX, kneeX) + 4, Math.max(hipY, kneeY) + 4, Math.max(lp.hipZ, lp.kneeZ) + 4],
          ({ point }) => {
            fillTaperedTube(point, hipX, hipY, lp.hipZ, kneeX, kneeY, lp.kneeZ, 2.3, 1.9, (x, y, z, t) =>
              t > 0.85 ? CHITIN_UMBER(x, y, z) : CHITIN_OCHRE(x, y, z),
            );
          },
        );

        // 7b. Lower slender tibia-tarsus descending strictly to y = 0
        add(
          `leg_${sideName}${lp.idx}_lower`,
          `leg_${sideName}${lp.idx}_upper`,
          [kneeX, kneeY, lp.kneeZ],
          [Math.min(kneeX, footX) - 3, 0, Math.min(lp.kneeZ, lp.footZ) - 3],
          [Math.max(kneeX, footX) + 3, kneeY + 3, Math.max(lp.kneeZ, lp.footZ) + 3],
          ({ point }) => {
            fillTaperedTube(point, kneeX, kneeY, lp.kneeZ, footX, 1, lp.footZ, 1.8, 1.0, (x, y, z, t) =>
              t > 0.85 ? CHITIN_DARK(x, y, z) : CHITIN_SAND(x, y, z),
            );
            // Grounded tarsus claw tip strictly at y = 0
            point(footX, 0, lp.footZ, CHITIN_DARK(footX, 0, lp.footZ));
            point(footX + sx, 0, lp.footZ, CHITIN_UMBER(footX + sx, 0, lp.footZ));
          },
        );
      }
    }
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 1.84,
  height: 1.28,
  depth: 2.16,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 1.72, y: 1.2, z: 2.08 }),
    offset: Object.freeze({ x: 0, y: 0.6, z: 0.12 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 115000,
  maxTriangles: 82000,
  maxDrawCalls: 30,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([1.85, 1.4, 1.95]),
  targetOffset: Object.freeze([0, 0.56, 0.12]),
  fov: 36,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'dune_redrock_arachnid',
  polityId: 'neutral_clockwork_relic_expedition',
  sizeTier: 'large',
  bodySizeM: 2.1,
  rigCategory: 'arachnid',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  sculptMode: 'carapace_arthropod',
});

function _w8aOrig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w8aOrig_createInstance(config = {}) {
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '沙潜镰尾蝎',
  nameEn: 'Sand-Dive Sickle Stinger Scorpion',
  lore: '埋伏在流沙漏斗底部静候震动的琥珀巨蝎，尾节弯曲如弯镰毒钩，投掷音爆石雷可将其从沙层下震翻出地面。',
  category: 'creature',
  subCategory: 'desert_scorpion',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'dune_redrock',
    'sickle_scorpion',
    'arachnid',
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
