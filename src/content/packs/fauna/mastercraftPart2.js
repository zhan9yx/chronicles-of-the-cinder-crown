/**
 * @file src/content/packs/fauna/mastercraftPart2.js
 * Session 2 Voxel V3.2 Mastercraft (Wave W01 Carbon-03):
 * Part 2 / 2 articulated V3 natural wildlife rework (final 13 species -> full pack 26/26 completion)
 * for `pack_c2_fauna_natural_wildlife`:
 *
 *  Large Beasts & Colossal Megafauna:
 *   14. `c2_fauna_plow_water_ox` (河谷耕牛 — `quadruped`, 24 nodes, `0.022m`)
 *   15. `c2_fauna_tundra_antler_elk` (苔原大麋鹿 — `quadruped`, 24 nodes, `0.022m`)
 *   16. `c2_fauna_coastal_humpback_whale` (近海座头鲸 — `serpentine_aquatic`, 11 nodes, 16.03m continuous loft, `0.035m`)
 *   17. `c2_fauna_frost_woolly_mammoth` (寒原长毛猛犸 — `quadruped`, 26 nodes w/ curling trunk & grounded soles, `0.025m`)
 *   18. `c2_fauna_pelagic_reef_turtle` (远洋巨海龟 — `serpentine_aquatic`, 14 nodes, `0.020m`)
 *
 *  High-Frequency Riverbank, Woodland, Crag & Wetland Wildlife:
 *   19. `c5_fau_riverbank_otter` (水獭 — `quadruped`, 24 nodes, `0.0080m`)
 *   20. `c5_fau_woodland_red_fox` (红狐 — `quadruped`, 24 nodes, `0.0100m`)
 *   21. `c5_fau_cliff_mountain_goat` (山羊 — `quadruped`, 24 nodes, `0.0140m`)
 *   22. `c5_fau_pond_white_goose` (白鹅 — `avian`, 20 nodes, 4-fold wings, `0.0110m`)
 *   23. `c5_fau_forest_spotted_deer` (林鹿 — `quadruped`, 24 nodes, `0.0145m`)
 *   24. `c5_fau_thicket_hedgehog` (刺猬 — `quadruped`, 24 nodes, `0.0058m`)
 *   25. `c5_fau_wetland_grey_crane` (灰鹤 — `avian`, 20 nodes, 4-fold wings, `0.0140m`)
 *   26. `c5_fau_meadow_brown_hare` (野兔 — `quadruped`, 24 nodes, `0.0080m`)
 *
 * Strict hygiene: zero Unicode emoji, zero middle-dots, zero smooth geometry primitives.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { paint, strand, upgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor } from '../../../core/creature_motion/AnatomyLoft.js';

function setC(g, x, y, z, mat) {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat);
}

/**
 * Stamps a solid joint core (`coreSpan` = 2 or 3) at `(ax, ay, az)` so:
 *  1. Global bind-pose coordinate `bone.origin` is occupied (0 `DETACHED_*`).
 *  2. `downsample(lodStep)` at `lodLevel === 1` retains >= 1 voxel in its anchor cell (0 `Empty bone`).
 * Then prunes any stray unattached voxel so every bone grid has `components === 1` (0 `DISCONNECTED`).
 */
function sealBone(g, ax, ay, az, coreMat, coreSpan = 2) {
  const span = Math.max(2, coreSpan);
  const x0 = Math.max(0, Math.min(g.dimX - span, Math.round(ax)));
  const y0 = Math.max(0, Math.min(g.dimY - span, Math.round(ay)));
  const z0 = Math.max(0, Math.min(g.dimZ - span, Math.round(az)));
  g.box(x0, y0, z0, x0 + span - 1, y0 + span - 1, z0 + span - 1, coreMat);

  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const seed = Math.round(ay) * S + Math.round(az) * X + Math.round(ax);
  const start = cells[seed] ? seed : y0 * S + z0 * X + x0;
  if (!cells[start]) return;

  const vis = new Uint8Array(cells.length);
  const q = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  vis[start] = 1;
  q[tail++] = start;

  while (head < tail) {
    const cur = q[head++];
    const x = cur % X;
    const z = Math.floor(cur / X) % Z;
    const y = Math.floor(cur / S);
    if (x > 0 && cells[cur - 1] && !vis[cur - 1]) {
      vis[cur - 1] = 1;
      q[tail++] = cur - 1;
    }
    if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) {
      vis[cur + 1] = 1;
      q[tail++] = cur + 1;
    }
    if (z > 0 && cells[cur - X] && !vis[cur - X]) {
      vis[cur - X] = 1;
      q[tail++] = cur - X;
    }
    if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) {
      vis[cur + X] = 1;
      q[tail++] = cur + X;
    }
    if (y > 0 && cells[cur - S] && !vis[cur - S]) {
      vis[cur - S] = 1;
      q[tail++] = cur - S;
    }
    if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) {
      vis[cur + S] = 1;
      q[tail++] = cur + S;
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) {
      cells[i] = 0;
    }
  }
}

/* ============================================================================
 * V3.2 Species Motion Profiles & Action Repertoires (Part 2 Target Species)
 * ========================================================================== */

const WHALE_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  strideHz: 0.28,
  sway: 0.045,
  lateral: 0.018,
  counter: 0.03,
  tailLag: 0.81,
  crestLag: 0.34,
  breathHz: 0.16,
  breath: 0.012,
  curiosity: 0.022,
  idle: 'prowl',
  windup: 1.06,
  strike: 0.44,
  recovery: 1.22,
});

const WHALE_AVAILABLE_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'bank',
  'prowl',
  'backstep',
  'attack_breach_slam',
  'attack_tail_sweep',
  'attack_charge',
  'attack_stomp',
  'attack_bite',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const WATER_OX_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.06,
  sway: 0.072,
  counter: 0.066,
  tailLag: 0.74,
  crestLag: 0.18,
  curiosity: 0.12,
  breathHz: 0.34,
  breath: 0.011,
  idle: 'graze',
  windup: 0.68,
  strike: 0.26,
  recovery: 0.74,
});

const WATER_OX_AVAILABLE_ACTIONS = Object.freeze([
  'backstep',
  'graze',
  'attack_charge',
  'attack_stomp',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const REEF_TURTLE_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  strideHz: 0.62,
  sway: 0.054,
  lateral: 0.024,
  counter: 0.036,
  tailLag: 0.64,
  crestLag: 0.22,
  breathHz: 0.24,
  breath: 0.008,
  idle: 'prowl',
  windup: 0.56,
  strike: 0.22,
  recovery: 0.62,
});

const REEF_TURTLE_AVAILABLE_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'bank',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);


const TUNDRA_ELK_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.24,
  sway: 0.068,
  counter: 0.062,
  tailLag: 0.66,
  crestLag: 0.16,
  curiosity: 0.22,
  breathHz: 0.36,
  breath: 0.011,
  idle: 'graze',
  windup: 0.62,
  strike: 0.24,
  recovery: 0.68,
});

const TUNDRA_ELK_AVAILABLE_ACTIONS = Object.freeze([
  'backstep',
  'graze',
  'attack_charge',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const RIVERBANK_OTTER_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.88,
  sway: 0.082,
  lateral: 0.036,
  counter: 0.058,
  tailLag: 0.84,
  crestLag: 0.2,
  curiosity: 0.32,
  breathHz: 0.54,
  breath: 0.012,
  idle: 'forage',
  windup: 0.42,
  strike: 0.18,
  recovery: 0.48,
});

const RIVERBANK_OTTER_AVAILABLE_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const WOODLAND_FOX_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.94,
  sway: 0.076,
  counter: 0.068,
  tailLag: 0.88,
  crestLag: 0.24,
  curiosity: 0.36,
  breathHz: 0.56,
  breath: 0.012,
  idle: 'forage',
  windup: 0.4,
  strike: 0.17,
  recovery: 0.46,
});

const WOODLAND_FOX_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const MOUNTAIN_GOAT_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.46,
  sway: 0.064,
  counter: 0.056,
  tailLag: 0.58,
  crestLag: 0.18,
  curiosity: 0.24,
  breathHz: 0.42,
  breath: 0.011,
  idle: 'graze',
  windup: 0.54,
  strike: 0.2,
  recovery: 0.58,
});

const MOUNTAIN_GOAT_AVAILABLE_ACTIONS = Object.freeze([
  'backstep',
  'graze',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const SPOTTED_DEER_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.62,
  sway: 0.062,
  counter: 0.06,
  tailLag: 0.64,
  crestLag: 0.22,
  curiosity: 0.3,
  breathHz: 0.46,
  breath: 0.011,
  idle: 'graze',
  windup: 0.48,
  strike: 0.19,
  recovery: 0.52,
});

const SPOTTED_DEER_AVAILABLE_ACTIONS = Object.freeze([
  'backstep',
  'graze',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const THICKET_HEDGEHOG_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 2.15,
  sway: 0.072,
  counter: 0.044,
  tailLag: 0.46,
  crestLag: 0.14,
  curiosity: 0.28,
  breathHz: 0.66,
  breath: 0.013,
  idle: 'graze',
  windup: 0.38,
  strike: 0.18,
  recovery: 0.44,
});

const THICKET_HEDGEHOG_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const MEADOW_HARE_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 2.28,
  sway: 0.07,
  counter: 0.056,
  tailLag: 0.52,
  crestLag: 0.28,
  curiosity: 0.34,
  breathHz: 0.68,
  breath: 0.013,
  idle: 'graze',
  windup: 0.34,
  strike: 0.16,
  recovery: 0.4,
});

const MEADOW_HARE_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const MAMMOTH_MOTION_PROFILE = Object.freeze({
  archetype: 'colossal_boss',
  strideHz: 0.58,
  sway: 0.052,
  lateral: 0.035,
  counter: 0.045,
  tailLag: 0.72,
  crestLag: 0.42,
  breathHz: 0.22,
  breath: 0.018,
  curiosity: 0.09,
  idle: 'graze',
  windup: 0.98,
  strike: 0.36,
  recovery: 1.05,
});

const MAMMOTH_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_charge',
  'attack_stomp',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const GOOSE_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 1.95,
  sway: 0.068,
  wingLag: 0.58,
  wingAsymmetry: 0.06,
  glideRatio: 0.46,
  tailLag: 0.6,
  crestLag: 0.34,
  curiosity: 0.24,
  breathHz: 0.48,
  breath: 0.006,
  idle: 'preen',
  windup: 0.38,
  strike: 0.18,
  recovery: 0.44,
});

const GOOSE_AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'swim',
  'surface',
  'prowl',
  'backstep',
  'graze',
  'attack_wing_gust',
  'attack_bite',
  'attack_charge',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const CRANE_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 1.32,
  sway: 0.042,
  wingLag: 0.68,
  wingAsymmetry: 0.04,
  glideRatio: 0.64,
  tailLag: 0.66,
  crestLag: 0.44,
  curiosity: 0.26,
  breathHz: 0.38,
  breath: 0.006,
  idle: 'guard',
  windup: 0.48,
  strike: 0.2,
  recovery: 0.56,
});

const CRANE_AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'prowl',
  'backstep',
  'graze',
  'attack_wing_gust',
  'attack_bite',
  'attack_pounce',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

/* ============================================================================
 * GROUP A: 9 QUADRUPED MAMMALS (Water Ox, Elk, Mammoth, Otter, Fox, Goat, Deer, Hedgehog, Hare)
 * ========================================================================== */

const QUADRUPED_SPECS = Object.freeze({
  c2_fauna_plow_water_ox: {
    vs: 0.022,
    coat: paint('fur', 0x414852),
    coatAlt: paint('fur', 0x2b3038),
    belly: paint('fur', 0x5d6570),
    accent: paint('metal', 0x707882),
    hornBase: paint('timber', 0x807c74),
    hornTip: 0x1a1d22,
    pawCol: 0x1e2228,
    noseCol: 0x3b2c30,
    eyeCol: 0x181311,
    pelvisOrigin: [0, 32, -24],
    pelvisR: [13, 13.5, 16],
    torsoOrigin: [0, 34, 8],
    torsoR: [15.5, 16.5, 22],
    neck0Origin: [0, 35, 26],
    neck1Origin: [0, 34, 34],
    headOrigin: [0, 33, 40],
    headR: [9.5, 9.5, 11],
    snoutR: [7, 6, 8],
    earTip: [7, -2, -2],
    frontHip: [10, 29, 18],
    frontKnee: [10, 15, 17],
    frontPaw: [10, 3, 18],
    backHip: [10, 30, -22],
    backKnee: [10, 15, -25],
    backPaw: [10, 3, -23],
    limbR: [5.2, 3.4, 5.6, 3.5],
    tailChain: [
      { origin: [0, 36, -39], delta: [0, -8, -5], r: 2.5 },
      { origin: [0, 28, -44], delta: [0, -8, -3], r: 2.1 },
      { origin: [0, 20, -47], delta: [0, -6, -2], r: 3.0 },
    ],
    variant: 'water_ox',
    motionProfile: WATER_OX_MOTION_PROFILE,
    availableActions: WATER_OX_AVAILABLE_ACTIONS,
  },

  c2_fauna_tundra_antler_elk: {
    vs: 0.022,
    coat: paint('fur', 0x573d2b),
    coatAlt: paint('fur', 0x362419),
    belly: paint('fur', 0x876c56),
    accent: paint('plaster', 0xc9b493),
    pawCol: 0x241c17,
    noseCol: 0x2e231e,
    eyeCol: 0x17120e,
    pelvisOrigin: [0, 42, -22],
    pelvisR: [11.5, 12.5, 15],
    torsoOrigin: [0, 46, 6],
    torsoR: [13.5, 16, 20],
    neck0Origin: [0, 50, 23],
    neck1Origin: [0, 54, 30],
    headOrigin: [0, 57, 36],
    headR: [8.5, 8.5, 11],
    snoutR: [6, 6.5, 9],
    earTip: [7, 7, -4],
    frontHip: [9, 41, 16],
    frontKnee: [9, 21, 15],
    frontPaw: [9, 3, 17],
    backHip: [9, 41, -20],
    backKnee: [9, 21, -24],
    backPaw: [9, 3, -22],
    limbR: [4.6, 2.8, 5.0, 2.9],
    tailChain: [
      { origin: [0, 46, -36], delta: [0, -3, -4], r: 2.6 },
      { origin: [0, 43, -40], delta: [0, -3, -3], r: 2.2 },
      { origin: [0, 40, -43], delta: [0, -2, -2], r: 1.8 },
    ],
    variant: 'elk',
    motionProfile: TUNDRA_ELK_MOTION_PROFILE,
    availableActions: TUNDRA_ELK_AVAILABLE_ACTIONS,
  },

  c2_fauna_frost_woolly_mammoth: {
    vs: 0.025,
    lodStep: 3,
    motionProfile: MAMMOTH_MOTION_PROFILE,
    availableActions: MAMMOTH_AVAILABLE_ACTIONS,
    coat: paint('fur', 0x593724),
    coatAlt: paint('fur', 0x3b2316),
    belly: paint('fur', 0x7d563c),
    accent: paint('plaster', 0xefe7d6),
    frostTip: paint('plaster', 0xd6dfe8),
    pawCol: 0x2b211a,
    noseCol: 0x452b1d,
    eyeCol: 0x17110d,
    pelvisOrigin: [0, 44, -26],
    pelvisR: [16, 18, 19],
    torsoOrigin: [0, 54, 6],
    torsoR: [18.5, 22, 23],
    neck0Origin: [0, 62, 24],
    neck1Origin: [0, 66, 30],
    headOrigin: [0, 70, 35],
    headR: [12.5, 15, 12.5],
    snoutR: [7, 8, 7],
    earTip: [5, -3, -3],
    frontHip: [11, 42, 16],
    frontKnee: [11, 21, 16],
    frontPaw: [11, 4, 17],
    backHip: [11, 39, -24],
    backKnee: [11, 20, -24],
    backPaw: [11, 4, -23],
    limbR: [6.8, 6.0, 6.6, 5.8],
    tailChain: [
      { origin: [0, 46, -44], delta: [0, -9, -4], r: 3.0 },
      { origin: [0, 37, -48], delta: [0, -9, -3], r: 2.6 },
      { origin: [0, 28, -51], delta: [0, -7, -2], r: 3.4 },
    ],
    variant: 'mammoth',
  },

  c5_fau_riverbank_otter: {
    vs: 0.008,
    coat: paint('fur', 0x633f28),
    coatAlt: paint('fur', 0x42291a),
    belly: paint('fur', 0xe6d8c3),
    accent: paint('plaster', 0xf7f3eb),
    pawCol: 0x3b2518,
    noseCol: 0x1c1411,
    eyeCol: 0x14100d,
    pelvisOrigin: [0, 10, -13],
    pelvisR: [6.8, 6.8, 10],
    torsoOrigin: [0, 13, 3],
    torsoR: [6.5, 6.8, 11],
    neck0Origin: [0, 17, 12],
    neck1Origin: [0, 20, 16],
    headOrigin: [0, 22, 19],
    headR: [5.8, 5, 6.5],
    snoutR: [4.2, 3.4, 4.5],
    earTip: [2, 2, -1],
    frontHip: [5, 11, 8],
    frontKnee: [6, 6, 9],
    frontPaw: [6, 2, 12],
    backHip: [6, 10, -12],
    backKnee: [7, 5, -13],
    backPaw: [7, 2, -10],
    limbR: [2.8, 2.2, 3.2, 2.3],
    longHindFoot: true,
    tailChain: [
      { origin: [0, 10, -22], delta: [0, -2, -10], r: 4.2 },
      { origin: [0, 8, -32], delta: [0, -2, -10], r: 3.3 },
      { origin: [0, 6, -42], delta: [0, -1, -9], r: 2.2 },
    ],
    variant: 'otter',
    motionProfile: RIVERBANK_OTTER_MOTION_PROFILE,
    availableActions: RIVERBANK_OTTER_AVAILABLE_ACTIONS,
  },

  c5_fau_woodland_red_fox: {
    vs: 0.01,
    coat: paint('fur', 0xc95224),
    coatAlt: paint('fur', 0x24201e),
    belly: paint('fur', 0xf5efe6),
    accent: paint('fur', 0xe67a35),
    pawCol: 0x1c1918,
    noseCol: 0x171312,
    eyeCol: 0xc98a1e,
    pelvisOrigin: [0, 19, -12],
    pelvisR: [6.2, 6.8, 9.5],
    torsoOrigin: [0, 20, 4],
    torsoR: [6.8, 7.5, 12],
    neck0Origin: [0, 24, 13],
    neck1Origin: [0, 28, 17],
    headOrigin: [0, 31, 20],
    headR: [5.8, 5.5, 6.5],
    snoutR: [3.2, 3.0, 6.0],
    earTip: [4, 9, -2],
    blackEarTip: true,
    frontHip: [4, 18, 10],
    frontKnee: [4, 10, 10],
    frontPaw: [4, 2, 12],
    backHip: [5, 18, -11],
    backKnee: [5, 10, -14],
    backPaw: [5, 2, -12],
    limbR: [2.7, 2.0, 3.1, 2.0],
    tailChain: [
      { origin: [0, 20, -21], delta: [0, -2, -9], r: 4.2 },
      { origin: [0, 18, -30], delta: [0, -1, -10], r: 4.8 },
      { origin: [0, 17, -40], delta: [0, 2, -8], r: 3.8 },
    ],
    variant: 'red_fox',
    motionProfile: WOODLAND_FOX_MOTION_PROFILE,
    availableActions: WOODLAND_FOX_AVAILABLE_ACTIONS,
  },

  c5_fau_cliff_mountain_goat: {
    vs: 0.014,
    coat: paint('fur', 0xeae5dc),
    coatAlt: paint('fur', 0xb5afa4),
    belly: paint('fur', 0xf7f4ee),
    accent: paint('metal', 0x282b30),
    pawCol: 0x22252a,
    noseCol: 0x363940,
    eyeCol: 0xc49a2c,
    pelvisOrigin: [0, 27, -14],
    pelvisR: [8, 9, 11],
    torsoOrigin: [0, 29, 5],
    torsoR: [9, 10.5, 13.5],
    neck0Origin: [0, 34, 15],
    neck1Origin: [0, 39, 19],
    headOrigin: [0, 43, 22],
    headR: [6, 6.5, 7.5],
    snoutR: [4, 4.2, 5.5],
    earTip: [5, 4, -2],
    frontHip: [6, 25, 11],
    frontKnee: [6, 13, 11],
    frontPaw: [6, 2, 12],
    backHip: [6, 26, -13],
    backKnee: [6, 13, -16],
    backPaw: [6, 2, -14],
    limbR: [3.5, 2.3, 3.8, 2.3],
    tailChain: [
      { origin: [0, 31, -24], delta: [0, 4, -4], r: 2.5 },
      { origin: [0, 35, -28], delta: [0, 3, -3], r: 2.2 },
      { origin: [0, 38, -31], delta: [0, 2, -2], r: 1.8 },
    ],
    variant: 'mountain_goat',
    motionProfile: MOUNTAIN_GOAT_MOTION_PROFILE,
    availableActions: MOUNTAIN_GOAT_AVAILABLE_ACTIONS,
  },

  c5_fau_forest_spotted_deer: {
    vs: 0.0145,
    coat: paint('fur', 0xbd7f42),
    coatAlt: paint('fur', 0x8a5629),
    belly: paint('fur', 0xf6ecdc),
    accent: paint('plaster', 0xfff8eb),
    pawCol: 0x2e231b,
    noseCol: 0x261c17,
    eyeCol: 0x1c1512,
    pelvisOrigin: [0, 33, -15],
    pelvisR: [7.5, 8.5, 11.5],
    torsoOrigin: [0, 34, 5],
    torsoR: [8.2, 9.2, 14],
    neck0Origin: [0, 40, 16],
    neck1Origin: [0, 47, 20],
    headOrigin: [0, 53, 23],
    headR: [5.8, 6, 7.5],
    snoutR: [3.8, 3.8, 5.5],
    earTip: [6, 8, -3],
    frontHip: [6, 30, 12],
    frontKnee: [6, 16, 11],
    frontPaw: [6, 2, 13],
    backHip: [6, 31, -14],
    backKnee: [6, 16, -18],
    backPaw: [6, 2, -16],
    limbR: [3.3, 2.1, 3.7, 2.1],
    tailChain: [
      { origin: [0, 37, -26], delta: [0, 5, -4], r: 2.6 },
      { origin: [0, 42, -30], delta: [0, 4, -3], r: 2.4 },
      { origin: [0, 46, -33], delta: [0, 3, -2], r: 2.0 },
    ],
    variant: 'spotted_deer',
    motionProfile: SPOTTED_DEER_MOTION_PROFILE,
    availableActions: SPOTTED_DEER_AVAILABLE_ACTIONS,
  },

  c5_fau_thicket_hedgehog: {
    vs: 0.0058,
    coat: paint('fur', 0x453b34),
    coatAlt: paint('scale', 0x26211e),
    belly: paint('fur', 0xe6d3be),
    accent: paint('plaster', 0xf2ece2),
    pawCol: 0x42352c,
    noseCol: 0x171210,
    eyeCol: 0x14100e,
    pelvisOrigin: [0, 11, -7],
    pelvisR: [10.5, 9.5, 10],
    torsoOrigin: [0, 11, 4],
    torsoR: [11, 10, 11],
    neck0Origin: [0, 10, 12],
    neck1Origin: [0, 10, 15],
    headOrigin: [0, 10, 18],
    headR: [6, 5.5, 6.5],
    snoutR: [3.6, 3.4, 5.5],
    earTip: [3, 4, -1],
    frontHip: [6, 8, 8],
    frontKnee: [6, 5, 9],
    frontPaw: [6, 2, 11],
    backHip: [6, 8, -7],
    backKnee: [6, 5, -6],
    backPaw: [6, 2, -4],
    limbR: [2.6, 2.0, 2.8, 2.0],
    tailChain: [
      { origin: [0, 9, -16], delta: [0, -1, -3], r: 2.3 },
      { origin: [0, 8, -19], delta: [0, -1, -2], r: 2.0 },
      { origin: [0, 7, -21], delta: [0, 0, -2], r: 1.7 },
    ],
    variant: 'c5_hedgehog',
    motionProfile: THICKET_HEDGEHOG_MOTION_PROFILE,
    availableActions: THICKET_HEDGEHOG_AVAILABLE_ACTIONS,
  },

  c5_fau_meadow_brown_hare: {
    vs: 0.008,
    coat: paint('fur', 0xa86b3a),
    coatAlt: paint('fur', 0x734522),
    belly: paint('fur', 0xf5ede0),
    accent: paint('fur', 0xdfb08c),
    pawCol: 0x87562e,
    noseCol: 0xc97b6e,
    eyeCol: 0x211712,
    pelvisOrigin: [0, 15, -9],
    pelvisR: [8, 8.5, 9.5],
    torsoOrigin: [0, 17, 3],
    torsoR: [7, 7.5, 10],
    neck0Origin: [0, 22, 10],
    neck1Origin: [0, 26, 13],
    headOrigin: [0, 29, 15],
    headR: [5.5, 6, 7.5],
    snoutR: [4, 4, 5],
    earTip: [4, 16, -4],
    blackEarTip: true,
    frontHip: [5, 15, 8],
    frontKnee: [5, 8, 9],
    frontPaw: [5, 2, 11],
    backHip: [7, 15, -9],
    backKnee: [7, 7, -4],
    backPaw: [7, 2, 1],
    limbR: [2.8, 2.0, 4.2, 2.4],
    longHindFoot: true,
    tailChain: [
      { origin: [0, 17, -17], delta: [0, 4, -3], r: 3.6 },
      { origin: [0, 21, -20], delta: [0, 3, -2], r: 3.4 },
      { origin: [0, 24, -22], delta: [0, 2, -1], r: 2.5 },
    ],
    variant: 'brown_hare',
    motionProfile: MEADOW_HARE_MOTION_PROFILE,
    availableActions: MEADOW_HARE_AVAILABLE_ACTIONS,
  },
});

function buildPart2Quadruped(id, ctx = {}) {
  const cfg = QUADRUPED_SPECS[id];
  const isMammoth = cfg.variant === 'mammoth';
  const coreSpan = isMammoth ? 3 : 2;
  const rigOptions = {
    solve(n, t, clip) {
      if (n.name === 'trunk_0') {
        n.rotation.x = (clip === 'graze' ? -0.35 : 0.16) + 0.22 * Math.sin(t * 2.6) - (clip === 'attack' ? 0.55 * Math.abs(Math.sin(4 * t)) : 0);
        n.rotation.y = 0.14 * Math.cos(t * 1.9);
      } else if (n.name === 'trunk_1') {
        n.rotation.x = 0.24 * Math.sin(t * 2.6 - 0.7) - (clip === 'attack' ? 0.45 * Math.abs(Math.sin(4 * t)) : 0);
      }
    },
  };
  if (cfg.lodStep) rigOptions.lodStep = cfg.lodStep;
  if (cfg.motionProfile) rigOptions.motionProfile = ctx.motionProfile ?? cfg.motionProfile;
  if (cfg.availableActions) rigOptions.availableActions = ctx.availableActions ?? cfg.availableActions;

  const { bone, complete } = rig(id, cfg.vs, 'quadruped', ctx, rigOptions);

  bone('root', null, [0, 0, 0]);

  // Pelvis
  const [prx, pry, prz] = cfg.pelvisR;
  bone('pelvis', 'root', cfg.pelvisOrigin, [42, 54, 48], [21, 27, 24], (g, x, y, z) => {
    g.ellipsoid(x, y, z, prx, pry, prz, (u, v, w) => (v < y - pry * 0.45 ? cfg.belly(u, v, w) : cfg.coat(u, v, w)));
    if (cfg.variant === 'mammoth') {
      for (const s of [-1, 1]) {
        for (let dz = -15; dz <= 14; dz += 4) {
          strand(g, [[x + s * (prx - 2), y - 4, z + dz], [x + s * (prx - 1), y - pry - 8, z + dz]], dz % 8 === 0 ? cfg.frostTip : cfg.coatAlt, 2.2);
        }
      }
    } else if (cfg.variant === 'spotted_deer') {
      for (const s of [-1, 1]) {
        for (const [dy, dz] of [
          [2, -6],
          [4, 0],
          [1, 5],
        ]) {
          g.ellipsoid(x + s * (prx - 0.6), y + dy, z + dz, 1.4, 1.4, 1.5, cfg.accent);
        }
      }
    } else if (cfg.variant === 'c5_hedgehog') {
      for (let dz = -9; dz <= 9; dz += 2) {
        for (let dx = -9; dx <= 9; dx += 2) {
          if (dx * dx + dz * dz <= 88) {
            const sh = 6 + ((Math.abs(dx) + Math.abs(dz)) % 4);
            strand(g, [[x + dx, y + 3, z + dz], [x + dx + Math.sign(dx), y + 4 + sh, z + dz - 2]], (dx + dz) % 4 === 0 ? cfg.accent : cfg.coatAlt, 1);
          }
        }
      }
    }
    sealBone(g, x, y, z, cfg.coat, coreSpan);
  });

  // Torso
  const [trx, tryy, trz] = cfg.torsoR;
  bone('torso', 'pelvis', cfg.torsoOrigin, [48, 66, 58], [24, 34, 29], (g, x, y, z) => {
    g.ellipsoid(x, y, z, trx, tryy, trz, (u, v, w) => (v < y - tryy * 0.42 ? cfg.belly(u, v, w) : cfg.coat(u, v, w)));
    strand(
      g,
      [
        [x, y, z],
        [
          x + (cfg.pelvisOrigin[0] - cfg.torsoOrigin[0]),
          y + (cfg.pelvisOrigin[1] - cfg.torsoOrigin[1]),
          z + (cfg.pelvisOrigin[2] - cfg.torsoOrigin[2]) + Math.round(prz * 0.45),
        ],
      ],
      cfg.coat,
      Math.min(trx, prx) * 0.72
    );

    if (cfg.variant === 'elk') {
      g.ellipsoid(x, y + tryy - 1, z + 6, 7.5, 6.5, 10, cfg.coatAlt);
    } else if (cfg.variant === 'water_ox') {
      g.ellipsoid(x, y + tryy - 2, z + 7, 9, 5, 11, cfg.coatAlt);
    } else if (cfg.variant === 'mammoth') {
      g.ellipsoid(x, y + tryy - 2, z + 7, 12, 9, 13, cfg.coatAlt);
      for (const s of [-1, 1]) {
        for (let dz = -18; dz <= 18; dz += 4) {
          strand(g, [[x + s * (trx - 2), y - 5, z + dz], [x + s * (trx - 1), y - tryy - 10, z + dz]], dz % 8 === 0 ? cfg.frostTip : cfg.coatAlt, 2.5);
        }
      }
    } else if (cfg.variant === 'spotted_deer') {
      for (const s of [-1, 1]) {
        for (const [dy, dz] of [
          [2, -8],
          [5, -3],
          [1, 3],
          [4, 8],
        ]) {
          g.ellipsoid(x + s * (trx - 0.6), y + dy, z + dz, 1.4, 1.4, 1.5, cfg.accent);
        }
      }
    } else if (cfg.variant === 'c5_hedgehog') {
      for (let dz = -10; dz <= 8; dz += 2) {
        for (let dx = -10; dx <= 10; dx += 2) {
          if (dx * dx + dz * dz <= 94) {
            const sh = 7 + ((Math.abs(dx * 3) + Math.abs(dz)) % 4);
            strand(g, [[x + dx, y + 3, z + dz], [x + dx + Math.sign(dx), y + 5 + sh, z + dz - 2]], (dx + dz) % 4 === 0 ? cfg.accent : cfg.coatAlt, 1);
          }
        }
      }
    }
    sealBone(g, x, y, z, cfg.coat, coreSpan);
  });

  // Neck_0 & Neck_1
  const dN01 = cfg.neck1Origin.map((v, i) => v - cfg.neck0Origin[i]);
  const dN1H = cfg.headOrigin.map((v, i) => v - cfg.neck1Origin[i]);
  const neckR = Math.max(3, Math.round(cfg.headR[0] * 0.74));

  bone('neck_0', 'torso', cfg.neck0Origin, [34, 38, 34], [17, 19, 14], (g, x, y, z) => {
    strand(g, [[x, y, z], [x + dN01[0], y + dN01[1], z + dN01[2]]], cfg.coat, neckR);
    if (cfg.variant === 'water_ox') {
      for (let i = 0; i <= 8; i += 2) {
        strand(g, [[x, y - 3, z + i], [x, y - 12, z + i + 1]], cfg.belly, 2.2);
      }
    } else if (cfg.variant === 'red_fox' || cfg.variant === 'spotted_deer') {
      strand(g, [[x, y - 2, z + 2], [x + dN01[0], y + dN01[1] - 2, z + dN01[2] + 2]], cfg.belly, Math.max(2, neckR - 1.5));
    }
    sealBone(g, x, y, z, cfg.coat, coreSpan);
  });

  bone('neck_1', 'neck_0', cfg.neck1Origin, [32, 36, 32], [16, 18, 14], (g, x, y, z) => {
    strand(g, [[x, y, z], [x + dN1H[0], y + dN1H[1], z + dN1H[2]]], cfg.coat, Math.max(2.6, neckR - 0.6));
    if (cfg.variant === 'elk') {
      strand(g, [[x, y - 4, z + 2], [x, y - 16, z + 3]], cfg.coatAlt, 2.4);
    }
    sealBone(g, x, y, z, cfg.coat, coreSpan);
  });

  // Head (+ species horns, palmate antlers, spiraled mammoth tusks, or otter whiskers)
  const [hrx, hry, hrz] = cfg.headR;
  const [srx, sry, srz] = cfg.snoutR;
  const headCanvas = cfg.variant === 'elk' || cfg.variant === 'water_ox' ? [104, 72, 68] : cfg.variant === 'mammoth' ? [80, 68, 96] : [44, 48, 48];
  const headAnchor = [Math.floor(headCanvas[0] / 2), 20, 20];

  bone('head', 'neck_1', cfg.headOrigin, headCanvas, headAnchor, (g, x, y, z) => {
    g.ellipsoid(x, y + 1, z + 3, hrx, hry, hrz, cfg.variant === 'c5_hedgehog' ? cfg.belly : cfg.coat);
    if (cfg.variant === 'mammoth') {
      g.ellipsoid(x, y + 11, z + 1, 9.5, 8.5, 9, cfg.coatAlt);
    }
    g.ellipsoid(
      x,
      y - 2,
      z + Math.round(hrz) + 2,
      srx,
      sry,
      srz,
      cfg.variant === 'red_fox' || cfg.variant === 'c5_hedgehog' ? cfg.belly : cfg.coat
    );
    const noseZ = z + Math.round(hrz + srz) + 1;
    if (cfg.variant !== 'mammoth') {
      g.ellipsoid(x, y - 2, noseZ, cfg.variant === 'water_ox' ? 5.5 : 2.5, cfg.variant === 'water_ox' ? 4 : 2.2, 2.2, cfg.noseCol);
    }

    for (const s of [-1, 1]) {
      const ex = x + s * Math.max(2, Math.round(hrx - 1));
      g.ellipsoid(ex, y + 2, z + 5, 1.7, 1.9, 2, cfg.eyeCol);
      setC(g, ex + s, y + 3, z + 6, 0xffffff);

      if (cfg.variant === 'water_ox') {
        strand(
          g,
          [
            [x + s * 7, y + 6, z + 2],
            [x + s * 22, y + 5, z - 2],
            [x + s * 35, y + 9, z - 10],
            [x + s * 39, y + 16, z - 19],
          ],
          cfg.hornBase,
          3.4
        );
        strand(g, [[x + s * 35, y + 9, z - 10], [x + s * 40, y + 19, z - 22]], cfg.hornTip, 2.1);
      } else if (cfg.variant === 'elk') {
        strand(g, [[x + s * 6, y + 6, z + 2], [x + s * 16, y + 12, z]], cfg.accent, 2.5);
        for (let u = 0; u <= 18; u += 1) {
          const px = x + s * (15 + u);
          const py = y + 12 + Math.round(u * 0.55);
          g.box(px, py - 1, z - 8, px, py + 2, z + 6, cfg.accent);
        }
        for (const [tx, ty, tz] of [
          [19, 17, 9],
          [24, 24, 7],
          [29, 30, 3],
          [34, 34, -3],
          [36, 33, -11],
        ]) {
          strand(g, [[x + s * (tx - 3), y + ty - 7, z + tz - 2], [x + s * tx, y + ty, z + tz]], cfg.accent, 1.5);
        }
      } else if (cfg.variant === 'mammoth') {
        strand(
          g,
          [
            [x + s * 6, y - 4, z + 10],
            [x + s * 13, y - 13, z + 24],
            [x + s * 17, y - 12, z + 40],
            [x + s * 14, y - 2, z + 52],
            [x + s * 8, y + 11, z + 55],
          ],
          cfg.accent,
          3.2
        );
      } else if (cfg.variant === 'mountain_goat') {
        strand(
          g,
          [
            [x + s * 3, y + 6, z + 2],
            [x + s * 5, y + 15, z - 3],
            [x + s * 6, y + 18, z - 11],
          ],
          cfg.accent,
          2.0
        );
      } else if (cfg.variant === 'spotted_deer') {
        strand(g, [[x + s * 3, y + 5, z + 1], [x + s * 7, y + 14, z - 3], [x + s * 8, y + 21, z - 6]], cfg.coatAlt, 1.4);
        strand(g, [[x + s * 6, y + 12, z - 2], [x + s * 8, y + 17, z + 3]], cfg.coatAlt, 1.1);
      } else if (cfg.variant === 'otter') {
        strand(g, [[x + s * 3, y - 1, noseZ - 2], [x + s * 8, y - 2, noseZ - 1]], cfg.accent, 0.9);
      }
    }
    if (cfg.variant === 'water_ox') {
      g.box(x - 4, y - 5, z + 2, x + 4, y - 1, z + 5, 0x3a1a1d);
      g.box(x - 3, y - 4, z + 5, x + 3, y - 3, z + 10, 0x853b42);
    } else if (
      cfg.variant === 'elk' ||
      cfg.variant === 'otter' ||
      cfg.variant === 'red_fox' ||
      cfg.variant === 'mountain_goat' ||
      cfg.variant === 'spotted_deer' ||
      cfg.variant === 'c5_hedgehog' ||
      cfg.variant === 'brown_hare'
    ) {
      const ow = Math.max(2, Math.min(4, Math.round(srx * 0.72)));
      const oz = Math.max(4, Math.min(9, Math.round(srz * 0.85)));
      // Sealed pharyngeal throat back-wall, upper oral palate & species-scaled upper incisors/fangs
      g.box(x - ow, y - 4, z + 2, x + ow, y - 1, z + 4, 0x3a1a1d);
      g.box(x - Math.max(1, ow - 1), y - 3, z + 4, x + Math.max(1, ow - 1), y - 2, z + oz, 0x853b42);
      if (cfg.variant === 'red_fox' || cfg.variant === 'otter') {
        setC(g, x - Math.max(1, ow - 1), y - 3, z + oz, 0xf2ecda);
        setC(g, x + Math.max(1, ow - 1), y - 3, z + oz, 0xf2ecda);
      } else {
        g.box(x - 1, y - 3, z + oz, x + 1, y - 3, z + oz, 0xf2ecda);
      }
    }
    sealBone(g, x, y, z, cfg.coat, coreSpan);
  });

  // Articulated Curling Mammoth Trunk (`trunk_0` -> `trunk_1`)
  if (cfg.variant === 'mammoth') {
    const t0Origin = [0, cfg.headOrigin[1] - 4, cfg.headOrigin[2] + 12];
    const t1Origin = [0, t0Origin[1] - 24, t0Origin[2] + 10];
    bone('trunk_0', 'head', t0Origin, [24, 38, 26], [12, 30, 8], (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y - 13, z + 7], [x, y - 24, z + 10]], cfg.coat, 4.8);
      sealBone(g, x, y, z, cfg.coat, coreSpan);
    });
    bone('trunk_1', 'trunk_0', t1Origin, [22, 30, 28], [11, 22, 10], (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y - 13, z + 4], [x, y - 15, z - 3], [x, y - 9, z - 6]], cfg.coatAlt, 3.6);
      sealBone(g, x, y, z, cfg.coatAlt, coreSpan);
    });
  }

  // Jaw (+ mountain goat white chin beard)
  const jawOrigin = [0, cfg.headOrigin[1] - Math.max(2, Math.round(hry * 0.55)), cfg.headOrigin[2] + 3];
  bone('jaw', 'head', jawOrigin, [26, 26, 28], [13, 14, 8], (g, x, y, z) => {
    g.ellipsoid(x, y, z + 4, Math.max(2.5, srx - 0.7), 2.3, Math.max(3.5, srz - 1), cfg.belly);
    if (cfg.variant === 'mountain_goat') {
      strand(g, [[x, y - 1, z + 6], [x, y - 10, z + 5]], cfg.belly, 1.8);
    }
    if (cfg.variant === 'water_ox') {
      g.box(x - 3, y - 1, z + 1, x + 3, y + 1, z + 4, 0x3a1a1d);
      g.ellipsoid(x, y + 1.5, z + 5, 2.8, 1.1, 3.8, 0xc76870);
      g.box(x - 2, y + 1, z + 8, x + 2, y + 2, z + 9, 0xf2ecda);
    } else if (
      cfg.variant === 'elk' ||
      cfg.variant === 'otter' ||
      cfg.variant === 'red_fox' ||
      cfg.variant === 'mountain_goat' ||
      cfg.variant === 'spotted_deer' ||
      cfg.variant === 'c5_hedgehog' ||
      cfg.variant === 'brown_hare'
    ) {
      const jw = Math.max(1, Math.min(3, Math.round(srx * 0.6)));
      const jz = Math.max(5, Math.min(8, Math.round(srz * 0.85)));
      // Sealed lower throat back-wall, sculpted pink tongue & lower tooth row
      g.box(x - jw, y - 1, z + 1, x + jw, y + 1, z + 3, 0x3a1a1d);
      g.ellipsoid(x, y + 1.3, z + Math.min(5, jz - 1), Math.max(1.4, jw - 0.3), 1.0, Math.max(2.2, jz - 2.5), 0xc76870);
      g.box(x - Math.max(1, jw - 1), y + 1, z + jz, x + Math.max(1, jw - 1), y + 2, z + jz, 0xf2ecda);
    }
    sealBone(g, x, y, z, cfg.belly, coreSpan);
  });

  // Ears & 4 Articulated 3-Segment Limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earOrigin = [s * Math.max(2, Math.round(hrx - 1.5)), cfg.headOrigin[1] + Math.round(hry * 0.65), cfg.headOrigin[2] + 1];
    bone('ear_' + side, 'head', earOrigin, [24, 28, 22], [12, 8, 11], (g, x, y, z) => {
      const [edx, edy, edz] = cfg.earTip;
      strand(g, [[x, y, z], [x + s * edx, y + edy, z + edz]], cfg.coat, 2.1);
      if (cfg.blackEarTip) {
        g.ellipsoid(x + s * edx, y + edy, z + edz, 1.9, 2.2, 1.9, cfg.coatAlt);
      }
      sealBone(g, x, y, z, cfg.coat, coreSpan);
    });

    for (const front of [true, false]) {
      const prefix = 'leg_' + (front ? 'F' : 'B') + side;
      const pawName = 'paw_' + (front ? 'F' : 'B') + side;
      const hip = front ? [s * cfg.frontHip[0], cfg.frontHip[1], cfg.frontHip[2]] : [s * cfg.backHip[0], cfg.backHip[1], cfg.backHip[2]];
      const knee = front ? [s * cfg.frontKnee[0], cfg.frontKnee[1], cfg.frontKnee[2]] : [s * cfg.backKnee[0], cfg.backKnee[1], cfg.backKnee[2]];
      const paw = front ? [s * cfg.frontPaw[0], cfg.frontPaw[1], cfg.frontPaw[2]] : [s * cfg.backPaw[0], cfg.backPaw[1], cfg.backPaw[2]];
      const rUp = front ? cfg.limbR[0] : cfg.limbR[2];
      const rLo = front ? cfg.limbR[1] : cfg.limbR[3];

      bone(prefix + '_upper', front ? 'torso' : 'pelvis', hip, [28, 38, 30], [14, 28, 15], (g, x, y, z) => {
        strand(g, [[x, y, z], [x + (knee[0] - hip[0]), y + (knee[1] - hip[1]), z + (knee[2] - hip[2])]], cfg.coat, rUp);
        g.ellipsoid(x, y - 2, z, rUp + 0.8, rUp + 1.2, rUp + 0.8, cfg.coat);
        sealBone(g, x, y, z, cfg.coat, coreSpan);
      });

      bone(prefix + '_lower', prefix + '_upper', knee, [26, 36, 28], [13, 26, 14], (g, x, y, z) => {
        const lowerMat = cfg.variant === 'red_fox' ? cfg.coatAlt : cfg.variant === 'mammoth' ? cfg.coat : cfg.coatAlt;
        const endDy = isMammoth ? paw[1] + 4 - knee[1] : paw[1] - knee[1];
        strand(g, [[x, y, z], [x + (paw[0] - knee[0]), y + endDy, z + (paw[2] - knee[2])]], lowerMat, rLo);
        if (isMammoth) {
          const minLocalY = Math.max(0, 1 - (knee[1] - y));
          if (minLocalY > 0) g.clearBox(0, 0, 0, g.dimX - 1, minLocalY - 1, g.dimZ - 1);
        }
        sealBone(g, x, y, z, lowerMat, coreSpan);
      });

      bone(pawName, prefix + '_lower', paw, [22, 16, 24], [11, 7, 9], (g, x, y, z) => {
        const footLen = !front && cfg.longHindFoot ? 6 : Math.max(3.2, rLo + 1.2);
        if (isMammoth) {
          const soleY = y - paw[1];
          g.ellipsoid(x, y, z + 2, rLo + 1.0, 4.2, footLen, cfg.pawCol);
          g.ellipsoid(x, soleY + 1, z + 2, rLo + 0.8, 1.5, footLen - 0.4, cfg.pawCol);
          for (const nailX of [-3, 0, 3]) {
            g.box(x + nailX - 1, soleY, z + Math.round(footLen) - 1, x + nailX + 1, soleY + 1, z + Math.round(footLen) + 1, cfg.accent);
          }
          if (soleY > 0) g.clearBox(0, 0, 0, g.dimX - 1, soleY - 1, g.dimZ - 1);
        } else {
          g.ellipsoid(x, y, z + Math.round(footLen * 0.4), rLo + 0.9, Math.max(2.1, rLo * 0.65), footLen, cfg.pawCol);
        }
        sealBone(g, x, y, z, cfg.pawCol, coreSpan);
      });
    }
  }

  // 3-Segment Articulated Tail (`tail_0`, `tail_1`, `tail_2`)
  for (let tIdx = 0; tIdx < 3; tIdx += 1) {
    const seg = cfg.tailChain[tIdx];
    const [dx, dy, dz] = seg.delta;
    const tMat =
      (cfg.variant === 'red_fox' && tIdx === 2) || cfg.variant === 'spotted_deer' || cfg.variant === 'brown_hare'
        ? cfg.belly
        : cfg.coat;
    bone('tail_' + tIdx, tIdx === 0 ? 'pelvis' : 'tail_' + (tIdx - 1), seg.origin, [26, 28, 30], [13, 14, 15], (g, x, y, z) => {
      strand(g, [[x, y, z], [x + dx, y + dy, z + dz]], tMat, seg.r);
      sealBone(g, x, y, z, tMat, coreSpan);
    });
  }

  return complete();
}

/* ============================================================================
 * GROUP B: 16.03M CONTINUOUS-LOFT COASTAL HUMPBACK WHALE & PELAGIC REEF TURTLE
 * ========================================================================== */

const WHALE_ABYSS = 0x1e3042;
const WHALE_DEEP = 0x273e54;
const WHALE_SLATE = 0x355066;
const WHALE_STEEL = 0x486478;
const WHALE_MIST = 0x5d798a;
const WHALE_FLANK = 0x738e9c;
const WHALE_PLEAT = 0x8ea3ad;
const WHALE_SILVER = 0xa9bbc1;
const WHALE_FOAM = 0xc7d4d6;
const WHALE_IVORY = 0xe6e8de;
const WHALE_BARNACLE = 0xd4c8ae;
const WHALE_OCHRE = 0xb5a489;
const WHALE_OBSIDIAN = 0x101a22;
const WHALE_SCLERA = 0xd9e2dd;

const COASTAL_HUMPBACK_SECTIONS = axialProfile([
  [-181, 36, 5, 5],
  [-150, 36, 7, 7],
  [-107, 34, 11, 12],
  [-47, 32, 18.5, 20],
  [10, 32, 26.5, 27],
  [66, 33, 30.5, 29.5],
  [107, 34, 29.5, 26.5],
  [155, 36, 25.5, 19],
  [194, 38, 19.5, 12],
  [211, 38, 11.5, 8],
  [218, 38, 4, 3.6],
]);

function coastalWhaleSkin(x, y, z, v, u, fromBelly) {
  const band = Math.floor(z / 8);
  if (v < -0.26 + 0.07 * Math.sin(0.38 * band)) {
    if (z > 36 && Math.abs(u) < 0.92) {
      const grooveIdx = Math.floor(Math.abs(u) * 8);
      if (z > 64 && grooveIdx % 4 === 1) return fromBelly < 1 ? null : WHALE_PLEAT;
      if (grooveIdx % 2 === 1) return WHALE_PLEAT;
    }
    if (z > 148 && Math.abs(u) < 0.42 && Math.floor(z / 11) % 3 === 0) return WHALE_BARNACLE;
    return v < -0.72 ? WHALE_IVORY : z < 0 ? WHALE_SILVER : WHALE_FOAM;
  }
  if (v > 0.74) return z > 124 ? WHALE_DEEP : WHALE_ABYSS;
  if (v > 0.32) return z < -70 ? WHALE_STEEL : WHALE_SLATE;
  return z < -56 ? WHALE_MIST : WHALE_FLANK;
}

/**
 * 16. `c2_fauna_coastal_humpback_whale` (近海座头鲸 — `vs = 0.035m`, 16.03m continuous Hermite loft, 0 pinches)
 */
function buildCoastalHumpbackWhale(id, ctx = {}) {
  const r = rig(id, 0.035, 'serpentine_aquatic', ctx, {
    lodStep: 3,
    motionProfile: ctx.motionProfile ?? WHALE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? WHALE_AVAILABLE_ACTIONS,
  });
  const part = sculptor(r);
  const cuts = [114, 55, -6, -66, -123, -178];

  for (let i = 0; i < 5; i += 1) {
    const from = cuts[i + 1] - 3;
    const to = cuts[i] + 2;
    part(
      'spine_' + i,
      i ? 'spine_' + (i - 1) : 'root',
      [0, Math.round(COASTAL_HUMPBACK_SECTIONS(cuts[i])[0]), cuts[i]],
      [-35, 0, from],
      [35, 72, to],
      ({ loft, rod }) => {
        loft(COASTAL_HUMPBACK_SECTIONS, from, to, coastalWhaleSkin);
        if (i === 2) {
          rod(
            [
              [0, 50, -32, 3.4],
              [0, 57, -43, 2.5],
              [0, 61, -50, 1.2],
            ],
            WHALE_ABYSS
          );
          rod(
            [
              [0, 53, -20, 2],
              [0, 55, -34, 2],
              [0, 51, -55, 1.2],
            ],
            WHALE_SLATE
          );
        }
      }
    );
  }

  part('head', 'spine_0', [0, 35, 114], [-33, 3, 111], [33, 68, 218], ({ loft, rod, point }) => {
    loft(COASTAL_HUMPBACK_SECTIONS, 111, 218, (x, y, z, v, u, depth) => {
      if (y < 34 + (z - 111) * 0.042) return null;
      if (Math.abs(x) > 25 && (z - 131) ** 2 + (y - 39) ** 2 < 15) return null;
      return coastalWhaleSkin(x, y, z, v, u, depth);
    });
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 24, 39, 131, 2.2],
          [s * 27, 39, 131, 2.0],
        ],
        WHALE_OBSIDIAN
      );
      point(s * 29, 40, 131, WHALE_SCLERA);
      for (let z = 155; z <= 207; z += 10) {
        const [cy, rx, ry] = COASTAL_HUMPBACK_SECTIONS(z);
        rod(
          [
            [s * rx * 0.54, cy + ry * 0.78, z, 1.7],
            [s * rx * 0.54, cy + ry * 0.86, z, 1.2],
          ],
          z % 20 === 5 ? WHALE_BARNACLE : WHALE_OCHRE
        );
      }
    }
    rod(
      [
        [0, 58, 118, 2],
        [0, 50, 164, 1.5],
        [0, 45, 207, 1.1],
      ],
      WHALE_STEEL
    );
  });

  part('jaw', 'head', [0, 34, 114], [-32, 3, 111], [32, 42, 218], ({ loft, rod }) => {
    loft(COASTAL_HUMPBACK_SECTIONS, 111, 218, (x, y, z, v, u, depth) => {
      const lip = 34 + (z - 111) * 0.042;
      if (y >= lip) return null;
      return y >= lip - 1 ? WHALE_DEEP : coastalWhaleSkin(x, y, z, v, u, depth);
    });
    rod(
      [
        [0, 33, 211, 3.0],
        [0, 34, 215, 2.1],
      ],
      WHALE_BARNACLE
    );
  });

  for (const s of [-1, 1]) {
    part(
      s < 0 ? 'fin_L' : 'fin_R',
      'spine_0',
      [s * 24, 26, 83],
      [s < 0 ? -144 : 19, 1, -15],
      [s < 0 ? -19 : 144, 40, 104],
      ({ point }) => {
        for (let i = 0; i <= 118; i += 1) {
          const t = i / 118;
          const cy = 24 - Math.round(12 * Math.sin(t * 2.65));
          const axis = 81 - 66 * t ** 1.4;
          const width = 3 + 13.5 * (1 - t) ** 0.65;
          const scallop = 1.8 * Math.sin(i * 0.48);
          for (let z = Math.ceil(axis - width); z <= axis + width * 0.65 + scallop; z += 1) {
            const h = 1 + Math.round(2.6 * (1 - t));
            for (let y = -h; y <= h; y += 1) {
              const col =
                y < 0
                  ? WHALE_FOAM
                  : z > axis + width * 0.36
                    ? i % 14 < 3
                      ? WHALE_BARNACLE
                      : WHALE_IVORY
                    : WHALE_SLATE;
              point(s * (21 + i), cy + y, z, col);
            }
          }
        }
      }
    );
  }

  part('tail_5', 'spine_4', [0, 36, -176], [-78, 22, -243], [78, 56, -162], ({ point }) => {
    for (let x = -76; x <= 76; x += 1) {
      const t = Math.abs(x) / 76;
      const lead = -167 - 65 * t ** 1.45;
      const chord = 6 + 32 * (1 - t) ** 0.6 - 14 * Math.max(0, 1 - t * 8);
      for (let j = 0; j <= chord; j += 1) {
        const thick = 1 + Math.round(2.8 * (1 - t) * Math.sin((Math.PI * j) / chord));
        for (let y = -thick; y <= thick; y += 1) {
          point(
            x,
            36 + y + Math.round(6 * t * t),
            lead - j,
            j > chord - 2 ? WHALE_IVORY : y < 0 ? WHALE_FLANK : WHALE_ABYSS
          );
        }
      }
    }
  });

  return r.complete();
}

/**
 * 18. `c2_fauna_pelagic_reef_turtle` (远洋巨海龟 — `vs = 0.020m`, ~2.5m flipper span, ~95,000v)
 */
function buildPelagicReefTurtle(id, ctx = {}) {
  const vs = 0.02;
  const scuteMahogany = paint('scale', 0x7d3f24);
  const scuteAmber = paint('glaze', 0xc27b32);
  const scuteMoss = paint('thatch', 0x4f6e3a);
  const seamDark = paint('ashlar', 0x362419);
  const plastronCream = paint('plaster', 0xe6d4a8);
  const skinOlive = paint('scale', 0x616b46);

  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    motionProfile: ctx.motionProfile ?? REEF_TURTLE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? REEF_TURTLE_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const rate = clip === 'run' ? 5.2 : clip === 'swim' ? 4.0 : 2.2;
      const amp = clip === 'idle' ? 0.12 : 0.42;
      if (n.name.startsWith('fin_L') || n.name.startsWith('fin_R')) {
        const outer = n.name.endsWith('outer');
        n.rotation.z = n.side * (amp * Math.sin(t * rate - (outer ? 0.65 : 0)));
        n.rotation.y = n.side * 0.18 * Math.cos(t * rate);
      } else if (n.name.startsWith('paddle_')) {
        n.rotation.y = n.side * 0.22 * Math.sin(t * rate + Math.PI);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  bone('torso', 'root', [0, 20, 8], [68, 38, 66], [34, 18, 33], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 25, 13, 26, (u, v, w) => {
      if (v < y - 3) return plastronCream(u, v, w);
      const hexCell = Math.abs(Math.floor((u - x) / 9)) + Math.abs(Math.floor((w - z) / 10));
      const onGroove = Math.abs((u - x) % 9) === 0 || Math.abs((w - z) % 10) === 0;
      if (onGroove) return seamDark(u, v, w);
      return hexCell % 3 === 0 ? scuteAmber(u, v, w) : hexCell % 3 === 1 ? scuteMahogany(u, v, w) : scuteMoss(u, v, w);
    });
    sealBone(g, x, y, z, scuteMahogany);
  });

  bone('segment_0', 'torso', [0, 19, -16], [56, 32, 46], [28, 16, 26], (g, x, y, z) => {
    g.ellipsoid(x, y, z - 4, 20, 10.5, 16, (u, v, w) => {
      if (v < y - 3) return plastronCream(u, v, w);
      return (Math.floor(u / 8) + Math.floor(w / 8)) % 2 === 0 ? scuteMahogany(u, v, w) : scuteMoss(u, v, w);
    });
    sealBone(g, x, y, z, scuteMahogany);
  });

  bone('neck_0', 'torso', [0, 19, 31], [24, 22, 24], [12, 11, 8], (g, x, y, z) => {
    strand(g, [[x, y, z], [x, y + 2, z + 9]], skinOlive, 6);
    sealBone(g, x, y, z, skinOlive);
  });

  bone('head', 'neck_0', [0, 21, 39], [28, 26, 32], [14, 12, 8], (g, x, y, z) => {
    g.ellipsoid(x, y + 1, z + 8, 8.5, 7.5, 11, (u, v, w) => ((u + v + w) % 4 === 0 ? scuteMahogany(u, v, w) : skinOlive(u, v, w)));
    g.ellipsoid(x, y - 1, z + 18, 4.5, 4, 3.5, scuteAmber);
    for (const s of [-1, 1]) {
      g.ellipsoid(x + s * 7, y + 2, z + 10, 1.8, 2, 2, 0x141714);
      setC(g, x + s * 8, y + 3, z + 11, 0xffffff);
    }
    // Sealed pharyngeal throat back-wall & upper beak palate
    g.box(x - 3, y - 4, z + 4, x + 3, y - 1, z + 7, 0x3b1c1f);
    g.box(x - 2, y - 3, z + 7, x + 2, y - 2, z + 15, 0x8c4248);
    sealBone(g, x, y, z, skinOlive);
  });

  bone('jaw', 'head', [0, 17, 44], [20, 14, 22], [10, 7, 6], (g, x, y, z) => {
    g.ellipsoid(x, y, z + 6, 4.8, 2.5, 6.5, plastronCream);
    g.box(x - 2, y - 1, z + 1, x + 2, y + 1, z + 4, 0x3b1c1f);
    g.ellipsoid(x, y + 1.2, z + 5, 2.4, 1.0, 4.0, 0xc96c72);
    sealBone(g, x, y, z, plastronCream);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone(`fin_${side}_inner`, 'torso', [s * 22, 17, 20], [46, 30, 36], [23, 14, 18], (g, x, y, z) => {
      for (let i = 0; i <= 18; i += 1) {
        const t = i / 18;
        const fx = x + s * i;
        const fy = y + Math.round(t * 7);
        const fz = z - Math.round(t * 4);
        const chord = Math.round(10 - t * 1.5);
        g.box(fx, fy - 1, fz - chord, fx, fy + 1, fz + 2, i % 3 === 0 ? scuteMahogany : skinOlive);
      }
      sealBone(g, x, y, z, skinOlive);
    });

    bone(`fin_${side}_outer`, `fin_${side}_inner`, [s * 40, 24, 16], [52, 32, 38], [26, 14, 20], (g, x, y, z) => {
      for (let i = 0; i <= 22; i += 1) {
        const t = i / 22;
        const fx = x + s * i;
        const fy = y + Math.round(Math.sin(t * Math.PI * 0.7) * 8 - t * 5);
        const fz = z - Math.round(t * 10);
        const chord = Math.max(3, Math.round(8.5 * (1 - t * 0.65)));
        g.box(fx, fy - 1, fz - chord, fx, fy + 1, fz + 1, i % 3 === 0 ? scuteAmber : skinOlive);
      }
      sealBone(g, x, y, z, skinOlive);
    });

    bone(`paddle_${side}`, 'segment_0', [s * 15, 13, -26], [32, 26, 34], [16, 16, 18], (g, x, y, z) => {
      for (let i = 0; i <= 13; i += 1) {
        const t = i / 13;
        const px = x + s * Math.round(i * 0.8);
        const py = y - Math.round(t * 11);
        const pz = z - i;
        g.box(px - 3, py, pz - 2, px + 3, py + 2, pz + 2, skinOlive);
      }
      sealBone(g, x, y, z, skinOlive);
    });
  }

  bone('tail_0', 'segment_0', [0, 16, -31], [16, 16, 20], [8, 8, 12], (g, x, y, z) => {
    strand(g, [[x, y, z], [x, y - 3, z - 7]], skinOlive, 3.2);
    sealBone(g, x, y, z, skinOlive);
  });

  bone('tail_1', 'tail_0', [0, 13, -38], [14, 14, 18], [7, 7, 11], (g, x, y, z) => {
    strand(g, [[x, y, z], [x, y - 2, z - 6]], skinOlive, 2.1);
    sealBone(g, x, y, z, skinOlive);
  });

  return complete();
}

/* ============================================================================
 * GROUP C: POND WHITE GOOSE & WETLAND RED-CROWNED GREY CRANE (`avian`, 20 nodes, 4-fold wings)
 * ========================================================================== */

const PART2_AVIAN_SPECS = Object.freeze({
  c5_fau_pond_white_goose: {
    vs: 0.011,
    motionProfile: GOOSE_MOTION_PROFILE,
    availableActions: GOOSE_AVAILABLE_ACTIONS,
    backMat: paint('feather', 0xedf1f7),
    breastMat: paint('feather', 0xf7f4ec),
    headMat: paint('feather', 0xf5f7fb),
    wingInnerMat: paint('feather', 0xd9e1eb),
    wingOuterMat: paint('feather', 0xc2ccd9),
    accentMat: paint('glaze', 0xf06d22),
    beakCol: 0xf27824,
    legCol: 0xe66e22,
    pelvisOrigin: [0, 15, -8],
    torsoOrigin: [0, 19, 3],
    torsoR: [8.5, 8.5, 12],
    neck0Origin: [0, 26, 12],
    neck1Origin: [0, 37, 11],
    headOrigin: [0, 48, 14],
    headR: [5.2, 5.2, 6],
    beakLen: 8,
    flatBill: true,
    orangeKnob: true,
    wingCuts: [6, 15, 25, 35, 44],
    wingArch: 3,
    wingSweep: 7,
    wingBaseChord: 13,
    legHipY: 13,
    kneeY: 6,
    tailLen: 11,
    tailPitch: 3,
    variant: 'goose',
  },

  c5_fau_wetland_grey_crane: {
    vs: 0.014,
    motionProfile: CRANE_MOTION_PROFILE,
    availableActions: CRANE_AVAILABLE_ACTIONS,
    backMat: paint('feather', 0x7b8694),
    breastMat: paint('feather', 0x9aa5b3),
    headMat: paint('feather', 0x282d36),
    wingInnerMat: paint('feather', 0x8d98a6),
    wingOuterMat: paint('feather', 0x22262e),
    accentMat: paint('silk', 0xd92626),
    stripeMat: paint('plaster', 0xf5f7fa),
    beakCol: 0x9c9e7a,
    legCol: 0x2c3038,
    pelvisOrigin: [0, 36, -6],
    torsoOrigin: [0, 41, 4],
    torsoR: [7.5, 8, 11],
    neck0Origin: [0, 49, 11],
    neck1Origin: [0, 61, 9],
    headOrigin: [0, 73, 13],
    headR: [4.8, 4.8, 5.5],
    beakLen: 12,
    wingCuts: [5, 16, 28, 40, 51],
    wingArch: 4,
    wingSweep: 8,
    wingBaseChord: 15,
    legHipY: 34,
    kneeY: 17,
    tailLen: 15,
    tailPitch: -6,
    variant: 'crane',
  },
});

function buildPart2Avian(id, ctx = {}) {
  const cfg = PART2_AVIAN_SPECS[id];
  const { bone, complete } = rig(id, cfg.vs, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? cfg.motionProfile,
    availableActions: ctx.availableActions ?? cfg.availableActions,
  });
  bone('root', null, [0, 0, 0]);

  const [trx, tryy, trz] = cfg.torsoR;

  bone('pelvis', 'root', cfg.pelvisOrigin, [28, 28, 30], [14, 14, 15], (g, x, y, z) => {
    g.ellipsoid(x, y, z, trx * 0.85, tryy * 0.85, trz * 0.82, (u, v, w) =>
      v < y ? cfg.breastMat(u, v, w) : cfg.backMat(u, v, w)
    );
    sealBone(g, x, y, z, cfg.backMat);
  });

  bone('torso', 'pelvis', cfg.torsoOrigin, [32, 32, 36], [16, 16, 18], (g, x, y, z) => {
    g.ellipsoid(x, y, z, trx, tryy, trz, (u, v, w) =>
      w > z + 2 || v < y - 1 ? cfg.breastMat(u, v, w) : cfg.backMat(u, v, w)
    );
    strand(
      g,
      [
        [x, y, z],
        [
          x + (cfg.pelvisOrigin[0] - cfg.torsoOrigin[0]),
          y + (cfg.pelvisOrigin[1] - cfg.torsoOrigin[1]),
          z + (cfg.pelvisOrigin[2] - cfg.torsoOrigin[2]),
        ],
      ],
      cfg.backMat,
      trx * 0.68
    );
    sealBone(g, x, y, z, cfg.breastMat);
  });

  // Two-segment graceful S-curved goose/crane neck (`neck_0` -> `neck_1`)
  const d0 = cfg.neck1Origin.map((v, i) => v - cfg.neck0Origin[i]);
  const d1 = cfg.headOrigin.map((v, i) => v - cfg.neck1Origin[i]);
  bone('neck_0', 'torso', cfg.neck0Origin, [22, 26, 24], [11, 6, 12], (g, x, y, z) => {
    strand(g, [[x, y, z], [x + d0[0], y + d0[1], z + d0[2]]], cfg.variant === 'crane' ? cfg.backMat : cfg.headMat, 3.6);
    if (cfg.variant === 'crane') {
      for (const s of [-1, 1]) {
        strand(g, [[x + s * 3, y + 2, z], [x + d0[0] + s * 2, y + d0[1], z + d0[2]]], cfg.stripeMat, 1.2);
      }
    }
    sealBone(g, x, y, z, cfg.backMat);
  });

  bone('neck_1', 'neck_0', cfg.neck1Origin, [22, 26, 24], [11, 6, 12], (g, x, y, z) => {
    strand(g, [[x, y, z], [x + d1[0], y + d1[1], z + d1[2]]], cfg.headMat, 3.1);
    if (cfg.variant === 'crane') {
      for (const s of [-1, 1]) {
        strand(g, [[x + s * 2, y, z], [x + d1[0] + s * 2, y + d1[1], z + d1[2] - 1]], cfg.stripeMat, 1.2);
      }
    }
    sealBone(g, x, y, z, cfg.headMat);
  });

  // Head + orange goose frontal knob OR crimson crane crown patch
  const [hrx, hry, hrz] = cfg.headR;
  bone('head', 'neck_1', cfg.headOrigin, [28, 28, 38], [14, 12, 12], (g, x, y, z) => {
    g.ellipsoid(x, y + 1, z + 2, hrx, hry, hrz, cfg.headMat);
    if (cfg.flatBill) {
      g.ellipsoid(x, y, z + Math.round(hrz) + 3, 3.2, 1.8, 5, cfg.beakCol);
      if (cfg.orangeKnob) {
        g.ellipsoid(x, y + 3, z + Math.round(hrz) + 1, 2.5, 2.4, 2.4, cfg.accentMat);
      }
    } else {
      strand(g, [[x, y, z + Math.round(hrz)], [x, y - 1, z + Math.round(hrz) + cfg.beakLen]], cfg.beakCol, 1.8);
    }
    if (cfg.variant === 'crane') {
      g.ellipsoid(x, y + 5, z + 2, 3.2, 1.8, 3.6, cfg.accentMat);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 4, y + 1, z + 1, 1.4, 2, 3, cfg.stripeMat);
      }
    }
    for (const s of [-1, 1]) {
      const ex = x + s * Math.max(2, Math.round(hrx - 1));
      g.ellipsoid(ex, y + 2, z + 3, 1.4, 1.5, 1.5, 0x171514);
      setC(g, ex + s, y + 3, z + 4, 0xffffff);
    }
    sealBone(g, x, y, z, cfg.headMat);
  });

  bone('jaw', 'head', [0, cfg.headOrigin[1] - 2, cfg.headOrigin[2] + 4], [18, 14, 26], [9, 6, 6], (g, x, y, z) => {
    strand(g, [[x, y, z], [x, y, z + Math.max(4, cfg.beakLen - 2)]], cfg.beakCol, 1.5);
    sealBone(g, x, y, z, cfg.beakCol);
  });

  // Four-fold Articulated Wings (`shoulder -> inner -> wrist -> tip`) & Grounded Legs
  const cuts = cfg.wingCuts;
  const uMin = cuts[0];
  const uSpan = cuts[4] - uMin;
  const baseWingY = cfg.torsoOrigin[1] + 2;
  const baseWingZ = cfg.torsoOrigin[2] + 4;
  const ridge = (u) => baseWingY + Math.round(cfg.wingArch * Math.sin(((u - uMin) / uSpan) * Math.PI));
  const lead = (u) => baseWingZ - Math.round(cfg.wingSweep * ((u - uMin) / uSpan));
  const chordAt = (u) => Math.max(5, Math.round(cfg.wingBaseChord * (1 - 0.54 * ((u - uMin) / uSpan))));
  const wingNames = ['shoulder', 'inner', 'wrist', 'tip'];

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let wIdx = 0; wIdx < 4; wIdx += 1) {
      const uStart = cuts[wIdx];
      const uEnd = cuts[wIdx + 1];
      const wName = `wing_${side}_${wingNames[wIdx]}`;
      const wParent = wIdx === 0 ? 'torso' : `wing_${side}_${wingNames[wIdx - 1]}`;
      const origin = [s * uStart, ridge(uStart), lead(uStart)];

      bone(wName, wParent, origin, [34, 24, 34], [17, 12, 22], (g, x, y, z) => {
        for (let u = uStart - 1; u <= uEnd; u += 1) {
          const along = (u - uStart) / Math.max(1, uEnd - uStart);
          const lx = x + s * (u - uStart);
          const top = y + (ridge(u) - origin[1]);
          const front = z + (lead(u) - origin[2]);
          const chord = chordAt(u);
          let prevY = top;
          for (let dz = 0; dz <= chord; dz += 1) {
            const frac = dz / Math.max(1, chord);
            const drop = Math.round(3 * (frac * 0.7 + 0.3 * Math.sin(Math.PI * frac)) * (0.4 + 0.6 * Math.sin(Math.PI * along)));
            const curY = top - drop;
            const yLo = Math.min(prevY, curY) - 1;
            const yHi = dz <= 1 ? Math.max(prevY, curY) + 1 : Math.max(prevY, curY);
            const mat =
              cfg.variant === 'crane'
                ? wIdx >= 2 || dz >= Math.floor(chord * 0.62)
                  ? cfg.wingOuterMat
                  : wIdx === 0
                    ? cfg.backMat
                    : cfg.wingInnerMat
                : wIdx === 0
                  ? cfg.backMat
                  : wIdx === 1
                    ? cfg.wingInnerMat
                    : dz >= Math.floor(chord * 0.55)
                      ? cfg.wingOuterMat
                      : cfg.wingInnerMat;
            g.box(lx, yLo, front - dz, lx, yHi, front - dz, mat);
            prevY = curY;
          }
        }
        strand(
          g,
          [
            [x, y, z],
            [x + s * (uEnd - uStart), y + (ridge(uEnd) - origin[1]), z + (lead(uEnd) - origin[2])],
          ],
          wIdx >= 2 && cfg.variant === 'crane' ? cfg.wingOuterMat : cfg.wingInnerMat,
          1.2
        );
        sealBone(g, x, y, z, wIdx >= 2 ? cfg.wingOuterMat : cfg.wingInnerMat);
      });
    }

    const lx = s * Math.max(3, Math.round(trx * 0.52));
    const hipOrigin = [lx, cfg.legHipY, cfg.pelvisOrigin[2] + 2];
    const kneeOrigin = [lx, cfg.kneeY, cfg.pelvisOrigin[2] + 1];

    bone(`leg_${side}_upper`, 'pelvis', hipOrigin, [16, 30, 18], [8, 22, 9], (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y + (cfg.kneeY - cfg.legHipY), z - 1]], cfg.legCol, 2);
      g.ellipsoid(x, y - 1, z, 2.6, 3.2, 2.6, cfg.breastMat);
      sealBone(g, x, y, z, cfg.legCol);
    });

    bone(`leg_${side}_lower`, `leg_${side}_upper`, kneeOrigin, [18, 28, 22], [9, 22, 9], (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y - (cfg.kneeY - 1), z + 1]], cfg.legCol, 1.6);
      const fy = y - (cfg.kneeY - 1);
      if (cfg.variant === 'goose') {
        g.box(x - 3, fy, z + 1, x + 3, fy + 1, z + 7, cfg.legCol);
      } else {
        for (const td of [-2, 0, 2]) {
          strand(g, [[x, fy, z + 1], [x + td, fy, z + 7]], cfg.legCol, 1);
        }
      }
      strand(g, [[x, fy, z + 1], [x, fy, z - 3]], cfg.legCol, 1);
      sealBone(g, x, y, z, cfg.legCol);
    });
  }

  // Tail (`tail_0` — drooping ink-black bustle plumes on grey crane)
  const tail0Origin = [0, cfg.pelvisOrigin[1] + 1, cfg.pelvisOrigin[2] - Math.round(trz * 0.6)];
  bone('tail_0', 'pelvis', tail0Origin, [28, 28, 38], [14, 16, 26], (g, x, y, z) => {
    for (let i = 0; i <= cfg.tailLen; i += 1) {
      const t = i / cfg.tailLen;
      const hw = Math.round(3 + t * 4);
      const ty = y + Math.round(cfg.tailPitch * t * t);
      const mat = cfg.variant === 'crane' && i >= 5 ? cfg.wingOuterMat : cfg.backMat;
      g.box(x - hw, ty, z - i, x + hw, ty + (cfg.variant === 'crane' ? 2 : 1), z - i, mat);
    }
    sealBone(g, x, y, z, cfg.backMat);
  });

  return complete();
}

/* ============================================================================
 * PART 2 FAUNA V3 CONFIGS & UPGRADER (Final 13 Species -> 26/26 Full Pack)
 * ========================================================================== */

export const PART2_FAUNA_V3_CONFIGS = Object.freeze({
  c2_fauna_plow_water_ox: {
    build: buildPart2Quadruped,
    vs: 0.022,
    span: [85, 54, 115],
    motionProfile: WATER_OX_MOTION_PROFILE,
    availableActions: WATER_OX_AVAILABLE_ACTIONS,
  },
  c2_fauna_tundra_antler_elk: {
    build: buildPart2Quadruped,
    vs: 0.022,
    span: [67, 88, 106],
    motionProfile: TUNDRA_ELK_MOTION_PROFILE,
    availableActions: TUNDRA_ELK_AVAILABLE_ACTIONS,
  },
  c2_fauna_coastal_humpback_whale: {
    build: buildCoastalHumpbackWhale,
    vs: 0.035,
    span: [279, 59, 458],
    motionProfile: WHALE_MOTION_PROFILE,
    availableActions: WHALE_AVAILABLE_ACTIONS,
  },
  c2_fauna_frost_woolly_mammoth: {
    build: buildPart2Quadruped,
    vs: 0.025,
    span: [41, 90, 150],
    motionProfile: MAMMOTH_MOTION_PROFILE,
    availableActions: MAMMOTH_AVAILABLE_ACTIONS,
  },
  c2_fauna_pelagic_reef_turtle: {
    build: buildPelagicReefTurtle,
    vs: 0.02,
    span: [125, 32, 107],
    motionProfile: REEF_TURTLE_MOTION_PROFILE,
    availableActions: REEF_TURTLE_AVAILABLE_ACTIONS,
  },
  c5_fau_riverbank_otter: {
    build: buildPart2Quadruped,
    vs: 0.008,
    span: [21, 30, 87],
    motionProfile: RIVERBANK_OTTER_MOTION_PROFILE,
    availableActions: RIVERBANK_OTTER_AVAILABLE_ACTIONS,
  },
  c5_fau_woodland_red_fox: {
    build: buildPart2Quadruped,
    vs: 0.01,
    span: [21, 47, 88],
    motionProfile: WOODLAND_FOX_MOTION_PROFILE,
    availableActions: WOODLAND_FOX_AVAILABLE_ACTIONS,
  },
  c5_fau_cliff_mountain_goat: {
    build: buildPart2Quadruped,
    vs: 0.014,
    span: [25, 64, 73],
    motionProfile: MOUNTAIN_GOAT_MOTION_PROFILE,
    availableActions: MOUNTAIN_GOAT_AVAILABLE_ACTIONS,
  },
  c5_fau_pond_white_goose: {
    build: buildPart2Avian,
    vs: 0.011,
    span: [91, 55, 55],
    motionProfile: GOOSE_MOTION_PROFILE,
    availableActions: GOOSE_AVAILABLE_ACTIONS,
  },
  c5_fau_forest_spotted_deer: {
    build: buildPart2Quadruped,
    vs: 0.0145,
    span: [25, 76, 77],
    motionProfile: SPOTTED_DEER_MOTION_PROFILE,
    availableActions: SPOTTED_DEER_AVAILABLE_ACTIONS,
  },
  c5_fau_thicket_hedgehog: {
    build: buildPart2Quadruped,
    vs: 0.0058,
    span: [23, 27, 58],
    motionProfile: THICKET_HEDGEHOG_MOTION_PROFILE,
    availableActions: THICKET_HEDGEHOG_AVAILABLE_ACTIONS,
  },
  c5_fau_wetland_grey_crane: {
    build: buildPart2Avian,
    vs: 0.014,
    span: [105, 80, 61],
    motionProfile: CRANE_MOTION_PROFILE,
    availableActions: CRANE_AVAILABLE_ACTIONS,
  },
  c5_fau_meadow_brown_hare: {
    build: buildPart2Quadruped,
    vs: 0.008,
    span: [25, 52, 57],
    motionProfile: MEADOW_HARE_MOTION_PROFILE,
    availableActions: MEADOW_HARE_AVAILABLE_ACTIONS,
  },
});

export const PART2_FAUNA_IDS = Object.freeze(Object.keys(PART2_FAUNA_V3_CONFIGS));

export function upgradeC2FaunaPart2Entry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const spec = PART2_FAUNA_V3_CONFIGS[entry.id];
  if (!spec) return entry;
  const overrides = {};
  if (spec.motionProfile) overrides.motionProfile = spec.motionProfile;
  if (spec.availableActions) overrides.availableActions = spec.availableActions;
  return upgrade(entry, spec.build, spec.vs, spec.span, overrides);
}
