/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_frostbone_archmammoth.js
 * S5_PHASE2 Wave P2F45 Seat neon04:
 * `c8_end_frostbone_archmammoth` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 霜骸古猛犸 / Frostbone Arch-Mammoth (Endgame SS-Tier Elder-Deviant Colossus).
 *
 * Creature V3.2 upgrades:
 * - Colossal elder-deviant polar glacier mammoth lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a shaggy frost-tufted tail (`tail_0`) through sloped woolly slate-blue
 *   haunches (`pelvis`), a towering humped torso armored in pale frost-bleached bone carapace slabs
 *   and glacial crystal spires (`torso`), and a bone-crowned ancient mammoth skull (`head`).
 * - Colossal sweeping curved frostbone-and-ice-crystal tusks (`tusk_L`, `tusk_R`), multi-segment
 *   articulated shaggy mammoth trunk (`trunk_0 -> trunk_1`), broad frost-fringed ears, piercing
 *   glacial eyes, and articulated jaws via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`, `mouth.condyle`) with sealed cranial throat housing.
 * - Four colossal pillar-like woolly elephantine legs (`leg_{FL,FR,BL,BR}_{upper,lower} ->
 *   foot_{FL,FR,BL,BR}`) resting strictly flush at `y = 0` on both LOD0 and LOD1, wired to
 *   `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'heavy'`).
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
  clade: "megafauna_proboscidean",
  archetype: "ungulate_quadruped",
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
      lashHex: "#221b18",
      eyelidHex: "#3b3634",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#74e4ff",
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
        -0.484,
        0.044,
        0.484
      ],
      "max": [
        -0.396,
        0.132,
        0.66
      ]
    },
    "center": [
      -0.44,
      0.088,
      0.572
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.044,
    "pupilShape": "HorizontalRect",
    "irisHex": "#7dd3fc",
    "eyelidHex": "#334155",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.44,
        0.044,
        0.484
      ],
      "max": [
        0.528,
        0.132,
        0.66
      ]
    },
    "center": [
      0.484,
      0.088,
      0.572
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.044,
    "pupilShape": "HorizontalRect",
    "irisHex": "#7dd3fc",
    "eyelidHex": "#334155",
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


export const ASSET_ID = 'c8_end_frostbone_archmammoth';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
const VOXEL_SIZE_M = 0.044; // 4.4cm per voxel (~4.2m long SS-tier frostbone mammoth, ~2.8m tall)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Polar-Slate Woolly Coat, Pale Frost-Bleached Bone Plates & Glacier Ice
 * ========================================================================== */

const PAL = Object.freeze({
  furDeep: 0x1e293b,
  furMid: 0x334155,
  furLight: 0x475569,
  furFrost: 0x94a3b8,
  bonePale: 0xe2e8f0,
  boneIvory: 0xf1f5f9,
  boneShadow: 0x9aa9bd,
  boneCrack: 0x64748b,
  iceCore: 0xe0f7ff,
  iceBright: 0x7dd3fc,
  iceCyan: 0x38bdf8,
  iceDeep: 0x0284c7,
  nailPale: 0xcbd5e1,
  underCore: 0x141c28,
  eyeIce: 0x7dd3fc,
  eyePupil: 0x0c1929,
  eyeGlint: 0xffffff,
  throat: 0x3d1e2a,
  palate: 0x7a4054,
  gum: 0x2e2420,
  tongue: 0xba6e87,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Heavy Colossus Contact Fit & Action Contracts
 * ========================================================================== */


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
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.36,
  moodTint: Object.freeze([0.49, 0.83, 0.99]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.484, 0.044, 0.484], max: [-0.396, 0.132, 0.66] }, center: [-0.44, 0.088, 0.572], facing: [-1, 0, 0], voxelSize: 0.044, pupilShape: 'HorizontalRect', irisHex: '#7dd3fc', eyelidHex: '#334155', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.44, 0.044, 0.484], max: [0.528, 0.132, 0.66] }, center: [0.484, 0.088, 0.572], facing: [1, 0, 0], voxelSize: 0.044, pupilShape: 'HorizontalRect', irisHex: '#7dd3fc', eyelidHex: '#334155', nocturnal: false },
]);

export const MAMMOTH_MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'ungulate',
  intelligenceTier: 'Medium',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['doze', 'sleep', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 0.84,
  sway: 0.036,
  lateral: 0.026,
  counter: 0.042,
  tailLag: 0.24,
  crestLag: 0.14,
  breathHz: 0.3,
  breath: 0.016,
  curiosity: 0.18,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.48,
});

export const MAMMOTH_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MAMMOTH_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.16, 0.2], ry: [-0.18, 0.18], rz: [-0.1, 0.1] }),
  head: jointLimits('head', false, { rx: [-0.24, 0.28], ry: [-0.3, 0.3], rz: [-0.14, 0.14] }),
  trunk_0: jointLimits('trunk_0', false, { rx: [-0.36, 0.32], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  trunk_1: jointLimits('trunk_1', false, { rx: [-0.4, 0.34], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
});

// Towering humped ancient mammoth axial profile [z, centreY, rx, ry] from tail (-28) to brow/mouth (+38)
const MAMMOTH_SECTIONS = axialProfile([
  [-28, 28.0, 3.0, 2.8],
  [-18, 31.0, 11.8, 11.4],
  [-8, 34.5, 15.2, 14.2],
  [4, 39.0, 17.0, 16.4],
  [14, 38.5, 15.6, 15.2],
  [20, 37.0, 13.0, 12.6],
  [26, 36.5, 11.8, 11.4],
  [32, 35.8, 9.6, 9.2],
  [38, 35.0, 6.2, 6.0],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const MAMMOTH_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.044]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.044]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.044]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.044]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.04, 0.72]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Shaggy Woolly Coat, Frost-Bleached Bone Plates & Glacier Ice Shading
 * ========================================================================== */

function shadeMammothBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Shaggy frost-dusted underbelly fringe
  if (v < -0.35) {
    return n > 0.62 ? PAL.furFrost : PAL.furDeep;
  }
  // Pale frost-bleached ancient bone carapace slabs draped over dorsal hump & shoulders
  if (v > 0.36 && z >= -14 && z <= 15) {
    if ((z + 40) % 6 === 0) return PAL.boneCrack;
    if ((z + 40) % 6 === 1 && n > 0.55) return PAL.iceBright;
    return n > 0.45 ? PAL.boneIvory : PAL.bonePale;
  }
  // Shaggy polar-slate woolly fur with frosted ice highlights
  if (n > 0.76) return PAL.furFrost;
  if (((y + z) & 3) === 0) return PAL.furLight;
  return n > 0.48 ? PAL.furMid : PAL.furDeep;
}

function shadeMammothHead(x, y, z) {
  const n = hash3(x, y, z);
  // Pale frostbone skull-plate dome across forehead
  if (y >= 40) {
    if ((z & 3) === 0) return PAL.iceBright;
    return n > 0.45 ? PAL.boneIvory : PAL.bonePale;
  }
  if (y <= 31) return PAL.furDeep;
  return n > 0.55 ? PAL.furLight : PAL.furMid;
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
  const jawHinge = [0, 34, 20];
  const mouth = oralSculpt(MAMMOTH_SECTIONS, {
    hinge: jawHinge,
    lip: () => 35,
    tip: 38,
    baleen: false,
    skin: shadeMammothHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: MAMMOTH_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MAMMOTH_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MAMMOTH_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? MAMMOTH_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isCharge = clip === 'run' || clip === 'attack' || clip === 'special';
      const isTrumpet = clip === 'roar';

      // Multi-segment articulated mammoth trunk trumpet raise & sweep
      if (n.name === 'trunk_0') {
        n.rotation.x = isTrumpet
          ? -0.34
          : isCharge
            ? -0.18 + 0.12 * Math.sin(t * 4.2)
            : 0.08 * Math.sin(t * 1.9);
        n.rotation.y = 0.14 * Math.sin(t * 1.4);
      }
      if (n.name === 'trunk_1') {
        n.rotation.x = isTrumpet
          ? -0.36
          : isCharge
            ? 0.22 * Math.sin(t * 4.2 - 0.6)
            : 0.14 * Math.sin(t * 1.9 - 0.5);
        n.rotation.y = 0.16 * Math.sin(t * 1.4 - 0.5);
      }

      // Heavy head tusk-gore dip on charge, proud trumpet lift on roar
      if (n.name === 'head') {
        n.rotation.x += isCharge ? 0.18 : isTrumpet ? -0.2 : 0.02 * Math.sin(t * 1.8);
      }
    },
  });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Towering Bone-Armored Mammoth Torso & Shaggy Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -18, to: -4, pivot: -10, bend: 0.18 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 16, pivot: -4, bend: 0.22 },
    { name: 'tail_0', parent: 'pelvis', from: -28, to: -18, pivot: -18, bend: 0.34 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(MAMMOTH_SECTIONS, pivot, isTail ? 1 : -1, bend, 4);
    const [pivotCy] = MAMMOTH_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = MAMMOTH_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = MAMMOTH_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 5;
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 10;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(MAMMOTH_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeMammothBody(x, y, z, v, u, depth)
        );

        // Pale frost-bleached bone rib-plates & glacial ice spires atop humped torso (inset from seams)
        if (name === 'torso') {
          for (let z = -1; z <= 13; z += 4) {
            const [cy, rx, ry] = MAMMOTH_SECTIONS(z);
            const topY = Math.round(cy + ry);
            // Central glacier-crystal & bone ridge spire
            for (let dy = 0; dy <= 7; dy++) {
              const halfW = dy >= 5 ? 1 : dy >= 3 ? 2 : 3;
              for (let dx = -halfW; dx <= halfW; dx++) {
                const col =
                  dy >= 5
                    ? PAL.iceCore
                    : dy >= 3
                      ? PAL.iceBright
                      : Math.abs(dx) === halfW
                        ? PAL.boneShadow
                        : PAL.boneIvory;
                point(dx, topY + dy, z, col);
              }
            }
            // Flanking ancient bone shoulder rib-guards
            for (const s of [-1, 1]) {
              const ribX = s * Math.round(rx - 1);
              for (let dy = -3; dy <= 4; dy++) {
                point(ribX + s, Math.round(cy + 6 + dy), z, dy >= 2 ? PAL.boneIvory : PAL.bonePale);
              }
            }
          }
        }

        // Frosted shaggy tail tuft at tip of tail_0
        if (isTail) {
          fillEllipsoid(point, 0, 26.0, -29.0, 3.2, 3.6, 3.2, (x, y) =>
            y <= 24 ? PAL.furFrost : PAL.furDeep
          );
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Domed Frostbone-Crowned Elder Mammoth Skull, Broad Ears & Glacial Eyes
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(MAMMOTH_SECTIONS, 16, -1, 0.38, 4);
  sculptMatBone(
    rigHandle,
    'head',
    'torso',
    [0, 37, 16],
    [evenLo(-20), evenLo(24), evenLo(Math.min(10, headPlug.from))],
    [20, 56, 42],
    ({ point, clear, loft }) => {
      headPlug.draw(loft, PAL.furDeep);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks)
      fillEllipsoid(point, 0, 35.5, 18.0, 12.2, 11.4, 8.8, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(MAMMOTH_SECTIONS, 16, 38, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 38) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeMammothHead(x, y, z);
      });

      // High domed pale frostbone elder skull crest & glacial crown ridge
      fillEllipsoid(point, 0, 48.0, 24.0, 9.2, 6.2, 8.6, (x, y, z) => {
        if (y >= 52 && Math.abs(x) <= 3) return PAL.iceBright;
        return (z & 2) === 0 ? PAL.boneIvory : PAL.bonePale;
      });

      // Broad frost-fringed mammoth ears & piercing glacial-cyan elder eyes
      for (const s of [-1, 1]) {
        for (let ez = 18; ez <= 25; ez++) {
          for (let ey = 32; ey <= 45; ey++) {
            const ex = s * (13 + Math.round(((25 - ez) / 7) * 5));
            const isRim = ey === 45 || ey === 32 || ez === 18;
            point(ex, ey, ez, isRim ? PAL.furFrost : PAL.furMid);
            point(ex - s, ey, ez, PAL.furDeep);
          }
        }
        // Option B micro-recessed glacial eyes under bone brow plates
        for (let ey = 38; ey <= 41; ey++) {
          for (let ez = 27; ez <= 30; ez++) {
            clear(s * 11, ey, ez);
            clear(s * 10, ey, ez);
          }
        }
        for (let ey = 38; ey <= 39; ey++) {
          for (let ez = 27; ez <= 30; ez++) {
            point(s * 9, ey, ez, 0x0c1929);
            const isPupil = ey === 39 && (ez === 28 || ez === 29);
            const isGlint = ey === 39 && ez === 30;
            const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : PAL.eyeIce;
            point(s * 10, ey, ez, col, 'eye_cornea');
            point(s * 11, ey, ez, col, 'eye_cornea');
          }
        }
        for (let bz = 27; bz <= 30; bz++) {
          point(s * 10, 40, bz, 0x334155, 'eyelid_skin');
          point(s * 11, 40, bz, 0x334155, 'eyelid_skin');
          point(s * 10, 41, bz, 0x334155, 'eyelid_skin');
          point(s * 11, 41, bz, 0x334155, 'eyelid_skin');
        }
        for (let bz = 26; bz <= 31; bz++) {
          point(s * 10, 42, bz, PAL.boneIvory);
          point(s * 11, 42, bz, PAL.iceBright);
        }
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Heavy Lower Mammoth Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-11), evenLo(24), evenLo(14)],
    [11, 39, 39],
    ({ point, loft, rod }) => {
      loft(MAMMOTH_SECTIONS, jawHinge[2], 38, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. COLOSSAL SWEEPING CURVED FROSTBONE & ICE-CRYSTAL TUSKS (`tusk_L`, `tusk_R` on `head`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const tx0 = s * 7;
    part(
      `tusk_${side}`,
      'head',
      [tx0, 35, 32],
      [evenLo(Math.min(tx0, s * 22) - 4), evenLo(22), evenLo(28)],
      [Math.max(tx0, s * 22) + 4, 56, 60],
      ({ rod }) => {
        rod(
          [
            [tx0, 35.0, 32.0, 3.6],
            [s * 13.0, 28.5, 40.0, 3.1],
            [s * 18.0, 28.0, 49.0, 2.5],
            [s * 18.5, 36.0, 55.5, 2.0],
            [s * 14.5, 46.5, 56.5, 1.4],
            [s * 11.0, 53.0, 53.0, 0.9],
          ],
          (x, y, z) => {
            if (y >= 46) return PAL.iceCore;
            if (y >= 37 || z >= 53) return PAL.iceBright;
            return ((Math.round(z) & 2) === 0) ? PAL.boneIvory : PAL.bonePale;
          }
        );
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. MULTI-SEGMENT ARTICULATED SHAGGY MAMMOTH TRUNK (`trunk_0 -> trunk_1` on `head`)
  // --------------------------------------------------------------------------
  part(
    'trunk_0',
    'head',
    [0, 38, 36],
    [evenLo(-6), evenLo(22), evenLo(33)],
    [6, 43, 47],
    ({ rod }) => {
      rod(
        [
          [0, 38.0, 36.0, 4.4],
          [0, 32.0, 41.0, 3.6],
          [0, 25.0, 43.0, 3.1],
        ],
        (x, y) => ((Math.round(y) & 2) === 0 ? PAL.furFrost : PAL.furMid)
      );
    }
  );

  part(
    'trunk_1',
    'trunk_0',
    [0, 25, 43],
    [evenLo(-5), evenLo(10), evenLo(36)],
    [5, 29, 48],
    ({ point, rod }) => {
      rod(
        [
          [0, 25.0, 43.0, 3.1],
          [0, 18.0, 42.5, 2.5],
          [0, 13.0, 39.5, 2.0],
        ],
        (x, y) => (y <= 15 ? PAL.furFrost : (Math.round(y) & 2) === 0 ? PAL.furLight : PAL.furDeep)
      );
      // Twin prehensile mammoth trunk tip finger-lobes (kept y >= 11 so feet govern grounding)
      point(-1, 12, 38, PAL.furFrost);
      point(1, 12, 38, PAL.furFrost);
    }
  );

  // --------------------------------------------------------------------------
  // 6. FOUR COLOSSAL PILLAR-LIKE WOOLLY MAMMOTH LEGS (`leg_{FL,FR,BL,BR}_{upper,lower} -> foot_{FL,FR,BL,BR}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  const legDefs = [
    { key: 'FL', parent: 'torso', s: -1, zHip: 9, zKnee: 9, zFoot: 10 },
    { key: 'FR', parent: 'torso', s: 1, zHip: 9, zKnee: 9, zFoot: 10 },
    { key: 'BL', parent: 'pelvis', s: -1, zHip: -11, zKnee: -12, zFoot: -11 },
    { key: 'BR', parent: 'pelvis', s: 1, zHip: -11, zKnee: -12, zFoot: -11 },
  ];

  for (const { key, parent, s, zHip, zKnee, zFoot } of legDefs) {
    const sx = s * 12;

    // Massive shaggy mammoth pillar thigh
    part(
      `leg_${key}_upper`,
      parent,
      [sx, 28, zHip],
      [evenLo(sx - 7), evenLo(13), evenLo(Math.min(zHip, zKnee) - 7)],
      [sx + 7, 36, Math.max(zHip, zKnee) + 7],
      ({ rod }) => {
        rod(
          [
            [sx, 29, zHip, 5.6],
            [sx + s, 22, zHip, 4.9],
            [sx + s, 15, zKnee, 4.4],
          ],
          (x, y) => (y >= 24 ? PAL.furMid : PAL.furDeep)
        );
      }
    );

    // Columnar frost-armored lower pillar leg
    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      [sx + s, 15, zKnee],
      [evenLo(sx + s - 6), evenLo(4), evenLo(Math.min(zKnee, zFoot) - 6)],
      [sx + s + 6, 19, Math.max(zKnee, zFoot) + 6],
      ({ rod }) => {
        rod(
          [
            [sx + s, 15, zKnee, 4.3],
            [sx + s, 10, Math.round((zKnee + zFoot) / 2), 4.0],
            [sx + s, 5, zFoot, 4.0],
          ],
          (x, y) => {
            if (Math.round(y) === 11) return PAL.bonePale;
            return (Math.round(y) & 2) === 0 ? PAL.furFrost : PAL.furDeep;
          }
        );
      }
    );

    // Broad pale-nailed columnar mammoth foot strictly flush at y = 0..1
    part(
      `foot_${key}`,
      `leg_${key}_lower`,
      [sx + s, 5, zFoot],
      [evenLo(sx + s - 7), 0, evenLo(zFoot - 6)],
      [sx + s + 7, 7, zFoot + 7],
      ({ point, rod }) => {
        const fx = sx + s;
        rod(
          [
            [fx, 5, zFoot, 4.0],
            [fx, 2, zFoot, 4.4],
          ],
          PAL.furDeep
        );
        // Heavy circular mammoth footpad strictly flush at y = 0..1 with pale toenails
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 5; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 6) {
              const isNail = dz >= 4 && (Math.abs(dx) === 0 || Math.abs(dx) === 3);
              point(fx + dx, 0, zFoot + dz, isNail ? PAL.nailPale : PAL.furDeep);
              point(fx + dx, 1, zFoot + dz, isNail ? PAL.boneIvory : PAL.furMid);
            }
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '霜骸古猛犸',
  nameEn: 'Frostbone Arch-Mammoth',
  lore: '存活数百年的雪原古猛犸历战个体，外覆苍白冻骨甲片，引其蓄力冲撞冰壁卡牙硬直时火锤猛砸可断弯巨牙。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'colossus',
  sizeTier: 'colossal_megafauna',
  variantClassification: 'elder_deviant',
  habitatBiome: 'polar_glacier_graveyard',
  threatTier: 'SS',
  weaknessDamageType: 'fire_bludgeoning',
  dietCategory: 'herbivore',
  trophicTier: 5,
  circadianHabit: 'diurnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'subspecies',
    'endgame',
    'frostbone_archmammoth',
    'bone_mammoth',
    'creature_v3_2',
  ]),
  motionProfile: MAMMOTH_MOTION_PROFILE,
  motionFit: MAMMOTH_MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  createInstance,
});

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
