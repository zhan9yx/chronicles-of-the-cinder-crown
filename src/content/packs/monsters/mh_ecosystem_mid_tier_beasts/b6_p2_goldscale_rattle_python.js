/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_goldscale_rattle_python.js
 * S5 Phase 2 (Wave P2F35 / Seat neon02) standalone V3.2 arid mid-tier monster module:
 * `c11_mhb_mon_goldscale_rattle_python` (pack_c11_mh_ecosystem_mid_tier_beasts).
 *
 * Gold-Scale Rattle Canyon Python (large desert serpentine beast) V3.2 sculpt:
 * - Continuous multi-segment flexible serpentine spine chain (`spine_0..spine_3`) and
 *   5-segment tapering tail (`tail_0..tail_4`) with seamless `loftSocketPlug` overlaps,
 *   clad in burnished red-gold / antique-bronze overlapping dorsal scales, deep umber
 *   diamond saddle markings, and pale sandy-gold transverse ventral scutes flush at `y = 0`.
 * - Raised S-curved neck (`spine_3`) featuring a subtly flared layered golden scale hood
 *   rimmed with burnished bronze spines and dark diamond accents.
 * - Broad triangular viper-python head (`head`) and wide-gape articulated jaw (`jaw`)
 *   sculpted via `OralSculpt` (`oral: mouth.meta`) with long curved hollow ivory fangs,
 *   amber slit eyes, and a projecting forked crimson serpent tongue.
 * - Upturned terminal metallic-gold keratin rattle (`tail_4`) with 5 sharply demarcated
 *   interlocking acoustic segments that buzz at high frequency in warning/combat actions.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'gel'`), dual LOD (`LOD0` / `LOD1`),
 *   and full serpentine locomotion/combat action support.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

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
        -0.156,
        0.052,
        0.182
      ],
      "max": [
        -0.104,
        0.104,
        0.234
      ]
    },
    "center": [
      -0.13,
      0.078,
      0.208
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f0a822",
    "eyelidHex": "#7a5c2e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0a822",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.13,
        0.052,
        0.182
      ],
      "max": [
        0.182,
        0.104,
        0.234
      ]
    },
    "center": [
      0.156,
      0.078,
      0.208
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f0a822",
    "eyelidHex": "#7a5c2e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0a822",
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


export const ITEM_ID = 'c11_mhb_mon_goldscale_rattle_python';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE_M = 0.026;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'swim',
  'backstep',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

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
      min: Object.freeze([-0.156, 0.026, 0.156]),
      max: Object.freeze([-0.104, 0.13, 0.26]),
    }),
    center: Object.freeze([-0.13, 0.078, 0.208]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.026,
    pupilShape: 'VerticalSlit',
    irisHex: '#f0a822',
    eyelidHex: '#7a5c2e',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.13, 0.026, 0.156]),
      max: Object.freeze([0.182, 0.13, 0.26]),
    }),
    center: Object.freeze([0.156, 0.078, 0.208]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.026,
    pupilShape: 'VerticalSlit',
    irisHex: '#f0a822',
    eyelidHex: '#7a5c2e',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const motionProfile = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'gel',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  archetype: 'serpentine',
  idle: 'coil',
  strideHz: 1.52,
  tailLag: 0.92,
  sway: 0.22,
  lateral: 0.036,
  counter: 0.10,
  crestLag: 0.45,
  breathHz: 0.46,
  breath: 0.010,
  curiosity: 0.20,
  jawOpen: 0.72,
  windup: 0.34,
  strike: 0.15,
  recovery: 0.42,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Serpentine ventral trunk contact: spine_0 pivot at y = 7 voxels, ventral scutes flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const PYTHON_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.14, 0.16], ry: [-0.36, 0.36], rz: [-0.14, 0.14], bend: 0.38 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.20], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.44 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.24, 0.28], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.48 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.30, 0.34], ry: [-0.50, 0.50], rz: [-0.20, 0.20], bend: 0.52 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.34], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.54 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.82], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.82 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.18, 0.20], ry: [-0.44, 0.44], rz: [-0.16, 0.16], bend: 0.46 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.20, 0.24], ry: [-0.50, 0.50], rz: [-0.18, 0.18], bend: 0.52 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.24, 0.28], ry: [-0.54, 0.54], rz: [-0.20, 0.20], bend: 0.56 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.28, 0.32], ry: [-0.58, 0.58], rz: [-0.22, 0.22], bend: 0.60 }),
  tail_4: jointLimits('tail_4', false, { rx: [-0.30, 0.34], ry: [-0.62, 0.62], rz: [-0.26, 0.26], bend: 0.64 }),
});

const PAL = Object.freeze({
  goldBright: 0xf0b93c,
  goldMain: 0xc98b24,
  bronzeMid: 0x9c6419,
  bronzeDark: 0x6b3f10,
  umberDiamond: 0x3d2212,
  obsidianBorder: 0x24140b,
  bellySand: 0xe3cfa1,
  bellyLine: 0xbca06a,
  hoodRim: 0xd99b2a,
  rattleGold: 0xf7cf5c,
  rattleMid: 0xd4a135,
  rattleSeam: 0x704914,
  fangIvory: 0xf5f0e1,
  gumCrimson: 0xa6323c,
  palateDeep: 0x78222b,
  tongueFork: 0xd92b4b,
  eyeAmber: 0xffb41f,
  eyeSlit: 0x120b08,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous serpentine profile:
// upturned rattle tip (-68) -> grounded heavy python coils (-40..16, ventral y = 0) -> raised S-curved hooded neck (16..38) -> viper-python snout (+52).
const pythonProfile = axialProfile([
  [-70, 14.0, 2.2, 2.6],
  [-62, 11.2, 2.8, 3.6],
  [-52, 8.2, 3.8, 4.6],
  [-40, 6.4, 5.0, 5.4],
  [-26, 6.6, 6.4, 6.2],
  [-12, 7.0, 7.6, 6.8],
  [2, 7.2, 8.0, 7.0],
  [14, 7.2, 7.6, 6.9],
  [24, 9.8, 6.8, 6.6],
  [33, 14.6, 6.0, 6.0],
  [39, 17.6, 5.6, 5.0],
  [44, 18.0, 6.4, 4.6],
  [48, 17.2, 5.0, 3.8],
  [52, 16.4, 2.8, 2.4],
]);

function shadeGoldPython(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Pale sandy-gold transverse ventral belly scutes
  if (ny < -0.45) {
    return ((z + 100) % 3 === 0) ? PAL.bellyLine : PAL.bellySand;
  }
  // Classic desert rattlesnake/python repeating umber diamond dorsal saddles
  const periodZ = 10;
  const lz = (((z + 100) % periodZ) + periodZ) % periodZ - periodZ * 0.5;
  const distDiamond = Math.abs(lz) * 0.85 + Math.abs(x) * 0.95;
  if (ny > 0.25) {
    if (distDiamond < 3.2) return n > 0.55 ? PAL.umberDiamond : PAL.bronzeDark;
    if (distDiamond < 4.2) return PAL.obsidianBorder;
    // Burnished overlapping golden dorsal keel scales
    if (Math.abs(x) <= 1 && ((z + 100) % 2 === 0)) return PAL.goldBright;
    return n > 0.42 ? PAL.goldMain : PAL.goldBright;
  }
  // Lateral antique-bronze scales with gilded shimmer bands
  if (Math.abs(nx) > 0.55 && ((z + y + 100) % 4 === 0)) {
    return n > 0.5 ? PAL.goldBright : PAL.goldMain;
  }
  return n > 0.45 ? PAL.bronzeMid : PAL.goldMain;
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

function drawLayeredDorsalScales(draw, zStart, zEnd, stepZ, yTopFn) {
  for (let z = zStart; z <= zEnd; z += stepZ) {
    const yt = Math.round(yTopFn(z));
    // Raised overlapping golden dorsal scale keel
    draw.point(0, yt + 1, z, PAL.goldBright);
    draw.point(0, yt + 1, z - 1, PAL.goldMain);
    draw.point(-1, yt, z, PAL.bronzeMid);
    draw.point(1, yt, z, PAL.bronzeMid);
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 16.6, 41];
  const mouth = oralSculpt(pythonProfile, {
    hinge,
    lip: (z) => 16.8 - Math.max(0, z - 41) * 0.05,
    tip: 52,
    baleen: false,
    skin: shadeGoldPython,
    gum: PAL.gumCrimson,
    palate: PAL.palateDeep,
    tongue: PAL.tongueFork,
  });

  // Seamless socket plugs across all 9 continuous serpentine trunk & tail joints
  const plugS1 = loftSocketPlug(pythonProfile, 2, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(pythonProfile, 14, -1, 0.34, 3);
  const plugS3 = loftSocketPlug(pythonProfile, 26, -1, 0.36, 3);
  const plugHead = loftSocketPlug(pythonProfile, 38, -1, 0.36, 3);
  const plugT0 = loftSocketPlug(pythonProfile, -12, 1, 0.36, 3);
  const plugT1 = loftSocketPlug(pythonProfile, -26, 1, 0.38, 3);
  const plugT2 = loftSocketPlug(pythonProfile, -40, 1, 0.40, 3);
  const plugT3 = loftSocketPlug(pythonProfile, -52, 1, 0.42, 3);
  const plugT4 = loftSocketPlug(pythonProfile, -62, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    oral: mouth.meta,
    limits: PYTHON_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });
  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_model = model.bone.bind(model);
  const _w12PrimaryMat = (b) => {
    return (b.includes('tail_4') || b.includes('rattle')) ? 'plaster' : 'scale';
  };
  const _w12PalMap = [
    [0xf7cf5c, 'plaster', 'rattle'],
    [0xd4a135, 'plaster', 'rattle'],
    [0x704914, 'plaster', 'rattle'],
    [0xf5f0e1, 'plaster', 'oral'],
    [0xa6323c, 'skin_living', 'oral'],
    [0x78222b, 'skin_living', 'oral'],
    [0xd92b4b, 'skin_living', 'oral'],
    [0xf0b93c, 'scale', null],
    [0xc98b24, 'scale', null],
    [0x9c6419, 'scale', null],
    [0x6b3f10, 'scale', null],
    [0x3d2212, 'scale', null],
    [0x24140b, 'scale', null],
    [0xe3cfa1, 'scale', null],
    [0xbca06a, 'scale', null],
    [0xd99b2a, 'scale', null],
  ];
  const _w12Nearest = (rgb, b) => {
    if (b.includes('tail_4') || b.includes('rattle')) return 'plaster';
    const isOral = b === 'head' || b === 'jaw';
    if (!isOral) return 'scale';
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = 'scale';
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      if (e[2] === 'rattle') continue;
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
    const pm = _w12PrimaryMat(b);
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== pm) cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  model.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_model(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_model(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
    });



function sculptorWithHeadMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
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

  const part = sculptorWithHeadMat(model);

  // 1. SPINE_0 (central grounded python trunk, z = -12..2, ventral scutes flush at y = 0)
  part('spine_0', 'root', [0, 7, -5], [-10, 0, -18], [10, 17, 8], (draw) => {
    draw.loft(pythonProfile, -12, 2, shadeGoldPython);
    const [cyNeg, rxNeg, ryNeg] = pythonProfile(-12);
    const [cyPos, rxPos, ryPos] = pythonProfile(2);
    const capLen = 4;
    draw.loft((z) => {
      const t = Math.max(0, Math.min(1, (-12 - z) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
      return [cyNeg, rxNeg * k, ryNeg * k];
    }, -12 - capLen, -13, shadeGoldPython);
    draw.loft((z) => {
      const t = Math.max(0, Math.min(1, (z - 2) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
      return [cyPos, rxPos * k, ryPos * k];
    }, 3, 2 + capLen, shadeGoldPython);
    // Guarantee flush ventral belly contact strip at y = 0
    for (let z = -10; z <= 1; z++) {
      for (let x = -3; x <= 3; x++) {
        draw.point(x, 0, z, (z % 3 === 0) ? PAL.bellyLine : PAL.bellySand);
      }
    }
    drawLayeredDorsalScales(draw, -11, 1, 3, () => 14);
  });

  // 2. SPINE_1 (anterior grounded muscular trunk, z = 2..14)
  part('spine_1', 'spine_0', [0, 7, 2], [-10, 0, -4], [10, 17, 20], (draw) => {
    plugS1.draw(draw.loft, PAL.bronzeMid);
    draw.loft(pythonProfile, 2, 14, shadeGoldPython);
    const [cyPos, rxPos, ryPos] = pythonProfile(14);
    const capLen = 4;
    draw.loft((z) => {
      const t = Math.max(0, Math.min(1, (z - 14) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
      return [cyPos, rxPos * k, ryPos * k];
    }, 15, 14 + capLen, shadeGoldPython);
    for (let z = 3; z <= 13; z++) {
      for (let x = -3; x <= 3; x++) {
        draw.point(x, 0, z, (z % 3 === 0) ? PAL.bellyLine : PAL.bellySand);
      }
    }
    drawLayeredDorsalScales(draw, 3, 13, 3, () => 14);
  });

  // 3. SPINE_2 (rising anterior chest arch, z = 14..26)
  part('spine_2', 'spine_1', [0, 8, 14], [-10, 1, 9], [10, 20, 29], (draw) => {
    plugS2.draw(draw.loft, PAL.bronzeMid);
    draw.loft(pythonProfile, 14, 26, shadeGoldPython);
    drawLayeredDorsalScales(draw, 16, 25, 3, (z) => 14 + (z - 14) * 0.25);
  });

  // 4. SPINE_3 (raised S-curved neck with flared golden scale hood, z = 26..38)
  part('spine_3', 'spine_2', [0, 12, 26], [-13, 6, 21], [13, 25, 41], (draw) => {
    plugS3.draw(draw.loft, PAL.bronzeMid);
    draw.loft(pythonProfile, 26, 38, shadeGoldPython);

    // Subtly flared cobra-like layered golden scale hood flanking the upper neck
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const hz = 29 + i * 2.4;
        const hy = 13.0 + i * 1.5;
        const flareW = 8.4 + Math.sin((i / 3) * Math.PI) * 2.8;
        draw.rod(
          [
            [s * 4.8, hy, hz, 1.5],
            [s * flareW, hy + 0.6, hz - 0.8, 1.2],
            [s * (flareW + 1.2), hy + 1.2, hz - 1.8, 0.8],
          ],
          (x, y, z) => {
            if (Math.abs(x) > flareW - 0.5) return PAL.goldBright;
            return (i === 1 || i === 2) && Math.abs(x) > 6.5 ? PAL.umberDiamond : PAL.hoodRim;
          },
        );
      }
    }
    drawLayeredDorsalScales(draw, 27, 37, 2, (z) => 17.5 + (z - 26) * 0.42);
  });

  // 5. HEAD (broad triangular viper-python skull, amber slit eyes, curved hollow fangs)
  part('head', 'spine_3', [0, 17, 38], [-9, 12, 33], [9, 25, 54], (draw) => {
    plugHead.draw(draw.loft, PAL.bronzeMid);
    const isOralPy = (c) => c === PAL.gumCrimson || c === PAL.palateDeep || c === PAL.tongueFork || c === mouth.meta.throat;
    draw.loft(pythonProfile, 38, 52, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(16.8 - Math.max(0, z - 41) * 0.05);
      if (z >= 48 && z <= 49 && Math.abs(x) <= 2 && Math.abs(u) < 0.65) {
        if (Math.abs(x) <= 1) {
          if (y < lipZ + 3) return null;
          if (y === lipZ + 3) return PAL.palateDeep;
        } else {
          if (y < lipZ) return null;
          if (y === lipZ) return shadeGoldPython(x, y, z, v, u);
        }
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralPy(c) && (Math.abs(u) >= 0.50 || z >= 50)) return shadeGoldPython(x, y, z, v, u);
      return c;
    });
    mouth.dentition(draw, true);

    // Flared golden supraorbital brow crests, viper temporal shields, amber eyes, and long upper fangs
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.4, 21.6, 44.5, 1.4],
          [s * 6.0, 22.4, 41.2, 1.3],
          [s * 6.8, 22.6, 37.8, 1.0],
        ],
        (x, y, z) => (z < 40 ? PAL.goldBright : PAL.goldMain),
      );
      // Option B recessed eye socket cavity + solid dark backing + 1-vox brow overhang
      for (const _es of [s]) {
        for (let _ey = 19; _ey <= 20; _ey++) {
          for (let _ez = 45; _ez <= 46; _ez++) {
            for (let _ex = 5; _ex <= 6; _ex++) draw.clear(_es * _ex, _ey, _ez);
            draw.point(_es * 4, _ey, _ez, 0x111014);
          }
          draw.point(_es * 5, _ey, 44, 0x111014);
        }
        for (let _ex = 5; _ex <= 6; _ex++) {
          for (let _ez = 45; _ez <= 46; _ez++) {
            draw.point(_es * _ex, 21, _ez, 0x7a5c2e, 'eyelid_skin');
          }
        }
      }
      // Orbital eyelid rim ('eyelid_skin') & piercing amber serpent eyes ('eye_cornea')
      for (let z = 44; z <= 47; z++) {
        for (let dx = 5; dx <= 6; dx++) {
          draw.point(s * dx, 21, z, PAL.bronzeMid, 'eyelid_skin');
          draw.point(s * dx, 18, z, PAL.bronzeMid, 'eyelid_skin');
        }
      }
      for (let dx = 5; dx <= 6; dx++) {
        draw.point(s * dx, 19, 45, PAL.eyeAmber, 'eye_cornea');
        draw.point(s * dx, 19, 46, dx === 6 ? PAL.eyeSlit : PAL.eyeAmber, 'eye_cornea');
        draw.point(s * dx, 20, 45, PAL.eyeAmber, 'eye_cornea');
        draw.point(s * dx, 20, 46, PAL.eyeAmber, 'eye_cornea');
      }
      // Heat-sensing loreal pit & nostril near snout
      draw.point(s * 3, 18, 50, PAL.obsidianBorder);

      // Pair of prominent curved hollow ivory venom fangs at front of upper jaw
      draw.rod(
        [
          [s * 3.0, 16.2, 49.4, 0.85],
          [s * 3.0, 14.4, 49.8, 0.72],
          [s * 2.8, 13.0, 49.0, 0.55],
        ],
        PAL.fangIvory,
      );
      // Secondary rear maxillary teeth
      for (let z = 44; z <= 47; z += 2) {
        draw.point(s * 4, 15, z, PAL.fangIvory);
      }
    }
    // Crown diamond emblem on top of viper skull
    draw.point(0, 22, 42, PAL.umberDiamond);
    draw.point(0, 22, 43, PAL.obsidianBorder);
    draw.point(0, 22, 44, PAL.goldBright);
  });

  // 6. JAW (wide-gape articulated lower jaw with recessed inner crimson tongue trough)
  part('jaw', 'head', hinge, [-7, 12, 40], [7, 18, 53], (draw) => {
    const isOralPyJaw = (c) => c === PAL.gumCrimson || c === PAL.palateDeep || c === PAL.tongueFork || c === mouth.meta.throat;
    draw.loft(pythonProfile, 41, 52, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(16.8 - Math.max(0, z - 41) * 0.05);
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 50)) return shadeGoldPython(x, y, z, v, u);
      if (z >= 48 && z <= 49 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return PAL.tongueFork;
          return PAL.bellySand;
        }
        return PAL.bellySand;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralPyJaw(c) && (Math.abs(u) >= 0.50 || z >= 50)) return shadeGoldPython(x, y, z, v, u);
      return c;
    });
    for (let z = 48; z <= 49; z++) {
      const lipZ = Math.round(16.8 - Math.max(0, z - 41) * 0.05);
      for (let x = -1; x <= 1; x++) {
        draw.point(x, lipZ - 3, z, PAL.tongueFork);
        draw.point(x, lipZ - 4, z, PAL.bellySand);
      }
      for (const s of [-2, 2]) {
        for (let y = lipZ - 4; y <= lipZ - 1; y++) {
          draw.point(s, y, z, PAL.bellySand);
        }
      }
    }
    // Solid front chin lip wall at z=50..51 hiding internal tongue trough when jaw is closed
    for (let z = 50; z <= 51; z++) {
      const lipZ = Math.round(16.8 - Math.max(0, z - 41) * 0.05);
      const hw = z === 50 ? 2 : 1;
      for (let x = -hw; x <= hw; x++) {
        for (let y = lipZ - 4; y <= lipZ - 1; y++) {
          draw.point(x, y, z, PAL.bellySand);
        }
      }
    }
    mouth.dentition(draw, false);

    // Lower curved teeth
    for (const s of [-1, 1]) {
      for (let z = 45; z <= 49; z += 2) {
        draw.point(s * 3, 16, z, PAL.fangIvory);
      }
    }
  });

  // 7. TAIL_0 (posterior heavy python trunk, z = -26..-12, grounded near y = 0)
  part('tail_0', 'spine_0', [0, 7, -12], [-9, 0, -29], [9, 16, -7], (draw) => {
    plugT0.draw(draw.loft, PAL.bronzeMid);
    draw.loft(pythonProfile, -26, -12, shadeGoldPython);
    drawLayeredDorsalScales(draw, -25, -13, 3, (z) => 12.2 + (z + 26) * 0.12);
  });

  // 8. TAIL_1 (muscular tapering tail, z = -40..-26)
  part('tail_1', 'tail_0', [0, 6, -26], [-8, 0, -43], [8, 14, -21], (draw) => {
    plugT1.draw(draw.loft, PAL.bronzeMid);
    draw.loft(pythonProfile, -40, -26, shadeGoldPython);
    drawLayeredDorsalScales(draw, -39, -27, 3, (z) => 9.0 + (z + 40) * 0.22);
  });

  // 9. TAIL_2 (agile rising tail sweep, z = -52..-40)
  part('tail_2', 'tail_1', [0, 5, -40], [-6, 1, -55], [6, 13, -35], (draw) => {
    plugT2.draw(draw.loft, PAL.bronzeMid);
    draw.loft(pythonProfile, -52, -40, shadeGoldPython);
    drawLayeredDorsalScales(draw, -51, -41, 3, (z) => 10.6 - (z + 52) * 0.14);
  });

  // 10. TAIL_3 (upturned pre-rattle banded stalk, z = -62..-52)
  part('tail_3', 'tail_2', [0, 8, -52], [-5, 4, -65], [5, 16, -47], (draw) => {
    plugT3.draw(draw.loft, PAL.bronzeDark);
    draw.loft(pythonProfile, -62, -52, (x, y, z, ny, nx) => {
      // Classic dark warning rings immediately preceding the metallic gold rattle
      if (((Math.abs(z) % 4) < 2) && ny > -0.4) return PAL.obsidianBorder;
      return shadeGoldPython(x, y, z, ny, nx);
    });
  });

  // 11. TAIL_4 (distinctly segmented metallic-gold keratin acoustic rattle, z = -72..-62)
  part('tail_4', 'tail_3', [0, 11, -62], [-5, 8, -76], [5, 24, -58], (draw) => {
    plugT4.draw(draw.loft, PAL.rattleSeam);
    // Five clearly separated interlocking metallic-gold keratin rattle beads curving upward
    const rattleSegments = [
      { y: 12.2, z: -63.4, rx: 2.8, ry: 2.6, rz: 1.5 },
      { y: 14.4, z: -65.4, rx: 2.7, ry: 2.5, rz: 1.5 },
      { y: 16.8, z: -67.2, rx: 2.4, ry: 2.3, rz: 1.4 },
      { y: 19.2, z: -68.8, rx: 2.1, ry: 2.0, rz: 1.3 },
      { y: 21.4, z: -70.0, rx: 1.6, ry: 1.7, rz: 1.2 },
    ];
    for (let i = 0; i < rattleSegments.length; i++) {
      const seg = rattleSegments[i];
      // Deep dark acoustic groove ring between consecutive rattle beads
      if (i > 0) {
        const prev = rattleSegments[i - 1];
        fillEllipsoid(
          draw,
          0,
          (seg.y + prev.y) * 0.5,
          (seg.z + prev.z) * 0.5,
          seg.rx * 0.72,
          seg.ry * 0.72,
          0.9,
          PAL.rattleSeam,
        );
      }
      // Hollow metallic-gold keratin rattle bead
      fillEllipsoid(draw, 0, seg.y, seg.z, seg.rx, seg.ry, seg.rz, (x, y, z) =>
        y > seg.y ? PAL.rattleGold : PAL.rattleMid,
      );
    }
  });

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  // High-frequency metallic rattle buzz overlaid cleanly on terminal rattle joints
  const baseAnimate = handle.animate;
  handle.animate = (t, action = 'idle', dt = 0.016) => {
    const out = baseAnimate ? baseAnimate(t, action, dt) : undefined;
    const rattleNode = handle.joints?.tail_4?.group ?? handle.joints?.tail_4;
    if (rattleNode && rattleNode.rotation) {
      const isAlert =
        action === 'roar' ||
        action === 'special' ||
        action === 'attack' ||
        action === 'attack_bite' ||
        action === 'attack_tail_sweep' ||
        action === 'prowl';
      const isQuiet = action === 'sleep' || action === 'death';
      if (!isQuiet) {
        const buzzAmp = isAlert ? 0.22 : 0.06;
        const buzzFreq = isAlert ? 46.0 : 18.0;
        rattleNode.rotation.z = Math.max(-0.22, Math.min(0.22, rattleNode.rotation.z + Math.sin(t * buzzFreq) * buzzAmp));
        rattleNode.rotation.y = Math.max(-0.52, Math.min(0.52, rattleNode.rotation.y + Math.cos(t * buzzFreq * 0.9) * buzzAmp * 0.65));
        rattleNode.rotation.x = Math.max(-0.26, Math.min(0.30, rattleNode.rotation.x));
        const mag = Math.hypot(rattleNode.rotation.x, rattleNode.rotation.y, rattleNode.rotation.z);
        if (mag > 0.58) {
          const scale = 0.58 / mag;
          rattleNode.rotation.x *= scale;
          rattleNode.rotation.y *= scale;
          rattleNode.rotation.z *= scale;
        }
      }
    }
    return out;
  };

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w7b_orig_build(opts = {}) {
  return buildVisual(opts);
}

export class GoldscaleRattlePythonAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '金鳞响尾蟒',
      nameEn: 'Gold-Scale Rattle Canyon Python',
      lore: '盘踞干涸河床晒鳞的黄铜色巨蟒，尾端空心角质节高频震颤时会引发共振眩晕，佩戴防音耳塞即可贴身斩其七寸。',
      ecosystemBiome: 'dune_redrock',
      polityId: 'neutral_steppe_nomad_khanate',
      rigCategory: 'aquatic',
      sizeTier: 'large',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'carnivore',
      trophicTier: 4,
      circadianHabit: 'crepuscular',
      magicStoneTier: 'C',
      weaknessTag: 'earplugs',
      rarityTier: 2,
      climateTags: ['arid', 'hot'],
      tags: ['monsters', 'c11_mid_tier_beast', 'dune_redrock', 'rattle_python'],
      availableActions,
      motionProfile,
      motionFit,
      surfaceCraftTier: MASTER,
      contractVersion: CONTRACT_VERSION,
      canonicalUnits: CANONICAL_UNITS,
      canonicalCoordinates: CANONICAL_COORDINATES,
    });
  }

  buildVisual(opts = {}) {

    return _w7bAttachContracts(buildVisual(opts));

  }
}

function _w7b_orig_createInstance() {
  return new GoldscaleRattlePythonAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '金鳞响尾蟒',
  nameEn: 'Gold-Scale Rattle Canyon Python',
  domain: 'monsters',
  ecosystemBiome: 'dune_redrock',
  polityId: 'neutral_steppe_nomad_khanate',
  rigCategory: 'aquatic',
  sizeTier: 'large',
  voxelSizeMeters: VOXEL_SIZE_M,
  availableActions,
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
