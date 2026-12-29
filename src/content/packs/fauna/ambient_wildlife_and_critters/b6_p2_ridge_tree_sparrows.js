/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_ridge_tree_sparrows.js
 * Creature V3.2 ambient wildlife module: Eurasian Ridge Tree Sparrow (田埂麻雀群, c10_amb_ridge_tree_sparrows).
 * Rich chestnut-brown crown, crisp white cheek with signature black ear spot, black throat bib,
 * streaked warm-brown back, pale buff breast, short conical seed beak articulated via oralSculpt,
 * mandatory 4-segment folded wings (wing_{L,R}_{shoulder,inner,wrist,tip}) with crisp white wing bar,
 * notched tail, and delicate hopping feet grounded flush at y = 0.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_ridge_tree_sparrows';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.007;

export const AVAILABLE_ACTIONS = Object.freeze([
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
  'stagger',
  'sleep',
  'special',
  'death',
]);

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'jaw') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) eyeG.set(lx, ly, lz, c, mat);
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  const eyeClear = (x, y, z) => {
    if (!eyeG || !eyeLo) return;
    const lx = Math.round(x) - eyeLo[0];
    const ly = Math.round(y) - eyeLo[1];
    const lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      eyeG.clear(lx, ly, lz);
    }
  };
  return { part, eyeSet, eyeBox, eyeClear };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'graze',
  wingLag: 0.3,
  glideRatio: 0.28,
  strideHz: 1.56,
  sway: 0.072,
  bob: 0.018,
  headBob: 0.072,
  jawOpen: 0.32,
  tailLag: 0.34,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
});

const SPARROW_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.52, 0.56], ry: [-0.58, 0.58], rz: [-0.26, 0.26], bend: 0.54 }),
  head: jointLimits('head', false, { rx: [-0.48, 0.52], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.56 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.4], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.38], ry: [-0.3, 0.3], rz: [-0.2, 0.2], bend: 0.38 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.5, 0.5], ry: [-0.54, 0.54], rz: [-1.15, 1.15] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.5, 0.5], ry: [-0.54, 0.54], rz: [-1.15, 1.15] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 0.9] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 0.9] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.85, 0.85] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.85, 0.85] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.3, 0.3], ry: [-0.5, 0.5], rz: [-0.7, 0.7] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.3, 0.3], ry: [-0.5, 0.5], rz: [-0.7, 0.7] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'beak_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 9 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Rich chestnut-brown crown & wing coverts
  chestnutBright: 0x9c4e2f,
  chestnutMain: 0x823e24,
  chestnutDeep: 0x642c17,
  // Crisp white cheek, wing bar & neck collar
  cheekWhite: 0xf5f1e6,
  whiteShade: 0xe2dcd0,
  // Signature black ear spot, throat bib & lores
  jetBlack: 0x1b1a1e,
  charcoalSoft: 0x302c2e,
  // Streaked warm-brown back & pale buff breast
  backWarm: 0x9e7348,
  backMid: 0x7e5936,
  streakDark: 0x33241a,
  buffLight: 0xebe1ce,
  buffMain: 0xd9cbb2,
  buffShade: 0xc2b296,
  // Flight primaries & notched tail
  flightDark: 0x3c2e25,
  tailBrown: 0x523e30,
  // Short conical seed beak & glossy bead eyes
  beakBase: 0x7a6548,
  beakDark: 0x332d28,
  beakTip: 0x191716,
  eyePupil: 0x131115,
  eyeGlint: 0xf8fbff,
  // Oral cavity
  throat: 0x351d29,
  palate: 0x944850,
  gum: 0xb86068,
  tongue: 0xdc7f86,
  // Delicate hopping feet
  footTan: 0xc89578,
  footBright: 0xdba98c,
  footShadow: 0x9e6f56,
  clawDark: 0x362a24,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function fillEllipsoid({ point }, cx, cy, cz, rx, ry, rz, shadeFn) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  for (let z = iz0; z <= iz1; z++) {
    const dz = (z - cz) / rz;
    for (let y = iy0; y <= iy1; y++) {
      const dy = (y - cy) / ry;
      for (let x = ix0; x <= ix1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = typeof shadeFn === 'function' ? shadeFn(x, y, z, dx, dy, dz) : shadeFn;
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function shadeSparrowBody(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Crisp white partial neck collar on sides of upper neck
  if (z >= 6 && Math.abs(nx) > 0.35 && ny > -0.25 && ny < 0.45) {
    return PAL.cheekWhite;
  }
  // Black throat bib descending onto upper chest front
  if (z >= 7 && Math.abs(nx) < 0.45 && ny < 0.05) {
    return PAL.jetBlack;
  }
  // Pale buff-cream breast and belly
  if (ny < -0.15) {
    return h > 0.62 ? PAL.buffLight : h < 0.22 ? PAL.buffShade : PAL.buffMain;
  }
  // Streaked warm-brown back with dark longitudinal feather streaks
  if (ny > 0.25 && (Math.abs(x) % 3 === 1) && (z + x) % 2 === 0) {
    return PAL.streakDark;
  }
  return h > 0.65 ? PAL.backWarm : PAL.backMid;
}

function shadeSparrowHead(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Rich chestnut-brown crown & nape cap
  if (ny > 0.32) {
    return h > 0.65 ? PAL.chestnutBright : h < 0.25 ? PAL.chestnutDeep : PAL.chestnutMain;
  }
  // Black throat bib & dark lores between eye and beak
  if ((ny < -0.35 && Math.abs(nx) < 0.55) || (z >= 15 && z <= 18 && ny > -0.1 && ny < 0.28 && Math.abs(nx) > 0.3)) {
    return PAL.jetBlack;
  }
  // Signature crisp white cheek with bold black ear spot centered at (z = 12..14, y = 24..26)
  if (Math.abs(x) >= 3 && z >= 11 && z <= 14 && y >= 23 && y <= 26) {
    return PAL.jetBlack;
  }
  if (Math.abs(nx) > 0.35 && ny >= -0.35 && ny <= 0.32) {
    return h > 0.7 ? PAL.whiteShade : PAL.cheekWhite;
  }
  return PAL.chestnutMain;
}

function buildProfiles() {
  // Plump compact Eurasian tree sparrow torso (z = -14..12)
  const body = axialProfile([
    [-14, 14.0, 3.4, 3.4],
    [-9, 15.6, 6.4, 6.2],
    [-2, 17.2, 8.0, 7.6],
    [5, 19.6, 7.4, 7.2],
    [10, 22.8, 5.6, 5.6],
    [12, 24.8, 5.0, 5.0],
  ]);

  // Rounded sparrow head tapering into short conical seed beak (z = 6..25)
  const head = axialProfile([
    [6, 24.4, 4.8, 4.8],
    [11, 26.6, 5.8, 5.6],
    [15, 26.8, 5.4, 5.2],
    [18, 26.0, 3.3, 3.3],
    [20, 25.5, 2.0, 2.0],
    [22, 25.1, 1.15, 1.25],
    [24, 24.8, 0.55, 0.65],
    [25, 24.6, 0.35, 0.4],
  ]);

  // Slender sparrow tail extending behind rump (z = -27..-10)
  const tail = axialProfile([
    [-27, 11.4, 3.4, 1.0],
    [-22, 12.6, 3.2, 1.3],
    [-16, 13.8, 3.2, 2.0],
    [-10, 15.0, 3.4, 2.8],
  ]);

  return { body, head, tail };
}

function buildSparrowRig(id = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Short conical seed-eating beak articulated via oralSculpt (hinge tucked inside skull, zero exterior pink bleed)
  const hinge = [0, 25, 13];
  const lipAt = (z) => 25.4 - 0.05 * Math.max(0, z - 17);
  const mouth = oralSculpt(head, {
    hinge,
    lip: lipAt,
    tip: 25,
    baleen: false,
    skin: (x, y, z, ny, nx) => {
      if (z >= 22) return PAL.beakTip;
      if (z >= 19) return ny > 0.1 ? PAL.beakDark : PAL.beakBase;
      return shadeSparrowHead(x, y, z, ny, nx);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugNeckTorso = loftSocketPlug(body, 8, -1, 0.34, 2);
  const plugHeadNeck = loftSocketPlug(head, 11, -1, 0.36, 2);
  const plugTailTorso = loftSocketPlug(tail, -14, 1, 0.32, 2);

  const kernel = rig(id, VOXEL_SIZE, 'avian', ctx, {
    oral: { ...mouth.meta, back: 13, tip: 20 },
    limits: SPARROW_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const _w13HexLut = new Map([
    [PAL.chestnutBright, 'feather'],
    [PAL.chestnutMain, 'feather'],
    [PAL.chestnutDeep, 'feather'],
    [PAL.cheekWhite, 'feather'],
    [PAL.whiteShade, 'feather'],
    [PAL.jetBlack, 'feather'],
    [PAL.charcoalSoft, 'feather'],
    [PAL.backWarm, 'feather'],
    [PAL.backMid, 'feather'],
    [PAL.streakDark, 'feather'],
    [PAL.buffLight, 'feather'],
    [PAL.buffMain, 'feather'],
    [PAL.buffShade, 'feather'],
    [PAL.flightDark, 'feather'],
    [PAL.tailBrown, 'feather'],
    [PAL.beakBase, 'plaster'],
    [PAL.beakDark, 'plaster'],
    [PAL.beakTip, 'plaster'],
    [PAL.footTan, 'scale'],
    [PAL.footBright, 'scale'],
    [PAL.footShadow, 'scale'],
    [PAL.clawDark, 'plaster'],
    [PAL.throat, 'skin_living'],
    [PAL.palate, 'skin_living'],
    [PAL.gum, 'skin_living'],
    [PAL.tongue, 'skin_living'],
  ]);
  _w13WrapBones(
    kernel,
    (n) => /claw/i.test(n) ? 'plaster' : /leg|foot|toe|tarsus/i.test(n) ? 'scale' : /beak|bill|jaw/i.test(n) ? 'plaster' : 'feather',
    (n, r, g, b, p) => {
      const rgb = (r << 16) | (g << 8) | b;
      if (_w13HexLut.has(rgb)) return _w13HexLut.get(rgb);
      return p;
    },
  );

  const { part, eyeBox, eyeClear } = createEyeSculptor(kernel);

  // 1. TORSO (plump streaked warm-brown back & pale buff breast)
  part('torso', 'root', [0, 17, 0], [-10, 9, -16], [10, 27, 11], (draw) => {
    draw.loft(body, -14, 9, shadeSparrowBody);
  });

  // 2. NECK_0 (chestnut nape, white side collar & black bib transition)
  part('neck_0', 'torso', [0, 22, 8], [-7, 16, plugNeckTorso.from], [7, 29, 14], (draw) => {
    plugNeckTorso.draw(draw.loft, PAL.backMid);
    draw.loft(body, 8, 12, shadeSparrowBody);
  });

  // 3. HEAD (rich chestnut crown, white cheek + bold black ear spot, black bib, short conical upper beak)
  part('head', 'neck_0', [0, 26, 11], [-7, 20, plugHeadNeck.from], [7, 34, 27], (draw) => {
    plugHeadNeck.draw(draw.loft, PAL.chestnutDeep);
    draw.loft(head, 10, 22, (x, y, z, ny, nx) => {
      // Recessed bead eye sockets
      if (Math.abs(x) >= 3 && (z - 15) ** 2 + (y - 27) ** 2 <= 1.8) return null;
      if (z >= 19) {
        if (y < lipAt(z)) return null;
        return z >= 22 ? PAL.beakTip : z >= 21 ? PAL.beakDark : ny > 0.1 ? PAL.beakDark : PAL.beakBase;
      }
      return shadeSparrowHead(x, y, z, ny, nx);
    });

    // Flush conical upper beak reinforcement (removed detached tip voxel at 0,25,23)
    draw.point(0, 26, 22, PAL.beakDark);

    // Compact internal throat bulkhead strictly inside the wide skull (z=12..13, zero exterior bleed)
    for (let z = 12; z <= 13; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 23; y <= 27; y++) {
          draw.point(x, y, z, z === 13 ? mouth.meta.throat : PAL.jetBlack);
        }
      }
    }
    // Vaulted internal palate roof strictly inside skull cavity (z=15..17, x=-2..2)
    for (let z = 15; z <= 17; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 25 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 22; y < roofY; y++) eyeClear(x, y, z);
        draw.point(x, roofY, z, PAL.palate);
      }
    }
    // Clear central lower beak slot at z=18..20 under upper beak so open-mouth ray (0, 25) is clear
    for (let z = 18; z <= 20; z++) {
      eyeClear(0, 25, z);
      if (z >= 19) {
        for (let x = -1; x <= 1; x++) {
          eyeClear(x, 25, z);
          eyeClear(x, 24, z);
        }
      }
    }
    // Keep solid dark upper beak arch intact above y=26 (clamped flush to z=22, zero detached voxel)
    for (let z = 19; z <= 22; z++) {
      draw.point(0, 26, z, z >= 22 ? PAL.beakTip : PAL.beakDark);
      if (z <= 20) {
        draw.point(-1, 26, z, PAL.beakDark);
        draw.point(1, 26, z, PAL.beakDark);
      }
    }

    // Stylized avian eyes (`eye_cornea`) with crisp cheek contrast so both eyes pop cleanly in +Z, 3/4, and +X
    const isNearLod = (ctx.lodLevel ?? ctx.lod ?? 0) < 1;
    for (const s of [-1, 1]) {
      eyeBox(s * 4, 28, 14, s * 5, 29, 17, PAL.chestnutDeep, 'eyelid_skin');
      eyeBox(s * 4, 25, 14, s * 5, 25, 17, PAL.cheekWhite, 'eyelid_skin');
      eyeClear(s * 4, 26, 17);
      eyeClear(s * 4, 27, 17);
      eyeClear(s * 5, 26, 17);
      eyeClear(s * 5, 27, 17);
      eyeBox(s * 4, 26, 15, s * 5, 27, 16, (x, y, z) => {
        if (isNearLod) {
          if (y === 27 && z === 16) return PAL.eyeGlint; // crisp bright ivory catchlight
          if (y === 27 && z === 15) return 0x141216; // bounded dark pupil
          if (y === 26 && z === 16) return 0xf2be54; // bright warm gold iris
          return 0xd89636; // warm amber iris
        }
        return (y === 27 && z === 16) ? PAL.eyeGlint : 0xf2be54;
      }, 'eye_cornea');
    }
  });

  // 4. JAW (compact tapered conical lower seed beak + recessed internal tongue trough, zero exposed pink)
  part('jaw', 'head', hinge, [-3, 21, hinge[2]], [3, 27, 25], (draw) => {
    draw.rod([[-1.2, hinge[1], hinge[2], 0.9], [1.2, hinge[1], hinge[2], 0.9]], PAL.jetBlack);
    // Internal tongue trough strictly inside skull (z=15..17, x=-2..2), enclosed underneath by black throat bib
    for (let z = 15; z <= 17; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = 25 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 27; y++) eyeClear(x, y, z);
        draw.point(x, floorY, z, PAL.tongue);
        for (let y = 21; y < floorY; y++) draw.point(x, y, z, PAL.jetBlack);
      }
    }
    // Solid black throat bib front seal at z=18 (zero pink exterior bleed)
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 22, 18, PAL.jetBlack);
      draw.point(x, 23, 18, PAL.jetBlack);
      draw.point(x, 24, 18, PAL.jetBlack);
    }
    // Clean solid conical lower seed beak (z=19..23, zero pink voxels)
    for (let z = 19; z <= 23; z++) {
      const col = z >= 22 ? PAL.beakTip : z >= 20 ? PAL.beakDark : PAL.beakBase;
      draw.point(0, 25, z, col);
      draw.point(0, 24, z, col);
      if (z <= 20) {
        draw.point(-1, 25, z, PAL.beakBase);
        draw.point(1, 25, z, PAL.beakBase);
        draw.point(-1, 24, z, PAL.beakBase);
        draw.point(1, 24, z, PAL.beakBase);
      }
    }
  });

  // 5-12. MANDATORY 4-SEGMENT FOLDED WINGS (chestnut coverts, crisp white wing bar, streaked primaries)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const xPad = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Segment 1: wing_{L,R}_shoulder (rich chestnut lesser coverts)
    const [sx0, sx1] = xPad(5, 12);
    part(`wing_${side}_shoulder`, 'torso', [s * 7, 19, 3], [sx0, 14, -4], [sx1, 24, 8], (draw) => {
      fillEllipsoid(draw, s * 8.0, 19.2, 2.0, 2.6, 3.4, 4.2, (x, y, z) =>
        y > 20 ? PAL.chestnutBright : PAL.chestnutMain,
      );
    });

    // Segment 2: wing_{L,R}_inner (chestnut-brown coverts crossed by crisp white sparrow wing bar)
    const [ix0, ix1] = xPad(5, 13);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 9, 18, -2], [ix0, 12, -10], [ix1, 23, 3], (draw) => {
      fillEllipsoid(draw, s * 8.8, 18.2, -1.5, 2.0, 2.8, 2.6, PAL.chestnutDeep);
      for (let z = -9; z <= 1; z++) {
        const t = (1 - z) / 10;
        const yTop = Math.round(21.5 - t * 3.0);
        const yBot = Math.round(15.2 - t * 2.6);
        const xCenter = s * (9.2 + Math.sin(t * Math.PI) * 0.8);
        // Signature crisp white wing bar across coverts at z = -4..-3
        const isWhiteBar = z === -4 || z === -3;
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = isWhiteBar
              ? PAL.cheekWhite
              : y === yBot
                ? PAL.streakDark
                : y > yTop - 2
                  ? PAL.chestnutMain
                  : PAL.backWarm;
            draw.point(x, y, z, col);
          }
        }
      }
    });

    // Segment 3: wing_{L,R}_wrist (warm streaked secondaries with fine buff feather edging)
    const [wx0, wx1] = xPad(5, 12);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 9, 16, -8], [wx0, 11, -17], [wx1, 20, -5], (draw) => {
      fillEllipsoid(draw, s * 8.8, 16.4, -8.0, 1.8, 2.4, 2.2, PAL.backMid);
      for (let z = -16; z <= -7; z++) {
        const t = (-7 - z) / 9;
        const yTop = Math.round(18.8 - t * 2.8);
        const yBot = Math.round(13.8 - t * 2.2);
        const xCenter = s * (8.6 - t * 1.6);
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = y === yTop ? PAL.buffMain : (y + z) % 2 === 0 ? PAL.flightDark : PAL.backMid;
            draw.point(x, y, z, col);
          }
        }
      }
    });

    // Segment 4: wing_{L,R}_tip (dark umber primary flight tips tapering over tail base)
    const [tx0, tx1] = xPad(2, 10);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 7, 14, -15], [tx0, 10, -23], [tx1, 18, -12], (draw) => {
      fillEllipsoid(draw, s * 7.0, 14.6, -14.8, 1.6, 1.9, 1.9, PAL.flightDark);
      for (let z = -22; z <= -14; z++) {
        const t = (-14 - z) / 8;
        const yTop = Math.round(16.6 - t * 2.4);
        const yBot = Math.round(12.8 - t * 2.0);
        const xCenter = s * (7.0 - t * 3.4);
        const halfThick = t > 0.65 ? 0 : 1;
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -halfThick; dx <= halfThick; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = y === yTop && t < 0.6 ? PAL.backWarm : PAL.flightDark;
            draw.point(x, y, z, col);
          }
        }
      }
    });
  }

  // 13. NOTCHED DARK-BROWN SPARROW TAIL (tail_0, center V-notch formed by omitting center tip voxels)
  part('tail_0', 'torso', [0, 14, -14], [-6, 9, -29], [6, 18, plugTailTorso.to + 1], (draw) => {
    plugTailTorso.draw(draw.loft, PAL.backMid);
    draw.loft(tail, -27, -14, (x, y, z) => {
      // Crisp V-shaped sparrow tail notch at the rear center (z <= -24, x === 0)
      if (z <= -24 && Math.abs(x) === 0) return null;
      if (z <= -26 && Math.abs(x) <= 1) return null;
      if (Math.abs(x) >= 3) return PAL.buffShade;
      return hash3(x, y, z) > 0.55 ? PAL.tailBrown : PAL.flightDark;
    });
  });

  // 14-19. DELICATE HOPPING FEET (leg_{L,R}_upper -> lower -> foot_{L,R}, flush at y = 0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLeg = s * 3.4;
    const zLeg = -1.0;
    const cx = Math.round(xLeg);
    const cz = Math.round(zLeg);

    part(
      `leg_${side}_upper`,
      'torso',
      [xLeg, 11, zLeg],
      [cx - 3, 6, cz - 3],
      [cx + 3, 15, cz + 3],
      (draw) => {
        fillEllipsoid(draw, xLeg, 11.4, zLeg, 2.2, 2.8, 2.4, PAL.buffMain);
        draw.rod(
          [
            [xLeg, 11.0, zLeg, 1.6],
            [xLeg, 7.2, zLeg - 0.6, 1.2],
          ],
          (x, y) => (y >= 9.0 ? PAL.buffShade : PAL.footTan),
        );
      },
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [xLeg, 7, zLeg - 0.6],
      [cx - 3, 2, cz - 3],
      [cx + 3, 9, cz + 3],
      (draw) => {
        draw.rod(
          [
            [xLeg, 7.6, zLeg - 0.6, 1.15],
            [xLeg, 4.6, zLeg, 1.05],
            [xLeg, 2.2, zLeg + 0.3, 1.1],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.55 ? PAL.footBright : PAL.footTan),
        );
      },
    );

    // Delicate 3-forward + 1-rear hopping sparrow foot flush at y = 0
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [cx, 2, cz],
      [cx - 4, 0, cz - 4],
      [cx + 4, 4, cz + 5],
      (draw) => {
        for (let y = 0; y <= 2; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              draw.point(cx + dx, y, cz + dz, y === 0 ? PAL.footShadow : PAL.footTan);
            }
          }
        }
        // Center forward toe & rear hallux
        for (let dz = -3; dz <= 4; dz++) {
          const isClaw = dz === -3 || dz === 4;
          draw.point(cx, 0, cz + dz, isClaw ? PAL.clawDark : PAL.footTan);
          draw.point(cx, 1, cz + dz, isClaw ? PAL.clawDark : PAL.footBright);
        }
        // Splayed inner & outer forward toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = cx + ts * (i >= 2 ? 2 : 1);
            const tz = cz + i;
            const isClaw = i === 3;
            draw.point(tx, 0, tz, isClaw ? PAL.clawDark : PAL.footTan);
            draw.point(tx, 1, tz, isClaw ? PAL.clawDark : PAL.footBright);
          }
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return wrapRidgeSparrowHopGait(handle);
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applyRidgeSparrowHopGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key === 'graze') {
    const peckPhase = t * Math.PI * 2 * 1.1;
    const dip = 0.5 + 0.5 * Math.sin(peckPhase);
    const touched = [];
    const touch = (name) => {
      const j = joints[name];
      if (j) touched.push(j);
      return j;
    };
    const torso = touch('torso');
    if (torso) torso.rotation.x = 0.14 + 0.18 * dip;
    const neck = touch('neck_0');
    if (neck) neck.rotation.x = 0.22 + 0.26 * dip;
    const head = touch('head');
    if (head) head.rotation.x = 0.18 + 0.24 * dip;
    const jaw = touch('jaw');
    if (jaw) jaw.rotation.x = 0.16 * Math.pow(dip, 2);
    const tail = touch('tail_0');
    if (tail) tail.rotation.x = -0.18 - 0.14 * dip;
    for (const j of touched) commitJoint(j);
    return;
  }
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.55 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.6 : key === 'run' ? 1.0 : 0.85;
  const phi = t * Math.PI * 2 * MOTION_PROFILE.strideHz * speed + 4.65;
  const u = 0.5 + 0.5 * Math.sin(phi);
  const arc = Math.sin(u * Math.PI);
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.position.y = torso.pivotLocal.y + (0.002 + 0.014 * Math.pow(u, 1.05)) * amp;
    torso.rotation.x = (-0.20 * arc + 0.06 * u * u) * amp;
    torso.rotation.z = 0.06 * Math.cos(phi) * amp * u;
  }
  const neck = touch('neck_0');
  if (neck) neck.rotation.x = (-0.08 * (1 - u) + 0.12 * u) * amp;
  const head = touch('head');
  if (head) {
    head.rotation.x = (0.08 * (1 - u) - 0.10 * arc) * amp;
    head.rotation.z = 0.08 * Math.cos(phi) * amp;
  }
  const tail = touch('tail_0');
  if (tail) tail.rotation.x = (-0.22 * (1 - u) + 0.26 * u) * amp;
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = -0.38 * u * amp;
    if (lo) lo.rotation.x = 0.44 * u * amp;
    if (ft) ft.rotation.x = -0.18 * u * amp;
    const ws = touch(`wing_${side}_shoulder`);
    if (ws) ws.rotation.z += s * 0.22 * arc * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapRidgeSparrowHopGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateRidgeSparrow(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyRidgeSparrowHopGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindRidgeSparrowMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateRidgeSparrow(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyRidgeSparrowHopGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

export function buildVisual(ctx = {}) {
  const handle = buildSparrowRig(ASSET_ID, ctx);
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.expressionSpec = EXPRESSION_SPEC;
  return handle;
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const SPARROW_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '田埂麻雀群',
  nameEn: 'Field-Ridge Tree Sparrow Flock',
  rigCategory: 'avian',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildSparrowRig(ASSET_ID, {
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

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'poultry_waterfowl_songbird',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.007,
  speciesRigTarget: 'avian_face',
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
      lashHex: '#221d1a',
      eyelidHex: '#5c3624',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#5c3624' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#5c3624' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#6b3e22',
    },
  },
});
export const speciesTaxonomy = SPECIES_TAXONOMY;
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.035, 0, 0.028]),
      max: Object.freeze([-0.021, 0.014, 0.042]),
    }),
    center: Object.freeze([-0.028, 0.007, 0.035]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.007,
    pupilShape: 'Round',
    irisHex: '#eab04e',
    eyelidHex: '#5c3624',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.021, 0, 0.028]),
      max: Object.freeze([0.035, 0.014, 0.042]),
    }),
    center: Object.freeze([0.028, 0.007, 0.035]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.007,
    pupilShape: 'Round',
    irisHex: '#eab04e',
    eyelidHex: '#5c3624',
    nocturnal: false,
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '田埂麻雀群',
  nameEn: 'Field-Ridge Tree Sparrow Flock',
  lore: '叽喳聚集在晒谷场边与草木田埂上的栗冠树麻雀，白颊带醒目黑耳斑与黑喉围，褐背纵纹配淡米腹羽与微叉短尾，灵巧跳跃啄食谷粒。',
  category: 'fauna',
  subCategory: 'plaza_coast_wetland',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.17, h: 0.23, d: 0.37 }),
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'plaza_coast_wetland', 'tree_sparrows', 'sparrow', 'avian', 'winged']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 108,
    maxPrimitives: 158,
    sharedMaterialKeys: Object.freeze(['feather', 'scale', 'plaster', 'skin_living']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ridge_tree_sparrows',
    speciesTaxonomy: SPECIES_TAXONOMY,
    expressionSpec: EXPRESSION_SPEC,
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  polymorphicInstance: SPARROW_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v || ((v >>> 24) !== 1)) continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== primary) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
