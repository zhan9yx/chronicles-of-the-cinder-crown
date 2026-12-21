/**
 * @file src/content/packs/cultures/pelagic_eight_isles/p5f_driftwood_pearl_barter_counter.js
 * Phase 5 Standalone Pure Hard-Voxel Cultural Furnishing Module:
 * `c3_pi_furn_driftwood_pearl_barter_counter` - Driftwood Mother-of-Pearl Barter Counter
 * (漂流柚木镶珍珠母贝易物台).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid obsidian coral stone,
 * weathered silver-grey driftwood teak, inlaid iridescent mother-of-pearl, braided hemp rope,
 * hammered bronze and copper rivets, giant clam shell, coral specimens, and leaded brass lantern):
 *  - Stepped obsidian-basalt and fossilized coral-stone plinth grounded cleanly at Y = 0.0m
 *    (`groundOffsetY = 0`, `bufMinY = 0`) with four chamfered obsidian corner bollards bound in
 *    bronze straps and copper studs.
 *  - Bowed ship-hull silver-grey driftwood teak counter body with plank seams, rear merchant
 *    storage shelves stacked with barter crates and shell-coin boxes, and a front inlaid
 *    mother-of-pearl wave frieze framed by sculpted hemp rope and a sea-turtle medallion.
 *  - Countertop display featuring a sculpted giant tridacna clam pearl dish, crimson and ivory
 *    branching coral specimen plinth, tied market goods, an octagonal nautilus-shell night
 *    navigation lamp (`emissive_glow` + `emissive_rune` visible from front, back, and sides),
 *    and a central brass shell-coin balance scale with an oscillating beam (`barter_scale_beam`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_pi_furn_driftwood_pearl_barter_counter';

const VS = 0.02;
const NX = 112;
const NY = 86;
const NZ = 46;
// Symmetric plinth x: 5..106 -> (5+106+1)/2 = 56.0, z: 5..40 -> (5+40+1)/2 = 23.0
const MID_X = 56.0;
const MID_Z = 23.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const OBSIDIAN = paint('ashlar', 0x252b34);
const OBSIDIAN_EDGE = paint('ashlar', 0x363f4c);
const CORAL_STONE = paint('ashlar', 0xe2dac9);
const CORAL_SHADOW = paint('ashlar', 0xbdb39f);
const DRIFT_SILVER = paint('timber', 0x918c84);
const DRIFT_MID = paint('timber', 0x736b60);
const DRIFT_DARK = paint('timber', 0x4e463c);
const TEAK_WARM = paint('timber', 0x5c3e29);
const INDIGO_LACQUER = paint('glaze', 0x163d54);
const NACRE_TEAL = paint('glaze', 0x8de8de);
const NACRE_ROSE = paint('glaze', 0xe5b2d2);
const PEARL_WHITE = paint('glaze', 0xf6f3ea);
const HEMP_ROPE = paint('silk', 0xc7a772);
const HEMP_DARK = paint('silk', 0x947647);
const BRASS_BRIGHT = paint('metal', 0xd8a848);
const BRASS_AGED = paint('metal', 0x96702a);
const COPPER_NAIL = paint('metal', 0xbc673e);
const CORAL_RED = paint('scale', 0xc9423a);
const CORAL_ORANGE = paint('scale', 0xe07148);
const DRIED_FISH = paint('timber', 0xa89b82);

const EMISSIVE_GLOW_HEX = 0xffe28a;
const EMISSIVE_RUNE_HEX = 0x5ef2e6;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_RUNE = 'emissive_rune';

const pSet = (g, x, y, z, fn, mat = MAT_WOOD) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_WOOD) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

export const spec = Object.freeze({
  id: entryId,
  name: '漂流柚木镶珍珠母贝易物台',
  nameEn: 'Driftwood Mother-of-Pearl Barter Counter',
  lore: '远洋八岛集市以古船风化银灰漂流柚木拼合、黑曜珊瑚石砌底的曲面易物柜台。正面嵌虹彩珍珠母贝海浪拼花与麻绳铜钉，台面陈列黄铜贝币天平、盛满南洋珍珠的砗磲贝盘、红白珊瑚枝标本与海贝玻璃夜航台灯。',
  category: 'furnishing',
  domain: 'cultures',
  packId: 'pack_c3_culture_pelagic_eight_isles',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['counter', 'light']),
  tags: Object.freeze([
    'culture_pelagic_eight_isles',
    'furnishing',
    'counter',
    'barter_counter',
    'driftwood',
    'mother_of_pearl',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'barter_scale_beam',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.1,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'counter',
  storageProfile: Object.freeze({ kind: 'barter_crates', slots: 8 }),
  footprintMeters: Object.freeze({ width: 2.04, depth: 0.78, height: 1.58 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_barter_front',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.02, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_scale_beam',
      role: 'control',
      part: 'barter_scale_beam',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.46, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }) }),
    }),
    Object.freeze({
      id: 'sock_merchant_rear',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: -0.26 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.90 }) }),
    }),
    Object.freeze({
      id: 'sock_pearl_display',
      role: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.58, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.58, y: 1.08, z: 0.06 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.58, y: 0, z: 0.94 }) }),
    }),
    Object.freeze({
      id: 'sock_shell_lantern',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.76, y: 0, z: -0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.76, y: 1.32, z: -0.10 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.76, y: 0, z: -0.84 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'counter_pelagic_barter',
      kind: 'counter',
      socket: 'sock_barter_front',
      at: Object.freeze([0, 1.02, 0.36]),
    }),
    Object.freeze({
      id: 'control_scale_beam',
      kind: 'control',
      socket: 'sock_scale_beam',
      node: 'barter_scale_beam',
      at: Object.freeze([0, 1.46, 0]),
    }),
    Object.freeze({
      id: 'display_pearl_countertop',
      kind: 'display',
      socket: 'sock_pearl_display',
      at: Object.freeze([-0.58, 1.08, 0.06]),
      accepts: Object.freeze(['black_pearl', 'shell_bowl', 'gold_ring', 'jade_pedestal', 'amber_display']),
      clearanceM: Object.freeze([0.46, 0.42, 0.38]),
    }),
    Object.freeze({
      id: 'storage_barter_crates',
      kind: 'storage',
      socket: 'sock_merchant_rear',
      at: Object.freeze([0, 0.62, -0.26]),
      accepts: Object.freeze(['pearls', 'shells', 'coral', 'coins']),
      slots: 8,
    }),
    Object.freeze({
      id: 'barter_counter_surface',
      kind: 'surface',
      socket: 'sock_barter_front',
      at: Object.freeze([0.28, 1.08, 0.06]),
      accepts: Object.freeze(['shell_bowl', 'black_pearl', 'gold_ring', 'inkwell']),
      clearanceM: Object.freeze([0.46, 0.28, 0.36]),
    }),
    Object.freeze({
      id: 'light_shell_lantern',
      kind: 'light',
      socket: 'sock_shell_lantern',
      at: Object.freeze([0.76, 1.36, -0.10]),
    }),
  ]),
});

function frontCurveZ(x) {
  const norm = (x - 55.5) / 51.0;
  const clamped = Math.max(-1, Math.min(1, norm));
  return 37 + Math.round(3.5 * Math.cos(clamped * Math.PI * 0.5));
}

function buildCounterGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Stepped obsidian coral-stone plinth (grounded at y = 0..5, symmetric around MID_X & MID_Z)
  for (let x = 5; x <= 106; x += 1) {
    const zf = Math.min(40, frontCurveZ(x));
    pBox(g, x, 0, 5, x, 1, zf, OBSIDIAN, MAT_STONE);
    pBox(g, x, 2, 6, x, 3, zf - 1, (ix, iy) => ((ix + iy) % 5 === 0 ? CORAL_STONE : OBSIDIAN_EDGE), MAT_STONE);
    pBox(g, x, 4, 6, x, 5, zf - 1, OBSIDIAN, MAT_STONE);
  }
  // Ensure exact floor symmetry on z = 5..40 for plinth corners & center
  pBox(g, 5, 0, 5, 11, 5, 40, OBSIDIAN, MAT_STONE);
  pBox(g, 100, 0, 5, 106, 5, 40, OBSIDIAN, MAT_STONE);

  // Coral stone carved base trim along front edge
  for (let x = 12; x <= 99; x += 1) {
    const zf = Math.min(40, frontCurveZ(x));
    pSet(g, x, 2, zf, x % 3 === 0 ? CORAL_STONE : CORAL_SHADOW, MAT_STONE);
    pSet(g, x, 3, zf - 1, x % 2 === 0 ? CORAL_STONE : OBSIDIAN_EDGE, MAT_STONE);
  }

  // 2. Curved silver-grey weathered driftwood teak counter body (y = 6..45)
  for (let x = 8; x <= 103; x += 1) {
    const zf = frontCurveZ(x);
    for (let y = 6; y <= 45; y += 1) {
      const plankSeam = y % 6 === 0;
      const woodFn = (ix, iy, iz) => {
        if (plankSeam) return DRIFT_DARK;
        const grain = ((ix * 7 + iy * 13 + iz * 5) % 11);
        if (grain < 3) return DRIFT_SILVER;
        if (grain < 8) return DRIFT_MID;
        return TEAK_WARM;
      };
      // Front bowed wall (thickness 6 voxels)
      pBox(g, x, y, zf - 5, x, y, zf, woodFn, MAT_WOOD);
      // Side walls (x = 8..13 and 98..103)
      if (x <= 13 || x >= 98) {
        pBox(g, x, y, 7, x, y, zf - 5, woodFn, MAT_WOOD);
      }
    }
  }

  // Internal merchant shelving & divider pillars on rear (-Z) side (y = 6..45)
  pBox(g, 14, 6, 7, 97, 8, 33, TEAK_WARM, MAT_WOOD); // Bottom deck
  pBox(g, 14, 24, 8, 97, 25, 33, DRIFT_MID, MAT_WOOD); // Mid shelf
  pBox(g, 14, 43, 8, 97, 45, 34, TEAK_WARM, MAT_WOOD); // Under-top apron
  // Vertical shelf dividers
  pBox(g, 41, 9, 8, 43, 42, 33, DRIFT_DARK, MAT_WOOD);
  pBox(g, 68, 9, 8, 70, 42, 33, DRIFT_DARK, MAT_WOOD);
  // Low rear kick rail & merchant guide rune at top rear apron
  pBox(g, 14, 6, 7, 97, 9, 8, OBSIDIAN_EDGE, MAT_STONE);
  pBox(g, 52, 43, 7, 59, 44, 7, EMISSIVE_RUNE_HEX, MAT_RUNE);

  // Rear storage crates, coiled hemp rope & shell-coin lockboxes (making back view lively)
  // Left bay crates (x = 17..38)
  pBox(g, 17, 9, 10, 31, 18, 22, TEAK_WARM, MAT_WOOD);
  pBox(g, 18, 19, 11, 30, 19, 21, DRIFT_SILVER, MAT_WOOD);
  pBox(g, 17, 13, 10, 31, 14, 22, HEMP_ROPE, MAT_WOOD);
  pBox(g, 20, 26, 11, 36, 33, 22, DRIFT_MID, MAT_WOOD);
  pBox(g, 21, 34, 12, 35, 35, 21, PEARL_WHITE, MAT_STONE); // Pearl jars
  // Center bay shell-coin strongbox (x = 46..65)
  pBox(g, 47, 9, 10, 64, 19, 23, INDIGO_LACQUER, MAT_WOOD);
  pBox(g, 47, 14, 10, 64, 15, 23, BRASS_AGED, MAT_METAL);
  pBox(g, 54, 13, 10, 57, 16, 10, BRASS_BRIGHT, MAT_METAL);
  // Center upper shelf rolled hemp coils
  for (let cx = 50; cx <= 61; cx += 5) {
    pBox(g, cx - 2, 26, 11, cx + 2, 30, 20, HEMP_ROPE, MAT_WOOD);
    pBox(g, cx - 1, 27, 11, cx + 1, 29, 20, HEMP_DARK, MAT_WOOD);
  }
  // Right bay stacked driftwood trade boxes (x = 73..94)
  pBox(g, 74, 9, 10, 92, 17, 22, DRIFT_MID, MAT_WOOD);
  pBox(g, 76, 18, 12, 89, 22, 20, TEAK_WARM, MAT_WOOD);
  pBox(g, 74, 26, 10, 91, 35, 21, DRIFT_SILVER, MAT_WOOD);
  pBox(g, 74, 30, 10, 91, 31, 21, COPPER_NAIL, MAT_METAL);

  // 3. Four chamfered obsidian corner bollards with bronze straps & copper rivets (y = 6..46)
  const corners = [
    [6, 11, 6, 11],
    [100, 105, 6, 11],
    [6, 11, 34, 39],
    [100, 105, 34, 39],
  ];
  for (const [x0, x1, z0, z1] of corners) {
    pBox(g, x0, 6, z0, x1, 46, z1, OBSIDIAN, MAT_STONE);
    // Corner bronze straps
    for (const sy of [10, 25, 41]) {
      pBox(g, x0, sy, z0, x1, sy + 1, z1, BRASS_AGED, MAT_METAL);
      pSet(g, x0, sy, z0, COPPER_NAIL, MAT_METAL);
      pSet(g, x1, sy, z0, COPPER_NAIL, MAT_METAL);
      pSet(g, x0, sy, z1, COPPER_NAIL, MAT_METAL);
      pSet(g, x1, sy, z1, COPPER_NAIL, MAT_METAL);
    }
  }

  // 4. Front inlaid iridescent mother-of-pearl wave frieze & hemp-rope moldings
  for (let x = 13; x <= 98; x += 1) {
    const zf = frontCurveZ(x);
    // Indigo lacquered recessed frame backing
    pBox(g, x, 13, zf - 1, x, 38, zf, INDIGO_LACQUER, MAT_WOOD);

    // Upper & lower braided hemp-rope border bands + copper studs
    const twist = (x % 4 < 2) ? HEMP_ROPE : HEMP_DARK;
    pBox(g, x, 11, zf, x, 12, zf + 1, twist, MAT_WOOD);
    pBox(g, x, 39, zf, x, 40, zf + 1, twist, MAT_WOOD);
    if (x % 6 === 0) {
      pSet(g, x, 11, zf + 1, COPPER_NAIL, MAT_METAL);
      pSet(g, x, 40, zf + 1, COPPER_NAIL, MAT_METAL);
    }

    // Dual sinusoidal iridescent mother-of-pearl ocean waves
    const wave1 = Math.round(25.5 + 6.5 * Math.sin((x - 14) * 0.24));
    const wave2 = Math.round(25.5 + 5.5 * Math.cos((x - 14) * 0.24 + 0.8));
    pBox(g, x, wave1 - 1, zf, x, wave1 + 1, zf + 1, (ix, iy) => (iy === wave1 ? PEARL_WHITE : NACRE_TEAL), MAT_STONE);
    pBox(g, x, wave2 - 1, zf, x, wave2, zf + 1, NACRE_ROSE, MAT_STONE);
  }

  // Sailor-knot hemp bosses at third-points & central mother-of-pearl sea-turtle medallion
  for (const kx of [31, 80]) {
    const zf = frontCurveZ(kx);
    pBox(g, kx - 2, 10, zf, kx + 2, 13, zf + 1, HEMP_ROPE, MAT_WOOD);
    pBox(g, kx - 2, 38, zf, kx + 2, 41, zf + 1, HEMP_ROPE, MAT_WOOD);
    pSet(g, kx, 11, zf + 1, BRASS_BRIGHT, MAT_METAL);
    pSet(g, kx, 40, zf + 1, BRASS_BRIGHT, MAT_METAL);
  }
  // Central medallion (x = 49..62, y = 18..33)
  for (let y = 18; y <= 33; y += 1) {
    for (let x = 49; x <= 62; x += 1) {
      const dx = (x - 55.5) / 6.5;
      const dy = (y - 25.5) / 7.5;
      const d = Math.hypot(dx, dy);
      const zf = frontCurveZ(x);
      if (d <= 1.0) {
        if (d > 0.78) {
          pSet(g, x, y, zf + 1, BRASS_BRIGHT, MAT_METAL);
        } else if (d > 0.45) {
          pSet(g, x, y, zf + 1, (x + y) % 2 === 0 ? NACRE_TEAL : NACRE_ROSE, MAT_STONE);
        } else {
          pSet(g, x, y, zf + 1, PEARL_WHITE, MAT_STONE);
        }
      }
    }
  }
  // Central luminous sea-glyph accent on front medallion (emissive_rune)
  pBox(g, 54, 24, frontCurveZ(55) + 1, 57, 27, frontCurveZ(56) + 1, EMISSIVE_RUNE_HEX, MAT_RUNE);

  // Side panel driftwood ribs & rope lashings (left & right faces)
  for (let z = 13; z <= 32; z += 4) {
    pBox(g, 7, 12, z, 7, 39, z + 1, DRIFT_SILVER, MAT_WOOD);
    pBox(g, 104, 12, z, 104, 39, z + 1, DRIFT_SILVER, MAT_WOOD);
  }
  for (const ry of [16, 35]) {
    pBox(g, 6, ry, 12, 7, ry + 1, 33, HEMP_ROPE, MAT_WOOD);
    pBox(g, 104, ry, 12, 105, ry + 1, 33, HEMP_ROPE, MAT_WOOD);
  }

  // 5. Thick curved overhanging driftwood teak countertop (y = 46..50)
  for (let x = 4; x <= 107; x += 1) {
    const zf = Math.min(43, frontCurveZ(x) + 2);
    // Under-lip molding (y = 46)
    pBox(g, x, 46, 5, x, 46, zf - 1, DRIFT_DARK, MAT_WOOD);
    // Main thick slab (y = 47..50)
    pBox(g, x, 47, 4, x, 50, zf, (ix, iy, iz) => {
      if (iz >= zf - 1 || iz <= 5 || ix <= 6 || ix >= 105) {
        return iy === 50 ? DRIFT_SILVER : DRIFT_MID;
      }
      return (ix + iz) % 7 === 0 ? DRIFT_MID : TEAK_WARM;
    }, MAT_WOOD);
    // Brass edge rivets along front bullnose
    if (x >= 8 && x <= 103 && x % 8 === 0) {
      pSet(g, x, 48, zf, COPPER_NAIL, MAT_METAL);
      pSet(g, x, 49, zf, BRASS_BRIGHT, MAT_METAL);
    }
  }
  // Inlaid nacre counter-top runner strip near customer edge
  for (let x = 14; x <= 97; x += 1) {
    const zf = Math.min(43, frontCurveZ(x) + 2);
    pSet(g, x, 50, zf - 3, x % 3 === 0 ? NACRE_TEAL : (x % 3 === 1 ? NACRE_ROSE : PEARL_WHITE), MAT_STONE);
  }
  // Low protective end-rails on left & right edges (y = 51..52)
  pBox(g, 5, 51, 8, 7, 52, 35, DRIFT_DARK, MAT_WOOD);
  pBox(g, 104, 51, 8, 106, 52, 35, DRIFT_DARK, MAT_WOOD);

  // 6A. Giant Tridacna Clam Pearl Dish (left side: x = 15..36, y = 51..60, z = 15..33)
  const clamCx = 25.5;
  const clamCz = 24.0;
  // Braided hemp ring cushion resting firmly at y = 51..52
  for (let z = 17; z <= 31; z += 1) {
    for (let x = 18; x <= 33; x += 1) {
      const r = Math.hypot((x - clamCx) / 7.2, (z - clamCz) / 6.5);
      if (r <= 1.0 && r >= 0.45) {
        pBox(g, x, 51, z, x, 52, z, (x + z) % 2 === 0 ? HEMP_ROPE : HEMP_DARK, MAT_WOOD);
      }
    }
  }
  // Sculpted fluted giant clam bowl (y = 52..58)
  for (let y = 52; y <= 58; y += 1) {
    const t = (y - 52) / 6.0;
    const rx = 5.5 + t * 5.2;
    const rz = 4.8 + t * 4.4;
    for (let z = 14; z <= 34; z += 1) {
      for (let x = 14; x <= 37; x += 1) {
        const dx = (x - clamCx) / rx;
        const dz = (z - clamCz) / rz;
        const r = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const flute = 1.0 + 0.08 * Math.sin(angle * 10);
        if (y <= 53 && r <= flute) {
          pSet(g, x, y, z, CORAL_STONE, MAT_STONE);
        } else if (r <= flute && r >= flute - 0.24) {
          const isInner = r < flute - 0.11;
          const col = isInner
            ? ((x + y + z) % 3 === 0 ? NACRE_ROSE : NACRE_TEAL)
            : (Math.sin(angle * 10) > 0 ? CORAL_STONE : CORAL_SHADOW);
          pSet(g, x, y, z, col, MAT_STONE);
        }
      }
    }
  }
  // Mound of luminous South-Sea pearls resting inside the clam bowl (y = 54..58)
  const pearls = [
    [22, 54, 22, PEARL_WHITE], [25, 54, 21, NACRE_ROSE], [28, 54, 22, PEARL_WHITE],
    [21, 54, 25, NACRE_TEAL], [24, 54, 25, PEARL_WHITE], [27, 54, 25, NACRE_ROSE], [30, 54, 24, PEARL_WHITE],
    [23, 54, 27, PEARL_WHITE], [26, 54, 27, NACRE_TEAL], [29, 54, 27, PEARL_WHITE],
    [23, 56, 23, PEARL_WHITE], [26, 56, 23, NACRE_ROSE], [25, 56, 26, PEARL_WHITE], [28, 56, 25, NACRE_TEAL],
    [25, 57, 24, PEARL_WHITE],
  ];
  for (const [px, py, pz, col] of pearls) {
    pBox(g, px, py, pz, px + 1, py + 1, pz + 1, col, MAT_STONE);
  }
  // Small brass pearl-grading scoop resting on clam rim
  pBox(g, 33, 57, 23, 39, 58, 25, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 38, 51, 23, 40, 57, 25, BRASS_AGED, MAT_METAL); // Rests onto countertop

  // 6B. Central Brass Shell-Coin Balance Scale Static Stand (centered at x = 56, z = 23)
  // Stepped obsidian & brass pedestal (y = 51..54)
  for (let z = 19; z <= 27; z += 1) {
    for (let x = 52; x <= 60; x += 1) {
      const r = Math.hypot(x - 56, z - 23);
      if (r <= 4.3) pBox(g, x, 51, z, x, 52, z, OBSIDIAN, MAT_STONE);
      if (r <= 3.2) pBox(g, x, 53, z, x, 54, z, BRASS_AGED, MAT_METAL);
    }
  }
  // Fluted vertical brass column (y = 55..73) with decorative collars
  pBox(g, 55, 55, 22, 57, 73, 24, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 54, 59, 21, 58, 60, 25, BRASS_AGED, MAT_METAL);
  pBox(g, 54, 67, 21, 58, 68, 25, BRASS_AGED, MAT_METAL);
  // Top fulcrum fork (open along X so oscillating beam passes cleanly without clipping)
  pBox(g, 55, 73, 21, 57, 76, 21, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 55, 73, 25, 57, 76, 25, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 55, 76, 21, 57, 77, 25, BRASS_AGED, MAT_METAL);
  // Top pointer finial
  pBox(g, 56, 78, 23, 56, 80, 23, BRASS_BRIGHT, MAT_METAL);

  // 6C. Branching Red & Ivory Coral Specimen Plinth (right-front: x = 72..86, y = 51..66, z = 26..36)
  pBox(g, 74, 51, 28, 84, 53, 35, OBSIDIAN, MAT_STONE);
  pBox(g, 75, 52, 35, 83, 52, 35, BRASS_BRIGHT, MAT_METAL); // Front nameplate
  // Main crimson coral trunk & branches (strictly 6-connected solid voxels)
  pBox(g, 78, 54, 31, 80, 58, 32, CORAL_RED, MAT_STONE);
  pBox(g, 76, 57, 31, 78, 62, 32, CORAL_RED, MAT_STONE);
  pBox(g, 74, 60, 31, 76, 65, 32, CORAL_ORANGE, MAT_STONE);
  pBox(g, 80, 57, 31, 82, 63, 32, CORAL_RED, MAT_STONE);
  pBox(g, 82, 61, 31, 84, 66, 32, CORAL_ORANGE, MAT_STONE);
  pBox(g, 78, 58, 32, 80, 64, 33, CORAL_ORANGE, MAT_STONE);
  // Secondary ivory fan-coral cluster beside it
  pBox(g, 75, 54, 29, 77, 59, 30, CORAL_STONE, MAT_STONE);
  pBox(g, 73, 57, 29, 75, 61, 30, CORAL_SHADOW, MAT_STONE);
  pBox(g, 77, 56, 29, 78, 60, 30, CORAL_STONE, MAT_STONE);

  // Tied dried-fish & barter ledger bundle (right-rear: x = 70..83, y = 51..56, z = 11..22)
  pBox(g, 71, 51, 12, 82, 53, 21, INDIGO_LACQUER, MAT_WOOD); // Trade ledger
  pBox(g, 72, 54, 13, 81, 54, 20, PEARL_WHITE, MAT_STONE); // Ledger pages
  pBox(g, 72, 55, 14, 80, 56, 16, DRIED_FISH, MAT_WOOD); // Dried fish 1
  pBox(g, 73, 55, 18, 81, 56, 20, DRIED_FISH, MAT_WOOD); // Dried fish 2
  pBox(g, 76, 55, 14, 77, 57, 20, HEMP_ROPE, MAT_WOOD); // Hemp tie

  // 6D. Nautilus-Shell & Leaded-Brass Night Navigation Lamp (far right: x = 88..100, y = 51..78, z = 11..23)
  const lCx = 94;
  const lCz = 17;
  // Stepped obsidian & brass lamp base (y = 51..56)
  for (let z = 13; z <= 21; z += 1) {
    for (let x = 90; x <= 98; x += 1) {
      const r = Math.hypot(x - lCx, z - lCz);
      if (r <= 4.3) pBox(g, x, 51, z, x, 53, z, OBSIDIAN, MAT_STONE);
      if (r <= 3.2) pBox(g, x, 54, z, x, 56, z, BRASS_AGED, MAT_METAL);
    }
  }
  // Turned copper-bound lamp stem (y = 57..61)
  pBox(g, lCx - 1, 57, lCz - 1, lCx + 1, 61, lCz + 1, COPPER_NAIL, MAT_METAL);
  // Lower lantern gallery plate (y = 61..62)
  pBox(g, lCx - 5, 61, lCz - 5, lCx + 5, 62, lCz + 5, BRASS_AGED, MAT_METAL);

  // Luminous warm core (`emissive_glow`) open on all 4 sides for bright front/back/side night glow
  pBox(g, lCx - 3, 63, lCz - 3, lCx + 3, 71, lCz + 3, EMISSIVE_GLOW_HEX, MAT_GLOW);

  // Four leaded-brass corner mullions framing the lantern glass (leaving all 4 faces brightly exposed)
  pBox(g, lCx - 4, 63, lCz - 4, lCx - 3, 72, lCz - 3, BRASS_BRIGHT, MAT_METAL);
  pBox(g, lCx + 3, 63, lCz - 4, lCx + 4, 72, lCz - 3, BRASS_BRIGHT, MAT_METAL);
  pBox(g, lCx - 4, 63, lCz + 3, lCx - 3, 72, lCz + 4, BRASS_BRIGHT, MAT_METAL);
  pBox(g, lCx + 3, 63, lCz + 3, lCx + 4, 72, lCz + 4, BRASS_BRIGHT, MAT_METAL);

  // Decorative sea-shell scalloped lantern crown & brass ventilator cap (y = 72..78)
  pBox(g, lCx - 5, 72, lCz - 5, lCx + 5, 73, lCz + 5, NACRE_TEAL, MAT_STONE);
  pBox(g, lCx - 4, 74, lCz - 4, lCx + 4, 75, lCz + 4, BRASS_BRIGHT, MAT_METAL);
  pBox(g, lCx - 2, 76, lCz - 2, lCx + 2, 76, lCz + 2, BRASS_AGED, MAT_METAL);
  pBox(g, lCx - 1, 77, lCz - 1, lCx + 1, 78, lCz + 1, BRASS_BRIGHT, MAT_METAL);

  return g;
}

function makeKineticChild(name, grid, worldPos, lodStep) {
  const meshed = grid.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.0,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });
  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: worldPos.x, y: worldPos.y, z: worldPos.z },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

function buildScaleBeamChild(lodStep) {
  // Oscillating brass balance beam + twin chains + shell-coin weighing pans (27 x 19 x 7 voxels)
  // localMinY = 0 (pan bottoms at gy = 0), mounted at worldPos (wx(56)=0, wy(57)=1.14, wz(23)=0)
  // Beam center sits at gy = 16 -> worldY = (57 + 16) * 0.02 = 1.46m (aligned inside fulcrum fork)
  const g = new VoxelCraftGrid(27, 19, 7, { voxelSizeMeters: VS });

  // Horizontal ornate balance beam (x = 2..24, y = 16..17, z = 3)
  pBox(g, 2, 16, 3, 24, 17, 3, BRASS_BRIGHT, MAT_METAL);
  // Central pivot hub & needle pointer
  pBox(g, 12, 15, 2, 14, 18, 4, BRASS_AGED, MAT_METAL);
  pBox(g, 13, 18, 3, 13, 18, 3, COPPER_NAIL, MAT_METAL);
  // End hooks (x = 2..3 and x = 23..24)
  pBox(g, 2, 14, 3, 3, 16, 3, BRASS_AGED, MAT_METAL);
  pBox(g, 23, 14, 3, 24, 16, 3, BRASS_AGED, MAT_METAL);

  // Twin vertical brass suspension rods/chains (left x = 3, right x = 23, y = 2..14)
  pBox(g, 3, 2, 3, 3, 14, 3, BRASS_AGED, MAT_METAL);
  pBox(g, 23, 2, 3, 23, 14, 3, BRASS_AGED, MAT_METAL);
  // Chain yoke struts into pan rims
  pBox(g, 1, 2, 3, 5, 3, 3, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 21, 2, 3, 25, 3, 3, BRASS_BRIGHT, MAT_METAL);

  // Left pan (x = 0..6, y = 0..2, z = 0..6) holding luminous pearls
  for (let z = 0; z <= 6; z += 1) {
    for (let x = 0; x <= 6; x += 1) {
      const r = Math.hypot(x - 3, z - 3);
      if (r <= 3.1) pSet(g, x, 0, z, BRASS_AGED, MAT_METAL);
      if (r <= 3.2 && r >= 2.0) pSet(g, x, 1, z, BRASS_BRIGHT, MAT_METAL);
    }
  }
  pBox(g, 2, 1, 2, 4, 2, 4, PEARL_WHITE, MAT_STONE);

  // Right pan (x = 20..26, y = 0..2, z = 0..6) holding brass shell-coins
  for (let z = 0; z <= 6; z += 1) {
    for (let x = 20; x <= 26; x += 1) {
      const r = Math.hypot(x - 23, z - 3);
      if (r <= 3.1) pSet(g, x, 0, z, BRASS_AGED, MAT_METAL);
      if (r <= 3.2 && r >= 2.0) pSet(g, x, 1, z, BRASS_BRIGHT, MAT_METAL);
    }
  }
  pBox(g, 22, 1, 2, 24, 2, 4, COPPER_NAIL, MAT_METAL);
  pSet(g, 23, 3, 3, NACRE_TEAL, MAT_STONE);

  return makeKineticChild(
    'barter_scale_beam',
    g,
    { x: wx(56), y: wy(57), z: wz(23) },
    lodStep
  );
}


function countMeshEvidence(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  const seen = new Set();
  function walk(n) {
    if (!n || typeof n !== 'object' || seen.has(n)) return;
    seen.add(n);
    if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
      vertexCount += n.stats.vertexCount;
      drawCalls += n.stats.drawCalls;
    } else if (Array.isArray(n.buffers)) {
      for (const b of n.buffers) {
        if (!b || typeof b !== 'object') continue;
        const vc = typeof b.vertexCount === 'number' && b.vertexCount > 0
          ? b.vertexCount
          : (b.positions?.length ? Math.floor(b.positions.length / 3)
            : (b.position?.length ? Math.floor(b.position.length / 3)
              : (b.geometry?.attributes?.position?.count || 0)));
        if (vc > 0) {
          vertexCount += vc;
          drawCalls += 1;
        }
      }
    }
    const pos = n.geometry?.attributes?.position;
    if (pos) {
      const cnt = typeof pos.count === 'number' && pos.count > 0
        ? pos.count
        : (pos.array?.length ? Math.floor(pos.array.length / (pos.itemSize || 3)) : 0);
      if (cnt > 0) {
        vertexCount += cnt;
        drawCalls += 1;
      }
    }
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  }
  walk(node);
  return { vertexCount, drawCalls };
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildCounterGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildScaleBeamChild(lodStep),
  ];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p5_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...countMeshEvidence(object3D) },
    spec,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
