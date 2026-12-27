/**
 * @file src/content/packs/props_wilds/monster_camp_props/campPropsB.js
 * Props 5-8 of `pack_monster_camp_props`:
 *   5. mprop_shaman_totem_brazier_rack
 *   6. mprop_raider_loot_cage_and_crates
 *   7. mprop_troll_frozen_bone_pile_hearth
 *   8. mprop_drow_violet_signal_beacon
 *
 * Zero Three.js imports, zero matte_voxel, 6-connected `strand()` ropes/chains/webs,
 * strictly grounded at y = 0 with zero dropped voxels.
 */

import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  drawBarrel,
  drawBasaltColumn,
  drawBeam,
  drawBoneCurve,
  drawCap,
  drawGroundPad,
  drawRockMound,
  hash2,
  hash3,
  makeLairGrid,
  makePalettes,
  mixHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';
import {
  drawCampSkull,
  drawConnectedLashing,
  drawConnectedRing,
  drawEmberFire,
  finishCampProp,
} from './campPropsA.js';

/**
 * Horizontal cylindrical staved wine cask (axis along X) cradled on notched oak chocks.
 */
function drawHorizontalCask(g, cx, cy, cz, halfLen, maxR, woodFn, ironFn, crestFn) {
  for (let dx = -halfLen; dx <= halfLen; dx += 1) {
    const t = Math.abs(dx) / Math.max(1, halfLen);
    const bulge = Math.cos(t * Math.PI * 0.48);
    const r = maxR * (0.80 + bulge * 0.22);
    const isHoop = Math.abs(dx) === halfLen - 2 || Math.abs(dx) === Math.round(halfLen * 0.45);
    const isHead = Math.abs(dx) === halfLen;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        const d = Math.hypot(dy, dz);
        if (d > r + 0.1) continue;
        const px = cx + dx;
        const py = cy + dy;
        const pz = cz + dz;
        const isRim = d >= r - 0.9;
        if (isHoop && isRim) {
          g.set(px, py, pz, ironFn(px, py, pz), 'iron');
        } else if (isHead && !isRim) {
          const isCrest = d < maxR * 0.36;
          g.set(px - Math.sign(dx), py, pz, isCrest ? crestFn(px, py, pz) : woodFn(px, py, pz), isCrest ? 'glaze' : 'endgrain');
        } else {
          g.set(px, py, pz, woodFn(px, py, pz), 'timber');
        }
      }
    }
  }
}

/**
 * Banded oak plunder crate with recessed plank panels, corner battens, iron straps & stencil.
 */
function drawPlunderCrate(g, x0, y0, z0, x1, y1, z1, plankFn, trimFn, ironFn, stencilFn) {
  g.box(x0, y0, z0, x1, y1, z1, plankFn, 'timber');
  // Recessed interior face panels (1 vox inset on all 4 vertical walls for deep relief)
  if (x1 - x0 >= 8 && y1 - y0 >= 8 && z1 - z0 >= 8) {
    // Corner battens stay proud; side middles carve 1 vox back then stamp diagonal brace
    g.clearBox(x0 + 2, y0 + 2, z0, x1 - 2, y1 - 2, z0);
    g.clearBox(x0 + 2, y0 + 2, z1, x1 - 2, y1 - 2, z1);
    g.clearBox(x0, y0 + 2, z0 + 2, x0, y1 - 2, z1 - 2);
    g.clearBox(x1, y0 + 2, z0 + 2, x1, y1 - 2, z1 - 2);
    g.box(x0 + 2, y0 + 2, z0 + 1, x1 - 2, y1 - 2, z0 + 1, plankFn, 'timber');
    g.box(x0 + 2, y0 + 2, z1 - 1, x1 - 2, y1 - 2, z1 - 1, plankFn, 'timber');
    g.box(x0 + 1, y0 + 2, z0 + 2, x0 + 1, y1 - 2, z1 - 2, plankFn, 'timber');
    g.box(x1 - 1, y0 + 2, z0 + 2, x1 - 1, y1 - 2, z1 - 2, plankFn, 'timber');
    // Diagonal cross brace on front (+Z) & rear (-Z) recessed panels
    strand(g, [[x0 + 2, y0 + 2, z1], [x1 - 2, y1 - 2, z1]], trimFn, 0, 'timber');
    strand(g, [[x0 + 2, y0 + 2, z0], [x1 - 2, y1 - 2, z0]], trimFn, 0, 'timber');
  }
  // Iron corner strap plates & brass bolt glints
  for (const cx of [x0, x1]) {
    for (const cz of [z0, z1]) {
      g.box(cx, y0, cz, cx, y0 + 2, cz, ironFn, 'iron');
      g.box(cx, y1 - 2, cz, cx, y1, cz, ironFn, 'iron');
    }
  }
  // Small pale stencil mark on front plank face
  if (stencilFn && x1 - x0 >= 10 && y1 - y0 >= 10) {
    const mx = (x0 + x1) >> 1;
    const my = (y0 + y1) >> 1;
    g.box(mx - 2, my - 1, z1 - 1, mx + 2, my + 1, z1 - 1, stencilFn, 'plaster');
  }
}

/**
 * 5. `mprop_shaman_totem_brazier_rack` (~1.5m x 1.5m x 2.7m)
 * Twisted antler-and-skull shaman fetish totem pole rising from a mossy stone
 * cairn, hung with 6-connected bone charms & feathers, cantilevered spirit-ember
 * ritual brazier bowl, and propped glowing shaman fetish staff.
 */
export function buildShamanTotemBrazierRack(ctx = {}) {
  const id = 'mprop_shaman_totem_brazier_rack';
  const VS = 0.025;
  const g = makeLairGrid(66, 114, 66, VS, [
    'stone', 'soil', 'timber', 'endgrain', 'plaster', 'iron',
    'brass', 'thatch', 'feather', 'fur', 'emissive_rune', 'glaze',
  ]);
  const P = makePalettes();
  const tealPaint = paint('glaze', 0x26928b, { variance: 0.09 });
  const redPaint = paint('glaze', 0x9c2822, { variance: 0.09 });
  const featherTeal = paint('feather', 0x2e8c8e, { variance: 0.11 });
  const featherRed = paint('feather', 0xa62e26, { variance: 0.11 });
  const spiritFlame = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x3ef0dd : 0x9effef;
  const emberMixed = (x, y, z) => ((x + z) & 1) === 0 ? 0xff9228 : 0x3ef0dd;

  const cx = 31;
  const cz = 32;

  // Compact earth & ritual pebble apron (y = 0..1)
  drawGroundPad(g, cx, cz, 26, 26, 1, P.soilDark, 'soil', {
    edgeColorFn: P.stoneDark,
    edgeMatKey: 'stone',
    pebbleColorFn: P.stoneXY,
    seed: 71,
  });

  // Stacked irregular mossy stone cairn pedestal bracing totem root (y = 0..14)
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    drawRockMound(
      g,
      Math.round(cx + Math.cos(a) * 9.5),
      1,
      Math.round(cz + Math.sin(a) * 9.5),
      6.4,
      5.2 + (i % 2) * 2.1,
      6.2,
      i % 2 === 0 ? P.stoneXY : P.stoneDark,
      { topFn: P.moss, topMat: 'fur', topThreshold: 0.65, seed: 80 + i * 7 }
    );
  }
  drawRockMound(g, cx, 1, cz, 10.5, 9.5, 10.5, P.stoneDark, { seed: 99 });

  // Twisted gnarled oak totem trunk rising smoothly to y = 84 (~2.1m)
  const trunkPts = [
    [cx, 2, cz, 3.6],
    [cx - 2, 22, cz + 1, 3.2],
    [cx + 2, 42, cz - 1, 2.9],
    [cx - 1, 62, cz + 1, 2.7],
    [cx + 1, 82, cz, 2.4],
  ];
  for (let i = 0; i < trunkPts.length - 1; i += 1) {
    const a = trunkPts[i];
    const b = trunkPts[i + 1];
    drawBeam(g, [a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], i % 2 === 0 ? P.barkXY : P.barkZY, 'timber');
  }
  // Carved painted teal/crimson spirit bands wrapped around totem shaft
  for (const [by, colFn] of [[24, tealPaint], [38, redPaint], [56, tealPaint], [64, redPaint]]) {
    drawConnectedRing(g, cx, by, cz, 3.4, colFn, 'glaze', 0.55);
  }
  // Thick wolf/boar fur collar mantle draped beneath upper fetish skull
  for (let y = 57; y <= 63; y += 1) {
    const r = 4.2 + (63 - y) * 0.45;
    drawConnectedRing(g, cx - 1, y, cz + 1, r, y < 60 ? P.furDark : P.furGrey, 'fur', 0.85);
  }

  // Side lashed ritual cross-arm near upper neck (y = 66) supporting dangling bone charms
  drawBeam(g, [cx - 18, 66, cz], [cx + 19, 68, cz], 1.5, 1.4, P.barkDark, 'timber');
  drawCap(g, cx - 18, 66, cz, 1.3, P.endgrain, 'endgrain');
  drawCap(g, cx + 19, 68, cz, 1.3, P.endgrain, 'endgrain');
  drawConnectedLashing(g, cx, 67, cz, 3.8, 3, P.rope, 'thatch', 0.7);

  // Prominent carved horned beast skull fetish mask mounted facing +Z (y = 74)
  drawCampSkull(g, cx, 74, cz + 3, 1.55, P.bone, { warPaintHex: 0x26928b });
  // Crown brass diadem band behind skull
  drawConnectedLashing(g, cx + 1, 79, cz + 1, 3.1, 2, P.brass, 'brass', 0.45);

  // Broad branching curved stag/elk antlers soaring dramatically up to y = 107 (~2.68m!)
  for (const sx of [-1, 1]) {
    // Primary sweeping main antler beam
    drawBoneCurve(g, [
      [cx + sx * 3, 81, cz + 1, 1.8],
      [cx + sx * 10, 86, cz, 1.55],
      [cx + sx * 17, 94, cz - 1, 1.25],
      [cx + sx * 21, 104, cz - 2, 0.75],
    ], P.bone, P.tuskIvory, 'plaster');
    // Forward brow tine
    drawBoneCurve(g, [
      [cx + sx * 8, 84, cz + 1, 1.15],
      [cx + sx * 11, 88, cz + 7, 0.85],
      [cx + sx * 12, 95, cz + 9, 0.55],
    ], P.boneAged, P.tuskIvory, 'plaster');
    // Upper inner crown fork tine
    drawBoneCurve(g, [
      [cx + sx * 14, 91, cz - 1, 1.0],
      [cx + sx * 11, 99, cz + 1, 0.8],
      [cx + sx * 9, 106, cz + 2, 0.5],
    ], P.bone, P.tuskIvory, 'plaster');
    drawConnectedLashing(g, cx + sx * 4, 81, cz + 1, 2.1, 2, P.rope, 'thatch', 0.35);
  }
  // Small glowing teal spirit orb nestled inside antler crown apex
  drawBeam(g, [cx + 1, 82, cz], [cx + 1, 89, cz], 1.1, 0.9, P.iron, 'iron');
  g.ellipsoid(cx + 1, 91, cz, 2.4, 2.8, 2.4, spiritFlame, 'emissive_rune');

  // 6-connected dangling bone charms & painted feathers suspended from cross-arm & antlers
  const charms = [
    [cx - 15, 65, cz, 14, featherRed, true],
    [cx - 10, 65, cz, 10, featherTeal, false],
    [cx + 10, 66, cz, 11, featherRed, false],
    [cx + 16, 67, cz, 15, featherTeal, true],
    [cx - 17, 92, cz - 1, 12, featherTeal, false],
    [cx + 17, 92, cz - 1, 12, featherRed, false],
  ];
  for (const [hx, hy, hz, len, fCol, hasBone] of charms) {
    const botY = hy - len;
    strand(g, [[hx, hy, hz], [hx, botY, hz]], P.rope, 0, 'thatch');
    if (hasBone) {
      g.box(hx - 1, botY + 3, hz, hx + 1, botY + 5, hz, P.bone, 'plaster');
      g.set(hx, botY + 2, hz, P.boneAged(hx, botY + 2, hz), 'plaster');
    }
    // Organic tapered feather plume welded straight down from cord bottom
    for (let dy = 0; dy <= 7; dy += 1) {
      const y = botY - dy;
      g.set(hx, y, hz, dy === 0 ? P.bone(hx, y, hz) : fCol(hx, y, hz), dy === 0 ? 'plaster' : 'feather');
      if (dy >= 2 && dy <= 5) {
        const spread = dy === 3 || dy === 4 ? 1 : 0;
        if (spread) {
          g.set(hx - 1, y, hz, fCol(hx - 1, y, hz), 'feather');
          g.set(hx + 1, y, hz, fCol(hx + 1, y, hz), 'feather');
        }
      }
    }
  }

  // Cantilevered forged-iron ritual brazier arm projecting forward-right (+X, +Z)
  const brX = cx + 16;
  const brZ = cz + 15;
  const brY = 39;
  drawBeam(g, [cx + 2, brY - 2, cz], [brX, brY - 2, brZ], 1.5, 1.3, P.iron, 'iron');
  drawBeam(g, [cx + 1, 20, cz + 1], [brX - 2, brY - 2, brZ - 2], 1.2, 1.1, P.ironRust, 'iron');
  drawConnectedLashing(g, cx + 1, 20, cz + 1, 3.8, 2, P.iron, 'iron', 0.35);

  // Solid iron ritual ember brazier bowl + flared prongs + glowing spirit embers
  drawCap(g, brX, brY - 1, brZ, 4.6, P.iron, 'iron');
  drawCap(g, brX, brY, brZ, 6.2, P.ironRust, 'iron');
  drawConnectedRing(g, brX, brY + 2, brZ, 6.8, P.iron, 'iron', 0.7);
  drawConnectedRing(g, brX, brY + 4, brZ, 7.6, P.brass, 'brass', 0.55);
  for (let p = 0; p < 6; p += 1) {
    const a = (p / 6) * Math.PI * 2;
    drawBeam(
      g,
      [brX + Math.cos(a) * 5.8, brY, brZ + Math.sin(a) * 5.8],
      [brX + Math.cos(a) * 7.6, brY + 5, brZ + Math.sin(a) * 7.6],
      0.7,
      0.7,
      P.iron,
      'iron'
    );
  }
  drawEmberFire(g, brX, brY + 1, brZ, 5.2, 9, spiritFlame, emberMixed, 97);

  // Propped shaman fetish staff leaning from cairn base (y = 0) into side cradle on left (-X)
  drawBeam(g, [cx - 18, 0, cz + 13], [cx - 11, 56, cz + 2], 1.2, 1.0, P.barkDark, 'timber');
  drawBeam(g, [cx - 2, 52, cz], [cx - 11, 53, cz + 2], 1.1, 1.0, P.barkXY, 'timber');
  drawConnectedLashing(g, cx - 11, 53, cz + 2, 2.0, 2, P.rope, 'thatch', 0.35);
  // Bone crescent claw cradling glowing spirit-teal rune crystal atop staff
  drawBoneCurve(g, [
    [cx - 14, 59, cz + 1, 0.9],
    [cx - 11, 56, cz + 2, 1.1],
    [cx - 8, 59, cz + 3, 0.9],
    [cx - 7, 64, cz + 3, 0.65],
  ], P.bone, P.tuskIvory, 'plaster');
  drawBoneCurve(g, [
    [cx - 14, 59, cz + 1, 0.9],
    [cx - 15, 64, cz + 1, 0.65],
  ], P.bone, P.tuskIvory, 'plaster');
  g.ellipsoid(cx - 11, 62, cz + 2, 2.1, 2.5, 2.1, spiritFlame, 'emissive_rune');
  strand(g, [[cx - 11, 56, cz + 2], [cx - 11, 59, cz + 2]], P.brass, 0, 'brass');

  return finishCampProp(id, g, ctx);
}

/**
 * 6. `mprop_raider_loot_cage_and_crates` (~2.4m x 1.8m x 1.9m)
 * Lashed timber storage rack draped with a stolen kingdom banner, banded oak
 * plunder crates, horizontal wine cask with brass spigot, barred iron loot
 * cage holding amphora & pelts, and slightly cracked iron-strapped chest
 * overflowing with glinting brass coins & ruby chalice.
 */
export function buildRaiderLootCageAndCrates(ctx = {}) {
  const id = 'mprop_raider_loot_cage_and_crates';
  const VS = 0.025;
  const g = makeLairGrid(102, 82, 78, VS, [
    'timber', 'endgrain', 'stone', 'soil', 'iron', 'forged_metal',
    'brass', 'fabric', 'plaster', 'thatch', 'glaze', 'fur',
  ]);
  const P = makePalettes();
  const royalBlue = paint('silk', 0x264b8c, { variance: 0.09 });
  const wineCrest = paint('glaze', 0x8f242e, { variance: 0.09 });
  const ceramicJar = paint('glaze', 0xb8763e, { variance: 0.11 });
  const coinGold = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe6b83e : 0xc9922c;
  const stencil = paint('plaster', 0xdcd4c0, { plane: 'xy', variance: 0.08 });

  const cx = 50;
  const cz = 39;

  // Compact packed-dirt & cobbled raider camp pad (y = 0..1)
  drawGroundPad(g, cx, cz, 45, 34, 1, P.soilDark, 'soil', {
    edgeColorFn: P.stoneDark,
    edgeMatKey: 'stone',
    pebbleColorFn: P.stoneXY,
    seed: 109,
  });

  // Rear lashed timber storage rack (x = cx-36 .. cx+36, z = cz-28 .. cz-4, h = 74 -> ~1.85m)
  const rX0 = cx - 35;
  const rX1 = cx + 35;
  const rZ0 = cz - 26;
  const rZ1 = cz - 6;
  const rTop = 64;
  const shelfY = 34;

  // 4 rough-hewn upright corner posts (slightly asymmetric top tips)
  const rackPosts = [
    [rX0, rZ0, 74],
    [rX1, rZ0, 72],
    [rX0, rZ1, 66],
    [rX1, rZ1, 68],
  ];
  for (const [px, pz, ph] of rackPosts) {
    drawRockMound(g, px, 1, pz, 3.2, 2.0, 3.2, P.stoneDark, { seed: px + pz });
    drawBeam(g, [px, 0, pz], [px, ph, pz], 2.0, 1.7, P.barkXY, 'timber');
    drawCap(g, px, ph + 1, pz, 1.5, P.endgrain, 'endgrain');
  }
  // Horizontal framing rails + diagonal rear X-brace
  g.box(rX0, shelfY - 2, rZ0, rX1, shelfY, rZ0 + 2, P.barkDark, 'timber');
  g.box(rX0, shelfY - 2, rZ1 - 2, rX1, shelfY, rZ1, P.barkDark, 'timber');
  for (let x = rX0 + 2; x <= rX1 - 2; x += 5) {
    g.box(x, shelfY + 1, rZ0, Math.min(rX1 - 1, x + 3), shelfY + 2, rZ1, P.plankXZ, 'timber');
  }
  drawBeam(g, [rX0, 4, rZ0], [rX1, rTop - 2, rZ0], 1.2, 1.2, P.barkDark, 'timber');
  drawBeam(g, [rX1, 4, rZ0], [rX0, rTop - 2, rZ0], 1.2, 1.2, P.barkDark, 'timber');
  // Slanted half-roof slat canopy over rear rack
  for (let x = rX0 - 4; x <= rX1 + 4; x += 6) {
    drawBeam(g, [x, 73, rZ0 - 4], [x, 64, rZ1 + 5], 1.4, 1.2, (x & 4) === 0 ? P.plankXZ : P.barkXY, 'timber');
  }
  g.box(rX0 - 3, 69, rZ0 - 2, rX1 + 3, 72, rZ0 + 1, P.barkDark, 'timber');
  g.box(rX0 - 3, 63, rZ1 - 1, rX1 + 3, 66, rZ1 + 2, P.barkDark, 'timber');
  for (const [px, pz] of rackPosts) {
    drawConnectedLashing(g, px, shelfY, pz, 2.8, 2, P.rope, 'thatch', 0.45);
    drawConnectedLashing(g, px, 64, pz, 2.8, 2, P.rope, 'thatch', 0.45);
  }

  // Draped stolen royal-blue kingdom pennant rag with heraldic gold cross & tattered swallow-tail
  for (let dy = 0; dy <= 30; dy += 1) {
    const t = dy / 30;
    const sw = Math.round(Math.sin(t * 4.4) * 1.15);
    const prevSw = dy > 0 ? Math.round(Math.sin(((dy - 1) / 30) * 4.4) * 1.15) : 0;
    for (let x = rX1 - 18; x <= rX1 - 5; x += 1) {
      const u = (x - (rX1 - 11.5)) / 6.5; // -1..1
      // Dramatic swallow-tail chevron notch cutting deeper up center + tattered side hem
      if (t > 0.72 + Math.abs(u) * 0.28) continue;
      if (t > 0.85 && Math.abs(u) > 0.65 && hash2(x, dy, 13) > 0.5) continue;
      const isBorder = x === rX1 - 18 || x === rX1 - 5 || dy === 1;
      const isEmblem = (Math.abs(x - (rX1 - 11.5)) < 1.2 && dy >= 6 && dy <= 19) || (dy >= 11 && dy <= 13 && Math.abs(x - (rX1 - 11.5)) < 4.0);
      const col = (isBorder || isEmblem) ? P.brass : royalBlue;
      const mk = (isBorder || isEmblem) ? 'brass' : 'fabric';
      if (dy > 0) {
        strand(g, [[x, 64 - (dy - 1), rZ1 + 2 + prevSw], [x, 64 - dy, rZ1 + 2 + sw]], col, 0, mk);
      } else {
        g.set(x, 64, rZ1 + 2, P.brass(x, 64, rZ1 + 2), 'brass');
      }
    }
  }

  // Banded oak plunder crates: 1 large left-bottom, 1 stacked on shelf left, 1 small center-shelf
  drawPlunderCrate(g, cx - 32, 1, cz - 23, cx - 10, 22, cz - 7, P.plankXY, P.barkDark, P.iron, stencil);
  drawPlunderCrate(g, cx - 31, shelfY + 3, cz - 23, cx - 13, shelfY + 19, cz - 9, P.barkXY, P.barkDark, P.iron, stencil);
  drawPlunderCrate(g, cx - 9, shelfY + 3, cz - 22, cx + 6, shelfY + 16, cz - 10, P.plankXZ, P.barkDark, P.iron, null);

  // Rolled stolen fur pelt bundle tucked on right end of upper shelf
  drawBeam(g, [cx + 12, shelfY + 6, cz - 19], [cx + 28, shelfY + 6, cz - 11], 4.2, 4.0, P.furGrey, 'fur');
  drawConnectedLashing(g, cx + 16, shelfY + 6, cz - 17, 4.5, 2, P.rope, 'thatch', 0.4);
  drawConnectedLashing(g, cx + 24, shelfY + 6, cz - 13, 4.3, 2, P.rope, 'thatch', 0.4);

  // Horizontal stolen kingdom wine cask resting on notched timber chocks (front-left flank)
  const caskX = cx - 29;
  const caskZ = cz + 14;
  // Grounded oak cradle chocks
  g.box(caskX - 11, 0, caskZ - 11, caskX - 7, 10, caskZ + 11, P.barkDark, 'timber');
  g.box(caskX + 7, 0, caskZ - 11, caskX + 11, 10, caskZ + 11, P.barkDark, 'timber');
  drawHorizontalCask(g, caskX, 14, caskZ, 12, 10.5, P.barkXY, P.iron, wineCrest);
  // Brass tap spigot protruding forward from front head
  drawBeam(g, [caskX + 12, 10, caskZ], [caskX + 16, 10, caskZ], 1.1, 0.9, P.brass, 'brass');
  drawBeam(g, [caskX + 15, 10, caskZ], [caskX + 15, 7, caskZ], 0.85, 0.65, P.brass, 'brass');

  // Barred iron-strapped loot cage box on right flank holding ceramic amphora & cloth bundle
  const cgX0 = cx + 12;
  const cgX1 = cx + 38;
  const cgZ0 = cz - 18;
  const cgZ1 = cz + 16;
  const cgTop = 27;
  // Wooden base floor + solid iron corner posts & top rim
  g.box(cgX0, 0, cgZ0, cgX1, 2, cgZ1, P.barkDark, 'timber');
  for (const x of [cgX0, cgX1]) {
    for (const z of [cgZ0, cgZ1]) {
      g.box(x - 1, 0, z - 1, x + 1, cgTop, z + 1, P.iron, 'iron');
    }
  }
  g.box(cgX0, cgTop - 1, cgZ0, cgX1, cgTop + 1, cgZ0 + 1, P.iron, 'iron');
  g.box(cgX0, cgTop - 1, cgZ1 - 1, cgX1, cgTop + 1, cgZ1, P.iron, 'iron');
  g.box(cgX0, cgTop - 1, cgZ0, cgX0 + 1, cgTop + 1, cgZ1, P.iron, 'iron');
  g.box(cgX1 - 1, cgTop - 1, cgZ0, cgX1, cgTop + 1, cgZ1, P.iron, 'iron');
  // Vertical forged iron cage bars across all 4 walls & roof grate
  for (let x = cgX0 + 5; x <= cgX1 - 5; x += 5) {
    g.box(x, 2, cgZ0, x, cgTop, cgZ0, P.forged_metal ?? P.steel, 'forged_metal');
    g.box(x, 2, cgZ1, x, cgTop, cgZ1, P.steel, 'forged_metal');
    g.box(x, cgTop, cgZ0, x, cgTop, cgZ1, P.iron, 'iron');
  }
  for (let z = cgZ0 + 5; z <= cgZ1 - 5; z += 5) {
    g.box(cgX0, 2, z, cgX0, cgTop, z, P.steel, 'forged_metal');
    g.box(cgX1, 2, z, cgX1, cgTop, z, P.steel, 'forged_metal');
  }
  // Stolen glazed amphora jar seated inside cage floor
  const jX = (cgX0 + cgX1) >> 1;
  const jZ = (cgZ0 + cgZ1) >> 1;
  for (let dy = 0; dy <= 16; dy += 1) {
    const t = dy / 16;
    const r = t < 0.65 ? 3.5 + Math.sin((t / 0.65) * Math.PI * 0.78) * 3.2 : 2.6 + (t - 0.65) * 3.6;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r) g.set(jX + dx, 3 + dy, jZ + dz, ceramicJar(dx, 3 + dy, dz), 'glaze');
      }
    }
  }
  // Tiny rolled royal-blue cloth sitting beside amphora
  drawBeam(g, [cgX0 + 4, 5, cgZ1 - 5], [cgX0 + 13, 5, cgZ1 - 5], 2.5, 2.5, royalBlue, 'fabric');

  // Prominent iron-strapped plunder loot chest slightly cracked open (front-center)
  const chX0 = cx - 9;
  const chX1 = cx + 10;
  const chZ0 = cz + 6;
  const chZ1 = cz + 22;
  const chRim = 15;
  // Lower oak box shell (hollow cavity inside!)
  g.box(chX0, 0, chZ0, chX1, chRim, chZ1, P.barkXY, 'timber');
  g.clearBox(chX0 + 2, 3, chZ0 + 2, chX1 - 2, chRim, chZ1 - 2);
  // Iron corner straps & heavy front padlock hasp
  for (const x of [chX0, chX0 + 5, chX1 - 5, chX1]) {
    g.box(x, 0, chZ0, x, chRim, chZ0, P.iron, 'iron');
    g.box(x, 0, chZ1, x, chRim, chZ1, P.iron, 'iron');
  }
  g.box(chX0, 0, chZ0, chX1, 1, chZ1, P.iron, 'iron');
  g.box(cx - 1, chRim - 5, chZ1, cx + 2, chRim - 1, chZ1 + 1, P.brass, 'brass');
  // Overflowing mound of glinting brass coins & ruby chalice visible inside cracked chest!
  for (let z = chZ0 + 2; z <= chZ1 - 2; z += 1) {
    for (let x = chX0 + 2; x <= chX1 - 2; x += 1) {
      const h = Math.round(chRim - 1 + Math.sin((x - chX0) * 0.35) * 1.4 + hash2(x, z, 113) * 1.6);
      for (let y = 3; y <= h; y += 1) {
        g.set(x, y, z, coinGold(x, y, z), 'brass');
      }
    }
  }
  // Ruby-glaze stolen goblet glinting right near the open crack
  g.box(cx - 4, chRim, chZ0 + 7, cx - 2, chRim + 3, chZ0 + 9, wineCrest, 'glaze');
  // Arched lid tilted open ~38 deg with bright brass rim trim so it separates crisply from rear crate
  for (let d = 0; d <= 16; d += 1) {
    const t = d / 16;
    const arch = Math.sin(t * Math.PI) * 3.8;
    const ly = Math.round(chRim + 1 + d * 0.64 + arch * 0.45);
    const lz = Math.round(chZ0 + d * 0.78);
    // Solidly bridge adjacent steps along Y/Z so hinged lid stays 100% 6-connected
    for (let x = chX0; x <= chX1; x += 1) {
      const isStrap = x === chX0 || x === chX0 + 5 || x === chX1 - 5 || x === chX1;
      const isFrontLip = d === 16;
      const cf = isFrontLip ? P.brass : (isStrap ? P.iron : P.plankXZ);
      const mk = isFrontLip ? 'brass' : (isStrap ? 'iron' : 'timber');
      g.set(x, ly, lz, cf(x, ly, lz), mk);
      g.set(x, ly - 1, lz, cf(x, ly - 1, lz), mk);
      g.set(x, ly, Math.max(chZ0, lz - 1), cf(x, ly, lz - 1), mk);
    }
  }
  // Stray scattered brass coins on dirt right in front of cracked chest
  for (const [sx, sz] of [[cx - 5, chZ1 + 4], [cx - 2, chZ1 + 6], [cx + 4, chZ1 + 5], [cx + 7, chZ1 + 3]]) {
    g.set(sx, 1, sz, 0xe8b942, 'brass');
    g.set(sx, 0, sz, 0xc9922c, 'brass');
  }

  return finishCampProp(id, g, ctx);
}

/**
 * 7. `mprop_troll_frozen_bone_pile_hearth` (~2.8m x 2.4m x 1.8m)
 * Massive frost-rimmed boulder hearth ringed with snowdrifts & ice shards,
 * piled with oversized arching mammoth ribs, two cracked giant skulls,
 * frozen pelt scrap, and smoldering driftwood logs over deep glowing embers.
 */
export function buildTrollFrozenBonePileHearth(ctx = {}) {
  const id = 'mprop_troll_frozen_bone_pile_hearth';
  const VS = 0.03125;
  const g = makeLairGrid(96, 64, 84, VS, [
    'stone', 'ashlar', 'snow', 'ice', 'soil',
    'timber', 'endgrain', 'plaster', 'emissive_rune', 'fur',
  ]);
  const P = makePalettes();
  const scorchStone = paint('ashlar', 0x35353b, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.11 });
  const slateFrost = paint('ashlar', 0x626c78, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.10 });
  const driftwood = paint('timber', 0x5c4f45, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.12 });
  const emberDeep = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff4c12 : 0xff9a28;
  const ashDark = paint('plaster', 0x363230, { plane: 'xz', variance: 0.12 });

  const cx = 48;
  const cz = 42;

  // Wide outer tundra snowdrift & packed ash pad (y = 0..2, no uniform blue confetti pebbles!)
  drawGroundPad(g, cx, cz, 44, 37, 1, P.snow, 'snow', {
    edgeColorFn: P.snow,
    edgeMatKey: 'snow',
    seed: 131,
  });
  // Scorched soot & dark ash inner pit contrasting against crisp white snow rim
  drawGroundPad(g, cx, cz, 24, 21, 1, ashDark, 'soil', {
    edgeColorFn: scorchStone,
    edgeMatKey: 'ashlar',
    seed: 137,
  });

  // 9 massive frost-rimmed angular boulders ringing the hearth
  const boulderSpecs = [
    [-26, -12, 8.8, 9.2, 7.2],
    [-16, -24, 8.2, 10.6, 6.8],
    [0, -26, 9.6, 11.8, 7.6],
    [18, -22, 8.6, 9.8, 7.0],
    [29, -8, 8.4, 8.6, 7.5],
    [26, 12, 7.8, 7.8, 6.8],
    [11, 22, 7.2, 6.2, 6.4],
    [-10, 23, 7.5, 6.6, 6.2],
    [-25, 11, 8.2, 8.2, 7.0],
  ];
  for (let i = 0; i < boulderSpecs.length; i += 1) {
    const [ox, oz, rx, ry, rz] = boulderSpecs[i];
    drawRockMound(g, cx + ox, 1, cz + oz, rx, ry, rz, i % 2 === 0 ? slateFrost : scorchStone, {
      matKey: i % 3 === 0 ? 'ashlar' : 'stone',
      topFn: P.snow,
      topMat: 'snow',
      topThreshold: 0.72,
      seed: 149 + i * 7,
    });
    // Crystalline frost/ice cluster jutting off cold outward face of alternating boulders
    if (i % 2 === 0) {
      const a = Math.atan2(oz, ox);
      const ix = Math.round(cx + ox + Math.cos(a) * (rx * 0.72));
      const iz = Math.round(cz + oz + Math.sin(a) * (rz * 0.72));
      drawBeam(g, [ix, 1, iz], [Math.round(ix + Math.cos(a) * 3.8), 9 + (i % 3) * 2, Math.round(iz + Math.sin(a) * 3.8)], 2.3, 0.75, P.ice, 'ice');
      drawBeam(g, [ix + 1, 1, iz - 1], [Math.round(ix + Math.cos(a + 0.35) * 2.5), 5 + (i % 2) * 2, Math.round(iz + Math.sin(a + 0.35) * 2.5)], 1.5, 0.6, P.ice, 'ice');
    }
  }

  // Heavy smoldering driftwood logs piled across hearth center
  const logSpecs = [
    [[cx - 19, 2, cz - 8], [cx + 17, 11, cz + 7], 2.5, 2.0],
    [[cx + 18, 2, cz - 10], [cx - 14, 12, cz + 9], 2.4, 1.9],
    [[cx - 6, 2, cz + 17], [cx + 8, 13, cz - 14], 2.2, 1.8],
    [[cx - 15, 2, cz + 10], [cx + 12, 9, cz - 12], 2.1, 1.7],
  ];
  for (const [p0, p1, r0, r1] of logSpecs) {
    drawBeam(g, p0, p1, r0, r1, driftwood, 'timber');
    drawCap(g, p0[0], p0[1], p0[2], r0 * 0.85, P.endgrain, 'endgrain');
    // Charred glowing tips near fire core
    drawBeam(g, p1, [Math.round((p0[0] + p1[0] * 3) / 4), Math.round((p0[1] + p1[1] * 3) / 4), Math.round((p0[2] + p1[2] * 3) / 4)], r1, r1, P.deadwoodDark, 'timber');
  }

  // Deep smoldering fire core & taller glowing tongues illuminating mammoth ribs!
  drawEmberFire(g, cx, 2, cz, 12.8, 21, P.emberCore, emberDeep, 163);

  // 6 colossal arching mammoth ribs rising asymmetrically from rear/side boulders like a trophy cage!
  const ribs = [
    [[cx - 26, 5, cz - 12, 2.6], [cx - 34, 24, cz - 14, 2.2], [cx - 28, 42, cz - 9, 1.7], [cx - 14, 53, cz - 3, 1.0]],
    [[cx - 14, 7, cz - 24, 2.7], [cx - 18, 28, cz - 30, 2.3], [cx - 11, 46, cz - 21, 1.8], [cx - 2, 56, cz - 10, 1.0]],
    [[cx + 3, 7, cz - 26, 2.8], [cx + 6, 30, cz - 32, 2.4], [cx + 4, 49, cz - 22, 1.8], [cx - 1, 58, cz - 9, 1.0]],
    [[cx + 19, 6, cz - 21, 2.6], [cx + 26, 26, cz - 25, 2.2], [cx + 22, 44, cz - 16, 1.6], [cx + 10, 52, cz - 6, 0.9]],
    [[cx + 29, 5, cz - 5, 2.4], [cx + 36, 20, cz - 4, 2.0], [cx + 31, 35, cz - 1, 1.5], [cx + 20, 42, cz + 3, 0.9]],
    [[cx - 24, 5, cz + 11, 2.1], [cx - 31, 18, cz + 14, 1.7], [cx - 25, 30, cz + 12, 1.2], [cx - 16, 34, cz + 9, 0.8]],
  ];
  for (let i = 0; i < ribs.length; i += 1) {
    drawBoneCurve(g, ribs[i], i % 2 === 0 ? P.bone : P.boneAged, P.snow, 'plaster');
  }

  // Huge cracked mammoth/beast skull resting atop front-right boulder lip
  drawCampSkull(g, cx + 22, 11, cz + 13, 2.15, P.bone, { dirZ: 1 });
  // Sweeping twin tusks jutting out from giant skull maxilla
  drawBoneCurve(g, [
    [cx + 18, 7, cz + 17, 1.5],
    [cx + 13, 4, cz + 24, 1.2],
    [cx + 11, 7, cz + 29, 0.65],
  ], P.boneAged, P.tuskIvory, 'plaster');
  drawBoneCurve(g, [
    [cx + 26, 7, cz + 17, 1.5],
    [cx + 31, 4, cz + 24, 1.2],
    [cx + 33, 8, cz + 28, 0.65],
  ], P.boneAged, P.tuskIvory, 'plaster');

  // Second smaller cracked skull half-sunk in frost/ash on front-left edge
  drawCampSkull(g, cx - 17, 6, cz + 18, 1.45, P.boneAged, { dirZ: 1 });

  // Frozen grey mammoth pelt scrap pinned beneath rear-left boulder edge
  drawGroundPad(g, cx - 22, cz - 20, 12, 9, 1, P.furGrey, 'fur', {
    edgeColorFn: P.furDark,
    edgeMatKey: 'fur',
    seed: 173,
  });

  return finishCampProp(id, g, ctx);
}

/**
 * 8. `mprop_drow_violet_signal_beacon` (~1.4m x 1.4m x 2.6m)
 * Faceted hexagonal dark-basalt tripod stand with delicate spider-silk guy arcs,
 * wrought-silver spiderweb collar clasping all 3 pylons, and clawed silver chalice
 * cradling a towering glowing violet Underdark alert crystal prism.
 */
export function buildDrowVioletSignalBeacon(ctx = {}) {
  const id = 'mprop_drow_violet_signal_beacon';
  const VS = 0.025;
  const g = makeLairGrid(62, 110, 62, VS, [
    'stone', 'ashlar', 'iron', 'metal', 'forged_metal',
    'emissive_rune', 'glaze', 'silk',
  ]);
  const P = makePalettes();
  const obsidian = paint('ashlar', 0x1e1f28, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.09 });
  const amethystDark = paint('glaze', 0x4c2473, { variance: 0.11 });
  const violetCrystal = (x, y, z) => {
    const t = Math.max(0, Math.min(1, (y - 59) / 46));
    const ang = Math.atan2(z - 31, x - 31);
    const facet = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 6) % 2 === 0 ? 0.14 : -0.09;
    const k = Math.max(0, Math.min(1, 0.15 + t * 0.78 + facet));
    if (y > 97) return mixHex(0xd496ff, 0xf8e8ff, Math.min(1, (y - 97) / 8));
    return mixHex(0x6c20b8, 0xe8baff, k);
  };
  const silverBright = paint('metal', 0xcfd6e2, { variance: 0.07 });

  const cx = 31;
  const cz = 31;

  // Stepped hexagonal chiseled dark-basalt base plinth (y = 0..8)
  drawBasaltColumn(g, cx, cz, 0, 2, 23.5, P.basaltDark, 'stone');
  drawBasaltColumn(g, cx, cz, 3, 5, 19.5, obsidian, 'ashlar');
  drawBasaltColumn(g, cx, cz, 6, 8, 15.0, P.basaltXY, 'ashlar');
  // Violet micro-rune inlay ring etched along plinth step
  drawConnectedRing(g, cx, 5, cz, 19.6, violetCrystal, 'emissive_rune', 0);

  // 3 sweeping faceted dark-basalt tripod pylons rising cleanly to wrought-silver web collar (y = 66)
  const collarY = 66;
  const legAngles = [Math.PI * 0.5, Math.PI * 1.1667, Math.PI * 1.8333];
  const legAnchorsCollar = [];
  const legAnchorsMid = [];

  for (let i = 0; i < 3; i += 1) {
    const a = legAngles[i];
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    const pBase = [Math.round(cx + ux * 20), 0, Math.round(cz + uz * 20)];
    const pMid = [Math.round(cx + ux * 16), 34, Math.round(cz + uz * 16)];
    const pTop = [Math.round(cx + ux * 12), collarY, Math.round(cz + uz * 12)];
    legAnchorsMid.push(pMid);
    legAnchorsCollar.push(pTop);

    // Outer claw buttress foot grounded strictly at y = 0
    drawBasaltColumn(g, pBase[0], pBase[2], 0, 12, 4.4, obsidian, 'stone', -ux * 2.2, -uz * 2.2);
    // Lower sweeping pylon shaft
    drawBeam(g, [pBase[0], 8, pBase[2]], pMid, 3.3, 2.7, P.basaltXY, 'ashlar');
    // Upper faceted pylon converging tightly into silver spiderweb collar
    drawBeam(g, pMid, pTop, 2.7, 2.2, P.basaltDark, 'stone');
    // Razor-edged dark silver outer dorsal spine fin running up each tripod pylon
    const finPts = [
      [Math.round(cx + ux * 24), 2, Math.round(cz + uz * 24)],
      [Math.round(cx + ux * 20), 22, Math.round(cz + uz * 20)],
      [Math.round(cx + ux * 18), 44, Math.round(cz + uz * 18)],
      [Math.round(cx + ux * 15), collarY + 5, Math.round(cz + uz * 15)],
      [Math.round(cx + ux * 18), collarY + 13, Math.round(cz + uz * 18)],
    ];
    strand(g, finPts, P.steel, 0.7, 'forged_metal');
    // Glowing violet alert-rune vertical seam inlaid along inner leg face
    strand(g, [
      [Math.round(cx + ux * 14), 10, Math.round(cz + uz * 14)],
      [Math.round(cx + ux * 13), 34, Math.round(cz + uz * 13)],
      [Math.round(cx + ux * 10), collarY - 4, Math.round(cz + uz * 10)],
    ], violetCrystal, 0, 'emissive_rune');
  }

  // Central slender obsidian & wrought-silver energy conduit column anchoring chalice cup from y = 0
  drawBasaltColumn(g, cx, cz, 8, 56, 3.2, obsidian, 'stone');
  const spiralPts = [];
  for (let y = 12; y <= 56; y += 1) {
    const a = y * 0.42;
    spiralPts.push([
      Math.round(cx + Math.cos(a) * 3.15),
      y,
      Math.round(cz + Math.sin(a) * 3.15),
    ]);
  }
  strand(g, spiralPts, silverBright, 0, 'metal');
  drawConnectedRing(g, cx, 34, cz, 4.4, silverBright, 'metal', 0.6);

  // Delicate 6-connected spider-silk concentric alert web strands strung between tripod legs!
  for (let i = 0; i < 3; i += 1) {
    const a = legAnchorsMid[i];
    const b = legAnchorsMid[(i + 1) % 3];
    for (const [yOff, sag] of [[-12, 3.0], [0, 3.5], [14, 2.5]]) {
      const midX = Math.round((a[0] + b[0]) * 0.5);
      const midZ = Math.round((a[2] + b[2]) * 0.5);
      const y = a[1] + yOff;
      strand(g, [
        [a[0], y, a[2]],
        [midX, Math.round(y - sag), midZ],
        [b[0], y, b[2]],
      ], P.spiderSilk, 0, 'silk');
    }
    // Diagonal radial silk anchor thread straight down to central conduit ring
    strand(g, [[a[0], a[1], a[2]], [cx, 34, cz]], P.spiderSilk, 0, 'silk');
  }

  // Ornate wrought-silver spiderweb collar (y = 60..72) clasping all 3 tripod tops & central cup
  drawConnectedRing(g, cx, collarY, cz, 12.6, silverBright, 'metal', 0.85, 14);
  drawConnectedRing(g, cx, collarY - 4, cz, 10.2, silverBright, 'metal', 0.6, 12);
  drawConnectedRing(g, cx, collarY + 3, cz, 16.5, silverBright, 'metal', 0.5, 16);
  // 8 radial wrought-silver spiderweb spokes extending from central chalice outward into gothic tips
  for (let s = 0; s < 8; s += 1) {
    const a = (s / 8) * Math.PI * 2;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    strand(g, [
      [cx, collarY - 6, cz],
      [Math.round(cx + ux * 10), collarY - 3, Math.round(cz + uz * 10)],
      [Math.round(cx + ux * 16.5), collarY + 3, Math.round(cz + uz * 16.5)],
      [Math.round(cx + ux * 20.5), collarY + 9, Math.round(cz + uz * 20.5)],
    ], silverBright, 0.55, 'metal');
    // Sharp outer silver-steel fang tip
    strand(g, [
      [Math.round(cx + ux * 20.5), collarY + 9, Math.round(cz + uz * 20.5)],
      [Math.round(cx + ux * 22.0), collarY + 14, Math.round(cz + uz * 22.0)],
    ], P.steel, 0, 'forged_metal');
  }
  // Scalloped spiderweb silver cross-arcs linking spokes between r=12.6 and r=16.5
  for (let s = 0; s < 8; s += 1) {
    const a0 = (s / 8) * Math.PI * 2;
    const a1 = ((s + 0.5) / 8) * Math.PI * 2;
    const a2 = ((s + 1) / 8) * Math.PI * 2;
    strand(g, [
      [Math.round(cx + Math.cos(a0) * 16.5), collarY + 3, Math.round(cz + Math.sin(a0) * 16.5)],
      [Math.round(cx + Math.cos(a1) * 14.0), collarY + 1, Math.round(cz + Math.sin(a1) * 14.0)],
      [Math.round(cx + Math.cos(a2) * 16.5), collarY + 3, Math.round(cz + Math.sin(a2) * 16.5)],
    ], silverBright, 0, 'metal');
  }

  // Clawed silver chalice cup cradling base of the glowing violet crystal prism
  drawCap(g, cx, 57, cz, 5.2, P.iron, 'iron');
  drawCap(g, cx, 59, cz, 6.2, silverBright, 'metal');
  for (let c = 0; c < 6; c += 1) {
    const a = (c / 6) * Math.PI * 2;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    strand(g, [
      [Math.round(cx + ux * 5.2), 58, Math.round(cz + uz * 5.2)],
      [Math.round(cx + ux * 7.8), 66, Math.round(cz + uz * 7.8)],
      [Math.round(cx + ux * 6.5), 76, Math.round(cz + uz * 6.5)],
    ], silverBright, 0.55, 'metal');
  }

  // Towering faceted glowing violet Underdark alert crystal prism (y = 59..104 -> ~2.6m tall!)
  for (let y = 59; y <= 104; y += 1) {
    const t = (y - 59) / 45;
    let r;
    if (t < 0.25) {
      r = 3.2 + (t / 0.25) * 4.4;
    } else if (t < 0.62) {
      r = 7.6 - ((t - 0.25) / 0.37) * 0.9;
    } else {
      r = 6.7 * (1 - (t - 0.62) / 0.38);
    }
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        // Faceted hexagonal crystal cross-section
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const hexD = Math.max(ax * 0.866 + az * 0.5, az);
        if (hexD <= Math.max(0.45, r)) {
          const isBaseFacet = t < 0.14 && hexD > r - 1.3;
          g.set(
            cx + dx,
            y,
            cz + dz,
            isBaseFacet ? amethystDark(cx + dx, y, cz + dz) : violetCrystal(cx + dx, y, cz + dz),
            isBaseFacet ? 'glaze' : 'emissive_rune'
          );
        }
      }
    }
  }
  // Sharp luminous spire tip pixel
  g.set(cx, 105, cz, 0xf8e6ff, 'emissive_rune');

  // 3 angled satellite amethyst crystal shards jutting outward from chalice rim
  for (let i = 0; i < 3; i += 1) {
    const a = legAngles[i] + Math.PI / 3;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    drawBeam(
      g,
      [Math.round(cx + ux * 5), 60, Math.round(cz + uz * 5)],
      [Math.round(cx + ux * 11), 81, Math.round(cz + uz * 11)],
      2.2,
      0.55,
      violetCrystal,
      'emissive_rune'
    );
  }

  return finishCampProp(id, g, ctx);
}

export const CAMP_PROPS_B_BUILDERS = Object.freeze({
  mprop_shaman_totem_brazier_rack: buildShamanTotemBrazierRack,
  mprop_raider_loot_cage_and_crates: buildRaiderLootCageAndCrates,
  mprop_troll_frozen_bone_pile_hearth: buildTrollFrozenBonePileHearth,
  mprop_drow_violet_signal_beacon: buildDrowVioletSignalBeacon,
});
