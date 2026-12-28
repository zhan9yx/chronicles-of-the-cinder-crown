/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_zombie_risen.js
 * Session 5 Priority 2 Hostile Creature Families - Seat 4 (Crypt Shambler Zombie).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the risen undead
 * zombie family (`zombie` / `zombie`), covering all 8 structural looks:
 * ranks `['common', 'veteran']` x forms `['base', 'sunken_jaw']` x regional `[null, 'reed_tangles']`.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "skeleton_undead",
  archetype: "agile_biped",
  intelligenceTier: "Instinct",
  dignityTier: "MindlessUndead",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#2c2c34",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#a8f058",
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
        -0.064,
        0.112,
        0.112
      ],
      "max": [
        -0.032,
        0.144,
        0.144
      ]
    },
    "center": [
      -0.048,
      0.128,
      0.128
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "GlowingCore",
    "irisHex": "#b8cf92",
    "eyelidHex": "#4e5446",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.048,
        0.112,
        0.112
      ],
      "max": [
        0.08,
        0.144,
        0.144
      ]
    },
    "center": [
      0.064,
      0.128,
      0.128
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "GlowingCore",
    "irisHex": "#b8cf92",
    "eyelidHex": "#4e5446",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


const ASSET_ID = 'cfam_zombie_crypt_shambler';
const VOXEL_SIZE_METERS = 0.016;

/* ==========================================================================
 * 1. DIRECTIONAL MICRO-VOXEL SURFACE PALETTES & ORAL TISSUE CONSTANTS
 * ========================================================================== */

const fleshPallid = paint('plaster', 0x7f8b76);
const fleshBruise = paint('scale', 0x5c6858);
const fleshNecrotic = paint('ashlar', 0x485247);
const fleshSinew = paint('silk', 0x6b3a3a);

const boneWeathered = paint('plaster', 0xc9bfa6);
const boneGrime = paint('ashlar', 0x9c927b);

const shroudCloth = paint('thatch', 0x5a564e);
const shroudDark = paint('silk', 0x3b3833);
const shroudFray = paint('thatch', 0x736b5d);
const burialMantle = paint('silk', 0x332d2b);
const hairMatted = paint('fur', 0x2d2926);

const rustChain = paint('metal', 0x6e432b);
const cryptIron = paint('metal', 0x484d54);

const marshReed = paint('thatch', 0x5f6e3c);
const bogVine = paint('fur', 0x3c4d29);
const peatMoss = paint('scale', 0x4a5735);

const verdigrisBell = paint('metal', 0x5a7e6e);
const bellBronzeDark = paint('metal', 0x4a3e2c);
const knightRustPlate = paint('metal', 0x4d3f3b);
const knightSteelEdge = paint('metal', 0x626770);
const funeraryCape = paint('silk', 0x2b2633);
const marshShroud = paint('silk', 0x414a39);
const PLAGUE_SPORE_HEX = 0xa8f038;
const PLAGUE_CORE_HEX = 0xd2ff64;
const SOUL_FLAME_HEX = 0x42e0ff;
const SOUL_CORE_HEX = 0xbef8ff;

const THROAT_HEX = 0x26151c;
const PALATE_HEX = 0x6e3a42;
const GUM_HEX = 0x4f2a30;
const TONGUE_HEX = 0x854952;
const TEETH_HEX = 0xd9cca6;
const EYE_HOLLOW_HEX = 0x1c181a;
const EYE_CLOUD_HEX = 0xc5be96;

const JAW_HINGE = Object.freeze([0, 92, 1]);

const ORAL_META = Object.freeze({
  back: 6,
  tip: 16,
  lipY: 93,
  throat: THROAT_HEX,
  palate: PALATE_HEX,
  tongue: TONGUE_HEX,
  gum: GUM_HEX,
  teeth: TEETH_HEX,
  baleen: false,
});

/* ==========================================================================
 * 2. EXACT FAMILY CATALOG CONTRACT (8/8 ZOMBIE LOOKS) & MOTION DNA
 * ========================================================================== */

const FAMILY_ID = 'zombie';
const RANKS = Object.freeze(['common', 'veteran', 'elite']);
const FORMS = Object.freeze(['base', 'sunken_jaw', 'plague_bearer', 'crypt_knight']);
const REGIONAL_COATS = Object.freeze([null, 'reed_tangles']);

function freezeLook(rank, form, regional) {
  return Object.freeze({
    familyId: FAMILY_ID,
    rank,
    specialty: null,
    form,
    regional,
  });
}

const DEFAULT_LOOK = freezeLook('common', 'base', null);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: false,
  nightGlow: 0.72,
  moodTint: Object.freeze([0.72, 0.88, 0.34]),
});

export const INTELLIGENCE_TIER = 'Instinct';

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);
const BACK_AXIS = Object.freeze([0, 0, -1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, Number((-5 * VOXEL_SIZE_METERS).toFixed(5)), Number((3 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, Number((-5 * VOXEL_SIZE_METERS).toFixed(5)), Number((3 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -0.224, 0.112]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -0.208, 0.112]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back_high',
      bone: 'torso',
      at: Object.freeze([0, 0.336, -0.144]),
      up: UP_AXIS,
      forward: BACK_AXIS,
    }),
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((2 * VOXEL_SIZE_METERS).toFixed(5)), Number((12 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 0.96,
  sway: 0.088,
  lateral: 0.024,
  counter: 0.06,
  crestLag: 0.24,
  breathHz: 0.20,
  breath: 0.002,
  curiosity: 0.06,
  windup: 0.46,
  strike: 0.18,
  recovery: 0.52,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  eyeProfile: Object.freeze({ pupilShape: 'GlowingCore', nocturnalDilate: false, nightGlow: 0.72, moodTint: Object.freeze([0.72, 0.88, 0.34]) }),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: FAMILY_ID,
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    freezeLook('common', 'base', null),
    freezeLook('common', 'sunken_jaw', null),
    freezeLook('veteran', 'base', null),
    freezeLook('veteran', 'sunken_jaw', null),
    freezeLook('common', 'base', 'reed_tangles'),
    freezeLook('common', 'sunken_jaw', 'reed_tangles'),
    freezeLook('veteran', 'base', 'reed_tangles'),
    freezeLook('veteran', 'sunken_jaw', 'reed_tangles'),
    freezeLook('elite', 'plague_bearer', null),
    freezeLook('elite', 'crypt_knight', null),
    freezeLook('elite', 'plague_bearer', 'reed_tangles'),
    freezeLook('elite', 'crypt_knight', 'reed_tangles'),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: FAMILY_ID,
  speciesId: 'zombie',
  assetId: ASSET_ID,
  coveredCount: 12,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: freezeLook('common', 'base', null),
      structuralSummary: 'Hunched shambling crypt-risen corpse with mottled grey-green flesh, partial exposed right-side ribs over dark sinew, tattered burial loin-rags, and slack forward-reaching hands.',
    }),
    Object.freeze({
      key: 'common_sunken_jaw_plain',
      look: freezeLook('common', 'sunken_jaw', null),
      structuralSummary: 'Deeply gaunt hollowed cheekbones and drooping recessed lower mandible with prominent chipped teeth over a sealed dark oral cavity, paired with tattered crypt burial rags.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: freezeLook('veteran', 'base', null),
      structuralSummary: 'Older bloated crypt-risen with deeper exposed fractured ribcage, heavier torn burial mantle draped across the shoulders, and rusted broken iron chain-links on torso, waist, and left forearm.',
    }),
    Object.freeze({
      key: 'veteran_sunken_jaw_plain',
      look: freezeLook('veteran', 'sunken_jaw', null),
      structuralSummary: 'Gaunt hollowed sunken-jaw cranium combined with veteran bloated frame, deeper fractured ribcage, heavy torn burial mantle, and rusted broken chain-links.',
    }),
    Object.freeze({
      key: 'common_base_reed_tangles',
      look: freezeLook('common', 'base', 'reed_tangles'),
      structuralSummary: 'Common shambling crypt-risen draped in 3D swamp marsh-reeds, trailing bog-vine strands, and peat-moss mats clinging to shoulders, upper back, and forearms.',
    }),
    Object.freeze({
      key: 'common_sunken_jaw_reed_tangles',
      look: freezeLook('common', 'sunken_jaw', 'reed_tangles'),
      structuralSummary: 'Gaunt sunken-jaw undead frame draped in swamp marsh-reeds, trailing bog-vine strands, and peat-moss mats across shoulders, back, and forearms.',
    }),
    Object.freeze({
      key: 'veteran_base_reed_tangles',
      look: freezeLook('veteran', 'base', 'reed_tangles'),
      structuralSummary: 'Veteran bloated crypt-risen with rusted broken chain-links, deeper exposed ribcage, and heavy torn burial mantle overgrown with swamp marsh-reeds, bog-vines, and peat-moss mats.',
    }),
    Object.freeze({
      key: 'veteran_sunken_jaw_reed_tangles',
      look: freezeLook('veteran', 'sunken_jaw', 'reed_tangles'),
      structuralSummary: 'Veteran sunken-jaw crypt-risen combining hollowed drooping mandible, broken rusted chains, heavy burial mantle, and draped swamp marsh-reeds and bog-vines.',
    }),
    Object.freeze({
      key: 'elite_plague_bearer_plain',
      look: freezeLook('elite', 'plague_bearer', null),
      structuralSummary: 'Sunken Bell Plague Bearer elite with bloated glowing-spore pustule shoulder growths, cracked verdigris abbey bell-collar, tattered marsh shroud, and dripping miasma lantern-cage.',
    }),
    Object.freeze({
      key: 'elite_crypt_knight_plain',
      look: freezeLook('elite', 'crypt_knight', null),
      structuralSummary: 'Crypt Knight Revenant elite clad in shattered rusted cuirass plates, horned visored half-helm, tattered funerary cape, and cold soul-flame eye sockets.',
    }),
    Object.freeze({
      key: 'elite_plague_bearer_reed_tangles',
      look: freezeLook('elite', 'plague_bearer', 'reed_tangles'),
      structuralSummary: 'Marsh-overgrown Sunken Bell Plague Bearer combining spore pustules, verdigris bell-collar, miasma lantern-cage, tattered shroud, and clinging swamp reeds.',
    }),
    Object.freeze({
      key: 'elite_crypt_knight_reed_tangles',
      look: freezeLook('elite', 'crypt_knight', 'reed_tangles'),
      structuralSummary: 'Bog-draped Crypt Knight Revenant pairing shattered rusted cuirass, horned visored half-helm, funerary cape, and soul-flame sockets with clinging swamp reeds and vines.',
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(rawLook.rank) ? rawLook.rank : 'common';
  const form = FORMS.includes(rawLook.form) ? rawLook.form : 'base';
  return {
    familyId: FAMILY_ID,
    rank,
    specialty: null,
    form,
    regional: rawLook.regional === 'reed_tangles' ? 'reed_tangles' : null,
  };
}

/* ==========================================================================
 * 3. BOUNDED BONE LATTICE SCULPTING & 6-CONNECTIVITY HELPERS
 * ========================================================================== */

function ensureSixConnected(g, ax, ay, az, fallbackColor, matKey = 'skin_living') {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const sx = Math.max(0, Math.min(X - 1, Math.round(ax)));
  const sy = Math.max(0, Math.min(Y - 1, Math.round(ay)));
  const sz = Math.max(0, Math.min(Z - 1, Math.round(az)));
  const seedIdx = sy * S + sz * X + sx;
  if (!cells[seedIdx]) {
    g.set(sx, sy, sz, fallbackColor, matKey);
  }

  const visited = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  visited[seedIdx] = 1;
  queue[tail++] = seedIdx;

  while (head < tail) {
    const cur = queue[head++];
    const x = cur % X;
    const z = Math.floor(cur / X) % Z;
    const y = Math.floor(cur / S);
    if (x > 0 && cells[cur - 1] && !visited[cur - 1]) {
      visited[cur - 1] = 1;
      queue[tail++] = cur - 1;
    }
    if (x + 1 < X && cells[cur + 1] && !visited[cur + 1]) {
      visited[cur + 1] = 1;
      queue[tail++] = cur + 1;
    }
    if (z > 0 && cells[cur - X] && !visited[cur - X]) {
      visited[cur - X] = 1;
      queue[tail++] = cur - X;
    }
    if (z + 1 < Z && cells[cur + X] && !visited[cur + X]) {
      visited[cur + X] = 1;
      queue[tail++] = cur + X;
    }
    if (y > 0 && cells[cur - S] && !visited[cur - S]) {
      visited[cur - S] = 1;
      queue[tail++] = cur - S;
    }
    if (y + 1 < Y && cells[cur + S] && !visited[cur + S]) {
      visited[cur + S] = 1;
      queue[tail++] = cur + S;
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !visited[i]) cells[i] = 0;
  }
}

function makeBoneSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return function part(name, parent, pivot, lo, hi, drawFn, defaultMat = 'skin_living') {
    const padLo = [
      Math.min(lo[0], pivot[0] - 5),
      Math.min(lo[1], pivot[1] - 5),
      Math.min(lo[2], pivot[2] - 5),
    ];
    const padHi = [
      Math.max(hi[0], pivot[0] + 5),
      Math.max(hi[1], pivot[1] + 5),
      Math.max(hi[2], pivot[2] + 5),
    ];
    if (name === 'foot_L' || name === 'foot_R') {
      padLo[1] = 0;
    }
    const dims = [
      padHi[0] - padLo[0] + 1,
      padHi[1] - padLo[1] + 1,
      padHi[2] - padLo[2] + 1,
    ];
    const anchor = [
      pivot[0] - padLo[0],
      pivot[1] - padLo[1],
      pivot[2] - padLo[2],
    ];
    boneFn(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = padLo;
      const set = (x, y, z, col, matKey = defaultMat) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        const c = typeof col === 'function' ? col(ix, iy, iz) : col;
        if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, matKey ?? defaultMat);
      };
      const box = (x0, y0, z0, x1, y1, z1, col, matKey = defaultMat) => {
        const ax0 = Math.round(Math.min(x0, x1));
        const ax1 = Math.round(Math.max(x0, x1));
        const ay0 = Math.round(Math.min(y0, y1));
        const ay1 = Math.round(Math.max(y0, y1));
        const az0 = Math.round(Math.min(z0, z1));
        const az1 = Math.round(Math.max(z0, z1));
        const mk = matKey ?? defaultMat;
        if (typeof col === 'function') {
          for (let y = ay0; y <= ay1; y += 1) {
            for (let z = az0; z <= az1; z += 1) {
              for (let x = ax0; x <= ax1; x += 1) {
                const c = col(x, y, z);
                if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
              }
            }
          }
        } else {
          g.box(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz, col, mk);
        }
      };
      const clear = (x0, y0, z0, x1, y1, z1) => {
        const ax0 = Math.round(Math.min(x0, x1));
        const ax1 = Math.round(Math.max(x0, x1));
        const ay0 = Math.round(Math.min(y0, y1));
        const ay1 = Math.round(Math.max(y0, y1));
        const az0 = Math.round(Math.min(z0, z1));
        const az1 = Math.round(Math.max(z0, z1));
        g.clearBox(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, col, matKey = defaultMat) => {
        const mk = matKey ?? defaultMat;
        if (typeof col === 'function') {
          const ix = Math.ceil(rx);
          const iy = Math.ceil(ry);
          const iz = Math.ceil(rz);
          for (let dy = -iy; dy <= iy; dy += 1) {
            for (let dz = -iz; dz <= iz; dz += 1) {
              for (let dx = -ix; dx <= ix; dx += 1) {
                const d = (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2;
                if (d <= 1) {
                  const x = Math.round(cx + dx);
                  const y = Math.round(cy + dy);
                  const z = Math.round(cz + dz);
                  const c = col(x, y, z);
                  if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
                }
              }
            }
          }
        } else {
          g.ellipsoid(cx - ox, cy - oy, cz - oz, rx, ry, rz, col, mk);
        }
      };
      const spine = (nodes, col, stepsPerSeg = 32, matKey = defaultMat) => {
        const mk = matKey ?? defaultMat;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - ox, y: y - oy, z: z - oz, r })),
          {
            color: typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : col,
            matKey: mk,
            stepsPerSeg,
          }
        );
      };
      const line = (points, col, r = 0, matKey = defaultMat) => {
        const localPts = points.map(([x, y, z]) => [x - ox, y - oy, z - oz]);
        const localCol = typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : col;
        strand(g, localPts, localCol, r, matKey ?? defaultMat);
      };

      drawFn({ g, set, box, clear, ellipsoid, spine, line });
      ensureSixConnected(g, anchor[0], anchor[1], anchor[2], fleshBruise(pivot[0], pivot[1], pivot[2]), defaultMat);
    });
  };
}

function fleshShade(x, y, z) {
  const mottle = Math.abs(x * 7 + y * 5 + z * 11) % 13;
  if (mottle <= 2) return fleshNecrotic(x, y, z);
  if (mottle <= 6 || z <= -4) return fleshBruise(x, y, z);
  return fleshPallid(x, y, z);
}

function shroudShade(x, y, z) {
  const weave = Math.abs(x * 3 + y * 5 + z * 2) % 9;
  if (weave <= 2) return shroudDark(x, y, z);
  if (weave === 8) return shroudFray(x, y, z);
  return shroudCloth(x, y, z);
}

function reedShade(x, y, z) {
  const tone = Math.abs(x * 5 + y * 3 + z * 7) % 7;
  if (tone <= 1) return bogVine(x, y, z);
  if (tone <= 3) return peatMoss(x, y, z);
  return marshReed(x, y, z);
}

function chainShade(x, y, z) {
  return (x + y + z) % 3 === 0 ? cryptIron(x, y, z) : rustChain(x, y, z);
}

/* ==========================================================================
 * 4. SHAMBLING UNDEAD POSE SOLVER
 * ========================================================================== */

function solveZombiePose(node, t, clip) {
  const r = node.rotation;
  const name = node.name;
  const side = node.side;

  if (clip === 'idle') {
    if (name === 'torso') {
      r.x += 0.10 + 0.03 * Math.sin(t * 1.4);
      r.z += 0.05 * Math.sin(t * 0.9);
    } else if (name === 'head') {
      r.z -= 0.08 + 0.04 * Math.sin(t * 1.1);
    } else if (name === 'arm_L_upper') {
      r.x -= 0.42 + 0.06 * Math.sin(t * 1.5);
    } else if (name === 'arm_R_upper') {
      r.x -= 0.28 + 0.05 * Math.cos(t * 1.4);
    } else if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x -= 0.22;
    }
    return;
  }

  if (clip === 'walk' || clip === 'run' || clip === 'prowl') {
    const reach = clip === 'run' ? 0.82 : 0.62;
    if (name === 'torso') {
      r.x += 0.14;
      r.z += 0.08 * Math.sin(t * 3.1);
    } else if (name === 'arm_L_upper') {
      r.x -= reach + 0.14 * Math.sin(t * 3.1);
    } else if (name === 'arm_R_upper') {
      r.x -= reach * 0.85 - 0.12 * Math.sin(t * 3.1);
    } else if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x -= 0.18;
    }
    return;
  }

  if (clip === 'attack_bite') {
    const lunge = 0.5 * (1 - Math.cos(t * 6.2));
    if (name === 'torso') r.x += 0.24 * lunge;
    if (name === 'neck_0') r.x += 0.18 * lunge;
    if (name === 'head') r.x -= 0.14 * lunge;
    if (name === 'jaw') r.x = 0.10 + 0.46 * lunge;
    if (name === 'arm_L_upper' || name === 'arm_R_upper') {
      r.x -= 0.72 * lunge;
      r.z += side * 0.16 * lunge;
    }
    return;
  }

  if (clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r') {
    const swing = Math.sin(t * 5.2);
    if (name === 'arm_R_upper' && clip !== 'attack_claw_l') {
      r.x -= 0.96 * Math.max(0, swing) + 0.24;
    }
    if (name === 'arm_L_upper' && clip !== 'attack_claw_r') {
      r.x -= 0.88 * Math.max(0, -swing) + 0.24;
    }
    if (name === 'arm_R_lower' || name === 'arm_L_lower') {
      r.x -= 0.34;
    }
    return;
  }

  if (clip === 'stagger' || clip === 'hit_flinch') {
    if (name === 'torso') r.x -= 0.22;
    if (name === 'head') r.x -= 0.18;
    if (name === 'jaw') r.x = 0.28;
    return;
  }

  if (clip === 'sleep') {
    if (name === 'torso') r.x += 0.26;
    if (name === 'head') r.x += 0.32;
    if (name === 'arm_L_upper' || name === 'arm_R_upper') r.x += 0.20;
  }
}

/* ==========================================================================
 * 5. BIPED CRYPT SHAMBLER ZOMBIE RIG BUILDER (16 NODES / 15 MESH BONES)
 * ========================================================================== */

function buildZombieCryptShamblerRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isElite = look.rank === 'elite';
  const isPlagueBearer = look.form === 'plague_bearer';
  const isCryptKnight = look.form === 'crypt_knight';
  const isVeteran = look.rank === 'veteran' || isElite;
  const isSunkenJaw = look.form === 'sunken_jaw';
  const hasReeds = look.regional === 'reed_tangles';
  const isGraveCrawler = look.rank === 'common' && isSunkenJaw && hasReeds;
  const isPlagueHulk = look.rank === 'veteran' && hasReeds;
  const isCryptGrappler = look.rank === 'veteran' && isSunkenJaw && !hasReeds;
  const isMilitiaRevenant = look.rank === 'veteran' && !isSunkenJaw && !hasReeds;

  const r = rig(id, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    oral: ORAL_META,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    solve: solveZombiePose,
  });

  const part = makeBoneSculptor(r.bone);

  // 1. PELVIS ([0, 52, 0]) - Hunched hip basin, tattered crypt burial waistcloth & veteran waist chain
  part('pelvis', 'root', [0, 52, 0], [-14, 38, -10], [14, 64, 11], ({ box, ellipsoid, line }) => {
    const hipRx = isVeteran ? 10.2 : 9.0;
    const hipRz = isVeteran ? 7.6 : 6.6;
    ellipsoid(0, 52, 0, hipRx, 5.8, hipRz, shroudShade);
    ellipsoid(0, 59, 0, 5.2, 5.0, 5.0, fleshShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 7, 51, 0, 4.6, 4.6, 4.6, shroudShade);
    }

    // Tattered crypt burial loin-cloth & frayed front/rear hanging strips
    for (let x = -8; x <= 8; x += 1) {
      const frontHem = 40 + (Math.abs(x * 3 + 1) % 5);
      const backHem = 41 + (Math.abs(x * 2 + 3) % 4);
      if (Math.abs(x) <= 6) {
        box(x, frontHem, 5, x, 53, 7, shroudShade);
      }
      if (Math.abs(x) <= 7) {
        box(x, backHem, -7, x, 53, -5, shroudShade);
      }
    }
    // Torn right-hip flesh reveal
    ellipsoid(8, 53, 3, 2.8, 2.4, 2.2, fleshShade);

    // Waist cord or veteran rusted broken chain belt
    if (isVeteran) {
      ellipsoid(0, 55, 0, hipRx + 0.6, 2.2, hipRz + 0.6, burialMantle);
      for (let x = -9; x <= 9; x += 2) {
        box(x, 54, 6, x + 1, 56, 8, chainShade);
        box(x, 54, -8, x + 1, 56, -6, chainShade);
      }
      // Dangling broken chain tail on right hip
      line([[9, 54, 2], [11, 49, 3], [11, 43, 2]], chainShade, 1.3);
    } else {
      ellipsoid(0, 55, 0, 9.4, 1.8, 7.0, shroudDark);
    }
  });

  // 2. TORSO ([0, 59, 0]) - Hunched shambling ribcage, partial exposed bone/sinew, burial rags, reeds & veteran/elite gear
  part('torso', 'pelvis', [0, 59, 0], [isPlagueBearer || isCryptKnight ? -21 : -18, isCryptKnight || isPlagueBearer ? 50 : 53, isPlagueBearer || isCryptKnight ? -18 : -15], [isPlagueBearer || isCryptKnight ? 21 : 18, isPlagueBearer || isCryptKnight ? 94 : 92, isPlagueBearer || isCryptKnight ? 15 : 13], ({ set, box, clear, ellipsoid, spine, line }) => {
    // Waist, neck, and asymmetric shambling shoulder condyles
    ellipsoid(0, 59, 0, 5.2, 5.0, 5.0, fleshShade);
    ellipsoid(0, 85, 2, 4.8, 4.6, 4.6, fleshShade);
    ellipsoid(-12, 81, 2, 4.6, 4.6, 4.6, fleshShade);
    ellipsoid(12, 82, 1, 4.6, 4.6, 4.6, fleshShade);

    // Hunched forward-leaning vertebral torso mass
    const chestScale = isVeteran ? 1.12 : 1.0;
    spine(
      [
        [0, 59, 0, 7.4 * chestScale],
        [0, 66, 0.8, 8.2 * chestScale],
        [0, 74, 1.8, 9.8 * chestScale],
        [0, 80, 2.2, 9.4 * chestScale],
        [0, 85, 2.0, 5.4],
      ],
      fleshShade
    );
    ellipsoid(0, 76, 1.6, 10.6 * chestScale, 7.6, 7.4 * chestScale, fleshShade);
    // Hunched upper thoracic kyphosis hump on back
    ellipsoid(0, 80, -4.2, 8.2, 5.8, 4.8, fleshBruise);

    // Prominent dorsal vertebral ridge
    for (let y = 63; y <= 83; y += 3) {
      ellipsoid(0, y, -7.2, 1.6, 1.5, 1.8, boneGrime);
    }

    // Sunken thoracic wound exposing partial weathered bone ribs & dark necrotic sinew
    if (isVeteran) {
      // Deeper bilateral exposed ribcage on veteran crypt-risen
      clear(-6, 67, 6, 7, 79, 12);
      box(-6, 67, 4, 7, 79, 6, fleshSinew);
      for (const ry of [69, 73, 77]) {
        line([[-6, ry, 6], [-2, ry, 8], [1, ry, 8]], boneWeathered, 1.0);
        line([[2, ry, 8], [6, ry, 7], [8, ry - 1, 4]], boneWeathered, 1.0);
      }
      // Fractured protruding sternum & rib tip
      box(-1, 71, 7, 1, 78, 8, boneGrime);
      line([[5, 73, 7], [7, 72, 10]], boneWeathered, 0.9);
    } else {
      // Partial exposed right-side ribcage wound over dark sinew
      clear(1, 69, 6, 7, 78, 11);
      box(1, 69, 4, 7, 78, 6, fleshSinew);
      for (const ry of [70, 73, 76]) {
        line([[1, ry, 7], [5, ry, 7], [7, ry - 1, 4]], boneWeathered, 0.95);
      }
      box(0, 71, 7, 1, 77, 8, fleshSinew);
    }

    // Tattered crypt burial rags draped asymmetrically over torso
    for (let x = -11; x <= 4; x += 1) {
      const hemY = 61 + (Math.abs(x * 5 + 2) % 4);
      box(x, hemY, -9, x, 82, -6, shroudShade);
    }
    line([[-11, 82, 5], [-5, 76, 8], [-2, 68, 8], [-6, 61, 7]], shroudShade, 2.0);
    line([[-11, 82, -5], [-4, 74, -8], [4, 65, -7]], shroudShade, 2.0);

    // Veteran heavier torn burial mantle & rusted broken chain-links across chest/back
    if (isVeteran) {
      for (let z = -10; z <= 6; z += 1) {
        for (let x = -14; x <= 14; x += 1) {
          if (z > 2 && Math.abs(x) < 7) continue;
          const arch = 85 - Math.round(0.22 * Math.abs(x) + (z < -4 ? 1.4 : 0));
          box(x, arch - 2, z, x, arch, z, burialMantle);
        }
      }
      for (let x = -11; x <= 11; x += 1) {
        const pleat = Math.round(1.2 * Math.sin(x * 0.6));
        const hem = 60 + (Math.abs(x * 3) % 5);
        for (let y = hem; y <= 82; y += 1) {
          const zBack = -9 - Math.round(((82 - y) / 22) * 2.4) + pleat;
          box(x, y, zBack - 1, x, y, zBack, burialMantle);
        }
      }
      // Diagonal rusted iron chain bandolier with broken front dangle
      line([[-11, 84, 5], [-4, 78, 9], [4, 71, 9], [10, 64, 6]], chainShade, 1.5);
      line([[-11, 84, -5], [-3, 76, -9], [8, 64, -7]], chainShade, 1.4);
      line([[4, 71, 9], [5, 65, 10], [4, 60, 10]], chainShade, 1.2);
    }

    // Regional `reed_tangles`: 3D draped swamp marsh-reeds, trailing bog-vines & peat-moss mats
    if (hasReeds) {
      // Peat-moss shoulder mats
      for (const s of [-1, 1]) {
        ellipsoid(s * 9, 84, -1, 4.8, 2.4, 5.2, peatMoss);
        ellipsoid(s * 12, 83, 1, 3.6, 2.2, 3.8, reedShade);
      }
      // Upright & bent marsh-reed stalks sprouting from back/shoulders
      line([[-9, 84, -3], [-12, 89, -6], [-14, 91, -8]], marshReed, 1.1);
      line([[-7, 84, -4], [-8, 90, -7], [-7, 91, -9]], bogVine, 1.0);
      line([[8, 85, -3], [11, 90, -5], [13, 91, -7]], marshReed, 1.1);
      line([[6, 84, -5], [7, 89, -8], [9, 88, -10]], marshReed, 1.0);
      // Trailing bog-vine strands draping down back & left chest
      line([[-10, 83, -5], [-11, 74, -9], [-10, 64, -11], [-11, 57, -12]], bogVine, 1.2);
      line([[9, 83, -5], [10, 73, -9], [8, 63, -10], [9, 58, -11]], reedShade, 1.2);
      line([[-10, 82, 4], [-9, 73, 8], [-8, 65, 9]], bogVine, 1.1);
      for (let x = -7; x <= 7; x += 2) {
        set(x, 83, -6, peatMoss);
      }
    }
    if (isGraveCrawler) {
      // Clumped grave-earth & tangled dark graveyard roots bursting over hunched back
      ellipsoid(-4, 83, -5, 5.2, 3.6, 4.4, 0x4b3b2c, 'soil');
      ellipsoid(5, 80, -6, 4.4, 3.2, 3.8, 0x3f3226, 'soil');
      line([[-6, 84, -4], [-11, 89, -8]], 0x4f3c28, 1.3, 'timber');
      line([[5, 83, -5], [10, 90, -9]], 0x4f3c28, 1.2, 'timber');
    } else if (isPlagueHulk) {
      // Bloated asymmetrical toxic-bile pustules & distended festering abdomen
      ellipsoid(-7, 79, 5, 6.4, 5.6, 5.4, fleshBruise);
      ellipsoid(0, 65, 8, 9.2, 6.2, 5.6, fleshNecrotic);
      for (const [px, py, pz, pr] of [[-9, 82, 6, 3.0], [-5, 76, 9, 2.4], [8, 80, -4, 3.2], [4, 66, 11, 2.6], [-4, 64, 11, 2.2]]) {
        ellipsoid(px, py, pz, pr, pr * 0.9, pr, 0x9cf038, 'emissive_rune');
      }
    } else if (isMilitiaRevenant) {
      // Corroded dented iron garrison breastplate & split rusted pauldron + lodged arrow
      box(-9, 64, 7, 9, 81, 10, chainShade, 'forged_metal');
      box(-14, 78, -5, -8, 86, 5, chainShade, 'forged_metal');
      box(-4, 62, 10, 4, 78, 11, 0x6e2b28, 'fabric');
      line([[4, 76, 10], [8, 80, 13]], 0x6b4f34, 0.9, 'timber');
    } else if (isPlagueBearer) {
      // Sunken Bell Plague Bearer: bloated spore-sack abdomen, cracked verdigris abbey bell-collar, marsh shroud & miasma lantern-cage
      ellipsoid(0, 66, 8, 10.6, 6.8, 6.2, fleshNecrotic);
      ellipsoid(-10, 82, 2, 6.2, 5.2, 5.8, fleshBruise);
      ellipsoid(10, 81, 1, 5.6, 4.8, 5.4, fleshBruise);
      for (const [px, py, pz, pr] of [
        [-13, 86, 3, 3.2], [-9, 84, 7, 2.5], [13, 85, 2, 3.0],
        [8, 80, 6, 2.2], [-5, 67, 12, 2.6], [5, 65, 12, 2.4], [0, 83, -9, 3.0],
      ]) {
        ellipsoid(px, py, pz, pr, pr * 0.9, pr, PLAGUE_SPORE_HEX, 'emissive_rune');
        set(Math.round(px), Math.round(py + pr * 0.4), Math.round(pz + 1), PLAGUE_CORE_HEX, 'emissive_rune');
      }
      // Cracked verdigris abbey bell-collar encircling neck & upper sternum
      for (let ang = 0; ang < 16; ang += 1) {
        const a = (ang * Math.PI) / 8;
        const rx = Math.round(7.4 * Math.cos(a));
        const rz = Math.round(1.5 + 6.4 * Math.sin(a));
        if (Math.abs(rx) === 0 && rz > 4) continue;
        box(rx - 1, 82, rz - 1, rx + 1, 87, rz + 1, ang % 3 === 0 ? bellBronzeDark : verdigrisBell, 'brass');
      }
      // Flared abbey bell rim hanging over chest with vertical crack & iron clapper
      box(-5, 76, 8, -2, 82, 11, verdigrisBell, 'brass');
      box(1, 76, 8, 5, 82, 11, verdigrisBell, 'brass');
      box(-3, 75, 9, 3, 77, 12, bellBronzeDark, 'brass');
      box(-1, 72, 10, 1, 76, 11, cryptIron, 'forged_metal');
      // Tapered, pleated tattered marsh shroud draping organically down upper back
      for (let y = 52; y <= 84; y += 1) {
        const dropFrac = (84 - y) / 32;
        const halfW = Math.max(7, Math.round(12 - 3.5 * dropFrac));
        for (let x = -halfW; x <= halfW; x += 1) {
          const jagHem = 52 + (Math.abs(x * 5 + 2) % 8);
          if (y < jagHem) continue;
          const pleat = Math.round(1.1 * Math.sin(x * 0.65));
          const zBack = -11 - Math.round(dropFrac * 2.8) + pleat;
          const col = y <= jagHem + 1 || (Math.abs(x) + y) % 7 === 0 ? peatMoss : marshShroud;
          box(x, y, zBack, x, y, zBack + 1, col, 'fabric');
        }
      }
      // Dripping miasma lantern-cage slung high off left shoulder blade
      line([[-11, 85, -4], [-15, 91, -10], [-16, 87, -13]], cryptIron, 1.3, 'forged_metal');
      box(-19, 77, -16, -13, 86, -10, (x, y, z) => {
        const edge = x === -19 || x === -13 || z === -16 || z === -10 || y === 77 || y === 86;
        return edge ? cryptIron(x, y, z) : null;
      }, 'forged_metal');
      box(-17, 79, -14, -15, 84, -12, PLAGUE_SPORE_HEX, 'emissive_rune');
      line([[-16, 77, -13], [-16, 72, -13], [-15, 68, -12]], PLAGUE_CORE_HEX, 0.8, 'emissive_rune');
    } else if (isCryptKnight) {
      // Crypt Knight Revenant: shattered rusted cuirass plates, cold soul-flame core, spiked pauldrons & funerary cape
      box(-10, 64, 7, 10, 83, 11, knightRustPlate, 'forged_metal');
      clear(-2, 70, 8, 2, 78, 13);
      box(-1, 71, 7, 1, 77, 9, SOUL_FLAME_HEX, 'emissive_rune');
      set(0, 74, 9, SOUL_CORE_HEX, 'emissive_rune');
      box(-10, 67, -8, 10, 83, -5, knightRustPlate, 'forged_metal');
      for (const sx of [-7, 7]) {
        box(sx - 1, 66, 10, sx + 1, 81, 12, knightSteelEdge, 'forged_metal');
      }
      // Shattered jagged shoulder cuirass pauldrons with upward rusted iron fins
      for (const s of [-1, 1]) {
        ellipsoid(s * 14, 82, 0, 5.8, 4.4, 6.2, knightRustPlate, 'forged_metal');
        box(s < 0 ? -19 : 13, 84, -2, s < 0 ? -14 : 19, 89, 2, knightSteelEdge, 'forged_metal');
        line([[s * 15, 86, 0], [s * 18, 92, -1]], chainShade, 1.3, 'forged_metal');
      }
      // Tattered funerary cape cascading down dorsal spine to pelvis hem
      for (let x = -11; x <= 11; x += 1) {
        const pleat = Math.round(Math.sin(x * 0.55));
        const hem = 51 + (Math.abs(x * 5 + 1) % 6);
        for (let y = hem; y <= 84; y += 1) {
          const zBack = -10 - Math.round(((84 - y) / 33) * 3.8) + pleat;
          const col = Math.abs(x) >= 9 || y <= hem + 1 ? verdigrisBell : funeraryCape;
          box(x, y, zBack - 1, x, y, zBack, col, 'fabric');
        }
      }
      // Rusted gorget collar framing neck
      box(-6, 83, 4, 6, 86, 7, knightSteelEdge, 'forged_metal');
    }
  });

  // 3. NECK_0 ([0, 85, 2]) - Forward-craned gaunt necrotic neck with exposed tendons
  part('neck_0', 'torso', [0, 85, 2], [-7, 80, -5], [7, 96, 9], ({ ellipsoid, spine, line }) => {
    ellipsoid(0, 85, 2, 4.6, 4.5, 4.5, fleshShade);
    ellipsoid(0, 91, 4, 4.6, 4.5, 4.5, fleshShade);
    spine(
      [
        [0, 85, 2, 4.4],
        [0, 88, 3.2, 3.8],
        [0, 91, 4, 4.4],
      ],
      fleshShade
    );
    // Strained sternocleidomastoid tendons & exposed cervical bump
    for (const s of [-1, 1]) {
      line([[s * 3, 85, 4], [s * 2, 89, 6]], fleshSinew, 1.0);
    }
    ellipsoid(0, 88, -1, 1.6, 2.2, 1.6, boneGrime);
  });

  // 4. HEAD ([0, 91, 4]) - Gaunt undead cranium, vaulted oral cavity, sealed dark pharynx, sunken cheeks
  part('head', 'neck_0', [0, 91, 4], [isCryptKnight ? -15 : -12, 86, -10], [isCryptKnight ? 15 : 12, isCryptKnight ? 116 : 108, isCryptKnight ? 18 : 17], ({ set, box, clear, ellipsoid, spine, line }) => {
    // Neck condyle overlap at [0, 91, 4]
    ellipsoid(0, 91, 4, 4.6, 4.5, 4.5, fleshShade);

    // Cranial vault & occiput reaching y = 107 (108 * 0.016 = 1.728m)
    ellipsoid(0, 99, 2.5, 7.6, 7.8, 8.4, fleshShade);
    ellipsoid(0, 98, -2.5, 5.8, 5.6, 5.4, fleshBruise);

    // Matted grave-hair tufts clinging to crown and rear skull
    ellipsoid(0, 104, 0, 7.0, 3.4, 7.4, hairMatted);
    box(-6, 97, -6, 6, 104, -3, hairMatted);
    // Exposed pale cranial bone patch on left temple
    ellipsoid(-6, 103, 5, 2.6, 2.2, 2.4, boneWeathered);

    // Generous cheek/temporal/throat enclosure wrapping jaw hinge [0, 92, 1] for zero hinge tear
    box(-6, 87, -4, 6, 97, 6, fleshBruise);

    // Upper maxilla & brow structure extending to tip z = 16
    for (let z = 6; z <= 16; z += 1) {
      const t = (z - 6) / 10;
      const hw = Math.round((isSunkenJaw ? 5.6 : 6.4) - 2.6 * t);
      const topY = Math.round(101.5 - 3.6 * t);
      box(-hw, 93, z, hw, topY, z, fleshShade);
    }

    // Hollowed gaunt cheeks on sunken_jaw form
    if (isSunkenJaw) {
      for (const s of [-1, 1]) {
        clear(s * 5, 93, 7, s * 6, 96, 11);
        box(s * 4, 93, 7, s * 4, 96, 11, fleshNecrotic);
        // Prominent zygomatic cheekbones above hollowed cheeks
        box(s * 5, 97, 7, s * 7, 98, 11, boneWeathered);
      }
    } else {
      for (const s of [-1, 1]) {
        ellipsoid(s * 6, 96, 7, 2.6, 2.4, 3.2, fleshBruise);
      }
    }

    // Heavy supraorbital brow ridge & deeply sunken milky-clouded undead eyes
    // Aligned to exact lodStep: 2 floor(x/2) bins ([-4,-3] -> -2, [2,3] -> 1) and z=[12,13] -> 6
    box(-6, 100, 9, 6, 102, 12, fleshBruise);
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -4 : 2;
      const x1 = s < 0 ? -3 : 3;
      clear(x0, 98, 11, x1, 99, 16);
      box(x0, 98, 10, x1, 99, 11, EYE_HOLLOW_HEX);
      const eyeHex = isCryptKnight ? SOUL_FLAME_HEX : isPlagueBearer ? PLAGUE_SPORE_HEX : EYE_CLOUD_HEX;
      box(x0, 98, 12, x1, 99, 13, eyeHex, 'eye_luminous');
      if (isCryptKnight || isPlagueBearer) {
        set(s < 0 ? -3 : 2, 99, 13, isCryptKnight ? SOUL_CORE_HEX : PLAGUE_CORE_HEX, 'eye_luminous');
      }
      box(x0, 100, 11, x1, 100, 13, fleshNecrotic, 'eyelid_skin');
      box(x0, 97, 11, x1, 97, 13, fleshNecrotic, 'eyelid_skin');
    }

    // Decayed nasal bridge & exposed dark piriform cavity
    spine(
      [
        [0, 100, 11, 1.8],
        [0, 98, 14, 1.5],
      ],
      fleshBruise
    );
    clear(-1, 96, 14, 1, 97, 16);
    box(-1, 96, 13, 1, 97, 13, EYE_HOLLOW_HEX);
    set(0, 96, 14, boneGrime);

    // Clear oral aperture beneath upper maxilla for z >= 7 so open rays pass cleanly
    clear(-6, 86, 7, 6, 92, 17);

    // Carve vaulted hard palate across z in [7..15] (roof sigma >= 1.25)
    for (let z = 7; z <= 15; z += 1) {
      const outerHw = z <= 11 ? 4 : z <= 13 ? 3 : 2;
      const innerHw = outerHw - 1;
      for (let x = -innerHw; x <= innerHw; x += 1) {
        const span = x / 2.25;
        const archX = Math.max(0, 1 - span * span);
        const archZ = z >= 15 ? 0 : Math.max(0, 1 - ((z - 9) / 4.8) ** 2);
        const vault = Math.round(4.4 * archX * archZ);
        if (vault > 0) {
          clear(x, 93, z, x, 93 + vault - 1, z);
          set(x, 93 + vault, z, PALATE_HEX);
          if (93 + vault + 1 <= 97) set(x, 93 + vault + 1, z, fleshShade);
        } else {
          set(x, 93, z, GUM_HEX);
        }
      }
      set(-outerHw, 93, z, GUM_HEX);
      set(outerHw, 93, z, GUM_HEX);
    }
    box(-2, 93, 16, 2, 95, 16, GUM_HEX);

    // Receding upper gums & chipped jagged teeth along outer alveolar arch
    const upperToothDrop = isSunkenJaw ? 91 : 92;
    for (const s of [-1, 1]) {
      box(s * 4, upperToothDrop, 9, s * 4, 93, 9, TEETH_HEX);
      box(s * 3, upperToothDrop, 12, s * 3, 93, 12, TEETH_HEX);
      box(s * 2, 92, 14, s * 2, 93, 14, TEETH_HEX);
    }
    // Chipped central incisors (asymmetric gap for undead realism)
    box(-1, upperToothDrop, 16, -1, 93, 16, TEETH_HEX);
    box(1, 92, 16, 1, 93, 16, TEETH_HEX);

    // Sealed dark pharyngeal throat back-wall for z <= back (back = 6)
    box(-4, 88, 1, 4, 96, 6, THROAT_HEX);
    if (isMilitiaRevenant) {
      // Dented corroded iron kettle-helm with brim & lodged broken arrow shaft
      ellipsoid(0, 103, 2, 9.2, 4.6, 9.8, chainShade, 'forged_metal');
      box(-10, 101, -7, 10, 102, 12, chainShade, 'forged_metal');
      line([[-5, 105, 8], [-9, 107, 13]], 0x6b4f34, 0.9, 'timber');
    } else if (isCryptGrappler) {
      // Torn dark executioner burial cowl shrouding upper skull
      ellipsoid(0, 102, 1, 8.8, 5.6, 9.2, burialMantle, 'fabric');
    } else if (isPlagueHulk) {
      // Glowing toxic plague boil erupting on left temple
      ellipsoid(-6, 102, 6, 3.0, 2.8, 2.8, 0x9cf038, 'emissive_rune');
    } else if (isPlagueBearer) {
      // Tattered marsh shroud cowl & glowing fungal spore cluster crowning brow/temple
      ellipsoid(0, 103, 0, 8.8, 5.2, 9.2, marshShroud, 'fabric');
      ellipsoid(-7, 102, 5, 2.8, 2.6, 2.6, PLAGUE_SPORE_HEX, 'emissive_rune');
      ellipsoid(6, 104, 4, 2.4, 2.2, 2.2, PLAGUE_CORE_HEX, 'emissive_rune');
    } else if (isCryptKnight) {
      // Horned visored half-helm leaving soul-flame eye sockets clearly visible
      ellipsoid(0, 103, 2, 9.2, 5.2, 9.8, knightRustPlate, 'forged_metal');
      box(-8, 101, 11, 8, 103, 14, knightSteelEdge, 'forged_metal');
      // Vertical nasal guard & cheek flanges stopping outside eye sockets [-4..-3, 2..3]
      box(-1, 97, 14, 1, 102, 16, knightSteelEdge, 'forged_metal');
      for (const s of [-1, 1]) {
        box(s < 0 ? -9 : 6, 94, 5, s < 0 ? -6 : 9, 101, 12, knightRustPlate, 'forged_metal');
        // Swept rusted iron horns curving upward from temple crests
        line([[s * 8, 104, 3], [s * 12, 109, 4], [s * 13, 114, 2]], knightSteelEdge, 1.5, 'forged_metal');
      }
      box(-1, 107, -4, 1, 109, 8, verdigrisBell, 'brass');
    }
  });

  // 5. JAW ([0, 92, 1]) - Articulated mandible, tucked rear condyles, U-shaped trough & sunken_jaw variant
  part('jaw', 'head', JAW_HINGE, [-7, 84, -2], [7, 95, 17], ({ set, box, ellipsoid }) => {
    // Tucked rear mandibular condyle plug enclosed inside head cheek/throat block
    box(-3, 90, -1, 3, 94, 3, GUM_HEX);
    ellipsoid(0, 92, 1, 3.4, 2.2, 2.0, fleshBruise);

    // Lower jaw body & sculpted sublingual trough across z in [4..16]
    const droop = isSunkenJaw ? 1 : 0;
    for (let z = 4; z <= 16; z += 1) {
      const hw = z <= 10 ? 4 : z <= 13 ? 3 : 2;
      const botY = (z <= 8 ? 88 : z <= 13 ? 87 : 88) - droop;

      for (let x = -hw; x <= hw; x += 1) {
        const ax = Math.abs(x);
        const onRim = ax >= hw - 1 || z >= 15;
        if (onRim) {
          const rimCol = isSunkenJaw && z >= 13 && botY <= 87 ? boneWeathered : fleshShade;
          box(x, botY, z, x, 91 - droop, z, rimCol);
          set(x, 92 - droop, z, z >= 16 ? rimCol : GUM_HEX);
        } else {
          box(x, botY, z, x, botY + 1, z, fleshBruise);
          if (ax === 0) {
            const grooveTop = (z <= 9 ? 90 : 89) - droop;
            box(x, botY + 2, z, x, grooveTop, z, TONGUE_HEX);
          } else if (ax === 1) {
            const lobeTop = (z <= 10 ? 91 : 90) - droop;
            box(x, botY + 2, z, x, lobeTop, z, TONGUE_HEX);
          } else {
            box(x, botY + 2, z, x, 90 - droop, z, TONGUE_HEX);
            box(x, 91 - droop, z, x, 92 - droop, z, GUM_HEX);
          }
        }
      }
    }

    // Exposed bone chin tip on sunken_jaw form
    if (isSunkenJaw) {
      box(-2, 85, 13, 2, 87, 16, boneWeathered);
    }

    // Lower chipped jagged teeth along outer rim (prominent on sunken_jaw)
    const lowerToothTop = isSunkenJaw ? 93 : 93;
    for (const s of [-1, 1]) {
      box(s * 3, 91 - droop, 11, s * 3, lowerToothTop, 11, TEETH_HEX);
      box(s * 2, 91 - droop, 14, s * 2, lowerToothTop, 14, TEETH_HEX);
    }
    box(0, 91 - droop, 16, 0, lowerToothTop - 1, 16, TEETH_HEX);
  });

  // 6-9. ARMS - Asymmetric shambling shoulders, gaunt upper arms, forward-reaching forearms & slack clawed hands
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shoulder = s < 0 ? [-12, 81, 2] : [12, 82, 1];
    const elbow = s < 0 ? [-14, 62, 5] : [14, 63, 4];
    const wrist = s < 0 ? [-14, 48, 12] : [14, 50, 11];

    const armUpLoX = s < 0 ? -21 : 7;
    const armUpHiX = s < 0 ? -7 : 21;
    part(`arm_${side}_upper`, 'torso', shoulder, [armUpLoX, 56, -7], [armUpHiX, 88, 11], ({ box, ellipsoid, spine, line }) => {
      ellipsoid(shoulder[0], shoulder[1], shoulder[2], 4.5, 4.5, 4.5, fleshShade);
      ellipsoid(elbow[0], elbow[1], elbow[2], 4.2, 4.2, 4.2, fleshShade);

      spine(
        [
          [shoulder[0], shoulder[1], shoulder[2], isVeteran ? 4.3 : 3.7],
          [s * 13.5, 72, 3.2, isVeteran ? 3.8 : 3.2],
          [elbow[0], elbow[1], elbow[2], 3.8],
        ],
        fleshShade
      );

      // Tattered burial sleeve rags
      ellipsoid(shoulder[0], shoulder[1] - 4, shoulder[2] + 0.5, 4.2, 3.2, 4.2, shroudShade);
      if (isVeteran) {
        box(s < 0 ? -17 : 10, 79, -4, s < 0 ? -10 : 17, 85, 5, burialMantle);
        if (s < 0) {
          line([[-16, 82, 3], [-16, 74, 4], [-17, 68, 5]], chainShade, 1.3);
        }
      }
      if (hasReeds) {
        line([[s * 14, 83, 0], [s * 16, 75, -1], [s * 17, 66, -2]], bogVine, 1.2);
        ellipsoid(s * 14, 83, 1, 3.2, 2.0, 3.2, peatMoss);
      }
    });

    const armLoX = s < 0 ? -21 : 9;
    const armHiX = s < 0 ? -9 : 21;
    const armHiZ = isMilitiaRevenant && s > 0 ? 31 : 18;
    part(`arm_${side}_lower`, `arm_${side}_upper`, elbow, [armLoX, 38, -2], [armHiX, 68, armHiZ], ({ set, box, ellipsoid, spine, line }) => {
      ellipsoid(elbow[0], elbow[1], elbow[2], 4.2, 4.2, 4.2, fleshShade);
      spine(
        [
          [elbow[0], elbow[1], elbow[2], isPlagueHulk && s < 0 ? 4.8 : 3.6],
          [s * 14, 55, 8.5, isPlagueHulk && s < 0 ? 4.4 : 3.1],
          [wrist[0], wrist[1], wrist[2], isPlagueHulk && s < 0 ? 4.2 : 3.0],
        ],
        fleshShade
      );

      // Exposed forearm bone streak on right forearm
      if (s > 0) {
        line([[15, 58, 7], [15, 53, 10]], boneWeathered, 0.9);
      }

      // Tattered wrist wrap or veteran/Crypt-Grappler rusted broken shackle links on BOTH wrists!
      if ((isVeteran && s < 0) || isCryptGrappler) {
        ellipsoid(wrist[0], wrist[1] + 2, wrist[2] - 1, 3.8, 2.4, 3.8, chainShade, 'forged_metal');
        line([[s * 16, 48, 11], [s * 18, 43, 10], [s * 17, 39, 10]], chainShade, 1.3, 'forged_metal');
      } else {
        ellipsoid(wrist[0], wrist[1] + 2, wrist[2] - 1, 3.4, 1.8, 3.4, shroudShade);
      }

      // Draped swamp marsh-reeds hanging from forearms
      if (hasReeds) {
        line([[s * 15, 56, 8], [s * 16, 49, 8], [s * 17, 42, 7]], marshReed, 1.1);
        line([[s * 14, 53, 10], [s * 15, 45, 11], [s * 14, 40, 10]], bogVine, 1.0);
      }

      // Slack reaching palm & curled grasping fingers (+ elongated claws on Grave-Crawler / Crypt-Grappler)
      ellipsoid(wrist[0], wrist[1] - 2, wrist[2] + 1.5, 2.8, 2.4, 2.6, fleshBruise);
      const clawReach = isGraveCrawler || isCryptGrappler ? 2 : 0;
      for (const dx of [-1.5, 0, 1.5]) {
        const fx = Math.round(wrist[0] + dx);
        line(
          [
            [fx, wrist[1] - 3, wrist[2] + 2],
            [fx, wrist[1] - 6 - clawReach * 0.5, wrist[2] + 4 + clawReach * 0.5],
            [fx, wrist[1] - 8 - clawReach, wrist[2] + 3 + clawReach],
          ],
          fleshShade,
          0.95
        );
        set(fx, wrist[1] - 8 - clawReach, wrist[2] + 3 + clawReach, boneGrime);
      }
      // Thumb
      line(
        [
          [wrist[0] - s * 2, wrist[1] - 2, wrist[2] + 2],
          [wrist[0] - s * 3, wrist[1] - 5, wrist[2] + 4],
        ],
        fleshShade,
        0.9
      );
      if (isMilitiaRevenant && s > 0) {
        // Notched rusted militia shortsword gripped in right hand
        box(13, 46, 12, 15, 51, 14, chainShade, 'forged_metal');
        box(12, 47, 14, 16, 50, 15, chainShade, 'forged_metal');
        line([[14, 48, 15], [14, 48, 29]], chainShade, 1.2, 'forged_metal');
      } else if (isCryptKnight && s < 0) {
        // Rusted iron knight gauntlet bracer on left forearm
        ellipsoid(wrist[0], wrist[1] + 3, wrist[2] - 2, 4.0, 3.4, 4.0, knightRustPlate, 'forged_metal');
        box(-18, 48, 7, -11, 55, 13, knightSteelEdge, 'forged_metal');
      }
    });
  }

  // 10-15. LEGS & FEET - Shambling forward-bent knees, torn leg wraps, bare/wrapped feet grounded at Y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hip = [s * 7, 51, 0];
    const knee = s < 0 ? [-7, 28, 2] : [7, 28, 1];
    const ankle = [s * 7, 5, -1];

    const legUpLoX = s < 0 ? -15 : 1;
    const legUpHiX = s < 0 ? -1 : 15;
    part(`leg_${side}_upper`, 'pelvis', hip, [legUpLoX, 22, -7], [legUpHiX, 57, 8], ({ ellipsoid, spine }) => {
      ellipsoid(hip[0], hip[1], hip[2], 4.5, 4.5, 4.5, shroudShade);
      ellipsoid(knee[0], knee[1], knee[2], 4.2, 4.2, 4.2, fleshShade);
      spine(
        [
          [hip[0], hip[1], hip[2], isVeteran ? 4.8 : 4.4],
          [s * 7, 39, knee[2] * 0.6, isVeteran ? 4.3 : 3.9],
          [knee[0], knee[1], knee[2], 4.1],
        ],
        fleshShade
      );
      // Tattered burial trouser remnants on upper thigh
      spine(
        [
          [hip[0], hip[1] - 1, hip[2], isVeteran ? 5.0 : 4.6],
          [s * 7, 41, knee[2] * 0.5, isVeteran ? 4.4 : 4.1],
        ],
        shroudShade
      );
    });

    const legLoX = s < 0 ? -14 : 1;
    const legHiX = s < 0 ? -1 : 14;
    part(`leg_${side}_lower`, `leg_${side}_upper`, knee, [legLoX, 1, -7], [legHiX, 34, 8], ({ ellipsoid, spine, line }) => {
      ellipsoid(knee[0], knee[1], knee[2], 4.2, 4.2, 4.2, fleshShade);
      ellipsoid(ankle[0], ankle[1], ankle[2], 4.1, 4.0, 4.1, fleshShade);
      spine(
        [
          [knee[0], knee[1], knee[2], 3.9],
          [s * 7, 17, 0.4, 3.4],
          [ankle[0], ankle[1], ankle[2], 3.6],
        ],
        fleshShade
      );
      // Exposed weathered shin bone patch on left calf
      if (s < 0) {
        line([[-7, 22, 3], [-7, 14, 2]], boneWeathered, 1.1);
      } else {
        // Torn grave-cloth ankle binding on right shin
        spine(
          [
            [7, 15, 0.2, 3.7],
            [7, 8, -0.6, 3.8],
          ],
          shroudShade
        );
      }
      if (hasReeds && s > 0) {
        line([[9, 20, 0], [10, 12, -1], [9, 6, -2]], bogVine, 1.0);
      }
    });

    const footLoX = s < 0 ? -14 : 1;
    const footHiX = s < 0 ? -1 : 14;
    part(`foot_${side}`, `leg_${side}_lower`, ankle, [footLoX, 0, -8], [footHiX, 10, 11], ({ box, ellipsoid, spine }) => {
      ellipsoid(ankle[0], ankle[1], ankle[2], 4.1, 3.9, 4.1, fleshShade);
      // Flat grounded sole at Y = 0
      box(s * 7 - 3, 0, -6, s * 7 + 3, 2, 5, s > 0 ? shroudDark : fleshBruise);
      box(s * 7 - 3, 2, -5, s * 7 + 3, 4, 4, s > 0 ? shroudShade : fleshShade);
      // Bare splayed necrotic toes grounded on Y = 0
      for (const dx of [-2, 0, 2]) {
        const tx = s * 7 + dx;
        const reach = dx === 0 ? 10 : 9;
        spine(
          [
            [tx, 2, 4, 1.3],
            [tx, 1, reach - 1, 1.1],
          ],
          fleshShade
        );
        box(tx - 1, 0, 4, tx + 1, 1, reach - 1, fleshBruise);
        box(tx, 0, reach - 1, tx, 1, reach, boneGrime);
      }
    });
  }

  const handle = r.complete();
  handle.object3D.userData.voxelStats = handle.stats;
  handle.object3D.userData.familyLook = look;
  return handle;
}

/* ==========================================================================
 * 6. PURE-DATA DETACHABLE GEAR SCULPTOR (NO BAKED WEAPONS, SOCKET-LOCAL)
 * ========================================================================== */

export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;

  if (itemId === 'zombie_rusted_shackle') {
    const vs = 0.014;
    const g = grid(18, 28, 18, vs);
    const ox = 9;
    const oy = 21;
    const oz = 9;
    // Rusted iron wrist cuff ring
    for (let a = 0; a < 16; a += 1) {
      const ang = (a * Math.PI) / 8;
      const rx = Math.round(ox + 4.5 * Math.cos(ang));
      const rz = Math.round(oz + 4.5 * Math.sin(ang));
      g.box(rx - 1, 19, rz - 1, rx + 1, 23, rz + 1, chainShade, 1);
    }
    // Iron lock clasp & 3 dangling broken chain links
    g.box(ox - 2, 18, oz + 4, ox + 2, 23, oz + 6, cryptIron, 1);
    for (const [ly, rot] of [[14, 0], [9, 1], [4, 0]]) {
      if (rot === 0) {
        g.box(ox - 2, ly, oz + 4, ox + 2, ly + 4, oz + 5, chainShade, 1);
        g.clearBox(ox - 1, ly + 1, oz + 4, ox + 1, ly + 3, oz + 5);
      } else {
        g.box(ox - 1, ly, oz + 3, ox, ly + 4, oz + 6, chainShade, 1);
        g.clearBox(ox - 1, ly + 1, oz + 4, ox, ly + 3, oz + 5);
      }
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });

    const meshGrid = step > 1 ? g.downsample(step) : g;
    const mesh = meshGrid.meshWithBakedAO({ pivotOrigin: 'center' });
    return Object.freeze({
      itemId,
      socketId: 'hand.L',
      voxelSizeMeters: meshGrid.voxelSizeMeters,
      buffers: mesh.buffers,
      bounds: mesh.bounds,
      stats: mesh.stats,
    });
  }

  if (itemId === 'zombie_grave_shroud_hood') {
    const vs = 0.015;
    const g = grid(24, 24, 26, vs);
    const ox = 12;
    const oy = 11;
    const oz = 12;
    // Draped tattered crypt burial cowl with hollow face opening
    for (let y = 6; y <= 21; y += 1) {
      for (let z = 3; z <= 21; z += 1) {
        for (let x = 2; x <= 22; x += 1) {
          const rad = Math.hypot((x - ox) / 9.5, (y - 13) / 8.5, (z - oz) / 9.5);
          if (rad >= 0.76 && rad <= 1.04) {
            if (z > oz + 4 && y < 17 && Math.abs(x - ox) < 6) continue;
            g.set(x, y, z, burialMantle(x, y, z), 1);
          }
        }
      }
    }
    // Frayed rear cowl tail
    for (let x = 6; x <= 18; x += 1) {
      const hem = 2 + (Math.abs(x * 3) % 4);
      g.box(x, hem, 3, x, 9, 5, shroudShade, 1);
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });

    const meshGrid = step > 1 ? g.downsample(step) : g;
    const mesh = meshGrid.meshWithBakedAO({ pivotOrigin: 'center' });
    return Object.freeze({
      itemId,
      socketId: 'head',
      voxelSizeMeters: meshGrid.voxelSizeMeters,
      buffers: mesh.buffers,
      bounds: mesh.bounds,
      stats: mesh.stats,
    });
  }

  throw new RangeError(`Unsupported zombie detachable gear itemId: ${String(itemId)}`);
}

/* ==========================================================================
 * 7. FROZEN ASSET ENTRY DESCRIPTOR, SOCKETS & EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.296, y: 0, z: -0.216 }),
  max: Object.freeze({ x: 0.296, y: 1.728, z: 0.216 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'hand.L',
    parentBoneId: 'arm_L_lower',
    position: Object.freeze({ x: 0, y: -0.224, z: 0.112 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'hand.R',
    parentBoneId: 'arm_R_lower',
    position: Object.freeze({ x: 0, y: -0.208, z: 0.112 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.160, z: -0.016 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.336, z: -0.144 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.096, 0.112]),
      max: Object.freeze([-0.016, 0.16, 0.144]),
    }),
    center: Object.freeze([-0.048, 0.128, 0.128]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: 0xb8cf92,
    eyelidHex: 0x4e5446,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.032, 0.096, 0.112]),
      max: Object.freeze([0.096, 0.16, 0.144]),
    }),
    center: Object.freeze([0.064, 0.128, 0.128]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: 0xb8cf92,
    eyelidHex: 0x4e5446,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '古墓蹒跚尸鬼',
  nameEn: 'Crypt Shambler Zombie',
  lore: '徘徊于古墓、沼泽与地下遗迹中的复苏尸骸，身披破烂殓布，佝偻前探并凭撕咬与抓挠袭击生者，不知疲倦亦不畏威吓。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'zombie',
    'undead',
    'biped',
    'crypt',
    'marsh',
    'ruin',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 160,
    declaredPrimitives: 15,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['skin_living', 'fabric', 'forged_metal', 'soil', 'timber', 'emissive_rune', 'eye_luminous', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 34,
    elevationDeg: 22,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium_humanoid',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.728,
      shoulderWidth: 0.448,
      chestDepth: 0.256,
      waistWidth: 0.288,
      hipWidth: 0.304,
      armLength: 0.672,
      legLength: 0.816,
      headScale: 1.0,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentActions: EMERGENT_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 34,
    ac: 10,
    speed: 6.0,
    abilities: Object.freeze({ STR: 14, DEX: 7, CON: 16, INT: 3, WIS: 6, CHA: 5 }),
    actions: Object.freeze(['grave_bite', 'shambling_claw_swipe']),
    xpReward: 95,
  }),
  createInstance() {
    const inst = new ArticulatedCreatureSculptBase({
      id: ASSET_ENTRY.id,
      name: ASSET_ENTRY.name,
      nameEn: ASSET_ENTRY.nameEn,
      lore: ASSET_ENTRY.lore,
      tags: [...ASSET_ENTRY.tags],
      icon: ASSET_ENTRY.iconRecipe.recipeId,
      rigCategory: 'biped',
      voxelSize: VOXEL_SIZE_METERS,
      combatStats: {
        ...ASSET_ENTRY.combatStats,
        abilities: { ...ASSET_ENTRY.combatStats.abilities },
        actions: [...ASSET_ENTRY.combatStats.actions],
      },
      buildRigFn(_materials, _voxelSize = VOXEL_SIZE_METERS, variantSeed = 0) {
        const seededLook =
          VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
        return buildZombieCryptShamblerRig(ASSET_ENTRY.id, { look: seededLook });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
    inst.sizeTier = 'medium_humanoid';
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildZombieCryptShamblerRig(ASSET_ENTRY.id, ctx);
    if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
      const rawDispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(rawDispose);
      handle.dispose = () => {
        cancel?.();
        rawDispose();
      };
    }
    return handle;
  },
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
