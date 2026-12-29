import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_speckled_farm_hen';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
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
      if (name === 'head' || name === 'eye_L' || name === 'eye_R') {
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
      if (c != null) {
        eyeG.clear(lx, ly, lz);
        eyeG.set(lx, ly, lz, 0x161414, 1);
        eyeG.set(lx, ly, lz, c, mat);
      }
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

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.024,
        0.008,
        0.008
      ],
      "max": [
        -0.016,
        0.024,
        0.024
      ]
    },
    "center": [
      -0.02,
      0.016,
      0.016
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": 14251782,
    "eyelidHex": 10702888,
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.024,
        0.008,
        0.008
      ],
      "max": [
        0.032,
        0.024,
        0.024
      ]
    },
    "center": [
      0.028,
      0.016,
      0.016
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": 14251782,
    "eyelidHex": 10702888,
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'graze',
  wingLag: 0.42,
  glideRatio: 0.22,
  strideHz: 1.56,
  sway: 0.085,
  bob: 0.022,
  headBob: 0.14,
  jawOpen: 0.34,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
});

const HEN_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.52, 0.56], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.56 }),
  head: jointLimits('head', false, { rx: [-0.48, 0.52], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.55 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'beak_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 11 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  russetMid: 0xa35028,
  russetBright: 0xbf6836,
  umberDeep: 0x452f20,
  umberMid: 0x664630,
  creamBright: 0xf2ebdc,
  creamShade: 0xd8ceb9,
  combRed: 0xd92424,
  combDeep: 0xa6181c,
  combLight: 0xeb443d,
  beakGold: 0xe6b53c,
  beakShade: 0xc28f25,
  beakTip: 0x7d5a1c,
  eyeAmber: 0xdc8220,
  eyePupil: 0x1a1310,
  eyeGlint: 0xf8f4ea,
  gum: 0xc2656e,
  palate: 0x94444c,
  tongue: 0xd97d85,
  shankGold: 0xdba739,
  shankDark: 0xb08023,
  claw: 0x362b22,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

// Speckled barred farm-hen plumage (interlaced russet, umber brown & cream-white flecks)
function speckledFeatherShade(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  const bar = (Math.floor(z * 0.65) + Math.floor(y * 0.65)) % 3;
  if (n > 0.78 || (bar === 0 && (x + y + z) % 2 === 0)) {
    return ny < -0.25 ? PAL.creamShade : PAL.creamBright;
  }
  if (bar === 1) {
    return n > 0.5 ? PAL.russetBright : PAL.russetMid;
  }
  return n > 0.55 ? PAL.umberMid : PAL.umberDeep;
}

function fillBox({ point }, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const c = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (c != null) point(x, y, z, c);
      }
    }
  }
}

function buildProfiles() {
  // Plump full-breasted hen torso rising smoothly into curved neck (z = -15..17)
  const body = axialProfile([
    [-15, 20.0, 4.2, 4.4],
    [-11, 18.8, 7.6, 7.2],
    [-5, 17.6, 9.8, 8.6],
    [1, 17.4, 10.2, 8.8],
    [7, 18.4, 9.4, 8.4],
    [11, 21.2, 6.8, 6.4],
    [14, 24.8, 5.2, 5.0],
    [17, 28.0, 4.6, 4.4],
  ]);

  // Rounded hen head tapering cleanly into sharp keratin beak along +Z (z = 11..27)
  const head = axialProfile([
    [11, 26.8, 4.4, 4.2],
    [15, 29.2, 5.4, 5.0],
    [18, 29.4, 5.2, 4.8],
    [21, 28.4, 3.6, 3.4],
    [24, 27.6, 2.2, 2.2],
    [27, 27.2, 1.1, 1.2],
  ]);

  return { body, head };
}

function fillHenWingSegment(draw, xStart, xEnd, yStart, yEnd, zLeadStart, zLeadEnd, chordStart, chordEnd, isTip) {
  const steps = Math.abs(xEnd - xStart);
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(xStart + (xEnd - xStart) * t);
    const yLead = yStart + (yEnd - yStart) * t;
    const zLead = zLeadStart + (zLeadEnd - zLeadStart) * t;
    const chord = chordStart + (chordEnd - chordStart) * t;
    const z0 = Math.floor(zLead - chord);
    const z1 = Math.ceil(zLead);

    for (let z = z0; z <= z1; z++) {
      const cz = (zLead - z) / Math.max(1, chord);
      if (isTip && cz > 0.65 && i % 2 === 1) continue;
      const y = Math.round(yLead + Math.sin(cz * Math.PI) * 1.2 - cz * 2.5);
      const col =
        cz > 0.72
          ? i % 2 === 0
            ? PAL.creamBright
            : PAL.umberDeep
          : speckledFeatherShade(x, y, z, 0.3 - cz);
      draw.point(x, y, z, col);
      if (cz < 0.45) {
        draw.point(x, y + 1, z, speckledFeatherShade(x, y + 1, z, 0.6));
      }
    }
  }
}

function buildSpeckledFarmHenRig(id = ASSET_ID, ctx = {}) {
  const { body, head } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Pecking / clucking avian beak cavity
  const shadeHenHead = (x, y, z, ny) => {
    if (z >= 21) return z >= 26 ? PAL.beakTip : ny > 0.1 ? PAL.beakGold : PAL.beakShade;
    return speckledFeatherShade(x, y, z, ny);
  };
  const mouth = oralSculpt(head, {
    hinge: [0, 28, 17],
    lip: (z) => 27.2 - 0.04 * (z - 19),
    tip: 26,
    skin: shadeHenHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoNeck = loftSocketPlug(body, 11, -1, 0.4, 3);
  const plugNeckHead = loftSocketPlug(head, 16, -1, 0.4, 3);

  const kernel = rig(id, VOXEL_SIZE, 'avian', ctx, {
    oral: { ...mouth.meta, back: 19, tip: 25 },
    limits: HEN_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  {
    const _origBone = kernel.bone.bind(kernel);
    const _w13Primary = (bn) => {
    if (bn === 'jaw') return 'plaster';
    if (bn.startsWith('foot_') || bn.endsWith('_lower')) return 'scale';
    return 'feather';
    };
    const _henPal = [
      0xa35028, 'feather', 0xbf6836, 'feather', 0x452f20, 'feather', 0x664630, 'feather', 0xf2ebdc, 'feather', 0xd8ceb9, 'feather',
      0xd92424, 'skin_living', 0xa6181c, 'skin_living', 0xeb443d, 'skin_living',
      0xc2656e, 'skin_living', 0x94444c, 'skin_living', 0xd97d85, 'skin_living',
      0xe6b53c, 'plaster', 0xc28f25, 'plaster', 0x7d5a1c, 'plaster', 0x362b22, 'plaster',
      0xdba739, 'scale', 0xb08023, 'scale',
    ];
    const _w13Classify = (bn, rgb, x, y, z, dims, p) => {
      const m = _i6w13SemPick(rgb, _henPal, p);
      if (m === 'skin_living' && !(bn === 'head' || bn === 'jaw')) return p;
      if (m === 'plaster' && !(bn === 'head' || bn === 'jaw' || bn.startsWith('foot_'))) return p;
      if (m === 'scale' && !(bn.startsWith('foot_') || bn.endsWith('_lower'))) return p;
      return m;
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
                if (!val || (val >>> 24) !== 1) continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _p) {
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

  const { part, eyeBox, eyeClear } = createEyeSculptor(kernel);

  // 1. TORSO (plump speckled barnyard hen body)
  part('torso', 'root', [0, 17, 0], [-12, 8, -17], [12, 28, 14], (draw) => {
    draw.loft(body, -15, 11, speckledFeatherShade);
  });

  // 2. NECK_0 (speckled curved avian neck, recessed inner socket rod to prevent z-fighting)
  part('neck_0', 'torso', [0, 23, 11], [-8, 16, 6], [8, 34, 19], (draw) => {
    draw.rod(
      [
        [0, 21.0, 10, 3.0],
        [0, 22.8, 12, 3.0],
      ],
      PAL.umberDeep,
    );
    draw.loft(body, 12, 16, speckledFeatherShade);
  });

  // 3. HEAD (even lodStep:2 bounds, sharp yellow beak, bright scarlet comb, high-contrast amber eyes)
  part('head', 'neck_0', [0, 29, 16], [-8, 22, 10], [8, 40, 30], (draw) => {
    draw.rod(
      [
        [0, 27.6, 14, 3.2],
        [0, 29.0, 17, 3.2],
      ],
      PAL.umberDeep,
    );
    draw.loft(head, 17, 27, (x, y, z, ny) => {
      if (z >= 20 && y < 28) return null;
      if (z >= 21 && z <= 22 && Math.abs(x) <= 1 && y < 30) return null;
      return shadeHenHead(x, y, z, ny);
    });
    // Strictly enclosed interior throat bulkhead (z = 17..19) + interior-only vaulted palate (z = 21..22)
    for (let z = 17; z <= 19; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 26; y <= 30; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 25, z, speckledFeatherShade(x, 25, z, -0.5));
      }
      for (const sx of [-3, 3]) {
        for (let y = 26; y <= 30; y++) draw.point(sx, y, z, speckledFeatherShade(sx, y, z, 0));
      }
    }
    for (let z = 21; z <= 22; z++) {
      draw.point(0, 30, z, PAL.palate);
      draw.point(0, 31, z, PAL.beakGold);
      for (const sx of [-1, 1]) draw.point(sx, 30, z, PAL.beakGold);
      for (const sx of [-2, 2]) draw.point(sx, 28, z, PAL.beakShade);
    }
    draw.point(0, 30, 23, PAL.beakGold);

    // Sharp pointed keratin upper beak tip
    draw.point(0, 27, 27, PAL.beakGold);
    draw.point(0, 27, 28, PAL.beakTip);
    draw.point(0, 28, 26, PAL.beakGold);

    // Bright scarlet scalloped hen comb on crown (y = 33..39, z = 13..22)
    for (let z = 13; z <= 22; z++) {
      const lobe = Math.sin(((z - 13) / 9) * Math.PI * 3.2);
      const topY = Math.round(36 + Math.max(0, lobe) * 2.6);
      for (let y = 33; y <= topY; y++) {
        draw.point(0, y, z, y >= topY ? PAL.combLight : y <= 34 ? PAL.combDeep : PAL.combRed);
      }
    }

    // Crisp high-contrast lodStep:2-aligned amber-gold eyes with dark obsidian core & clear front sightline
    for (const side of [-1, 1]) {
      const ex0 = side < 0 ? -4 : 3;
      const ex1 = side < 0 ? -3 : 4;
      for (let y = 30; y <= 31; y++) {
        for (let z = 18; z <= 20; z++) {
          eyeClear(side * 5, y, z);
        }
        draw.point(side * 2, y, 18, PAL.eyePupil);
      }
      eyeBox(ex0, 30, 18, ex1, 31, 19, (x, y, z) => {
        if (y === 30 && z === 19) return PAL.eyePupil;
        return 0xf5a820;
      }, 'eye_cornea');
      eyeBox(ex0, 32, 18, ex1, 32, 19, () => PAL.umberDeep, 'eyelid_skin');
    }
  });

  // 4. JAW (independent clucking lower beak with interior-only tongue + compact hanging scarlet twin wattles)
  part('jaw', 'head', [0, 28, 17], [-4, 21, 17], [4, 29, 27], (draw) => {
    draw.rod([[-1.0, 28, 17, 0.85], [1.0, 28, 17, 0.85]], PAL.umberDeep);
    for (let z = 17; z <= 19; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 26; y <= 28; y++) draw.point(x, y, z, PAL.umberDeep);
      }
    }
    draw.loft(head, 19, 26, (x, y, z, ny) => {
      if (y >= 28) return null;
      if (z >= 21 && z <= 22 && Math.abs(x) <= 1 && y > 26) return null;
      return shadeHenHead(x, y, z, ny);
    });
    for (let z = 21; z <= 22; z++) {
      draw.point(0, 25, z, PAL.umberDeep);
      draw.point(0, 26, z, PAL.tongue);
      for (const sx of [-1, 1]) draw.point(sx, 26, z, PAL.beakShade);
      for (const sx of [-2, 2]) {
        draw.point(sx, 27, z, PAL.beakShade);
        draw.point(sx, 28, z, PAL.beakShade);
      }
    }
    draw.point(0, 26, 23, PAL.beakShade);
    draw.point(0, 26, 26, PAL.beakTip);
    // Compact twin hanging scarlet wattles tucked beneath lower beak
    for (const side of [-1, 1]) {
      fillBox(draw, side, 23, 19, side, 25, 20, (x, y) => (y === 23 ? PAL.combLight : PAL.combRed));
    }
  });

  // 5. FOUR-SEGMENT FOLDING WINGS: wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const sx = side * 9;
    const ix = side * 15;
    const wx = side * 22;
    const tx = side * 28;
    const ex = side * 34;

    part(
      `wing_${tag}_shoulder`,
      'torso',
      [sx, 20, 4],
      [Math.min(sx, ix) - 2, 14, -7],
      [Math.max(sx, ix) + 2, 25, 7],
      (draw) => {
        fillHenWingSegment(draw, sx, ix, 20, 21, 5, 5, 9, 10, false);
      },
    );

    part(
      `wing_${tag}_inner`,
      `wing_${tag}_shoulder`,
      [ix, 21, 5],
      [Math.min(ix, wx) - 2, 14, -8],
      [Math.max(ix, wx) + 2, 26, 8],
      (draw) => {
        fillHenWingSegment(draw, ix, wx, 21, 22, 5, 5, 10, 11, false);
      },
    );

    part(
      `wing_${tag}_wrist`,
      `wing_${tag}_inner`,
      [wx, 22, 5],
      [Math.min(wx, tx) - 2, 14, -9],
      [Math.max(wx, tx) + 2, 27, 8],
      (draw) => {
        fillHenWingSegment(draw, wx, tx, 22, 23, 5, 4, 11, 10, false);
      },
    );

    part(
      `wing_${tag}_tip`,
      `wing_${tag}_wrist`,
      [tx, 23, 4],
      [Math.min(tx, ex) - 2, 15, -8],
      [Math.max(tx, ex) + 2, 27, 6],
      (draw) => {
        fillHenWingSegment(draw, tx, ex, 23, 22, 4, 1, 10, 4, true);
      },
    );
  }

  // 6. PERKY UPRIGHT FAN-SHAPED TAIL FEATHERS (`tail_0`)
  part('tail_0', 'torso', [0, 21, -13], [-7, 17, -23], [7, 35, -11], (draw) => {
    for (let i = -3; i <= 3; i++) {
      const fanX = i * 1.4;
      const fanHeight = 12 - Math.abs(i) * 1.4;
      for (let s = 0; s <= fanHeight; s++) {
        const t = s / fanHeight;
        const x = Math.round(fanX * (0.4 + t * 0.7));
        const y = Math.round(21 + t * fanHeight);
        const z = Math.round(-13 - t * 8);
        const col = t > 0.78 ? PAL.creamBright : (s + Math.abs(i)) % 2 === 0 ? PAL.umberDeep : PAL.russetMid;
        draw.point(x, y, z, col);
        draw.point(x, y, z + 1, PAL.umberMid);
      }
    }
  });

  // 7. SCALY THREE-TOED AVIAN LEGS & FEET: leg_L/R_upper -> leg_L/R_lower -> foot_L/R
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const lx = side * 5;

    part(`leg_${tag}_upper`, 'torso', [lx, 14, -1], [lx - 4, 7, -5], [lx + 4, 17, 4], (draw) => {
      draw.rod(
        [
          [lx, 14, -1, 3.0],
          [lx, 9, -2, 2.0],
        ],
        PAL.russetMid,
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 9, -2], [lx - 3, 2, -5], [lx + 3, 11, 3], (draw) => {
      draw.rod(
        [
          [lx, 9, -2, 1.5],
          [lx, 3, -1, 1.3],
        ],
        PAL.shankGold,
      );
    });

    // Three-forward + one-rear scaly avian foot resting flat on exact y === 0
    part(`foot_${tag}`, `leg_${tag}_lower`, [lx, 3, -1], [lx - 5, 0, -6], [lx + 5, 5, 7], (draw) => {
      fillBox(draw, lx - 1, 0, -2, lx + 1, 3, 1, (x, y) => (y === 0 ? PAL.shankDark : PAL.shankGold));
      for (const [dx, dz] of [
        [-3, 4],
        [0, 6],
        [3, 4],
      ]) {
        draw.rod(
          [
            [lx, 1, 0, 0.9],
            [lx + dx, 1, dz - 1, 0.8],
          ],
          PAL.shankGold,
        );
        draw.point(lx + dx, 0, dz, PAL.claw);
        fillBox(draw, lx + dx, 0, 1, lx + dx, 0, dz - 1, PAL.shankDark);
      }
      // Rear hallux toe on y = 0
      fillBox(draw, lx, 0, -5, lx, 1, -2, (x, y, z) => (z <= -4 ? PAL.claw : PAL.shankDark));
    });
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return wrapHenWalkGait(handle);
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applyHenWalkGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.55 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.65 : key === 'run' ? 1.2 : 1.0;
  const phi = t * Math.PI * 2 * MOTION_PROFILE.strideHz * speed + 4.65;
  const s = Math.sin(phi);
  const bob = Math.abs(Math.sin(phi));
  const nod = Math.sin(phi * 2 + 0.4);
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.rotation.x = (0.06 + 0.08 * bob) * amp;
    torso.rotation.z = -0.14 * s * amp;
    torso.rotation.y = -0.09 * s * amp;
    torso.position.y = torso.pivotLocal.y + (0.002 + 0.006 * bob) * amp;
  }
  const neck = touch('neck_0');
  if (neck) neck.rotation.x = (0.14 + 0.36 * nod) * amp;
  const head = touch('head');
  if (head) head.rotation.x = (-0.08 - 0.24 * nod) * amp;
  const tail = touch('tail_0');
  if (tail) {
    tail.rotation.x = -0.22 * nod * amp;
    tail.rotation.y = 0.18 * s * amp;
  }
  const mainRx = torso ? torso.rotation.x : 0;
  for (const [side, dir] of [['L', 1], ['R', -1]]) {
    const swing = s * dir;
    const lift = Math.max(0, swing);
    const back = Math.max(0, -swing);
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = (-0.72 * lift + 0.42 * back) * amp;
    if (lo) lo.rotation.x = 0.55 * lift * amp;
    if (ft) ft.rotation.x = -(mainRx + (up ? up.rotation.x : 0) + (lo ? lo.rotation.x : 0) * 0.75) - 0.14 * lift * amp;
    const ws = touch(`wing_${side}_shoulder`);
    if (ws) ws.rotation.z += (side === 'L' ? -1 : 1) * 0.16 * bob * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapHenWalkGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateHen(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyHenWalkGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindHenMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateHen(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyHenWalkGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

export function buildVisual(ctx = {}) {
  const handle = buildSpeckledFarmHenRig(ASSET_ID, ctx);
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

const HEN_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '芦花农家母鸡',
  nameEn: 'Speckled Farm Hen',
  rigCategory: 'avian',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildSpeckledFarmHenRig(ASSET_ID, {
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
  voxelSizeMeters: 0.008,
  speciesRigTarget: 'avian_lateral_head',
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
      eyelidHex: '#7a6654',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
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
      eyeGlowHex: '#e8b24c',
    },
  },
});

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '芦花农家母鸡',
  nameEn: 'Speckled Farm Hen',
  lore: '圆润饱满的农庄芦花母鸡，红棕、深褐与奶油白斑点羽交错成纹，顶生鲜红鸡冠与肉垂，配四段折叠翅与翘立扇形尾羽。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['fauna', 'wildlife', 'farm', 'hen', 'chicken', 'avian', 'winged']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 112,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['feather', 'scale', 'plaster', 'skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'speckled_farm_hen',
    speciesTaxonomy: SPECIES_TAXONOMY,
    expressionSpec: EXPRESSION_SPEC,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: HEN_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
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
