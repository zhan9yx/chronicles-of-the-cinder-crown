/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p5f_summer_juggling_stage.js
 * Phase 5 Standalone Pure Hard-Voxel Cultural Festival Stage Module:
 * `c8_fest_summer_juggling_stage` - Midsummer Night Market Juggling Stage (街头杂耍台).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid painted timber stage,
 * red-and-gold striped carnival canopy, scalloped solid valances, gathered side curtains,
 * three-tier balance podium with unicycle, overflowing juggling prop trunk, brass tip basin,
 * spinning star-and-moon target wheel with knives and juggling pins, twin blazing corner
 * torches, and front/back midsummer string lanterns):
 *  - Grounded red-and-gold striped stage deck (`groundOffsetY = 0`, `bufMinY = 0`) with front
 *    entry steps and a harlequin inlaid center floor.
 *  - Arched barrel-vault carnival canopy with gilded ridge finials, scalloped valances, and
 *    a midnight-indigo starry backdrop supporting a rotating target wheel (`juggling_target_wheel`,
 *    `mode: 'rotate'`, `axis: [0, 0, 1]`, zero double-offset) studded with knives and clubs.
 *  - Twin front corner iron torches plus front and rear eave festive string lanterns
 *    (`emissive_glow`) illuminating all night-view angles.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_summer_juggling_stage';

const VS = 0.022;
const NX = 104;
const NY = 112;
const NZ = 72;
// Symmetric stage deck x: 6..97 -> (6+97+1)/2 = 52.0, z: 6..65 -> (6+65+1)/2 = 36.0
const MID_X = 52.0;
const MID_Z = 36.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const OAK_WARM = paint('timber', 0x7d5333);
const OAK_DARK = paint('timber', 0x4f321d);
const FEST_RED = paint('silk', 0xb8242e);
const FEST_RED_DARK = paint('silk', 0x7d1720);
const FEST_GOLD = paint('glaze', 0xe0a938);
const FEST_CREAM = paint('plaster', 0xf2e8cf);
const INDIGO_NIGHT = paint('glaze', 0x1d2b54);
const BRASS_BRIGHT = paint('metal', 0xdeb049);
const BRASS_AGED = paint('metal', 0x99732b);
const IRON_DARK = paint('metal', 0x282d36);
const IRON_STEEL = paint('metal', 0x9aa4b2);
const BALL_COBALT = paint('glaze', 0x265eb3);
const BALL_EMERALD = paint('glaze', 0x248c58);
const BALL_PLUM = paint('glaze', 0x82348c);

const EMISSIVE_WARM_HEX = 0xffe27a;
const EMISSIVE_TORCH_HEX = 0xff922e;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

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

const TARGET_VS = 0.02;
const UPSCALE = VS / TARGET_VS; // 1.1x

export const spec = Object.freeze({
  id: entryId,
  name: '街头杂耍台',
  nameEn: 'Midsummer Night Market Juggling Stage',
  lore: '仲夏夜市红金条纹圆拱彩棚街头杂耍表演木台。台前陈列三层平衡独轮车、装满彩球与杂耍棒的道具箱及铜赏盆，后景星月彩绘转盘插满飞刀与彩棒，双角熊熊火炬与顶檐仲夏暖光彩灯把夏夜点缀得欢腾璀璨。',
  category: 'furnishing',
  domain: 'cultures',
  packId: 'pack_c8_seasonal_festivals_and_fairs',
  voxelSizeMeters: TARGET_VS,
  groundOffsetY: 0,
  signals: Object.freeze(['station', 'light']),
  tags: Object.freeze([
    'culture',
    'festival',
    'summer_night',
    'street_stage',
    'juggling_stage',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'juggling_target_wheel',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.85,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'decor',
  storageProfile: Object.freeze({ kind: 'juggling_prop_trunk', slots: 6 }),
  footprintMeters: Object.freeze({ width: 2.04, depth: 1.32, height: 2.44 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stage_front',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }) }),
    }),
    Object.freeze({
      id: 'sock_target_wheel',
      role: 'control',
      part: 'juggling_target_wheel',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.90 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.04, z: -0.46 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
    Object.freeze({
      id: 'sock_prop_trunk',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0.50, z: 0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.60, y: 0, z: 1.04 }) }),
    }),
    Object.freeze({
      id: 'sock_festival_torches',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.78, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.78, y: 1.06, z: 0.50 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.88, y: 0, z: 1.06 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_juggling_stage',
      kind: 'station',
      domain: 'performance',
      socket: 'sock_stage_front',
      at: Object.freeze([0, 0.34, 0.56]),
    }),
    Object.freeze({
      id: 'control_target_wheel',
      kind: 'control',
      socket: 'sock_target_wheel',
      node: 'juggling_target_wheel',
      at: Object.freeze([0, 1.04, -0.46]),
    }),
    Object.freeze({
      id: 'storage_prop_trunk',
      kind: 'storage',
      socket: 'sock_prop_trunk',
      at: Object.freeze([0.52, 0.50, 0.18]),
      accepts: Object.freeze(['props', 'balls', 'clubs', 'coins']),
      slots: 6,
    }),
    Object.freeze({
      id: 'light_festival_torches',
      kind: 'light',
      socket: 'sock_festival_torches',
      at: Object.freeze([-0.78, 1.06, 0.50]),
    }),
  ]),
});

function buildStageGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded Red-and-Gold Striped Timber Performance Stage (x: 6..97, z: 6..65, y: 0..13)
  // Base timber plinth skirt (z = 6..60) + front entry steps (z = 60..65)
  pBox(g, 6, 0, 6, 97, 2, 65, OAK_DARK, MAT_WOOD); // Full grounded base pad (exact symmetry!)
  pBox(g, 6, 3, 6, 97, 11, 60, (x, y, z) => {
    const isOuter = x <= 8 || x >= 95 || z <= 8 || z >= 58;
    if (!isOuter) return OAK_DARK;
    const stripe = Math.floor((x + z) / 5) % 2 === 0;
    return stripe ? FEST_RED : FEST_CREAM;
  }, MAT_WOOD);
  // Gold brass trim molding along stage rim (y = 11..12)
  pBox(g, 6, 11, 6, 97, 11, 60, (x, y, z) => ((x <= 7 || x >= 96 || z <= 7 || z >= 59) ? BRASS_BRIGHT : OAK_DARK), MAT_METAL);
  // Front twin wooden entry steps (x = 39..64, z = 61..65, y = 3..8)
  pBox(g, 39, 3, 61, 64, 5, 65, OAK_WARM, MAT_WOOD);
  pBox(g, 41, 6, 61, 62, 8, 63, FEST_RED, MAT_WOOD);

  // Stage plank floor inlaid with red-and-gold diamond harlequin carpet (y = 12..13)
  pBox(g, 6, 12, 6, 97, 13, 60, (x, y, z) => {
    if (x >= 14 && x <= 89 && z >= 14 && z <= 56 && y === 13) {
      const border = x <= 15 || x >= 88 || z <= 15 || z >= 55;
      if (border) return FEST_GOLD;
      const diamond = ((Math.floor((x + z) / 7) + Math.floor((x - z) / 7)) % 2 === 0);
      return diamond ? FEST_RED : FEST_CREAM;
    }
    return (x % 6 === 0) ? OAK_DARK : OAK_WARM;
  }, MAT_WOOD);

  // 2. Four Carnival Barber-Pole Corner Stage Posts (y = 14..84)
  const posts = [
    [8, 12, 8, 12],
    [91, 95, 8, 12],
    [8, 12, 55, 59],
    [91, 95, 55, 59],
  ];
  for (const [x0, x1, z0, z1] of posts) {
    pBox(g, x0, 14, z0, x1, 84, z1, (x, y, z) => {
      if (y === 15 || y === 48 || y === 82) return BRASS_BRIGHT;
      return Math.floor((y + x + z) / 4) % 2 === 0 ? FEST_RED : FEST_CREAM;
    }, MAT_WOOD);
  }

  // 3. Midnight-Indigo Starry Rear Stage Backdrop & Target Wheel Axle (z = 9..11, y = 14..83)
  pBox(g, 13, 14, 9, 90, 83, 11, (x, y, z) => {
    if (z === 9) {
      // Rear exterior painted in red-and-cream carnival stripes for clean back view
      return Math.floor(x / 6) % 2 === 0 ? FEST_RED : FEST_CREAM;
    }
    // Front midnight-indigo starry sky with golden stars & border trim
    if (x <= 15 || x >= 88 || y <= 16 || y >= 81) return FEST_GOLD;
    const star = ((x * 11 + y * 17) % 53 === 0);
    return star ? FEST_GOLD : INDIGO_NIGHT;
  }, MAT_WOOD);
  // Central oak & iron target-wheel mounting boss projecting to z = 14 (cx = 52, cy = 48)
  pBox(g, 48, 44, 11, 56, 52, 13, OAK_DARK, MAT_WOOD);
  pBox(g, 50, 46, 12, 54, 50, 15, IRON_DARK, MAT_METAL);

  // Gathered Solid-Voxel Crimson Side Proscenium Curtains with Gold Tiebacks (x = 13..21 & 82..90, z = 54..58)
  for (let y = 14; y <= 82; y += 1) {
    const t = (y - 14) / 68.0;
    const pinch = Math.exp(-Math.pow((t - 0.45) * 4.5, 2));
    const width = Math.round(7.5 - pinch * 3.8);
    const isTie = y >= 43 && y <= 46;
    pBox(g, 12, y, 54, 12 + width, y, 57, isTie ? FEST_GOLD : ((y + 1) % 3 === 0 ? FEST_RED_DARK : FEST_RED), MAT_WOOD);
    pBox(g, 91 - width, y, 54, 91, y, 57, isTie ? FEST_GOLD : (y % 3 === 0 ? FEST_RED_DARK : FEST_RED), MAT_WOOD);
  }

  // 4. Arched Red-and-Gold Striped Barrel-Vault Canopy Roof & Scalloped Valances (y = 77..109)
  for (let x = 6; x <= 97; x += 1) {
    const nx = (x - 51.5) / 46.0;
    const archY = 84 + Math.round(Math.cos(nx * Math.PI * 0.5) * 19.5);
    const stripe = Math.floor((x - 6) / 6) % 2 === 0;
    const col = stripe ? FEST_RED : FEST_CREAM;
    // Solid 3-voxel thick arched canopy shell (z = 7..61)
    pBox(g, x, archY - 2, 7, x, archY, 61, col, MAT_WOOD);
    // Gold stripe trim along seam transitions
    if ((x - 6) % 6 === 0) {
      pBox(g, x, archY, 7, x, archY, 61, FEST_GOLD, MAT_METAL);
    }
    // Front & back scalloped carnival valances hanging below the arched eave
    const scallop = Math.round(2.5 * Math.abs(Math.sin(x * 0.45)));
    pBox(g, x, archY - 4 - scallop, 60, x, archY - 2, 61, stripe ? FEST_RED : FEST_GOLD, MAT_WOOD);
    pBox(g, x, archY - 4 - scallop, 7, x, archY - 2, 8, stripe ? FEST_RED : FEST_GOLD, MAT_WOOD);
  }
  // Side eaves & gilded ridge beam + 3 spire finials
  pBox(g, 6, 80, 7, 8, 84, 61, FEST_GOLD, MAT_METAL);
  pBox(g, 95, 80, 7, 97, 84, 61, FEST_GOLD, MAT_METAL);
  pBox(g, 50, 104, 7, 53, 106, 61, BRASS_BRIGHT, MAT_METAL);
  for (const fz of [10, 34, 58]) {
    pBox(g, 51, 107, fz - 1, 52, 110, fz + 1, BRASS_BRIGHT, MAT_METAL);
    pSet(g, 51, 111, fz, FEST_GOLD, MAT_METAL);
  }

  // 5. Stage Props (Pure Solid Micro-Voxels):
  // 5A. Three-Tier Balance Podium & Brass-Rimmed Unicycle (left-front: x = 20..34, z = 36..50, y = 14..55)
  pBox(g, 20, 14, 36, 34, 19, 50, (x, y) => (y === 19 ? FEST_GOLD : FEST_RED), MAT_WOOD); // Tier 1
  pBox(g, 22, 20, 38, 32, 25, 48, (x, y) => (y === 25 ? FEST_GOLD : INDIGO_NIGHT), MAT_WOOD); // Tier 2
  pBox(g, 24, 26, 40, 30, 30, 46, (x, y) => (y === 30 ? BRASS_BRIGHT : FEST_RED), MAT_WOOD); // Tier 3
  // Sculpted Unicycle balanced atop Tier 3 (wheel cx = 27, cy = 37, cz = 43, r = 6.2)
  for (let y = 31; y <= 43; y += 1) {
    for (let x = 21; x <= 33; x += 1) {
      const r = Math.hypot(x - 27, y - 37);
      if (r <= 6.2 && r >= 4.7) pBox(g, x, y, 42, x, y, 44, FEST_RED, MAT_METAL);
      else if (r <= 1.6) pBox(g, x, y, 41, x, y, 45, BRASS_BRIGHT, MAT_METAL);
      else if (r < 4.7 && (x === 27 || y === 37)) pSet(g, x, y, 43, IRON_STEEL, MAT_METAL);
    }
  }
  pBox(g, 26, 37, 42, 28, 51, 44, IRON_STEEL, MAT_METAL); // Vertical fork & seatpost
  pBox(g, 24, 51, 41, 30, 53, 45, FEST_RED_DARK, MAT_WOOD); // Crimson leather saddle

  // 5B. Open Brass-Banded Juggling Prop Chest with Colorful Balls & Clubs (right-front: x = 67..84, z = 36..51)
  pBox(g, 68, 14, 38, 83, 24, 50, OAK_WARM, MAT_WOOD);
  pBox(g, 68, 14, 38, 83, 15, 50, BRASS_AGED, MAT_METAL);
  pBox(g, 68, 23, 38, 83, 24, 50, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 68, 25, 37, 83, 33, 39, OAK_DARK, MAT_WOOD); // Open chest lid propped upright at back
  // Overflowing colorful juggling balls (solid 3x3x3 spheres)
  const balls = [
    [71, 25, 42, FEST_RED], [75, 25, 43, BALL_COBALT], [79, 25, 42, BALL_EMERALD],
    [73, 25, 47, FEST_GOLD], [77, 25, 47, BALL_PLUM], [75, 28, 45, FEST_RED],
  ];
  for (const [bx, by, bz, col] of balls) {
    pBox(g, bx - 1, by, bz - 1, bx + 1, by + 2, bz + 1, col, MAT_STONE);
  }
  // Leaning juggling clubs propped against trunk side
  pBox(g, 64, 14, 42, 66, 26, 44, BALL_COBALT, MAT_WOOD);
  pBox(g, 64, 23, 42, 66, 26, 44, FEST_GOLD, MAT_METAL);
  pBox(g, 65, 14, 46, 67, 25, 48, BALL_EMERALD, MAT_WOOD);

  // 5C. Center Front Hammered Brass Tip Basin filled with Gold Coins (x = 47..56, z = 52..57, y = 14..18)
  for (let z = 52; z <= 57; z += 1) {
    for (let x = 47; x <= 56; x += 1) {
      const r = Math.hypot((x - 51.5) * 0.85, (z - 54.5) * 1.15);
      if (r <= 4.0) pBox(g, x, 14, z, x, 16, z, BRASS_AGED, MAT_METAL);
      if (r <= 2.8) pSet(g, x, 17, z, BRASS_BRIGHT, MAT_METAL);
    }
  }

  // 6. Twin Front Corner Blazing Iron Torches + Front & Rear Eave Warm Midsummer String Lanterns
  for (const tx of [14, 89]) {
    pBox(g, tx - 2, 14, 57, tx + 2, 17, 61, IRON_DARK, MAT_METAL); // Torch base
    pBox(g, tx - 1, 18, 58, tx + 1, 42, 60, IRON_DARK, MAT_METAL); // Iron torch staff
    pBox(g, tx - 2, 42, 57, tx + 2, 46, 61, BRASS_AGED, MAT_METAL); // Flame brazier cup
    // Roaring 5x7x5 blazing torch flame (`emissive_glow`)
    pBox(g, tx - 2, 47, 57, tx + 2, 51, 61, EMISSIVE_TORCH_HEX, MAT_GLOW);
    pBox(g, tx - 1, 52, 58, tx + 1, 54, 60, EMISSIVE_WARM_HEX, MAT_GLOW);
  }

  // Front & rear eave warm midsummer festival string lights (3x3x3 `emissive_glow` bulbs)
  const frontLanternX = [20, 36, 52, 68, 84];
  for (const lx of frontLanternX) {
    const nx = (lx - 51.5) / 46.0;
    const ly = 80 + Math.round(Math.cos(nx * Math.PI * 0.5) * 19.5) - 5;
    pBox(g, lx, ly + 2, 60, lx, ly + 4, 60, IRON_DARK, MAT_METAL);
    pBox(g, lx - 1, ly - 1, 59, lx + 1, ly + 1, 61, EMISSIVE_WARM_HEX, MAT_GLOW);
  }
  const rearLanternX = [24, 52, 80];
  for (const lx of rearLanternX) {
    const nx = (lx - 51.5) / 46.0;
    const ly = 80 + Math.round(Math.cos(nx * Math.PI * 0.5) * 19.5) - 5;
    pBox(g, lx, ly + 2, 8, lx, ly + 4, 8, IRON_DARK, MAT_METAL);
    pBox(g, lx - 1, ly - 1, 7, lx + 1, ly + 1, 9, EMISSIVE_WARM_HEX, MAT_GLOW);
  }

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
    const mk = b.materialKey || b.name || MAT_WOOD;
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

function buildTargetWheelChild(lodStep) {
  // Rotating star-and-moon painted carnival target disc studded with knives & juggling pins
  // 33 x 33 x 8 voxels, localMinY = 0, centered at (wx(52)=0, wy(32)=0.704, wz(16)=-0.44)
  const g = new VoxelCraftGrid(33, 33, 8, { voxelSizeMeters: VS });
  const c = 16;

  // Concentric painted star-and-moon target disc (z = 0..2)
  for (let y = 0; y <= 32; y += 1) {
    for (let x = 0; x <= 32; x += 1) {
      const r = Math.hypot(x - c, y - c);
      if (r > 15.8) continue;
      const ang = Math.atan2(y - c, x - c);
      let col = INDIGO_NIGHT;
      if (r > 14.2) col = BRASS_BRIGHT;
      else if (r > 10.5) col = Math.sin(ang * 8) > 0 ? FEST_RED : FEST_CREAM;
      else if (r > 5.5) col = Math.sin(ang * 5) > 0.25 ? FEST_GOLD : INDIGO_NIGHT;
      else if (r > 2.2) col = FEST_RED;
      else col = FEST_GOLD;
      pBox(g, x, y, 0, x, y, 2, col, r > 14.2 ? MAT_METAL : MAT_WOOD);
    }
  }

  // Four steel throwing knives embedded cleanly around the wheel (z = 3..7)
  const knives = [
    [c - 9, c + 6], [c + 9, c + 6], [c - 8, c - 7], [c + 8, c - 7],
  ];
  for (const [kx, ky] of knives) {
    pBox(g, kx, ky, 3, kx, ky, 4, IRON_STEEL, MAT_METAL); // Blade tip
    pBox(g, kx - 1, ky, 5, kx + 1, ky, 5, BRASS_BRIGHT, MAT_METAL); // Crossguard
    pBox(g, kx, ky, 6, kx, ky, 7, FEST_RED, MAT_WOOD); // Crimson hilt
  }

  // Three colorful juggling pins mounted radially on the target face (z = 3..6)
  pBox(g, c - 1, c + 10, 3, c + 1, c + 12, 6, BALL_EMERALD, MAT_WOOD);
  pBox(g, c - 11, c - 1, 3, c - 9, c + 1, 6, BALL_COBALT, MAT_WOOD);
  pBox(g, c + 9, c - 1, 3, c + 11, c + 1, 6, BALL_PLUM, MAT_WOOD);

  return makeKineticChild(
    'juggling_target_wheel',
    upsampleGridTo020(g, UPSCALE, TARGET_VS),
    { x: wx(52), y: wy(32), z: wz(16) },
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

function upsampleGridTo020(src, scale, targetVS) {
  const nw = Math.round(src.dimX * scale);
  const nh = Math.round(src.dimY * scale);
  const nd = Math.round(src.dimZ * scale);
  const dst = new VoxelCraftGrid(nw, nh, nd, { voxelSizeMeters: targetVS });
  for (let z = 0; z < src.dimZ; z += 1) {
    const z0 = Math.floor(z * scale);
    const z1 = Math.min(nd - 1, Math.max(z0, Math.floor((z + 1) * scale) - 1));
    for (let y = 0; y < src.dimY; y += 1) {
      const y0 = Math.floor(y * scale);
      const y1 = Math.min(nh - 1, Math.max(y0, Math.floor((y + 1) * scale) - 1));
      for (let x = 0; x < src.dimX; x += 1) {
        const packed = src.get(x, y, z);
        if (packed === 0) continue;
        const matIdx = (packed >>> 24) & 0xff;
        const color = packed & 0x00ffffff;
        const rawMat = matIdx > 0 ? src.materialKeys[matIdx - 1] : undefined;
        const matKey = rawMat && rawMat !== src.materialKeys[0] ? rawMat : undefined;
        const x0 = Math.floor(x * scale);
        const x1 = Math.min(nw - 1, Math.max(x0, Math.floor((x + 1) * scale) - 1));
        for (let zz = z0; zz <= z1; zz += 1) {
          for (let yy = y0; yy <= y1; yy += 1) {
            for (let xx = x0; xx <= x1; xx += 1) {
              if (matKey) dst.set(xx, yy, zz, color, matKey);
              else dst.set(xx, yy, zz, color);
            }
          }
        }
      }
    }
  }
  return dst;
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = upsampleGridTo020(buildStageGrid(), UPSCALE, TARGET_VS);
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
    buildTargetWheelChild(lodStep),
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
    voxelSize: TARGET_VS,
    voxelSizeMeters: TARGET_VS,
    stats: { voxelSizeMeters: TARGET_VS * lodStep, ...countMeshEvidence(object3D) },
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
