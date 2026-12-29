/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_ironbeak_hammershark.js
 * S5_PHASE2 Wave P2F43 Seat neon04:
 * `c7_apex_ironbeak_hammershark` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 铁吻锤头鲛 / Ironbeak Hammerhead Shark (Apex A-Tier Abyssal Pelagic Shark).
 *
 * Creature V3.2 upgrades:
 * - Abyssal storm-sea apex ironbeak hammerhead shark lofted continuously (`axialProfile` +
 *   `sculptor` + `loftSocketPlug`) across a 6-segment continuous flexible pelagic spine
 *   (`spine_0 -> spine_1 -> spine_2 -> tail_0 -> tail_1 -> tail_2`) terminating in a powerful
 *   sweeping crescent shark caudal fin.
 * - Forged iron-grey armored hammerhead cephalofoil (`head`) with outer hammer-tip golden eyes,
 *   beveled iron-beak prow ridge, and wide serrated shark jaws articulated via `oralSculpt`
 *   (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`) with sealed throat wall.
 * - Towering blade-like iron-edged primary dorsal fin, secondary dorsal finlet, swept
 *   hydrodynamic pectoral wing-fins (`pectoral_L`, `pectoral_R`), and stabilizing pelvic fins
 *   (`pelvic_L`, `pelvic_R`), wired to `JointConstraints` (`jointLimits`) and `motionFit`
 *   (`preset: 'gel'`, `base` contact + `muzzle` anchor).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#3f525c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2ca52",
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
        -0.864,
        0.072,
        0.504
      ],
      "max": [
        -0.828,
        0.144,
        0.612
      ]
    },
    "center": [
      -0.846,
      0.108,
      0.558
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "Round",
    "irisHex": "#f59e0b",
    "eyelidHex": "#262c36",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.864,
        0.072,
        0.504
      ],
      "max": [
        0.9,
        0.144,
        0.612
      ]
    },
    "center": [
      0.882,
      0.108,
      0.558
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "Round",
    "irisHex": "#f59e0b",
    "eyelidHex": "#262c36",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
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


export const ASSET_ID = 'c7_apex_ironbeak_hammershark';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
const VOXEL_SIZE_M = 0.036; // 3.6cm per voxel (~4.3m long abyssal apex hammerhead shark)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Abyssal Slate Hide, Forged Iron-Grey Hammer Armor & Silver Shark Belly
 * ========================================================================== */

const PAL = Object.freeze({
  dorsalSlate: 0x1e293b,
  flankSteel: 0x475569,
  flankBright: 0x64748b,
  bellySilver: 0xe2e8f0,
  bellyCool: 0xcbd5e1,
  ironDark: 0x262c36,
  ironMid: 0x4b5563,
  ironEdge: 0x94a3b8,
  gillDark: 0x0f172a,
  seaShimmer: 0x38bdf8,
  underCore: 0x141c28,
  toothWhite: 0xf8fafc,
  eyeGold: 0xf59e0b,
  eyePupil: 0x0f172a,
  eyeGlint: 0xffffff,
  throat: 0x451a24,
  palate: 0x873c4e,
  gum: 0x2e2420,
  tongue: 0xc9687e,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Aquatic Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.35,
  moodTint: Object.freeze([0.96, 0.62, 0.04]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 }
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.864, 0.072, 0.504], max: [-0.828, 0.144, 0.612] }, center: [-0.846, 0.108, 0.558], facing: [-1, 0, 0], voxelSize: 0.036, pupilShape: 'Round', irisHex: '#f59e0b', eyelidHex: '#262c36', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.864, 0.072, 0.504], max: [0.9, 0.144, 0.612] }, center: [0.882, 0.108, 0.558], facing: [1, 0, 0], voxelSize: 0.036, pupilShape: 'Round', irisHex: '#f59e0b', eyelidHex: '#262c36', nocturnal: true },
]);

export const SHARK_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  strideHz: 0.96,
  sway: 0.12,
  lateral: 0.018,
  counter: 0.04,
  tailLag: 0.74,
  crestLag: 0.16,
  breathHz: 0.32,
  breath: 0.01,
  curiosity: 0.08,
  windup: 0.36,
  strike: 0.21,
  recovery: 0.62,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const SHARK_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack',
  'attack_bite',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const SHARK_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.24, 0.28], ry: [-0.34, 0.34], rz: [-0.14, 0.14] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.18], ry: [-0.28, 0.28], rz: [-0.12, 0.12] }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.18, 0.18], ry: [-0.3, 0.3], rz: [-0.12, 0.12] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.2, 0.2], ry: [-0.34, 0.34], rz: [-0.12, 0.12] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.2, 0.2], ry: [-0.36, 0.36], rz: [-0.12, 0.12] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.18, 0.18], ry: [-0.36, 0.36], rz: [-0.12, 0.12] }),
  pectoral_L: jointLimits('pectoral_L', false, { rx: [-0.3, 0.3], ry: [-0.3, 0.3], rz: [-0.45, 0.35] }),
  pectoral_R: jointLimits('pectoral_R', false, { rx: [-0.3, 0.3], ry: [-0.3, 0.3], rz: [-0.35, 0.45] }),
  pelvic_L: jointLimits('pelvic_L', false, { rx: [-0.25, 0.25], ry: [-0.25, 0.25], rz: [-0.35, 0.25] }),
  pelvic_R: jointLimits('pelvic_R', false, { rx: [-0.25, 0.25], ry: [-0.25, 0.25], rz: [-0.25, 0.35] }),
});

// Streamlined abyssal hammerhead shark axial profile [z, centreY, rx, ry] from caudal peduncle (-68) to snout (+40)
const SHARK_SECTIONS = axialProfile([
  [-68, 22.0, 2.8, 3.4],
  [-54, 22.0, 4.4, 5.2],
  [-40, 22.0, 5.8, 6.2],
  [-26, 22.5, 8.2, 8.4],
  [-12, 23.0, 10.6, 10.4],
  [2, 23.5, 12.6, 11.8],
  [14, 23.0, 12.0, 11.0],
  [18, 22.5, 10.8, 9.6],
  [25, 22.2, 9.4, 8.2],
  [33, 21.8, 7.2, 6.4],
  [40, 21.5, 4.8, 4.4],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SHARK_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -22 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.65]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Abyssal Slate, Gill-Slit & Iron-Plated Cephalofoil Shading
 * ========================================================================== */

function shadeSharkBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Crisp counter-shaded silver shark belly
  if (v < -0.32) {
    return v < -0.5 ? PAL.bellySilver : PAL.bellyCool;
  }
  // Five deep dark shark gill slits behind the head
  if (z >= 4 && z <= 14 && (z & 1) === 0 && v >= -0.15 && v <= 0.25) {
    return PAL.gillDark;
  }
  // Subtle storm-sea metallic lateral line shimmer
  if (Math.abs(v - 0.08) < 0.07 && ((z + 80) % 5 === 0)) {
    return PAL.seaShimmer;
  }
  // Deep abyssal slate dorsal hide with iron-plate seam highlights
  if (v > 0.42) {
    if ((z + 80) % 6 === 0) return PAL.ironEdge;
    return n > 0.46 ? PAL.dorsalSlate : PAL.ironDark;
  }
  return n > 0.48 ? PAL.flankBright : PAL.flankSteel;
}

function shadeSharkHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 18) return PAL.bellySilver;
  if (z >= 34 && y >= 22) return PAL.ironEdge;
  return n > 0.48 ? PAL.ironMid : PAL.ironDark;
}

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 21, 22];
  const mouth = oralSculpt(SHARK_SECTIONS, {
    hinge: jawHinge,
    lip: () => 22,
    tip: 40,
    baleen: false,
    skin: shadeSharkHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: SHARK_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? SHARK_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SHARK_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SHARK_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isRush = clip === 'run' || clip === 'attack' || clip === 'special';
      const isBite = clip === 'attack_bite' || clip === 'roar';
      const freq = isRush ? 5.8 : 3.2;

      // Continuous traveling pelagic S-wave down the 6-segment shark spine & tail
      const waveIdx = {
        spine_1: 1,
        spine_2: 2,
        tail_0: 3,
        tail_1: 4,
        tail_2: 5,
      }[n.name];
      if (waveIdx != null) {
        const amp = (isRush ? 0.14 : 0.09) + waveIdx * 0.04;
        n.rotation.y += amp * Math.sin(t * freq - waveIdx * 0.72);
      }

      // Sweeping hammerhead scan & predatory breach lunge
      if (n.name === 'head') {
        n.rotation.y += (isRush ? 0.24 : 0.14) * Math.sin(t * freq + 0.4);
        n.rotation.x += isBite ? -0.18 : 0;
      }

      // Hydrodynamic pectoral wing-fin banking & glide balance
      if (n.name === 'pectoral_L' || n.name === 'pectoral_R') {
        const s = n.name === 'pectoral_L' ? -1 : 1;
        n.rotation.z = s * (0.08 * Math.sin(t * freq * 0.5) - 0.08);
      }
    },
  });


  // I6-W12-R1: Explicit palette-LUT + anatomy PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w12OrigBone = rigHandle.bone;
  const _w12EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  const _w12PalLut = [[0x262c36, 'forged_metal'], [0x4b5563, 'forged_metal'], [0x94a3b8, 'forged_metal'], [0xf8fafc, 'plaster'], [0x451a24, 'skin_living'], [0x873c4e, 'skin_living'], [0x2e2420, 'skin_living'], [0xc9687e, 'skin_living'], [0x0f172a, 'skin_living'], [0x38bdf8, 'emissive_rune'], [0x1e293b, 'scale'], [0x475569, 'scale'], [0x64748b, 'scale'], [0xe2e8f0, 'scale'], [0xcbd5e1, 'scale']];
  const _w12NearestPal = (r, g, b, fallback) => {
    let bestD = 1e9, bestK = fallback;
    for (let j = 0; j < _w12PalLut.length; j++) {
      const p = _w12PalLut[j];
      const hx = p[0];
      const dr = r - ((hx >>> 16) & 255);
      const dg = g - ((hx >>> 8) & 255);
      const db = b - (hx & 255);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestK = p[1]; }
    }
    return bestK;
  };
  rigHandle.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w12OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const bn = String(name || '');
    const primaryMat = ((n) => (/head/.test(n) ? 'forged_metal' : 'scale'))(bn);
    return _w12OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : undefined;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        let nextKey = _w12NearestPal(r, gr, b, primaryMat);
        if (nextKey === 'forged_metal' && !/head/.test(bn)) nextKey = 'scale';
        if (nextKey === 'skin_living' && !/head|jaw|spine/.test(bn)) nextKey = 'scale';
        if (nextKey === 'plaster' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. CONTINUOUS 6-SEGMENT FLEXIBLE PELAGIC SPINE & CRESCENT CAUDAL FIN
  //    spine_0 -> spine_1 -> spine_2 -> tail_0 -> tail_1 -> tail_2
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'spine_0', parent: 'root', from: 2, to: 18, pivot: 10, bend: 0.22 },
    { name: 'spine_1', parent: 'spine_0', from: -12, to: 2, pivot: 2, bend: 0.34 },
    { name: 'spine_2', parent: 'spine_1', from: -26, to: -12, pivot: -12, bend: 0.38 },
    { name: 'tail_0', parent: 'spine_2', from: -40, to: -26, pivot: -26, bend: 0.4 },
    { name: 'tail_1', parent: 'tail_0', from: -54, to: -40, pivot: -40, bend: 0.42 },
    { name: 'tail_2', parent: 'tail_1', from: -68, to: -54, pivot: -54, bend: 0.42 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isPosterior = name !== 'spine_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(SHARK_SECTIONS, pivot, isPosterior ? 1 : -1, bend, 4);
    const [pivotCy] = SHARK_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (name === 'tail_2' ? 16 : 4), plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = SHARK_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = SHARK_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 4;
    const yLo = evenLo(
      name === 'tail_2' ? 2 : Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4
    );
    const yHi =
      name === 'spine_0'
        ? 56
        : name === 'tail_2'
          ? 52
          : Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 10;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(SHARK_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeSharkBody(x, y, z, v, u, depth)
        );

        // Towering iron-blade primary dorsal fin on spine_0 (strictly inset from seams)
        if (name === 'spine_0') {
          for (let h = 0; h <= 20; h++) {
            const t = h / 20;
            const zLead = Math.round(15 - t * 9);
            const zTrail = Math.round(4 - t * 4);
            const yPos = 34 + h;
            const halfW = h <= 5 ? 2 : h <= 13 ? 1 : 0;
            for (let z = zTrail; z <= zLead; z++) {
              const isLeadIron = z >= zLead - 1 || h >= 17;
              const col = isLeadIron
                ? PAL.ironEdge
                : z <= zTrail + 1
                  ? PAL.ironDark
                  : PAL.dorsalSlate;
              for (let x = -halfW; x <= halfW; x++) {
                point(x, yPos, z, Math.abs(x) === halfW && halfW > 0 ? PAL.ironDark : col);
              }
            }
          }
        }

        // Secondary iron-edged dorsal finlet on spine_2
        if (name === 'spine_2') {
          for (let h = 0; h <= 7; h++) {
            const t = h / 7;
            const zLead = Math.round(-15 - t * 4);
            const zTrail = Math.round(-22 - t * 2);
            const yPos = 30 + h;
            for (let z = zTrail; z <= zLead; z++) {
              point(0, yPos, z, z >= zLead - 1 || h >= 5 ? PAL.ironEdge : PAL.dorsalSlate);
              if (h <= 2) {
                point(-1, yPos, z, PAL.ironDark);
                point(1, yPos, z, PAL.ironDark);
              }
            }
          }
        }

        // Sweeping powerful crescent shark caudal fin on tail_2
        if (name === 'tail_2') {
          // Tall swept upper crescent lobe
          for (let h = 0; h <= 26; h++) {
            const t = h / 26;
            const zLead = Math.round(-60 - t * 18);
            const zTrail = Math.round(-66 - t * 14);
            const yPos = 22 + h;
            for (let z = zTrail; z <= zLead; z++) {
              const isLead = z >= zLead - 1 || h >= 22;
              point(0, yPos, z, isLead ? PAL.ironEdge : PAL.dorsalSlate);
              if (h <= 9) {
                point(-1, yPos, z, PAL.ironDark);
                point(1, yPos, z, PAL.ironDark);
              }
            }
          }
          // Strong lower crescent lobe
          for (let h = 0; h <= 16; h++) {
            const t = h / 16;
            const zLead = Math.round(-60 - t * 12);
            const zTrail = Math.round(-66 - t * 9);
            const yPos = 21 - h;
            for (let z = zTrail; z <= zLead; z++) {
              const isLead = z >= zLead - 1 || h >= 13;
              point(0, yPos, z, isLead ? PAL.ironEdge : PAL.flankSteel);
              if (h <= 5) {
                point(-1, yPos, z, PAL.ironDark);
                point(1, yPos, z, PAL.ironDark);
              }
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Forged Iron-Beak Hammerhead Cephalofoil, Hammer-Tip Eyes & Serrated Jaws
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(SHARK_SECTIONS, 18, -1, 0.42, 4);
  sculptHeadWithMat(
    rigHandle,
    'head',
    'spine_0',
    [0, 22, 18],
    [evenLo(-26), evenLo(12), evenLo(Math.min(12, headPlug.from))],
    [26, 35, 44],
    ({ point, clear, loft, rod }) => {
      headPlug.draw(loft, PAL.dorsalSlate);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks)
      fillEllipsoid(point, 0, 21.5, 20.0, 10.6, 9.0, 8.2, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(SHARK_SECTIONS, 18, 40, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 40) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeSharkHead(x, y, z);
      });

      // Iconic forged-iron hammerhead cephalofoil wings extending left & right (`x = -24..+24`)
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 7.0, 24.5, 32.0, 4.4],
            [s * 15.0, 24.8, 33.5, 3.8],
            [s * 22.5, 25.0, 32.5, 3.4],
          ],
          (x, y, z) => {
            if (z >= 36 || y >= 28) return PAL.ironEdge;
            if (y <= 21) return PAL.bellyCool;
            return ((Math.round(x) & 2) === 0) ? PAL.ironMid : PAL.ironDark;
          }
        );
        // Beveled iron-beak prow battering edge along front of cephalofoil
        for (let i = 0; i <= 22; i++) {
          const hx = s * i;
          point(hx, 25, 37, PAL.ironEdge);
          point(hx, 24, 37, PAL.ironMid);
          if (i >= 18) point(hx, 25, 36, PAL.ironEdge);
        }
        // Option B micro-recessed living eyes on outer hammerhead tips
        for (let ey = 24; ey <= 27; ey++) {
          for (let ez = 32; ez <= 35; ez++) {
            clear(s * 26, ey, ez);
            clear(s * 25, ey, ez);
            point(s * 23, ey, ez, 0x0b1018);
          }
        }
        for (let ez = 32; ez <= 35; ez++) {
          point(s * 25, 28, ez, PAL.ironEdge);
          point(s * 24, 28, ez, PAL.ironEdge);
          point(s * 25, 26, ez, PAL.ironDark, 'eyelid_skin');
          point(s * 25, 27, ez, PAL.ironDark, 'eyelid_skin');
          point(s * 24, 26, ez, PAL.ironDark, 'eyelid_skin');
          point(s * 24, 27, ez, PAL.ironDark, 'eyelid_skin');
        }
        for (let ey = 24; ey <= 25; ey++) {
          for (let ez = 32; ez <= 34; ez++) {
            const isPupil = ey === 25 && ez === 34;
            const isGlint = ey === 25 && ez === 33;
            const col = isPupil ? PAL.eyePupil : isGlint ? PAL.eyeGlint : PAL.eyeGold;
            point(s * 24, ey, ez, col, 'eye_cornea');
          }
        }

        // Razor serrated shark fangs along upper ironbeak jaw
        for (const [fx, fz] of [
          [6, 28],
          [5, 32],
          [4, 36],
          [2, 39],
        ]) {
          point(s * fx, 21, fz, PAL.toothWhite);
          point(s * fx, 20, fz, PAL.toothWhite);
        }
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Wide Serrated Lower Ironbeak Shark Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(13), evenLo(16)],
    [10, 26, 41],
    ({ point, loft, rod }) => {
      loft(SHARK_SECTIONS, jawHinge[2], 40, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. STRONG HYDRODYNAMIC PECTORAL WING-FINS (`pectoral_L`, `pectoral_R` on `spine_0`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 10;
    const xTip = s * 32;
    part(
      `pectoral_${side}`,
      'spine_0',
      [x0, 17, 10],
      [evenLo(Math.min(x0, xTip) - 3), evenLo(10), evenLo(-10)],
      [Math.max(x0, xTip) + 3, 22, 16],
      ({ point, rod }) => {
        rod(
          [
            [x0, 17, 10, 3.4],
            [s * 20, 15, 5, 2.4],
            [xTip, 13, -4, 1.3],
          ],
          (x, y, z) => (z >= 4 ? PAL.ironEdge : PAL.dorsalSlate)
        );
        // Swept triangular pectoral hydrofoil blade
        for (let i = 0; i <= 22; i++) {
          const t = i / 22;
          const px = s * (10 + i);
          const py = Math.round(17 - t * 4);
          const zLead = Math.round(12 - t * 15);
          const zTrail = Math.round(-2 - t * 6);
          for (let z = zTrail; z <= zLead; z++) {
            const col = z >= zLead - 1 ? PAL.ironEdge : PAL.flankSteel;
            point(px, py, z, col);
            point(px, py - 1, z, PAL.bellyCool);
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. STABILIZING PELVIC FINS (`pelvic_L`, `pelvic_R` on `spine_2`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 7;
    const xTip = s * 17;
    part(
      `pelvic_${side}`,
      'spine_2',
      [x0, 16, -18],
      [evenLo(Math.min(x0, xTip) - 2), evenLo(11), evenLo(-28)],
      [Math.max(x0, xTip) + 2, 20, -14],
      ({ point, rod }) => {
        rod(
          [
            [x0, 16, -18, 2.2],
            [xTip, 14, -24, 1.0],
          ],
          PAL.flankSteel
        );
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          const px = s * (7 + i);
          const py = Math.round(16 - t * 2);
          const zLead = Math.round(-16 - t * 7);
          const zTrail = Math.round(-23 - t * 3);
          for (let z = zTrail; z <= zLead; z++) {
            point(px, py, z, z >= zLead - 1 ? PAL.ironEdge : PAL.dorsalSlate);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '铁吻锤头鲛',
  nameEn: 'Ironbeak Hammerhead Shark',
  lore: '巡游风暴海沟礁盘，压低宽扁铁质吻锤摆尾蓄力即破浪猛撞前兆，趁其撞礁晕眩重锤敲击可击裂铁骨吻。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'aquatic',
  sizeTier: 'large_beast',
  habitatZone: 'abyssal_storm_sea',
  threatTier: 'A',
  weaknessDamageType: 'thunder_bludgeoning',
  dietCategory: 'carnivore',
  trophicTier: 4,
  circadianHabit: 'crepuscular',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'apex',
    'abyssal_storm_sea',
    'ironbeak_hammershark',
    'hammer_shark',
    'creature_v3_2',
  ]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: SHARK_MOTION_PROFILE,
  motionFit: SHARK_MOTION_FIT,
  availableActions: SHARK_AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w8aOrig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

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
