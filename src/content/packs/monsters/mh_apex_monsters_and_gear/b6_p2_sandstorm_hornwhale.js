/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_sandstorm_hornwhale.js
 * S5_PHASE2 Wave P2F44 Seat neon04:
 * `c7_apex_sandstorm_hornwhale` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 沙暴角鲸兽 / Sandstorm Dune Hornwhale (Apex SS-Tier Great Sand Sea Leviathan).
 *
 * Creature V3.2 upgrades:
 * - Colossal sand-swimming apex dune hornwhale lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) across a 6-segment continuous flexible cetacean spine
 *   (`spine_0 -> spine_1 -> spine_2 -> tail_0 -> tail_1 -> tail_2`) terminating in wide,
 *   sweeping horizontal armored whale flukes.
 * - Ochre-sandstone and bronze-plated dorsal armor with a sun-gold blowhole crest, pleated
 *   golden-sand ventral belly, colossal spiraled ivory-gold sand-drilling narwhal horn,
 *   piercing azure eyes, and wide whale jaws articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`) with sealed cranial throat housing.
 * - Broad sandstone-plated sand-paddling pectoral flippers (`fin_L`, `fin_R`) wired to
 *   `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'gel'`, `base` contact +
 *   `muzzle` anchor).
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
        -0.462,
        0.084,
        0.336
      ],
      "max": [
        -0.42,
        0.168,
        0.462
      ]
    },
    "center": [
      -0.441,
      0.126,
      0.399
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.042,
    "pupilShape": "Round",
    "irisHex": "#38bdf8",
    "eyelidHex": "#5e2c0d",
    "nocturnal": false,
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
        0.462,
        0.084,
        0.336
      ],
      "max": [
        0.504,
        0.168,
        0.462
      ]
    },
    "center": [
      0.483,
      0.126,
      0.399
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.042,
    "pupilShape": "Round",
    "irisHex": "#38bdf8",
    "eyelidHex": "#5e2c0d",
    "nocturnal": false,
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


export const ASSET_ID = 'c7_apex_sandstorm_hornwhale';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
const VOXEL_SIZE_M = 0.042; // 4.2cm per voxel (~5.8m long SS-tier sand-sea dune hornwhale)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Ochre-Sandstone Whale Armor, Golden-Sand Belly & Spiraled Ivory Horn
 * ========================================================================== */

const PAL = Object.freeze({
  sandDeep: 0x5e2c0d,
  sandMid: 0x8f4918,
  sandBright: 0xb8621b,
  duneOchre: 0xc97e32,
  sandGold: 0xe3a72f,
  bellyGold: 0xe8c77a,
  bellyCream: 0xf5dfa3,
  bellyGroove: 0xb08242,
  hornIvory: 0xf4e4bc,
  hornGold: 0xd9a84c,
  hornGroove: 0x7d5122,
  hornTip: 0xfff5db,
  underCore: 0x3b1c0a,
  eyeAzure: 0x38bdf8,
  eyePupil: 0x0c1e2e,
  eyeGlint: 0xf0f9ff,
  throat: 0x4a1d24,
  palate: 0x8c424c,
  gum: 0x2e2420,
  tongue: 0xcc6e7a,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Cetacean Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.34,
  moodTint: Object.freeze([0.22, 0.74, 0.97]),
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
  { side: 'L', bone: 'head', bounds: { min: [-0.462, 0.084, 0.336], max: [-0.42, 0.168, 0.462] }, center: [-0.441, 0.126, 0.399], facing: [-1, 0, 0], voxelSize: 0.042, pupilShape: 'Round', irisHex: '#38bdf8', eyelidHex: '#5e2c0d', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.462, 0.084, 0.336], max: [0.504, 0.168, 0.462] }, center: [0.483, 0.126, 0.399], facing: [1, 0, 0], voxelSize: 0.042, pupilShape: 'Round', irisHex: '#38bdf8', eyelidHex: '#5e2c0d', nocturnal: false },
]);

export const WHALE_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  strideHz: 0.86,
  sway: 0.16,
  lateral: 0.032,
  counter: 0.04,
  tailLag: 0.82,
  crestLag: 0.14,
  breathHz: 0.24,
  breath: 0.018,
  curiosity: 0.09,
  windup: 0.44,
  strike: 0.24,
  recovery: 0.72,
  anatomicalPreset: 'gel',
  attackStyle: 'horn_butt',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const WHALE_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'bank',
  'backstep',
  'attack',
  'attack_bite',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const WHALE_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.22, 0.26], ry: [-0.28, 0.28], rz: [-0.12, 0.12] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.2, 0.2], ry: [-0.24, 0.24], rz: [-0.12, 0.12] }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.22, 0.22], ry: [-0.26, 0.26], rz: [-0.12, 0.12] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.26], ry: [-0.28, 0.28], rz: [-0.12, 0.12] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.28, 0.28], ry: [-0.3, 0.3], rz: [-0.12, 0.12] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.3, 0.3], ry: [-0.28, 0.28], rz: [-0.12, 0.12] }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.42, 0.32] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.32, 0.42] }),
});

// Massive sand-sea dune whale axial profile [z, centreY, rx, ry] from fluke peduncle (-66) to snout (+42)
const WHALE_SECTIONS = axialProfile([
  [-66, 17.5, 4.4, 3.6],
  [-54, 18.0, 6.2, 5.4],
  [-40, 18.5, 8.6, 7.6],
  [-26, 19.0, 11.4, 10.2],
  [-12, 19.5, 14.4, 12.8],
  [2, 20.0, 16.4, 14.4],
  [14, 19.8, 15.8, 13.8],
  [20, 19.2, 14.2, 12.2],
  [27, 18.8, 12.2, 10.4],
  [35, 18.4, 9.6, 8.0],
  [42, 18.0, 6.4, 5.6],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const WHALE_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -14 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.85]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Sandstone-Plate Whale Armor & Pleated Golden-Sand Belly Shading
 * ========================================================================== */

function shadeWhaleBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Longitudinal whale-style pleated golden-sand throat & belly grooves
  if (v < -0.28) {
    return (Math.abs(x) % 3 === 0) ? PAL.bellyGroove : v < -0.5 ? PAL.bellyCream : PAL.bellyGold;
  }
  // Layered desert-sandstone armor bands along dorsal ridge
  if (v > 0.38) {
    if ((z + 80) % 6 === 0) return PAL.sandGold;
    return n > 0.48 ? PAL.sandDeep : PAL.sandMid;
  }
  // Wind-carved ochre strata flanks
  if (((y + (z >> 2)) & 3) === 0) return PAL.duneOchre;
  return n > 0.48 ? PAL.sandBright : PAL.sandMid;
}

function shadeWhaleHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 15) return (Math.abs(x) % 3 === 0) ? PAL.bellyGroove : PAL.bellyCream;
  if (y >= 24 && (z & 2) === 0) return PAL.sandGold;
  return n > 0.48 ? PAL.sandMid : PAL.sandDeep;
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
  const jawHinge = [0, 17, 24];
  const mouth = oralSculpt(WHALE_SECTIONS, {
    hinge: jawHinge,
    lip: () => 18,
    tip: 42,
    baleen: false,
    skin: shadeWhaleHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: WHALE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? WHALE_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? WHALE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? WHALE_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isBreach = clip === 'run' || clip === 'attack' || clip === 'special';
      const freq = isBreach ? 4.4 : 2.3;

      // Vertical cetacean undulating sand-swimming wave along 6-segment whale spine
      const waveIdx = {
        spine_1: 1,
        spine_2: 2,
        tail_0: 3,
        tail_1: 4,
        tail_2: 5,
      }[n.name];
      if (waveIdx != null) {
        const amp = (isBreach ? 0.14 : 0.08) + waveIdx * 0.03;
        n.rotation.x += amp * Math.sin(t * freq - waveIdx * 0.65);
        n.rotation.y += 0.06 * Math.cos(t * freq * 0.5 - waveIdx * 0.5);
      }

      // Broad sand-paddling pectoral flipper sweep
      if (n.name === 'fin_L' || n.name === 'fin_R') {
        const s = n.name === 'fin_L' ? -1 : 1;
        n.rotation.z = s * (-0.08 + (isBreach ? 0.24 : 0.12) * Math.sin(t * freq));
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
  const _w12PalLut = [[0xf4e4bc, 'plaster'], [0xd9a84c, 'plaster'], [0x7d5122, 'plaster'], [0xfff5db, 'plaster'], [0x4a1d24, 'skin_living'], [0x8c424c, 'skin_living'], [0x2e2420, 'skin_living'], [0xcc6e7a, 'skin_living'], [0x5e2c0d, 'scale'], [0x8f4918, 'scale'], [0xb8621b, 'scale'], [0xc97e32, 'scale'], [0xe3a72f, 'scale'], [0xe8c77a, 'scale'], [0xf5dfa3, 'scale'], [0xb08242, 'scale'], [0x3b1c0a, 'scale']];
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
    const primaryMat = ((n) => 'scale')(bn);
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
        if (nextKey === 'skin_living' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (nextKey === 'plaster' && !/head|jaw|horn/.test(bn)) nextKey = 'scale';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. CONTINUOUS 6-SEGMENT FLEXIBLE WHALE SPINE & WIDE HORIZONTAL FLUKE TAIL
  //    spine_0 -> spine_1 -> spine_2 -> tail_0 -> tail_1 -> tail_2
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'spine_0', parent: 'root', from: 2, to: 20, pivot: 10, bend: 0.22 },
    { name: 'spine_1', parent: 'spine_0', from: -12, to: 2, pivot: 2, bend: 0.34 },
    { name: 'spine_2', parent: 'spine_1', from: -26, to: -12, pivot: -12, bend: 0.36 },
    { name: 'tail_0', parent: 'spine_2', from: -40, to: -26, pivot: -26, bend: 0.38 },
    { name: 'tail_1', parent: 'tail_0', from: -54, to: -40, pivot: -40, bend: 0.4 },
    { name: 'tail_2', parent: 'tail_1', from: -66, to: -54, pivot: -54, bend: 0.4 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isPosterior = name !== 'spine_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(WHALE_SECTIONS, pivot, isPosterior ? 1 : -1, bend, 4);
    const [pivotCy] = WHALE_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (name === 'tail_2' ? 14 : 4), plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = WHALE_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = WHALE_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (name === 'tail_2' ? 26 : 4);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 9;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(WHALE_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeWhaleBody(x, y, z, v, u, depth)
        , { capStart: true, capEnd: true });

        // Sun-gold sand-spout blowhole dome & dorsal sandstone ridge crests on spine_0..spine_2
        if (name === 'spine_0') {
          fillEllipsoid(point, 0, 34.0, 13.0, 4.6, 2.8, 5.2, (x, y) =>
            Math.abs(x) <= 1 && y >= 36 ? PAL.underCore : PAL.sandGold
          );
          for (let z = 5; z <= 17; z += 4) {
            const [cy, , ry] = WHALE_SECTIONS(z);
            const topY = Math.round(cy + ry);
            for (let dy = 0; dy <= 4; dy++) {
              point(0, topY + dy, z, dy >= 3 ? PAL.sandGold : PAL.sandDeep);
              if (dy <= 2) {
                point(-1, topY + dy, z, PAL.sandMid);
                point(1, topY + dy, z, PAL.sandMid);
              }
            }
          }
        } else if (name === 'spine_1' || name === 'spine_2') {
          for (let z = from + 3; z <= to - 3; z += 5) {
            const [cy, , ry] = WHALE_SECTIONS(z);
            const topY = Math.round(cy + ry);
            for (let dy = 0; dy <= 3; dy++) {
              point(0, topY + dy, z, dy >= 2 ? PAL.sandGold : PAL.sandDeep);
            }
          }
        }

        // Broad, sweeping horizontal sandstone-armored cetacean tail flukes on tail_2!
        if (name === 'tail_2') {
          for (const s of [-1, 1]) {
            for (let i = 0; i <= 24; i++) {
              const t = i / 24;
              const fx = s * (3 + i);
              const zLead = Math.round(-57 - t * 14);
              const zTrail = Math.round(-65 - t * 10 - Math.sin(t * Math.PI) * 5);
              const halfH = i <= 6 ? 2 : i <= 16 ? 1 : 0;
              for (let z = zTrail; z <= zLead; z++) {
                const isRim = z >= zLead - 1 || i >= 20 || z <= zTrail + 1;
                const col = isRim ? PAL.sandGold : PAL.sandMid;
                for (let dy = -halfH; dy <= halfH; dy++) {
                  point(fx, 18 + dy, z, dy < 0 ? PAL.bellyGold : col);
                }
              }
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Armored Whale Prow, Colossal Spiraled Sand-Drilling Horn & Azure Eyes
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(WHALE_SECTIONS, 20, -1, 0.4, 4);
  sculptHeadWithMat(
    rigHandle,
    'head',
    'spine_0',
    [0, 19, 20],
    [evenLo(-16), evenLo(8), evenLo(Math.min(14, headPlug.from))],
    [16, 36, 74],
    ({ point, clear, loft, rod }) => {
      headPlug.draw(loft, PAL.sandDeep);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks)
      fillEllipsoid(point, 0, 18.5, 22.0, 13.0, 11.2, 8.8, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(WHALE_SECTIONS, 20, 42, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 42) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeWhaleHead(x, y, z);
      });

      // Signature colossal spiraled ivory-gold narwhal sand-drilling horn (`z = 38..72`)
      rod(
        [
          [0, 23.0, 38.0, 4.6],
          [0, 24.0, 48.0, 3.6],
          [0, 25.0, 58.0, 2.5],
          [0, 26.0, 67.0, 1.5],
          [0, 26.5, 72.0, 0.9],
        ],
        (x, y, z) => {
          if (z >= 68) return PAL.hornTip;
          // Helical spiral ridge pattern along the drilling horn
          const angle = Math.atan2(y - 24.5, x);
          const helix = Math.sin(z * 0.65 + angle * 2.0);
          if (helix > 0.45) return PAL.hornIvory;
          if (helix < -0.45) return PAL.hornGroove;
          return PAL.hornGold;
        }
      );

      // Armored sandstone brow shields & Option B micro-recessed azure desert-whale eyes
      for (const s of [-1, 1]) {
        for (let ey = 21; ey <= 24; ey++) {
          for (let ez = 28; ez <= 31; ez++) {
            clear(s * 14, ey, ez);
            clear(s * 13, ey, ez);
            clear(s * 12, ey, ez);
            point(s * 10, ey, ez, 0x0c1620);
          }
        }
        for (let bz = 27; bz <= 33; bz++) {
          point(s * 11, 25, bz, PAL.sandDeep);
          point(s * 12, 25, bz, PAL.sandGold);
        }
        for (let ez = 28; ez <= 31; ez++) {
          point(s * 12, 23, ez, PAL.sandDeep, 'eyelid_skin');
          point(s * 12, 24, ez, PAL.sandDeep, 'eyelid_skin');
          point(s * 11, 23, ez, PAL.sandDeep, 'eyelid_skin');
          point(s * 11, 24, ez, PAL.sandDeep, 'eyelid_skin');
        }
        for (let ey = 21; ey <= 22; ey++) {
          for (let ez = 28; ez <= 30; ez++) {
            const isPupil = ey === 22 && ez === 30;
            const isGlint = ey === 22 && ez === 29;
            const col = isPupil ? PAL.eyePupil : isGlint ? PAL.eyeGlint : PAL.eyeAzure;
            point(s * 11, ey, ez, col, 'eye_cornea');
          }
        }
        // Ivory baleen filter plates along upper jaw rim
        for (let bz = 28; bz <= 39; bz += 2) {
          const bx = bz >= 36 ? 5 : bz >= 32 ? 7 : 9;
          point(s * bx, 17, bz, PAL.hornIvory);
        }
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Massive Pleated Lower Whale Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-13), evenLo(8), evenLo(18)],
    [13, 22, 43],
    ({ point, loft, rod }) => {
      loft(WHALE_SECTIONS, jawHinge[2], 42, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. BROAD SAND-PADDLING PECTORAL FLIPPERS (`fin_L`, `fin_R` on `spine_0`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 13;
    const xTip = s * 36;
    part(
      `fin_${side}`,
      'spine_0',
      [x0, 14, 12],
      [evenLo(Math.min(x0, xTip) - 3), evenLo(8), evenLo(-10)],
      [Math.max(x0, xTip) + 3, 20, 20],
      ({ point, rod }) => {
        rod(
          [
            [x0, 14, 12, 4.0],
            [s * 24, 13, 7, 3.0],
            [xTip, 12, -2, 1.6],
          ],
          (x, y, z) => (z >= 6 ? PAL.sandGold : PAL.sandDeep)
        );
        // Wide sandstone-armored sand-paddling flipper blade
        for (let i = 0; i <= 23; i++) {
          const t = i / 23;
          const px = s * (13 + i);
          const py = Math.round(14 - t * 2);
          const zLead = Math.round(15 - t * 15);
          const zTrail = Math.round(-1 - t * 7);
          for (let z = zTrail; z <= zLead; z++) {
            const isLead = z >= zLead - 1 || i >= 20;
            point(px, py, z, isLead ? PAL.sandGold : PAL.sandMid);
            point(px, py - 1, z, PAL.bellyGold);
            if (i <= 12) point(px, py + 1, z, PAL.sandDeep);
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
  name: '沙暴角鲸兽',
  nameEn: 'Sandstorm Dune Hornwhale',
  lore: '游弋于大漠流沙海的陆行巨鲸，喷吐沙柱预示破沙冲撞，额前螺旋巨角刺入岩壁卡死时重击角根即可折断。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'aquatic',
  sizeTier: 'colossal_megafauna',
  habitatZone: 'great_sand_sea',
  threatTier: 'SS',
  weaknessDamageType: 'ice_sonic_piercing',
  dietCategory: 'omnivore',
  trophicTier: 5,
  circadianHabit: 'diurnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'apex',
    'great_sand_sea',
    'sandstorm_hornwhale',
    'sand_whale',
    'creature_v3_2',
  ]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: WHALE_MOTION_PROFILE,
  motionFit: WHALE_MOTION_FIT,
  availableActions: WHALE_AVAILABLE_ACTIONS,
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
