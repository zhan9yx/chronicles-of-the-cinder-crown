/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 06 (Carbon-07):
 * Part 2/2 (remaining 16 roadside infrastructure, ancient highway segments, shrines,
 * milestones, benches, sluices, tea urns & mountain hearths -> 32/32 full-pack V3 closeout).
 */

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
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_01_field_diversion_sluice.js';
import * as _wtHmMod1 from './hm_01_mountain_windbreak_hearth.js';
import * as _wtHmMod2 from './wt_01_roadside_horse_trough.js';

const MAT_LAMP = 'emissive_lamp';
const MAT_COAL = 'emissive_coal';

const bluestone = paint('ashlar', 0x5c6b7c);
const bluestoneDark = paint('tile', 0x3f4a57);
const granite = paint('ashlar', 0xb6bec8);
const graniteWarm = paint('ashlar', 0x999287);
const sandstone = paint('ashlar', 0xb99d78);
const cobble = paint('tile', 0x766f66);
const gravel = paint('thatch', 0x857c70);
const rammedEarth = paint('plaster', 0x70563e);
const darkOak = paint('timber', 0x4b3120);
const weatheredOak = paint('timber', 0x785235);
const pinePlank = paint('timber', 0xa6784b);
const camphorWood = paint('timber', 0x8b5a36);
const bamboo = paint('timber', 0x9fa35c);
const rattan = paint('thatch', 0xb68b4c);
const woodEndgrain = paint('endgrain', 0xb88754);
const roofTile = paint('tile', 0x42505f);
const pineShingle = paint('tile', 0x6b4a31);
const hempRope = paint('thatch', 0xc9a35e);
const forgedIron = paint('metal', 0x31363f);
const burnishedBrass = paint('metal', 0xd19f43);
const copperPatina = paint('metal', 0x427f73);
const porcelainWhite = paint('glaze', 0xe8ecf0);
const porcelainCobalt = paint('glaze', 0x2a4f8e);
const celadonGlaze = paint('glaze', 0x7ba18e);
const rationGlaze = paint('glaze', 0xb96d2b);
const silkIndigo = paint('silk', 0x2d4d7c);
const silkCream = paint('silk', 0xebe0c8);
const silkCrimson = paint('silk', 0xa8322c);
const moss = paint('thatch', 0x49743e);
const vineLeaf = paint('thatch', 0x2f592c);
const clearWater = paint('glaze', 0x3d8fa3);
const waterFoam = paint('plaster', 0xdff2f7);

// 1. Riverbend cypress-pile cantilevered boardwalk segment (<= 1.15m, Y >= 26)
export function buildBendPileBoardwalk(id, ctx = {}) {
  const g = grid(144, 46, 102, 0.0075);

  g.box(8, 0, 8, 135, 3, 93, clearWater);
  for (let z = 8; z <= 42; z += 1) {
    const bankH = 4 + Math.floor((42 - z) * 0.25);
    g.box(8, 0, z, 135, bankH, z, z < 20 ? moss : graniteWarm);
  }
  for (const [fx, fz] of [[34, 58], [72, 72], [108, 60]]) {
    g.box(fx - 6, 3, fz - 1, fx + 6, 3, fz + 1, waterFoam);
  }

  const bays = [
    { x0: 12, x1: 58, zOff: 0 },
    { x0: 50, x1: 96, zOff: 12 },
    { x0: 88, x1: 132, zOff: 24 },
  ];
  const bollardTops = [];

  for (let b = 0; b < bays.length; b += 1) {
    const { x0, x1, zOff } = bays[b];
    const zIn = 28 + zOff;
    const zOut = 58 + zOff;

    for (const px of [x0 + 5, x1 - 5]) {
      for (const pz of [zIn + 3, zOut - 3]) {
        g.box(px - 2, 3, pz - 2, px + 2, 23, pz + 2, darkOak);
        g.box(px - 3, 4, pz - 3, px + 3, 6, pz + 3, forgedIron);
      }
      g.box(px - 2, 21, zIn, px + 2, 23, zOut + 2, weatheredOak);
      strand(g, [[px, 9, zOut - 3], [px, 22, zOut + 2]], darkOak, 1.4);
    }

    for (const sz of [zIn + 3, Math.round((zIn + zOut) * 0.5), zOut - 3]) {
      g.box(x0, 23, sz - 1, x1, 24, sz + 1, darkOak);
    }
    for (let x = x0; x <= x1; x += 1) {
      const seam = x % 6 === 0;
      const mat = seam ? darkOak : (Math.floor(x / 6) % 2 === 0 ? pinePlank : weatheredOak);
      g.box(x, 25, zIn, x, seam ? 26 : 27, zOut, mat);
      if (!seam) {
        g.box(x, 25, zOut + 1, x, 27, zOut + 1, woodEndgrain);
      }
    }

    for (const bx of [x0 + 5, x1 - 5]) {
      const isCenter = b === 1 && bx > 70;
      const topY = isCenter ? 43 : 38;
      g.box(bx - 1, 27, zOut - 2, bx + 1, topY, zOut, darkOak);
      g.box(bx - 2, topY, zOut - 3, bx + 2, topY + 1, zOut + 1, copperPatina);
      bollardTops.push([bx, 36, zOut - 1]);
      if (isCenter) {
        g.box(bx - 1, 41, zOut, bx + 1, 42, zOut + 5, forgedIron);
        g.box(bx - 1, 36, zOut + 3, bx + 1, 40, zOut + 5, 0xffd275, MAT_LAMP);
      }
    }
  }

  for (let i = 1; i < bollardTops.length; i += 1) {
    const p0 = bollardTops[i - 1];
    const p1 = bollardTops[i];
    const mid = [Math.round((p0[0] + p1[0]) * 0.5), 33, Math.round((p0[2] + p1[2]) * 0.5)];
    strand(g, [p0, mid, p1], hempRope, 0.8);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 2. Mossy bluestone ancient post-road layered section with drainage gutter & boundary bollard
export function buildMossyBluestoneRoad(id, ctx = {}) {
  const g = grid(148, 36, 114, 0.0074);

  g.box(6, 0, 6, 141, 4, 107, rammedEarth);
  g.box(8, 5, 6, 139, 9, 107, gravel);
  g.box(14, 10, 6, 133, 12, 107, sandstone);

  for (const gx of [12, 126]) {
    g.box(gx - 4, 8, 6, gx + 9, 16, 107, graniteWarm);
    g.clearBox(gx, 10, 6, gx + 5, 17, 107);
    g.box(gx, 10, 6, gx + 5, 11, 107, clearWater);
    for (let z = 12; z <= 100; z += 18) {
      g.box(gx - 3, 16, z, gx - 1, 17, z + 5, moss);
    }
  }

  for (let z = 6; z <= 107; z += 1) {
    const row = Math.floor(z / 17);
    const zSeam = z % 17 === 0 || z % 17 === 1;
    for (let x = 24; x <= 123; x += 1) {
      const shifted = x + (row % 2) * 13;
      const xSeam = shifted % 26 === 0 || shifted % 26 === 1;
      const camber = Math.round(2 * (1 - Math.pow((x - 73.5) / 52, 2)));
      if (zSeam || xSeam) {
        const mossyJoint = (x * 3 + z * 5) % 4 !== 0;
        g.box(x, 12, z, x, 13 + camber, z, mossyJoint ? moss : bluestoneDark);
      } else {
        const edgeMoss = (x < 31 || x > 116) && ((x + z * 3) % 7 < 2);
        g.box(x, 12, z, x, 15 + camber, z, edgeMoss ? moss : bluestone);
      }
    }
  }

  g.box(22, 12, 6, 25, 19, 107, granite);
  g.box(122, 12, 6, 125, 19, 107, granite);

  g.box(11, 14, 44, 23, 21, 56, graniteWarm);
  g.box(13, 21, 46, 21, 31, 54, granite);
  g.ellipsoid(17, 32, 50, 4.5, 2.5, 4.5, sandstone);
  relief(g, 21, 23, 47, 1, 6, silkCrimson);
  strand(g, [[22, 26, 50], [25, 25, 50], [24, 22, 50], [22, 23, 50]], forgedIron, 0.7);
  g.ellipsoid(13, 18, 60, 5, 3, 5, vineLeaf);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 3. Twin-rutted river-cobble royal highway segment with wheel grooves & shoulder guard bollard
export function buildRuttedCobbleHighway(id, ctx = {}) {
  const g = grid(150, 34, 114, 0.0075);

  g.box(5, 0, 5, 144, 5, 108, rammedEarth);
  g.box(7, 6, 5, 142, 10, 108, gravel);

  for (let z = 5; z <= 108; z += 1) {
    const cobRow = Math.floor(z / 7);
    const zGroove = z % 7 === 0;
    for (let x = 18; x <= 131; x += 1) {
      const crown = Math.round(3.5 * (1 - Math.pow((x - 74.5) / 58, 2)));
      const inLeftRut = Math.abs(x - 51) <= 4;
      const inRightRut = Math.abs(x - 98) <= 4;
      if (inLeftRut || inRightRut) {
        const rutCenter = Math.abs(x - 51) <= 2 || Math.abs(x - 98) <= 2;
        const topY = 11 + crown - (rutCenter ? 3 : 1);
        g.box(x, 10, z, x, topY, z, rutCenter ? bluestoneDark : bluestone);
      } else {
        const xGroove = (x + (cobRow % 2) * 4) % 8 === 0;
        const recess = (zGroove || xGroove) ? -1 : 0;
        g.box(x, 10, z, x, 14 + crown + recess, z, (zGroove || xGroove) ? graniteWarm : cobble);
      }
    }
  }

  for (const sx of [10, 132]) {
    for (let z = 5; z <= 108; z += 1) {
      const joint = z % 16 === 0;
      g.box(sx, 8, z, sx + 7, joint ? 18 : 20, z, joint ? bluestoneDark : granite);
    }
  }
  g.clearBox(122, 11, 44, 131, 16, 62);
  for (let z = 45; z <= 61; z += 3) {
    g.box(122, 12, z, 131, 13, z + 1, forgedIron);
  }

  lathe(g, 14, 32, [[19, 4.5], [27, 4], [31, 2.5]], darkOak);
  g.ellipsoid(14, 25, 32, 4.6, 1.3, 4.6, burnishedBrass);
  g.ellipsoid(14, 21, 32, 4.7, 1.3, 4.7, forgedIron);
  g.ellipsoid(135, 21, 80, 5, 2.5, 6, moss);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 4. Carved winged-wheel white granite royal highway milestone
export function buildCarvedGraniteMilestone(id, ctx = {}) {
  const g = grid(96, 146, 88, 0.0068);
  const cx = 48;
  const cz = 44;

  g.box(10, 0, 10, 86, 8, 78, bluestone);
  g.box(16, 9, 16, 80, 17, 72, graniteWarm);
  g.box(22, 18, 22, 74, 24, 66, granite);
  for (const [mx, mz] of [[14, 15], [81, 16], [15, 72], [80, 70]]) {
    g.ellipsoid(mx, 9, mz, 6, 3, 6, moss);
  }
  g.ellipsoid(17, 12, 71, 2.5, 2.5, 2.5, burnishedBrass);

  for (let y = 25; y <= 136; y += 1) {
    let halfX = 21;
    if (y > 115) {
      const dy = y - 115;
      halfX = Math.round(Math.sqrt(Math.max(0, 21 * 21 - dy * dy)));
    }
    if (halfX <= 0) continue;
    g.box(cx - halfX, y, cz - 13, cx + halfX, y, cz + 13, granite);
    if (y >= 114 && y <= 136) {
      g.box(cx - halfX - 2, y, cz - 15, cx - halfX, y, cz + 15, graniteWarm);
      g.box(cx + halfX, y, cz - 15, cx + halfX + 2, y, cz + 15, graniteWarm);
    }
  }
  g.box(cx - 4, 136, cz - 4, cx + 4, 142, cz + 4, burnishedBrass);

  relief(g, cx - 15, 34, cz + 13, 30, 78, sandstone);
  relief(g, cx - 15, 34, cz - 14, 30, 78, sandstone);

  for (let a = 0; a < 20; a += 1) {
    const rad = (a * Math.PI * 2) / 20;
    g.ellipsoid(Math.round(cx + Math.cos(rad) * 7), Math.round(96 + Math.sin(rad) * 7), cz + 14, 1.3, 1.3, 1.2, burnishedBrass);
  }
  g.ellipsoid(cx, 96, cz + 14, 2.5, 2.5, 1.5, forgedIron);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 7, 97, cz + 14], [cx + s * 16, 104, cz + 14]], burnishedBrass, 1.5);
    strand(g, [[cx + s * 7, 95, cz + 14], [cx + s * 15, 99, cz + 14]], burnishedBrass, 1.2);
    strand(g, [[cx + s * 6, 93, cz + 14], [cx + s * 13, 94, cz + 14]], burnishedBrass, 1.0);
  }

  for (let row = 0; row < 5; row += 1) {
    const ry = 44 + row * 7;
    for (let x = cx - 9; x <= cx + 9; x += 3) {
      if ((x + row) % 2 === 0) g.box(x, ry, cz + 14, x + 1, ry + 3, cz + 14, silkCrimson);
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 5. Shaded traveler resting oak bench with cantilevered pine-shingle eave & pack pegs
export function buildShadedTravelerBench(id, ctx = {}) {
  const g = grid(152, 140, 98, 0.0074);

  g.box(6, 0, 8, 145, 5, 89, bluestone);
  g.box(10, 5, 12, 141, 6, 85, graniteWarm);
  g.ellipsoid(14, 7, 16, 6, 2, 5, moss);
  g.ellipsoid(138, 7, 82, 6, 2, 5, moss);

  for (const lx of [34, 114]) {
    g.box(lx - 5, 7, 36, lx + 5, 24, 68, granite);
    g.box(lx - 7, 16, 34, lx + 7, 19, 70, darkOak);
  }
  g.box(20, 24, 34, 130, 28, 71, pinePlank);
  for (const z of [42, 53, 63]) g.box(20, 28, z, 130, 28, z + 1, weatheredOak);
  for (const bx of [26, 75, 124]) {
    g.box(bx - 2, 28, 33, bx + 2, 52, 37, darkOak);
  }
  g.box(22, 35, 34, 128, 39, 36, weatheredOak);
  g.box(22, 44, 34, 128, 49, 36, pinePlank);

  for (const px of [24, 126]) {
    g.box(px - 4, 7, 20, px + 4, 11, 28, granite);
    g.box(px - 3, 11, 21, px + 3, 114, 27, darkOak);
    g.box(px - 3, 104, 16, px + 3, 109, 78, weatheredOak);
    strand(g, [[px, 70, 26], [px, 90, 48], [px, 105, 70]], darkOak, 2.2);
  }
  g.box(16, 108, 20, 136, 113, 26, darkOak);
  g.box(16, 98, 72, 136, 102, 77, darkOak);

  for (let z = 12; z <= 84; z += 1) {
    const t = (z - 12) / 72;
    const h = Math.round(134 - t * 34);
    const courseStep = Math.floor(z / 6) % 2 === 0 ? 1 : 0;
    const mat = z <= 18 ? copperPatina : (Math.floor(z / 6) % 2 === 0 ? pineShingle : roofTile);
    g.box(12, h - 3, z, 139, h + courseStep, z, mat);
  }

  g.box(129, 76, 23, 136, 78, 25, weatheredOak);
  lathe(g, 134, 24, [[61, 3], [66, 5.5], [70, 2.5], [74, 4], [77, 1.5]], rattan);
  g.ellipsoid(44, 32, 52, 11, 4.5, 6, silkIndigo);
  g.ellipsoid(44, 32, 52, 3, 4.8, 6.3, hempRope);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 6. Four-way iron-hooped oak signpost with dry-stone cairn & wrought-iron weathervane finial
export function buildFourwayWoodSignpost(id, ctx = {}) {
  const g = grid(130, 166, 126, 0.0068);
  const cx = 65;
  const cz = 63;

  for (let y = 0; y <= 25; y += 1) {
    const rad = Math.round(28 - y * 0.62);
    g.ellipsoid(cx, y, cz, rad, 1.5, rad, y < 5 ? bluestone : graniteWarm);
  }
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    g.ellipsoid(
      Math.round(cx + Math.cos(a) * 19),
      8 + (k % 3) * 4,
      Math.round(cz + Math.sin(a) * 19),
      7,
      5,
      7,
      k % 3 === 0 ? moss : cobble
    );
  }

  g.box(cx - 5, 14, cz - 5, cx + 5, 147, cz + 5, darkOak);
  for (const hy of [30, 74, 134]) {
    g.box(cx - 6, hy, cz - 6, cx + 6, hy + 3, cz + 6, forgedIron);
    g.set(cx + 6, hy + 1, cz, burnishedBrass(cx, hy, cz));
    g.set(cx - 6, hy + 1, cz, burnishedBrass(cx, hy, cz));
  }

  for (let dx = 6; dx <= 54; dx += 1) {
    const taper = dx > 44 ? Math.round((54 - dx) * 0.5) : 5;
    g.box(cx + dx, 99 - taper, cz - 1, cx + dx, 99 + taper, cz + 1, pinePlank);
    if (dx >= 12 && dx <= 40 && dx % 5 !== 0) {
      g.set(cx + dx, 99, cz + 2, silkCream(cx + dx, 99, cz));
    }
  }
  strand(g, [[cx + 5, 88, cz], [cx + 18, 94, cz]], forgedIron, 1);

  for (let dx = 6; dx <= 52; dx += 1) {
    const taper = dx > 42 ? Math.round((52 - dx) * 0.5) : 5;
    g.box(cx - dx, 113 - taper, cz - 1, cx - dx, 113 + taper, cz + 1, weatheredOak);
    if (dx >= 12 && dx <= 38 && dx % 4 !== 0) {
      g.set(cx - dx, 113, cz + 2, silkCrimson(cx - dx, 113, cz));
    }
  }
  strand(g, [[cx - 5, 102, cz], [cx - 18, 108, cz]], forgedIron, 1);

  for (let dz = 6; dz <= 51; dz += 1) {
    const taper = dz > 41 ? Math.round((51 - dz) * 0.5) : 5;
    g.box(cx - 1, 125 - taper, cz + dz, cx + 1, 125 + taper, cz + dz, pinePlank);
    if (dz >= 12 && dz <= 38 && dz % 5 !== 0) {
      g.set(cx + 2, 125, cz + dz, silkCream(cx, 125, cz + dz));
    }
  }
  strand(g, [[cx, 120, cz + 32], [cx, 113, cz + 32]], forgedIron, 0);
  lathe(g, cx, cz + 32, [[106, 4], [109, 3], [113, 1.5]], burnishedBrass);

  for (let dz = 6; dz <= 48; dz += 1) {
    const taper = dz > 38 ? Math.round((48 - dz) * 0.5) : 5;
    g.box(cx - 1, 85 - taper, cz - dz, cx + 1, 85 + taper, cz - dz, weatheredOak);
  }
  strand(g, [[cx, 74, cz - 5], [cx, 80, cz - 17]], forgedIron, 1);

  lathe(g, cx, cz, [[147, 7], [150, 4], [155, 2], [164, 1]], forgedIron);
  g.box(cx - 11, 158, cz, cx + 12, 160, cz, burnishedBrass);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 7. Roadside mossy stone wayfarer blessing shrine with copper oil lamp, deity & offering dish
export function buildRoadsideBlessingShrine(id, ctx = {}) {
  const g = grid(106, 148, 98, 0.0068);
  const cx = 53;

  g.box(10, 0, 10, 96, 8, 88, bluestone);
  g.box(16, 9, 15, 90, 17, 84, graniteWarm);
  g.box(22, 18, 20, 84, 24, 74, sandstone);
  g.box(18, 25, 18, 88, 31, 82, granite);
  g.ellipsoid(15, 9, 16, 6, 3, 6, moss);
  g.ellipsoid(90, 9, 82, 7, 3, 6, moss);

  g.box(22, 32, 22, 84, 98, 68, graniteWarm);
  for (const px of [22, 78]) {
    g.box(px, 32, 20, px + 6, 98, 70, granite);
  }
  for (let x = cx - 17; x <= cx + 17; x += 1) {
    const dx = x - cx;
    const archTop = 74 + Math.round(Math.sqrt(Math.max(0, 17 * 17 - dx * dx)));
    g.clearBox(x, 33, 34, x, archTop, 72);
  }

  lathe(
    g,
    cx - 5,
    46,
    [
      [32, 7],
      [36, 5],
      [54, 6],
      [62, 4],
      [68, 5],
      [73, 3],
    ],
    sandstone
  );
  strand(g, [[cx + 2, 33, 48], [cx + 3, 75, 49]], burnishedBrass, 0.9);
  lathe(g, cx + 10, 52, [[32, 4], [36, 2.5], [41, 4.5], [44, 2]], copperPatina);
  g.ellipsoid(cx + 10, 46, 52, 2.2, 3, 2.2, 0xffd166, MAT_LAMP);

  lathe(g, cx - 10, 75, [[32, 6], [34, 7], [35, 5]], celadonGlaze);
  g.ellipsoid(cx - 12, 36, 75, 2.5, 2.2, 2.5, rationGlaze);
  g.ellipsoid(cx - 8, 36, 76, 2.4, 2.2, 2.4, silkCrimson);
  lathe(g, cx + 8, 75, [[32, 3.5], [37, 4.5], [39, 3]], burnishedBrass);

  for (let x = 10; x <= 96; x += 1) {
    const u = Math.abs(x - cx) / 43;
    const h = 99 + Math.round(34 * Math.max(0, 1 - u) + 5 * Math.pow(u, 4));
    for (let z = 12; z <= 84; z += 1) {
      const zFlare = Math.abs(z - 48) > 30 ? 2 : 0;
      const mat = Math.abs(x - cx) <= 2 ? granite : (Math.floor(z / 5) % 2 === 0 ? roofTile : bluestoneDark);
      g.box(x, Math.min(98, h - 4), z, x, h + zFlare, z, mat);
    }
  }
  lathe(g, cx, 48, [[134, 4], [139, 2.5], [144, 4], [147, 1.5]], burnishedBrass);
  strand(g, [[22, 102, 74], [21, 84, 72], [23, 74, 70]], silkCrimson, 1);
  strand(g, [[84, 102, 74], [85, 84, 72], [83, 74, 70]], silkCrimson, 1);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 8. Border-stream checkpoint X-frame timber barrier with red-white warning pole & clearance bell
export function buildBorderStreamWoodBarrier(id, ctx = {}) {
  const g = grid(156, 96, 88, 0.0072);

  g.box(6, 0, 14, 150, 4, 74, gravel);
  g.box(10, 4, 18, 146, 6, 70, bluestone);

  for (const sx of [26, 130]) {
    g.box(sx - 10, 7, 22, sx + 10, 14, 66, graniteWarm);
    g.box(sx - 11, 10, 21, sx + 11, 12, 24, forgedIron);
    g.box(sx - 11, 10, 64, sx + 11, 12, 67, forgedIron);
    strand(g, [[sx - 4, 13, 25], [sx - 4, 74, 61]], darkOak, 2.6);
    strand(g, [[sx + 4, 13, 63], [sx + 4, 74, 27]], darkOak, 2.6);
    g.box(sx - 7, 52, 39, sx + 7, 58, 49, forgedIron);
  }

  for (let x = 4; x <= 152; x += 1) {
    const band = Math.floor((x + 4) / 11) % 2 === 0;
    const endCap = x <= 9 || x >= 147;
    const mat = endCap ? forgedIron : band ? silkCrimson : silkCream;
    g.ellipsoid(x, 61, 44, 1.2, 4, 4, mat);
  }
  g.box(6, 55, 39, 15, 67, 49, forgedIron);
  g.box(128, 74, 26, 132, 88, 30, darkOak);
  g.box(128, 86, 26, 132, 88, 38, forgedIron);
  g.box(128, 79, 35, 132, 85, 39, 0xffcf70, MAT_LAMP);

  for (const cx of [66, 90]) {
    strand(g, [[cx, 57, 44], [cx, 48, 44]], forgedIron, 0.8);
  }
  g.box(60, 26, 42, 96, 48, 46, pinePlank);
  relief(g, 60, 26, 46, 36, 22, forgedIron);
  for (let x = 66; x <= 90; x += 5) {
    g.box(x, 32, 46, x + 2, 42, 47, silkCrimson);
  }
  for (const bx of [48, 108]) {
    strand(g, [[bx, 57, 44], [bx, 49, 44]], forgedIron, 0);
    lathe(g, bx, 44, [[41, 4.5], [45, 3.5], [49, 1.8]], burnishedBrass);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 9. Mountain-pass chiseled anti-slip granite steps with side bollard parapet & drain runnel
export function buildUphillAntislipSteps(id, ctx = {}) {
  const g = grid(116, 88, 144, 0.0074);

  for (let z = 8; z <= 136; z += 1) {
    const t = (136 - z) / 128;
    const bedH = Math.round(7 + t * 34);
    g.box(10, 0, z, 106, bedH, z, z % 9 === 0 ? bluestone : rammedEarth);
  }

  const steps = [
    { z0: 102, z1: 132, yTop: 14 },
    { z0: 72, z1: 103, yTop: 24 },
    { z0: 42, z1: 73, yTop: 34 },
    { z0: 10, z1: 43, yTop: 44 },
  ];
  for (const st of steps) {
    for (let z = st.z0; z <= st.z1; z += 1) {
      const nosing = z >= st.z1 - 2;
      const groove = !nosing && z % 4 === 0;
      for (let x = 28; x <= 90; x += 1) {
        const worn = Math.abs(x - 59) < 12 && groove ? 0 : (groove ? -1 : 0);
        const mat = nosing ? granite : groove ? bluestoneDark : graniteWarm;
        g.box(x, 4, z, x, st.yTop + worn, z, mat);
      }
      g.box(91, 4, z, 104, st.yTop + 3, z, bluestone);
      g.clearBox(94, st.yTop - 2, z, 100, st.yTop + 4, z);
      g.box(94, st.yTop - 3, z, 100, st.yTop - 2, z, clearWater);
    }
  }

  for (let z = 10; z <= 134; z += 1) {
    const t = (134 - z) / 124;
    const wallTop = Math.round(24 + t * 34);
    g.box(14, 4, z, 27, wallTop, z, bluestone);
    g.box(13, wallTop, z, 28, wallTop + 2, z, granite);
  }
  for (const [bz, baseH, topH] of [[124, 14, 52], [18, 44, 85]]) {
    g.box(12, baseH, bz - 7, 29, topH - 8, bz + 7, granite);
    g.box(11, topH - 8, bz - 8, 30, topH - 5, bz + 8, sandstone);
    lathe(g, 20, bz, [[topH - 5, 6], [topH - 1, 4], [topH + 1, 1.5]], burnishedBrass);
  }
  g.ellipsoid(103, 18, 128, 5, 3, 5, moss);
  g.ellipsoid(13, 30, 80, 4, 4, 6, moss);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 10. Broken ancient cloud-scroll carved sandstone parapet with fracture notch & climbing ivy
export function buildBrokenAncientParapet(id, ctx = {}) {
  const g = grid(146, 94, 74, 0.0072);

  g.box(6, 0, 14, 140, 6, 60, bluestoneDark);
  g.box(10, 7, 22, 128, 16, 52, bluestone);
  g.box(102, 6, 48, 134, 15, 64, sandstone);
  g.ellipsoid(118, 16, 56, 8, 2, 5, moss);

  g.box(16, 16, 25, 34, 76, 49, sandstone);
  g.box(14, 74, 23, 36, 79, 51, graniteWarm);
  lathe(g, 25, 37, [[79, 8], [84, 9], [89, 6], [92, 2.5]], sandstone);
  relief(g, 19, 24, 49, 12, 44, granite);

  for (let x = 108; x <= 126; x += 1) {
    for (let z = 25; z <= 49; z += 1) {
      const fracTop = 55 - Math.round((x - 108) * 0.7 + ((z * 3) % 5));
      g.box(x, 16, z, x, fracTop, z, sandstone);
    }
  }

  for (let x = 35; x <= 107; x += 1) {
    const breakLine = x < 68 ? 68 : Math.round(68 - (x - 68) * 0.85 - ((x * 5) % 4));
    const topY = Math.max(24, breakLine);
    g.box(x, 17, 32, x, topY, 42, graniteWarm);
    if (x < 72) {
      g.box(x, 66, 29, x, 71, 45, sandstone);
    }
  }
  relief(g, 40, 24, 42, 28, 34, sandstone);
  strand(g, [[45, 42, 43], [52, 49, 43], [60, 40, 43], [65, 46, 43]], burnishedBrass, 1.2);

  strand(
    g,
    [
      [78, 7, 46],
      [75, 24, 43],
      [79, 44, 42],
      [88, 49, 37],
      [108, 46, 36],
    ],
    vineLeaf,
    1.8
  );
  g.ellipsoid(22, 79, 26, 5, 2.5, 4, moss);
  g.ellipsoid(82, 50, 38, 6, 3, 5, moss);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 11. Night-guide hexagonal umbrella-roofed stone lantern with bamboo-node shaft & warm flame
export function buildNightGuideStoneLantern(id, ctx = {}) {
  const g = grid(76, 148, 76, 0.0072);
  const cx = 38;
  const cz = 38;

  g.box(10, 0, 10, 66, 6, 66, bluestone);
  g.ellipsoid(14, 7, 15, 5, 2, 4, moss);
  g.ellipsoid(61, 7, 60, 5, 2, 5, moss);
  lathe(
    g,
    cx,
    cz,
    [
      [6, 21],
      [12, 18],
      [17, 11],
      [22, 16],
      [28, 12],
    ],
    graniteWarm
  );

  lathe(
    g,
    cx,
    cz,
    [
      [28, 7.5],
      [44, 6.8],
      [47, 9],
      [50, 6.8],
      [65, 6.5],
      [68, 8.8],
      [71, 6.5],
      [83, 7.2],
      [88, 13.5],
      [93, 16],
    ],
    granite
  );

  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3;
    const px = Math.round(cx + Math.cos(a) * 12);
    const pz = Math.round(cz + Math.sin(a) * 12);
    g.box(px - 2, 93, pz - 2, px + 2, 118, pz + 2, graniteWarm);
  }
  lathe(g, cx, cz, [[93, 13], [96, 12]], sandstone);
  lathe(g, cx, cz, [[114, 13], [118, 16]], sandstone);
  lathe(g, cx, cz, [[96, 4.2], [100, 5], [102, 3.5]], burnishedBrass);
  g.ellipsoid(cx, 106, cz, 4, 5, 4, 0xffcf68, MAT_LAMP);

  for (let y = 117; y <= 135; y += 1) {
    const t = (y - 117) / 18;
    const rad = Math.round(24 * (1 - t * 0.74));
    const mat = y <= 118 ? bluestone : granite;
    for (let dx = -rad - 2; dx <= rad + 2; dx += 1) {
      for (let dz = -rad - 2; dz <= rad + 2; dz += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const hexDist = Math.max(az, ax * 0.866 + az * 0.5);
        if (hexDist <= rad) {
          g.set(cx + dx, y, cz + dz, mat(cx + dx, y, cz + dz));
        }
      }
    }
  }
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3 + Math.PI / 6;
    strand(
      g,
      [
        [cx + Math.cos(a) * 19, 119, cz + Math.sin(a) * 19],
        [cx + Math.cos(a) * 26, 123, cz + Math.sin(a) * 26],
      ],
      graniteWarm,
      1.4
    );
  }
  lathe(g, cx, cz, [[134, 7], [138, 4.5], [142, 5.5], [146, 1.5]], sandstone);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 12. Hand-chiseled granite horse-watering trough filled with spring water & iron-ring hitch post
export function buildRoadsideHorseTrough(id, ctx = {}) {
  const g = grid(148, 106, 92, 0.0074);

  g.box(6, 0, 10, 142, 5, 82, cobble);
  g.box(10, 5, 14, 138, 6, 78, bluestone);

  for (const sx of [22, 90]) {
    g.box(sx - 6, 7, 22, sx + 6, 13, 70, bluestoneDark);
  }
  for (let y = 13; y <= 43; y += 1) {
    const batter = Math.floor((y - 13) / 10);
    g.box(13 - batter, y, 24 - batter, 103 + batter, y, 68 + batter, graniteWarm);
  }
  g.clearBox(20, 20, 31, 96, 45, 61);
  g.box(20, 20, 31, 96, 38, 61, clearWater);
  for (const rx of [38, 66, 84]) {
    g.ellipsoid(rx, 38, 46, 7, 1, 5, waterFoam);
  }
  g.clearBox(54, 39, 61, 62, 44, 70);
  g.box(55, 38, 61, 61, 39, 69, waterFoam);

  g.box(102, 7, 36, 134, 14, 56, graniteWarm);
  g.box(113, 14, 37, 129, 86, 55, granite);
  g.box(111, 68, 35, 131, 73, 57, forgedIron);
  g.box(110, 86, 34, 132, 91, 58, sandstone);
  lathe(g, 121, 46, [[91, 8], [97, 9], [102, 5], [104, 2]], sandstone);
  const ringPts = [];
  for (let a = 0; a <= 16; a += 1) {
    const rad = (a * Math.PI * 2) / 16;
    ringPts.push([121 + Math.cos(rad) * 6, 65 + Math.sin(rad) * 6, 59]);
  }
  strand(g, ringPts, forgedIron, 1.1);
  g.box(119, 69, 56, 123, 72, 60, burnishedBrass);
  strand(g, [[121, 59, 59], [116, 42, 62], [104, 38, 58]], hempRope, 1.3);

  lathe(g, 122, 23, [[7, 9], [18, 11], [27, 12]], rattan);
  g.ellipsoid(122, 28, 23, 10, 4, 10, hempRope);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 13. Traveling peddler slanted striped-awning pack stall with rattan basket, dry rations & brass bells
function makeOctantPropW08(baseHex, count = 6) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const d = Math.min(7, i);
    out.push((Math.min(255, r0 + d) << 16) | (Math.min(255, g0 + d) << 8) | Math.min(255, b0 + d));
  }
  return out;
}

function calmCoursePropW08(baseHex, lodLevel = 0, sx = 8, sy = 4, sz = 8) {
  if (lodLevel >= 1) {
    const c0 = baseHex & 0xf8f8f8;
    return () => c0;
  }
  const pal = makeOctantPropW08(baseHex, 6);
  return (x, y, z) => pal[((((x / sx) | 0) * 3 + ((y / sy) | 0) * 5 + ((z / sz) | 0) * 7) & 0x7fffffff) % 6];
}

export function buildPeddlerAwningPackStall(id, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const g = grid(96, 108, 68, 0.008);

  const stoneBase = calmCoursePropW08(0x5c6b7c, lodLevel, 10, 4, 10);
  const stoneTrim = calmCoursePropW08(0x8893a0, lodLevel, 8, 4, 8);
  const oakDark = calmCoursePropW08(0x4b3120, lodLevel, 8, 6, 8);
  const pineBoard = calmCoursePropW08(0xa6784b, lodLevel, 10, 4, 6);
  const bambooPole = calmCoursePropW08(0x9ca35a, lodLevel, 6, 10, 6);
  const rattanWeave = calmCoursePropW08(0xb88b4c, lodLevel, 6, 3, 6);
  const ropeGold = calmCoursePropW08(0xc9a35e, lodLevel, 6, 4, 6);
  const brassBell = calmCoursePropW08(0xd19f43, lodLevel, 6, 4, 6);
  const glazeCobalt = calmCoursePropW08(0x2a4f8e, lodLevel, 6, 4, 6);
  const glazeCeladon = calmCoursePropW08(0x76a08d, lodLevel, 6, 4, 6);
  const cakeGold = calmCoursePropW08(0xc2742d, lodLevel, 6, 4, 6);
  const clothIndigo = calmCoursePropW08(0x2d4d7c, lodLevel, 8, 6, 10);
  const clothCream = calmCoursePropW08(0xeae0c8, lodLevel, 8, 6, 10);
  const clothCrimson = calmCoursePropW08(0xa8322c, lodLevel, 6, 6, 8);

  // 1. Dressed bluestone roadside curb base (y = 0..4, exact minY = 0)
  g.box(4, 0, 6, 91, 3, 61, stoneBase);
  g.box(6, 3, 8, 89, 4, 59, stoneTrim);

  // 2. Folding mortised dark-oak trestle legs, stretcher rails & pine-plank display table (y = 5..38)
  for (const lx of [16, 62]) {
    g.box(lx - 2, 5, 20, lx + 1, 34, 23, oakDark);
    g.box(lx - 2, 5, 46, lx + 1, 34, 49, oakDark);
    g.box(lx - 2, 16, 20, lx + 1, 19, 49, oakDark);
    g.box(lx - 1, 28, 23, lx, 33, 28, oakDark);
    g.box(lx - 1, 28, 41, lx, 33, 46, oakDark);
  }
  g.box(14, 20, 33, 64, 22, 36, oakDark);
  g.box(10, 34, 17, 68, 37, 52, pineBoard);
  g.box(10, 32, 17, 68, 34, 19, oakDark);
  g.box(10, 32, 50, 68, 34, 52, oakDark);

  // 3. Peddler wares on display counter: glazed spice/tea jars, lacquered ration tray & rolled cloth bolts
  for (const [jx, glazeFn] of [[19, glazeCobalt], [29, glazeCeladon]]) {
    g.box(jx - 3, 38, 23, jx + 3, 46, 29, glazeFn);
    g.box(jx - 2, 47, 24, jx + 2, 49, 28, clothCrimson);
  }
  g.box(15, 38, 34, 37, 39, 48, oakDark);
  for (const rx of [19, 26, 33]) {
    g.box(rx - 2, 40, 37, rx + 2, 43, 45, cakeGold);
  }
  g.box(43, 38, 33, 63, 42, 39, clothIndigo);
  g.box(43, 38, 41, 63, 42, 47, clothCrimson);
  g.box(45, 43, 37, 61, 47, 43, clothCream);
  g.box(52, 38, 33, 54, 47, 47, ropeGold);

  // 4. Side woven rattan cargo pack basket with dark-oak hoops, cloth bundle & shoulder carrying-pole
  g.box(72, 5, 25, 86, 20, 42, rattanWeave);
  g.box(71, 21, 24, 87, 48, 43, rattanWeave);
  for (const hy of [13, 30, 46]) {
    g.box(70, hy, 23, 88, hy + 2, 44, oakDark);
  }
  g.box(74, 49, 27, 84, 55, 40, clothIndigo);
  g.box(78, 49, 26, 81, 56, 41, ropeGold);
  g.box(83, 5, 17, 86, 84, 20, bambooPole);
  g.box(82, 42, 16, 87, 44, 21, ropeGold);

  // 5. Four bamboo awning uprights, cross-poles, brass merchant bells & clean stepped striped sunshade canopy
  for (const px of [12, 66]) {
    g.box(px - 1, 5, 16, px + 2, 99, 19, bambooPole);
    g.box(px - 1, 38, 50, px + 2, 80, 53, bambooPole);
    g.box(px - 2, 62, 15, px + 3, 64, 20, ropeGold);
  }
  g.box(8, 97, 16, 70, 100, 19, bambooPole);
  g.box(8, 78, 50, 70, 81, 53, bambooPole);
  g.box(11, 80, 18, 14, 82, 51, bambooPole);
  g.box(65, 80, 18, 68, 82, 51, bambooPole);

  // Slanted indigo-and-cream striped canvas canopy built from 6 clean pitched course bands
  const stripeW = lodLevel >= 1 ? 16 : 8;
  const stripeShader = (x, y, z) => ((((x - 8) / stripeW) | 0) % 2 === 0 ? clothIndigo(x, y, z) : clothCream(x, y, z));
  for (let b = 0; b < 6; b += 1) {
    const z0 = 14 + b * 7;
    const z1 = Math.min(56, z0 + 7);
    const yTop = 102 - b * 4;
    g.box(8, yTop - 3, z0, 70, yTop, z1, stripeShader);
  }
  // Front crimson trim valance & 3 hanging burnished-brass bells
  g.box(8, 78, 55, 70, 81, 56, clothCrimson);
  for (const bx of [22, 39, 56]) {
    g.box(bx, 73, 54, bx + 1, 78, 55, ropeGold);
    g.box(bx - 1, 70, 53, bx + 2, 73, 56, brassBell);
  }
  g.box(12, 64, 52, 14, 77, 54, clothCrimson);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 14. Field irrigation hand-cranked rack-and-pinion oak sluice gate in cut-stone channel
export function buildFieldDiversionSluice(id, ctx = {}) {
  const g = grid(144, 140, 108, 0.0072);
  const cx = 72;

  g.box(10, 0, 8, 134, 10, 100, bluestone);
  for (const wx of [14, 114]) {
    g.box(wx, 11, 8, wx + 16, 46, 100, graniteWarm);
    g.box(wx - 1, 45, 8, wx + 17, 48, 100, granite);
  }
  g.ellipsoid(18, 49, 20, 6, 2.5, 6, moss);
  g.ellipsoid(125, 49, 86, 6, 2.5, 6, moss);

  g.box(30, 11, 8, 114, 34, 52, clearWater);
  g.box(30, 11, 53, 114, 18, 100, clearWater);
  for (let x = 34; x <= 110; x += 1) {
    const waveH = 19 + ((x * 5) % 5);
    g.box(x, 17, 52, x, waveH, 66, waterFoam);
  }

  for (const px of [26, 102]) {
    g.box(px, 11, 44, px + 16, 114, 62, granite);
    const grooveX = px < 60 ? px + 14 : px;
    g.clearBox(grooveX, 14, 51, grooveX + 2, 106, 55);
  }
  g.box(22, 112, 42, 122, 120, 64, darkOak);
  g.box(24, 120, 44, 120, 122, 62, copperPatina);

  g.box(40, 22, 51, 104, 92, 55, weatheredOak);
  for (const hy of [23, 46, 68, 90]) {
    g.box(40, hy, 50, 104, hy + 2, 56, forgedIron);
  }
  g.box(68, 22, 50, 76, 92, 56, forgedIron);

  g.box(cx - 2, 92, 51, cx + 2, 138, 55, forgedIron);
  for (let y = 96; y <= 136; y += 4) {
    g.box(cx + 2, y, 52, cx + 4, y + 1, 54, burnishedBrass);
  }
  g.box(cx - 8, 122, 47, cx + 10, 132, 59, forgedIron);
  g.box(cx + 3, 126, 58, cx + 7, 128, 64, forgedIron);
  for (let a = 0; a < 24; a += 1) {
    const rad = (a * Math.PI * 2) / 24;
    g.ellipsoid(
      Math.round(cx + 5 + Math.cos(rad) * 11),
      Math.round(127 + Math.sin(rad) * 11),
      63,
      1.6,
      1.6,
      1.4,
      burnishedBrass
    );
  }
  for (let s = 0; s < 6; s += 1) {
    const rad = (s * Math.PI) / 3;
    strand(
      g,
      [
        [cx + 5, 127, 63],
        [cx + 5 + Math.cos(rad) * 10, 127 + Math.sin(rad) * 10, 63],
      ],
      forgedIron,
      0.8
    );
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 15. Ferry-crossing blue-and-white porcelain free herbal-tea urn in roofed camphor stand
export function buildFreeHerbalTeaUrn(id, ctx = {}) {
  const g = grid(98, 136, 92, 0.0074);
  const cx = 49;
  const cz = 45;

  g.box(8, 0, 8, 90, 7, 84, bluestone);
  g.box(cx - 10, 5, 66, cx + 10, 10, 80, granite);
  g.box(cx - 7, 7, 69, cx + 7, 9, 77, clearWater);

  for (const px of [17, 81]) {
    for (const pz of [17, 64]) {
      g.box(px - 2, 8, pz - 2, px + 2, 104, pz + 2, camphorWood);
      g.box(px - 3, 8, pz - 3, px + 3, 12, pz + 3, graniteWarm);
    }
  }
  g.box(16, 19, 16, 82, 21, 66, pinePlank);
  g.box(14, 35, 14, 84, 38, 68, camphorWood);
  g.box(19, 93, 63, 79, 102, 65, silkIndigo);
  for (let x = 27; x <= 71; x += 12) {
    g.box(x, 95, 65, x + 4, 100, 66, silkCream);
  }

  for (let y = 39; y <= 85; y += 1) {
    const t = (y - 39) / 46;
    const rad = Math.round(13 + 9 * Math.sin(t * Math.PI * 0.88));
    const isHoop = y === 49 || y === 50 || y === 72 || y === 73;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (dx * dx + dz * dz > rad * rad) continue;
        const waveMotif =
          !isHoop &&
          ((y >= 56 && y <= 66 && Math.abs(Math.round(3 * Math.sin((dx + dz) * 0.3)) - (y - 61)) <= 1) ||
            y === 43 ||
            y === 80);
        const mat = isHoop ? burnishedBrass : waveMotif ? porcelainCobalt : porcelainWhite;
        g.set(cx + dx, y, cz - 4 + dz, mat(cx + dx, y, cz - 4 + dz));
      }
    }
  }
  lathe(g, cx, cz - 4, [[85, 15], [88, 11], [91, 4], [94, 2]], darkOak);
  g.ellipsoid(cx, 94, cz - 4, 2.5, 1.5, 2.5, burnishedBrass);

  g.box(cx - 2, 48, cz + 12, cx + 2, 51, 71, burnishedBrass);
  g.box(cx - 1, 44, 69, cx + 1, 49, 72, burnishedBrass);
  g.box(cx - 3, 52, 67, cx + 3, 54, 69, silkCrimson);

  strand(g, [[81, 76, 45], [75, 54, 47]], bamboo, 1);
  lathe(g, 75, 47, [[49, 3], [54, 3.5]], bamboo);
  for (const [bx, bz, base] of [[25, 56, 39], [73, 56, 39], [30, 40, 22]]) {
    lathe(g, bx, bz, [[base, 2.5], [base + 3, 4.8], [base + 5, 5.2]], celadonGlaze);
  }

  for (let z = 9; z <= 73; z += 1) {
    const v = Math.abs(z - 41) / 32;
    const h = 104 + Math.round(25 * (1 - v));
    g.box(10, Math.min(104, h - 3), z, 88, h, z, Math.abs(z - 41) <= 2 ? copperPatina : pineShingle);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 16. Mountain-pass crescent dry-stone windbreak hearth with glowing coals, iron tripod kettle & firewood
export function buildMountainWindbreakHearth(id, ctx = {}) {
  const g = grid(124, 88, 106, 0.0076);
  const cx = 62;
  const cz = 56;

  for (let z = 8; z <= 98; z += 1) {
    for (let x = 8; x <= 116; x += 1) {
      const d2 = ((x - cx) * (x - cx)) / (53 * 53) + ((z - cz) * (z - cz)) / (44 * 44);
      if (d2 <= 1) {
        g.box(x, 0, z, x, d2 < 0.42 ? 5 : 4, z, d2 < 0.34 ? bluestoneDark : bluestone);
      }
    }
  }

  for (let z = 12; z <= 78; z += 1) {
    for (let x = 12; x <= 112; x += 1) {
      const dx = (x - cx) / 46;
      const dz = (z - cz) / 39;
      const r = Math.hypot(dx, dz);
      if (r < 0.72 || r > 0.98 || z > cz + 14) continue;
      const rearFactor = Math.max(0, (cz + 14 - z) / 52);
      const topY = Math.round(18 + 38 * Math.pow(rearFactor, 0.72));
      const isCap = r >= 0.76 && r <= 0.94;
      g.box(x, 5, z, x, isCap ? topY : topY - 3, z, z < 26 && (x + z) % 19 === 0 ? moss : graniteWarm);
    }
  }
  for (const [mx, my, mz] of [[32, 42, 24], [88, 44, 24], [19, 25, 58]]) {
    g.ellipsoid(mx, my, mz, 5, 2.5, 4, moss);
  }

  for (let z = cz - 16; z <= cz + 16; z += 1) {
    for (let x = cx - 18; x <= cx + 18; x += 1) {
      const r = Math.hypot((x - cx) / 18, (z - cz) / 16);
      if (r >= 0.72 && r <= 1.0) {
        g.box(x, 5, z, x, 13, z, bluestone);
      }
    }
  }
  strand(g, [[cx - 9, 8, cz - 6], [cx + 9, 11, cz + 7]], darkOak, 2.2);
  strand(g, [[cx + 8, 8, cz - 7], [cx - 8, 11, cz + 6]], darkOak, 2.2);
  g.ellipsoid(cx, 10, cz, 10, 3.5, 9, 0xff5e14, MAT_COAL);
  for (const [ex, ez] of [[-4, -2], [4, 2], [0, 4]]) {
    g.ellipsoid(cx + ex, 13, cz + ez, 3, 2.5, 3, 0xffbe3b, MAT_COAL);
  }

  const apex = [cx, 80, cz];
  for (const [lx, lz] of [
    [cx - 21, cz + 16],
    [cx + 21, cz + 16],
    [cx, cz - 19],
  ]) {
    strand(g, [[lx, 5, lz], apex], forgedIron, 1.4);
  }
  g.ellipsoid(cx, 80, cz, 3, 2, 3, burnishedBrass);
  strand(g, [[cx, 79, cz], [cx, 50, cz]], forgedIron, 0.9);
  lathe(
    g,
    cx,
    cz,
    [
      [31, 7],
      [36, 10.5],
      [42, 11],
      [47, 7],
      [50, 3.5],
    ],
    forgedIron
  );
  g.ellipsoid(cx, 49, cz, 4.5, 1.3, 4.5, burnishedBrass);
  strand(g, [[cx + 9, 39, cz], [cx + 15, 45, cz]], forgedIron, 1.3);
  strand(g, [[cx - 9, 45, cz], [cx - 7, 53, cz], [cx, 55, cz], [cx + 7, 53, cz], [cx + 9, 45, cz]], forgedIron, 0.9);

  for (let row = 0; row < 2; row += 1) {
    for (let k = 0; k < 3; k += 1) {
      const fx = cx + 19 + k * 5;
      const fy = 6 + row * 5;
      g.box(fx, fy, cz - 11, fx + 4, fy + 4, cz + 5, weatheredOak);
      g.box(fx + 1, fy + 1, cz + 5, fx + 3, fy + 3, cz + 6, woodEndgrain);
    }
  }
  g.box(cx + 18, 6, cz - 3, cx + 33, 16, cz - 1, hempRope);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * Part 2 Registry & Descriptor Upgrade Hook (16 entries -> 32/32 Full Closeout)
 * ========================================================================== */

export const PART2_C10_SPECS = Object.freeze({
  c10_rdw_bend_pile_boardwalk: {
    vs: 0.0075,
    build: buildBendPileBoardwalk,
    span: [128, 45, 86],
  },
  c10_rdw_mossy_bluestone_road: {
    vs: 0.0074,
    build: buildMossyBluestoneRoad,
    span: [136, 35, 102],
  },
  c10_rdw_rutted_cobble_highway: {
    vs: 0.0075,
    build: buildRuttedCobbleHighway,
    span: [140, 32, 104],
  },
  c10_rdw_carved_granite_milestone: {
    vs: 0.0068,
    build: buildCarvedGraniteMilestone,
    span: [80, 143, 70],
  },
  c10_rdw_shaded_traveler_bench: {
    vs: 0.0074,
    build: buildShadedTravelerBench,
    span: [140, 136, 82],
  },
  c10_rdw_fourway_wood_signpost: {
    vs: 0.0068,
    build: buildFourwayWoodSignpost,
    span: [107, 165, 100],
  },
  c10_rdw_roadside_blessing_shrine: {
    vs: 0.0068,
    build: buildRoadsideBlessingShrine,
    span: [89, 148, 79],
  },
  c10_rdw_border_stream_wood_barrier: {
    vs: 0.0072,
    build: buildBorderStreamWoodBarrier,
    span: [151, 89, 61],
  },
  c10_rdw_uphill_antislip_steps: {
    vs: 0.0074,
    build: buildUphillAntislipSteps,
    span: [100, 87, 129],
  },
  c10_rdw_broken_ancient_parapet: {
    vs: 0.0072,
    build: buildBrokenAncientParapet,
    span: [135, 93, 51],
  },
  c10_rdw_night_guide_stone_lantern: {
    vs: 0.0072,
    build: buildNightGuideStoneLantern,
    span: [58, 147, 57],
  },
  c10_rdw_roadside_horse_trough: {
    vs: 0.0074,
    build: buildRoadsideHorseTrough,
    span: [137, 105, 73],
  },
  c10_rdw_peddler_awning_pack_stall: {
    vs: 0.008,
    build: buildPeddlerAwningPackStall,
    span: [88, 103, 56],
  },
  c10_rdw_field_diversion_sluice: {
    vs: 0.0072,
    build: buildFieldDiversionSluice,
    span: [125, 140, 93],
  },
  c10_rdw_free_herbal_tea_urn: {
    vs: 0.0074,
    build: buildFreeHerbalTeaUrn,
    span: [83, 130, 77],
  },
  c10_rdw_mountain_windbreak_hearth: {
    vs: 0.0076,
    build: buildMountainWindbreakHearth,
    span: [107, 83, 87],
  },
});


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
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
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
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
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c10_rdw_field_diversion_sluice: Object.freeze({ mod: _wtHmMod0, vs: 0.008, span: Object.freeze([112, 92, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.448, y: 0, z: -0.384 }), max: Object.freeze({ x: 0.448, y: 0.736, z: 0.384 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "upstream_intake_canal", outlineXZ: Object.freeze([Object.freeze([-0.172, -0.376]), Object.freeze([0.172, -0.376]), Object.freeze([0.172, -0.056]), Object.freeze([-0.172, -0.056])]), bottomY: 0.064, levelY: 0.164, rimY: 0.192, waveM: 0.008 }), Object.freeze({ id: "west_diversion_canal", outlineXZ: Object.freeze([Object.freeze([-0.316, 0.044]), Object.freeze([-0.1, 0.044]), Object.freeze([-0.1, 0.372]), Object.freeze([-0.316, 0.372])]), bottomY: 0.048, levelY: 0.132, rimY: 0.176, waveM: 0.008 }), Object.freeze({ id: "east_diversion_canal", outlineXZ: Object.freeze([Object.freeze([0.1, 0.044]), Object.freeze([0.316, 0.044]), Object.freeze([0.316, 0.372]), Object.freeze([0.1, 0.372])]), bottomY: 0.048, levelY: 0.132, rimY: 0.176, waveM: 0.008 })]), flows: Object.freeze([Object.freeze({ id: "west_under_sluice_cascade", kind: "cascade", source: Object.freeze([-0.2, 0.164, -0.04]), receiver: "west_diversion_canal", landingXZ: Object.freeze([-0.208, 0.068]), widthM: 0.16, spanXZ: Object.freeze([1, 0]) }), Object.freeze({ id: "east_under_sluice_cascade", kind: "cascade", source: Object.freeze([0.2, 0.164, -0.04]), receiver: "east_diversion_canal", landingXZ: Object.freeze([0.208, 0.068]), widthM: 0.16, spanXZ: Object.freeze([1, 0]) })]) }) }),
  c10_rdw_mountain_windbreak_hearth: Object.freeze({ mod: _wtHmMod1, vs: 0.008, span: Object.freeze([120, 92, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.48, y: 0, z: -0.384 }), max: Object.freeze({ x: 0.48, y: 0.736, z: 0.384 }) }) }),
  c10_rdw_roadside_horse_trough: Object.freeze({ mod: _wtHmMod2, vs: 0.008, span: Object.freeze([128, 86, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.512, y: 0, z: -0.288 }), max: Object.freeze({ x: 0.512, y: 0.688, z: 0.288 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "roadside_horse_trough_pool", outlineXZ: Object.freeze([Object.freeze([-0.34, -0.068]), Object.freeze([0.34, -0.068]), Object.freeze([0.34, 0.132]), Object.freeze([-0.34, 0.132])]), bottomY: 0.104, levelY: 0.248, rimY: 0.288, waveM: 0.01 })]), flows: Object.freeze([Object.freeze({ id: "lion_spout_pour", kind: "pour", source: Object.freeze([0, 0.36, -0.056]), receiver: "roadside_horse_trough_pool", landingXZ: Object.freeze([0, -0.036]), widthM: 0.024 })]) }) }),
});

export function upgradePart2RoadwayEntry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  const cfg = PART2_C10_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
    allowSubmergedBelowZero: false,
  });
}
