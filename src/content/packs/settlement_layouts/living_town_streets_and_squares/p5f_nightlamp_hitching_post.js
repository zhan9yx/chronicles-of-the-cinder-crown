/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p5f_nightlamp_hitching_post.js
 * Phase 5 Standalone Pure Hard-Voxel Streetscape Furnishing Module:
 * `c8_str_nightlamp_hitching_post` - Gooseneck Streetlamp and Stone Hitching Post (夜灯拴马桩).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid old-town cobblestones,
 * dressed granite hitching pillars, cast-bronze horse-head finial, forged-iron tie rings and
 * scrollwork gooseneck lamp post, seasoned oak hitching rail, hollowed granite horse trough
 * filled with solid rippled azure-teal water, twine-bound hay sheaf, and swaying hexagonal
 * bronze street lantern):
 *  - Grounded cobblestone street pad (`groundOffsetY = 0`, `bufMinY = 0`) with rear granite
 *    curb stones, twin granite hitching pillars linked by a mortised oak rail, and a bronze
 *    horse-head finial with coiled hemp bridle rope.
 *  - Monolithic hollowed granite horse-watering trough filled with solid rippled clear blue-teal
 *    water voxels beside a tied golden hay bundle.
 *  - Tall forged-iron scrollwork gooseneck lamp column suspending a swaying hexagonal bronze
 *    glass night lantern (`hanging_street_lantern`, `mode: 'oscillate'`, `axis: [0, 0, 1]`,
 *    zero double-offset) with a generous 360-degree `emissive_glow` flame core.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_nightlamp_hitching_post';

const VS = 0.02;
const NX = 104;
const NY = 132;
const NZ = 58;
// Symmetric cobblestone pad x: 6..97 -> (6+97+1)/2 = 52.0, z: 6..51 -> (6+51+1)/2 = 29.0
const MID_X = 52.0;
const MID_Z = 29.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const COBBLE_DARK = paint('ashlar', 0x454b54);
const COBBLE_MID = paint('ashlar', 0x5c636e);
const COBBLE_LIGHT = paint('ashlar', 0x737b87);
const MORTAR = paint('plaster', 0x8e949c);
const GRANITE_MID = paint('ashlar', 0x7c828c);
const GRANITE_LIGHT = paint('ashlar', 0x99a0ab);
const GRANITE_DARK = paint('ashlar', 0x595f69);
const IRON_DARK = paint('metal', 0x262b33);
const IRON_EDGE = paint('metal', 0x434b57);
const BRONZE_DARK = paint('metal', 0x7a572c);
const BRASS_BRIGHT = paint('metal', 0xd9aa48);
const BRASS_AGED = paint('metal', 0x99732b);
const OAK_WARM = paint('timber', 0x7c5332);
const OAK_DARK = paint('timber', 0x4f331e);
const HEMP_ROPE = paint('silk', 0xc2a370);
const HEMP_DARK = paint('silk', 0x8f7143);
const TROUGH_DEEP = paint('glaze', 0x1e6e85);
const TROUGH_MID = paint('glaze', 0x2e94ad);
const TROUGH_RIPPLE = paint('glaze', 0x6ecad9);
const HAY_GOLD = paint('thatch', 0xd6a642);
const HAY_SHADOW = paint('thatch', 0xa67a29);

const EMISSIVE_GLOW_HEX = 0xffdf78;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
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

function drawIronPipe(g, p0, p1, radius, fn) {
  const dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const steps = Math.max(1, Math.ceil(dist * 2.5));
  const rc = Math.ceil(radius);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + (p1[0] - p0[0]) * t;
    const cy = p0[1] + (p1[1] - p0[1]) * t;
    const cz = p0[2] + (p1[2] - p0[2]) * t;
    for (let dy = -rc; dy <= rc; dy += 1) {
      for (let dz = -rc; dz <= rc; dz += 1) {
        for (let dx = -rc; dx <= rc; dx += 1) {
          if (Math.hypot(dx, dy, dz) <= radius) {
            pSet(g, cx + dx, cy + dy, cz + dz, fn, MAT_METAL);
          }
        }
      }
    }
  }
}

export const spec = Object.freeze({
  id: entryId,
  name: '夜灯拴马桩',
  nameEn: 'Gooseneck Streetlamp and Stone Hitching Post',
  lore: '老城鹅卵石街边的花岗岩方柱拴马石桩，顶雕铜马头、腰嵌粗铁系马环与橡木拴马横杠，旁置挖空花岗岩饮马石槽与金黄草垛；柱旁挺拔伸出锻铁卷草鹅颈灯臂，悬吊微微轻晃的六角铜框玻璃夜行路灯。',
  category: 'furnishing',
  domain: 'settlement_layouts',
  packId: 'pack_c8_living_town_streets_and_squares',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['light']),
  tags: Object.freeze([
    'town_street',
    'alley_corner',
    'streetlamp',
    'hitching_post',
    'lighting',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'hanging_street_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.2,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'lighting',
  footprintMeters: Object.freeze({ width: 1.84, depth: 0.92, height: 2.58 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_street_lantern',
      role: 'light',
      part: 'hanging_street_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.04, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.04, y: 2.22, z: -0.04 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.04, y: 0, z: 1.04 }) }),
    }),
    Object.freeze({
      id: 'sock_hitching_rail',
      role: 'control',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0.78, z: 0.12 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0, z: 1.00 }) }),
    }),
    Object.freeze({
      id: 'sock_horse_trough',
      role: 'resource',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.02, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.02, y: 0.46, z: -0.04 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.02, y: 0, z: 0.98 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'light_street_lantern',
      kind: 'light',
      socket: 'sock_street_lantern',
      node: 'hanging_street_lantern',
      at: Object.freeze([-0.04, 2.22, -0.04]),
    }),
    Object.freeze({
      id: 'control_hitching_ring',
      kind: 'control',
      socket: 'sock_hitching_rail',
      at: Object.freeze([-0.62, 0.78, 0.12]),
    }),
    Object.freeze({
      id: 'resource_trough_feed',
      kind: 'resource',
      socket: 'sock_horse_trough',
      at: Object.freeze([0.02, 0.46, -0.04]),
    }),
  ]),
});

function buildHitchingPostGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Old-Town Cobblestone Street Pad & Rear Curb (x: 6..97, z: 6..51, y: 0..3 -> symmetric)
  pBox(g, 6, 0, 6, 97, 2, 51, (x, y, z) => {
    const row = Math.floor(z / 5);
    const col = Math.floor((x + (row % 2) * 3) / 6);
    if (z % 5 === 0 || (x + (row % 2) * 3) % 6 === 0) return MORTAR;
    const h = (row * 7 + col * 11) % 3;
    return h === 0 ? COBBLE_DARK : (h === 1 ? COBBLE_MID : COBBLE_LIGHT);
  }, MAT_STONE);
  // Raised dressed granite street curb along rear edge (z = 6..10, y = 3..4)
  pBox(g, 6, 3, 6, 97, 4, 10, (x) => (x % 12 === 0 ? MORTAR : GRANITE_MID), MAT_STONE);

  // 2. Primary Left Granite Square Hitching Post (x = 16..27, z = 23..34, y = 3..55)
  pBox(g, 14, 3, 21, 29, 7, 36, GRANITE_DARK, MAT_STONE); // Stepped plinth
  pBox(g, 15, 8, 22, 28, 10, 35, GRANITE_MID, MAT_STONE);
  // Main dressed square granite shaft (y = 11..50)
  for (let y = 11; y <= 50; y += 1) {
    for (let z = 23; z <= 34; z += 1) {
      for (let x = 16; x <= 27; x += 1) {
        const corner = (x === 16 || x === 27) && (z === 23 || z === 34);
        if (corner && y >= 13 && y <= 48) continue; // Chamfered stone edges
        const col = ((x * 5 + y * 3 + z * 7) % 6 === 0) ? GRANITE_LIGHT : GRANITE_MID;
        pSet(g, x, y, z, col, MAT_STONE);
      }
    }
  }
  // Molded granite cap (y = 51..55)
  pBox(g, 15, 51, 22, 28, 53, 35, GRANITE_LIGHT, MAT_STONE);
  pBox(g, 16, 54, 23, 27, 55, 34, GRANITE_DARK, MAT_STONE);

  // Cast-Bronze Horse-Head Finial atop granite pillar (x = 18..25, z = 23..36, y = 56..68)
  pBox(g, 18, 56, 25, 25, 57, 32, BRONZE_DARK, MAT_METAL); // Pedestal collar
  // Arched equine neck (y = 58..64)
  pBox(g, 19, 58, 26, 24, 63, 30, BRONZE_DARK, MAT_METAL);
  pBox(g, 20, 62, 27, 23, 66, 31, BRASS_AGED, MAT_METAL);
  // Sculpted mane crest along rear (-Z)
  pBox(g, 21, 58, 24, 22, 66, 26, BRASS_BRIGHT, MAT_METAL);
  // Proud forward-facing horse head & snout (+Z to z = 36)
  pBox(g, 20, 62, 31, 23, 66, 34, BRASS_AGED, MAT_METAL);
  pBox(g, 20, 61, 34, 23, 64, 36, BRONZE_DARK, MAT_METAL);
  // Pointed bronze ears (y = 67..68)
  pBox(g, 19, 67, 27, 20, 68, 28, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 23, 67, 27, 24, 68, 28, BRASS_BRIGHT, MAT_METAL);
  // Bronze mouth bridle ring
  pBox(g, 21, 59, 34, 22, 61, 36, BRASS_BRIGHT, MAT_METAL);
  g.clear(21, 60, 35); g.clear(22, 60, 35);

  // Heavy Forged-Iron Waist Collar, Tie Rings & Coiled Hemp Bridle Rope (y = 35..41)
  pBox(g, 15, 37, 22, 28, 40, 35, IRON_DARK, MAT_METAL);
  // Front iron hitching ring (z = 35..37, y = 31..37)
  pBox(g, 19, 31, 35, 24, 37, 36, IRON_EDGE, MAT_METAL);
  pBox(g, 20, 32, 35, 23, 35, 36, 0, MAT_METAL); // Clear ring interior cleanly below
  for (let ry = 32; ry <= 35; ry += 1) {
    for (let rx = 20; rx <= 23; rx += 1) {
      g.clear(rx, ry, 35);
      g.clear(rx, ry, 36);
    }
  }
  // Coiled hemp bridle rope tied to front ring & draped down onto granite plinth
  pBox(g, 20, 31, 35, 23, 33, 37, HEMP_ROPE, MAT_WOOD);
  pBox(g, 21, 8, 35, 23, 31, 36, (x, y) => (y % 3 === 0 ? HEMP_DARK : HEMP_ROPE), MAT_WOOD);
  pBox(g, 18, 8, 35, 25, 11, 38, HEMP_ROPE, MAT_WOOD); // Rope coil resting on plinth ledge

  // 3. Secondary Right Granite Post & Horizontal Oak Hitching Rail (x = 28..86)
  pBox(g, 76, 3, 23, 87, 6, 34, GRANITE_DARK, MAT_STONE);
  pBox(g, 77, 7, 24, 86, 46, 33, GRANITE_MID, MAT_STONE);
  pBox(g, 76, 47, 23, 87, 49, 34, GRANITE_LIGHT, MAT_STONE);
  // Brass acorn finial on right post (y = 50..54)
  pBox(g, 80, 50, 27, 83, 52, 30, BRASS_AGED, MAT_METAL);
  pBox(g, 81, 53, 28, 82, 54, 29, BRASS_BRIGHT, MAT_METAL);
  // Seasoned oak horizontal hitching bar spanning between the two granite posts (x = 28..76, y = 37..40)
  pBox(g, 28, 37, 27, 76, 40, 30, (x, y) => (y === 40 ? OAK_WARM : OAK_DARK), MAT_WOOD);
  pBox(g, 28, 36, 26, 31, 41, 31, IRON_DARK, MAT_METAL); // Left iron collar
  pBox(g, 73, 36, 26, 76, 41, 31, IRON_DARK, MAT_METAL); // Right iron collar

  // 4. Hollowed Monolithic Granite Horse-Watering Trough (x = 34..71, z = 16..37, y = 3..25)
  // Twin carved stone cradle feet (y = 3..8)
  pBox(g, 36, 3, 18, 43, 8, 35, GRANITE_DARK, MAT_STONE);
  pBox(g, 62, 3, 18, 69, 8, 35, GRANITE_DARK, MAT_STONE);
  // Hollowed granite trough basin (y = 9..25)
  pBox(g, 34, 9, 16, 71, 25, 37, (x, y, z) => {
    const rim = y >= 24;
    return rim ? GRANITE_LIGHT : ((x + y + z) % 7 === 0 ? GRANITE_DARK : GRANITE_MID);
  }, MAT_STONE);
  // Carve hollow interior cavity cleanly using g.clear() (x = 37..68, z = 19..34, y = 13..25)
  for (let y = 13; y <= 25; y += 1) {
    for (let z = 19; z <= 34; z += 1) {
      for (let x = 37; x <= 68; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
  // Solid micro-voxel rippled clear azure-teal water inside trough (y = 13..22, zero fluid channel)
  for (let y = 13; y <= 22; y += 1) {
    for (let z = 19; z <= 34; z += 1) {
      for (let x = 37; x <= 68; x += 1) {
        if (y < 22) {
          pSet(g, x, y, z, TROUGH_DEEP, MAT_STONE);
        } else {
          const r = Math.hypot((x - 52) * 0.7, z - 26.5);
          const wave = Math.sin(r * 0.9);
          pSet(g, x, y, z, wave > 0.35 ? TROUGH_RIPPLE : (wave > -0.35 ? TROUGH_MID : TROUGH_DEEP), MAT_STONE);
        }
      }
    }
  }

  // Twine-bound Golden Hay Sheaf resting on cobblestones beside right post (x = 79..94, z = 36..49, y = 3..17)
  for (let y = 3; y <= 17; y += 1) {
    const t = (y - 3) / 14.0;
    const r = 6.5 - Math.sin(t * Math.PI) * 1.4;
    for (let z = 36; z <= 49; z += 1) {
      for (let x = 79; x <= 94; x += 1) {
        const d = Math.hypot(x - 86.5, z - 42.5);
        if (d <= r) {
          const isTie = y >= 9 && y <= 11 && d >= r - 1.1;
          pSet(g, x, y, z, isTie ? HEMP_ROPE : ((x + y * 3 + z) % 3 === 0 ? HAY_SHADOW : HAY_GOLD), MAT_WOOD);
        }
      }
    }
  }

  // 5. Tall Forged-Iron Scrollwork Gooseneck Streetlamp Column (x = 18..53, z = 14..28, y = 3..128)
  // Heavy fluted cast-iron base pedestal anchored behind the left granite post (x = 17..26, z = 13..22, y = 3..18)
  pBox(g, 17, 3, 13, 26, 8, 22, IRON_DARK, MAT_METAL);
  pBox(g, 18, 9, 14, 25, 16, 21, IRON_EDGE, MAT_METAL);
  // Main vertical forged-iron lamp post (x = 20..23, z = 16..19, y = 17..109)
  pBox(g, 20, 17, 16, 23, 109, 19, IRON_DARK, MAT_METAL);
  // Decorative cast-iron & brass ring collars along post
  pBox(g, 19, 44, 15, 24, 46, 20, BRASS_AGED, MAT_METAL);
  pBox(g, 19, 82, 15, 24, 84, 20, BRASS_AGED, MAT_METAL);
  pBox(g, 19, 104, 15, 24, 107, 20, IRON_EDGE, MAT_METAL);
  // Rear low brass sconce accent on lamp post waist (y = 50..54, z = 13..16) for rear street depth
  pBox(g, 20, 50, 13, 23, 54, 15, EMISSIVE_GLOW_HEX, MAT_GLOW);
  pBox(g, 20, 55, 13, 23, 56, 16, IRON_EDGE, MAT_METAL);
  pBox(g, 20, 49, 13, 23, 49, 16, BRASS_AGED, MAT_METAL);

  // Sweeping Wrought-Iron Gooseneck Arch curving smoothly to lantern hook at (50, 122, 27)
  const neckPts = [
    [21.5, 108, 17.5],
    [24.0, 118, 19.5],
    [30.5, 125.5, 22.5],
    [39.0, 128.0, 25.0],
    [46.5, 126.0, 26.5],
    [50.0, 122.0, 27.0],
  ];
  for (let i = 0; i < neckPts.length - 1; i += 1) {
    drawIronPipe(g, neckPts[i], neckPts[i + 1], 1.6, IRON_DARK);
  }
  // Ornate Wrought-Iron Scrollwork Gusset Brace beneath gooseneck (solid 6-connected iron curl)
  drawIronPipe(g, [22.0, 96, 18.0], [32.0, 106, 21.5], 1.2, IRON_EDGE);
  drawIronPipe(g, [32.0, 106, 21.5], [38.0, 118, 24.5], 1.2, IRON_EDGE);
  drawIronPipe(g, [38.0, 118, 24.5], [39.0, 127, 25.0], 1.2, IRON_EDGE);
  // Scroll curl accent boss
  pBox(g, 30, 104, 20, 34, 108, 23, BRASS_AGED, MAT_METAL);
  // Brass lantern suspension hook collar at tip (50, 121..123, 27)
  pBox(g, 49, 120, 26, 51, 123, 28, BRASS_BRIGHT, MAT_METAL);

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

function buildHangingLanternChild(lodStep) {
  // Swaying hexagonal bronze-framed glass night street lantern (15 x 23 x 15 voxels), localMinY = 0
  // Mounted at worldPos (wx(50)=-0.04, wy(99)=1.98, wz(27)=-0.04) -> top hook meets gooseneck at 2.42m
  const g = new VoxelCraftGrid(15, 23, 15, { voxelSizeMeters: VS });
  const c = 7;

  // Bottom turned bronze finial (gy = 0..2)
  pBox(g, c, 0, c, c, 1, c, BRASS_BRIGHT, MAT_METAL);
  pBox(g, c - 1, 2, c - 1, c + 1, 2, c + 1, BRONZE_DARK, MAT_METAL);

  // Hexagonal base dish (gy = 3..4)
  for (let z = 2; z <= 12; z += 1) {
    for (let x = 2; x <= 12; x += 1) {
      if (Math.hypot(x - c, z - c) <= 4.8) {
        pBox(g, x, 3, z, x, 4, z, BRONZE_DARK, MAT_METAL);
      }
    }
  }

  // Radiant warm-amber `emissive_glow` hexagonal flame glass core (gy = 5..14, radius 4.0 -> ~8x10x8!)
  for (let y = 5; y <= 14; y += 1) {
    const rGlow = 3.5 + ((y - 5) / 9.0) * 1.1;
    for (let z = 2; z <= 12; z += 1) {
      for (let x = 2; x <= 12; x += 1) {
        if (Math.hypot(x - c, z - c) <= rGlow) {
          pSet(g, x, y, z, EMISSIVE_GLOW_HEX, MAT_GLOW);
        }
      }
    }
  }

  // Six slim tapered bronze corner mullions framing the glowing glass on all sides
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3.0;
    for (let y = 4; y <= 15; y += 1) {
      const rFrame = 4.6 + ((y - 4) / 11.0) * 1.3;
      const fx = Math.round(c + Math.cos(a) * rFrame);
      const fz = Math.round(c + Math.sin(a) * rFrame);
      pSet(g, fx, y, fz, BRASS_AGED, MAT_METAL);
    }
  }

  // Stepped hexagonal bronze lantern roof & ventilator crown (gy = 15..20)
  for (let y = 15; y <= 20; y += 1) {
    const rRoof = Math.max(1.2, 6.4 - (y - 15) * 1.05);
    for (let z = 0; z <= 14; z += 1) {
      for (let x = 0; x <= 14; x += 1) {
        if (Math.hypot(x - c, z - c) <= rRoof) {
          pSet(g, x, y, z, y === 15 ? BRASS_BRIGHT : BRONZE_DARK, MAT_METAL);
        }
      }
    }
  }
  // Top brass suspension loop (gy = 21..22)
  pBox(g, c - 1, 21, c, c + 1, 22, c, BRASS_BRIGHT, MAT_METAL);

  return makeKineticChild(
    'hanging_street_lantern',
    g,
    { x: wx(50), y: wy(99), z: wz(27) },
    lodStep
  );
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildHitchingPostGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildHangingLanternChild(lodStep),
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

  const allNodes = [object3D, ...children];
  let vertexCount = 0;
  let drawCalls = 0;
  for (const node of allNodes) {
    if (node?.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
      vertexCount += node.stats.vertexCount;
      drawCalls += node.stats.drawCalls;
    } else {
      const bufs = node?.buffers ?? [];
      drawCalls += bufs.length;
      for (const buf of bufs) {
        if (buf?.positions?.length) vertexCount += Math.floor(buf.positions.length / 3);
      }
    }
  }

  return {
    id,
    entryId: id,
    craftTier: 'v3_mastercraft',
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    stats: {
      voxelSizeMeters: VS * lodStep,
      vertexCount,
      drawCalls,
    },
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
