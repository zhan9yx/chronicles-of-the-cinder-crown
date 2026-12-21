/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_bard_tip_coffer_stand.js
 * Phase 5 Standalone Pure Hard-Voxel Hub Social Exhibit Module:
 * `c9_exh_bard_tip_coffer_stand` - Bard's Velvet Tip Coffer Stand (诗人打赏箱).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid walnut cabinetry, cast
 * scrollwork brass tripod stand, sculpted burgundy velvet lining, gold and silver coin heap,
 * solid crimson roses, carved pear-shaped lute, wooden sheet-music stand with inked ballad
 * score, and romantic hanging bard glass lantern):
 *  - Grounded octagonal walnut-and-brass stage plinth (`groundOffsetY = 0`, `bufMinY = 0`)
 *    supporting a three-footed brass scrollwork tripod column and open carved walnut coffer.
 *  - Burgundy velvet interior brimming with gold and silver coins and three crimson roses,
 *    crowned by a hinged coffer lid (`bard_tip_coffer_lid`, `mode: 'actuator'`,
 *    `travel: 'rotate'`, `axis: [1, 0, 0]`, zero double-offset) inlaid with a golden treble clef.
 *  - Leaning pear-shaped lute on the left, wooden sheet-music stand with open ballad score on
 *    the right, and an overhead 4-sided warm glass lantern (`emissive_glow`) illuminating front,
 *    side, and rear night views.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_bard_tip_coffer_stand';

const VS = 0.015;
const NX = 92;
const NY = 104;
const NZ = 56;
// Symmetric plinth x: 6..85 -> (6+85+1)/2 = 46.0, z: 6..49 -> (6+49+1)/2 = 28.0
const MID_X = 46.0;
const MID_Z = 28.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const WALNUT_DARK = paint('timber', 0x3b2314);
const WALNUT_MID = paint('timber', 0x5e3b24);
const WALNUT_LIGHT = paint('timber', 0x855838);
const MAPLE_WARM = paint('timber', 0xb37c4d);
const SPRUCE_LIGHT = paint('timber', 0xdcc092);
const BRASS_BRIGHT = paint('metal', 0xe2b44c);
const BRASS_AGED = paint('metal', 0x9c742b);
const IRON_DARK = paint('metal', 0x2b2f38);
const VELVET_WINE = paint('silk', 0x7d1b2c);
const VELVET_DARK = paint('silk', 0x4d0e1a);
const COIN_GOLD = paint('metal', 0xf0c446);
const COIN_SILVER = paint('metal', 0xc9d2de);
const ROSE_CRIMSON = paint('glaze', 0xc92238);
const ROSE_DARK = paint('glaze', 0x871222);
const ROSE_STEM = paint('timber', 0x2f5e34);
const PARCHMENT = paint('plaster', 0xf2e8cf);
const PARCHMENT_DARK = paint('plaster', 0xd1c29f);
const STONE_DARK = paint('ashlar', 0x3d424d);

const EMISSIVE_GLOW_HEX = 0xffdf78;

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

function drawSeg(g, p0, p1, radius, fn, mat = MAT_METAL) {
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
            pSet(g, cx + dx, cy + dy, cz + dz, fn, mat);
          }
        }
      }
    }
  }
}

export const spec = Object.freeze({
  id: entryId,
  name: '诗人打赏箱',
  nameEn: 'Bards Velvet Tip Coffer Stand',
  lore: '三足黄铜卷草落地柱座托起敞开的酒红天鹅绒内衬胡桃木雕花打赏宝匣，箱内堆满金银币与观众抛赠的红玫瑰，匣盖内嵌高音谱号金纹；柱旁斜倚精雕梨形诗琴与摊开歌谱的木曲谱架，顶悬一盏浪漫暖光玻璃提灯。',
  category: 'furnishing',
  domain: 'furnishings',
  packId: 'pack_c9_hub_social_exhibits_and_life',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['storage', 'light']),
  tags: Object.freeze([
    'furnishings',
    'hub_social',
    'bard',
    'storage_chest',
    'tip_coffer',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'bard_tip_coffer_lid',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.75,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'storage_chest',
  storageProfile: Object.freeze({ kind: 'bard_tip_coffer', slots: 8 }),
  footprintMeters: Object.freeze({ width: 1.20, depth: 0.66, height: 1.48 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_coffer_front',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.74 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 0.04 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
    }),
    Object.freeze({
      id: 'sock_coffer_lid',
      role: 'control',
      part: 'bard_tip_coffer_lid',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.08, z: -0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }) }),
    }),
    Object.freeze({
      id: 'sock_sheet_music',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.70 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.88, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0.82 }) }),
    }),
    Object.freeze({
      id: 'sock_bard_lantern',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.44, y: 0, z: -0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.44, y: 1.26, z: -0.12 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.50, y: 0, z: -0.80 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_tip_coffer',
      kind: 'storage',
      socket: 'sock_coffer_front',
      at: Object.freeze([0, 0.88, 0.04]),
      accepts: Object.freeze(['coins', 'roses', 'gems', 'tokens']),
      slots: 8,
    }),
    Object.freeze({
      id: 'control_coffer_lid',
      kind: 'control',
      socket: 'sock_coffer_lid',
      node: 'bard_tip_coffer_lid',
      at: Object.freeze([0, 1.08, -0.18]),
    }),
    Object.freeze({
      id: 'text_ballad_score',
      kind: 'text',
      socket: 'sock_sheet_music',
      at: Object.freeze([0.42, 0.88, 0.0]),
    }),
    Object.freeze({
      id: 'light_bard_lantern',
      kind: 'light',
      socket: 'sock_bard_lantern',
      at: Object.freeze([0.44, 1.26, -0.12]),
    }),
  ]),
});

function buildCofferStandGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });
  const cX = 46;
  const cZ = 28;

  // 1. Grounded Chamfered Walnut & Stone Display Plinth (x: 6..85, z: 6..49, y: 0..2 -> symmetric)
  pBox(g, 6, 0, 6, 85, 1, 49, STONE_DARK, MAT_STONE);
  pBox(g, 8, 2, 8, 83, 2, 47, (x, y, z) => {
    const border = x <= 9 || x >= 82 || z <= 9 || z >= 46;
    return border ? BRASS_AGED : WALNUT_DARK;
  }, MAT_WOOD);

  // 2. Three-Footed Cast-Brass Scrollwork Tripod Pedestal (cx = 46, cz = 28, y = 3..46)
  // Three graceful curved scrollwork tripod legs radiating at 120 degrees
  for (let i = 0; i < 3; i += 1) {
    const a = (i * 2 * Math.PI) / 3.0 + Math.PI / 2.0;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const pFoot = [cX + dx * 13.5, 4, cZ + dz * 13.5];
    const pKnee = [cX + dx * 9.5, 11, cZ + dz * 9.5];
    const pHub = [cX + dx * 3.5, 18, cZ + dz * 3.5];
    drawSeg(g, pFoot, pKnee, 1.8, BRASS_AGED, MAT_METAL);
    drawSeg(g, pKnee, pHub, 1.8, BRASS_BRIGHT, MAT_METAL);
    // Lion-paw brass foot pad resting solidly on plinth (y = 3..5)
    pBox(g, Math.round(pFoot[0]) - 2, 3, Math.round(pFoot[2]) - 2, Math.round(pFoot[0]) + 2, 5, Math.round(pFoot[2]) + 2, BRASS_BRIGHT, MAT_METAL);
  }
  // Turned walnut & brass central baluster column (y = 14..45)
  for (let y = 14; y <= 45; y += 1) {
    const t = (y - 14) / 31.0;
    const r = 3.2 + Math.sin(t * Math.PI) * 1.4 + (y === 18 || y === 30 || y === 42 ? 1.2 : 0);
    const isRing = y === 18 || y === 30 || y === 42;
    for (let z = cZ - 6; z <= cZ + 6; z += 1) {
      for (let x = cX - 6; x <= cX + 6; x += 1) {
        if (Math.hypot(x - cX, z - cZ) <= r) {
          pSet(g, x, y, z, isRing ? BRASS_BRIGHT : WALNUT_MID, isRing ? MAT_METAL : MAT_WOOD);
        }
      }
    }
  }
  // Flared carved walnut & brass coffer cradle shelf (y = 45..47)
  pBox(g, 31, 45, 18, 61, 46, 38, WALNUT_DARK, MAT_WOOD);
  pBox(g, 29, 47, 16, 63, 47, 40, BRASS_AGED, MAT_METAL);

  // Rear subtle brass candle-cup accent behind coffer pedestal (z = 12..15, y = 45..52) for back-view warmth
  pBox(g, 44, 45, 13, 48, 47, 16, BRASS_AGED, MAT_METAL);
  pBox(g, 45, 48, 13, 47, 51, 15, EMISSIVE_GLOW_HEX, MAT_GLOW);

  // 3. Open Carved Walnut Tip Coffer with Burgundy Velvet Lining, Coins & Red Roses (x: 29..63, z: 16..40, y: 48..62)
  // Outer carved walnut walls
  pBox(g, 29, 48, 16, 63, 62, 40, (x, y, z) => {
    const corner = (x <= 31 || x >= 61) && (z <= 18 || z >= 38);
    if (corner) return BRASS_AGED;
    if (y === 48 || y === 62) return BRASS_BRIGHT;
    return (x + y + z) % 5 === 0 ? WALNUT_LIGHT : WALNUT_MID;
  }, MAT_WOOD);
  // Hollow coffer interior using g.clear() (x: 32..60, z: 19..37, y: 51..62)
  for (let y = 51; y <= 62; y += 1) {
    for (let z = 19; z <= 37; z += 1) {
      for (let x = 32; x <= 60; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
  // Front ornate brass keyhole escutcheon & filigree studs (z = 40..41)
  pBox(g, 44, 54, 40, 48, 60, 41, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 45, 56, 41, 47, 58, 41, IRON_DARK, MAT_METAL);
  // Rear brass hinge knuckles (y = 60..62, z = 15..17)
  pBox(g, 35, 60, 15, 39, 62, 17, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 53, 60, 15, 57, 62, 17, BRASS_BRIGHT, MAT_METAL);

  // Burgundy velvet interior lining (x: 32..60, z: 19..37, y: 51..61)
  pBox(g, 32, 51, 19, 60, 52, 37, VELVET_WINE, MAT_WOOD);
  pBox(g, 32, 53, 19, 60, 61, 19, VELVET_DARK, MAT_WOOD);
  pBox(g, 32, 53, 37, 60, 61, 37, VELVET_WINE, MAT_WOOD);
  pBox(g, 32, 53, 19, 32, 61, 37, VELVET_DARK, MAT_WOOD);
  pBox(g, 60, 53, 19, 60, 61, 37, VELVET_WINE, MAT_WOOD);

  // Mound of shimmering gold & silver coins heaped inside the velvet coffer (y = 53..61)
  for (let y = 53; y <= 61; y += 1) {
    const rMax = y <= 55 ? 12.5 : Math.max(2.0, 12.5 - (y - 55) * 1.6);
    for (let z = 20; z <= 36; z += 1) {
      for (let x = 33; x <= 59; x += 1) {
        const d = Math.hypot((x - cX) * 0.85, (z - cZ) * 1.25);
        if (d <= rMax) {
          const isSilver = (x * 7 + y * 13 + z * 5) % 4 === 0;
          pSet(g, x, y, z, isSilver ? COIN_SILVER : COIN_GOLD, MAT_METAL);
        }
      }
    }
  }

  // Three audience-tossed Crimson Roses resting atop the coin heap (pure solid micro-voxels)
  const roses = [
    [38, 59, 27, 44, 57, 25],
    [53, 59, 30, 48, 57, 33],
    [45, 61, 24, 49, 59, 22],
  ];
  for (const [rx, ry, rz, sx, sy, sz] of roses) {
    drawSeg(g, [rx, ry, rz], [sx, sy, sz], 0.9, ROSE_STEM, MAT_WOOD);
    pBox(g, rx - 1, ry, rz - 1, rx + 1, ry + 2, rz + 1, (x, y) => (y === ry + 2 ? ROSE_CRIMSON : ROSE_DARK), MAT_STONE);
    pSet(g, rx, ry + 3, rz, ROSE_CRIMSON, MAT_STONE);
  }

  // 4. Leaning Pear-Shaped Bard's Lute (left side: x = 11..28, z = 21..37, y = 3..64)
  // Ribbed pear-shaped lute soundbox leaning slightly toward the coffer stand
  for (let y = 3; y <= 34; y += 1) {
    const t = (y - 3) / 31.0;
    const tiltX = 18.0 + t * 4.5;
    const rx = 2.5 + Math.sin(Math.pow(t, 0.7) * Math.PI) * 6.8;
    const rz = 2.0 + Math.sin(Math.pow(t, 0.7) * Math.PI) * 4.8;
    for (let z = 22; z <= 36; z += 1) {
      for (let x = 10; x <= 29; x += 1) {
        const dx = (x - tiltX) / rx;
        const dz = (z - 29.0) / rz;
        if (Math.hypot(dx, dz) <= 1.0) {
          const isFront = z >= 31;
          if (isFront) {
            // Pale spruce soundboard with central circular carved rosette
            const rd = Math.hypot(x - tiltX, y - 20);
            const col = rd <= 3.0 && rd >= 1.5 ? BRASS_BRIGHT : (rd < 1.5 ? WALNUT_DARK : SPRUCE_LIGHT);
            pSet(g, x, y, z, col, rd <= 3.0 && rd >= 1.5 ? MAT_METAL : MAT_WOOD);
          } else {
            // Striped walnut & maple ribbed lute bowl back
            const rib = Math.floor((x - tiltX) * 0.8) % 2 === 0;
            pSet(g, x, y, z, rib ? WALNUT_MID : MAPLE_WARM, MAT_WOOD);
          }
        }
      }
    }
  }
  // Fretted lute neck rising from soundbox (y = 35..56) + angled pegbox (y = 57..62)
  for (let y = 35; y <= 56; y += 1) {
    const nx = Math.round(22.5 + ((y - 35) / 21.0) * 3.0);
    pBox(g, nx - 1, y, 28, nx + 1, y, 30, WALNUT_DARK, MAT_WOOD);
    if (y % 4 === 0) pBox(g, nx - 1, y, 30, nx + 1, y, 30, COIN_SILVER, MAT_METAL); // Silver frets
  }
  // Angled lute pegbox bending rearward (-Z) with brass tuning pegs
  pBox(g, 24, 57, 25, 27, 61, 29, WALNUT_MID, MAT_WOOD);
  pBox(g, 23, 58, 25, 28, 59, 26, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 23, 60, 26, 28, 60, 27, BRASS_BRIGHT, MAT_METAL);
  // Short timber support rest anchoring lute cleanly to plinth/pedestal
  pBox(g, 23, 35, 27, 29, 37, 30, WALNUT_DARK, MAT_WOOD);

  // 5. Right-Side Carved Sheet-Music Stand with Open Ballad Score & Overhead Bard Lantern
  const mX = 74;
  const mZ = 28;
  // Tripod music-stand base (y = 3..14) + turned shaft (y = 14..52)
  drawSeg(g, [mX - 7, 4, mZ + 6], [mX, 12, mZ], 1.3, WALNUT_DARK, MAT_WOOD);
  drawSeg(g, [mX + 7, 4, mZ + 6], [mX, 12, mZ], 1.3, WALNUT_DARK, MAT_WOOD);
  drawSeg(g, [mX, 4, mZ - 7], [mX, 12, mZ], 1.3, WALNUT_DARK, MAT_WOOD);
  pBox(g, mX - 1, 3, mZ - 8, mX + 1, 5, mZ - 6, BRASS_AGED, MAT_METAL);
  pBox(g, mX - 8, 3, mZ + 5, mX - 6, 5, mZ + 7, BRASS_AGED, MAT_METAL);
  pBox(g, mX + 6, 3, mZ + 5, mX + 8, 5, mZ + 7, BRASS_AGED, MAT_METAL);
  pBox(g, mX - 1, 12, mZ - 1, mX + 1, 53, mZ + 1, WALNUT_MID, MAT_WOOD);
  pBox(g, mX - 2, 28, mZ - 2, mX + 2, 30, mZ + 2, BRASS_BRIGHT, MAT_METAL);

  // Sloped carved music desk holding open ivory ballad score (x: 65..83, y: 52..67, z: 24..34)
  for (let i = 0; i <= 12; i += 1) {
    const sy = 53 + i;
    const sz = 32 - Math.round(i * 0.55);
    pBox(g, 66, sy, sz - 1, 82, sy, sz, WALNUT_DARK, MAT_WOOD);
    if (i >= 1 && i <= 11) {
      pBox(g, 67, sy, sz + 1, 73, sy, sz + 1, (i % 3 === 0 ? IRON_DARK : PARCHMENT), MAT_STONE);
      pBox(g, 75, sy, sz + 1, 81, sy, sz + 1, (i % 3 === 0 ? IRON_DARK : PARCHMENT), MAT_STONE);
      pSet(g, 74, sy, sz + 1, PARCHMENT_DARK, MAT_STONE); // Center crease
    }
  }
  pBox(g, 66, 52, 32, 82, 53, 34, BRASS_BRIGHT, MAT_METAL); // Bottom brass music lip

  // Curved Brass Lantern Crozier rising from music stand rear (x = 74, z = 22..27, y = 52..98)
  pBox(g, mX - 1, 52, 25, mX + 1, 93, 27, BRASS_AGED, MAT_METAL);
  drawSeg(g, [mX, 92, 26], [mX, 97, 23], 1.2, BRASS_BRIGHT, MAT_METAL);
  drawSeg(g, [mX, 97, 23], [mX, 95, 19], 1.2, BRASS_BRIGHT, MAT_METAL);
  drawSeg(g, [mX, 95, 19], [mX, 91, 19], 1.1, BRASS_BRIGHT, MAT_METAL);

  // Suspended 4-Sided Romantic Bard Glass Lantern (x: 70..78, y: 76..91, z: 15..23)
  pBox(g, 70, 88, 15, 78, 90, 23, BRASS_AGED, MAT_METAL); // Lantern cap
  pBox(g, 72, 91, 17, 76, 92, 21, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 70, 76, 15, 78, 78, 23, BRASS_AGED, MAT_METAL); // Lantern base
  // Bright 5x9x5 warm-gold `emissive_glow` flame glass core exposed cleanly on all 4 sides
  pBox(g, 72, 79, 17, 76, 87, 21, EMISSIVE_GLOW_HEX, MAT_GLOW);
  // Four corner brass mullions
  pBox(g, 70, 79, 15, 71, 87, 16, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 77, 79, 15, 78, 87, 16, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 70, 79, 22, 71, 87, 23, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 77, 79, 22, 78, 87, 23, BRASS_BRIGHT, MAT_METAL);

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

function buildCofferLidChild(lodStep) {
  // Open hinged walnut coffer lid with burgundy velvet interior & gilded treble-clef motif
  // 35 x 22 x 9 voxels, localMinY = 0, mounted at rear hinge (wx(46)=0, wy(62)=0.93, wz(16)=-0.18)
  const g = new VoxelCraftGrid(35, 22, 9, { voxelSizeMeters: VS });

  // Domed walnut shell leaning slightly open (~75 deg)
  for (let y = 0; y <= 21; y += 1) {
    const tz = Math.round(3.0 - (y / 21.0) * 2.5);
    const dome = Math.round(Math.sin((y / 21.0) * Math.PI) * 2.0);
    // Exterior walnut back & brass strap bands
    pBox(g, 0, y, tz, 34, y, tz + 2 + dome, (x) => {
      if (x <= 1 || x >= 33 || x === 7 || x === 27 || y === 0 || y === 21) return BRASS_AGED;
      return WALNUT_MID;
    }, MAT_WOOD);
    // Interior burgundy velvet lining (+Z face)
    if (y >= 2 && y <= 19) {
      pBox(g, 2, y, tz + 3 + dome, 32, y, tz + 3 + dome, VELVET_WINE, MAT_WOOD);
    }
  }
  // Brass front locking clasp lip at top of open lid (y = 19..21)
  pBox(g, 15, 19, 3, 19, 21, 5, BRASS_BRIGHT, MAT_METAL);

  // Golden Treble-Clef emblem inlaid cleanly onto the open velvet inner face (x: 13..21, y: 4..18)
  const clefPts = [
    [17, 4], [16, 4], [15, 5], [16, 6], [17, 6], [17, 7], [17, 8], [17, 9],
    [17, 10], [17, 11], [17, 12], [17, 13], [17, 14], [17, 15], [17, 16], [17, 17],
    [18, 17], [19, 16], [19, 15], [18, 14], // Top treble loop
    [16, 12], [15, 11], [14, 10], [14, 9], [15, 8], [16, 7], [18, 7], [19, 8], [20, 9], [19, 10], [18, 11], [16, 10], // Lower spiral
  ];
  for (const [cx, cy] of clefPts) {
    const tz = Math.round(3.0 - (cy / 21.0) * 2.5);
    const dome = Math.round(Math.sin((cy / 21.0) * Math.PI) * 2.0);
    pSet(g, cx, cy, tz + 3 + dome, COIN_GOLD, MAT_METAL);
    pSet(g, cx, cy, tz + 4 + dome, BRASS_BRIGHT, MAT_METAL);
  }

  return makeKineticChild(
    'bard_tip_coffer_lid',
    g,
    { x: wx(46), y: wy(62), z: wz(16) },
    lodStep
  );
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildCofferStandGrid();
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
    buildCofferLidChild(lodStep),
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

  const meshStats = computeMeshStats(object3D);

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    craftTier: 'v3_mastercraft',
    bounds: meshed.bounds,
    stats: { voxelSizeMeters: VS * lodStep, vertexCount: meshStats.vertexCount, drawCalls: meshStats.drawCalls },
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

function computeMeshStats(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  if (!node) return { vertexCount, drawCalls };
  if (node.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
    vertexCount += node.stats.vertexCount;
    drawCalls += node.stats.drawCalls;
  } else if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const pos = buf?.positions || buf?.geometry?.attributes?.position?.array;
      const vc = pos ? Math.floor(pos.length / 3) : 0;
      if (vc > 0) {
        vertexCount += vc;
        drawCalls += 1;
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const cs = computeMeshStats(child);
      vertexCount += cs.vertexCount;
      drawCalls += cs.drawCalls;
    }
  }
  return { vertexCount, drawCalls };
}
