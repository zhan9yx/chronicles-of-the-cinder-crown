import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "lizardfolk_reptile",
  archetype: "avian_percher_and_raptor",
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
        -0.119,
        0.034,
        0.068
      ],
      "max": [
        -0.102,
        0.068,
        0.119
      ]
    },
    "center": [
      -0.1105,
      0.051,
      0.0935
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.017,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8d92e",
    "eyelidHex": "#4a523c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8d92e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.119,
        0.034,
        0.068
      ],
      "max": [
        0.136,
        0.068,
        0.119
      ]
    },
    "center": [
      0.1275,
      0.051,
      0.0935
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.017,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8d92e",
    "eyelidHex": "#4a523c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8d92e",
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


export const ASSET_ID = 'c2_mon_petrifying_crest_cockatrice';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
export const VOXEL_SIZE = 0.017;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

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
      min: Object.freeze([-0.119, 0.017, 0.051]),
      max: Object.freeze([-0.051, 0.085, 0.136]),
    }),
    center: Object.freeze([-0.0935, 0.051, 0.0935]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.017,
    pupilShape: 'VerticalSlit',
    irisHex: '#e8d92e',
    eyelidHex: '#4a523c',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.068, 0.017, 0.051]),
      max: Object.freeze([0.136, 0.085, 0.136]),
    }),
    center: Object.freeze([0.1105, 0.051, 0.0935]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.017,
    pupilShape: 'VerticalSlit',
    irisHex: '#e8d92e',
    eyelidHex: '#4a523c',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  archetype: 'avian_winged',
  idle: 'prowl',
  wingLag: 0.56,
  glideRatio: 0.36,
  strideHz: 1.55,
  sway: 0.052,
  bob: 0.024,
  headBob: 0.055,
  jawOpen: 0.52,
  availableActions: AVAILABLE_ACTIONS,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'beak_tip',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 17 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'tail_stinger',
      bone: 'tail_3',
      at: Object.freeze([0, 2 * VOXEL_SIZE, -16 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  featherDark: 0x2b282d,
  featherMid: 0x423c42,
  featherTeal: 0x265d53,
  featherSheen: 0x377e6d,
  hackleCopper: 0x9e5c2a,
  hackleGold: 0xc97f38,
  crestDeep: 0x9e1b22,
  crestBright: 0xd92e34,
  crestGlow: 0xff6e4a,
  beakLight: 0xdcc58f,
  beakMid: 0xb09660,
  beakTip: 0x423627,
  eyeGlow: 0xd4ff38,
  eyeRim: 0x1a171c,
  gum: 0x344226,
  palate: 0x4a1c25,
  tongue: 0xc9424b,
  wingBone: 0x3e322c,
  wingMembrane: 0x523d3c,
  wingVein: 0x70544e,
  pinionGold: 0xb58948,
  scaleDark: 0x1a332d,
  scaleMid: 0x244e41,
  scaleBright: 0x336e5a,
  bellyPale: 0xc2bc8c,
  bellySeam: 0x918c62,
  venomGlow: 0xa4ff42,
  shankGold: 0xb58d46,
  shankDark: 0x87652e,
  talon: 0x231f22,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function plumageShade(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  if (z >= 10 && z <= 22 && ny > -0.2) {
    return (z + Math.abs(x)) % 3 === 0 ? PAL.hackleGold : PAL.hackleCopper;
  }
  if (ny > 0.35) return n > 0.55 ? PAL.featherSheen : PAL.featherTeal;
  return n > 0.65 ? PAL.featherMid : PAL.featherDark;
}

function serpentTailShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  if (ny < -0.45 && Math.abs(nx) < 0.72) {
    return Math.abs(z) % 3 === 0 ? PAL.bellySeam : PAL.bellyPale;
  }
  if (ny > 0.65 && Math.abs(nx) < 0.35) {
    return Math.abs(z) % 4 === 0 ? PAL.crestBright : PAL.scaleDark;
  }
  return n > 0.65 ? PAL.scaleBright : n < 0.25 ? PAL.scaleDark : PAL.scaleMid;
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

function buildProfiles() {
  // Unified continuous spine from serpent tail tip (-68) through feathered pelvis/torso to neck (+27)
  const spine = axialProfile([
    [-68, 22.0, 1.2, 1.2],
    [-60, 20.0, 2.2, 2.2],
    [-52, 19.0, 3.0, 3.0],
    [-44, 19.5, 4.0, 3.8],
    [-38, 20.5, 4.8, 4.6],
    [-30, 22.0, 5.8, 5.4],
    [-24, 24.0, 6.8, 6.2],
    [-16, 26.5, 7.8, 7.0],
    [-10, 29.0, 8.6, 7.6],
    [-4, 31.0, 9.6, 8.4],
    [0, 33.5, 10.2, 9.0],
    [6, 39.0, 11.4, 10.2],
    [12, 44.5, 10.6, 9.4],
    [15, 48.0, 8.0, 7.4],
    [18, 52.5, 6.2, 5.8],
    [21, 56.5, 5.4, 5.2],
    [24, 60.5, 5.0, 4.8],
    [27, 63.0, 4.8, 4.6],
  ]);

  // Cockatrice skull tapering into hooked avian raptor beak along +Z (z = 18..43)
  const head = axialProfile([
    [18, 61.0, 4.8, 4.6],
    [23, 64.0, 6.2, 6.0],
    [28, 65.0, 6.6, 6.2],
    [33, 63.8, 5.0, 4.8],
    [37, 62.6, 3.2, 3.4],
    [41, 61.6, 1.8, 2.2],
    [43, 60.8, 1.2, 1.4],
  ]);

  return { spine, head };
}

// Helper to sculpt one chord-filled wing segment with shared hinge lines along X
function fillWingChord(draw, side, xStart, xEnd, yStart, yEnd, zLeadStart, zLeadEnd, chordStart, chordEnd, primaryTip = false) {
  const steps = Math.abs(xEnd - xStart);
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(xStart + (xEnd - xStart) * t);
    const yLead = yStart + (yEnd - yStart) * t;
    const zLead = zLeadStart + (zLeadEnd - zLeadStart) * t;
    const chord = chordStart + (chordEnd - chordStart) * t;
    const zTrail = zLead - chord;

    // Leading-edge wing spar / covert ridge
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        draw.point(x, Math.round(yLead + dy), Math.round(zLead + dz), dy > 0 ? PAL.featherTeal : PAL.wingBone);
      }
    }

    // Chord-by-chord feather & membrane surface
    const z0 = Math.floor(zTrail);
    const z1 = Math.ceil(zLead);
    for (let z = z0; z <= z1; z++) {
      const cz = (zLead - z) / Math.max(1, chord); // 0 = leading edge, 1 = trailing edge
      // Primary feather notches at the trailing edge of outer wing
      if (primaryTip && cz > 0.65 && i % 3 === 1) continue;
      const camberY = Math.round(yLead + Math.sin(cz * Math.PI) * 1.4 - cz * 3.2);
      const isPinion = cz > 0.72;
      const isVein = i % 4 === 0;
      const col = isPinion
        ? primaryTip
          ? PAL.pinionGold
          : PAL.featherSheen
        : cz < 0.28
          ? PAL.featherTeal
          : isVein
            ? PAL.wingVein
            : PAL.wingMembrane;
      draw.point(x, camberY, z, col);
      if (cz < 0.4) {
        draw.point(x, camberY + 1, z, PAL.featherDark);
      }
    }
  }
}

function buildCockatriceRig(id = ASSET_ID, ctx = {}) {
  const { spine, head } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  const mouth = oralSculpt(head, {
    hinge: [0, 61, 27],
    lip: (z) => 61.2 - 0.05 * (z - 27),
    tip: 41,
    skin: (x, y, z, ny) => {
      if (z >= 32) return z >= 39 ? PAL.beakTip : ny > 0.2 ? PAL.beakLight : PAL.beakMid;
      return plumageShade(x, y, z, ny);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Joint socket plugs along continuous spine & 4-segment serpent tail
  const plugPelvisTorso = loftSocketPlug(spine, 0, -1, 0.4, 3);
  const plugTorsoNeck0 = loftSocketPlug(spine, 14, -1, 0.42, 3);
  const plugNeck0Neck1 = loftSocketPlug(spine, 21, -1, 0.42, 3);
  const plugNeck1Head = loftSocketPlug(head, 26, -1, 0.4, 3);
  const plugTail0 = loftSocketPlug(spine, -10, 1, 0.42, 3);
  const plugTail1 = loftSocketPlug(spine, -24, 1, 0.42, 3);
  const plugTail2 = loftSocketPlug(spine, -38, 1, 0.42, 3);
  const plugTail3 = loftSocketPlug(spine, -52, 1, 0.42, 3);

  const kernel = rig(id, VOXEL_SIZE, 'winged_drake', ctx, {
    oral: mouth.meta,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });



  const _cockTable = [[0x2b282d, 'feather'], [0x423c42, 'feather'], [0x265d53, 'feather'], [0x377e6d, 'feather'], [0x9e5c2a, 'feather'], [0xc97f38, 'feather'], [0xb58948, 'feather'], [0x9e1b22, 'skin_living'], [0xd92e34, 'skin_living'], [0xff6e4a, 'skin_living'], [0x344226, 'skin_living'], [0x4a1c25, 'skin_living'], [0xc9424b, 'skin_living'], [0xdcc58f, 'plaster'], [0xb09660, 'plaster'], [0x423627, 'plaster'], [0x231f22, 'plaster'], [0x3e322c, 'scale'], [0x523d3c, 'scale'], [0x70544e, 'scale'], [0x1a332d, 'scale'], [0x244e41, 'scale'], [0x336e5a, 'scale'], [0xc2bc8c, 'scale'], [0x918c62, 'scale'], [0xb58d46, 'scale'], [0x87652e, 'scale'], [0xa4ff42, 'emissive_rune']];
  const _origBone = kernel.bone.bind(kernel);
  kernel.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');
      const primary = /tail|leg|shin|foot/.test(bn) ? 'scale' : 'feather';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = sculptFn(g, ...rest);
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          let bestDist = Infinity;
          let mk = primary;
          const r = (rgb >> 16) & 255, gr = (rgb >> 8) & 255, b = rgb & 255;
          for (let j = 0; j < _cockTable.length; j += 1) {
            const hx = _cockTable[j][0];
            const dr = r - ((hx >> 16) & 255), dg = gr - ((hx >> 8) & 255), db = b - (hx & 255);
            const d = dr * dr + dg * dg + db * db;
            if (d < bestDist) { bestDist = d; mk = _cockTable[j][1]; }
          }
          if (mk !== primary) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, draw);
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

  const part = sculptorWithEyeMat(kernel);

  // 1. PELVIS (feathered-to-scaled transition rump)
  part('pelvis', 'root', [0, 30, -5], [-12, 20, -13], [12, 43, 5], (draw) => {
    draw.loft(spine, -10, 0, (x, y, z, ny, nx) => (z < -5 ? serpentTailShade(x, y, z, ny, nx) : plumageShade(x, y, z, ny)));
    const [cy, rx, ry] = spine(0);
    const caps = [[ 1, 0.84 ], [ 2, 0.60 ], [ 3, 0.30 ]];
    for (const [cz, sc] of caps) {
      const crx = Math.max(1, rx * sc);
      const cry = Math.max(1, ry * sc);
      for (let x = -Math.floor(crx); x <= Math.floor(crx); x++) {
        const dy = cry * Math.sqrt(Math.max(0, 1 - (x / crx) ** 2));
        for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y++) {
          const c = plumageShade(x, y, cz, (y - cy) / cry);
          if (c != null) draw.point(x, y, cz, c);
        }
      }
    }
  });

  // 2. TORSO (broad rooster breast + iridescent mantle)
  part('torso', 'pelvis', [0, 35, 2], [-14, 24, -8], [14, 56, 17], (draw) => {
    plugPelvisTorso.draw(draw.loft, PAL.featherDark);
    draw.loft(spine, 0, 14, plumageShade);
  });

  // 3. NECK_0 & NECK_1 (sweeping rooster hackle neck)
  part('neck_0', 'torso', [0, 47, 14], [-9, 41, 7], [9, 63, 23], (draw) => {
    plugTorsoNeck0.draw(draw.loft, PAL.featherDark);
    draw.loft(spine, 14, 21, plumageShade);
  });

  part('neck_1', 'neck_0', [0, 56, 21], [-8, 50, 14], [8, 69, 29], (draw) => {
    plugNeck0Neck1.draw(draw.loft, PAL.hackleCopper);
    draw.loft(spine, 21, 27, plumageShade);
  });

  // 4. HEAD (oralSculpt hooked beak + serrated crimson petrifying rooster comb + hypnotic eyes)
  part('head', 'neck_1', [0, 63, 26], [-10, 56, 18], [10, 80, 45], (draw) => {
    plugNeck1Head.draw(draw.loft, PAL.hackleCopper);
    draw.loft(head, 23, 43, mouth.upper);
    mouth.dentition(draw, true);
    for (let z = 27; z <= 29; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 59; y <= 63; y += 1) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 32; z <= 36; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const yRoof = 61 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 61; y < yRoof; y += 1) draw.clear(x, y, z);
        draw.point(x, yRoof, z, ax <= 1 ? PAL.palate : PAL.beakMid);
      }
    }

    // Hooked downward raptor beak tip
    draw.rod(
      [
        [0, 61, 41, 1.3],
        [0, 58, 43, 0.8],
      ],
      PAL.beakTip,
    );

    // Petrifying serrated crimson rooster comb along crown (y = 69..79, z = 20..34)
    for (let z = 20; z <= 34; z++) {
      const lobe = Math.sin(((z - 20) / 14) * Math.PI * 3.5);
      const topY = Math.round(74 + Math.max(0, lobe) * 4.5);
      for (let y = 69; y <= topY; y++) {
        const col = y >= topY - 1 ? PAL.crestGlow : y >= 73 ? PAL.crestBright : PAL.crestDeep;
        draw.point(0, y, z, col);
        if (y <= 72) {
          draw.point(-1, y, z, PAL.crestDeep);
          draw.point(1, y, z, PAL.crestDeep);
        }
      }
    }

    // Symmetric glowing lime-green petrifying eyes ('eye_cornea') aligned to even lodStep: 2 bins
    // Head lo=[-10, 56, 18]: x bins are [-6,-5] and [4,5]; clear forward sightlines so zero black/recessed eye in +Z
    for (const [x0, x1] of [[-6, -5], [4, 5]]) {
      for (let z = 29; z <= 35; z++) {
        for (let y = 64; y <= 67; y++) {
          for (let x = x0; x <= x1; x++) {
            const isEye = y >= 65 && y <= 66 && z >= 30 && z <= 33;
            if (isEye) {
              draw.point(x, y, z, PAL.eyeGlow, 'eye_cornea');
            } else if (z >= 34 && y >= 65 && y <= 66) {
              draw.clear(x, y, z);
            } else if (z <= 29) {
              draw.point(x, y, z, PAL.eyeRim, 'eyelid_skin');
            }
          }
        }
      }
      // Also clear outer edge at z=34..35 so no brow/cheek shadow hides the glowing eye from +Z or 3/4
      for (let z = 34; z <= 35; z++) {
        for (let y = 65; y <= 66; y++) {
          draw.clear(x0 < 0 ? x0 - 1 : x1 + 1, y, z);
        }
      }
      // Mirror glowing eye onto outer cheek layer for crisp +X side readability
      const xOut = x0 < 0 ? x0 - 1 : x1 + 1;
      for (let z = 30; z <= 32; z++) {
        for (let y = 65; y <= 66; y++) {
          draw.point(xOut, y, z, PAL.eyeGlow, 'eye_cornea');
        }
      }
    }
  });

  // 5. JAW (independent lower beak + hanging crimson wattle)
  part('jaw', 'head', [0, 61, 27], [-7, 52, 25], [7, 63, 42], (draw) => {
    draw.loft(head, 26, 41, mouth.lower);
    mouth.dentition(draw, false);
    for (let z = 32; z <= 36; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const yTop = 61 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = yTop + 1; y <= 62; y += 1) draw.clear(x, y, z);
        draw.point(x, yTop, z, ax <= 1 && yTop >= 59 ? PAL.tongue : PAL.beakMid);
      }
    }
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.837, 61, 27, 1], [1.837, 61, 27, 1]], mouth.meta.gum);
    // Hanging crimson rooster wattles below throat
    for (const side of [-1, 1]) {
      fillBox(draw, side * 2, 54, 28, side * 2, 58, 31, (x, y) => (y <= 55 ? PAL.crestGlow : PAL.crestBright));
    }
  });

  // 6. FOUR-SEGMENT FOLDING WINGS: wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const sx = side * 10;
    const ix = side * 17;
    const wx = side * 28;
    const tx = side * 40;
    const ex = side * 54;

    part(
      `wing_${tag}_shoulder`,
      'torso',
      [sx, 44, 6],
      [Math.min(sx, ix) - 2, 36, -8],
      [Math.max(sx, ix) + 2, 52, 11],
      (draw) => {
        fillWingChord(draw, side, sx, ix, 44, 46, 7, 8, 11, 14, false);
      },
    );

    part(
      `wing_${tag}_inner`,
      `wing_${tag}_shoulder`,
      [ix, 46, 8],
      [Math.min(ix, wx) - 2, 36, -12],
      [Math.max(ix, wx) + 2, 55, 12],
      (draw) => {
        fillWingChord(draw, side, ix, wx, 46, 49, 8, 9, 14, 17, false);
      },
    );

    part(
      `wing_${tag}_wrist`,
      `wing_${tag}_inner`,
      [wx, 49, 9],
      [Math.min(wx, ex) - 2, 36, -14],
      [Math.max(wx, ex) + 2, 59, 13],
      (draw) => {
        fillWingChord(draw, side, wx, tx, 49, 51, 9, 8, 17, 16, false);
        fillWingChord(draw, side, tx, ex, 51, 48, 8, 2, 16, 6, true);
        // Alula wrist spur claw
        draw.rod(
          [
            [wx, 50, 9, 1.3],
            [wx + side * 2, 52, 12, 0.8],
          ],
          PAL.talon,
        );
      },
    );
  }

  // 7. FOUR-SEGMENT SCALED SERPENT TAIL: tail_0 -> tail_1 -> tail_2 -> tail_3
  part('tail_0', 'pelvis', [0, 29, -10], [-10, 16, -26], [10, 39, -2], (draw) => {
    plugTail0.draw(draw.loft, PAL.scaleDark);
    draw.loft(spine, -24, -10, serpentTailShade);
  });

  part('tail_1', 'tail_0', [0, 24, -24], [-8, 14, -40], [8, 33, -17], (draw) => {
    plugTail1.draw(draw.loft, PAL.scaleDark);
    draw.loft(spine, -38, -24, serpentTailShade);
  });

  part('tail_2', 'tail_1', [0, 20, -38], [-7, 13, -54], [7, 28, -32], (draw) => {
    plugTail2.draw(draw.loft, PAL.scaleDark);
    draw.loft(spine, -52, -38, serpentTailShade);
  });

  part('tail_3', 'tail_2', [0, 19, -52], [-5, 14, -71], [5, 29, -46], (draw) => {
    plugTail3.draw(draw.loft, PAL.scaleDark);
    draw.loft(spine, -68, -52, serpentTailShade);
    // Venomous barbed serpent tail stinger tip
    draw.rod(
      [
        [0, 22, -67, 1.3],
        [0, 26, -70, 0.8],
      ],
      PAL.venomGlow,
    );
  });

  // 8. AVIAN TALONED LEGS & GROUNDED FEET: leg_L/R_upper -> leg_L/R_lower -> foot_L/R
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const lx = side * 8;

    part(`leg_${tag}_upper`, 'pelvis', [lx, 29, -3], [lx - 5, 15, -8], [lx + 5, 33, 6], (draw) => {
      draw.rod(
        [
          [lx, 30, -3, 4.2],
          [lx, 23, 0, 3.4],
          [lx, 17, 2, 2.6],
        ],
        PAL.featherDark,
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 17, 2], [lx - 4, 4, -5], [lx + 4, 19, 6], (draw) => {
      draw.rod(
        [
          [lx, 17, 2, 2.3],
          [lx, 11, 0, 2.0],
          [lx, 5, -1, 1.9],
        ],
        PAL.shankGold,
      );
      // Rooster heel spur
      draw.rod(
        [
          [lx, 9, -1, 1.0],
          [lx - side * 1, 8, -4, 0.7],
        ],
        PAL.talon,
      );
    });

    // Three-forward + one-rear avian taloned foot grounded flat on exact y === 0
    part(`foot_${tag}`, `leg_${tag}_lower`, [lx, 5, -1], [lx - 6, 0, -7], [lx + 6, 7, 10], (draw) => {
      // Central avian foot pad touching y = 0..4
      fillBox(draw, lx - 2, 0, -2, lx + 2, 4, 2, (x, y) => (y === 0 ? PAL.shankDark : PAL.shankGold));
      // Three splayed forward toes with razor talons on y = 0..1
      for (const [dx, dz] of [
        [-3, 7],
        [0, 9],
        [3, 7],
      ]) {
        draw.rod(
          [
            [lx, 1, 1, 1.2],
            [lx + dx, 1, dz - 2, 1.0],
          ],
          PAL.shankGold,
        );
        fillBox(draw, lx + dx, 0, dz - 1, lx + dx, 1, dz, PAL.talon);
        fillBox(draw, lx + dx, 0, 2, lx + dx, 0, dz - 2, PAL.shankDark);
      }
      // Rear hallux claw on y = 0..1
      fillBox(draw, lx, 0, -6, lx, 1, -2, (x, y, z) => (z <= -5 ? PAL.talon : PAL.shankDark));
    });
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildCockatriceRig(ASSET_ID, ctx);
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
  name: '石化冠鸡蛇兽',
  nameEn: 'Petrifying Crest Cockatrice',
  rigCategory: 'winged_drake',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildCockatriceRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '石化冠鸡蛇兽',
  nameEn: 'Petrifying Crest Cockatrice',
  lore: '顶生锯齿状石化绯红鸡冠、兼具猛禽钩喙与四段折翼的蛇尾异兽，能借滞后折翼振风扑击，并甩动四节毒鳞蛇尾横扫猎物。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['monster', 'isekai_ecology', 'cockatrice', 'winged_drake', 'avian_winged', 'serpent_tail']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 144,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['feather', 'scale', 'plaster', 'skin_living', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'winged_drake',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'petrifying_crest_cockatrice',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: MONSTER_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
