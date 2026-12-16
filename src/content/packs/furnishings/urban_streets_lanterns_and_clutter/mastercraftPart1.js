/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 07 (Carbon-04):
 * Part 1/2 (first 18 urban streetlamps, floral planters, market awnings, lantern arches,
 * cask/crate stacks, produce stands, handcart & salted-fish drying rack).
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
import { makeUrbanInteractionSocket, round4 } from './urbanFurnishingHelpers.js';

const MAT_LAMP = 'emissive_lamp';

const bluestone = paint('ashlar', 0x5d6978);
const bluestoneDark = paint('tile', 0x3e4754);
const greyBrick = paint('ashlar', 0x6b717a);
const granite = paint('ashlar', 0xb3bbc4);
const graniteWarm = paint('ashlar', 0x978f84);
const cobble = paint('tile', 0x756e65);
const terracotta = paint('plaster', 0xc7633b);
const terracottaDeep = paint('ashlar', 0x994626);
const darkSoil = paint('thatch', 0x453122);
const darkOak = paint('timber', 0x4b301e);
const weatheredOak = paint('timber', 0x7a5233);
const pinePlank = paint('timber', 0xa87949);
const cedarWood = paint('timber', 0x8e5c37);
const redLacquerWood = paint('timber', 0x8f2922);
const woodEndgrain = paint('endgrain', 0xc2915c);
const greenBamboo = paint('timber', 0x6d8e45);
const goldenBamboo = paint('thatch', 0xcba654);
const rattan = paint('thatch', 0xb38748);
const hempRope = paint('thatch', 0xc9a35d);
const forgedIron = paint('metal', 0x262b34);
const ironMid = paint('metal', 0x444c59);
const burnishedBrass = paint('metal', 0xdfb044);
const copperPatina = paint('metal', 0x437e72);
const roofTile = paint('tile', 0x414e5c);
const silkCrimson = paint('silk', 0xc7302c);
const silkCream = paint('silk', 0xf0e7d4);
const silkIndigo = paint('silk', 0x2a568f);
const silkGold = paint('silk', 0xe6b438);
const silkEmerald = paint('silk', 0x338654);
const oilclothGreen = paint('silk', 0x486446);
const foliageDark = paint('thatch', 0x2d632b);
const foliageBright = paint('thatch', 0x54a342);
const petalScarlet = paint('silk', 0xe2323d);
const petalPink = paint('silk', 0xf395ad);
const petalGold = paint('silk', 0xf4be32);
const petalViolet = paint('silk', 0x794ae0);
const glazeOrange = paint('glaze', 0xe6711e);
const glazeRed = paint('glaze', 0xd62828);
const glazePurple = paint('glaze', 0x67307d);
const glazeGoldFish = paint('glaze', 0xc98534);
const glazeSilverFish = paint('metal', 0xcfd7e2);
const curedPork = paint('glaze', 0x7d2920);
const coarseSalt = paint('plaster', 0xf2f4f7);

// 1. Twin-arm cast-iron scroll streetlamp on octagonal bluestone flowerbed pedestal
export function buildTwinarmIronLamppost(id, ctx = {}) {
  const g = grid(84, 162, 50, 0.018);
  const cx = 42;
  const cz = 25;

  // Octagonal carved bluestone flowerbed curb plinth (y = 0..20, Z span = 44 >= 32!)
  for (let y = 0; y <= 18; y += 1) {
    const rx = y < 5 ? 25 : y < 14 ? 22 : 16;
    const rz = y < 5 ? 21 : y < 14 ? 19 : 14;
    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1) {
          const isRim = (dx * dx) / ((rx - 3) * (rx - 3)) + (dz * dz) / ((rz - 3) * (rz - 3)) > 1;
          const mat = y >= 14 ? granite : (y >= 10 && !isRim ? darkSoil : bluestone);
          g.set(cx + dx, y, cz + dz, mat(cx + dx, y, cz + dz));
        }
      }
    }
  }
  // Low boxwood & golden marigold ring planted around iron column base
  for (let k = 0; k < 10; k += 1) {
    const a = (k * Math.PI * 2) / 10;
    const fx = Math.round(cx + Math.cos(a) * 16);
    const fz = Math.round(cz + Math.sin(a) * 14);
    g.ellipsoid(fx, 15, fz, 3.5, 2.5, 3.5, foliageBright);
    if (k % 2 === 0) g.ellipsoid(fx, 17, fz, 2, 1.5, 2, petalGold);
  }

  // Fluted cast-iron central column, brass collars, ladder rest & spire finial (y = 18..159)
  lathe(
    g,
    cx,
    cz,
    [
      [18, 10],
      [25, 7.5],
      [34, 5.5],
      [62, 4.2],
      [65, 5.5],
      [68, 3.8],
      [112, 3.3],
      [115, 4.8],
      [118, 3.2],
      [146, 3.0],
      [152, 4.2],
      [159, 1.2],
    ],
    forgedIron
  );
  for (const by of [26, 65, 115, 147]) {
    g.ellipsoid(cx, by, cz, 5.4, 1.4, 5.4, burnishedBrass);
  }
  // Ladder crossbar rest along Z at y = 108 (adds authentic 3D depth)
  g.box(cx - 1, 107, cz - 11, cx + 1, 109, cz + 11, ironMid);
  g.ellipsoid(cx, 108, cz - 11, 2, 2, 1.5, burnishedBrass);
  g.ellipsoid(cx, 108, cz + 11, 2, 2, 1.5, burnishedBrass);

  // Symmetrical twin S-scroll wrought-iron arms & hanging hexagonal brass lanterns
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 3, 128, cz],
        [cx + s * 14, 142, cz],
        [cx + s * 27, 145, cz],
        [cx + s * 33, 137, cz],
        [cx + s * 33, 126, cz],
      ],
      forgedIron,
      1.6
    );
    // Under-arm wrought-iron C-scroll filigree brace
    strand(
      g,
      [
        [cx + s * 3, 118, cz],
        [cx + s * 14, 123, cz],
        [cx + s * 22, 134, cz],
        [cx + s * 16, 138, cz],
      ],
      ironMid,
      1.1
    );

    const lx = cx + s * 33;
    // Hexagonal copper hood, glowing warm amber glass lantern body & bottom brass drop finial
    lathe(g, lx, cz, [[120, 7.5], [123, 5], [126, 2]], copperPatina);
    g.ellipsoid(lx, 120, cz, 7.8, 1.2, 7.8, burnishedBrass);
    for (let y = 106; y <= 119; y += 1) {
      const r = 4 + Math.round(((y - 106) / 13) * 2.5);
      g.box(lx - r, y, cz - r, lx + r, y, cz + r, 0xffe494, MAT_LAMP);
      for (const cxOff of [-r, r]) {
        for (const czOff of [-r, r]) {
          g.set(lx + cxOff, y, cz + czOff, burnishedBrass(lx + cxOff, y, cz + czOff));
        }
      }
    }
    lathe(g, lx, cz, [[100, 1.2], [104, 3], [106, 4.5]], burnishedBrass);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 2. Grey-brick corner pilaster with gooseneck wrought-iron storm wall lamp & climbing ivy
export function buildGooseneckWallSconce(id, ctx = {}) {
  const g = grid(58, 92, 52, 0.013);
  const cx = 29;

  // Grounded bluestone plinth & brick corner wall pilaster stand (y = 0..88, z = 4..48)
  g.box(6, 0, 4, 52, 7, 48, bluestone);
  g.box(10, 8, 6, 48, 12, 30, graniteWarm);
  g.box(12, 13, 8, 46, 83, 25, greyBrick);
  // Timber corner framing posts & pitched grey-tile wall coping cap
  for (const px of [12, 43]) {
    g.box(px, 13, 7, px + 3, 83, 26, darkOak);
  }
  for (let z = 4; z <= 29; z += 1) {
    const h = 84 + Math.round(5 * (1 - Math.abs(z - 16.5) / 13));
    g.box(8, 83, z, 50, h, z, roofTile);
  }

  // Wrought-iron wall backplate, scroll gusset & graceful gooseneck curved arm (+Z)
  g.box(cx - 4, 48, 25, cx + 4, 68, 27, forgedIron);
  strand(
    g,
    [
      [cx, 62, 27],
      [cx, 74, 33],
      [cx, 76, 40],
      [cx, 67, 43],
    ],
    forgedIron,
    1.5
  );
  strand(g, [[cx, 51, 27], [cx, 60, 34], [cx, 72, 36]], ironMid, 1);

  // Flared brass-rimmed umbrella hood, glowing amber glass globe & wire guard cage
  const lz = 43;
  lathe(g, cx, lz, [[61, 8.5], [64, 5.5], [67, 2.2]], forgedIron);
  g.ellipsoid(cx, 61, lz, 8.8, 1.2, 8.8, burnishedBrass);
  g.ellipsoid(cx, 54, lz, 5, 6.5, 5, 0xffe28a, MAT_LAMP);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 5, 60, lz], [cx + s * 5, 49, lz], [cx, 46, lz]], burnishedBrass, 0.7);
  }

  // Climbing alley ivy & small corner cobblestone lantern step
  strand(g, [[16, 8, 26], [19, 26, 26], [25, 42, 26], [22, 56, 26]], foliageDark, 1.6);
  for (const [ix, iy] of [[18, 20], [24, 36], [21, 50]]) {
    g.ellipsoid(ix, iy, 27, 4, 3, 2, foliageBright);
  }
  g.ellipsoid(38, 10, 38, 6, 3, 6, cobble);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 3. Wrought-iron scrollwork stand suspending coco-lined petunia basket & trailing vines
export function buildWroughtHangingBasket(id, ctx = {}) {
  const g = grid(60, 98, 56, 0.014);

  // Octagonal carved bluestone counterweight plinth & wrought-iron scroll feet (y = 0..12)
  g.box(8, 0, 6, 52, 6, 50, bluestone);
  g.box(12, 7, 10, 48, 11, 46, graniteWarm);

  // Upright forged-iron column at (16, 28) & cantilevered scrollwork bracket arm to (36, 88, 28)
  g.box(14, 12, 26, 18, 90, 30, forgedIron);
  for (const by of [24, 56, 82]) g.box(13, by, 25, 19, by + 2, 31, burnishedBrass);
  strand(
    g,
    [
      [16, 86, 28],
      [26, 94, 28],
      [38, 92, 28],
      [38, 85, 28],
    ],
    forgedIron,
    1.6
  );
  strand(g, [[18, 68, 28], [28, 76, 28], [33, 90, 28]], ironMid, 1.1);

  // Three solid 6-connected iron chains suspending coco-fiber wire flower basket (y = 48..86)
  const bx = 37;
  const bz = 28;
  for (const [ox, oz] of [[-10, -7], [10, -7], [0, 11]]) {
    strand(g, [[bx, 85, bz], [bx + ox, 62, bz + oz]], forgedIron, 0.8);
  }

  // Hemispherical coco-coir & wrought-iron ribs basket (y = 47..62)
  for (let y = 47; y <= 62; y += 1) {
    const t = (y - 47) / 15;
    const rad = Math.round(5 + 9 * Math.sqrt(t));
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > rad * rad) continue;
        const rib = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || y >= 61) && d2 >= (rad - 2) * (rad - 2);
        const mat = rib ? forgedIron : rattan;
        g.set(bx + dx, y, bz + dz, mat(bx + dx, y, bz + dz));
      }
    }
  }

  // Overflowing mound of petunia blossoms, daisies & cascading trailing pothos vines
  g.ellipsoid(bx, 64, bz, 13, 6, 13, foliageBright);
  for (let k = 0; k < 12; k += 1) {
    const a = (k * Math.PI * 2) / 12;
    const r = k % 3 === 0 ? 5 : 10;
    const fx = Math.round(bx + Math.cos(a) * r);
    const fz = Math.round(bz + Math.sin(a) * r);
    const col = k % 3 === 0 ? petalGold : (k % 2 === 0 ? petalScarlet : petalPink);
    g.ellipsoid(fx, 67 + (k % 2) * 2, fz, 3.2, 2.5, 3.2, col);
  }
  // Cascading green ivy strands hanging gracefully below basket rim
  for (const [vx, vz, lowY] of [[-12, 5, 29], [11, -6, 32], [3, 12, 26], [-7, -11, 34]]) {
    strand(g, [[bx + vx, 61, bz + vz], [bx + vx + 1, 45, bz + vz], [bx + vx, lowY, bz + vz]], foliageDark, 1.3);
    g.ellipsoid(bx + vx, lowY + 4, bz + vz, 2.2, 2.2, 2.2, foliageBright);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 4. Two-tier iron-strapped cedar window planter stand with three terracotta geranium pots & watering can
export function buildClaypotGeraniumBox(id, ctx = {}) {
  const g = grid(84, 56, 48, 0.013);

  // Two-step iron-cornered cedar planter bench (y = 0..22, z = 4..44 -> Z = 41 >= 32!)
  for (const lx of [8, 75]) {
    g.box(lx - 2, 0, 6, lx + 2, 22, 25, darkOak);
    g.box(lx - 2, 0, 24, lx + 2, 12, 43, darkOak);
    g.box(lx - 3, 0, 5, lx + 3, 3, 44, forgedIron);
  }
  // Upper rear tier trough (y = 16..23, z = 6..26) & lower front tier shelf (y = 9..13, z = 24..43)
  g.box(6, 16, 6, 77, 23, 26, cedarWood);
  g.box(8, 19, 8, 75, 22, 24, darkSoil);
  g.box(6, 9, 24, 77, 13, 43, pinePlank);
  g.box(6, 21, 5, 77, 22, 6, forgedIron);

  // Three fluted terracotta flowerpots brimming with scarlet & pink geraniums
  const pots = [
    { px: 22, pz: 16, baseY: 22, scale: 1.0 },
    { px: 58, pz: 16, baseY: 22, scale: 1.0 },
    { px: 30, pz: 33, baseY: 13, scale: 1.1 },
  ];
  for (let p = 0; p < pots.length; p += 1) {
    const { px, pz, baseY, scale } = pots[p];
    const rTop = Math.round(9 * scale);
    lathe(
      g,
      px,
      pz,
      [
        [baseY, Math.round(6 * scale)],
        [baseY + 11, rTop - 1],
        [baseY + 13, rTop + 1],
        [baseY + 15, rTop],
      ],
      p === 1 ? terracottaDeep : terracotta
    );
    g.ellipsoid(px, baseY + 15, pz, rTop - 1, 2, rTop - 1, darkSoil);
    g.ellipsoid(px, baseY + 19, pz, rTop + 2, 5, rTop + 1, foliageBright);
    for (let b = 0; b < 6; b += 1) {
      const a = (b * Math.PI * 2) / 6;
      const bx = Math.round(px + Math.cos(a) * (rTop * 0.6));
      const bz = Math.round(pz + Math.sin(a) * (rTop * 0.55));
      g.ellipsoid(bx, baseY + 24 + (b % 2) * 2, bz, 3.2, 3, 3.2, (b + p) % 2 === 0 ? petalScarlet : petalPink);
    }
    g.ellipsoid(px, baseY + 27, pz, 3.5, 3, 3.5, petalScarlet);
  }

  // Hammered-copper gardener's watering can resting on lower front-right shelf
  lathe(g, 62, 34, [[13, 5.5], [22, 5], [24, 3.5]], burnishedBrass);
  strand(g, [[57, 16, 34], [49, 25, 34]], burnishedBrass, 1.1);
  strand(g, [[67, 16, 34], [71, 21, 34], [65, 26, 34]], copperPatina, 0.9);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 5. Connected bluestone doorstep platform with twin cloud-carved urns & boxwood topiaries
export function buildStoneStepPlanterPair(id, ctx = {}) {
  const g = grid(94, 56, 52, 0.015);

  // Two-step dressed bluestone threshold & carved drum cheek-stones (y = 0..12, Z = 46 >= 32!)
  g.box(4, 0, 4, 89, 5, 48, bluestoneDark);
  g.box(6, 6, 6, 87, 10, 38, bluestone);
  g.box(32, 6, 38, 61, 8, 46, granite);
  // Twin carved spiral drum stones flanking front step
  for (const dx of [30, 63]) {
    g.box(dx - 2, 6, 36, dx + 2, 15, 46, graniteWarm);
    g.ellipsoid(dx, 14, 42, 2.5, 4, 4, granite);
  }

  // Left & right symmetrical carved square bluestone urn planters (y = 11..32)
  for (const ux of [19, 74]) {
    g.box(ux - 11, 11, 10, ux + 11, 14, 34, graniteWarm);
    g.box(ux - 10, 15, 11, ux + 10, 29, 33, bluestone);
    g.box(ux - 12, 29, 9, ux + 12, 32, 35, granite);
    relief(g, ux - 8, 17, 33, 16, 10, granite);
    g.box(ux - 9, 31, 12, ux + 9, 32, 32, darkSoil);

    // Trimmed dark-emerald & bright-green boxwood topiary globe + marigold collar
    g.ellipsoid(ux, 41, 22, 10, 10, 10, foliageDark);
    g.ellipsoid(ux, 43, 22, 9, 8.5, 9, foliageBright);
    for (let m = 0; m < 8; m += 1) {
      const a = (m * Math.PI * 2) / 8;
      g.ellipsoid(
        Math.round(ux + Math.cos(a) * 8),
        34,
        Math.round(22 + Math.sin(a) * 8),
        2.4,
        2,
        2.4,
        m % 2 === 0 ? petalGold : glazeOrange
      );
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 6. Red-and-white striped canvas market awning on grounded timber porch frame with price board
export function buildStripedMarketAwning(id, ctx = {}) {
  const g = grid(130, 120, 88, 0.019);

  // Bluestone shopfront threshold slab & four carved stone post bases (y = 0..8)
  g.box(6, 0, 8, 123, 4, 80, bluestone);
  for (const px of [12, 117]) {
    g.box(px - 4, 5, 10, px + 4, 11, 18, granite);
    g.box(px - 3, 11, 11, px + 3, 112, 17, darkOak);
    g.box(px - 4, 5, 70, px + 4, 9, 78, graniteWarm);
    g.box(px - 2, 9, 72, px + 2, 82, 76, weatheredOak);
    // Forged-iron diagonal extension arm from rear post out to front eave bar
    strand(g, [[px, 64, 17], [px, 81, 73]], forgedIron, 1.5);
  }
  g.box(9, 109, 11, 120, 114, 17, darkOak);
  g.box(9, 79, 72, 120, 83, 76, darkOak);

  // Under-awning props (before drape!): hanging wooden chalkboard price sign & wicker bread basket
  for (const sx of [50, 76]) strand(g, [[sx, 109, 24], [sx, 94, 24]], burnishedBrass, 0);
  strand(g, [[50, 109, 17], [50, 109, 25]], forgedIron, 1);
  strand(g, [[76, 109, 17], [76, 109, 25]], forgedIron, 1);
  g.box(46, 76, 23, 80, 94, 26, weatheredOak);
  g.box(48, 78, 26, 78, 92, 26, bluestoneDark);

  lathe(g, 24, 34, [[5, 8], [16, 10], [24, 11]], rattan);
  strand(g, [[21, 22, 32], [26, 32, 36]], pinePlank, 2.2);
  strand(g, [[26, 22, 35], [22, 31, 31]], glazeGoldFish, 2);

  g.pruneFloatingVoxels({ policy: 'ground' });

  // Continuous crimson-and-cream wide-striped sloped canvas awning & scalloped front valance
  const stripe = (x, y, z) => (Math.floor(x / 11) % 2 === 0 ? silkCrimson(x, y, z) : silkCream(x, y, z));
  drape(
    g,
    112,
    64,
    (u, v) => {
      const x = 9 + u;
      const t = v / 64;
      const z = 13 + t * 64;
      const sag = Math.sin((u / 112) * Math.PI) * Math.sin(t * Math.PI) * 3;
      const y = 114 - t * 32 - sag;
      return [x, y, z];
    },
    stripe
  );
  // Scalloped front awning valance hanging down from z = 77
  drape(
    g,
    112,
    11,
    (u, v) => {
      const x = 9 + u;
      const scallop = Math.round(2.5 * Math.abs(Math.sin((u / 11) * Math.PI)));
      const y = 82 - (v / 11) * (8 + scallop);
      return [x, y, 77];
    },
    (x, y, z) => (y <= 74 ? silkGold(x, y, z) : stripe(x, y, z))
  );

  return finish(id, g, ctx);
}

// 7. Four-post green-bamboo shade pergola with woven golden mat roof, hanging gourds & cooling daybed
export function buildBambooShadeCanopy(id, ctx = {}) {
  const g = grid(124, 114, 102, 0.019);

  // Bluestone ground pad & low bamboo slatted cooling platform with tea tray (y = 0..24)
  g.box(8, 0, 8, 115, 3, 93, bluestoneDark);
  for (const px of [14, 109]) {
    for (const pz of [14, 87]) {
      g.box(px - 4, 4, pz - 4, px + 4, 10, pz + 4, granite);
      g.box(px - 2, 10, pz - 2, px + 2, 98, pz + 2, greenBamboo);
      // Hemp rope lashings on bamboo joints
      for (const hy of [28, 56, 88]) g.ellipsoid(px, hy, pz, 3, 1.5, 3, hempRope);
    }
  }
  // Ergonomic bamboo resting bench (yTop = 23 -> 0.437m seatY) & tea tray under canopy
  g.box(26, 4, 28, 96, 19, 72, darkOak);
  g.box(24, 19, 26, 98, 22, 74, goldenBamboo);
  g.box(50, 23, 42, 72, 28, 58, weatheredOak);
  lathe(g, 58, 50, [[29, 3.5], [33, 4.5], [36, 2]], terracotta);
  lathe(g, 66, 48, [[29, 2], [32, 2.2]], silkCream);

  // Perimeter bamboo top beams, diagonal corner braces & hanging dried gourds
  g.box(11, 95, 13, 112, 98, 16, greenBamboo);
  g.box(11, 95, 85, 112, 98, 88, greenBamboo);
  g.box(13, 95, 13, 16, 98, 88, greenBamboo);
  g.box(107, 95, 13, 110, 98, 88, greenBamboo);
  for (const px of [14, 109]) {
    const s = px < 60 ? 1 : -1;
    strand(g, [[px, 74, 14], [px + s * 16, 96, 14]], greenBamboo, 1.3);
    strand(g, [[px, 74, 87], [px + s * 16, 96, 87]], greenBamboo, 1.3);
  }
  // Hanging dried bottle-gourd & bamboo windchime on front-left corner
  strand(g, [[26, 95, 86], [26, 86, 86]], hempRope, 0);
  lathe(g, 26, 86, [[73, 3.5], [77, 5], [81, 2], [84, 3.5], [86, 1.5]], goldenBamboo);

  g.pruneFloatingVoxels({ policy: 'ground' });

  // Gently arched woven split-bamboo mat canopy roof & indigo side breeze curtain
  drape(
    g,
    104,
    80,
    (u, v) => {
      const x = 10 + u;
      const z = 11 + v;
      const arch = Math.sin((u / 104) * Math.PI) * 9 + Math.sin((v / 80) * Math.PI) * 4;
      return [x, 97 + arch, z];
    },
    (x, y, z) => ((Math.floor(x / 4) + Math.floor(z / 4)) % 2 === 0 ? goldenBamboo(x, y, z) : rattan(x, y, z))
  );
  drape(
    g,
    20,
    38,
    (u, v) => [88 + u, 95 - v, 86 + Math.sin((v / 38) * Math.PI) * 2],
    silkIndigo
  );

  return finish(id, g, ctx);
}

// 8. Paired carved bluestone low street bollards linked by wrought-iron chain & warm candle core
export function buildBluestoneLowBollard(id, ctx = {}) {
  const g = grid(86, 58, 48, 0.014);

  // Cambered cobblestone & mossy street curb base (y = 0..7, Z = 42 >= 32!)
  g.box(4, 0, 4, 81, 5, 44, cobble);
  g.box(8, 5, 7, 77, 7, 41, bluestone);
  g.ellipsoid(12, 8, 11, 5, 2, 4, foliageDark);
  g.ellipsoid(73, 8, 37, 5, 2, 4, foliageBright);

  // Left master pierced-lantern bluestone bollard (x = 24, z = 24, y = 8..54)
  const lx = 24;
  const cz = 24;
  g.box(lx - 10, 8, cz - 10, lx + 10, 14, cz + 10, graniteWarm);
  g.box(lx - 8, 15, cz - 8, lx + 8, 30, cz + 8, bluestone);
  relief(g, lx - 6, 17, cz + 8, 12, 10, granite);
  // Pierced stone lantern firebox (y = 31..43) with four corner ribs & glowing tallow flame
  for (const dx of [-7, 5]) {
    for (const dz of [-7, 5]) {
      g.box(lx + dx, 31, cz + dz, lx + dx + 2, 43, cz + dz + 2, graniteWarm);
    }
  }
  g.ellipsoid(lx, 36, cz, 4, 5, 4, 0xffe085, MAT_LAMP);
  // Mossy pyramidal stone cap (y = 44..54)
  for (let y = 44; y <= 54; y += 1) {
    const r = Math.max(2, 11 - (y - 44));
    g.box(lx - r, y, cz - r, lx + r, y, cz + r, y >= 51 ? foliageDark : granite);
  }

  // Right secondary lion-collar guard bollard (x = 64, z = 24, y = 8..42)
  const rx = 64;
  lathe(
    g,
    rx,
    cz,
    [
      [8, 9],
      [13, 7.5],
      [33, 7],
      [38, 6],
      [42, 2.5],
    ],
    bluestone
  );
  g.ellipsoid(rx, 28, cz, 7.6, 1.5, 7.6, forgedIron);

  // Sagging heavy forged-iron guard chain linking the two bollards
  strand(
    g,
    [
      [lx + 8, 27, cz],
      [40, 19, cz],
      [48, 19, cz],
      [rx - 7, 28, cz],
    ],
    forgedIron,
    1.3
  );

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 9. Camphor-wood planter trough & diamond-lattice trellis overgrown with blooming trumpet vines
export function buildVineWoodTrellis(id, ctx = {}) {
  const g = grid(118, 124, 48, 0.016);

  // Wide mortised camphor-wood planter trough box on bluestone feet (y = 0..22, Z = 42 >= 32!)
  for (const fx of [10, 106]) {
    g.box(fx - 4, 0, 5, fx + 4, 5, 43, bluestone);
  }
  g.box(8, 5, 7, 109, 22, 39, cedarWood);
  g.box(6, 20, 5, 111, 23, 41, darkOak);
  g.box(11, 16, 10, 106, 22, 36, darkSoil);
  relief(g, 14, 8, 39, 88, 10, weatheredOak);

  // Side terracotta garden water amphora resting on extended front-right stone pad (pushes Z cleanly)
  g.box(94, 0, 26, 112, 4, 45, bluestone);
  lathe(g, 103, 36, [[4, 5], [12, 7.5], [19, 4], [23, 5]], terracotta);

  // Twin heavy timber trellis end-posts, top cornice beam & diamond lattice bars (y = 23..120)
  for (const px of [11, 104]) {
    g.box(px, 23, 20, px + 4, 118, 26, darkOak);
  }
  g.box(6, 114, 18, 111, 119, 28, darkOak);
  g.box(9, 119, 20, 108, 121, 26, weatheredOak);

  for (let k = -3; k <= 5; k += 1) {
    const xStart = 14 + k * 18;
    strand(
      g,
      [
        [Math.max(14, Math.min(103, xStart)), 24, 23],
        [Math.max(14, Math.min(103, xStart + 64)), 113, 23],
      ],
      pinePlank,
      1
    );
    strand(
      g,
      [
        [Math.max(14, Math.min(103, xStart + 64)), 24, 23],
        [Math.max(14, Math.min(103, xStart)), 113, 23],
      ],
      pinePlank,
      1
    );
  }

  // Lush winding climbing vines, leafy clusters & violet/pink morning-glory trumpet blooms
  const vinePaths = [
    [[24, 22, 24], [32, 48, 26], [26, 78, 25], [42, 108, 25], [64, 117, 25]],
    [[56, 22, 22], [48, 52, 20], [62, 82, 26], [54, 112, 24]],
    [[86, 22, 25], [78, 46, 26], [90, 76, 21], [80, 106, 25], [96, 116, 24]],
  ];
  for (const vp of vinePaths) {
    strand(g, vp, foliageDark, 2);
    for (const [vx, vy, vz] of vp.slice(1)) {
      g.ellipsoid(vx, vy, vz, 7, 5, 5, foliageBright);
      g.ellipsoid(vx + 3, vy + 2, vz + 3, 3.2, 3.2, 2.5, (vx + vy) % 2 === 0 ? petalViolet : petalPink);
      g.ellipsoid(vx - 3, vy - 2, vz - 2, 2.8, 2.8, 2.2, glazeOrange);
    }
  }
  for (let x = 18; x <= 98; x += 13) {
    g.ellipsoid(x, 24, 24, 6, 4, 7, foliageBright);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 10. Red-lacquer mortised timber gateway beam suspending five glowing vermilion paper lanterns
export function buildBeamPaperLanternRow(id, ctx = {}) {
  const g = grid(144, 126, 52, 0.018);

  // Continuous bluestone threshold sill & wide drum-stone outrigger bases (y = 0..14, Z = 44 >= 32!)
  g.box(8, 0, 20, 135, 3, 31, bluestoneDark);
  for (const px of [16, 127]) {
    g.box(px - 7, 0, 4, px + 7, 6, 47, bluestone);
    g.box(px - 5, 7, 8, px + 5, 14, 43, graniteWarm);
    g.box(px - 3, 14, 22, px + 3, 112, 29, redLacquerWood);
    // Outrigger diagonal timber struts stabilizing Z axis
    strand(g, [[px, 14, 11], [px, 42, 23]], darkOak, 1.6);
    strand(g, [[px, 14, 40], [px, 42, 28]], darkOak, 1.6);
    // Carved cloud-scroll bracket under main crossbeam
    strand(g, [[px, 86, 25], [px + (px < 70 ? 14 : -14), 104, 25]], burnishedBrass, 1.8);
  }

  // Main carved timber crossbeam & grey-tile flying-eave canopy rooflet (y = 103..123)
  g.box(8, 103, 22, 135, 109, 29, redLacquerWood);
  for (let z = 12; z <= 39; z += 1) {
    const dz = Math.abs(z - 25.5) / 14;
    const h = 112 + Math.round(9 * (1 - dz) + 2 * Math.pow(dz, 3));
    g.box(5, 110, z, 138, h, z, dz < 0.18 ? burnishedBrass : roofTile);
  }

  // Five glowing vermilion & warm-gold ribbed oil-paper lanterns with tassels (y = 58..103)
  for (let i = 0; i < 5; i += 1) {
    const lx = 34 + i * 19;
    const lz = 25;
    strand(g, [[lx, 103, lz], [lx, 93, lz]], forgedIron, 0.9);
    g.ellipsoid(lx, 93, lz, 4.5, 1.5, 4.5, forgedIron);
    for (let y = 75; y <= 92; y += 1) {
      const t = (y - 75) / 17;
      const rad = Math.round(4 + 4.5 * Math.sin(t * Math.PI));
      const rib = y % 4 === 0;
      for (let dx = -rad; dx <= rad; dx += 1) {
        for (let dz = -rad; dz <= rad; dz += 1) {
          const d2 = dx * dx + dz * dz;
          if (d2 > rad * rad) continue;
          if (d2 < (rad - 1.6) * (rad - 1.6)) {
            g.set(lx + dx, y, lz + dz, 0xffe28a, MAT_LAMP);
          } else {
            const mat = rib ? silkGold : (i % 2 === 0 ? silkCrimson : glazeOrange);
            g.set(lx + dx, y, lz + dz, mat(lx + dx, y, lz + dz));
          }
        }
      }
    }
    g.ellipsoid(lx, 74, lz, 4.2, 1.5, 4.2, burnishedBrass);
    strand(g, [[lx, 73, lz], [lx, 60, lz]], silkGold, 1.1);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 11. Night-watchman's stone-and-oak corner pedestal with brass storm lantern & clapper
export function buildBrassWindproofLamp(id, ctx = {}) {
  const g = grid(58, 76, 54, 0.012);
  const cx = 29;
  const cz = 27;

  // Corner cut-stone masonry base & thick chamfered dark-oak tabletop (y = 0..32, Z = 46 >= 32!)
  g.box(5, 0, 4, 53, 6, 50, bluestone);
  g.box(9, 7, 8, 49, 25, 46, graniteWarm);
  for (const qx of [9, 46]) {
    for (const qz of [8, 43]) {
      g.box(qx, 7, qz, qx + 3, 25, qz + 3, bluestoneDark);
    }
  }
  g.box(6, 26, 6, 52, 31, 48, darkOak);
  g.box(8, 31, 8, 50, 32, 46, weatheredOak);

  // Large polished-brass & caged storm lantern centered at (26, 26) (y = 33..73)
  const lx = 26;
  const lz = 25;
  lathe(g, lx, lz, [[33, 10], [37, 8.5], [40, 6.5]], burnishedBrass);
  // Thick glowing amber storm-glass cylinder (y = 41..57)
  for (let y = 41; y <= 57; y += 1) {
    g.ellipsoid(lx, y, lz, 6, 1.2, 6, 0xffe490, MAT_LAMP);
  }
  // Wrought-iron 4-rib crash cage & horizontal guard ring
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    const gx = Math.round(lx + Math.cos(a) * 7.2);
    const gz = Math.round(lz + Math.sin(a) * 7.2);
    strand(g, [[gx, 37, gz], [gx, 59, gz]], forgedIron, 0.8);
  }
  g.ellipsoid(lx, 49, lz, 7.5, 1, 7.5, forgedIron);
  // Double-tier windproof brass chimney hood & bail handle (y = 58..73)
  lathe(g, lx, lz, [[58, 9], [61, 6], [64, 7.5], [67, 3.5], [69, 2]], burnishedBrass);
  strand(g, [[lx - 7, 60, lz], [lx - 5, 72, lz], [lx + 5, 72, lz], [lx + 7, 60, lz]], forgedIron, 0.8);

  // Watchman's brass tinderbox & bamboo night-patrol clapper resting on front-right oak ledge
  g.box(38, 33, 33, 46, 37, 41, burnishedBrass);
  g.box(40, 33, 14, 45, 36, 28, greenBamboo);
  strand(g, [[42, 36, 16], [46, 35, 25]], cedarWood, 0.9);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 12. Festival cross-street timber archway with double catenary multicolor bunting & flower boxes
export function buildArchwayBuntingBanner(id, ctx = {}) {
  const g = grid(148, 128, 50, 0.020);

  // Grounded cobblestone strip & twin carved stone floral planter bases (y = 0..16, Z = 44 >= 32!)
  g.box(8, 0, 19, 139, 2, 30, cobble);
  for (const px of [16, 131]) {
    g.box(px - 8, 0, 4, px + 8, 6, 46, bluestone);
    g.box(px - 6, 7, 7, px + 6, 16, 43, cedarWood);
    g.box(px - 4, 14, 9, px + 4, 16, 41, darkSoil);
    // Welcome flower clusters in base boxes
    for (const fz of [12, 37]) {
      g.ellipsoid(px, 18, fz, 5, 3.5, 5, foliageBright);
      g.ellipsoid(px, 21, fz, 3, 2, 3, fz < 25 ? petalScarlet : petalGold);
    }
    // Tall pine arch columns & merchant trade signboards
    g.box(px - 3, 16, 22, px + 3, 110, 28, weatheredOak);
    const dir = px < 74 ? 1 : -1;
    g.box(px, 74, 28, px + dir * 2, 88, 41, pinePlank);
    relief(g, px, 75, 29, 1, 11, silkCrimson);
  }

  // Curved festival arch truss & pine-bough garland crown (y = 104..125)
  for (let x = 10; x <= 137; x += 1) {
    const u = (x - 73.5) / 63.5;
    const archY = 108 + Math.round(13 * (1 - u * u));
    g.box(x, archY, 22, x, archY + 4, 28, darkOak);
    if (x % 9 === 0) {
      g.ellipsoid(x, archY + 3, 29, 4, 3, 2.5, foliageDark);
      g.ellipsoid(x, archY + 3, 31, 2, 2, 1.5, silkCrimson);
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  // Two continuous catenary pennant bunting garlands via drape (crimson, indigo, gold, emerald)
  const flagColor = (u, offset) => {
    const idx = (Math.floor(u / 9) + offset) % 4;
    return idx === 0 ? silkCrimson : idx === 1 ? silkGold : idx === 2 ? silkIndigo : silkEmerald;
  };
  for (const [baseY, sagAmt, zPos, off] of [[106, 16, 27, 0], [95, 14, 23, 2]]) {
    drape(
      g,
      110,
      10,
      (u, v) => {
        const x = 19 + u;
        const catenary = Math.sin((u / 110) * Math.PI) * sagAmt;
        const localU = (u % 9) / 8;
        const triDepth = 2 + (1 - Math.abs(localU * 2 - 1)) * 9;
        const y = baseY - catenary - (v / 10) * triDepth;
        return [x, y, zPos];
      },
      (x, y, z) => {
        const col = flagColor(x - 19, off);
        return col(x, y, z);
      }
    );
  }

  return finish(id, g, ctx);
}

// 13. Five-barrel pyramid of iron-hooped roasted-oak ale casks on dunnage skids with brass spigots
export function buildOakAleCaskStack(id, ctx = {}) {
  const g = grid(106, 90, 74, 0.016);

  // Heavy moisture-proof timber dunnage skids & triangular chock wedges (y = 0..10)
  g.box(8, 0, 10, 97, 4, 64, bluestoneDark);
  for (const sz of [16, 56]) {
    g.box(10, 5, sz - 3, 95, 10, sz + 3, darkOak);
  }

  function stampHorizontalCask(cx, cy, z0, z1, rMax) {
    const zMid = (z0 + z1) * 0.5;
    const zHalf = (z1 - z0) * 0.5;
    for (let z = z0; z <= z1; z += 1) {
      const u = Math.abs(z - zMid) / zHalf;
      const r = Math.round(rMax * (1 - 0.16 * u * u));
      const isHead = z <= z0 + 2 || z >= z1 - 2;
      const isHoop =
        Math.abs(z - (z0 + 4)) <= 1 ||
        Math.abs(z - (z1 - 4)) <= 1 ||
        Math.abs(z - (zMid - 8)) <= 1 ||
        Math.abs(z - (zMid + 8)) <= 1;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r * r) continue;
          const isShell = d2 >= (r - 2.4) * (r - 2.4);
          const mat = isHoop && isShell
            ? forgedIron
            : isHead && !isShell
              ? woodEndgrain
              : weatheredOak;
          g.set(cx + dx, cy + dy, z, mat(cx + dx, cy + dy, z));
        }
      }
    }
    // Front (+Z) burnished-brass spigot tap & red brewery seal bung
    g.box(cx - 1, cy - 4, z1, cx + 1, cy - 2, z1 + 5, burnishedBrass);
    g.box(cx - 1, cy - 6, z1 + 3, cx + 1, cy - 3, z1 + 5, burnishedBrass);
    g.ellipsoid(cx, cy + 4, z1, 2.2, 2.2, 1.5, silkCrimson);
  }

  // Bottom row of 3 large ale casks + upper nested row of 2 ale casks
  for (const bx of [23, 52, 81]) {
    stampHorizontalCask(bx, 25, 13, 60, 15);
  }
  for (const ux of [37, 67]) {
    g.box(ux - 5, 34, 20, ux + 5, 40, 52, darkOak);
    stampHorizontalCask(ux, 48, 15, 58, 14);
  }

  // Pewter tasting tankard & cooper's wooden mallet atop upper cask + leaning loading skid
  lathe(g, 37, 36, [[62, 3.5], [70, 3.5], [72, 3]], glazeSilverFish);
  strand(g, [[63, 63, 34], [73, 64, 40]], pinePlank, 1.1);
  g.box(71, 62, 37, 76, 67, 44, darkOak);
  strand(g, [[91, 5, 24], [99, 5, 24], [83, 44, 24]], pinePlank, 2);
  strand(g, [[91, 5, 48], [99, 5, 48], [83, 44, 48]], pinePlank, 2);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 14. Harbor merchant cargo crates on slatted pallet with green oilcloth tarp & criss-cross hemp ropes
export function buildRopedCargoCratePile(id, ctx = {}) {
  const g = grid(106, 86, 82, 0.017);

  // Heavy slatted harbor timber pallet base (y = 0..7)
  for (const bx of [10, 52, 94]) {
    g.box(bx - 3, 0, 8, bx + 3, 4, 74, darkOak);
  }
  for (let z = 9; z <= 72; z += 7) {
    g.box(7, 5, z, 98, 7, z + 4, pinePlank);
  }

  function stampCrate(x0, y0, z0, x1, y1, z1, mainMat, sealMat) {
    g.box(x0, y0, z0, x1, y1, z1, mainMat);
    // Exterior corner timber battens & black-iron corner plates
    for (const cx of [x0, x1 - 2]) {
      for (const cz of [z0, z1 - 2]) {
        g.box(cx, y0, cz, cx + 2, y1, cz + 2, weatheredOak);
        g.box(cx, y0, cz, cx + 2, y0 + 3, cz + 2, forgedIron);
        g.box(cx, y1 - 3, cz, cx + 2, y1, cz + 2, forgedIron);
      }
    }
    relief(g, x0 + 3, y0 + 3, z1, x1 - x0 - 6, y1 - y0 - 6, weatheredOak);
    g.box(x0 + 6, y1 - 11, z1, x0 + 13, y1 - 5, z1 + 1, sealMat);
  }

  // Three asymmetrically stacked merchant shipping crates + hemp rope lashings
  stampCrate(12, 8, 12, 60, 48, 58, pinePlank, silkCrimson);
  stampCrate(61, 8, 22, 95, 38, 68, cedarWood, silkIndigo);
  stampCrate(24, 49, 18, 66, 81, 54, pinePlank, silkCrimson);

  // Criss-cross thick hemp ropes binding the crates + forged-iron crowbar on lower right crate
  strand(g, [[36, 8, 11], [36, 82, 17], [36, 82, 55], [36, 8, 59]], hempRope, 1.3);
  strand(g, [[11, 28, 35], [60, 28, 35]], hempRope, 1.3);
  strand(g, [[70, 39, 32], [88, 40, 56], [91, 44, 58]], forgedIron, 1.2);

  g.pruneFloatingVoxels({ policy: 'ground' });

  // Waterproof olive-green oilcloth tarpaulin draped across upper-left crate corner
  drape(
    g,
    30,
    28,
    (u, v) => {
      const x = 18 + u;
      const t = v / 28;
      const z = 16 + t * 34;
      const overEdge = x < 24 ? (24 - x) * 2.2 : 0;
      const frontDrop = z > 46 ? (z - 46) * 2.1 : 0;
      const y = Math.max(36, 82 - overEdge - frontDrop);
      return [x, y, z];
    },
    oilclothGreen
  );

  return finish(id, g, ctx);
}

// 15. Morning-market two-tier slanted pine vegetable stand with pumpkins, eggplants, radishes & scale
export function buildSlantedVeggieStall(id, ctx = {}) {
  const g = grid(114, 96, 74, 0.017);

  // Sturdy pine A-frame legs, lower storage stretcher & side scale post (y = 0..92)
  for (const lx of [10, 103]) {
    g.box(lx - 2, 0, 10, lx + 2, 4, 64, bluestone);
    strand(g, [[lx, 4, 14], [lx, 80, 24]], darkOak, 2.2);
    strand(g, [[lx, 4, 60], [lx, 56, 46]], darkOak, 2.2);
    g.box(lx - 2, 12, 15, lx + 2, 15, 58, weatheredOak);
  }
  g.box(10, 12, 18, 103, 14, 54, pinePlank);

  // Two slanted divided wooden produce trays (lower tray y = 24..40, upper tray y = 54..70)
  function stampSlantedTray(yFront, yBack, zFront, zBack) {
    for (let z = zBack; z <= zFront; z += 1) {
      const t = (z - zBack) / (zFront - zBack);
      const y = Math.round(yBack - t * (yBack - yFront));
      g.box(10, y, z, 103, y + 2, z, rattan);
      for (const divX of [10, 41, 72, 101]) {
        g.box(divX, y + 2, z, divX + 2, y + 9, z, pinePlank);
      }
    }
    g.box(10, yFront, zFront, 103, yFront + 9, zFront + 2, cedarWood);
    g.box(10, yBack, zBack - 2, 103, yBack + 9, zBack, cedarWood);
  }
  stampSlantedTray(24, 38, 60, 34);
  stampSlantedTray(54, 68, 44, 20);

  // Lower bins: ribbed orange pumpkins (left), white daikon radishes with greens (mid), cabbages (right)
  for (const [px, py, pz] of [[21, 37, 48], [32, 39, 41], [27, 34, 54]]) {
    g.ellipsoid(px, py, pz, 6.5, 5.5, 6.5, glazeOrange);
    g.box(px, py + 5, pz, px + 1, py + 8, pz + 1, foliageDark);
  }
  for (let r = 0; r < 5; r += 1) {
    const rx = 47 + r * 4;
    strand(g, [[rx, 33, 54], [rx, 40, 40]], silkCream, 2.2);
    g.ellipsoid(rx, 42, 37, 3, 2.5, 3, foliageBright);
  }
  for (const [cx, cy, cz] of [[80, 36, 50], [92, 37, 48], [86, 40, 39]]) {
    g.ellipsoid(cx, cy, cz, 6, 5.5, 6, foliageBright);
    g.ellipsoid(cx, cy + 1, cz, 4, 4.5, 4, silkEmerald);
  }

  // Upper bins: glossy purple eggplants (left), ruby tomatoes (mid), green peppers & carrots (right)
  for (let e = 0; e < 4; e += 1) {
    strand(g, [[17 + e * 5, 63, 37], [18 + e * 5, 69, 26]], glazePurple, 2.4);
  }
  for (let t = 0; t < 6; t += 1) {
    const tx = 48 + (t % 3) * 7;
    const tz = 36 - Math.floor(t / 3) * 8;
    const ty = tz > 30 ? 64 : 69;
    g.ellipsoid(tx, ty, tz, 3.4, 3, 3.4, glazeRed);
  }
  for (let c = 0; c < 4; c += 1) {
    strand(g, [[78 + c * 5, 63, 38], [78 + c * 5, 69, 26]], glazeOrange, 2);
    g.ellipsoid(78 + c * 5, 70, 24, 2.5, 2, 2.5, foliageBright);
  }

  // Uprights & hanging brass steelyard balance scale + bamboo coin holder on right post
  g.box(101, 68, 22, 105, 92, 26, darkOak);
  g.box(94, 89, 23, 105, 91, 25, darkOak);
  strand(g, [[86, 86, 24], [100, 89, 24]], burnishedBrass, 0.8);
  strand(g, [[95, 89, 24], [95, 78, 24]], hempRope, 0);
  g.ellipsoid(95, 77, 24, 4, 1.2, 4, burnishedBrass);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 16. Bamboo-roofed orchard fruit stand with four willow baskets of apples, pears, oranges & grapes
export function buildBambooRedfruitStand(id, ctx = {}) {
  const g = grid(112, 114, 76, 0.017);

  // Four bluestone foot pads, green-bamboo cross-trestle table & four canopy poles (y = 0..110)
  for (const px of [12, 99]) {
    for (const pz of [14, 60]) {
      g.box(px - 3, 0, pz - 3, px + 3, 5, pz + 3, bluestone);
      g.box(px - 2, 5, pz - 2, px + 2, pz < 30 ? 108 : 96, pz + 2, greenBamboo);
    }
    strand(g, [[px, 6, 15], [px, 44, 59]], weatheredOak, 1.8);
    strand(g, [[px, 6, 59], [px, 44, 15]], weatheredOak, 1.8);
  }
  g.box(10, 43, 12, 101, 47, 63, goldenBamboo);
  g.box(16, 14, 20, 95, 16, 54, pinePlank);
  // Spare crate & fruit basket stored on lower stretcher shelf
  lathe(g, 34, 36, [[17, 7], [25, 9], [29, 9.5]], rattan);
  g.ellipsoid(34, 30, 36, 7, 3, 7, glazeRed);

  // Four round woven-willow display baskets piled high with apples, pears, oranges & purple grapes
  const baskets = [
    { bx: 25, bz: 38, colA: glazeRed, colB: petalScarlet },
    { bx: 46, bz: 36, colA: petalGold, colB: goldenBamboo },
    { bx: 67, bz: 36, colA: glazeOrange, colB: petalGold },
    { bx: 88, bz: 38, colA: glazePurple, colB: petalViolet },
  ];
  for (const { bx, bz, colA, colB } of baskets) {
    lathe(g, bx, bz, [[47, 7], [52, 9.5], [56, 10.5]], rattan);
    for (let layer = 0; layer < 3; layer += 1) {
      const rRing = 6 - layer * 2.4;
      const count = layer === 2 ? 1 : 6 - layer * 2;
      for (let k = 0; k < count; k += 1) {
        const a = (k * Math.PI * 2) / count + layer;
        const fx = Math.round(bx + (count === 1 ? 0 : Math.cos(a) * rRing));
        const fz = Math.round(bz + (count === 1 ? 0 : Math.sin(a) * rRing));
        g.ellipsoid(fx, 57 + layer * 4, fz, 3.2, 3, 3.2, (k + layer) % 2 === 0 ? colA : colB);
      }
    }
  }

  // Handwritten wooden price plaque on front-left & pitched bamboo-slat sun canopy (y = 94..111)
  g.box(14, 47, 56, 28, 62, 58, pinePlank);
  relief(g, 15, 48, 58, 12, 12, darkOak);

  for (let z = 8; z <= 67; z += 1) {
    const t = (z - 8) / 59;
    const h = Math.round(110 - t * 15);
    const mat = z % 5 === 0 ? greenBamboo : goldenBamboo;
    g.box(8, h - 2, z, 103, h, z, mat);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 17. Iron-tyred 12-spoke two-wheel elm plank handcart loaded with wine jars, flour sacks & produce
export function buildTwowheelPlankHandcart(id, ctx = {}) {
  const g = grid(78, 68, 116, 0.018);
  const cx = 39;

  // Low cobblestone wheel-track strips uniting both wheels & front prop legs at y = 0..2
  g.box(7, 0, 14, 71, 2, 74, cobble);

  // Twin iron-tyred spoked wooden wheels centered at z = 48, y = 20 (radius 18 -> touches y = 2!)
  const wy = 20;
  const wz = 48;
  g.box(8, wy - 2, wz - 2, 70, wy + 2, wz + 2, forgedIron);
  for (const wx of [10, 68]) {
    // Hub
    g.box(wx - 2, wy - 4, wz - 4, wx + 2, wy + 4, wz + 4, darkOak);
    g.box(wx - 3, wy - 2, wz - 2, wx + 3, wy + 2, wz + 2, forgedIron);
    // 10 wooden spokes
    for (let s = 0; s < 10; s += 1) {
      const a = (s * Math.PI * 2) / 10;
      strand(
        g,
        [
          [wx, wy, wz],
          [wx, wy + Math.sin(a) * 16, wz + Math.cos(a) * 16],
        ],
        weatheredOak,
        1.1
      );
    }
    // Wooden felloe rim & outer forged-iron tyre
    for (let a = 0; a < 36; a += 1) {
      const rad = (a * Math.PI * 2) / 36;
      const ry = Math.round(wy + Math.sin(rad) * 16.5);
      const rz = Math.round(wz + Math.cos(rad) * 16.5);
      g.box(wx - 1, ry - 1, rz - 1, wx + 1, ry + 1, rz + 1, darkOak);
      const ty = Math.round(wy + Math.sin(rad) * 18);
      const tz = Math.round(wz + Math.cos(rad) * 18);
      g.box(wx - 1, ty, tz, wx + 1, ty, tz, forgedIron);
    }
  }

  // Elm-plank flatbed (x = 15..63, y = 22..26, z = 14..82), front prop legs & long rear push shafts
  g.box(15, 22, 14, 63, 26, 82, pinePlank);
  for (const sx of [18, 60]) {
    // Front support legs grounded into cobble strip at z = 18..22
    g.box(sx - 2, 2, 18, sx + 2, 22, 22, darkOak);
    // Slatted side stakes & rails (y = 27..39)
    for (let z = 16; z <= 78; z += 15) {
      g.box(sx - 1, 27, z, sx + 1, 39, z + 2, darkOak);
    }
    g.box(sx - 1, 36, 15, sx + 1, 39, 80, weatheredOak);
    // Long tapered pushing handles extending to z = 110
    strand(g, [[sx, 24, 82], [sx, 31, 110]], darkOak, 2);
    g.ellipsoid(sx, 31, 110, 2.2, 2.2, 2.5, forgedIron);
  }
  g.box(16, 27, 14, 62, 38, 16, weatheredOak);

  // Loaded market cargo: two red-cloth-sealed terracotta wine jars, linen flour sacks & veggie basket
  for (const [jx, jz] of [[28, 30], [28, 52]]) {
    lathe(g, jx, jz, [[27, 6], [36, 9], [45, 8], [50, 4.5], [53, 5.5]], terracottaDeep);
    g.ellipsoid(jx, 54, jz, 6, 2, 6, silkCrimson);
  }
  g.ellipsoid(50, 33, 34, 9, 7, 11, silkCream);
  g.ellipsoid(49, 43, 36, 8, 5.5, 9, hempRope);
  lathe(g, 49, 64, [[27, 8], [38, 10], [46, 10.5]], rattan);
  g.ellipsoid(49, 49, 64, 8, 5, 8, foliageBright);
  g.ellipsoid(46, 53, 62, 3.5, 3, 3.5, glazeOrange);
  // Securing hemp lashing rope tied across load
  strand(g, [[17, 36, 42], [38, 55, 42], [61, 36, 42]], hempRope, 1.1);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

// 18. Harbor A-frame cedar & bamboo drying rack with two rows of golden salted fish, squid & cured meats
export function buildSaltedFishDryingRack(id, ctx = {}) {
  const g = grid(116, 106, 56, 0.018);

  // Bluestone foot-blocks & slatted bottom drip-deck (y = 0..10, Z = 46 >= 32!)
  for (const lx of [12, 103]) {
    g.box(lx - 4, 0, 5, lx + 4, 6, 50, bluestone);
    // Crossed cedar A-frame uprights meeting at y = 96, z = 27
    strand(g, [[lx, 6, 9], [lx, 98, 29]], cedarWood, 2.3);
    strand(g, [[lx, 6, 46], [lx, 98, 25]], cedarWood, 2.3);
    g.box(lx - 2, 54, 15, lx + 2, 57, 40, darkOak);
  }
  g.box(12, 5, 14, 103, 8, 41, pinePlank);

  // Coarse white sea-salt wooden salting tub & woven bamboo fish creel on bottom drip-deck
  lathe(g, 38, 28, [[9, 12], [17, 13.5], [19, 13]], weatheredOak);
  g.ellipsoid(38, 13, 28, 13.8, 1.2, 13.8, forgedIron);
  g.ellipsoid(38, 19, 28, 11, 3, 11, coarseSalt);
  lathe(g, 78, 28, [[9, 9], [20, 11], [27, 8], [30, 6]], rattan);
  g.ellipsoid(78, 30, 28, 5, 2, 5, glazeSilverFish);

  // Upper bamboo cross-pole (y = 93, z = 27) & mid-front bamboo cross-pole (y = 57, z = 38)
  g.box(6, 92, 26, 109, 95, 29, greenBamboo);
  g.box(8, 56, 37, 107, 59, 40, greenBamboo);

  // Upper row: 7 hanging golden-glazed & silver-bellied dried yellow croaker fish & cured pork strips
  for (let i = 0; i < 7; i += 1) {
    const fx = 22 + i * 12;
    strand(g, [[fx, 92, 27], [fx, 84, 27]], hempRope, 0.7);
    if (i % 3 === 2) {
      // Smoked dark-red cured pork belly strip
      g.box(fx - 2, 62, 26, fx + 2, 84, 28, curedPork);
      g.box(fx - 1, 65, 28, fx + 1, 81, 29, silkCream);
    } else {
      // Plump dried ocean fish hanging tail-up / head-down with forked tail fin
      strand(g, [[fx - 3, 86, 27], [fx, 82, 27], [fx + 3, 86, 27]], glazeGoldFish, 1);
      g.ellipsoid(fx, 73, 27, 3.6, 9, 2, i % 2 === 0 ? glazeGoldFish : glazeSilverFish);
      g.ellipsoid(fx + 1, 73, 28, 2, 7, 1.2, glazeSilverFish);
    }
  }

  // Mid-front row: 6 stretched amber-orange dried squid with tentacles
  for (let j = 0; j < 6; j += 1) {
    const sx = 25 + j * 13;
    strand(g, [[sx, 56, 38], [sx, 50, 38]], hempRope, 0.7);
    // Diamond mantle + 3 trailing squid tentacles
    g.ellipsoid(sx, 43, 38, 4, 7, 1.5, glazeOrange);
    g.ellipsoid(sx, 49, 38, 5, 2.5, 1.5, terracotta);
    for (const tx of [-2, 0, 2]) {
      strand(g, [[sx + tx, 37, 38], [sx + tx, 27, 38 + (tx === 0 ? 1 : 0)]], terracotta, 0.8);
    }
  }

  // Fragrant fly-repellent herb bundles tied at top A-frame corners
  for (const hx of [14, 101]) {
    g.ellipsoid(hx, 90, 27, 3.5, 6, 3.5, foliageDark);
    g.ellipsoid(hx, 94, 27, 2.5, 1.5, 2.5, silkCrimson);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * Part 1 Registry & Descriptor Upgrade Hook (18 URBAN_CATALOG_A Entries)
 * ========================================================================== */

export const PART1_URBAN_SPECS = Object.freeze({
  c10_urb_twinarm_iron_lamppost: {
    vs: 0.018,
    build: buildTwinarmIronLamppost,
    span: [81, 160, 43],
  },
  c10_urb_gooseneck_wall_sconce: {
    vs: 0.013,
    build: buildGooseneckWallSconce,
    span: [47, 90, 48],
  },
  c10_urb_wrought_hanging_basket: {
    vs: 0.014,
    build: buildWroughtHangingBasket,
    span: [45, 96, 45],
  },
  c10_urb_claypot_geranium_box: {
    vs: 0.013,
    build: buildClaypotGeraniumBox,
    span: [74, 53, 40],
  },
  c10_urb_stone_step_planter_pair: {
    vs: 0.015,
    build: buildStoneStepPlanterPair,
    span: [86, 52, 45],
  },
  c10_urb_striped_market_awning: {
    vs: 0.019,
    build: buildStripedMarketAwning,
    span: [118, 115, 73],
  },
  c10_urb_bamboo_shade_canopy: {
    vs: 0.019,
    build: buildBambooShadeCanopy,
    span: [108, 111, 86],
    patchMeta: (meta, u) => ({
      ...meta,
      seatY: 0.437,
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'rest_under_bamboo_canopy',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.12),
        }),
      ]),
    }),
  },
  c10_urb_bluestone_low_bollard: {
    vs: 0.014,
    build: buildBluestoneLowBollard,
    span: [78, 55, 41],
  },
  c10_urb_vine_wood_trellis: {
    vs: 0.016,
    build: buildVineWoodTrellis,
    span: [107, 123, 41],
  },
  c10_urb_beam_paper_lantern_row: {
    vs: 0.018,
    build: buildBeamPaperLanternRow,
    span: [134, 122, 44],
  },
  c10_urb_brass_windproof_lamp: {
    vs: 0.012,
    build: buildBrassWindproofLamp,
    span: [49, 73, 47],
  },
  c10_urb_archway_bunting_banner: {
    vs: 0.020,
    build: buildArchwayBuntingBanner,
    span: [132, 128, 43],
  },
  c10_urb_oak_ale_cask_stack: {
    vs: 0.016,
    build: buildOakAleCaskStack,
    span: [94, 73, 56],
  },
  c10_urb_roped_cargo_crate_pile: {
    vs: 0.017,
    build: buildRopedCargoCratePile,
    span: [92, 84, 69],
  },
  c10_urb_slanted_veggie_stall: {
    vs: 0.017,
    build: buildSlantedVeggieStall,
    span: [98, 93, 55],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.255,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.0085, z: -0.0765, hx: 0.697, hz: 0.2295 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'browse_fresh_vegetable_stall',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.14),
        }),
      ]),
    }),
  },
  c10_urb_bamboo_redfruit_stand: {
    vs: 0.017,
    build: buildBambooRedfruitStand,
    span: [96, 111, 60],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.816,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.136, z: 0.323, hx: 0.5355, hz: 0.0935 }),
        Object.freeze({ x: 0, z: -0.323, hx: 0.663, hz: 0.0935 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'select_orchard_fruit_basket',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.12),
        }),
      ]),
    }),
  },
  c10_urb_twowheel_plank_handcart: {
    vs: 0.018,
    build: buildTwowheelPlankHandcart,
    span: [65, 57, 99],
    patchMeta: (meta, u) => ({
      ...meta,
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'load_or_push_street_handcart',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.12),
        }),
      ]),
    }),
  },
  c10_urb_salted_fish_drying_rack: {
    vs: 0.018,
    build: buildSaltedFishDryingRack,
    span: [104, 101, 46],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.162,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.027, z: 0, hx: 0.108, hz: 0.225 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'collect_dried_salted_fish',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.14),
        }),
      ]),
    }),
  },
});

export function upgradePart1UrbanEntry(entry) {
  const cfg = PART1_URBAN_SPECS[entry.id];
  if (!cfg) return entry;
  const u = upgrade(entry, cfg.build, cfg.vs, cfg.span);
  const nextMeta = cfg.patchMeta ? Object.freeze(cfg.patchMeta(u.furnishingMeta, u)) : u.furnishingMeta;
  return Object.freeze({
    ...u,
    furnishingMeta: nextMeta,
    interactionSockets: nextMeta.interactionSockets,
  });
}
