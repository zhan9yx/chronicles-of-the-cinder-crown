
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
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_prism_beetle.js
 * S5_PHASE2 Wave P2F30 Seat neon04:
 * `c6_mhe_prism_beetle` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 晶壳甲虫 / Prism-Shell Goliath Beetle.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier armored rhinoceros/goliath scarab beetle lofted continuously
 *   (`axialProfile` + `sculptor` + `loftSocketPlug`) from a domed indigo chitin abdomen
 *   (`abdomen`) through a broad crested pronotum (`thorax`) to a heavy armored head (`head`).
 * - Articulated split prism elytra wing-cases (`elytron_L`, `elytron_R`) inlaid with
 *   refractive cyan, violet, and magenta crystal facets that flare open during heat-venting
 *   special/roar clips, exposing the glowing dorsal abdominal plates.
 * - Upward-sweeping forked crystalline rhino horn (`horn`), twin fanned lamellate antennae
 *   (`antenna_L`, `antenna_R`), faceted golden compound eyes, and heavy articulated mandibles
 *   (`jaw` via `oralSculpt`, `oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`)
 *   with a sealed cranial throat wall.
 * - Six barbed multi-segment beetle legs (`leg_{L,R}{1..3}_upper -> lower`) strictly flush
 *   at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`),
 *   `motionFit` (`preset: 'heavy'`), and alternating tripod insect gait kinematics.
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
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
      lashHex: "#221b18",
      eyelidHex: "#2e2624",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.45,
      eyeGlowHex: "#e8be3c",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [-0.234, 0.026, 0.208],
      "max": [-0.208, 0.104, 0.26]
    },
    "center": [-0.221, 0.065, 0.234],
    "facing": [-1, 0, 0],
    "voxelSize": 0.026,
    "pupilShape": "Compound",
    "irisHex": "#f2b824",
    "eyelidHex": "#2a2438",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [0.234, 0.026, 0.208],
      "max": [0.26, 0.104, 0.26]
    },
    "center": [0.247, 0.065, 0.234],
    "facing": [1, 0, 0],
    "voxelSize": 0.026,
    "pupilShape": "Compound",
    "irisHex": "#f2b824",
    "eyelidHex": "#2a2438",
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


export const ASSET_ID = 'c6_mhe_prism_beetle';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE_M = 0.026; // 2.6cm per voxel (~1.15m tall horn crown, ~1.5m wide, ~1.85m long)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ============================================================================
 * 1. Prism-Shell Goliath Beetle Palette (Metallic Indigo Chitin & Iridescent Quartz)
 * ========================================================================== */

const PAL = Object.freeze({
  chitinDeep: paint('glaze', 0x1b2442),
  chitinIndigo: paint('glaze', 0x2a3b6e),
  chitinCobalt: paint('glaze', 0x3b5998),
  chitinDark: paint('ashlar', 0x121728),
  bellyPlate: paint('ashlar', 0x262e47),
  underCore: paint('ashlar', 0x1a2036),
  prismCyan: paint('glaze', 0x38bdf8),
  prismAqua: paint('glaze', 0x67e8f9),
  prismViolet: paint('glaze', 0xa855f7),
  prismMagenta: paint('glaze', 0xe879f9),
  prismWhite: paint('glaze', 0xe0f2fe),
  legDark: paint('ashlar', 0x1b2238),
  legCobalt: paint('glaze', 0x2e4378),
  legSpine: paint('glaze', 0x67e8f9),
  clawTip: paint('ashlar', 0x0f1320),
  antennaTip: paint('glaze', 0x818cf8),
  eyeGold: paint('glaze', 0xfbbf24),
  eyeCore: 0x161214,
  eyeGlint: 0xfef9c3,
  throat: 0x351d29,
  palate: 0x6d3448,
  gum: 0x2e2420,
  tongue: 0xb05d74,
  mandibleTip: 0xcbd5e1,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Heavy Hexapod Contact Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: 0.15,
  nightGlow: 0.35,
  moodTint: 'amber_chitin',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.234, 0, 0.13]),
      max: Object.freeze([-0.156, 0.156, 0.234]),
    }),
    center: Object.freeze([-0.208, 0.065, 0.182]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.026,
    pupilShape: 'Compound',
    irisHex: 0xf2b824,
    eyelidHex: 0x2a2438,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.182, 0, 0.13]),
      max: Object.freeze([0.26, 0.156, 0.234]),
    }),
    center: Object.freeze([0.234, 0.065, 0.182]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.026,
    pupilShape: 'Compound',
    irisHex: 0xf2b824,
    eyelidHex: 0x2a2438,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const BEETLE_MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.044,
  lateral: 0.032,
  counter: 0.04,
  tailLag: 0.2,
  crestLag: 0.24,
  breathHz: 0.48,
  breath: 0.008,
  curiosity: 0.22,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.36,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
});
export const MOTION_PROFILE = BEETLE_MOTION_PROFILE;

export const BEETLE_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'attack_bite',
  'roar',
  'graze',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const BEETLE_JOINT_LIMITS = Object.freeze({
  thorax: jointLimits('thorax', false, { rx: [-0.22, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.46, 0.44], ry: [-0.36, 0.36], rz: [-0.18, 0.18] }),
  horn: jointLimits('horn', false, { rx: [-0.18, 0.18], ry: [-0.1, 0.1], rz: [-0.08, 0.08] }),
  elytron_L: jointLimits('elytron_L', false, { rx: [-0.42, 0.22], ry: [-0.65, 0.12], rz: [-0.15, 0.72] }),
  elytron_R: jointLimits('elytron_R', false, { rx: [-0.42, 0.22], ry: [-0.12, 0.65], rz: [-0.72, 0.15] }),
});

// Heavy armored prism-shell beetle axial profile [z, centreY, rx, ry] from abdomen (-26) to mandibles (+36)
const BEETLE_SECTIONS = axialProfile([
  [-26, 17.5, 6.4, 5.2],
  [-20, 20.5, 13.8, 9.6],
  [-10, 22.0, 16.4, 11.2],
  [0, 21.8, 15.6, 10.8],
  [6, 21.0, 14.8, 10.2],
  [14, 21.2, 13.6, 9.8],
  [20, 21.4, 10.6, 9.4],
  [25, 21.4, 9.6, 9.4],
  [32, 21.2, 8.2, 8.2],
  [38, 20.8, 4.8, 4.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const BEETLE_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE_M, -17 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']),
      at: Object.freeze([4 * VOXEL_SIZE_M, -17 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE_M, -17 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower']),
      at: Object.freeze([4 * VOXEL_SIZE_M, -17 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.36]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Metallic Indigo Chitin & Iridescent Crystal Shading
 * ========================================================================== */

function shadePrismColor(x, y, z) {
  const band = Math.abs(x * 3 + y * 5 + z * 2) % 12;
  if (band <= 2) return PAL.prismCyan;
  if (band <= 4) return PAL.prismAqua;
  if (band <= 7) return PAL.prismViolet;
  if (band <= 9) return PAL.prismMagenta;
  return PAL.prismWhite;
}

function shadeBeetleBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.5) return PAL.underCore;
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Dark segmented ventral sternite underbelly
  if (v < -0.32) {
    return (z & 2) === 0 ? PAL.bellyPlate : PAL.chitinDark;
  }
  // Central elytra seam line along abdomen
  if (z <= 4 && v > 0.55 && ax <= 1) return PAL.chitinDark;
  // Iridescent prism crystal flecks inlaid along upper dorsal ridges
  if (v > 0.38 && n > 0.78) {
    return shadePrismColor(x, y, z);
  }
  if (v > 0.42) return n > 0.45 ? PAL.chitinCobalt : PAL.chitinIndigo;
  return n > 0.4 ? PAL.chitinIndigo : PAL.chitinDeep;
}

function shadeBeetleHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  if (z >= 32 && ax <= 2) return PAL.chitinDark;
  if (y >= 22 && n > 0.74) return shadePrismColor(x, y, z);
  return n > 0.45 ? PAL.chitinCobalt : PAL.chitinDeep;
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

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 19, 20];
  const mouth = oralSculpt(BEETLE_SECTIONS, {
    hinge: jawHinge,
    lip: () => 20,
    tip: 38,
    baleen: false,
    skin: shadeBeetleHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'arachnid', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: BEETLE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? BEETLE_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? BEETLE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? BEETLE_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if ((n.name === 'pelvis' || n.name === 'main' || n.name === 'abdomen' || n.name === 'thorax') && clip === 'idle' && n.pivotLocal) {
        const dy = n.position.y - n.pivotLocal.y;
        if (Math.abs(dy) > 0.002) n.position.y = n.pivotLocal.y + Math.sign(dy) * 0.002;
      }
      const isMove = clip === 'walk' || clip === 'run';
      const isFlare = clip === 'special' || clip === 'roar' || clip === 'attack_charge';
      const isHornToss = clip === 'attack' || clip === 'attack_charge' || clip === 'attack_bite';

      // Alternating hexapod tripod gait across all 6 barbed beetle legs
      if (n.name.startsWith('leg_')) {
        const isLeft = n.name.includes('_L');
        const idx = Number(n.name.charAt(5) || 1);
        const s = isLeft ? -1 : 1;
        const speed = clip === 'run' ? 11.0 : 7.2;
        const tripodOffset = ((idx + (isLeft ? 0 : 1)) % 2) * Math.PI;
        const phase = t * speed + tripodOffset;
        if (isMove) {
          if (n.name.endsWith('_upper')) {
            n.rotation.y += 0.18 * Math.sin(phase);
            n.rotation.z += s * (0.14 * Math.max(0, Math.cos(phase)));
          } else if (n.name.endsWith('_lower')) {
            n.rotation.z += s * (-0.16 * Math.max(0, Math.cos(phase)));
          }
        }
      }

      // Split prism elytra wing-case flare & heat-venting buzz
      if (n.name === 'elytron_L' || n.name === 'elytron_R') {
        const s = n.name === 'elytron_L' ? -1 : 1;
        const buzz = isFlare ? 0.08 * Math.sin(t * 24.0) : 0.02 * Math.sin(t * 2.2);
        n.rotation.z = s * (isFlare ? -0.52 + buzz : -0.04 + buzz);
        n.rotation.y = s * (isFlare ? 0.36 : 0.02);
        n.rotation.x = isFlare ? -0.24 : 0;
      }

      // Horn uppercut thrust on attack / charge
      if (n.name === 'head' && isHornToss) {
        n.rotation.x += -0.32 * Math.sin(t * 7.5);
      }

      // Sweeping antennae sensing
      if (n.name === 'antenna_L' || n.name === 'antenna_R') {
        const s = n.name === 'antenna_L' ? -1 : 1;
        n.rotation.y = s * (0.12 * Math.sin(t * 3.4 + s));
        n.rotation.x = 0.08 * Math.cos(t * 2.8);
      }
    },
  });
  _semWrapRigBones(rigHandle, (b) => 'scale', [[0x1b2442, 'scale'], [0x2a3b6e, 'scale'], [0x3b5998, 'scale'], [0x121728, 'scale'], [0x262e47, 'scale'], [0x1a2036, 'scale'], [0x1b2238, 'scale'], [0x2e4378, 'scale'], [0x0f1320, 'scale'], [0x818cf8, 'scale'], [0x38bdf8, 'glass'], [0x67e8f9, 'glass'], [0xa855f7, 'glass'], [0xe879f9, 'glass'], [0xe0f2fe, 'glass'], [0xcbd5e1, 'plaster'], [0x351d29, 'skin_living'], [0x6d3448, 'skin_living'], [0x2e2420, 'skin_living'], [0xb05d74, 'skin_living']], null);


function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, fn) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, fn);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (mat === 'eye_cornea' || mat === 'eyelid_skin') {
          g.clear(x - a, y - b, z - c);
          g.set(x - a, y - b, z - c, 0x161414, 1);
        }
        g.set(x - a, y - b, z - c, color, mat);
      };
      // Same rasterization as AnatomyLoft.sculptor, so the head keeps its canonical silhouette and shading.
      const rod = (nodes, color) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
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
      fn({ point, loft, rod });
    });
  };
}

  const part = sculptorWithEyeMat(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Domed Prism-Inlaid Abdomen (`abdomen`) & Crested Pronotum (`thorax`)
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'abdomen', parent: 'root', from: -26, to: 5, pivot: -10, bend: 0.22 },
    { name: 'thorax', parent: 'abdomen', from: 5, to: 21, pivot: 5, bend: 0.28 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isThorax = name === 'thorax';
    const plug =
      parent === 'root' ? null : loftSocketPlug(BEETLE_SECTIONS, pivot, -1, bend, 2);
    const [pivotCy] = BEETLE_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 6, plug?.from ?? from));
    const zHi = Math.max(to + 10, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = BEETLE_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = BEETLE_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 6;
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 10;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ loft, rod }) => {
        if (plug) plug.draw(loft, PAL.chitinDark);
        loft(BEETLE_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeBeetleBody(x, y, z, v, u, depth),
          { capStart: true, capEnd: true }
        );

        // Pronotum thorax: dramatic dorsal crystal crest & lateral faceted shoulder prisms
        if (isThorax) {
          // Sweeping forward pronotal keel crest (rhino beetle thoracic hornlet)
          rod(
            [
              [0, 30.0, 10.0, 2.8],
              [0, 34.5, 14.5, 2.0],
              [0, 36.2, 18.8, 1.1],
            ],
            (x, y, z) => (y >= 33 ? shadePrismColor(x, y, z) : PAL.chitinCobalt)
          );
          // Bilateral quartz crystal clusters erupting from pronotum shoulders
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 10.5, 26.5, 12.0, 2.1],
                [s * 14.5, 31.5, 10.0, 1.1],
              ],
              (x, y, z) => shadePrismColor(x, y, z)
            );
            rod(
              [
                [s * 11.5, 24.5, 16.0, 1.7],
                [s * 15.2, 28.0, 17.5, 0.9],
              ],
              (x, y, z) => shadePrismColor(x, y, z)
            );
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. ARTICULATED SPLIT PRISM ELYTRA WING-CASES (`elytron_L`, `elytron_R` on `abdomen`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex0 = s * 3;
    const ex1 = s * 17;
    part(
      `elytron_${side}`,
      'abdomen',
      [s * 6, 30, 4],
      [evenLo(Math.min(ex0, ex1) - 4), evenLo(22), evenLo(-25)],
      [Math.max(ex0, ex1) + 4, 41, 7],
      ({ point, rod }) => {
        // Curved armored elytron carapace shell hugging the dorsal abdomen
        for (let z = -22; z <= 4; z++) {
          const tz = (z + 22) / 26;
          const xOuter = Math.round(6 + Math.sin(tz * Math.PI) * 10);
          for (let xi = 2; xi <= xOuter; xi++) {
            const tx = (xi - 2) / Math.max(1, xOuter - 2);
            const archY = Math.round(32.5 - tx * tx * 6.5 - (1 - Math.sin(tz * Math.PI)) * 3.0);
            const x = s * xi;
            const isRim = xi >= xOuter - 1 || z <= -21;
            const isFacet = ((xi + z) % 5 === 0) && tx > 0.15 && tx < 0.78;
            const col = isRim
              ? PAL.chitinDark
              : isFacet
                ? shadePrismColor(x, archY, z)
                : PAL.chitinIndigo;
            point(x, archY, z, col);
            point(x, archY + 1, z, isFacet ? PAL.prismWhite : PAL.chitinCobalt);
          }
        }

        // Bold refractive quartz prism spires jutting from each elytron
        const prismSpires = [
          [s * 7, 32, -4, s * 10.5, 38.5, -6.5, 2.2],
          [s * 10, 30, -13, s * 14.2, 36.2, -16.0, 1.9],
          [s * 6, 31, -17, s * 8.5, 35.8, -20.5, 1.5],
        ];
        for (const [x0, y0, z0, x1, y1, z1, r0] of prismSpires) {
          rod(
            [
              [x0, y0, z0, r0],
              [x1, y1, z1, 0.7],
            ],
            (x, y, z) => shadePrismColor(x, y, z)
          );
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 3. HEAD: Armored Beetle Head, Faceted Gold Eyes & Upper Mandibles (`head` on `thorax`)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(BEETLE_SECTIONS, 21, -1, 0.34, 2);
  part(
    'head',
    'thorax',
    [0, 20, 21],
    [evenLo(-13), evenLo(10), evenLo(Math.min(15, headPlug.from))],
    [13, 31, 42],
    ({ point, loft, rod }) => {
      headPlug.draw(loft, PAL.chitinDark);
      // Solid cranial throat housing behind & below jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 18.5, 19.0, 10.4, 9.0, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(BEETLE_SECTIONS, 21, 38, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 38) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeBeetleHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Heavy flanking outer beetle pincer mandibles framing the mouth
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 6.5, 19.0, 30.0, 2.0],
            [s * 7.8, 18.5, 35.0, 1.5],
            [s * 5.2, 18.5, 38.2, 0.9],
          ],
          (x, y, z) => (z >= 36 ? PAL.mandibleTip : PAL.chitinDark)
        );
      }

      // Luminous faceted amber-gold compound beetle eyes sitting proudly on front-lateral head
      for (const s of [-1, 1]) {
        for (let dx = 8; dx <= 9; dx++) {
          for (let dy = 0; dy <= 2; dy++) {
            point(s * dx, 21 + dy, 29, PAL.eyeGold, 'eye_cornea');
            point(s * dx, 21 + dy, 30, (dy === 1 && dx === 8) ? PAL.eyeCore : PAL.eyeGold, 'eye_cornea');
          }
          point(s * dx, 23, 30, PAL.eyeGlint, 'eye_cornea');
        }
        for (let dx = 7; dx <= 9; dx++) {
          for (let dz = 28; dz <= 30; dz++) {
            point(s * dx, 24, dz, PAL.chitinDark, 'eyelid_skin');
            point(s * dx, 20, dz, PAL.chitinDark, 'eyelid_skin');
          }
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. ARTICULATED LOWER MANDIBLE / LABIUM (`jaw` on `head`, `oralSculpt.lower` + condyle)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-11), evenLo(10), evenLo(16)],
    [11, 25, 40],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-4.825, 19, 20, 4], [4.825, 19, 20, 4]], mouth.meta.gum);
      loft(BEETLE_SECTIONS, jawHinge[2], 38, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 5. UPWARD-SWEEPING FORKED CRYSTALLINE RHINO HORN (`horn` on `head`)
  // --------------------------------------------------------------------------
  part(
    'horn',
    'head',
    [0, 25, 30],
    [evenLo(-10), evenLo(23), evenLo(28)],
    [10, 48, 52],
    ({ rod }) => {
      // Main curved crystalline horn shaft sweeping forward and upward
      rod(
        [
          [0, 25.0, 30.0, 3.2],
          [0, 27.5, 36.0, 2.7],
          [0, 33.0, 41.5, 2.2],
          [0, 39.5, 45.0, 1.8],
        ],
        (x, y, z) => (y >= 32 ? shadePrismColor(x, y, z) : PAL.chitinCobalt)
      );
      // Iconic Y-forked crystalline pincer tines at horn apex
      for (const s of [-1, 1]) {
        rod(
          [
            [0, 39.5, 45.0, 1.6],
            [s * 4.2, 43.2, 47.8, 1.3],
            [s * 6.8, 45.8, 49.5, 0.7],
          ],
          (x, y, z) => (y >= 44 ? PAL.prismWhite : shadePrismColor(x, y, z))
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 6. TWIN LAMELLATE BEETLE ANTENNAE (`antenna_L`, `antenna_R` on `head`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ax0 = s * 7;
    part(
      `antenna_${side}`,
      'head',
      [ax0, 21, 31],
      [evenLo(Math.min(ax0, s * 17) - 3), evenLo(19), evenLo(29)],
      [Math.max(ax0, s * 17) + 3, 28, 42],
      ({ point, rod }) => {
        rod(
          [
            [ax0, 21.0, 31.0, 1.1],
            [s * 12.0, 23.0, 35.0, 0.9],
            [s * 15.0, 24.5, 39.0, 0.8],
          ],
          PAL.chitinCobalt
        );
        // Fanned scarab lamellate club leaflets
        for (let k = 0; k < 3; k++) {
          point(s * 15, 24 + k, 39, PAL.antennaTip);
          point(s * 16, 24 + k, 40, PAL.prismAqua);
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 7. SIX BARBED MULTI-SEGMENT BEETLE LEGS (grounded strictly flush at y = 0)
  //    leg_{L,R}{1..3}_upper -> leg_{L,R}{1..3}_lower
  // --------------------------------------------------------------------------
  const legSpecs = [
    { num: 1, parent: 'thorax', zRoot: 14, zKnee: 19, zFoot: 24, xRoot: 12, xKnee: 23, xFoot: 28 },
    { num: 2, parent: 'abdomen', zRoot: 0, zKnee: 0, zFoot: 0, xRoot: 14, xKnee: 26, xFoot: 31 },
    { num: 3, parent: 'abdomen', zRoot: -14, zKnee: -19, zFoot: -24, xRoot: 12, xKnee: 23, xFoot: 28 },
  ];

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const { num, parent, zRoot, zKnee, zFoot, xRoot, xKnee, xFoot } of legSpecs) {
      const xr = s * xRoot;
      const xk = s * xKnee;
      const xf = s * xFoot;

      // Armored femur segment arching out and up
      part(
        `leg_${side}${num}_upper`,
        parent,
        [xr, 15, zRoot],
        [evenLo(Math.min(xr, xk) - 5), evenLo(9), evenLo(Math.min(zRoot, zKnee) - 5)],
        [Math.max(xr, xk) + 5, 23, Math.max(zRoot, zKnee) + 5],
        ({ rod }) => {
          rod(
            [
              [xr - s * 3, 15.5, zRoot, 3.0],
              [xr, 16.0, zRoot, 2.7],
              [xk, 17.5, zKnee, 2.3],
            ],
            (x) => ((Math.abs(Math.round(x)) & 2) === 0 ? PAL.legCobalt : PAL.legDark)
          );
          // Crystalline knee barb
          rod(
            [
              [xk, 18.0, zKnee, 1.2],
              [xk + s * 1.8, 21.2, zKnee, 0.6],
            ],
            PAL.legSpine
          );
        }
      );

      // Barbed tibia + hooked tarsal foot strictly flush at y = 0..1
      part(
        `leg_${side}${num}_lower`,
        `leg_${side}${num}_upper`,
        [xk, 17, zKnee],
        [evenLo(Math.min(xk, xf) - 4), 0, evenLo(Math.min(zKnee, zFoot) - 4)],
        [Math.max(xk, xf) + 4, 20, Math.max(zKnee, zFoot) + 4],
        ({ point, rod }) => {
          const xm = Math.round((xk + xf) * 0.5);
          const zm = Math.round((zKnee + zFoot) * 0.5);
          rod(
            [
              [xk, 17.5, zKnee, 2.2],
              [xm, 9.0, zm, 1.9],
              [xf, 1.8, zFoot, 1.6],
            ],
            (x, y) => (y <= 4 ? PAL.clawTip : PAL.legDark)
          );
          // Twin outer tibial spurs
          point(xm + s * 2, 11, zm, PAL.legSpine);
          point(xm + s * 2, 7, zm, PAL.legSpine);
          // Grounded forked beetle tarsal claw pad at y = 0..1 (survives LOD1 step=2)
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              point(xf + dx, 0, zFoot + dz, PAL.clawTip);
              point(xf + dx, 1, zFoot + dz, PAL.legCobalt);
            }
          }
        }
      );
    }
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '晶壳甲虫',
  nameEn: 'Prism-Shell Goliath Beetle',
  lore: '夜宿地下石英晶洞吸食矿脉髓液，折光背甲可弹开斩击，趁其振翅散热时刺击腹节见效。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'arachnid',
  sizeTier: 'large_beast',
  threatRank: 'C',
  habitatBiome: 'quartz_geode_cavern',
  breakableParts: Object.freeze(['prism_elytra_carapace', 'forked_rhino_horn']),
  weaknessDamageType: 'piercing_fire',
  dietCategory: 'lithovore',
  trophicTier: 2,
  circadianHabit: 'subterranean_aseasonal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'ecology',
    'insect',
    'prism_beetle',
    'crystal_shell',
    'creature_v3_2',
  ]),
  eyeSockets: EYE_SOCKETS,
  motionProfile: BEETLE_MOTION_PROFILE,
  motionFit: BEETLE_MOTION_FIT,
  availableActions: BEETLE_AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  buildVisual,
  createInstance,
});

export const MOTION_FIT = BEETLE_MOTION_FIT;

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
