import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "construct_golem",
  archetype: "agile_biped",
  intelligenceTier: "Medium",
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
      eyeGlowHex: "#72e8ff",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "C",
    "bone": "head",
    "bounds": {
      "min": [
        -0.024,
        0.144,
        0.216
      ],
      "max": [
        0.048,
        0.216,
        0.24
      ]
    },
    "center": [
      0.012,
      0.18,
      0.228
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.024,
    "pupilShape": "GlowingCore",
    "irisHex": "#72e8ff",
    "eyelidHex": 7229990,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#72e8ff",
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


export const ASSET_ID = 'c3_cw_mon_ruin_clockwork_survey_automaton';
export const PACK_ID = 'pack_c3_culture_clockwork_relic_expedition';
export const VOXEL_SIZE = 0.024;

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
    side: 'C',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.072, 0.072, 0.216]),
      max: Object.freeze([0.096, 0.288, 0.264]),
    }),
    center: Object.freeze([0.012, 0.18, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.024,
    pupilShape: 'GlowingCore',
    irisHex: 0xffaa2b,
    eyelidHex: 0x6e5226,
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
  strideHz: 1.40,
  breathHz: 0.42,
  breath: 0.012,
  sway: 0.036,
  lateral: 0.024,
  counter: 0.052,
  tailLag: 0.18,
  curiosity: 0.24,
  windup: 0.30,
  strike: 0.18,
  recovery: 0.48,
});

const SPECIAL_MATERIAL_CHANNELS = Object.freeze([
  {
    channel: 'metallic_forged',
    parts: ['pelvis', 'torso', 'windup_key', 'neck', 'head', 'jaw', 'arm_L_upper', 'arm_L_lower', 'arm_R_upper', 'arm_R_lower', 'leg_L_upper', 'leg_L_lower', 'leg_R_upper', 'leg_R_lower'],
    note: 'Aged ruin bronze plates, precision-cast brass gears, copper conduits, and riveted dark-iron boots',
  },
  {
    channel: 'emissive_rune',
    parts: ['head', 'torso', 'jaw', 'arm_R_lower'],
    note: 'Glowing amber rangefinder survey lens core, chest clockwork furnace hearth, vocal grille embers, and caliper mineral sensor',
  },
  {
    channel: 'glass_window',
    parts: ['head', 'torso'],
    note: 'Convex optical rangefinder glass lens, side calibration lens, and chest gearworks glass viewport',
  },
]);

function makePalette() {
  return {
    agedBronze: paint('metal', 0x6f5a38),
    darkBronze: paint('metal', 0x4c3d28),
    castBrass: paint('metal', 0xb89042),
    brightBrass: paint('metal', 0xd6b05c),
    redCopper: paint('metal', 0xa85838),
    darkIron: paint('metal', 0x383c42),
    steelPin: paint('metal', 0x6c747e),
    verdigris: paint('ashlar', 0x4e7c72),
    aetherAmber: paint('glaze', 0xf6b032),
    amberBright: paint('glaze', 0xffe28a),
    skylightGlass: paint('glaze', 0x7bc2d4),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0x3a2e24,
    oralTongueHex: 0xf4a62a,
  };
}

function makeHeadProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Domed brass surveying helmet with recessed lower vocal furnace grille
  return axialProfile([
    [-6, 67.5, 4.2, 4.4],
    [-3, 68.0, 6.2, 6.2],
    [1, 68.2, 6.8, 6.6],
    [5, 67.8, 6.2, 6.0],
    [8, 67.2, 4.8, 4.8],
    [10, 66.8, 3.2, 3.4],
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

function gearDiscZ(point, cx, cy, z0, z1, radius, teeth, colorFn, axleFn) {
  const r2 = radius * radius;
  const innerR2 = (radius - 1.3) * (radius - 1.3);
  for (let x = Math.floor(cx - radius - 1); x <= Math.ceil(cx + radius + 1); x++) {
    for (let y = Math.floor(cy - radius - 1); y <= Math.ceil(cy + radius + 1); y++) {
      const dx = x - cx;
      const dy = y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1.2) {
        for (let z = z0; z <= z1; z++) point(x, y, z, axleFn(x, y, z));
        continue;
      }
      const ang = Math.atan2(dy, dx);
      const tooth = Math.cos(ang * teeth) > 0.15 ? 0.95 : 0;
      const effR = radius + tooth;
      if (d2 <= effR * effR && (d2 >= innerR2 * 0.45 || Math.abs(dx) <= 1.0 || Math.abs(dy) <= 1.0)) {
        for (let z = z0; z <= z1; z++) point(x, y, z, colorFn(x, y, z));
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.28, 0.30], ry: [-0.36, 0.36], rz: [-0.20, 0.20], bend: 0.56 }),
    torso: jointLimits('torso', false, { rx: [-0.32, 0.38], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.68 }),
    windup_key: jointLimits('windup_key', false, { rx: [-0.10, 0.10], ry: [-0.10, 0.10], rz: [-6.28, 6.28] }),
    neck: jointLimits('neck', false, { rx: [-0.30, 0.34], ry: [-0.62, 0.62], rz: [-0.20, 0.20], bend: 0.68 }),
    head: jointLimits('head', false, { rx: [-0.32, 0.38], ry: [-0.72, 0.72], rz: [-0.22, 0.22], bend: 0.78 }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.36], ry: [-0.06, 0.06], rz: [-0.04, 0.04] }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.55, 1.05], ry: [-0.68, 0.68], rz: [-0.55, 0.55] }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.35, 0.28], ry: [-0.34, 0.34], rz: [-0.24, 0.24] }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.45, 0.95], ry: [-0.58, 0.58], rz: [-0.65, 0.55] }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.35, 0.28], ry: [-0.34, 0.34], rz: [-0.24, 0.24] }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.82, 0.72], ry: [-0.22, 0.22], rz: [-0.20, 0.20] }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.96], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.82, 0.72], ry: [-0.22, 0.22], rz: [-0.20, 0.20] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.96], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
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
      { id: 'survey_lens', bone: 'head', at: [0, 6 * vs, 9 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'hammer_head', bone: 'arm_L_lower', at: [0, -14 * vs, 3 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'pincer_tip', bone: 'arm_R_lower', at: [0, -14 * vs, 3 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'windup_hub', bone: 'windup_key', at: [0, 0, -6 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
    ],
  };
}

const AUTOMATON_ATTACK_CLIPS = new Set(['attack', 'attack_stomp', 'attack_charge']);

function toJointMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function applyAutomatonMotion(joints, t, clip, params) {
  const a = String(clip || 'idle').toLowerCase();
  const n = toJointMap(joints);
  if (!n) return;
  const time = Number.isFinite(t) ? t : 0;
  const touched = [];
  const touch = (name) => {
    const j = n[name];
    if (j) touched.push(j);
    return j;
  };

  // Dorsal wind-up clockwork key ticks & rotates steadily while operational
  const key = touch('windup_key');
  if (key) {
    const rate = a === 'death' ? 0 : (a === 'run' || a === 'attack_charge') ? 2.8 : 1.4;
    const tick = Math.sin(time * 6.0 * rate) * 0.06;
    key.rotation.z = a === 'death' ? 0.35 : ((time * rate + tick) % (Math.PI * 2));
  }

  if (a === 'idle') {
    const head = touch('head');
    const jaw = touch('jaw');
    if (head) head.rotation.y += 0.28 * Math.sin(time * 1.1);
    if (jaw) jaw.rotation.x += 0.06 * Math.max(0, Math.sin(time * 2.4));
  } else if (a === 'special') {
    const head = touch('head');
    const armRu = touch('arm_R_upper');
    const armRl = touch('arm_R_lower');
    const jaw = touch('jaw');
    if (head) {
      head.rotation.y = 0.48 * Math.sin(time * 2.2);
      head.rotation.x = 0.14 * Math.cos(time * 1.6);
    }
    if (armRu) armRu.rotation.x = -0.82;
    if (armRl) armRl.rotation.x = -0.44;
    if (jaw) jaw.rotation.x = 0.16 + 0.08 * Math.sin(time * 5.2);
  } else if (AUTOMATON_ATTACK_CLIPS.has(a)) {
    // 3-phase heavy survey-hammer strike: t=0 guard, t=0.4 overhead windup, t=0.75 forward slam & torso twist
    const raw = params?.attackElapsed ?? params?.actionElapsed;
    const elapsed = Math.max(0, raw ?? (time % 1.0));
    const load = smoothstep(elapsed / 0.34) * (1 - smoothstep((elapsed - 0.46) / 0.16));
    const strike = smoothstep((elapsed - 0.48) / 0.18) * (1 - smoothstep((elapsed - 0.84) / 0.16));

    const pelvis = touch('pelvis');
    const torso = touch('torso');
    const head = touch('head');
    const jaw = touch('jaw');
    const armLu = touch('arm_L_upper');
    const armLl = touch('arm_L_lower');
    const armRu = touch('arm_R_upper');
    const armRl = touch('arm_R_lower');
    const legLu = touch('leg_L_upper');
    const legLl = touch('leg_L_lower');
    const legRu = touch('leg_R_upper');

    if (pelvis) {
      pelvis.position.y = pelvis.pivotLocal.y + 0.025 * load - 0.055 * strike;
      pelvis.position.z = pelvis.pivotLocal.z - 0.03 * load + 0.065 * strike;
      pelvis.rotation.y = 0.12 * load - 0.16 * strike;
      pelvis.rotation.x = -0.06 * load + 0.10 * strike;
    }
    if (torso) {
      torso.rotation.x = -0.22 * load + 0.32 * strike;
      torso.rotation.y = 0.38 * load - 0.44 * strike;
      torso.rotation.z = -0.10 * load + 0.14 * strike;
    }
    if (head) {
      head.rotation.x = -0.14 * load + 0.18 * strike;
      head.rotation.y = -0.30 * load + 0.36 * strike;
    }
    if (jaw) jaw.rotation.x = 0.14 * load + 0.32 * strike;
    // Left arm carries the heavy survey hammer (+X side)
    if (armLu) {
      armLu.rotation.x = -0.16 - 1.32 * load - 0.54 * strike;
      armLu.rotation.y = 0.28 * load - 0.54 * strike;
      armLu.rotation.z = 0.34 * load - 0.32 * strike;
    }
    if (armLl) {
      armLl.rotation.x = -0.18 - 0.68 * load - 0.10 * strike;
    }
    // Right arm carries the caliper claw (-X side) for dramatic counterbalance
    if (armRu) {
      armRu.rotation.x = -0.10 - 0.48 * load + 0.66 * strike;
      armRu.rotation.y = 0.18 * load - 0.26 * strike;
      armRu.rotation.z = -0.48 * load - 0.42 * strike;
    }
    if (armRl) {
      armRl.rotation.x = -0.14 - 0.38 * load - 0.08 * strike;
    }
    if (legLu) legLu.rotation.x = 0.16 * load - 0.38 * strike;
    if (legLl) legLl.rotation.x = 0.10 * load + 0.42 * strike;
    if (legRu) legRu.rotation.x = -0.18 * load + 0.28 * strike;
  } else if (a === 'hit_flinch' || a === 'stagger') {
    const torso = touch('torso');
    const jaw = touch('jaw');
    if (torso) torso.rotation.x -= 0.18 * Math.sin(time * 5.4);
    if (jaw) jaw.rotation.x += 0.18 * Math.abs(Math.sin(time * 6.0));
  }
  for (const j of touched) commitJoint(j);
}

function wrapAutomatonMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateAutomaton(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyAutomatonMotion(handle.joints, t, clip, params);
    return res;
  };
  handle.bindMotion = function bindAutomatonMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateAutomaton(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyAutomatonMotion(jmap, t, clip, params);
      return res;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const helmetSkin = (x, y, z, v) => {
    if (v > 0.65) return pal.brightBrass(x, y, z);
    if (v < -0.42) return pal.darkBronze(x, y, z);
    if (((x + y + z) & 7) === 0 && y < 67) return [pal.verdigris(x, y, z), 1];
    return pal.castBrass(x, y, z);
  };

  const jawHinge = [0, 63, 4];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: z => 64.2 - (z - 4) * 0.08,
    tip: 10,
    baleen: false,
    skin: helmetSkin,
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
      availableActions: AVAILABLE_ACTIONS,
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
        // Option B recessed optic cavity + solid dark backing (recess >= 1.0 vox along +Z)
        for (let ox = -1; ox <= 1; ox++) {
          for (let oy = -1; oy <= 1; oy++) {
            clearSem(ox, 69 + oy, 10);
            clearSem(ox, 69 + oy, 11);
            stampSem(ox, 69 + oy, 9, 0x111014, 'forged_metal');
            const isCore = ox === 0 && oy === 0;
            stampSem(ox, 69 + oy, 10, isCore ? 0xffe89e : 0xffaa2b, 'eye_luminous');
          }
        }
        for (let ox = -3; ox <= 3; ox++) {
          for (let oz = 0; oz <= 1; oz++) {
            stampSem(ox, 72, 10 + oz, 0x6e5226, 'eyelid_skin');
            stampSem(ox, 73, 10 + oz, 0x6e5226, 'eyelid_skin');
            stampSem(ox, 66, 10 + oz, 0x6e5226, 'eyelid_skin');
            stampSem(ox, 65, 10 + oz, 0x6e5226, 'eyelid_skin');
          }
        }
        // Interior-only throat bulkhead (z = 4) enclosed in dark bronze neck-base rim
        for (let x = -2; x <= 2; x++) {
          for (let y = 61; y <= 65; y++) stampSem(x, y, 4, mouth.meta.throat, 'forged_metal');
          stampSem(x, 60, 4, pal.darkBronze(x, 60, 4), 'forged_metal');
        }
        for (const s of [-1, 1]) {
          for (let y = 60; y <= 65; y++) stampSem(s * 3, y, 4, pal.darkBronze(s * 3, y, 4), 'forged_metal');
        }
        // Vaulted interior vocal palate roof (z = 7..8) enclosed inside bronze helmet
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax === 0 ? 66 : ax === 1 ? 64 : 63;
          for (let z = 7; z <= 8; z++) {
            for (let y = 60; y < yRoof; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, yRoof, z, pal.oralPalateHex, 'forged_metal');
              stampSem(0, yRoof + 1, z, pal.darkBronze(0, yRoof + 1, z), 'forged_metal');
            } else {
              for (let y = yRoof; y <= 66; y++) stampSem(x, y, z, pal.darkBronze(x, y, z), 'forged_metal');
            }
          }
        }
        for (let z = 9; z <= 11; z++) {
          for (let x = -1; x <= 1; x++) {
            for (let y = 61; y <= 63; y++) clearSem(x, y, z);
          }
        }
      } else if (boneName === 'jaw') {
        // Interior-only cupped brass vocal chamber tongue trough (z = 7..8) strictly enclosed by brass grille
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yTop = ax === 0 ? 61 : ax === 1 ? 62 : 64;
          for (let z = 7; z <= 8; z++) {
            for (let y = yTop + 1; y <= 66; y++) clearSem(x, y, z);
            stampSem(x, 60, z, pal.darkBronze(x, 60, z), 'forged_metal');
            if (ax === 0) {
              stampSem(0, yTop, z, pal.oralTongueHex, 'forged_metal');
            } else {
              for (let y = 61; y <= yTop; y++) stampSem(x, y, z, pal.castBrass(x, y, z), 'forged_metal');
            }
          }
        }
        for (let x = -1; x <= 1; x++) {
          clearSem(x, 63, 10);
          clearSem(x, 64, 10);
        }
      }
    });
  };


  const part = createMaterialPart(r, 'forged_metal');

  // 1. Pelvis / Armored Waist Chassis & Hip Gear Drums (root)
  part('pelvis', 'root', [0, 32, 0], [-14, 26, -10], [14, 38, 10], ({ point, rod }) => {
    // Octagonal bronze pelvic chassis with cast brass waist ring
    box(point, -9, 30, -6, 9, 36, 6, (x, y, z) => {
      if (y === 36 || y === 30) return pal.castBrass(x, y, z);
      if (Math.abs(x) === 9 && Math.abs(z) === 6) return pal.darkBronze(x, y, z);
      return pal.agedBronze(x, y, z);
    });
    // Riveted central groin armor apron & rear counterweight block
    box(point, -4, 27, 4, 4, 31, 7, pal.darkIron);
    box(point, -3, 28, 7, 3, 30, 8, pal.castBrass);
    box(point, -5, 29, -8, 5, 34, -6, pal.darkBronze);
    // Lateral hip gear axle drums connecting legs
    rod([[-12, 32, 0, 2.8], [12, 32, 0, 2.8]], pal.darkIron);
    box(point, -12, 31, -1, -11, 33, 1, pal.brightBrass);
    box(point, 11, 31, -1, 12, 33, 1, pal.brightBrass);
  });

  // 2. Barrel-Chested Boiler Torso with Interlocking Brass Gears & Glowing Core
  part('torso', 'pelvis', [0, 36, 0], [-16, 35, -12], [16, 60, 12], ({ point, rod }) => {
    // Main armored bronze hull with bevelled corners and subtle ruin verdigris
    box(point, -11, 37, -8, 11, 57, 8, (x, y, z) => {
      // Carve open chest gearworks viewport recess on front
      if (z >= 4 && Math.abs(x) <= 6 && y >= 41 && y <= 53) return null;
      // Bevel outer vertical corners
      if (Math.abs(x) >= 10 && Math.abs(z) >= 7) return null;
      if (y === 57 || y === 37) return pal.castBrass(x, y, z);
      if (Math.abs(x) === 11 && (y === 44 || y === 51)) return pal.brightBrass(x, y, z);
      if (((x * 3 + y * 5 + z * 7) & 15) === 0 && y < 44) return [pal.verdigris(x, y, z), 'brass'];
      return pal.agedBronze(x, y, z);
    });

    // Recessed glowing amber furnace chamber behind the chest gears (Skill 13 emissive_rune)
    box(point, -5, 42, 1, 5, 52, 4, (x, y, z) => {
      const dist = Math.hypot(x, y - 47);
      if (dist <= 2.4) return [pal.amberBright(x, y, z), 'emissive_rune'];
      if (dist <= 4.4) return [pal.aetherAmber(x, y, z), 'emissive_rune'];
      return pal.darkIron(x, y, z);
    });

    // Interlocking visible brass gearworks in the open chest cavity
    gearDiscZ(point, -2.0, 48.0, 5, 6, 3.6, 8, pal.brightBrass, pal.steelPin);
    gearDiscZ(point, 3.2, 44.5, 5, 6, 2.6, 6, pal.castBrass, pal.steelPin);

    // Protective glass viewport rim & diagonal brass inspection bars (Skill 13 glass_window)
    box(point, -6, 41, 7, 6, 41, 8, pal.castBrass);
    box(point, -6, 53, 7, 6, 53, 8, pal.castBrass);
    box(point, -6, 41, 7, -6, 53, 8, pal.castBrass);
    box(point, 6, 41, 7, 6, 53, 8, pal.castBrass);
    box(point, -4, 42, 7, -4, 52, 7, pal.skylightGlass, 'glass');
    box(point, 4, 42, 7, 4, 52, 7, pal.skylightGlass, 'glass');

    // Copper boiler pressure conduits wrapping ribs and dorsal casing
    rod([[-11.5, 42, 2, 1.3], [-12.0, 48, -3, 1.3], [-9.5, 54, -7, 1.3]], pal.redCopper);
    rod([[11.5, 42, 2, 1.3], [12.0, 48, -3, 1.3], [9.5, 54, -7, 1.3]], pal.redCopper);

    // Dorsal clockwork gearbox housing & shoulder socket flanges
    box(point, -8, 41, -10, 8, 55, -7, pal.darkBronze);
    box(point, -6, 43, -11, 6, 53, -10, pal.castBrass);
    rod([[-13, 54, 0, 3.2], [13, 54, 0, 3.2]], pal.darkIron);
  });

  // 3. Dorsal Wind-Up Clockwork Key (windup_key)
  part('windup_key', 'torso', [0, 49, -10], [-8, 40, -23], [8, 58, -9], ({ point, rod }) => {
    // Central brass shaft projecting from dorsal gearbox
    rod([[0, 49, -10, 1.8], [0, 49, -16, 1.8]], pal.castBrass);
    box(point, -2, 47, -12, 2, 51, -11, pal.steelPin);
    // Twin ornate hollow brass bow rings
    for (const dy of [-4.2, 4.2]) {
      const cy = 49 + dy;
      for (let y = Math.floor(cy - 4); y <= Math.ceil(cy + 4); y++) {
        for (let z = -22; z <= -15; z++) {
          const d = Math.hypot(y - cy, z + 18.5);
          if (d >= 2.0 && d <= 3.9) {
            box(point, -1, y, z, 1, y, z, d > 3.2 ? pal.brightBrass : pal.castBrass);
          }
        }
      }
    }
  });

  // 4. Ribbed Brass Bellows Neck Collar (neck)
  part('neck', 'torso', [0, 58, 0], [-8, 55, -7], [8, 64, 7], ({ point, rod, loft }) => {
    loftSocketPlug(headProfile, 0, -1, 0.08, 2).draw(loft, pal.darkBronze);
    rod([[0, 56, 0, 4.4], [0, 62, 0.5, 3.9]], (x, y, z) => (y % 2 === 0 ? pal.darkIron : pal.castBrass)(x, y, z));
    // Twin copper hydraulic neck pistons
    rod([[-4.5, 57, -2, 1.1], [-4.2, 62, -1, 1.1]], pal.redCopper);
    rod([[4.5, 57, -2, 1.1], [4.2, 62, -1, 1.1]], pal.redCopper);
    // Subtle collar rim
    box(point, -5, 57, -5, 5, 58, 5, pal.castBrass);
  });

  // 5. Domed Brass Helmet & Glowing Amber Rangefinder Survey Lenses (head)
  part('head', 'neck', [0, 62, 1], [-12, 60, -8], [12, 81, 13], ({ point, rod, loft }) => {
    loft(headProfile, -6, 10, helmetSkin);

    // Prominent front circular brass rangefinder survey monocle lens (emissive_rune + glass_window)
    for (let x = -4; x <= 4; x++) {
      for (let y = 65; y <= 73; y++) {
        const d = Math.hypot(x, y - 69);
        if (d <= 4.1) {
          if (d >= 3.0) {
            box(point, x, y, 7, x, y, 10, pal.brightBrass);
          } else if (d >= 2.1) {
            box(point, x, y, 8, x, y, 11, pal.skylightGlass, 'glass');
          } else if (d >= 1.1) {
            box(point, x, y, 8, x, y, 11, pal.aetherAmber, 'emissive_rune');
          } else {
            box(point, x, y, 9, x, y, 11, pal.amberBright, 'emissive_rune');
          }
        }
      }
    }

    // Riveted brass brow visor over the rangefinder lens
    box(point, -5, 72, 6, 5, 73, 10, pal.darkBronze);
    box(point, -4, 73, 7, 4, 73, 11, pal.castBrass);

    // Side calibration telescope sight-tube on right temple
    rod([[-6.5, 69, 2, 2.0], [-10.0, 69, 3, 1.7]], pal.castBrass);
    box(point, -11, 68, 2, -10, 70, 4, pal.skylightGlass, 'glass');

    // Left temple brass pressure gauge dial
    rod([[6.5, 69, 1, 2.1], [8.0, 69, 1, 2.1]], pal.darkBronze);
    box(point, 8, 68, 0, 9, 70, 2, pal.amberBright, 'emissive_rune');

    // Top surveyor brass finial, spirit-level sight vane & copper antenna spire
    rod([[0, 73, 1, 2.4], [0, 76, 1, 1.4], [0, 80, 1, 0.8]], pal.redCopper);
    box(point, -2, 74, 0, 2, 75, 2, pal.brightBrass);
    box(point, -1, 79, 0, 1, 80, 2, pal.aetherAmber, 'emissive_rune');
  });

  // 6. Articulated Lower Brass Vocal Grille / Survey Furnace Vent (jaw)
  part('jaw', 'head', jawHinge, [-6, 59, 2], [6, 66, 11], ({ point }) => {
    // Solid brass vocal grille chassis ensuring LOD1 stays robust
    box(point, -4, 61, 5, 4, 64, 9, (x, y, z) => {
      if (z === 9 && Math.abs(x) <= 3 && y === 62 && (x % 2 === 0)) return [pal.aetherAmber(x, y, z), 'emissive_rune'];
      if (z === 9 && Math.abs(x) <= 3 && y === 63 && (x % 2 === 0)) return [pal.amberBright(x, y, z), 'emissive_rune'];
      if (y === 61) return pal.darkBronze(x, y, z);
      return pal.castBrass(x, y, z);
    });
  });

  // 7. Left Arm: Heavy Bronze Pauldron + Geological Survey Hammer / Plumb-Weight
  part('arm_L_upper', 'torso', [14, 54, 0], [10, 38, -7], [22, 60, 7], ({ point, rod }) => {
    // Domed bronze shoulder pauldron with bright brass trim
    box(point, 12, 51, -5, 20, 58, 5, (x, y, z) => {
      if (y === 58 || x === 20) return pal.brightBrass(x, y, z);
      return pal.agedBronze(x, y, z);
    });
    // Piston upper arm shaft & elbow clevis
    rod([[15.5, 52, 0, 2.8], [16.0, 40, 1, 2.5]], pal.darkIron);
    rod([[18.2, 51, -1, 1.1], [18.2, 42, 0, 1.1]], pal.redCopper);
    box(point, 14, 39, -1, 18, 42, 3, pal.castBrass);
  });

  part('arm_L_lower', 'arm_L_upper', [16, 40, 1], [11, 20, -6], [23, 42, 12], ({ point, rod }) => {
    // Reinforced forearm casing
    rod([[16.0, 40, 1, 2.6], [16.5, 31, 3, 3.0]], pal.agedBronze);
    box(point, 14, 31, 1, 19, 36, 5, pal.castBrass);
    // Heavy survey hammer / sounding weight mounted on wrist
    box(point, 13, 24, -4, 20, 31, 10, (x, y, z) => {
      if (z === -4 || z === 10) return pal.brightBrass(x, y, z);
      if (y === 24 || y === 31) return pal.castBrass(x, y, z);
      return pal.darkIron(x, y, z);
    });
    // Tapered brass survey plumb-bob spike below hammer head
    rod([[16.5, 24, 3, 2.0], [16.5, 20.5, 3, 0.9]], pal.castBrass);
  });

  // 8. Right Arm: Heavy Bronze Pauldron + Twin-Prong Brass Survey Pincer / Caliper Claw
  part('arm_R_upper', 'torso', [-14, 54, 0], [-22, 38, -7], [-10, 60, 7], ({ point, rod }) => {
    box(point, -20, 51, -5, -12, 58, 5, (x, y, z) => {
      if (y === 58 || x === -20) return pal.brightBrass(x, y, z);
      return pal.agedBronze(x, y, z);
    });
    rod([[-15.5, 52, 0, 2.8], [-16.0, 40, 1, 2.5]], pal.darkIron);
    rod([[-18.2, 51, -1, 1.1], [-18.2, 42, 0, 1.1]], pal.redCopper);
    box(point, -18, 39, -1, -14, 42, 3, pal.castBrass);
  });

  part('arm_R_lower', 'arm_R_upper', [-16, 40, 1], [-23, 20, -6], [-10, 42, 11], ({ point, rod }) => {
    // Forearm brass caliper sleeve
    rod([[-16.0, 40, 1, 2.6], [-16.5, 31, 3, 2.9]], pal.agedBronze);
    box(point, -19, 31, 1, -14, 35, 5, pal.castBrass);
    // Glowing amber mineral-sensor crystal node nestled in wrist hub (emissive_rune)
    box(point, -17, 28, 2, -15, 30, 4, pal.aetherAmber);
    box(point, -16, 28, 3, -16, 29, 4, pal.amberBright);
    // Twin articulated brass survey pincer prongs
    rod([[-14.2, 30, 3, 1.5], [-12.4, 25, 4, 1.4], [-14.0, 21, 5, 1.1]], pal.brightBrass);
    rod([[-18.8, 30, 3, 1.5], [-20.6, 25, 4, 1.4], [-19.0, 21, 5, 1.1]], pal.brightBrass);
    // Copper hydraulic caliper tubing
    rod([[-19.2, 36, 1, 0.9], [-19.4, 31, 2, 0.9]], pal.redCopper);
  });

  // 9. Sturdy Bipedal Mechanical Legs & Riveted Iron Boots (even-Y lower pivots at y = 18, flush at y = 0)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? 1 : -1;

    // Upper leg (armored bronze thigh + brass knee gear drum)
    part(`leg_${side}_upper`, 'pelvis', [s * 9, 32, 0], [s * 9 - 6, 16, -6], [s * 9 + 6, 35, 7], ({ point, rod }) => {
      rod([[s * 9, 33, 0, 3.8], [s * 9, 25, 0.5, 3.4], [s * 9, 18.5, 0.5, 3.0]], pal.agedBronze);
      // Rear dark-iron piston strut
      rod([[s * 9, 31, -3.5, 1.3], [s * 9, 19, -3.0, 1.2]], pal.darkIron);
      // Knee brass gear drum & front knee-guard plate
      box(point, s * 9 - 4, 17, -2, s * 9 + 4, 21, 3, pal.castBrass);
      box(point, s * 9 - 3, 18, 3, s * 9 + 3, 22, 5, pal.brightBrass);
    });

    // Lower leg (mechanical bronze/iron shin + heavy riveted iron boot flush at y = 0..4)
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 9, 18, 0], [s * 9 - 6, 0, -7], [s * 9 + 6, 20, 10], ({ point, rod }) => {
      // Mechanical shin shaft & front armored greave
      rod([[s * 9, 18.5, 0, 2.8], [s * 9, 5.5, 0.5, 2.6]], pal.darkIron);
      box(point, s * 9 - 3, 6, 2, s * 9 + 3, 16, 4, (x, y, z) => (y % 4 === 0 ? pal.castBrass : pal.agedBronze)(x, y, z));
      // Rear copper hydraulic ankle piston
      rod([[s * 9, 16, -3.2, 1.2], [s * 9, 4.5, -3.2, 1.2]], pal.redCopper);
      // Ankle brass clevis collar
      box(point, s * 9 - 3, 4, -3, s * 9 + 3, 6, 4, pal.castBrass);
      // Heavy riveted dark-iron boot sole flush at y = 0..4 (wide footprint guarantees min.y === 0 on LOD0 & LOD1)
      box(point, s * 9 - 4, 0, -5, s * 9 + 4, 3, 8, (x, y, z) => {
        if (y === 0) return pal.darkIron(x, y, z);
        if (y === 3 && (z === 8 || z === -5)) return pal.castBrass(x, y, z);
        if (Math.abs(x - s * 9) === 4 && (z === -2 || z === 4) && y === 2) return pal.brightBrass(x, y, z);
        return pal.darkIron(x, y, z);
      });
      // Bevelled brass toe-cap
      box(point, s * 9 - 3, 1, 7, s * 9 + 3, 4, 9, pal.castBrass);
    });
  }

  const out = r.complete();
  out.specialMaterialChannels = SPECIAL_MATERIAL_CHANNELS;
  return wrapAutomatonMotion(out);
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
  name: '遗迹发条勘测构装体',
  nameEn: 'Ruin Clockwork Survey Automaton',
  lore: '古代遗迹勘测团留存的青铜黄铜发条构装体，圆拱头罩嵌有琥珀光测距透镜，胸腔齿轮咬合运转、背部发条巨匙律动不息，一手地质勘测重锤一手精密矿物钳。',
  category: 'monster',
  baseClass: 'ClockworkConstructArchetypeBase',
  sculptArchetype: 'clockwork_survey_automaton',
  rigCategory: 'biped',
  sizeTier: 'medium_humanoid',
  habitatMedium: 'terrestrial',
  dietType: 'construct',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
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
