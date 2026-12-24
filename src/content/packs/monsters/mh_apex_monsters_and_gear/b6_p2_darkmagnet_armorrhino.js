/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_darkmagnet_armorrhino.js
 * S5_PHASE2 Wave P2F42 Seat neon04:
 * `c7_apex_darkmagnet_armorrhino` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 暗磁重甲犀 / Darkmagnet Armored Rhino (Apex S-Tier Subterranean Siege Beast).
 *
 * Creature V3.2 upgrades:
 * - Apex colossal subterranean magnetite siege-rhino lofted continuously (`axialProfile` +
 *   `sculptor` + `loftSocketPlug`) from a stout armored iron-tufted tail (`tail_0`) through
 *   massive layered obsidian-magnetite shoulder bastion plates veined with humming blue-violet
 *   magnetic arcs (`pelvis -> torso`), thick bull neck (`neck`), and heavily armored rhino
 *   skull (`head`).
 * - Colossal double-layered magnet-steel primary nasal horn and secondary brow horn, blazing
 *   violet-cyan eyes, and heavy rhino muzzle articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`) with sealed cranial throat housing.
 * - Four colossal pillar-like armored legs (`leg_{FL,FR,BL,BR}_{upper,lower} -> hoof_{FL,FR,BL,BR}`)
 *   with forged-iron hooves resting strictly flush at `y = 0` on both LOD0 and LOD1, wired to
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
      eyeGlowHex: "#e8a83c",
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
        -0.378,
        0.042,
        0.378
      ],
      "max": [
        -0.336,
        0.126,
        0.462
      ]
    },
    "center": [
      -0.357,
      0.084,
      0.42
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.042,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8a83c",
    "eyelidHex": "#252834",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8a83c",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.378,
        0.042,
        0.378
      ],
      "max": [
        0.42,
        0.126,
        0.462
      ]
    },
    "center": [
      0.399,
      0.084,
      0.42
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.042,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8a83c",
    "eyelidHex": "#252834",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8a83c",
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


export const ASSET_ID = 'c7_apex_darkmagnet_armorrhino';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
const VOXEL_SIZE_M = 0.042; // 4.2cm per voxel (~3.7m long colossal magnetite siege rhino, ~2.2m tall)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Obsidian Magnetite Armor, Blue-Violet Magnetic Arcs & Forged Iron Horns
 * ========================================================================== */

const PAL = Object.freeze({
  magBlack: 0x17181f,
  magDark: 0x252836,
  magMid: 0x393e52,
  magBevel: 0x5c6480,
  ironOre: 0x454959,
  bellySlate: 0x4b5163,
  bellyDark: 0x2d313d,
  underCore: 0x111218,
  arcCore: 0xdbe6ff,
  arcBlue: 0x598bff,
  arcViolet: 0x8c5cff,
  arcDeep: 0x4a2eb8,
  hornSteel: 0x2d3240,
  hornEdge: 0x808ca8,
  hornViolet: 0x9b70ff,
  hoofIron: 0x1c1f26,
  hoofGlow: 0x6f8cff,
  eyeViolet: 0xa678ff,
  eyePupil: 0x0e0a1a,
  eyeGlint: 0xf2f0ff,
  throat: 0x3b1b2e,
  palate: 0x783d5e,
  gum: 0x2e2420,
  tongue: 0xb86892,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Heavy Quadruped Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: true,
  nightGlow: 0.54,
  moodTint: Object.freeze([0.65, 0.47, 1.0]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.378, 0.042, 0.378], max: [-0.336, 0.126, 0.462] }, center: [-0.357, 0.084, 0.42], facing: [-1, 0, 0], voxelSize: 0.042, pupilShape: 'HorizontalRect', irisHex: '#a678ff', eyelidHex: '#252834', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.378, 0.042, 0.378], max: [0.42, 0.126, 0.462] }, center: [0.399, 0.084, 0.42], facing: [1, 0, 0], voxelSize: 0.042, pupilShape: 'HorizontalRect', irisHex: '#a678ff', eyelidHex: '#252834', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'Low';
export const ATTACK_STYLE = 'horn_butt';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const RHINO_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.12,
  sway: 0.036,
  lateral: 0.024,
  counter: 0.044,
  tailLag: 0.28,
  crestLag: 0.14,
  breathHz: 0.36,
  breath: 0.014,
  curiosity: 0.2,
  windup: 0.36,
  strike: 0.14,
  recovery: 0.4,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
});

export const RHINO_AVAILABLE_ACTIONS = Object.freeze([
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

export const RHINO_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.18, 0.22], ry: [-0.2, 0.2], rz: [-0.12, 0.12] }),
  neck: jointLimits('neck', false, { rx: [-0.26, 0.3], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.34], ry: [-0.36, 0.36], rz: [-0.16, 0.16] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
});

// Colossal subterranean siege-rhino axial profile [z, centreY, rx, ry] from iron tail (-31) to snout (+43)
const RHINO_SECTIONS = axialProfile([
  [-31, 25.0, 3.2, 2.8],
  [-18, 28.0, 11.4, 10.6],
  [-8, 30.0, 14.4, 12.8],
  [4, 33.0, 15.6, 14.2],
  [14, 32.5, 13.6, 12.6],
  [21, 31.0, 11.0, 10.2],
  [25, 30.5, 10.4, 9.6],
  [31, 30.5, 9.4, 8.8],
  [37, 30.0, 7.6, 7.2],
  [43, 29.4, 5.4, 5.0],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const RHINO_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.042]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.042]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.042]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.042]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.72]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Obsidian Magnetite Siege-Plate & Blue-Violet Magnetic Arc Shading
 * ========================================================================== */

function shadeRhinoBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Armored slate-iron belly
  if (v < -0.35) {
    return (z & 3) === 0 ? PAL.bellyDark : PAL.bellySlate;
  }
  // Layered magnetite carapace slabs with humming blue-violet magnetic arc fissures
  if (v > 0.35) {
    if ((z + 40) % 6 === 0) return PAL.magBevel;
    if ((z + 40) % 6 === 1 && n > 0.52) return n > 0.78 ? PAL.arcBlue : PAL.arcViolet;
    return n > 0.45 ? PAL.magBlack : PAL.magDark;
  }
  // Magnetic flank circuit grooves
  if (v >= -0.08 && v <= 0.25 && ((z + 40) % 8 === 0)) {
    return n > 0.5 ? PAL.arcViolet : PAL.arcDeep;
  }
  return n > 0.48 ? PAL.magMid : PAL.magDark;
}

function shadeRhinoHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 26) return PAL.bellySlate;
  if (y >= 34 && (z & 2) === 0) return PAL.magBevel;
  return n > 0.48 ? PAL.magMid : PAL.magBlack;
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
  const jawHinge = [0, 29, 25];
  const mouth = oralSculpt(RHINO_SECTIONS, {
    hinge: jawHinge,
    lip: () => 30,
    tip: 43,
    baleen: false,
    skin: shadeRhinoHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: RHINO_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? RHINO_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? RHINO_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? RHINO_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isCharge = clip === 'run' || clip === 'attack' || clip === 'special';
      const isRoar = clip === 'roar';

      // Head-down magnetic battering horn ram on charge/attack
      if (n.name === 'neck') {
        n.rotation.x += isCharge ? 0.24 : isRoar ? -0.18 : 0.02 * Math.sin(t * 2.0);
      }
      if (n.name === 'head') {
        n.rotation.x += isCharge ? 0.22 : isRoar ? -0.16 : 0.02 * Math.sin(t * 2.0);
      }

      // Short armored magnetite tail twitch
      if (n.name === 'tail_0') {
        n.rotation.y += (isCharge ? 0.2 : 0.12) * Math.sin(t * 3.4);
      }
    },
  });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Towering Magnetite Shoulder Bastion (`torso`), Neck & Iron Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -18, to: -4, pivot: -10, bend: 0.2 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 16, pivot: -4, bend: 0.24 },
    { name: 'neck', parent: 'torso', from: 16, to: 23, pivot: 16, bend: 0.36 },
    { name: 'tail_0', parent: 'pelvis', from: -31, to: -18, pivot: -18, bend: 0.34 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(RHINO_SECTIONS, pivot, isTail ? 1 : -1, bend, 4);
    const [pivotCy] = RHINO_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + (name === 'pelvis' ? 6 : 4), plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = RHINO_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = RHINO_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 5;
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
        loft(RHINO_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeRhinoBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis') {
          const [pCy, pRx, pRy] = RHINO_SECTIONS(to);
          for (const [dz, sc] of [[1, 0.90], [2, 0.76], [3, 0.56], [4, 0.34]]) {
            loft(() => [pCy, pRx * sc, pRy * sc], to + dz, to + dz, (x, y, z, v, u, depth) =>
              shadeRhinoBody(x, y, z, v, u, depth)
            );
          }
        }

        // Towering layered magnetite shoulder-hump polarity fins on torso (inset from seams)
        if (name === 'torso') {
          for (let z = -1; z <= 13; z += 4) {
            const [cy, , ry] = RHINO_SECTIONS(z);
            const topY = Math.round(cy + ry);
            for (let dy = 0; dy <= 5; dy++) {
              const halfW = dy >= 4 ? 1 : dy >= 2 ? 3 : 4;
              for (let dx = -halfW; dx <= halfW; dx++) {
                const isArc = dy === 3 && Math.abs(dx) <= 2;
                const col = isArc
                  ? PAL.arcBlue
                  : dy >= 4
                    ? PAL.magBevel
                    : PAL.magBlack;
                point(dx, topY + dy, z, col);
                if (dy <= 3) point(dx, topY + dy, z - 1, PAL.magDark);
              }
            }
          }
          // Heavy lateral magnetic shoulder pauldrons with hovering blue-violet polarity trim
          for (const s of [-1, 1]) {
            for (let z = 2; z <= 12; z++) {
              for (let y = 32; y <= 40; y++) {
                const isRim = y === 40 || z === 12 || z === 2;
                point(s * 16, y, z, isRim ? PAL.arcViolet : PAL.magBlack);
                if (y >= 34 && y <= 38) point(s * 17, y, z, (z & 2) === 0 ? PAL.magBevel : PAL.magDark);
              }
            }
          }
        }

        // Heavy magnetite-shard knob at tail_0 tip
        if (isTail) {
          fillEllipsoid(point, 0, 24.5, -31.5, 4.2, 3.8, 3.8, (x, y) =>
            y >= 26 ? PAL.arcViolet : PAL.magBlack
          );
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Heavy Magnetite Rhino Skull, Colossal Double-Layered Magnet-Steel Horns & Violet Eyes
  // --------------------------------------------------------------------------

function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = 1) => {
      if (color != null) g.set(x - a, y - b, z - c, color, mat);
    };
    const rod = (nodes, color, mat = 1) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, material: mat, stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, mat = 1) => {
      const z0 = Math.min(from, to);
      const z1 = Math.max(from, to);
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = profile(z);
        const m = Math.ceil(rx);
        const n = Math.ceil(ry);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -m; dx <= m; dx++) {
            const x = dx;
            const y = Math.round(cy) + dy;
            const d = Math.hypot(dx / Math.max(0.5, rx), dy / Math.max(0.5, ry));
            if (d > 1) continue;
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], res[1] ?? mat);
            else g.set(x - a, y - b, z - c, res, mat);
          }
        }
      }
    };
    draw({ point, rod, loft, clear });
  });
}

  const headPlug = loftSocketPlug(RHINO_SECTIONS, 23, -1, 0.38, 4);
  sculptBoneWithMat(
    rigHandle,
    'head',
    'neck',
    [0, 31, 23],
    [evenLo(-13), evenLo(21), evenLo(Math.min(16, headPlug.from))],
    [13, 56, 54],
    ({ point, loft, rod, clear }) => {
      headPlug.draw(loft, PAL.magBlack);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks)
      fillEllipsoid(point, 0, 30.0, 23.0, 10.6, 9.6, 8.4, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(RHINO_SECTIONS, 23, 43, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 43) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeRhinoHead(x, y, z);
      });

      // Colossal double-layered curved magnet-steel primary nasal horn (core + outer polarity sheath)
      rod(
        [
          [0, 34.0, 39.0, 4.2],
          [0, 40.5, 44.5, 3.4],
          [0, 47.0, 48.5, 2.4],
          [0, 53.0, 50.0, 1.3],
        ],
        (x, y, z) => {
          if (y >= 49) return PAL.arcCore;
          if (Math.abs(x) <= 1 && ((Math.round(y) + Math.round(z)) & 2) === 0) return PAL.hornViolet;
          return ((Math.round(y) & 2) === 0) ? PAL.hornEdge : PAL.hornSteel;
        }
      );

      // Secondary armored brow horn behind primary nasal horn
      rod(
        [
          [0, 36.5, 31.0, 3.2],
          [0, 42.5, 33.0, 2.2],
          [0, 47.0, 34.0, 1.2],
        ],
        (x, y) => (y >= 44 ? PAL.arcBlue : PAL.magBlack)
      );

      // Swept armored rhino ears & blazing violet-cyan apex eyes
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 7.0, 37.0, 26.0, 2.0],
            [s * 10.0, 42.0, 23.5, 1.3],
          ],
          (x, y) => (y >= 40 ? PAL.magBevel : PAL.magBlack)
        );
        // Option B micro-recessed violet eyes (eye_cornea) + heavy magnetite brow eyelid shutter (eyelid_skin)
        for (const dz of [32, 33]) {
          for (const dy of [32, 33]) {
            clear(s * 10, dy, dz);
            point(s * 8, dy, dz, PAL.eyePupil, 1);
            const col = (dy === 33 && dz === 33) ? PAL.eyeGlint : (dy === 32 && dz === 33) ? PAL.eyePupil : PAL.eyeViolet;
            point(s * 9, dy, dz, col, 'eye_cornea');
          }
        }
        for (let bz = 30; bz <= 35; bz++) {
          point(s * 9, 34, bz, PAL.magBlack, 'eyelid_skin');
          point(s * 10, 34, bz, bz === 33 ? PAL.arcBlue : PAL.magBevel, 'eyelid_skin');
          point(s * 9, 35, bz, PAL.magBlack, 1);
        }
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Heavy Armored Rhino Lower Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(21), evenLo(19)],
    [10, 35, 44],
    ({ point, loft, rod }) => {
      loft(RHINO_SECTIONS, jawHinge[2], 43, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. FOUR COLOSSAL PILLAR-LIKE ARMORED RHINO LEGS (`leg_{FL,FR,BL,BR}_{upper,lower} -> hoof_{FL,FR,BL,BR}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  const legDefs = [
    { key: 'FL', parent: 'torso', s: -1, zHip: 9, zKnee: 8, zFoot: 9 },
    { key: 'FR', parent: 'torso', s: 1, zHip: 9, zKnee: 8, zFoot: 9 },
    { key: 'BL', parent: 'pelvis', s: -1, zHip: -11, zKnee: -13, zFoot: -11 },
    { key: 'BR', parent: 'pelvis', s: 1, zHip: -11, zKnee: -13, zFoot: -11 },
  ];

  for (const { key, parent, s, zHip, zKnee, zFoot } of legDefs) {
    const sx = s * 12;

    // Massive magnetite-armored upper pillar leg
    part(
      `leg_${key}_upper`,
      parent,
      [sx, 25, zHip],
      [evenLo(sx - 6), evenLo(12), evenLo(Math.min(zHip, zKnee) - 6)],
      [sx + 6, 32, Math.max(zHip, zKnee) + 6],
      ({ rod }) => {
        rod(
          [
            [sx, 26, zHip, 5.2],
            [sx + s, 20, zHip - 1, 4.6],
            [sx + s, 14, zKnee, 4.0],
          ],
          (x, y) => (y >= 21 ? PAL.magBlack : PAL.magDark)
        );
      }
    );

    // Armored lower pillar shin with blue-violet magnetic greave band
    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      [sx + s, 14, zKnee],
      [evenLo(sx + s - 5), evenLo(4), evenLo(Math.min(zKnee, zFoot) - 5)],
      [sx + s + 5, 18, Math.max(zKnee, zFoot) + 5],
      ({ rod }) => {
        rod(
          [
            [sx + s, 14, zKnee, 3.9],
            [sx + s, 9, Math.round((zKnee + zFoot) / 2), 3.6],
            [sx + s, 5, zFoot, 3.6],
          ],
          (x, y) => {
            if (Math.round(y) === 10) return PAL.arcViolet;
            return (Math.round(y) & 2) === 0 ? PAL.magBevel : PAL.magMid;
          }
        );
      }
    );

    // Broad forged-iron three-toed siege rhino hoof strictly flush at y = 0..1
    part(
      `hoof_${key}`,
      `leg_${key}_lower`,
      [sx + s, 5, zFoot],
      [evenLo(sx + s - 6), 0, evenLo(zFoot - 5)],
      [sx + s + 6, 7, zFoot + 7],
      ({ point, rod }) => {
        const fx = sx + s;
        rod(
          [
            [fx, 5, zFoot, 3.6],
            [fx, 2, zFoot, 4.0],
          ],
          PAL.magBlack
        );
        // Massive iron hoof sole flush at y = 0..1 with subtle magnetic blue trim
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 5; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 6) {
              const isFrontNail = dz >= 4 && (Math.abs(dx) === 0 || Math.abs(dx) === 3);
              point(fx + dx, 0, zFoot + dz, PAL.hoofIron);
              point(fx + dx, 1, zFoot + dz, isFrontNail ? PAL.hoofGlow : PAL.magDark);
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
  name: '暗磁重甲犀',
  nameEn: 'Darkmagnet Armored Rhino',
  lore: '横行地底磁铁矿洞，鼻端巨角嗡鸣吸附碎铁即磁暴猛冲前兆，雷击逆转磁场弹开铁屑后重锤猛砸可断重铁角。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'colossal_megafauna',
  habitatZone: 'subterranean_gloom_cavern',
  threatTier: 'S',
  weaknessDamageType: 'thunder_bludgeoning',
  dietCategory: 'lithovore',
  trophicTier: 5,
  circadianHabit: 'subterranean_aseasonal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'apex',
    'subterranean_gloom_cavern',
    'darkmagnet_armorrhino',
    'magnet_rhino',
    'creature_v3_2',
  ]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: RHINO_MOTION_PROFILE,
  motionFit: RHINO_MOTION_FIT,
  availableActions: RHINO_AVAILABLE_ACTIONS,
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
