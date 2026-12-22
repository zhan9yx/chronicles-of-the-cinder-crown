import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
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
        -0.105,
        0,
        0.126
      ],
      "max": [
        -0.084,
        0.063,
        0.189
      ]
    },
    "center": [
      -0.0945,
      0.0315,
      0.1575
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.021,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#2f1c12",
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
        0.105,
        0,
        0.126
      ],
      "max": [
        0.126,
        0.063,
        0.189
      ]
    },
    "center": [
      0.1155,
      0.0315,
      0.1575
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.021,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#2f1c12",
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


export const ASSET_ID = 'c6_mnt_barded_warhorse';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.021;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      if (mat !== undefined) g.set(x - a, y - b, z - c, color, mat);
      else g.set(x - a, y - b, z - c, color);
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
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
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.24, 0.18, 0.14]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.105, 0, 0.126], max: [-0.084, 0.063, 0.189] }, center: [-0.0945, 0.0315, 0.1575], facing: [-1, 0, 0], voxelSize: 0.021, pupilShape: 'HorizontalRect', irisHex: '#3b2416', eyelidHex: '#2f1c12', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.105, 0, 0.126], max: [0.126, 0.063, 0.189] }, center: [0.1155, 0.0315, 0.1575], facing: [1, 0, 0], voxelSize: 0.021, pupilShape: 'HorizontalRect', irisHex: '#3b2416', eyelidHex: '#2f1c12', nocturnal: false },
]);

const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'ungulate',
  intelligenceTier: 'Low',
  attackStyle: 'hoof_kick',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.72,
  breathHz: 0.36,
  breath: 0.014,
  sway: 0.045,
  lateral: 0.020,
  counter: 0.045,
  tailLag: 0.62,
  curiosity: 0.14,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.54,
});

function makePalette() {
  return {
    bayCoat: paint('fur', 0x52311f),
    bayDark: paint('fur', 0x2f1c12),
    bayLight: paint('fur', 0x6e4730),
    blackMane: paint('fur', 0x1a1715),
    steelPlate: paint('metal', 0x9aa6b5),
    steelLight: paint('metal', 0xbcc6d4),
    steelDark: paint('metal', 0x4d5663),
    crimsonCloth: paint('silk', 0x941d1d),
    crimsonDeep: paint('silk', 0x6b1212),
    goldTrim: paint('metal', 0xdfa634),
    warLeather: paint('silk', 0x5c361e),
    hoofIron: paint('ashlar', 0x1c1f25),
    eyeDark: paint('glaze', 0x171210),
    oralGumHex: 0x7c3438,
    oralPalateHex: 0x5c2228,
    oralTongueHex: 0xb54b52,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-28, 52.0, 9.0, 9.2],
    [-18, 54.0, 12.2, 11.2],
    [-6, 52.0, 11.4, 11.4],
    [8, 53.2, 12.6, 12.2],
    [19, 55.2, 11.2, 11.0],
    [26, 63.0, 7.6, 8.2],
    [34, 73.5, 6.0, 6.6],
  ]);
}

function makeHeadProfile() {
  // Strictly ascending Z tuples for equine cranium and elongated muzzle
  return axialProfile([
    [28, 75.5, 5.2, 5.6],
    [34, 77.5, 5.5, 5.8],
    [38, 77.6, 5.8, 6.0],
    [43, 75.2, 4.8, 5.2],
    [49, 72.4, 3.8, 4.2],
    [54, 70.5, 3.2, 3.4],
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
    pelvis: jointLimits('pelvis', true, { rx: [-0.26, 0.28], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
    torso: jointLimits('torso', false, { rx: [-0.24, 0.26], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.95], ry: [-0.48, 0.48], rz: [-0.26, 0.26] }),
    neck_1: jointLimits('neck_1', false, { rx: [-0.40, 0.85], ry: [-0.45, 0.45], rz: [-0.24, 0.24] }),
    head: jointLimits('head', false, { rx: [-0.45, 0.65], ry: [-0.50, 0.50], rz: [-0.24, 0.24] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.48], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.55, 0.65], ry: [-0.55, 0.55], rz: [-0.30, 0.30] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.55, 0.55], ry: [-0.55, 0.55], rz: [-0.30, 0.30] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.55, 0.55], ry: [-0.55, 0.55], rz: [-0.30, 0.30] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.85, 0.90], ry: [-0.20, 0.20], rz: [-0.22, 0.22] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.15, 1.15], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_FL_hoof: jointLimits('leg_FL_hoof', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.85, 0.90], ry: [-0.20, 0.20], rz: [-0.22, 0.22] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.15, 1.15], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_FR_hoof: jointLimits('leg_FR_hoof', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.85, 0.85], ry: [-0.20, 0.20], rz: [-0.22, 0.22] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0.35], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BL_hoof: jointLimits('leg_BL_hoof', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.85, 0.85], ry: [-0.20, 0.20], rz: [-0.22, 0.22] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0.35], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BR_hoof: jointLimits('leg_BR_hoof', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'ungulate',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower', 'leg_FL_hoof'], at: [0, -8 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower', 'leg_FR_hoof'], at: [0, -8 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower', 'leg_BL_hoof'], at: [0, -8 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower', 'leg_BR_hoof'], at: [0, -8 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'saddle_rider_primary', bone: 'torso', at: [0, 14 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'muzzle', bone: 'head', at: [0, -6.5 * vs, 20 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyWarhorseMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Flowing horse tail swish
  const tail = ['tail_0', 'tail_1', 'tail_2'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 2.6 - i * 0.55;
    if (a === 'run' || a === 'attack_charge') {
      j.rotation.x += 0.30 + 0.10 * Math.sin(ph * 1.8);
      j.rotation.y += 0.14 * Math.cos(ph * 1.5);
    } else if (a === 'sleep') {
      j.rotation.x -= 0.08;
      j.rotation.y += 0.04 * Math.sin(t * 0.5);
    } else {
      j.rotation.x += 0.06 * Math.sin(ph);
      j.rotation.y += 0.16 * Math.cos(ph * 0.8);
    }
  }

  // Graze brings snout low toward the ground with rhythmic chewing
  if (a === 'graze') {
    const dip = 0.5 + 0.5 * Math.sin(t * 1.2);
    if (n.neck_0) n.neck_0.rotation.x += 0.58 + 0.10 * dip;
    if (n.neck_1) n.neck_1.rotation.x += 0.44 + 0.08 * dip;
    if (n.head) n.head.rotation.x += 0.24 - 0.06 * dip;
    if (n.jaw) n.jaw.rotation.x += 0.12 + 0.10 * Math.abs(Math.sin(t * 4.5));
  } else if (a === 'roar' || a === 'special' || a === 'attack_stomp') {
    // Warhorse rearing / heavy armored forehoof stomp
    const slam = Math.sin(t * 5.0);
    if (n.neck_0) n.neck_0.rotation.x -= 0.22 + 0.10 * slam;
    if (n.head) n.head.rotation.x -= 0.14 * slam;
    if (n.jaw) n.jaw.rotation.x += 0.24 * Math.max(0, slam);
  } else if (a === 'attack_charge') {
    if (n.neck_0) n.neck_0.rotation.x += 0.16;
    if (n.head) n.head.rotation.x += 0.18;
  } else if (a === 'sleep') {
    if (n.neck_0) n.neck_0.rotation.x += 0.34;
    if (n.neck_1) n.neck_1.rotation.x += 0.22;
    if (n.head) n.head.rotation.x += 0.14;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const bodyProfile = makeBodyProfile();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const bodySkin = (x, y, z, v, u) => {
    // Quilted royal crimson caparison across flanks and upper back with gold border
    if (z >= -26 && z <= 18) {
      if (v > 0.30 && Math.abs(u) < 0.72) {
        // Riveted steel crupper & barding plates over croup and chest
        if (z < -12 || z > 10) return ((x + z) & 3) === 0 ? pal.steelLight(x, y, z) : pal.steelPlate(x, y, z);
        return pal.crimsonCloth(x, y, z);
      }
      if (v > -0.35 && Math.abs(u) >= 0.65) {
        // Gold embroidered lower hem on caparison
        if (v < -0.18) return pal.goldTrim(x, y, z);
        return ((y + z) & 3) === 0 ? pal.crimsonDeep(x, y, z) : pal.crimsonCloth(x, y, z);
      }
    }
    if (v > 0.45 && z > 18) return pal.steelPlate(x, y, z);
    return v < -0.35 ? pal.bayDark(x, y, z) : pal.bayCoat(x, y, z);
  };

  const headSkin = (x, y, z, v, u) => {
    // Riveted steel chanfron head-plate covering forehead and nasal bridge
    if (v > 0.12 && z >= 36 && z <= 51 && Math.abs(u) < 0.78) {
      if (Math.abs(x) <= 1 && z >= 40 && z <= 48) return pal.goldTrim(x, y, z);
      return ((z & 3) === 0) ? pal.steelLight(x, y, z) : pal.steelPlate(x, y, z);
    }
    return v < -0.25 ? pal.bayDark(x, y, z) : pal.bayCoat(x, y, z);
  };

  const jawHinge = [0, 72, 41];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: z => 74.2 - (z - 41) * 0.34,
    tip: 54,
    baleen: false,
    skin: headSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    ASSET_ID,
    VOXEL_SIZE,
    'quadruped',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: { ...mouth.meta, tip: 53 },
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyWarhorseMotion,
    },
  );

  // sculptor() automatically registers virtual root at [0, 0, 0]
  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (hindquarters, riveted steel crupper barding & crimson caparison skirting)
  const pelvisPlug = loftSocketPlug(bodyProfile, 0, 1, 0.22, 2);
  part('pelvis', 'root', [0, 52, -16], [-16, 33, -30], [16, 68, pelvisPlug.to + 2], ({ point, loft }) => {
    loft(bodyProfile, -28, 0, bodySkin);
    pelvisPlug.draw(loft, pal.bayDark);
    // Draped crimson caparison skirting hanging below flanks with gold border hem
    for (const side of [-1, 1]) {
      for (let z = -26; z <= -1; z++) {
        const [, rx] = bodyProfile(z);
        const sx = Math.round(side * (rx + 0.5));
        box(point, sx, 38, z, sx, 48, z, pal.crimsonCloth);
        box(point, sx, 36, z, sx, 37, z, pal.goldTrim);
      }
      // Riveted steel crupper side-plate
      box(point, side * 10, 52, -25, side * 12, 60, -10, pal.steelPlate);
      box(point, side * 12, 54, -24, side * 12, 58, -11, pal.goldTrim);
    }
    // Dorsal steel crupper ridge
    box(point, -2, 64, -24, 2, 66, -6, pal.steelLight);
  });

  // 2. Torso (barrel, steel peytral chest barding, crimson caparison & high-cantle war saddle)
  const torsoBackPlug = loftSocketPlug(bodyProfile, -1, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(bodyProfile, 19, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 52, 0], [-16, 34, torsoBackPlug.from - 2], [16, 73, torsoFrontPlug.to + 2], ({ point, rod, loft }) => {
    loft(bodyProfile, -1, 19, bodySkin);
    torsoBackPlug.draw(loft, pal.bayDark);
    torsoFrontPlug.draw(loft, pal.bayDark);
    // Flowing crimson flank caparison with gold bottom trim
    for (const side of [-1, 1]) {
      for (let z = 0; z <= 18; z++) {
        const [, rx] = bodyProfile(z);
        const sx = Math.round(side * (rx + 0.5));
        box(point, sx, 38, z, sx, 49, z, pal.crimsonCloth);
        box(point, sx, 36, z, sx, 37, z, pal.goldTrim);
      }
    }
    // Heavy riveted steel peytral (chest plate armor) + gold heraldic sunburst boss
    box(point, -10, 44, 17, 10, 58, 21, pal.steelPlate);
    box(point, -8, 46, 21, 8, 56, 22, pal.steelLight);
    box(point, -3, 49, 22, 3, 54, 23, pal.goldTrim);
    // High-cantle ironwood & war-leather knight saddle + steel pommel/cantle guards
    box(point, -8, 62, -6, 8, 65, 8, pal.warLeather);
    box(point, -7, 65, -7, 7, 71, -4, pal.steelPlate); // High armored cantle
    box(point, -6, 69, -7, 6, 72, -5, pal.goldTrim);
    box(point, -6, 65, 6, 6, 70, 9, pal.steelPlate); // High armored pommel
    box(point, -5, 68, 7, 5, 71, 9, pal.goldTrim);
    // Hanging leather stirrup straps & iron stirrups
    for (const side of [-1, 1]) {
      rod([[side * 12.5, 60, 1, 1.0], [side * 13.5, 43, 1, 1.0]], pal.warLeather);
      box(point, side * 13, 39, -1, side * 14, 42, 3, pal.steelDark);
    }
  });

  // 3. Lower Neck (steel crinet lames & thick flowing black mane)
  const neck0BackPlug = loftSocketPlug(bodyProfile, 19, -1, 0.22, 2);
  const neck0FrontPlug = loftSocketPlug(bodyProfile, 27, 1, 0.22, 2);
  part('neck_0', 'torso', [0, 56, 19], [-12, 46, neck0BackPlug.from - 2], [12, 76, neck0FrontPlug.to + 2], ({ point, rod, loft }) => {
    loft(bodyProfile, 19, 27, bodySkin);
    neck0BackPlug.draw(loft, pal.bayDark);
    neck0FrontPlug.draw(loft, pal.bayDark);
    // Overlapping steel crinet neck-armor plates with gold trim
    for (let z = 20; z <= 27; z += 3) {
      const [cy, rx, ry] = bodyProfile(z);
      box(point, -Math.round(rx), Math.round(cy), z - 1, Math.round(rx), Math.round(cy + ry), z + 1, pal.steelPlate);
      box(point, -Math.round(rx), Math.round(cy + ry - 1), z, Math.round(rx), Math.round(cy + ry + 1), z, pal.goldTrim);
    }
    // Thick jet-black warhorse mane crest
    rod([[0, 66, 18, 2.6], [0, 73, 25, 2.4]], pal.blackMane);
  });

  // 4. Upper Neck (upper steel crinet & sweeping mane crest)
  const neck1BackPlug = loftSocketPlug(bodyProfile, 27, -1, 0.22, 2);
  part('neck_1', 'neck_0', [0, 67, 27], [-10, 56, neck1BackPlug.from - 2], [10, 84, 37], ({ point, rod, loft }) => {
    loft(bodyProfile, 27, 34, bodySkin);
    neck1BackPlug.draw(loft, pal.bayDark);
    for (let z = 28; z <= 33; z += 3) {
      const [cy, rx, ry] = bodyProfile(z);
      box(point, -Math.round(rx), Math.round(cy), z - 1, Math.round(rx), Math.round(cy + ry), z + 1, pal.steelPlate);
      box(point, -Math.round(rx), Math.round(cy + ry - 1), z, Math.round(rx), Math.round(cy + ry + 1), z, pal.goldTrim);
    }
    rod([[0, 73, 26, 2.4], [0, 81, 33, 2.2]], pal.blackMane);
  });

  // 5. Head (equine skull, riveted steel chanfron head-plate, OralSculpt upper mouth, bridle & ears)
  const isOralCol = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
  const headPlug = loftSocketPlug(headProfile, 34, -1, 0.20, 2);
  sculptMatBone(r, 'head', 'neck_1', [0, 77, 34], [-9, 66, headPlug.from - 2], [9, 91, 56], ops => {
    const { point, clear, rod, loft } = ops;
    loft(headProfile, 34, 54, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? headSkin(x, y, z, v, u) : c;
    });
    headPlug.draw(loft, pal.bayDark);
    mouth.dentition(ops, true);
    // Sealed interior throat bulkhead at z = 41..42 wrapped in dark bay coat
    for (let z = 41; z <= 42; z++) {
      for (let y = 70; y <= 74; y++) {
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
        point(-3, y, z, pal.bayDark(-3, y, z));
        point(3, y, z, pal.bayDark(3, y, z));
      }
      for (let x = -2; x <= 2; x++) {
        point(x, 69, z, pal.bayDark(x, 69, z));
        point(x, 75, z, pal.bayCoat(x, 75, z));
      }
    }
    // Interior-only vaulted palate at z = 48..51 shielded under armored nose bridge
    for (let z = 48; z <= 51; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 73 : ax === 1 ? 71 : 70;
        for (let y = 66; y < roofY; y++) clear(x, y, z);
        if (ax === 0) {
          point(x, roofY, z, pal.oralPalateHex);
          point(x, roofY + 1, z, headSkin(x, roofY + 1, z, 0.4, 0));
        } else {
          for (let y = roofY; y <= 73; y++) point(x, y, z, pal.bayCoat(x, y, z));
        }
      }
    }
    point(0, 73, 52, pal.bayCoat(0, 73, 52));
    // Steel chanfron brow boss & golden forehead ridge crest
    box(point, -2, 82, 38, 2, 84, 44, pal.goldTrim);
    rod([[0, 83, 41, 1.5], [0, 86, 43, 0.9]], pal.goldTrim);
    // Crimson horsehair crest plume at poll
    rod([[0, 83, 35, 2.0], [0, 89, 32, 1.6]], pal.crimsonCloth);
    // Upright armored ears + expressive dark eyes + leather/steel bridle cheekstraps
    for (const side of [-1, 1]) {
      rod([[side * 3.5, 82, 35, 1.5], [side * 4.2, 89, 36, 0.9]], pal.bayCoat);
      box(point, side * 3, 83, 36, side * 4, 87, 37, pal.steelPlate);
      // Option B micro-recessed equine eye socket with horizontal rect pupil & sliding eyelid
      for (let y = 77; y <= 79; y++) {
        for (let z = 40; z <= 42; z++) {
          clear(side * 6, y, z);
          clear(side * 7, y, z);
          point(side * 4, y, z, 0x100c0a);
          const col = y === 78 ? 0x120e0c : (y === 79 && z === 42 ? 0xe8dfd0 : 0x3b2416);
          point(side * 5, y, z, col, 'eye_cornea');
        }
      }
      for (let z = 40; z <= 42; z++) {
        point(side * 5, 80, z, pal.bayDark(side * 5, 80, z), 'eyelid_skin');
        point(side * 6, 80, z, pal.bayDark(side * 6, 80, z), 'eyelid_skin');
        point(side * 6, 81, z, pal.bayDark(side * 6, 81, z));
      }
      // Bridle cheekstrap & brass bit ring
      rod([[side * 5.2, 80, 38, 0.8], [side * 4.4, 72, 48, 0.8]], pal.warLeather);
      box(point, side * 4, 70, 48, side * 5, 72, 50, pal.goldTrim);
    }
  });

  // 6. Jaw (OralSculpt lower jaw + steel bridle bit bar for LOD1 robustness)
  sculptMatBone(r, 'jaw', 'head', jawHinge, [-7, 64, 39], [7, 76, 55], ops => {
    const { point, clear, rod, loft } = ops;
    loft(headProfile, jawHinge[2], 54, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? pal.bayDark(x, y, z) : c;
    });
    mouth.dentition(ops, false);
    // Solid lower chin & steel bridle curb-bit bar (guarantees non-empty LOD1)
    box(point, -3, 67, 42, 3, 70, 52, pal.bayDark);
    rod([[-5, 69.5, 48.5, 1.1], [5, 69.5, 48.5, 1.1]], pal.steelLight);
    // Interior-only cupped tongue trough at z = 48..51
    for (let z = 48; z <= 51; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 70 : 68;
        for (let y = yTop + 1; y <= 76; y++) clear(x, y, z);
        point(x, 67, z, pal.bayDark(x, 67, z));
        if (ax === 2) {
          for (let y = 68; y <= 70; y++) point(x, y, z, pal.bayDark(x, y, z));
        } else if (ax === 1) {
          point(x, 68, z, pal.bayDark(x, 68, z));
        } else {
          point(x, 68, z, pal.oralTongueHex);
        }
      }
    }
    for (let z = 52; z <= 53; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 67, z, pal.bayDark(x, 67, z));
        point(x, 68, z, pal.bayDark(x, 68, z));
      }
    }
  });

  // 7. Flowing 3-Segment Warhorse Tail (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 54, -27], [-6, 41, -36], [6, 58, -24], ({ rod }) => {
    rod([[0, 54, -27, 3.0], [0, 52, -31, 3.4], [0, 44, -33, 3.2]], pal.blackMane);
  });

  part('tail_1', 'tail_0', [0, 44, -33], [-6, 26, -39], [6, 48, -29], ({ rod }) => {
    rod([[0, 44, -33, 3.2], [0, 36, -35, 3.6], [0, 29, -35, 3.0]], pal.blackMane);
  });

  part('tail_2', 'tail_1', [0, 29, -35], [-5, 13, -40], [5, 33, -31], ({ rod }) => {
    rod([[0, 29, -35, 3.0], [0, 22, -36, 2.5], [0, 15, -35, 1.5]], pal.blackMane);
  });

  // 8. Four Articulated 3-Segment Ungulate Legs (hooves strictly flush at y = 0 on LOD0 & LOD1)
  // Using even hoof pivot Y = 8 and lo[1] = 0 ensures anchor[1] = 8 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legs = [
    { key: 'FL', parent: 'torso', side: -1, hip: [-9, 46, 13], knee: [-9, 26, 14], ankle: [-9, 8, 13], footZ: 14 },
    { key: 'FR', parent: 'torso', side: 1, hip: [9, 46, 13], knee: [9, 26, 14], ankle: [9, 8, 13], footZ: 14 },
    { key: 'BL', parent: 'pelvis', side: -1, hip: [-9, 48, -19], knee: [-9, 26, -23], ankle: [-9, 8, -21], footZ: -20 },
    { key: 'BR', parent: 'pelvis', side: 1, hip: [9, 48, -19], knee: [9, 26, -23], ankle: [9, 8, -21], footZ: -20 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;
    const [ax, ay, az] = leg.ankle;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [hx - 6, ky - 4, Math.min(hz, kz) - 6],
      [hx + 6, hy + 6, Math.max(hz, kz) + 6],
      ({ point, rod }) => {
        rod([[hx, hy, hz, 4.4], [kx, ky, kz, 3.0]], pal.bayCoat);
        // Steel poleyn / leg-armor greave plate facing forward
        box(point, kx - 2, ky + 1, kz + 2, kx + 2, ky + 8, kz + 4, pal.steelPlate);
        box(point, kx - 2, ky + 3, kz + 4, kx + 2, ky + 6, kz + 4, pal.goldTrim);
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [kx - 5, ay - 3, Math.min(kz, az) - 5],
      [kx + 5, ky + 4, Math.max(kz, az) + 5],
      ({ point, rod }) => {
        rod([[kx, ky, kz, 2.9], [ax, ay, az, 2.3]], pal.bayDark);
        // Steel shin cannon-bone guard
        box(point, ax - 2, ay + 4, az + 2, ax + 2, ky - 2, az + 3, pal.steelDark);
      },
    );

    part(
      `leg_${leg.key}_hoof`,
      `leg_${leg.key}_lower`,
      leg.ankle,
      [ax - 5, 0, Math.min(az, leg.footZ) - 5],
      [ax + 5, ay + 4, Math.max(az, leg.footZ) + 5],
      ({ point, rod }) => {
        // Pastern & feathered fetlock descending to broad iron-shod warhorse hoof
        rod([[ax, ay, az, 2.3], [ax, 4, leg.footZ, 2.8]], pal.blackMane);
        // Broad iron-shod warhorse hoof strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, ax - 3, 0, leg.footZ - 3, ax + 3, 3, leg.footZ + 3, pal.hoofIron);
        box(point, ax - 2, 0, leg.footZ - 2, ax + 2, 1, leg.footZ + 3, pal.steelDark);
      },
    );
  }

  return r.complete();
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '重甲战马',
  nameEn: 'Steel-Barded Heavy Warhorse',
  category: 'creature',
  rigCategory: 'quadruped',
  sculptArchetype: 'barded_warhorse',
  defaultPolityId: 'kingdom_morningstar',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '披挂铆接钢制面甲、护胸板甲与红底马衣的军团重骑战马，高桥铁木战鞍稳固抗冲击，可负全甲骑士冲锋。',
  tags: Object.freeze(['pets', 'mount', 'creature', 'barded_warhorse', 'heavy_cavalry', 'armored_mount']),
  combatStats: Object.freeze({ level: 5, maxHp: 68, ac: 17, speed: 10.5 }),
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: makeMotionFit(),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
