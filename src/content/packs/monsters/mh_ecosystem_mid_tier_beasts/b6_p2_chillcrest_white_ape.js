/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_chillcrest_white_ape.js
 * S5_PHASE2 Wave P2F34 Seat neon01:
 * `c11_mhb_mon_chillcrest_white_ape` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 寒冠白猿 / 寒冠白毛猿 / Chill-Crest Snowpeak White Ape.
 *
 * Creature V3.2 upgrades:
 * - High-alpine snowpeak great-ape beast lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with broad muscular shoulders, silver-white & pale frost-blue coat,
 *   and a towering jagged cyan-ice crown crest extending into a saw-toothed dorsal ice spine
 *   from skull through hunched back and pelvis.
 * - Majestic fanged roaring jaws articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`), overhanging brow, glowing ice-cyan eyes,
 *   and protruding ivory canine tusks.
 * - Massive knuckle-walking long arms fitted with rear-jutting ice-spike elbow guards and
 *   dark volcanic-rock knuckle fists, paired with stout plantigrade hindlegs strictly flush
 *   at `y = 0` on both LOD0 and LOD1, plus `JointConstraints` and `motionFit`
 *   (`preset: 'plantigrade'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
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
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "ogre_troll",
  archetype: "heavy_biped",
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
      eyelidHex: "#443830",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#e6a83a",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [-0.1, 0.025, 0.25],
      "max": [-0.05, 0.075, 0.3]
    },
    "center": [-0.075, 0.05, 0.275],
    "facing": [0, 0, 1],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#38c4e8",
    "eyelidHex": "#6c7c8e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [0.05, 0.025, 0.25],
      "max": [0.1, 0.075, 0.3]
    },
    "center": [0.075, 0.05, 0.275],
    "facing": [0, 0, 1],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#38c4e8",
    "eyelidHex": "#6c7c8e",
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


export const ASSET_ID = 'c11_mhb_mon_chillcrest_white_ape';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.025;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0, 0.175]),
      max: Object.freeze([-0.025, 0.1, 0.25]),
    }),
    center: Object.freeze([-0.0625, 0.0625, 0.1875]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0x6ef0ff,
    eyelidHex: 0x6c7c8e,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.05, 0, 0.175]),
      max: Object.freeze([0.125, 0.1, 0.25]),
    }),
    center: Object.freeze([0.1, 0.05, 0.2125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0x6ef0ff,
    eyelidHex: 0x6c7c8e,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Medium',
  attackStyle: 'club_overhead',
  emergentActions: Object.freeze(['chest_beat_roar', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.66,
  sway: 0.066,
  lateral: 0.024,
  counter: 0.058,
  tailLag: 0.36,
  crestLag: 0.22,
  curiosity: 0.2,
  breathHz: 0.5,
  breath: 0.018,
  jawOpen: 0.5,
  windup: 0.34,
  strike: 0.15,
  recovery: 0.4,
  availableActions: AVAILABLE_ACTIONS,
});

const CHILLCREST_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.16, 0.16], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.44], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.5], ry: [-0.54, 0.54], rz: [-0.24, 0.24], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.54], ry: [0, 0], rz: [0, 0] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.35], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.35], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.65, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.65, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.3, 0.34], ry: [-0.3, 0.3], rz: [-0.18, 0.18], bend: 0.32 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Silver-white & pale frost-blue snowpeak fur
  furSilverWhite: paint('fur', 0xeef5fb),
  furFrostBlue: paint('fur', 0xb8d8ec),
  furGlacierShade: paint('fur', 0x89aec7),
  furUnderbelly: paint('fur', 0x67839b),
  // Crystal cyan chillcrest & saw-toothed ice spine
  iceCyan: paint('glaze', 0x38d4f2),
  iceGlint: paint('glaze', 0xd4faff),
  iceDeep: paint('glaze', 0x1a82ad),
  // Slate-rock face & dark volcanic palm/sole pads
  faceRock: paint('ashlar', 0x3f4e5e),
  faceShadow: paint('ashlar', 0x26313d),
  palmRock: paint('ashlar', 0x23272e),
  palmEdge: paint('ashlar', 0x39404b),
  // Fangs & glowing cyan eyes
  fangIvory: 0xf8f3e6,
  eyeCyan: 0x5ef2ff,
  eyePupil: 0x10212b,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x361826,
  palate: 0x8a3b4e,
  gum: 0x344226,
  tongue: 0xd16e80,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeChillcrestFur(x, y, z, ny = 0) {
  const h = hash3(x, y, z);
  // Thick silver-white upper shoulder & chest coat
  if (ny > 0.2 || (z > 2 && ny > -0.1)) {
    return evalColor(h > 0.7 ? PAL.furFrostBlue : PAL.furSilverWhite, x, y, z);
  }
  // Pale frost-blue shaded flanks & deep glacier belly
  if (ny < -0.4) {
    return evalColor(PAL.furUnderbelly, x, y, z);
  }
  return evalColor(h > 0.55 ? PAL.furFrostBlue : PAL.furGlacierShade, x, y, z);
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, shadeFn, mat = 1) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  const invX = 1 / Math.max(0.5, rx);
  const invY = 1 / Math.max(0.5, ry);
  const invZ = 1 / Math.max(0.5, rz);
  for (let z = z0; z <= z1; z++) {
    const dz = (z - cz) * invZ;
    const dz2 = dz * dz;
    if (dz2 > 1) continue;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invY;
      const dyz2 = dy * dy + dz2;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invX;
        if (dx * dx + dyz2 <= 1) {
          draw.point(x, y, z, evalColor(shadeFn, x, y, z), mat);
        }
      }
    }
  }
}

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 14) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, (x, y, z) => evalColor(shadeFn, x, y, z, t));
  }
}

function paintIceBlade(draw, base, tip, rBase) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.55,
    (x, y, z, t) =>
      t > 0.72 ? PAL.iceGlint(x, y, z) : t < 0.25 ? PAL.iceDeep(x, y, z) : PAL.iceCyan(x, y, z),
    10
  );
}

function buildProfiles() {
  // Powerful snowpeak ape torso rising from muscular hips (-19) to massive broad shoulders (+19)
  const body = axialProfile([
    [-19, 18.0, 6.4, 5.8],
    [-13, 20.2, 9.8, 9.0],
    [-5, 26.2, 11.8, 11.0],
    [3, 33.4, 14.4, 13.4],
    [10, 38.0, 13.6, 12.8],
    [15, 40.6, 9.6, 9.2],
    [19, 42.4, 7.6, 7.6],
  ]);

  // Fierce snowpeak ape skull & roaring fanged muzzle (z = 10..29)
  const head = axialProfile([
    [10, 42.2, 7.2, 7.2],
    [15, 43.4, 7.6, 7.6],
    [20, 43.0, 6.8, 6.8],
    [24, 41.6, 5.4, 5.4],
    [27, 40.4, 4.4, 4.4],
    [29, 39.8, 3.6, 3.6],
  ]);

  return { body, head };
}

export function buildChillcrestWhiteApeRig(assetId = ASSET_ID, ctx = {}) {
  const { body, head } = buildProfiles();
  const lodLevel = ctx.lodLevel ?? 0;
  const vs = ctx.voxelSizeMeters ?? VOXEL_SIZE;

  // Roaring fanged jaws articulated via oralSculpt
  const hinge = [0, 39, 20];
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 39.8 - 0.1 * Math.max(0, z - 20),
    tip: 28,
    baleen: false,
    skin: (x, y, z, ny) => {
      if (z >= 21 && Math.abs(x) < 5.6 && y < 45.8) {
        return evalColor(z >= 26 ? PAL.faceShadow : PAL.faceRock, x, y, z);
      }
      if (ny > 0.35) return evalColor(PAL.furSilverWhite, x, y, z);
      return shadeChillcrestFur(x, y, z, ny);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoPelvis = loftSocketPlug(body, -5, -1, 0.24, 4);
  const plugNeckTorso = loftSocketPlug(body, 13, -1, 0.28, 2);
  const plugHeadNeck = loftSocketPlug(head, 15, -1, 0.3, 2);

  const kernel = rig(assetId, vs, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 22, tip: 29 },
    limits: CHILLCREST_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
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
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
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
      draw({ point, rod, loft, clear });
    });
  };
}

  const part = sculptorWithHeadMat(kernel);

  // 1. Pelvis (compact muscular hindquarters with lower dorsal ice spines)
  part('pelvis', 'root', [0, 20, -11], [-12, 10, -21], [12, 36, -3], (draw) => {
    draw.loft(body, -19, -4, shadeChillcrestFur, { capStart: true, capEnd: true });
    // Saw-toothed lower dorsal ice ridge spikes
    paintIceBlade(draw, [0, 29.0, -9.0], [0, 34.8, -13.5], 1.7);
    paintIceBlade(draw, [0, 26.5, -14.0], [0, 31.2, -18.0], 1.4);
  });

  // 2. Tail_0 (short frosted silver-white tail with ice-crystal tip)
  part('tail_0', 'pelvis', [0, 20, -18], [-4, 14, -27], [4, 26, -16], (draw) => {
    fillCapsule(draw, [0, 20.0, -18.5], [0, 23.0, -24.8], 2.3, 1.3, PAL.furSilverWhite, 10);
    paintIceBlade(draw, [0, 23.0, -24.4], [0, 25.0, -26.8], 1.0);
  });

  // 3. Torso (broad silver-white shoulders + towering saw-toothed cyan-ice dorsal spine)
  part('torso', 'pelvis', [0, 26, -5], [-17, 18, plugTorsoPelvis.from], [17, 58, 16], (draw) => {
    plugTorsoPelvis.draw(draw.loft, evalColor(PAL.furFrostBlue, 0, 32, -5));
    draw.loft(body, -5, 15, shadeChillcrestFur);
    for (const sx of [-1, 1]) {
      __w17cSweep(draw.point, [
        [sx * 8.0, 49.0, 10.0, 2.8],
        [sx * 11.2, 43.0, 3.0, 3.2],
        [sx * 9.5, 36.0, -2.5, 2.6],
      ], evalColor(PAL.furFrostBlue, sx * 9, 43, 3));
    }

    // Broad muscular snow-white shoulder mane
    fillEllipsoid(draw, 0, 45.2, 6.0, 12.2, 5.8, 9.4, PAL.furSilverWhite);
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 11.2, 40.2, 6.8, 5.8, 6.8, 6.4, PAL.furSilverWhite);
      // Flanking lateral shoulder ice crests
      paintIceBlade(draw, [s * 8.0, 46.2, 5.0], [s * 12.6, 54.4, 0.2], 2.1);
    }
    // Signature saw-toothed central dorsal ice spine running down the back
    paintIceBlade(draw, [0, 48.2, 9.5], [0, 56.8, 4.5], 2.5);
    paintIceBlade(draw, [0, 46.0, 3.0], [0, 54.2, -2.5], 2.3);
    paintIceBlade(draw, [0, 41.2, -3.0], [0, 48.0, -8.0], 2.0);
  });

  // 4. Neck_0 (heavy silver-white collar with dorsal ice-crest bridge)
  part('neck_0', 'torso', [0, 40, 14], [-11, 31, plugNeckTorso.from], [11, 55, 21], (draw) => {
    plugNeckTorso.draw(draw.loft, evalColor(PAL.furSilverWhite, 0, 40, 13));
    draw.loft(body, 13, 19, PAL.furSilverWhite);
    paintIceBlade(draw, [0, 47.0, 15.0], [0, 54.2, 10.2], 2.2);
  });

  // 5. Head (towering cyan-ice chillcrest crown, slate face, glowing cyan eyes, roaring fangs)
  part('head', 'neck_0', [0, 42, 16], [-12, 35, 4], [12, 61, 31], (draw) => {
    plugHeadNeck.draw(draw.loft, evalColor(PAL.furSilverWhite, 0, 42, 15));
    const headSkin = (x, y, z, ny) => {
      if (z >= 21 && Math.abs(x) < 5.6 && y < 45.8) {
        return evalColor(z >= 26 ? PAL.faceShadow : PAL.faceRock, x, y, z);
      }
      if (ny > 0.35) return evalColor(PAL.furSilverWhite, x, y, z);
      return shadeChillcrestFur(x, y, z, ny);
    };
    draw.loft(head, 14, 29, (x, y, z, ny, nx, depth) => {
      if (Math.abs(x) >= 3 && (z - 23) ** 2 + (y - 44) ** 2 <= 2.2) return null;
      const col = mouth.upper(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return headSkin(x, y, z, ny);
      }
      return col;
    });

    // Iconic towering crystalline chillcrest crown sweeping back from brow
    paintIceBlade(draw, [0, 49.0, 21.8], [0, 59.8, 12.2], 2.8);
    paintIceBlade(draw, [0, 48.2, 16.5], [0, 56.6, 7.2], 2.2);
    for (const [s, x0, x1] of [[-1, -4, -3], [1, 2, 3]]) {
      paintIceBlade(draw, [s * 3.0, 48.0, 20.5], [s * 7.2, 55.8, 11.4], 1.9);
      // Shaggy frost-blue & silver cheek ruffs
      fillEllipsoid(draw, s * 6.8, 42.6, 18.8, 2.8, 4.2, 3.6, PAL.furSilverWhite);
      fillEllipsoid(draw, s * 7.8, 44.4, 17.5, 1.4, 2.0, 1.4, PAL.faceRock);
      // Front-face recessed eye sockets aligned to single 2x2x2 LOD1 bins (L:[-4,-3], R:[2,3], y:[43,44], z:[26,27])
      for (let _ey = 43; _ey <= 44; _ey++) {
        for (let _ex = x0; _ex <= x1; _ex++) {
          for (let _ez = 28; _ez <= 30; _ez++) draw.clear(_ex, _ey, _ez);
          draw.point(_ex, _ey, 25, 0x111014, 'eyelid_skin');
        }
        // Solid outer/inner cheek framing so only +Z cornea face is exposed (zero +/-X normal leak)
        draw.point(s < 0 ? -5 : 4, _ey, 26, PAL.faceShadow, 'fur');
        draw.point(s < 0 ? -5 : 4, _ey, 27, PAL.faceShadow, 'fur');
        draw.point(s < 0 ? -2 : 1, _ey, 26, PAL.faceShadow, 'fur');
        draw.point(s < 0 ? -2 : 1, _ey, 27, PAL.faceShadow, 'fur');
      }
      for (let z = 26; z <= 27; z++) {
        for (let _ex = x0; _ex <= x1; _ex++) {
          draw.point(_ex, 45, z, 0x6c7c8e, 'eyelid_skin');
          draw.point(_ex, 42, z, PAL.faceShadow, 'eyelid_skin');
        }
      }
      for (let _ex = x0; _ex <= x1; _ex++) {
        for (let dy = 43; dy <= 44; dy++) {
          draw.point(_ex, dy, 26, 0x38c4e8, 'eye_cornea');
          draw.point(_ex, dy, 27, 0x38c4e8, 'eye_cornea');
        }
      }
      draw.point(s < 0 ? -3 : 2, 44, 27, PAL.eyePupil, 'eye_cornea');
      draw.point(s < 0 ? -4 : 3, 44, 27, PAL.eyeGlint, 'eye_cornea');
      // Long curved upper ivory fangs
      fillCapsule(draw, [s * 2.6, 40.4, 27.6], [s * 2.8, 37.2, 28.6], 0.95, 0.5, PAL.fangIvory, 6);
    }
    // Overhanging brow ridge
    fillEllipsoid(draw, 0, 46.4, 25.8, 5.0, 1.2, 2.0, PAL.faceShadow);
    // Interior-only sealed throat bulkhead at z = 20 wrapped in silver-white neck fur
    for (let x = -2; x <= 2; x++) {
      for (let y = 37; y <= 41; y++) draw.point(x, y, 20, mouth.meta.throat);
      draw.point(x, 36, 20, evalColor(PAL.furSilverWhite, x, 36, 20));
    }
    for (let y = 37; y <= 41; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 20, evalColor(PAL.furSilverWhite, sx, y, 20));
    }
    // Interior-only vaulted palate roof (z = 24..26): palate strictly at x = 0 beneath dorsal face rock
    for (let z = 24; z <= 26; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 42 : 40;
        for (let y = 36; y < yRoof; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, yRoof, z, PAL.palate);
          draw.point(0, yRoof + 1, z, evalColor(PAL.faceRock, 0, yRoof + 1, z));
        } else {
          for (let y = yRoof; y <= 42; y++) draw.point(x, y, z, evalColor(PAL.faceShadow, x, y, z));
        }
      }
    }
    for (let z = 25; z <= 29; z++) {
      draw.clear(0, 39, z);
    }
  });

  // 6. Jaw (articulated heavy roaring lower jaw with lower tusks & silver beard)
  part('jaw', 'head', hinge, [-6, 34, 19], [6, 41, 30], (draw) => {
    const jawSkin = (x, y, z, ny) => {
      if (z >= 21 && Math.abs(x) < 5.6 && y < 45.8) {
        return evalColor(z >= 26 ? PAL.faceShadow : PAL.faceRock, x, y, z);
      }
      return shadeChillcrestFur(x, y, z, ny);
    };
    draw.loft(head, 20, 28, (x, y, z, ny, nx, depth) => {
      const col = mouth.lower(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return jawSkin(x, y, z, ny);
      }
      return col;
    });
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w17cSweep(draw.point, [[-1.997, 39, 20, 1.5], [1.997, 39, 20, 1.5]], evalColor(PAL.faceShadow, 0, 39, 20));
    for (const s of [-1, 1]) {
      fillCapsule(draw, [s * 2.3, 38.4, 26.8], [s * 2.5, 40.6, 27.8], 0.85, 0.45, PAL.fangIvory, 6);
    }
    fillEllipsoid(draw, 0, 36.2, 23.6, 3.8, 2.2, 3.4, PAL.furSilverWhite);
    // Interior-only recessed tongue trough (z = 24..26): tongue strictly at x = 0 enclosed by fur chin & dark lips
    for (let z = 24; z <= 26; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax <= 1 ? 36 : 38;
        for (let y = yTop + 1; y <= 41; y++) draw.clear(x, y, z);
        draw.point(x, 34, z, evalColor(PAL.furSilverWhite, x, 34, z));
        draw.point(x, 35, z, evalColor(PAL.furSilverWhite, x, 35, z));
        if (ax === 0) {
          draw.point(0, yTop, z, PAL.tongue);
        } else {
          for (let y = 36; y <= yTop; y++) draw.point(x, y, z, evalColor(PAL.faceShadow, x, y, z));
        }
      }
    }
    draw.point(0, 36, 27, evalColor(PAL.faceShadow, 0, 36, 27));
    draw.point(0, 35, 27, evalColor(PAL.furSilverWhite, 0, 35, 27));
  });

  // 7. Massive Knuckle-Walking Heavy Arms with Ice-Spiked Elbow Guards (flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'FL' : 'FR';
    const sx = evenLo(s * 14);
    const ex = evenLo(s * 17);
    const fx = evenLo(s * 16);

    // Muscular silver-white upper arm
    part(
      `leg_${side}_upper`,
      'torso',
      [sx, 37, 7],
      [Math.min(sx, ex) - 6, 17, 0],
      [Math.max(sx, ex) + 6, 44, 16],
      (draw) => {
        fillCapsule(draw, [sx, 37.5, 7.0], [ex, 20.4, 9.5], 5.4, 4.4, (x, y, z) =>
          y > 29 ? PAL.furSilverWhite(x, y, z) : PAL.furFrostBlue(x, y, z)
        );
      }
    );

    // Heavy forearm with prominent jagged ice-spike elbow guard
    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [ex, 20, 10],
      [Math.min(ex, fx) - 7, 4, 0],
      [Math.max(ex, fx) + 7, 25, 19],
      (draw) => {
        fillCapsule(draw, [ex, 20.4, 9.5], [fx, 5.4, 12.6], 4.6, 4.0, (x, y, z) =>
          y < 14 ? PAL.furFrostBlue(x, y, z) : PAL.furSilverWhite(x, y, z)
        );
        // Armored crystal-cyan elbow guard & triple rear-jutting ice spikes
        fillEllipsoid(draw, ex + s * 1.4, 19.6, 8.2, 3.8, 4.2, 3.8, PAL.iceCyan);
        paintIceBlade(draw, [ex + s * 2.4, 20.8, 7.6], [ex + s * 5.8, 24.4, 1.2], 2.2);
        paintIceBlade(draw, [ex + s * 2.8, 17.6, 8.4], [ex + s * 6.2, 19.2, 2.8], 1.8);
        paintIceBlade(draw, [fx + s * 2.6, 11.4, 11.4], [fx + s * 5.6, 13.8, 7.6], 1.6);
      }
    );

    // Massive dark-rock knuckle-walking fist strictly flush at y = 0
    part(
      `paw_${side}`,
      `leg_${side}_lower`,
      [fx, 5, 13],
      [fx - 6, 0, 7],
      [fx + 6, 8, 20],
      (draw) => {
        for (let y = 0; y <= 5; y++) {
          for (let dx = -4; dx <= 4; dx++) {
            for (let dz = 9; dz <= 16; dz++) {
              if (Math.abs(dx) === 4 && (dz === 9 || dz === 16)) continue;
              const isIceKnuckle = y >= 2 && y <= 4 && dz >= 15;
              const col = isIceKnuckle
                ? evalColor(PAL.iceCyan, fx + dx, y, dz)
                : y <= 1
                  ? evalColor(PAL.palmRock, fx + dx, y, dz)
                  : evalColor(PAL.palmEdge, fx + dx, y, dz);
              draw.point(fx + dx, y, dz, col);
            }
          }
        }
        for (const kdx of [-2, 0, 2]) {
          draw.point(fx + kdx, 3, 17, evalColor(PAL.iceGlint, fx + kdx, 3, 17));
        }
      }
    );
  }

  // 8. Stout Plantigrade Hindlegs & Dark-Rock Soles (flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'BL' : 'BR';
    const px = evenLo(s * 9);
    const fx = evenLo(s * 10);

    part(
      `leg_${side}_upper`,
      'pelvis',
      [px, 17, -12],
      [px - 6, 8, -18],
      [px + 6, 24, -5],
      (draw) => {
        fillCapsule(draw, [px, 18.4, -12.0], [fx, 9.8, -9.2], 4.6, 3.6, PAL.furFrostBlue, 12);
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [fx, 10, -9],
      [fx - 5, 2, -16],
      [fx + 5, 12, -5],
      (draw) => {
        fillCapsule(draw, [fx, 9.8, -9.2], [fx, 3.2, -12.0], 3.4, 2.8, PAL.furFrostBlue, 10);
      }
    );

    part(
      `paw_${side}`,
      `leg_${side}_lower`,
      [fx, 3, -12],
      [fx - 5, 0, -16],
      [fx + 5, 5, -5],
      (draw) => {
        for (let y = 0; y <= 2; y++) {
          for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -15; dz <= -7; dz++) {
              if (Math.abs(dx) === 3 && (dz === -15 || dz === -7)) continue;
              const col = y === 0 ? evalColor(PAL.palmRock, fx + dx, y, dz) : evalColor(PAL.palmEdge, fx + dx, y, dz);
              draw.point(fx + dx, y, dz, col);
            }
          }
        }
        const halluxX = fx - s * 4;
        for (let dz = -10; dz <= -8; dz++) {
          draw.point(halluxX, 0, dz, evalColor(PAL.palmRock, halluxX, 0, dz));
          draw.point(halluxX, 1, dz, evalColor(PAL.palmEdge, halluxX, 1, dz));
        }
      }
    );
  }

  const handle = kernel.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return Object.assign(handle, {
    oral: { ...mouth.meta, back: 22, tip: 29 },
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    lodLevel,
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  return buildChillcrestWhiteApeRig(ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildChillcrestWhiteApeRig(ASSET_ID, ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildChillcrestWhiteApeRig(ASSET_ID, ctx);
}

const CHILLCREST_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '寒冠白猿',
  nameEn: 'Chill-Crest Snowpeak White Ape',
  lore: '盘踞极寒雪峰冰洞的暴躁巨猿兽，头顶至脊背耸立冰晶青寒冠与锯齿冰脊，银白与浅霜蓝厚毛配冰刺护肘重臂及暗岩掌垫，獠牙巨口威慑力十足。',
  tags: [
    'monsters',
    'c11_mid_tier_beast',
    'alpine_snowline',
    'white_ape',
    'chillcrest',
    'quadruped',
  ],
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'B',
  habitatBiome: 'alpine_snowline',
  breakableParts: ['crystal_chillcrest', 'ice_spike_elbows'],
  weaknessDamageType: 'fire_slashing',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildChillcrestWhiteApeRig(ASSET_ID, {
      lodLevel: 0,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      motionFit: MOTION_FIT,
      ...opts,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '寒冠白猿',
  nameEn: 'Chill-Crest Snowpeak White Ape',
  lore: '盘踞极寒雪峰冰洞的暴躁巨猿兽，头顶至脊背耸立冰晶青寒冠与锯齿冰脊，银白与浅霜蓝厚毛配冰刺护肘重臂及暗岩掌垫，獠牙巨口威慑力十足。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 1.24, h: 1.52, d: 1.48 }),
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'alpine_snowline',
    'white_ape',
    'chillcrest',
    'quadruped',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 150,
    maxPrimitives: 214,
    sharedMaterialKeys: Object.freeze(['frost_fur', 'chillcrest_ice', 'volcanic_palm']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'B',
    habitatBiome: 'alpine_snowline',
    breakableParts: Object.freeze(['crystal_chillcrest', 'ice_spike_elbows']),
    weaknessDamageType: 'fire_slashing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'chillcrest_white_ape',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: CHILLCREST_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
