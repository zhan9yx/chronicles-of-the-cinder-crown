/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p3f_glow_coldwater_squid.js
 * Creature V3.2 bioluminescent aquatic cephalopod module: Bioluminescent Cold-Trench Squid
 * (荧光冷水鱿, c7_life_glow_coldwater_squid).
 * Coldwater pelagic squid with a streamlined spindle-shaped translucent ice-white and deep-blue
 * mantle (glass), diamond-shaped caudal fins, bioluminescent cyan photophore
 * star spots (Skill 13 emissive_rune on tentacles and hunting arms), large glossy dark-ink
 * compound eyes with golden rim, articulated central chitinous beak via oralSculpt, and a
 * 6-segment flexible mantle/tail spine chain (spine_0..spine_3 + tail_0..tail_1) plus 4
 * articulated tentacle/hunting-arm assemblies grounded flush at y = 0.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.005,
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
      eyeGlow01: 0.55,
      eyeGlowHex: "#7cf0ff",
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
        -0.0265,
        0.0035,
        0.0335
      ],
      "max": [
        -0.022,
        0.0235,
        0.0635
      ]
    },
    "center": [
      -0.02425,
      0.0135,
      0.0485
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0045,
    "pupilShape": "Compound",
    "irisHex": "#fef08a",
    "eyelidHex": "#1e3a8a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fef08a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.034,
        0.0035,
        0.0335
      ],
      "max": [
        0.0385,
        0.0235,
        0.0635
      ]
    },
    "center": [
      0.03625,
      0.0135,
      0.0485
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0045,
    "pupilShape": "Compound",
    "irisHex": "#fef08a",
    "eyelidHex": "#1e3a8a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fef08a",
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


export const ASSET_ID = 'c7_life_glow_coldwater_squid';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.0045;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'bank',
  'backstep',
  'attack_charge',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.45,
  moodTint: Object.freeze([0.99, 0.94, 0.54]),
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
  { side: 'L', bone: 'head', bounds: { min: [-0.0265, 0.0035, 0.0335], max: [-0.022, 0.0235, 0.0635] }, center: [-0.02425, 0.0135, 0.0485], facing: [-1, 0, 0], voxelSize: 0.0045, pupilShape: 'Compound', irisHex: '#fef08a', eyelidHex: '#1e3a8a', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.034, 0.0035, 0.0335], max: [0.0385, 0.0235, 0.0635] }, center: [0.03625, 0.0135, 0.0485], facing: [1, 0, 0], voxelSize: 0.0045, pupilShape: 'Compound', irisHex: '#fef08a', eyelidHex: '#1e3a8a', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  tailLag: 0.92,
  strideHz: 1.58,
  sway: 0.18,
  bob: 0.018,
  jawOpen: 0.38,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const SQUID_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.18, 0.18], ry: [-0.28, 0.28], rz: [-0.12, 0.12], bend: 0.28 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.14, 0.14], ry: [-0.28, 0.28], rz: [-0.1, 0.1], bend: 0.3 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.14, 0.14], ry: [-0.32, 0.32], rz: [-0.1, 0.1], bend: 0.34 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.14, 0.14], ry: [-0.36, 0.36], rz: [-0.1, 0.1], bend: 0.38 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.14, 0.14], ry: [-0.42, 0.42], rz: [-0.1, 0.1], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.14, 0.14], ry: [-0.48, 0.48], rz: [-0.1, 0.1], bend: 0.5 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.38, 0.38], ry: [-0.42, 0.42], rz: [-0.42, 0.42] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.38, 0.38], ry: [-0.42, 0.42], rz: [-0.42, 0.42] }),
  pelvic_fin_L: jointLimits('pelvic_fin_L', false, { rx: [-0.36, 0.36], ry: [-0.38, 0.38], rz: [-0.38, 0.38] }),
  pelvic_fin_R: jointLimits('pelvic_fin_R', false, { rx: [-0.36, 0.36], ry: [-0.38, 0.38], rz: [-0.38, 0.38] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -8 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 30 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Coldwater translucent ice-white and deep fjord-blue mantle
  mantleDeep: 0x1e3a8a,
  mantleCobalt: 0x2563eb,
  mantleIce: 0xdbeafe,
  mantleFrost: 0xeff6ff,
  mantleMist: 0x93c5fd,
  // Bioluminescent cyan photophore star spots
  glowCore: 0x22d3ee,
  glowBright: 0x67e8f9,
  glowHalo: 0xa5f3fc,
  // Diamond caudal fins
  finDeep: 0x0e7490,
  finMain: 0x06b6d4,
  finPale: 0x67e8f9,
  finEdge: 0xa5f3fc,
  // Tentacles and hunting arms
  armIce: 0xcfe8ff,
  armBlue: 0x3b82f6,
  suckerPale: 0xf0f9ff,
  // Large deep-ink compound eyes with pale-gold rim and wet glint
  eyeInk: 0x0b0f1c,
  eyeRim: 0xfef08a,
  eyeGlint: 0xffffff,
  // Central chitinous parrot beak and oral cavity
  beakDark: 0x1e1b2e,
  palate: 0x6b3b5c,
  gum: 0x2e2420,
  tongue: 0xc484a1,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function squidShade(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Subtle mantle collar rim behind head (z = 16..18)
  if ((z === 16 || z === 17) && ny > -0.4) {
    return h > 0.5 ? PAL.glowBright : PAL.mantleFrost;
  }
  // Bioluminescent cyan star-spot photophores speckled across mantle and head flanks
  const starPulse = Math.sin(z * 0.52 + x * 0.85) * Math.cos(y * 0.72 - z * 0.31);
  if (starPulse > 0.76 && h > 0.42) {
    return starPulse > 0.88 ? PAL.glowHalo : PAL.glowCore;
  }
  // Translucent ice-white ventral mantle
  if (ny < -0.25) {
    return ny < -0.58 ? PAL.mantleFrost : h > 0.45 ? PAL.mantleIce : PAL.mantleMist;
  }
  // Cobalt-blue lateral mantle transition
  if (ny < 0.25) {
    return h > 0.55 ? PAL.mantleMist : PAL.mantleCobalt;
  }
  // Deep fjord-blue dorsal mantle with icy frost sheen along dorsal midline
  if (ny > 0.78 && Math.abs(nx) < 0.35) {
    return h > 0.5 ? PAL.mantleCobalt : PAL.mantleDeep;
  }
  return h > 0.55 ? PAL.mantleCobalt : PAL.mantleDeep;
}

function buildBodyProfile() {
  // Streamlined fusiform coldwater squid: tapered diamond-fin tail (-Z) -> plump spindle mantle -> head/buccal crown (+Z)
  return axialProfile([
    [-64, 8.0, 1.4, 1.8],
    [-54, 8.0, 2.8, 3.0],
    [-42, 8.0, 4.6, 4.6],
    [-28, 8.0, 6.4, 6.2],
    [-12, 8.0, 7.6, 7.5],
    [4, 8.0, 7.8, 8.0],
    [16, 8.0, 6.8, 7.2],
    [26, 8.0, 7.4, 7.6],
    [36, 7.4, 6.6, 6.8],
    [44, 6.8, 5.0, 5.0],
    [48, 6.2, 2.8, 2.8],
  ]);
}

function drawDiamondFinWing(draw, profile, zStart, zEnd, spanFn) {
  for (let z = zStart; z <= zEnd; z++) {
    const [yc, rx] = profile(z);
    const wingOut = spanFn(z);
    if (wingOut <= 0) continue;
    const xInner = Math.max(1, Math.floor(rx) - 1);
    const xOuter = xInner + wingOut;
    const yMid = Math.round(yc + 1.0);
    for (const s of [-1, 1]) {
      for (let x = xInner; x <= xOuter; x++) {
        const t = (x - xInner) / Math.max(1, wingOut);
        const isEdge = x === xOuter || x === xOuter - 1;
        const isSpot = !isEdge && ((z + x) % 5 === 0) && t > 0.35;
        const col = isEdge ? PAL.finEdge : isSpot ? PAL.glowCore : t > 0.55 ? PAL.finPale : t > 0.25 ? PAL.finMain : PAL.finDeep;
        draw.point(s * x, yMid, z, col);
        if (t < 0.65) {
          draw.point(s * x, yMid - 1, z, col);
        }
      }
    }
  }
}

function applyMaterialChannel(node, channelKey) {
  if (!node || !Array.isArray(node.buffers)) return;
  for (const buf of node.buffers) {
    buf.materialKey = channelKey;
  }
}

function buildSquidRig(id = ASSET_ID, ctx = {}) {
  const profile = buildBodyProfile();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated central buccal beak cavity via oralSculpt (20-voxel span for clean roof/trough relief)
  const hinge = [0, 7, 26];
  const mouth = oralSculpt(profile, {
    hinge,
    lip: (z) => 7.6 - Math.max(0, z - 26) * 0.06,
    tip: 46,
    baleen: false,
    skin: squidShade,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const isOralInner = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (c !== mouth.meta.throat || Math.abs(u) > 0.30 || z >= 40)) return squidShade(x, y, z, v, u);
    return c;
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (c !== mouth.meta.throat || Math.abs(u) > 0.30 || z >= 40)) return squidShade(x, y, z, v, u);
    return c;
  };

  const plugHead = loftSocketPlug(profile, 16, -1, 0.42, 3);
  const plugS1 = loftSocketPlug(profile, 2, 1, 0.44, 3);
  const plugS2 = loftSocketPlug(profile, -14, 1, 0.48, 3);
  const plugS3 = loftSocketPlug(profile, -30, 1, 0.52, 3);
  const plugT0 = loftSocketPlug(profile, -46, 1, 0.58, 3);
  const plugT1 = loftSocketPlug(profile, -58, 1, 0.64, 3);

  const kernel = rig(id, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    oral: { ...mouth.meta, back: 28, tip: 35 },
    limits: SQUID_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  {
    const _origBone = kernel.bone.bind(kernel);
    const _w13Primary = () => 'skin_living';
    const _w13Classify = (bn, rgb) => {
      const r = (rgb >>> 16) & 0xFF, gg = (rgb >>> 8) & 0xFF, b = rgb & 0xFF;
      // Restrict emissive_rune strictly to bioluminescent cyan photophores
      if (b > r + 45 && gg > r + 35 && b > 160) return 'emissive_rune';
      if (bn === 'jaw' && (r + gg + b) < 180) return 'plaster';
      return 'skin_living';
    };
    kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _w13Primary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let z = 0; z < dz; z++) {
            for (let y = 0; y < dy; y++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + y * dx + z * dx * dy;
                const val = cells[idx];
                if (!val) continue;
        const _s = val >>> 24;
        const _ck = _s > 0 ? g.materialKeys[_s - 1] : undefined;
        if (_ck === 'eye_cornea' || _ck === 'eyelid_skin') continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _ck) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }

  const part = sculptor(kernel);

  // 1. SPINE_0 (anterior spindle mantle collar, grounded flush at y = 0, z = 2..17)
  part('spine_0', 'root', [0, 8, 10], [-9, 0, -2], [9, 17, 19], (draw) => {
    draw.loft(profile, 2, 17, squidShade);
    const [sCy, sRx, sRy] = profile(2);
    for (const [dz, sc] of [[1, 0.85], [2, 0.64], [3, 0.38]]) {
      draw.loft(() => [sCy, sRx * sc, sRy * sc], 2 - dz, 2 - dz, squidShade);
    }
  });

  // 2. HEAD (buccal crown, large deep-ink compound eyes with golden rim, chitinous upper beak)
  sculptHeadWithMat(kernel, 'head', 'spine_0', [0, 8, 16], [-9, 0, plugHead.from - 1], [9, 17, 49], (draw) => {
    // Cheek housing around jaw hinge to seal oral cavity cleanly at full gape
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.4, 6.4, 22, 3.6],
          [s * 4.2, 6.6, 29, 3.2],
        ],
        () => PAL.mantleCobalt,
      );
    }
    plugHead.draw(draw.loft, () => PAL.mantleDeep);
    draw.loft(profile, 16, 46, shadeUpperHead);

    // Option B micro-recessed deep-ink compound eyes with golden iris rim & upper eyelid shutter
    for (const s of [-1, 1]) {
      for (let dy = 8; dy <= 13; dy++) {
        for (let dz = 22; dz <= 27; dz++) {
          draw.clear(s * 8, dy, dz);
          draw.clear(s * 7, dy, dz);
          draw.point(s * 5, dy, dz, 0x070a14);
        }
      }
      for (let dz = 22; dz <= 27; dz++) {
        draw.point(s * 7, 14, dz, PAL.mantleDeep);
        draw.point(s * 6, 14, dz, PAL.mantleDeep);
        draw.point(s * 7, 12, dz, PAL.mantleDeep, 'eyelid_skin');
        draw.point(s * 7, 13, dz, PAL.mantleDeep, 'eyelid_skin');
        draw.point(s * 6, 12, dz, PAL.mantleDeep, 'eyelid_skin');
        draw.point(s * 6, 13, dz, PAL.mantleDeep, 'eyelid_skin');
      }
      for (let dy = 8; dy <= 11; dy++) {
        for (let dz = 22; dz <= 27; dz++) {
          const dist = Math.hypot(dz - 24.5, dy - 9.5);
          if (dist <= 2.6) {
            const col =
              dz === 26 && dy === 11
                ? PAL.eyeGlint
                : dist > 1.8
                  ? PAL.eyeRim
                  : PAL.eyeInk;
            draw.point(s * 6, dy, dz, col, 'eye_cornea');
          }
        }
      }
      // Curved upper chitinous parrot beak tip at exterior buccal rim
      draw.point(s * 1, 7, 46, PAL.beakDark);
      draw.point(0, 7, 47, PAL.beakDark);
    }
    // Sealed throat bulkhead + vaulted palate cavity
    for (let z = 25; z <= 28; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 5; y <= 9; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 30; z <= 32; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 8 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 0; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, PAL.palate);
      }
    }
    for (let z = 33; z <= 47; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 6; y <= 7; y++) draw.clear(x, y, z);
      }
    }
  });

  // 3. JAW (articulated lower chitinous beak with oralSculpt cavity)
  part('jaw', 'head', hinge, [-5, 0, hinge[2]], [5, 11, 47], (draw) => {
    const troughAt = (x) => {
      const ax = Math.abs(x);
      return 6 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
    };
    for (let z = 26; z <= 28; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 6; y <= 8; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    draw.loft(profile, hinge[2], 45, (x, y, z, v, u, depth) => {
      if (z >= 30 && z <= 32 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      return shadeLowerJaw(x, y, z, v, u, depth);
    });
    draw.point(0, 5, 44, PAL.beakDark);
    for (let z = 30; z <= 32; z++) {
      for (let x = -2; x <= 2; x++) {
        draw.point(x, troughAt(x), z, PAL.tongue);
      }
    }
  });

  // 4-5. PAIR OF LONG SLENDER HUNTING TENTACLES (`fin_L`, `fin_R`) with glowing cyan clubs
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -15 : 1;
    const x1 = s < 0 ? -1 : 15;
    part(`fin_${tag}`, 'head', [s * 4, 7, 38], [x0, 2, 36], [x1, 13, 68], (draw) => {
      // Main sinuous hunting tentacle shaft with spatulate glowing club tip (robust radii for LOD1 continuity)
      draw.rod(
        [
          [s * 4.0, 7.0, 38, 1.9],
          [s * 6.5, 6.8, 46, 1.55],
          [s * 8.5, 7.4, 54, 1.45],
          [s * 10.2, 8.2, 61, 1.95],
          [s * 9.0, 8.0, 66, 1.35],
        ],
        (x, y, z) => {
          if (z >= 58) return (z + Math.abs(x)) % 2 === 0 ? PAL.glowHalo : PAL.glowCore;
          if (y < 6.4) return PAL.suckerPale;
          return z % 4 === 0 ? PAL.glowBright : PAL.armIce;
        },
      );
      // Secondary companion lateral arm alongside the hunting tentacle
      draw.rod(
        [
          [s * 4.2, 9.0, 38, 1.65],
          [s * 6.2, 9.8, 45, 1.45],
          [s * 7.2, 10.4, 53, 1.25],
        ],
        (x, y, z) => (z >= 49 ? PAL.glowCore : z % 3 === 0 ? PAL.glowBright : PAL.armBlue),
      );
    });
  }

  // 6-7. UPPER & LOWER GRASPING TENTACLE CLUSTERS (`pelvic_fin_L`, `pelvic_fin_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -11 : 0;
    const x1 = s < 0 ? 0 : 11;
    part(`pelvic_fin_${tag}`, 'head', [s * 3, 5, 39], [x0, 1, 37], [x1, 11, 58], (draw) => {
      // Inner ventral-lateral grasping arm (thickened to stay continuous at LOD1 with zero stray shadow specks)
      draw.rod(
        [
          [s * 2.8, 5.2, 39, 1.8],
          [s * 4.4, 4.6, 46, 1.5],
          [s * 5.2, 4.0, 54, 1.25],
        ],
        (x, y, z) => (z >= 50 ? PAL.glowHalo : y <= 4 ? PAL.suckerPale : PAL.armIce),
      );
      // Mid-outer curved grasping arm with cyan photophore dots
      draw.rod(
        [
          [s * 3.6, 6.4, 39, 1.7],
          [s * 6.0, 5.8, 46, 1.45],
          [s * 7.6, 5.2, 53, 1.25],
        ],
        (x, y, z) => (z % 3 === 0 ? PAL.glowCore : PAL.armBlue),
      );
    });
  }

  // 8. SPINE_1 (broadest fusiform translucent mantle mid-body, z = -14..2)
  part('spine_1', 'spine_0', [0, 8, 2], [-9, 0, -18], [9, 17, plugS1.to + 2], (draw) => {
    plugS1.draw(draw.loft, () => PAL.mantleDeep);
    draw.loft(profile, -14, 2, squidShade);
    const [sCy, sRx, sRy] = profile(-14);
    for (const [dz, sc] of [[1, 0.85], [2, 0.64], [3, 0.38]]) {
      draw.loft(() => [sCy, sRx * sc, sRy * sc], -14 - dz, -14 - dz, squidShade);
    }
  });

  // 9. SPINE_2 (tapering mantle carrying anterior flare of the diamond tail fin, z = -30..-14)
  part('spine_2', 'spine_1', [0, 8, -14], [-15, 1, -32], [15, 16, plugS2.to + 2], (draw) => {
    plugS2.draw(draw.loft, () => PAL.mantleDeep);
    draw.loft(profile, -30, -14, squidShade);
    drawDiamondFinWing(draw, profile, -30, -18, (z) => Math.max(0, Math.round(((-18 - z) / 12) * 7.0)));
  });

  // 10. SPINE_3 (posterior mantle cone with full-width diamond tail fin apex, z = -46..-30)
  part('spine_3', 'spine_2', [0, 8, -30], [-18, 2, -48], [18, 15, plugS3.to + 2], (draw) => {
    plugS3.draw(draw.loft, () => PAL.mantleDeep);
    draw.loft(profile, -46, -30, squidShade);
    drawDiamondFinWing(draw, profile, -46, -28, (z) => {
      // Widest diamond corner around z = -38
      const d = Math.abs(z - -38) / 10;
      return Math.max(2, Math.round((1 - d * 0.45) * 11.5));
    });
  });

  // 11. TAIL_0 (tapered posterior diamond fin & narrow mantle cone, z = -58..-46)
  part('tail_0', 'spine_3', [0, 8, -46], [-14, 3, -60], [14, 14, plugT0.to + 2], (draw) => {
    plugT0.draw(draw.loft, () => PAL.mantleDeep);
    draw.loft(profile, -58, -46, squidShade);
    drawDiamondFinWing(draw, profile, -58, -44, (z) => Math.max(1, Math.round(((z - -60) / 16) * 8.5)));
  });

  // 12. TAIL_1 (pointed diamond caudal tip with glowing cyan rim, z = -68..-58)
  part('tail_1', 'tail_0', [0, 8, -58], [-6, 4, -70], [6, 13, plugT1.to + 2], (draw) => {
    plugT1.draw(draw.loft, () => PAL.finDeep);
    draw.loft(profile, -64, -58, squidShade);
    for (let z = -68; z <= -56; z++) {
      const t = Math.max(0, (-56 - z) / 12);
      const halfW = Math.max(0, Math.round((1 - t) * 4.2));
      for (let x = -halfW; x <= halfW; x++) {
        const isRim = Math.abs(x) === halfW || z <= -67;
        const col = isRim ? PAL.finEdge : Math.abs(x) <= 1 ? PAL.finMain : PAL.finPale;
        draw.point(x, 8, z, col);
        if (Math.abs(x) <= 1 && z >= -65) draw.point(x, 9, z, PAL.finDeep);
      }
    }
  });

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;

  // Tag glass onto translucent coldwater mantle & diamond fin segments
  for (const boneName of ['tail_0', 'tail_1']) {
    // I6-W13-R1: preserve bare cephalopod skin_living + photophore emissive_rune
  }
  // Tag Skill 13 emissive_rune onto bioluminescent hunting arms & tentacle clusters
  for (const boneName of ['fin_L', 'fin_R', 'pelvic_fin_L', 'pelvic_fin_R']) {
    // I6-W13-R1: preserve bare cephalopod skin_living + photophore emissive_rune
  }

  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildSquidRig(ASSET_ID, ctx);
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const SQUID_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '荧光冷水鱿',
  nameEn: 'Bioluminescent Cold-Trench Squid',
  rigCategory: 'serpentine_aquatic',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildSquidRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '荧光冷水鱿',
  nameEn: 'Bioluminescent Cold-Trench Squid',
  lore: '寒冬夜间上浮至深水峡湾的发光小鱿鱼，流线纺锤形半透明冰白与幽蓝外套膜配菱形尾端肉鳍，大而深邃的墨亮复眼与触腕点缀幽蓝星斑发光器，多条柔韧触腕与一对细长捕食腕轻盈游曳。',
  category: 'fauna',
  subCategory: 'coldwater_cephalopod',
  domain: 'flora',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.16, h: 0.09, d: 0.61 }),
  tags: Object.freeze(['flora', 'aquatic', 'cephalopod', 'glow_squid', 'cold_fjord', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 118,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['skin_living', 'emissive_rune', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'glow_coldwater_squid',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: SQUID_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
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
