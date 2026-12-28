/**
 * @file src/content/packs/fauna/creature_families_core/fam_skeleton_base.js
 * Session 5 Priority 1 Creature Family Modeling - Seat 5:
 * Crypt Skeleton Boundary Warden (`cfam_skeleton_crypt_warden`) covering all 20
 * `FamilyCatalog.byCard.skeleton` looks (`common`, `veteran`, `specialist`, `warden`
 * across `base` / `broken_rib`, specialist roles `archer` / `heavy`, and subterranean
 * regional morph `mineral_crust`).
 *
 * Physiological & Skill 17 invariants:
 * - Hollow thoracic ribcage with real intercostal air gaps and hollow chest cavity
 * - Sculpted skull oral cavity passing `oralCavityIntegrityAudit` (0 leaks, 0 exposed)
 * - Overlapping bony condyle plugs (radius >= 4 voxels) passing LOD0 & LOD1 joint audits
 * - `eats: false, fearless: true` -> `idle: 'guard'`, zero `graze`, zero `backstep`
 * - Strict hygiene: zero emojis, zero middle-dot separators, zero smooth primitives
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
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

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
        -0.075,
        0.06,
        0.135
      ],
      "max": [
        -0.015,
        0.105,
        0.165
      ]
    },
    "center": [
      -0.045,
      0.0825,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "GlowingCore",
    "irisHex": "#a8f058",
    "eyelidHex": "#2c2c34",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03,
        0.06,
        0.135
      ],
      "max": [
        0.09,
        0.105,
        0.165
      ]
    },
    "center": [
      0.06,
      0.0825,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "GlowingCore",
    "irisHex": "#a8f058",
    "eyelidHex": "#2c2c34",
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


const ASSET_ID = 'cfam_skeleton_crypt_warden';
const VOXEL_SIZE = 0.015;

/* ============================================================================
 * 1. Coherent Surface Palettes (Aged Bone, Marrow, Crypt Metal, Mineral Crust)
 * ========================================================================== */

const BONE_BLEACH = paint('ashlar', 0xd8cfb8);
const BONE_AGED = paint('plaster', 0xc3b79c);
const BONE_JOINT = paint('plaster', 0x9f9278);
const BONE_MARROW = paint('ashlar', 0x6d6150);
const ORBIT_VOID = 0x1c181e;

const TOMB_CLOTH = paint('silk', 0x453b36);
const TOMB_CLOTH_HEM = paint('silk', 0x2e2623);
const LEATHER_STRAP = paint('timber', 0x563e2d);
const FLETCH_FEATHER = paint('feather', 0x9d9484);

const BRONZE_TARNISH = paint('metal', 0x766948);
const BRONZE_VERDIGRIS = paint('glaze', 0x4d6b5d);
const CRYPT_IRON = paint('metal', 0x4c5058);
const CRYPT_IRON_DARK = paint('metal', 0x33363d);
const MIN_CALCITE = paint('glaze', 0x86bac6);
const MIN_QUARTZ = paint('glaze', 0xc4e5ec);

const PALATE_HEX = 0x8d7166;
const GUM_HEX = 0x6e544c;
const SUBLINGUAL_HEX = 0x5c3f45;

const ABBEY_COWL = paint('silk', 0x2c3b38);
const ABBEY_TRIM = paint('metal', 0x589482);
const ASH_SURCOAT = paint('silk', 0x3b3130);
const ASH_EMBER_TRIM = paint('silk', 0x843524);
const CHARRED_BRONZE = paint('metal', 0x5c4732);
const TEAL_RUNE_HEX = 0x4af0dc;
const TEAL_CORE_HEX = 0xc2fff8;
const ASH_ARROW_TIP_HEX = 0xff7b28;

/* ============================================================================
 * 2. Exact FamilyCatalog Contract (20 of 20 Skeleton Looks) & Motion DNA
 * ========================================================================== */

const FAMILY_ID = 'skeleton';
const RANKS = Object.freeze(['common', 'veteran', 'specialist', 'warden']);
const FORMS = Object.freeze(['base', 'broken_rib', 'bell_chanter', 'ash_archer']);
const SPECIALIST_ROLES = Object.freeze(['archer', 'heavy']);
const REGIONAL_COATS = Object.freeze([null, 'mineral_crust']);

function freezeLook(rank, specialty, form, regional) {
  return Object.freeze({
    familyId: FAMILY_ID,
    rank,
    specialty,
    form,
    regional,
  });
}

const EXPLICIT_LOOKS_LIST = [];
const ALL_VARIANT_LOOKS = [];

for (const rank of RANKS) {
  const roles = rank === 'specialist' ? SPECIALIST_ROLES : [null];
  const rankForms = rank === 'common' ? ['base', 'broken_rib'] : FORMS;
  for (const specialty of roles) {
    for (const form of rankForms) {
      for (const regional of REGIONAL_COATS) {
        const tuple = freezeLook(rank, specialty, form, regional);
        ALL_VARIANT_LOOKS.push(tuple);
        if (specialty !== null || regional !== null || form === 'bell_chanter' || form === 'ash_archer') {
          EXPLICIT_LOOKS_LIST.push(tuple);
        }
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze(ALL_VARIANT_LOOKS);

const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: FAMILY_ID,
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS_LIST),
});

const DEFAULT_LOOK = freezeLook('common', null, 'base', null);

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(rawLook.rank) ? rawLook.rank : 'common';
  const form = FORMS.includes(rawLook.form) ? rawLook.form : 'base';
  const specialty =
    rank === 'specialist' && SPECIALIST_ROLES.includes(rawLook.specialty)
      ? rawLook.specialty
      : null;
  const regional = rawLook.regional === 'mineral_crust' ? 'mineral_crust' : null;
  return { familyId: FAMILY_ID, rank, specialty, form, regional };
}

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_charge',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  strideHz: 1.14,
  sway: 0.038,
  lateral: 0.009,
  counter: 0.075,
  crestLag: 0.18,
  breathHz: 0.22,
  breath: 0.002,
  curiosity: 0.08,
  idle: 'guard',
  windup: 0.44,
  strike: 0.18,
  recovery: 0.50,
});

/* ============================================================================
 * 3. World-Space Micro-Voxel Sculpting & 6-Connectivity Helpers
 * ========================================================================== */

function ensureSixConnected(g, ax, ay, az, fallbackColor) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const sx = Math.max(0, Math.min(X - 1, Math.round(ax)));
  const sy = Math.max(0, Math.min(Y - 1, Math.round(ay)));
  const sz = Math.max(0, Math.min(Z - 1, Math.round(az)));
  const seedIdx = sy * S + sz * X + sx;
  if (!cells[seedIdx]) {
    g.set(sx, sy, sz, fallbackColor, 1);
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

function makeWorldPainter(g, lo) {
  const [ox, oy, oz] = lo;
  const wrap = (c) =>
    typeof c === 'function' ? (lx, ly, lz) => c(lx + ox, ly + oy, lz + oz) : c;

  return {
    set(x, y, z, color, mat = 1) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      const c = typeof color === 'function' ? color(ix, iy, iz) : color;
      g.set(ix - ox, iy - oy, iz - oz, c, mat);
    },
    clear(x, y, z) {
      g.set(Math.round(x) - ox, Math.round(y) - oy, Math.round(z) - oz, 0, 0);
    },
    box(x0, y0, z0, x1, y1, z1, color, mat = 1) {
      g.box(
        Math.round(x0) - ox,
        Math.round(y0) - oy,
        Math.round(z0) - oz,
        Math.round(x1) - ox,
        Math.round(y1) - oy,
        Math.round(z1) - oz,
        wrap(color),
        mat
      );
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      g.clearBox(
        Math.round(x0) - ox,
        Math.round(y0) - oy,
        Math.round(z0) - oz,
        Math.round(x1) - ox,
        Math.round(y1) - oy,
        Math.round(z1) - oz
      );
    },
    ellipsoid(cx, cy, cz, rx, ry, rz, color, mat = 1) {
      g.ellipsoid(cx - ox, cy - oy, cz - oz, rx, ry, rz, wrap(color), mat);
    },
    sweep(samples, color, mat = 1) {
      for (let i = 0; i < samples.length - 1; i += 1) {
        const a = samples[i];
        const b = samples[i + 1];
        const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(2, Math.ceil(dist * 2.1));
        for (let s = 0; s <= steps; s += 1) {
          const t = s / steps;
          const x = a[0] + (b[0] - a[0]) * t;
          const y = a[1] + (b[1] - a[1]) * t;
          const z = a[2] + (b[2] - a[2]) * t;
          const rx = a[3] + (b[3] - a[3]) * t;
          const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
          const rz = (a[5] ?? a[3]) + ((b[5] ?? a[3]) - (a[5] ?? a[3])) * t;
          g.ellipsoid(x - ox, y - oy, z - oz, rx, ry, rz, wrap(color), mat);
        }
      }
    },
    path(pts, color, r = 0, mat = 1) {
      const localPts = pts.map(([x, y, z]) => [x - ox, y - oy, z - oz]);
      strand(g, localPts, wrap(color), r, mat);
    },
  };
}

function sculptCrystalCluster(w, base, spires) {
  for (const [dx, dy, dz, r0, r1] of spires) {
    w.sweep(
      [
        [base[0], base[1], base[2], r0, r0, r0],
        [base[0] + dx * 0.55, base[1] + dy * 0.55, base[2] + dz * 0.55, (r0 + r1) * 0.55],
        [base[0] + dx, base[1] + dy, base[2] + dz, r1],
      ],
      MIN_CALCITE
    );
    w.set(base[0] + dx, base[1] + dy, base[2] + dz, MIN_QUARTZ);
  }
}

/* ============================================================================
 * 4. Skull Oral Cavity Specification (`oralSculpt` + `oralCavityIntegrityAudit`)
 * ========================================================================== */

const JAW_HINGE = Object.freeze([0, 99, -4]);
const SKULL_TIP_Z = 11;

function skullOralSection(z) {
  if (z <= -2) return [104, 7.2, 6.2];
  if (z <= 3) return [103.5, 6.8, 5.8];
  if (z <= 7) return [102.5, 6.0, 5.0];
  return [101.6, 5.0 - (z - 7) * 0.35, 4.3];
}

function createSkullOralHelper() {
  return oralSculpt(skullOralSection, {
    hinge: JAW_HINGE,
    lip: () => 100,
    tip: SKULL_TIP_Z,
    baleen: false,
    skin: (x, y, z) => (y > 106 ? BONE_BLEACH(x, y, z) : BONE_AGED(x, y, z)),
    gum: GUM_HEX,
    palate: PALATE_HEX,
    tongue: SUBLINGUAL_HEX,
  });
}

/* ============================================================================
 * 5. Sentinel Pose Solver (`eats: false, fearless: true`, Dormant Alcove & Alert)
 * ========================================================================== */

function solveSkeletonPose(node, t, clip) {
  const r = node.rotation;
  const name = node.name;
  const side = node.side;

  if (clip === 'idle') {
    if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x -= 0.24;
    } else if (name === 'arm_L_upper' || name === 'arm_R_upper') {
      r.z += side * 0.06;
    }
    return;
  }

  if (clip === 'roar') {
    if (name === 'jaw') {
      const rattle = 0.5 + 0.5 * Math.sin(t * 32);
      r.x = 0.14 + 0.48 * rattle;
    } else if (name === 'arm_L_upper' || name === 'arm_R_upper') {
      r.x -= 0.48;
      r.z += side * 0.18;
    } else if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x -= 0.36;
    }
    return;
  }

  if (clip === 'sleep') {
    if (name === 'torso') {
      r.x += 0.18;
    } else if (name === 'neck_0' || name === 'head') {
      r.x += 0.24;
    } else if (name === 'arm_L_upper' || name === 'arm_R_upper') {
      r.x += 0.18;
      r.z += side * 0.05;
    } else if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x -= 0.42;
    } else if (name === 'leg_L_upper' || name === 'leg_R_upper') {
      r.x -= 0.26;
    } else if (name === 'leg_L_lower' || name === 'leg_R_lower') {
      r.x += 0.38;
    } else if (name === 'foot_L' || name === 'foot_R') {
      r.x -= 0.12;
    }
    return;
  }

  if (clip === 'attack' || clip === 'attack_charge') {
    const phase = 0.5 * (1 - Math.cos(t * 5));
    if (name === 'arm_R_upper') {
      r.x -= 0.65 * phase;
    } else if (name === 'arm_R_lower') {
      r.x -= 0.35 * phase;
    } else if (name === 'arm_L_upper') {
      r.x -= 0.28 * phase;
      r.y += 0.18 * phase;
    } else if (name === 'arm_L_lower') {
      r.x -= 0.42 * phase;
    }
  }
}

/* ============================================================================
 * 6. Articulated V3 Mastercraft Skeleton Builder (16 Nodes / 15 Sculpted Bones)
 * ========================================================================== */

export function buildSkeletonCryptWarden(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isBrokenRib = look.form === 'broken_rib';
  const isBellChanter = look.form === 'bell_chanter';
  const isAshArcher = look.form === 'ash_archer';
  const isVeteran = look.rank === 'veteran';
  const isArcher = look.rank === 'specialist' && look.specialty === 'archer';
  const isHeavy = look.rank === 'specialist' && look.specialty === 'heavy';
  const isWarden = look.rank === 'warden';
  const hasMineral = look.regional === 'mineral_crust';

  const mouth = createSkullOralHelper();
  const { bone, complete } = rig(ASSET_ID, VOXEL_SIZE, 'biped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    solve: solveSkeletonPose,
  });

  bone('root', null, [0, 0, 0]);

  function part(name, parent, pivot, lo, hi, sculptFn) {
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
    bone(name, parent, pivot, dims, anchor, (g) => {
      const w = makeWorldPainter(g, padLo);
      sculptFn(w);
      ensureSixConnected(g, anchor[0], anchor[1], anchor[2], BONE_JOINT(pivot[0], pivot[1], pivot[2]));
    });
  }

  // 1. PELVIS: Hollow pelvic ring (sacrum + iliac wings + pubic arch) + hip/lumbar condyle sockets
  part('pelvis', 'root', [0, 58, 0], [-14, 47, -7], [14, 71, 7], (w) => {
    // Core pelvic pivot & lumbosacral L5/S1 condyle plug at [0, 66, 0] (radius >= 4.3)
    w.ellipsoid(0, 58, 0, 4.4, 4.2, 4.2, BONE_JOINT);
    w.ellipsoid(0, 66, 0, 4.4, 4.4, 4.3, BONE_JOINT);
    // Acetabular hip sockets at [-8, 58, 0] and [8, 58, 0]
    w.ellipsoid(-8, 58, 0, 4.4, 4.4, 4.3, BONE_JOINT);
    w.ellipsoid(8, 58, 0, 4.4, 4.4, 4.3, BONE_JOINT);

    // Sacrum & coccyx wedge up posterior spine
    w.sweep(
      [
        [0, 54, -4, 2.2, 2.0, 1.8],
        [0, 59, -3, 3.8, 2.8, 2.2],
        [0, 66, -1, 3.6, 3.2, 3.0],
      ],
      BONE_AGED
    );

    // Flared iliac crests & anterior pubic symphysis arch with hollow pelvic inlet
    for (const s of [-1, 1]) {
      w.sweep(
        [
          [s * 3, 61, -3, 2.4, 2.6, 2.0],
          [s * 9, 63, -1, 2.8, 3.2, 2.6],
          [s * 11, 61, 2, 2.2, 2.8, 2.4],
          [s * 8, 58, 0, 3.2, 3.0, 2.8],
        ],
        BONE_BLEACH
      );
      w.path(
        [
          [s * 7, 57, 1],
          [s * 5, 55, 3],
          [s * 2, 55, 4],
          [0, 56, 4],
        ],
        BONE_AGED,
        1.5
      );
    }
    w.clearBox(-3, 60, 0, 3, 62, 2);

    // Rank waist attire
    if (isWarden) {
      w.box(-10, 62, -4, 10, 64, 5, CRYPT_IRON);
      w.box(-3, 61, 4, 3, 65, 6, BRONZE_TARNISH);
      w.box(-3, 48, 4, 3, 61, 5, TOMB_CLOTH);
      w.box(-2, 48, 5, 2, 51, 5, BRONZE_VERDIGRIS);
      w.box(-3, 49, -5, 3, 61, -4, TOMB_CLOTH_HEM);
    } else if (isHeavy) {
      w.box(-10, 62, -4, 10, 64, 5, CRYPT_IRON_DARK);
      for (const s of [-1, 1]) {
        w.box(s < 0 ? -12 : 8, 52, -3, s < 0 ? -8 : 12, 62, 4, CRYPT_IRON);
      }
      w.box(-3, 51, 4, 3, 62, 5, TOMB_CLOTH_HEM);
    } else if (isVeteran) {
      w.box(-9, 62, -4, 9, 63, 4, LEATHER_STRAP);
      w.box(-2, 61, 4, 2, 64, 5, BRONZE_TARNISH);
      w.box(-3, 50, 4, 2, 61, 4, TOMB_CLOTH);
    } else {
      w.box(-8, 62, -3, 8, 63, 4, TOMB_CLOTH_HEM);
      w.path(
        [
          [-2, 61, 4],
          [-2, 55, 4],
          [-1, 50, 4],
        ],
        TOMB_CLOTH,
        1.3
      );
      w.path(
        [
          [1, 61, 4],
          [2, 54, 4],
        ],
        TOMB_CLOTH_HEM,
        1.1
      );
    }
  });

  // 2. TORSO: Lumbar/thoracic spine + HOLLOW 5-pair curved ribcage + sternum + variant gear
  part('torso', 'pelvis', [0, 66, 0], [-19, 61, -13], [19, 98, 9], (w) => {
    // Overlapping condyle plugs at waist [0, 66, 0], neck [0, 93, 0], shoulders [+-13, 89, 0]
    w.ellipsoid(0, 66, 0, 4.4, 4.4, 4.3, BONE_JOINT);
    w.ellipsoid(0, 93, 0, 4.4, 4.4, 4.3, BONE_JOINT);
    w.ellipsoid(-13, 89, 0, 4.4, 4.4, 4.3, BONE_JOINT);
    w.ellipsoid(13, 89, 0, 4.4, 4.4, 4.3, BONE_JOINT);

    // Lumbar & thoracic vertebral column along posterior midline
    w.sweep(
      [
        [0, 66, 0, 3.2, 2.8, 3.0],
        [0, 72, -3, 2.5, 2.6, 2.5],
        [0, 81, -4, 2.6, 2.8, 2.5],
        [0, 89, -3, 2.8, 2.8, 2.6],
        [0, 93, 0, 3.3, 2.8, 3.0],
      ],
      BONE_AGED
    );

    // Individual vertebral spinous processes & transverse facets
    for (let y = 70; y <= 90; y += 3) {
      const zSpine = y >= 76 && y <= 86 ? -6 : -5;
      w.box(-1, y, zSpine, 1, y + 1, zSpine + 2, BONE_MARROW);
      w.box(-3, y, zSpine + 2, 3, y, zSpine + 3, BONE_JOINT);
    }

    // Anterior sternum (manubrium + gladiolus + xiphoid tip)
    w.box(-2, 87, 5, 2, 90, 6, BONE_BLEACH);
    w.box(-1, 78, 5, 1, 87, 6, BONE_AGED);
    w.set(0, 77, 5, BONE_MARROW);

    // Superior clavicles (collarbones) & posterior scapulae (shoulder blades)
    for (const s of [-1, 1]) {
      w.box(s < 0 ? -11 : 5, 83, -5, s < 0 ? -5 : 11, 90, -4, BONE_AGED);
      w.path(
        [
          [s * 3, 89, -3],
          [s * 9, 89, -4],
          [s * 13, 89, 0],
        ],
        BONE_BLEACH,
        1.5
      );

      if (isBrokenRib && s < 0) {
        w.path(
          [
            [-2, 90, 5],
            [-5, 91, 4],
          ],
          BONE_BLEACH,
          1.2
        );
        w.path(
          [
            [-10, 91, 2],
            [-13, 89, 0],
          ],
          BONE_MARROW,
          1.3
        );
      } else {
        w.path(
          [
            [s * 2, 90, 5],
            [s * 7, 91, 4],
            [s * 13, 89, 0],
          ],
          BONE_BLEACH,
          1.3
        );
      }
    }

    for (const s of [-1, 1]) {
      w.path(
        [
          [0, 92, -1],
          [s * 5, 91, -2],
          [s * 11, 89, -1],
          [s * 13, 89, 0],
        ],
        BONE_JOINT,
        1.6
      );
    }

    // 5 curved thoracic rib pairs with real intercostal air gaps & hollow chest cavity
    const ribSpecs = [
      { y: 88, rx: 8, zFront: 5, attachY: 88 },
      { y: 84, rx: 10, zFront: 5, attachY: 84 },
      { y: 80, rx: 11, zFront: 5, attachY: 80 },
      { y: 76, rx: 10, zFront: 5, attachY: 78 },
      { y: 73, rx: 8, zFront: 3, attachY: 76 },
    ];

    for (let idx = 0; idx < ribSpecs.length; idx += 1) {
      const { y, rx, zFront, attachY } = ribSpecs[idx];
      for (const s of [-1, 1]) {
        if (isBrokenRib && s < 0 && idx >= 2) {
          w.path(
            [
              [-2, y + 1, -4],
              [-6, y, -3],
              [-8 + (idx - 2), y - 1, -1],
            ],
            idx === 3 ? BONE_MARROW : BONE_AGED
          );
          w.set(-8 + (idx - 2), y - 1, 0, BONE_MARROW);
          continue;
        }
        const pts =
          idx < 4
            ? [
                [s * 2, y + 1, -4],
                [s * Math.round(rx * 0.7), y + 1, -3],
                [s * rx, y, 0],
                [s * Math.round(rx * 0.82), attachY, 3],
                [s * 2, attachY, zFront],
              ]
            : [
                [s * 2, y + 1, -3],
                [s * Math.round(rx * 0.75), y, -2],
                [s * rx, y, 1],
                [s * 6, attachY, zFront],
              ];
        for (let dy = 0; dy <= 1; dy += 1) {
          w.path(
            pts.map(([px, py, pz]) => [px, py + dy, pz]),
            dy === 1 ? BONE_BLEACH : BONE_AGED
          );
        }
      }
    }

    // Ensure central thoracic cavity remains genuinely hollow inside the ribcage
    w.clearBox(-6, 73, -1, 6, 88, 4);

    // Rank & Specialty structural torso equipment
    if (isVeteran) {
      for (const s of [-1, 1]) {
        w.path(
          [
            [0, 89, 6],
            [s * 6, 90, 5],
            [s * 9, 91, 1],
            [s * 6, 91, -4],
            [0, 90, -5],
          ],
          BRONZE_TARNISH,
          1.2
        );
      }
      w.box(-3, 86, 6, 3, 89, 7, BRONZE_VERDIGRIS);
    } else if (isArcher) {
      w.path(
        [
          [-9, 90, 4],
          [-3, 84, 6],
          [3, 78, 6],
          [8, 73, 3],
          [7, 73, -4],
          [2, 80, -6],
          [-4, 88, -5],
          [-9, 90, 0],
        ],
        LEATHER_STRAP,
        1.0
      );
      w.box(-5, 76, -9, 2, 90, -5, LEATHER_STRAP);
      w.box(-6, 88, -10, 3, 90, -5, BONE_JOINT);
      w.box(-5, 75, -9, 2, 77, -5, BONE_JOINT);
      for (const [ax, az, ayTop] of [
        [-4, -8, 96],
        [-2, -7, 97],
        [0, -8, 95],
      ]) {
        w.path(
          [
            [ax, 89, az],
            [ax - 1, ayTop, az - 1],
          ],
          BONE_BLEACH
        );
        w.box(ax - 2, ayTop - 2, az - 2, ax, ayTop, az, FLETCH_FEATHER);
      }
    } else if (isHeavy) {
      w.box(-9, 82, 5, 9, 91, 7, CRYPT_IRON);
      w.box(-7, 76, 5, 7, 82, 6, CRYPT_IRON_DARK);
      w.box(-9, 81, -6, 9, 91, -5, CRYPT_IRON);
      w.box(-2, 80, 7, 2, 90, 7, BRONZE_TARNISH);
      for (const s of [-1, 1]) {
        w.box(s < 0 ? -11 : 8, 89, -5, s < 0 ? -8 : 11, 92, 6, CRYPT_IRON_DARK);
      }
    } else if (isWarden) {
      w.box(-10, 84, 5, 10, 91, 7, CRYPT_IRON);
      w.box(-6, 85, 7, 6, 90, 7, BRONZE_TARNISH);
      w.box(-2, 80, 6, 2, 85, 7, BRONZE_VERDIGRIS);
      w.box(-10, 84, -6, 10, 91, -5, CRYPT_IRON_DARK);
      for (const s of [-1, 1]) {
        w.box(s < 0 ? -11 : 8, 90, -4, s < 0 ? -8 : 11, 94, 4, CRYPT_IRON);
      }
    }

    if (hasMineral) {
      sculptCrystalCluster(w, [8, 84, -3], [
        [5, 5, -3, 2.0, 0.9],
        [4, 2, 3, 1.7, 0.8],
        [2, 6, -4, 1.6, 0.8],
      ]);
    }
    if (isBellChanter) {
      // Hovering pale-teal rune sigil inside hollow ribcage + bronze bell-medallion abbey stole
      w.box(-2, 77, 0, 2, 83, 2, TEAL_RUNE_HEX, 'emissive_rune');
      w.box(-1, 79, 1, 1, 81, 3, TEAL_CORE_HEX, 'emissive_rune');
      for (const s of [-1, 1]) {
        w.box(s * 5 - 1, 68, 6, s * 5 + 1, 90, 7, ABBEY_COWL, 'fabric');
        w.box(s * 5, 68, 7, s * 5, 90, 7, ABBEY_TRIM, 'brass');
        w.box(s * 5 - 1, 68, -7, s * 5 + 1, 90, -6, ABBEY_COWL, 'fabric');
      }
      w.box(-2, 72, 6, 2, 76, 8, ABBEY_TRIM, 'brass');
      w.box(-1, 70, 7, 1, 72, 8, BRONZE_TARNISH, 'brass');
    } else if (isAshArcher) {
      // Ragged cinder-stained surcoat + diagonal spine quiver with ember-tipped arrows
      w.box(-8, 67, 6, 8, 88, 7, (x, y) => (Math.abs(x) >= 7 || y <= 69 ? ASH_EMBER_TRIM(x, y, 6) : ASH_SURCOAT(x, y, 6)), 'fabric');
      w.box(-8, 68, -7, 8, 88, -6, ASH_SURCOAT, 'fabric');
      w.box(-4, 72, -11, 2, 89, -7, LEATHER_STRAP, 'fabric');
      for (const [ax, az, ayTop] of [[-3, -9, 96], [-1, -8, 97], [1, -9, 95]]) {
        w.path([[ax, 88, az], [ax - 1, ayTop, az - 1]], BONE_BLEACH);
        w.box(ax - 1, ayTop - 1, az - 1, ax, ayTop, az, ASH_ARROW_TIP_HEX, 'emissive_rune');
      }
    }
  });

  // 3. NECK_0: Cervical vertebrae C1-C7 with overlapping condyle plugs
  part('neck_0', 'torso', [0, 93, 0], [-6, 88, -6], [6, 104, 6], (w) => {
    w.ellipsoid(0, 93, 0, 4.3, 4.3, 4.2, BONE_JOINT);
    w.ellipsoid(0, 99, 0, 4.3, 4.3, 4.2, BONE_JOINT);
    w.sweep(
      [
        [0, 93, 0, 3.0, 2.6, 3.0],
        [0, 96, -1, 2.6, 2.4, 2.7],
        [0, 99, 0, 3.0, 2.6, 3.0],
      ],
      BONE_AGED
    );
    for (const y of [94, 96, 98]) {
      w.box(-1, y, -4, 1, y, -2, BONE_MARROW);
    }
  });

  // 4. HEAD: Sculpted skull cranium, occipital bun, recessed dark orbits, vaulted palate & throat
  part('head', 'neck_0', [0, 99, 0], [-11, 94, -12], [11, 119, 13], (w) => {
    // Atlanto-occipital joint plug at [0, 99, 0] (radius >= 4.3)
    w.ellipsoid(0, 99, 0, 4.4, 4.3, 4.3, BONE_JOINT);

    // Cranial vault (occipital bun reaching z = -11, parietal/frontal dome up to Y = 114)
    w.ellipsoid(0, 107, -1, 7.6, 7.4, 8.6, BONE_BLEACH);
    w.ellipsoid(0, 105, -6, 5.2, 4.4, 5.2, BONE_AGED);
    w.ellipsoid(0, 105, 4, 6.6, 5.6, 6.8, BONE_AGED);

    // Temporal mandibular socket enclosure wrapping jaw hinge [0, 99, -4]
    w.box(-7, 96, -8, 7, 104, 1, BONE_AGED);

    // Upper maxilla block before sculpting oral vault & facial apertures
    w.box(-5, 100, 1, 5, 107, 11, BONE_BLEACH);
    w.box(-4, 100, 11, 4, 105, 11, BONE_AGED);

    // Carve vaulted bony hard palate across z in [2..11] with roof sigma >= 1.1
    w.clearBox(-4, 96, 2, 4, 105, 11);
    for (let z = 2; z <= 11; z += 1) {
      const halfW = z <= 7 ? 4 : z <= 9 ? 3 : 2;
      for (let x = -halfW; x <= halfW; x += 1) {
        const archZ = Math.max(0, 1 - ((z - 4.5) / 4.1) ** 2);
        const archX = Math.max(0, 1 - (Math.abs(x) / 2.35) ** 2);
        const vaultH = Math.round(4.6 * archZ * archX);
        const roofY = 100 + vaultH;
        const isPalate = Math.abs(x) <= 2 && z >= 3 && z <= 8 && vaultH >= 1;
        w.box(x, roofY, z, x, Math.max(roofY, 106), z, isPalate ? mouth.meta.palate : mouth.meta.gum);
      }
    }

    // Sealed dark pharyngeal throat back-wall for z <= back (back = -4 + 5 = 1)
    w.box(-4, 96, -3, 4, 104, 1, mouth.meta.throat);

    // Supraorbital brow ridge & zygomatic cheekbone arches
    w.box(-6, 106, 7, 6, 107, 10, BONE_BLEACH);
    for (const s of [-1, 1]) {
      w.path(
        [
          [s * 7, 102, 0],
          [s * 8, 102, 4],
          [s * 6, 102, 8],
        ],
        BONE_BLEACH,
        1.2
      );
      w.clearBox(s < 0 ? -6 : 6, 101, 2, s < 0 ? -6 : 6, 103, 5);
    }

    // Deep dark recessed orbital eye sockets with glowing necromantic soul-flame iris cores (`eye_cornea`)
    for (const s of [-1, 1]) {
      const xIn = s < 0 ? -5 : 2;
      const xOut = s < 0 ? -2 : 5;
      const xCoreLo = s < 0 ? -4 : 3;
      const xCoreHi = s < 0 ? -3 : 4;
      w.clearBox(xIn, 103, 9, xOut, 105, 11);
      w.box(xIn, 103, 8, xOut, 105, 8, ORBIT_VOID);
      w.box(xCoreLo, 103, 9, xCoreHi, 104, 10, isBellChanter ? TEAL_RUNE_HEX : 0xa8f058, 'eye_cornea');
      w.set(s * 3, 104, 10, isBellChanter ? TEAL_CORE_HEX : 0xf0ffd0, 'eye_cornea');
      w.set(s * 4, 103, 10, isBellChanter ? 0x186e68 : 0x3b7a1e, 'eye_cornea');
    }

    // Recessed piriform nasal aperture at z = 10..11 with dark vomer septum
    w.clearBox(-1, 102, 10, 1, 104, 11);
    w.box(-1, 102, 9, 1, 104, 9, ORBIT_VOID);
    w.box(0, 102, 10, 0, 103, 10, BONE_MARROW);

    // Upper maxillary ivory teeth row along outer dental arch (keeping y <= 99 rays open)
    for (let z = 4; z <= 9; z += 2) {
      for (const s of [-1, 1]) {
        const tx = z <= 7 ? s * 4 : s * 3;
        w.box(tx, 100, z, tx, 101, z, mouth.meta.teeth);
      }
    }
    for (const tx of [-2, 0, 2]) {
      w.set(tx, 100, 11, mouth.meta.teeth);
    }

    // Warden tall burial-vault iron crown / helm crest
    if (isWarden) {
      for (let a = 0; a < 16; a += 1) {
        const rad = (a * Math.PI) / 8;
        const cx = Math.round(7.6 * Math.sin(rad));
        const cz = -1 + Math.round(8.4 * Math.cos(rad));
        w.box(cx, 108, cz, cx, 110, cz, CRYPT_IRON);
      }
      w.box(-1, 110, 7, 1, 117, 8, CRYPT_IRON);
      w.set(0, 118, 7, BRONZE_TARNISH);
      for (const s of [-1, 1]) {
        w.box(s * 6, 110, 2, s * 7, 116, 3, CRYPT_IRON_DARK);
        w.set(s * 6, 117, 2, BRONZE_TARNISH);
      }
      w.box(0, 105, 10, 0, 109, 11, CRYPT_IRON);
    }

    if (hasMineral) {
      sculptCrystalCluster(w, [5, 111, 2], [
        [4, 5, 1, 1.8, 0.8],
        [3, 3, -2, 1.5, 0.8],
      ]);
    }
    if (isBellChanter) {
      // Hooded verdigris-trimmed abbey cowl framing skull while leaving sockets clear
      w.ellipsoid(0, 108, -2, 9.2, 7.6, 9.6, ABBEY_COWL, 'fabric');
      w.clearBox(-6, 98, 4, 6, 106, 13);
      w.box(-7, 106, 5, 7, 108, 7, ABBEY_TRIM, 'brass');
      w.box(-8, 99, -2, -6, 107, 6, ABBEY_TRIM, 'brass');
      w.box(6, 99, -2, 8, 107, 6, ABBEY_TRIM, 'brass');
    } else if (isAshArcher) {
      // Charred bronze kettle-sallet helm with broad sloped brim
      w.ellipsoid(0, 109, -1, 8.8, 5.4, 9.2, CHARRED_BRONZE, 'brass');
      w.box(-10, 107, -10, 10, 108, 10, CHARRED_BRONZE, 'brass');
      w.box(-1, 103, 9, 1, 107, 11, CRYPT_IRON, 'forged_metal');
    }
  });

  // 5. JAW: Articulated U-shaped mandible with tucked rear condyles & sculpted sublingual floor
  part('jaw', 'head', JAW_HINGE, [-7, 93, -7], [7, 102, 12], (w) => {
    // Tucked rear mandibular condyle bar centered at JAW_HINGE [0, 99, -4]
    w.box(-4, 97, -6, 4, 101, -2, BONE_JOINT);

    // Bilateral ascending rami & curved lower mandibular body to chin symphysis
    for (const s of [-1, 1]) {
      w.sweep(
        [
          [s * 4, 99, -4, 1.8, 2.0, 1.8],
          [s * 4, 96, 0, 1.6, 1.8, 2.0],
          [s * 3.5, 95.5, 6, 1.5, 1.6, 2.0],
          [s * 2, 95.5, 10, 1.5, 1.6, 1.6],
        ],
        BONE_AGED
      );
    }
    w.box(-2, 94, 9, 2, 97, 11, BONE_BLEACH);

    // Sculpted inner sublingual bone floor across z in [0..9] with trough sigma >= 0.95
    for (let z = 0; z <= 9; z += 1) {
      const halfW = z <= 6 ? 3 : 2;
      for (let x = -halfW; x <= halfW; x += 1) {
        const riseZ = Math.max(0, 1 - ((z - 3) / 4.8) ** 2);
        const riseX = Math.max(0, 1 - (Math.abs(x) / 2.6) ** 2);
        const topY = 95 + Math.round(3.2 * riseZ * riseX);
        const isTongue = Math.abs(x) <= 1 && z >= 3 && z <= 8;
        w.box(x, 94, z, x, topY, z, isTongue ? mouth.meta.tongue : mouth.meta.gum);
      }
    }

    // Lower mandibular ivory teeth row along outer alveolar rim
    for (let z = 3; z <= 9; z += 2) {
      for (const s of [-1, 1]) {
        const tx = z <= 6 ? s * 4 : s * 3;
        w.box(tx, 97, z, tx, 98, z, mouth.meta.teeth);
      }
    }
    for (const tx of [-1, 1]) {
      w.box(tx, 97, 11, tx, 98, 11, mouth.meta.teeth);
    }
  });

  // 6-9. ARMS: Humerus + scapula head -> Radius/Ulna dual-bone forearm + bony grip hand
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shoulder = [s * 13, 89, 0];
    const elbow = [s * 15, 68, 0];

    part(
      `arm_${side}_upper`,
      'torso',
      shoulder,
      [s < 0 ? -22 : 8, 63, -7],
      [s < 0 ? -8 : 22, 96, 7],
      (w) => {
        w.ellipsoid(shoulder[0], shoulder[1], shoulder[2], 4.3, 4.3, 4.2, BONE_JOINT);
        w.ellipsoid(elbow[0], elbow[1], elbow[2], 4.2, 4.2, 4.2, BONE_JOINT);

        w.sweep(
          [
            [s * 13, 89, 0, 2.6, 2.8, 2.6],
            [s * 14, 79, -0.5, 1.8, 2.0, 1.8],
            [s * 15, 68, 0, 2.5, 2.4, 2.3],
          ],
          BONE_BLEACH
        );

        if (isVeteran && s < 0) {
          w.ellipsoid(-15, 91, 0, 5.2, 3.8, 5.0, BRONZE_TARNISH);
          w.box(-19, 92, -3, -17, 95, 3, BRONZE_VERDIGRIS);
        } else if (isHeavy) {
          w.ellipsoid(s * 15, 91, 0, 5.4, 4.0, 5.2, CRYPT_IRON);
          w.sweep(
            [
              [s * 17, 93, 0, 1.8, 1.8, 1.8],
              [s * 20, 96, 0, 0.9, 0.9, 0.9],
            ],
            CRYPT_IRON_DARK
          );
        } else if (isWarden) {
          w.ellipsoid(s * 15, 91, 0, 5.2, 3.8, 5.0, CRYPT_IRON);
          w.box(s < 0 ? -19 : 13, 89, -4, s < 0 ? -13 : 19, 90, 4, BRONZE_TARNISH);
        }

        if (hasMineral && s > 0) {
          sculptCrystalCluster(w, [16, 91, 0], [
            [4, 4, -1, 1.8, 0.8],
            [3, 2, 3, 1.5, 0.8],
          ]);
        }
      }
    );

    part(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      elbow,
      [s < 0 ? -20 : 10, 42, -5],
      [s < 0 ? -10 : 20, 73, 7],
      (w) => {
        w.ellipsoid(elbow[0], elbow[1], elbow[2], 4.2, 4.2, 4.2, BONE_JOINT);

        w.path(
          [
            [s * 15, 68, -1],
            [s * 16, 58, -2],
            [s * 16, 49, -1],
          ],
          BONE_AGED,
          1.2
        );
        w.path(
          [
            [s * 15, 68, 1],
            [s * 15, 58, 2],
            [s * 16, 49, 2],
          ],
          BONE_BLEACH,
          1.2
        );

        w.ellipsoid(s * 16, 49, 1, 2.3, 1.8, 2.4, BONE_JOINT);
        for (const dz of [-1, 1, 3]) {
          w.path(
            [
              [s * 16, 48, dz],
              [s * 17, 45, dz + 1],
              [s * 15, 44, dz + 1],
            ],
            BONE_BLEACH,
            0.9
          );
        }
        w.path(
          [
            [s * 15, 48, 3],
            [s * 14, 46, 4],
          ],
          BONE_AGED,
          0.9
        );

        if (isArcher && s < 0) {
          w.box(-18, 52, -3, -14, 62, 3, LEATHER_STRAP);
          w.box(-18, 54, -3, -18, 60, 3, BONE_JOINT);
        } else if (isHeavy || isWarden) {
          w.box(s < 0 ? -18 : 14, 52, -3, s < 0 ? -14 : 18, 61, 3, CRYPT_IRON_DARK);
        }
      }
    );
  }

  // 10-15. LEGS & FEET: Femur -> Tibia/Fibula dual-bone shin -> Grounded Tarsal/Metatarsal Foot
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hip = [s * 8, 58, 0];
    const knee = [s * 8, 32, 0];
    const ankle = [s * 8, 6, -1];

    part(
      `leg_${side}_upper`,
      'pelvis',
      hip,
      [s < 0 ? -15 : 2, 27, -6],
      [s < 0 ? -2 : 15, 63, 6],
      (w) => {
        w.ellipsoid(hip[0], hip[1], hip[2], 4.3, 4.3, 4.2, BONE_JOINT);
        w.ellipsoid(knee[0], knee[1], knee[2], 4.2, 4.2, 4.2, BONE_JOINT);

        w.ellipsoid(s * 10.5, 56, 0, 2.4, 2.6, 2.4, BONE_AGED);
        w.sweep(
          [
            [s * 10, 56, 0, 2.5, 2.5, 2.4],
            [s * 8.5, 44, 0.8, 2.0, 2.0, 2.1],
            [s * 8, 32, 0, 2.8, 2.6, 2.7],
          ],
          BONE_BLEACH
        );
        w.ellipsoid(s * 8, 33, 3.2, 1.8, 2.0, 1.4, BONE_BLEACH);
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      knee,
      [s < 0 ? -15 : 2, 2, -6],
      [s < 0 ? -2 : 15, 37, 7],
      (w) => {
        w.ellipsoid(knee[0], knee[1], knee[2], 4.2, 4.2, 4.2, BONE_JOINT);
        w.ellipsoid(ankle[0], ankle[1], ankle[2], 4.2, 4.1, 4.2, BONE_JOINT);

        w.sweep(
          [
            [s * 7.6, 31, 0.8, 2.3, 2.2, 2.3],
            [s * 7.6, 18, 0.5, 1.6, 1.8, 1.8],
            [s * 7.8, 7, -0.5, 2.1, 2.0, 2.1],
          ],
          BONE_BLEACH
        );
        w.path(
          [
            [s * 10, 30, -1],
            [s * 10, 18, -2],
            [s * 10, 7, -1],
          ],
          BONE_AGED,
          1.0
        );

        if (isWarden) {
          w.box(s < 0 ? -11 : 5, 10, 1, s < 0 ? -5 : 11, 27, 4, CRYPT_IRON);
          w.box(s < 0 ? -9 : 7, 13, 4, s < 0 ? -7 : 9, 25, 4, BRONZE_TARNISH);
        } else if (isHeavy) {
          w.box(s < 0 ? -11 : 5, 10, 1, s < 0 ? -5 : 11, 25, 4, CRYPT_IRON_DARK);
        }

        if (hasMineral && s > 0) {
          sculptCrystalCluster(w, [10, 19, 1], [[3, 4, 1, 1.5, 0.8]]);
        }
      }
    );

    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      ankle,
      [s < 0 ? -14 : 2, 0, -9],
      [s < 0 ? -2 : 14, 11, 13],
      (w) => {
        w.ellipsoid(ankle[0], ankle[1], ankle[2], 4.2, 4.0, 4.2, BONE_JOINT);

        // Posterior calcaneus heel tuber resting firmly on Y = 0
        w.box(s < 0 ? -10 : 6, 0, -8, s < 0 ? -6 : 10, 4, -1, BONE_AGED);

        // Tarsal arch & 3 splayed metatarsal/phalangeal toe rays reaching Z = 12 on Y = 0
        w.box(s < 0 ? -11 : 5, 2, -1, s < 0 ? -5 : 11, 5, 5, BONE_BLEACH);
        for (const dx of [-2, 0, 2]) {
          const tx = s * 8 + dx;
          const tipZ = 12 - Math.abs(dx);
          w.path(
            [
              [tx, 3, 3],
              [tx, 1, 7],
              [tx, 0, tipZ],
            ],
            BONE_BLEACH,
            1.1
          );
          w.box(tx - 1, 0, 5, tx + 1, 1, tipZ, BONE_AGED);
        }
      }
    );
  }

  return complete();
}

/* ============================================================================
 * 7. Pure-Data Detachable Equipment Helper (`grip.R` Sword & `grip.L` Shield)
 * ========================================================================== */

export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;

  if (itemId === 'skeleton_rusted_broadsword') {
    const g = grid(25, 76, 13, VOXEL_SIZE);
    const ox = 12;
    const oy = 12;
    const oz = 6;
    g.ellipsoid(ox, 3, oz, 2.4, 2.2, 2.4, BONE_BLEACH, 1);
    g.box(ox - 1, 5, oz - 1, ox + 1, 16, oz + 1, LEATHER_STRAP, 1);
    g.box(ox - 7, 17, oz - 2, ox + 7, 19, oz + 2, BRONZE_TARNISH, 1);
    g.box(ox - 9, 18, oz - 1, ox - 7, 20, oz + 1, BRONZE_VERDIGRIS, 1);
    g.box(ox + 7, 18, oz - 1, ox + 9, 20, oz + 1, BRONZE_VERDIGRIS, 1);
    for (let y = 20; y <= 73; y += 1) {
      const halfW = y < 64 ? 3 : Math.max(0, Math.round(((73 - y) / 9) * 3));
      g.box(ox - halfW, y, oz - 1, ox + halfW, y, oz + 1, CRYPT_IRON, 1);
      if (y < 60) {
        g.set(ox, y, oz - 1, CRYPT_IRON_DARK, 1);
        g.set(ox, y, oz + 1, CRYPT_IRON_DARK, 1);
      }
    }
    g.clearBox(ox + 2, 36, oz - 1, ox + 3, 38, oz + 1);
    g.clearBox(ox - 3, 51, oz - 1, ox - 2, 52, oz + 1);

    const meshGrid = step === 1 ? g : g.downsample(step);
    const mesh = meshGrid.meshWithBakedAO();
    const shift = [-ox * VOXEL_SIZE, -oy * VOXEL_SIZE, -oz * VOXEL_SIZE];
    for (const buf of mesh.buffers) {
      for (let i = 0; i < buf.positions.length; i += 3) {
        buf.positions[i] += shift[0];
        buf.positions[i + 1] += shift[1];
        buf.positions[i + 2] += shift[2];
      }
    }
    return {
      itemId,
      socketId: 'grip.R',
      voxelSizeMeters: meshGrid.voxelSizeMeters,
      buffers: mesh.buffers,
      bounds: {
        min: {
          x: +(mesh.bounds.min.x + shift[0]).toFixed(5),
          y: +(mesh.bounds.min.y + shift[1]).toFixed(5),
          z: +(mesh.bounds.min.z + shift[2]).toFixed(5),
        },
        max: {
          x: +(mesh.bounds.max.x + shift[0]).toFixed(5),
          y: +(mesh.bounds.max.y + shift[1]).toFixed(5),
          z: +(mesh.bounds.max.z + shift[2]).toFixed(5),
        },
      },
      stats: mesh.stats,
    };
  }

  if (itemId === 'skeleton_crypt_heater_shield') {
    const g = grid(15, 46, 33, VOXEL_SIZE);
    const ox = 5;
    const oy = 25;
    const oz = 16;
    for (let y = 4; y <= 42; y += 1) {
      const taper = y >= 22 ? 13 : Math.max(2, Math.round(((y - 4) / 18) * 13));
      for (let dz = -taper; dz <= taper; dz += 1) {
        const curveX = ox - 2 - Math.round((dz * dz) / 56);
        const isRim = y <= 5 || y >= 41 || Math.abs(dz) >= taper - 1;
        g.box(
          curveX - 1,
          y,
          oz + dz,
          curveX,
          y,
          oz + dz,
          isRim ? CRYPT_IRON : LEATHER_STRAP,
          1
        );
      }
    }
    g.ellipsoid(ox - 4, 25, oz, 2.4, 4.2, 4.2, CRYPT_IRON_DARK, 1);
    g.box(ox - 4, 15, oz - 1, ox - 3, 35, oz + 1, BONE_AGED, 1);
    g.box(ox - 4, 24, oz - 7, ox - 3, 26, oz + 7, BONE_AGED, 1);
    g.box(ox - 2, oy - 3, oz - 5, ox + 2, oy + 3, oz - 3, LEATHER_STRAP, 1);
    g.box(ox - 2, oy - 3, oz + 3, ox + 2, oy + 3, oz + 5, LEATHER_STRAP, 1);
    g.box(ox + 1, oy - 3, oz - 5, ox + 2, oy + 3, oz + 5, LEATHER_STRAP, 1);

    const meshGrid = step === 1 ? g : g.downsample(step);
    const mesh = meshGrid.meshWithBakedAO();
    const shift = [-ox * VOXEL_SIZE, -oy * VOXEL_SIZE, -oz * VOXEL_SIZE];
    for (const buf of mesh.buffers) {
      for (let i = 0; i < buf.positions.length; i += 3) {
        buf.positions[i] += shift[0];
        buf.positions[i + 1] += shift[1];
        buf.positions[i + 2] += shift[2];
      }
    }
    return {
      itemId,
      socketId: 'grip.L',
      voxelSizeMeters: meshGrid.voxelSizeMeters,
      buffers: mesh.buffers,
      bounds: {
        min: {
          x: +(mesh.bounds.min.x + shift[0]).toFixed(5),
          y: +(mesh.bounds.min.y + shift[1]).toFixed(5),
          z: +(mesh.bounds.min.z + shift[2]).toFixed(5),
        },
        max: {
          x: +(mesh.bounds.max.x + shift[0]).toFixed(5),
          y: +(mesh.bounds.max.y + shift[1]).toFixed(5),
          z: +(mesh.bounds.max.z + shift[2]).toFixed(5),
        },
      },
      stats: mesh.stats,
    };
  }

  return null;
}

/* ============================================================================
 * 8. Canonical Asset Entry Descriptor & Detachable Socket Contracts
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.2925, y: 0, z: -0.1875 }),
  max: Object.freeze({ x: 0.2925, y: 1.725, z: 0.1875 }),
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
    tag: 'creature_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const CREATURE_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'grip.R',
    parentBoneId: 'arm_R_lower',
    position: Object.freeze({ x: 0.015, y: -0.33, z: 0.03 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'grip.L',
    parentBoneId: 'arm_L_lower',
    position: Object.freeze({ x: -0.015, y: -0.30, z: 0.03 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.30, z: -0.09 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.135, z: 0.015 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 36,
  elevationDeg: 22,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.86,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
});

const BUDGET = Object.freeze({
  category: 'creature',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 160,
  declaredPrimitives: 96,
  sharedMaterialKeys: Object.freeze(['opaque_voxel']),
  instanced: false,
  voxelSizeMeters: VOXEL_SIZE,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

const CREATURE_META = Object.freeze({
  rigCategory: 'biped',
  sizeTier: 'medium_humanoid',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  plainNamingVerified: true,
  animateStates: AVAILABLE_ACTIONS,
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '古墓骷髅守卫',
  nameEn: 'Crypt Skeleton Boundary Warden',
  lore: '在古旧巡道、矿坑与墓室中静伏守界的白骨构骸，听令巡行归位，中空肋笼与关节骨榫清晰可辨，既不进食也不畏痛楚或恐吓。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'creature',
    'skeleton',
    'undead_construct',
    'crypt_warden',
    'biped',
    'creature_family',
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
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  createInstance() {
    return new ArticulatedCreatureSculptBase({
      id: ASSET_ID,
      name: '古墓骷髅守卫',
      nameEn: 'Crypt Skeleton Boundary Warden',
      lore: '在古旧巡道、矿坑与墓室中静伏守界的白骨构骸，听令巡行归位，中空肋笼与关节骨榫清晰可辨，既不进食也不畏痛楚或恐吓。',
      icon: ICON_RECIPE.recipeId,
      tags: ['creature', 'skeleton', 'undead_construct', 'crypt_warden', 'biped'],
      rigCategory: 'biped',
      voxelSize: VOXEL_SIZE,
      buildRigFn() {
        return buildSkeletonCryptWarden({
          lodLevel: 0,
          motionProfile: MOTION_PROFILE,
          availableActions: AVAILABLE_ACTIONS,
        });
      },
      animateRigFn(handle, animState = 'idle', elapsed = 0) {
        if (handle && typeof handle.animate === 'function') {
          handle.animate(elapsed, animState);
        }
      },
    });
  },
  buildVisual(ctx = {}) {
    const handle = buildSkeletonCryptWarden({
      ...ctx,
      motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
      availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    });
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
