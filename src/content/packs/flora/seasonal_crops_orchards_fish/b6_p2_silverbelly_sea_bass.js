/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_silverbelly_sea_bass.js
 * Session 5 Phase 2 - Wave P2F26 Seat neon03:
 * `c7_life_silverbelly_sea_bass` (packId: `pack_c7_seasonal_crops_orchards_fish`)
 * 银腹海鲈 / Silver-Belly Coastal Sea Bass.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Sleek athletic coastal predator sea bass lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across a metallic
 *   steel-blue-grey dorsal back dotted with crisp dark spots, luminous
 *   mirror-silver flanks and belly, and streamlined snout with a slightly
 *   upturned lower jaw.
 * - Multi-segment flexible aquatic spine chain
 *   (`spine_0 -> spine_1 -> spine_2 -> spine_3 -> tail_0 -> tail_1 -> tail_2`)
 *   paired with sharp spiny anterior dorsal fin (`fin_dorsal_front`), soft-ray
 *   posterior dorsal fin (`fin_dorsal_rear`), paired pectoral fins
 *   (`fin_pectoral_L`, `fin_pectoral_R`), paired pelvic fins
 *   (`fin_pelvic_L`, `fin_pelvic_R`), anal fin (`fin_anal`), and subtly forked
 *   broad caudal fin.
 * - Upturned predatory coastal mouth articulated via `oralSculpt` with hinged
 *   `jaw` (`oral: mouth.meta`) for surging strikes in tidal currents.
 * - Strictly grounded at `y = 0` (`groundOffsetY = 0`) with aquatic
 *   `motionFit` (`preset: 'gel'`, ventral contact + `muzzle` and
 *   `dorsal_crest` anchors).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#3f525c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2ca52",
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
        -0.0304,
        0.0152,
        0.0532
      ],
      "max": [
        -0.0228,
        0.0304,
        0.0684
      ]
    },
    "center": [
      -0.0266,
      0.0228,
      0.0608
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0076,
    "pupilShape": "Round",
    "irisHex": "#dce4ea",
    "eyelidHex": "#3e5568",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#dce4ea",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0304,
        0.0152,
        0.0532
      ],
      "max": [
        0.038,
        0.0304,
        0.0684
      ]
    },
    "center": [
      0.0342,
      0.0228,
      0.0608
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0076,
    "pupilShape": "Round",
    "irisHex": "#dce4ea",
    "eyelidHex": "#3e5568",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#dce4ea",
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


export const ASSET_ID = 'c7_life_silverbelly_sea_bass';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
const VOXEL_SIZE = 0.0076; // 7.6mm per voxel (~0.60m long, ~0.21m tall, ~0.24m pectoral span)

/* ============================================================================
 * 1. Coherent Metallic Steel-Grey & Luminous Silver Sea Bass Palettes
 * ========================================================================== */

const BACK_STEEL_DARK = paint('ashlar', 0x2e3e4d);
const BACK_STEEL_BLUE = paint('ashlar', 0x4b6275);
const SPOT_CHARCOAL = paint('ashlar', 0x1b232b);
const FLANK_SILVER = paint('ashlar', 0xcad6df);
const FLANK_BRIGHT = paint('ashlar', 0xe2ebf2);
const BELLY_PEARL = paint('ashlar', 0xf0f5f8);
const FIN_SLATE = paint('ashlar', 0x5c6e7c);
const FIN_SPINE_BRIGHT = paint('ashlar', 0x8ea1b0);
const FIN_EDGE_DARK = paint('ashlar', 0x2d3944);
const GILL_SEAM = paint('ashlar', 0x273542);
const JAW_SILVER = paint('ashlar', 0xb6c4cf);
const EYE_SILVER = 0xdce4ea;
const EYE_PUPIL = 0x101418;

const ORAL_GUM = 0xb87c82;
const ORAL_PALATE = 0xcc9298;
const ORAL_TONGUE = 0xdea6ac;

/* ============================================================================
 * 2. Coastal Pelagic Motion Profile, Ventral Contact Fit & Action Repertoire
 * ========================================================================== */


function partMat(bone, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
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
    draw({ point, clear, rod, loft });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.86, 0.89, 0.92]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.0304, 0.0152, 0.0532], max: [-0.0228, 0.0304, 0.0684] }, center: [-0.0266, 0.0228, 0.0608], facing: [-1, 0, 0], voxelSize: 0.0076, pupilShape: 'Round', irisHex: '#dce4ea', eyelidHex: '#3e5568', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.0304, 0.0152, 0.0532], max: [0.038, 0.0304, 0.0684] }, center: [0.0342, 0.0228, 0.0608], facing: [1, 0, 0], voxelSize: 0.0076, pupilShape: 'Round', irisHex: '#dce4ea', eyelidHex: '#3e5568', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Instinct',
  attackStyle: 'canid_lunge_bite',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'coil',
  strideHz: 1.92,
  sway: 0.055,
  lateral: 0.018,
  counter: 0.044,
  tailLag: 0.64,
  crestLag: 0.19,
  breathHz: 0.72,
  breath: 0.005,
  curiosity: 0.32,
  windup: 0.19,
  strike: 0.11,
  recovery: 0.25,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_bite',
  'attack_tail_sweep',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Ventral silver keel rests strictly at y = 0 (spine_0 pivot at y = 9 => -9 * 0.0076 = -0.0684m)
const KEEL_Y_M = Number((-9 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, KEEL_Y_M, 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((-0.4 * VOXEL_SIZE).toFixed(5)),
        Number((16 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'dorsal_crest',
      bone: 'fin_dorsal_front',
      at: Object.freeze([
        0,
        Number((7 * VOXEL_SIZE).toFixed(5)),
        0,
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Fusiform Coastal Sea Bass Axial Profile (Peduncle -> Upturned Jaw)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-30, 9.8, 1.5, 3.0],
  [-23, 10.0, 2.5, 4.4],
  [-15, 10.0, 3.9, 6.0],
  [-6, 9.8, 5.4, 7.6],
  [4, 9.6, 6.3, 8.8],
  [14, 9.7, 6.4, 8.8],
  [22, 9.9, 5.5, 7.4],
  [29, 9.8, 4.0, 5.2],
  [35, 9.8, 2.3, 3.0],
]);

// Streamlined coastal predator mouth angling slightly upward at the lower jaw tip
const MOUTH_LIP = (z) => 9.2 + Math.max(0, (z - 25) * 0.12);

function shadeSeaBassPlumage(x, y, z, v, u) {
  // Metallic silver jaw margin
  if (z >= 33) {
    return JAW_SILVER(x, y, z);
  }
  // Crisp curved gill operculum seam
  if (Math.abs(u) > 0.72 && Math.abs(z - 20 + Math.round((y - 10) * 0.22)) <= 0) {
    return GILL_SEAM(x, y, z);
  }
  // Luminous mirror-silver lower flanks and pearl-white belly
  if (v < -0.15) {
    if (v < -0.62) return BELLY_PEARL(x, y, z);
    return ((x + z) & 2) === 0 ? FLANK_BRIGHT(x, y, z) : FLANK_SILVER(x, y, z);
  }
  // Scattered dark speckled spots along the upper steel-blue flanks (classic coastal sea bass)
  const spotHash = Math.abs((z * 7 + y * 13 + x * 5) % 19);
  if (v >= 0.05 && v <= 0.65 && Math.abs(u) > 0.45 && spotHash === 0 && z > -20 && z < 19) {
    return SPOT_CHARCOAL(x, y, z);
  }
  // Metallic steel-blue-grey dorsal back
  if (v > 0.46) {
    return ((x + z) & 1) === 0 ? BACK_STEEL_DARK(x, y, z) : BACK_STEEL_BLUE(x, y, z);
  }
  return v > 0.15 ? BACK_STEEL_BLUE(x, y, z) : FLANK_SILVER(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Sharp Spiny/Soft Dual Dorsal Fins, Lateral Fins & Tail)
 * ========================================================================== */

function fillVerticalSeaBassFin(point, zStart, zEnd, yBaseFn, heightFn, spiny, thick) {
  const zMin = Math.min(zStart, zEnd);
  const zMax = Math.max(zStart, zEnd);
  const span = Math.max(1, zMax - zMin);
  for (let z = zMin; z <= zMax; z += 1) {
    const u = (z - zMin) / span;
    const yBase = Math.round(yBaseFn(u));
    const hRaw = heightFn(u);
    const dir = hRaw >= 0 ? 1 : -1;
    const steps = Math.max(1, Math.round(Math.abs(hRaw)));
    const isSpineCol = spiny && (Math.abs(z) % 2 === 0);

    for (let i = 0; i <= steps; i += 1) {
      // Sharp serrated dorsal spine tips on front dorsal fin
      if (spiny && !isSpineCol && i >= steps - 1 && steps > 2) continue;
      const py = yBase + dir * i;
      if (py < 0) continue;
      const isEdge = i === steps;
      const halfT = i <= 1 ? thick : 0;
      for (let dx = -halfT; dx <= halfT; dx += 1) {
        const col = isEdge
          ? FIN_EDGE_DARK(dx, py, z)
          : isSpineCol || (Math.abs(z) % 2 === 0)
            ? FIN_SPINE_BRIGHT(dx, py, z)
            : FIN_SLATE(dx, py, z);
        point(dx, py, z, col);
      }
    }
  }
}

function fillPairedSeaBassFin(point, sx, xBase, yBase, zBase, spanX, chordZ, droopY) {
  for (let ix = 0; ix <= spanX; ix += 1) {
    const u = ix / Math.max(1, spanX);
    const x = xBase + sx * ix;
    const localChord = Math.max(2, Math.round(chordZ * (1.0 - 0.45 * u * u)));
    const zLead = Math.round(zBase - u * 4.0);
    const yCenter = Math.max(0, Math.round(yBase - droopY * u));

    for (let iz = 0; iz < localChord; iz += 1) {
      const z = zLead - iz;
      const v = iz / Math.max(1, localChord - 1);
      const isEdge = u > 0.85 || v > 0.85;
      const isRay = iz % 2 === 0;
      const col = isEdge
        ? FIN_EDGE_DARK(x, yCenter, z)
        : isRay
          ? FIN_SPINE_BRIGHT(x, yCenter, z)
          : FIN_SLATE(x, yCenter, z);
      point(x, yCenter, z, col);
      if (u < 0.28 && iz < localChord - 1) {
        point(x, yCenter + 1, z, FIN_SLATE(x, yCenter + 1, z));
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Silver-Belly Sea Bass Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 9.1, 25],
    lip: MOUTH_LIP,
    tip: 35,
    skin: shadeSeaBassPlumage,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across all 7 flexible spine segments + head
  const s0ToHeadPlug = loftSocketPlug(BODY_PROFILE, 19, 1, 0.2, 2);
  const headToS0Plug = loftSocketPlug(BODY_PROFILE, 19, -1, 0.2, 2);
  const s0ToS1Plug = loftSocketPlug(BODY_PROFILE, 4, -1, 0.2, 2);
  const s1ToS0Plug = loftSocketPlug(BODY_PROFILE, 4, 1, 0.2, 2);
  const s1ToS2Plug = loftSocketPlug(BODY_PROFILE, -6, -1, 0.2, 2);
  const s2ToS1Plug = loftSocketPlug(BODY_PROFILE, -6, 1, 0.2, 2);
  const s2ToS3Plug = loftSocketPlug(BODY_PROFILE, -15, -1, 0.2, 2);
  const s3ToS2Plug = loftSocketPlug(BODY_PROFILE, -15, 1, 0.2, 2);
  const s3ToT0Plug = loftSocketPlug(BODY_PROFILE, -22, -1, 0.2, 2);
  const t0ToS3Plug = loftSocketPlug(BODY_PROFILE, -22, 1, 0.2, 2);
  const t0ToT1Plug = loftSocketPlug(BODY_PROFILE, -27, -1, 0.18, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 27, tip: 34 },
    solve(n, t, clip) {
      const isSurge = clip === 'run' || clip === 'attack' || clip === 'attack_bite' || clip === 'attack_tail_sweep' || clip === 'special';
      const isDive = clip === 'dive';
      const isSurface = clip === 'surface';
      const isBite = clip === 'attack' || clip === 'attack_bite';
      const freq = isSurge ? 8.8 : clip === 'swim' ? 5.2 : clip === 'sleep' ? 1.3 : 3.0;
      const amp = isSurge ? 0.27 : clip === 'swim' ? 0.18 : clip === 'sleep' ? 0.04 : 0.09;

      if (n.name === 'spine_0') {
        n.rotation.y += amp * 0.22 * Math.sin(t * freq);
        if (isDive) n.rotation.x += 0.35;
        else if (isSurface) n.rotation.x -= 0.34;
        else if (clip === 'bank') n.rotation.z += 0.32 * Math.sin(t * 2.5);
      } else if (n.name === 'spine_1') {
        n.rotation.y += amp * 0.44 * Math.sin(t * freq - 0.5);
      } else if (n.name === 'spine_2') {
        n.rotation.y += amp * 0.66 * Math.sin(t * freq - 1.0);
      } else if (n.name === 'spine_3') {
        n.rotation.y += amp * 0.85 * Math.sin(t * freq - 1.5);
      } else if (n.name === 'tail_0') {
        n.rotation.y += amp * 1.02 * Math.sin(t * freq - 2.0);
      } else if (n.name === 'tail_1') {
        n.rotation.y += amp * 1.2 * Math.sin(t * freq - 2.5);
      } else if (n.name === 'tail_2') {
        n.rotation.y += amp * 1.38 * Math.sin(t * freq - 3.0);
      } else if (n.name === 'fin_pectoral_L' || n.name === 'fin_pectoral_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.y += s * (0.24 * Math.sin(t * freq * 0.8 + (s > 0 ? 0.45 : 0)));
        n.rotation.z += s * (0.14 * Math.cos(t * freq * 0.8));
      } else if (n.name === 'fin_pelvic_L' || n.name === 'fin_pelvic_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * 0.14 * Math.sin(t * freq * 0.7 - 0.5);
      } else if (n.name === 'fin_dorsal_front') {
        n.rotation.x -= isSurge ? 0.2 : 0.04 * Math.sin(t * freq);
      } else if (n.name === 'fin_dorsal_rear') {
        n.rotation.z += 0.1 * Math.sin(t * freq - 0.9);
      } else if (n.name === 'jaw') {
        const snap = isBite
          ? 0.46 * (0.5 + 0.5 * Math.sin(t * 8.2))
          : 0.09 * (0.5 + 0.5 * Math.sin(t * 2.4));
        n.rotation.x += snap;
      }
    },
  });

  _w13WrapBones(
    builder,
    () => 'scale',
    (_n, _r, _g, _b, p) => p,
  );

  const add = sculptor(builder);

  // 1. Spine 0 (Sleek Metallic Thorax & Luminous Silver Keel strictly touching y = 0)
  add('spine_0', 'root', [0, 9, 12], [-8, 0, 1], [8, 20, 23], ({ point, loft }) => {
    loft(BODY_PROFILE, 4, 19, shadeSeaBassPlumage);
    s0ToHeadPlug.draw(loft, BACK_STEEL_BLUE);
    s0ToS1Plug.draw(loft, BACK_STEEL_BLUE);
    // Guarantee exact y = 0 keel contact across both LOD0 and LOD1
    for (let z = 6; z <= 15; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        point(x, 0, z, BELLY_PEARL(x, 0, z));
      }
    }
  });

  // 2. Head: Streamlined Coastal Predator Skull, Silver Eyes & Upper Snout
  partMat(builder.bone, 'head', 'spine_0', [0, 10, 19], [-7, 2, 16], [7, 19, 36], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 19, 35, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === ORAL_PALATE || c === ORAL_GUM) {
        return shadeSeaBassPlumage(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition({ point }, true);
    headToS0Plug.draw(loft, BACK_STEEL_BLUE);

    // Option B micro-recessed silvery coastal sea bass eyes
    for (const sx of [-1, 1]) {
      const ex = sx * 4;
      for (const y of [12, 13]) {
        for (const z of [26, 27]) {
          clear(sx * 5, y, z);
          clear(ex, y, z);
          point(sx * 3, y, z, EYE_PUPIL);
          const col = y === 12 && z === 27 ? EYE_PUPIL : y === 13 && z === 27 ? 0xfafcff : EYE_SILVER;
          point(ex, y, z, col, 'eye_cornea');
        }
      }
      for (const y of [14, 15]) {
        for (const z of [25, 26, 27]) {
          point(ex, y, z, 0x3e5568, 'eyelid_skin');
          point(sx * 3, y, z, 0x3e5568, 'eyelid_skin');
        }
      }
      // Subtle dark opercular spot near upper gill edge
      point(sx * 6, 11, 20, SPOT_CHARCOAL(sx * 6, 11, 20));
    }
    // Interior-only sealed throat bulkhead (z = 25) & enclosed vaulted upper palate (z = 29..31)
    for (let x = -2; x <= 2; x += 1) {
      for (let y = 7; y <= 11; y += 1) point(x, y, 25, mouth.meta.throat);
      point(x, 6, 25, BELLY_PEARL(x, 6, 25));
    }
    for (const s of [-1, 1]) {
      for (let y = 7; y <= 11; y += 1) point(s * 3, y, 25, shadeSeaBassPlumage(s * 3, y, 25, 0, s));
    }
    for (let z = 29; z <= 31; z += 1) {
      for (let y = 2; y < 12; y += 1) clear(0, y, z);
      point(0, 12, z, mouth.meta.palate);
      point(0, 13, z, BACK_STEEL_BLUE(0, 13, z));
      for (const s of [-1, 1]) {
        for (let y = 2; y < 10; y += 1) clear(s, y, z);
        for (let y = 10; y <= 12; y += 1) point(s, y, z, shadeSeaBassPlumage(s, y, z, 0.2, s * 0.3));
        for (let y = 2; y < 9; y += 1) clear(s * 2, y, z);
        for (let y = 9; y <= 12; y += 1) point(s * 2, y, z, shadeSeaBassPlumage(s * 2, y, z, 0.0, s * 0.5));
      }
    }
    point(0, 12, 32, BACK_STEEL_BLUE(0, 12, 32));
  });

  // 3. Jaw: Articulated Slightly Upturned Lower Mandible
  partMat(builder.bone, 'jaw', 'head', [0, 9.0, 25], [-4, 5, 26], [4, 12, 37], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 26, 35, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === ORAL_TONGUE || c === ORAL_GUM) return shadeSeaBassPlumage(x, y, z, v, u);
      return c;
    });
    mouth.dentition({ point }, false);
    // Signature subtly upturned lower sea bass chin tip at z = 36
    for (let dx = -1; dx <= 1; dx += 1) {
      point(dx, 10, 36, JAW_SILVER(dx, 10, 36));
      point(dx, 9, 36, BELLY_PEARL(dx, 9, 36));
    }
    for (let z = 29; z <= 31; z += 1) {
      for (let y = 9; y <= 12; y += 1) clear(0, y, z);
      point(0, 7, z, BELLY_PEARL(0, 7, z));
      point(0, 8, z, mouth.meta.tongue);
      for (const s of [-1, 1]) {
        for (let y = 9; y <= 12; y += 1) clear(s, y, z);
        point(s, 7, z, BELLY_PEARL(s, 7, z));
        point(s, 8, z, BELLY_PEARL(s, 8, z));
        for (let y = 11; y <= 12; y += 1) clear(s * 2, y, z);
        for (let y = 7; y <= 10; y += 1) point(s * 2, y, z, BELLY_PEARL(s * 2, y, z));
      }
    }
    point(0, 8, 32, BELLY_PEARL(0, 8, 32));
  });

  // 4. Spine 1 (Mid-Body Spotted Steel-Blue & Silver Flanks)
  add('spine_1', 'spine_0', [0, 10, 4], [-7, 1, -9], [7, 20, 7], ({ loft }) => {
    loft(BODY_PROFILE, -6, 4, shadeSeaBassPlumage);
    s1ToS0Plug.draw(loft, BACK_STEEL_BLUE);
    s1ToS2Plug.draw(loft, BACK_STEEL_BLUE);
  });

  // 5. Spine 2 (Posterior Athletic Taper)
  add('spine_2', 'spine_1', [0, 10, -6], [-6, 2, -18], [6, 19, -3], ({ loft }) => {
    loft(BODY_PROFILE, -15, -6, shadeSeaBassPlumage);
    s2ToS1Plug.draw(loft, BACK_STEEL_BLUE);
    s2ToS3Plug.draw(loft, BACK_STEEL_BLUE);
  });

  // 6. Spine 3 (Pre-Peduncle Muscular Drive Section)
  add('spine_3', 'spine_2', [0, 10, -15], [-5, 3, -25], [5, 17, -12], ({ loft }) => {
    loft(BODY_PROFILE, -22, -15, shadeSeaBassPlumage);
    s3ToS2Plug.draw(loft, BACK_STEEL_BLUE);
    s3ToT0Plug.draw(loft, BACK_STEEL_DARK);
  });

  // 7. Tail 0 (Slender Muscular Caudal Peduncle)
  add('tail_0', 'spine_3', [0, 10, -22], [-3, 4, -30], [3, 16, -19], ({ loft }) => {
    loft(BODY_PROFILE, -27, -22, shadeSeaBassPlumage);
    t0ToS3Plug.draw(loft, BACK_STEEL_DARK);
    t0ToT1Plug.draw(loft, BACK_STEEL_DARK);
  });

  // 8. Tail 1 (Caudal Fin Root)
  add('tail_1', 'tail_0', [0, 10, -27], [-3, 2, -36], [3, 18, -25], ({ point, loft }) => {
    loft(BODY_PROFILE, -30, -27, shadeSeaBassPlumage);
    for (let z = -35; z <= -29; z += 1) {
      const u = (-29 - z) / 4;
      const halfH = Math.round(3.2 + 4.8 * u);
      for (let dy = -halfH; dy <= halfH; dy += 1) {
        const py = 10 + dy;
        const col = Math.abs(dy) % 2 === 0 ? FIN_SPINE_BRIGHT(0, py, z) : FIN_SLATE(0, py, z);
        point(0, py, z, col);
        if (Math.abs(dy) <= 3 && z >= -34) {
          point(-1, py, z, FIN_SLATE(-1, py, z));
          point(1, py, z, FIN_SLATE(1, py, z));
        }
      }
    }
  });

  // 9. Tail 2 (Subtly Forked Broad Pelagic Caudal Fin)
  add('tail_2', 'tail_1', [0, 10, -33], [-2, 0, -44], [2, 21, -27], ({ point }) => {
    for (let z = -33; z <= -28; z += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) point(dx, 10 + dy, z, FIN_SLATE(dx, 10 + dy, z));
      }
    }
    for (let z = -43; z <= -32; z += 1) {
      const u = (-32 - z) / 11;
      const outerH = Math.round(7.8 + 3.2 * u);
      const forkH = u > 0.45 ? Math.round((u - 0.45) * 9.5) : 0;
      for (let dy = -outerH; dy <= outerH; dy += 1) {
        if (Math.abs(dy) < forkH) continue;
        const py = 10 + dy;
        if (py < 1 || py > 20) continue;
        const isEdge = z === -43 || Math.abs(dy) === outerH || Math.abs(dy) === forkH;
        const isRay = Math.abs(dy) % 2 === 0;
        const col = isEdge
          ? FIN_EDGE_DARK(0, py, z)
          : isRay
            ? FIN_SPINE_BRIGHT(0, py, z)
            : FIN_SLATE(0, py, z);
        point(0, py, z, col);
      }
    }
  });

  // 10a. Sharp Spiny Anterior Dorsal Fin (`fin_dorsal_front`)
  add('fin_dorsal_front', 'spine_0', [0, 18, 9], [-2, 16, 1], [2, 28, 16], ({ point }) => {
    fillVerticalSeaBassFin(
      point,
      2,
      15,
      () => 18.2,
      (u) => 3.5 + 5.5 * Math.sin(u * Math.PI * 0.88),
      true,
      1,
    );
  });

  // 10b. Soft-Ray Posterior Dorsal Fin (`fin_dorsal_rear`)
  add('fin_dorsal_rear', 'spine_2', [0, 17, -9], [-2, 15, -17], [2, 26, -1], ({ point }) => {
    fillVerticalSeaBassFin(
      point,
      -16,
      -2,
      (u) => 16.5 + 1.4 * u,
      (u) => 3.2 + 4.4 * Math.sin(u * Math.PI),
      false,
      1,
    );
  });

  // 11. Paired Pectoral Fins (`fin_pectoral_L`, `fin_pectoral_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xBase = sx * 5;
    add(
      `fin_pectoral_${sideName}`,
      'spine_0',
      [xBase, 5, 16],
      [Math.min(xBase, xBase + sx * 10) - 1, 1, 6],
      [Math.max(xBase, xBase + sx * 10) + 1, 9, 18],
      ({ point }) => {
        fillPairedSeaBassFin(point, sx, xBase, 5, 16, 9, 6, 2.6);
      },
    );
  }

  // 12. Paired Pelvic Fins (`fin_pelvic_L`, `fin_pelvic_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xBase = sx * 4;
    add(
      `fin_pelvic_${sideName}`,
      'spine_1',
      [xBase, 3, 5],
      [Math.min(xBase, xBase + sx * 6) - 1, 0, -4],
      [Math.max(xBase, xBase + sx * 6) + 1, 6, 7],
      ({ point }) => {
        fillPairedSeaBassFin(point, sx, xBase, 3, 5, 5, 5, 2.2);
      },
    );
  }

  // 13. Anal Fin (`fin_anal`)
  add('fin_anal', 'spine_3', [0, 4, -15], [-2, 1, -23], [2, 7, -11], ({ point }) => {
    fillVerticalSeaBassFin(
      point,
      -21,
      -12,
      () => 4.8,
      (u) => -(2.0 + 3.0 * Math.sin(u * Math.PI)),
      false,
      0,
    );
  });

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.24,
  height: 0.21,
  depth: 0.61,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'capsule',
    radius: 0.11,
    height: 0.6,
    offset: Object.freeze({ x: 0, y: 0.1, z: 0 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 45000,
  maxTriangles: 32000,
  maxDrawCalls: 22,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([0.46, 0.22, 0.5]),
  targetOffset: Object.freeze([0, 0.1, -0.02]),
  fov: 34,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'coastal_reef_pelagic',
  polityId: 'kingdom_greyharbor_south',
  sizeTier: 'small_fauna',
  bodySizeM: 0.41,
  rigCategory: 'serpentine_aquatic',
  habitatMedium: 'marine_pelagic',
  dietType: 'predator',
  sculptMode: 'fish_fusiform_trout',
});

function _w8aOrig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w8aOrig_createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    packId: PACK_ID,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    category: ASSET_ENTRY.category,
    subCategory: ASSET_ENTRY.subCategory,
    bounds: DEFAULT_BOUNDS,
    colliders: COLLIDERS,
    config,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '银腹海鲈',
  nameEn: 'Silver-Belly Coastal Sea Bass',
  lore: '洄游于河口礁石激流区的健硕海鲈，青灰背侧散落黑点而腹部银亮，涨潮时抢食沙蚕，香煎外皮焦脆肉白鲜嫩。',
  category: 'fauna',
  subCategory: 'marine_fish',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'flora',
    'aquatic',
    'fish',
    'sea_bass',
    'coastal_reef',
    'slow_life',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'canid_lunge_bite',
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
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

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v || ((v >>> 24) !== 1)) continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== primary) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
