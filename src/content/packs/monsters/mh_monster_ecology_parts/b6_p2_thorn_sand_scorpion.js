/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_thorn_sand_scorpion.js
 * S5 Phase 2 (Wave P2F32 / Seat neon02) standalone V3.2 monster ecology module:
 * `c6_mhe_thorn_sand_scorpion` (pack_c6_mh_monster_ecology_parts).
 *
 * Thorntail Dune Scorpion (heavy armored desert arachnid monster) V3.2 sculpt:
 * - Segmented sandy-ochre and terracotta chitin carapace (`pelvis`, `torso`) armed
 *   with dark-brown dorsal keel thorns and overlapping lateral armor plates.
 * - Armored prosoma head (`head`) with glossy black ocelli and articulated serrated
 *   chelicerae mandibles (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Pair of massive spiked serrated pedipalp pincers (`arm_{L,R}_upper`, `claw_{L,R}`),
 *   eight segmented arachnid walking legs (4 primary `motionFit` support legs
 *   `FL/FR/BL/BR` + 4 mid/rear walking legs `ML/MR/RL/RR`) grounded flush at `y = 0`.
 * - Five-segment high-arching scorpion metasoma tail (`tail_0..tail_4`) curving
 *   overhead and ending in a swollen amber venom telson bulb with a hooked stinger.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'plantigrade'`), dual LOD
 *   (`LOD0` / `LOD1`), and full desert ambush/venom-strike animations.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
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
        -0.14,
        0.028,
        0.056
      ],
      "max": [
        -0.028,
        0.112,
        0.112
      ]
    },
    "center": [
      -0.084,
      0.07,
      0.084
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.028,
    "pupilShape": "Compound",
    "irisHex": "#ffbe44",
    "eyelidHex": "#6b4c2a",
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
        0.056,
        0.028,
        0.056
      ],
      "max": [
        0.168,
        0.112,
        0.112
      ]
    },
    "center": [
      0.112,
      0.07,
      0.084
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.028,
    "pupilShape": "Compound",
    "irisHex": "#ffbe44",
    "eyelidHex": "#6b4c2a",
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


export const ITEM_ID = 'c6_mhe_thorn_sand_scorpion';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE_M = 0.028;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      if (mat !== undefined) g.set(x - a, y - b, z - c, color, mat);
      else g.set(x - a, y - b, z - c, color);
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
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
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.28,
  moodTint: Object.freeze([0.78, 0.56, 0.24]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.14, 0.028, 0.056], max: [-0.028, 0.112, 0.112] }, center: [-0.084, 0.07, 0.084], facing: [0, 0, 1], voxelSize: 0.028, pupilShape: 'Compound', irisHex: '#121010', eyelidHex: '#6b4c2a', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.056, 0.028, 0.056], max: [0.168, 0.112, 0.112] }, center: [0.112, 0.07, 0.084], facing: [0, 0, 1], voxelSize: 0.028, pupilShape: 'Compound', irisHex: '#121010', eyelidHex: '#6b4c2a', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'crustacean_arachnid',
  idle: 'prowl',
  strideHz: 1.85,
  tailLag: 0.72,
  sway: 0.075,
  counter: 0.065,
  breathHz: 0.44,
  breath: 0.006,
  curiosity: 0.16,
  jawOpen: 0.44,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Primary 4 support walking legs have tarsus pivots at y = 3 voxels; tips rest flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower', 'paw_L1']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower', 'paw_R1']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower', 'paw_L3']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower', 'paw_R3']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const SCORPION_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.18, 0.18], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.24 }),
  head: jointLimits('head', false, { rx: [-0.18, 0.18], ry: [-0.22, 0.22], rz: [-0.12, 0.12] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.46], ry: [0, 0], rz: [0, 0] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.36, 0.36], ry: [-0.45, 0.45], rz: [-0.30, 0.30] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.36, 0.36], ry: [-0.45, 0.45], rz: [-0.30, 0.30] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.32], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.36 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.36, 0.36], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.40 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.40, 0.40], ry: [-0.36, 0.36], rz: [-0.20, 0.20], bend: 0.44 }),
  tail_4: jointLimits('tail_4', false, { rx: [-0.48, 0.48], ry: [-0.40, 0.40], rz: [-0.24, 0.24], bend: 0.54 }),
});

const PALETTE = Object.freeze({
  sandBright: 0xd9ad62,
  sandMain: 0xc29044,
  ochreMid: 0x9e6a2d,
  ochreDark: 0x73471d,
  chitinSeam: 0x4f2f14,
  thornDark: 0x3b2210,
  thornTip: 0x261509,
  bellyTan: 0xb89660,
  pincerEdge: 0x5c3616,
  pincerTeeth: 0xe6cfa1,
  venomAmberCore: 0xffc83b,
  venomAmberGlow: 0xe8891a,
  venomStinger: 0x401c0c,
  eyeBlack: 0x121010,
  eyeIris: 0xffc444,
  eyeIrisRim: 0xebb034,
  eyeGlint: 0xf5f7fa,
  gum: 0x7a4236,
  palate: 0x592d24,
  tongue: 0x965748,
});

function chitinHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Low-slung armored scorpion carapace profile (-16 rear mesosoma to +16 anterior prosoma).
const carapaceProfile = axialProfile([
  [-16, 12.6, 4.6, 3.6],
  [-11, 13.0, 8.2, 5.2],
  [-5, 13.4, 10.2, 6.2],
  [2, 13.6, 10.6, 6.4],
  [9, 13.4, 9.4, 5.6],
  [14, 13.0, 7.2, 4.6],
  [17, 12.6, 5.2, 3.8],
]);

// Anterior chelicerae head profile with generous rear margin for loftSocketPlug.
const headProfile = axialProfile([
  [4, 12.8, 6.8, 4.6],
  [11, 12.8, 6.2, 4.4],
  [15, 12.4, 5.2, 4.0],
  [18, 12.0, 3.8, 3.4],
  [21, 11.8, 2.6, 2.6],
  [22, 11.6, 2.2, 2.2],
]);

function shadeCarapace(x, y, z, ny = 0, nx = 0) {
  const n = chitinHash(x + 7, y + 17, z + 29);
  // Segmented sandy-ochre abdominal tergite bands
  const seam = ((z % 4) + 4) % 4 === 0;
  if (ny < -0.40) return seam ? PALETTE.ochreDark : PALETTE.bellyTan;
  if (ny > 0.55) {
    if (seam) return PALETTE.chitinSeam;
    if (Math.abs(nx) < 0.25) return PALETTE.ochreDark;
    return n > 0.48 ? PALETTE.sandBright : PALETTE.sandMain;
  }
  if (seam) return PALETTE.ochreDark;
  return n > 0.50 ? PALETTE.sandMain : PALETTE.ochreMid;
}

function shadeHeadChitin(x, y, z, ny = 0) {
  if (z >= 19) return PALETTE.thornDark;
  if (ny > 0.45) return PALETTE.ochreMid;
  return PALETTE.sandMain;
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, colorFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  for (let x = x0; x <= x1; x++) {
    const dx = (x - cx) / rx;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let z = z0; z <= z1; z++) {
        const dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
          draw.point(x, y, z, col);
        }
      }
    }
  }
}

function sculptSpikedPincerClaw(draw, s, px, py, pz) {
  // Massive thick armored sandy-ochre pincer palm (chela manus)
  fillEllipsoid(draw, px + s * 2, py, pz + 4, 4.6, 3.6, 5.8, (x, y, z) => {
    const n = chitinHash(x, y, z);
    if (y >= py + 2 && Math.abs(x - (px + s * 2)) >= 3) return PALETTE.thornDark;
    return n > 0.50 ? PALETTE.sandBright : PALETTE.ochreMid;
  });

  // Outer thorny chitin spikes along outer pincer edge
  for (let dz = 1; dz <= 8; dz += 3) {
    draw.point(px + s * 7, py + 1, pz + dz, PALETTE.thornDark);
    draw.point(px + s * 8, py + 1, pz + dz + 1, PALETTE.thornTip);
  }

  // Outer fixed serrated pincer blade curving inward
  __w16cSweep(draw.point, 
    [
      [px + s * 4.2, py, pz + 8.5, 2.1],
      [px + s * 4.5, py, pz + 13.5, 1.6],
      [px + s * 2.2, py, pz + 18.0, 1.1],
      [px + s * 0.2, py, pz + 20.0, 0.8],
    ],
    (x, y, z) => (z >= pz + 17 ? PALETTE.thornTip : PALETTE.pincerEdge),
  );

  // Inner movable serrated pincer blade curving outward to meet tip
  __w16cSweep(draw.point, 
    [
      [px - s * 0.6, py, pz + 8.5, 1.9],
      [px - s * 1.4, py, pz + 13.0, 1.5],
      [px - s * 0.2, py, pz + 17.5, 1.0],
      [px + s * 0.8, py, pz + 19.5, 0.75],
    ],
    (x, y, z) => (z >= pz + 17 ? PALETTE.thornTip : PALETTE.ochreDark),
  );

  // Pale serrated grasping teeth lining inner pincer gap
  for (let dz = 10; dz <= 16; dz += 2) {
    draw.point(px + s * 2, py, pz + dz, PALETTE.pincerTeeth);
    draw.point(px + s * 1, py, pz + dz + 1, PALETTE.pincerTeeth);
  }
}

function sculptArachnidLegFoot(draw, fx, fz) {
  // Armored tarsus tip & twin tiny hooked arachnid ungues resting flush at y = 0
  __w16cSweep(draw.point, 
    [
      [fx, 3.2, fz, 1.4],
      [fx, 1.5, fz, 1.3],
      [fx, 0.5, fz, 1.2],
    ],
    PALETTE.ochreDark,
  );
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      draw.point(fx + dx, 0, fz + dz, (dx === 0 && dz === 0) ? PALETTE.thornTip : PALETTE.thornDark);
      draw.point(fx + dx, 1, fz + dz, PALETTE.ochreDark);
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 11, 12];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => 11.6 - Math.max(0, z - 12) * 0.04,
    tip: 22,
    baleen: false,
    skin: shadeHeadChitin,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const plugTorso = loftSocketPlug(carapaceProfile, -2, -1, 0.34, 3);
  const plugHead = loftSocketPlug(headProfile, 12, -1, 0.34, 2);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: SCORPION_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return model.bone(name, parent, pivot);
      return model.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'scale',
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  const drawExtraLeg = (draw, s, hipZ, kneeZ, footZ) => {
    const hipX = s * 10;
    const kneeX = s * 18;
    const footX = s * 23;
    __w16cSweep(draw.point, 
      [
        [hipX, 11.4, hipZ, 2.0],
        [(hipX + kneeX) * 0.5, 14.6, (hipZ + kneeZ) * 0.5, 1.8],
        [kneeX, 13.0, kneeZ, 1.6],
        [(kneeX + footX) * 0.5, 7.6, (kneeZ + footZ) * 0.5, 1.4],
        [footX, 1.5, footZ, 1.3],
      ],
      (x, y) => (y >= 15 ? PALETTE.thornDark : y % 3 === 0 ? PALETTE.chitinSeam : PALETTE.sandMain),
    );
    sculptArachnidLegFoot(draw, footX, footZ);
  };

  // 1. PELVIS (rear segmented mesosoma carapace + dorsal thorn spines + rear-mid walking legs, parented to root)
  part('pelvis', 'root', [0, 12, -9], [-26, 0, -17], [26, 22, 0], (draw) => {
    draw.loft(carapaceProfile, -16, -2, shadeCarapace);
    // Twin rows of dark-brown armored dorsal thorns along mesosoma
    for (let z = -14; z <= -4; z += 4) {
      draw.point(0, 19, z, PALETTE.thornDark);
      draw.point(0, 20, z - 1, PALETTE.thornTip);
      for (const s of [-1, 1]) {
        draw.point(s * 6, 17, z, PALETTE.thornDark);
        draw.point(s * 7, 18, z - 1, PALETTE.thornTip);
      }
    }
    for (const s of [-1, 1]) drawExtraLeg(draw, s, -5, -6, -7);
  });

  // 2. TORSO (broad armored prosoma carapace shield + spiny dorsal ridge + mid walking legs)
  part('torso', 'pelvis', [0, 12, -2], [-26, 0, -8], [26, 23, 17], (draw) => {
    plugTorso.draw(draw.loft, PALETTE.ochreDark);
    draw.loft(carapaceProfile, -3, 15, shadeCarapace);
    // Heavy dorsal thorn ridges & lateral shoulder armor spikes
    for (let z = -1; z <= 11; z += 4) {
      draw.point(0, 20, z, PALETTE.thornDark);
      draw.point(0, 21, z - 1, PALETTE.thornTip);
      for (const s of [-1, 1]) {
        draw.point(s * 8, 17, z, PALETTE.thornDark);
        draw.point(s * 9, 18, z - 1, PALETTE.thornTip);
      }
    }
    for (const s of [-1, 1]) drawExtraLeg(draw, s, 2, 2, 2);
  });

  // 3. HEAD (anterior prosoma visor, median & lateral scorpion ocelli, upper chelicerae)
  sculptMatBone(semRig, 'head', 'torso', [0, 13, 13], [-8, 7, 7], [8, 19, 23], (draw) => {
    plugHead.draw(draw.loft, PALETTE.ochreDark);
    draw.loft(headProfile, 11, 21, mouth.upper);
    mouth.dentition(draw, true);

    // Option B micro-recessed median & lateral scorpion ocelli with chitinous brow rim
    for (const s of [-1, 1]) {
      for (let bx = 2; bx <= 5; bx++) {
        for (let by = 14; by <= 16; by++) {
          draw.clear(s * bx, by, 17);
          draw.clear(s * bx, by, 18);
          draw.point(s * bx, by, 14, PALETTE.ochreDark);
        }
      }
      for (let bx = 2; bx <= 3; bx++) {
        for (let by = 15; by <= 16; by++) {
          // Wave-16C: TRUE 6 glossy obsidian scorpion ocelli (ZERO square white blocks)
          draw.point(s * bx, by, 15, PALETTE.ochreDark, 'eyelid_skin');
        }
      }
      for (const [ox, oy, oz, glint] of [
        [2, 16, 16, 0xffd060], // anterior median ocellus
        [4, 15, 16, 0xf2aa38], // lateral ocellus 1
        [5, 16, 15, 0xe08e28], // lateral ocellus 2
      ]) {
        draw.point(s * ox, oy, oz - 1, 0x09080b, 'eyelid_skin');
        draw.point(s * ox, oy, oz, 0x08070a, 'eye_cornea');
        draw.point(s * ox, oy, oz + 1, glint, 'eye_cornea');
      }
      for (let bx = 2; bx <= 5; bx++) {
        draw.point(s * bx, 17, 15, PALETTE.ochreDark, 'eyelid_skin');
        draw.point(s * bx, 17, 16, PALETTE.ochreDark, 'eyelid_skin');
        draw.point(s * bx, 18, 15, PALETTE.ochreDark);
      }
      // Curved upper chelicerae fangs
      draw.point(s * 2, 11, 21, PALETTE.thornTip);
      draw.point(s * 2, 10, 22, PALETTE.thornTip);
    }
    // Strictly interior throat bulkhead (z=15..17) & oral roof vault (z=18..19), enclosed by chitin
    for (let z = 15; z <= 17; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 9; y <= 14; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 8, z, PALETTE.ochreDark);
        draw.point(x, 15, z, PALETTE.sandMain);
      }
      for (const sx of [-3, 3]) {
        for (let y = 9; y <= 14; y++) draw.point(sx, y, z, PALETTE.ochreDark);
      }
    }
    for (let z = 18; z <= 19; z++) {
      for (let y = 10; y <= 13; y++) draw.clear(0, y, z);
      draw.point(0, 14, z, PALETTE.palate);
      for (const sx of [-1, 1]) {
        for (let y = 10; y <= 12; y++) draw.clear(sx, y, z);
        draw.point(sx, 13, z, PALETTE.palate);
        draw.clear(sx * 2, 10, z);
        draw.point(sx * 2, 11, z, PALETTE.gum);
      }
    }
  });

  // 4. JAW (articulated lower serrated chelicerae mandibles via oralSculpt)
  sculptMatBone(semRig, 'jaw', 'head', hinge, [-6, 7, 11], [6, 14, 23], (draw) => {
    draw.loft(headProfile, 12, 22, mouth.lower);
    mouth.dentition(draw, false);
    // Solid ventral chin shell + strictly interior tongue trough (z=18..19, x=-2..2)
    for (let z = 14; z <= 21; z++) {
      for (let x = -3; x <= 3; x++) draw.point(x, 8, z, PALETTE.ochreDark);
    }
    for (let z = 18; z <= 19; z++) {
      for (let y = 10; y <= 12; y++) draw.clear(0, y, z);
      draw.point(0, 9, z, PALETTE.tongue);
      for (const sx of [-1, 1]) {
        for (let y = 11; y <= 12; y++) draw.clear(sx, y, z);
        draw.point(sx, 10, z, PALETTE.tongue);
        draw.point(sx * 2, 12, z, PALETTE.gum);
      }
    }
    // Resting closed front chelicerae lip seal on jaw (rotates open with jaw; zero exterior bleed at rest)
    for (let z = 20; z <= 22; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 9; y <= 12; y++) draw.point(x, y, z, PALETTE.thornDark);
      }
    }
  });

  // 5-6. PAIR OF MASSIVE SPIKED PEDIPALP PINCER ARMS (`arm_{L,R}_upper` with integrated chela)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const shX = s * 9;
    const elbX = s * 16;
    const armXLo = Math.min(shX - 5, s < 0 ? elbX - 10 : elbX - 5);
    const armXHi = Math.max(shX + 5, s < 0 ? elbX + 5 : elbX + 10);

    part(`arm_${tag}_upper`, 'torso', [shX, 13, 12], [armXLo, 7, 8], [armXHi, 19, 43], (draw) => {
      __w16cSweep(draw.point, 
        [
          [shX, 13.0, 12.0, 3.2],
          [s * 13.5, 13.2, 15.5, 3.0],
          [elbX, 13.0, 20.5, 2.8],
        ],
        (x, y, z) => ((z % 3 === 0) ? PALETTE.chitinSeam : PALETTE.sandMain),
      );
      // Outer pedipalp elbow thorns
      draw.point(elbX + s * 3, 14, 18, PALETTE.thornDark);
      draw.point(elbX + s * 4, 14, 17, PALETTE.thornTip);
      sculptSpikedPincerClaw(draw, s, elbX, 13, 20);
    });
  }

  // 9-20. FOUR PRIMARY MOTIONFIT WALKING LEGS (`L1`, `R1`, `L3`, `R3`) grounded flush at y = 0
  const primaryLegs = [
    { id: 'L1', s: -1, parent: 'torso', hipZ: 8, kneeZ: 10, footZ: 12 },
    { id: 'R1', s: 1, parent: 'torso', hipZ: 8, kneeZ: 10, footZ: 12 },
    { id: 'L3', s: -1, parent: 'pelvis', hipZ: -11, kneeZ: -14, footZ: -16 },
    { id: 'R3', s: 1, parent: 'pelvis', hipZ: -11, kneeZ: -14, footZ: -16 },
  ];

  for (const { id, s, parent, hipZ, kneeZ, footZ } of primaryLegs) {
    const hipX = s * 9;
    const kneeX = s * 17;
    const footX = s * 22;

    // Upper arachnid femur arching upward & outward
    part(
      `leg_${id}_upper`,
      parent,
      [hipX, 11, hipZ],
      [Math.min(hipX, kneeX) - 3, 8, Math.min(hipZ, kneeZ) - 3],
      [Math.max(hipX, kneeX) + 3, 18, Math.max(hipZ, kneeZ) + 3],
      (draw) => {
        __w16cSweep(draw.point, 
          [
            [hipX, 11.4, hipZ, 2.2],
            [(hipX + kneeX) * 0.5, 14.5, (hipZ + kneeZ) * 0.5, 1.9],
            [kneeX, 13.0, kneeZ, 1.8],
          ],
          (x, y, z) => (y >= 15 ? PALETTE.thornDark : PALETTE.ochreMid),
        );
      },
    );

    // Lower patella/tibia angling steeply down toward ground
    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [kneeX, 13, kneeZ],
      [Math.min(kneeX, footX) - 3, 2, Math.min(kneeZ, footZ) - 3],
      [Math.max(kneeX, footX) + 3, 15, Math.max(kneeZ, footZ) + 3],
      (draw) => {
        __w16cSweep(draw.point, 
          [
            [kneeX, 13.2, kneeZ, 1.8],
            [(kneeX + footX) * 0.5, 8.2, (kneeZ + footZ) * 0.5, 1.5],
            [footX, 3.4, footZ, 1.4],
          ],
          (x, y) => (y % 3 === 0 ? PALETTE.chitinSeam : PALETTE.sandMain),
        );
      },
    );

    // Tarsus claw grounded flush at y = 0
    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      [footX, 3, footZ],
      [footX - 3, 0, footZ - 3],
      [footX + 3, 5, footZ + 3],
      (draw) => {
        sculptArachnidLegFoot(draw, footX, footZ);
      },
    );
  }



  // 25-29. FIVE-SEGMENT HIGH-ARCHING VENOMOUS SCORPION TAIL (`tail_0..tail_4`)
  // Tail_0: rear base curling upward (z = -15..-22, y = 13..20)
  part('tail_0', 'pelvis', [0, 13, -15], [-6, 9, -24], [6, 23, -12], (draw) => {
    __w16cSweep(draw.point, 
      [
        [0, 13.0, -14.5, 4.0],
        [0, 15.8, -18.5, 3.6],
        [0, 19.8, -21.5, 3.2],
      ],
      (x, y, z) => (y % 3 === 0 ? PALETTE.chitinSeam : PALETTE.sandMain),
    );
    for (const s of [-1, 1]) {
      draw.point(s * 3, 17, -20, PALETTE.thornDark);
      draw.point(s * 4, 18, -21, PALETTE.thornTip);
    }
  });

  // Tail_1: ascending vertical spine segment (z = -21..-26, y = 20..29)
  part('tail_1', 'tail_0', [0, 20, -21], [-6, 18, -28], [6, 32, -18], (draw) => {
    __w16cSweep(draw.point, 
      [
        [0, 19.5, -21.5, 3.3],
        [0, 24.5, -24.2, 3.0],
        [0, 29.5, -24.5, 2.8],
      ],
      (x, y) => (y % 3 === 0 ? PALETTE.chitinSeam : PALETTE.ochreMid),
    );
    for (const s of [-1, 1]) {
      draw.point(s * 3, 25, -25, PALETTE.thornDark);
      draw.point(s * 4, 26, -26, PALETTE.thornTip);
    }
  });

  // Tail_2: high crest & overhead forward-thrusting metasoma arch (z = -24..-7, y = 29..42)
  part('tail_2', 'tail_1', [0, 29, -24], [-6, 27, -27], [6, 45, -5], (draw) => {
    __w16cSweep(draw.point, 
      [
        [0, 29.0, -24.5, 2.9],
        [0, 34.5, -22.5, 2.7],
        [0, 38.0, -17.5, 2.5],
      ],
      (x, y, z) => (z % 3 === 0 ? PALETTE.chitinSeam : PALETTE.sandBright),
    );
    draw.point(0, 38, -23, PALETTE.thornDark);
    draw.point(0, 40, -24, PALETTE.thornTip);
    __w16cSweep(draw.point, 
      [
        [0, 38.0, -17.5, 2.6],
        [0, 40.8, -12.5, 2.4],
        [0, 40.5, -7.5, 2.2],
      ],
      (x, y, z) => (z % 3 === 0 ? PALETTE.chitinSeam : PALETTE.sandMain),
    );
    for (const s of [-1, 1]) {
      draw.point(s * 2, 43, -12, PALETTE.thornDark);
      draw.point(s * 3, 44, -12, PALETTE.thornTip);
    }
  });

  // Tail_4: swollen glowing amber venom telson bulb & razor-sharp hooked stinger (z = -7..6, y = 32..44)
  part('tail_4', 'tail_2', [0, 40, -7], [-6, 30, -10], [6, 45, 7], (draw) => {
    // Swollen amber-gold translucent venom gland sac (telson)
    fillEllipsoid(draw, 0, 39.2, -3.0, 3.6, 3.8, 4.4, (x, y, z) => {
      const d = Math.hypot(x, y - 39.2, z + 3.0);
      if (d <= 2.2) return PALETTE.venomAmberCore;
      if (y >= 41.5) return PALETTE.ochreDark;
      return PALETTE.venomAmberGlow;
    });
    // Curved razor-sharp hooked dark-amber venom stinger pointing forward & down
    __w16cSweep(draw.point, 
      [
        [0, 39.2, 0.8, 1.5],
        [0, 38.0, 3.6, 1.1],
        [0, 35.4, 5.2, 0.85],
        [0, 32.8, 4.4, 0.65],
      ],
      (x, y) => (y <= 34 ? PALETTE.venomAmberCore : PALETTE.venomStinger),
    );
  });

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    baseAnimate(timeSec, action, dtSec);
    const j = handle.joints;
    const key = typeof action === 'string' ? action : 'idle';
    const isMoving = key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep' || key === 'attack_charge';
    const isSleep = key === 'sleep' || key === 'death';
    if (!isSleep) {
      if (j.pelvis) {
        if (j.pelvis.position && j.pelvis.pivotLocal) {
          j.pelvis.position.y = j.pelvis.pivotLocal.y + (isMoving ? Math.max(0, Math.sin(timeSec * (key === 'run' ? 9.5 : 5.8)) * 0.01) : 0);
        }
        j.pelvis.rotation.x = 0;
        j.pelvis.rotation.z = Math.max(-0.02, Math.min(0.02, j.pelvis.rotation.z));
      }
      if (j.torso) j.torso.rotation.x = 0;
      if (j.arm_L_upper) j.arm_L_upper.rotation.x = Math.min(-0.06, j.arm_L_upper.rotation.x);
      if (j.arm_R_upper) j.arm_R_upper.rotation.x = Math.min(-0.06, j.arm_R_upper.rotation.x);
      if (isMoving) {
        const isFast = key === 'run' || key === 'attack_charge';
        const spd = isFast ? 9.5 : key === 'prowl' ? 4.2 : 5.8;
        for (const [tag, xSign, zSign, phOff] of [['L1', -1, -1, 0], ['R1', 1, -1, Math.PI], ['L3', -1, 1, Math.PI], ['R3', 1, 1, 0]]) {
          const ph = timeSec * spd + phOff;
          const sw = Math.max(0, Math.sin(ph));
          const swp = Math.cos(ph);
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          const pw = j[`paw_${tag}`];
          if (up) { up.rotation.x = zSign * (isFast ? 0.24 : 0.16) * sw; up.rotation.y = xSign * (isFast ? 0.22 : 0.15) * swp; up.rotation.z = xSign * (isFast ? 0.18 : 0.12) * sw; }
          if (lo) { lo.rotation.x = (isFast ? 0.34 : 0.22) * sw; lo.rotation.y = 0; lo.rotation.z = -xSign * (isFast ? 0.10 : 0.06) * sw; }
          if (pw) { pw.rotation.x = 0; pw.rotation.y = 0; pw.rotation.z = 0; }
        }
      } else {
        for (const tag of ['L1', 'R1', 'L3', 'R3']) {
          for (const k of [`leg_${tag}_upper`, `leg_${tag}_lower`, `paw_${tag}`]) {
            if (j[k]) { j[k].rotation.x = 0; j[k].rotation.y = 0; j[k].rotation.z = 0; }
          }
        }
      }
    }
  };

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

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.72, y: 0, z: -0.82 }),
  max: Object.freeze({ x: 0.72, y: 1.30, z: 1.24 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.66,
  height: 1.30,
  center: Object.freeze({ x: 0, y: 0.65, z: 0.08 }),
});

function _w8aOrig_createInstance() {
  const inst = new IsekaiMonsterEcologyArchetypeBase({
    id: ITEM_ID,
    name: '棘尾沙蝎',
    nameEn: 'Thorntail Dune Scorpion',
    lore: '潜伏于灼热荒漠沙丘的重装巨蝎，沙黄与赭棕甲壳布满暗褐棘刺，挥舞一对锯齿巨螯与八条分节步足，高高弓起的五节长尾末端悬着毒琥珀弯钩尾针。',
    tags: ['monster', 'ecology', 'arachnid', 'thorn_sand_scorpion', 'venom_tail'],
    icon: `icon_${ITEM_ID}`,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    combatStats: {
      level: 9,
      maxHp: 142,
      ac: 19,
      speed: 8.0,
      abilities: { STR: 19, DEX: 14, CON: 18, INT: 5, WIS: 12, CHA: 7 },
      actions: ['attack_bite', 'attack_claw_l', 'attack_claw_r', 'attack_tail_sweep', 'attack_charge'],
      xpReward: 620,
    },
    primaryStratumIndex: 0,
    habitatStrata: ['shifting_ochre_erg', 'sunbaked_sandstone_basin'],
    dietCategory: 'carnivore',
    trophicTier: 4,
    preyIds: ['dune_lizard', 'desert_jerboa'],
    predatorIds: [],
    circadianHabit: 'nocturnal',
    magicStoneTier: 'B',
    ecologicalWeaknesses: [
      {
        id: 'wk_scorpion_sever_venom_tail',
        mechanismType: 'slashing_ice_sever_telson',
        triggerTags: ['slashing', 'ice', 'frost'],
        requiredToolOrElement: 'slashing_ice',
        checkSkill: '自然',
        checkDc: 15,
        damageMultiplier: 1.55,
      },
    ],
  });
  inst.sizeTier = 'large_beast';
  return inst;
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.c6_mh_ecology.${ITEM_ID}.name`,
  i18nLoreKey: `pack.c6_mh_ecology.${ITEM_ID}.lore`,
  name: '棘尾沙蝎',
  nameEn: 'Thorntail Dune Scorpion',
  lore: '潜伏于灼热荒漠沙丘的重装巨蝎，沙黄与赭棕甲壳布满暗褐棘刺，挥舞一对锯齿巨螯与八条分节步足，高高弓起的五节长尾末端悬着毒琥珀弯钩尾针。',
  category: 'monster',
  subCategory: 'armored_arachnid_monster',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze([
    'monster',
    'ecology',
    'arachnid',
    'thorn_sand_scorpion',
    'venom_tail',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.05,
    withersHeightM: 1.26,
    shoulderHeightM: 1.26,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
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
