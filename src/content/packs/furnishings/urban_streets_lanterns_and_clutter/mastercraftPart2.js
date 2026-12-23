/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 08 (Carbon-04):
 * Part 2/2 (final 18 urban street furnishings from URBAN_CATALOG_B -> full pack 36/36 V3 completion):
 *   19. `c10_urb_clayjar_pickle_counter`
 *   20. `c10_urb_cloth_bolt_upright_rack`
 *   21. `c10_urb_tinbucket_yoke_set`
 *   22. `c10_urb_burlap_grain_pallet`
 *   23. `c10_urb_cobbler_repair_kitbox`
 *   24. `c10_urb_wicker_flower_basket`
 *   25. `c10_urb_windlass_street_well`
 *   26. `c10_urb_octagonal_water_basin`
 *   27. `c10_urb_stepped_cap_notice_pillar`
 *   28. `c10_urb_ironband_street_bin`
 *   29. `c10_urb_stoneslab_alley_bench`
 *   30. `c10_urb_alley_hitching_bollard`
 *   31. `c10_urb_rainwater_copper_vat`
 *   32. `c10_urb_leaning_wall_ladder`
 *   33. `c10_urb_bootblack_footrest`
 *   34. `c10_urb_irongrate_storm_drain`
 *   35. `c10_urb_vented_bread_hamper`
 *   36. `c10_urb_nightwatch_brass_gong`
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
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from '../at4_01_bootblack_footrest.js';
import * as _atFwMod1 from '../at4_01_cobbler_repair_kitbox.js';
import * as _atFwMod2 from '../at4_01_leaning_wall_ladder.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_01_octagonal_water_basin.js';
import * as _wtHmMod1 from './wt_02_windlass_street_well.js';

const MAT_LAMP = 'emissive_lamp';

/* ============================================================================
 * Quantized Directional Urban Street, Stoneware, Textile & Craft Painters
 * ========================================================================== */

const U = Object.freeze({
  // Bluestone, granite, brick, cobble & lime mortar
  bluestone: paint('ashlar', 0x626d7c),
  bluestoneLight: paint('ashlar', 0x8994a3),
  bluestoneDark: paint('tile', 0x3f4754),
  granitePale: paint('ashlar', 0xb6bec7),
  graniteWarm: paint('ashlar', 0x958d82),
  cobblePaving: paint('tile', 0x736c63),
  wetCobble: paint('tile', 0x4b5159),
  greyBrick: paint('ashlar', 0x6c727b),
  redBrick: paint('ashlar', 0xa84a33),
  limeMortar: paint('plaster', 0xeeeae0),
  parchment: paint('plaster', 0xf3ead6),
  blueBill: paint('plaster', 0x7ea4c4),
  roofTile: paint('tile', 0x3e4a57),
  mossGreen: paint('thatch', 0x4b753b),

  // Hardwoods, bamboo, wicker, burlap & cordage
  darkOak: paint('timber', 0x4a2f1d),
  elmWood: paint('timber', 0x7d5433),
  beechWood: paint('timber', 0xa87c4c),
  ashWood: paint('timber', 0xc29966),
  walnutDark: paint('timber', 0x5c371f),
  redLacquer: paint('timber', 0x8c2921),
  woodEndgrain: paint('endgrain', 0xc4925a),
  greenBamboo: paint('timber', 0x6b8f44),
  goldenBamboo: paint('thatch', 0xc9a352),
  willowWicker: paint('thatch', 0xb88b4a),
  wickerLight: paint('thatch', 0xd6b072),
  burlapCoarse: paint('thatch', 0xb89c6f),
  burlapShadow: paint('thatch', 0x91764d),
  hempRope: paint('thatch', 0xcfb074),
  dryHay: paint('thatch', 0xdfb856),
  wheatGold: paint('thatch', 0xebb93b),

  // Iron, tin, brass & patinated copper
  castIron: paint('metal', 0x242830),
  wroughtIron: paint('metal', 0x454d5b),
  tinPlate: paint('metal', 0x9aa4b2),
  steelBright: paint('metal', 0xc4cdd9),
  brassGold: paint('metal', 0xe0b042),
  brassBright: paint('metal', 0xf4cc5c),
  bronzeDeep: paint('metal', 0x8a6424),
  copperRed: paint('metal', 0xbe6238),
  copperPatina: paint('tile', 0x458575),

  // Glazes, leather, textiles, flowers, bread & water
  brownGlaze: paint('glaze', 0x5e3620),
  amberPickle: paint('glaze', 0xd98224),
  celadonGlaze: paint('glaze', 0x679484),
  porcelainWhite: paint('plaster', 0xf5f2eb),
  cobaltGlaze: paint('glaze', 0x2c5c9c),
  leatherBrown: paint('fur', 0x784324),
  leatherBlack: paint('fur', 0x292524),
  silkCrimson: paint('silk', 0xc72e32),
  silkIndigo: paint('silk', 0x29548f),
  silkSaffron: paint('silk', 0xebb838),
  silkEmerald: paint('silk', 0x338a58),
  silkCream: paint('silk', 0xf2ead9),
  foliageDeep: paint('thatch', 0x2c632b),
  foliageBright: paint('thatch', 0x57a644),
  petalGold: paint('silk', 0xf7c62f),
  petalRose: paint('silk', 0xeb3e56),
  petalBlush: paint('silk', 0xf59db0),
  petalViolet: paint('silk', 0x8652d6),
  breadCrust: paint('glaze', 0xd48326),
  breadCrumb: paint('plaster', 0xf5deb0),
  waterClear: paint('glaze', 0x3692bd),
  waterFoam: paint('glaze', 0x9ee6ff),
  lanternGlow: paint('glaze', 0xffb83d),
});

function setU(g, x, y, z, mat, chan = 1) {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, chan);
}

/**
 * Guarantees a single 6-connected voxel component rooted near `(seedX, seedY, seedZ)`.
 */
function ensureSingleComponent(g, seedX, seedY, seedZ) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  let seed =
    Math.max(0, Math.min(Y - 1, Math.round(seedY))) * S +
    Math.max(0, Math.min(Z - 1, Math.round(seedZ))) * X +
    Math.max(0, Math.min(X - 1, Math.round(seedX)));

  if (!cells[seed]) {
    seed = -1;
    let best = Infinity;
    const cx = X * 0.5;
    const cz = Z * 0.5;
    for (let y = 0; y < Math.min(Y, 40); y += 1) {
      for (let z = 0; z < Z; z += 1) {
        const row = y * S + z * X;
        for (let x = 0; x < X; x += 1) {
          if (cells[row + x]) {
            const sc = y * 40 + Math.abs(x - cx) + Math.abs(z - cz);
            if (sc < best) {
              best = sc;
              seed = row + x;
            }
          }
        }
      }
      if (seed >= 0) break;
    }
  }
  if (seed < 0) return;

  const vis = new Uint8Array(cells.length);
  const q = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  vis[seed] = 1;
  q[tail++] = seed;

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

/**
 * Fills an octagonal prism slice `[y0..y1]` centered at `(cx, cz)` with outer radius `rOuter`
 * and optional hollow inner radius `rInner`.
 */
function stampOctagonPrism(g, cx, cz, y0, y1, rOuter, mat, rInner = 0, chan = 1) {
  const rCeil = Math.ceil(rOuter);
  const cutOuter = Math.round(rOuter * 1.41);
  const cutInner = Math.round(rInner * 1.41);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax > rOuter || az > rOuter || ax + az > cutOuter) continue;
        if (rInner > 0 && ax <= rInner && az <= rInner && ax + az <= cutInner) continue;
        setU(g, cx + dx, y, cz + dz, mat, chan);
      }
    }
  }
}

/**
 * Stamps a solid or hollow disc/drum along `'x'`, `'y'`, or `'z'`.
 */
function stampAxisDrum(g, cx, cy, cz, axis, a0, a1, rOuter, mat, rInner = 0, chan = 1) {
  const rc = Math.ceil(rOuter);
  for (let a = a0; a <= a1; a += 1) {
    for (let u = -rc; u <= rc; u += 1) {
      for (let v = -rc; v <= rc; v += 1) {
        const d = Math.hypot(u, v);
        if (d > rOuter + 0.25) continue;
        if (rInner > 0 && d < rInner) continue;
        if (axis === 'x') setU(g, cx + a, cy + v, cz + u, mat, chan);
        else if (axis === 'y') setU(g, cx + u, cy + a, cz + v, mat, chan);
        else setU(g, cx + u, cy + v, cz + a, mat, chan);
      }
    }
  }
}

/* ============================================================================
 * 18 PART 2 URBAN STREET FURNISHING SCULPTORS
 * ========================================================================== */

// 19. Glazed-Jar Pickle Vendor Counter (`c10_urb_clayjar_pickle_counter`) — vs = 0.017m
export function buildClayjarPickleCounter(id, ctx = {}) {
  const g = grid(118, 86, 62, 0.017);

  // Bluestone street footing & mortised elmwood stepped pickle vendor counter (x=6..112, z=6..56)
  g.box(6, 0, 6, 112, 3, 56, U.cobblePaving);
  for (const lx of [10, 56, 104]) {
    for (const lz of [9, 49]) {
      g.box(lx, 3, lz, lx + 4, 44, lz + 4, U.darkOak);
    }
  }
  // Enclosed front/side elmwood wainscoting with recessed relief panels & lower crock shelf
  g.box(10, 10, 10, 108, 13, 52, U.beechWood);
  g.box(10, 13, 49, 108, 43, 52, U.elmWood);
  g.box(10, 13, 10, 13, 43, 52, U.elmWood);
  g.box(105, 13, 10, 108, 43, 52, U.elmWood);
  for (const px of [18, 62]) {
    relief(g, px, 18, 52, 36, 20, U.darkOak);
  }
  // Reserve stoneware brine jars tucked on lower shelf
  for (const sx of [28, 48, 84]) {
    lathe(g, sx, 28, [[13, 5], [20, 7], [26, 5], [28, 6]], sx === 48 ? U.celadonGlaze : U.brownGlaze);
  }

  // Front tasting counter top (y=43..46 -> yTop=47 = 0.799m, z=28..55) + raised rear jar tier (y=43..51, z=8..31)
  g.box(8, 43, 8, 110, 46, 55, U.beechWood);
  g.box(8, 46, 8, 110, 51, 31, U.elmWood);
  g.box(7, 49, 7, 111, 52, 32, U.beechWood);

  // Rear tier: 3 big-bellied glazed pickle jars (2 crimson-cloth sealed, 1 open celadon jar with bamboo ladle)
  for (const [jx, jMat, sealed] of [
    [26, U.brownGlaze, true],
    [59, U.celadonGlaze, false],
    [91, U.brownGlaze, true],
  ]) {
    lathe(g, jx, 19, [[52, 8], [60, 12], [70, 11], [76, 7], [79, 8.5]], jMat);
    // Hemp rope waist tie & paper label patch on belly
    stampAxisDrum(g, jx, 0, 19, 'y', 65, 66, 12.4, U.hempRope, 10.5);
    g.box(jx - 4, 61, 30, jx + 4, 68, 31, U.parchment);
    setU(g, jx, 64, 31, U.silkCrimson);

    if (sealed) {
      // Continuous crimson cloth cover draped smoothly over jar mouth & tied with hemp cord
      drape(
        g,
        14,
        14,
        (u, v) => {
          const dx = u - 7;
          const dz = v - 7;
          const dist = Math.min(9, Math.hypot(dx, dz));
          const drop = dist <= 6 ? 81 : Math.round(81 - (dist - 6) * 2.2);
          return [jx + dx, drop, 19 + dz];
        },
        U.silkCrimson
      );
      stampAxisDrum(g, jx, 0, 19, 'y', 77, 78, 8.8, U.hempRope, 7.2);
    } else {
      // Open jar showing spiced amber pickled greens, leaned woven bamboo lid & long bamboo ladle!
      lathe(g, jx, 19, [[74, 7], [77, 7]], U.amberPickle);
      g.ellipsoid(jx - 2, 78, 19, 3, 1.5, 3, U.foliageBright);
      for (let h = 0; h <= 11; h += 1) {
        g.box(jx + 8 + Math.floor(h * 0.35), 52 + h, 13, jx + 10 + Math.floor(h * 0.35), 53 + h, 25, U.goldenBamboo);
      }
      strand(g, [[jx, 76, 19], [jx - 7, 84, 30]], U.greenBamboo, 1);
    }
  }

  // Front counter apron (leaving x=9..24, z=34..54 bare beechwood serving counter!): porcelain tasting dishes, tongs, parcel & steelyard
  for (const [dx, foodMat] of [
    [33, U.amberPickle],
    [51, U.foliageBright],
    [69, U.silkCrimson],
  ]) {
    lathe(g, dx, 42, [[46, 4], [48, 6.5], [49, 6.5]], U.porcelainWhite);
    stampAxisDrum(g, dx, 0, 42, 'y', 48, 49, 6.8, U.cobaltGlaze, 5.4);
    g.ellipsoid(dx, 50, 42, 4, 1.8, 4, foodMat);
  }
  // Bamboo serving tongs & twine-tied oil-paper parcel
  strand(g, [[57, 47, 48], [64, 48, 37], [58, 47, 36]], U.goldenBamboo);
  g.box(79, 46, 38, 90, 51, 48, U.parchment);
  g.box(84, 46, 37, 85, 52, 49, U.hempRope);
  // Brass steelyard balance beam & poise weight resting on front right wooden stand
  g.box(96, 46, 38, 99, 55, 41, U.darkOak);
  strand(g, [[86, 54, 43], [107, 55, 43]], U.brassBright);
  lathe(g, 92, 43, [[48, 3.5], [49, 4]], U.brassGold);
  strand(g, [[92, 54, 43], [92, 49, 43]], U.hempRope);
  g.box(103, 50, 42, 105, 54, 44, U.bronzeDeep);

  ensureSingleComponent(g, 58, 2, 30);
  return finish(id, g, ctx);
}

// 20. Upright Dyed-Cloth Bolt Rack (`c10_urb_cloth_bolt_upright_rack`) — vs = 0.017m
export function buildClothBoltUprightRack(id, ctx = {}) {
  const g = grid(108, 114, 58, 0.017);

  // Mortised beechwood A-frame base skids & slatted bottom fabric platform (x=8..100, z=7..51)
  g.box(10, 0, 7, 17, 5, 51, U.darkOak);
  g.box(85, 0, 7, 92, 5, 51, U.darkOak);
  g.box(10, 3, 11, 92, 6, 47, U.beechWood);

  // Twin A-frame slanted uprights meeting at carved top signboard crest (y=5..109)
  for (const lx of [12, 87]) {
    strand(g, [[lx + 1, 5, 11], [lx + 1, 104, 25]], U.elmWood, 2);
    strand(g, [[lx + 1, 5, 47], [lx + 1, 104, 33]], U.elmWood, 2);
    for (const ry of [32, 60, 88]) {
      const shrink = Math.round(((ry - 5) / 100) * 13);
      g.box(lx, ry, 11 + shrink, lx + 3, ry + 3, 47 - shrink, U.darkOak);
    }
  }
  // Crown shop crest rail
  g.box(8, 103, 23, 96, 109, 35, U.darkOak);
  relief(g, 24, 104, 35, 54, 4, U.brassGold);

  // 3 stepped horizontal display tiers holding plump rolled bolts of dyed cloth (indigo, crimson, saffron, emerald)
  const tiers = [
    { y: 34, z: 36, matA: U.silkIndigo, matB: U.silkCream },
    { y: 62, z: 33, matA: U.silkCrimson, matB: U.silkSaffron },
    { y: 90, z: 30, matA: U.silkEmerald, matB: U.silkSaffron },
  ];
  for (const [idx, t] of tiers.entries()) {
    const zLo = idx === 0 ? 28 : t.z - 5;
    const zHi = idx === 0 ? 44 : t.z + 5;
    const rBoltEnd = idx === 0 ? 65 : 85;
    g.box(12, t.y - 2, zLo, 90, t.y, zHi, U.beechWood);
    // Left & right cloth bolts on each bar with visible white core end-caps (leaving Tier 1 x=68..85 bare measuring shelf!)
    stampAxisDrum(g, 0, t.y + 5, t.z, 'x', 17, 50, 5.2, t.matA);
    stampAxisDrum(g, 0, t.y + 5, t.z, 'x', 16, 17, 2.2, U.woodEndgrain);
    stampAxisDrum(g, 0, t.y + 5, t.z, 'x', 53, rBoltEnd, 5.2, t.matB);
    stampAxisDrum(g, 0, t.y + 5, t.z, 'x', rBoltEnd, rBoltEnd + 1, 2.2, U.woodEndgrain);
    // Resist-dyed floral dots on indigo bolt
    if (idx === 0) {
      for (let x = 20; x <= 48; x += 5) {
        setU(g, x, t.y + 8, t.z + 4, U.silkCream);
        setU(g, x + 2, t.y + 5, t.z + 5, U.silkCream);
      }
    }
  }

  // Two continuous unbroken `drape()` display lengths unfurling over the front bars!
  drape(
    g,
    26,
    30,
    (u, v) => [
      20 + u,
      67 - v,
      38 + Math.round(Math.sin((v / 30) * Math.PI) * 4) + (u % 5 === 0 ? 1 : 0),
    ],
    (x, y, z) => ((x + y) % 6 === 0 ? U.silkSaffron : U.silkCrimson)(x, y, z)
  );
  drape(
    g,
    24,
    28,
    (u, v) => [
      56 + u,
      95 - v,
      35 + Math.round(Math.sin((v / 28) * Math.PI) * 4) + (u % 4 === 0 ? 1 : 0),
    ],
    (x, y, z) => (y % 5 === 0 ? U.silkCream(x, y, z) : U.silkSaffron(x, y, z))
  );

  // Lower deck: angled wicker bin holding upright rolled bolts of linen & silk
  g.box(18, 6, 14, 84, 18, 29, U.willowWicker);
  for (const [bx, bMat] of [
    [25, U.silkCream],
    [39, U.silkIndigo],
    [53, U.silkCrimson],
    [67, U.silkEmerald],
    [78, U.silkSaffron],
  ]) {
    strand(g, [[bx, 8, 21], [bx + 2, 31, 16]], bMat, 3);
  }

  // Side tailor's tool pocket with hanging brass yardstick & iron fabric shears (x=91..99)
  g.box(90, 44, 24, 97, 58, 36, U.elmWood);
  g.box(95, 22, 28, 97, 68, 31, U.brassBright);
  strand(g, [[95, 58, 33], [98, 65, 31]], U.steelBright, 1);
  strand(g, [[95, 58, 35], [98, 65, 36]], U.steelBright, 1);

  ensureSingleComponent(g, 14, 2, 28);
  return finish(id, g, ctx);
}

// 21. Iron-Bound Water Buckets & Yoke (`c10_urb_tinbucket_yoke_set`) — vs = 0.014m
export function buildTinbucketYokeSet(id, ctx = {}) {
  const g = grid(106, 70, 56, 0.014);
  const cz = 28;

  // Damp cobblestone street pad & carved bluestone porter's shoulder-rest block at rear center
  g.box(6, 0, 8, 100, 4, 48, U.cobblePaving);
  g.box(14, 4, 14, 92, 5, 42, U.wetCobble);
  // Bluestone porter resting block rising at rear center to cradle the shoulder pole
  g.box(43, 5, 10, 63, 28, 24, U.bluestone);
  g.box(41, 26, 9, 65, 30, 25, U.bluestoneLight);
  // Carved rest notch cradle linking block up to the arched mulberry carrying pole
  g.box(49, 30, 14, 57, 56, 20, U.darkOak);
  g.box(47, 54, 13, 59, 57, 29, U.darkOak);

  // Twin iron-hooped cedar & tinned-rim water buckets on left (x=25) and right (x=81)
  for (const [bx, hasDipper] of [
    [25, false],
    [81, true],
  ]) {
    lathe(g, bx, cz + 2, [[5, 13], [16, 14.5], [29, 16], [34, 16.5]], U.beechWood);
    // Forged iron hoops & tinned upper rim
    for (const hy of [9, 21, 32]) {
      const hr = hy < 12 ? 14.2 : hy < 24 ? 15.6 : 17.0;
      stampAxisDrum(g, bx, 0, cz + 2, 'y', hy, hy + 2, hr, hy === 32 ? U.tinPlate : U.castIron, hr - 1.8);
    }
    // Hollow water well filled with clear rippling water
    for (let y = 31; y <= 34; y += 1) {
      for (let dz = -14; dz <= 14; dz += 1) {
        for (let dx = -14; dx <= 14; dx += 1) {
          if (Math.hypot(dx, dz) <= 14.2) g.clear(bx + dx, y, cz + 2 + dz);
        }
      }
    }
    lathe(g, bx, cz + 2, [[30, 14], [32, 14]], U.waterClear);
    stampAxisDrum(g, bx, 0, cz + 2, 'y', 32, 32, 9, U.waterFoam, 7);
    stampAxisDrum(g, bx, 0, cz + 2, 'y', 32, 32, 3, U.waterFoam, 1.5);

    // Riveted iron bail ears, arched iron bail handle & taut hemp suspension rope + iron hook to yoke!
    for (const sz of [-16, 16]) {
      g.box(bx - 2, 31, cz + 2 + sz, bx + 2, 38, cz + 3 + sz, U.castIron);
    }
    strand(
      g,
      [
        [bx, 37, cz - 14],
        [bx, 47, cz - 8],
        [bx, 50, cz + 2],
        [bx, 47, cz + 12],
        [bx, 37, cz + 18],
      ],
      U.wroughtIron,
      1
    );
    strand(g, [[bx, 49, cz + 2], [bx, 59, cz + 1]], U.hempRope, 1);
    g.box(bx - 1, 57, cz, bx + 1, 61, cz + 2, U.castIron);

    if (hasDipper) {
      // Wooden gourd/ladle water scoop resting across right bucket rim
      lathe(g, bx + 3, cz + 4, [[32, 5], [35, 6]], U.ashWood);
      lathe(g, bx + 3, cz + 4, [[34, 4], [35, 4]], U.waterClear);
      strand(g, [[bx + 7, 35, cz + 6], [bx + 18, 39, cz + 15]], U.elmWood, 1);
    }
  }

  // Supple arched mulberry shoulder carrying-pole (扁担) spanning x=12..94 with iron end-ferrules
  for (let x = 12; x <= 94; x += 1) {
    const u = (x - 53) / 41;
    const py = 63 - Math.round(u * u * 5);
    g.box(x, py - 1, cz - 1, x, py + 1, cz + 2, Math.abs(x - 53) > 37 ? U.castIron : U.ashWood);
  }

  ensureSingleComponent(g, 53, 2, cz);
  return finish(id, g, ctx);
}

// 22. Burlap Grain-Sack Timber Pallet (`c10_urb_burlap_grain_pallet`) — vs = 0.016m
export function buildBurlapGrainPallet(id, ctx = {}) {
  const g = grid(104, 82, 86, 0.016);

  // Heavy slatted pine moisture-proof cargo pallet (3 thick skids + 7 deck planks)
  for (const sx of [10, 49, 88]) {
    g.box(sx, 0, 8, sx + 6, 6, 78, U.darkOak);
  }
  for (let pz = 8; pz <= 74; pz += 11) {
    g.box(8, 6, pz, 96, 9, pz + 7, U.beechWood);
  }

  // Helper to stamp a plump tied-ear coarse burlap grain sack
  function stampGrainSack(cx, cy, cz, rx, ry, rz, axisX = true, patchMat = null) {
    g.ellipsoid(cx, cy, cz, rx, ry, rz, (cx + cy) % 2 === 0 ? U.burlapCoarse : U.burlapShadow);
    // Stitched side seam & tied neck ear
    if (axisX) {
      strand(g, [[cx - rx + 2, cy, cz], [cx + rx - 2, cy, cz]], U.hempRope);
      g.box(cx + rx - 2, cy - 2, cz - 2, cx + rx + 1, cy + 2, cz + 2, U.hempRope);
      g.ellipsoid(cx + rx + 2, cy + 1, cz - 2, 2, 2, 2, U.burlapCoarse);
      g.ellipsoid(cx + rx + 2, cy + 1, cz + 2, 2, 2, 2, U.burlapCoarse);
    } else {
      strand(g, [[cx, cy, cz - rz + 2], [cx, cy, cz + rz - 2]], U.hempRope);
      g.box(cx - 2, cy - 2, cz + rz - 2, cx + 2, cy + 2, cz + rz + 1, U.hempRope);
      g.ellipsoid(cx - 2, cy + 1, cz + rz + 2, 2, 2, 2, U.burlapCoarse);
      g.ellipsoid(cx + 2, cy + 1, cz + rz + 2, 2, 2, 2, U.burlapCoarse);
    }
    if (patchMat) {
      g.box(cx - 4, cy + ry - 1, cz - 3, cx + 3, cy + ry, cz + 3, patchMat);
    }
  }

  // Layer 1 (y = 9..27): 4 interlocking horizontal sacks on pallet
  stampGrainSack(31, 17, 24, 19, 9, 12, true, U.silkCrimson);
  stampGrainSack(31, 17, 50, 19, 9, 12, true, null);
  stampGrainSack(69, 17, 25, 17, 9, 12, true, U.silkIndigo);

  // Layer 2 (y = 26..44) & Layer 3 crown sack (y = 42..58)
  stampGrainSack(33, 33, 37, 15, 9, 20, false, U.silkCrimson);
  stampGrainSack(61, 33, 27, 17, 9, 12, true, null);
  stampGrainSack(45, 49, 32, 17, 8, 12, true, U.silkIndigo);

  // Front-right upright open burlap sack (center x=71, z=56) with rolled cuff brimming with golden wheat!
  lathe(g, 71, 56, [[9, 13], [22, 15], [36, 13], [43, 12]], U.burlapCoarse);
  drape(
    g,
    24,
    7,
    (u, v) => {
      const a = (u / 24) * Math.PI * 2;
      const r = 12.5 + v * 0.45;
      return [71 + Math.round(Math.cos(a) * r), 44 - v, 56 + Math.round(Math.sin(a) * r)];
    },
    U.burlapShadow
  );
  g.ellipsoid(71, 44, 56, 11, 5, 11, U.wheatGold);
  // Gleaming brass grain-sampling probe (验粮钎) plunged at an angle into the open wheat mound!
  strand(g, [[70, 42, 55], [82, 66, 62]], U.brassBright, 1);
  g.box(81, 65, 61, 85, 69, 64, U.darkOak);

  // Square tapered wooden peck-measure斗 (木量斗) & wooden mill tally board resting on front pallet corner
  g.box(16, 9, 63, 30, 22, 76, U.elmWood);
  g.clearBox(18, 13, 65, 28, 23, 74);
  g.box(18, 13, 65, 28, 19, 74, U.wheatGold);
  g.box(15, 19, 62, 31, 21, 77, U.castIron);
  // Leaning wooden tally board with parchment sheet
  for (let h = 0; h <= 18; h += 1) {
    g.box(42, 9 + h, 72 - Math.floor(h * 0.3), 52, 10 + h, 73 - Math.floor(h * 0.3), U.beechWood);
  }
  g.box(44, 13, 70, 50, 23, 72, U.parchment);

  ensureSingleComponent(g, 50, 7, 42);
  return finish(id, g, ctx);
}

// 23. Street Cobbler Tool & Last Box (`c10_urb_cobbler_repair_kitbox`) — vs = 0.011m
export function buildCobblerRepairKitbox(id, ctx = {}) {
  const g = grid(66, 56, 52, 0.011);

  // Bluestone cobbler's street work mat uniting drawer kitbox, folding stool & cast-iron shoe-last stand
  g.box(4, 0, 5, 62, 4, 47, U.bluestoneDark);
  g.box(6, 4, 7, 60, 5, 45, U.cobblePaving);

  // Left: multi-drawer locust-wood carry toolbox (x=8..38, y=5..28, z=18..43) with arched handle!
  g.box(8, 5, 18, 38, 26, 42, U.elmWood);
  for (const bx of [8, 36]) {
    for (const bz of [18, 40]) {
      g.box(bx, 5, bz, bx + 2, 26, bz + 2, U.brassGold);
    }
  }
  // Upper drawer & half-open lower drawer pulled out to +Z revealing waxed thread spools & brass tacks!
  relief(g, 11, 17, 42, 24, 6, U.darkOak);
  g.box(22, 19, 43, 24, 21, 44, U.brassBright);
  g.box(11, 7, 36, 35, 14, 46, U.beechWood);
  g.clearBox(13, 9, 38, 33, 15, 45);
  for (const [sx, sMat] of [
    [16, U.silkIndigo],
    [21, U.silkCrimson],
    [26, U.silkSaffron],
    [30, U.brassBright],
  ]) {
    g.box(sx - 1, 9, 40, sx + 1, 13, 43, sMat);
  }
  // Flat beechwood cobbler work-lid on left half (x=8..20, yTop=27 -> 0.297m) + recessed right tool tray + arched handle bar
  g.box(8, 24, 18, 20, 26, 42, U.beechWood);
  g.clearBox(26, 24, 20, 36, 27, 40);
  // Cobbler's hammer, bristle brush & brass nail dish arranged neatly in right tool tray
  lathe(g, 31, 25, [[24, 3], [26, 3.5]], U.brassGold);
  g.box(27, 24, 30, 29, 26, 39, U.ashWood);
  g.box(26, 25, 29, 30, 27, 31, U.steelBright);
  g.box(32, 24, 32, 35, 27, 39, U.leatherBrown);
  for (const sz of [19, 41]) {
    g.box(22, 26, sz, 24, 43, sz + 1, U.darkOak);
  }
  g.box(21, 41, 19, 25, 44, 42, U.ashWood);

  // Rear right: low X-frame folding wooden camp stool with taut canvas seat (x=36..56, z=8..23)
  strand(g, [[38, 5, 9], [54, 22, 9]], U.beechWood, 1);
  strand(g, [[54, 5, 9], [38, 22, 9]], U.beechWood, 1);
  strand(g, [[38, 5, 22], [54, 22, 22]], U.beechWood, 1);
  strand(g, [[54, 5, 22], [38, 22, 22]], U.beechWood, 1);
  g.box(37, 21, 8, 55, 23, 10, U.darkOak);
  g.box(37, 21, 21, 55, 23, 23, U.darkOak);
  drape(
    g,
    16,
    11,
    (u, v) => [38 + u, 22 - Math.round(Math.sin((u / 16) * Math.PI) * 2), 10 + v],
    U.silkCream
  );

  // Front right: cast-iron cobbler's shoe-last anvil post supporting a brown leather boot being resoled!
  lathe(g, 49, 34, [[5, 7], [9, 5], [28, 2.5], [32, 4]], U.castIron);
  // Secondary heel-last branch arm
  strand(g, [[49, 21, 34], [42, 28, 34]], U.castIron, 2);
  g.box(39, 28, 32, 44, 30, 36, U.wroughtIron);
  // Inverted brown leather ankle boot fitted onto main top iron last (y=32..51)
  g.box(44, 32, 30, 53, 44, 38, U.leatherBrown);
  g.box(44, 42, 29, 59, 48, 39, U.leatherBrown);
  // upturned sole reinforced with gleaming brass hobnails!
  g.box(43, 48, 29, 60, 50, 39, U.leatherBlack);
  for (let nx = 45; nx <= 58; nx += 3) {
    setU(g, nx, 51, 31, U.brassBright);
    setU(g, nx, 51, 37, U.brassBright);
  }

  ensureSingleComponent(g, 33, 2, 26);
  return finish(id, g, ctx);
}

// 24. Flower-Peddler Wicker Basket Stand (`c10_urb_wicker_flower_basket`) — vs = 0.012m
export function buildWickerFlowerBasket(id, ctx = {}) {
  const g = grid(68, 72, 58, 0.012);
  const cx = 34;
  const cz = 29;

  // Slatted wooden peddler display stand & side floristry shear tray (y=0..16)
  for (const [lx, lz] of [
    [13, 12],
    [51, 12],
    [13, 43],
    [51, 43],
  ]) {
    g.box(lx, 0, lz, lx + 4, 15, lz + 4, U.elmWood);
  }
  g.box(13, 5, 13, 55, 7, 46, U.beechWood);
  g.box(11, 14, 10, 57, 17, 48, U.beechWood);
  // Florist twine ball & shears on lower stand + mortised front-left beechwood bouquet-wrapping shelf (x=7..18, z=34..48, yTop=43 -> 0.516m)
  g.ellipsoid(15, 19, 42, 3, 2.5, 3, U.hempRope);
  strand(g, [[48, 18, 44], [55, 18, 41]], U.steelBright, 1);
  g.box(8, 14, 35, 11, 40, 38, U.elmWood);
  g.box(8, 14, 45, 11, 40, 48, U.elmWood);
  g.box(8, 14, 35, 19, 17, 48, U.beechWood);
  g.box(7, 40, 34, 18, 42, 48, U.beechWood);

  // Flared woven peeled-willow flower basket with ribbed weave bands & braided side loop ears (y=17..42)
  for (let y = 17; y <= 41; y += 1) {
    const t = (y - 17) / 24;
    const rx = 14 + t * 9;
    const rz = 12 + t * 7;
    const rInner = y <= 20 ? 0 : Math.max(0, rx - 2.6);
    for (let dz = -Math.ceil(rz) - 1; dz <= Math.ceil(rz) + 1; dz += 1) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx += 1) {
        const dNorm = Math.hypot(dx / rx, dz / rz);
        if (dNorm > 1.04) continue;
        if (rInner > 0 && dNorm < 0.84) continue;
        const rib = (y + Math.round(Math.atan2(dz, dx) * 6)) % 2 === 0;
        setU(g, cx + dx, y, cz + dz, rib ? U.willowWicker : U.wickerLight);
      }
    }
  }
  // Braided wicker rim & twin side ear handles
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 22, 35, cz - 3],
        [cx + s * 27, 38, cz],
        [cx + s * 22, 41, cz + 3],
      ],
      U.willowWicker,
      1
    );
  }

  // Tall overarching twisted-wicker carry handle (y=41..68) + fluttering linen ribbon tag (`drape`)
  for (let a = 0; a <= 36; a += 1) {
    const ang = (a / 36) * Math.PI;
    const hx = cx - Math.round(Math.cos(ang) * 22);
    const hy = 41 + Math.round(Math.sin(ang) * 27);
    g.ellipsoid(hx, hy, cz, 2, 2, 2.2, a % 2 === 0 ? U.willowWicker : U.wickerLight);
  }
  drape(
    g,
    6,
    15,
    (u, v) => [cx + 19 + Math.round(v * 0.3), 55 - v, cz + u - 2],
    (x, y, z) => (y % 4 === 0 ? U.silkCrimson(x, y, z) : U.silkCream(x, y, z))
  );

  // Damp green moss mound overflowing with sunflowers, blush/crimson roses, violet lavender & cascading eucalyptus!
  g.ellipsoid(cx, 38, cz, 19, 6, 15, U.foliageDeep);
  // Cascading eucalyptus & ivy sprigs over front/back wicker rim
  for (const [ex, ez] of [
    [cx - 12, cz + 15],
    [cx + 8, cz + 16],
    [cx - 6, cz - 16],
    [cx + 11, cz - 15],
  ]) {
    strand(g, [[ex, 42, ez], [ex, 33, ez + Math.sign(ez - cz) * 3]], U.foliageBright, 2);
  }
  // Golden sunflowers with dark brown seed centers
  for (const [fx, fy, fz] of [
    [cx - 8, 46, cz + 5],
    [cx + 9, 47, cz + 4],
    [cx, 49, cz - 4],
  ]) {
    strand(g, [[fx, 38, fz], [fx, fy - 1, fz]], U.foliageDeep, 1);
    g.ellipsoid(fx, fy, fz, 5.5, 2, 5.5, U.petalGold);
    g.ellipsoid(fx, fy + 1, fz, 2.5, 1.5, 2.5, U.darkOak);
  }
  // Scarlet & blush-pink garden roses
  for (const [rx, ry, rz, rMat] of [
    [cx - 14, 44, cz - 2, U.petalRose],
    [cx + 14, 44, cz - 3, U.petalBlush],
    [cx - 2, 46, cz + 10, U.petalRose],
    [cx + 5, 45, cz + 11, U.petalBlush],
    [cx - 9, 45, cz - 9, U.petalBlush],
    [cx + 8, 46, cz - 9, U.petalRose],
  ]) {
    strand(g, [[rx, 38, rz], [rx, ry - 1, rz]], U.foliageBright, 1);
    g.ellipsoid(rx, ry, rz, 3.5, 3, 3.5, rMat);
  }
  // Tall violet lavender spikes rising in the crown
  for (const [vx, vz] of [
    [cx - 5, cz],
    [cx + 5, cz + 1],
    [cx + 1, cz - 9],
  ]) {
    strand(g, [[vx, 39, vz], [vx, 55, vz]], U.foliageBright, 1);
    for (let y = 47; y <= 56; y += 2) {
      g.ellipsoid(vx, y, vz, 2, 1.5, 2, U.petalViolet);
    }
  }

  ensureSingleComponent(g, cx, 15, cz);
  return finish(id, g, ctx);
}

// 25. Timber-Windlass Cobble Street Well (`c10_urb_windlass_street_well`) — vs = 0.018m
export function buildWindlassStreetWell(id, ctx = {}) {
  const g = grid(96, 134, 88, 0.018);
  const cx = 48;
  const cz = 44;

  // Grooved anti-slip cobblestone drainage platform & carved stone spill-trough (y=0..7)
  g.box(8, 0, 8, 88, 5, 80, U.cobblePaving);
  stampOctagonPrism(g, cx, cz, 5, 8, 34, U.bluestoneDark);
  // Front carved bluestone water trough catching spilled bucket water (z=68..79)
  g.box(32, 5, 68, 64, 15, 79, U.bluestone);
  g.clearBox(35, 9, 71, 61, 16, 76);
  g.box(35, 9, 71, 61, 13, 76, U.waterClear);

  // Thick octagonal carved bluestone wellhead curb with rope-worn coping lip (y=8..42)
  stampOctagonPrism(g, cx, cz, 8, 16, 28, U.bluestone, 18);
  stampOctagonPrism(g, cx, cz, 17, 36, 26, U.bluestoneLight, 18);
  stampOctagonPrism(g, cx, cz, 37, 42, 28, U.granitePale, 17);
  // Deep shimmering well water inside shaft (y=8..18)
  stampOctagonPrism(g, cx, cz, 8, 17, 18, U.waterClear);
  stampAxisDrum(g, cx, 0, cz, 'y', 17, 17, 11, U.waterFoam, 8.5);

  // Twin heavy mortised oak posts rising from well curb to pitched grey-tile canopy roof (y=42..104)
  for (const s of [-1, 1]) {
    const px = cx + s * 23;
    g.box(px - 3, 20, cz - 3, px + 3, 102, cz + 3, U.darkOak);
    g.box(px - 4, 42, cz - 4, px + 4, 46, cz + 4, U.castIron);
    // Diagonal knee braces up to canopy tie-beams
    strand(g, [[px, 78, cz], [px - s * 13, 98, cz]], U.elmWood, 2);
    strand(g, [[px, 80, cz], [px, 98, cz - 14]], U.elmWood, 2);
    strand(g, [[px, 80, cz], [px, 98, cz + 14]], U.elmWood, 2);
  }
  // Upper canopy tie-beams & purlins
  g.box(16, 98, cz - 3, 80, 103, cz + 3, U.darkOak);
  g.box(21, 96, cz - 22, 27, 100, cz + 22, U.elmWood);
  g.box(69, 96, cz - 22, 75, 100, cz + 22, U.elmWood);

  // Pitched grey-tile well pavilion roof with upturned eaves & terracotta ridge crest (y=98..130)
  for (let z = cz - 28; z <= cz + 28; z += 1) {
    const u = Math.abs(z - cz) / 28;
    const ry = 100 + Math.round(25 * (1 - u) + 3 * Math.pow(u, 3));
    const mat = Math.abs(z - cz) % 4 === 0 ? U.bluestoneDark : U.roofTile;
    g.box(12, ry - 2, z, 84, ry, z, mat);
  }
  // Gable timber infill & terracotta ridge beam with finials
  for (const gx of [15, 81]) {
    for (let z = cz - 22; z <= cz + 22; z += 1) {
      const topY = 99 + Math.round(23 * (1 - Math.abs(z - cz) / 28));
      if (topY >= 99) g.box(gx, 98, z, gx + 1, topY, z, U.beechWood);
    }
  }
  g.box(10, 125, cz - 2, 86, 129, cz + 2, U.redBrick);
  g.box(10, 129, cz - 1, 13, 132, cz + 1, U.brassGold);
  g.box(83, 129, cz - 1, 86, 132, cz + 1, U.brassGold);

  // Hand-cranked wooden windlass drum wrapped in coiled hemp rope + forged-iron S-crank (y=68)
  stampAxisDrum(g, 0, 68, cz, 'x', 20, 82, 2, U.wroughtIron);
  stampAxisDrum(g, 0, 68, cz, 'x', 29, 67, 6, U.elmWood);
  for (let rx = 34; rx <= 62; rx += 2) {
    stampAxisDrum(g, 0, 68, cz, 'x', rx, rx, 7.2, U.hempRope, 5.5);
  }
  // Forged-iron crank arm & turned ashwood handle outside right post (x=78..88)
  g.box(80, 67, cz - 1, 82, 82, cz + 1, U.castIron);
  g.box(81, 80, cz - 1, 90, 82, cz + 1, U.ashWood);

  // Taut vertical hemp rope suspending an iron-hooped cedar draw-bucket brimming with fresh well water!
  strand(g, [[cx, 68, cz + 6], [cx, 44, cz + 4]], U.hempRope, 1);
  strand(g, [[cx, 45, cz - 3], [cx, 40, cz - 7], [cx, 40, cz + 9], [cx, 45, cz + 5]], U.wroughtIron, 1);
  lathe(g, cx, cz + 1, [[24, 6.5], [32, 7.5], [39, 8.2]], U.beechWood);
  stampAxisDrum(g, cx, 0, cz + 1, 'y', 27, 28, 7.5, U.castIron, 6);
  stampAxisDrum(g, cx, 0, cz + 1, 'y', 36, 37, 8.6, U.castIron, 7);
  lathe(g, cx, cz + 1, [[37, 7], [38, 7]], U.waterClear);

  ensureSingleComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 26. Octagonal Bluestone Drinking Basin (`c10_urb_octagonal_water_basin`) — vs = 0.018m
export function buildOctagonalWaterBasin(id, ctx = {}) {
  const g = grid(106, 74, 106, 0.018);
  const cx = 53;
  const cz = 53;

  // Stepped octagonal plaza stone apron & moulded bluestone basin walls (y=0..33)
  stampOctagonPrism(g, cx, cz, 0, 4, 49, U.cobblePaving);
  stampOctagonPrism(g, cx, cz, 5, 8, 45, U.bluestoneDark);
  stampOctagonPrism(g, cx, cz, 9, 28, 41, U.bluestone, 34);
  // Carved relief mouldings & wide polished granite coping lip
  stampOctagonPrism(g, cx, cz, 16, 21, 42, U.bluestoneLight, 40);
  stampOctagonPrism(g, cx, cz, 29, 33, 43, U.granitePale, 33);

  // Deep clear turquoise fountain pool with concentric foam ripples (y=9..27)
  stampOctagonPrism(g, cx, cz, 9, 26, 34, U.waterClear);
  for (const rr of [16, 25]) {
    stampAxisDrum(g, cx, 0, cz, 'y', 27, 27, rr + 1.2, U.waterFoam, rr - 0.6);
  }

  // Central sculpted octagonal stone fountain column & 4 brass lion-head water spouts (y=9..70)
  stampOctagonPrism(g, cx, cz, 9, 34, 12, U.bluestoneDark);
  stampOctagonPrism(g, cx, cz, 35, 56, 9, U.bluestoneLight);
  stampOctagonPrism(g, cx, cz, 57, 62, 11, U.granitePale);
  lathe(g, cx, cz, [[63, 7], [67, 4], [71, 2]], U.brassGold);

  // 4 carved brass beast-head spouts gushing unbroken foaming water arcs into the basin!
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    g.box(cx + dx * 8 - 3, 45, cz + dz * 8 - 3, cx + dx * 11 + 3, 52, cz + dz * 11 + 3, U.brassGold);
    setU(g, cx + dx * 12, 48, cz + dz * 12, U.brassBright);
    strand(
      g,
      [
        [cx + dx * 12, 47, cz + dz * 12],
        [cx + dx * 19, 43, cz + dz * 19],
        [cx + dx * 23, 35, cz + dz * 23],
        [cx + dx * 25, 26, cz + dz * 25],
      ],
      U.waterFoam,
      2
    );
  }

  // Wooden bucket resting on plaza step & burnished copper ladle perched on basin coping
  lathe(g, cx + 38, cz + 26, [[33, 5.5], [43, 6.5]], U.beechWood);
  stampAxisDrum(g, cx + 38, 0, cz + 26, 'y', 36, 37, 6.8, U.castIron, 5.2);
  lathe(g, cx + 38, cz + 26, [[41, 5], [42, 5]], U.waterClear);

  lathe(g, cx - 37, cz + 12, [[34, 3.5], [37, 4]], U.copperRed);
  strand(g, [[cx - 35, 37, cz + 14], [cx - 27, 39, cz + 22]], U.elmWood, 1);

  ensureSingleComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 27. Stepped-Roof Civic Notice Pillar (`c10_urb_stepped_cap_notice_pillar`) — vs = 0.018m
export function buildSteppedCapNoticePillar(id, ctx = {}) {
  const g = grid(68, 138, 68, 0.018);
  const cx = 34;
  const cz = 34;

  // 3-tier octagonal granite stepped pedestal base (y=0..18)
  stampOctagonPrism(g, cx, cz, 0, 5, 29, U.graniteWarm);
  stampOctagonPrism(g, cx, cz, 6, 11, 24, U.bluestone);
  stampOctagonPrism(g, cx, cz, 12, 18, 20, U.granitePale);

  // Heavy octagonal oak-paneled & bluestone-quoined civic notice shaft (y=19..96)
  stampOctagonPrism(g, cx, cz, 19, 96, 16, U.darkOak);
  stampOctagonPrism(g, cx, cz, 23, 92, 16.5, U.elmWood, 14);
  // Moulded waist & neck collars + front corbeled oak notice/pamphlet shelf ledge (x=22..46, z=51..61, yTop=25 -> 0.450m)
  stampOctagonPrism(g, cx, cz, 19, 22, 18, U.bluestoneDark);
  stampOctagonPrism(g, cx, cz, 93, 97, 19, U.darkOak);
  for (const kx of [24, 43]) {
    g.box(kx, 17, 50, kx + 2, 22, 61, U.darkOak);
  }
  g.box(22, 22, 50, 46, 24, 64, U.elmWood);

  // Overlapping official white/parchment/blue handbills, red wax seals & brass tacks on all 4 faces!
  const bills = [
    // +Z face
    [cx - 8, 56, 51, 9, 22, U.parchment, true],
    [cx + 2, 46, 51, 7, 18, U.porcelainWhite, true],
    [cx - 6, 30, 51, 12, 13, U.blueBill, true],
    // -Z face
    [cx - 9, 52, 17, 10, 24, U.porcelainWhite, true],
    [cx + 2, 34, 17, 7, 20, U.parchment, true],
    // +X face
    [51, 54, cz - 8, 22, 9, U.parchment, false],
    [51, 32, cz - 5, 16, 11, U.blueBill, false],
    // -X face
    [17, 48, cz - 7, 24, 10, U.porcelainWhite, false],
    [17, 28, cz + 1, 15, 7, U.parchment, false],
  ];
  for (const [bx, by, bz, spanA, spanB, bMat, isZFace] of bills) {
    if (isZFace) {
      g.box(bx, by, bz, bx + spanA, by + spanB, bz, bMat);
      setU(g, bx + 1, by + spanB - 1, bz, U.brassBright);
      setU(g, bx + spanA - 1, by + spanB - 1, bz, U.brassBright);
      g.box(bx + spanA - 3, by + 2, bz, bx + spanA - 1, by + 4, bz, U.silkCrimson);
    } else {
      g.box(bx, by, bz, bx, by + spanA, bz + spanB, bMat);
      setU(g, bx, by + spanA - 1, bz + 1, U.brassBright);
      setU(g, bx, by + spanA - 1, bz + spanB - 1, U.brassBright);
      g.box(bx, by + 2, bz + spanB - 3, bx, by + 4, bz + spanB - 1, U.silkCrimson);
    }
  }

  // Double-eave stepped patinated-bronze & grey-tile pyramidal cap + brass finial (y=98..136)
  for (let h = 0; h <= 14; h += 1) {
    const r = Math.max(8, 28 - Math.floor(h * 1.15));
    stampOctagonPrism(g, cx, cz, 98 + h, 98 + h, r, h % 3 === 0 ? U.copperPatina : U.roofTile);
  }
  stampOctagonPrism(g, cx, cz, 113, 116, 15, U.darkOak);
  for (let h = 0; h <= 13; h += 1) {
    const r = Math.max(3, 21 - Math.floor(h * 1.35));
    stampOctagonPrism(g, cx, cz, 117 + h, 117 + h, r, h % 2 === 0 ? U.copperPatina : U.roofTile);
  }
  lathe(g, cx, cz, [[130, 4], [133, 2.5], [136, 1]], U.brassBright);

  // 4 hanging wrought-iron & warm glowing amber corner wind-lanterns under lower eaves!
  for (const [sx, sz] of [
    [-19, -19],
    [19, -19],
    [-19, 19],
    [19, 19],
  ]) {
    const lx = cx + sx;
    const lz = cz + sz;
    g.box(lx, 95, lz, lx, 99, lz, U.castIron);
    g.box(lx - 2, 94, lz - 2, lx + 2, 95, lz + 2, U.castIron);
    g.box(lx - 1, 90, lz - 1, lx + 1, 93, lz + 1, U.lanternGlow, MAT_LAMP);
    g.box(lx - 2, 89, lz - 2, lx + 2, 89, lz + 2, U.brassGold);
  }

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

// 28. Iron-Banded Cedar Street Bin (`c10_urb_ironband_street_bin`) — vs = 0.014m
export function buildIronbandStreetBin(id, ctx = {}) {
  const g = grid(72, 84, 56, 0.014);
  const bx = 30;
  const bz = 29;

  // Bluestone curbside paving slab & raised rear granite curb riser (x=6..66, z=6..50)
  g.box(6, 0, 6, 66, 4, 50, U.cobblePaving);
  g.box(6, 4, 6, 66, 11, 15, U.granitePale);

  // Thick cedar-slat tapered cylindrical waste bin bound with twin wide forged-iron hoops (y=4..60)
  for (let y = 4; y <= 58; y += 1) {
    const r = 13.5 + ((y - 4) / 54) * 3.0;
    const rIn = y <= 8 ? 0 : r - 2.6;
    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.25 || (rIn > 0 && d < rIn)) continue;
        const seam = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 16) % 2 === 0;
        setU(g, bx + dx, y, bz + dz, seam ? U.elmWood : U.beechWood);
      }
    }
  }
  for (const [hy, hr] of [
    [13, 14.8],
    [34, 15.9],
    [53, 17.0],
  ]) {
    stampAxisDrum(g, bx, 0, bz, 'y', hy, hy + 3, hr, U.castIron, hr - 2.2);
  }
  // Forged-iron side ring handles & front foot-pedal linkage
  for (const s of [-1, 1]) {
    g.box(bx + s * 17, 42, bz - 2, bx + s * 19, 46, bz + 2, U.castIron);
    strand(g, [[bx + s * 18, 43, bz - 3], [bx + s * 20, 38, bz], [bx + s * 18, 43, bz + 3]], U.wroughtIron, 1);
  }
  g.box(bx - 3, 5, bz + 14, bx + 3, 7, bz + 20, U.castIron);
  g.box(bx - 1, 6, bz - 17, bx + 1, 59, bz - 15, U.wroughtIron);

  // Hinged sloped half-open cedar & iron rain-shedding lid (y=58..71)
  for (let z = bz - 16; z <= bz + 16; z += 1) {
    const lift = Math.max(0, Math.round((z - (bz - 16)) * 0.36));
    for (let x = bx - 16; x <= bx + 16; x += 1) {
      if (Math.hypot(x - bx, z - bz) <= 16.8) {
        setU(g, x, 59 + lift, z, Math.abs(x - bx) > 14 ? U.castIron : U.darkOak);
      }
    }
  }
  g.box(bx - 3, 70, bz + 11, bx + 3, 73, bz + 14, U.brassGold);

  // Side iron clamp holding a tall bound bamboo-twig street broom (y=6..81) & sheet-iron dustpan!
  g.box(bx + 16, 35, bz + 1, bx + 25, 37, bz + 5, U.castIron);
  // Bamboo broom handle & flared golden-bamboo twig head resting on cobbles
  strand(g, [[53, 28, 32], [56, 80, 29]], U.greenBamboo, 1);
  for (let y = 4; y <= 28; y += 1) {
    const flare = Math.round(((28 - y) / 24) * 6);
    g.box(51 - flare, y, 29 - Math.floor(flare * 0.6), 55 + flare, y, 35 + Math.floor(flare * 0.6), y > 23 ? U.silkCrimson : U.goldenBamboo);
  }
  // Riveted sheet-iron dustpan with upright wooden handle beside broom
  g.box(46, 4, 15, 62, 6, 26, U.wroughtIron);
  g.box(46, 6, 15, 62, 12, 17, U.wroughtIron);
  g.box(46, 6, 15, 48, 11, 25, U.wroughtIron);
  g.box(60, 6, 15, 62, 11, 25, U.wroughtIron);
  strand(g, [[54, 11, 16], [54, 38, 16]], U.elmWood, 1);

  ensureSingleComponent(g, bx, 2, bz);
  return finish(id, g, ctx);
}

// 29. Polished Bluestone Alley Bench (`c10_urb_stoneslab_alley_bench`) — vs = 0.015m
export function buildStoneslabAlleyBench(id, ctx = {}) {
  const g = grid(124, 58, 56, 0.015);

  // Moss-edged grey-brick alley courtyard floor & rear low carved brick-planter parapet (ensures Y span ~54 >= 52!)
  g.box(4, 0, 4, 120, 4, 52, U.cobblePaving);
  for (let mx = 8; mx <= 114; mx += 11) {
    g.box(mx, 4, 48, mx + 4, 4, 51, U.mossGreen);
  }
  // Rear low grey-brick & bluestone-coped alley planter parapet (z=5..19, y=4..46)
  g.box(6, 4, 5, 118, 38, 18, U.greyBrick);
  for (const px of [6, 59, 112]) {
    g.box(px, 4, 4, px + 6, 44, 19, U.bluestone);
    g.box(px - 1, 44, 3, px + 7, 47, 20, U.granitePale);
  }
  g.box(12, 36, 4, 112, 40, 19, U.bluestoneLight);
  g.clearBox(14, 34, 7, 58, 41, 16);
  g.clearBox(66, 34, 7, 110, 41, 16);
  g.box(14, 34, 7, 58, 39, 16, U.darkOak);
  g.box(66, 34, 7, 110, 39, 16, U.darkOak);
  // Lush alley planter foliage, trailing ivy & white/gold blossoms rising to y=54
  for (let fx = 16; fx <= 108; fx += 6) {
    if (fx >= 58 && fx <= 66) continue;
    g.ellipsoid(fx, 43, 11, 4.5, 5, 4, (fx - 16) % 12 === 0 ? U.foliageDeep : U.foliageBright);
    if ((fx - 16) % 12 === 0) {
      g.ellipsoid(fx, 49, 11, 3, 4, 3, U.foliageBright);
      g.ellipsoid(fx, 53, 11, 2, 1.5, 2, (fx - 16) % 24 === 0 ? U.petalGold : U.silkCream);
    }
    if (fx % 18 === 0) {
      strand(g, [[fx, 40, 19], [fx + 1, 27, 20]], U.foliageBright, 1);
    }
  }

  // Front alley bench: twin carved lion-paw / drum bluestone supports + thick polished bluestone slab (z=25..47)
  for (const dx of [28, 96]) {
    g.box(dx - 8, 4, 26, dx + 8, 9, 46, U.bluestoneDark);
    lathe(g, dx, 36, [[9, 7.5], [17, 9.5], [25, 7.5]], U.bluestone);
    relief(g, dx - 5, 12, 45, 10, 9, U.granitePale);
  }
  // Thick monolithic polished bluestone bench slab (x=12..112, y=25..32, z=25..47)
  g.box(12, 25, 25, 112, 31, 47, U.bluestoneLight);
  g.box(13, 31, 26, 111, 32, 46, U.granitePale);

  // Indigo floral-printed cotton seat cushion (`drape`), woven palm-leaf fan & purple-clay teapot on slab!
  drape(
    g,
    24,
    22,
    (u, v) => [
      22 + u,
      v === 0 || v === 22 ? 29 : 33,
      25 + v,
    ],
    (x, y, z) => ((x + z) % 5 === 0 ? U.silkCream(x, y, z) : U.silkIndigo(x, y, z))
  );
  // Woven palm-leaf hand fan (蒲扇) resting right-of-center, leaving x=48..63 bare polished stone seat/tea slab
  g.ellipsoid(71, 33, 35, 6, 1, 5, U.goldenBamboo);
  strand(g, [[76, 33, 36], [82, 33, 39]], U.elmWood, 1);
  // Purple-clay teapot & porcelain teacup on right end
  lathe(g, 92, 34, [[33, 3.5], [37, 4.5], [39, 2.5], [40, 1]], U.brownGlaze);
  strand(g, [[88, 36, 34], [85, 38, 34]], U.brownGlaze, 1);
  strand(g, [[96, 37, 34], [98, 35, 34]], U.brownGlaze, 1);
  lathe(g, 102, 38, [[33, 2], [36, 2.5]], U.porcelainWhite);

  ensureSingleComponent(g, 62, 2, 28);
  return finish(id, g, ctx);
}

// 30. Carved Stone Hitching Bollard (`c10_urb_alley_hitching_bollard`) — vs = 0.014m
export function buildAlleyHitchingBollard(id, ctx = {}) {
  const g = grid(72, 84, 56, 0.014);

  // Cobblestone corner apron indented with iron-rimmed horseshoe marks (x=6..66, z=8..48)
  g.box(6, 0, 8, 66, 5, 48, U.cobblePaving);

  // Left: chamfered square bluestone hitching pillar with carved crouching stone guardian lion finial (center x=24, z=28)
  const px = 24;
  const pz = 28;
  stampOctagonPrism(g, px, pz, 5, 13, 13, U.bluestoneDark);
  g.box(px - 9, 14, pz - 9, px + 9, 54, pz + 9, U.bluestone);
  // Chamfer corners & carved lotus capital collar
  for (const sx of [-9, 9]) {
    for (const sz of [-9, 9]) {
      g.clearBox(px + sx, 15, pz + sz, px + sx, 53, pz + sz);
    }
  }
  g.box(px - 11, 54, pz - 11, px + 11, 59, pz + 11, U.granitePale);
  g.box(px - 10, 34, pz - 10, px + 10, 37, pz + 10, U.bluestoneLight);

  // Sculpted crouching bluestone guardian lion finial atop bollard (y=60..80)
  g.ellipsoid(px, 65, pz - 1, 7, 6, 8, U.bluestoneLight);
  g.ellipsoid(px, 73, pz + 2, 6.5, 6, 6.5, U.granitePale);
  // Lion mane curls, ears, snout & stone brocade ball under front paws
  for (const s of [-1, 1]) {
    g.ellipsoid(px + s * 5, 77, pz + 1, 2, 2.5, 2, U.bluestone);
    g.box(px + s * 3, 60, pz + 5, px + s * 5, 65, pz + 9, U.bluestoneLight);
    setU(g, px + s * 3, 74, pz + 8, U.castIron);
  }
  g.ellipsoid(px, 62, pz + 7, 3, 3, 3, U.brassGold);

  // Forged-iron transverse tie-bar, heavy hitching ring & knotted hemp tether rope draping to cobbles
  g.box(px - 13, 41, pz - 2, px + 13, 44, pz + 2, U.castIron);
  stampAxisDrum(g, px, 38, pz + 11, 'z', -1, 1, 6, U.wroughtIron, 3.6);
  g.box(px - 2, 41, pz + 9, px + 2, 44, pz + 12, U.castIron);
  strand(
    g,
    [
      [px, 34, pz + 12],
      [px + 6, 24, pz + 15],
      [px + 14, 12, pz + 15],
      [px + 20, 6, pz + 13],
    ],
    U.hempRope,
    2
  );

  // Right: nailed cedar wooden hay-and-oats feed box mounted beside bollard (x=37..63, z=15..41, y=5..32)
  for (const [lx, lz] of [
    [38, 16],
    [59, 16],
    [38, 37],
    [59, 37],
  ]) {
    g.box(lx, 5, lz, lx + 4, 30, lz + 4, U.darkOak);
  }
  g.box(37, 13, 15, 63, 28, 41, U.beechWood);
  g.box(36, 16, 14, 64, 18, 42, U.castIron);
  g.clearBox(40, 17, 18, 60, 29, 38);
  // Golden hay & orange feed carrots heaped inside feed box
  g.box(40, 17, 18, 60, 25, 38, U.dryHay);
  g.ellipsoid(50, 26, 28, 8, 3.5, 7, U.wheatGold);
  strand(g, [[45, 28, 25], [51, 29, 30]], U.amberPickle, 1);
  strand(g, [[53, 28, 24], [57, 29, 29]], U.amberPickle, 1);

  ensureSingleComponent(g, 34, 2, 28);
  return finish(id, g, ctx);
}

// 31. Eaves Rainwater Copper Vat (`c10_urb_rainwater_copper_vat`) — vs = 0.016m
export function buildRainwaterCopperVat(id, ctx = {}) {
  const g = grid(82, 76, 78, 0.016);
  const cx = 41;
  const cz = 41;

  // Bluestone drainage pad & 3 carved beast-paw stone feet cradling the fire-water vat (y=0..13)
  stampOctagonPrism(g, cx, cz, 0, 4, 35, U.cobblePaving);
  stampOctagonPrism(g, cx, cz, 5, 10, 28, U.bluestoneDark);
  for (const angDeg of [30, 150, 270]) {
    const rad = (angDeg * Math.PI) / 180;
    const fx = cx + Math.round(Math.cos(rad) * 26);
    const fz = cz + Math.round(Math.sin(rad) * 26);
    g.ellipsoid(fx, 8, fz, 6, 4.5, 6, U.bluestoneLight);
  }

  // Wide-bellied hammered red-copper fire-safety vat streaked with natural verdigris green patina (y=11..64)
  const profile = [
    [11, 21],
    [20, 28],
    [34, 33],
    [48, 32],
    [58, 28],
    [62, 30.5],
    [64, 29.5],
  ];
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      const rIn = y < 56 ? 0 : r - 3.2;
      const rc = Math.ceil(r);
      for (let dz = -rc; dz <= rc; dz += 1) {
        for (let dx = -rc; dx <= rc; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > r + 0.25 || (rIn > 0 && d < rIn)) continue;
          const streak = Math.sin(dx * 0.25 + dz * 0.19) * 5;
          const isPatina = y > 50 || y < 18 || Math.abs(y - 36 - streak) < 2.2;
          setU(g, cx + dx, y, cz + dz, isPatina ? U.copperPatina : U.copperRed);
        }
      }
    }
  }
  // Riveted horizontal bronze belly band & twin sculpted brass lion-mask ring handles on -X / +X!
  stampAxisDrum(g, cx, 0, cz, 'y', 39, 41, 33.6, U.bronzeDeep, 31.5);
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 33, 44, cz, 2.5, 5, 5, U.brassGold);
    stampAxisDrum(g, cx + s * 35, 38, cz, 'x', -1, 1, 5.5, U.brassBright, 3.2);
  }

  // Clear rainwater pool inside vat rim (y=56..60) + floating red-lacquered wooden water scoop!
  lathe(g, cx, cz, [[56, 26], [60, 26]], U.waterClear);
  stampAxisDrum(g, cx - 4, 0, cz - 5, 'y', 60, 60, 10, U.waterFoam, 8);
  // Red-lacquered wooden water dipper floating on surface
  g.box(cx + 3, 60, cz + 2, cx + 15, 65, cz + 13, U.redLacquer);
  g.clearBox(cx + 5, 62, cz + 4, cx + 13, 66, cz + 11);
  g.box(cx + 5, 61, cz + 4, cx + 13, 63, cz + 11, U.waterClear);
  strand(g, [[cx + 15, 64, cz + 7], [cx + 25, 68, cz + 12]], U.redLacquer, 1);

  // Rear patinated-copper eaves downspout elbow feeding rainwater trickle into vat (z=8..24, y=4..73)
  lathe(g, cx, 11, [[4, 4.5], [68, 4]], U.copperPatina);
  g.box(cx - 5, 35, 7, cx + 5, 38, 16, U.castIron);
  strand(g, [[cx, 68, 11], [cx, 72, 18], [cx, 69, 25]], U.copperPatina, 3);
  strand(g, [[cx, 68, 25], [cx, 60, 28]], U.waterFoam, 1);

  ensureSingleComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 32. Mason Leaning Wall-Repair Ladder (`c10_urb_leaning_wall_ladder`) — vs = 0.018m
export function buildLeaningWallLadder(id, ctx = {}) {
  const g = grid(68, 132, 62, 0.018);

  // Self-standing flagstone mason's work apron (x=6..62, z=6..56, y=0..5)
  g.box(6, 0, 6, 62, 5, 56, U.cobblePaving);

  // Rear weathered grey-brick & fresh white lime-plaster repair wall pier (x=8..60, z=8..18, y=5..122)
  g.box(8, 5, 8, 60, 116, 17, U.greyBrick);
  // Stepped brick end-pilaster & stone coping cap
  g.box(8, 5, 7, 16, 120, 19, U.bluestone);
  g.box(7, 116, 6, 61, 121, 19, U.bluestoneLight);
  // Exposed red-brick masonry repair patch & fresh white lime-mortar plaster coat troweled across +Z wall face!
  g.box(20, 48, 16, 48, 92, 18, U.redBrick);
  g.box(18, 18, 18, 54, 68, 19, U.limeMortar);
  g.clearBox(36, 52, 18, 55, 70, 19);

  // Sturdy twin-rail white-ashwood 8-rung repair ladder leaning from z=50 (y=5) up to wall top z=18 (y=127)!
  const xL = 22;
  const xR = 44;
  for (const rx of [xL, xR]) {
    g.box(rx - 2, 5, 48, rx + 2, 9, 53, U.castIron);
    strand(g, [[rx, 7, 50], [rx, 127, 18]], U.ashWood, 2);
  }
  for (let rung = 1; rung <= 8; rung += 1) {
    const t = rung / 9;
    const ry = Math.round(7 + t * 118);
    const rz = Math.round(50 - t * 32);
    g.box(xL, ry - 1, rz - 1, xR, ry + 1, rz + 1, U.beechWood);
  }

  // Tin mortar pail brimming with white lime plaster hanging by an iron S-hook from rung #5!
  const hookY = 72;
  const hookZ = 32;
  strand(g, [[xR - 4, hookY, hookZ], [xR - 4, hookY - 8, hookZ + 3]], U.castIron, 1);
  strand(g, [[xR - 8, hookY - 12, hookZ + 3], [xR - 4, hookY - 7, hookZ + 3], [xR, hookY - 12, hookZ + 3]], U.wroughtIron, 1);
  lathe(g, xR - 4, hookZ + 3, [[hookY - 23, 5], [hookY - 12, 6]], U.tinPlate);
  lathe(g, xR - 4, hookZ + 3, [[hookY - 14, 5], [hookY - 13, 5]], U.limeMortar);

  // Base of wall & ladder: mason's low timber trestle work-bench (x=8..19, z=22..44, yTop=23 -> 0.414m) & spare red bricks beneath!
  for (const [tx, tz] of [
    [8, 23],
    [16, 23],
    [8, 40],
    [16, 40],
  ]) {
    g.box(tx, 5, tz, tx + 3, 20, tz + 3, U.darkOak);
  }
  g.box(8, 20, 22, 19, 22, 44, U.beechWood);
  for (let row = 0; row < 2; row += 1) {
    g.box(10, 5 + row * 4, 28, 17, 8 + row * 4, 38, U.redBrick);
  }
  lathe(g, 51, 36, [[5, 8], [16, 9.5]], U.elmWood);
  stampAxisDrum(g, 51, 0, 36, 'y', 9, 10, 9.8, U.castIron, 8);
  lathe(g, 51, 36, [[14, 8], [15, 8]], U.limeMortar);
  // Steel mason's trowel stuck upright into mortar tub
  g.box(50, 15, 34, 53, 20, 38, U.steelBright);
  strand(g, [[51, 20, 36], [54, 25, 38]], U.darkOak, 1);

  ensureSingleComponent(g, 34, 2, 30);
  return finish(id, g, ctx);
}

// 33. Street Bootblack Footrest Stand (`c10_urb_bootblack_footrest`) — vs = 0.011m
export function buildBootblackFootrest(id, ctx = {}) {
  const g = grid(74, 62, 58, 0.011);

  // Pegged walnut-and-pine street service floor board uniting bootblack stool & footrest chest (x=4..70, z=5..53)
  g.box(4, 0, 5, 70, 4, 53, U.darkOak);
  for (let px = 7; px <= 65; px += 8) {
    g.box(px, 4, 7, px + 6, 5, 51, U.beechWood);
  }

  // Right/rear: brass-tacked tufted leather bootblack's low sitting stool (x=44..66, z=10..34, y=5..28)
  for (const [lx, lz] of [
    [45, 11],
    [62, 11],
    [45, 30],
    [62, 30],
  ]) {
    g.box(lx, 5, lz, lx + 4, 22, lz + 4, U.walnutDark);
  }
  g.box(44, 22, 10, 66, 25, 34, U.elmWood);
  g.box(45, 25, 11, 65, 28, 33, U.leatherBrown);
  for (let bx = 46; bx <= 64; bx += 4) {
    setU(g, bx, 25, 10, U.brassBright);
    setU(g, bx, 25, 34, U.brassBright);
  }

  // Left/front: walnut shoeshine box with brass corner studs, side polish-tin trays & chamois buffing cloth!
  const cx = 24;
  const cz = 31;
  g.box(8, 5, 14, 40, 24, 48, U.walnutDark);
  for (const sx of [8, 38]) {
    for (const sz of [14, 46]) {
      g.box(sx, 5, sz, sx + 2, 24, sz + 2, U.brassGold);
    }
  }
  // Recessed side trays along -X & +X holding round black/tan beeswax shoe-polish tins & bristle brushes
  g.clearBox(10, 18, 16, 17, 25, 46);
  g.clearBox(31, 18, 16, 38, 25, 46);
  lathe(g, 13, 23, [[18, 3], [21, 3]], U.leatherBlack);
  lathe(g, 13, 32, [[18, 3], [21, 3]], U.silkCrimson);
  g.box(12, 18, 38, 15, 22, 45, U.ashWood);
  lathe(g, 34, 24, [[18, 3], [21, 3]], U.brassGold);
  g.box(33, 18, 32, 36, 22, 43, U.leatherBrown);

  // Soft cream chamois buffing cloth draped across front edge of walnut box (`drape`, 0 DRAPE_GAP!)
  drape(
    g,
    14,
    15,
    (u, v) => [17 + u, v < 5 ? 25 : 25 - (v - 4), v < 5 ? 44 + v : 49],
    (x, y, z) => ((x + y) % 5 === 0 ? U.silkSaffron(x, y, z) : U.silkCream(x, y, z))
  );

  // Ornate scrollwork cast-iron angled sole-shaped boot-rest pedestal rising to y=58!
  g.box(cx - 5, 24, cz - 6, cx + 5, 28, cz + 6, U.castIron);
  strand(g, [[cx, 28, cz - 2], [cx, 50, cz + 1]], U.castIron, 2);
  // Decorative cast-iron S-scrolls flanking the pedestal stem
  strand(g, [[cx, 31, cz - 5], [cx, 38, cz - 9], [cx, 44, cz - 4]], U.wroughtIron, 1);
  strand(g, [[cx, 31, cz + 3], [cx, 38, cz + 8], [cx, 44, cz + 4]], U.wroughtIron, 1);
  // Slanted cast-iron boot-sole & heel plate at top (y=49..58, z=21..42)
  for (let dz = -10; dz <= 11; dz += 1) {
    const sy = 53 + Math.round(dz * 0.25);
    const halfW = dz < -3 ? 3 : dz < 1 ? 2 : 4;
    g.box(cx - halfW, sy, cz + dz, cx + halfW, sy + 2, cz + dz, U.castIron);
    if (dz % 3 === 0) {
      g.box(cx - halfW + 1, sy + 2, cz + dz, cx + halfW - 1, sy + 3, cz + dz, U.wroughtIron);
    }
  }
  // Brass polish bottle on floor board corner
  lathe(g, 54, 44, [[5, 3.5], [13, 3.5], [16, 1.8], [18, 2.2]], U.amberPickle);

  ensureSingleComponent(g, 36, 2, 29);
  return finish(id, g, ctx);
}

// 34. Curbside Cast-Iron Storm Grate (`c10_urb_irongrate_storm_drain`) — vs = 0.012m
export function buildIrongrateStormDrain(id, ctx = {}) {
  const g = grid(92, 56, 74, 0.012);

  // Subterranean stone-lined storm-culvert catch-basin cutaway (y=0..22, x=6..86, z=6..68)
  g.box(6, 0, 6, 86, 5, 68, U.bluestoneDark);
  g.box(6, 5, 6, 86, 22, 68, U.bluestone);
  g.clearBox(14, 5, 22, 78, 23, 60);
  // Glistening storm-water pool at bottom of catch-basin & arched rear culvert throat
  g.box(14, 5, 16, 78, 9, 60, U.waterClear);
  stampAxisDrum(g, 24, 0, 38, 'y', 9, 9, 6, U.waterFoam, 4);
  g.clearBox(34, 9, 14, 58, 18, 23);

  // Street-level cobblestone gutter apron & heavy cast-iron slotted storm-drain grate (y=20..25)
  g.box(6, 20, 22, 86, 24, 68, U.cobblePaving);
  g.clearBox(16, 20, 26, 76, 25, 58);
  // Outer cast-iron grate frame + longitudinal & transverse heavy iron bars
  g.box(15, 21, 25, 77, 24, 28, U.castIron);
  g.box(15, 21, 56, 77, 24, 59, U.castIron);
  g.box(15, 21, 25, 18, 24, 59, U.castIron);
  g.box(74, 21, 25, 77, 24, 59, U.castIron);
  g.box(44, 21, 28, 48, 24, 56, U.wroughtIron);
  for (let gx = 21; gx <= 71; gx += 5) {
    if (gx >= 43 && gx <= 48) continue;
    g.box(gx, 22, 28, gx + 2, 24, 56, U.castIron);
  }
  // Brass city foundry seal plaque & autumn fallen leaves caught on right grate corner
  g.box(43, 24, 40, 49, 25, 45, U.brassGold);
  g.ellipsoid(66, 25, 50, 4, 1, 3, U.amberPickle);
  g.ellipsoid(70, 25, 46, 3, 1, 2.5, U.silkCrimson);
  g.ellipsoid(63, 25, 53, 3, 1, 2, U.foliageBright);

  // High chamfered bluestone street curb riser along rear (z=6..23, y=22..38) with side weir inlet mouth!
  g.box(6, 22, 6, 86, 36, 23, U.bluestoneLight);
  g.box(6, 36, 6, 86, 38, 22, U.granitePale);
  g.clearBox(34, 24, 18, 58, 31, 24);
  g.box(33, 31, 18, 59, 33, 24, U.graniteWarm);

  // Corner glazed-terracotta & iron-clamped wall downspout boot rising to y=53 (ensures Y span >= 52!)
  g.box(10, 38, 7, 28, 52, 16, U.greyBrick);
  lathe(g, 20, 19, [[38, 4.5], [53, 4.5]], U.redBrick);
  stampAxisDrum(g, 20, 0, 19, 'y', 45, 47, 5.2, U.castIron, 3.8);
  // Curved terracotta spout shoe discharging rainwater stream onto the iron grate!
  strand(g, [[20, 38, 19], [21, 31, 24], [23, 27, 29]], U.redBrick, 3);
  strand(g, [[23, 26, 30], [24, 22, 34], [24, 9, 36]], U.waterFoam, 1);

  ensureSingleComponent(g, 46, 2, 36);
  return finish(id, g, ctx);
}

// 35. Bakery Vented Bread Hamper (`c10_urb_vented_bread_hamper`) — vs = 0.012m
export function buildVentedBreadHamper(id, ctx = {}) {
  const g = grid(80, 66, 60, 0.012);

  // Mortised beechwood elevated bakery display stand (x=10..70, z=10..50, y=0..13)
  for (const [lx, lz] of [
    [12, 12],
    [64, 12],
    [12, 44],
    [64, 44],
  ]) {
    g.box(lx, 0, lz, lx + 4, 13, lz + 4, U.elmWood);
  }
  g.box(12, 4, 13, 68, 6, 47, U.beechWood);
  g.box(10, 11, 10, 70, 14, 50, U.beechWood);

  // Rectangular vented open-lattice woven rattan & willow bread hamper (x=12..68, y=14..44, z=12..48)
  for (let y = 14; y <= 44; y += 1) {
    const isVentBand = y >= 22 && y <= 36 && y % 3 !== 0;
    for (let z = 12; z <= 48; z += 1) {
      for (let x = 12; x <= 68; x += 1) {
        const onWall = x <= 14 || x >= 66 || z <= 14 || z >= 46;
        if (!onWall && y > 16) continue;
        if (isVentBand && onWall && (x + z) % 4 === 0 && x > 16 && x < 64 && z > 16 && z < 44) continue;
        const cornerLeather = (x <= 16 || x >= 64) && (z <= 16 || z >= 44);
        const mat = cornerLeather ? U.leatherBrown : (x + y + z) % 2 === 0 ? U.willowWicker : U.wickerLight;
        setU(g, x, y, z, mat);
      }
    }
  }
  // Front twin leather buckle straps & side braided rope handles
  for (const bx of [26, 54]) {
    g.box(bx - 1, 32, 48, bx + 1, 44, 49, U.leatherBrown);
    g.box(bx - 2, 35, 49, bx + 2, 38, 50, U.brassBright);
  }
  for (const s of [10, 69]) {
    strand(g, [[s, 32, 24], [s + (s < 40 ? -3 : 3), 36, 30], [s, 32, 36]], U.hempRope, 1);
  }

  // Crisp red-and-cream checked baker's linen cloth lining interior & draping over front-left wicker rim (`drape`)!
  g.box(15, 17, 15, 65, 32, 45, U.silkCream);
  drape(
    g,
    29,
    14,
    (u, v) => [
      18 + u,
      v < 4 ? 45 : 45 - (v - 3),
      v < 4 ? 45 + v : 49 + (u % 5 === 0 ? 1 : 0),
    ],
    (x, y, z) => ((Math.floor(x / 3) + Math.floor(y / 3)) % 2 === 0 ? U.silkCrimson(x, y, z) : U.silkCream(x, y, z))
  );

  // Rear half-propped hinged rattan & beechwood lid tilted open at y=44..62!
  for (let h = 0; h <= 17; h += 1) {
    const lz = 13 + Math.round(h * 0.55);
    const ly = 45 + h;
    g.box(13, ly, lz, 67, ly + 1, lz + 2, h % 3 === 0 ? U.elmWood : U.willowWicker);
  }

  // Flat beechwood bread-slicing & loaf-serving board across right rim (x=48..67, z=28..47, yTop=45 -> 0.540m)
  g.box(48, 42, 28, 67, 44, 47, U.beechWood);

  // Overflowing freshly baked golden baguettes (with scored cream slashes) & sesame country boules on left/center!
  for (const [bx0, bz0, bx1, by1, bz1] of [
    [20, 32, 17, 58, 22],
    [30, 34, 29, 61, 23],
    [40, 33, 41, 59, 22],
  ]) {
    strand(g, [[bx0, 32, bz0], [bx1, by1, bz1]], U.breadCrust, 4);
    for (const sy of [42, 49, 55]) {
      const t = (sy - 32) / (by1 - 32);
      const sx = Math.round(bx0 + (bx1 - bx0) * t);
      const sz = Math.round(bz0 + (bz1 - bz0) * t);
      g.box(sx - 2, sy, sz + 3, sx + 2, sy + 1, sz + 4, U.breadCrumb);
    }
  }
  // Plump golden round sourdough boules & braided brioche in front-left row + rear-right wooden wheat-ear bakery sign
  for (const [rx, rz] of [
    [21, 38],
    [31, 39],
    [40, 37],
  ]) {
    g.ellipsoid(rx, 40, rz, 6.5, 5.5, 6.5, U.breadCrust);
    g.box(rx - 3, 45, rz - 1, rx + 3, 46, rz + 1, U.breadCrumb);
  }
  g.box(58, 44, 25, 60, 54, 26, U.darkOak);
  g.box(53, 52, 25, 65, 58, 27, U.beechWood);
  relief(g, 54, 53, 27, 9, 3, U.wheatGold);

  ensureSingleComponent(g, 40, 12, 30);
  return finish(id, g, ctx);
}

// 36. Nightwatch Brass Gong Frame (`c10_urb_nightwatch_brass_gong`) — vs = 0.018m
export function buildNightwatchBrassGong(id, ctx = {}) {
  const g = grid(80, 106, 48, 0.018);
  const cx = 40;
  const cz = 24;

  // Paved bluestone threshold & twin heavy carved bluestone drum-pedestal counterweights (z=4..44 -> 41 Z cells >= 32!)
  g.box(10, 0, 6, 70, 4, 42, U.cobblePaving);
  for (const px of [18, 62]) {
    g.box(px - 5, 4, 4, px + 5, 11, 44, U.bluestoneDark);
    // Carved stone drum bolsters front and back of each upright post
    stampAxisDrum(g, px, 15, 12, 'x', -3, 3, 6.5, U.bluestone);
    stampAxisDrum(g, px, 15, 36, 'x', -3, 3, 6.5, U.bluestone);
    // Diagonal timber braces into upright
    strand(g, [[px, 11, 8], [px, 30, cz]], U.redLacquer, 2);
    strand(g, [[px, 11, 40], [px, 30, cz]], U.redLacquer, 2);
  }

  // Tall mortised red-lacquered pine gate-frame uprights, lower stretcher & double cloud-carved crossbeams!
  for (const px of [18, 62]) {
    g.box(px - 2, 8, cz - 2, px + 2, 100, cz + 2, U.redLacquer);
    g.box(px - 3, 88, cz - 3, px + 3, 91, cz + 3, U.brassGold);
  }
  g.box(18, 12, cz - 2, 62, 15, cz + 2, U.darkOak);
  g.box(10, 84, cz - 2, 70, 88, cz + 2, U.redLacquer);
  g.box(6, 95, cz - 3, 74, 100, cz + 3, U.redLacquer);
  // Upturned cloud-horn beam ends & central bronze plaque
  for (const s of [-1, 1]) {
    g.box(cx + s * 34, 98, cz - 2, cx + s * 37, 103, cz + 2, U.redLacquer);
  }
  g.box(cx - 8, 88, cz - 1, cx + 8, 95, cz + 1, U.darkOak);
  relief(g, cx - 6, 89, cz + 2, 12, 5, U.brassBright);

  // Massive hammered burnished-brass nightwatch gong (center y=54, r=20) suspended by 4 crimson silk cords!
  const gy = 54;
  for (let dy = -20; dy <= 20; dy += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 20.3) continue;
      if (d >= 18.2) {
        // Deep turned gong lip rim along Z
        g.box(cx + dx, gy + dy, cz - 3, cx + dx, gy + dy, cz + 2, U.bronzeDeep);
      } else if (d <= 5.5) {
        // Raised polished golden strike boss at center
        g.box(cx + dx, gy + dy, cz - 1, cx + dx, gy + dy, cz + 3, U.brassBright);
      } else {
        const ringMat = Math.floor(d / 3) % 2 === 0 ? U.brassGold : U.brassBright;
        g.box(cx + dx, gy + dy, cz - 1, cx + dx, gy + dy, cz + 1, ringMat);
      }
    }
  }
  // 4 taut crimson silk suspension cords connecting gong rim up & out to crossbeam and uprights
  strand(g, [[cx - 12, gy + 16, cz], [cx - 16, 84, cz]], U.silkCrimson, 1);
  strand(g, [[cx + 12, gy + 16, cz], [cx + 16, 84, cz]], U.silkCrimson, 1);
  strand(g, [[cx - 19, gy - 4, cz], [20, 48, cz]], U.silkCrimson, 1);
  strand(g, [[cx + 19, gy - 4, cz], [60, 48, cz]], U.silkCrimson, 1);

  // Right post: hanging red-cloth-wrapped wooden gong mallet & bamboo watchman clapper!
  g.box(64, 66, cz, 69, 68, cz + 1, U.castIron);
  strand(g, [[67, 67, cz + 1], [67, 44, cz + 1]], U.ashWood, 1);
  g.ellipsoid(67, 42, cz + 1, 3.5, 4, 3.5, U.silkCrimson);

  // Left projecting arm: suspended glowing warm-amber nightwatch oil lantern (`MAT_LAMP`)!
  g.box(7, 76, cz - 1, 16, 78, cz + 1, U.darkOak);
  strand(g, [[10, 76, cz], [14, 70, cz]], U.darkOak, 1);
  g.box(9, 71, cz, 9, 76, cz, U.castIron);
  lathe(g, 9, cz, [[68, 5], [71, 2]], U.castIron);
  lathe(g, 9, cz, [[58, 3.8], [68, 3.8]], U.lanternGlow, MAT_LAMP);
  lathe(g, 9, cz, [[55, 4.5], [58, 3.5]], U.brassGold);

  ensureSingleComponent(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 2 URBAN SPECS & UPGRADER (Final 18 Entries -> 36/36 V3 Mastercraft)
 * ========================================================================== */

const PART2_URBAN_SPECS = Object.freeze({
  c10_urb_clayjar_pickle_counter: {
    vs: 0.017,
    build: buildClayjarPickleCounter,
    span: [107, 86, 51],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.799,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.7225, z: 0.221, hx: 0.1275, hz: 0.17 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'buy_pickled_relishes',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.12),
        }),
      ]),
    }),
  },
  c10_urb_cloth_bolt_upright_rack: {
    vs: 0.017,
    build: buildClothBoltUprightRack,
    span: [89, 110, 45],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.595,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.4165, z: 0.119, hx: 0.1445, hz: 0.119 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'examine_dyed_cloth_bolts',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.12),
        }),
      ]),
    }),
  },
  c10_urb_tinbucket_yoke_set: {
    vs: 0.014,
    build: buildTinbucketYokeSet,
    span: [95, 65, 41],
  },
  c10_urb_burlap_grain_pallet: {
    vs: 0.016,
    build: buildBurlapGrainPallet,
    span: [89, 70, 74],
  },
  c10_urb_cobbler_repair_kitbox: {
    vs: 0.011,
    build: buildCobblerRepairKitbox,
    span: [59, 52, 43],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.297,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.209, z: 0.044, hx: 0.055, hz: 0.121 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'mend_boots_at_cobbler_stand',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.15),
        }),
      ]),
    }),
  },
  c10_urb_wicker_flower_basket: {
    vs: 0.012,
    build: buildWickerFlowerBasket,
    span: [57, 71, 43],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.516,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.258, z: 0.144, hx: 0.066, hz: 0.084 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'purchase_cut_flower_bouquet',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.15),
        }),
      ]),
    }),
  },
  c10_urb_windlass_street_well: {
    vs: 0.018,
    build: buildWindlassStreetWell,
    span: [83, 133, 73],
    patchMeta: (meta, u) => ({
      ...meta,
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'crank_well_windlass_bucket',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.12),
        }),
      ]),
    }),
  },
  c10_urb_octagonal_water_basin: {
    vs: 0.018,
    build: buildOctagonalWaterBasin,
    span: [99, 72, 99],
    patchMeta: (meta, u) => ({
      ...meta,
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'wash_hands_at_plaza_basin',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.10),
        }),
      ]),
    }),
  },
  c10_urb_stepped_cap_notice_pillar: {
    vs: 0.018,
    build: buildSteppedCapNoticePillar,
    span: [59, 137, 60],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.45,
      supportRects: Object.freeze([
        Object.freeze({ x: 0, z: 0.423, hx: 0.216, hz: 0.108 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'read_civic_notice_pillar',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.12),
        }),
      ]),
    }),
  },
  c10_urb_ironband_street_bin: {
    vs: 0.014,
    build: buildIronbandStreetBin,
    span: [61, 82, 45],
  },
  c10_urb_stoneslab_alley_bench: {
    vs: 0.015,
    build: buildStoneslabAlleyBench,
    span: [117, 55, 50],
    patchMeta: (meta, u) => ({
      ...meta,
      role: 'chair',
      seatY: 0.495,
      supportsClutter: true,
      surfaceTopY: 0.495,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.0975, z: 0.1275, hx: 0.1125, hz: 0.135 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'seat_left',
          actionId: 'sit_on_alley_stone_bench',
          actorAnchor: 'pelvis',
          contactX: -0.32,
          contactY: 0.495,
          contactZ: round4(u.bounds.max.z + 0.12),
        }),
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'seat_right',
          actionId: 'sit_on_alley_stone_bench',
          actorAnchor: 'pelvis',
          contactX: 0.32,
          contactY: 0.495,
          contactZ: round4(u.bounds.max.z + 0.12),
        }),
      ]),
    }),
  },
  c10_urb_alley_hitching_bollard: {
    vs: 0.014,
    build: buildAlleyHitchingBollard,
    span: [61, 80, 41],
  },
  c10_urb_rainwater_copper_vat: {
    vs: 0.016,
    build: buildRainwaterCopperVat,
    span: [73, 76, 71],
  },
  c10_urb_leaning_wall_ladder: {
    vs: 0.018,
    build: buildLeaningWallLadder,
    span: [57, 130, 51],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.414,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.369, z: 0.036, hx: 0.099, hz: 0.198 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'climb_wall_repair_ladder',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.15),
        }),
      ]),
    }),
  },
  c10_urb_bootblack_footrest: {
    vs: 0.011,
    build: buildBootblackFootrest,
    span: [67, 59, 49],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.319,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.198, z: -0.077, hx: 0.099, hz: 0.11 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'polish_travel_boots',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.15),
        }),
      ]),
    }),
  },
  c10_urb_irongrate_storm_drain: {
    vs: 0.012,
    build: buildIrongrateStormDrain,
    span: [81, 54, 63],
  },
  c10_urb_vented_bread_hamper: {
    vs: 0.012,
    build: buildVentedBreadHamper,
    span: [68, 66, 41],
    patchMeta: (meta, u) => ({
      ...meta,
      supportsClutter: true,
      surfaceTopY: 0.54,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.216, z: 0.09, hx: 0.102, hz: 0.102 }),
      ]),
      interactionSockets: Object.freeze([
        makeUrbanInteractionSocket({
          entityId: u.id,
          socketSuffix: 'front',
          actionId: 'sample_warm_bakery_loaf',
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(u.bounds.max.z + 0.15),
        }),
      ]),
    }),
  },
  c10_urb_nightwatch_brass_gong: {
    vs: 0.018,
    build: buildNightwatchBrassGong,
    span: [75, 104, 41],
  },
});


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
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c10_urb_bootblack_footrest: Object.freeze({ mod: _atFwMod0, vs: 0.015625, span: Object.freeze([50, 31, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3906, y: 0, z: -0.2734 }), max: Object.freeze({ x: 0.3906, y: 0.4844, z: 0.2734 }) }), oneArg: false }),
  c10_urb_cobbler_repair_kitbox: Object.freeze({ mod: _atFwMod1, vs: 0.015625, span: Object.freeze([54, 46, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4219, y: 0, z: -0.2813 }), max: Object.freeze({ x: 0.4219, y: 0.7188, z: 0.2813 }) }), oneArg: false }),
  c10_urb_leaning_wall_ladder: Object.freeze({ mod: _atFwMod2, vs: 0.02, span: Object.freeze([54, 150, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.54, y: 0, z: -0.41 }), max: Object.freeze({ x: 0.54, y: 3, z: 0.41 }) }), oneArg: false }),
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
  c10_urb_octagonal_water_basin: Object.freeze({ mod: _wtHmMod0, vs: 0.018, span: Object.freeze([111, 88, 111]), bounds: Object.freeze({ min: Object.freeze({ x: -0.999, y: 0, z: -0.999 }), max: Object.freeze({ x: 0.999, y: 1.584, z: 0.999 }) }), atomicV1: true }),
  c10_urb_windlass_street_well: Object.freeze({ mod: _wtHmMod1, vs: 0.018, span: Object.freeze([96, 136, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.864, y: 0, z: -0.864 }), max: Object.freeze({ x: 0.864, y: 2.448, z: 0.864 }) }), atomicV1: true }),
});

function __w23cOrig_upgradePart2UrbanEntry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const cfg = PART2_URBAN_SPECS[entry.id];
  if (!cfg) return entry;
  const u = upgrade(entry, cfg.build, cfg.vs, cfg.span);
  const nextMeta = cfg.patchMeta ? Object.freeze(cfg.patchMeta(u.furnishingMeta, u)) : u.furnishingMeta;
  return Object.freeze({
    ...u,
    furnishingMeta: nextMeta,
    interactionSockets: nextMeta.interactionSockets,
  });
}

export const PART2_URBAN_IDS = Object.freeze(Object.keys(PART2_URBAN_SPECS));


function __w23cRemapMatte(res, semanticKey) {
  if (!res || typeof res !== 'object' || !semanticKey) return res;
  const remapKey = (k) => (k === 'matte_voxel' || k === '' ? semanticKey : k);
  if (Array.isArray(res.materialKeys)) {
    res.materialKeys = res.materialKeys.map(remapKey);
  }
  if (res.meta && Array.isArray(res.meta.materialKeys)) {
    res.meta.materialKeys = res.meta.materialKeys.map(remapKey);
  }
  const bufs = res.object3D?.buffers || res.buffers || [];
  for (const buf of bufs) {
    if (buf && (buf.materialKey === 'matte_voxel' || buf.materialKey === '')) {
      buf.materialKey = semanticKey;
    }
    if (buf && (buf.material === 'matte_voxel' || buf.material === '')) {
      buf.material = semanticKey;
    }
  }
  const visit = (n) => {
    if (!n) return;
    if (n.isMesh && n.material) {
      const patchMat = (m) => {
        if (!m) return;
        if (m.userData && (m.userData.materialKey === 'matte_voxel' || !m.userData.materialKey)) {
          m.userData.materialKey = semanticKey;
        }
        if (m.name === 'matte_voxel' || m.name === '') {
          m.name = semanticKey;
        }
      };
      if (Array.isArray(n.material)) n.material.forEach(patchMat);
      else patchMat(n.material);
    }
    if (Array.isArray(n.children)) n.children.forEach(visit);
  };
  visit(res.object3D || res.mesh || res.group);
  return res;
}


const __W23C_SEMANTIC_MAP = {"c10_urb_windlass_street_well":"stone_ashlar","c10_urb_rainwater_copper_vat":"metallic_forged","c10_urb_octagonal_water_basin":"stone_ashlar"};
export function upgradePart2UrbanEntry(entry, ...rest) {
  const __w23cId = typeof entry === 'string' ? entry : (entry && entry.id); const __w23cKey = __w23cId ? __W23C_SEMANTIC_MAP[__w23cId] : null;
  const __w23cRes = __w23cOrig_upgradePart2UrbanEntry(entry, ...rest);
  if (!__w23cKey) return __w23cRes;
  if (__w23cRes && typeof __w23cRes === 'object') {
    const __out = { ...__w23cRes };
    if (typeof __w23cRes.buildVisual === 'function') {
      const __origBv = __w23cRes.buildVisual.bind(__w23cRes);
      __out.buildVisual = (...args) => __w23cRemapMatte(__origBv(...args), __w23cKey);
    }
    if (typeof __w23cRes.build === 'function') {
      const __origB = __w23cRes.build.bind(__w23cRes);
      __out.build = (...args) => __w23cRemapMatte(__origB(...args), __w23cKey);
    }
    if (Array.isArray(__w23cRes.materialKeys)) {
      __out.materialKeys = __w23cRes.materialKeys.map((k) => (k === 'matte_voxel' || k === '' ? __w23cKey : k));
    }
    return Object.isFrozen(__w23cRes) ? Object.freeze(__w23cRemapMatte(__out, __w23cKey)) : __w23cRemapMatte(__out, __w23cKey);
  }
  return __w23cRes;
}
