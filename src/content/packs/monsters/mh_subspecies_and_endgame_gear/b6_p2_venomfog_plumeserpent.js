/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_venomfog_plumeserpent.js
 * S5_PHASE2 Wave P2F48 Seat neon04:
 * `c8_end_venomfog_plumeserpent` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 毒雾飞羽蛇 / Venomfog Plumed Serpent (Endgame S-Tier Elemental Subspecies Colossal Winged Serpent).
 *
 * Creature V3.2 upgrades:
 * - Colossal rainforest miasma winged serpent lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) along a 7-segment flexible serpentine spine (`tail_3 -> tail_2 -> tail_1
 *   -> tail_0 -> pelvis -> torso -> neck_0 -> head`) with ornate fanned violet-emerald tail plumes.
 * - Rearing hooded emerald-scale neck displaying an inflated glowing violet-lime toxic venom throat
 *   sac, swept royal-violet and emerald feathered crown crest, glowing venom-lime eyes, and
 *   articulated fanged serpent jaws via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`, `mouth.condyle`, `mouth.dentition`).
 * - Mandatory 4-segment articulated folding plumed wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`) with
 *   royal amethyst primary plumage and glowing emerald-cyan miasma trailing edges.
 * - Grounded ventral coil resting strictly flush at `y = 0` on both LOD0 and LOD1, wired to
 *   `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'gel'`, `base` contact).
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

export const ASSET_ID = 'c8_end_venomfog_plumeserpent';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
const VOXEL_SIZE_M = 0.032; // 3.2cm per voxel (~4.3m wingspan, ~3.6m coiled length S-tier colossal serpent)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Rainforest Emerald Scales, Royal Amethyst Plumes & Glowing Venom Sac
 * ========================================================================== */

const PAL = Object.freeze({
  emeraldDeep: 0x064e3b,
  emeraldMid: 0x065f46,
  emeraldBright: 0x10b981,
  emeraldRim: 0x34d399,
  bellyMint: 0xa7f3d0,
  bellyShade: 0x6ee7b7,
  underCore: 0x042f2e,
  violetDeep: 0x581c87,
  violetMid: 0x7e22ce,
  violetBright: 0xa855f7,
  violetGlow: 0xd8b4fe,
  venomLime: 0xa3e635,
  venomCore: 0xd9f99d,
  eyeLime: 0x84cc16,
  eyePupil: 0x0f172a,
  eyeGlint: 0xffffff,
  throat: 0x3b0764,
  palate: 0x6b21a8,
  gum: 0x7e22ce,
  tongue: 0xc026d3,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Serpentine Contact Fit & Action Contracts
 * ========================================================================== */

export const SERPENT_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'prowl',
  strideHz: 1.05,
  sway: 0.16,
  lateral: 0.045,
  counter: 0.055,
  tailLag: 0.72,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.018,
  curiosity: 0.28,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.38,
});

export const SERPENT_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'fly_flap',
  'fly_glide',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const SERPENT_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.26, 0.3], ry: [-0.36, 0.36], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.32], ry: [-0.42, 0.42], rz: [-0.2, 0.2] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.14, 0.18], ry: [-0.32, 0.32], rz: [-0.14, 0.14] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.14, 0.18], ry: [-0.36, 0.36], rz: [-0.14, 0.14] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.16, 0.2], ry: [-0.4, 0.4], rz: [-0.16, 0.16] }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.18, 0.22], ry: [-0.42, 0.42], rz: [-0.16, 0.16] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.38, 0.38], ry: [-0.46, 0.46], rz: [-1.05, 0.9] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.38, 0.38], ry: [-0.46, 0.46], rz: [-0.9, 1.05] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.34, 0.34], ry: [-0.4, 0.4], rz: [-0.85, 0.85] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.34, 0.34], ry: [-0.4, 0.4], rz: [-0.85, 0.85] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.3, 0.3], ry: [-0.36, 0.36], rz: [-0.78, 0.78] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.3, 0.3], ry: [-0.36, 0.36], rz: [-0.78, 0.78] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.68, 0.68] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.68, 0.68] }),
});

// Grounded serpentine coil rearing into winged chest, venom-sac neck & crested head [z, centreY, rx, ry]
const SERPENT_SECTIONS = axialProfile([
  [-62, 4.2, 2.2, 2.0],
  [-50, 5.2, 4.0, 3.6],
  [-38, 6.4, 5.8, 5.2],
  [-26, 7.6, 7.6, 6.8],
  [-14, 8.0, 9.2, 8.0],
  [2, 8.5, 9.8, 8.5],
  [10, 15.5, 9.6, 8.8],
  [16, 23.5, 9.2, 8.6],
  [22, 30.5, 8.6, 8.4],
  [26, 33.5, 8.8, 8.6],
  [34, 33.8, 7.8, 7.6],
  [44, 33.0, 5.0, 5.2],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SERPENT_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.56]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Emerald Scale, Glowing Venom Throat Sac & Plume Shading
 * ========================================================================== */

function shadeSerpentBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Glowing inflated violet-lime toxic venom sac along the rearing throat/neck belly (z: 10..26)
  if (v < -0.25 && z >= 10 && z <= 26) {
    if (((y + z) & 3) === 0) return PAL.venomLime;
    return Math.abs(u) < 0.45 ? PAL.violetBright : PAL.violetMid;
  }
  // Pale mint-jade ventral serpent belly plates
  if (v < -0.3) {
    if (((z + 80) & 3) === 0) return PAL.bellyShade;
    return n > 0.45 ? PAL.bellyMint : PAL.bellyShade;
  }
  // Royal violet & emerald banded dorsal ridge scales
  if (v > 0.36) {
    if ((z + 80) % 6 === 0) return PAL.violetMid;
    if ((z + 80) % 6 === 1 && Math.abs(u) < 0.35) return PAL.emeraldRim;
    return n > 0.5 ? PAL.emeraldMid : PAL.emeraldDeep;
  }
  // Iridescent emerald-jade flank scales
  if (n > 0.78) return PAL.emeraldRim;
  if (((y + z) & 3) === 0) return PAL.emeraldDeep;
  return n > 0.45 ? PAL.emeraldBright : PAL.emeraldMid;
}

function shadeSerpentHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y >= 38) return n > 0.5 ? PAL.violetMid : PAL.emeraldDeep;
  if (z >= 38) return n > 0.45 ? PAL.emeraldBright : PAL.emeraldMid;
  return n > 0.5 ? PAL.emeraldMid : PAL.emeraldDeep;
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

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 32, 26];
  const mouth = oralSculpt(SERPENT_SECTIONS, {
    hinge: jawHinge,
    lip: () => 33,
    tip: 44,
    baleen: false,
    skin: shadeSerpentHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: SERPENT_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? SERPENT_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SERPENT_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SERPENT_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFlap = clip === 'fly_flap' || clip === 'attack_wing_gust' || clip === 'attack' || clip === 'roar' || clip === 'special';
      const isGlide = clip === 'fly_glide';

      // Continuous serpentine wave across flexible tail chain
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.slice(5)) || 0;
        const amp = isFlap ? 0.24 : 0.18;
        n.rotation.y += amp * Math.sin(t * 3.0 - idx * 0.7);
      }

      // 4-segment articulated feathered wing flapping & folding
      if (n.name.startsWith('wing_')) {
        const isL = n.name.startsWith('wing_L_');
        const side = isL ? 1 : -1;
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = isFlap
            ? side * (0.16 + 0.52 * Math.sin(t * 6.4))
            : isGlide
              ? side * 0.1
              : side * (-0.3 + 0.08 * Math.sin(t * 2.1));
          n.rotation.y = isFlap ? side * -0.12 : isGlide ? 0 : side * 0.18;
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = isFlap
            ? side * (0.32 * Math.sin(t * 6.4 - 0.45))
            : isGlide
              ? side * -0.05
              : side * (0.22 + 0.05 * Math.sin(t * 2.1));
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = isFlap
            ? side * (0.26 * Math.sin(t * 6.4 - 0.85))
            : isGlide
              ? side * -0.06
              : side * -0.28;
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = isFlap
            ? side * (0.22 * Math.sin(t * 6.4 - 1.2))
            : isGlide
              ? side * 0.08
              : side * -0.16;
        }
      }
    },
  });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. MULTI-SEGMENT FLEXIBLE SERPENTINE SPINE (7 continuous axial segments)
  //    tail_3 -> tail_2 -> tail_1 -> tail_0 -> pelvis -> torso -> neck_0 -> head
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -14, to: 2, pivot: -6, bend: 0.18 },
    { name: 'torso', parent: 'pelvis', from: 2, to: 16, pivot: 2, bend: 0.24 },
    { name: 'neck_0', parent: 'torso', from: 16, to: 26, pivot: 16, bend: 0.32 },
    { name: 'tail_0', parent: 'pelvis', from: -26, to: -13, pivot: -14, bend: 0.36 },
    { name: 'tail_1', parent: 'tail_0', from: -38, to: -25, pivot: -26, bend: 0.38 },
    { name: 'tail_2', parent: 'tail_1', from: -50, to: -37, pivot: -38, bend: 0.4 },
    { name: 'tail_3', parent: 'tail_2', from: -62, to: -49, pivot: -50, bend: 0.42 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(SERPENT_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 5 : 4);
    const [pivotCy] = SERPENT_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (name === 'tail_3' ? 14 : 4), plug?.from ?? from));
    const zHi = Math.max(to + (name === 'neck_0' ? 6 : 4), plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = SERPENT_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = SERPENT_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (name === 'tail_3' ? 14 : 6);
    const yLo = name === 'pelvis' ? 0 : evenLo(Math.max(0, Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4));
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 7;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ loft, point }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(SERPENT_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeSerpentBody(x, y, z, v, u, depth)
        );

        // Grounded flat ventral coil pad on pelvis strictly flush at y = 0..1 on both LOD0 & LOD1
        if (name === 'pelvis') {
          for (let z = -12; z <= 0; z++) {
            for (let x = -7; x <= 7; x++) {
              if ((x * x) / 49 + ((z + 6) * (z + 6)) / 36 <= 1.0) {
                point(x, 0, z, PAL.bellyMint);
                point(x, 1, z, PAL.bellyShade);
              }
            }
          }
        }

        // Inflated pulsing violet-lime toxic venom throat sac & feathered collar on neck_0
        if (name === 'neck_0') {
          fillEllipsoid(point, 0, 23.0, 24.5, 6.2, 5.4, 4.6, (x, y, z) => {
            const r = Math.hypot(x / 6.2, (y - 23.0) / 5.4);
            if (r > 0.78 && ((y + z) & 1) === 0) return PAL.venomLime;
            if (r < 0.45) return PAL.venomCore;
            return ((x + y) & 1) === 0 ? PAL.violetBright : PAL.violetGlow;
          });
          // Feathered emerald-violet cobra-hood frills flanking the rearing neck
          for (const s of [-1, 1]) {
            for (let z = 18; z <= 25; z++) {
              const [cy] = SERPENT_SECTIONS(z);
              for (let dx = 7; dx <= 11; dx++) {
                const col = dx >= 10 ? PAL.emeraldRim : dx >= 9 ? PAL.violetBright : PAL.violetDeep;
                point(s * dx, Math.round(cy + 1), z, col);
                point(s * dx, Math.round(cy + 2), z, col);
              }
            }
          }
        }

        // Continuous smooth violet-emerald dorsal feather keel along torso & tail_0..tail_2
        if (name === 'torso' || name === 'tail_0' || name === 'tail_1' || name === 'tail_2') {
          for (let z = from; z <= to; z++) {
            const [cy, , ry] = SERPENT_SECTIONS(z);
            const topY = Math.round(cy + ry);
            const h = name === 'torso' ? 2 : 1;
            for (let dy = 0; dy <= h; dy++) {
              const col = dy === h ? ((z & 1) === 0 ? PAL.venomLime : PAL.violetBright) : PAL.emeraldRim;
              point(0, topY + dy, z, col);
            }
          }
        }

        // Ornate fanned violet-emerald plumed serpent tail-fan on tail_3
        if (name === 'tail_3') {
          for (const s of [-1, 1]) {
            for (let i = 0; i <= 18; i++) {
              const t = i / 18;
              const z = Math.round(-54 - t * 18);
              const xInner = Math.round(s * (0.5 + t * 2.5));
              const xOuter = Math.round(s * (2.5 + t * 11.5));
              const y = Math.round(4.5 + t * 2.5);
              const xLo = Math.min(xInner, xOuter);
              const xHi = Math.max(xInner, xOuter);
              for (let x = xLo; x <= xHi; x++) {
                const isRim = x === xLo || x === xHi || i >= 16;
                const col = isRim
                  ? PAL.venomLime
                  : i >= 11
                    ? PAL.emeraldRim
                    : ((Math.abs(x) + i) & 1) === 0
                      ? PAL.violetBright
                      : PAL.violetMid;
                point(x, y, z, col);
                point(x, y - 1, z, PAL.violetDeep);
              }
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Swept Violet-Emerald Plumed Crown Crest, Venom Eyes & Upper Jaw
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(SERPENT_SECTIONS, 26, -1, 0.34, 4);
  part(
    'head',
    'neck_0',
    [0, 34, 26],
    [evenLo(-13), evenLo(24), evenLo(14)],
    [13, 52, 47],
    ({ loft, point, rod }) => {
      headPlug.draw(loft, PAL.underCore);
      // Generous solid cranial throat housing behind jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 32.5, 25.0, 9.2, 8.8, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(SERPENT_SECTIONS, 26, 44, (x, y, z, v, u, depth) =>
        mouth.upper(x, y, z, v, u, depth)
      );

      // Swept royal-violet & emerald-lime plumed serpent crown crest
      rod(
        [
          [0, 41.0, 31.0, 2.0],
          [0, 46.5, 24.5, 1.6],
          [0, 50.5, 17.5, 1.0],
        ],
        (x, y, z) => (z <= 20 ? PAL.venomLime : y >= 45 ? PAL.violetBright : PAL.violetMid)
      );
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 4.5, 40.0, 30.0, 1.7],
            [s * 8.5, 44.5, 23.0, 1.3],
            [s * 11.2, 47.5, 16.5, 0.9],
          ],
          (x, y, z) => (z <= 19 ? PAL.emeraldRim : y >= 43 ? PAL.violetGlow : PAL.emeraldBright)
        );
        // Glowing venom-lime serpent eyes with vertical slit pupil
        point(s * 7, 36, 34, PAL.eyeLime);
        point(s * 7, 36, 35, PAL.eyePupil);
        point(s * 7, 37, 35, PAL.eyeGlint);
        point(s * 8, 36, 34, PAL.venomCore);
        for (let bz = 32; bz <= 36; bz++) {
          point(s * 7, 38, bz, PAL.violetMid);
        }
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Articulated Fanged Serpent Lower Mandible
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(22), evenLo(20)],
    [10, 38, 46],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(SERPENT_SECTIONS, jawHinge[2], 44, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. MANDATORY 4-SEGMENT ARTICULATED VIOLET-EMERALD PLUMED WINGS:
  //    wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 8;
    const x1 = s * 22;
    const x2 = s * 37;
    const x3 = s * 52;
    const x4 = s * 66;

    // Segment 1: wing shoulder (emerald-scaled leading spar & deep amethyst coverts)
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 22, 12],
      [evenLo(Math.min(x0, x1) - 4), evenLo(16), evenLo(-2)],
      [Math.max(x0, x1) + 4, 28, 19],
      ({ point, rod }) => {
        rod(
          [
            [x0, 22, 12, 3.6],
            [x1, 24, 10, 3.1],
          ],
          (x, y) => (y >= 24 ? PAL.emeraldBright : PAL.emeraldDeep)
        );
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
          for (let z = 1; z <= 14; z++) {
            const col = z <= 3 ? PAL.emeraldRim : z >= 10 ? PAL.emeraldDeep : PAL.violetDeep;
            point(x, 22, z, PAL.violetDeep);
            point(x, 23, z, col);
            point(x, 24, z, z >= 11 ? PAL.emeraldBright : col);
          }
        }
      }
    );

    // Segment 2: wing inner (royal violet secondary plumage with emerald miasma band)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 24, 10],
      [evenLo(Math.min(x1, x2) - 4), evenLo(18), evenLo(-9)],
      [Math.max(x1, x2) + 4, 29, 17],
      ({ point, rod }) => {
        rod(
          [
            [x1, 24, 10, 3.0],
            [x2, 26, 9, 2.5],
          ],
          PAL.emeraldBright
        );
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          for (let z = -6; z <= 13; z++) {
            let col = PAL.violetMid;
            if (z <= -4) col = PAL.emeraldRim;
            else if (z <= 0) col = PAL.violetBright;
            else if (z <= 4) col = PAL.violetMid;
            else if (z >= 9) col = PAL.emeraldDeep;
            point(x, 24, z, PAL.violetDeep);
            point(x, 25, z, col);
          }
        }
      }
    );

    // Segment 3: wing wrist (serrated royal-violet & emerald-lime primary plumes)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 26, 9],
      [evenLo(Math.min(x2, x3) - 4), evenLo(20), evenLo(-11)],
      [Math.max(x2, x3) + 4, 30, 15],
      ({ point, rod }) => {
        rod(
          [
            [x2, 26, 9, 2.4],
            [x3, 27, 6, 1.9],
          ],
          PAL.emeraldBright
        );
        for (let x = Math.min(x2, x3); x <= Math.max(x2, x3); x++) {
          const t = Math.abs(x - x2) / Math.max(1, Math.abs(x3 - x2));
          const serration = Math.abs(x) % 3 === 0 ? -2 : 0;
          const zMin = Math.round(-7 + t * 3) + serration;
          for (let z = zMin; z <= 11; z++) {
            const col =
              z <= zMin + 2
                ? PAL.venomLime
                : z <= 1
                  ? PAL.emeraldRim
                  : z <= 5
                    ? PAL.violetBright
                    : PAL.violetMid;
            point(x, 25, z, PAL.violetDeep);
            point(x, 26, z, col);
          }
        }
      }
    );

    // Segment 4: wing tip (long miasma-scattering emerald & violet primary pinions)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 27, 6],
      [evenLo(Math.min(x3, x4) - 3), evenLo(21), evenLo(-7)],
      [Math.max(x3, x4) + 3, 30, 12],
      ({ point, rod }) => {
        rod(
          [
            [x3, 27, 6, 1.8],
            [x4, 28, 2, 1.0],
          ],
          PAL.emeraldRim
        );
        for (let x = Math.min(x3, x4); x <= Math.max(x3, x4); x++) {
          const t = Math.abs(x - x3) / Math.max(1, Math.abs(x4 - x3));
          const zMin = Math.round(-4 + t * 5);
          const zMax = Math.round(9 - t * 5);
          for (let z = zMin; z <= zMax; z++) {
            const col = z <= zMin + 2 || t > 0.72 ? PAL.venomLime : PAL.violetGlow;
            point(x, 26, z, PAL.emeraldRim);
            point(x, 27, z, col);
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

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  endgameSpeciesSlug: 'venomfog_plumeserpent',
  variantClassification: 'elemental_subspecies',
  habitatBiome: 'miasma_sinkhole_canopy',
  threatTier: 'S',
  name: '毒雾飞羽蛇',
  nameEn: 'Venomfog Plumed Serpent',
  lore: '盘踞雨林瘴气天坑的羽翼蛇龙亚种，振羽散播紫绿腐毒浓雾，趁其昂首吸气鼓喉瞬间火矢射穿颈腹可取剧毒囊。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  archetypeClass: IsekaiMonsterEcologyArchetypeBase,
  rigCategory: 'aquatic',
  sizeTier: 'colossal_megafauna',
  voxelSizeMeters: VOXEL_SIZE_M,
  weaknessDamageType: 'fire_piercing',
  primaryStratumIndex: 4,
  dietCategory: 'carnivore',
  trophicTier: 5,
  circadianHabit: 'crepuscular',
  tags: Object.freeze(['monster', 'subspecies', 'endgame', 'venomfog_plumeserpent', 'plumed_serpent']),
  contractVersion: CONTRACT_VERSION,
  canonicalUnits: CANONICAL_UNITS,
  canonicalCoordinates: CANONICAL_COORDINATES,
  surfaceMaster: MASTER,
  surfacePaint: paint,
  motionProfile: SERPENT_MOTION_PROFILE,
  motionFit: SERPENT_MOTION_FIT,
  availableActions: SERPENT_AVAILABLE_ACTIONS,
  buildVisual,
  createInstance(ctx = {}) {
    return buildVisual(ctx);
  },
  build(ctx = {}) {
    return buildVisual(ctx);
  },
});

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
