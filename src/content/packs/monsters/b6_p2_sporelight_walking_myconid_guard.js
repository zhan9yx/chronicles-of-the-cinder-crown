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
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "botanical_treant_mandrake",
  archetype: "heavy_biped",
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
      eyelidHex: "#4b5a46",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#7ef2c8",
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
        -0.102,
        -0.017,
        0.102
      ],
      "max": [
        -0.051,
        0.051,
        0.17
      ]
    },
    "center": [
      -0.0765,
      0.017,
      0.153
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.017,
    "pupilShape": "Round",
    "irisHex": "#38e8f5",
    "eyelidHex": "#3a4c5e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38e8f5",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.068,
        -0.017,
        0.102
      ],
      "max": [
        0.119,
        0.051,
        0.17
      ]
    },
    "center": [
      0.0935,
      0.017,
      0.153
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.017,
    "pupilShape": "Round",
    "irisHex": "#38e8f5",
    "eyelidHex": "#3a4c5e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38e8f5",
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


export const ASSET_ID = 'c2_mon_sporelight_walking_myconid_guard';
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
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.102, -0.017, 0.102]),
      max: Object.freeze([-0.051, 0.051, 0.17]),
    }),
    center: Object.freeze([-0.0765, 0.017, 0.153]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.017,
    pupilShape: 'Round',
    irisHex: '#38e8f5',
    eyelidHex: '#3a4c5e',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.068, -0.017, 0.102]),
      max: Object.freeze([0.119, 0.051, 0.17]),
    }),
    center: Object.freeze([0.0935, 0.017, 0.153]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.017,
    pupilShape: 'Round',
    irisHex: '#38e8f5',
    eyelidHex: '#3a4c5e',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'club_overhead',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'humanoid',
  archetype: 'biped',
  idle: 'guard',
  handAction: 'spear',
  shield: true,
  strideHz: 1.18,
  sway: 0.042,
  stanceRoll: 0.024,
  bob: 0.018,
  headBob: 0.032,
  jawOpen: 0.42,
  availableActions: AVAILABLE_ACTIONS,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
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
      id: 'spear_tip',
      bone: 'weapon_R',
      at: Object.freeze([0, 31 * VOXEL_SIZE, 25 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'shield_center',
      bone: 'shield_L',
      at: Object.freeze([-6 * VOXEL_SIZE, 1 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'spore_mouth',
      bone: 'head',
      at: Object.freeze([0, -5 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  stalkLight: 0xe2dac6,
  stalkMid: 0xcbc1a8,
  stalkShade: 0xa69b82,
  stalkGroove: 0x7d735d,
  rootDark: 0x5c5243,
  rootDeep: 0x433b30,
  capDeep: 0x24285a,
  capMid: 0x353b7e,
  capLight: 0x4b53a2,
  capRim: 0x5b4ea8,
  spotGlow: 0x62f4ff,
  spotCore: 0xaefbff,
  gillGlow: 0x55dff0,
  gillPale: 0x9cecf5,
  gillDeep: 0x2b3f66,
  sporeGum: 0x6d3a6a,
  sporePalate: 0x3d2048,
  sporeTongue: 0x74b5db,
  eyeGlow: 0x7cf8ff,
  eyeRim: 0x1d2042,
  haftDark: 0x4b382a,
  haftMid: 0x6c523c,
  sinewWrap: 0x8d7b60,
  crystalDeep: 0x2489b5,
  crystalMid: 0x4ae0fa,
  crystalBright: 0x9af6ff,
  crystalCore: 0xd9feff,
  shieldRim: 0x554336,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function stalkShade(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  const rib = Math.sin(x * 0.75 + z * 0.35);
  if (rib < -0.58) return PAL.stalkGroove;
  if (ny > 0.55) return n > 0.5 ? PAL.stalkLight : PAL.stalkMid;
  if (ny < -0.5) return PAL.stalkShade;
  return n > 0.68 ? PAL.stalkLight : n < 0.25 ? PAL.stalkShade : PAL.stalkMid;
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

function fillEllipsoid({ point }, cx, cy, cz, rx, ry, rz, shadeFn) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  for (let z = iz0; z <= iz1; z++) {
    const dz = (z - cz) / rz;
    for (let y = iy0; y <= iy1; y++) {
      const dy = (y - cy) / ry;
      for (let x = ix0; x <= ix1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = typeof shadeFn === 'function' ? shadeFn(x, y, z, dx, dy, dz) : shadeFn;
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function buildProfiles() {
  // Continuous sturdy fungal stalk profile from pelvis (-12) through torso (+4) to neck (+12)
  const spine = axialProfile([
    [-12, 30, 8.5, 6.0],
    [-8, 32, 11.2, 7.6],
    [-4, 36, 12.2, 8.8],
    [0, 44, 13.0, 10.6],
    [3, 51, 12.6, 10.2],
    [6, 56, 8.8, 6.8],
    [9, 60, 7.2, 5.8],
    [12, 64, 6.6, 5.4],
  ]);

  // Spore-neck head core continuing along +Z into the projecting spore-mouth snout (z = 2..22)
  const head = axialProfile([
    [2, 62.0, 6.2, 5.4],
    [6, 65.0, 8.2, 7.0],
    [10, 66.0, 9.0, 7.6],
    [14, 65.2, 8.4, 7.0],
    [18, 63.8, 6.8, 5.8],
    [21, 62.8, 4.6, 4.2],
    [23, 62.2, 3.0, 3.0],
  ]);

  return { spine, head };
}

function buildMyconidGuardRig(id = ASSET_ID, ctx = {}) {
  const { spine, head } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Spore-emitting / vocalizing oral cavity carved into the fungal neck-head
  const mouth = oralSculpt(head, {
    hinge: [0, 61, 10],
    lip: (z) => 61.2 + 0.06 * (z - 10),
    tip: 22,
    skin: (x, y, z, ny) => stalkShade(x, y, z, ny),
    gum: PAL.sporeGum,
    palate: PAL.sporePalate,
    tongue: PAL.sporeTongue,
  });

  const plugPelvisTorso = loftSocketPlug(spine, -4, -1, 0.38, 3);
  const plugTorsoNeck = loftSocketPlug(spine, 6, -1, 0.42, 3);
  const plugNeckHead = loftSocketPlug(head, 9, -1, 0.4, 3);

  const kernel = rig(id, VOXEL_SIZE, 'biped', ctx, {
    oral: { ...mouth.meta, back: 10, tip: 20 },
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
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

  // 1. PELVIS (lower stalk base + fibrous root-frill skirt)
  part('pelvis', 'root', [0, 31, -4], [-15, 22, -15], [15, 40, 6], (draw) => {
    draw.loft(spine, -12, -3, (x, y, z, ny) => {
      if (y <= 28) return hash3(x, y, z) > 0.55 ? PAL.rootDark : PAL.stalkGroove;
      if (y % 7 === 0 && (x * x + z * z) > 36) return PAL.gillDeep;
      return stalkShade(x, y, z, ny);
    });

    // Layered mycelial belt-ring & hanging root tendrils
    fillEllipsoid(draw, 0, 31, -4, 12.6, 2.4, 9.2, (x, y, z, dx, dy, dz) => {
      if (dx * dx + dz * dz < 0.55) return null;
      return (x + z) % 3 === 0 ? PAL.gillGlow : PAL.capMid;
    });
    for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * Math.PI * 2;
      const rx = Math.round(Math.cos(ang) * 10.5);
      const rz = Math.round(-4 + Math.sin(ang) * 7.5);
      __w16cSweep(draw.point, 
        [
          [rx, 30, rz, 1.4],
          [rx, 24, rz, 0.9],
        ],
        a % 2 === 0 ? PAL.rootDark : PAL.stalkShade,
      );
    }
  });

  // 2. TORSO (robust striated fungal stalk + bioluminescent mycelial veins + shelf-fungi)
  part('torso', 'pelvis', [0, 39, -1], [-17, 29, -13], [17, 62, 12], (draw) => {
    plugPelvisTorso.draw(draw.loft, PAL.stalkShade);
    // Wave-16C: 6 sculpted glowing mycelial tendrils ascending the stalk
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      __w16cSweep(draw.point, [
        [c * 9.5, 34, sn * 9.5, 1.05],
        [c * 8.4, 44, sn * 8.4, 0.95],
        [c * 7.6, 54, sn * 7.6, 0.85],
      ], i % 2 === 0 ? PAL.gillGlow : PAL.capRim);
    }
    draw.loft(spine, -4, 6, (x, y, z, ny) => {
      // Glowing cyan mycelial veins pulsing up the stalk torso
      if (Math.abs(Math.sin(x * 0.45 + y * 0.22)) > 0.92 && z > -2) {
        return PAL.gillGlow;
      }
      return stalkShade(x, y, z, ny);
    });

    // Bioluminescent back shelf-fungi tiers
    for (const [sy, rad] of [
      [42, 7.5],
      [49, 9.2],
      [55, 6.8],
    ]) {
      fillEllipsoid(draw, 0, sy, -7, rad, 2.1, 4.5, (x, y, z, dx, dy) => {
        if (dy < -0.15) return PAL.gillGlow;
        return hash3(x, y, z) > 0.8 ? PAL.spotGlow : PAL.capMid;
      });
    }
  });

  // Wave-16C: Extra bioluminescent stalk mycelial ribs on torso via sweepTransportTube
  // 3. NECK (thick fungal collar with radiating gill-ruff)
  part('neck', 'torso', [0, 56, 4], [-12, 50, -3], [12, 68, 14], (draw) => {
    plugTorsoNeck.draw(draw.loft, PAL.stalkShade);
    draw.loft(spine, 5, 12, (x, y, z, ny) => stalkShade(x, y, z, ny));

    // Glowing gill-frill annulus around the neck
    fillEllipsoid(draw, 0, 58, 5, 10.6, 2.2, 8.8, (x, y, z, dx, dy, dz) => {
      const r2 = dx * dx + dz * dz;
      if (r2 < 0.45) return null;
      const ang = Math.atan2(dz, dx);
      return Math.sin(ang * 14) > 0 ? PAL.gillGlow : PAL.gillDeep;
    });
  });

  // 4. HEAD (oralSculpt upper spore-mouth + glowing eyes + broad bioluminescent mushroom cap & gills)
  part('head', 'neck', [0, 66, 9], [-24, 56, -13], [24, 93, 27], (draw) => {
    plugNeckHead.draw(draw.loft, PAL.stalkShade);
    draw.loft(head, 5, 23, mouth.upper);
    // Internal throat bulkhead (z=9..10) & vaulted palate roof strictly inside spore-head (z=12..17)
    for (let z = 9; z <= 10; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 59; y <= 63; y++) {
          draw.point(x, y, z, z === 10 ? mouth.meta.throat : PAL.stalkShade);
        }
      }
    }
    for (let z = 12; z <= 17; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 62 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 58; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, PAL.sporePalate);
      }
    }
    for (let z = 18; z <= 20; z++) {
      draw.clear(0, 61, z);
    }
    mouth.dentition(draw, true);

    // Option B in-place eye socket: clear old pocket & carve 1-voxel dark backing
    for (const _es of [-1, 1]) {
      for (let _ox = 0; _ox <= 1; _ox++) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            if (typeof draw.clear === 'function') draw.clear(_es * (5 + _ox), 66 + _oy, 17 + _oz);
          }
        }
      }
      for (let _oy = 0; _oy <= 1; _oy++) {
        for (let _oz = -1; _oz <= 1; _oz++) {
          draw.point(_es * (5 - 1), 66 + _oy, 17 + _oz, 0x0e0f12, 1);
        }
      }
    }
    // Glowing cyan eye-nodes ('eye_cornea') & orbital rim ('eyelid_skin') beneath the cap eaves
    for (const side of [-1, 1]) {
      for (let z = 15; z <= 18; z++) {
        for (let y = 65; y <= 68; y++) {
          for (let x = side * 5 - 1; x <= side * 5 + 1; x++) {
            const isEye = z >= 17 && y >= 66 && y <= 67 && Math.abs(x - side * 5) <= 1;
            draw.point(x, y, z, isEye ? PAL.eyeGlow : PAL.eyeRim, isEye ? 'eye_cornea' : 'eyelid_skin');
          }
        }
      }
    }

    // Broad domed bioluminescent mushroom cap (y = 69..92) with sculpted under-cap radial gills
    const capCx = 0;
    const capCz = 7;
    const capBaseY = 69;
    const capTopY = 92;
    for (let y = capBaseY; y <= capTopY; y++) {
      const ty = (y - capBaseY) / (capTopY - capBaseY);
      const bell = Math.cos(ty * Math.PI * 0.5);
      const rx = 22.5 * Math.pow(bell, 0.58) + 1.0;
      const rz = 19.5 * Math.pow(bell, 0.58) + 1.0;
      const innerCut = ty < 0.34 ? 0.56 * (1 - ty / 0.34) : 0;

      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        const z = capCz + dz;
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const x = capCx + dx;
          const r2 = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (r2 > 1.0) continue;

          // Under-cap glowing radial gills (y = 69..74)
          if (y <= capBaseY + 5 && r2 > 0.14 && r2 < 0.92) {
            if (y <= capBaseY + 2 && r2 < innerCut) continue;
            const ang = Math.atan2(dz, dx);
            const lamella = Math.sin(ang * 24);
            if (lamella > -0.15) {
              draw.point(x, y, z, lamella > 0.55 ? PAL.gillPale : PAL.gillGlow);
            } else if (y >= capBaseY + 3) {
              draw.point(x, y, z, PAL.gillDeep);
            }
            continue;
          }

          // Hollow underside center clearing above head loft
          if (y <= capBaseY + 4 && r2 < innerCut) continue;

          // Outer indigo mushroom cap dome with bioluminescent cyan spots
          let col;
          const spotWave = Math.sin(x * 0.52 + z * 0.44) * Math.cos(y * 0.55 - z * 0.38);
          if (r2 > 0.88 && y <= capBaseY + 4) {
            col = PAL.capRim;
          } else if (spotWave > 0.72 && r2 > 0.65) {
            col = spotWave > 0.86 ? PAL.spotCore : PAL.spotGlow;
          } else if (ty > 0.72) {
            col = hash3(x, y, z) > 0.55 ? PAL.capLight : PAL.capMid;
          } else {
            col = hash3(x, y, z) > 0.65 ? PAL.capMid : PAL.capDeep;
          }
          draw.point(x, y, z, col);
        }
      }
    }
  });

  // 5. JAW (independent articulated lower spore-jaw carved by oralSculpt)
  part('jaw', 'head', [0, 61, 10], [-9, 55, 8], [9, 64, 24], (draw) => {
    draw.loft(head, 9, 22, mouth.lower);
    // Contoured internal tongue trough strictly inside lower spore-jaw (z=12..17, x=-2..2)
    for (let z = 12; z <= 17; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = 61 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 64; y++) draw.clear(x, y, z);
        draw.point(x, floorY, z, PAL.sporeTongue);
        for (let y = 56; y < floorY; y++) draw.point(x, y, z, PAL.stalkShade);
      }
    }
    mouth.dentition(draw, false);
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w16cSweep(draw.point, [[-1.455, 61, 10, 1.5], [1.455, 61, 10, 1.5]], mouth.meta.gum);
  });

  // 6. RIGHT SPEAR ARM CHAIN: arm_R_upper -> arm_R_lower -> weapon_R (Independent Crystal Spear)
  part('arm_R_upper', 'torso', [14, 53, 1], [9, 35, -7], [24, 60, 9], (draw) => {
    __w16cSweep(draw.point, 
      [
        [14, 53, 1, 3.8],
        [16, 46, 1, 3.3],
        [17, 38, 2, 3.0],
      ],
      PAL.stalkMid,
    );
    // Bioluminescent shelf-fungus shoulder cap
    fillEllipsoid(draw, 16, 54, 1, 5.8, 3.0, 5.4, (x, y, z, dx, dy) => {
      if (dy < -0.25) return PAL.gillGlow;
      return hash3(x, y, z) > 0.78 ? PAL.spotGlow : PAL.capMid;
    });
  });

  part('arm_R_lower', 'arm_R_upper', [17, 38, 2], [12, 24, -2], [23, 42, 14], (draw) => {
    __w16cSweep(draw.point, 
      [
        [17, 38, 2, 2.9],
        [18, 33, 6, 2.7],
        [18, 29, 9, 2.6],
      ],
      PAL.stalkMid,
    );
    // Fibrous fungal wrist-wrap & three-fingered grasping hand
    fillEllipsoid(draw, 18, 31, 7, 3.1, 2.4, 3.1, PAL.rootDark);
    fillEllipsoid(draw, 18, 28, 10, 2.8, 2.7, 2.9, PAL.stalkLight);
  });

  // Independent Bioluminescent Crystal Spear (`weapon_R`)
  part('weapon_R', 'arm_R_lower', [18, 29, 9], [12, 8, -6], [24, 66, 39], (draw) => {
    // Gnarled wooden/mycelial spear shaft running diagonally forward-upward
    __w16cSweep(draw.point, 
      [
        [18, 11, -3, 1.5],
        [18, 29, 9, 1.6],
        [18, 46, 22, 1.5],
      ],
      PAL.haftMid,
    );
    // Sinew grip bindings & rear counterweight cap
    fillEllipsoid(draw, 18, 11, -3, 2.2, 2.4, 2.2, PAL.crystalDeep);
    fillBox(draw, 16, 26, 7, 20, 32, 11, (x, y) => (y % 2 === 0 ? PAL.sinewWrap : PAL.haftDark));

    // Glowing fungal collar & lantern ring below the crystal spearhead
    fillEllipsoid(draw, 18, 46, 22, 3.6, 2.6, 3.4, (x, y, z, dx, dy) =>
      Math.abs(dy) < 0.35 ? PAL.spotCore : PAL.capMid,
    );

    // Faceted bioluminescent crystal spearhead (from [18, 47, 23] to tip [18, 63, 36])
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cy = Math.round(47 + t * 16);
      const cz = Math.round(23 + t * 13);
      const halfW = Math.max(0, Math.round(Math.sin(t * Math.PI) * 3.4));
      const halfT = Math.max(0, Math.round(Math.sin(t * Math.PI) * 2.1));
      for (let dx = -halfW; dx <= halfW; dx++) {
        for (let dt = -halfT; dt <= halfT; dt++) {
          if (halfW > 0 && Math.abs(dx) / (halfW + 0.5) + Math.abs(dt) / (halfT + 0.5) > 1.15) continue;
          const py = cy - Math.round(dt * 0.6);
          const pz = cz + Math.round(dt * 0.6);
          const col =
            dx === 0 && dt === 0
              ? PAL.crystalCore
              : Math.abs(dx) >= halfW
                ? PAL.crystalBright
                : t < 0.35
                  ? PAL.crystalDeep
                  : PAL.crystalMid;
          draw.point(18 + dx, py, pz, col);
        }
      }
    }
  });

  // 7. LEFT SHIELD ARM CHAIN: arm_L_upper -> arm_L_lower -> shield_L (Independent Thick Gill-Shield)
  part('arm_L_upper', 'torso', [-14, 53, 1], [-24, 35, -7], [-9, 60, 9], (draw) => {
    __w16cSweep(draw.point, 
      [
        [-14, 53, 1, 3.8],
        [-16, 46, 1, 3.3],
        [-17, 38, 2, 3.0],
      ],
      PAL.stalkMid,
    );
    fillEllipsoid(draw, -16, 54, 1, 5.8, 3.0, 5.4, (x, y, z, dx, dy) => {
      if (dy < -0.25) return PAL.gillGlow;
      return hash3(x, y, z) > 0.78 ? PAL.spotGlow : PAL.capMid;
    });
  });

  part('arm_L_lower', 'arm_L_upper', [-17, 38, 2], [-23, 25, -2], [-12, 42, 13], (draw) => {
    __w16cSweep(draw.point, 
      [
        [-17, 38, 2, 2.9],
        [-18, 33, 6, 2.7],
        [-18, 30, 9, 2.6],
      ],
      PAL.stalkMid,
    );
    fillEllipsoid(draw, -18, 31, 7, 3.0, 2.4, 3.0, PAL.rootDark);
  });

  // Independent Thick Bioluminescent Gill-Shield (`shield_L`)
  part('shield_L', 'arm_L_lower', [-19, 32, 9], [-29, 13, -4], [-17, 53, 22], (draw) => {
    // Inner mycelial arm-strap brace connecting to arm_L_lower
    fillBox(draw, -22, 29, 6, -18, 34, 12, PAL.sinewWrap);

    // Curved thick shelf-fungus shield plate (y = 15..51, z = -2..20)
    const cy = 33;
    const cz = 9;
    const ry = 17.5;
    const rz = 11.2;
    for (let y = 15; y <= 51; y++) {
      const dy = (y - cy) / ry;
      for (let z = -2; z <= 20; z++) {
        const dz = (z - cz) / rz;
        const r2 = dy * dy + dz * dz;
        if (r2 > 1.0) continue;

        const curveX = Math.round(Math.cos(Math.min(1, Math.sqrt(r2)) * Math.PI * 0.44) * 2.4);
        const outerX = -24 - curveX;
        const ang = Math.atan2(dy, dz);
        const gillStripe = Math.sin(ang * 16);

        for (let t = 0; t <= 3; t++) {
          const x = outerX + t;
          let col;
          if (t === 3) {
            col = PAL.rootDark;
          } else if (r2 > 0.82) {
            col = t === 0 ? PAL.capRim : PAL.shieldRim;
          } else if (r2 < 0.09) {
            col = t === 0 ? PAL.spotCore : PAL.spotGlow;
          } else if (t === 0) {
            col = gillStripe > 0.25 ? PAL.gillGlow : gillStripe < -0.4 ? PAL.capDeep : PAL.capMid;
          } else {
            col = PAL.capDeep;
          }
          draw.point(x, y, z, col);
        }
        // Raised glowing spore-boss on center outer face
        if (r2 < 0.06) {
          draw.point(outerX - 1, y, z, PAL.crystalCore);
        }
      }
    }
  });

  // 8. INDEPENDENT THREE-SEGMENT LEGS + SEPARATE FOOT PADS (leg_L/R_upper -> leg_L/R_lower -> foot_L/R)
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const hipX = side * 8;

    part(`leg_${tag}_upper`, 'pelvis', [hipX, 30, -2], [hipX - 6, 15, -8], [hipX + 6, 34, 7], (draw) => {
      __w16cSweep(draw.point, 
        [
          [hipX, 31, -2, 4.6],
          [hipX, 24, 0, 4.1],
          [hipX, 17, 2, 3.6],
        ],
        PAL.stalkMid,
      );
      // Fibrous outer ridge
      fillEllipsoid(draw, hipX + side * 1, 24, 0, 4.2, 5.0, 4.2, (x, y, z, dx) =>
        dx * side < -0.15 ? null : stalkShade(x, y, z),
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [hipX, 17, 2], [hipX - 6, 4, -5], [hipX + 6, 20, 8], (draw) => {
      __w16cSweep(draw.point, 
        [
          [hipX, 17, 2, 3.5],
          [hipX, 11, 1, 3.2],
          [hipX, 5, 0, 3.0],
        ],
        PAL.stalkShade,
      );
      // Small indigo shelf-fungus knee guard
      fillEllipsoid(draw, hipX, 17, 4, 3.6, 2.2, 2.6, (x, y, z, dx, dy) =>
        dy < -0.2 ? PAL.gillGlow : PAL.capMid,
      );
    });

    // Separate cushioned fungal foot-pad grounded cleanly at exact y === 0
    part(`foot_${tag}`, `leg_${tag}_lower`, [hipX, 5, 0], [hipX - 6, 0, -5], [hipX + 6, 8, 10], (draw) => {
      // Main spongy mycelial foot-pad touching y = 0..4
      fillEllipsoid(draw, hipX, 2, 2, 4.6, 2.4, 5.6, (x, y, z) => {
        if (y < 0) return null;
        if (y === 0) return PAL.rootDeep;
        if (y === 1) return PAL.rootDark;
        return stalkShade(x, y, z);
      });
      // Flat ground-contact sole plate at y = 0..1
      fillBox(draw, hipX - 3, 0, -2, hipX + 3, 1, 6, (x, y) => (y === 0 ? PAL.rootDeep : PAL.rootDark));
      // Three splayed fungal root-toes at y = 0..2
      for (const tx of [-3, 0, 3]) {
        fillBox(draw, hipX + tx, 0, 6, hipX + tx, 1, 9, PAL.rootDark);
      }
      // Ankle socket collar
      fillEllipsoid(draw, hipX, 5, 0, 3.2, 2.2, 3.2, PAL.stalkShade);
    });
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildMyconidGuardRig(ASSET_ID, ctx);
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const MONSTER_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '荧光步行蕈卫',
  nameEn: 'Sporelight Walking Myconid Guard',
  rigCategory: 'biped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildMyconidGuardRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '荧光步行蕈卫',
  nameEn: 'Sporelight Walking Myconid Guard',
  lore: '深层巨蕈幽林中的荧光步行蕈卫，头顶宽阔靛蓝发光伞盖与径向菌褶，右手独立持握荧光晶矛、左手举持厚菌褶盾，并以独立三段式菌足稳健巡逻。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['monster', 'isekai_ecology', 'walking_mushroom', 'myconid', 'stratum_4', 'biped', 'spear', 'shield']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 128,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['emissive_spore', 'crystal_spear']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'sporelight_myconid_guard',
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
