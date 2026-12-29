/**
 * @file src/content/packs/fauna/b6_p2_tree_sparrow.js
 * S5_PHASE2 | Wave P2F10 | Seat neon04
 *
 * Asset: `c2_fauna_tree_sparrow`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 树麻雀 / Tree Sparrow
 *
 * V3.2 Woodland Songbird Craft & Rig Highlights:
 * - Agile Eurasian Tree Sparrow lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   deep chestnut-brown crown and nape, snow-white cheeks with signature jet-black ear spots
 *   and black throat bib, warm tawny streaked mantle, soft buff-cream belly, notched forked tail
 *   (`tail_0`), and stout conical seed-eating bill (`oralSculpt`, `oral: mouth.meta`) with `jaw`.
 * - Strict 4-segment articulated avian wings (`wing_L/R_shoulder -> inner -> wrist -> tip`)
 *   with warm chestnut coverts, crisp pale wing-bars, and dark sepia primary pinions.
 * - Slender perching legs and 4-toe gripping claws (`leg_L/R_upper -> leg_L/R_lower -> foot_L/R`)
 *   resting flush at y = 0 on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`)
 *   and bipedal `motionFit` (`preset: 'avian'`, L/R contacts + `muzzle` beak anchor).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_tree_sparrow';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE_M = 0.008;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Eurasian Tree Sparrow palette (never 0)
const PAL = Object.freeze({
  // Deep chestnut-brown crown & nape
  crownDark: 0x5c2618,
  crownMid: 0x7a3420,
  crownWarm: 0x94452b,
  // Snow-white cheeks & collar sides
  cheekWhite: 0xf4f1e8,
  cheekCream: 0xe6e0d2,
  // Signature jet-black ear patch, lores & throat bib
  spotBlack: 0x18181c,
  bibCharcoal: 0x26262c,
  // Warm tawny-brown streaked mantle & back
  backWarm: 0x9e6e44,
  backBuff: 0xb8895a,
  backStreak: 0x3b271a,
  rumpTawny: 0x8d633e,
  // Soft buff-grey breast & pale cream belly
  breastBuff: 0xd4cbbd,
  bellyCream: 0xe8e2d5,
  flankWarm: 0xc2b39c,
  underCore: 0x6e5c4d,
  // Wings: chestnut coverts, pale wing-bars, dark sepia flight feathers
  wingCovert: 0x804328,
  wingBar: 0xf2ede0,
  flightDark: 0x362b24,
  flightEdge: 0x7d5d3f,
  // Notched sepia-brown tail feathers
  tailDark: 0x3d3026,
  tailMid: 0x5c4738,
  tailEdge: 0x856a52,
  // Conical seed-eating bill
  beakDark: 0x2a282c,
  beakMid: 0x454147,
  beakBase: 0x635b52,
  // Glossy dark eyes & glint
  eyeDark: 0x151314,
  eyeGlint: 0xe8eef5,
  // Slender pinkish-tan perching legs & claws
  legTan: 0xb58668,
  legShadow: 0x8f664d,
  clawDark: 0x3b302a,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0xb55d62,
  tongue: 0xd97a7e,
});

function shadeSparrowHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);

  // Conical dark horn-slate seed-eating bill (z >= 22)
  if (z >= 22) {
    if (z >= 26) return PAL.beakDark;
    if (y >= 26) return PAL.beakDark;
    return z <= 22 ? PAL.beakBase : PAL.beakMid;
  }

  // Deep chestnut-brown crown & nape (upper cap y >= 29, or rear crown y >= 27 && z <= 14)
  if (y >= 29 || (y >= 27 && z <= 14)) {
    if (n > 0.65) return PAL.crownWarm;
    return n > 0.3 ? PAL.crownMid : PAL.crownDark;
  }

  // Signature black throat bib on front-under chin (z >= 14, y <= 24, |x| <= 3)
  if (z >= 14 && y <= 24 && ax <= 3) {
    return n > 0.72 ? PAL.bibCharcoal : PAL.spotBlack;
  }

  // Black lore line between eye and beak base
  if (z >= 19 && z <= 21 && y >= 26 && y <= 28 && ax >= 2) {
    return PAL.spotBlack;
  }

  // Signature jet-black ear spot centered on snow-white cheek
  if (ax >= 4 && y >= 24 && y <= 27 && z >= 14 && z <= 17) {
    return PAL.spotBlack;
  }

  // Snow-white cheeks & neck sides
  if (y >= 22 && y <= 28) {
    return n > 0.25 ? PAL.cheekWhite : PAL.cheekCream;
  }

  return PAL.cheekCream;
}

function shadeSparrowBody(x, y, z, v = 0) {
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);

  // Upper throat bib extending onto upper chest
  if (z >= 8 && y >= 20 && ax <= 3 && v < 0.2) {
    return PAL.spotBlack;
  }

  // White collar sides on upper neck/shoulder
  if (z >= 9 && y >= 21 && ax >= 4 && v < 0.35) {
    return PAL.cheekWhite;
  }

  // Warm tawny-brown mantle with dark longitudinal streaks across back
  if (v > 0.22) {
    if (z <= -10) {
      return n > 0.45 ? PAL.rumpTawny : PAL.backWarm;
    }
    // Crisp longitudinal dark streaks along dorsal plumage
    if (z >= -8 && z <= 7 && (ax === 2 || ax === 5 || (ax === 0 && (z & 3) !== 0))) {
      return PAL.backStreak;
    }
    return n > 0.5 ? PAL.backBuff : PAL.backWarm;
  }

  // Soft warm flanks & pale cream belly
  if (v < -0.35) return PAL.bellyCream;
  if (ax >= 6) return n > 0.45 ? PAL.flankWarm : PAL.breastBuff;
  return n > 0.35 ? PAL.breastBuff : PAL.bellyCream;
}

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31, });

export const SPARROW_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.56,
  sway: 0.075,
  lateral: 0.045,
  counter: 0.04,
  tailLag: 0.36,
  crestLag: 0.22,
  breathHz: 0.85,
  breath: 0.014,
  curiosity: 0.55,
  windup: 0.22,
  strike: 0.1,
  recovery: 0.26,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  eyeProfile: EYE_PROFILE,
});

export const SPARROW_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

export const SPARROW_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.5, 0.6], ry: [-0.75, 0.75], rz: [-0.3, 0.3] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.55], ry: [-0.65, 0.65], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.22, 0.22] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-1.15, 1.15] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-1.15, 1.15] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 0.9] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 0.9] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.85, 0.85] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.85, 0.85] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.3, 0.3], ry: [-0.5, 0.5], rz: [-0.7, 0.7] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.3, 0.3], ry: [-0.5, 0.5], rz: [-0.7, 0.7] }),
});

// Continuous plump songbird axial profile [z, centreY, rx, ry] from notched tail (-24) to compact conical bill (+27)
const SPARROW_SECTIONS = axialProfile([
  [-24, 18.0, 3.2, 2.0],
  [-15, 15.5, 6.2, 5.4],
  [-6, 15.0, 9.4, 8.4],
  [4, 17.0, 9.8, 9.0],
  [11, 23.0, 6.8, 6.6],
  [15, 27.2, 6.6, 6.4],
  [19, 27.0, 5.4, 5.2],
  [21, 26.2, 3.4, 3.2],
  [23, 25.8, 1.9, 1.9],
  [25, 25.4, 1.1, 1.1],
  [27, 25.2, 0.55, 0.6],
]);

// Bipedal avian motionFit (MotionFit supports bipedal L/R leg contacts via 'humanoid' + beak anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SPARROW_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.008, 0.096]),
      ...FIT_FRAME,
    }),
  ]),
});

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

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 25, 15];
  const mouthLip = (z) => 25.5 - 0.06 * Math.max(0, z - 20);
  const mouth = oralSculpt(SPARROW_SECTIONS, {
    hinge: jawHinge,
    lip: mouthLip,
    tip: 22,
    baleen: false,
    skin: shadeSparrowHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { ...mouth.meta, back: 15, tip: 22 },
    limits: SPARROW_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? SPARROW_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SPARROW_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SPARROW_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isChirp = clip === 'chirp' || clip === 'special';
      if (isChirp && n.name === 'jaw') {
        n.rotation.x = 0.26 * Math.max(0, Math.sin(t * 14.0));
      }
      if (isChirp && n.name === 'head') {
        n.rotation.z = 0.14 * Math.sin(t * 4.5);
        n.rotation.x = -0.12 * Math.max(0, Math.sin(t * 14.0));
      }
    },
  });


  // I6-W13: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w13OrigBone = rigHandle.bone;
  const _w13EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  rigHandle.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w13OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = ((n) => (/beak|jaw/.test(n) ? 'plaster' : /foot|leg/.test(n) ? 'scale' : 'feather'))(name);
    const _palDist = (rgb, hex) => {
      const dr = ((rgb >>> 16) & 255) - ((hex >>> 16) & 255);
      const dg = ((rgb >>> 8) & 255) - ((hex >>> 8) & 255);
      const db = (rgb & 255) - (hex & 255);
      return dr * dr + dg * dg + db * db;
    };
    const _beakHex = [PAL.beakDark, PAL.beakMid, PAL.beakBase];
    const _legHex = [PAL.legTan, PAL.legShadow];
    const _oralHex = [PAL.throat, PAL.palate, PAL.gum];
    return _w13OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        if (slot !== 1) continue;
        const rgb = val & 0xFFFFFF;
        let nextKey = primaryMat;
        if (/beak|jaw/.test(name)) {
          nextKey = _oralHex.some((h) => _palDist(rgb, h) <= 36) ? 'skin_living' : 'plaster';
        } else if (/foot|leg|claw/.test(name)) {
          if (_palDist(rgb, PAL.clawDark) <= 100) nextKey = 'plaster';
          else if (_legHex.some((h) => _palDist(rgb, h) <= 400)) nextKey = 'scale';
          else nextKey = 'scale';
        } else if (_beakHex.some((h) => _palDist(rgb, h) <= 8) && /head/.test(name)) {
          nextKey = 'plaster';
        } else if (_oralHex.some((h) => _palDist(rgb, h) <= 36) && /head/.test(name)) {
          nextKey = 'skin_living';
        } else {
          nextKey = 'feather';
        }
        if (nextKey !== primaryMat) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(rigHandle);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    rigHandle.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. AXIAL SONGBIRD BODY: pelvis -> torso -> neck_0 + notched forked tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -15, to: -3, pivot: -9, bend: 0.28 },
    { name: 'torso', parent: 'pelvis', from: -2, to: 11, pivot: -3, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 12, to: 15, pivot: 11, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -24, to: -16, pivot: -15, bend: 0.45 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isNeck = name === 'neck_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(SPARROW_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = SPARROW_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-12), evenLo(5), zLo],
      [12, 34, zHi],
      ({ point, loft, rod }) => {
        if (parent !== 'root') {
          const [cy, w, h] = SPARROW_SECTIONS(pivot);
          const hubR = Math.max(1.5, Math.min(w, h) - 1.6);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-24, Math.min(27, pivot + dir * 3));
          const [pCy] = SPARROW_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.85],
            ],
            PAL.underCore
          );
        }

        if (isTail) {
          // Tapered sepia tail base with subtle notched forked tip
          loft(SPARROW_SECTIONS, -20, -16, (x, y, z) => {
            if (Math.abs(x) >= 3) return PAL.tailEdge;
            return y >= 17 ? PAL.tailDark : PAL.tailMid;
          });
          // Twin slightly splayed outer rectrices creating the notched silhouette
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 1.4, 17.5, -18, 1.5],
                [s * 2.6, 18.6, -24, 1.1],
              ],
              (x) => (Math.abs(x) >= 3 ? PAL.tailEdge : PAL.tailDark)
            );
          }
          // Shorter center tail feathers leaving a shallow notch at z = -23..-24
          for (let z = -22; z <= -18; z++) {
            for (let x = -1; x <= 1; x++) {
              point(x, 17, z, PAL.tailMid);
              point(x, 18, z, PAL.tailDark);
            }
          }
          return;
        }

        loft(SPARROW_SECTIONS, from, to, (x, y, z, v) => {
          if (isNeck) {
            if (y >= 26) return shadeSparrowHead(x, y, z);
            return shadeSparrowBody(x, y, z, v);
          }
          return shadeSparrowBody(x, y, z, v);
        }, { capStart: true, capEnd: true });
      }
    );
  }

  // 2. HEAD: Chestnut crown, white cheeks, jet-black ear spot, black bib + compact conical upper beak
  const headPlug = loftSocketPlug(SPARROW_SECTIONS, 14, -1, 0.36, 2);
  partEye(
    'head',
    'neck_0',
    [0, 26, 14],
    [-10, evenLo(19), evenLo(Math.min(10, headPlug.from))],
    [10, 36, 29],
    ({ point, loft, rod }, setMat, clearMat) => {
      // Recessed inner neck socket rod (no coplanar outer shell overlap)
      rod(
        [
          [0, 26.2, 13, 3.0],
          [0, 27.0, 16, 3.2],
        ],
        PAL.crownDark
      );

      loft(SPARROW_SECTIONS, 16, 27, (x, y, z) => {
        if (z >= 21 && y < mouthLip(z)) return null;
        return shadeSparrowHead(x, y, z);
      });

      // Crisp short conical upper beak tip
      point(0, 25, 27, PAL.beakDark);
      point(0, 26, 26, PAL.beakDark);

      // Compact internal throat bulkhead strictly inside wide skull (z=14..15, zero exterior bleed)
      for (let z = 14; z <= 15; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 23; y <= 27; y++) {
            point(x, y, z, z === 15 ? PAL.throat : PAL.crownDark);
          }
        }
      }
      // Vaulted internal palate roof strictly inside skull cavity behind beak base (z=17..19, x=-2..2)
      for (let z = 17; z <= 19; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const roofY = 26 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = 22; y < roofY; y++) clearMat(x, y, z);
          point(x, roofY, z, PAL.palate);
        }
      }
      // Clear central lower beak slot at z=20..22 under upper beak so open-mouth ray (0, 25) is clear
      for (let z = 20; z <= 22; z++) {
        clearMat(0, 25, z);
      }

      // Bright high-contrast warm gold-amber songbird eyes visible against dark face mask
      for (const s of [-1, 1]) {
        const ex0 = s < 0 ? -5 : 4;
        const ex1 = s < 0 ? -4 : 5;
        for (let x = ex0; x <= ex1; x++) {
          for (let y = 28; y <= 29; y++) {
            for (let z = 18; z <= 20; z++) {
              if (z <= 19) {
                setMat(x, y, z, 0xf5b432, 'eye_cornea');
              } else {
                // Keep front sightline clear of dark mask occlusion
                clearMat(x, y, z);
              }
            }
          }
        }
        // Subtle dark lid on top only (no front occlusion)
        for (let x = ex0; x <= ex1; x++) {
          setMat(x, 30, 18, PAL.crownDark, 'eyelid_skin');
          setMat(x, 30, 19, PAL.crownDark, 'eyelid_skin');
        }
      }
    }
  );

  // 3. JAW: Compact hinged lower conical seed-eating bill + recessed internal tongue trough (zero exterior pink)
  partEye(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-4), evenLo(21), evenLo(15)],
    [4, 27, 27],
    ({ point, loft, rod }, _setMat, clearMat) => {
      rod(
        [
          [-0.9, jawHinge[1], jawHinge[2], 0.7],
          [0.9, jawHinge[1], jawHinge[2], 0.7],
        ],
        PAL.spotBlack
      );
      // Internal tongue trough strictly inside skull behind beak base (z=17..19, x=-2..2)
      for (let z = 17; z <= 19; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const floorY = 25 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = floorY + 1; y <= 27; y++) clearMat(x, y, z);
          point(x, floorY, z, PAL.tongue);
          for (let y = 21; y < floorY; y++) point(x, y, z, PAL.spotBlack);
        }
      }
      // Recessed jet-black throat bib seal at z=20 (avoid coplanar outer cheek/chin overlap)
      for (let x = -1; x <= 1; x++) {
        point(x, 22, 20, PAL.spotBlack);
        point(x, 23, 20, PAL.spotBlack);
        point(x, 24, 20, PAL.spotBlack);
      }
      loft(SPARROW_SECTIONS, 21, 26, (x, y, z) => {
        if (y >= mouthLip(z)) return null;
        return z >= 25 ? PAL.beakDark : z >= 23 ? PAL.beakMid : PAL.beakBase;
      });
      point(0, 25, 26, PAL.beakDark);
    }
  );

  // 4. SOLID 4-SEGMENT FOLDED AVIAN WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Sculpted folded snugly along the -Z flanks with chestnut coverts, pale double wing-bars & sepia primaries.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xPad = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Segment 1: wing shoulder (plump warm chestnut lesser coverts)
    const [sx0, sx1] = xPad(6, 13);
    part(
      `wing_${side}_shoulder`,
      'torso',
      [s * 8, 19, 3],
      [evenLo(sx0), evenLo(13), evenLo(-4)],
      [sx1, 24, 9],
      ({ point }) => {
        fillEllipsoid(point, s * 9.0, 19.2, 2.2, 2.8, 3.8, 4.6, (x, y) =>
          y >= 20 ? PAL.wingCovert : PAL.backWarm
        );
      }
    );

    // Segment 2: wing inner (solid layered coverts with crisp pale double wing-bars)
    const [ix0, ix1] = xPad(7, 14);
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [s * 10, 18, -2],
      [evenLo(ix0), evenLo(11), evenLo(-11)],
      [ix1, 23, 3],
      ({ point }) => {
        fillEllipsoid(point, s * 10.0, 18.2, -1.6, 2.2, 3.0, 2.8, PAL.wingCovert);
        for (let z = -10; z <= 1; z++) {
          const t = (1 - z) / 11;
          const yTop = Math.round(21.2 - t * 2.8);
          const yBot = Math.round(14.2 - t * 2.2);
          const xCenter = Math.round(s * (10.4 + Math.sin(t * Math.PI) * 0.8));
          const isBar = z === -2 || z === -6;
          for (let y = yBot; y <= yTop; y++) {
            for (let dx = -1; dx <= 1; dx++) {
              const col = isBar
                ? PAL.wingBar
                : y === yBot
                  ? PAL.backStreak
                  : y >= yTop - 1
                    ? PAL.wingCovert
                    : (z & 1) === 0
                      ? PAL.flightEdge
                      : PAL.backWarm;
              point(xCenter + dx, y, z, col);
            }
          }
        }
      }
    );

    // Segment 3: wing wrist (solid streaked secondary flight feathers tapering toward rump)
    const [wx0, wx1] = xPad(6, 13);
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [s * 10, 16, -9],
      [evenLo(wx0), evenLo(10), evenLo(-18)],
      [wx1, 21, -6],
      ({ point }) => {
        fillEllipsoid(point, s * 9.8, 16.4, -8.8, 2.0, 2.5, 2.4, PAL.flightEdge);
        for (let z = -17; z <= -8; z++) {
          const t = (-8 - z) / 9;
          const yTop = Math.round(18.8 - t * 2.2);
          const yBot = Math.round(13.2 - t * 1.4);
          const xCenter = Math.round(s * (9.6 - t * 2.2));
          for (let y = yBot; y <= yTop; y++) {
            for (let dx = -1; dx <= 1; dx++) {
              const col = y === yTop ? PAL.wingBar : (y + z) % 2 === 0 ? PAL.flightDark : PAL.flightEdge;
              point(xCenter + dx, y, z, col);
            }
          }
        }
      }
    );

    // Segment 4: wing tip (tapered dark sepia primary pinions resting over tail base)
    const [tx0, tx1] = xPad(2, 11);
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [s * 7, 15, -16],
      [evenLo(tx0), evenLo(11), evenLo(-24)],
      [tx1, 19, -13],
      ({ point }) => {
        fillEllipsoid(point, s * 7.4, 15.2, -15.6, 1.7, 2.0, 2.0, PAL.flightDark);
        for (let z = -23; z <= -15; z++) {
          const t = (-15 - z) / 8;
          const yTop = Math.round(17.0 - t * 1.6);
          const yBot = Math.round(13.2 - t * 0.8);
          const xCenter = Math.round(s * (7.4 - t * 3.6));
          const halfThick = t > 0.65 ? 0 : 1;
          for (let y = yBot; y <= yTop; y++) {
            for (let dx = -halfThick; dx <= halfThick; dx++) {
              point(xCenter + dx, y, z, y === yTop && t < 0.6 ? PAL.flightEdge : PAL.flightDark);
            }
          }
        }
      }
    );
  }

  // 5. SLENDER PERCHING LEGS & CLAWS: leg_L/R_upper -> leg_L/R_lower -> foot_L/R (grounded at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 4;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 10, -2],
      [evenLo(lx - 3), evenLo(5), evenLo(-6)],
      [lx + 3, 13, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 11, -2, 2.0],
            [lx, 7, -3, 1.3],
          ],
          (x, y) => (y >= 9 ? PAL.flankWarm : PAL.legTan)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 7, -3],
      [evenLo(lx - 3), evenLo(2), evenLo(-6)],
      [lx + 3, 9, 1],
      ({ rod }) => {
        rod(
          [
            [lx, 7, -3, 1.2],
            [lx, 3, -1, 1.15],
          ],
          PAL.legTan
        );
      }
    );

    // 4-toe anisodactyl perching foot (3 forward toes + 1 rear hallux) flush at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 3, -1],
      [evenLo(lx - 4), 0, evenLo(-5)],
      [lx + 4, 5, 6],
      ({ point, rod }) => {
        rod(
          [
            [lx, 3, -1, 1.15],
            [lx, 1, -1, 1.15],
          ],
          PAL.legShadow
        );
        // Center foot pad + rear hallux toe
        for (let z = -4; z <= 3; z++) {
          const c = z === -4 || z === 3 ? PAL.clawDark : PAL.legTan;
          point(lx, 0, z, c);
          point(lx, 1, z, c);
        }
        // Left & right splayed forward perching toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = lx + ts * (i >= 2 ? 2 : 1);
            const tz = -1 + i;
            const c = i === 3 ? PAL.clawDark : PAL.legTan;
            point(tx, 0, tz, c);
            point(tx, 1, tz, c);
          }
        }
      }
    );
  }

  const handle = wrapSparrowHopGait(rigHandle.complete());
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applySparrowHopGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.55 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.65 : key === 'run' ? 1.2 : 1.0;
  const phi = t * Math.PI * 2 * SPARROW_MOTION_PROFILE.strideHz * speed + 4.65;
  const u = 0.5 + 0.5 * Math.sin(phi);
  const arc = Math.sin(u * Math.PI);
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  const pelvis = touch('pelvis');
  if (pelvis) {
    pelvis.rotation.x = (-0.30 * arc + 0.10 * u * u) * amp;
    pelvis.rotation.z = 0.08 * Math.cos(phi) * amp * u;
    pelvis.position.y = pelvis.pivotLocal.y + (0.001 + 0.003 * Math.pow(u, 1.05)) * amp;
  }
  const torso = touch('torso');
  if (torso) torso.rotation.x = (-0.12 * arc + 0.08 * u) * amp;
  const neck = touch('neck_0');
  if (neck) neck.rotation.x = (-0.10 * (1 - u) + 0.16 * u) * amp;
  const head = touch('head');
  if (head) {
    head.rotation.x = (0.10 * (1 - u) - 0.12 * arc) * amp;
    head.rotation.z = 0.10 * Math.cos(phi) * amp;
  }
  const tail = touch('tail_0');
  if (tail) tail.rotation.x = (-0.28 * (1 - u) + 0.36 * u) * amp;
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = (-0.22 * u) * amp;
    if (lo) lo.rotation.x = (0.28 * u) * amp;
    if (ft) ft.rotation.x = (-0.10 * u) * amp;
    const ws = touch(`wing_${side}_shoulder`);
    if (ws) ws.rotation.z += s * 0.28 * arc * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapSparrowHopGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateSparrow(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applySparrowHopGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindSparrowMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateSparrow(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applySparrowHopGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '树麻雀',
    nameEn: 'Tree Sparrow',
    lore: '活跃于林缘灌丛与村落檐下的小巧鸣禽，深栗棕色头顶、雪白脸颊配标志性黑耳斑与黑喉兜，善用短圆锥喙啄食谷粒并轻盈跳跃振翅。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'sparrow', 'songbird', 'avian', 'woodland'],
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        eyeProfile: EYE_PROFILE,
  motionProfile: SPARROW_MOTION_PROFILE,
  motionFit: SPARROW_MOTION_FIT,
        availableActions: SPARROW_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.04,
        0.016,
        0.032
      ],
      "max": [
        -0.032,
        0.032,
        0.048
      ]
    },
    "center": [
      -0.036,
      0.024,
      0.04
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e5a44c",
    "eyelidHex": "#5a3c28",
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04,
        0.016,
        0.032
      ],
      "max": [
        0.048,
        0.032,
        0.048
      ]
    },
    "center": [
      0.044,
      0.024,
      0.04
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e5a44c",
    "eyelidHex": "#5a3c28",
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'poultry_waterfowl_songbird',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  speciesRigTarget: 'avian',
  speciesClade: 'poultry_waterfowl_songbird',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#1a1412',
      eyelidHex: '#5a3c28',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#5a3c28' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#5a3c28' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#3f342d',
      backingHex: '#1f1916',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#1a1412',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '树麻雀',
  nameEn: 'Tree Sparrow',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['fauna', 'wildlife', 'sparrow', 'songbird', 'avian', 'woodland']),
  motionProfile: SPARROW_MOTION_PROFILE,
  availableActions: SPARROW_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    voxelSizeMeters: VOXEL_SIZE_M,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
  }),
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export const MOTION_FIT = SPARROW_MOTION_FIT;
