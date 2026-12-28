import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.2,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.2, dorsalKeel: 0.08, ventralKeel: 0.06,
      flankFlat: 0.15, pearBias: 0.09, croupGroove: 0.04,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.18, 0.27, 15),
  });
}
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#544234",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#f0b848",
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
        -0.056,
        0,
        0.07
      ],
      "max": [
        -0.042,
        0.028,
        0.112
      ]
    },
    "center": [
      -0.049,
      0.014,
      0.091
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "Round",
    "irisHex": "#f0b848",
    "eyelidHex": "#22201e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0b848",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.056,
        0,
        0.07
      ],
      "max": [
        0.07,
        0.028,
        0.112
      ]
    },
    "center": [
      0.063,
      0.014,
      0.091
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "Round",
    "irisHex": "#f0b848",
    "eyelidHex": "#22201e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0b848",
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


export const ASSET_ID = 'c8_rnch_homestead_sheepdog';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.014;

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
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: true,
  moodTint: 0x4a2c16,
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.056, 0, 0.07], max: [-0.042, 0.028, 0.112] }, center: [-0.049, 0.014, 0.091], facing: [-1, 0, 0], voxelSize: 0.014, pupilShape: 'Round', irisHex: '#4a2c16', eyelidHex: '#22201e', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.056, 0, 0.07], max: [0.07, 0.028, 0.112] }, center: [0.063, 0.014, 0.091], facing: [1, 0, 0], voxelSize: 0.014, pupilShape: 'Round', irisHex: '#4a2c16', eyelidHex: '#22201e', nocturnal: true },
]);

const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['flock_circle', 'tail_wag', 'alert_bark']),
  idle: 'guard',
  strideHz: 1.85,
  breathHz: 0.44,
  breath: 0.015,
  sway: 0.056,
  lateral: 0.025,
  counter: 0.048,
  tailLag: 0.64,
  curiosity: 0.22,
  windup: 0.28,
  strike: 0.16,
  recovery: 0.44,
});

function makePalette() {
  return {
    coatBlack: paint('fur', 0x22201e),
    coatCharcoal: paint('fur', 0x33302d),
    coatSable: paint('fur', 0x8f5b34),
    coatWhite: paint('fur', 0xf2eee6),
    coatCream: paint('fur', 0xe2dcd0),
    collarRed: paint('silk', 0xb32424),
    tagBrass: paint('metal', 0xe2b23c),
    eyeWarm: paint('glaze', 0x4a2c16),
    noseWet: paint('glaze', 0x181616),
    pawPad: paint('ashlar', 0x262120),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0x7d3240,
    oralTongueHex: 0xd9687c,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-24, 30.0, 6.2, 6.4],
    [-15, 32.0, 8.8, 8.6],
    [-3, 30.8, 8.0, 8.2],
    [9, 32.0, 9.6, 9.6],
    [18, 34.5, 8.4, 8.6],
    [24, 40.5, 6.4, 6.6],
    [30, 44.5, 6.6, 6.2],
    [35, 43.2, 5.4, 5.2],
    [40, 41.2, 3.8, 4.0],
    [44, 40.5, 3.0, 3.0],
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
    pelvis: jointLimits('pelvis', 'x', { x: [-0.28, 0.30], y: [-0.28, 0.28], z: [-0.20, 0.20] }),
    torso: jointLimits('torso', 'x', { x: [-0.28, 0.30], y: [-0.30, 0.30], z: [-0.20, 0.20] }),
    neck: jointLimits('neck', 'x', { x: [-0.45, 0.95], y: [-0.55, 0.55], z: [-0.28, 0.28] }),
    head: jointLimits('head', 'x', { x: [-0.45, 0.72], y: [-0.55, 0.55], z: [-0.28, 0.28] }),
    jaw: jointLimits('jaw', 'x', { x: [-0.06, 0.56], y: [-0.10, 0.10], z: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', 'y', { x: [-0.55, 0.70], y: [-0.75, 0.75], z: [-0.35, 0.35] }),
    tail_1: jointLimits('tail_1', 'y', { x: [-0.55, 0.65], y: [-0.75, 0.75], z: [-0.35, 0.35] }),
    tail_2: jointLimits('tail_2', 'y', { x: [-0.55, 0.65], y: [-0.75, 0.75], z: [-0.35, 0.35] }),
    leg_FL_upper: jointLimits('leg_FL_upper', 'x', { x: [-0.90, 0.90], y: [-0.22, 0.22], z: [-0.22, 0.22] }),
    leg_FL_lower: jointLimits('leg_FL_lower', 'x', { x: [-0.02, 1.15], y: [-0.16, 0.16], z: [-0.16, 0.16] }),
    leg_FL_paw: jointLimits('leg_FL_paw', 'x', { x: [-0.55, 0.55], y: [-0.14, 0.14], z: [-0.14, 0.14] }),
    leg_FR_upper: jointLimits('leg_FR_upper', 'x', { x: [-0.90, 0.90], y: [-0.22, 0.22], z: [-0.22, 0.22] }),
    leg_FR_lower: jointLimits('leg_FR_lower', 'x', { x: [-0.02, 1.15], y: [-0.16, 0.16], z: [-0.16, 0.16] }),
    leg_FR_paw: jointLimits('leg_FR_paw', 'x', { x: [-0.55, 0.55], y: [-0.14, 0.14], z: [-0.14, 0.14] }),
    leg_BL_upper: jointLimits('leg_BL_upper', 'x', { x: [-0.90, 0.90], y: [-0.22, 0.22], z: [-0.22, 0.22] }),
    leg_BL_lower: jointLimits('leg_BL_lower', 'x', { x: [-1.00, 0.02], y: [-0.16, 0.16], z: [-0.16, 0.16] }),
    leg_BL_paw: jointLimits('leg_BL_paw', 'x', { x: [-0.55, 0.55], y: [-0.14, 0.14], z: [-0.14, 0.14] }),
    leg_BR_upper: jointLimits('leg_BR_upper', 'x', { x: [-0.90, 0.90], y: [-0.22, 0.22], z: [-0.22, 0.22] }),
    leg_BR_lower: jointLimits('leg_BR_lower', 'x', { x: [-1.00, 0.02], y: [-0.16, 0.16], z: [-0.16, 0.16] }),
    leg_BR_paw: jointLimits('leg_BR_paw', 'x', { x: [-0.55, 0.55], y: [-0.14, 0.14], z: [-0.14, 0.14] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'canid',
    bendSign: { FL: 1, FR: 1, BL: -1, BR: -1 },
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'collar_tag', bone: 'neck', at: [0, -5 * vs, 3 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'muzzle', bone: 'head', at: [0, -4 * vs, 14 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applySheepdogMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Loyal bushy wagging sheepdog tail
  const tail = ['tail_0', 'tail_1', 'tail_2'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 4.8 - i * 0.55;
    if (a === 'sleep') {
      j.rotation.y += 0.24;
      j.rotation.x -= 0.14;
    } else if (a === 'prowl') {
      j.rotation.x -= 0.10;
      j.rotation.y += 0.14 * Math.sin(ph * 0.6);
    } else {
      j.rotation.y += 0.36 * Math.sin(ph);
      j.rotation.x += 0.10 * Math.cos(ph * 0.7);
    }
  }

  if (a === 'prowl') {
    // Classic border-collie herding crouch
    if (n.neck) n.neck.rotation.x += 0.28;
    if (n.head) n.head.rotation.x -= 0.16;
  } else if (a === 'roar' || a === 'special' || a === 'attack_bite' || a === 'attack') {
    // Alert herding bark / bite snap
    const bark = Math.max(0, Math.sin(t * 6.4));
    if (n.neck) n.neck.rotation.x -= 0.14 * bark;
    if (n.jaw) n.jaw.rotation.x += 0.44 * bark;
  } else if (a === 'sleep') {
    if (n.neck) n.neck.rotation.x += 0.42;
    if (n.head) n.head.rotation.x += 0.22;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const dogBodySkin = (x, y, z, v, u) => {
    // Thick white chest ruff & belly
    if (v < -0.25 || (z >= 13 && v < 0.25)) return pal.coatWhite(x, y, z);
    // Warm sable-tan flank transition trim
    if (v >= -0.25 && v < 0.05 && Math.abs(u) > 0.45) return pal.coatSable(x, y, z);
    return ((x + y + z) & 3) === 0 ? pal.coatCharcoal(x, y, z) : pal.coatBlack(x, y, z);
  };

  const dogHeadSkin = (x, y, z, v, u) => {
    // Iconic white sheepdog forehead blaze & white muzzle collar
    if (Math.abs(x) <= 1 && z >= 32) return pal.coatWhite(x, y, z);
    if (z >= 38 && v < 0.35) return pal.coatWhite(x, y, z);
    // Warm sable cheeks & eyebrow spots
    if (z >= 33 && z <= 39 && Math.abs(u) > 0.45 && v < 0.15) return pal.coatSable(x, y, z);
    return pal.coatBlack(x, y, z);
  };

  const jawHinge = [0, 40, 32];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 41.4 - (z - 32) * 0.14,
    tip: 44,
    baleen: false,
    skin: dogHeadSkin,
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
      oral: { ...mouth.meta, back: 32, tip: 41 },
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applySheepdogMotion,
    },
  );

  // sculptor() automatically registers virtual root at [0, 0, 0]
  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (shaggy black-and-sable hindquarters with feathered breeches)
  const pelvisPlug = loftSocketPlug(profile, -1, 1, 0.22, 2);
  part('pelvis', 'root', [0, 31, -14], [-11, 20, -26], [11, 43, pelvisPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -24, -1, dogBodySkin);
    pelvisPlug.draw(loft, pal.coatCharcoal);
  });

  // 2. Torso (shaggy black saddle, sable trim & thick fluffy white chest ruff)
  const torsoBackPlug = loftSocketPlug(profile, -2, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 18, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 31, 2], [-12, 20, torsoBackPlug.from - 2], [12, 45, torsoFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -2, 18, dogBodySkin);
    torsoBackPlug.draw(loft, pal.coatCharcoal);
    torsoFrontPlug.draw(loft, pal.coatCharcoal);
    // Thick ruffled fluffy white sheepdog chest mane
    __w13aSweep(point, [[0, 32, 15, 7.2], [0, 30, 20, 6.4], [0, 27, 17, 5.2]], pal.coatWhite);
  });

  // 3. Neck (shaggy white-and-black ruff + red woven ranch collar with brass tag)
  const neckBackPlug = loftSocketPlug(profile, 18, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 30, 1, 0.20, 2);
  part('neck', 'torso', [0, 35, 18], [-9, 25, neckBackPlug.from - 2], [9, 51, neckFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, 18, 30, dogBodySkin);
    neckBackPlug.draw(loft, pal.coatCharcoal);
    neckFrontPlug.draw(loft, pal.coatCharcoal);
    // Contoured crimson woven ranch collar hugging the neck ellipse cleanly (no bulky brick!)
    for (let z = 22; z <= 24; z += 1) {
      const [cy, rx, ry] = profile(z);
      for (let a = 0; a < 36; a += 1) {
        const ang = (a / 36) * Math.PI * 2;
        const cx = Math.round(Math.cos(ang) * (rx + 0.6));
        const cyp = Math.round(cy + Math.sin(ang) * (ry + 0.6));
        point(cx, cyp, z, pal.collarRed(cx, cyp, z));
      }
    }
    // Gleaming compact brass ranch ID medallion hanging neatly below front throat
    box(point, -1, 32, 24, 1, 34, 26, pal.tagBrass);
  });

  // 4. Head (OralSculpt upper mouth, floppy dark ears, white blaze, Option B Living Eyes & glossy black nose)
  const headPlug = loftSocketPlug(profile, 30, -1, 0.20, 2);
  {
    const lo = [-10, 35, headPlug.from - 2];
    const hi = [10, 54, 46];
    const pivot = [0, 44, 30];
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const pivOff = pivot.map((v, i) => v - lo[i]);
    r.bone('head', 'neck', pivot, dims, pivOff, (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, col, mat) => {
        if (col != null) g.set(x - a, y - b, z - c, col, mat);
      };
      const __legacySweep = (nodes, color, steps = 40) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, rad]) => ({ x: x - a, y: y - b, z: z - c, r: rad })),
          { color: typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : color, stepsPerSeg: steps },
        );
      };
      const loft = (prof, start, end, shade) => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = prof(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null) point(x, y, z, col);
            }
          }
        }
      };
      const ops = { point, loft };
      __w13aLoft(point, profile, 30, 44, (x, y, z, ny, nx, depth) => {
        const c = mouth.upper(x, y, z, ny, nx, depth);
        if (c == null) return null;
        if ((Math.abs(x) >= 3 || z >= 40) && (c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex)) {
          return dogHeadSkin(x, y, z, ny, nx);
        }
        return c;
      });
      headPlug.draw(loft, pal.coatCharcoal);
      // Internal throat bulkhead (z=30..32) & vaulted palate roof strictly inside muzzle (z=34..38, zero exterior bleed)
      for (let z = 30; z <= 32; z += 1) {
        for (let x = -3; x <= 3; x += 1) {
          for (let y = 38; y <= 42; y += 1) {
            point(x, y, z, z === 32 ? mouth.meta.throat : pal.coatCharcoal);
          }
          point(x, 37, z, pal.coatWhite);
        }
        for (const sx of [-4, 4]) {
          for (let y = 37; y <= 41; y += 1) point(sx, y, z, pal.coatWhite);
        }
      }
      for (let z = 34; z <= 38; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          const ax = Math.abs(x);
          const roofY = 41 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = 37; y < roofY; y += 1) g.clear(x - a, y - b, z - c);
          point(x, roofY, z, pal.oralPalateHex);
        }
      }
      for (let z = 39; z <= 41; z += 1) {
        g.clear(0 - a, 40 - b, z - c);
      }
      mouth.dentition(ops, true);
      for (const side of [-1, 1]) {
        __w13aSweep(point, [
          [side * 4.5, 48.5, 31.0, 1.9],
          [side * 7.2, 51.0, 32.0, 1.8],
          [side * 8.4, 46.5, 33.5, 1.6],
          [side * 8.2, 43.0, 34.5, 1.2],
        ], pal.coatBlack);

        // Recessed flush Option-B Living Eyes (side*4, y=44..45, z=35..36) — zero lateral step-out!
        for (let y = 44; y <= 46; y += 1) {
          for (let z = 35; z <= 37; z += 1) {
            for (let dx = 5; dx <= 6; dx += 1) g.clear(side * dx - a, y - b, z - c);
          }
        }
        for (let y = 43; y <= 46; y += 1) {
          for (let z = 34; z <= 37; z += 1) g.set(side * 3 - a, y - b, z - c, 0x161210);
        }
        for (let y = 44; y <= 45; y += 1) {
          for (let z = 35; z <= 36; z += 1) {
            const col = y === 45 && z === 36 ? 0xf6f2ea : y === 44 && z === 36 ? 0x161210 : 0xa86424;
            g.set(side * 4 - a, y - b, z - c, col, 'eye_cornea');
          }
        }
        for (let z = 35; z <= 36; z += 1) {
          g.set(side * 4 - a, 46 - b, z - c, 0x22201e, 'eyelid_skin');
          g.set(side * 4 - a, 43 - b, z - c, 0x22201e, 'eyelid_skin');
        }
        // Subtle sable eyebrow pip flush above brow
        for (let z = 35; z <= 36; z += 1) g.set(side * 4 - a, 47 - b, z - c, pal.coatSable(side * 4, 47, z));
      }
      box(point, -1, 40, 44, 1, 42, 45, pal.noseWet);
    });
  }

  // 5. Jaw (OralSculpt lower jaw + solid white lower chin + recessed internal tongue trough)
  {
    const lo = [-6, 34, 31];
    const hi = [6, 43, 45];
    const [a, b, c] = lo;
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const pivOff = [jawHinge[0] - lo[0], jawHinge[1] - lo[1], jawHinge[2] - lo[2]];
    r.bone('jaw', 'head', jawHinge, dims, pivOff, (g) => {
      const point = (x, y, z, col) => {
        if (col != null) g.set(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c, col);
      };
      const loft = (prof, z0, z1, shade) => {
        for (let z = z0; z <= z1; z++) {
          const [cy, rx, ry] = prof(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null) point(x, y, z, col);
            }
          }
        }
      };
      __w13aLoft(point, profile, jawHinge[2], 44, (x, y, z, ny, nx, depth) => {
        const col = mouth.lower(x, y, z, ny, nx, depth);
        if (col == null) return null;
        if ((Math.abs(x) >= 3 || z >= 39) && (col === pal.oralGumHex || col === pal.oralPalateHex || col === pal.oralTongueHex)) {
          return pal.coatWhite;
        }
        return col;
      });
      // Solid white-furred lower chin (guarantees non-empty LOD1 & encloses tongue trough)
      box(point, -3, 36, 33, 3, 39, 42, pal.coatWhite);
      // Contoured internal tongue trough strictly inside jaw behind chin tip (z=34..38, x=-2..2)
      for (let z = 34; z <= 38; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          const ax = Math.abs(x);
          const floorY = 40 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = floorY + 1; y <= 43; y += 1) g.clear(x - a, y - b, z - c);
          point(x, floorY, z, ax <= 1 ? pal.oralTongueHex : pal.coatWhite);
          for (let y = 35; y < floorY; y += 1) point(x, y, z, pal.coatWhite);
        }
      }
      mouth.dentition({ point }, false);
    });
  }

  // 6. Bushy Wagging 3-Segment Sheepdog Tail (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 32, -23], [-5, 25, -34], [5, 36, -21], ({ point, rod }) => {
    __w13aSweep(point, [[0, 32, -23, 2.8], [0, 30, -32, 3.0]], pal.coatBlack);
  });

  part('tail_1', 'tail_0', [0, 30, -32], [-5, 24, -43], [5, 36, -30], ({ point, rod }) => {
    __w13aSweep(point, [[0, 30, -32, 3.0], [0, 31, -41, 3.1]], pal.coatSable);
  });

  part('tail_2', 'tail_1', [0, 31, -41], [-5, 27, -52], [5, 40, -39], ({ point, rod }) => {
    // Classic bright white-tipped shepherd brush tail
    __w13aSweep(point, [[0, 31, -41, 3.0], [0, 36, -49, 2.2]], pal.coatWhite);
  });

  // 7. Four Sturdy 3-Segment Canid Legs Tucked Deeply Inside Torso/Pelvis Sockets (no pop-out in walk/run!)
  const legs = [
    { key: 'FL', parent: 'torso', side: -1, hip: [-5, 28, 12], knee: [-5, 15, 12], ankle: [-5, 6, 13], footZ: 14 },
    { key: 'FR', parent: 'torso', side: 1, hip: [5, 28, 12], knee: [5, 15, 12], ankle: [5, 6, 13], footZ: 14 },
    { key: 'BL', parent: 'pelvis', side: -1, hip: [-5, 29, -15], knee: [-5, 15, -19], ankle: [-5, 6, -17], footZ: -16 },
    { key: 'BR', parent: 'pelvis', side: 1, hip: [5, 29, -15], knee: [5, 15, -19], ankle: [5, 6, -17], footZ: -16 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;
    const [ax, ay, az] = leg.ankle;
    const s = leg.side;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [hx - 5, ky - 4, Math.min(hz, kz) - 5],
      [hx + 5, hy + 6, Math.max(hz, kz) + 5],
      ({ point }) => {
        // Medial socket plug nested deeply inside torso/pelvis so upper leg never detaches during stride
        __w13aSweep(point, [[hx - s * 1.8, hy + 3.5, hz, 3.8], [hx, hy, hz, 3.4], [kx, ky, kz, 2.4]], pal.coatBlack);
        // Warm sable leg feathering
        __w13aSweep(point, [[hx, hy - 2.5, hz - 1.2, 2.2], [kx, ky, kz - 1.0, 1.8]], pal.coatSable);
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [kx - 4, ay - 3, Math.min(kz, az) - 4],
      [kx + 4, ky + 3, Math.max(kz, az) + 4],
      ({ point }) => {
        __w13aSweep(point, [[kx, ky, kz, 2.3], [ax, ay, az, 1.9]], pal.coatWhite);
      },
    );

    part(
      `leg_${leg.key}_paw`,
      `leg_${leg.key}_lower`,
      leg.ankle,
      [ax - 4, 0, Math.min(az, leg.footZ) - 4],
      [ax + 4, ay + 3, Math.max(az, leg.footZ) + 4],
      ({ point }) => {
        __w13aSweep(point, [[ax, ay, az, 1.9], [ax, 2.6, leg.footZ, 2.2]], pal.coatWhite);
        // Compact rounded padded sheepdog paw strictly flush at y = 0..1 (survives LOD1 step=2)
        box(point, ax - 2, 0, leg.footZ - 2, ax + 2, 2, leg.footZ + 2, pal.coatWhite);
        box(point, ax - 1, 0, leg.footZ - 1, ax + 1, 1, leg.footZ + 3, pal.coatWhite);
        box(point, ax - 2, 0, leg.footZ - 1, ax + 2, 0, leg.footZ + 2, pal.pawPad);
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
  name: '看家牧羊犬',
  nameEn: 'Homestead Herding Sheepdog',
  category: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  sculptArchetype: 'herding_sheepdog',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '每日喂一碗骨汤燕麦粥便精神抖擞，傍晚能将散落草坡的绵羊聚拢归栏，夜间巡守禽舍驱赶野鼬。',
  tags: Object.freeze(['fauna', 'pet', 'c8_ranch', 'sheepdog', 'canid']),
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
