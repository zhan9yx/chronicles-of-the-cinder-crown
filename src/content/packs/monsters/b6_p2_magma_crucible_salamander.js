/**
 * @file src/content/packs/monsters/b6_p2_magma_crucible_salamander.js
 * S5_PHASE2 | Wave P2F05 | Seat neon04
 *
 * Asset: `c2_mon_magma_crucible_salamander`
 * Pack: `pack_c2_monsters_isekai_ecology`
 * Name: 熔炉岩浆火蜥蜴 / Magma-Crucible Flame-Veined Salamander
 *
 * V3.2 Quadruped Reptile Craft & Rig Highlights:
 * - Obsidian-basalt scaled axial spine (`pelvis -> torso -> neck_0 -> head`) and 4-segment
 *   heavy flame-veined tail (`tail_0..3`, `tailLag: 0.95`) lofted continuously via
 *   `axialProfile` + `loft` + `loftSocketPlug` across every joint.
 * - Glowing dorsal magma fissure channel & volatile oil-sac flank glands; deep scorching
 *   oral cavity, fangs, tongue & independent `jaw` hinge sculpted via `oralSculpt` (`oral: mouth.meta`).
 * - Four thick, low-slung volcanic reptile limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}`)
 *   with broad multi-layered wrists and grounded soles flush at y = 0 on both LOD0 and LOD1,
 *   paired with `motionFit` (`preset: 'heavy'`, FL/FR/BL/BR contacts) and `idle: 'prowl'`.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "lizardfolk_reptile",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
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
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f5b22e",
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
        -0.162,
        0.072,
        0.144
      ],
      "max": [
        -0.126,
        0.108,
        0.18
      ]
    },
    "center": [
      -0.144,
      0.09,
      0.162
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.018,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff9424",
    "eyelidHex": "#2a1a16",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff9424",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.144,
        0.072,
        0.144
      ],
      "max": [
        0.18,
        0.108,
        0.18
      ]
    },
    "center": [
      0.162,
      0.09,
      0.162
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.018,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff9424",
    "eyelidHex": "#2a1a16",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff9424",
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


export const ASSET_ID = 'c2_mon_magma_crucible_salamander';
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
const VOXEL_SIZE_M = 0.018;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Obsidian basalt, glowing magma veins, charred belly scutes & scorching maw palette (never 0)
const PAL = Object.freeze({
  // Obsidian & volcanic basalt armor plates
  obsBlack: 0x1d1a20,
  obsChar: 0x2c272f,
  obsSlate: 0x3e3842,
  obsEdge: 0x544b54,
  bellyAsh: 0x61463a,
  underCore: 0x1f191e,
  // Glowing dorsal magma fissures & volatile flame-oil glands
  magmaDeep: 0x9e2310,
  magmaRed: 0xd93c14,
  magmaOrange: 0xf5731a,
  magmaGold: 0xffb830,
  magmaWhite: 0xfff099,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x7d2122,
  gum: 0x344226,
  tongue: 0xe3542d,
  // Eyes, claws & callused sole pads
  eyeRim: 0x241614,
  eyeGlow: 0xffc83d,
  eyeCore: 0xfff7c2,
  solePad: 0x231e22,
  clawObs: 0x363138,
  clawTip: 0xd9cbb4,
});

function shadeSalamanderScale(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Central dorsal glowing magma fissure groove running from neck through tail
  if (v > 0.62 && Math.abs(x) <= 3 && z <= 36) {
    if (Math.abs(x) <= 1) {
      return n > 0.65 ? PAL.magmaWhite : PAL.magmaGold;
    }
    return n > 0.45 ? PAL.magmaOrange : PAL.magmaRed;
  }
  // Branching magma crack veins radiating across upper back & flank oil sacs
  const veinWave = Math.abs(Math.sin(z * 0.24 + Math.abs(x) * 0.35));
  if (v > 0.12 && veinWave > 0.93 && z <= 38) {
    return n > 0.5 ? PAL.magmaOrange : PAL.magmaRed;
  }
  // Warm charred ventral belly scutes
  if (v < -0.5) {
    return (z & 3) === 0 ? PAL.magmaDeep : PAL.bellyAsh;
  }
  if (n > 0.78) return PAL.obsEdge;
  if (n > 0.42) return PAL.obsSlate;
  if (n > 0.16) return PAL.obsChar;
  return PAL.obsBlack;
}

function shadeLimbScale(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (y >= 10 && y <= 18 && ((x + z) & 5) === 0 && n > 0.6) {
    return PAL.magmaRed;
  }
  if (n > 0.72) return PAL.obsEdge;
  if (n > 0.34) return PAL.obsSlate;
  return PAL.obsChar;
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.054, 0.108]),
      max: Object.freeze([-0.09, 0.108, 0.198]),
    }),
    center: Object.freeze([-0.144, 0.09, 0.162]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'VerticalSlit',
    irisHex: 0xff9424,
    eyelidHex: 0x2a1a16,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.108, 0.054, 0.108]),
      max: Object.freeze([0.198, 0.108, 0.198]),
    }),
    center: Object.freeze([0.162, 0.09, 0.162]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'VerticalSlit',
    irisHex: 0xff9424,
    eyelidHex: 0x2a1a16,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const SALAMANDER_MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'tongue_snap',
  emergentActions: Object.freeze(['throat_sac_croak', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.48,
  sway: 0.062,
  lateral: 0.054,
  counter: 0.058,
  tailLag: 0.95,
  crestLag: 0.26,
  breathHz: 0.42,
  breath: 0.014,
  curiosity: 0.22,
  windup: 0.38,
  strike: 0.15,
  recovery: 0.44,
});

export const SALAMANDER_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_breath',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

// Continuous low-slung volcanic salamander profile [z, centreY, rx, ry] from tail (-102) to snout (+54)
const SALAMANDER_SECTIONS = axialProfile([
  [-102, 16.0, 2.2, 4.2],
  [-88, 16.5, 4.4, 5.2],
  [-70, 17.5, 6.8, 6.4],
  [-50, 19.5, 9.8, 8.2],
  [-30, 21.5, 13.4, 10.4],
  [-14, 22.5, 16.4, 12.2],
  [4, 23.5, 17.6, 13.0],
  [22, 24.8, 14.2, 11.4],
  [32, 25.8, 11.6, 10.2],
  [42, 25.4, 10.2, 8.8],
  [50, 24.8, 7.6, 6.8],
  [54, 24.4, 5.0, 4.8],
]);

// Heavy quadruped motionFit with exact FL/FR/BL/BR sole contacts grounded at y = 0
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SALAMANDER_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.38]),
      ...FIT_FRAME,
    }),
  ]),
});

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c, mat);
        }
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 24, 34];
  const mouth = oralSculpt(SALAMANDER_SECTIONS, {
    hinge: jawHinge,
    lip: () => 25,
    tip: 52,
    baleen: false,
    skin: (x, y, z, v) => shadeSalamanderScale(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: { leg_FL_lower: { rx: [0, 1.7], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }, leg_FR_lower: { rx: [0, 1.7], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }, leg_BL_lower: { rx: [-1.45, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }, leg_BR_lower: { rx: [-1.45, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] } },
    motionFit: ctx.motionFit ?? SALAMANDER_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SALAMANDER_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SALAMANDER_AVAILABLE_ACTIONS,
  });



  const _salTable = [[0x1d1a20, 'stone'], [0x2c272f, 'stone'], [0x3e3842, 'stone'], [0x544b54, 'stone'], [0x61463a, 'scale'], [0x1f191e, 'scale'], [0x231e22, 'scale'], [0x9e2310, 'emissive_rune'], [0xd93c14, 'emissive_rune'], [0xf5731a, 'emissive_rune'], [0xffb830, 'emissive_rune'], [0xfff099, 'emissive_rune'], [0x351d29, 'skin_living'], [0x7d2122, 'skin_living'], [0x344226, 'skin_living'], [0xe3542d, 'skin_living'], [0x363138, 'plaster'], [0xd9cbb4, 'plaster']];
  const _origBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');
      const primary = 'scale';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = sculptFn(g, ...rest);
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          let mk = null;
          if (bn === 'jaw' && rgb === 0xe3542d) mk = 'skin_living';
          else if (bn === 'jaw' && (rgb === 0x351d29 || rgb === 0x7d2122 || rgb === 0x344226)) mk = 'skin_living';
          else if (rgb === 0xd93c14 || rgb === 0xfff099 || rgb === 0xf5731a || rgb === 0xffb830 || rgb === 0x9e2310) mk = 'emissive_rune';
          if (!mk) {
            let bestDist = Infinity;
            mk = primary;
            const r = (rgb >> 16) & 255, gr = (rgb >> 8) & 255, b = rgb & 255;
            for (let j = 0; j < _salTable.length; j += 1) {
              const hx = _salTable[j][0];
              const dr = r - ((hx >> 16) & 255), dg = gr - ((hx >> 8) & 255), db = b - (hx & 255);
              const d = dr * dr + dg * dg + db * db;
              if (d < bestDist) { bestDist = d; mk = _salTable[j][1]; }
            }
            if (bn !== 'jaw' && mk === 'skin_living' && rgb === 0xe3542d) mk = 'emissive_rune';
          }
          if (mk !== primary) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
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
  };
}

  const part = sculptorWithEyeMat(rigHandle);

  // 1. AXIAL SPINE & 4-SEGMENT FLAME TAIL: pelvis -> torso -> neck_0 + tail_0..3
  const axialChain = [
    { name: 'pelvis', parent: 'root', from: -30, to: -4, pivot: -16, bend: 0.38 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 22, pivot: -4, bend: 0.34 },
    { name: 'neck_0', parent: 'torso', from: 22, to: 32, pivot: 22, bend: 0.44 },
    { name: 'tail_0', parent: 'pelvis', from: -50, to: -30, pivot: -30, bend: 0.46 },
    { name: 'tail_1', parent: 'tail_0', from: -70, to: -50, pivot: -50, bend: 0.5 },
    { name: 'tail_2', parent: 'tail_1', from: -88, to: -70, pivot: -70, bend: 0.54 },
    { name: 'tail_3', parent: 'tail_2', from: -102, to: -88, pivot: -88, bend: 0.56 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialChain) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(SALAMANDER_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = SALAMANDER_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + (name === 'pelvis' ? 8 : 4), plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-22), evenLo(8), zLo],
      [22, 44, zHi],
      ({ point, loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = SALAMANDER_SECTIONS(pivot);
          const hubR = Math.max(2.6, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-102, Math.min(54, pivot + dir * 4));
          const [pCy] = SALAMANDER_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(SALAMANDER_SECTIONS, from, to, (x, y, z, v) => shadeSalamanderScale(x, y, z, v));
        if (name === 'pelvis') {
          const [cy0, rx0, ry0] = SALAMANDER_SECTIONS(to);
          const capLen = 5;
          loft((z) => {
            const t = Math.max(0, Math.min(1, (z - to) / capLen));
            const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
            return [cy0, rx0 * k, ry0 * k];
          }, to + 1, to + capLen, (x, y, z, v) => shadeSalamanderScale(x, y, z, v));
        }

        // Obsidian dorsal volcanic spines flanking the glowing magma trough
        for (let z = from + 2; z <= to - 2; z += 4) {
          const [cy, , ry] = SALAMANDER_SECTIONS(z);
          const topY = Math.round(cy + ry);
          const h = name === 'torso' ? 5 : name === 'tail_3' ? 6 : 4;
          for (let dy = 0; dy < h; dy++) {
            point(0, topY + dy, z, dy >= h - 2 ? PAL.magmaGold : PAL.magmaOrange);
            if (dy < h - 1) {
              point(-3, topY + dy, z, PAL.obsBlack);
              point(3, topY + dy, z, PAL.obsBlack);
            }
          }
        }
      }
    );
  }

  // 2. HEAD: Broad obsidian-armored volcanic salamander skull with scorching oral cavity (`oralSculpt.upper`)
  const headPlug = loftSocketPlug(SALAMANDER_SECTIONS, 32, -1, 0.44, 2);
  part(
    'head',
    'neck_0',
    [0, 26, 32],
    [evenLo(-15), evenLo(14), evenLo(Math.min(28, headPlug.from))],
    [15, 42, 56],
    ({ point, loft, rod }) => {
      headPlug.draw(loft, PAL.underCore);
      // Solid cranial throat housing behind jaw hinge
      fillEllipsoid(point, 0, 24, 32, 8.6, 6.2, 5.2, PAL.throat);

      loft(SALAMANDER_SECTIONS, 32, 54, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 52) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeSalamanderScale(x, y, z, v);
      });

      // Upper fangs via oralSculpt.dentition
      mouth.dentition({ point }, true);

      // Swept-back obsidian brow crests & molten-gold eyes
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 6, 33, 36, 2.0],
            [s * 9, 36, 31, 1.5],
            [s * 11, 38, 28, 0.9],
          ],
          (x, y) => (y >= 36 ? PAL.magmaOrange : PAL.obsBlack)
        );
        fillEllipsoid(point, s * 8, 30, 40, 2.0, 1.8, 2.0, PAL.eyeRim, 'eyelid_skin');
        for (let dx = 8; dx <= 9; dx++) {
          for (let dz = 40; dz <= 41; dz++) {
            point(s * dx, 30, dz, PAL.eyeGlow, 'eye_cornea');
            point(s * dx, 31, dz, dx === 9 && dz === 41 ? PAL.eyeCore : PAL.eyeGlow, 'eye_cornea');
          }
        }
      }
      // Glowing nostril ember vents near snout tip
      for (const s of [-1, 1]) {
        point(s * 3, 28, 52, PAL.magmaGold);
      }
    }
  );

  // 3. JAW: Independent hinged lower mandible (`oralSculpt.lower` + lower fangs + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-12), evenLo(14), evenLo(30)],
    [12, 30, 54],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-5, 24, 34, 4], [5, 24, 34, 4]], mouth.meta.gum);
      loft(SALAMANDER_SECTIONS, jawHinge[2], 52, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. FOUR HEAVY SPRAWLED VOLCANIC LIMBS: leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}
  // Thick continuous joints (radius >= 4.6-6.2 voxels) through elbows/wrists, grounded flush at y = 0!
  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', hipZ: 14, kneeZ: 16, wristZ: 18 },
    { id: 'FR', s: 1, parent: 'torso', hipZ: 14, kneeZ: 16, wristZ: 18 },
    { id: 'BL', s: -1, parent: 'pelvis', hipZ: -16, kneeZ: -18, wristZ: -16 },
    { id: 'BR', s: 1, parent: 'pelvis', hipZ: -16, kneeZ: -18, wristZ: -16 },
  ];

  for (const { id, s, parent, hipZ, kneeZ, wristZ } of limbs) {
    const hipX = s * 14;
    const kneeX = s * 22;
    const wristX = s * 22;

    part(
      `leg_${id}_upper`,
      parent,
      [hipX, 22, hipZ],
      [evenLo(Math.min(hipX, kneeX) - 7), evenLo(12), evenLo(Math.min(hipZ, kneeZ) - 7)],
      [Math.max(hipX, kneeX) + 7, 30, Math.max(hipZ, kneeZ) + 7],
      ({ point, rod }) => {
        rod(
          [
            [hipX, 22, hipZ, 5.8],
            [s * 18, 20, Math.round((hipZ + kneeZ) * 0.5), 5.4],
            [kneeX, 17, kneeZ, 5.0],
          ],
          shadeLimbScale
        );
        fillEllipsoid(point, kneeX, 17, kneeZ, 5.0, 4.2, 5.0, shadeLimbScale);
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [kneeX, 17, kneeZ],
      [evenLo(kneeX - 7), evenLo(4), evenLo(Math.min(kneeZ, wristZ) - 7)],
      [kneeX + 7, 22, Math.max(kneeZ, wristZ) + 7],
      ({ point, rod }) => {
        rod(
          [
            [kneeX, 17, kneeZ, 5.0],
            [wristX, 12, Math.round((kneeZ + wristZ) * 0.5), 4.8],
            [wristX, 7, wristZ, 4.6],
          ],
          shadeLimbScale
        );
        fillEllipsoid(point, wristX, 7, wristZ, 4.6, 3.6, 4.6, shadeLimbScale);
      }
    );

    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      [wristX, 7, wristZ],
      [evenLo(wristX - 9), 0, evenLo(wristZ - 8)],
      [wristX + 9, 11, wristZ + 12],
      ({ point, rod }) => {
        // Thick multi-layered wrist cuff transitioning smoothly into broad volcanic foot
        rod(
          [
            [wristX, 9, wristZ, 4.6],
            [wristX, 5, wristZ + 1, 5.4],
            [wristX, 3, wristZ + 2, 6.0],
          ],
          shadeLimbScale
        );
        // Flat callused sole sitting flush at y = 0..2 (survives LOD1 step=2 at y = 0)
        for (let z = wristZ - 5; z <= wristZ + 7; z++) {
          for (let x = wristX - 6; x <= wristX + 6; x++) {
            const dx = (x - wristX) / 6.5;
            const dz = (z - (wristZ + 1.5)) / 6.5;
            if (dx * dx + dz * dz <= 1) {
              point(x, 0, z, PAL.solePad);
              point(x, 1, z, PAL.solePad);
              point(x, 2, z, shadeLimbScale(x, 2, z));
            }
          }
        }
        // Four heavy obsidian-ivory claws protruding forward (+Z)
        for (const tx of [-4.2, -1.4, 1.4, 4.2]) {
          const zStart = wristZ + (Math.abs(tx) > 3 ? 5.8 : 7.0);
          rod(
            [
              [wristX + tx, 2.4, zStart, 1.3],
              [wristX + tx, 1.8, zStart + 2.2, 1.0],
              [wristX + tx, 0.9, zStart + 3.8, 0.7],
            ],
            (x, y, z) => (z >= zStart + 2.6 ? PAL.clawTip : PAL.clawObs)
          );
        }
      }
    );
  }

  return rigHandle.complete();
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  const inst = new IsekaiMonsterEcologyArchetypeBase({
    id: ASSET_ID,
    name: '熔炉岩浆火蜥蜴',
    nameEn: 'Magma-Crucible Flame-Veined Salamander',
    lore: '迷宫第六层熔岩坩埚沿岸潜行的黑曜石重鳞四足火蜥蜴，背脊熔岩裂纹与油囊可喷吐灼热炎息，四足厚腕紧抓焦岩，粗壮炎尾横扫生火。',
    tags: ['monster', 'isekai_ecology', 'salamander', 'fire_reptile', 'stratum_6'],
    icon: `icon_${ASSET_ID}`,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    combatStats: {
      level: 8,
      maxHp: 104,
      ac: 18,
      speed: 9.0,
      abilities: { STR: 19, DEX: 13, CON: 18, INT: 5, WIS: 12, CHA: 7 },
      actions: ['attack_bite', 'attack_breath', 'attack_tail_sweep', 'roar'],
      xpReward: 620,
    },
    primaryStratumIndex: 6,
    habitatStrata: ['stratum_6_magma_abyss_crucible'],
    dietCategory: 'carnivore',
    trophicTier: 4,
    preyIds: [],
    predatorIds: [],
    circadianHabit: 'subterranean_aseasonal',
    magicStoneTier: 'A',
    ecologicalWeaknesses: [
      {
        id: 'wk_salamander_chill_quench',
        mechanismType: 'frost_quench_oil_glands',
        triggerTags: ['ice', 'frost', 'cold_water'],
        requiredToolOrElement: 'frost_flask',
        checkSkill: '自然',
        checkDc: 15,
        damageMultiplier: 1.6,
      },
    ],
  });
  inst.sizeTier = 'large';
  return inst;
}

export const MOTION_PROFILE = SALAMANDER_MOTION_PROFILE;
export const MOTION_FIT = SALAMANDER_MOTION_FIT;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '熔炉岩浆火蜥蜴',
  nameEn: 'Magma-Crucible Flame-Veined Salamander',
  category: 'monster',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['monster', 'isekai_ecology', 'salamander', 'fire_reptile', 'stratum_6']),
  motionProfile: SALAMANDER_MOTION_PROFILE,
  availableActions: SALAMANDER_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
