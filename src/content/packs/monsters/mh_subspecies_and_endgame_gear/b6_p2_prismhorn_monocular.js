/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_prismhorn_monocular.js
 * S5_PHASE2 Wave P2F46 Seat neon04:
 * `c8_end_prismhorn_monocular` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 晶角独目兽 / Prismhorn Monocular Beast (Endgame SS-Tier Abyssal Apex Quadruped).
 *
 * Creature V3.2 upgrades:
 * - Heavy abyssal-indigo armored quadruped lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a 2-segment crystal-spiked counterweight tail (`tail_0 -> tail_1`)
 *   through armored haunches (`pelvis`), a quartz-crested humped carapace (`torso`), and an
 *   armored cyclopean skull (`head`).
 * - Signature centered glowing golden-amber faceted monocular compound eye recessed in an
 *   armored forehead brow socket, crowned by a towering 3-pronged faceted cyan-violet refraction
 *   prism horn and embedded dorsal/shoulder quartz crystal clusters.
 * - Lithovore crystal-crushing jaws via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`, `mouth.condyle`, `mouth.dentition`) with sealed cranial throat housing.
 * - Four heavy armored clawed pillar legs (`leg_{FL,FR,BL,BR}_{upper,lower} ->
 *   foot_{FL,FR,BL,BR}`) grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to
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
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "C",
    "bone": "head",
    "bounds": {
      "min": [
        -0.16,
        0,
        0.52
      ],
      "max": [
        0.2,
        0.24,
        0.68
      ]
    },
    "center": [
      0.02,
      0.12,
      0.6
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.04,
    "pupilShape": "Compound",
    "irisHex": "#facc15",
    "eyelidHex": "#334155",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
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


export const ASSET_ID = 'c8_end_prismhorn_monocular';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
const VOXEL_SIZE_M = 0.04; // 4.0cm per voxel (~2.8m long SS-tier abyssal crystal beast, ~1.9m tall)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Abyssal Indigo Carapace, Refraction Cyan-Violet Quartz & Golden Cyclops Eye
 * ========================================================================== */

const PAL = Object.freeze({
  armorDeep: 0x1e1b4b,
  armorMid: 0x312e81,
  hideMid: 0x3730a3,
  hideLight: 0x4338ca,
  bellyPale: 0xc7d2fe,
  bellyShade: 0xa5b4fc,
  underCore: 0x110f2c,
  prismDeep: 0x0891b2,
  prismMid: 0x06b6d4,
  prismBright: 0x22d3ee,
  prismCore: 0xa5f3fc,
  prismTip: 0xcffafe,
  amethystDeep: 0x6b21a8,
  amethystMid: 0x7e22ce,
  amethystBright: 0xc084fc,
  amethystTip: 0xd8b4fe,
  eyeGold: 0xfacc15,
  eyePale: 0xfef08a,
  eyeAmber: 0xdea84c,
  eyePupil: 0x0f172a,
  eyeGlint: 0xffffff,
  clawDark: 0x1e293b,
  clawEdge: 0x94a3b8,
  throat: 0x2e1042,
  palate: 0x581c87,
  gum: 0x6b21a8,
  tongue: 0x9333ea,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Heavy Contact Fit & Action Contracts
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
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.62,
  moodTint: Object.freeze([0.98, 0.80, 0.08]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'C', bone: 'head', bounds: { min: [-0.12, -0.04, 0.52], max: [0.16, 0.2, 0.68] }, center: [0.02, 0.08, 0.6], facing: [0, 0, 1], voxelSize: 0.04, pupilShape: 'Compound', irisHex: '#facc15', eyelidHex: '#334155', nocturnal: true },
]);

export const PRISM_MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'heavy',
  intelligenceTier: 'Medium',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 0.96,
  sway: 0.038,
  lateral: 0.024,
  counter: 0.048,
  tailLag: 0.34,
  crestLag: 0.16,
  breathHz: 0.34,
  breath: 0.015,
  curiosity: 0.22,
  windup: 0.42,
  strike: 0.17,
  recovery: 0.44,
});

export const PRISM_AVAILABLE_ACTIONS = Object.freeze([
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

export const PRISM_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.18, 0.22], ry: [-0.22, 0.22], rz: [-0.12, 0.12] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.3], ry: [-0.34, 0.34], rz: [-0.16, 0.16] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.2, 0.2], ry: [-0.26, 0.26], rz: [-0.14, 0.14] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.28, 0.3], ry: [-0.4, 0.4], rz: [-0.18, 0.18] }),
});

// Heavy quartz-armored quadruped axial profile [z, centreY, rx, ry] from tail (-34) to snout (+34)
const PRISM_SECTIONS = axialProfile([
  [-34, 19.0, 2.2, 2.2],
  [-24, 20.5, 4.6, 4.4],
  [-16, 22.0, 6.2, 5.8],
  [-8, 24.4, 11.4, 10.6],
  [4, 27.2, 13.0, 12.2],
  [14, 26.2, 11.0, 10.2],
  [20, 24.8, 9.6, 9.8],
  [26, 24.2, 8.6, 8.8],
  [36, 23.0, 5.4, 5.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const PRISM_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.04, 0.68]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Heavy Carapace, Refraction Quartz & Monocular Shading
 * ========================================================================== */

function shadePrismBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Pale lavender-quartz underbelly plates
  if (v < -0.38) {
    if (((z + 40) & 3) === 0) return PAL.bellyShade;
    return n > 0.45 ? PAL.bellyPale : PAL.bellyShade;
  }
  // Layered obsidian-indigo dorsal armor plates with cyan refraction seams
  if (v > 0.34) {
    if ((z + 40) % 6 === 0) return PAL.prismDeep;
    if ((z + 40) % 6 === 1 && Math.abs(u) < 0.38) return PAL.hideLight;
    return n > 0.5 ? PAL.armorMid : PAL.armorDeep;
  }
  // Flank hide with subtle amethyst/indigo facet mottling
  if (n > 0.84) return PAL.hideLight;
  if (((y + z) & 3) === 0) return PAL.armorMid;
  return n > 0.48 ? PAL.hideMid : PAL.armorMid;
}

function shadePrismHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y >= 28) return n > 0.5 ? PAL.armorDeep : PAL.armorMid;
  if (z >= 29) return n > 0.45 ? PAL.hideLight : PAL.hideMid;
  return n > 0.5 ? PAL.hideMid : PAL.armorMid;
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

function stampPrismCrystal(point, bx, by, bz, dx, dy, dz, len, rBase, colors) {
  const steps = Math.max(6, Math.ceil(len * 2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = bx + dx * len * t;
    const cy = by + dy * len * t;
    const cz = bz + dz * len * t;
    const r = Math.max(0.55, rBase * (1 - 0.78 * t));
    const col = t > 0.78 ? colors[2] : t > 0.35 ? colors[1] : colors[0];
    const rCeil = Math.ceil(r);
    for (let oz = -rCeil; oz <= rCeil; oz++) {
      for (let oy = -rCeil; oy <= rCeil; oy++) {
        for (let ox = -rCeil; ox <= rCeil; ox++) {
          const manhattan = Math.abs(ox) + Math.abs(oy) + Math.abs(oz);
          const euclid = Math.hypot(ox, oy, oz);
          if (0.55 * manhattan + 0.45 * euclid <= r * 1.15) {
            point(Math.round(cx + ox), Math.round(cy + oy), Math.round(cz + oz), col);
          }
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 23, 16];
  const mouth = oralSculpt(PRISM_SECTIONS, {
    hinge: jawHinge,
    lip: () => 24,
    tip: 36,
    baleen: false,
    skin: shadePrismHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: PRISM_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? PRISM_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? PRISM_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? PRISM_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isBeamCharge = clip === 'attack' || clip === 'roar' || clip === 'special';
      if (n.name === 'head') {
        n.rotation.x += isBeamCharge ? -0.14 + 0.04 * Math.sin(t * 7.0) : 0.03 * Math.sin(t * 2.0);
      }
      if (n.name === 'tail_1') {
        n.rotation.y += 0.16 * Math.sin(t * 2.8 - 0.6);
      }
    },
  });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Quartz-Armored Torso & 2-Segment Crystal-Spiked Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -16, to: -4, pivot: -10, bend: 0.18 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 16, pivot: -4, bend: 0.22 },
    { name: 'tail_0', parent: 'pelvis', from: -24, to: -15, pivot: -16, bend: 0.52 },
    { name: 'tail_1', parent: 'tail_0', from: -34, to: -24, pivot: -24, bend: 0.38 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(PRISM_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 6 : 4);
    const [pivotCy] = PRISM_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = PRISM_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = PRISM_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 6;
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 13;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ loft, point }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(PRISM_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadePrismBody(x, y, z, v, u, depth)
        );

        // Shoulder & dorsal staggered refraction quartz crystal clusters on torso
        if (name === 'torso') {
          const dorsalSpires = [
            { z: 12, xOff: 0, h: 9.0, r: 2.4, tiltZ: -0.25, cyan: true },
            { z: 6, xOff: 2.5, h: 10.5, r: 2.6, tiltZ: -0.32, cyan: true },
            { z: 0, xOff: 0, h: 8.5, r: 2.2, tiltZ: -0.38, cyan: true },
            { z: 9, xOff: 8.5, h: 7.5, r: 2.2, tiltZ: -0.22, cyan: false },
            { z: 2, xOff: 9.5, h: 6.8, r: 2.0, tiltZ: -0.3, cyan: false },
          ];
          for (const sp of dorsalSpires) {
            const [cy, , ry] = PRISM_SECTIONS(sp.z);
            const sides = sp.xOff === 0 ? [0] : [-1, 1];
            for (const s of sides) {
              const bx = s * sp.xOff;
              const by = cy + ry * (sp.xOff > 6 ? 0.62 : 0.88);
              const dx = s * (sp.xOff > 6 ? 0.45 : 0.14);
              const cols = sp.cyan
                ? [PAL.prismDeep, PAL.prismBright, PAL.prismTip]
                : [PAL.amethystDeep, PAL.amethystMid, PAL.amethystTip];
              stampPrismCrystal(point, bx, by, sp.z, dx, 0.92, sp.tiltZ, sp.h, sp.r, cols);
            }
          }
          // Heavy armored indigo pauldrons framing the shoulder quartz clusters
          for (const s of [-1, 1]) {
            fillEllipsoid(point, s * 11.2, 26.5, 8.5, 3.6, 5.4, 5.2, (x, y, z) =>
              hash3(x, y, z) > 0.55 ? PAL.armorDeep : PAL.armorMid
            );
          }
        }

        // Haunch dorsal crystal ridge on pelvis
        if (name === 'pelvis') {
          const [cy, , ry] = PRISM_SECTIONS(-8);
          stampPrismCrystal(
            point,
            0,
            cy + ry * 0.86,
            -8,
            0,
            0.9,
            -0.44,
            7.2,
            2.1,
            [PAL.prismDeep, PAL.prismMid, PAL.prismCore]
          );
          for (const s of [-1, 1]) {
            stampPrismCrystal(
              point,
              s * 6.5,
              cy + ry * 0.55,
              -11,
              s * 0.42,
              0.78,
              -0.45,
              5.2,
              1.6,
              [PAL.amethystDeep, PAL.amethystBright, PAL.amethystTip]
            );
          }
        }

        // Crystal-spiked counterweight blades on tail_0 and tail_1
        if (name === 'tail_0') {
          const [cy, , ry] = PRISM_SECTIONS(-20);
          stampPrismCrystal(
            point,
            0,
            cy + ry * 0.8,
            -20,
            0,
            0.85,
            -0.52,
            5.0,
            1.5,
            [PAL.prismDeep, PAL.prismBright, PAL.prismTip]
          );
        }
        if (name === 'tail_1') {
          stampPrismCrystal(
            point,
            0,
            19.5,
            -31,
            0,
            0.42,
            -0.9,
            6.5,
            1.9,
            [PAL.prismDeep, PAL.prismBright, PAL.prismTip]
          );
          for (const s of [-1, 1]) {
            stampPrismCrystal(
              point,
              s * 1.8,
              19.0,
              -29,
              s * 0.52,
              0.35,
              -0.78,
              4.8,
              1.3,
              [PAL.amethystDeep, PAL.amethystBright, PAL.amethystTip]
            );
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Cyclopean Monocular Compound Eye, Towering 3-Pronged Prism Horn & Upper Jaw
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(PRISM_SECTIONS, 16, -1, 0.26, 4);
  sculptMatBone(
    rigHandle,
    'head',
    'torso',
    [0, 26, 16],
    [evenLo(-12), evenLo(16), evenLo(headPlug.from - 2)],
    [12, 49, 40],
    ({ loft, point, clear }) => {
      headPlug.draw(loft, PAL.underCore);
      // Solid cranial throat seal behind jaw hinge before oral carving
      fillEllipsoid(point, 0, 23.5, 17.0, 7.6, 6.6, 4.2, () => PAL.throat);
      loft(PRISM_SECTIONS, 16, 36, (x, y, z, v, u, depth) =>
        mouth.upper(x, y, z, v, u, depth)
      );

      // Armored cranial crown & occipital brow ridge (kept above vaulted palate y >= 28)
      fillEllipsoid(point, 0, 31.2, 22.0, 8.8, 4.4, 7.2, (x, y, z) =>
        y >= 28 ? (hash3(x, y, z) > 0.5 ? PAL.armorDeep : PAL.armorMid) : null
      );

      // Armored forehead brow socket housing the giant centered monocular compound eye
      fillEllipsoid(point, 0, 29.2, 28.2, 4.6, 3.8, 2.6, (x, y) => (y >= 26 ? PAL.armorDeep : null));

      // Option B micro-recessed giant cyclopean compound eye (cohesive wide glowing iris + compact central pupil + raised brow shutter)
      for (let y = 25; y <= 32; y++) {
        for (let x = -4; x <= 4; x++) {
          for (let z = 29; z <= 33; z++) clear(x, y, z);
        }
      }
      for (let y = 26; y <= 31; y++) {
        for (let x = -4; x <= 4; x++) {
          const r2 = (x * x) / 18.0 + ((y - 28.5) * (y - 28.5)) / 9.2;
          if (r2 <= 1.0) {
            point(x, y, 28, 0x0f172a);
            const zFront = Math.round(30.4 + Math.sqrt(Math.max(0, 1 - r2)) * 1.4);
            let col = PAL.eyeGold;
            if (r2 > 0.78) col = PAL.eyeAmber;
            else if (((Math.abs(x) + Math.abs(y)) & 1) === 0) col = PAL.eyePale;
            if (x === 0 && (y === 28 || y === 29)) col = PAL.eyePupil;
            for (let z = 29; z <= zFront; z++) {
              point(x, y, z, col, 'eye_cornea');
            }
          }
        }
      }
      point(-1, 30, 31, PAL.eyeGlint, 'eye_cornea');
      point(-2, 29, 31, PAL.eyeGlint, 'eye_cornea');
      // Raised armored upper eyelid brow rim (y = 32 only, leaving full cyclops eye unobstructed)
      for (let x = -4; x <= 4; x++) {
        if (x * x <= 14) {
          point(x, 32, 30, 0x334155, 'eyelid_skin');
          point(x, 32, 31, 0x334155, 'eyelid_skin');
        }
      }

      // Towering 3-pronged faceted cyan-violet refraction prism horn above the cyclops eye
      stampPrismCrystal(
        point,
        0,
        32.5,
        24.5,
        0,
        0.9,
        0.44,
        15.0,
        3.2,
        [PAL.prismDeep, PAL.prismBright, PAL.prismTip]
      );
      for (const s of [-1, 1]) {
        stampPrismCrystal(
          point,
          s * 3.4,
          31.5,
          23.5,
          s * 0.48,
          0.84,
          0.26,
          10.5,
          2.2,
          [PAL.amethystDeep, PAL.amethystBright, PAL.amethystTip]
        );
      }

      // Armored cheek crests & sealed cranial throat core
      for (const s of [-1, 1]) {
        fillEllipsoid(point, s * 7.6, 25.0, 22.0, 2.2, 2.8, 3.6, () => PAL.armorMid);
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Articulated Lithovore Crystal-Crushing Lower Mandible
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-11), evenLo(12), evenLo(14)],
    [11, 28, 38],
    ({ loft, point, rod }) => {
      loft(PRISM_SECTIONS, jawHinge[2], 36, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. FOUR HEAVY ARMORED CLAWED LEGS (y = 0 grounded on LOD0 & LOD1)
  // --------------------------------------------------------------------------
  const legs = [
    { id: 'FL', parent: 'torso', side: -1, hipX: -10, hipZ: 9, hipY: 20, kneeY: 10, ankleY: 4 },
    { id: 'FR', parent: 'torso', side: 1, hipX: 10, hipZ: 9, hipY: 20, kneeY: 10, ankleY: 4 },
    { id: 'BL', parent: 'pelvis', side: -1, hipX: -10, hipZ: -10, hipY: 20, kneeY: 10, ankleY: 4 },
    { id: 'BR', parent: 'pelvis', side: 1, hipX: 10, hipZ: -10, hipY: 20, kneeY: 10, ankleY: 4 },
  ];

  for (const leg of legs) {
    const isFront = leg.id.startsWith('F');
    const uName = `leg_${leg.id}_upper`;
    const lName = `leg_${leg.id}_lower`;
    const fName = `foot_${leg.id}`;

    part(
      uName,
      leg.parent,
      [leg.hipX, leg.hipY, leg.hipZ],
      [evenLo(leg.hipX - 6), evenLo(leg.kneeY - 2), evenLo(leg.hipZ - 6)],
      [leg.hipX + 6, leg.hipY + 6, leg.hipZ + 6],
      ({ point }) => {
        for (let y = leg.kneeY - 2; y <= leg.hipY + 4; y++) {
          const t = (y - leg.kneeY) / (leg.hipY - leg.kneeY);
          const rx = 3.2 + 1.4 * Math.max(0, t);
          const rz = 3.4 + 1.6 * Math.max(0, t);
          const cz = leg.hipZ + (isFront ? 0.5 * (1 - t) : -0.6 * (1 - t));
          for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
            for (let x = Math.floor(leg.hipX - rx); x <= Math.ceil(leg.hipX + rx); x++) {
              const dx = (x - leg.hipX) / rx;
              const dz = (z - cz) / rz;
              if (dx * dx + dz * dz <= 1.0) {
                const isOuterArmor = (x - leg.hipX) * leg.side > 0.6;
                const col = isOuterArmor
                  ? hash3(x, y, z) > 0.5
                    ? PAL.armorDeep
                    : PAL.armorMid
                  : PAL.hideMid;
                point(x, y, z, col);
              }
            }
          }
        }
        stampPrismCrystal(
          point,
          leg.hipX + leg.side * 3.0,
          leg.kneeY + 3,
          leg.hipZ,
          leg.side * 0.7,
          0.5,
          -0.2,
          3.4,
          1.2,
          [PAL.prismDeep, PAL.prismBright, PAL.prismCore]
        );
      }
    );

    part(
      lName,
      uName,
      [leg.hipX, leg.kneeY, leg.hipZ],
      [evenLo(leg.hipX - 5), evenLo(leg.ankleY - 2), evenLo(leg.hipZ - 5)],
      [leg.hipX + 5, leg.kneeY + 3, leg.hipZ + 5],
      ({ point }) => {
        for (let y = leg.ankleY - 1; y <= leg.kneeY + 2; y++) {
          const t = (y - leg.ankleY) / (leg.kneeY - leg.ankleY);
          const rx = 2.9 + 0.6 * Math.max(0, t);
          const rz = 3.0 + 0.6 * Math.max(0, t);
          for (let z = Math.floor(leg.hipZ - rz); z <= Math.ceil(leg.hipZ + rz); z++) {
            for (let x = Math.floor(leg.hipX - rx); x <= Math.ceil(leg.hipX + rx); x++) {
              const dx = (x - leg.hipX) / rx;
              const dz = (z - leg.hipZ) / rz;
              if (dx * dx + dz * dz <= 1.0) {
                const col = ((y + z) & 3) === 0 ? PAL.armorDeep : PAL.armorMid;
                point(x, y, z, col);
              }
            }
          }
        }
      }
    );

    part(
      fName,
      lName,
      [leg.hipX, leg.ankleY, leg.hipZ],
      [evenLo(leg.hipX - 5), 0, evenLo(leg.hipZ - 5)],
      [leg.hipX + 5, leg.ankleY + 2, leg.hipZ + 7],
      ({ point }) => {
        for (let y = 0; y <= leg.ankleY + 1; y++) {
          const rx = y <= 1 ? 3.8 : 3.2;
          const rz = y <= 1 ? 4.2 : 3.4;
          const cz = leg.hipZ + (y <= 1 ? 0.8 : 0.2);
          for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
            for (let x = Math.floor(leg.hipX - rx); x <= Math.ceil(leg.hipX + rx); x++) {
              const dx = (x - leg.hipX) / rx;
              const dz = (z - cz) / rz;
              if (dx * dx + dz * dz <= 1.0) {
                point(x, y, z, y <= 1 ? PAL.armorDeep : PAL.armorMid);
              }
            }
          }
        }
        // Three armored claws extending forward along the ground plane (y = 0..2)
        for (const ox of [-2, 0, 2]) {
          for (let z = leg.hipZ + 3; z <= leg.hipZ + 6; z++) {
            const topY = z === leg.hipZ + 6 ? 1 : 2;
            for (let y = 0; y <= topY; y++) {
              point(leg.hipX + ox, y, z, z >= leg.hipZ + 5 ? PAL.clawEdge : PAL.clawDark);
            }
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Module Exports
 * ========================================================================== */

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  endgameSpeciesSlug: 'prismhorn_monocular',
  variantClassification: 'abyssal_apex',
  habitatBiome: 'refraction_quartz_abyss',
  threatTier: 'SS',
  name: '晶角独目兽',
  nameEn: 'Prismhorn Monocular Beast',
  lore: '栖息深层折光晶洞的四足重甲异兽，额心巨型复眼借头顶棱晶角聚光灼敌，趁晶角过热暗淡时钝击可断折光角。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  archetypeClass: IsekaiMonsterEcologyArchetypeBase,
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  weaknessDamageType: 'bludgeoning_thunder',
  primaryStratumIndex: 5,
  dietCategory: 'lithovore',
  trophicTier: 5,
  circadianHabit: 'subterranean_aseasonal',
  tags: Object.freeze(['monster', 'subspecies', 'endgame', 'prismhorn_monocular', 'prism_quadruped']),
  contractVersion: CONTRACT_VERSION,
  canonicalUnits: CANONICAL_UNITS,
  canonicalCoordinates: CANONICAL_COORDINATES,
  surfaceMaster: MASTER,
  surfacePaint: paint,
  motionProfile: PRISM_MOTION_PROFILE,
  motionFit: PRISM_MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: PRISM_AVAILABLE_ACTIONS,
  buildVisual,
  createInstance(ctx = {}) {
    return _w7bAttachContracts(buildVisual(ctx));
  },
  build(ctx = {}) {
    return _w7bAttachContracts(buildVisual(ctx));
  },
});

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
