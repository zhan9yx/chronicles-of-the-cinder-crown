import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, loftSocketPlug, createAnatomicalSculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "mustelid_otter",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0075,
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
        -0.03005,
        0,
        0.045
      ],
      "max": [
        -0.02255,
        0.015,
        0.0675
      ]
    },
    "center": [
      -0.0263,
      0.0075,
      0.05625
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0075,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#e7e5e4",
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
        0.02995,
        0,
        0.045
      ],
      "max": [
        0.03745,
        0.015,
        0.0675
      ]
    },
    "center": [
      0.0337,
      0.0075,
      0.05625
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0075,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#e7e5e4",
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


export const ASSET_ID = 'c8_rnch_snow_white_longtail_ferret';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0075;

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


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
    };
    const sweep = (pts, colFn, opts) => {
      const localPts = pts.map((p) => ({
        x: p.x - a,
        y: p.y - b,
        z: p.z - c,
        rx: p.rx ?? p.r ?? 1.5,
        ryTop: p.ryTop ?? p.r ?? 1.5,
        ryBot: p.ryBot ?? p.r ?? 1.5,
      }));
      sweepTransportTube(
        (lx, ly, lz, col) => point(Math.round(lx + a), Math.round(ly + b), Math.round(lz + c), col),
        localPts,
        (lx, ly, lz) => (typeof colFn === 'function' ? colFn(lx + a, ly + b, lz + c) : colFn),
        opts ?? { stepsPerSeg: 24 },
      );
    };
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
    draw({ point, clear, sweep, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.72, 0.16, 0.22]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.03005, 0, 0.045], max: [-0.02255, 0.015, 0.0675] }, center: [-0.0263, 0.0075, 0.05625], facing: [-1, 0, 0], voxelSize: 0.0075, pupilShape: 'Round', irisHex: '#991b1b', eyelidHex: '#e7e5e4', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.02995, 0, 0.045], max: [0.03745, 0.015, 0.0675] }, center: [0.0337, 0.0075, 0.05625], facing: [1, 0, 0], voxelSize: 0.0075, pupilShape: 'Round', irisHex: '#991b1b', eyelidHex: '#e7e5e4', nocturnal: true },
]);

const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'plantigrade',
  intelligenceTier: 'Medium',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['doze', 'sleep', 'groom_face', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.95,
  breathHz: 0.54,
  breath: 0.015,
  sway: 0.072,
  lateral: 0.036,
  counter: 0.058,
  tailLag: 0.68,
  curiosity: 0.26,
  windup: 0.22,
  strike: 0.14,
  recovery: 0.40,
});

function makePalette() {
  return {
    snowWhite: paint('fur', 0xf7f5ee),
    pearlCream: paint('fur', 0xe6dfd0),
    tailTipSoft: paint('fur', 0x463f3c),
    rosyNose: paint('glaze', 0xe89296),
    rosyEar: paint('ashlar', 0xe4a1a5),
    rubyEye: paint('glaze', 0x4e141e),
    eyePupil: paint('glaze', 0x160a0e),
    crimsonRibbon: paint('silk', 0xc62638),
    ribbonShadow: paint('silk', 0x911928),
    brassBell: paint('metal', 0xe4b952),
    pawPink: paint('ashlar', 0xdfa6ac),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0xa24d5e,
    oralTongueHex: 0xe68494,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Lithe, supple elongated mustelid spine with graceful arch and slender waist
  return axialProfile([
    [-28, 13.5, 4.4, 4.4],
    [-19, 15.8, 6.4, 6.2],
    [-6, 15.4, 5.6, 5.4],
    [8, 15.6, 6.2, 6.0],
    [20, 17.0, 5.4, 5.4],
    [28, 21.4, 4.8, 4.8],
    [34, 24.6, 5.0, 4.8],
    [39, 24.2, 5.2, 4.8],
    [43, 22.8, 3.8, 3.8],
    [46, 22.0, 2.8, 2.8],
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
    pelvis: jointLimits('pelvis', 'x', { x: [-0.38, 0.40], y: [-0.36, 0.36], z: [-0.24, 0.24] }),
    torso: jointLimits('torso', 'x', { x: [-0.42, 0.44], y: [-0.42, 0.42], z: [-0.26, 0.26] }),
    neck: jointLimits('neck', 'x', { x: [-0.58, 0.98], y: [-0.62, 0.62], z: [-0.32, 0.32] }),
    head: jointLimits('head', 'x', { x: [-0.52, 0.74], y: [-0.62, 0.62], z: [-0.30, 0.30] }),
    jaw: jointLimits('jaw', 'x', { x: [-0.06, 0.50], y: [-0.10, 0.10], z: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', 'x', { x: [-0.68, 0.78], y: [-0.72, 0.72], z: [-0.38, 0.38] }),
    tail_1: jointLimits('tail_1', 'x', { x: [-0.68, 0.68], y: [-0.72, 0.72], z: [-0.38, 0.38] }),
    tail_2: jointLimits('tail_2', 'x', { x: [-0.68, 0.68], y: [-0.72, 0.72], z: [-0.38, 0.38] }),
    tail_3: jointLimits('tail_3', 'x', { x: [-0.68, 0.68], y: [-0.72, 0.72], z: [-0.38, 0.38] }),
    leg_FL_upper: jointLimits('leg_FL_upper', 'x', { x: [-0.85, 0.85], y: [-0.24, 0.24], z: [-0.24, 0.24] }),
    leg_FL_lower: jointLimits('leg_FL_lower', 'x', { x: [-0.35, 0.95], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_FR_upper: jointLimits('leg_FR_upper', 'x', { x: [-0.85, 0.85], y: [-0.24, 0.24], z: [-0.24, 0.24] }),
    leg_FR_lower: jointLimits('leg_FR_lower', 'x', { x: [-0.35, 0.95], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_BL_upper: jointLimits('leg_BL_upper', 'x', { x: [-0.85, 0.85], y: [-0.24, 0.24], z: [-0.24, 0.24] }),
    leg_BL_lower: jointLimits('leg_BL_lower', 'x', { x: [-0.85, 0.45], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_BR_upper: jointLimits('leg_BR_upper', 'x', { x: [-0.85, 0.85], y: [-0.24, 0.24], z: [-0.24, 0.24] }),
    leg_BR_lower: jointLimits('leg_BR_lower', 'x', { x: [-0.85, 0.45], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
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
      { id: 'pet_head_pat', bone: 'head', at: [0, 5 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout_tip', bone: 'head', at: [0, -2 * vs, 12 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyFerretMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Long sinuous 4-segment sweeping tail wave
  const tail = ['tail_0', 'tail_1', 'tail_2', 'tail_3'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 3.6 - i * 0.65;
    if (a === 'sleep') {
      j.rotation.y += 0.34;
      j.rotation.x -= 0.08;
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.x += 0.20 * Math.sin(ph * 1.45);
      j.rotation.y += 0.16 * Math.cos(ph);
    } else if (a === 'prowl') {
      j.rotation.y += 0.12 * Math.sin(ph * 0.7);
      j.rotation.x -= 0.06;
    } else {
      j.rotation.x += 0.09 * Math.sin(ph);
      j.rotation.y += 0.24 * Math.cos(ph * 0.85);
    }
  }

  // Graze lowers rosy snout close to ground with curious sniffing bob & gentle nibble
  if (a === 'graze') {
    const sniff = Math.sin(t * 5.0);
    if (n.torso) n.torso.rotation.x += 0.14;
    if (n.neck) n.neck.rotation.x += 0.66 + 0.08 * sniff;
    if (n.head) n.head.rotation.x += 0.36 - 0.05 * sniff;
    if (n.jaw) n.jaw.rotation.x += 0.10 + 0.08 * Math.abs(sniff);
  } else if (a === 'prowl') {
    // Low barn-floor slink while hunting field mice
    if (n.torso) n.torso.rotation.x += 0.08;
    if (n.neck) n.neck.rotation.x += 0.22;
    if (n.head) n.head.rotation.x -= 0.18;
  } else if (a === 'special' || a === 'roar') {
    // Playful ferret periscope-peek / curious twist
    if (n.torso) n.torso.rotation.x -= 0.16;
    if (n.neck) {
      n.neck.rotation.x -= 0.28;
      n.neck.rotation.y += 0.30 * Math.sin(t * 3.0);
    }
    if (n.head) n.head.rotation.y += 0.24 * Math.sin(t * 3.0);
  } else if (a === 'attack_bite' || a === 'attack') {
    const nip = Math.max(0, Math.sin(t * 7.4));
    if (n.jaw) n.jaw.rotation.x += 0.38 * nip;
  } else if (a === 'sleep') {
    if (n.neck) {
      n.neck.rotation.x += 0.42;
      n.neck.rotation.y += 0.26;
    }
    if (n.head) n.head.rotation.x += 0.24;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Snow-white coat with warm pearl-cream dorsal sheen and soft cream underside
  const ferretSkin = (x, y, z, v) => {
    if (v > 0.55 || v < -0.45) return pal.pearlCream(x, y, z);
    return pal.snowWhite(x, y, z);
  };

  const jawHinge = [0, 21, 35];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 22.8 - (z - 35) * 0.06,
    tip: 46,
    baleen: false,
    skin: ferretSkin,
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
      solve: applyFerretMotion,
    },
  );

  // createAnatomicalSculptor() automatically registers virtual root at [0, 0, 0]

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
const _w14ResolveMat_LUT = [
  [247, 245, 238, 'fur', null],
  [230, 223, 208, 'fur', null],
  [70, 63, 60, 'fur', null],
  [232, 146, 150, 'skin_living', null],
  [228, 161, 165, 'skin_living', null],
  [223, 166, 172, 'skin_living', null],
  [46, 36, 32, 'skin_living', null],
  [162, 77, 94, 'skin_living', null],
  [230, 132, 148, 'skin_living', null],
  [198, 38, 56, 'silk', null],
  [145, 25, 40, 'silk', null],
  [228, 185, 82, 'brass', null],
];
function _w14ResolveMat(bn, r, g, b, fallback) {
  let bestD = 1e9, bestM = fallback;
  for (let i = 0; i < _w14ResolveMat_LUT.length; i++) {
    const e = _w14ResolveMat_LUT[i];
    if (e[4] && !e[4].test(bn)) continue;
    const dr = r - e[0], dg = g - e[1], db = b - e[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; bestM = e[3]; if (d === 0) break; }
  }
  return bestM;
}
  r.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w14OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'fur';
    return _w14OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = _w14ResolveMat(name, r, gr, b, primaryMat);
        if (nextKey !== curKey) {
          cells[i] = ((_w14EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = createAnatomicalSculptor({ bone: r.bone });

  // 1. Pelvis (rounded supple hindquarters)
  const pelvisPlug = loftSocketPlug(profile, -4, 1, 0.22, 2);
  part('pelvis', 'root', [0, 14, -17], [-9, 8, -30], [9, 24, pelvisPlug.to + 2], ({ loft, sweep }) => {
    loft(profile, -28, -4, ferretSkin);
    pelvisPlug.draw(loft, pal.pearlCream);
  });

  // 2. Torso (slender flexible elongated back)
  const torsoBackPlug = loftSocketPlug(profile, -5, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 20, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 15, -4], [-9, 8, torsoBackPlug.from - 2], [9, 25, torsoFrontPlug.to + 2], ({ loft, sweep }) => {
    loft(profile, -5, 20, ferretSkin);
    // W16B anatomical detail: sleek continuous muscled dorsal contour
    sweep(
      [
        { x: 0, y: 18.8, z: -4.5, rx: 3.4, ryTop: 2.2, ryBot: 1.8 },
        { x: 0, y: 20.6, z: 3.5, rx: 4.8, ryTop: 2.8, ryBot: 2.2 },
        { x: 0, y: 20.2, z: 11.5, rx: 4.6, ryTop: 2.6, ryBot: 2.0 },
        { x: 0, y: 18.6, z: 18.5, rx: 3.0, ryTop: 2.0, ryBot: 1.6 },
      ],
      (x, y, zz) => ferretSkin(x, y, zz),
    );
    torsoBackPlug.draw(loft, pal.pearlCream);
    torsoFrontPlug.draw(loft, pal.pearlCream);
  });

  // 3. Neck (graceful agile ferret neck + tiny crimson ribbon collar & brass bell)
  const neckBackPlug = loftSocketPlug(profile, 20, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 34, 1, 0.22, 2);
  part('neck', 'torso', [0, 18, 22], [-8, 12, neckBackPlug.from - 2], [8, 30, neckFrontPlug.to + 2], ({ point, sweep, loft }) => {
    loft(profile, 20, 34, ferretSkin);
    neckBackPlug.draw(loft, pal.pearlCream);
    neckFrontPlug.draw(loft, pal.pearlCream);
    // Tiny crimson ribbon collar wrapped snugly around neck
    for (let x = -5; x <= 5; x++) {
      for (let y = 16; y <= 25; y++) {
        const dx = x / 5.2;
        const dy = (y - 20.5) / 4.8;
        const d = dx * dx + dy * dy;
        if (d >= 0.74 && d <= 1.24) {
          const zBand = Math.round(25.5 + (y - 20.5) * 0.35);
          point(x, y, zBand, pal.crimsonRibbon(x, y, zBand));
          point(x, y, zBand + 1, pal.ribbonShadow(x, y, zBand + 1));
        }
      }
    }
    // Ribbon bow tails fluttering behind nape
    sweep([{ x: 0, y: 25, z: 27, rx: 1.4, ryTop: 1.4, ryBot: 1.4 }, { x: -3, y: 24, z: 24, rx: 1.1, ryTop: 1.1, ryBot: 1.1 }, { x: -4, y: 22, z: 21, rx: 0.9, ryTop: 0.9, ryBot: 0.9 }], pal.crimsonRibbon);
    sweep([{ x: 0, y: 25, z: 27, rx: 1.4, ryTop: 1.4, ryBot: 1.4 }, { x: 3, y: 24, z: 24, rx: 1.1, ryTop: 1.1, ryBot: 1.1 }, { x: 4, y: 22, z: 21, rx: 0.9, ryTop: 0.9, ryBot: 0.9 }], pal.crimsonRibbon);
    // Tiny warm brass bell hanging at throat
    box(point, -1, 15, 25, 1, 17, 27, pal.brassBell);
  });

  // 4. Head (pointed snow-white ferret cranium, rounded rosy-lined ears, ruby-amber eyes, rosy nose)
  const headPlug = loftSocketPlug(profile, 34, -1, 0.22, 2);
  sculptMatBone(r, 'head', 'neck', [0, 24, 34], [-9, 17, headPlug.from - 2], [9, 34, 49], ({ point, clear, sweep, loft }) => {
    headPlug.draw(loft, pal.pearlCream);
    loft(profile, 34, 46, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === pal.oralPalateHex || col === pal.oralGumHex) {
        return ferretSkin(x, y, z, v);
      }
      return col;
    });
    // Interior-only vaulted palate roof (z = 42..43) & sealed throat bulkhead (z = 35..36)
    for (let z = 42; z <= 43; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 24 : 22;
        for (let y = 17; y < yRoof; y++) clear(x, y, z);
        if (ax === 2) {
          for (let y = 22; y <= 24; y++) point(x, y, z, pal.snowWhite(x, y, z));
        } else {
          point(x, 24, z, ax === 0 ? pal.oralPalateHex : pal.snowWhite(x, 24, z));
          point(x, 25, z, pal.snowWhite(x, 25, z));
        }
      }
    }
    for (let z = 35; z <= 36; z++) {
      for (let x = -2; x <= 2; x++) point(x, 18, z, pal.pearlCream(x, 18, z));
      for (let y = 19; y <= 23; y++) {
        for (const sx of [-3, 3]) point(sx, y, z, pal.snowWhite(sx, y, z));
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
      }
    }
    // Rounded mustelid ears with warm rosy inner hollows
    for (const s of [-1, 1]) {
      sweep([{ x: s * 3.8, y: 27.2, z: 35.5, rx: 2.2, ryTop: 2.2, ryBot: 2.2 }, { x: s * 5.6, y: 30.2, z: 35.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 }, { x: s * 6.0, y: 31.6, z: 34.8, rx: 1.4, ryTop: 1.4, ryBot: 1.4 }], pal.snowWhite);
      box(point, s * 4, 28, 36, s * 5, 30, 36, pal.rosyEar);
      // Option B micro-recessed ruby-amber ferret eyes + snow eyelid shutter
      for (let ey = 24; ey <= 27; ey++) {
        for (let ez = 39; ez <= 42; ez++) {
          clear(s * 4, ey, ez);
          clear(s * 3, ey, ez);
        }
      }
      for (let ey = 24; ey <= 25; ey++) {
        for (let ez = 39; ez <= 42; ez++) {
          point(s * 2, ey, ez, 0x0f172a);
          const isPupil = ey === 25 && ez === 41;
          const isGlint = ey === 25 && ez === 40;
          const col = isGlint ? 0xffffff : isPupil ? pal.eyePupil(s * 4, ey, ez) : pal.rubyEye(s * 4, ey, ez);
          point(s * 3, ey, ez, col, 'eye_cornea');
          point(s * 4, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 39; ez <= 42; ez++) {
        point(s * 3, 26, ez, 0xe7e5e4, 'eyelid_skin');
        point(s * 4, 26, ez, 0xe7e5e4, 'eyelid_skin');
        point(s * 3, 27, ez, 0xe7e5e4, 'eyelid_skin');
        point(s * 4, 27, ez, 0xe7e5e4, 'eyelid_skin');
      }
      // Soft cheek fur tufts
      sweep([{ x: s * 4.2, y: 22.8, z: 37.5, rx: 1.6, ryTop: 1.6, ryBot: 1.6 }, { x: s * 5.0, y: 22.0, z: 38.5, rx: 1.3, ryTop: 1.3, ryBot: 1.3 }], pal.pearlCream);
    }
    // Rosy ferret nose button
    box(point, -1, 22, 46, 1, 23, 47, pal.rosyNose);
  });

  // 5. Articulated Jaw (OralSculpt lower jaw + sleek tapered chin)
  part('jaw', 'head', jawHinge, [-5, 16, 33], [5, 24, 47], ({ point, loft }) => {
    loft(profile, 35, 46, (x, y, z, v, u, depth) => {
      if (z >= 42 && z <= 43 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 22 : 20;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === pal.oralTongueHex || col === pal.oralGumHex) {
        return ferretSkin(x, y, z, v);
      }
      return col;
    });
    for (let z = 36; z <= 41; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 19; y <= 21; y++) point(x, y, z, pal.snowWhite(x, y, z));
      }
    }
    for (let z = 42; z <= 43; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 20; y <= 22; y++) point(x, y, z, pal.snowWhite(x, y, z));
        } else {
          point(x, 19, z, pal.snowWhite(x, 19, z));
          point(x, 20, z, ax === 0 ? pal.oralTongueHex : pal.snowWhite(x, 20, z));
        }
      }
    }
    for (let z = 44; z <= 45; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 20, z, pal.snowWhite(x, 20, z));
        point(x, 21, z, pal.snowWhite(x, 21, z));
      }
    }
  });

  // 6. Long Sinuous 4-Segment Sweeping Tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  part('tail_0', 'pelvis', [0, 14, -27], [-5, 8, -40], [5, 20, -24], ({ sweep }) => {
    sweep([{ x: 0, y: 14.0, z: -26, rx: 3.6, ryTop: 3.6, ryBot: 3.6 }, { x: 0, y: 12.2, z: -32, rx: 3.3, ryTop: 3.3, ryBot: 3.3 }, { x: 0, y: 10.6, z: -38, rx: 3.0, ryTop: 3.0, ryBot: 3.0 }], pal.snowWhite);
  });
  part('tail_1', 'tail_0', [0, 10, -38], [-5, 5, -51], [5, 16, -35], ({ sweep }) => {
    sweep([{ x: 0, y: 10.6, z: -37, rx: 3.0, ryTop: 3.0, ryBot: 3.0 }, { x: 0, y: 9.6, z: -43, rx: 2.8, ryTop: 2.8, ryBot: 2.8 }, { x: 0, y: 9.4, z: -49, rx: 2.6, ryTop: 2.6, ryBot: 2.6 }], pal.snowWhite);
  });
  part('tail_2', 'tail_1', [0, 9, -49], [-5, 5, -62], [5, 16, -46], ({ sweep }) => {
    sweep([{ x: 0, y: 9.4, z: -48, rx: 2.6, ryTop: 2.6, ryBot: 2.6 }, { x: 0, y: 10.0, z: -54, rx: 2.4, ryTop: 2.4, ryBot: 2.4 }, { x: 0, y: 11.4, z: -60, rx: 2.2, ryTop: 2.2, ryBot: 2.2 }], pal.pearlCream);
  });
  part('tail_3', 'tail_2', [0, 11, -60], [-4, 7, -72], [4, 19, -57], ({ sweep }) => {
    sweep([{ x: 0, y: 11.4, z: -59, rx: 2.2, ryTop: 2.2, ryBot: 2.2 }, { x: 0, y: 13.0, z: -64, rx: 1.9, ryTop: 1.9, ryBot: 1.9 }], pal.pearlCream);
    sweep([{ x: 0, y: 13.0, z: -64, rx: 1.8, ryTop: 1.8, ryBot: 1.8 }, { x: 0, y: 14.8, z: -69, rx: 1.4, ryTop: 1.4, ryBot: 1.4 }], pal.tailTipSoft);
  });

  // 7. Short Nimble Legs (even-Y lower pivots at y = 6, lo[1] = 0, solid paws at y = 0..1)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    // Front leg
    part(`leg_F${side}_upper`, 'torso', [s * 5, 13, 14], [s * 5 - 4, 5, 10], [s * 5 + 4, 18, 19], ({ sweep }) => {
      sweep([{ x: s * 5.0, y: 15.0, z: 14.0, rx: 2.7, ryTop: 2.7, ryBot: 2.7 }, { x: s * 5.2, y: 10.5, z: 14.5, rx: 2.3, ryTop: 2.3, ryBot: 2.3 }, { x: s * 5.2, y: 6.0, z: 15.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 }], pal.snowWhite);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 5, 6, 15], [s * 5 - 4, 0, 11], [s * 5 + 4, 8, 21], ({ point, sweep }) => {
      sweep([{ x: s * 5.2, y: 6.4, z: 15.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 }, { x: s * 5.2, y: 2.5, z: 15.8, rx: 1.9, ryTop: 1.9, ryBot: 1.9 }], pal.snowWhite);
      // Grounded paw flush at y = 0..1 (4x4+ footprint so LOD1 stays at y = 0)
      box(point, s * 5 - 2, 0, 14, s * 5 + 2, 1, 19, pal.snowWhite);
      box(point, s * 5 - 1, 0, 15, s * 5 + 1, 0, 18, pal.pawPink);
    });

    // Hind leg
    part(`leg_B${side}_upper`, 'pelvis', [s * 5, 13, -15], [s * 5 - 4, 5, -20], [s * 5 + 4, 18, -10], ({ sweep }) => {
      sweep([{ x: s * 5.0, y: 15.0, z: -15.0, rx: 2.9, ryTop: 2.9, ryBot: 2.9 }, { x: s * 5.2, y: 10.2, z: -16.2, rx: 2.4, ryTop: 2.4, ryBot: 2.4 }, { x: s * 5.2, y: 6.0, z: -15.2, rx: 2.1, ryTop: 2.1, ryBot: 2.1 }], pal.snowWhite);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 5, 6, -15], [s * 5 - 4, 0, -19], [s * 5 + 4, 8, -9], ({ point, sweep }) => {
      sweep([{ x: s * 5.2, y: 6.4, z: -15.2, rx: 2.0, ryTop: 2.0, ryBot: 2.0 }, { x: s * 5.2, y: 2.5, z: -14.2, rx: 1.9, ryTop: 1.9, ryBot: 1.9 }], pal.snowWhite);
      // Grounded hind paw flush at y = 0..1
      box(point, s * 5 - 2, 0, -16, s * 5 + 2, 1, -11, pal.snowWhite);
      box(point, s * 5 - 1, 0, -15, s * 5 + 1, 0, -12, pal.pawPink);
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '雪白长尾貂',
  nameEn: 'Snow-White Longtail Ferret',
  lore: '身形柔韧修长，爱吃风干鸡胸肉条，钻进谷仓木缝即可驱散偷粮田鼠，闲时常绕着主人靴筒打转。',
  category: 'pet',
  baseClass: 'TameablePetArchetypeBase',
  sculptArchetype: 'snow_ferret',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  voxelSize: VOXEL_SIZE,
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
