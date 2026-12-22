import { rig } from '../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Medium",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#544438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#e8b654",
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
        -0.093,
        0,
        0.1085
      ],
      "max": [
        -0.0465,
        0.062,
        0.1395
      ]
    },
    "center": [
      -0.0775,
      0.031,
      0.124
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0155,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#736c66",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.062,
        0,
        0.1085
      ],
      "max": [
        0.1085,
        0.062,
        0.1395
      ]
    },
    "center": [
      0.093,
      0.031,
      0.124
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0155,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#736c66",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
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


export const ASSET_ID = 'c2_pet_pack_companion_burro';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0155;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'attack',
  'attack_stomp',
  'attack_bite',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "HorizontalRect",
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: "warm_amber",
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.093, 0, 0.1085]),
      max: Object.freeze([-0.0465, 0.062, 0.1395]),
    }),
    center: Object.freeze([-0.0775, 0.031, 0.124]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0155,
    pupilShape: 'HorizontalRect',
    irisHex: '#3b2a1e',
    eyelidHex: '#736c66',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.062, 0, 0.1085]),
      max: Object.freeze([0.1085, 0.062, 0.1395]),
    }),
    center: Object.freeze([0.093, 0.031, 0.124]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0155,
    pupilShape: 'HorizontalRect',
    irisHex: '#3b2a1e',
    eyelidHex: '#736c66',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "hoof_kick",
  emergentActions: Object.freeze(["hoof_paw_ground", "dust_bathe", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,

  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.55,
  breathHz: 0.36,
  breath: 0.014,
  sway: 0.048,
  lateral: 0.024,
  counter: 0.040,
  tailLag: 0.58,
  curiosity: 0.20,
  windup: 0.28,
  strike: 0.16,
  recovery: 0.48,
});

function makePalette() {
  return {
    dunGrey: paint('fur', 0x8e887e),
    dunShadow: paint('fur', 0x746f66),
    creamMuzzle: paint('fur', 0xe6dcc8),
    dorsalCross: paint('fur', 0x3a3632),
    earInner: paint('ashlar', 0xd8c4b4),
    darkEye: paint('glaze', 0x1e1816),
    hoofDark: paint('ashlar', 0x2b2724),
    blanketCrimson: paint('silk', 0xb83630),
    blanketGold: paint('silk', 0xdca23a),
    blanketTeal: paint('silk', 0x2f7476),
    canvasBag: paint('silk', 0xc8b48e),
    leatherStrap: paint('silk', 0x523420),
    brassBuckle: paint('metal', 0xe2b448),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0x9c545c,
    oralTongueHex: 0xde828c,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Sturdy compact burro barrel, solid chest, thick neck, long equine muzzle
  return axialProfile([
    [-25, 29.0, 6.8, 6.8],
    [-16, 33.0, 10.0, 9.6],
    [-3, 32.8, 9.8, 9.6],
    [10, 33.4, 9.8, 9.8],
    [19, 35.8, 8.2, 8.6],
    [25, 42.4, 6.8, 7.2],
    [31, 47.4, 6.8, 6.8],
    [36, 46.8, 6.4, 6.2],
    [42, 43.8, 4.8, 4.8],
    [47, 42.4, 4.0, 4.0],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn) {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x++) {
    for (let y = sy; y <= ey; y++) {
      for (let z = sz; z <= ez; z++) {
        point(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn);
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', false, { rx: [-0.30, 0.32], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
    torso: jointLimits('torso', false, { rx: [-0.30, 0.34], ry: [-0.30, 0.30], rz: [-0.20, 0.20] }),
    neck: jointLimits('neck', false, { rx: [-0.48, 0.98], ry: [-0.52, 0.52], rz: [-0.24, 0.24] }),
    head: jointLimits('head', false, { rx: [-0.44, 0.72], ry: [-0.52, 0.52], rz: [-0.24, 0.24] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.48], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.38, 0.38] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.38, 0.38] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.52, 0.58], ry: [-0.62, 0.62], rz: [-0.30, 0.30] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.52, 0.58], ry: [-0.62, 0.62], rz: [-0.30, 0.30] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.52, 0.58], ry: [-0.62, 0.62], rz: [-0.30, 0.30] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.82, 0.80], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.88], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.82, 0.80], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.88], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.80, 0.80], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.80, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.80, 0.80], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.80, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'ungulate',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [0, -14 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [0, -14 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [0, -14 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [0, -14 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'pack_saddle', bone: 'torso', at: [0, 10 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout_tip', bone: 'head', at: [0, -4 * vs, 16 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyBurroMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Tufted donkey tail swish
  const tail = ['tail_0', 'tail_1', 'tail_2'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 2.6 - i * 0.55;
    if (a === 'sleep') {
      j.rotation.y += 0.14;
      j.rotation.x -= 0.08;
    } else {
      j.rotation.y += 0.28 * Math.sin(ph);
      j.rotation.x += 0.06 * Math.cos(ph * 0.8);
    }
  }

  // Expressive long donkey ear swivel
  const earWave = Math.sin(t * 2.1);
  if (n.ear_L) {
    n.ear_L.rotation.x += a === 'roar' ? -0.32 : 0.10 * earWave;
    n.ear_L.rotation.z -= 0.08 * Math.cos(t * 1.7);
  }
  if (n.ear_R) {
    n.ear_R.rotation.x += a === 'roar' ? -0.32 : -0.10 * earWave;
    n.ear_R.rotation.z += 0.08 * Math.cos(t * 1.7);
  }

  // Graze lowers pale cream muzzle close to ground with steady chewing rhythm
  if (a === 'graze') {
    const chew = Math.sin(t * 4.2);
    if (n.torso) n.torso.rotation.x += 0.16;
    if (n.neck) n.neck.rotation.x += 0.74 + 0.06 * chew;
    if (n.head) n.head.rotation.x += 0.34 - 0.04 * chew;
    if (n.jaw) n.jaw.rotation.x += 0.10 + 0.08 * Math.abs(chew);
  } else if (a === 'attack_stomp' || a === 'attack') {
    const lift = Math.max(0, Math.sin(t * 6.0));
    if (n.leg_FL_upper) n.leg_FL_upper.rotation.x -= 0.65 * lift;
    if (n.leg_FL_lower) n.leg_FL_lower.rotation.x += 0.55 * lift;
    if (n.neck) n.neck.rotation.x -= 0.16 * lift;
  } else if (a === 'attack_bite') {
    const nip = Math.max(0, Math.sin(t * 6.8));
    if (n.jaw) n.jaw.rotation.x += 0.36 * nip;
  } else if (a === 'roar' || a === 'special') {
    // Classic donkey bray
    const bray = Math.abs(Math.sin(t * 4.8));
    if (n.neck) n.neck.rotation.x -= 0.24;
    if (n.head) n.head.rotation.x -= 0.14;
    if (n.jaw) n.jaw.rotation.x += 0.34 * bray;
  } else if (a === 'sleep') {
    if (n.neck) n.neck.rotation.x += 0.44;
    if (n.head) n.head.rotation.x += 0.24;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Dun-grey donkey coat with pale cream muzzle/belly and dark dorsal cross-stripe
  const burroSkin = (x, y, z, v) => {
    // Pale cream muzzle tip & underside belly
    if (z >= 41 || v < -0.35) return pal.creamMuzzle(x, y, z);
    // Dark dorsal stripe along spine & shoulder cross-stripe over withers
    const spineStripe = v > 0.68 && Math.abs(x) <= 1.6 && z >= -24 && z <= 22;
    const withersCross = v > 0.15 && z >= 10 && z <= 13 && Math.abs(x) <= 9.5;
    if (spineStripe || withersCross) return pal.dorsalCross(x, y, z);
    return v < -0.15 ? pal.dunShadow(x, y, z) : pal.dunGrey(x, y, z);
  };

  const jawHinge = [0, 42, 34];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 42.8 - (z - 34) * 0.14,
    tip: 47,
    baleen: false,
    skin: burroSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    return c === null ? null : burroSkin(x, y, z, v);
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    return c === null ? null : burroSkin(x, y, z, v);
  };

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    ASSET_ID,
    VOXEL_SIZE,
    'quadruped',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: { ...mouth.meta, back: 34, tip: 45 },
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyBurroMotion,
    },
  );
  const _origBone = r.bone.bind(r);
  r.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      const lx0 = pivot[0] - origin[0];
      const ly0 = pivot[1] - origin[1];
      const lz0 = pivot[2] - origin[2];
      const stampSem = (wx, wy, wz, col, mat = 1) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, col, mat);
        }
      };
      const clearSem = (wx, wy, wz) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.clear(gx, gy, gz);
        }
      };
      if (boneName === 'jaw') {
        for (let z = 36; z <= 42; z++) {
          for (let x = -1; x <= 1; x++) {
            const ax = Math.abs(x);
            const floorY = 42 - (ax === 0 ? 3 : 1);
            stampSem(x, 38, z, burroSkin(x, 38, z, -0.5), 1);
            for (let y = floorY + 1; y <= 42; y++) clearSem(x, y, z);
            stampSem(x, floorY, z, ax === 1 ? pal.oralGumHex : pal.oralTongueHex, 1);
          }
        }
        for (let z = 36; z <= 46; z++) {
          for (const s of [-1, 1]) {
            for (const dx of [2, 3]) {
              for (const y of [39, 40, 41, 42]) {
                const col = z >= 40 ? pal.creamMuzzle(s * dx, y, z) : burroSkin(s * dx, y, z, 0);
                stampSem(s * dx, y, z, col, 1);
              }
            }
          }
        }
        for (let z = 43; z <= 47; z++) {
          for (let x = -2; x <= 2; x++) {
            stampSem(x, 41, z, pal.creamMuzzle(x, 41, z), 1);
            stampSem(x, 42, z, pal.creamMuzzle(x, 42, z), 1);
          }
        }
        return;
      }
      // Internal throat bulkhead & vaulted upper palate roof strictly inside burro muzzle (|x|<=1, zero exterior bleed)
      for (let z = 32; z <= 34; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 40; y <= 45; y++) stampSem(x, y, z, mouth.meta.throat, 1);
        }
      }
      for (let z = 36; z <= 42; z++) {
        for (let x = -1; x <= 1; x++) {
          const ax = Math.abs(x);
          const roofY = 43 + (ax === 0 ? 3 : 1);
          for (let y = 42; y < roofY; y++) clearSem(x, y, z);
          stampSem(x, roofY, z, pal.oralPalateHex, 1);
        }
        for (const s of [-1, 1]) {
          const lipCol = z >= 40 ? pal.creamMuzzle(s * 2, 43, z) : burroSkin(s * 2, 43, z, 0);
          stampSem(s * 2, 43, z, lipCol, 1);
          stampSem(s * 3, 43, z, lipCol, 1);
        }
      }
      for (let z = 43; z <= 45; z++) clearSem(0, 42, z);
      // Option B recessed eye socket cavity + solid dark backing
      for (const _es of [-1, 1]) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            for (let _ox = 0; _ox <= 1; _ox++) clearSem(_es * (5 + _ox), 47 + _oy, 38 + _oz);
            stampSem(_es * 4, 47 + _oy, 38 + _oz, 0x111014, 1);
          }
          stampSem(_es * 5, 47 + _oy, 37, 0x111014, 1);
        }
      }
        for (const s of [-1, 1]) {
          const ex = s * 5;
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isCatchlight = oy === 1 && oz === 1;
                const isPupil = oy === 0 && oz === 1;
                const eyeCol = isCatchlight ? 0xf5f7fa : (isPupil ? 0x161210 : (oy === 1 ? 0xf4c64a : 0xe8b43c));
                stampSem(ex + s * ox, 47 + oy, 38 + oz, eyeCol, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + ox, 47 + 2, 38 + oz, 0x736c66, 'eyelid_skin');
              stampSem(ex + ox, 47 - 1, 38 + oz, 0x736c66, 'eyelid_skin');
            }
          }
        }
    });
  };


  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (sturdy compact burro hindquarters)
  const pelvisPlug = loftSocketPlug(profile, -4, 1, 0.22, 2);
  part('pelvis', 'root', [0, 31, -15], [-13, 19, -28], [13, 45, pelvisPlug.to + 2], ({ loft }) => {
    loft(profile, -25, -4, burroSkin);
    pelvisPlug.draw(loft, pal.dunGrey);
  });

  // 2. Torso (burro barrel + colorful woven saddle blanket + twin leather-strapped canvas panniers & brass buckles)
  const torsoBackPlug = loftSocketPlug(profile, -5, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 19, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 32, 4], [-17, 19, torsoBackPlug.from - 2], [17, 46, torsoFrontPlug.to + 2], ({ point, rod, loft }) => {
    loft(profile, -5, 19, burroSkin);
    torsoBackPlug.draw(loft, pal.dunGrey);
    torsoFrontPlug.draw(loft, pal.dunGrey);

    // Colorful woven saddle blanket draped over back and upper flanks (z = -10..11)
    for (let z = -10; z <= 11; z++) {
      const isTrim = z === -10 || z === 11;
      const isTeal = z === -8 || z === -7 || z === 8 || z === 9;
      const col = isTrim ? pal.blanketGold : (isTeal ? pal.blanketTeal : pal.blanketCrimson);
      // Top saddle blanket arch
      for (let x = -10; x <= 10; x++) {
        const yTop = Math.round(42.5 - (x * x) * 0.045);
        point(x, yTop, z, col(x, yTop, z));
        point(x, yTop + 1, z, col(x, yTop + 1, z));
      }
      // Side skirts
      for (const s of [-1, 1]) {
        for (let y = 31; y <= 38; y++) {
          point(s * 10, y, z, col(s * 10, y, z));
          point(s * 11, y, z, col(s * 11, y, z));
        }
      }
    }

    // Leather girth cinch strap wrapped snugly around belly & back ellipse
    for (const z of [2, 3]) {
      const [cy, rx, ry] = profile(z);
      for (let x = -Math.floor(rx); x <= Math.floor(rx); x++) {
        const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
        const yBot = Math.round(cy - dy);
        const yTop = Math.round(cy + dy);
        point(x, yBot, z, pal.leatherStrap(x, yBot, z));
        point(x, yTop, z, pal.leatherStrap(x, yTop, z));
      }
    }

    // Twin leather-strapped canvas panniers with brass buckles on left & right flanks
    for (const s of [-1, 1]) {
      const xIn = s * 11;
      const xOut = s * 16;
      const xMin = Math.min(xIn, xOut);
      const xMax = Math.max(xIn, xOut);
      // Canvas pannier body
      box(point, xMin, 27, -8, xMax, 38, 7, pal.canvasBag);
      // Leather top flap & vertical twin straps
      box(point, xMin, 37, -8, xMax, 39, 7, pal.leatherStrap);
      box(point, s * 16, 28, -5, s * 16, 39, -4, pal.leatherStrap);
      box(point, s * 16, 28, 3, s * 16, 39, 4, pal.leatherStrap);
      // Bright brass buckles on outer pannier face
      box(point, s * 16, 32, -5, s * 16, 34, -4, pal.brassBuckle);
      box(point, s * 16, 32, 3, s * 16, 34, 4, pal.brassBuckle);
      // Rolled travel bedroll tucked atop saddle bridge
      rod([[s * 9, 43.5, -7, 2.0], [0, 44.2, -7, 2.0]], pal.canvasBag);
    }
  });

  // 3. Neck (thick sturdy burro neck + short upright dark mane + leather halter strap)
  const neckBackPlug = loftSocketPlug(profile, 19, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 31, 1, 0.22, 2);
  part('neck', 'torso', [0, 36, 20], [-10, 27, neckBackPlug.from - 2], [10, 56, neckFrontPlug.to + 2], ({ point, rod, loft }) => {
    loft(profile, 19, 31, burroSkin);
    neckBackPlug.draw(loft, pal.dunGrey);
    neckFrontPlug.draw(loft, pal.dunGrey);
    // Short stiff upright dark donkey mane crest
    rod([[0, 44, 19, 1.8], [0, 49, 24, 1.8], [0, 53, 29, 1.6]], pal.dorsalCross);
    // Leather travel halter ring around throat
    for (let x = -7; x <= 7; x++) {
      for (let y = 34; y <= 49; y++) {
        const dx = x / 7.2;
        const dy = (y - 42.0) / 7.2;
        const d = dx * dx + dy * dy;
        if (d >= 0.78 && d <= 1.22) {
          const zBand = Math.round(25.0 + (y - 42.0) * 0.36);
          point(x, y, zBand, pal.leatherStrap(x, y, zBand));
        }
      }
    }
    box(point, -1, 34, 24, 1, 36, 26, pal.brassBuckle);
  });

  // 4. Head (burro skull, pale cream muzzle, dark eyes, leather noseband halter)
  const headPlug = loftSocketPlug(profile, 31, -1, 0.22, 2);
  part('head', 'neck', [0, 46, 31], [-10, 36, headPlug.from - 2], [10, 56, 50], ({ point, rod, loft }) => {
    // Cheek housing rod before headPlug & loft so jaw hinge seals cleanly
    rod([[-4.8, 43.2, 34.0, 3.6], [4.8, 43.2, 34.0, 3.6]], pal.dunGrey);
    headPlug.draw(loft, pal.dunGrey);
    loft(profile, 31, 47, shadeUpperHead);
    for (const s of [-1, 1]) {
      // Dark expressive burro eyes flush on skull sides with pale cream eye-ring accent
      box(point, s * 5, 47, 37, s * 6, 48, 39, pal.darkEye);
      point(s * 6, 49, 38, pal.creamMuzzle(s * 6, 49, 38));
      // Soft dark nostrils embedded on pale cream muzzle tip
      point(s * 2, 43, 47, pal.dorsalCross(s * 2, 43, 47));
    }
    // Leather halter noseband curved flush over bridge of muzzle
    for (const z of [41, 42]) {
      const [cy, rx, ry] = profile(z);
      for (let x = -Math.floor(rx); x <= Math.floor(rx); x++) {
        const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
        const yTop = Math.round(cy + dy);
        point(x, yTop, z, pal.leatherStrap(x, yTop, z));
      }
    }
  });

  // 5. Long Upright Dark-Tipped Burro Ears (articulated ear_L & ear_R)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    part(`ear_${side}`, 'head', [s * 4, 52, 33], [s * 4 - 4, 50, 29], [s * 4 + 5, 67, 37], ({ point, rod }) => {
      rod(
        [
          [s * 4.0, 52.0, 33.0, 2.3],
          [s * 5.2, 57.5, 32.8, 2.1],
          [s * 6.0, 62.5, 32.6, 1.8],
        ],
        pal.dunGrey,
      );
      // Dark ear tips
      rod([[s * 6.0, 62.5, 32.6, 1.7], [s * 6.4, 65.5, 32.5, 1.3]], pal.dorsalCross);
      // Pale inner ear hollow
      box(point, s * 4, 54, 34, s * 5, 61, 34, pal.earInner);
    });
  }

  // 6. Articulated Jaw (OralSculpt lower jaw + cream chin lofted solidly onto profile)
  part('jaw', 'head', jawHinge, [-6, 36, 33], [6, 45, 48], ({ loft }) => {
    loft(profile, 34, 47, shadeLowerJaw);
  });

  // 7. Tufted 3-Segment Donkey Tail (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 31, -24], [-4, 21, -30], [4, 34, -22], ({ rod }) => {
    rod([[0, 31.2, -23.5, 2.0], [0, 26.8, -26.5, 1.7], [0, 22.8, -27.8, 1.5]], pal.dunGrey);
  });
  part('tail_1', 'tail_0', [0, 23, -28], [-4, 14, -32], [4, 25, -25], ({ rod }) => {
    rod([[0, 22.8, -27.8, 1.5], [0, 18.8, -28.6, 1.4], [0, 15.6, -29.0, 1.4]], pal.dunShadow);
  });
  part('tail_2', 'tail_1', [0, 16, -29], [-4, 8, -33], [4, 18, -25], ({ rod }) => {
    // Dark tufted donkey tail switch
    rod([[0, 15.6, -29.0, 1.8], [0, 12.2, -29.2, 2.3], [0, 9.6, -29.0, 1.6]], pal.dorsalCross);
  });

  // 8. Sturdy Burro Legs (even-Y lower pivots at y = 14, lo[1] = 0, solid dark hooves at y = 0..3)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Front leg
    part(`leg_F${side}_upper`, 'torso', [s * 7, 28, 14], [s * 7 - 5, 13, 9], [s * 7 + 5, 35, 19], ({ rod }) => {
      rod([[s * 7.0, 31.0, 14.0, 3.6], [s * 7.0, 22.5, 14.2, 3.0], [s * 7.0, 14.4, 14.4, 2.6]], pal.dunGrey);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 7, 14, 14], [s * 7 - 5, 0, 10], [s * 7 + 5, 17, 19], ({ point, rod }) => {
      rod([[s * 7.0, 14.6, 14.4, 2.5], [s * 7.0, 8.0, 14.4, 2.2], [s * 7.0, 4.0, 14.6, 2.3]], pal.dunShadow);
      // Solid dark equine hoof flush at y = 0..3
      box(point, s * 7 - 2, 0, 12, s * 7 + 2, 3, 17, pal.hoofDark);
    });

    // Hind leg
    part(`leg_B${side}_upper`, 'pelvis', [s * 7, 28, -15], [s * 7 - 5, 13, -22], [s * 7 + 5, 35, -10], ({ rod }) => {
      rod([[s * 7.0, 31.0, -15.0, 4.0], [s * 7.0, 22.0, -17.8, 3.2], [s * 7.0, 14.4, -16.4, 2.7]], pal.dunGrey);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 7, 14, -16], [s * 7 - 5, 0, -21], [s * 7 + 5, 17, -11], ({ point, rod }) => {
      rod([[s * 7.0, 14.6, -16.4, 2.5], [s * 7.0, 8.0, -16.0, 2.2], [s * 7.0, 4.0, -15.6, 2.3]], pal.dunShadow);
      // Solid dark hind hoof flush at y = 0..3
      box(point, s * 7 - 2, 0, -18, s * 7 + 2, 3, -13, pal.hoofDark);
    });
  }

  return r.complete();
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const MOTION_FIT = Object.freeze(makeMotionFit());
export const motionFit = MOTION_FIT;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionFit: MOTION_FIT,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '矮脚灰毛驴',
  nameEn: 'Short-Legged Grey Burro',
  lore: '乡野行商与采药学徒最亲密的矮脚灰毛驴，背覆十字深灰背线，两肋挂着精巧皮革小驮包与铜扣，踏步稳健吃苦耐劳，更能嗅出掩埋路旁的旧行囊。',
  category: 'pet',
  baseClass: 'TameablePetArchetypeBase',
  sculptArchetype: 'pack_burro',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  buildVisual,
  createInstance,
  build,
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
