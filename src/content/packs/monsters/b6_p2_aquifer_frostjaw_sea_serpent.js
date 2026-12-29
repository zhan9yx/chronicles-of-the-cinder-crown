import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "draconic_wyrm_serpent",
  archetype: "serpentine_limbless",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#36382c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#6ce8ff",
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
        -0.192,
        0.024,
        0.264
      ],
      "max": [
        -0.168,
        0.096,
        0.336
      ]
    },
    "center": [
      -0.18,
      0.06,
      0.3
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "VerticalSlit",
    "irisHex": "#58e2ff",
    "eyelidHex": "#26485c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#58e2ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.192,
        0.024,
        0.264
      ],
      "max": [
        0.216,
        0.096,
        0.336
      ]
    },
    "center": [
      0.204,
      0.06,
      0.3
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "VerticalSlit",
    "irisHex": "#58e2ff",
    "eyelidHex": "#26485c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#58e2ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---


export const ASSET_ID = 'c2_mon_aquifer_frostjaw_sea_serpent';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
export const VOXEL_SIZE = 0.024;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_bite',
  'attack_tail_sweep',
  'attack_breath',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.72, nightGlow: 0.55, moodTint: 'predator_gold' });

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'gel',
  idle: 'coil',
  tailLag: 0.92,
  strideHz: 1.25,
  sway: 0.14,
  bob: 0.028,
  jawOpen: 0.62,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.24, 0.24] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.18, 0.18], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.68], ry: [-0.06, 0.06], rz: [-0.05, 0.05] }),
  segment_1: jointLimits('segment_1', false, { rx: [-0.22, 0.22], ry: [-0.3, 0.3], rz: [-0.16, 0.16] }),
  segment_2: jointLimits('segment_2', false, { rx: [-0.18, 0.18], ry: [-0.26, 0.26], rz: [-0.14, 0.14] }),
  segment_3: jointLimits('segment_3', false, { rx: [-0.14, 0.14], ry: [-0.2, 0.2], rz: [-0.1, 0.1] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.22], ry: [-0.3, 0.3], rz: [-0.16, 0.16] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.22, 0.22], ry: [-0.3, 0.3], rz: [-0.16, 0.16] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.12, 0.12], ry: [-0.14, 0.14], rz: [-0.08, 0.08] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -14 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  scaleAbyss: 0x183247,
  scaleDeep: 0x224863,
  scaleMid: 0x2f6080,
  scaleRim: 0x528eae,
  bellyPale: 0xcbe0eb,
  bellyMid: 0xa5c3d4,
  bellySeam: 0x7a9cb3,
  frostGlow: 0x62eaff,
  frostBright: 0xb2f8ff,
  iceCore: 0xe2fdff,
  iceDeep: 0x3da4cc,
  finMembrane: 0x3b86ab,
  finTip: 0x7ceeff,
  finSpine: 0x1a3852,
  gum: 0x4c3466,
  palate: 0x2b1d40,
  tongue: 0x68cfe8,
  eyeGlow: 0xc2fdff,
  eyeRim: 0x0f1c29,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function serpentShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Segmented frosted ventral belly scutes
  if (ny < -0.45 && Math.abs(nx) < 0.78) {
    if (Math.abs(z) % 4 === 0) return PAL.bellySeam;
    return n > 0.55 ? PAL.bellyPale : PAL.bellyMid;
  }
  // Glowing frost-vein lateral stripe
  if (Math.abs(ny + 0.08) < 0.14 && Math.abs(nx) > 0.75) {
    return (z + 200) % 5 === 0 ? PAL.frostBright : PAL.frostGlow;
  }
  // Armored dorsal ridge scales
  if (ny > 0.62 && Math.abs(nx) < 0.45) {
    return (z + 200) % 3 === 0 ? PAL.scaleRim : PAL.scaleAbyss;
  }
  const checker = (Math.floor(z * 0.5) + Math.floor(y * 0.5)) % 2 === 0;
  return checker ? (n > 0.7 ? PAL.scaleMid : PAL.scaleDeep) : n < 0.25 ? PAL.scaleAbyss : PAL.scaleDeep;
}

function fillBox({ point }, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const c = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (c != null) point(x, y, z, c);
      }
    }
  }
}

function buildSerpentProfile() {
  // Single unified continuous serpentine spine from caudal fin tip (-104) to snout tip (+68)
  return axialProfile([
    [-104, 16.0, 1.3, 2.0],
    [-96, 16.5, 2.0, 3.4],
    [-86, 17.0, 3.0, 4.4],
    [-74, 16.0, 4.2, 5.0],
    [-62, 15.0, 5.4, 5.8],
    [-48, 14.0, 6.8, 6.8],
    [-32, 13.5, 8.2, 7.8],
    [-14, 13.5, 9.6, 8.6],
    [4, 14.5, 10.6, 9.2],
    [18, 17.5, 11.2, 9.6],
    [28, 22.0, 9.6, 8.6],
    [36, 26.5, 8.2, 7.6],
    [44, 29.0, 7.6, 7.2],
    [48, 30.2, 9.4, 8.2],
    [54, 29.8, 9.0, 7.8],
    [60, 28.6, 7.0, 6.4],
    [65, 27.6, 4.8, 4.8],
    [68, 27.0, 3.0, 3.2],
  ]);
}

function drawDorsalFin(draw, profile, zStart, zEnd, maxHeight, ventralToo = false) {
  for (let z = zStart; z <= zEnd; z++) {
    const [cy, , ry] = profile(z);
    const crestWave = 0.72 + 0.28 * Math.sin(z * 0.45);
    const h = Math.max(2, Math.round(maxHeight * crestWave));
    const baseTop = Math.floor(cy + ry) - 1;
    const isSpine = Math.abs(z) % 4 === 0;
    for (let dy = 0; dy <= h; dy++) {
      const y = baseTop + dy;
      const t = dy / h;
      const col = isSpine ? (t > 0.75 ? PAL.iceCore : PAL.finSpine) : t > 0.72 ? PAL.finTip : PAL.finMembrane;
      draw.point(0, y, z, col);
      if (dy <= 2) {
        draw.point(-1, y, z, PAL.scaleAbyss);
        draw.point(1, y, z, PAL.scaleAbyss);
      }
    }
    if (ventralToo) {
      const baseBot = Math.ceil(cy - ry) + 1;
      const vh = Math.max(2, Math.round(maxHeight * 0.78 * crestWave));
      for (let dy = 0; dy <= vh; dy++) {
        const y = baseBot - dy;
        const t = dy / vh;
        const col = isSpine ? PAL.finSpine : t > 0.7 ? PAL.finTip : PAL.finMembrane;
        draw.point(0, y, z, col);
      }
    }
  }
}

function buildFrostjawSeaSerpentRig(id = ASSET_ID, ctx = {}) {
  const profile = buildSerpentProfile();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Frost-fanged oral cavity carved into the serpent head
  const mouth = oralSculpt(profile, {
    hinge: [0, 25, 50],
    lip: (z) => 25.4 + 0.08 * (z - 50),
    tip: 67,
    skin: (x, y, z, ny, nx) => serpentShade(x, y, z, ny, nx),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Overlap socket plugs at every inter-vertebral joint to eliminate gaps during undulation
  const plugNeck = loftSocketPlug(profile, 28, -1, 0.56, 2);
  const plugHead = loftSocketPlug(profile, 44, -1, 0.8, 2);
  const plugSeg1 = loftSocketPlug(profile, 12, 1, 0.72, 2);
  const plugSeg2 = loftSocketPlug(profile, -6, 1, 0.8, 2);
  const plugSeg3 = loftSocketPlug(profile, -24, 1, 0.8, 2);
  const plugTail0 = loftSocketPlug(profile, -42, 1, 0.72, 2);
  const plugTail1 = loftSocketPlug(profile, -62, 1, 0.72, 2);
  const plugTail2 = loftSocketPlug(profile, -82, 1, 0.8, 2);

  const kernel = rig(id, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    oral: mouth.meta,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    lodStep: 2,
  });


  const _origBone = kernel.bone.bind(kernel);
  kernel.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x183247, 'scale'], [0x224863, 'scale'], [0x2f6080, 'scale'], [0x528eae, 'scale'], [0xcbe0eb, 'scale'], [0xa5c3d4, 'scale'], [0x7a9cb3, 'scale'], [0x62eaff, 'ice'], [0xb2f8ff, 'ice'], [0xe2fdff, 'ice'], [0x3da4cc, 'ice'], [0x3b86ab, 'scale'], [0x7ceeff, 'scale'], [0x1a3852, 'scale'], [0x4c3466, 'skin_living'], [0x2b1d40, 'skin_living'], [0x68cfe8, 'skin_living']];
function _i6w12PickMat(rgb, fallback) {
  const r = (rgb >>> 16) & 255, gr = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback;
  let bestD = 1e9;
  for (let k = 0; k < _I6W12_SEM_PAL.length; k += 1) {
    const [hx, mk] = _I6W12_SEM_PAL[k];
    const dr = r - ((hx >>> 16) & 255);
    const dg = gr - ((hx >>> 8) & 255);
    const db = b - (hx & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = mk;
    }
  }
  return best;
}
      const primary = 'scale';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = sculptFn(g, ...rest);
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          const mk = _i6w12PickMat(rgb, primary);
          if (mk !== primary) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

  const part = sculptor(kernel);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    kernel.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          if (!c) g.clear(ix, iy, iz);
          else g.set(ix, iy, iz, c, mat);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. SPINE_0 (main anterior trunk + pectoral hydro-fins + dorsal fin crest)
  part('spine_0', 'root', [0, 18, 20], [-20, 4, 8], [20, 40, 32], (draw) => {
    draw.loft(profile, 12, 28, serpentShade);
    drawDorsalFin(draw, profile, 12, 28, 7, false);

    // Swept-back pectoral hydro-fins on anterior flanks
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const fx = Math.round(side * (10 + t * 9));
        const fz = Math.round(22 - t * 11);
        const fy = Math.round(13 - t * 3);
        const spanZ = Math.max(1, Math.round(4 - t * 2.5));
        for (let dz = -spanZ; dz <= spanZ; dz++) {
          const isRay = i % 3 === 0 && dz === 0;
          draw.point(fx, fy, fz + dz, isRay ? PAL.finSpine : t > 0.65 ? PAL.finTip : PAL.finMembrane);
          if (t < 0.5) draw.point(fx, fy + 1, fz + dz, PAL.scaleDeep);
        }
      }
    }
  });

  // 2. NECK_0 (arching elevated serpent neck + glacial dorsal crest)
  part('neck_0', 'spine_0', [0, 22, 28], [-12, 12, 18], [12, 46, 47], (draw) => {
    plugNeck.draw(draw.loft, PAL.scaleDeep);
    draw.loft(profile, 28, 44, serpentShade);
    drawDorsalFin(draw, profile, 28, 44, 8, false);
  });

  // 3. HEAD (oralSculpt upper frost-jaw cavity, crystalline brow horns, glowing cyan eyes, frost fangs)
  partEye('head', 'neck_0', [0, 29, 44], [-15, 19, 34], [15, 47, 70], (draw, setMat) => {
    const isOral = (c) => c === mouth.meta.throat || c === PAL.gum || c === PAL.palate || c === PAL.tongue;
    plugHead.draw(draw.loft, PAL.scaleDeep);
    __w16cSweep(draw.point, [[0, 32, 46, 5.8], [0, 29, 37, 5.2]], PAL.scaleDeep);
    draw.loft(profile, 44, 68, (x, y, z, v, u, depth) => {
      if (z >= 57 && z <= 64 && Math.abs(x) <= 3) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 29 : ax === 1 ? 28 : ax === 2 ? 27 : 26;
        if (y < yRoof) return null;
        if (y === yRoof && ax === 0) return PAL.palate;
        return serpentShade(x, y, z, v, u);
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? serpentShade(x, y, z, v, u) : c;
    });
    mouth.dentition(draw, true);
    // Interior-only throat bulkhead at z = 50 strictly enclosed above scale underside (y = 22)
    for (let x = -2; x <= 2; x++) {
      for (let y = 23; y <= 27; y++) draw.point(x, y, 50, mouth.meta.throat);
      draw.point(x, 22, 50, PAL.scaleDeep);
    }
    // Vaulted interior palate strictly enclosed under serpent snout bridge and side walls
    for (let z = 57; z <= 64; z++) {
      for (let x = -3; x <= 3; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 29 : ax === 1 ? 28 : ax === 2 ? 27 : 26;
        for (let y = 19; y < yRoof; y++) setMat(x, y, z, 0, 0);
        if (ax === 0) {
          draw.point(0, yRoof, z, PAL.palate);
          draw.point(0, yRoof + 1, z, PAL.scaleDeep);
        } else {
          for (let y = yRoof; y <= 29; y++) draw.point(x, y, z, PAL.scaleDeep);
        }
      }
    }
    for (let z = 65; z <= 67; z++) {
      draw.point(0, 29, z, PAL.scaleDeep);
    }
    drawDorsalFin(draw, profile, 44, 52, 6, false);

    // Swept-back crystalline glacier brow horns & cheek fin spines
    for (const side of [-1, 1]) {
      __w16cSweep(draw.point, 
        [
          [side * 6, 35, 50, 2.2],
          [side * 10, 40, 44, 1.6],
          [side * 12, 44, 37, 0.9],
        ],
        PAL.frostBright,
      );
      __w16cSweep(draw.point, 
        [
          [side * 8, 29, 49, 1.6],
          [side * 12, 28, 42, 1.0],
        ],
        PAL.iceDeep,
      );
      // Wave-16C: Swept lateral frost cheek fins via sweepTransportTube
      __w16cSweep(draw.point, [
        [side * 7.2, 28, 49, 1.35],
        [side * 10.6, 27, 44, 1.15],
        [side * 13.4, 29, 39, 0.8],
      ], PAL.scaleMid);
      // Piercing glowing frost eyes beneath armored brow (semantic eyelid + cornea)
      for (let x = side * 7 - 1; x <= side * 7 + 1; x++) {
        for (let y = 29; y <= 33; y++) {
          for (let z = 54; z <= 58; z++) {
            const isCore = y >= 30 && y <= 32 && z >= 55 && z <= 57;
            if (isCore) {
              const isPupil = (z === 55 && y >= 30 && y <= 32); const isCatch = (z === 56 && y === 32); const col = isPupil ? 0x0b1118 : (isCatch ? 0xeafaff : PAL.eyeGlow);
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 33 || y === 29 || z === 54 || z === 58) {
              setMat(x, y, z, PAL.scaleDeep, 'eyelid_skin');
            }
          }
        }
      }
      // Twin elongated glacial ice fangs descending from upper jaw
      __w16cSweep(draw.point, 
        [
          [side * 4, 26, 62, 1.1],
          [side * 4, 22, 63, 0.7],
        ],
        PAL.iceCore,
      );
    }
  });

  // 4. JAW (independent articulated lower frost jaw carved by oralSculpt + chin ice spikes)
  part('jaw', 'head', [0, 25, 50], [-10, 17, 48], [10, 29, 69], (draw) => {
    const isOral = (c) => c === mouth.meta.throat || c === PAL.gum || c === PAL.palate || c === PAL.tongue;
    draw.loft(profile, 49, 67, (x, y, z, v, u, depth) => {
      if (z >= 57 && z <= 64 && Math.abs(x) <= 3) {
        const ax = Math.abs(x);
        const troughY = ax === 0 ? 23 : ax === 1 ? 24 : ax === 2 ? 25 : 26;
        if (y > troughY) return null;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? serpentShade(x, y, z, v, u) : c;
    });
    mouth.dentition(draw, false);
    // Interior-only cupped tongue trough strictly enclosed by scale chin (y = 22) and jaw walls
    for (let z = 57; z <= 64; z++) {
      for (let x = -3; x <= 3; x++) {
        const ax = Math.abs(x);
        const troughY = ax === 0 ? 23 : ax === 1 ? 24 : ax === 2 ? 25 : 26;
        draw.point(x, 22, z, PAL.scaleDeep);
        if (ax === 0) {
          draw.point(0, troughY, z, PAL.tongue);
        } else {
          for (let y = 23; y <= troughY; y++) draw.point(x, y, z, PAL.scaleDeep);
        }
      }
    }
    for (let z = 65; z <= 67; z++) {
      draw.point(0, 23, z, PAL.scaleDeep);
    }
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w16cSweep(draw.point, [[-2.305, 25, 50, 1.75], [2.305, 25, 50, 1.75]], PAL.scaleDeep);
    // Frosted chin ice-crest barbels
    __w16cSweep(draw.point, 
      [
        [0, 21, 61, 1.3],
        [0, 19, 57, 0.8],
      ],
      PAL.frostBright,
    );
  });

  // 5. SEGMENT_1 (parent: spine_0, z = -6..12)
  part('segment_1', 'spine_0', [0, 15, 12], [-13, 3, -9], [13, 36, 22], (draw) => {
    plugSeg1.draw(draw.loft, PAL.scaleDeep);
    draw.loft(profile, -6, 12, serpentShade);
    drawDorsalFin(draw, profile, -6, 12, 7, false);
  });

  // 6. SEGMENT_2 (parent: segment_1, z = -24..-6)
  part('segment_2', 'segment_1', [0, 14, -6], [-12, 3, -27], [12, 34, 6], (draw) => {
    plugSeg2.draw(draw.loft, PAL.scaleDeep);
    __w16cSweep(draw.point, [[0, 14, -8, 6.2], [0, 14, 2, 5.6]], PAL.scaleDeep);
    draw.loft(profile, -24, -6, serpentShade);
    drawDorsalFin(draw, profile, -24, -6, 7, false);
  });

  // 7. SEGMENT_3 (parent: segment_2, z = -42..-24)
  part('segment_3', 'segment_2', [0, 14, -24], [-11, 3, -45], [11, 33, -10], (draw) => {
    plugSeg3.draw(draw.loft, PAL.scaleDeep);
    __w16cSweep(draw.point, [[0, 14, -27, 7.2], [0, 14, -14, 6.4]], PAL.scaleDeep);
    draw.loft(profile, -42, -24, serpentShade);
    drawDorsalFin(draw, profile, -42, -22, 6, false);
  });

  // 8. TAIL_0 (parent: segment_3, z = -62..-42)
  part('tail_0', 'segment_3', [0, 15, -42], [-9, 4, -65], [9, 32, -33], (draw) => {
    plugTail0.draw(draw.loft, PAL.scaleDeep);
    draw.loft(profile, -62, -42, serpentShade);
    drawDorsalFin(draw, profile, -62, -42, 6, false);
  });

  // 9. TAIL_1 (parent: tail_0, z = -82..-62, dorsal + emerging ventral caudal fin)
  part('tail_1', 'tail_0', [0, 16, -62], [-8, 3, -85], [8, 33, -54], (draw) => {
    plugTail1.draw(draw.loft, PAL.scaleDeep);
    draw.loft(profile, -82, -62, serpentShade);
    drawDorsalFin(draw, profile, -82, -62, 7, true);
  });

  // 10. TAIL_2 (parent: tail_1, z = -102..-82, broad bioluminescent caudal tail fin fan)
  part('tail_2', 'tail_1', [0, 17, -82], [-6, 1, -106], [6, 36, -70], (draw) => {
    plugTail2.draw(draw.loft, PAL.scaleDeep);
    __w16cSweep(draw.point, [[0, 17, -85, 5.2], [0, 17, -72, 4.6]], PAL.scaleDeep);
    draw.loft(profile, -102, -82, serpentShade);
    drawDorsalFin(draw, profile, -102, -83, 11, true);

    // Sweeping vertical tail fin blade extending past z = -102 to -105
    for (let z = -105; z <= -95; z++) {
      const t = (-95 - z) / 10;
      const halfY = Math.round(6 + t * 8);
      for (let dy = -halfY; dy <= halfY; dy++) {
        const y = 16 + dy;
        const edge = Math.abs(dy) >= halfY - 1 || z <= -104;
        const isRay = Math.abs(dy) % 3 === 0;
        draw.point(0, y, z, edge ? PAL.frostBright : isRay ? PAL.finSpine : PAL.finMembrane);
      }
    }
  });

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  if (typeof handle.animate === 'function') {
    const _origAnimate = handle.animate.bind(handle);
    handle.animate = (elapsed = 0, animState = 'idle', ...rest) => {
      const out = _origAnimate(elapsed, animState, ...rest);
      // Ground-clamp posterior serpentine wave so spine/tail never plunge underground
      const bMap = handle.joints || handle.bones || handle.boneGroups || null;
      if (bMap && typeof bMap === 'object') {
        for (const k of ['root', 'spine_0', 'segment_1', 'segment_2', 'segment_3', 'tail_0', 'tail_1', 'tail_2']) {
          const n = bMap[k];
          if (n && n.rotation) {
            const lim = k === 'root' ? 0.03 : 0.025;
            if (n.rotation.x > lim) n.rotation.x = lim;
            if (n.rotation.x < -lim) n.rotation.x = -lim;
          }
        }
      }
      const rootObj = handle.object3D || handle.group || null;
      if (rootObj && rootObj.position && rootObj.position.y < 0) {
        rootObj.position.y = 0;
      }
      return out;
    };
  }
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildFrostjawSeaSerpentRig(ASSET_ID, ctx);
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const MONSTER_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '含水层寒颌海蛇',
  nameEn: 'Aquifer Frostjaw Sea Serpent',
  rigCategory: 'serpentine_aquatic',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildFrostjawSeaSerpentRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.192, 0, 0.24]),
      max: Object.freeze([-0.12, 0.12, 0.36]),
    }),
    center: Object.freeze([-0.156, 0.06, 0.3]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.024,
    pupilShape: 'VerticalSlit',
    irisHex: 0x58e2ff,
    eyelidHex: 0x26485c,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.144, 0, 0.24]),
      max: Object.freeze([0.216, 0.12, 0.36]),
    }),
    center: Object.freeze([0.18, 0.06, 0.3]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.024,
    pupilShape: 'VerticalSlit',
    irisHex: 0x58e2ff,
    eyelidHex: 0x26485c,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '含水层寒颌海蛇',
  nameEn: 'Aquifer Frostjaw Sea Serpent',
  lore: '栖息于地下含水层深渊的寒颌巨蛇，通体覆有深海青灰鳞甲与发光冰纹，颌部生有晶化霜牙并沿连续多段脊柱延展背鳍与宽阔尾鳍。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['monster', 'isekai_ecology', 'aquatic', 'sea_serpent', 'frostjaw', 'serpentine_aquatic']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 128,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['scale', 'ice', 'snow', 'plaster', 'glaze', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'aquifer_frostjaw_sea_serpent',
  }),
  eyeProfile: EYE_PROFILE,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: MONSTER_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
