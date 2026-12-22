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
  intelligenceTier: "Low",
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
        -0.12,
        0,
        0.12
      ],
      "max": [
        -0.08,
        0.04,
        0.18
      ]
    },
    "center": [
      -0.1,
      0.02,
      0.15
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#4b2917",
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
        0.1,
        0,
        0.12
      ],
      "max": [
        0.14,
        0.04,
        0.18
      ]
    },
    "center": [
      0.12,
      0.02,
      0.15
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#4b2917",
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


export const ASSET_ID = 'c8_rnch_gentle_plow_draft_ox';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.020;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'attack',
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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 0x3b2618,
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.12, 0, 0.12], max: [-0.08, 0.04, 0.18] }, center: [-0.1, 0.02, 0.15], facing: [-1, 0, 0], voxelSize: 0.02, pupilShape: 'HorizontalRect', irisHex: '#3b2618', eyelidHex: '#4b2917', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.1, 0, 0.12], max: [0.14, 0.04, 0.18] }, center: [0.12, 0.02, 0.15], facing: [1, 0, 0], voxelSize: 0.02, pupilShape: 'HorizontalRect', irisHex: '#3b2618', eyelidHex: '#4b2917', nocturnal: false },
]);

const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['yoke_pull', 'cud_chew', 'tail_swish']),
  idle: 'graze',
  strideHz: 1.32,
  breathHz: 0.28,
  breath: 0.015,
  sway: 0.042,
  lateral: 0.020,
  counter: 0.036,
  tailLag: 0.58,
  curiosity: 0.12,
  windup: 0.42,
  strike: 0.22,
  recovery: 0.64,
});

function makePalette() {
  return {
    coatRusset: paint('fur', 0x7c4628),
    coatChestnut: paint('fur', 0x945735),
    coatDark: paint('fur', 0x4b2917),
    muzzlePinkGrey: paint('ashlar', 0xb89c96),
    muzzleNostril: paint('ashlar', 0x5c4844),
    hornIvory: paint('ashlar', 0xe8ddc6),
    hornTip: paint('ashlar', 0x453b32),
    yokeOak: paint('ashlar', 0x6e4f34),
    yokeOakDark: paint('ashlar', 0x4d3522),
    yokeIron: paint('metal', 0x424952),
    harnessLeather: paint('silk', 0x4e301c),
    hoofDark: paint('ashlar', 0x221f1e),
    eyeGentle: paint('glaze', 0x1c1614),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0x6b323a,
    oralTongueHex: 0xc26e78,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-28, 42.0, 9.6, 10.2],
    [-17, 44.5, 13.8, 13.0],
    [-4, 43.0, 14.6, 13.8],
    [10, 46.0, 15.6, 15.4],
    [19, 44.5, 12.6, 13.4],
    [27, 45.5, 9.0, 9.6],
    [34, 46.5, 7.6, 8.0],
  ]);
}

function makeHeadProfile() {
  // Strictly ascending Z tuples for broad horned bovine skull & flat muzzle
  return axialProfile([
    [23, 46.0, 7.0, 7.2],
    [29, 47.5, 7.6, 7.4],
    [35, 45.2, 6.4, 6.4],
    [40, 42.2, 5.4, 5.4],
    [45, 40.2, 5.0, 4.4],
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
    pelvis: jointLimits('pelvis', 'x', { x: [-0.22, 0.24], y: [-0.20, 0.20], z: [-0.16, 0.16] }),
    torso: jointLimits('torso', 'x', { x: [-0.22, 0.24], y: [-0.22, 0.22], z: [-0.16, 0.16] }),
    neck: jointLimits('neck', 'x', { x: [-0.36, 0.90], y: [-0.42, 0.42], z: [-0.22, 0.22] }),
    head: jointLimits('head', 'x', { x: [-0.38, 0.68], y: [-0.46, 0.46], z: [-0.22, 0.22] }),
    jaw: jointLimits('jaw', 'x', { x: [-0.06, 0.44], y: [-0.12, 0.12], z: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', 'x', { x: [-0.50, 0.55], y: [-0.65, 0.65], z: [-0.35, 0.35] }),
    tail_1: jointLimits('tail_1', 'x', { x: [-0.50, 0.50], y: [-0.65, 0.65], z: [-0.35, 0.35] }),
    tail_2: jointLimits('tail_2', 'x', { x: [-0.50, 0.50], y: [-0.65, 0.65], z: [-0.35, 0.35] }),
    leg_FL_upper: jointLimits('leg_FL_upper', 'x', { x: [-0.75, 0.75], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_FL_lower: jointLimits('leg_FL_lower', 'x', { x: [-0.02, 1.00], y: [-0.14, 0.14], z: [-0.14, 0.14] }),
    leg_FL_hoof: jointLimits('leg_FL_hoof', 'x', { x: [-0.45, 0.45], y: [-0.12, 0.12], z: [-0.12, 0.12] }),
    leg_FR_upper: jointLimits('leg_FR_upper', 'x', { x: [-0.75, 0.75], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_FR_lower: jointLimits('leg_FR_lower', 'x', { x: [-0.02, 1.00], y: [-0.14, 0.14], z: [-0.14, 0.14] }),
    leg_FR_hoof: jointLimits('leg_FR_hoof', 'x', { x: [-0.45, 0.45], y: [-0.12, 0.12], z: [-0.12, 0.12] }),
    leg_BL_upper: jointLimits('leg_BL_upper', 'x', { x: [-0.75, 0.75], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_BL_lower: jointLimits('leg_BL_lower', 'x', { x: [-0.85, 0.02], y: [-0.14, 0.14], z: [-0.14, 0.14] }),
    leg_BL_hoof: jointLimits('leg_BL_hoof', 'x', { x: [-0.45, 0.45], y: [-0.12, 0.12], z: [-0.12, 0.12] }),
    leg_BR_upper: jointLimits('leg_BR_upper', 'x', { x: [-0.75, 0.75], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_BR_lower: jointLimits('leg_BR_lower', 'x', { x: [-0.85, 0.02], y: [-0.14, 0.14], z: [-0.14, 0.14] }),
    leg_BR_hoof: jointLimits('leg_BR_hoof', 'x', { x: [-0.45, 0.45], y: [-0.12, 0.12], z: [-0.12, 0.12] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'ungulate',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower', 'leg_FL_hoof'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower', 'leg_FR_hoof'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower', 'leg_BL_hoof'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower', 'leg_BR_hoof'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'yoke_hitch', bone: 'torso', at: [0, 19 * vs, 13 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'muzzle', bone: 'head', at: [0, -6 * vs, 16 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyOxMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Swishing tufted ox tail chasing flies
  const tail = ['tail_0', 'tail_1', 'tail_2'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 2.2 - i * 0.55;
    if (a === 'sleep') {
      j.rotation.y += 0.08 * Math.sin(t * 0.5);
    } else {
      j.rotation.y += 0.30 * Math.sin(ph);
      j.rotation.x += 0.08 * Math.cos(ph * 0.8);
    }
  }

  // Graze brings broad pink-grey muzzle low toward meadow alfalfa with slow cud-chewing
  if (a === 'graze') {
    const chew = Math.sin(t * 3.2);
    if (n.neck) n.neck.rotation.x += 0.64 + 0.06 * Math.sin(t * 0.9);
    if (n.head) n.head.rotation.x += 0.32 - 0.04 * Math.sin(t * 0.9);
    if (n.jaw) {
      n.jaw.rotation.x += 0.08 + 0.08 * Math.abs(chew);
      n.jaw.rotation.y += 0.07 * chew;
    }
  } else if (a === 'attack_charge' || a === 'attack' || a === 'special') {
    const thrust = Math.sin(t * 4.6);
    if (n.neck) n.neck.rotation.x += 0.34 + 0.14 * thrust;
    if (n.head) n.head.rotation.x += 0.28 + 0.10 * thrust;
  } else if (a === 'roar') {
    if (n.neck) n.neck.rotation.x -= 0.18;
    if (n.jaw) n.jaw.rotation.x += 0.30 * Math.max(0, Math.sin(t * 3.8));
  } else if (a === 'sleep') {
    if (n.neck) n.neck.rotation.x += 0.38;
    if (n.head) n.head.rotation.x += 0.20;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const bodyProfile = makeBodyProfile();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const oxBodySkin = (x, y, z, v) => {
    if (v < -0.42 || (z >= 10 && v < -0.15)) return pal.coatDark(x, y, z);
    if (v > 0.60 && Math.abs(x) <= 3) return pal.coatDark(x, y, z);
    return ((x + y + z) & 3) === 0 ? pal.coatChestnut(x, y, z) : pal.coatRusset(x, y, z);
  };

  const oxHeadSkin = (x, y, z) => {
    // Broad soft pink-grey bovine muzzle
    if (z >= 40) return pal.muzzlePinkGrey(x, y, z);
    return ((x + y + z) & 3) === 0 ? pal.coatChestnut(x, y, z) : pal.coatRusset(x, y, z);
  };

  const jawHinge = [0, 41, 32];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: z => 42.4 - (z - 32) * 0.22,
    tip: 45,
    baleen: false,
    skin: oxHeadSkin,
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
      oral: { ...mouth.meta, back: 34, tip: 41 },
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyOxMotion,
    },
  );

  // sculptor() automatically registers virtual root at [0, 0, 0]
  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (heavy broad-rumped hindquarters)
  const pelvisPlug = loftSocketPlug(bodyProfile, -2, 1, 0.22, 2);
  part('pelvis', 'root', [0, 44, -16], [-16, 28, -30], [16, 60, pelvisPlug.to + 2], ({ loft }) => {
    loft(bodyProfile, -28, -2, oxBodySkin);
    pelvisPlug.draw(loft, pal.coatDark);
  });

  // 2. Torso (deep barrel, muscular shoulder hump, dewlap & weathered oak/iron plow yoke harness)
  const torsoBackPlug = loftSocketPlug(bodyProfile, -3, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(bodyProfile, 19, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 44, 0], [-22, 24, torsoBackPlug.from - 2], [22, 68, torsoFrontPlug.to + 2], ({ point, rod, loft }) => {
    loft(bodyProfile, -3, 19, oxBodySkin);
    torsoBackPlug.draw(loft, pal.coatDark);
    torsoFrontPlug.draw(loft, pal.coatDark);

    // Muscular lofted shoulder hump rising over withers
    rod([[0, 56, 6, 7.5], [0, 59, 12, 8.2], [0, 55, 17, 6.2]], pal.coatRusset);
    // Hanging ventral brisket dewlap fold
    rod([[0, 31, 10, 4.2], [0, 29, 18, 3.8]], pal.coatDark);

    // Weathered oak & forged iron shoulder plow yoke beam resting across shoulders
    box(point, -20, 59, 11, 20, 64, 16, pal.yokeOak);
    box(point, -20, 59, 11, 20, 60, 16, pal.yokeOakDark);
    // Forged iron yoke end-caps, shoulder pins & central hitch clevis ring
    for (const side of [-1, 1]) {
      box(point, side * 18, 58, 10, side * 21, 65, 17, pal.yokeIron);
      box(point, side * 12, 63, 12, side * 14, 66, 15, pal.yokeIron);
      // Heavy oiled leather draft traces looping down shoulders
      rod([[side * 15, 60, 13, 1.4], [side * 16, 44, 12, 1.4], [side * 15, 42, -2, 1.2]], pal.harnessLeather);
      box(point, side * 15, 41, -3, side * 17, 45, 0, pal.yokeIron);
    }
    // Central iron plow hitch ring on yoke
    box(point, -2, 57, 9, 2, 61, 11, pal.yokeIron);
  });

  // 3. Neck (thick draft ox neck, hanging dewlap & wooden yoke bow collar)
  const neckBackPlug = loftSocketPlug(bodyProfile, 19, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(bodyProfile, 29, 1, 0.16, 2);
  part('neck', 'torso', [0, 45, 19], [-14, 26, neckBackPlug.from - 2], [14, 59, neckFrontPlug.to + 2], ({ point, rod, loft }) => {
    loft(bodyProfile, 19, 29, oxBodySkin);
    neckBackPlug.draw(loft, pal.coatDark);
    neckFrontPlug.draw(loft, pal.coatDark);
    // Hanging bovine dewlap beneath throat
    rod([[0, 32, 19, 3.6], [0, 34, 27, 2.8]], pal.coatDark);
    // Curved weathered-oak ox-bow collar beneath neck
    for (const side of [-1, 1]) {
      rod([[side * 10, 55, 19, 1.5], [side * 10, 35, 20, 1.5], [0, 32, 21, 1.5]], pal.yokeOakDark);
    }
    box(point, -2, 30, 20, 2, 33, 22, pal.yokeIron);
  });

  // 4. Head (broad horned bovine skull, OralSculpt upper mouth, Option B Living Eyes, wide ivory curved horns)
  const headPlug = loftSocketPlug(headProfile, 29, -1, 0.20, 2);
  {
    const lo = [-21, 35, headPlug.from - 2];
    const hi = [21, 68, 47];
    const pivot = [0, 46, 29];
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const pivOff = pivot.map((v, i) => v - lo[i]);
    r.bone('head', 'neck', pivot, dims, pivOff, (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, col, mat) => {
        if (col != null) g.set(x - a, y - b, z - c, col, mat);
      };
      const rod = (nodes, color, steps = 40) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, rad]) => ({ x: x - a, y: y - b, z: z - c, r: rad })),
          { color: typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : color, stepsPerSeg: steps },
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null) point(x, y, z, col);
            }
          }
        }
      };
      const ops = { point, rod, loft };
      const isOralCol = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
      loft(headProfile, 29, 45, (x, y, z, v, u, depth) => {
        const c = mouth.upper(x, y, z, v, u, depth);
        if (c == null) return null;
        return isOralCol(c) ? oxHeadSkin(x, y, z) : c;
      });
      headPlug.draw(loft, pal.coatDark);
      mouth.dentition(ops, true);

      for (const side of [-1, 1]) {
        rod([
          [side * 5.0, 53.0, 30.0, 2.8],
          [side * 12.0, 54.0, 31.5, 2.4],
          [side * 18.0, 57.5, 33.5, 2.0],
          [side * 17.5, 63.0, 36.0, 1.5],
        ], pal.hornIvory);
        rod([[side * 17.5, 62.5, 35.8, 1.5], [side * 15.5, 66.5, 37.5, 0.9]], pal.hornTip);
        rod([[side * 6.5, 49.5, 29.5, 1.8], [side * 12.5, 48.5, 28.5, 1.2]], pal.coatRusset);

        // Option B Living Eyes at exact original coords (side*6..side*7, y=46..48, z=35..37)
        for (let y = 46; y <= 49; y += 1) {
          for (let z = 35; z <= 37; z += 1) {
            for (let dx = 6; dx <= 8; dx += 1) g.clear(side * dx - a, y - b, z - c);
          }
        }
        for (let y = 45; y <= 49; y += 1) {
          for (let z = 34; z <= 38; z += 1) g.set(side * 4 - a, y - b, z - c, 0x161210);
        }
        for (let y = 46; y <= 47; y += 1) {
          for (let z = 35; z <= 37; z += 1) {
            for (const dx of [5, 6]) {
              const col = dx === 6 && y === 47 && z === 37 ? 0xf6f0e4 : y === 46 && z === 36 ? 0x161210 : 0x3b2618;
              g.set(side * dx - a, y - b, z - c, col, 'eye_cornea');
            }
          }
        }
        for (let y = 48; y <= 49; y += 1) {
          for (let z = 35; z <= 37; z += 1) {
            for (const dx of [5, 6]) g.set(side * dx - a, y - b, z - c, 0x4b2917, 'eyelid_skin');
          }
        }
        for (let z = 35; z <= 37; z += 1) g.set(side * 7 - a, 50 - b, z - c, pal.coatDark(side * 7, 50, z));

        box(point, side * 2, 41, 45, side * 3, 42, 46, pal.muzzleNostril);
      }
      // Sealed interior throat bulkhead at z = 32..33 wrapped in bovine coat + interior-only vaulted palate
      for (let z = 32; z <= 33; z += 1) {
        for (let y = 39; y <= 43; y += 1) {
          for (let x = -2; x <= 2; x += 1) point(x, y, z, mouth.meta.throat);
          point(-3, y, z, pal.coatDark(-3, y, z));
          point(3, y, z, pal.coatDark(3, y, z));
        }
        for (let x = -2; x <= 2; x += 1) {
          point(x, 38, z, pal.coatDark(x, 38, z));
          point(x, 44, z, pal.coatRusset(x, 44, z));
        }
      }
      for (let z = 36; z <= 38; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          const ax = Math.abs(x);
          const roofY = ax === 0 ? 44 : ax === 1 ? 42 : 41;
          for (let y = b; y < roofY; y += 1) g.clear(x - a, y - b, z - c);
          if (ax === 0) {
            point(x, roofY, z, pal.oralPalateHex);
            point(x, roofY + 1, z, pal.coatRusset(x, roofY + 1, z));
          } else {
            for (let y = roofY; y <= 44; y += 1) point(x, y, z, pal.coatRusset(x, y, z));
          }
        }
      }
    });
  }

  // 5. Jaw (OralSculpt lower jaw + solid broad bovine chin for LOD1 robustness)
  part('jaw', 'head', jawHinge, [-7, 34, 32], [7, 44, 46], ops => {
    const { point, loft } = ops;
    const isOralCol = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
    const troughAt = (x) => (Math.abs(x) === 2 ? 39 : 37);
    const safePt = (x, y, z, col, mat) => {
      if (z >= 36 && z <= 38 && Math.abs(x) <= 2 && y > troughAt(x)) return;
      point(x, y, z, col, mat);
    };
    loft(headProfile, jawHinge[2], 45, (x, y, z, v, u, depth) => {
      if (z >= 36 && z <= 38 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? pal.muzzlePinkGrey(x, y, z) : c;
    });
    mouth.dentition({ ...ops, point: safePt }, false);
    // Solid lower chin (guarantees non-empty LOD1)
    box(safePt, -4, 36, 33, 4, 39, 43, pal.muzzlePinkGrey);
    for (let z = 36; z <= 38; z += 1) {
      for (let x = -2; x <= 2; x += 1) point(x, 36, z, pal.muzzlePinkGrey(x, 36, z));
      for (const sx of [-2, 2]) {
        for (let y = 37; y <= 39; y += 1) point(sx, y, z, pal.muzzlePinkGrey(sx, y, z));
      }
      for (const sx of [-1, 1]) point(sx, 37, z, pal.muzzlePinkGrey(sx, 37, z));
      point(0, 37, z, pal.oralTongueHex);
    }
  });

  // 6. Swishing Tufted 3-Segment Bovine Tail (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 44, -27], [-4, 32, -33], [4, 47, -25], ({ rod }) => {
    rod([[0, 44, -27, 2.0], [0, 42, -30, 1.7], [0, 34, -31, 1.5]], pal.coatRusset);
  });

  part('tail_1', 'tail_0', [0, 34, -31], [-4, 21, -34], [4, 36, -28], ({ rod }) => {
    rod([[0, 34, -31, 1.5], [0, 23, -31, 1.4]], pal.coatRusset);
  });

  part('tail_2', 'tail_1', [0, 23, -31], [-5, 12, -35], [5, 25, -27], ({ rod }) => {
    // Lush dark mahogany tufted bovine tail switch
    rod([[0, 23, -31, 1.5], [0, 18, -31, 2.6], [0, 14, -31, 1.6]], pal.coatDark);
  });

  // 7. Four Heavy 3-Segment Draft Bovine Legs (cloven hooves strictly flush at y = 0 on LOD0 & LOD1)
  // Using even hoof pivot Y = 6 and lo[1] = 0 ensures anchor[1] = 6 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legs = [
    { key: 'FL', parent: 'torso', hip: [-10, 35, 13], knee: [-10, 20, 14], ankle: [-10, 6, 13], footZ: 14 },
    { key: 'FR', parent: 'torso', hip: [10, 35, 13], knee: [10, 20, 14], ankle: [10, 6, 13], footZ: 14 },
    { key: 'BL', parent: 'pelvis', hip: [-10, 37, -18], knee: [-10, 20, -22], ankle: [-10, 6, -20], footZ: -19 },
    { key: 'BR', parent: 'pelvis', hip: [10, 37, -18], knee: [10, 20, -22], ankle: [10, 6, -20], footZ: -19 },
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
      ({ rod }) => {
        rod([[hx, hy, hz, 4.8], [kx, ky, kz, 3.4]], pal.coatRusset);
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [kx - 5, ay - 3, Math.min(kz, az) - 5],
      [kx + 5, ky + 4, Math.max(kz, az) + 5],
      ({ rod }) => {
        rod([[kx, ky, kz, 3.2], [ax, ay, az, 2.7]], pal.coatDark);
      },
    );

    part(
      `leg_${leg.key}_hoof`,
      `leg_${leg.key}_lower`,
      leg.ankle,
      [ax - 5, 0, Math.min(az, leg.footZ) - 5],
      [ax + 5, ay + 4, Math.max(az, leg.footZ) + 5],
      ({ point, rod }) => {
        rod([[ax, ay, az, 2.6], [ax, 3, leg.footZ, 3.0]], pal.coatDark);
        // Broad heavy cloven draft-ox hoof strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, ax - 3, 0, leg.footZ - 2, ax + 3, 3, leg.footZ + 2, pal.hoofDark);
        // Split front cloven toes separated by central cleft
        box(point, ax - 3, 0, leg.footZ + 2, ax - 1, 2, leg.footZ + 4, pal.hoofDark);
        box(point, ax + 1, 0, leg.footZ + 2, ax + 3, 2, leg.footZ + 4, pal.hoofDark);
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
  name: '温顺耕田牛',
  nameEn: 'Gentle Plow Draft Ox',
  category: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  sculptArchetype: 'plow_ox',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '体格敦实肩峰宽厚，喂足切碎紫花苜蓿与麦秆便可稳健拉犁翻整春播荒地，从不尥蹶子。',
  tags: Object.freeze(['fauna', 'livestock', 'c8_ranch', 'draft_ox', 'bovine']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionFit: Object.freeze(makeMotionFit()),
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
