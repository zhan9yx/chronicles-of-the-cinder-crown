/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p3f_mirror_prism_beetle.js
 * Session 5 Phase 3 - Wave P3F01 - Seat neon02
 *
 * Asset: `c9_dws_mon_mirror_prism_beetle`
 * Pack: `pack_c9_deepwell_secret_floors_and_bosses`
 * Name: 镜晶多棱甲虫 / Mirror-Prism Faceted Carapace Beetle
 *
 * Creature V3.2 Craft Highlights:
 * - Continuous hermite-lofted armored beetle body (`axialProfile`, `sculptor`, `loftSocketPlug`)
 *   spanning a deepwell obsidian-violet sternum, ridged pronotum (`torso`), domed rear abdomen
 *   (`tail_0`), and armored cephalon (`head`).
 * - Skill 13 special material channels across the 12-faceted mirror-prism quartz elytra
 *   (`elytron_L`, `elytron_R`) and bifurcated crystalline rhinoceros horn: `translucent_crystal`
 *   prism facets, `iridescent_scale` structural ribs, and `emissive_rune` refraction veins and
 *   compound eyes.
 * - Articulated oral cavity and serrated crystal-edged mandibles via `oralSculpt` (`oral: mouth.meta`).
 * - Three pairs of articulated hexapod beetle legs (`leg_FL`, `leg_FR`, `leg_mid_L`, `leg_mid_R`,
 *   `leg_BL`, `leg_BR` upper -> lower) grounded strictly flush at `y = 0` on both LOD0 and LOD1,
 *   wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'heavy'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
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
      lashHex: '#221b18',
      eyelidHex: "#3b322e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#78f5e0",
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
        -0.144,
        0,
        0.126
      ],
      "max": [
        -0.09,
        0.054,
        0.216
      ]
    },
    "center": [
      -0.117,
      0.027,
      0.171
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.018,
    "pupilShape": "Compound",
    "irisHex": "#38bdf8",
    "eyelidHex": "#334155",
    "nocturnal": true,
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
        0.108,
        0,
        0.126
      ],
      "max": [
        0.162,
        0.054,
        0.216
      ]
    },
    "center": [
      0.135,
      0.027,
      0.171
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.018,
    "pupilShape": "Compound",
    "irisHex": "#38bdf8",
    "eyelidHex": "#334155",
    "nocturnal": true,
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


export const ASSET_ID = 'c9_dws_mon_mirror_prism_beetle';
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
export const VOXEL_SIZE = 0.018;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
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
  nightGlow: 0.62,
  moodTint: Object.freeze([0.22, 0.85, 0.98]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.144, 0, 0.126], max: [-0.09, 0.054, 0.216] }, center: [-0.117, 0.027, 0.171], facing: [-1, 0, 0], voxelSize: 0.018, pupilShape: 'Compound', irisHex: '#38bdf8', eyelidHex: '#334155', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.108, 0, 0.126], max: [0.162, 0.054, 0.216] }, center: [0.135, 0.027, 0.171], facing: [1, 0, 0], voxelSize: 0.018, pupilShape: 'Compound', irisHex: '#38bdf8', eyelidHex: '#334155', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  intelligenceTier: 'Instinct',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'crustacean_arachnid',
  strideHz: 1.18,
  sway: 0.036,
  lateral: 0.032,
  counter: 0.042,
  tailLag: 0.38,
  crestLag: 0.24,
  breathHz: 0.36,
  breath: 0.006,
  curiosity: 0.12,
  idle: 'guard',
  windup: 0.44,
  strike: 0.19,
  recovery: 0.52,
  availableActions: AVAILABLE_ACTIONS,
});

// Grounded in MPAL_PRISM_BEETLE (never 0)
const PAL = Object.freeze({
  chitinAbyss: 0x241d38,
  chitinDeep: 0x362c54,
  chitinMid: 0x4b3d73,
  chitinViolet: 0x625094,
  steelDeep: 0x3d5c6e,
  steelMid: 0x527d94,
  steelBright: 0x739eb8,
  prismAmethyst: 0x8f7ae6,
  prismCyan: 0x54e8dc,
  prismLilac: 0xc49eff,
  prismWhite: 0xf0ffff,
  throat: 0x1e132c,
  palate: 0x3e2554,
  gum: 0x57346e,
  tongue: 0x6f438c,
  fangEdge: 0xd8f6ff,
  clawTip: 0x1b162b,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeChitin(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (y <= 11) return n > 0.5 ? PAL.chitinDeep : PAL.chitinAbyss;
  if (n > 0.78) return PAL.chitinViolet;
  if (n > 0.44) return PAL.chitinMid;
  if (n > 0.16) return PAL.chitinDeep;
  return PAL.chitinAbyss;
}

function shadeIridescentRib(x, y, z) {
  const n = hash3(x, y >> 1, z);
  if (n > 0.7) return PAL.steelBright;
  if (n > 0.35) return PAL.steelMid;
  return PAL.steelDeep;
}

function shadePrismFacet(x, y, z, facetIdx = 0) {
  const band = (Math.abs(facetIdx) + Math.floor((x + y + z) * 0.18)) & 3;
  if (band === 0) return PAL.prismCyan;
  if (band === 1) return PAL.prismAmethyst;
  if (band === 2) return PAL.prismLilac;
  return PAL.prismWhite;
}

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.22], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.18, 0.22], ry: [-0.2, 0.2], rz: [-0.14, 0.14] }),
  elytron_L: jointLimits('elytron_L', false, { rx: [-0.12, 0.45], ry: [-0.36, 0.08], rz: [-0.08, 0.42] }),
  elytron_R: jointLimits('elytron_R', false, { rx: [-0.12, 0.45], ry: [-0.08, 0.36], rz: [-0.42, 0.08] }),
  head: jointLimits('head', false, { rx: [-0.32, 0.36], ry: [-0.38, 0.38], rz: [-0.2, 0.2] }),
  jaw: jointLimits('jaw', false, { rx: [-0.06, 0.58], ry: [-0.08, 0.08], rz: [-0.06, 0.06] }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.48, 0.48], ry: [-0.42, 0.42], rz: [-0.35, 0.42] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.48, 0.48], ry: [-0.42, 0.42], rz: [-0.42, 0.35] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_L2_upper: jointLimits('leg_L2_upper', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.35, 0.42] }),
  leg_L2_lower: jointLimits('leg_L2_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_R2_upper: jointLimits('leg_R2_upper', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.42, 0.35] }),
  leg_R2_lower: jointLimits('leg_R2_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.48, 0.48], ry: [-0.42, 0.42], rz: [-0.35, 0.42] }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.48, 0.48], ry: [-0.42, 0.42], rz: [-0.42, 0.35] }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
});

// 4 corner hexapod support contacts (FL/FR/BL/BR) matching arachnid preset; mid pair also grounded at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE, -16 * VOXEL_SIZE, 5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']),
      at: Object.freeze([4 * VOXEL_SIZE, -16 * VOXEL_SIZE, 5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE, -17 * VOXEL_SIZE, -6 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower']),
      at: Object.freeze([4 * VOXEL_SIZE, -17 * VOXEL_SIZE, -6 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Continuous axial body profile [z, centreY, rx, ry] from rear abdomen (-34) to mandible tip (+34)
const BEETLE_PROFILE = axialProfile([
  [-34, 15.0, 4.2, 3.0],
  [-28, 17.5, 11.8, 7.6],
  [-18, 18.8, 16.4, 9.6],
  [-10, 18.4, 16.8, 9.5],
  [0, 18.0, 15.8, 9.0],
  [10, 17.2, 13.6, 8.0],
  [16, 15.8, 10.6, 6.8],
  [23, 14.4, 8.4, 5.4],
  [30, 13.2, 5.8, 3.8],
  [34, 12.6, 3.0, 2.2],
]);

// Material-aware bone sculptor complementing AnatomyLoft.sculptor for Skill 13 special channels
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const rod = (nodes, color, mat = 1) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, material: mat, stepsPerSeg: 44 }
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) {
                point(x, y, z, res[0], res[1]);
              } else {
                point(x, y, z, res, 1);
              }
            }
          }
        }
      };
      draw({ point, rod, loft, g, lo });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function stampPrismSpire(point, x0, y0, z0, dx, dy, dz, length, baseRadius, facetSeed = 0) {
  for (let i = 0; i <= length; i++) {
    const t = i / Math.max(1, length);
    const cx = x0 + dx * i;
    const cy = y0 + dy * i;
    const cz = z0 + dz * i;
    const r = Math.max(0.7, baseRadius * (1 - t * 0.84));
    const ri = Math.ceil(r);
    for (let ox = -ri; ox <= ri; ox++) {
      for (let oy = -ri; oy <= ri; oy++) {
        for (let oz = -ri; oz <= ri; oz++) {
          const d = Math.abs(ox) + Math.abs(oy) + Math.abs(oz);
          if (d <= r * 1.38) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            const isCore = d <= r * 0.45 && t > 0.25;
            const col = t > 0.78 ? PAL.prismWhite : shadePrismFacet(px, py, pz, facetSeed);
            point(px, py, pz, col, isCore ? 'emissive_rune' : 'translucent_crystal');
          }
        }
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(BEETLE_PROFILE, {
    hinge: [0, 12, 22],
    lip: (z) => 12.6 - Math.max(0, (z - 22) * 0.08),
    tip: 33,
    baleen: false,
    skin: (x, y, z) => shadeChitin(x, y, z),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: mouth.meta,
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return rigHandle.bone(name, parent, pivot);
      return rigHandle.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => {
          const cleanMat = mat === 'iridescent_scale'
            ? 'glaze'
            : mat === 'translucent_crystal'
              ? 'glass'
              : (typeof mat === 'string' && mat.length > 0 ? mat : 'scale');
          return origSet(x, y, z, col, cleanMat);
        };
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partMat = createMaterialPart(semRig);

  const plugTail = loftSocketPlug(BEETLE_PROFILE, -12, 1, 0.24, 2);
  const plugHead = loftSocketPlug(BEETLE_PROFILE, 14, -1, 0.34, 2);

  // 1. TORSO: Armored pronotum shield + ventral chitin sternum + iridescent pronotal ridge + crystal crest
  partMat('torso', 'root', [0, 15, 0], [-19, 8, -16], [19, 32, 16], ({ point, loft }) => {
    loft(BEETLE_PROFILE, -12, 14, (x, y, z, v, u) => {
      // Dorsal pronotum shield (upper front half) gets iridescent metallic-steel carapace
      if (v > 0.42) {
        const isRidge = Math.abs(x) <= 2 || Math.abs(Math.abs(x) - 8) <= 1;
        if (isRidge && z >= -4 && z <= 12) {
          return [Math.abs(x) <= 1 ? PAL.prismCyan : shadeIridescentRib(x, y, z), Math.abs(x) <= 1 ? 'emissive_rune' : 'iridescent_scale'];
        }
        return [shadeIridescentRib(x, y, z), 'iridescent_scale'];
      }
      // Lateral carapace flare seams
      if (Math.abs(u) > 0.78 && v > -0.15) {
        return [PAL.chitinViolet, 'iridescent_scale'];
      }
      return shadeChitin(x, y, z);
    }, { capStart: true, capEnd: true });

    // Rounded rear cap dome behind torso minZ so articulated seam never shows a flat chop
    for (const [z, rx, ry] of [[-13, 7, 5], [-14, 5, 3], [-15, 2, 2]]) {
      for (let y = 15 - ry; y <= 15 + ry; y++) {
        for (let x = -rx; x <= rx; x++) {
          const nx = x / (rx + 0.35);
          const ny = (y - 15) / (ry + 0.35);
          if (nx * nx + ny * ny <= 1.0) {
            const res = shadeChitin(x, y, z);
            if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
            else if (res != null) point(x, y, z, res);
          }
        }
      }
    }

    // Twin faceted shoulder crystal horns framing the pronotum collar
    for (const s of [-1, 1]) {
      stampPrismSpire(point, s * 10, 24, 6, s * 0.45, 0.72, 0.32, 7, 2.2, s > 0 ? 1 : 2);
      stampPrismSpire(point, s * 13, 21, -2, s * 0.65, 0.58, -0.15, 6, 1.8, s > 0 ? 3 : 0);
    }
  });

  // 2. TAIL_0: Armored rear beetle abdomen beneath the twin mirror-prism elytra + rear crystal tail-fins
  partMat('tail_0', 'torso', [0, 14, -12], [-18, 8, -36], [18, 30, -8], ({ point, loft }) => {
    plugTail.draw(loft, (x, y, z) => shadeChitin(x, y, z));
    loft(BEETLE_PROFILE, -34, -12, (x, y, z, v) => {
      if (v > 0.55) {
        const facet = Math.floor((z + 34) / 6) + Math.floor((x + 16) / 6);
        if (Math.abs(x) <= 1 && z % 5 === 0) return [PAL.prismCyan, 'emissive_rune'];
        return [shadePrismFacet(x, y, z, facet), 'translucent_crystal'];
      }
      if (v > 0.1) return [shadeIridescentRib(x, y, z), 'iridescent_scale'];
      return shadeChitin(x, y, z);
    });
    // Rear prismatic stabilizer shards
    stampPrismSpire(point, 0, 19, -32, 0, 0.55, -0.82, 6, 1.9, 0);
    for (const s of [-1, 1]) {
      stampPrismSpire(point, s * 7, 18, -30, s * 0.45, 0.42, -0.75, 5, 1.6, s > 0 ? 1 : 2);
    }
  });

  // 3 & 4. ELYTRON_L & ELYTRON_R: Twelve-faceted mirror-prism quartz wing-cases (6 facets per side)
  // Vaulted smoothly above the abdomen profile with glowing refraction seams & iridescent rim framing.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -20 : 0;
    const hiX = s < 0 ? 0 : 20;
    partMat(`elytron_${side}`, 'torso', [s * 4, 24, 4], [loX, 15, -33], [hiX, 36, 7], ({ point }) => {
      // Embedded hinge socket anchored into torso so bite/roar poses never expose a seam gap
      for (let z = 0; z <= 6; z++) {
        for (let y = 17; y <= 25; y++) {
          for (let ax = 1; ax <= 7; ax++) {
            point(s * ax, y, z, shadeChitin(s * ax, y, z));
          }
        }
      }
      for (let z = -31; z <= 5; z++) {
        const [cy, rx, ry] = BEETLE_PROFILE(Math.max(-34, Math.min(34, z)));
        const zBand = Math.floor((z + 31) / 6); // 6 longitudinal facet bands
        const maxAx = Math.min(18, Math.round(rx + 1.8));
        for (let ax = 1; ax <= maxAx; ax++) {
          const u = ax / Math.max(1, maxAx);
          if (u > 1.02) continue;
          // Faceted polygonal roof height (quantized slope planes create crisp 12-facet mirror planes)
          const radialBand = u < 0.48 ? 0 : 1;
          const facetIdx = zBand * 2 + radialBand;
          const smoothDome = Math.sqrt(Math.max(0, 1 - u * u * 0.92));
          const facetQuant = Math.round(smoothDome * 4) / 4;
          const roofY = Math.round(cy + ry * (0.48 + 0.68 * facetQuant) + 2.2);
          const x = s * ax;

          // Determine if on a facet bevel ridge or outer rim
          const onSuture = ax <= 1;
          const onFacetSeam = (z + 31) % 6 === 0 || Math.abs(u - 0.48) < 0.08;
          const onOuterRim = ax >= maxAx - 1 || z <= -30 || z >= 4;

          for (let dy = 0; dy <= 2; dy++) {
            const y = roofY - dy;
            if (dy === 2) {
              // Inner iridescent mirror backing reflects light through the translucent crystal top
              point(x, y, z, shadeIridescentRib(x, y, z), 'iridescent_scale');
            } else if (onOuterRim) {
              point(x, y, z, PAL.steelBright, 'iridescent_scale');
            } else if (onSuture || onFacetSeam) {
              point(x, y, z, dy === 0 ? PAL.prismCyan : PAL.prismLilac, 'emissive_rune');
            } else {
              const col = dy === 0 && (x + z) % 7 === 0 ? PAL.prismWhite : shadePrismFacet(x, y, z, facetIdx);
              point(x, y, z, col, 'translucent_crystal');
            }
          }
        }
      }
      // Two raised crystalline prism-creasts along each elytron ridge
      stampPrismSpire(point, s * 8, 29, -8, s * 0.25, 0.85, -0.35, 6, 2.0, s > 0 ? 0 : 2);
      stampPrismSpire(point, s * 10, 27, -20, s * 0.3, 0.78, -0.45, 5, 1.8, s > 0 ? 1 : 3);
    });
  }

  // 5. HEAD: Armored cephalon with oralSculpt upper cavity, bifurcated mirror-prism horn, glowing eyes & antennae
  partMat('head', 'torso', [0, 15, 14], [-14, 10, 8], [14, 38, 43], ({ point, rod, loft }) => {
    const isOral = (c) => c === mouth.meta.throat || c === PAL.palate || c === PAL.gum || c === PAL.tongue;
    plugHead.draw(loft, (x, y, z) => shadeChitin(x, y, z));

    loft(BEETLE_PROFILE, 14, 33, (x, y, z, v, u, depth) => {
      if (z >= 29 && z <= 30 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 16 : ax === 1 ? 14 : 13;
        if (y < yRoof) return null;
        if (y === yRoof && ax === 0) return PAL.palate;
        return shadeChitin(x, y, z);
      }
      if (z >= 21) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (isOral(oral)) return shadeChitin(x, y, z);
      }
      if (v > 0.35) return [shadeIridescentRib(x, y, z), 'iridescent_scale'];
      return shadeChitin(x, y, z);
    });
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 16 : ax === 1 ? 14 : 13;
        if (ax === 0) {
          point(0, yRoof, z, PAL.palate);
          point(0, yRoof + 1, z, shadeChitin(0, yRoof + 1, z));
        } else {
          for (let y = yRoof; y <= 16; y++) point(x, y, z, shadeChitin(x, y, z));
        }
      }
    }
    for (let z = 31; z <= 33; z++) {
      point(0, 16, z, shadeChitin(0, 16, z));
    }

    mouth.dentition({ point }, true);
    // Interior-only sealed dark throat bulkhead at z = 22
    for (let y = 10; y <= 14; y++) {
      for (let x = -2; x <= 2; x++) point(x, y, 22, mouth.meta.throat);
    }

    // Bifurcated rhinoceros-beetle mirror-prism horn sweeping up and forward (translucent crystal + glowing core)
    rod(
      [
        [0, 19, 21, 3.4],
        [0, 23, 27, 2.8],
        [0, 28, 33, 2.2],
        [0, 32, 36, 1.6],
      ],
      PAL.prismAmethyst,
      'translucent_crystal'
    );
    // Glowing prismatic core vein inside the central horn
    rod(
      [
        [0, 20, 23, 1.1],
        [0, 25, 29, 1.0],
        [0, 30, 34, 0.8],
      ],
      PAL.prismCyan,
      'emissive_rune'
    );
    // Twin forked crystal prongs at horn crown
    for (const s of [-1, 1]) {
      stampPrismSpire(point, s * 1.5, 31, 35, s * 0.42, 0.75, 0.52, 7, 1.6, s > 0 ? 0 : 1);
    }

    // Option B faceted glowing compound eyes (eye_cornea + eyelid_skin hood) + antennae
    for (const s of [-1, 1]) {
      for (let ey = 15; ey <= 19; ey++) {
        for (let ez = 21; ez <= 25; ez++) {
          for (let ex = 6; ex <= 8; ex++) {
            point(s * ex, ey, ez, 0);
          }
        }
      }
      for (let ey = 15; ey <= 17; ey++) {
        for (let ez = 21; ez <= 25; ez++) {
          point(s * 5, ey, ez, 0x0f172a);
          const isGlint = ey === 17 && ez >= 22 && ez <= 24;
          const col = isGlint ? PAL.prismWhite : PAL.prismCyan;
          point(s * 6, ey, ez, col, 'eye_cornea');
          point(s * 7, ey, ez, col, 'eye_cornea');
          point(s * 8, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 21; ez <= 25; ez++) {
        for (let ex = 6; ex <= 8; ex++) {
          point(s * ex, 18, ez, 0x334155, 'eyelid_skin');
          point(s * ex, 19, ez, 0x334155, 'eyelid_skin');
        }
      }
      rod(
        [
          [s * 6, 15, 26, 0.9],
          [s * 10, 17, 30, 0.8],
          [s * 12, 20, 34, 1.1],
        ],
        PAL.steelBright,
        'iridescent_scale'
      );
      point(s * 12, 21, 34, PAL.prismLilac, 'emissive_rune');
    }
  });

  // 6. JAW: Independent articulated lower mandibles carved by oralSculpt + twin serrated crystal pincers
  part('jaw', 'head', [0, 12, 22], [-12, 7, 20], [12, 16, 40], ({ point, rod, loft }) => {
    const isOral = (c) => c === mouth.meta.throat || c === PAL.palate || c === PAL.gum || c === PAL.tongue;
    loft(BEETLE_PROFILE, 21, 33, (x, y, z, v, u, depth) => {
      if (z >= 29 && z <= 30 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = ax === 0 ? 10 : ax === 1 ? 11 : 13;
        if (y > troughY) return null;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeChitin(x, y, z) : c;
    });
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const troughY = ax === 0 ? 10 : ax === 1 ? 11 : 13;
        point(x, 9, z, shadeChitin(x, 9, z));
        if (ax === 0) {
          point(0, troughY, z, PAL.tongue);
        } else {
          for (let y = 10; y <= troughY; y++) point(x, y, z, shadeChitin(x, y, z));
        }
      }
    }
    for (let z = 31; z <= 33; z++) {
      point(0, 10, z, shadeChitin(0, 10, z));
    }
    for (let x = -2; x <= 2; x++) {
      point(x, 9, 22, shadeChitin(x, 9, 22));
    }
    mouth.dentition({ point }, false);

    // Twin inward-curving crystal-edged beetle mandibles
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 5, 11.5, 28, 1.8],
          [s * 7.5, 11.8, 33, 1.5],
          [s * 5, 12.2, 37, 1.1],
          [s * 2.5, 12.4, 39, 0.8],
        ],
        PAL.fangEdge
      );
      // Inner mandible serration teeth
      point(s * 5, 12, 34, PAL.prismWhite);
      point(s * 4, 12, 36, PAL.prismWhite);
    }
  });

  // 7. SIX ARTICULATED HEXAPOD BEETLE LEGS (FL/FR, mid_L/mid_R, BL/BR)
  // Every lower tarsal footpad rests strictly flush at y = 0..2 (3-wide, 2-tall solid base)
  // so both LOD0 (step=1) and LOD1 (step=2) lock bounds.min.y === 0.
  const legSpecs = [
    { prefix: 'leg_L1', s: -1, hipX: -13, hipY: 13, hipZ: 10, kneeX: -22, kneeY: 16, kneeZ: 16, footX: -26, footZ: 21 },
    { prefix: 'leg_R1', s: 1, hipX: 13, hipY: 13, hipZ: 10, kneeX: 22, kneeY: 16, kneeZ: 16, footX: 26, footZ: 21 },
    { prefix: 'leg_L2', s: -1, hipX: -16, hipY: 13, hipZ: -2, kneeX: -26, kneeY: 17, kneeZ: -3, footX: -31, footZ: -4 },
    { prefix: 'leg_R2', s: 1, hipX: 16, hipY: 13, hipZ: -2, kneeX: 26, kneeY: 17, kneeZ: -3, footX: 31, footZ: -4 },
    { prefix: 'leg_L3', s: -1, hipX: -14, hipY: 13, hipZ: -15, kneeX: -24, kneeY: 17, kneeZ: -22, footX: -28, footZ: -28 },
    { prefix: 'leg_R3', s: 1, hipX: 14, hipY: 13, hipZ: -15, kneeX: 24, kneeY: 17, kneeZ: -22, footX: 28, footZ: -28 },
  ];

  for (const { prefix, s, hipX, hipY, hipZ, kneeX, kneeY, kneeZ, footX, footZ } of legSpecs) {
    const uLo = [Math.min(hipX, kneeX) - 4, Math.min(hipY, kneeY) - 4, Math.min(hipZ, kneeZ) - 4];
    const uHi = [Math.max(hipX, kneeX) + 4, Math.max(hipY, kneeY) + 5, Math.max(hipZ, kneeZ) + 4];
    part(`${prefix}_upper`, 'torso', [hipX, hipY, hipZ], uLo, uHi, ({ point, rod }) => {
      rod(
        [
          [hipX, hipY, hipZ, 2.6],
          [Math.round((hipX + kneeX) * 0.5), kneeY, Math.round((hipZ + kneeZ) * 0.5), 2.3],
          [kneeX, kneeY, kneeZ, 2.4],
        ],
        shadeChitin
      );
      // Armored crystal knee spur
      fillBox(point, kneeX - 1, kneeY + 1, kneeZ - 1, kneeX + 1, kneeY + 3, kneeZ + 1, PAL.prismLilac);
    });

    const lLo = [Math.min(kneeX, footX) - 4, 0, Math.min(kneeZ, footZ) - 4];
    const lHi = [Math.max(kneeX, footX) + 4, kneeY + 4, Math.max(kneeZ, footZ) + 4];
    part(`${prefix}_lower`, `${prefix}_upper`, [kneeX, kneeY, kneeZ], lLo, lHi, ({ point, rod }) => {
      rod(
        [
          [kneeX, kneeY, kneeZ, 2.2],
          [Math.round((kneeX + footX) * 0.5), Math.round(kneeY * 0.55), Math.round((kneeZ + footZ) * 0.5), 1.9],
          [footX, 2, footZ, 1.6],
        ],
        shadeChitin
      );
      // Tibial crystal spines along outer shank
      point(Math.round((kneeX + footX) * 0.5) + s * 2, Math.round(kneeY * 0.6), Math.round((kneeZ + footZ) * 0.5), PAL.prismCyan);
      // Grounded tarsal footpad sitting flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, footX - 2, 0, footZ - 2, footX + 2, 2, footZ + 2, (x, y, z) => {
        if (Math.abs(x - footX) === 2 && Math.abs(z - footZ) === 2) return null;
        return y === 0 ? PAL.clawTip : PAL.steelMid;
      });
    });
  }

  const handle = rigHandle.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    baseAnimate(timeSec, action, dtSec);
    const j = handle.joints;
    const key = typeof action === 'string' ? action : 'idle';
    const isMoving = key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep' || key === 'attack_charge';
    const isSleep = key === 'sleep' || key === 'death';
    if (!isSleep) {
      if (j.torso) {
        if (j.torso.position && j.torso.pivotLocal) {
          j.torso.position.y = j.torso.pivotLocal.y + (isMoving ? Math.max(0, Math.sin(timeSec * (key === 'run' ? 9.0 : 5.5)) * 0.01) : 0);
        }
        j.torso.rotation.x = 0;
        j.torso.rotation.z = Math.max(-0.02, Math.min(0.02, j.torso.rotation.z));
      }
      const hexLegs = [
        ['L1', -1, -1, 0], ['R1', 1, -1, Math.PI],
        ['L2', -1, 0, Math.PI], ['R2', 1, 0, 0],
        ['L3', -1, 1, 0], ['R3', 1, 1, Math.PI],
      ];
      if (isMoving) {
        const isFast = key === 'run' || key === 'attack_charge';
        const spd = isFast ? 9.0 : key === 'prowl' ? 4.0 : 5.5;
        for (const [tag, xSign, zSign, phOff] of hexLegs) {
          const ph = timeSec * spd + phOff;
          const sw = Math.max(0, Math.sin(ph));
          const swp = Math.cos(ph);
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          if (up) { up.rotation.x = zSign * (isFast ? 0.22 : 0.14) * sw; up.rotation.y = xSign * (isFast ? 0.20 : 0.14) * swp; up.rotation.z = xSign * (isFast ? 0.16 : 0.11) * sw; }
          if (lo) { lo.rotation.x = (isFast ? 0.34 : 0.22) * sw; lo.rotation.y = 0; lo.rotation.z = -xSign * (isFast ? 0.08 : 0.05) * sw; }
        }
      } else {
        for (const [tag] of hexLegs) {
          for (const k of [`leg_${tag}_upper`, `leg_${tag}_lower`]) {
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '镜晶多棱甲虫',
  nameEn: 'Mirror-Prism Faceted Carapace Beetle',
  lore: '栖息于六十层折光晶洞的六足重甲虫，背负十二面镜质石英鞘翅，能将火把与法术射线偏转散射。',
  category: 'monster',
  domain: 'labyrinth_structures',
  rigCategory: 'hexapod_carapace',
  sizeTier: 'large_beast',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['labyrinth_structures', 'c9_secret_monster', 'prism_beetle', 'ray_deflect']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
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
