import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "deer_cervid",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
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
      eyelidHex: "#5a4634",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.12,
      eyeGlowHex: "#d9a452",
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
        -0.175,
        0,
        0.1
      ],
      "max": [
        -0.1,
        0.125,
        0.25
      ]
    },
    "center": [
      -0.1375,
      0.0625,
      0.175
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "HorizontalRect",
    "irisHex": "#d9a452",
    "eyelidHex": "#6b5642",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.125,
        0,
        0.1
      ],
      "max": [
        0.2,
        0.125,
        0.25
      ]
    },
    "center": [
      0.1625,
      0.0625,
      0.175
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "HorizontalRect",
    "irisHex": "#d9a452",
    "eyelidHex": "#6b5642",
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


export const ASSET_ID = 'c2_fauna_tundra_antler_elk';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.025;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.12, moodTint: 'warm_amber' });

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  idle: 'graze',
  strideHz: 1.45,
  sway: 0.032,
  stanceRoll: 0.018,
  bob: 0.02,
  headBob: 0.036,
  jawOpen: 0.34,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'antler_gore',
  emergentActions: Object.freeze(['antler_display', 'ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const ELK_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.54], ry: [-0.38, 0.38], rz: [-0.2, 0.2], bend: 0.54 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.46], ry: [-0.42, 0.42], rz: [-0.24, 0.24], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.35, 0.35], ry: [-0.32, 0.32], rz: [-0.35, 0.35] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.35, 0.35], ry: [-0.32, 0.32], rz: [-0.35, 0.35] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'antler_crown',
      bone: 'head',
      at: Object.freeze([0, 14 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'muzzle_tip',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 21 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  maneDeep: 0x291f18,
  maneMid: 0x3b2b20,
  maneWarm: 0x523c2b,
  coatLight: 0xa19582,
  coatMid: 0x8a7e6d,
  coatDark: 0x6c6153,
  spineDark: 0x4d4136,
  rumpCream: 0xeae1d1,
  rumpShade: 0xd1c5b2,
  antlerBase: 0xc9beaa,
  antlerIvory: 0xeae5da,
  antlerFrost: 0xd2e7f2,
  antlerIceTip: 0xb7daed,
  hoofBlack: 0x1e1c1e,
  hoofEdge: 0x363336,
  fetlockDark: 0x3d2e23,
  noseDark: 0x26201d,
  eyeDark: 0x24170f,
  eyeIris: 0xd9a452,
  eyeGlint: 0xf4eee2,
  earInner: 0x8f7464,
  gum: 0x9e545c,
  palate: 0x6e363e,
  tongue: 0xbf6870,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function elkCoatShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Iconic pale cream-ivory rump patch on rear hindquarters
  if (z <= -21 && ny > -0.35) {
    return n > 0.65 ? PAL.rumpShade : PAL.rumpCream;
  }
  // Thick dark umber winter neck mane & brisket ruff transitioning smoothly into torso
  if (z >= 10) {
    const blend = Math.min(1, (z - 10) / 10);
    if (n < blend * 0.85 || ny < 0.1) {
      return n > 0.65 ? PAL.maneWarm : n < 0.25 ? PAL.maneDeep : PAL.maneMid;
    }
  }
  // Darker dorsal spine ridge
  if (ny > 0.68 && Math.abs(nx) < 0.4) {
    return PAL.spineDark;
  }
  return n > 0.7 ? PAL.coatLight : n < 0.25 ? PAL.coatDark : PAL.coatMid;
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
  // Powerful deep-chested tundra elk trunk with muscular shoulder hump rising into thick maned neck (z = -31..35)
  const body = axialProfile([
    [-31, 45.0, 5.2, 5.6],
    [-26, 46.5, 9.6, 9.6],
    [-18, 46.0, 11.4, 11.2],
    [-8, 45.2, 11.6, 11.4],
    [4, 46.4, 12.6, 12.4],
    [14, 49.0, 13.0, 13.2],
    [22, 52.0, 10.2, 11.4],
    [28, 56.5, 8.2, 9.2],
    [33, 60.5, 7.0, 7.6],
    [36, 62.5, 6.4, 6.8],
  ]);

  // Noble elongated cervid skull tapering to lichen-grazing muzzle along +Z (z = 24..53)
  const head = axialProfile([
    [24, 60.0, 6.2, 6.2],
    [30, 63.0, 7.6, 7.2],
    [36, 63.4, 7.8, 7.2],
    [42, 62.0, 5.8, 5.4],
    [48, 60.6, 4.4, 4.4],
    [52, 60.0, 3.6, 3.8],
    [54, 59.8, 2.6, 2.8],
  ]);

  return { body, head };
}

function buildTundraAntlerElkRig(id = ASSET_ID, ctx = {}) {
  const { body, head } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Lichen-grazing cervid oral cavity
  const mouth = oralSculpt(head, {
    hinge: [0, 58, 36],
    lip: (z) => 58.6 + 0.04 * (z - 36),
    tip: 52,
    skin: (x, y, z, ny, nx) => {
      if (z >= 51 && ny > -0.1 && Math.abs(nx) < 0.7) return PAL.noseDark;
      return z < 44 ? PAL.maneMid : PAL.coatDark;
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoNeck = loftSocketPlug(body, 20, -1, 0.38, 3);
  const plugNeckHead = loftSocketPlug(head, 32, -1, 0.38, 3);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 36, tip: 48 },
    limits: ELK_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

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

  // 1. TORSO (winter ash-taupe coat + cream rump patch + dark brisket mane transition)
  part('torso', 'root', [0, 44, 0], [-15, 31, -33], [15, 64, 24], (draw) => {
    draw.loft(body, -31, 21, elkCoatShade);
  });

  // 2. NECK_0 (thick deep-umber shaggy winter mane neck)
  part('neck_0', 'torso', [0, 50, 20], [-13, 38, 12], [13, 70, 37], (draw) => {
    plugTorsoNeck.draw(draw.loft, PAL.maneDeep);
    draw.loft(body, 19, 36, (x, y, z, ny) => {
      const n = hash3(x, y, z);
      if (ny < -0.2) return n > 0.5 ? PAL.maneDeep : PAL.maneMid;
      return n > 0.65 ? PAL.maneWarm : PAL.maneMid;
    });
    // Hanging shaggy throat mane fringe beneath neck
    for (let z = 19; z <= 33; z += 2) {
      const len = Math.round(4 + Math.sin(((z - 19) / 14) * Math.PI) * 4);
      const [cy, , ry] = body(z);
      const baseBot = Math.ceil(cy - ry);
      fillBox(draw, -3, baseBot - len, z, 3, baseBot, z + 1, (x, y) =>
        (x + y) % 2 === 0 ? PAL.maneDeep : PAL.maneMid,
      );
    }
  });

  // 3. HEAD (oralSculpt grazing muzzle + majestic broad palmate frost-ivory antlers with brow tines)
  partEye('head', 'neck_0', [0, 62, 32], [-34, 54, 14], [34, 94, 56], (draw, setMat, clearMat) => {
    plugNeckHead.draw(draw.loft, PAL.maneDeep);
    draw.loft(head, 29, 54, (x, y, z, ny, nx, depth) => {
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if (Math.abs(x) >= 3 || z >= 49) {
        if (c === PAL.gum || c === PAL.palate || c === PAL.tongue) return PAL.coatDark;
      }
      return c;
    });
    mouth.dentition(draw, true);
    // Internal throat bulkhead strictly inside elk skull/neck (z=34..36, x=-3..3, y=56..61, zero exterior bleed)
    for (let z = 34; z <= 36; z++) {
      for (let x = -3; x <= 3; x++) {
        for (let y = 56; y <= 61; y++) {
          draw.point(x, y, z, z === 36 ? mouth.meta.throat : PAL.maneDeep);
        }
      }
    }
    // Vaulted internal palate roof strictly inside elk muzzle (z=38..45, x=-2..2, zero exterior bleed)
    for (let z = 38; z <= 45; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 59 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 55; y < roofY; y++) clearMat(x, y, z);
        draw.point(x, roofY, z, PAL.palate);
      }
    }

    // Dark broad elk nose leather
    fillEllipsoid(draw, 0, 60, 53, 2.8, 2.2, 2.0, PAL.noseDark);

    // Calm dark amber cervid eyes (semantic eyelid + cornea)
    for (const side of [-1, 1]) {
      for (let x = side * 6 - 1; x <= side * 6 + 1; x++) {
        for (let y = 62; y <= 66; y++) {
          for (let z = 36; z <= 41; z++) {
            const isCore = y >= 63 && y <= 65 && z >= 37 && z <= 40;
            if (isCore) {
              const col = (y === 65 && z === 39) ? PAL.eyeGlint : (y === 64 && z === 39 ? PAL.eyeDark : PAL.eyeIris);
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 66 || y === 62 || z === 36 || z === 41) {
              setMat(x, y, z, PAL.maneDeep, 'eyelid_skin');
            }
          }
        }
      }
    }

    // MAGNIFICENT PALMATE FROST-IVORY ANTLER RACK (both sides, brow tines + broad frost palms + crown tines)
    for (const side of [-1, 1]) {
      // Main sweeping antler beam rising from skull pedicle outward & backward
      draw.rod(
        [
          [side * 4, 69, 34, 2.1],
          [side * 12, 74, 33, 2.0],
          [side * 22, 80, 28, 1.8],
          [side * 28, 86, 22, 1.5],
        ],
        PAL.antlerBase,
      );

      // Forward-sweeping forked brow tine (眉枝) projecting over forehead
      draw.rod(
        [
          [side * 7, 71, 34, 1.6],
          [side * 10, 74, 42, 1.3],
          [side * 9, 79, 46, 0.9],
        ],
        PAL.antlerIvory,
      );
      draw.rod(
        [
          [side * 9, 73, 40, 1.1],
          [side * 14, 77, 43, 0.8],
        ],
        PAL.antlerFrost,
      );

      // Broad flattened palmate antler web (掌状鹿角盘) spanning x = ±14..±30, y = 76..87, z = 20..33
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const px = Math.round(side * (13 + t * 16));
        const pyCenter = 76 + t * 10;
        const pzCenter = 32 - t * 11;
        const spanZ = Math.round(2.5 + Math.sin(t * Math.PI) * 4.5);
        for (let dz = -spanZ; dz <= spanZ; dz++) {
          const z = Math.round(pzCenter + dz);
          const y = Math.round(pyCenter + dz * 0.25);
          const isFrostEdge = Math.abs(dz) >= spanZ - 1 || t > 0.72;
          const col = isFrostEdge ? PAL.antlerFrost : PAL.antlerIvory;
          draw.point(px, y, z, col);
          draw.point(px, y + 1, z, isFrostEdge ? PAL.antlerIceTip : PAL.antlerIvory);
        }
      }

      // Five frost-tipped crown tines fanning upward from the palm rim
      const tines = [
        [15, 79, 32, 17, 86, 35],
        [19, 81, 30, 21, 89, 32],
        [23, 83, 27, 25, 92, 28],
        [27, 85, 23, 30, 93, 23],
        [29, 86, 19, 33, 91, 16],
      ];
      for (const [x0, y0, z0, x1, y1, z1] of tines) {
        draw.rod(
          [
            [side * x0, y0, z0, 1.3],
            [side * x1, y1, z1, 0.8],
          ],
          PAL.antlerIceTip,
        );
      }
    }
  });

  // 4. JAW (independent lichen-grazing lower jaw carved by oralSculpt + internal tongue trough)
  partEye('jaw', 'head', [0, 58, 36], [-6, 53, 34], [6, 61, 53], (draw, _setMat, clearMat) => {
    draw.loft(head, 35, 52, (x, y, z, ny, nx, depth) => {
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if (Math.abs(x) >= 3 || z >= 46) {
        if (c === PAL.gum || c === PAL.palate || c === PAL.tongue) return PAL.coatDark;
      }
      return c;
    });
    mouth.dentition(draw, false);
    // Contoured internal tongue trough strictly inside elk lower jaw (z=38..45, x=-2..2, zero exterior bleed)
    for (let z = 38; z <= 45; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = 58 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 60; y++) clearMat(x, y, z);
        draw.point(x, floorY, z, PAL.tongue);
        for (let y = 54; y < floorY; y++) draw.point(x, y, z, PAL.coatDark);
      }
    }
    // Solid dark-coat front lower chin cap at z=46..51 (zero pink bleed at muzzle tip)
    for (let z = 46; z <= 51; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 55; y <= 57; y++) {
          draw.point(x, y, z, PAL.coatDark);
        }
      }
    }
  });

  // 5. ALERT FLARED EARS (`ear_L`, `ear_R`)
  for (const side of [-1, 1]) {
    const earName = side < 0 ? 'ear_L' : 'ear_R';
    const px = side * 6;
    const tipX = side * 14;
    part(
      earName,
      'head',
      [px, 67, 31],
      [Math.min(px, tipX) - 2, 64, 26],
      [Math.max(px, tipX) + 2, 74, 34],
      (draw) => {
        draw.rod(
          [
            [px, 67, 31, 1.9],
            [side * 10, 70, 29, 1.7],
            [tipX, 72, 28, 1.0],
          ],
          PAL.maneMid,
        );
        draw.rod(
          [
            [px + side * 1, 67, 32, 1.1],
            [side * 11, 70, 30, 0.9],
          ],
          PAL.earInner,
        );
      },
    );
  }

  // 6. SHORT CREAM-BUFF TAIL (`tail_0`)
  part('tail_0', 'torso', [0, 46, -29], [-4, 38, -35], [4, 49, -27], (draw) => {
    draw.rod(
      [
        [0, 46, -29, 2.4],
        [0, 42, -32, 2.0],
        [0, 39, -33, 1.4],
      ],
      PAL.rumpCream,
    );
  });

  // 7. SLENDER MUSCULAR UNGULATE LEGS & BROAD BLACK SNOW HOOVES
  const limbs = [
    { id: 'FL', side: -1, hipZ: 15, kneeZ: 15, ankleZ: 16, isFront: true },
    { id: 'FR', side: 1, hipZ: 15, kneeZ: 15, ankleZ: 16, isFront: true },
    { id: 'BL', side: -1, hipZ: -20, kneeZ: -24, ankleZ: -21, isFront: false },
    { id: 'BR', side: 1, hipZ: -20, kneeZ: -24, ankleZ: -21, isFront: false },
  ];

  for (const l of limbs) {
    const lx = l.side * 9;
    const hipY = l.isFront ? 41 : 42;
    const kneeY = l.isFront ? 22 : 23;

    part(
      `leg_${l.id}_upper`,
      'torso',
      [lx, hipY, l.hipZ],
      [lx - 6, kneeY - 2, Math.min(l.hipZ, l.kneeZ) - 6],
      [lx + 6, hipY + 5, Math.max(l.hipZ, l.kneeZ) + 6],
      (draw) => {
        draw.rod(
          [
            [lx, hipY + 1, l.hipZ, l.isFront ? 4.4 : 5.0],
            [lx, Math.round((hipY + kneeY) * 0.5), Math.round((l.hipZ + l.kneeZ) * 0.5), 3.4],
            [lx, kneeY, l.kneeZ, 2.6],
          ],
          l.isFront ? PAL.maneMid : PAL.coatMid,
        );
      },
    );

    part(
      `leg_${l.id}_lower`,
      `leg_${l.id}_upper`,
      [lx, kneeY, l.kneeZ],
      [lx - 4, 3, Math.min(l.kneeZ, l.ankleZ) - 4],
      [lx + 4, kneeY + 3, Math.max(l.kneeZ, l.ankleZ) + 4],
      (draw) => {
        draw.rod(
          [
            [lx, kneeY, l.kneeZ, 2.4],
            [lx, 13, Math.round((l.kneeZ + l.ankleZ) * 0.5), 1.9],
            [lx, 5, l.ankleZ, 2.1],
          ],
          PAL.fetlockDark,
        );
      },
    );

    // Broad snow-treading cloven black hoof grounded flat at exact y === 0
    part(
      `hoof_${l.id}`,
      `leg_${l.id}_lower`,
      [lx, 5, l.ankleZ],
      [lx - 4, 0, l.ankleZ - 4],
      [lx + 4, 7, l.ankleZ + 6],
      (draw) => {
        // Cloven left & right hoof toes splayed for tundra snow
        for (const cx of [-2, 1]) {
          fillBox(draw, lx + cx, 0, l.ankleZ - 2, lx + cx + 1, 3, l.ankleZ + 4, (x, y) =>
            y === 0 ? PAL.hoofBlack : y === 3 ? PAL.hoofEdge : PAL.hoofBlack,
          );
        }
        // Fetlock & rear snow dewclaws
        fillBox(draw, lx - 2, 3, l.ankleZ - 2, lx + 2, 6, l.ankleZ + 2, PAL.fetlockDark);
        draw.point(lx - 1, 2, l.ankleZ - 3, PAL.hoofEdge);
        draw.point(lx + 1, 2, l.ankleZ - 3, PAL.hoofEdge);
      },
    );
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildTundraAntlerElkRig(ASSET_ID, ctx);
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const ELK_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '苔原巨角麋鹿',
  nameEn: 'Tundra Antler Elk',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildTundraAntlerElkRig(ASSET_ID, {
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.175, 0, 0.1]),
      max: Object.freeze([-0.1, 0.125, 0.25]),
    }),
    center: Object.freeze([-0.1375, 0.0625, 0.175]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'HorizontalRect',
    irisHex: '#3a2614',
    eyelidHex: '#6b5642',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.125, 0, 0.1]),
      max: Object.freeze([0.2, 0.125, 0.25]),
    }),
    center: Object.freeze([0.1625, 0.0625, 0.175]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'HorizontalRect',
    irisHex: '#3a2614',
    eyelidHex: '#6b5642',
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '苔原巨角麋鹿',
  nameEn: 'Tundra Antler Elk',
  lore: '漫步于寒地苔原的雄伟巨角麋鹿，头顶宽大掌状霜白象牙鹿角与眉枝，厚实深褐冬毛颈鬃过渡至浅灰棕身躯与米白臀斑，踏雪黑蹄沉稳有力。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['fauna', 'wildlife', 'tundra', 'elk', 'deer', 'ungulate', 'antler']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 128,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'winter_fur', 'frost_antler']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'tundra_antler_elk',
  }),
  eyeProfile: EYE_PROFILE,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: ELK_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
