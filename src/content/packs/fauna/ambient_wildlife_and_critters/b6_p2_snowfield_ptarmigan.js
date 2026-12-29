/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_snowfield_ptarmigan.js
 * Creature V3.2 ambient wildlife module: Snowfield Ptarmigan (雪地白雷鸟, c10_amb_snowfield_ptarmigan).
 * Plump cold-climate ground grouse in pure winter-white plumage with subtle slate-taupe molt
 * flecks, crimson supraorbital eyebrow combs, black lore stripe, short stout black beak via
 * oralSculpt, mandatory 4-segment folded wings (wing_{L,R}_{shoulder,inner,wrist,tip}),
 * black-tipped fan tail, and snow-white feathered winter-insulated feet grounded flush at y = 0.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_snowfield_ptarmigan';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.009;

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
  const _pbrOrigBone = bone;
const _ptarmPal = [
  0xf8f9fb, 'feather', 0xecf0f4, 'feather', 0xd6dde6, 'feather', 0xe3e8ee, 'feather',
  0xa89b8d, 'feather', 0x7c7065, 'feather', 0x1a1c22, 'feather', 0x1e1f24, 'feather',
  0xf0f2f6, 'feather', 0xd8dee6, 'feather',
  0xd92424, 'skin_living', 0xef3e36, 'skin_living', 0xa6181c, 'skin_living',
  0x351d29, 'skin_living', 0x944850, 'skin_living', 0xb85f68, 'skin_living', 0xde8088, 'skin_living',
  0x26282e, 'plaster', 0x15171b, 'plaster', 0x2b292c, 'plaster',
];
const _pbrClassify = (name, r, g, b) => {
  const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
  const m = _i6w13SemPick(rgb, _ptarmPal, 'feather');
  if (m === 'plaster' && !/head|jaw|beak|foot|leg|claw|toe/.test(name)) return 'feather';
  return m;
};
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'feather';
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if ((_v >>> 24) !== 1) continue;
        const _r = (_v >>> 16) & 255;
        const _g = (_v >>> 8) & 255;
        const _b = _v & 255;
        const _maxC = _r > _g ? (_r > _b ? _r : _b) : (_g > _b ? _g : _b);
        const _minC = _r < _g ? (_r < _b ? _r : _b) : (_g < _b ? _g : _b);
        const _lum = (_r * 299 + _g * 587 + _b * 114) / 1000;
        const _key = _pbrClassify(_nm, _r, _g, _b, _maxC, _minC, _lum);
        if (_key !== _prim) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | (_v & 0x00ffffff);
        }
      }
    }
    return _out;
  });
};
  const part = sculptor({ bone: _pbrBone });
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
  wingLag: 0.38,
  glideRatio: 0.24,
  strideHz: 1.53,
  sway: 0.085,
  bob: 0.018,
  headBob: 0.062,
  jawOpen: 0.34,
  tailLag: 0.3,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
});

const PTARMIGAN_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.54], ry: [-0.5, 0.5], rz: [-0.24, 0.24], bend: 0.52 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.5], ry: [-0.54, 0.54], rz: [-0.24, 0.24], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.4], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.36 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.46, 0.46], ry: [-0.5, 0.5], rz: [-1.05, 1.05] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.46, 0.46], ry: [-0.5, 0.5], rz: [-1.05, 1.05] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.85, 0.85] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.85, 0.85] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.32, 0.32], ry: [-0.52, 0.52], rz: [-0.8, 0.8] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.32, 0.32], ry: [-0.52, 0.52], rz: [-0.8, 0.8] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.28, 0.28], ry: [-0.46, 0.46], rz: [-0.68, 0.68] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.28, 0.28], ry: [-0.46, 0.46], rz: [-0.68, 0.68] }),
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
  // Pure winter-white plumage with crisp alpine snow shadows
  snowPure: 0xf8f9fb,
  snowMain: 0xecf0f4,
  snowShade: 0xd6dde6,
  snowBelly: 0xe3e8ee,
  // Subtle residual grey-brown molt flecks on back & wing coverts
  moltTaupe: 0xa89b8d,
  moltUmber: 0x7c7065,
  // Black tail tip, black lore eye-line & stout black beak
  tailBlack: 0x1a1c22,
  loreBlack: 0x1e1f24,
  beakBlack: 0x26282e,
  beakTip: 0x15171b,
  // Signature crimson eyebrow comb (supraorbital wattle)
  combCrimson: 0xd92424,
  combBright: 0xef3e36,
  combDeep: 0xa6181c,
  // Glossy dark eyes
  eyePupil: 0x131317,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x351d29,
  palate: 0x944850,
  gum: 0xb85f68,
  tongue: 0xde8088,
  // Feathered snow-shoe feet & dark winter claws
  footFeather: 0xf0f2f6,
  footFeatherShade: 0xd8dee6,
  clawDark: 0x2b292c,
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

function shadePtarmiganBody(x, y, z, ny = 0) {
  const h = hash3(x, y, z);
  // Subtle residual grey-brown molt speckles scattered sparsely across upper back & crown
  if (ny > 0.35 && z >= -12 && z <= 6) {
    if (h > 0.91) return PAL.moltUmber;
    if (h > 0.84) return PAL.moltTaupe;
  }
  if (ny < -0.3) {
    return h > 0.55 ? PAL.snowBelly : PAL.snowShade;
  }
  return h > 0.58 ? PAL.snowPure : h < 0.2 ? PAL.snowShade : PAL.snowMain;
}

function buildProfiles() {
  // Plump rounded winter grouse torso rising smoothly into stout neck (z = -17..14)
  const body = axialProfile([
    [-17, 15.0, 4.4, 4.4],
    [-11, 16.6, 8.6, 8.0],
    [-3, 17.6, 10.6, 9.8],
    [5, 19.4, 10.0, 9.4],
    [11, 23.0, 7.0, 7.2],
    [14, 26.2, 5.6, 5.8],
  ]);

  // Compact rounded ptarmigan head tapering into short stout black beak (z = 8..27)
  const head = axialProfile([
    [8, 25.8, 5.2, 5.2],
    [13, 28.4, 5.8, 5.8],
    [17, 28.6, 5.4, 5.2],
    [21, 27.8, 3.6, 3.6],
    [24, 27.0, 2.0, 2.2],
    [26, 26.6, 1.3, 1.5],
    [27, 26.3, 0.9, 1.0],
  ]);

  // Short broad black-tipped grouse fan tail (z = -28..-12)
  const tail = axialProfile([
    [-28, 13.8, 5.2, 1.3],
    [-23, 14.8, 5.0, 1.8],
    [-18, 15.6, 4.8, 2.8],
    [-12, 16.6, 4.8, 3.8],
  ]);

  return { body, head, tail };
}

function buildPtarmiganRig(id = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Short stout black beak articulated via oralSculpt
  const hinge = [0, 26, 16];
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 26.5 - 0.04 * (z - 19),
    tip: 26,
    baleen: false,
    skin: (x, y, z, ny, nx) => {
      if (z >= 25) return PAL.beakTip;
      if (z >= 21) return PAL.beakBlack;
      // Signature black lore stripe running from beak base through eye
      if (z >= 16 && z <= 21 && y >= 27 && y <= 29 && Math.abs(nx) > 0.45) return PAL.loreBlack;
      return shadePtarmiganBody(x, y, z, ny);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
    throat: PAL.throat,
  });

  const plugNeckTorso = loftSocketPlug(body, 9, -1, 0.34, 2);
  const plugHeadNeck = loftSocketPlug(head, 13, -1, 0.36, 2);
  const plugTailTorso = loftSocketPlug(tail, -16, 1, 0.32, 2);

  const kernel = rig(id, VOXEL_SIZE, 'avian', ctx, {
    oral: mouth.meta,
    limits: PTARMIGAN_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const { part, eyeSet, eyeBox, eyeClear } = createEyeSculptor(kernel);

  // 1. TORSO (plump winter-white alpine grouse barrel)
  part('torso', 'root', [0, 18, 0], [-12, 7, -19], [12, 29, 12], (draw) => {
    draw.loft(body, -17, 10, shadePtarmiganBody);
  });

  // 2. NECK_0 (fluffy snow-white winter collar with socket plug into torso)
  part('neck_0', 'torso', [0, 23, 9], [-8, 17, plugNeckTorso.from], [8, 30, 16], (draw) => {
    plugNeckTorso.draw(draw.loft, PAL.snowShade);
    draw.loft(body, 9, 14, shadePtarmiganBody);
  });

  // 3. HEAD (pure white head, crimson supraorbital eyebrow combs, black lore stripe, neat tapered black beak)
  part('head', 'neck_0', [0, 27, 13], [-8, 22, plugHeadNeck.from], [8, 36, 29], (draw) => {
    plugHeadNeck.draw(draw.loft, PAL.snowMain);
    const lipAt = (z) => 26.5 - 0.04 * (z - 19);
    draw.loft(head, 12, 24, (x, y, z, ny, nx) => {
      // Recessed orbital eye sockets
      if (Math.abs(x) >= 3 && (z - 17) ** 2 + (y - 29) ** 2 <= 2) return null;
      if (z >= 21) {
        if (y < lipAt(z)) return null;
        // Taper beak width & height sharply so eyes stay completely unobstructed
        const maxX = z <= 22 ? 1 : 0;
        if (Math.abs(x) > maxX) return null;
        if (y > 28) return null;
        return z >= 24 ? PAL.beakTip : PAL.beakBlack;
      }
      if (z >= 16 && z <= 21 && y >= 27 && y <= 29 && Math.abs(nx) > 0.45) return PAL.loreBlack;
      return shadePtarmiganBody(x, y, z, ny);
    });
    // Compact tapered beak tip
    draw.point(0, 27, 24, PAL.beakBlack);
    draw.point(0, 26, 25, PAL.beakTip);

    // Solid internal throat bulkhead strictly behind mouth back (z = 16..20, enclosed inside white head plumage)
    for (let z = hinge[2]; z <= hinge[2] + 4; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = hinge[1] - 2; y <= hinge[1] + 2; y++) {
          draw.point(x, y, z, mouth.meta.throat);
        }
      }
      // Enclose bottom & sides of throat bulkhead in white plumage so zero throat leaks externally
      for (let x = -3; x <= 3; x++) {
        draw.point(x, hinge[1] - 3, z, PAL.snowMain);
      }
      for (let y = hinge[1] - 2; y <= hinge[1] + 2; y++) {
        draw.point(-3, y, z, PAL.snowMain);
        draw.point(3, y, z, PAL.snowMain);
      }
    }

    // Internal vaulted palate strictly inside tapered beak (z = 21..22), capped by neat narrow upper beak
    {
      const z = 22;
      const ly = Math.round(lipAt(z));
      draw.point(0, ly + 1, z, PAL.palate);
      for (let x = -1; x <= 1; x++) {
        draw.point(x, ly + 2, z, PAL.beakBlack);
      }
      for (let x = -1; x <= 1; x++) {
        draw.point(x, ly, z, PAL.beakBlack);
      }
      // Compact narrow upper-beak front cap at z = 23
      draw.point(0, ly, 23, PAL.beakBlack);
      draw.point(0, ly + 1, 23, PAL.beakBlack);
    }

    // Signature bright crimson eyebrow combs (supraorbital wattles) above both eyes
    for (const s of [-1, 1]) {
      for (let z = 15; z <= 19; z++) {
        const isCrest = z === 16 || z === 18;
        draw.point(s * 3, 31, z, PAL.combCrimson);
        draw.point(s * 4, 31, z, isCrest ? PAL.combBright : PAL.combCrimson);
        if (z >= 16 && z <= 18) {
          draw.point(s * 3, 32, z, isCrest ? PAL.combBright : PAL.combDeep);
        }
      }
      // Uniform high-contrast obsidian 2x2 eye (`eye_cornea`) aligned for lodStep: 2 parity + clean orbital rim
      eyeBox(s * 4, 30, 16, s * 5, 31, 19, PAL.combCrimson, 'eyelid_skin');
      eyeBox(s * 4, 27, 16, s * 5, 27, 19, PAL.loreBlack, 'eyelid_skin');
      eyeBox(s * 4, 28, 17, s * 5, 29, 18, PAL.eyePupil, 'eye_cornea');
      // Subtle lower-front snow cheek border so eyes have crisp contrast and clear +Z sightline
      draw.point(s * 4, 28, 19, PAL.snowMain);
      draw.point(s * 4, 29, 19, PAL.loreBlack);
    }
  });

  // 4. JAW (compact tapered black lower beak matching upper beak, zero giant block)
  part('jaw', 'head', hinge, [-4, 22, hinge[2]], [4, 27, 25], (draw) => {
    const lipAt = (z) => 26.5 - 0.04 * (z - 19);
    draw.rod([[-0.9, hinge[1], hinge[2], 0.7], [0.9, hinge[1], hinge[2], 0.7]], PAL.beakBlack);
    draw.loft(head, hinge[2] + 1, 24, (x, y, z) => {
      if (y >= lipAt(z)) return null;
      if (z <= 20 && Math.abs(x) >= 3) return null;
      if (z >= 21) {
        const maxX = z <= 22 ? 1 : 0;
        if (Math.abs(x) > maxX) return null;
        if (y < lipAt(z) - 2.2) return null;
      }
      return z >= 23 ? PAL.beakTip : PAL.beakBlack;
    });
    // Compact interior tongue sealed inside narrow lower beak at z = 21..22
    {
      const z = 22;
      const ly = Math.round(lipAt(z));
      draw.point(0, ly - 1, z, PAL.tongue);
      for (let x = -1; x <= 1; x++) {
        draw.point(x, ly - 2, z, PAL.beakBlack);
      }
      draw.point(-1, ly - 1, z, PAL.beakBlack);
      draw.point(1, ly - 1, z, PAL.beakBlack);
      // Narrow lower-beak front cap at z = 23
      draw.point(0, ly - 1, 23, PAL.beakBlack);
    }
  });

  // 5-12. MANDATORY 4-SEGMENT FOLDED WINGS (pure winter white with subtle molt flecks & dark shafts)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const xPad = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Segment 1: wing_{L,R}_shoulder (plump snow-white lesser coverts)
    const [sx0, sx1] = xPad(7, 14);
    part(`wing_${side}_shoulder`, 'torso', [s * 9, 20, 3], [sx0, 14, -4], [sx1, 25, 9], (draw) => {
      fillEllipsoid(draw, s * 10.2, 19.6, 2.5, 2.8, 4.0, 4.8, (x, y, z) => {
        const h = hash3(x, y, z);
        if (y > 21 && h > 0.88) return PAL.moltTaupe;
        return h > 0.55 ? PAL.snowPure : PAL.snowMain;
      });
    });

    // Segment 2: wing_{L,R}_inner (rounded winter-white median coverts hugging plump flanks)
    const [ix0, ix1] = xPad(7, 15);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 11, 18, -2], [ix0, 12, -11], [ix1, 24, 3], (draw) => {
      fillEllipsoid(draw, s * 11.0, 18.4, -1.6, 2.2, 3.2, 2.8, PAL.snowShade);
      for (let z = -10; z <= 1; z++) {
        const t = (1 - z) / 11;
        const yTop = Math.round(22.2 - t * 3.4);
        const yBot = Math.round(15.2 - t * 2.8);
        const xCenter = s * (11.2 + Math.sin(t * Math.PI) * 1.0);
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(xCenter) + dx;
            const h = hash3(x, y, z);
            const col =
              h > 0.9
                ? PAL.moltUmber
                : h > 0.84
                  ? PAL.moltTaupe
                  : y > yTop - 2
                    ? PAL.snowPure
                    : PAL.snowMain;
            draw.point(x, y, z, col);
          }
        }
      }
    });

    // Segment 3: wing_{L,R}_wrist (snow-white secondaries with faint grey-taupe quill lines)
    const [wx0, wx1] = xPad(6, 15);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 11, 16, -9], [wx0, 11, -18], [wx1, 21, -6], (draw) => {
      fillEllipsoid(draw, s * 10.8, 16.6, -9.0, 2.0, 2.6, 2.4, PAL.snowMain);
      for (let z = -17; z <= -8; z++) {
        const t = (-8 - z) / 9;
        const yTop = Math.round(19.6 - t * 3.0);
        const yBot = Math.round(13.8 - t * 2.2);
        const xCenter = s * (10.6 - t * 2.0);
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = (y + z) % 5 === 0 ? PAL.snowShade : PAL.snowPure;
            draw.point(x, y, z, col);
          }
        }
      }
    });

    // Segment 4: wing_{L,R}_tip (tapered white primaries with fine charcoal quill shafts)
    const [tx0, tx1] = xPad(3, 12);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 8, 15, -16], [tx0, 10, -24], [tx1, 19, -13], (draw) => {
      fillEllipsoid(draw, s * 8.4, 15.0, -15.8, 1.8, 2.0, 2.0, PAL.snowMain);
      for (let z = -23; z <= -15; z++) {
        const t = (-15 - z) / 8;
        const yTop = Math.round(17.2 - t * 2.6);
        const yBot = Math.round(13.2 - t * 2.0);
        const xCenter = s * (8.4 - t * 3.8);
        const halfThick = t > 0.65 ? 0 : 1;
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -halfThick; dx <= halfThick; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = y === yBot && t > 0.4 ? PAL.moltUmber : PAL.snowPure;
            draw.point(x, y, z, col);
          }
        }
      }
    });
  }

  // 13. BLACK-TIPPED WINTER FAN TAIL (tail_0)
  part('tail_0', 'torso', [0, 16, -16], [-7, 11, -30], [7, 20, plugTailTorso.to + 1], (draw) => {
    plugTailTorso.draw(draw.loft, PAL.snowMain);
    draw.loft(tail, -28, -16, (x, y, z) => {
      // Bold jet-black ptarmigan outer tail feathers (z <= -22), with pure white upper coverts at base
      if (z <= -23) return PAL.tailBlack;
      if (z <= -20 && Math.abs(x) >= 2) return PAL.tailBlack;
      return hash3(x, y, z) > 0.55 ? PAL.snowPure : PAL.snowMain;
    });
  });

  // 14-19. FEATHERED SNOW-SHOE WINTER FEET (leg_{L,R}_upper -> lower -> foot_{L,R}, flush at y = 0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLeg = s * 4.4;
    const zLeg = -1.0;
    const cx = Math.round(xLeg);
    const cz = Math.round(zLeg);

    // Thick snow-white feathered drumstick thigh
    part(
      `leg_${side}_upper`,
      'torso',
      [xLeg, 11, zLeg],
      [cx - 4, 5, cz - 4],
      [cx + 4, 16, cz + 4],
      (draw) => {
        fillEllipsoid(draw, xLeg, 11.4, zLeg, 3.0, 3.6, 3.2, (x, y, z) =>
          hash3(x, y, z) > 0.5 ? PAL.snowPure : PAL.snowMain,
        );
        draw.rod(
          [
            [xLeg, 10.8, zLeg, 2.3],
            [xLeg, 6.8, zLeg - 0.5, 1.9],
          ],
          PAL.footFeather,
        );
      },
    );

    // Fully feathered winter-insulated short tarsus
    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [xLeg, 7, zLeg - 0.5],
      [cx - 3, 2, cz - 3],
      [cx + 3, 9, cz + 3],
      (draw) => {
        draw.rod(
          [
            [xLeg, 7.6, zLeg - 0.5, 1.9],
            [xLeg, 4.6, zLeg, 1.8],
            [xLeg, 2.2, zLeg + 0.3, 1.85],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.55 ? PAL.footFeather : PAL.footFeatherShade),
        );
      },
    );

    // Broad feathered snow-shoe toes (3 forward + rear hallux) with dark claw tips flush at y = 0
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [cx, 2, cz],
      [cx - 4, 0, cz - 4],
      [cx + 4, 5, cz + 6],
      (draw) => {
        // Thick feathered heel & central snow-shoe pad at y = 0..2
        for (let y = 0; y <= 2; y++) {
          for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              draw.point(cx + dx, y, cz + dz, y === 0 ? PAL.footFeatherShade : PAL.footFeather);
            }
          }
        }
        // Center forward feathered toe & rear hallux
        for (let dz = -3; dz <= 5; dz++) {
          const isClaw = dz === -3 || dz === 5;
          draw.point(cx, 0, cz + dz, isClaw ? PAL.clawDark : PAL.footFeatherShade);
          draw.point(cx, 1, cz + dz, isClaw ? PAL.clawDark : PAL.footFeather);
          if (!isClaw && dz >= 0 && dz <= 3) {
            draw.point(cx - 1, 0, cz + dz, PAL.footFeather);
            draw.point(cx + 1, 0, cz + dz, PAL.footFeather);
          }
        }
        // Splayed feathered inner & outer snow-shoe toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 4; i++) {
            const tx = cx + ts * (i >= 3 ? 2 : 1);
            const tz = cz + i;
            const isClaw = i === 4;
            draw.point(tx, 0, tz, isClaw ? PAL.clawDark : PAL.footFeatherShade);
            draw.point(tx, 1, tz, isClaw ? PAL.clawDark : PAL.footFeather);
          }
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return wrapPtarmiganWalkGait(handle);
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applyPtarmiganWalkGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.55 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.65 : key === 'run' ? 1.2 : 1.0;
  const phi = t * Math.PI * 2 * MOTION_PROFILE.strideHz * speed + 4.65;
  const s = Math.sin(phi);
  const bob = Math.abs(Math.sin(phi));
  const nod = Math.sin(phi * 2 + 0.35);
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.position.y = torso.pivotLocal.y + 0.008 * bob * amp;
    torso.rotation.x = (0.06 + 0.08 * bob) * amp;
    torso.rotation.z = -0.16 * s * amp;
    torso.rotation.y = -0.10 * s * amp;
  }
  const neck = touch('neck_0');
  if (neck) neck.rotation.x = (0.12 + 0.28 * nod) * amp;
  const head = touch('head');
  if (head) head.rotation.x = (-0.08 - 0.18 * nod) * amp;
  const tail = touch('tail_0');
  if (tail) {
    tail.rotation.x = -0.18 * nod * amp;
    tail.rotation.y = 0.18 * s * amp;
  }
  for (const [side, dir] of [['L', 1], ['R', -1]]) {
    const swing = s * dir;
    const lift = Math.max(0, swing);
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = (-0.64 * lift + 0.36 * Math.max(0, -swing)) * amp;
    if (lo) lo.rotation.x = 0.80 * lift * amp;
    if (ft) ft.rotation.x = -0.18 * lift * amp - (up ? up.rotation.x * 0.5 : 0);
    const ws = touch(`wing_${side}_shoulder`);
    if (ws) ws.rotation.z += (side === 'L' ? -1 : 1) * 0.14 * bob * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapPtarmiganWalkGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animatePtarmigan(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyPtarmiganWalkGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindPtarmiganMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updatePtarmigan(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyPtarmiganWalkGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

export function buildVisual(ctx = {}) {
  const handle = buildPtarmiganRig(ASSET_ID, ctx);
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (handle.object3D?.userData) {
    handle.object3D.userData.expressionSpec = EXPRESSION_SPEC;
    handle.object3D.userData.speciesTaxonomy = SPECIES_TAXONOMY;
  }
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

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const PTARMIGAN_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '雪地白雷鸟',
  nameEn: 'Snowfield Feathered-Foot Ptarmigan',
  rigCategory: 'avian',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildPtarmiganRig(ASSET_ID, {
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
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.009,
  speciesRigTarget: 'avian_grouse',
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
      eyelidHex: '#c42c24',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#c42c24' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#c42c24' },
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
      eyeGlowHex: '#1c1816',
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
        -0.045,
        0.009,
        0.036
      ],
      "max": [
        -0.027,
        0.027,
        0.054
      ]
    },
    "center": [
      -0.036,
      0.018,
      0.045
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "Round",
    "irisHex": "#e8a846",
    "eyelidHex": "#c42c24",
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.036,
        0.009,
        0.036
      ],
      "max": [
        0.054,
        0.027,
        0.054
      ]
    },
    "center": [
      0.045,
      0.018,
      0.045
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "Round",
    "irisHex": "#e8a846",
    "eyelidHex": "#c42c24",
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '雪地白雷鸟',
  nameEn: 'Snowfield Feathered-Foot Ptarmigan',
  lore: '终年留居高山雪原的耐寒白雷鸟，冬羽纯白带细微灰褐换羽斑纹，眼上饰鲜红眉肉冠，连短足脚趾都覆满防冻雪白绒羽，尾端炭黑分明。',
  category: 'fauna',
  subCategory: 'alpine_arid_nocturnal',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.25, h: 0.31, d: 0.51 }),
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'alpine_arid_nocturnal', 'ptarmigan', 'grouse', 'avian', 'winged']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 112,
    maxPrimitives: 164,
    sharedMaterialKeys: Object.freeze(['feather', 'skin_living', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'snowfield_ptarmigan',
    speciesTaxonomy: SPECIES_TAXONOMY,
    expressionSpec: EXPRESSION_SPEC,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: PTARMIGAN_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

function _i6w13SemPick(rgb, pal, fallback) {
  const r = (rgb >>> 16) & 255, g = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback, bestD = 1e12;
  for (let i = 0; i < pal.length; i += 2) {
    const h = pal[i];
    const dr = r - ((h >>> 16) & 255);
    const dg = g - ((h >>> 8) & 255);
    const db = b - (h & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = pal[i + 1]; }
  }
  return best;
}
