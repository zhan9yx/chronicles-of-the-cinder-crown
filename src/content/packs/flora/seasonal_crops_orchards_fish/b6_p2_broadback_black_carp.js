/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_broadback_black_carp.js
 * Session 5 Phase 2 - Wave P2F24 Seat neon03:
 * `c7_life_broadback_black_carp` (packId: `pack_c7_seasonal_crops_orchards_fish`)
 * 宽背青鱼 / Broad-Backed Deep-Lake Black Carp.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Heavy deep-water bottom-dwelling black carp lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across a broad arched
 *   ink-teal back, reticulated diamond-mesh scales, thick pale-grey belly,
 *   and blunt powerful mollusk-crushing head.
 * - Multi-segment flexible aquatic spine chain
 *   (`spine_0 -> spine_1 -> spine_2 -> spine_3 -> tail_0 -> tail_1 -> tail_2`)
 *   paired with articulated dorsal fin (`fin_dorsal`), paired broad pectoral
 *   fins (`fin_pectoral_L`, `fin_pectoral_R`), paired pelvic fins
 *   (`fin_pelvic_L`, `fin_pelvic_R`), and anal fin (`fin_anal`).
 * - Blunt strong carp mouth articulated via `oralSculpt` with hinged `jaw`
 *   (`oral: mouth.meta`) for bottom feeding and snapping strikes.
 * - Strictly grounded at `y = 0` (`groundOffsetY = 0`) with aquatic
 *   `motionFit` (`preset: 'gel'`, single ventral contact + `muzzle` and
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
        -0.036,
        0.009,
        0.054
      ],
      "max": [
        -0.027,
        0.027,
        0.081
      ]
    },
    "center": [
      -0.0315,
      0.018,
      0.0675
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "Round",
    "irisHex": "#c8a446",
    "eyelidHex": "#26323a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#c8a446",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.036,
        0.009,
        0.054
      ],
      "max": [
        0.045,
        0.027,
        0.081
      ]
    },
    "center": [
      0.0405,
      0.018,
      0.0675
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "Round",
    "irisHex": "#c8a446",
    "eyelidHex": "#26323a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#c8a446",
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


export const ASSET_ID = 'c7_life_broadback_black_carp';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
const VOXEL_SIZE = 0.009; // 9mm per voxel (~0.68m long, ~0.28m tall, ~0.34m pectoral span)

/* ============================================================================
 * 1. Coherent Deep-Lake Black Carp Scale & Fin Palettes
 * ========================================================================== */

const BACK_INK = paint('ashlar', 0x1c2529);
const BACK_SLATE = paint('ashlar', 0x2b383d);
const FLANK_BRONZE_GREY = paint('ashlar', 0x455357);
const SCALE_RIM = paint('ashlar', 0x161d20);
const BELLY_ASH = paint('ashlar', 0xb6bec2);
const BELLY_PALE = paint('ashlar', 0xd5dce0);
const FIN_CHARCOAL = paint('ashlar', 0x22292d);
const FIN_RAY = paint('ashlar', 0x3b464b);
const FIN_EDGE = paint('ashlar', 0x181e21);
const GILL_CREASE = paint('ashlar', 0x141a1d);
const LIP_SLATE = paint('ashlar', 0x4f5a5e);
const EYE_RING = 0xc8a446;
const EYE_PUPIL = 0x101214;

const ORAL_GUM = 0x9c6e72;
const ORAL_PALATE = 0xb5868a;
const ORAL_TONGUE = 0xc8989c;

/* ============================================================================
 * 2. Aquatic Motion Profile, Ventral Contact Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.78, 0.64, 0.27]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 }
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.036, 0.009, 0.054], max: [-0.027, 0.027, 0.081] }, center: [-0.0315, 0.018, 0.0675], facing: [-1, 0, 0], voxelSize: 0.009, pupilShape: 'Round', irisHex: '#c8a446', eyelidHex: '#26323a', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.036, 0.009, 0.054], max: [0.045, 0.027, 0.081] }, center: [0.0405, 0.018, 0.0675], facing: [1, 0, 0], voxelSize: 0.009, pupilShape: 'Round', irisHex: '#c8a446', eyelidHex: '#26323a', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  strideHz: 1.38,
  sway: 0.062,
  lateral: 0.02,
  counter: 0.048,
  tailLag: 0.78,
  crestLag: 0.24,
  breathHz: 0.56,
  breath: 0.006,
  curiosity: 0.2,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.3,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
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

// Ventral belly keel sits strictly at y = 0 (spine_0 pivot at y = 10 => -10 * 0.009 = -0.09m)
const KEEL_Y_M = Number((-10 * VOXEL_SIZE).toFixed(5));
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
        Number((-1.0 * VOXEL_SIZE).toFixed(5)),
        Number((14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'dorsal_crest',
      bone: 'fin_dorsal',
      at: Object.freeze([
        0,
        Number((8 * VOXEL_SIZE).toFixed(5)),
        Number((-2 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Broad-Backed Black Carp Axial Profile (Tail Peduncle -> Blunt Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-30, 11.0, 1.8, 3.6],
  [-23, 11.2, 3.0, 5.2],
  [-15, 11.2, 4.8, 7.2],
  [-6, 11.0, 6.8, 9.0],
  [3, 10.6, 8.2, 10.2],
  [12, 10.6, 8.4, 10.2],
  [20, 10.8, 7.2, 8.6],
  [27, 10.6, 5.0, 6.2],
  [33, 10.2, 3.0, 3.6],
]);

const MOUTH_LIP = (z) => 9.8 - Math.max(0, (z - 26) * 0.14);

function shadeBlackCarpScale(x, y, z, v, u) {
  // Blunt thick grey-slate carp lips at snout tip
  if (z >= 31) {
    return LIP_SLATE(x, y, z);
  }
  // Curved gill operculum seam behind head (z ~ 18..20)
  if (Math.abs(u) > 0.72 && Math.abs(z - 19 + Math.round((y - 10) * 0.25)) <= 0) {
    return GILL_CREASE(x, y, z);
  }
  // Thick pale-grey to ash-white ventral belly
  if (v < -0.45) {
    return v < -0.7 ? BELLY_PALE(x, y, z) : BELLY_ASH(x, y, z);
  }
  // Broad ink-teal arched dorsal ridge
  if (v > 0.48) {
    return ((x + z) & 2) === 0 ? BACK_INK(x, y, z) : BACK_SLATE(x, y, z);
  }
  // Signature large reticulated diamond-mesh black carp scales along flanks
  const diagA = Math.abs((z + y) % 4);
  const diagB = Math.abs((z - y + 40) % 4);
  if (diagA === 0 || diagB === 0) {
    return SCALE_RIM(x, y, z);
  }
  return v > 0.08 ? BACK_SLATE(x, y, z) : FLANK_BRONZE_GREY(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Finned Webs, Ray Ridges & Forked Caudal Tail)
 * ========================================================================== */

function fillVerticalFin(point, zStart, zEnd, yBaseFn, heightFn, thick) {
  const zMin = Math.min(zStart, zEnd);
  const zMax = Math.max(zStart, zEnd);
  const span = Math.max(1, zMax - zMin);
  for (let z = zMin; z <= zMax; z += 1) {
    const u = (z - zMin) / span;
    const yBase = Math.round(yBaseFn(u));
    const h = Math.round(heightFn(u));
    const dir = h >= 0 ? 1 : -1;
    const steps = Math.abs(h);
    for (let i = 0; i <= steps; i += 1) {
      const py = yBase + dir * i;
      if (py < 0) continue;
      const isRay = (Math.abs(z) % 2 === 0) && i < steps;
      const isEdge = i === steps;
      const halfT = i <= 2 ? thick : 0;
      for (let dx = -halfT; dx <= halfT; dx += 1) {
        const col = isEdge
          ? FIN_EDGE(dx, py, z)
          : isRay
            ? FIN_RAY(dx, py, z)
            : FIN_CHARCOAL(dx, py, z);
        point(dx, py, z, col);
      }
    }
  }
}

function fillPairedLateralFin(point, sx, xBase, yBase, zBase, spanX, chordZ, droopY) {
  for (let ix = 0; ix <= spanX; ix += 1) {
    const u = ix / Math.max(1, spanX);
    const x = xBase + sx * ix;
    const localChord = Math.max(2, Math.round(chordZ * (1.0 - 0.45 * u * u)));
    const zLead = Math.round(zBase - u * 4.5);
    const yCenter = Math.max(0, Math.round(yBase - droopY * u));

    for (let iz = 0; iz < localChord; iz += 1) {
      const z = zLead - iz;
      const v = iz / Math.max(1, localChord - 1);
      const isRay = (iz % 2 === 0) && u < 0.92;
      const isEdge = u > 0.85 || v > 0.85;
      const col = isEdge
        ? FIN_EDGE(x, yCenter, z)
        : isRay
          ? FIN_RAY(x, yCenter, z)
          : FIN_CHARCOAL(x, yCenter, z);
      point(x, yCenter, z, col);
      if (u < 0.35 && iz < localChord - 1) {
        point(x, yCenter + 1, z, FIN_CHARCOAL(x, yCenter + 1, z));
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Broad-Backed Black Carp Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 9.6, 26],
    lip: MOUTH_LIP,
    tip: 33,
    skin: shadeBlackCarpScale,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs along the full 7-segment spine + head chain
  const s0ToHeadPlug = loftSocketPlug(BODY_PROFILE, 18, 1, 0.2, 2);
  const headToS0Plug = loftSocketPlug(BODY_PROFILE, 18, -1, 0.2, 2);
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
    oral: { ...mouth.meta, back: 26 },
    solve(n, t, clip) {
      const isFast = clip === 'run' || clip === 'attack' || clip === 'attack_tail_sweep' || clip === 'special';
      const isDive = clip === 'dive';
      const isSurface = clip === 'surface';
      const isBite = clip === 'attack' || clip === 'attack_bite';
      const freq = isFast ? 7.2 : clip === 'swim' ? 4.4 : clip === 'sleep' ? 1.2 : 2.6;
      const amp = isFast ? 0.26 : clip === 'swim' ? 0.18 : clip === 'sleep' ? 0.04 : 0.1;

      if (n.name === 'spine_0') {
        n.rotation.y += amp * 0.25 * Math.sin(t * freq);
        if (isDive) n.rotation.x += 0.34;
        else if (isSurface) n.rotation.x -= 0.32;
        else if (clip === 'bank') n.rotation.z += 0.28 * Math.sin(t * 2.2);
      } else if (n.name === 'spine_1') {
        n.rotation.y += amp * 0.45 * Math.sin(t * freq - 0.55);
      } else if (n.name === 'spine_2') {
        n.rotation.y += amp * 0.65 * Math.sin(t * freq - 1.1);
      } else if (n.name === 'spine_3') {
        n.rotation.y += amp * 0.82 * Math.sin(t * freq - 1.65);
      } else if (n.name === 'tail_0') {
        n.rotation.y += amp * 0.95 * Math.sin(t * freq - 2.15);
      } else if (n.name === 'tail_1') {
        n.rotation.y += amp * 1.15 * Math.sin(t * freq - 2.65);
      } else if (n.name === 'tail_2') {
        n.rotation.y += amp * 1.3 * Math.sin(t * freq - 3.15);
      } else if (n.name === 'fin_pectoral_L' || n.name === 'fin_pectoral_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.y += s * (0.22 * Math.sin(t * freq * 0.75 + (s > 0 ? 0.5 : 0)));
        n.rotation.z += s * (0.14 * Math.cos(t * freq * 0.75));
      } else if (n.name === 'fin_pelvic_L' || n.name === 'fin_pelvic_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * 0.12 * Math.sin(t * freq * 0.7 - 0.6);
      } else if (n.name === 'fin_dorsal') {
        n.rotation.z += 0.08 * Math.sin(t * freq - 0.8);
      } else if (n.name === 'jaw') {
        const gulp = isBite ? 0.34 * (0.5 + 0.5 * Math.sin(t * 7.5)) : 0.08 * (0.5 + 0.5 * Math.sin(t * 2.2));
        n.rotation.x += gulp;
      }
    },
  });
  {
    const _origBone = builder.bone.bind(builder);
    const _w13Primary = () => 'scale';
    const _w13Classify = (bn, rgb, x, y, z, dims, p) => {
      const r = (rgb >>> 16) & 0xFF, gg = (rgb >>> 8) & 0xFF, b = rgb & 0xFF;
      const lum = r * 0.299 + gg * 0.587 + b * 0.114;
      if ((bn === 'jaw' || bn === 'head') && z >= dims[2] - 4 && lum > 115 && r >= b) return 'skin_living';
      return 'scale';
    };
    builder.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _w13Primary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let z = 0; z < dz; z++) {
            for (let y = 0; y < dy; y++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + y * dx + z * dx * dy;
                const val = cells[idx];
                if (!val) continue;
        const _s = val >>> 24;
        const _ck = _s > 0 ? g.materialKeys[_s - 1] : undefined;
        if (_ck === 'eye_cornea' || _ck === 'eyelid_skin') continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _ck) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }

  const add = sculptor(builder);

  // 1. Spine 0 (Broad Anterior Thorax & Belly Keel strictly touching y = 0)
  add('spine_0', 'root', [0, 10, 11], [-10, 0, 1], [10, 22, 22], ({ point, loft }) => {
    loft(BODY_PROFILE, 4, 18, shadeBlackCarpScale);
    s0ToHeadPlug.draw(loft, BACK_SLATE);
    s0ToS1Plug.draw(loft, BACK_SLATE);
    // Guarantee exact y = 0 keel contact across both LOD0 and LOD1
    for (let z = 6; z <= 14; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        point(x, 0, z, BELLY_PALE(x, 0, z));
      }
    }
  });

  // 2. Head: Blunt Deep-Lake Black Carp Head, Gill Opercula & Upper Lip
  sculptHeadWithMat(builder, 'head', 'spine_0', [0, 11, 18], [-8, 3, 15], [8, 20, 34], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 18, 33, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === ORAL_PALATE || c === ORAL_GUM) {
        return shadeBlackCarpScale(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition({ point }, true);
    headToS0Plug.draw(loft, BACK_SLATE);
    // Interior-only vaulted palate roof (z = 28..30) & sealed throat bulkhead (z = 26)
    for (let z = 28; z <= 30; z++) {
      for (let y = 3; y < 13; y++) clear(0, y, z);
      point(0, 13, z, ORAL_PALATE);
      point(0, 14, z, BACK_SLATE(0, 14, z));
      for (const s of [-1, 1]) {
        for (let y = 3; y < 11; y++) clear(s, y, z);
        for (let y = 11; y <= 13; y++) point(s, y, z, shadeBlackCarpScale(s, y, z, 0.2, s * 0.3));
        for (let y = 3; y < 10; y++) clear(s * 2, y, z);
        for (let y = 10; y <= 13; y++) point(s * 2, y, z, shadeBlackCarpScale(s * 2, y, z, 0.0, s * 0.5));
      }
    }
    point(0, 13, 31, BACK_SLATE(0, 13, 31));
    // Clear lower-lip overlap on head at (0, 7..8, 31) so open-jaw rays clear cleanly (jaw fills it in bind pose)
    clear(0, 7, 31);
    clear(0, 8, 31);
    for (let x = -2; x <= 2; x++) {
      for (let y = 7; y <= 12; y++) point(x, y, 26, mouth.meta.throat);
      point(x, 6, 26, BELLY_PALE(x, 6, 26));
      point(x, 13, 26, BACK_SLATE(x, 13, 26));
    }
    for (const s of [-1, 1]) {
      for (let y = 7; y <= 12; y++) point(s * 3, y, 26, shadeBlackCarpScale(s * 3, y, 26, 0, s));
    }

    // Option B micro-recessed dark-amber freshwater carp eyes
    for (const sx of [-1, 1]) {
      for (let ey = 12; ey <= 15; ey++) {
        for (let ez = 24; ez <= 27; ez++) {
          clear(sx * 6, ey, ez);
          clear(sx * 5, ey, ez);
          point(sx * 3, ey, ez, 0x0e1216);
        }
      }
      for (let ez = 24; ez <= 27; ez++) {
        point(sx * 5, 16, ez, BACK_SLATE(sx * 5, 16, ez));
        point(sx * 4, 16, ez, BACK_SLATE(sx * 4, 16, ez));
        point(sx * 5, 14, ez, 0x26323a, 'eyelid_skin');
        point(sx * 5, 15, ez, 0x26323a, 'eyelid_skin');
        point(sx * 4, 14, ez, 0x26323a, 'eyelid_skin');
        point(sx * 4, 15, ez, 0x26323a, 'eyelid_skin');
      }
      for (let ey = 12; ey <= 13; ey++) {
        for (let ez = 24; ez <= 26; ez++) {
          const isPupil = ey === 13 && ez === 26;
          const isGlint = ey === 13 && ez === 25;
          const col = isPupil ? EYE_PUPIL : isGlint ? 0xf5f5e8 : EYE_RING;
          point(sx * 4, ey, ez, col, 'eye_cornea');
        }
      }
      // Subtle nasal pit ahead of eye
      point(sx * 3, 13, 29, GILL_CREASE(sx * 3, 13, 29));
    }
  });

  // 3. Jaw: Articulated Blunt Strong Lower Carp Lip & Pharyngeal Cavity
  add('jaw', 'head', [0, 9.5, 26], [-4, 5, 25], [4, 11, 33], ({ point, rod, loft }) => {
    loft(BODY_PROFILE, 26, 32, (x, y, z, v, u, depth) => {
      if (z >= 28 && z <= 30 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = ax === 2 ? 9 : 7;
        if (y > troughY) return null;
        if (ax === 0 && y === 7) return ORAL_TONGUE;
        return shadeBlackCarpScale(x, y, z, v, u);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === ORAL_TONGUE || c === ORAL_GUM) return shadeBlackCarpScale(x, y, z, v, u);
      return c;
    });
    for (let z = 28; z <= 30; z++) {
      point(0, 6, z, BELLY_PALE(0, 6, z));
      point(0, 7, z, ORAL_TONGUE);
      for (const s of [-1, 1]) {
        point(s, 6, z, BELLY_PALE(s, 6, z));
        point(s, 7, z, BELLY_PALE(s, 7, z));
        for (let y = 6; y <= 9; y++) point(s * 2, y, z, shadeBlackCarpScale(s * 2, y, z, -0.3, s * 0.5));
      }
    }
    point(0, 7, 31, BELLY_PALE(0, 7, 31));
  });

  // 4. Spine 1 (Mid-Body Arched Back)
  add('spine_1', 'spine_0', [0, 11, 4], [-9, 1, -9], [9, 22, 8], ({ loft }) => {
    loft(BODY_PROFILE, -6, 4, shadeBlackCarpScale);
    s1ToS0Plug.draw(loft, BACK_SLATE);
    s1ToS2Plug.draw(loft, BACK_SLATE);
  });

  // 5. Spine 2 (Posterior Tapering Flanks)
  add('spine_2', 'spine_1', [0, 11, -6], [-8, 2, -18], [8, 21, -3], ({ loft }) => {
    loft(BODY_PROFILE, -15, -6, shadeBlackCarpScale);
    s2ToS1Plug.draw(loft, BACK_SLATE);
    s2ToS3Plug.draw(loft, BACK_SLATE);
  });

  // 6. Spine 3 (Pre-Peduncle Muscular Rear)
  add('spine_3', 'spine_2', [0, 11, -15], [-6, 4, -25], [6, 19, -12], ({ loft }) => {
    loft(BODY_PROFILE, -22, -15, shadeBlackCarpScale);
    s3ToS2Plug.draw(loft, BACK_SLATE);
    s3ToT0Plug.draw(loft, BACK_INK);
  });

  // 7. Tail 0 (Muscular Caudal Peduncle)
  add('tail_0', 'spine_3', [0, 11, -22], [-4, 5, -30], [4, 17, -19], ({ loft }) => {
    loft(BODY_PROFILE, -27, -22, shadeBlackCarpScale);
    t0ToS3Plug.draw(loft, BACK_INK);
    t0ToT1Plug.draw(loft, BACK_INK);
  });

  // 8. Tail 1 (Caudal Fin Root & Fan Spread Base)
  add('tail_1', 'tail_0', [0, 11, -27], [-3, 3, -34], [3, 19, -25], ({ point, loft }) => {
    loft(BODY_PROFILE, -30, -27, shadeBlackCarpScale);
    // Spreading muscular fin base fanning vertically into upper and lower lobes
    for (let z = -33; z <= -29; z += 1) {
      const u = (-29 - z) / 4;
      const halfH = Math.round(4 + 4.5 * u);
      for (let dy = -halfH; dy <= halfH; dy += 1) {
        const py = 11 + dy;
        const col = (Math.abs(dy) % 2 === 0) ? FIN_RAY(0, py, z) : FIN_CHARCOAL(0, py, z);
        point(0, py, z, col);
        if (Math.abs(dy) <= 5 && z >= -33) {
          point(-1, py, z, FIN_CHARCOAL(-1, py, z));
          point(1, py, z, FIN_CHARCOAL(1, py, z));
        }
      }
    }
  });

  // 9. Tail 2 (Broad Powerful Forked Fan Caudal Fin)
  add('tail_2', 'tail_1', [0, 11, -33], [-2, 1, -43], [2, 22, -29], ({ point }) => {
    // Embedded root socket inside tail_1 so yaw limits never expose a gap
    for (let z = -33; z <= -30; z += 1) {
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          point(dx, 11 + dy, z, FIN_CHARCOAL(dx, 11 + dy, z));
        }
      }
    }
    for (let z = -42; z <= -32; z += 1) {
      const u = (-32 - z) / 10; // 0 at base -> 1 at trailing fork tips
      const outerH = Math.round(8.5 + 3.5 * u);
      const notchH = u > 0.35 ? Math.round((u - 0.35) * 9.5) : 0;
      for (let dy = -outerH; dy <= outerH; dy += 1) {
        if (Math.abs(dy) < notchH) continue;
        const py = 11 + dy;
        if (py < 1 || py > 21) continue;
        const isEdge = z === -42 || Math.abs(dy) === outerH || Math.abs(dy) === notchH;
        const isRay = (Math.abs(dy) % 2 === 0);
        const col = isEdge
          ? FIN_EDGE(0, py, z)
          : isRay
            ? FIN_RAY(0, py, z)
            : FIN_CHARCOAL(0, py, z);
        point(0, py, z, col);
      }
    }
  });

  // 10. Broad Dark Dorsal Fin (`fin_dorsal`)
  add('fin_dorsal', 'spine_1', [0, 20, 2], [-2, 18, -10], [2, 30, 8], ({ point }) => {
    fillVerticalFin(
      point,
      -8,
      6,
      (u) => 19.5 + 0.8 * Math.sin(u * Math.PI),
      (u) => 4 + 5.5 * Math.sin(u * Math.PI * 0.85),
      1,
    );
  });

  // 11. Paired Broad Dark-Grey Pectoral Fins (`fin_pectoral_L`, `fin_pectoral_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xBase = sx * 7;
    add(
      `fin_pectoral_${sideName}`,
      'spine_0',
      [xBase, 5, 16],
      [Math.min(xBase, xBase + sx * 12) - 1, 1, 4],
      [Math.max(xBase, xBase + sx * 12) + 1, 9, 18],
      ({ point }) => {
        fillPairedLateralFin(point, sx, xBase, 5, 16, 11, 7, 3.2);
      },
    );
  }

  // 12. Paired Pelvic Fins (`fin_pelvic_L`, `fin_pelvic_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xBase = sx * 5;
    add(
      `fin_pelvic_${sideName}`,
      'spine_1',
      [xBase, 3, 2],
      [Math.min(xBase, xBase + sx * 7) - 1, 0, -6],
      [Math.max(xBase, xBase + sx * 7) + 1, 6, 4],
      ({ point }) => {
        fillPairedLateralFin(point, sx, xBase, 3, 2, 6, 5, 2.2);
      },
    );
  }

  // 13. Anal Fin (`fin_anal`)
  add('fin_anal', 'spine_3', [0, 5, -16], [-2, 1, -24], [2, 7, -14], ({ point }) => {
    fillVerticalFin(
      point,
      -23,
      -15,
      () => 5.5,
      (u) => -(2 + 2.8 * Math.sin(u * Math.PI)),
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
  width: 0.34,
  height: 0.27,
  depth: 0.68,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'capsule',
    radius: 0.14,
    height: 0.68,
    offset: Object.freeze({ x: 0, y: 0.13, z: 0 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 45000,
  maxTriangles: 32000,
  maxDrawCalls: 20,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([0.52, 0.28, 0.56]),
  targetOffset: Object.freeze([0, 0.12, -0.04]),
  fov: 34,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'deep_freshwater_lake',
  polityId: 'kingdom_morningstar',
  sizeTier: 'small_fauna',
  bodySizeM: 0.5,
  rigCategory: 'serpentine_aquatic',
  habitatMedium: 'amphibious',
  dietType: 'omnivore',
  sculptMode: 'fish_deep_carp_bream',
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
        eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
  name: '宽背青鱼',
  nameEn: 'Broad-Backed Deep-Lake Black Carp',
  lore: '大湖深水区游弋的乌青色巨型鲤科鱼，咽齿坚硬专咬河螺蚌肉，体大力沉需用粗线长竿慢遛，熏鱼切片紧实醇香。',
  category: 'fauna',
  subCategory: 'freshwater_fish',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'flora',
    'aquatic',
    'fish',
    'black_carp',
    'deep_lake',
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
