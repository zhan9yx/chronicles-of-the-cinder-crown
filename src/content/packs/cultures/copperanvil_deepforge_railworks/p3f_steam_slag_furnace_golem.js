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
  clade: "construct_golem",
  archetype: "heavy_biped",
  intelligenceTier: "Low",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4a4642",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#ffb84d",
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
        -0.128,
        0.128,
        0.256
      ],
      "max": [
        -0.064,
        0.192,
        0.288
      ]
    },
    "center": [
      -0.096,
      0.16,
      0.272
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.032,
    "pupilShape": "GlowingCore",
    "irisHex": "#ffb84d",
    "eyelidHex": 3882565,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb84d",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.096,
        0.128,
        0.256
      ],
      "max": [
        0.16,
        0.192,
        0.288
      ]
    },
    "center": [
      0.128,
      0.16,
      0.272
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.032,
    "pupilShape": "GlowingCore",
    "irisHex": "#ffb84d",
    "eyelidHex": 3882565,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb84d",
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


export const ASSET_ID = 'c4_ca_mon_steam_slag_furnace_golem';
export const PACK_ID = 'pack_c4_culture_copperanvil_deepforge_railworks';
export const VOXEL_SIZE = 0.032;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "GlowingCore",
  nocturnalDilate: 0.1,
  nightGlow: 0.85,
  moodTint: "arcane_ember",
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.128, 0.096, 0.256]),
      max: Object.freeze([-0.032, 0.224, 0.32]),
    }),
    center: Object.freeze([-0.096, 0.16, 0.288]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.032,
    pupilShape: 'GlowingCore',
    irisHex: 0xff7b1c,
    eyelidHex: 0x3b3e45,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.064, 0.096, 0.256]),
      max: Object.freeze([0.16, 0.224, 0.32]),
    }),
    center: Object.freeze([0.128, 0.16, 0.288]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.032,
    pupilShape: 'GlowingCore',
    irisHex: 0xff7b1c,
    eyelidHex: 0x3b3e45,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Instinct",
  attackStyle: "club_overhead",
  emergentActions: Object.freeze(["doze", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,

  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.12,
  breathHz: 0.48,
  breath: 0.016,
  sway: 0.044,
  lateral: 0.030,
  counter: 0.056,
  tailLag: 0.14,
  curiosity: 0.18,
  windup: 0.34,
  strike: 0.20,
  recovery: 0.52,
});

const SPECIAL_MATERIAL_CHANNELS = Object.freeze([
  {
    channel: 'metallic_forged',
    parts: ['pelvis', 'torso', 'stack_L', 'stack_R', 'neck', 'head', 'jaw', 'arm_L_upper', 'arm_L_lower', 'arm_R_upper', 'arm_R_lower', 'leg_L_upper', 'leg_L_lower', 'leg_R_upper', 'leg_R_lower'],
    note: 'Heavy riveted dwarven cast-iron boiler plates, brass pressure valves, copper steam conduits, and forged steel ram head',
  },
  {
    channel: 'emissive_rune',
    parts: ['torso', 'head', 'jaw', 'stack_L', 'stack_R', 'arm_R_lower', 'arm_L_lower'],
    note: 'Incandescent molten slag furnace core behind belly grate, glowing visor slit, heated steam-mouth embers, smokestack flues, and superheated ram face',
  },
]);

function makePalette() {
  return {
    castIron: paint('metal', 0x3b3f46),
    sootIron: paint('metal', 0x282b30),
    steelRivet: paint('metal', 0x6f7680),
    forgedBronze: paint('metal', 0x7a5738),
    brassValve: paint('metal', 0xc4943e),
    brightBrass: paint('metal', 0xe0b458),
    copperPipe: paint('metal', 0xb65a34),
    slagCrust: paint('ashlar', 0x4a2c22),
    emberRed: paint('glaze', 0xd9381e),
    slagOrange: paint('glaze', 0xff6e1a),
    moltenCore: paint('glaze', 0xffcf52),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0x331c18,
    oralTongueHex: 0xff781e,
  };
}

function makeHeadProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Broad angular dwarven furnace-helm brow with recessed glowing steam-exhaust jaw grate
  return axialProfile([
    [-6, 62.5, 4.6, 4.4],
    [-3, 63.0, 6.4, 5.8],
    [1, 63.2, 6.8, 6.0],
    [5, 62.6, 6.2, 5.6],
    [8, 61.8, 5.0, 4.8],
    [10, 61.2, 3.6, 3.6],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn, mat) {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x++) {
    for (let y = sy; y <= ey; y++) {
      for (let z = sz; z <= ez; z++) {
        const res = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        if (mat !== undefined) point(x, y, z, res, mat);
        else point(x, y, z, res);
      }
    }
  }
}

function createMaterialPart(rigHandle, defaultMat = 'forged_metal') {
  sculptor({ bone: rigHandle.bone });
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const resolveMat = (mat) => (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
      const point = (x, y, z, color, mat = defaultMat) => {
        if (color == null) return;
        if (Array.isArray(color)) {
          if (color[0]) g.set(x - a, y - b, z - c, color[0], resolveMat(color[1]));
        } else if (color) {
          g.set(x - a, y - b, z - c, color, resolveMat(mat));
        }
      };
      const rod = (nodes, color, mat = defaultMat) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, matKey: resolveMat(mat), stepsPerSeg: 44 },
        );
      };
      const loft = (profile, start, end, shade, mat = defaultMat) => {
        const resolvedMat = resolveMat(mat);
        const onlyEmpty = Boolean(mat && typeof mat === 'object' && mat.onlyEmpty);
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              if (onlyEmpty && g.isSolid(x - a, y - b, z - c)) continue;
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], resolveMat(res[1]));
              else point(x, y, z, res, resolvedMat);
            }
          }
        }
      };
      draw({ point, rod, loft });
    });
  };
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.26], ry: [-0.26, 0.26], rz: [-0.16, 0.16] }),
    torso: jointLimits('torso', false, { rx: [-0.26, 0.34], ry: [-0.42, 0.42], rz: [-0.20, 0.20] }),
    stack_L: jointLimits('stack_L', false, { rx: [-0.14, 0.14], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
    stack_R: jointLimits('stack_R', false, { rx: [-0.14, 0.14], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
    neck: jointLimits('neck', false, { rx: [-0.24, 0.28], ry: [-0.48, 0.48], rz: [-0.18, 0.18] }),
    head: jointLimits('head', false, { rx: [-0.26, 0.30], ry: [-0.56, 0.56], rz: [-0.20, 0.20] }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.44], ry: [-0.06, 0.06], rz: [-0.04, 0.04] }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.40, 0.90], ry: [-0.38, 0.38], rz: [-0.48, 0.32] }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.32, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.52, 0.92], ry: [-0.38, 0.38], rz: [-0.32, 0.48] }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.36, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.76, 0.68], ry: [-0.20, 0.20], rz: [-0.18, 0.18] }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.76, 0.68], ry: [-0.20, 0.20], rz: [-0.18, 0.18] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'humanoid',
    contacts: [
      { id: 'L', chain: ['leg_L_upper', 'leg_L_lower'], at: [0, -18 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'R', chain: ['leg_R_upper', 'leg_R_lower'], at: [0, -18 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'furnace_core', bone: 'torso', at: [0, 9 * vs, 9 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'steam_vent_left', bone: 'stack_L', at: [0, 14 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'steam_vent_right', bone: 'stack_R', at: [0, 14 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'ram_face', bone: 'arm_R_lower', at: [0, -15 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'claw_grip', bone: 'arm_L_lower', at: [0, -14 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyFurnaceGolemMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Pressure-valve smokestacks shudder with internal geothermal steam pressure
  const pressure = a === 'death' ? 0 : (a === 'roar' || a === 'special' || a === 'attack_stomp') ? 0.10 : 0.03;
  const rattle = Math.sin(t * 14.0) * pressure;
  if (n.stack_L) n.stack_L.rotation.z += rattle;
  if (n.stack_R) n.stack_R.rotation.z -= rattle;

  if (a === 'roar' || a === 'special') {
    // Venting runaway steam blast: furnace jaw cranks wide open, torso arches, both arms flare
    const surge = 0.5 + 0.5 * Math.sin(t * 5.2);
    if (n.torso) n.torso.rotation.x -= 0.16 * surge;
    if (n.head) n.head.rotation.x -= 0.18 * surge;
    if (n.jaw) n.jaw.rotation.x += 0.36 * surge;
    if (n.arm_R_upper) n.arm_R_upper.rotation.x -= 0.58 * surge;
    if (n.arm_L_upper) n.arm_L_upper.rotation.x -= 0.42 * surge;
  } else if (a === 'attack' || a === 'attack_stomp' || a === 'attack_charge') {
    // Heavy right-arm hydraulic ram slam with heated steam exhalation
    const smash = Math.max(0, Math.sin(t * 5.8));
    if (n.arm_R_upper) n.arm_R_upper.rotation.x -= 1.08 * smash;
    if (n.arm_R_lower) n.arm_R_lower.rotation.x -= 0.42 * smash;
    if (n.jaw) n.jaw.rotation.x += 0.24 * smash;
  } else if (a === 'idle') {
    // Slow rhythmic furnace bellows venting
    if (n.jaw) n.jaw.rotation.x += 0.08 * Math.max(0, Math.sin(t * 2.2));
  } else if (a === 'hit_flinch' || a === 'stagger') {
    if (n.torso) n.torso.rotation.x -= 0.16 * Math.sin(t * 5.0);
    if (n.jaw) n.jaw.rotation.x += 0.22 * Math.abs(Math.sin(t * 6.0));
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const helmSkin = (x, y, z, v) => {
    if (v > 0.62) return pal.brassValve(x, y, z);
    if (v < -0.45) return pal.sootIron(x, y, z);
    return pal.castIron(x, y, z);
  };

  const jawHinge = [0, 58, 4];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: z => 59.6 - (z - 4) * 0.08,
    tip: 10,
    baleen: false,
    skin: helmSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    ASSET_ID,
    VOXEL_SIZE,
    'biped',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: { ...mouth.meta, back: 5, tip: 11 },
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      onUpdate: applyFurnaceGolemMotion,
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
      const stampSem = (wx, wy, wz, col, mat) => {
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
      if (boneName === 'head') {
        // Option B recessed eye socket cavity + solid dark backing (recess >= 1.0 vox along +Z)
        for (const s of [-1, 1]) {
          const ex = s * 3;
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              clearSem(ex + s * ox, 63 + oy, 9);
              clearSem(ex + s * ox, 63 + oy, 10);
              stampSem(ex + s * ox, 63 + oy, 7, 0x111014, 'forged_metal');
              const isPupil = ox === 0 && oy === 1;
              const col = isPupil ? 0xfff4c2 : 0xffaa2b;
              stampSem(ex + s * ox, 63 + oy, 8, col, 'eye_cornea');
              stampSem(ex + s * ox, 63 + oy, 9, col, 'eye_cornea');
              if (lodLevel >= 1) stampSem(ex + s * ox, 63 + oy, 10, col, 'eye_cornea');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + ox, 65, 9 + oz, 0x3b3e45, 'eyelid_skin');
              stampSem(ex + ox, 62, 9 + oz, 0x3b3e45, 'eyelid_skin');
            }
          }
        }
        // Throat bulkhead (z = 4..5) + vaulted palate roof (z = 7..8) + open oral airway
        for (let x = -2; x <= 2; x++) {
          for (let y = 56; y <= 60; y++) {
            for (let z = 4; z <= 5; z++) stampSem(x, y, z, mouth.meta.throat, 'forged_metal');
          }
          const yRoof = 59 + (Math.abs(x) === 0 ? 3 : Math.abs(x) === 1 ? 1 : 0);
          for (let z = 7; z <= 8; z++) {
            for (let y = 56; y < yRoof; y++) clearSem(x, y, z);
            stampSem(x, yRoof, z, pal.oralPalateHex, 'forged_metal');
          }
        }
        for (let z = 8; z <= 10; z++) {
          for (let x = -1; x <= 1; x++) clearSem(x, 58, z);
        }
      } else if (boneName === 'jaw') {
        // Cupped lower furnace oral tongue trough (z = 7..8)
        for (let x = -2; x <= 2; x++) {
          const yTop = 58 - (Math.abs(x) === 0 ? 3 : Math.abs(x) === 1 ? 1 : 0);
          for (let z = 7; z <= 8; z++) {
            for (let y = 55; y <= 61; y++) clearSem(x, y, z);
            for (let y = 54; y <= yTop; y++) stampSem(x, y, z, pal.oralTongueHex, 'forged_metal');
          }
        }
      }
    });
  };


  const part = createMaterialPart(r, 'forged_metal');

  // 1. Heavy Riveted Cast-Iron Pelvis & Slag Ash-Pan Apron (pelvis -> root)
  part('pelvis', 'root', [0, 32, 0], [-15, 26, -11], [15, 38, 11], ({ point, rod }) => {
    box(point, -10, 29, -7, 10, 36, 7, (x, y, z) => {
      if (y === 36 || y === 29) return pal.forgedBronze(x, y, z);
      if (Math.abs(x) === 10 && (y === 31 || y === 34) && Math.abs(z) <= 5) return pal.steelRivet(x, y, z);
      return pal.castIron(x, y, z);
    });
    // Heavy iron ash-pan codpiece & rear slag ballast
    box(point, -5, 26, 5, 5, 31, 8, pal.sootIron);
    box(point, -3, 27, 8, 3, 30, 9, pal.brassValve);
    box(point, -6, 28, -9, 6, 34, -7, pal.sootIron);
    // Thick forged hip axle bar
    rod([[-13, 32, 0, 3.0], [13, 32, 0, 3.0]], pal.sootIron);
    box(point, -13, 31, -1, -12, 33, 1, pal.steelRivet);
    box(point, 12, 31, -1, 13, 33, 1, pal.steelRivet);
  });

  // 2. Massive Riveted Cast-Iron Furnace Boiler Torso with Open Belly Slag Grate
  part('torso', 'pelvis', [0, 36, 0], [-18, 35, -14], [18, 59, 14], ({ point, rod }) => {
    // Broad barrel-shaped dwarven boiler hull
    box(point, -13, 36, -10, 13, 57, 10, (x, y, z) => {
      // Carve deep semi-open furnace grate belly cavity on front
      if (z >= 4 && Math.abs(x) <= 7 && y >= 39 && y <= 51) return null;
      // Chamfer outer corners for heavy octagonal cast-iron look
      if (Math.abs(x) >= 12 && Math.abs(z) >= 9) return null;
      if (y === 57 || y === 36) return pal.forgedBronze(x, y, z);
      if ((Math.abs(x) === 13 || Math.abs(z) === 10) && (y === 41 || y === 47 || y === 53) && ((x + z) % 3 === 0)) {
        return pal.steelRivet(x, y, z);
      }
      if (y > 53 && Math.abs(x) <= 8 && z >= 8) return pal.brassValve(x, y, z);
      return pal.castIron(x, y, z);
    });

    // Incandescent molten slag furnace core deep inside belly (Skill 13 emissive_rune)
    box(point, -6, 40, 1, 6, 50, 6, (x, y, z) => {
      const dist = Math.hypot(x * 0.85, (y - 45) * 0.9);
      if (dist <= 2.8) return [pal.moltenCore(x, y, z), 'emissive_rune'];
      if (dist <= 4.6) return [pal.slagOrange(x, y, z), 'emissive_rune'];
      if (dist <= 6.2) return [pal.emberRed(x, y, z), 'emissive_rune'];
      return [pal.slagCrust(x, y, z), 'stone'];
    });

    // Heavy iron vertical furnace grate bars & brass boiler frame across belly opening
    box(point, -8, 39, 8, 8, 40, 10, pal.sootIron);
    box(point, -8, 51, 8, 8, 52, 10, pal.sootIron);
    box(point, -8, 39, 8, -7, 52, 10, pal.forgedBronze);
    box(point, 7, 39, 8, 8, 52, 10, pal.forgedBronze);
    for (const bx of [-4, 0, 4]) {
      box(point, bx, 40, 8, bx, 51, 9, pal.sootIron);
    }
    box(point, -7, 45, 9, 7, 45, 9, pal.castIron);

    // Copper steam manifold pipes wrapping sides to rear pressure tank
    rod([[-13.5, 42, 3, 1.5], [-14.2, 48, -4, 1.5], [-10.5, 54, -9, 1.5]], pal.copperPipe);
    rod([[13.5, 42, 3, 1.5], [14.2, 48, -4, 1.5], [10.5, 54, -9, 1.5]], pal.copperPipe);

    // Dorsal cylindrical high-pressure geothermal steam drum & brass pressure gauge
    box(point, -9, 40, -13, 9, 55, -9, (x, y, z) => (y === 40 || y === 55 ? pal.brassValve : pal.sootIron)(x, y, z));
    box(point, -2, 46, -14, 2, 50, -13, pal.brightBrass);
    box(point, -1, 47, -14, 1, 49, -14, pal.slagOrange, 'emissive_rune');

    // Heavy shoulder axle beam
    rod([[-15, 53, 0, 3.6], [15, 53, 0, 3.6]], pal.sootIron);
  });

  // 3. Twin Shoulder Brass Pressure-Valve Smokestacks (stack_L, stack_R)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? 1 : -1;
    part(`stack_${side}`, 'torso', [s * 10, 56, -6], [s * 10 - 5, 55, -11], [s * 10 + 5, 73, -1], ({ point, rod }) => {
      // Riveted iron chimney barrel rising behind each shoulder
      rod([[s * 10, 56, -6, 3.2], [s * 10 + s * 1.2, 68, -7, 2.7]], (x, y, z) => {
        if (y === 60 || y === 64 || y === 68) return pal.brassValve(x, y, z);
        return pal.sootIron(x, y, z);
      });
      // Flared brass pressure-valve crown & glowing furnace flue core
      box(point, s * 10 + s * 1 - 3, 68, -10, s * 10 + s * 1 + 3, 70, -4, pal.brightBrass);
      box(point, s * 10 + s * 1 - 1, 69, -8, s * 10 + s * 1 + 1, 71, -6, pal.slagOrange, 'emissive_rune');
      // Side copper pressure relief valve wheel
      box(point, s * 10 + s * 4, 62, -7, s * 10 + s * 5, 64, -5, pal.copperPipe);
    });
  }

  // 4. Heavy Armored Piston Neck Collar (neck)
  part('neck', 'torso', [0, 56, 0], [-8, 54, -7], [8, 61, 7], ({ point, rod, loft }) => {
    loftSocketPlug(headProfile, 0, -1, 0.08, 2).draw(loft, pal.sootIron);
    rod([[0, 55, 0, 5.0], [0, 59, 0.5, 4.4]], (x, y, z) => (y % 2 === 0 ? pal.sootIron : pal.forgedBronze)(x, y, z));
    box(point, -6, 56, -5, 6, 57, 6, pal.brassValve);
  });

  // 5. Dwarven Cast-Iron Furnace Helmet & Glowing Molten Visor Slit (head)
  part('head', 'neck', [0, 59, 1], [-10, 56, -8], [10, 72, 12], ({ point, rod, loft }) => {
    loft(headProfile, -6, 10, mouth.upper);

    // Heavy overhanging dwarven riveted iron brow ridge
    box(point, -6, 65, 5, 6, 67, 10, pal.castIron);
    box(point, -5, 67, 4, 5, 68, 9, pal.brassValve);

    // Incandescent molten visor eye-slit beneath brow (Skill 13 emissive_rune)
    box(point, -5, 63, 7, 5, 64, 10, (x, y, z) => {
      if (Math.abs(x) <= 1) return pal.sootIron(x, y, z);
      if (Math.abs(x) === 3 && y === 64) return pal.moltenCore(x, y, z);
      return pal.slagOrange(x, y, z);
    });

    // Side brass ear pressure valves & top iron ridge crest
    rod([[-7, 63, 1, 2.2], [-9, 63, 1, 1.8]], pal.brassValve);
    rod([[7, 63, 1, 2.2], [9, 63, 1, 1.8]], pal.brassValve);
    box(point, -2, 68, -4, 2, 71, 6, pal.forgedBronze);
    box(point, -1, 70, -2, 1, 71, 5, pal.brightBrass);
  });

  // 6. Articulated Heated Steam Exhaust Furnace Jaw / Interlocking Iron Grate (jaw)
  part('jaw', 'head', jawHinge, [-6, 54, 2], [6, 61, 11], ({ point, loft }) => {
    loft(headProfile, 4, 10, mouth.lower);
    // Solid riveted iron furnace jaw grate backed by glowing ember slots (ensures robust LOD1)
    box(point, -5, 56, 5, 5, 59, 9, (x, y, z) => {
      if (z === 9 && Math.abs(x) <= 3 && (x % 2 === 0)) {
        return y === 58 ? pal.moltenCore(x, y, z) : pal.slagOrange(x, y, z);
      }
      if (y === 56) return pal.sootIron(x, y, z);
      return pal.castIron(x, y, z);
    });
    // Brass chin guard rivets
    box(point, -4, 56, 9, 4, 56, 10, pal.brassValve);
  });

  // 7. Left Arm: Heavy Cast-Iron Armored Gauntlet & Three-Prong Slag Claw
  part('arm_L_upper', 'torso', [15, 53, 0], [11, 36, -8], [24, 60, 8], ({ point, rod }) => {
    // Massive sloped riveted iron shoulder pauldron with brass trim
    box(point, 13, 50, -6, 22, 58, 6, (x, y, z) => {
      if (y === 58 || x === 22) return pal.brassValve(x, y, z);
      if (Math.abs(z) === 6 && y === 54) return pal.steelRivet(x, y, z);
      return pal.castIron(x, y, z);
    });
    // Heavy piston upper arm & copper steam line
    rod([[17, 51, 0, 3.4], [17.5, 38, 1, 3.0]], pal.sootIron);
    rod([[20, 50, -1, 1.3], [20, 40, 0, 1.3]], pal.copperPipe);
    box(point, 15, 37, -1, 20, 40, 3, pal.forgedBronze);
  });

  part('arm_L_lower', 'arm_L_upper', [17, 38, 1], [11, 17, -7], [25, 40, 12], ({ point, rod }) => {
    // Broad armored shield-gauntlet forearm
    rod([[17.5, 38, 1, 3.2], [18.0, 27, 3, 3.8]], pal.castIron);
    box(point, 15, 25, 0, 22, 34, 7, (x, y, z) => {
      if (x === 22 && y >= 28 && y <= 31 && z >= 2 && z <= 5) return pal.slagOrange(x, y, z);
      if (y === 25 || y === 34) return pal.brassValve(x, y, z);
      return pal.castIron(x, y, z);
    });
    // Three heavy forged cast-iron grappling claw talons
    rod([[15.5, 25, 5, 1.7], [14.5, 20, 7, 1.4], [15.5, 17.5, 6, 1.0]], pal.sootIron);
    rod([[18.5, 25, 6, 1.8], [18.5, 19.5, 8, 1.4], [18.5, 17.2, 7, 1.0]], pal.sootIron);
    rod([[21.5, 25, 5, 1.7], [22.2, 20, 7, 1.4], [21.2, 17.5, 6, 1.0]], pal.sootIron);
    // Opposing inner thumb talon
    rod([[15.5, 25, 1, 1.6], [14.2, 21, 1, 1.3]], pal.steelRivet);
  });

  // 8. Right Arm: Heavy Hydraulic Steam Forging Ram Hammer
  part('arm_R_upper', 'torso', [-15, 53, 0], [-24, 36, -8], [-11, 60, 8], ({ point, rod }) => {
    box(point, -22, 50, -6, -13, 58, 6, (x, y, z) => {
      if (y === 58 || x === -22) return pal.brassValve(x, y, z);
      if (Math.abs(z) === 6 && y === 54) return pal.steelRivet(x, y, z);
      return pal.castIron(x, y, z);
    });
    rod([[-17, 51, 0, 3.4], [-17.5, 38, 1, 3.0]], pal.sootIron);
    // Twin hydraulic copper steam cylinders driving the ram
    rod([[-20.5, 51, -2, 1.4], [-20.5, 39, -1, 1.4]], pal.copperPipe);
    rod([[-20.5, 51, 2, 1.4], [-20.5, 39, 3, 1.4]], pal.brassValve);
    box(point, -20, 37, -1, -15, 40, 3, pal.forgedBronze);
  });

  part('arm_R_lower', 'arm_R_upper', [-17, 38, 1], [-26, 17, -9], [-10, 41, 14], ({ point, rod }) => {
    // Piston housing sleeve
    rod([[-17.5, 38, 1, 3.4], [-18.0, 29, 3, 3.8]], pal.forgedBronze);
    box(point, -21, 30, 0, -15, 36, 6, pal.brassValve);
    // Massive dwarven hydraulic forging ram / pile-driver hammer block
    box(point, -24, 19, -6, -12, 29, 12, (x, y, z) => {
      // Glowing superheated slag-brand striking face on front (Skill 13 emissive_rune)
      if (z === 12 && Math.abs(x + 18) <= 3 && y >= 21 && y <= 27) {
        return Math.abs(x + 18) <= 1 && y >= 23 && y <= 25 ? pal.moltenCore(x, y, z) : pal.slagOrange(x, y, z);
      }
      if (z === -6 || z === 11) return pal.brassValve(x, y, z);
      if (y === 19 || y === 29) return pal.sootIron(x, y, z);
      if ((Math.abs(x + 18) === 6) && (z === -2 || z === 6) && y === 24) return pal.steelRivet(x, y, z);
      return pal.castIron(x, y, z);
    });
    // Rear hydraulic steam exhaust rod on hammer back
    rod([[-18, 24, -6, 2.2], [-18, 24, -8, 2.0]], pal.copperPipe);
  });

  // 9. Sturdy Bipedal Cast-Iron Legs & Heavy Foundry Boots (even-Y lower pivots at y = 18, flush at y = 0)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? 1 : -1;

    // Upper leg (thick riveted cast-iron thigh + brass knee gear housing)
    part(`leg_${side}_upper`, 'pelvis', [s * 9, 32, 0], [s * 9 - 6, 16, -7], [s * 9 + 6, 35, 7], ({ point, rod }) => {
      rod([[s * 9, 33, 0, 4.2], [s * 9, 25, 0.5, 3.8], [s * 9, 18.5, 0.5, 3.4]], pal.castIron);
      // Rear dark-iron hydraulic piston
      rod([[s * 9, 31, -4.0, 1.5], [s * 9, 19, -3.5, 1.4]], pal.copperPipe);
      // Heavy knee drum & brass knee-shield plate
      box(point, s * 9 - 4, 17, -2, s * 9 + 4, 21, 4, pal.sootIron);
      box(point, s * 9 - 3, 18, 3, s * 9 + 3, 22, 6, pal.brassValve);
    });

    // Lower leg (armored cast-iron greave + massive riveted foundry boot flush at y = 0..4)
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 9, 18, 0], [s * 9 - 6, 0, -7], [s * 9 + 6, 20, 11], ({ point, rod }) => {
      rod([[s * 9, 18.5, 0, 3.2], [s * 9, 5.5, 0.5, 3.0]], pal.sootIron);
      box(point, s * 9 - 4, 5, 1, s * 9 + 4, 16, 5, (x, y, z) => {
        if (y === 16 || y === 6) return pal.forgedBronze(x, y, z);
        return pal.castIron(x, y, z);
      });
      // Rear copper ankle steam strut
      rod([[s * 9, 16, -3.6, 1.4], [s * 9, 4.5, -3.6, 1.4]], pal.copperPipe);
      // Heavy riveted cast-iron foundry boot flush at y = 0..4 (wide footprint guarantees min.y === 0 on LOD0 & LOD1)
      box(point, s * 9 - 5, 0, -6, s * 9 + 5, 4, 9, (x, y, z) => {
        if (y === 0) return pal.sootIron(x, y, z);
        if (y === 4 && (z === 9 || z === -6)) return pal.brassValve(x, y, z);
        if (Math.abs(x - s * 9) === 5 && (z === -2 || z === 4) && y === 2) return pal.steelRivet(x, y, z);
        return pal.castIron(x, y, z);
      });
      // Reinforced bronze toe bumper
      box(point, s * 9 - 4, 1, 8, s * 9 + 4, 4, 10, pal.forgedBronze);
    });
  }

  const out = r.complete();
  out.specialMaterialChannels = SPECIAL_MATERIAL_CHANNELS;
  return out;
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '失控地热熔渣蒸汽铁魔像',
  nameEn: 'Runaway Geothermal Slag-Steam Furnace Golem',
  lore: '铜砧深炉铁道失控暴走的矮人重型蒸汽铁魔像，铸铁铆接躯干与双肩黄铜压力阀烟囱轰鸣喷汽，半开放腹腔炉栅内翻涌炽红熔渣炉心，右臂液压重锻夯锤与左臂重铁护爪势不可挡。',
  category: 'monster',
  baseClass: 'SteamFurnaceGolemArchetypeBase',
  sculptArchetype: 'steam_slag_furnace_golem',
  rigCategory: 'biped',
  sizeTier: 'large_biped',
  habitatMedium: 'terrestrial',
  dietType: 'construct',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  specialMaterialChannels: SPECIAL_MATERIAL_CHANNELS,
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
