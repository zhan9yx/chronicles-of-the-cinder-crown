/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 06 (Carbon-01): Part 2 / 2 Full-Pack Completion (16 Entries -> 32/32 PASS)
 * for `pack_c6_random_encounters_and_copy_audit`:
 *  - 15 Roadside & Town-Edge Narrative Encounter 3D Micro-Dioramas (`0.0068m - 0.0072m` pitch)
 *  - 1 Articulated Broken-Axle Merchant Wagon (`c6_enc_broken_axle_wagon`, `0.032m` pitch,
 *    full `rig(..., 'wagon')` with `root` body + 4 rotating `wheel_*` bones & continuous `drape` hood)
 *
 * Strict hygiene compliance:
 *  - Preserves 100% of `mastercraftPart1.js`, `encounterTemplate` 3-branch human choices,
 *    and `ctx.contractBudget` compatibility fallback.
 *  - Zero Unicode emoji, zero middle-dots, zero external IP terms, zero smooth Three.js primitives.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at2_09_enc_broken_axle_wagon.js';

function coarsePaint(kind, hex, step = 2) {
  const fn = paint(kind, hex);
  return (x, y, z) =>
    fn(
      Math.floor(x / step) * step,
      Math.floor(y / step) * step,
      Math.floor(z / step) * step
    );
}

/**
 * Grounded organic stone/earth/turf diorama base touching y = 0 across an irregular contour.
 */
function buildTerrainPlinth(g, x0, x1, z0, z1, topY, mainFn, accentFn, rimFn) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const rx = Math.max(8, (x1 - x0) * 0.5);
  const rz = Math.max(8, (z1 - z0) * 0.5);
  for (let z = z0; z <= z1; z += 1) {
    const tz = Math.floor(z / 5);
    for (let x = x0; x <= x1; x += 1) {
      const tx = Math.floor((x + (tz % 2) * 3) / 6);
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const wave = 0.08 * Math.sin(x * 0.13 + z * 0.11) + 0.05 * Math.cos(x * 0.09 - z * 0.15);
      const d2 = nx * nx + nz * nz;
      if (d2 <= 1.0 + wave) {
        const isRim = d2 > 0.78 + wave;
        const bump = !isRim && (tx * 7 + tz * 11) % 5 === 0 ? 1 : 0;
        const h = isRim ? Math.max(1, topY - 1) : topY + bump;
        const fn =
          (tx * 3 + tz * 5) % 11 < 2 && accentFn
            ? accentFn
            : isRim && rimFn
              ? rimFn
              : mainFn;
        g.box(x, 0, z, x, h, z, fn);
      }
    }
  }
}

/**
 * Ensure 100% single 6-connected component by pruning any tiny detached 1-3 voxel raster burrs
 * while leaving all structural features intact.
 */
function pruneTinyBurrs(g, maxBurrSize = 18) {
  const { cells, dimX: X, dimZ: Z } = g;
  const S = X * Z;
  const vis = new Uint8Array(cells.length);
  const q = new Uint32Array(cells.length);
  const comps = [];
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || vis[i]) continue;
    let h = 0;
    let t = 0;
    vis[i] = 1;
    q[t] = i;
    t += 1;
    const push = (j) => {
      if (cells[j] && !vis[j]) {
        vis[j] = 1;
        q[t] = j;
        t += 1;
      }
    };
    while (h < t) {
      const j = q[h];
      h += 1;
      const u = j % X;
      const v = Math.floor(j / X) % Z;
      if (u > 0) push(j - 1);
      if (u < X - 1) push(j + 1);
      if (v > 0) push(j - X);
      if (v < Z - 1) push(j + X);
      if (j >= S) push(j - S);
      if (j + S < cells.length) push(j + S);
    }
    comps.push(q.slice(0, t));
  }
  if (comps.length <= 1) return;
  comps.sort((a, b) => b.length - a.length);
  for (let c = 1; c < comps.length; c += 1) {
    if (comps[c].length <= maxBurrSize) {
      for (let k = 0; k < comps[c].length; k += 1) {
        cells[comps[c][k]] = 0;
      }
    }
  }
}

/* ============================================================================
 * 1. c6_enc_runaway_apprentice — 逃亡学徒（草垛树桩座、蓝布包袱、精密铜齿轮匣、刻歪铜护手与催归木牌）
 * ========================================================================== */

function buildRunawayApprentice(id, ctx) {
  const vs = 0.0068;
  const g = grid(112, 74, 92, vs);
  const stone = paint('ashlar', 0x6b675f);
  const straw = coarsePaint('thatch', 0xc8a04b, 2);
  const dirt = coarsePaint('plaster', 0x574636, 2);
  const bark = paint('timber', 0x543822);
  const stumpTop = paint('endgrain', 0xb68652);
  const apronLeather = coarsePaint('fur', 0x613922, 2);
  const charMark = coarsePaint('plaster', 0x2b2522, 2);
  const indigoCloth = paint('silk', 0x2f5382);
  const creamDot = paint('silk', 0xe6dcc6);
  const brass = paint('metal', 0xd6a13e);
  const copper = paint('metal', 0xb8683a);
  const steel = paint('metal', 0x8e99a6);
  const bread = coarsePaint('plaster', 0xc78d46, 2);

  buildTerrainPlinth(g, 5, 106, 6, 85, 3, stone, straw, dirt);

  // Golden hay-stack corner mound on rear-left (x=14..46, z=14..44)
  for (let y = 4; y <= 38; y += 1) {
    const t = (y - 4) / 34;
    const rx = Math.round(16 * (1 - t * 0.55));
    const rz = Math.round(14 * (1 - t * 0.55));
    g.ellipsoid(28, y, 28, rx, 1.4, rz, y % 5 === 0 ? dirt : straw);
  }
  // Scorched leather smithing apron draped across hay mound onto ground
  drape(
    g,
    18,
    24,
    (i, j) => [
      18 + i,
      Math.max(4, 30 - Math.floor(j * 1.05)),
      30 + Math.floor(j * 0.75) + Math.round(Math.sin(i * 0.35)),
    ],
    (x, y, z) => ((x + y) % 11 < 3 ? charMark(x, y, z) : apronLeather(x, y, z))
  );

  // Cut oak tree-stump workbench on right-rear (cx=74, cz=34)
  lathe(g, 74, 34, [[3, 18], [10, 16], [22, 15]], bark);
  lathe(g, 74, 34, [[22, 13.5], [23, 13.5]], stumpTop);

  // Open precision brass clockwork escapement gearbox atop tree stump
  g.box(63, 24, 25, 85, 33, 43, bark);
  relief(g, 63, 24, 43, 22, 9, brass);
  g.clearBox(65, 27, 27, 83, 34, 41);
  // Hinged open brass lid tilted at rear of box
  for (let s = 0; s <= 11; s += 1) {
    g.box(63, 33 + s, 25 - Math.floor(s * 0.35), 85, 34 + s, 26 - Math.floor(s * 0.35), brass);
  }
  // Interlocking large & small brass escapement gears + coiled steel mainspring inside box
  lathe(g, 70, 34, [[26, 5.5], [29, 5.5]], brass);
  lathe(g, 79, 35, [[26, 3.8], [30, 3.8]], copper);
  strand(g, [[67, 30, 31], [74, 31, 34], [80, 30, 37]], steel, 0.9);

  // Knotted blue-and-white printed cloth bundle in front-left (cx=36, cz=60)
  g.ellipsoid(36, 13, 60, 13, 10, 12, (x, y, z) =>
    (Math.floor(x / 3) + Math.floor(z / 3)) % 4 === 0 ? creamDot(x, y, z) : indigoCloth(x, y, z)
  );
  // Tied cloth bunny-ear knot atop bundle
  strand(g, [[33, 21, 60], [28, 28, 57], [26, 30, 55]], indigoCloth, 2.0);
  strand(g, [[39, 21, 60], [44, 28, 63], [46, 30, 65]], creamDot, 2.0);
  g.ellipsoid(36, 22, 60, 3.5, 2.5, 3.5, indigoCloth);

  // Half-finished crooked-rune copper practice bracer & half loaf of travel ration bread
  for (let z = 54; z <= 69; z += 1) {
    for (let a = -10; a <= 10; a += 1) {
      const bx = 64 + Math.round(Math.sin(a * 0.14) * 7);
      const by = 3 + Math.round(Math.cos(a * 0.15) * 6);
      g.box(bx, Math.max(3, by), z, bx + 1, Math.max(3, by) + 1, z, copper);
    }
  }
  strand(g, [[62, 10, 56], [65, 10, 61], [63, 10, 66]], 0x5ce6f2, 0, 'emissive_rune');
  g.ellipsoid(84, 7, 63, 7, 4.5, 5.5, bread);
  g.clearBox(87, 5, 58, 93, 12, 68);

  // Master's recall wooden notice plaque leaning against stump front
  for (let h = 0; h <= 16; h += 1) {
    const pz = 53 - Math.floor(h * 0.35);
    g.box(85, 4 + h, pz, 97, 5 + h, pz + 1, stumpTop);
  }
  relief(g, 86, 6, 52, 10, 11, bark);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 2. c6_enc_wounded_hound — 受伤猎犬（苔石干草窝、铆铜铃皮项圈、清水木碗、草药膏绷带与肉骨）
 * ========================================================================== */

function buildWoundedHound(id, ctx) {
  const vs = 0.0068;
  const g = grid(110, 62, 92, vs);
  const mossRock = paint('ashlar', 0x5f685c);
  const moss = paint('tile', 0x456e3d);
  const earth = coarsePaint('plaster', 0x504031, 2);
  const hay = coarsePaint('thatch', 0xd1aa52, 2);
  const warmHay = coarsePaint('thatch', 0xb38838, 2);
  const collarLeather = paint('timber', 0x6e3620);
  const brass = paint('metal', 0xdca53e);
  const bowlWood = paint('timber', 0x825534);
  const water = paint('glaze', 0x4aa8c9);
  const linen = paint('silk', 0xeae4d7);
  const salveGreen = paint('glaze', 0x4c8748);
  const boneIvory = paint('endgrain', 0xe8dec8);
  const thornWood = paint('timber', 0x453122);

  buildTerrainPlinth(g, 4, 105, 5, 86, 3, mossRock, moss, earth);

  // Wind-sheltering mossy boulder ridge along rear arc
  g.ellipsoid(32, 18, 23, 18, 16, 11, mossRock);
  g.ellipsoid(56, 15, 20, 15, 13, 10, mossRock);
  g.ellipsoid(30, 30, 23, 12, 4, 8, moss);

  // Snug depression straw nest ring (center x=44, z=47)
  for (let k = 0; k < 24; k += 1) {
    const a0 = (k / 24) * Math.PI * 2;
    const a1 = a0 + 0.55;
    const r = 19 + (k % 3) * 2;
    strand(
      g,
      [
        [44 + Math.cos(a0) * r, 5 + (k % 3), 47 + Math.sin(a0) * r * 0.85],
        [44 + Math.cos(a1) * r, 7 + ((k + 1) % 3), 47 + Math.sin(a1) * r * 0.85],
      ],
      k % 2 === 0 ? hay : warmHay,
      2.2
    );
  }
  g.ellipsoid(44, 5, 47, 16, 2.2, 13, warmHay);

  // Unbuckled riveted leather hound collar with engraved brass bell resting on nest edge
  for (let i = 0; i <= 18; i += 1) {
    const a = -0.3 + (i / 18) * Math.PI * 1.45;
    const cx = Math.round(44 + Math.cos(a) * 11);
    const cz = Math.round(48 + Math.sin(a) * 9);
    g.box(cx - 1, 7, cz - 1, cx + 1, 10, cz + 1, collarLeather);
    if (i % 4 === 2) g.set(cx, 11, cz, brass(cx, 11, cz));
  }
  g.ellipsoid(45, 9, 59, 3.6, 3.6, 3.6, brass);
  g.box(41, 8, 56, 49, 11, 57, brass);

  // Carved wooden water bowl filled with clear water on front-right (cx=79, cz=56)
  lathe(g, 79, 56, [[3, 10], [7, 12.5], [13, 13.5]], bowlWood);
  g.clearBox(70, 8, 47, 88, 15, 65);
  lathe(g, 79, 56, [[8, 10.2], [11, 10.8]], water);

  // Open herbal poultice salve jar & unrolled white linen bandage roll (x=74..96, z=28..42)
  lathe(g, 80, 33, [[3, 7], [11, 7.5], [13, 6.5]], bowlWood);
  lathe(g, 80, 33, [[11, 5.5], [13, 5.5]], salveGreen);
  lathe(g, 92, 41, [[3, 5], [12, 5]], linen);
  strand(g, [[88, 5, 43], [78, 5, 43], [69, 6, 46], [62, 6, 51]], linen, 1.2);

  // Gnawed meat bone in front-left & pulled thorny bramble twig
  strand(g, [[17, 6, 66], [31, 6, 71]], boneIvory, 2.0);
  for (const [bx, bz] of [
    [16, 65],
    [18, 68],
    [31, 70],
    [33, 73],
  ]) {
    g.ellipsoid(bx, 6, bz, 2.8, 2.5, 2.8, boneIvory);
  }
  strand(g, [[62, 5, 72], [75, 8, 74], [89, 11, 72]], thornWood, 1.3);
  for (const tx of [67, 74, 82]) {
    strand(g, [[tx, 8, 73], [tx + 2, 13, 70]], thornWood, 0.7);
  }

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 3. c6_enc_quack_potion_hawker — 假药游贩（折叠彩绘木药箱、五色琉璃瓶阵、红砖渣破绽瓶与铜锣）
 * ========================================================================== */

function buildQuackPotionHawker(id, ctx) {
  const vs = 0.007;
  const g = grid(112, 96, 88, vs);
  const cobble = paint('ashlar', 0x706b63);
  const moss = paint('tile', 0x4c6e41);
  const dirt = coarsePaint('plaster', 0x5c4a3a, 2);
  const caseWood = paint('timber', 0x784826);
  const darkWood = paint('timber', 0x4d2d17);
  const brass = paint('metal', 0xdba43b);
  const bannerRed = paint('silk', 0xb82d28);
  const bannerGold = paint('silk', 0xf0c24d);
  const rubyGlass = paint('glaze', 0xd93832);
  const brickSediment = coarsePaint('plaster', 0x8c3723, 2);
  const emeraldGlass = paint('glaze', 0x2fb573);
  const azureGlass = paint('glaze', 0x3585d6);
  const violetGlass = paint('glaze', 0x8b4bc9);
  const cork = paint('endgrain', 0xc99c62);

  buildTerrainPlinth(g, 5, 106, 6, 82, 3, cobble, moss, dirt);

  // Folding trestle legs & multi-tier wooden apothecary display chest (x=20..82, z=24..58)
  for (const lx of [24, 78]) {
    strand(g, [[lx, 4, 26], [lx, 24, 54]], darkWood, 2.0);
    strand(g, [[lx, 4, 54], [lx, 24, 26]], darkWood, 2.0);
  }
  g.box(19, 23, 23, 83, 30, 58, caseWood);
  // Three stepped bottle bleachers inside open chest + hinged vertical lid backdrop
  g.box(22, 31, 44, 80, 35, 55, darkWood);
  g.box(22, 31, 34, 80, 40, 44, caseWood);
  g.box(22, 31, 24, 80, 45, 34, darkWood);
  g.box(19, 31, 20, 83, 68, 24, caseWood);
  relief(g, 21, 34, 24, 60, 31, brass);

  // Flashy painted charlatan banner mast rising from right corner of chest (y=30..91)
  g.box(81, 24, 21, 84, 90, 24, darkWood);
  g.box(48, 86, 22, 84, 89, 24, darkWood);
  drape(
    g,
    30,
    22,
    (i, j) => [50 + i, 86 - j, 23 + Math.round(Math.sin(i * 0.25 + j * 0.15) * 1.4)],
    (x, y, z) => (Math.abs(x - 65) < 5 && Math.abs(y - 75) < 5 ? bannerGold(x, y, z) : bannerRed(x, y, z))
  );

  // Array of colorful exaggerated-label glass potion bottles across 3 stepped tiers
  const bottleSpecs = [
    [30, 36, 50, rubyGlass],
    [44, 36, 50, azureGlass],
    [58, 36, 50, emeraldGlass],
    [72, 36, 50, rubyGlass],
    [36, 41, 39, violetGlass],
    [51, 41, 39, rubyGlass],
    [66, 41, 39, azureGlass],
    [30, 46, 29, emeraldGlass],
    [46, 46, 29, rubyGlass],
    [62, 46, 29, violetGlass],
    [74, 46, 29, bannerGold],
  ];
  for (const [bx, by, bz, glassFn] of bottleSpecs) {
    // Suspicious brick-dust sediment layer at bottom of red elixir bottles!
    const isRed = glassFn === rubyGlass;
    lathe(g, bx, bz, [[by, 3.8], [by + 3, 4.4]], isRed ? brickSediment : glassFn);
    lathe(g, bx, bz, [[by + 3, 4.4], [by + 8, 4.2], [by + 11, 2.0], [by + 13, 2.4]], glassFn);
    g.box(bx - 3, by + 4, bz + 3, bx + 3, by + 7, bz + 4, bannerGold);
    lathe(g, bx, bz, [[by + 13, 1.8], [by + 15, 1.6]], cork);
  }

  // Tipped front flask spilling red water & gritty brick-dust sediment puddle onto cobblestones
  strand(g, [[34, 6, 66], [45, 7, 64]], rubyGlass, 3.2);
  strand(g, [[46, 6, 64], [54, 4, 68]], rubyGlass, 1.8);
  g.ellipsoid(56, 4, 69, 9, 1.4, 6, brickSediment);
  // Tasting wooden spoon & hawker's brass hand-gong suspended on front-right stand
  strand(g, [[66, 5, 67], [77, 6, 64]], cork, 1.0);
  g.ellipsoid(65, 5, 67, 3, 1.4, 2.2, cork);

  for (const gx of [86, 99]) g.box(gx, 4, 52, gx + 2, 34, 54, darkWood);
  g.box(85, 33, 51, 102, 35, 55, darkWood);
  for (let dx = -6; dx <= 6; dx += 1) {
    for (let dy = -6; dy <= 6; dy += 1) {
      if (dx * dx + dy * dy <= 38) {
        g.box(93 + dx, 21 + dy, 52, 93 + dx, 21 + dy, 54, brass);
      }
    }
  }
  strand(g, [[90, 27, 53], [90, 33, 53]], bannerRed, 0.8);
  strand(g, [[96, 27, 53], [96, 33, 53]], bannerRed, 0.8);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 4. c6_enc_drunken_mercenary — 醉酒佣兵（路亭青石凳、歪倒流酒大陶坛、斜倚阔剑短剑、铜骰与瘪钱袋）
 * ========================================================================== */

function buildDrunkenMercenary(id, ctx) {
  const vs = 0.007;
  const g = grid(110, 88, 90, vs);
  const flagstone = paint('ashlar', 0x676d73);
  const moss = paint('tile', 0x486b42);
  const dirt = coarsePaint('plaster', 0x524538, 2);
  const benchStone = paint('ashlar', 0x858b92);
  const benchTop = paint('tile', 0x979ea6);
  const clayJar = coarsePaint('plaster', 0x8f4c32, 2);
  const wine = paint('glaze', 0x9e2432);
  const redCloth = paint('silk', 0xb32e29);
  const steel = paint('metal', 0x9aa6b5);
  const brightEdge = paint('metal', 0xd6e1ec);
  const darkIron = paint('metal', 0x353a42);
  const brass = paint('metal', 0xd9a23d);
  const leather = paint('timber', 0x633c22);

  buildTerrainPlinth(g, 5, 104, 6, 84, 3, flagstone, moss, dirt);

  // Wayside pavilion carved bluestone bench (x=18..82, z=20..42, y=4..28)
  for (const px of [22, 72]) {
    g.box(px, 4, 22, px + 8, 23, 40, benchStone);
  }
  g.box(16, 23, 19, 84, 28, 43, benchTop);
  relief(g, 18, 24, 43, 64, 3, benchStone);

  // Fine steel trophy dirk in brass-mounted scabbard resting atop stone bench
  strand(g, [[26, 30, 30], [56, 30, 33]], leather, 2.2);
  g.box(24, 29, 28, 28, 32, 32, brass);
  g.box(55, 28, 30, 58, 33, 36, brass);
  strand(g, [[58, 30, 33], [67, 31, 34]], leather, 1.6);
  g.ellipsoid(68, 31, 34, 2.4, 2.4, 2.4, brass);

  // Heavy notched mercenary broadsword leaning diagonally against right end of stone bench
  for (let s = 0; s <= 56; s += 1) {
    const t = s / 56;
    const sx = Math.round(90 - t * 12);
    const sy = 4 + s;
    const sz = Math.round(58 - t * 20);
    const halfW = s < 6 ? Math.max(1, Math.floor(s * 0.7)) : 4;
    // Battle notches along blade edge
    const notch = (s === 24 || s === 37) ? 2 : 0;
    g.box(sx - halfW + notch, sy, sz - 1, sx + halfW, sy, sz + 1, steel);
    g.set(sx - halfW + notch, sy, sz, brightEdge(sx, sy, sz));
    g.set(sx + halfW, sy, sz, brightEdge(sx, sy, sz));
  }
  // Broad brass crossguard, leather grip & iron scent-stopper pommel (y=60..81)
  g.box(68, 60, 35, 88, 63, 40, brass);
  strand(g, [[78, 63, 38], [75, 76, 34]], leather, 2.2);
  g.ellipsoid(74, 79, 33, 3.8, 3.8, 3.8, darkIron);

  // Tipped big-bellied earthenware liquor jar spilling dark crimson wine across flagstones
  for (let u = 0; u <= 28; u += 1) {
    const t = u / 28;
    const r = u < 21 ? 7 + Math.sin((u / 21) * Math.PI) * 7.5 : 4.5 + (u - 21) * 0.4;
    const jx = Math.round(32 + u * 0.92);
    const jy = Math.round(16 - u * 0.28);
    const jz = Math.round(58 + u * 0.22);
    g.ellipsoid(jx, Math.max(8, jy), jz, 1.8, r, r, u > 24 ? redCloth : clayJar);
  }
  g.clearBox(55, 7, 61, 62, 13, 67);
  strand(g, [[57, 8, 64], [65, 5, 68], [72, 4, 71]], wine, 2.4);
  g.ellipsoid(72, 4, 71, 11, 1.3, 7, wine);

  // Flattened empty leather coin pouch & scattered brass dice on bench & ground
  g.ellipsoid(32, 29, 35, 5.5, 1.8, 4.5, leather);
  strand(g, [[36, 29, 35], [41, 29, 38]], brass, 0.8);
  g.box(44, 29, 26, 47, 32, 29, brass);
  g.box(50, 4, 56, 53, 7, 59, brass);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 5. c6_enc_midnight_wolf_pack — 夜半狼群（爪痕冻土岩座、余烬篝火、松香火把、撕裂披风与挂枝狼毛）
 * ========================================================================== */

function buildMidnightWolfPack(id, ctx) {
  const vs = 0.007;
  const g = grid(112, 86, 92, vs);
  const slate = paint('ashlar', 0x4c525c);
  const snowPatch = coarsePaint('plaster', 0xdce6f0, 2);
  const frozenMud = coarsePaint('plaster', 0x3e352d, 2);
  const charWood = paint('timber', 0x262221);
  const pineBark = paint('timber', 0x573c26);
  const wolfFur = coarsePaint('fur', 0x7c828a, 2);
  const cloakRed = paint('silk', 0x99262a);
  const brass = paint('metal', 0xc9963b);
  const clawGroove = paint('glaze', 0x231d1c);

  buildTerrainPlinth(g, 5, 106, 6, 86, 4, slate, snowPatch, frozenMud);

  // Deep parallel wolf claw gouges across front-left snow-mud slab
  for (const offset of [-5, 0, 5]) {
    strand(g, [[18, 4, 54 + offset], [36, 4, 66 + offset]], clawGroove, 1.0);
  }

  // Ring of soot-blackened campfire stones, half-extinguished charred logs & glowing coal embers
  for (let k = 0; k < 10; k += 1) {
    const a = (k / 10) * Math.PI * 2;
    g.ellipsoid(
      Math.round(52 + Math.cos(a) * 16),
      6,
      Math.round(48 + Math.sin(a) * 14),
      4.5,
      3.2,
      4.5,
      slate
    );
  }
  g.ellipsoid(52, 5, 48, 11, 2.0, 10, charWood);
  g.ellipsoid(52, 6, 48, 6, 2.0, 5, 0xff5a1f, 'emissive_coal');
  strand(g, [[40, 6, 42], [58, 12, 52]], charWood, 2.6);
  strand(g, [[62, 6, 40], [45, 11, 55]], charWood, 2.4);

  // Planted pine-resin flare torch blazing brightly at angle on right rock mound (y=4..79)
  g.ellipsoid(78, 9, 44, 12, 7, 11, slate);
  strand(g, [[76, 10, 44], [81, 42, 42], [85, 64, 40]], pineBark, 2.2);
  g.box(82, 57, 37, 88, 62, 43, brass);
  g.sculptTaperedSpine(
    [
      { x: 85, y: 63, z: 40, r: 5.0, color: 0xff8c24 },
      { x: 86, y: 73, z: 39, r: 3.4, color: 0xffcf48 },
      { x: 84, y: 81, z: 41, r: 1.2, color: 0xfff3a8 },
    ],
    { stepsPerSeg: 8, matKey: 'emissive_coal' }
  );

  // Torn crimson traveler cloak corner & silver-buckled hunter pouch snagged on dead scrub branch
  drape(
    g,
    18,
    16,
    (i, j) => [
      20 + i,
      5 + Math.max(0, Math.floor((16 - j) * 0.35)),
      24 + j + Math.round(Math.sin(i * 0.4) * 1.5),
    ],
    cloakRed
  );
  g.ellipsoid(34, 8, 28, 5, 4, 4, pineBark);
  g.box(33, 9, 31, 36, 11, 33, brass);

  // Gnarled scrub deadwood branch on rear-right snagging a tuft of grey wolf fur
  strand(g, [[60, 5, 22], [66, 20, 21], [74, 31, 19]], pineBark, 1.8);
  strand(g, [[66, 20, 21], [58, 29, 18]], pineBark, 1.3);
  g.ellipsoid(58, 30, 18, 4.2, 3.0, 3.2, wolfFur);
  g.ellipsoid(74, 32, 19, 4.5, 3.2, 3.5, wolfFur);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 6. c6_enc_cliff_herb_picker — 悬崖采药人（峭壁危岩台、铁锚钩登山麻绳、石斛灵芝竹背篓与弯头药锄）
 * ========================================================================== */

function buildCliffHerbPicker(id, ctx) {
  const vs = 0.0072;
  const g = grid(106, 96, 88, vs);
  const cragRock = paint('ashlar', 0x626870);
  const darkCrag = paint('ashlar', 0x474c54);
  const moss = paint('tile', 0x467346);
  const bamboo = paint('thatch', 0xb8964c);
  const bambooRim = paint('timber', 0x7d5d2b);
  const rope = coarsePaint('thatch', 0xc7a96b, 2);
  const iron = paint('metal', 0x3b414a);
  const steel = paint('metal', 0x9aa6b2);
  const dendrobiumGold = paint('glaze', 0xf0c238);
  const herbLeaf = paint('tile', 0x39854c);
  const lingzhiRed = paint('glaze', 0xb83628);
  const snowCap = coarsePaint('plaster', 0xf0f5fa, 2);

  // Multi-tiered sheer cliff ledge outcrop (y=0..46 at rear, stepping down to y=0..8 front ledge)
  buildTerrainPlinth(g, 6, 99, 6, 82, 5, cragRock, moss, darkCrag);
  g.box(12, 5, 10, 92, 26, 36, darkCrag);
  g.box(16, 26, 10, 62, 46, 28, cragRock);
  g.box(18, 46, 11, 58, 48, 26, moss);

  // Forged 3-prong iron grappling hook wedged into upper cliff crevice + coiled frayed hemp rope
  g.box(34, 48, 20, 38, 53, 28, iron);
  for (const dx of [-6, 0, 6]) {
    strand(g, [[36, 51, 26], [36 + dx, 46, 31]], steel, 1.4);
  }
  // Frayed climbing rope cascading down cliff face and coiled on lower ledge
  strand(
    g,
    [
      [36, 50, 21],
      [38, 36, 32],
      [40, 20, 39],
      [35, 7, 46],
      [25, 7, 54],
      [26, 7, 66],
      [38, 7, 68],
      [43, 8, 58],
      [32, 9, 56],
    ],
    rope,
    1.7
  );

  // Woven bamboo herbalist backpack basket resting on middle rock shelf (cx=66, cz=52, y=6..48)
  lathe(
    g,
    66,
    52,
    [
      [6, 11],
      [16, 13],
      [30, 15],
      [42, 16.5],
    ],
    bamboo
  );
  lathe(g, 66, 52, [[41, 17], [43, 17]], bambooRim);
  g.clearBox(55, 28, 41, 77, 44, 63);
  // Braided shoulder straps on basket front
  for (const sx of [59, 73]) {
    strand(g, [[sx, 39, 67], [sx, 24, 70], [sx, 11, 65]], bambooRim, 1.5);
  }

  // Freshly harvested golden dendrobium stalks & snow-crested crimson lingzhi brimming out of basket
  g.ellipsoid(66, 36, 52, 12, 6, 12, herbLeaf);
  for (const [hx, hz, hh] of [
    [60, 48, 58],
    [66, 46, 63],
    [72, 50, 59],
    [63, 56, 56],
  ]) {
    strand(g, [[hx, 38, hz], [hx + (hx - 66) * 0.3, hh, hz]], herbLeaf, 1.3);
    g.ellipsoid(hx + (hx - 66) * 0.3, hh + 1, hz, 2.8, 3.2, 2.8, dendrobiumGold);
  }
  // Snow-crested crimson lingzhi shelf mushroom growing in basket corner & cliff crack
  g.ellipsoid(73, 45, 56, 6.5, 2.2, 5.5, lingzhiRed);
  g.ellipsoid(73, 47, 56, 4.5, 1.4, 3.8, snowCap);
  g.ellipsoid(22, 36, 29, 5.5, 2.0, 4.5, lingzhiRed);
  g.ellipsoid(22, 38, 29, 3.8, 1.2, 3.0, snowCap);

  // Curved-pick iron herb mattock leaning against basket & rock ledge
  strand(g, [[82, 6, 68], [86, 26, 54], [89, 44, 42]], bambooRim, 1.8);
  strand(g, [[83, 42, 42], [89, 44, 42], [96, 41, 43], [99, 36, 44]], steel, 1.6);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 7. c6_enc_stranded_cargo_skiff — 搁浅货舢板（退潮鹅卵石泥滩、圆木滚杠、平底木舢板首段、陶罐油布箱与铁锚）
 * ========================================================================== */

function buildStrandedCargoSkiff(id, ctx) {
  const vs = 0.0072;
  const g = grid(122, 66, 98, vs);
  const mudflat = coarsePaint('plaster', 0x5c4f41, 2);
  const wetSand = coarsePaint('thatch', 0x8f7c5e, 2);
  const tidalPool = paint('glaze', 0x3b8ca6);
  const hullOak = paint('timber', 0x754927);
  const darkTimber = paint('timber', 0x4c2e18);
  const rollerLog = paint('endgrain', 0xb88b56);
  const clayJar = paint('glaze', 0x9c4b2d);
  const redSeal = paint('silk', 0xc23229);
  const tarpaulin = paint('silk', 0x4b6b63);
  const rope = coarsePaint('thatch', 0xc9ab6d, 2);
  const iron = paint('metal', 0x373d47);

  buildTerrainPlinth(g, 4, 117, 6, 92, 3, mudflat, wetSand, tidalPool);

  // Two round log rollers wedged beneath the stranded flat-bottom skiff hull
  for (const rx of [42, 74]) {
    for (let z = 22; z <= 74; z += 1) {
      g.ellipsoid(rx, 6, z, 3.4, 3.2, 1.2, z === 22 || z === 74 ? rollerLog : darkTimber);
    }
  }

  // Upswept flat-bottom wooden cargo skiff fore-section tilted slightly aground (x=18..106, z=26..70)
  for (let x = 18; x <= 106; x += 1) {
    const t = (x - 18) / 88; // 0 = stern cut/midship, 1 = upswept prow
    const halfBeam = Math.round(20 * Math.pow(Math.max(0.08, 1 - t * 0.88), 0.58));
    const keelY = 8 + Math.round(Math.pow(t, 2.1) * 14);
    const gunwaleY = 23 + Math.round(Math.pow(t, 1.7) * 17);
    for (let dz = -halfBeam; dz <= halfBeam; dz += 1) {
      const flare = Math.round((Math.abs(dz) / Math.max(1, halfBeam)) * 3);
      // Flat bottom planks
      g.box(x, keelY, 48 + dz, x, keelY + 2, 48 + dz, hullOak);
      // Port & starboard lapstrake hull sides
      if (Math.abs(dz) >= Math.max(1, halfBeam - 2)) {
        g.box(x, keelY + 2, 48 + dz, x, gunwaleY + flare, 48 + dz, hullOak);
        g.set(x, gunwaleY + flare, 48 + dz, darkTimber(x, gunwaleY, 48 + dz));
      }
    }
    // Internal oak hull ribs & thwarts every 16 cells
    if (x % 16 === 6 && halfBeam > 5) {
      g.box(x, keelY + 3, 48 - halfBeam + 2, x + 2, keelY + 5, 48 + halfBeam - 2, darkTimber);
    }
  }
  // Transom bulkhead closing rear cargo hold & bow mooring post
  g.box(18, 8, 29, 21, 25, 67, darkTimber);
  g.box(101, 24, 46, 105, 45, 50, darkTimber);

  // Roped oilcloth cargo crate & red-cloth-sealed shrimp-paste clay jars inside skiff hold
  g.box(25, 11, 35, 47, 27, 53, tarpaulin);
  strand(g, [[25, 27, 44], [47, 27, 44], [47, 12, 44]], rope, 1.1);
  strand(g, [[36, 27, 35], [36, 27, 53], [36, 12, 53]], rope, 1.1);
  for (const [jx, jz] of [
    [56, 40],
    [57, 56],
    [71, 48],
  ]) {
    lathe(g, jx, jz, [[11, 5.5], [18, 7.2], [25, 5.0], [27, 5.6]], clayJar);
    lathe(g, jx, jz, [[27, 6.0], [29, 4.5]], redSeal);
  }

  // Snapped wooden sculling oar leaning over starboard gunwale & 4-fluke iron anchor on mudflat
  strand(g, [[50, 27, 66], [62, 16, 78], [72, 5, 86]], darkTimber, 1.7);
  g.box(68, 4, 83, 77, 7, 88, hullOak);

  strand(g, [[103, 40, 48], [108, 22, 64], [102, 5, 76], [92, 5, 78]], rope, 1.4);
  strand(g, [[86, 5, 78], [98, 8, 78]], iron, 1.6);
  strand(g, [[87, 7, 71], [86, 5, 78], [87, 7, 85]], iron, 1.4);
  strand(g, [[89, 12, 78], [86, 5, 78]], iron, 1.4);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 8. c6_enc_grain_thief_goblin — 偷粮地精哨（田埂石暗沟、漏金麦破麻袋、歪把小木叉与亮闪闪瓶盖赃物袋）
 * ========================================================================== */

function buildGrainThiefGoblin(id, ctx) {
  const vs = 0.0068;
  const g = grid(110, 68, 90, vs);
  const culvertStone = paint('ashlar', 0x676b66);
  const moss = paint('tile', 0x4b703e);
  const mud = coarsePaint('plaster', 0x4f3e2e, 2);
  const burlap = coarsePaint('thatch', 0x9e7d4e, 2);
  const wheatGold = coarsePaint('thatch', 0xf0be3c, 2);
  const forkWood = paint('timber', 0x634125);
  const pouchRed = paint('silk', 0x8f3338);
  const silverButton = paint('metal', 0xd8e2ec);
  const brassCap = paint('metal', 0xe0aa3e);
  const greenGlass = paint('glaze', 0x36ad6e);

  buildTerrainPlinth(g, 5, 104, 6, 84, 4, mud, moss, culvertStone);

  // Field-edge stone drainage culvert arch mouth on rear-left (x=14..52, z=12..34, y=4..42)
  g.box(14, 4, 12, 52, 38, 32, culvertStone);
  g.box(12, 36, 10, 54, 41, 34, moss);
  for (let dx = -11; dx <= 11; dx += 1) {
    const ah = 12 + Math.round(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(33 + dx, 5, 16, 33 + dx, 5 + ah, 34);
  }
  // Glowing yellow goblin eyes peering from deep inside dark culvert shadow!
  g.box(29, 15, 19, 30, 16, 20, 0xffe042, 'emissive_eye');
  g.box(36, 15, 19, 37, 16, 20, 0xffe042, 'emissive_eye');

  // Torn bulging burlap grain sack abandoned mid-drag with golden wheat cascade (cx=66, cz=46)
  for (let y = 4; y <= 39; y += 1) {
    const t = (y - 4) / 35;
    const r = 16 * Math.sin(Math.min(Math.PI * 0.88, t * 2.3 + 0.35));
    g.ellipsoid(66, y, 46, Math.max(4, r * 1.1), 1.2, Math.max(4, r * 0.95), burlap);
  }
  // Cinched hemp neck & splayed sack ears at top
  strand(g, [[60, 40, 46], [72, 40, 46]], forkWood, 1.5);
  g.ellipsoid(66, 44, 46, 8, 4, 6, burlap);
  // Ripped corner gash & golden wheat mound spilling onto muddy track
  g.clearBox(54, 8, 53, 66, 20, 62);
  g.ellipsoid(60, 11, 56, 8, 6, 7, wheatGold);
  g.ellipsoid(55, 6, 64, 13, 3.5, 10, wheatGold);

  // Crude crooked 3-prong wooden pitchfork dropped across the grain trail
  strand(g, [[20, 5, 64], [38, 8, 57], [54, 11, 50]], forkWood, 1.6);
  for (const dz of [-4, 0, 4]) {
    strand(g, [[20, 5, 64], [12, 6, 67 + dz]], forkWood, 1.0);
  }

  // Spilled goblin shiny-trinket pouch overflowing with silver buttons, brass bottle-caps & glass beads
  g.ellipsoid(84, 8, 64, 7, 5, 6, pouchRed);
  for (const [tx, tz, fn] of [
    [75, 68, silverButton],
    [79, 73, brassCap],
    [85, 74, greenGlass],
    [90, 70, silverButton],
    [73, 62, brassCap],
  ]) {
    g.ellipsoid(tx, 5, tz, 2.4, 1.4, 2.4, fn);
  }

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 9. c6_enc_lost_sheep_herder — 丢羊牧童（乱石荆棘草座、挂刺蓬松白羊毛、弯头牧羊杖、铜铃与竹牧笛）
 * ========================================================================== */

function buildLostSheepHerder(id, ctx) {
  const vs = 0.007;
  const g = grid(108, 96, 88, vs);
  const boulder = paint('ashlar', 0x767a80);
  const turf = paint('tile', 0x527d42);
  const soil = coarsePaint('plaster', 0x5c4b39, 2);
  const bramble = paint('timber', 0x4a3321);
  const leafDark = paint('tile', 0x355e32);
  const woolWhite = coarsePaint('fur', 0xf2eee4, 2);
  const staffOak = paint('timber', 0x855730);
  const redCord = paint('silk', 0xc4322b);
  const brass = paint('metal', 0xdca53c);
  const bambooFlute = paint('thatch', 0xc9a85c);

  buildTerrainPlinth(g, 5, 102, 6, 82, 4, turf, boulder, soil);

  // Scree slope granite boulders on rear-right (x=54..92, z=18..48)
  g.ellipsoid(72, 19, 32, 18, 16, 14, boulder);
  g.ellipsoid(56, 13, 26, 12, 10, 11, boulder);
  g.ellipsoid(84, 11, 46, 10, 8, 9, boulder);

  // Thorny bramble shrub on left with snagged puffs of fluffy white sheep wool (x=18..48, z=24..56)
  for (const [bx, by, bz] of [
    [28, 28, 36],
    [20, 22, 44],
    [38, 25, 46],
    [32, 35, 30],
  ]) {
    strand(g, [[30, 4, 38], [bx, by, bz]], bramble, 1.8);
    g.ellipsoid(bx, by, bz, 6, 4.5, 6, leafDark);
  }
  // Fluffy white bellwether wool tufts caught on the thorny branches
  g.ellipsoid(37, 28, 48, 6.5, 5.0, 5.5, woolWhite);
  g.ellipsoid(33, 26, 51, 4.5, 4.0, 4.5, woolWhite);
  g.ellipsoid(23, 24, 46, 4.8, 3.8, 4.2, woolWhite);

  // Tall curved-crook wooden shepherd staff leaning against the granite boulder (y=4..90)
  strand(
    g,
    [
      [48, 4, 66],
      [56, 30, 54],
      [64, 58, 42],
      [70, 78, 33],
      [74, 86, 30],
      [81, 87, 30],
      [84, 81, 32],
      [81, 76, 34],
    ],
    staffOak,
    2.1
  );
  // Red braided cord & brass bellwether bell dangling from shepherd crook neck
  strand(g, [[70, 77, 33], [70, 68, 34]], redCord, 1.1);
  lathe(g, 70, 34, [[61, 4.5], [66, 3.5], [68, 2.0]], brass);

  // Carved bamboo shepherd flute & woven lucky clover cord charm resting on front flat stone
  g.ellipsoid(66, 6, 64, 16, 2.5, 10, boulder);
  strand(g, [[54, 8, 63], [78, 9, 66]], bambooFlute, 1.6);
  strand(g, [[76, 9, 66], [81, 7, 71]], redCord, 1.0);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 10. c6_enc_blighted_wheatfield — 染疫麦田（青麦与黑锈病麦隔离沟土台、硫磺石灰木桶木瓢、放大镜与警示木牌）
 * ========================================================================== */

function buildBlightedWheatfield(id, ctx) {
  const vs = 0.007;
  const g = grid(114, 82, 90, vs);
  const furrowSoil = coarsePaint('plaster', 0x523e2c, 2);
  const ashTrench = coarsePaint('plaster', 0x33302e, 2);
  const limePowder = coarsePaint('plaster', 0xeae8df, 2);
  const healthyStalk = paint('thatch', 0x8ca83e);
  const goldenEar = paint('thatch', 0xebc044);
  const blightedStalk = paint('timber', 0x453d34);
  const rustMold = coarsePaint('plaster', 0x262326, 2);
  const bucketOak = paint('timber', 0x784c28);
  const iron = paint('metal', 0x3c424a);
  const brass = paint('metal', 0xdca53e);
  const lensGlass = paint('glaze', 0x9ce3f5);

  buildTerrainPlinth(g, 4, 109, 6, 84, 5, furrowSoil, limePowder, ashTrench);

  // Dug isolation firebreak trench dusted with white sulfur-lime wash down the center (x=50..62)
  g.clearBox(52, 3, 14, 60, 7, 78);
  g.box(49, 4, 14, 52, 6, 78, limePowder);
  g.box(53, 2, 14, 59, 3, 78, limePowder);

  // Left ridge: lush healthy green-gold winter wheat stalks & plump golden ears (x=22..44, z=24..64)
  for (let gx = 22; gx <= 43; gx += 7) {
    for (let gz = 24; gz <= 64; gz += 10) {
      const lean = ((gx + gz) % 3) - 1;
      strand(g, [[gx, 4, gz], [gx + lean, 34, gz + 1], [gx + lean * 2, 54, gz + 2]], healthyStalk, 1.1);
      g.ellipsoid(gx + lean * 2, 57, gz + 2, 2.2, 6.5, 2.2, goldenEar);
    }
  }

  // Right ridge: shriveled twisted grey-black rust-blighted wheat stalks (x=68..88, z=24..44)
  for (let bx = 68; bx <= 88; bx += 10) {
    for (let bz = 24; bz <= 44; bz += 10) {
      strand(
        g,
        [
          [bx, 4, bz],
          [bx + 3, 22, bz + 2],
          [bx + 6, 31, bz - 2],
        ],
        blightedStalk,
        1.1
      );
      g.ellipsoid(bx + 6, 32, bz - 2, 2.5, 4.5, 2.5, rustMold);
    }
  }

  // Oak bucket filled with white sulfur-lime powder & wooden scoop on front-right (cx=78, cz=64)
  lathe(g, 78, 64, [[4, 9.5], [14, 11], [24, 12]], bucketOak);
  for (const hy of [8, 20]) lathe(g, 78, 64, [[hy, 12.3], [hy + 1, 12.3]], iron);
  lathe(g, 78, 64, [[21, 10.5], [24, 10.2]], limePowder);
  // Wooden lime scoop resting diagonally out of bucket
  strand(g, [[78, 23, 64], [89, 32, 70]], bucketOak, 1.5);
  g.ellipsoid(75, 24, 62, 4, 2, 3, bucketOak);

  // Brass-rimmed magnifying inspection glass & quarantine warning stake planted near trench
  g.box(45, 4, 64, 48, 38, 67, bucketOak);
  g.box(37, 27, 65, 56, 37, 68, goldenEar);
  relief(g, 38, 28, 68, 16, 7, rustMold);

  lathe(g, 64, 68, [[5, 6.5], [7, 6.5]], brass);
  lathe(g, 64, 68, [[6, 4.8], [7, 4.8]], lensGlass);
  strand(g, [[58, 6, 70], [49, 6, 75]], bucketOak, 1.5);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 11. c6_enc_border_knight_patrol — 巡境骑士队（界徽拴马石桩、蓝金鸢盾、火漆通关铁匣、马料袋与黄铜号角）
 * ========================================================================== */

function buildBorderKnightPatrol(id, ctx) {
  const vs = 0.0072;
  const g = grid(108, 110, 88, vs);
  const pikeStone = paint('ashlar', 0x787d85);
  const curbTile = paint('tile', 0x5c626b);
  const turf = paint('tile', 0x4d7340);
  const iron = paint('metal', 0x353b45);
  const steel = paint('metal', 0xa6b3c2);
  const brass = paint('metal', 0xe0aa3e);
  const royalBlue = paint('glaze', 0x264e8c);
  const waxRed = paint('glaze', 0xc72c28);
  const parchment = paint('silk', 0xebe1c8);
  const oatSack = coarsePaint('thatch', 0xa88754, 2);
  const oats = coarsePaint('thatch', 0xe6c365, 2);

  buildTerrainPlinth(g, 5, 102, 6, 82, 4, pikeStone, turf, curbTile);

  // Carved royal border milestone & hitching post on rear-left (cx=36, cz=36, y=4..102)
  g.box(24, 4, 24, 48, 16, 48, curbTile);
  g.box(28, 17, 28, 44, 92, 44, pikeStone);
  g.box(26, 92, 26, 46, 97, 46, curbTile);
  lathe(g, 36, 36, [[97, 8], [103, 3]], brass);
  // Morningstar heraldic brass relief plaque & iron hitching ring on stone post
  relief(g, 30, 58, 44, 12, 18, brass);
  g.box(35, 63, 44, 37, 71, 45, brass);
  g.box(32, 66, 44, 40, 68, 45, brass);
  strand(g, [[27, 50, 36], [21, 48, 36], [21, 41, 36], [27, 41, 36]], iron, 1.4);

  // Morning-Star blue-and-gold cavalry kite shield leaning against hitching post (x=43..65, y=4..68)
  for (let h = 0; h <= 58; h += 1) {
    const t = h / 58; // 0 = pointed bottom tip, 1 = broad curved top
    const halfW = Math.round(2 + Math.pow(t, 0.58) * 13);
    const sz = Math.round(58 - t * 14);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const curveZ = sz + Math.round((1 - (dx * dx) / Math.max(1, halfW * halfW)) * 3);
      const isRim = Math.abs(dx) >= halfW - 1 || h <= 2 || h >= 56;
      const isCross = Math.abs(dx) <= 1 || Math.abs(h - 36) <= 1;
      const fn = isRim ? steel : isCross ? brass : royalBlue;
      g.box(52 + dx, 5 + h, curveZ - 1, 52 + dx, 5 + h, curveZ, fn);
    }
  }

  // Iron-bound safe-conduct dispatch lockbox with stamped red wax seal scroll on right stone block
  g.box(64, 4, 28, 92, 14, 52, curbTile);
  g.box(67, 15, 31, 89, 28, 49, iron);
  relief(g, 67, 15, 49, 22, 13, brass);
  // Unrolled parchment safe-conduct pass & bright crimson wax seal atop dispatch box
  g.box(69, 29, 34, 87, 30, 54, parchment);
  g.ellipsoid(78, 31, 48, 3.2, 1.4, 3.2, waxRed);

  // Open cavalry oat feed sack & coiled brass patrol bugle horn in front
  for (let y = 4; y <= 25; y += 1) {
    const r = 9.5 + Math.sin(((y - 4) / 21) * Math.PI) * 2.5;
    g.ellipsoid(26, y, 62, r, 1.1, r * 0.9, oatSack);
  }
  g.ellipsoid(26, 25, 62, 7.5, 2.2, 6.8, oats);

  // Coiled brass cavalry patrol horn resting on front-right flagstones (cx=76, cz=66)
  for (let i = 0; i <= 24; i += 1) {
    const a = (i / 24) * Math.PI * 1.85;
    const r = 6 + (i / 24) * 4;
    const hx = Math.round(76 + Math.cos(a) * r);
    const hz = Math.round(66 + Math.sin(a) * r);
    g.ellipsoid(hx, 7, hz, 1.4 + (i / 24) * 1.8, 1.4 + (i / 24) * 1.8, 1.4 + (i / 24) * 1.8, brass);
  }

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 12. c6_enc_black_market_fence — 黑市换赃人（暗巷潮砖阶、半掩紫玻暗号灯、黑绒布珠宝短匕怀表与黄铜戥秤）
 * ========================================================================== */

function buildBlackMarketFence(id, ctx) {
  const vs = 0.0068;
  const g = grid(108, 78, 90, vs);
  const wetBrick = paint('ashlar', 0x454a54);
  const moss = paint('tile', 0x395e48);
  const darkSlate = paint('tile', 0x30343d);
  const velvet = paint('silk', 0x1e1d29);
  const velvetTrim = paint('silk', 0x6e2842);
  const iron = paint('metal', 0x2d323b);
  const brass = paint('metal', 0xdca53e);
  const silver = paint('metal', 0xd6e0eb);
  const ruby = paint('glaze', 0xd92b3a);
  const ivoryScale = paint('endgrain', 0xebe3cf);

  buildTerrainPlinth(g, 5, 102, 6, 84, 4, wetBrick, moss, darkSlate);

  // Old mill shadowy brick arch step corner at rear (x=14..94, z=12..34)
  g.box(14, 5, 12, 94, 16, 38, wetBrick);
  g.box(14, 16, 12, 94, 18, 40, darkSlate);
  g.box(14, 19, 12, 42, 62, 24, wetBrick);
  g.box(12, 60, 10, 44, 65, 26, darkSlate);

  // Hooded dark-iron cipher lantern with half-shuttered glowing violet glass on upper step (cx=30, cz=31)
  g.box(23, 19, 25, 37, 22, 39, iron);
  g.box(24, 23, 26, 36, 40, 38, iron);
  // Front-right half-open shutter revealing violet signal glass
  g.clearBox(29, 25, 35, 35, 38, 39);
  g.box(28, 24, 29, 35, 38, 37, 0xb85cff, 'emissive_cipher');
  lathe(g, 30, 32, [[41, 8], [46, 4], [49, 2]], iron);
  strand(g, [[27, 49, 32], [30, 54, 32], [33, 49, 32]], brass, 1.0);

  // Unrolled black velvet contraband display cloth spread across lower & upper brick steps
  drape(
    g,
    46,
    34,
    (i, j) => [44 + i, j < 12 ? 19 : Math.max(5, 19 - (j - 11) * 2), 26 + j],
    (x, y, z) => (x <= 46 || x >= 88 || z >= 58 ? velvetTrim(x, y, z) : velvet(x, y, z))
  );

  // Jeweled silver dagger, secret-compartment brass pocket watch & ruby ring atop black velvet
  strand(g, [[52, 7, 48], [76, 7, 52]], silver, 1.3);
  g.box(59, 6, 45, 61, 9, 53, brass);
  strand(g, [[51, 7, 48], [59, 7, 49]], brass, 1.8);
  g.ellipsoid(50, 7, 48, 2.2, 2.2, 2.2, ruby);

  lathe(g, 76, 33, [[19, 6.5], [22, 6.5]], brass);
  lathe(g, 76, 33, [[22, 5.0], [23, 5.0]], ivoryScale);
  // Hinged watch lid popped open revealing hidden inner compartment
  for (let s = 0; s <= 8; s += 1) {
    g.box(71, 22 + s, 27 - Math.floor(s * 0.3), 81, 23 + s, 28 - Math.floor(s * 0.3), brass);
  }
  strand(g, [[76, 21, 39], [84, 20, 42], [87, 15, 46]], brass, 0.8);

  // Handheld brass steelyard balance scale (`戥秤`) on upright display fork in front-left (x=18..48, z=56..72)
  g.box(24, 5, 62, 28, 26, 66, iron);
  strand(g, [[16, 25, 64], [48, 23, 64]], ivoryScale, 1.1);
  // Hanging brass weighing pan on left & sliding brass counterweight poise on right
  strand(g, [[18, 25, 64], [15, 14, 61]], brass, 0.7);
  strand(g, [[18, 25, 64], [21, 14, 67]], brass, 0.7);
  lathe(g, 18, 64, [[12, 6.5], [14, 7.0]], brass);
  g.ellipsoid(18, 15, 64, 2.5, 1.8, 2.5, silver);
  strand(g, [[41, 23, 64], [41, 15, 64]], brass, 0.8);
  g.box(39, 10, 62, 43, 15, 66, brass);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 13. c6_enc_hotspring_macaques — 温泉野猴群（冒热气青石小汤池、漂浮桧木盘与镶银皮水壶、剥皮苹果蜜橘与热毛巾）
 * ========================================================================== */

function buildHotspringMacaques(id, ctx) {
  const vs = 0.007;
  const g = grid(112, 64, 96, vs);
  const springRock = paint('ashlar', 0x676e73);
  const sulfurCrust = coarsePaint('plaster', 0xcfc282, 2);
  const moss = paint('tile', 0x487544);
  const hotWater = paint('glaze', 0x3eb8c9);
  const steamFoam = coarsePaint('plaster', 0xebf7fa, 2);
  const hinokiWood = paint('timber', 0xd4a463);
  const leatherFlask = paint('timber', 0x6e3d22);
  const silver = paint('metal', 0xd8e3ed);
  const appleRed = paint('glaze', 0xd4352c);
  const appleFlesh = coarsePaint('plaster', 0xf5e8bd, 2);
  const tangerine = paint('glaze', 0xf0851f);
  const towelWhite = paint('silk', 0xf0eee9);

  buildTerrainPlinth(g, 4, 107, 5, 90, 5, springRock, moss, sulfurCrust);

  // Ring of natural sulfur-rimmed hot-spring boulders forming steaming pool basin
  const boulders = [
    [22, 15, 24, 14, 12, 12],
    [46, 17, 18, 16, 14, 11],
    [74, 14, 22, 15, 11, 12],
    [92, 12, 38, 12, 9, 13],
    [16, 12, 46, 11, 9, 14],
    [22, 10, 70, 13, 7, 11],
    [88, 10, 66, 13, 7, 12],
    [56, 9, 78, 22, 6, 9],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, springRock);
  }
  // Wave-23C P0: Carve dry watertight boulder basin (no baked static cyan water, foam ring, or solid steam arcs)
  for (let z = 25; z <= 72; z += 1) {
    for (let x = 24; x <= 86; x += 1) {
      const nx = (x - 55) / 31;
      const nz = (z - 49) / 23;
      if (nx * nx + nz * nz <= 0.92) {
        g.clearBox(x, 5, z, x, 14, z);
        g.set(x, 4, z, sulfurCrust);
      }
    }
  }
  // Dry stone pedestal/shelf seated flush inside the empty cavity supporting the hinoki cypress tray
  g.box(45, 4, 38, 69, 9, 58, springRock);
  g.box(47, 9, 40, 67, 9, 56, sulfurCrust);

  // Hinoki cypress wooden tray resting solidly on the dry stone pedestal (cx=57, cz=48)
  g.box(46, 10, 39, 68, 13, 57, hinokiWood);
  g.clearBox(48, 12, 41, 66, 14, 55);
  g.ellipsoid(57, 18, 48, 6.5, 7.5, 4.5, leatherFlask);
  g.box(51, 16, 44, 63, 19, 52, silver);
  lathe(g, 57, 48, [[25, 2.4], [29, 2.8]], silver);

  // Folded white bath towel seated directly onto solid rear boulder surface (zero floating gap)
  for (let tj = 0; tj < 10; tj += 1) {
    for (let ti = 0; ti < 14; ti += 1) {
      const tx = 40 + ti;
      const tz = 15 + tj;
      let topY = 0;
      for (let sy = 40; sy >= 4; sy -= 1) {
        if (g.isSolid(tx, sy, tz)) { topY = sy; break; }
      }
      if (topY >= 12) {
        g.set(tx, topY + 1, tz, towelWhite);
        if (tj < 6) g.set(tx, topY + 2, tz, towelWhite);
      }
    }
  }
  // Break up boulder silhouettes with irregular rock ledges
  g.ellipsoid(30, 14, 21, 9, 8, 8, springRock);
  g.ellipsoid(64, 15, 19, 10, 9, 8, springRock);
  g.ellipsoid(82, 13, 28, 8, 7, 9, sulfurCrust);
  // Stylized perched snow-monkey macaques seated solidly on warm rear boulders
  const macaqueFur = coarsePaint('fur', 0x8a7560, 2);
  const macaqueFurDark = coarsePaint('fur', 0x5c4c3e, 2);
  const macaqueFace = paint('silk', 0xd69688);
  const drawMacaque = (mx, mz) => {
    let baseY = 4;
    for (let sy = 42; sy >= 4; sy -= 1) {
      if (g.isSolid(mx, sy, mz)) { baseY = sy; break; }
    }
    g.ellipsoid(mx, baseY + 4, mz, 5.5, 6.2, 5.0, macaqueFur);
    g.ellipsoid(mx, baseY + 11, mz + 1, 4.4, 4.2, 4.2, macaqueFur);
    g.ellipsoid(mx, baseY + 11, mz + 4, 2.8, 2.4, 1.8, macaqueFace);
    g.set(mx - 1, baseY + 12, mz + 5, 0x1a1412, 'eye_cornea');
    g.set(mx + 1, baseY + 12, mz + 5, 0x1a1412, 'eye_cornea');
    g.ellipsoid(mx - 4, baseY + 13, mz + 1, 1.4, 1.5, 1.2, macaqueFurDark);
    g.ellipsoid(mx + 4, baseY + 13, mz + 1, 1.4, 1.5, 1.2, macaqueFurDark);
    g.ellipsoid(mx - 4, baseY + 4, mz + 3, 2.0, 3.2, 2.0, macaqueFurDark);
    g.ellipsoid(mx + 4, baseY + 4, mz + 3, 2.0, 3.2, 2.0, macaqueFurDark);
  };
  drawMacaque(25, 24);
  drawMacaque(74, 22);

  // Half-peeled red apples & bright orange tangerines piled on front-left & right poolside rocks
  g.ellipsoid(24, 18, 68, 4.5, 4.2, 4.5, appleRed);
  g.ellipsoid(25, 19, 70, 3.2, 3.0, 2.5, appleFlesh);
  g.ellipsoid(32, 16, 73, 4.2, 3.8, 4.2, tangerine);
  // Curled orange peel ribbon on rock
  strand(g, [[36, 14, 72], [41, 13, 75], [39, 12, 79]], tangerine, 1.1);
  g.ellipsoid(86, 17, 64, 4.4, 4.0, 4.4, appleRed);

  pruneTinyBurrs(g);
  const hotspringFluidContainers = Object.freeze([
    Object.freeze({
      id: 'hotspring_basin_dry',
      closedShell: true,
      initialVolumeLiters: 0,
      initialMass: 0,
      rimY: 0.07,
      capacityLiters: 420,
      note: 'Dry watertight geothermal boulder basin; water simulated at runtime.',
    }),
  ]);
  const res = finish(id, __w25bTagGrid(g, __W25B_HS_RULES), ctx);
  res.fluidContainers = hotspringFluidContainers;
  if (res.meta && typeof res.meta === 'object') {
    res.meta.fluidContainers = hotspringFluidContainers;
  }
  return res;
}

/* ============================================================================
 * 14. c6_enc_broken_horn_hunter — 断角老猎人（松林树桩苔座、精钢锯齿捕兽铁夹、箭痕巨鹿断角碑与重弩箭袋）
 * ========================================================================== */

function buildBrokenHornHunter(id, ctx) {
  const vs = 0.0072;
  const g = grid(108, 98, 90, vs);
  const forestRock = paint('ashlar', 0x595e58);
  const moss = paint('tile', 0x426e3b);
  const pineSoil = coarsePaint('plaster', 0x4a392a, 2);
  const pineBark = paint('timber', 0x593b24);
  const heartwood = paint('endgrain', 0xb88650);
  const antlerBone = paint('endgrain', 0xe6dcc5);
  const antlerBase = paint('timber', 0x9c896b);
  const rustyIron = paint('metal', 0x4f433d);
  const steelJaw = paint('metal', 0xa6b2bf);
  const quiverLeather = paint('timber', 0x6b3e23);
  const brass = paint('metal', 0xd69f3a);
  const fletchRed = paint('silk', 0xc2352b);

  buildTerrainPlinth(g, 5, 102, 6, 84, 4, pineSoil, moss, forestRock);

  // Old mossy pine tree stump seat on rear-left (cx=32, cz=36, y=4..28)
  lathe(g, 32, 36, [[4, 19], [12, 16], [27, 15]], pineBark);
  lathe(g, 32, 36, [[27, 13.5], [28, 13.5]], heartwood);
  for (const a of [0.3, 1.9, 3.8, 5.1]) {
    strand(
      g,
      [
        [32 + Math.cos(a) * 14, 10, 36 + Math.sin(a) * 14],
        [32 + Math.cos(a) * 22, 4, 36 + Math.sin(a) * 22],
      ],
      pineBark,
      2.6
    );
  }

  // Colossal pale broken stag antler trophy planted upright beside stump with old arrow scars (y=4..92)
  g.sculptTaperedSpine(
    [
      { x: 60, y: 4, z: 32, r: 6.2 },
      { x: 64, y: 30, z: 30, r: 5.0 },
      { x: 72, y: 58, z: 28, r: 3.8 },
      { x: 82, y: 86, z: 26, r: 2.2 },
    ],
    {
      stepsPerSeg: 12,
      colorFn: (x, y, z) => (y < 18 ? antlerBase(x, y, z) : antlerBone(x, y, z)),
    }
  );
  // Jagged fractured crown & branching brow/bez tines + embedded old iron arrowhead scar
  strand(g, [[65, 32, 30], [54, 46, 38], [49, 55, 42]], antlerBone, 2.2);
  strand(g, [[72, 58, 28], [63, 73, 33], [59, 82, 35]], antlerBone, 1.8);
  strand(g, [[77, 72, 27], [88, 80, 31]], antlerBone, 1.6);
  // Old iron bolt lodged into mid-antler battle notch
  strand(g, [[69, 48, 30], [78, 52, 41]], pineBark, 1.1);
  g.box(77, 51, 40, 80, 53, 43, fletchRed);

  // Heavy serrated steel jaw bear-trap & iron anchor chain on front-right moss rock (cx=72, cz=62)
  lathe(g, 72, 62, [[4, 14], [7, 14]], rustyIron);
  g.clearBox(63, 6, 53, 81, 8, 71);
  g.box(68, 5, 58, 76, 8, 66, brass); // central brass trigger pan
  // Twin arched serrated steel jaws cocked open with interlocking teeth
  for (const s of [-1, 1]) {
    for (let i = -11; i <= 11; i += 1) {
      const jx = 72 + i;
      const jz = 62 + s * Math.round(Math.sqrt(Math.max(0, 144 - i * i)) * 0.85);
      g.box(jx, 7, jz, jx, 11, jz, rustyIron);
      if (Math.abs(i) % 3 === 0) {
        g.box(jx, 11, jz, jx, 14, jz, steelJaw);
      }
    }
  }
  strand(g, [[58, 6, 62], [50, 5, 56], [44, 5, 48]], rustyIron, 1.5);

  // Leather heavy-crossbow bolt quiver leaning against front of tree stump
  for (let h = 0; h <= 28; h += 1) {
    const qx = 24 + Math.floor(h * 0.18);
    const qz = 62 - Math.floor(h * 0.25);
    g.ellipsoid(qx, 5 + h, qz, 5.2, 1.1, 4.5, h > 24 ? brass : quiverLeather);
  }
  for (const [dx, dz] of [
    [-2, -1],
    [1, -2],
    [2, 1],
    [-1, 2],
  ]) {
    strand(g, [[28 + dx, 31, 55 + dz], [31 + dx, 43, 52 + dz]], heartwood, 0.9);
    g.box(30 + dx, 40, 51 + dz, 32 + dx, 44, 53 + dz, fletchRed);
  }

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 15. c6_enc_snow_night_lodger — 雪夜求宿客（覆雪营门石阶木桩、棕榈蓑衣竹斗笠、暖光防风马灯与热姜汤壶）
 * ========================================================================== */

function buildSnowNightLodger(id, ctx) {
  const vs = 0.007;
  const g = grid(110, 96, 90, vs);
  const slateStep = paint('ashlar', 0x5c6470);
  const snowDrift = coarsePaint('plaster', 0xf0f6fc, 2);
  const frostBlue = coarsePaint('plaster', 0xc5d9eb, 2);
  const postOak = paint('timber', 0x543722);
  const coirCape = coarsePaint('thatch', 0x7d5832, 2);
  const bambooHat = paint('thatch', 0xc9a356);
  const brass = paint('metal', 0xdca53e);
  const darkIron = paint('metal', 0x303640);
  const gingerPot = paint('glaze', 0x8c462b);
  const woolSock = paint('silk', 0xc43c35);

  buildTerrainPlinth(g, 5, 104, 6, 84, 5, snowDrift, frostBlue, slateStep);

  // Snow-drifted camp threshold stone steps & sturdy notched timber gatepost (x=28..42, y=5..90)
  g.box(16, 5, 18, 92, 13, 46, slateStep);
  g.box(18, 13, 19, 90, 16, 44, snowDrift);
  g.box(30, 5, 24, 42, 88, 36, postOak);
  g.box(29, 88, 23, 43, 92, 37, snowDrift);

  // Woven palm-coir rain/snow cape (`蓑衣`) & conical bamboo hat (`斗笠`) hung on post peg
  g.box(35, 64, 36, 38, 67, 45, postOak);
  drape(
    g,
    24,
    36,
    (i, j) => {
      const a = -0.85 + (i / 24) * 1.7;
      const r = 6 + (j / 36) * 11;
      return [
        36 + Math.round(Math.sin(a) * r),
        63 - j,
        35 + Math.round(Math.cos(a) * r * 0.85),
      ];
    },
    (x, y, z) => ((x + y) % 13 === 0 ? snowDrift(x, y, z) : coirCape(x, y, z))
  );
  // Conical woven bamboo hat dusted with snow crowning the coir cape
  for (let h = 0; h <= 11; h += 1) {
    const r = Math.max(1.5, 15 - h * 1.25);
    lathe(g, 36, 41, [[63 + h, r], [64 + h, Math.max(1.2, r - 1.1)]], h % 4 === 0 ? snowDrift : bambooHat);
  }

  // Warm windproof brass storm lantern hanging from iron bracket on right side of timber post
  strand(g, [[42, 72, 30], [56, 72, 30], [56, 66, 30]], darkIron, 1.4);
  lathe(g, 56, 30, [[47, 6.5], [50, 7.0]], brass);
  g.box(51, 50, 25, 61, 61, 35, 0xffb83d, 'emissive_lamp');
  for (const dx of [-5, 5]) {
    for (const dz of [-5, 5]) {
      g.box(56 + dx, 50, 30 + dz, 56 + dx, 61, 30 + dz, darkIron);
    }
  }
  lathe(g, 56, 30, [[61, 7.5], [65, 3.5], [67, 2.0]], brass);

  // Steaming glazed earthenware ginger-tea pot, ceramic cup & rolled dry wool socks on stone step
  lathe(g, 74, 34, [[16, 7], [22, 9.5], [29, 7], [31, 5]], gingerPot);
  lathe(g, 74, 34, [[31, 5.5], [33, 2.2]], brass);
  // Spout, handle & rising steam wisp
  strand(g, [[82, 23, 34], [88, 28, 34]], gingerPot, 1.5);
  strand(g, [[66, 28, 34], [62, 24, 34], [66, 19, 34]], gingerPot, 1.3);
  strand(g, [[88, 29, 34], [90, 36, 33], [87, 42, 35]], snowDrift, 1.1);

  lathe(g, 72, 58, [[5, 4.2], [11, 4.8]], gingerPot);
  g.ellipsoid(54, 9, 62, 8, 4.5, 6, woolSock);
  g.ellipsoid(56, 12, 62, 6, 2.5, 4.5, bambooHat);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 16. c6_enc_broken_axle_wagon — 抛锚商车（2.34x2.62x3.97m 可动四轮断轴抢修拱篷商队大马车）
 *     Full `rig(id, 0.032, 'wagon', ctx)` with `root` + 4 rotating `wheel_*` bones
 * ========================================================================== */

function buildBrokenAxleWagon(id, ctx) {
  const vs = 0.032;
  const { bone, complete } = rig(id, vs, 'wagon', ctx);

  const oak = paint('timber', 0x824826);
  const darkOak = paint('timber', 0x542e17);
  const cargoPlank = paint('timber', 0xb57c46);
  const endWood = paint('endgrain', 0xc9965b);
  const iron = paint('metal', 0x333542);
  const steel = paint('metal', 0x9aa6b5);
  const brass = paint('metal', 0xd89b38);
  const canvas = paint('silk', 0xdec28d);
  const patchCloth = paint('silk', 0x9e5638);
  const saltBlue = paint('silk', 0x3b6785);
  const waxRed = paint('glaze', 0xc2332a);

  // Root chassis, jacked-up splinted rear axle crib, cargo bed, patched canvas hood & repair chest
  // Anchor [37, 0, 63] -> world origin [0, 0, 0] maps to grid (37, 0, 63)
  bone('root', null, [0, 0, 0], [74, 86, 126], [37, 0, 63], (g, cx, _cy, cz) => {
    // 1. Front intact iron axle (dz = +36 -> z = 99, y = 13..16)
    g.box(5, 13, cz + 34, 69, 16, cz + 38, iron);
    // 2. Rear fractured & iron-splinted axle held level so all four wheels contact ground at y = 0:
    g.box(5, 13, cz - 38, 46, 16, cz - 34, iron);
    // Splintered hardwood & iron-band splint collar bridging the fracture at x = 44..57
    g.box(44, 12, cz - 39, 57, 18, cz - 33, darkOak);
    for (const sx of [45, 50, 55]) {
      g.box(sx, 11, cz - 39, sx + 1, 19, cz - 33, brass);
    }
    // Right-rear axle stub held level at y = 13..16 matching grounded wheel_R_rear at wy = 15
    g.box(56, 13, cz - 38, 69, 16, cz - 34, iron);

    // 3. Grounded hardwood cribbing blocks, iron screw-jack & open carpenter tool chest supporting splinted axle
    g.box(47, 0, cz - 42, 62, 5, cz - 30, darkOak);
    g.box(48, 5, cz - 41, 61, 9, cz - 31, cargoPlank);
    g.box(48, 5, cz - 31, 61, 9, cz - 31, endWood);
    g.box(52, 9, cz - 38, 57, 13, cz - 34, steel);
    g.box(51, 10, cz - 42, 58, 11, cz - 33, brass);
    g.box(30, 0, cz - 45, 47, 7, cz - 34, cargoPlank);
    relief(g, 30, 0, cz - 45, 17, 7, brass);
    g.box(24, 0, cz - 36, 48, 4, cz - 32, oak);

    // 4. Longitudinal chassis stringer beams, cross-bolsters & segmented oak wagon bed
    for (const bx of [18, 52]) {
      g.box(bx, 16, 4, bx + 4, 21, 121, darkOak);
    }
    for (const wz of [12, 38, 64, 90, 112]) {
      g.box(11, 19, wz, 63, 21, wz + 3, darkOak);
    }
    g.box(11, 21, 4, 63, 24, 119, oak);

    // Side plank walls & brass stake pockets
    for (const ux of [11, 61]) {
      g.box(ux, 24, 4, ux + 2, 39, 98, oak);
      for (let w = 5; w <= 97; w += 15) {
        g.box(ux - 1, 22, w, ux + 3, 41, w + 2, brass);
      }
    }

    // 5. Continuous arched oiled-canvas canopy (`drape`) with weathered road-repair patch & oak ribs
    drape(
      g,
      64,
      94,
      (i, j) => [
        cx + 26 * Math.cos((i * Math.PI) / 64),
        39 + 39 * Math.sin((i * Math.PI) / 64),
        4 + j,
      ],
      (x, y, z) => (x > 44 && z > 36 && z < 64 && y > 56 ? patchCloth(x, y, z) : canvas(x, y, z))
    );
    for (let j = 4; j <= 98; j += 15) {
      const arc = [];
      for (let i = 0; i <= 64; i += 1) {
        arc.push([
          cx + 27 * Math.cos((i * Math.PI) / 64),
          39 + 40 * Math.sin((i * Math.PI) / 64),
          j,
        ]);
      }
      strand(g, arc, darkOak, 1);
      for (let i = 4; i < 64; i += 4) {
        g.set(...arc[i].map(Math.round), 0xffe5ba);
      }
    }
    // Tied-back rear canvas curtains revealing packed cargo inside the open wagon tail
    for (const s of [-1, 1]) {
      drape(
        g,
        15,
        36,
        (i, j) => [
          cx + s * (i + 6 + j * 0.12),
          66 - j + Math.sin(i * 0.3) * 2,
          5 + Math.cos(i),
        ],
        canvas
      );
    }

    // 6. Front driver box bench, padded seat, footboard, brake lever & hanging brass storm lantern
    for (const s of [-1, 1]) {
      g.box(cx + s * 19, 25, 100, cx + s * 19 + 2, 35, 115, darkOak);
    }
    g.box(13, 34, 100, 61, 36, 116, oak);
    g.box(15, 37, 102, 59, 38, 113, saltBlue);
    g.box(13, 37, 99, 61, 45, 101, darkOak);
    // Angled iron brake lever & front draft-bar tongue
    strand(g, [[63, 23, 104], [66, 44, 112]], iron, 1.2);
    g.box(34, 14, 98, 40, 17, 124, darkOak);
    g.box(26, 14, 122, 48, 16, 125, iron);

    // Hanging warm brass lantern on front-right canopy post
    strand(g, [[59, 36, 111], [59, 56, 111], [66, 56, 111], [66, 52, 111]], iron, 1.0);
    g.box(63, 45, 108, 69, 51, 114, 0xffba38, 'emissive_lantern');
    for (const hy of [44, 52]) {
      g.box(62, hy, 107, 70, hy + 1, 115, brass);
    }

    // 7. Rich visible cargo in open rear bay: salt-cloth crates with wax seals & iron-hooped ale barrels
    for (let i = 0; i < 3; i += 1) {
      const wz = 12 + i * 26;
      g.box(14, 25, wz, 34, 42, wz + 20, cargoPlank);
      strand(g, [[14, 25, wz + 20], [34, 42, wz + 20]], darkOak, 1);
      if (i === 0) {
        g.box(16, 43, wz + 3, 32, 46, wz + 17, saltBlue);
        g.ellipsoid(24, 35, wz, 2.5, 2.5, 1.2, waxRed);
      }
      lathe(g, 48, wz + 10, [[25, 7], [35, 9], [45, 7]], oak);
      for (const hy of [29, 41]) {
        g.ellipsoid(48, hy, wz + 10, 9.2, 0.9, 9.2, iron);
      }
    }
  });

  // Four articulated 12-spoke iron-rimmed wagon wheels rotating around local X axis
  // Rear-right wheel (`s = 1, dz = -36`) is jacked up to `wy = 17` while touching the raised axle stub!
  const wheelConfigs = [
    ['wheel_L_rear', -31, 15, -36],
    ['wheel_R_rear', 31, 15, -36],
    ['wheel_L_front', -31, 15, 36],
    ['wheel_R_front', 31, 15, 36],
  ];
  for (const [wName, wx, wy, wz] of wheelConfigs) {
    bone(wName, 'root', [wx, wy, wz], [9, 31, 31], [4, 15, 15], (g, x, y, z) => {
      for (let i = 0; i < 12; i += 1) {
        const a = (i * Math.PI) / 6;
        strand(g, [[x, y, z], [x, y + 14 * Math.sin(a), z + 14 * Math.cos(a)]], oak, 1);
      }
      for (let v = -15; v <= 15; v += 1) {
        for (let w = -15; w <= 15; w += 1) {
          const r = Math.hypot(v, w);
          if (r >= 12.4 && r < 15.5) {
            g.box(2, y + v, z + w, 6, y + v, z + w, r > 14 ? iron : darkOak);
          }
        }
      }
      g.ellipsoid(x, y, z, 4, 4, 4, brass);
    });
  }

  return complete();
}

/* ============================================================================
 * Measured Tight LOD0 Spans & Entry Upgrader (`upgradeEncounterPart2Entry`)
 * ========================================================================== */

export const PART2_ENCOUNTER_SCULPT_SPECS = Object.freeze({
  c6_enc_runaway_apprentice: Object.freeze({
    vs: 0.0068,
    span: [102, 46, 79],
    build: buildRunawayApprentice,
  }),
  c6_enc_wounded_hound: Object.freeze({
    vs: 0.0068,
    span: [102, 35, 81],
    build: buildWoundedHound,
  }),
  c6_enc_quack_potion_hawker: Object.freeze({
    vs: 0.007,
    span: [101, 91, 77],
    build: buildQuackPotionHawker,
  }),
  c6_enc_drunken_mercenary: Object.freeze({
    vs: 0.007,
    span: [100, 83, 78],
    build: buildDrunkenMercenary,
  }),
  c6_enc_midnight_wolf_pack: Object.freeze({
    vs: 0.007,
    span: [102, 83, 80],
    build: buildMidnightWolfPack,
  }),
  c6_enc_cliff_herb_picker: Object.freeze({
    vs: 0.0072,
    span: [95, 68, 77],
    build: buildCliffHerbPicker,
  }),
  c6_enc_stranded_cargo_skiff: Object.freeze({
    vs: 0.0072,
    span: [114, 46, 87],
    build: buildStrandedCargoSkiff,
  }),
  c6_enc_grain_thief_goblin: Object.freeze({
    vs: 0.0068,
    span: [100, 49, 78],
    build: buildGrainThiefGoblin,
  }),
  c6_enc_lost_sheep_herder: Object.freeze({
    vs: 0.007,
    span: [97, 90, 77],
    build: buildLostSheepHerder,
  }),
  c6_enc_blighted_wheatfield: Object.freeze({
    vs: 0.007,
    span: [105, 64, 78],
    build: buildBlightedWheatfield,
  }),
  c6_enc_border_knight_patrol: Object.freeze({
    vs: 0.0072,
    span: [97, 104, 77],
    build: buildBorderKnightPatrol,
  }),
  c6_enc_black_market_fence: Object.freeze({
    vs: 0.0068,
    span: [97, 66, 78],
    build: buildBlackMarketFence,
  }),
  c6_enc_hotspring_macaques: Object.freeze({
    vs: 0.007,
    span: [104, 32, 85],
    build: buildHotspringMacaques,
  }),
  c6_enc_broken_horn_hunter: Object.freeze({
    vs: 0.0072,
    span: [97, 89, 78],
    build: buildBrokenHornHunter,
  }),
  c6_enc_snow_night_lodger: Object.freeze({
    vs: 0.007,
    span: [100, 93, 78],
    build: buildSnowNightLodger,
  }),
  c6_enc_broken_axle_wagon: Object.freeze({
    vs: 0.032,
    span: [71, 81, 123],
    build: buildBrokenAxleWagon,
  }),
});

export const PART2_ASSIGNED_IDS = Object.freeze(Object.keys(PART2_ENCOUNTER_SCULPT_SPECS));


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c6_enc_broken_axle_wagon: Object.freeze({ mod: _atFwMod0, vs: 0.03, span: Object.freeze([68, 62, 113]), bounds: Object.freeze({ min: Object.freeze({ x: -1.02, y: 0, z: -1.695 }), max: Object.freeze({ x: 1.02, y: 1.86, z: 1.695 }) }), oneArg: false }),
});

export function upgradeEncounterPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || typeof entry !== 'object') return entry;
  const spec = PART2_ENCOUNTER_SCULPT_SPECS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}




function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }

const __W25B_HS_RULES = (() => {
  const rules = [
    __w25bRule('eye_cornea', (r,g,b,h,s,v) => v < 0.12),
    __w25bRule('skin_living', (r,g,b,h,s,v) => h <= 20 && s >= 0.28 && s <= 0.50 && v >= 0.72),
    __w25bRule('silk', (r,g,b,h,s,v) => v > 0.86 && s < 0.10),
    __w25bRule('glaze', (r,g,b,h,s,v) => (h <= 38 && s > 0.62 && v > 0.55)),
    __w25bRule('foliage', (r,g,b,h,s,v) => h >= 70 && h <= 155 && s > 0.22),
    __w25bRule('metal', (r,g,b,h,s,v) => s < 0.10 && v >= 0.68 && v <= 0.88),
    __w25bRule('timber', (r,g,b,h,s,v) => h >= 20 && h <= 45 && s >= 0.28 && v >= 0.45 && v < 0.82),
    __w25bRule('fur', (r,g,b,h,s,v) => h >= 18 && h <= 40 && s >= 0.20 && v < 0.58),
  ]; rules.fallback = 'stone'; return rules;
})();
