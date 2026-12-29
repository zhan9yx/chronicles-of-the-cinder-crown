import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "mustelid_otter",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.01,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4e4036",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f0bc4a",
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
        -0.06,
        0.01,
        0.05
      ],
      "max": [
        -0.05,
        0.04,
        0.08
      ]
    },
    "center": [
      -0.055,
      0.025,
      0.065
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": 6047286,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc4a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.06,
        0.01,
        0.05
      ],
      "max": [
        0.07,
        0.04,
        0.08
      ]
    },
    "center": [
      0.065,
      0.025,
      0.065
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": 6047286,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc4a",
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


export const ASSET_ID = 'c5_fau_riverbank_otter';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.01;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  idle: 'prowl',
  tailLag: 0.78,
  strideHz: 2.0,
  sway: 0.052,
  stanceRoll: 0.026,
  bob: 0.016,
  headBob: 0.034,
  jawOpen: 0.36,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const OTTER_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.44], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.42], ry: [-0.5, 0.5], rz: [-0.26, 0.26], bend: 0.5 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.22, 0.22], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.22, 0.22], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.34], ry: [-0.44, 0.44], rz: [-0.2, 0.2], bend: 0.46 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.38, 0.38], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.5 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.54 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'nose_tip',
      bone: 'head',
      at: Object.freeze([0, 0, 14 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  furDeep: 0x382419,
  furMid: 0x4f3524,
  furGloss: 0x694832,
  furSheen: 0x825f47,
  bellyCream: 0xdcd4c6,
  bellyAsh: 0xc2b8a8,
  bellyShade: 0xa69b8b,
  earInner: 0x7d5d49,
  noseBlack: 0x1a1717,
  eyeDark: 0x141212,
  eyeGlint: 0xf8f6f0,
  whisker: 0xebe6db,
  gum: 0x2e2420,
  palate: 0x7d3742,
  tongue: 0xd9737f,
  webDark: 0x2c211b,
  webMid: 0x42332a,
  claw: 0x292320,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function otterFurShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Pale cream-ash throat, cheeks & belly
  if (ny < -0.25 && z > -26) {
    return n > 0.65 ? PAL.bellyShade : n > 0.25 ? PAL.bellyAsh : PAL.bellyCream;
  }
  if (z > 16 && ny < 0.05 && Math.abs(nx) < 0.72) {
    return n > 0.5 ? PAL.bellyCream : PAL.bellyAsh;
  }
  // Glossy wet chestnut-brown dorsal pelage with subtle water sheen
  if (ny > 0.68 && Math.abs(nx) < 0.5 && n > 0.62) {
    return PAL.furSheen;
  }
  return n > 0.7 ? PAL.furGloss : n < 0.25 ? PAL.furDeep : PAL.furMid;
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

function buildProfiles() {
  // Unified streamlined semi-aquatic otter spine from rudder tail tip (-62) through trunk to neck (+26)
  const spine = axialProfile([
    [-62, 6.0, 1.3, 1.2],
    [-52, 7.6, 2.5, 2.3],
    [-42, 9.6, 3.8, 3.5],
    [-32, 11.4, 5.2, 4.8],
    [-22, 13.0, 6.8, 6.2],
    [-12, 14.0, 8.2, 7.4],
    [0, 14.4, 8.6, 7.6],
    [10, 15.0, 8.0, 7.2],
    [17, 16.4, 6.8, 6.2],
    [22, 18.2, 6.0, 5.6],
    [26, 19.6, 5.8, 5.4],
  ]);

  // Flattened streamlined otter skull & broad whiskered muzzle along +Z (z = 18..39)
  const head = axialProfile([
    [18, 18.0, 5.6, 5.0],
    [23, 19.6, 6.8, 5.6],
    [28, 19.8, 7.2, 5.6],
    [33, 19.2, 5.8, 4.6],
    [37, 18.8, 4.4, 3.8],
    [39, 18.6, 3.0, 2.8],
  ]);

  return { spine, head };
}

function buildRiverbankOtterRig(id = ASSET_ID, ctx = {}) {
  const { spine, head } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Fish-biting oral cavity carved into the otter muzzle
  const mouth = oralSculpt(head, {
    hinge: [0, 17, 27],
    lip: (z) => 17.5 + 0.04 * (z - 27),
    tip: 38,
    skin: (x, y, z, ny, nx) => {
      if (z >= 37 && ny > 0.05 && Math.abs(nx) < 0.65) return PAL.noseBlack;
      return otterFurShade(x, y, z, ny, nx);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoNeck = loftSocketPlug(spine, 16, -1, 0.38, 3);
  const plugNeckHead = loftSocketPlug(head, 25, -1, 0.38, 3);
  const plugTail1 = loftSocketPlug(spine, -22, 1, 0.4, 3);
  const plugTail2 = loftSocketPlug(spine, -36, 1, 0.4, 3);
  const plugTail3 = loftSocketPlug(spine, -50, 1, 0.4, 3);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: OTTER_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });


  // I6-W13: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w13OrigBone = kernel.bone;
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
  const _otterDist = (rgb, hex) => {
    const dr = ((rgb >>> 16) & 255) - ((hex >>> 16) & 255);
    const dg = ((rgb >>> 8) & 255) - ((hex >>> 8) & 255);
    const db = (rgb & 255) - (hex & 255);
    return dr * dr + dg * dg + db * db;
  };
  kernel.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w13OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'fur';
    return _w13OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val || (val >>> 24) !== 1) continue;
        const rgb = val & 0xFFFFFF;
        let nextKey = primaryMat;
        if (/head|nose|jaw/.test(name)) {
          if (_otterDist(rgb, PAL.noseBlack) <= 36 || _otterDist(rgb, PAL.gum) <= 64 || _otterDist(rgb, PAL.palate) <= 64 || _otterDist(rgb, PAL.tongue) <= 64) {
            nextKey = 'skin_living';
          } else if (_otterDist(rgb, PAL.whisker) <= 64) {
            nextKey = 'plaster';
          }
        } else if (/foot|paw|claw/.test(name)) {
          if (_otterDist(rgb, PAL.claw) <= 36) nextKey = 'plaster';
          else if (_otterDist(rgb, PAL.webDark) <= 64 || _otterDist(rgb, PAL.webMid) <= 64) nextKey = 'skin_living';
        }
        if (nextKey !== primaryMat) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(kernel);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    kernel.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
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
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. TORSO (supple cylindrical wet chestnut otter trunk + cream-ash belly)
  part('torso', 'root', [0, 14, 0], [-10, 5, -24], [10, 24, 19], (draw) => {
    draw.loft(spine, -22, 16, otterFurShade);
  });

  // 2. NECK_0 (streamlined thick semi-aquatic neck)
  part('neck_0', 'torso', [0, 16, 16], [-8, 10, 10], [8, 26, 27], (draw) => {
    plugTorsoNeck.draw(draw.loft, PAL.furDeep);
    draw.loft(spine, 15, 26, otterFurShade);
  });

  // 3. HEAD (oralSculpt fish-biting muzzle + glossy black nose + whiskered cheeks + dark bead eyes)
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  partEye('head', 'neck_0', [0, 19, 25], [-11, 14, 18], [11, 27, 41], (draw, setMat) => {
    plugNeckHead.draw(draw.loft, PAL.furDeep);
    draw.loft(head, 22, 39, (x, y, z, ny, nx, depth) => {
      if (z >= 34 && z <= 35 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 20 : ax === 1 ? 18 : 17;
        if (y < roofY) return null;
        if (ax === 0 && y === roofY) return PAL.palate;
        return otterFurShade(x, y, z, ny, nx);
      }
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOralCol(c) ? otterFurShade(x, y, z, ny, nx) : c;
    });
    // Sealed interior throat bulkhead at z = 27..28 wrapped in dark otter fur
    for (let z = 27; z <= 28; z++) {
      for (let y = 15; y <= 19; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(-3, y, z, PAL.furDeep);
        draw.point(3, y, z, PAL.furDeep);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 14, z, PAL.furDeep);
        draw.point(x, 20, z, PAL.furDeep);
      }
    }
    for (let z = 34; z <= 35; z++) {
      draw.point(0, 20, z, PAL.palate);
      draw.point(0, 21, z, PAL.furDeep);
      for (const sx of [-1, 1]) {
        for (let y = 18; y <= 20; y++) draw.point(sx, y, z, PAL.furDeep);
      }
      for (const sx of [-2, 2]) {
        for (let y = 17; y <= 20; y++) draw.point(sx, y, z, PAL.furDeep);
      }
    }
    draw.point(0, 20, 36, PAL.furDeep);
    mouth.dentition(draw, true);

    // Broad glossy black diamond nose
    fillEllipsoid(draw, 0, 19, 39, 2.2, 1.6, 1.4, PAL.noseBlack);

    // Expressive dark bead eyes with bright catchlight (semantic eyelid + cornea)
    for (const side of [-1, 1]) {
      for (let x = side * 5 - 1; x <= side * 5 + 1; x++) {
        for (let y = 19; y <= 23; y++) {
          for (let z = 29; z <= 33; z++) {
            const isCore = y >= 20 && y <= 22 && z >= 30 && z <= 32;
            if (isCore) {
              const col = (y === 22 && z === 31) ? PAL.eyeGlint : PAL.eyeDark;
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 23 || y === 19 || z === 29 || z === 33) {
              setMat(x, y, z, PAL.furDeep, 'eyelid_skin');
            }
          }
        }
      }
      // Lively fanned pale whiskers rooted directly into the muzzle cheek pads (zero floating voxels)
      // Lower whisker strand rooted at (side*4, 18, 36)
      draw.point(side * 4, 18, 36, PAL.whisker);
      draw.point(side * 5, 18, 36, PAL.whisker);
      draw.point(side * 6, 18, 35, PAL.whisker);
      draw.point(side * 7, 17, 34, PAL.whisker);
      // Upper whisker strand rooted at (side*4, 19, 36)
      draw.point(side * 4, 19, 36, PAL.whisker);
      draw.point(side * 5, 19, 36, PAL.whisker);
      draw.point(side * 6, 19, 36, PAL.whisker);
      draw.point(side * 7, 19, 35, PAL.whisker);
    }
  });

  // 4. JAW (independent articulated lower jaw carved by oralSculpt)
  part('jaw', 'head', [0, 17, 27], [-6, 13, 25], [6, 19, 39], (draw) => {
    draw.loft(head, 26, 38, (x, y, z, ny, nx, depth) => {
      if (z >= 34 && z <= 35 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 17 : 15;
        if (y > yTop) return null;
        if (ax === 0 && y === 15) return PAL.tongue;
        return PAL.furDeep;
      }
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.furDeep : c;
    });
    for (let z = 34; z <= 35; z++) {
      for (let x = -2; x <= 2; x++) draw.point(x, 14, z, PAL.furDeep);
      for (const sx of [-2, 2]) {
        for (let y = 15; y <= 17; y++) draw.point(sx, y, z, PAL.furDeep);
      }
      for (const sx of [-1, 1]) draw.point(sx, 15, z, PAL.furDeep);
      draw.point(0, 15, z, PAL.tongue);
    }
    for (let z = 36; z <= 38; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 14, z, PAL.furDeep);
        draw.point(x, 15, z, PAL.furDeep);
      }
    }
    mouth.dentition(draw, false);
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w17cSweep(draw.point, [[-2.352, 17, 27, 1.5], [2.352, 17, 27, 1.5]], PAL.furDeep);
  });

  // 5. SMALL ROUNDED WATER-SHEDDING EARS (`ear_L`, `ear_R`)
  for (const side of [-1, 1]) {
    const earName = side < 0 ? 'ear_L' : 'ear_R';
    const px = side * 6;
    part(earName, 'head', [px, 23, 25], [px - 3, 21, 23], [px + 3, 26, 27], (draw) => {
      fillEllipsoid(draw, px + side * 0.5, 24, 25, 1.8, 1.8, 1.4, (x, y, z) =>
        z >= 26 ? PAL.earInner : PAL.furDeep,
      );
    });
  }

  // 6. MULTI-SEGMENT SUPPLE MUSCULAR RUDDER TAIL (`tail_1 -> tail_2 -> tail_3`)
  part('tail_1', 'torso', [0, 13, -22], [-8, 6, -38], [8, 21, -15], (draw) => {
    plugTail1.draw(draw.loft, PAL.furDeep);
    draw.loft(spine, -36, -22, otterFurShade);
  });

  part('tail_2', 'tail_1', [0, 11, -36], [-6, 4, -52], [6, 17, -30], (draw) => {
    plugTail2.draw(draw.loft, PAL.furDeep);
    draw.loft(spine, -50, -36, otterFurShade);
  });

  part('tail_3', 'tail_2', [0, 9, -50], [-4, 3, -63], [4, 13, -45], (draw) => {
    plugTail3.draw(draw.loft, PAL.furDeep);
    draw.loft(spine, -62, -50, otterFurShade);
  });

  // 7. SHORT STURDY WEBBED LIMBS (leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR})
  const limbs = [
    { id: 'FL', side: -1, hipZ: 12, kneeZ: 11, ankleZ: 12, isFront: true },
    { id: 'FR', side: 1, hipZ: 12, kneeZ: 11, ankleZ: 12, isFront: true },
    { id: 'BL', side: -1, hipZ: -15, kneeZ: -17, ankleZ: -15, isFront: false },
    { id: 'BR', side: 1, hipZ: -15, kneeZ: -17, ankleZ: -15, isFront: false },
  ];

  for (const l of limbs) {
    const lx = l.side * 7;
    const hipY = 12;
    const kneeY = 6;

    part(
      `leg_${l.id}_upper`,
      'torso',
      [lx, hipY, l.hipZ],
      [lx - 4, kneeY - 2, Math.min(l.hipZ, l.kneeZ) - 4],
      [lx + 4, hipY + 4, Math.max(l.hipZ, l.kneeZ) + 4],
      (draw) => {
        __w17cSweep(draw.point, 
          [
            [lx, hipY + 1, l.hipZ, l.isFront ? 2.9 : 3.4],
            [lx, kneeY, l.kneeZ, 2.3],
          ],
          PAL.furMid,
        );
      },
    );

    part(
      `leg_${l.id}_lower`,
      `leg_${l.id}_upper`,
      [lx, kneeY, l.kneeZ],
      [lx - 4, 1, Math.min(l.kneeZ, l.ankleZ) - 4],
      [lx + 4, kneeY + 3, Math.max(l.kneeZ, l.ankleZ) + 4],
      (draw) => {
        __w17cSweep(draw.point, 
          [
            [lx, kneeY, l.kneeZ, 2.1],
            [lx, 2, l.ankleZ, 1.9],
          ],
          PAL.furDeep,
        );
      },
    );

    // Broad webbed paddling paw grounded flat at exact y === 0
    part(
      `paw_${l.id}`,
      `leg_${l.id}_lower`,
      [lx, 2, l.ankleZ],
      [lx - 4, 0, l.ankleZ - 3],
      [lx + 4, 4, l.ankleZ + 6],
      (draw) => {
        // Webbed palm pad spanning y = 0..2
        fillBox(draw, lx - 3, 0, l.ankleZ - 1, lx + 3, 1, l.ankleZ + 3, (x, y, z) => {
          if (y === 0) return PAL.webDark;
          return Math.abs(x - lx) === 1 && z >= l.ankleZ + 1 ? PAL.webMid : PAL.furDeep;
        });
        fillBox(draw, lx - 2, 1, l.ankleZ - 2, lx + 2, 2, l.ankleZ + 2, PAL.furDeep);
        // Splayed webbed toes & claws at y = 0
        for (const tx of [-3, -1, 1, 3]) {
          draw.point(lx + tx, 0, l.ankleZ + 4, PAL.claw);
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildRiverbankOtterRig(ASSET_ID, ctx);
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

const OTTER_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '河岸水獭',
  nameEn: 'Riverbank Otter',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildRiverbankOtterRig(ASSET_ID, {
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.06, 0, 0.04]),
      max: Object.freeze([-0.03, 0.05, 0.09]),
    }),
    center: Object.freeze([-0.045, 0.025, 0.065]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: 0x1e1612,
    eyelidHex: 0x5c4636,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.04, 0, 0.04]),
      max: Object.freeze([0.07, 0.05, 0.09]),
    }),
    center: Object.freeze([0.055, 0.025, 0.065]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: 0x1e1612,
    eyelidHex: 0x5c4636,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '河岸水獭',
  nameEn: 'Riverbank Otter',
  lore: '栖息于清澈溪畔的灵巧河岸水獭，湿润油亮的深栗褐背毛与浅奶油灰喉腹相衬，摆动三段柔韧肌肉长尾与带蹼短肢在河岸嬉水捕鱼。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['fauna', 'wildlife', 'riverbank', 'otter', 'mustelid', 'semi_aquatic', 'quadruped']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 96,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['fur', 'skin_living', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'riverbank_otter',
  }),
  eyeProfile: EYE_PROFILE,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: OTTER_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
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
