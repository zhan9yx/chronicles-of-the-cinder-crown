import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.007,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#58483c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0bc52",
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
        -0.035,
        0,
        0.014
      ],
      "max": [
        -0.021,
        0.014,
        0.035
      ]
    },
    "center": [
      -0.028,
      0.007,
      0.0245
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.007,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#7d2e14",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.028,
        0,
        0.014
      ],
      "max": [
        0.042,
        0.014,
        0.035
      ]
    },
    "center": [
      0.035,
      0.007,
      0.0245
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.007,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#7d2e14",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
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


export const ASSET_ID = 'c8_rnch_pinecone_red_squirrel';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';

function _w16aLoftTube(pointFn, nodes, shadeFn, opts = {}) {
  const rxMul = opts.rxMul ?? 1.04;
  const ryMul = opts.ryMul ?? 1.06;
  const stations = nodes.map((pt) => {
    const [x, y, z, r = 1.0] = pt;
    const rad = Math.max(0.55, r);
    return { x, y, z, rx: rad * rxMul, ry: rad * ryMul };
  });
  const colFn = typeof shadeFn === 'function' ? shadeFn : () => shadeFn;
  return sweepTransportTube(
    (x, y, z, col) => pointFn(x, y, z, col),
    stations,
    (x, y, z, u, v, t) => colFn(x, y, z, u, v, t),
    {
      capStart: opts.capStart ?? true,
      capEnd: opts.capEnd ?? true,
      linear: opts.linear ?? false,
      relief: opts.relief ?? null,
      maxReliefPad: opts.maxReliefPad ?? 2.0,
    }
  );
}

export const VOXEL_SIZE = 0.007;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_pounce',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 'russet_alert',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.035, 0, 0.014], max: [-0.021, 0.014, 0.035] }, center: [-0.028, 0.007, 0.0245], facing: [-1, 0, 0], voxelSize: 0.007, pupilShape: 'Round', irisHex: '#3b2214', eyelidHex: '#7d2e14', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.028, 0, 0.014], max: [0.042, 0.014, 0.035] }, center: [0.035, 0.007, 0.0245], facing: [1, 0, 0], voxelSize: 0.007, pupilShape: 'Round', irisHex: '#3b2214', eyelidHex: '#7d2e14', nocturnal: false },
]);

const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['pinecone_shell', 'tail_flick', 'acorn_stash']),
  idle: 'guard',
  strideHz: 1.85,
  breathHz: 0.56,
  breath: 0.016,
  sway: 0.068,
  lateral: 0.030,
  counter: 0.052,
  tailLag: 0.70,
  curiosity: 0.28,
  windup: 0.22,
  strike: 0.14,
  recovery: 0.38,
});

function makePalette() {
  return {
    russetMain: paint('fur', 0xb84a22),
    russetBright: paint('fur', 0xd6632d),
    russetDeep: paint('fur', 0x7d2e14),
    creamBelly: paint('fur', 0xf6ebd4),
    eyeBright: paint('glaze', 0x161210),
    nosePink: paint('silk', 0xd98888),
    clawTan: paint('plaster', 0xc9a882),
    toothIvory: paint('plaster', 0xf2ece0),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0x914452,
    oralTongueHex: 0xd97d8c,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-16, 14.0, 5.2, 5.2],
    [-8, 16.0, 7.2, 6.8],
    [2, 16.5, 6.6, 6.6],
    [10, 18.0, 6.0, 6.0],
    [16, 21.5, 5.2, 5.2],
    [21, 24.0, 5.8, 5.4],
    [25, 22.8, 4.0, 4.0],
    [28, 22.0, 2.8, 2.8],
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
    pelvis: jointLimits('pelvis', 'x', { x: [-0.34, 0.38], y: [-0.32, 0.32], z: [-0.22, 0.22] }),
    torso: jointLimits('torso', 'x', { x: [-0.36, 0.40], y: [-0.34, 0.34], z: [-0.22, 0.22] }),
    neck: jointLimits('neck', 'x', { x: [-0.48, 0.92], y: [-0.58, 0.58], z: [-0.28, 0.28] }),
    head: jointLimits('head', 'x', { x: [-0.45, 0.72], y: [-0.60, 0.60], z: [-0.30, 0.30] }),
    jaw: jointLimits('jaw', 'x', { x: [-0.06, 0.46], y: [-0.10, 0.10], z: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', 'x', { x: [-0.65, 0.75], y: [-0.55, 0.55], z: [-0.30, 0.30] }),
    tail_1: jointLimits('tail_1', 'x', { x: [-0.65, 0.65], y: [-0.55, 0.55], z: [-0.30, 0.30] }),
    tail_2: jointLimits('tail_2', 'x', { x: [-0.65, 0.65], y: [-0.55, 0.55], z: [-0.30, 0.30] }),
    tail_3: jointLimits('tail_3', 'x', { x: [-0.65, 0.65], y: [-0.55, 0.55], z: [-0.30, 0.30] }),
    leg_FL_upper: jointLimits('leg_FL_upper', 'x', { x: [-0.85, 0.85], y: [-0.24, 0.24], z: [-0.24, 0.24] }),
    leg_FL_lower: jointLimits('leg_FL_lower', 'x', { x: [-0.02, 0.95], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_FR_upper: jointLimits('leg_FR_upper', 'x', { x: [-0.85, 0.85], y: [-0.24, 0.24], z: [-0.24, 0.24] }),
    leg_FR_lower: jointLimits('leg_FR_lower', 'x', { x: [-0.02, 0.95], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_BL_upper: jointLimits('leg_BL_upper', 'x', { x: [-0.90, 0.90], y: [-0.24, 0.24], z: [-0.24, 0.24] }),
    leg_BL_lower: jointLimits('leg_BL_lower', 'x', { x: [-0.90, 0.02], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_BR_upper: jointLimits('leg_BR_upper', 'x', { x: [-0.90, 0.90], y: [-0.24, 0.24], z: [-0.24, 0.24] }),
    leg_BR_lower: jointLimits('leg_BR_lower', 'x', { x: [-0.90, 0.02], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'plantigrade',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'tail_plume_top', bone: 'tail_3', at: [0, 6 * vs, -4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout', bone: 'head', at: [0, -2 * vs, 8 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applySquirrelMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Lively fluffy S-curved squirrel tail flick & bounce
  const tail = ['tail_0', 'tail_1', 'tail_2', 'tail_3'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 4.2 - i * 0.55;
    if (a === 'sleep') {
      j.rotation.x += 0.24;
      j.rotation.y += 0.16;
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.x -= 0.18 + 0.14 * Math.sin(ph * 1.4);
    } else {
      j.rotation.x += 0.12 * Math.sin(ph);
      j.rotation.y += 0.14 * Math.cos(ph * 0.8);
    }
  }

  // Graze lowers snout to nibble pinecones/hazelnuts on ground
  if (a === 'graze') {
    const nibble = Math.sin(t * 7.5);
    if (n.neck) n.neck.rotation.x += 0.62 + 0.06 * Math.sin(t * 1.6);
    if (n.head) n.head.rotation.x += 0.34 - 0.04 * Math.sin(t * 1.6);
    if (n.jaw) n.jaw.rotation.x += 0.08 + 0.10 * Math.abs(nibble);
  } else if (a === 'special' || a === 'roar') {
    const chatter = Math.sin(t * 8.0);
    if (n.torso) n.torso.rotation.x -= 0.16;
    if (n.head) n.head.rotation.y += 0.22 * Math.sin(t * 3.0);
    if (n.jaw) n.jaw.rotation.x += 0.16 * Math.abs(chatter);
  } else if (a === 'attack_bite' || a === 'attack') {
    if (n.jaw) n.jaw.rotation.x += 0.34 * Math.max(0, Math.sin(t * 7.0));
  } else if (a === 'sleep') {
    if (n.neck) n.neck.rotation.x += 0.42;
    if (n.head) n.head.rotation.x += 0.22;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const squirrelSkin = (x, y, z, v) => {
    if (v < -0.25) return pal.creamBelly(x, y, z);
    if (z >= 10 && z <= 18 && v < 0.05) return pal.creamBelly(x, y, z);
    return ((x + y + z) & 3) === 0 ? pal.russetBright(x, y, z) : pal.russetMain(x, y, z);
  };

  const jawHinge = [0, 21, 18];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 22.2 - (z - 18) * 0.08,
    tip: 28,
    baleen: false,
    skin: squirrelSkin,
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
      oral: mouth.meta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applySquirrelMotion,
    },
  );

  // sculptor() automatically registers virtual root at [0, 0, 0]

  // I6-W14: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w14OrigBone = r.bone;
  const _w14EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  r.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w14OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = ((n) => (/pinecone|cone|prop/.test(n) ? 'timber' : 'fur'))(name);
    return _w14OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      const _i6w14RedSqLut = new Map([
        [0xb84a22, 'fur'],
        [0xd6632d, 'fur'],
        [0x7d2e14, 'fur'],
        [0xf6ebd4, 'fur'],
        [0xd98888, 'skin_living'],
        [0xc9a882, 'plaster'],
        [0xf2ece0, 'plaster'],
      ]);
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        const curSlot = val >>> 24;
        if (!val || curSlot === 0) continue;
        const curKey = g.materialKeys[curSlot - 1];
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        if (/pinecone|cone|prop/i.test(name)) continue;
        const rgb = val & 0xFFFFFF;
        const nextKey = _i6w14RedSqLut.get(rgb) || primaryMat;
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w14EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (rounded russet-red squirrel haunches)
  const pelvisPlug = loftSocketPlug(profile, -1, 1, 0.22, 2);
  part('pelvis', 'root', [0, 15, -9], [-9, 8, -18], [9, 25, pelvisPlug.to + 2], ({ loft }) => {
    loft(profile, -16, -1, squirrelSkin);
    pelvisPlug.draw(loft, pal.russetDeep);
  });

  // 2. Torso (compact russet ribcage with warm cream chest & belly)
  const torsoBackPlug = loftSocketPlug(profile, -2, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 13, 1, 0.20, 2);
  part('torso', 'pelvis', [0, 17, 4], [-9, 9, torsoBackPlug.from - 2], [9, 26, torsoFrontPlug.to + 2], ({ loft }) => {
    loft(profile, -2, 13, squirrelSkin);
    torsoBackPlug.draw(loft, pal.russetDeep);
    torsoFrontPlug.draw(loft, pal.russetDeep);
  });

  // 3. Neck (nimble raised squirrel neck with cream throat)
  const neckBackPlug = loftSocketPlug(profile, 13, -1, 0.20, 2);
  const neckFrontPlug = loftSocketPlug(profile, 20, 1, 0.18, 2);
  part('neck', 'torso', [0, 19, 13], [-7, 12, neckBackPlug.from - 2], [7, 29, neckFrontPlug.to + 2], ({ loft }) => {
    loft(profile, 13, 20, squirrelSkin);
    neckBackPlug.draw(loft, pal.russetDeep);
    neckFrontPlug.draw(loft, pal.russetDeep);
  });

  // 4. Head (OralSculpt upper mouth, tufted red squirrel ears, Option B Living Eyes, cream eye-rings & incisors)
  const headPlug = loftSocketPlug(profile, 20, -1, 0.18, 2);
  {
    const lo = [-8, 17, headPlug.from - 2];
    const hi = [8, 37, 30];
    const pivot = [0, 24, 20];
    r.bone('head', 'neck', pivot, [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1], [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]], (g) => {
      const point = (x, y, z, color, mat = 1) => {
        const c = typeof color === 'function' ? color(x, y, z) : color;
        if (c != null && c !== 0) g.set(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2], c, mat);
      };
      const clear = (x, y, z) => {
        g.clear(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2]);
      };
      const rod = (nodes, color, mat = 1) => {
        g.sculptTaperedSpine(nodes.map(([x, y, z, rad]) => ({ x: x - lo[0], y: y - lo[1], z: z - lo[2], r: rad })), { color, material: mat, stepsPerSeg: 44 });
      };
      const loft = (prof, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = prof(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const col = typeof shade === 'function' ? shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy)) : shade;
              if (col != null) point(x, y, z, col, 1);
            }
          }
        }
      };
      const ops = { point, rod, loft, clear };
      const isOralCol = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
      loft(profile, 20, 28, (x, y, z, v, u, depth) => {
        const c = mouth.upper(x, y, z, v, u, depth);
        if (c == null) return null;
        return isOralCol(c) ? squirrelSkin(x, y, z, v) : c;
      });
      headPlug.draw(loft, pal.russetDeep);
      mouth.dentition(ops, true);
      // Sealed interior throat bulkhead at z = 18..19 wrapped in exterior squirrel coat
      for (let z = 18; z <= 19; z++) {
        for (let y = 19; y <= 23; y++) {
          for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
          point(-3, y, z, pal.russetMain(-3, y, z));
          point(3, y, z, pal.russetMain(3, y, z));
        }
        for (let x = -2; x <= 2; x++) {
          point(x, 18, z, pal.creamBelly(x, 18, z));
          point(x, 24, z, pal.russetMain(x, 24, z));
        }
      }
      // Interior-only vaulted palate roof at z = 25
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 24 : ax === 1 ? 22 : 21;
        for (let y = 17; y < yRoof; y++) clear(x, y, 25);
        if (ax === 0) {
          point(x, yRoof, 25, pal.oralPalateHex);
          point(x, yRoof + 1, 25, pal.russetMain(x, yRoof + 1, 25));
        } else {
          for (let y = yRoof; y <= 24; y++) point(x, y, 25, pal.russetMain(x, y, 25));
        }
      }
      point(0, 24, 26, pal.russetMain(0, 24, 26));
      for (const side of [-1, 1]) {
        _w16aLoftTube(point, [[side * 3.8, 28.0, 20.5, 1.7], [side * 4.5, 32.5, 20.0, 1.2]], pal.russetMain, { rxMul: 1.12, ryMul: 1.16, relief: (u, v, t) => Math.cos(t * 13.0 + u * 2.0) * 0.30 });
        _w16aLoftTube(point, [[side * 4.5, 32.0, 20.0, 1.1], [side * 4.8, 35.5, 19.5, 0.7]], pal.russetDeep, { rxMul: 1.12, ryMul: 1.16, relief: (u, v, t) => Math.cos(t * 13.0 + u * 2.0) * 0.30 });
        box(point, side * 4, 23, 22, side * 5, 23, 24, pal.creamBelly);
        // Option B Living Eyes at exact original coordinates
        for (const dx of [5, 6, 7]) {
          for (let y = 24; y <= 27; y++) {
            for (let z = 22; z <= 24; z++) clear(side * dx, y, z);
          }
        }
        for (const dx of [4]) {
          for (let y = 24; y <= 25; y++) {
            for (let z = 22; z <= 24; z++) {
              const col = (y === 25 && z === 24) ? 0xf6ebd4 : (z === 23 ? 0x161210 : 0x3b2214);
              point(side * dx, y, z, col, 'eye_cornea');
            }
          }
        }
        for (const dx of [4, 5]) {
          for (let y = 26; y <= 27; y++) {
            for (let z = 22; z <= 24; z++) point(side * dx, y, z, 0x7d2e14, 'eyelid_skin');
          }
        }
      }
      box(point, -1, 22, 28, 1, 23, 29, pal.nosePink);
      box(point, -1, 20, 27, 1, 21, 28, pal.toothIvory);
    });
  }

  // 5. Jaw (OralSculpt lower jaw + solid cream chin for LOD1 robustness)
  part('jaw', 'head', jawHinge, [-5, 16, 17], [5, 24, 29], ops => {
    const { point, loft } = ops;
    const isOralCol = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
    loft(profile, jawHinge[2] + 1, 28, (x, y, z, v, u, depth) => {
      if (z === 25 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 21 : 19;
        if (y > yTop) return null;
        if (ax === 0 && y === 19) return pal.oralTongueHex;
        return pal.creamBelly(x, y, z);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? pal.creamBelly(x, y, z) : c;
    });
    // Solid lower cream chin tucked below tongue trough (guarantees non-empty LOD1)
    box(point, -2, 17, 19, 2, 18, 26, pal.creamBelly);
    for (const sx of [-2, 2]) {
      for (let y = 19; y <= 21; y++) point(sx, y, 25, pal.creamBelly(sx, y, 25));
    }
    for (const sx of [-1, 1]) point(sx, 19, 25, pal.creamBelly(sx, 19, 25));
    point(0, 19, 25, pal.oralTongueHex);
    for (let z = 26; z <= 27; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 18, z, pal.creamBelly(x, 18, z));
        point(x, 19, z, pal.creamBelly(x, 19, z));
      }
    }
  });

  // 6. Large Fluffy S-Curved 4-Segment Plumed Squirrel Tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  const tailPlume = (x, y, z) => ((((x + y + z) & 3) === 0) ? pal.russetBright(x, y, z) : pal.russetMain(x, y, z));

  part('tail_0', 'pelvis', [0, 15, -15], [-6, 11, -26], [6, 28, -13], ({ point }) => {
    _w16aLoftTube(point, [[0, 15, -15, 3.2], [0, 22, -22, 4.2]], tailPlume, { rxMul: 1.12, ryMul: 1.16, relief: (u, v, t) => Math.cos(t * 13.0 + u * 2.0) * 0.30 });
  });

  part('tail_1', 'tail_0', [0, 22, -22], [-7, 19, -28], [7, 38, -15], ({ point }) => {
    _w16aLoftTube(point, [[0, 22, -22, 4.4], [0, 33, -21, 5.2]], tailPlume, { rxMul: 1.12, ryMul: 1.16, relief: (u, v, t) => Math.cos(t * 13.0 + u * 2.0) * 0.30 });
  });

  part('tail_2', 'tail_1', [0, 33, -21], [-7, 30, -25], [7, 48, -10], ({ point }) => {
    _w16aLoftTube(point, [[0, 33, -21, 5.2], [0, 42, -16, 5.4]], pal.russetBright, { rxMul: 1.12, ryMul: 1.16, relief: (u, v, t) => Math.cos(t * 13.0 + u * 2.0) * 0.30 });
  });

  part('tail_3', 'tail_2', [0, 42, -16], [-7, 39, -29], [7, 54, -12], ({ point }) => {
    // Lush curling russet-orange squirrel plume tip
    _w16aLoftTube(point, [[0, 42, -16, 5.2], [0, 47, -20, 4.6], [0, 48, -26, 2.8]], pal.russetBright, { rxMul: 1.12, ryMul: 1.16, relief: (u, v, t) => Math.cos(t * 13.0 + u * 2.0) * 0.30 });
  });

  // 7. Four Nimble 2-Segment Squirrel Limbs (paws strictly flush at y = 0 on LOD0 & LOD1)
  // Using even lower pivot Y = 6 and lo[1] = 0 ensures anchor[1] = 6 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legs = [
    { key: 'FL', parent: 'torso', hip: [-5, 13, 9], knee: [-5, 6, 10], footZ: 12 },
    { key: 'FR', parent: 'torso', hip: [5, 13, 9], knee: [5, 6, 10], footZ: 12 },
    { key: 'BL', parent: 'pelvis', hip: [-6, 14, -10], knee: [-6, 6, -12], footZ: -10 },
    { key: 'BR', parent: 'pelvis', hip: [6, 14, -10], knee: [6, 6, -12], footZ: -10 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [hx - 4, ky - 3, Math.min(hz, kz) - 4],
      [hx + 4, hy + 4, Math.max(hz, kz) + 4],
      ({ point }) => {
        _w16aLoftTube(point, [[hx, hy, hz, 2.7], [kx, ky, kz, 2.0]], pal.russetMain, { rxMul: 1.12, ryMul: 1.16, relief: (u, v, t) => Math.cos(t * 13.0 + u * 2.0) * 0.30 });
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [kx - 4, 0, Math.min(kz, leg.footZ) - 4],
      [kx + 4, ky + 3, Math.max(kz, leg.footZ) + 4],
      ({ point }) => {
        _w16aLoftTube(point, [[kx, ky, kz, 1.9], [kx, 2.5, leg.footZ, 2.0]], pal.russetBright, { rxMul: 1.12, ryMul: 1.16, relief: (u, v, t) => Math.cos(t * 13.0 + u * 2.0) * 0.30 });
        // Nimble clawed squirrel paw strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, kx - 2, 0, leg.footZ - 2, kx + 2, 2, leg.footZ + 2, pal.russetMain);
        for (const cx of [-2, 0, 2]) {
          box(point, kx + cx, 0, leg.footZ + 2, kx + cx, 1, leg.footZ + 3, pal.clawTan);
        }
      },
    );
  }

  const handle = r.complete();
  handle.motionFit = motionFit;
  return handle;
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
  name: '松果红松鼠',
  nameEn: 'Pinecone Red Squirrel',
  category: 'pet',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  sculptArchetype: 'red_squirrel',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '蓬松大尾高翘过背，最爱剥食冷杉松子与榛果，熟悉后会替主人在果林草丛里捡回遗落坚果。',
  tags: Object.freeze(['fauna', 'pet', 'c8_ranch', 'red_squirrel', 'rodent']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: Object.freeze(makeMotionFit()),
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
