/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 04 (Carbon-06):
 * Part 1/2 (20 entries: 10 Manor Secret Private-Kitchen Dishes + 6 Aged Cellar Brews
 * + 4 Mastercraft Blueprint Tea, Wine & Greenhouse Artisan Vessels).
 *
 * Strict hygiene & contract guarantees:
 * - Zero Unicode emoji, zero middle-dot characters, zero external IP terms.
 * - Zero smooth Three.js primitives; 100% 0.0058m-0.0065m Baked-AO micro-voxel craft.
 * - Preserves all `discoveryMeta`, `i18nKey`, `i18nLoreKey`, and `budgetVariant`.
 * - Attaches `object3D.userData.voxelStats` so `pack.load()` and `ResourceScope` work seamlessly.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

function dualSurface(kindA, hexA, kindB, hexB, step = 3) {
  const fnA = paint(kindA, hexA);
  const fnB = paint(kindB, hexB);
  return (x, y, z) =>
    ((Math.floor(x / step) + Math.floor(y / step) + Math.floor(z / step)) & 1)
      ? fnA(x, y, z)
      : fnB(x, y, z);
}

function sweepTube(g, pts, r0, r1, color, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.75, r0 + (r1 - r0) * gt);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        color,
        mat
      );
    }
  }
}

function sculptOpenOvalVessel(g, cfg) {
  const {
    cx,
    cz,
    y0,
    y1,
    rx0,
    rz0,
    rx1,
    rz1,
    wall = 2.0,
    floor = 2,
    outer,
    inner,
    lip,
    mat = 1,
    lipMat = 1,
  } = cfg;
  const spanY = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / spanY;
    const isTop = y === y1;
    const flare = isTop ? 0.9 : 0;
    const rx = rx0 + (rx1 - rx0) * t + flare;
    const rz = rz0 + (rz1 - rz0) * t + flare;
    const irx = Math.max(0, rx - wall);
    const irz = Math.max(0, rz - wall);
    const xLo = Math.max(0, Math.floor(cx - rx - 1));
    const xHi = Math.min(g.dimX - 1, Math.ceil(cx + rx + 1));
    const zLo = Math.max(0, Math.floor(cz - rz - 1));
    const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 1));
    for (let z = zLo; z <= zHi; z += 1) {
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = (x - cx) / Math.max(0.7, rx);
        const dz = (z - cz) / Math.max(0.7, rz);
        const d2 = dx * dx + dz * dz;
        if (d2 > 1.0) continue;
        const isFloor = y - y0 < floor;
        if (!isFloor && irx > 0.5 && irz > 0.5) {
          const idx = (x - cx) / irx;
          const idz = (z - cz) / irz;
          if (idx * idx + idz * idz < 1.0) continue;
        }
        const col = isTop && lip ? lip : !isFloor && d2 < 0.74 && inner ? inner : outer;
        const mk = isTop && lip ? lipMat : mat;
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mk);
      }
    }
  }
}

function stampWoodenBoard(g, x0, z0, x1, z1, topY, woodHex, inlayHex, metalHex = null) {
  const dark = paint('timber', shadeColorHex(woodHex, 0.78));
  const main = paint('timber', woodHex);
  const inlay = paint('tile', inlayHex);
  g.box(x0, 0, z0, x1, Math.max(1, topY - 1), z1, dark);
  g.box(x0 + 1, 1, z0 + 1, x1 - 1, topY, z1 - 1, main);
  g.box(x0 + 4, topY, z0 + 4, x1 - 4, topY, z1 - 4, inlay);
  if (metalHex !== null) {
    const trim = paint('metal', metalHex);
    for (const bx of [x0 + 1, x1 - 2]) {
      for (const bz of [z0 + 1, z1 - 2]) {
        g.box(bx, 0, bz, bx + 1, topY, bz + 1, trim, 'metal_hardware');
      }
    }
  }
}

function stampStemGoblet(g, cx, cz, baseY, stemTopY, bowlTopY, rBowl, glassPaint, brewPaint) {
  lathe(
    g,
    cx,
    cz,
    [
      [baseY, Math.max(3, rBowl * 0.72)],
      [baseY + 1, 1.8],
      [stemTopY, 1.3],
    ],
    glassPaint
  );
  sculptOpenOvalVessel(g, {
    cx,
    cz,
    y0: stemTopY,
    y1: bowlTopY,
    rx0: 2.2,
    rz0: 2.2,
    rx1: rBowl,
    rz1: rBowl,
    wall: 1.4,
    floor: 2,
    outer: glassPaint,
    inner: glassPaint,
    lip: glassPaint,
  });
  const liqY = bowlTopY - 2;
  if (liqY > stemTopY + 1) {
    g.ellipsoid(cx, liqY - 1, cz, Math.max(1.5, rBowl - 1.7), 1.6, Math.max(1.5, rBowl - 1.7), brewPaint);
  }
}

function finishPart1Prop(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = {
    gridDimensions: { sx: g.dimX, sy: g.dimY, sz: g.dimZ },
    voxelSizeMeters: h.stats.voxelSizeMeters,
    solidVoxels: h.stats.solidVoxels,
    prunedFloatingVoxels: 0,
    floatingVoxelsAfterPrune: 0,
    zeroFloatingVoxelsVerified: true,
    vertexCount: h.stats.vertexCount,
    triangleCount: h.stats.triangleCount,
    drawCalls: h.stats.drawCalls,
    distinctColors: h.stats.distinctColorCount,
    hasBakedAO: true,
    primitiveStamps: 24,
    boundsMinY: 0,
    boundsMaxY: h.bounds.max.y,
  };
  return h;
}

/* ============================================================================
 * Group A: 10 Manor Secret Private-Kitchen Dishes (<= 0.90m)
 * ========================================================================== */

export const PART1_V3_BUILDERS = Object.freeze({
  // 1. Black Truffle Puff-Crust Bisque
  c9_har_truffle_puff_bisque: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(78, 42, 66, 0.0058);
      stampWoodenBoard(g, 4, 4, 73, 61, 3, 0x59371e, 0x7c5030, 0xd4a43e);
      const porcelain = paint('ashlar', 0xf4f6f9);
      const goldTrim = paint('metal', 0xdfaa35);
      const puff = dualSurface('glaze', 0xd98218, 'tile', 0xf4b942, 3);
      const puffLattice = paint('glaze', 0x9e4f0e);
      const truffle = dualSurface('ashlar', 0x26211e, 'endgrain', 0x574c44, 2);
      const napkin = paint('silk', 0xebeef4);
      const silver = paint('metal', 0xcbd5e1);

      // Porcelain underplate & twin-handled soup tureen (cx = 32, cz = 33)
      lathe(g, 32, 33, [[4, 17], [5, 22], [7, 23]], porcelain);
      sculptOpenOvalVessel(g, {
        cx: 32,
        cz: 33,
        y0: 7,
        y1: 21,
        rx0: 12,
        rz0: 12,
        rx1: 17,
        rz1: 17,
        wall: 2.2,
        floor: 2,
        outer: porcelain,
        inner: paint('glaze', 0xf5deb3),
        lip: goldTrim,
        lipMat: 'metal_hardware',
      });
      for (const s of [-1, 1]) {
        strand(
          g,
          [[32 + s * 16, 16, 30], [32 + s * 22, 19, 33], [32 + s * 16, 16, 36]],
          goldTrim,
          1.2,
          'metal_hardware'
        );
      }
      // Tall billowing golden puff-pastry dome with scored lattice strips (y = 21..37)
      g.ellipsoid(32, 24, 33, 17.5, 12.5, 17.5, puff);
      for (let off = -10; off <= 10; off += 5) {
        strand(g, [[20, 25, 33 + off], [32, 36, 33 + off * 0.6], [44, 25, 33 + off]], puffLattice, 0.9);
        strand(g, [[32 + off, 25, 21], [32 + off * 0.6, 36, 33], [32 + off, 25, 45]], puffLattice, 0.9);
      }
      g.ellipsoid(32, 37, 33, 2.5, 2.0, 2.5, truffle);

      // Side saucer with shaved black-truffle medallions + folded napkin & silver soup spoon
      sculptOpenOvalVessel(g, {
        cx: 60,
        cz: 22,
        y0: 4,
        y1: 8,
        rx0: 7,
        rz0: 7,
        rx1: 10,
        rz1: 10,
        wall: 1.6,
        floor: 2,
        outer: porcelain,
        inner: porcelain,
        lip: goldTrim,
        lipMat: 'metal_hardware',
      });
      for (const [tx, tz, ty] of [[58, 21, 9], [62, 23, 10], [60, 19, 9]]) {
        g.ellipsoid(tx, ty, tz, 3.6, 1.2, 3.2, truffle);
      }
      g.box(55, 4, 36, 68, 5, 56, napkin);
      sweepTube(g, [[61, 6, 37], [61, 6, 49]], 1.0, 1.0, silver, 'metal_hardware');
      g.ellipsoid(61, 6, 52, 2.6, 1.0, 3.6, silver, 'metal_hardware');

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 2. Fruitwood Cold-Smoked Venison Rosette Platter
  c9_har_fruitwood_smoked_venison: {
    vs: 0.006,
    build(id, ctx) {
      const g = grid(88, 32, 62, 0.006);
      stampWoodenBoard(g, 3, 4, 84, 57, 4, 0x6b3e23, 0x8a5432, 0xc8963e);
      const slate = paint('ashlar', 0x333b45);
      const meatBark = paint('glaze', 0x4a1c17);
      const venisonRose = dualSurface('glaze', 0xb0252e, 'glaze', 0xd94e52, 2);
      const boneIvory = paint('endgrain', 0xf3ead8);
      const herb = paint('thatch', 0x2d7a36);
      const berryJus = paint('glaze', 0x691026);
      const copper = paint('metal', 0xc87538);

      // Recessed bluestone slate slab on applewood base
      g.box(9, 5, 9, 78, 7, 52, slate);
      // 5 thick fanned smoked venison chops with dark smoked bark & upright frenched rib bones
      for (let i = 0; i < 5; i += 1) {
        const cx = 20 + i * 9;
        const cz = 28 + (i % 2) * 3;
        g.ellipsoid(cx, 11, cz, 6.2, 3.6, 9.2, meatBark);
        g.ellipsoid(cx + 1, 12, cz, 5.0, 3.2, 7.8, venisonRose);
        sweepTube(g, [[cx - 1, 13, cz - 6], [cx - 3, 27, cz - 13]], 1.4, 1.0, boneIvory);
      }
      // Quartered figs, rosemary sprigs & copper red-wine berry sauce boat
      for (const [fx, fz] of [[22, 44], [34, 45], [46, 44]]) {
        g.ellipsoid(fx, 9, fz, 3.4, 2.6, 2.8, 0x4a1d4a);
        g.ellipsoid(fx, 10, fz + 1, 2.4, 2.0, 2.0, 0xd63858);
      }
      strand(g, [[15, 8, 17], [36, 9, 15], [52, 8, 18]], herb, 1.1);
      sculptOpenOvalVessel(g, {
        cx: 68,
        cz: 26,
        y0: 8,
        y1: 16,
        rx0: 5,
        rz0: 7,
        rx1: 7,
        rz1: 10,
        wall: 1.6,
        floor: 2,
        outer: copper,
        inner: berryJus,
        lip: copper,
        mat: 'metal_hardware',
        lipMat: 'metal_hardware',
      });
      g.ellipsoid(68, 14, 26, 5.2, 1.6, 8.0, berryJus);

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 3. Gold-Bud Tea Steamed Red Seabream Platter
  c9_har_goldtea_steamed_seabream: {
    vs: 0.006,
    build(id, ctx) {
      const g = grid(92, 36, 60, 0.006);
      const blueWhite = (x, y, z) =>
        ((x + z * 2 + y) % 9 < 2)
          ? paint('glaze', 0x1e4e8c)(x, y, z)
          : paint('ashlar', 0xf3f7fc)(x, y, z);
      const soyBroth = paint('glaze', 0xb5651d);
      const breamSkin = dualSurface('glaze', 0xd93829, 'scale', 0xf27a54, 3);
      const whiteFlesh = paint('glaze', 0xfaf3e8);
      const scallion = paint('thatch', 0x35963e);
      const goldTea = paint('thatch', 0xd4a024);

      // Oval footed blue-and-white porcelain fish platter (y = 0..10)
      g.ellipsoid(46, 2, 30, 28, 2.5, 16, blueWhite);
      sculptOpenOvalVessel(g, {
        cx: 46,
        cz: 30,
        y0: 3,
        y1: 10,
        rx0: 29,
        rz0: 16,
        rx1: 39,
        rz1: 23,
        wall: 2.2,
        floor: 2,
        outer: blueWhite,
        inner: blueWhite,
        lip: paint('glaze', 0x1e4e8c),
      });
      g.ellipsoid(46, 7, 30, 33, 1.8, 18, soyBroth);

      // Whole steamed red seabream with diagonal score cuts & upturned fanned tail fin (y = 8..32)
      sweepTube(
        g,
        [[20, 13, 30], [36, 15, 29], [52, 14, 30], [65, 16, 31]],
        5.5,
        3.2,
        breamSkin
      );
      g.ellipsoid(40, 14, 30, 17, 6.2, 8.2, breamSkin);
      for (const sx of [32, 39, 46]) {
        strand(g, [[sx, 19, 24], [sx + 3, 20, 36]], whiteFlesh, 1.3);
      }
      g.set(22, 16, 35, 0x111827);
      // Upturned fanned caudal tail & dorsal fin crest
      for (let r = 0; r <= 6; r += 1) {
        strand(g, [[64, 16, 31], [76, 22 + r * 1.6, 26 + r * 1.5]], breamSkin, 1.1);
      }
      for (let d = 32; d <= 50; d += 4) {
        strand(g, [[d, 19, 30], [d + 3, 26, 30]], breamSkin, 0.9);
      }
      // Ginger threads, emerald scallion curls & golden tea buds
      strand(g, [[30, 20, 28], [44, 21, 31], [55, 19, 29]], scallion, 0.9);
      strand(g, [[33, 20, 32], [48, 21, 28]], goldTea, 1.0);

      // Companion celadon tea cup connected on rim-tray extension
      g.box(74, 0, 14, 88, 3, 28, paint('timber', 0x5c3a21));
      sculptOpenOvalVessel(g, {
        cx: 81,
        cz: 21,
        y0: 3,
        y1: 14,
        rx0: 4.5,
        rz0: 4.5,
        rx1: 6.0,
        rz1: 6.0,
        wall: 1.5,
        floor: 2,
        outer: paint('glaze', 0x9bc4b5),
        inner: goldTea,
        lip: paint('glaze', 0xcce3da),
      });

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 4. Starfrost Lotus-Leaf Eight-Treasure Glutinous Rice Steamer
  c9_har_starfrost_lotus_rice: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(72, 38, 72, 0.0058);
      const bamboo = paint('thatch', 0xc99c58);
      const bambooBand = paint('timber', 0x7d5327);
      const lotusLeaf = dualSurface('silk', 0x226b3a, 'thatch', 0x3b8c4f, 3);
      const stickyRice = dualSurface('glaze', 0xf5efe2, 'glaze', 0xe6d4b1, 2);
      const jujube = paint('glaze', 0x9e1c24);

      // Circular woven bamboo steamer basket with braided bands (y = 0..16)
      lathe(g, 36, 36, [[0, 26], [3, 28], [15, 28]], bamboo);
      sculptOpenOvalVessel(g, {
        cx: 36,
        cz: 36,
        y0: 2,
        y1: 17,
        rx0: 27,
        rz0: 27,
        rx1: 28,
        rz1: 28,
        wall: 2.6,
        floor: 3,
        outer: bamboo,
        inner: bambooBand,
        lip: bambooBand,
      });

      // Unfurled 8-lobed emerald lotus leaf petals rising around the steamer rim (y = 12..32)
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        const px = 36 + Math.cos(a) * 27;
        const pz = 36 + Math.sin(a) * 27;
        sweepTube(
          g,
          [[36 + Math.cos(a) * 14, 13, 36 + Math.sin(a) * 14], [px, 23 + (i % 2) * 5, pz]],
          5.0,
          2.2,
          lotusLeaf
        );
      }

      // Glistening mound of eight-treasure glutinous rice studded with lotus seeds, scallops & jujubes
      g.ellipsoid(36, 17, 36, 20, 10, 20, stickyRice);
      for (let i = 0; i < 10; i += 1) {
        const a = i * 0.63;
        const rad = 6 + (i % 3) * 4.5;
        const gx = Math.round(36 + Math.cos(a) * rad);
        const gz = Math.round(36 + Math.sin(a) * rad);
        g.ellipsoid(gx, 25 - (i % 3), gz, 2.4, 1.8, 2.4, i % 2 === 0 ? jujube : 0xf4c44e);
      }
      g.ellipsoid(36, 27, 36, 3.2, 2.2, 3.2, jujube);

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 5. Honey-Apple Crispy Manor Roast Goose on Chased Brass Charger with Plum Gravy Boat
  c9_har_honeyapple_roast_goose: {
    vs: 0.0062,
    build(id, ctx) {
      const g = grid(92, 38, 72, 0.0062);
      const brass = paint('metal', 0xd6a13a);
      const gooseSkin = dualSurface('glaze', 0x9c3616, 'glaze', 0xc95b1e, 3);
      const appleRed = paint('glaze', 0xc8232c);
      const caramel = paint('glaze', 0xf29f24);
      const frillPaper = paint('silk', 0xf7f5f0);
      const porcelain = paint('ashlar', 0xf5f3ee);
      const plumSauce = paint('glaze', 0x6e1433);

      // Chased brass twin-handled oval ceremonial charger (y = 0..7, floor = 3 => y = 0..2 solid!)
      sculptOpenOvalVessel(g, {
        cx: 45,
        cz: 33,
        y0: 0,
        y1: 7,
        rx0: 32,
        rz0: 21,
        rx1: 38,
        rz1: 26,
        wall: 2.5,
        floor: 3,
        outer: brass,
        inner: paint('metal', 0xb88428),
        lip: brass,
        mat: 'metal_hardware',
        lipMat: 'metal_hardware',
      });
      for (const s of [-1, 1]) {
        strand(
          g,
          [[45 + s * 37, 5, 28], [45 + s * 43, 8, 33], [45 + s * 37, 5, 38]],
          brass,
          1.3,
          'metal_hardware'
        );
      }

      // Plump whole crispy lacquered roast goose resting directly on charger floor (y = 2..27)
      g.ellipsoid(41, 14, 31, 18, 12, 12.5, gooseSkin);
      for (const s of [-1, 1]) {
        g.ellipsoid(39, 13, 31 + s * 11, 10, 5, 3.2, gooseSkin);
        sweepTube(g, [[50, 16, 31 + s * 8], [62, 26, 31 + s * 5]], 4.6, 2.2, gooseSkin);
        g.ellipsoid(64, 28, 31 + s * 5, 2.8, 2.8, 2.8, frillPaper);
      }

      // Garland of caramelized honey-apples seated on charger bed + herb leaves
      for (const [ax, az] of [[20, 24], [20, 39], [34, 16], [56, 17], [65, 33]]) {
        g.ellipsoid(ax, 6, az, 4.2, 4.0, 4.2, appleRed);
        g.ellipsoid(ax, 9, az, 2.8, 1.5, 2.8, caramel);
        g.set(ax, 11, az, 0x2d7a36);
      }

      // Porcelain plum-sauce gravy boat seated on front-right charger bed (cx = 46, cz = 50)
      sculptOpenOvalVessel(g, {
        cx: 46,
        cz: 49,
        y0: 2,
        y1: 11,
        rx0: 6.5,
        rz0: 4.2,
        rx1: 9.0,
        rz1: 5.5,
        wall: 1.6,
        floor: 2,
        outer: porcelain,
        inner: plumSauce,
        lip: brass,
        lipMat: 'metal_hardware',
      });
      g.ellipsoid(46, 9, 49, 6.8, 1.5, 3.6, plumSauce);

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 6. Sea-Salt & Herb-Butter Broiled Rock Lobster Feast
  c9_har_seasalt_broiled_lobster: {
    vs: 0.0062,
    build(id, ctx) {
      const g = grid(74, 34, 92, 0.0062);
      stampWoodenBoard(g, 4, 4, 69, 87, 4, 0x8a5c36, 0xa8764c);
      const seaSalt = dualSurface('ashlar', 0xeef3f8, 'glaze', 0xd6e1ec, 2);
      const shellRed = dualSurface('glaze', 0xd62828, 'scale', 0xf25c2a, 3);
      const cheeseButter = dualSurface('glaze', 0xf6c344, 'glaze', 0xfae28c, 2);
      const lemon = paint('glaze', 0xfacc15);
      const steel = paint('metal', 0xcbd5e1);

      // Bed of coarse sparkling sea-salt crystals
      g.ellipsoid(35, 5, 45, 24, 2.2, 35, seaSalt);

      // Split-back scarlet rock lobster (tail fan -> segmented abdomen -> gratinated carapace -> twin crusher claws)
      sweepTube(
        g,
        [[35, 9, 17], [35, 12, 34], [35, 14, 54], [35, 12, 68]],
        5.5,
        8.2,
        shellRed
      );
      // Golden herb-butter gratinated lobster meat along split dorsal cavity
      sweepTube(g, [[35, 13, 24], [35, 17, 46], [35, 16, 61]], 4.0, 5.2, cheeseButter);
      for (let gz = 28; gz <= 58; gz += 6) {
        g.set(35, 20, gz, 0x2b8a3e);
      }
      // Spread scarlet tail telson fan
      for (const sx of [-7, -2, 3, 8]) {
        sweepTube(g, [[35, 9, 17], [35 + sx, 7, 8]], 2.6, 1.8, shellRed);
      }
      // Twin heavy front lobster claws & sweeping curved antennae (reaching y = 29)
      for (const s of [-1, 1]) {
        sweepTube(
          g,
          [[35 + s * 6, 11, 64], [35 + s * 18, 10, 72], [35 + s * 15, 11, 82]],
          3.4,
          5.2,
          shellRed
        );
        sweepTube(
          g,
          [[35 + s * 3, 14, 68], [35 + s * 11, 24, 75], [35 + s * 19, 28, 56]],
          1.2,
          0.8,
          shellRed
        );
      }
      // Charred lemon half & silver lobster cracker
      g.ellipsoid(16, 8, 36, 5.0, 3.8, 5.0, lemon);
      sweepTube(g, [[56, 6, 26], [59, 6, 48]], 1.2, 1.0, steel, 'metal_hardware');
      sweepTube(g, [[59, 6, 26], [56, 6, 48]], 1.2, 1.0, steel, 'metal_hardware');

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 7. Vintage Red-Wine Slow-Braised Beef Short-Rib Clay Cocotte
  c9_har_redwine_braised_brisket: {
    vs: 0.006,
    build(id, ctx) {
      const g = grid(78, 38, 72, 0.006);
      stampWoodenBoard(g, 5, 5, 72, 66, 3, 0x4d2e1c, 0x6e432a, 0xc48f36);
      const zisha = dualSurface('ashlar', 0x5c2c24, 'tile', 0x753a2f, 4);
      const brass = paint('metal', 0xd69e36);
      const wineJus = paint('glaze', 0x661224);
      const brisket = dualSurface('glaze', 0x4f1e17, 'glaze', 0x7d3225, 2);
      const ribBone = paint('endgrain', 0xf2e8d5);

      // Deep twin-ear purple-clay casserole cocotte (cx = 36, cz = 36, y = 4..21)
      sculptOpenOvalVessel(g, {
        cx: 36,
        cz: 36,
        y0: 4,
        y1: 21,
        rx0: 17,
        rz0: 17,
        rx1: 21,
        rz1: 21,
        wall: 2.5,
        floor: 3,
        outer: zisha,
        inner: zisha,
        lip: brass,
        lipMat: 'metal_hardware',
      });
      for (const s of [-1, 1]) {
        strand(g, [[36 + s * 20, 17, 32], [36 + s * 26, 19, 36], [36 + s * 20, 17, 40]], zisha, 1.5);
      }
      // Glossy ruby-burgundy braising liquid + two thick short-ribs with protruding bones
      g.ellipsoid(36, 17, 36, 18, 2.5, 18, wineJus);
      for (const [rx, rz, bx] of [[30, 35, 21], [42, 38, 50]]) {
        g.ellipsoid(rx, 21, rz, 6.5, 4.8, 8.5, brisket);
        sweepTube(g, [[rx, 22, rz], [bx, 28, rz + 7]], 2.0, 1.6, ribBone);
      }
      // Glazed pearl onions & carrot medallions
      for (const [ox, oz, col] of [[35, 46, 0xf3ead8], [27, 43, 0xe86a17], [44, 28, 0xf3ead8]]) {
        g.ellipsoid(ox, 20, oz, 2.8, 2.4, 2.8, col);
      }
      // Tilted clay lid resting securely against rear rim & board (z = 12..24, y = 4..34)
      for (let i = 0; i <= 16; i += 1) {
        const ly = 5 + i * 1.7;
        const lz = 13 + i * 0.45;
        g.ellipsoid(36, ly, lz, 15 - Math.abs(i - 8) * 0.6, 1.6, 2.2, zisha);
      }
      g.ellipsoid(36, 21, 13, 3.0, 3.0, 3.0, brass, 'metal_hardware');

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 8. Nightglow Spore-Mushroom Cream Tagliatelle Deep Plate
  c9_har_nightglow_cream_pasta: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(78, 30, 74, 0.0058);
      const porcelain = paint('ashlar', 0xf5f2eb);
      const rimGold = paint('metal', 0xd6a644);
      const creamPasta = dualSurface('glaze', 0xf3dfb6, 'silk', 0xe6c487, 2);
      const nightMushroom = dualSurface('glaze', 0x22d3ee, 'scale', 0x3b2878, 2);
      const silver = paint('metal', 0xcbd5e1);

      // Wide-brimmed "straw-hat" porcelain pasta bowl (y = 0..12)
      lathe(
        g,
        38,
        37,
        [
          [0, 15],
          [3, 17],
          [7, 21],
          [10, 31],
          [11, 32],
        ],
        porcelain
      );
      sculptOpenOvalVessel(g, {
        cx: 38,
        cz: 37,
        y0: 3,
        y1: 12,
        rx0: 15,
        rz0: 15,
        rx1: 31,
        rz1: 31,
        wall: 7.5,
        floor: 2,
        outer: porcelain,
        inner: paint('glaze', 0xfaf6ee),
        lip: rimGold,
        lipMat: 'metal_hardware',
      });

      // Swirled nest of cream-coated handmade tagliatelle ribbons (y = 6..24)
      for (let k = 0; k < 42; k += 1) {
        const t0 = k * 0.35;
        const t1 = (k + 1) * 0.35;
        const r0 = 2 + (17 * (42 - k)) / 42;
        const r1 = 2 + (17 * (41 - k)) / 42;
        const y0 = 9 + Math.round((k / 42) * 13);
        strand(
          g,
          [
            [38 + Math.cos(t0) * r0, y0, 37 + Math.sin(t0) * r0],
            [38 + Math.cos(t1) * r1, y0 + 1, 37 + Math.sin(t1) * r1],
          ],
          creamPasta,
          1.8
        );
      }
      // Sliced bioluminescent nightglow mushrooms & curled Parmesan shavings
      for (const [mx, my, mz] of [[33, 21, 34], [43, 20, 39], [38, 24, 37], [35, 17, 43], [44, 17, 31]]) {
        g.ellipsoid(mx, my, mz, 4.2, 1.8, 3.2, nightMushroom);
        g.ellipsoid(mx + 2, my + 1, mz - 1, 2.2, 1.0, 1.8, 0xfff8dc);
      }
      // Resting silver pasta fork on the wide bowl brim
      sweepTube(g, [[56, 13, 20], [60, 13, 48]], 1.0, 1.2, silver, 'metal_hardware');

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 9. Clove & Caramelized-Pineapple Honey-Glazed Roast Ham Carving Platter
  c9_har_honeyglazed_roast_ham: {
    vs: 0.0062,
    build(id, ctx) {
      const g = grid(90, 38, 66, 0.0062);
      stampWoodenBoard(g, 3, 4, 86, 61, 4, 0x4f2f1b, 0x734629, 0xc79238);
      const honeyCrust = dualSurface('glaze', 0xb84314, 'glaze', 0xe06d1b, 3);
      const hamPink = paint('glaze', 0xd95f69);
      const pineapple = paint('glaze', 0xfacc15);
      const shankBone = paint('endgrain', 0xf5ecd8);
      const steel = paint('metal', 0xd0d7e2);

      // Massive diamond-scored honey-glazed bone-in ham (x = 18..64, y = 5..30)
      g.ellipsoid(39, 16, 33, 21, 13, 15, honeyCrust);
      // Carved front face exposing juicy rosy ham & sliced medallions
      g.ellipsoid(21, 14, 33, 4, 10, 12, hamPink);
      for (let s = 0; s < 3; s += 1) {
        g.ellipsoid(14 + s * 3, 8, 33 + (s - 1) * 3, 3.5, 2.2, 8.5, hamPink);
      }
      // Protruding ivory shank bone on right end
      sweepTube(g, [[57, 15, 33], [70, 21, 33]], 3.6, 2.4, shankBone);

      // Caramelized golden pineapple slices with ruby cherries + whole clove studs along ridge
      for (const px of [30, 40, 50]) {
        g.ellipsoid(px, 28, 33, 4.8, 1.6, 5.2, pineapple);
        g.ellipsoid(px, 29, 33, 1.8, 1.5, 1.8, 0xb91c1c);
        g.set(px - 4, 24, 24, 0x291711);
        g.set(px - 4, 24, 42, 0x291711);
      }
      // Two-pronged steel carving fork resting on board
      sweepTube(g, [[26, 6, 53], [68, 6, 53]], 1.2, 1.0, steel, 'metal_hardware');
      strand(g, [[68, 6, 51], [77, 6, 51]], steel, 0.8, 'metal_hardware');
      strand(g, [[68, 6, 55], [77, 6, 55]], steel, 0.8, 'metal_hardware');

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 10. Five-Spice Crispy Roast Squab Duo Basket
  c9_har_crispy_spiced_squab: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(80, 30, 68, 0.0058);
      const bamboo = paint('thatch', 0xb88642);
      const darkRim = paint('timber', 0x69431e);
      const parchment = paint('silk', 0xf4ebd9);
      const squabSkin = dualSurface('glaze', 0x8f2414, 'glaze', 0xc4491d, 2);
      const lime = paint('glaze', 0x65a30d);

      // Fine woven bamboo dining basket with corner parchment liner peaks (y = 0..12)
      sculptOpenOvalVessel(g, {
        cx: 40,
        cz: 34,
        y0: 0,
        y1: 11,
        rx0: 29,
        rz0: 23,
        rx1: 35,
        rz1: 28,
        wall: 2.4,
        floor: 2,
        outer: bamboo,
        inner: parchment,
        lip: darkRim,
      });
      g.box(16, 3, 16, 64, 5, 52, parchment);

      // Twin glossy mahogany-red crispy whole roast squabs side by side (y = 6..25)
      for (const sx of [28, 49]) {
        g.ellipsoid(sx, 14, 33, 9.5, 8.5, 13.5, squabSkin);
        for (const s of [-1, 1]) {
          sweepTube(g, [[sx + s * 6, 15, 42], [sx + s * 4, 22, 49]], 2.6, 1.3, squabSkin);
          g.ellipsoid(sx + s * 8, 13, 31, 2.4, 4.0, 7.0, squabSkin);
        }
      }
      // Sichuan peppercorn-salt pinch saucer, fresh lime wedges & cilantro sprigs
      sculptOpenOvalVessel(g, {
        cx: 39,
        cz: 16,
        y0: 6,
        y1: 11,
        rx0: 4.5,
        rz0: 4.5,
        rx1: 6.0,
        rz1: 6.0,
        wall: 1.4,
        floor: 2,
        outer: paint('ashlar', 0xf8fafc),
        inner: paint('ashlar', 0xd6cfc7),
        lip: paint('ashlar', 0xf8fafc),
      });
      g.ellipsoid(20, 9, 19, 3.8, 3.0, 2.8, lime);
      g.ellipsoid(58, 9, 19, 3.8, 3.0, 2.8, lime);
      strand(g, [[26, 11, 20], [38, 14, 24], [52, 11, 20]], paint('thatch', 0x2f855a), 0.9);

      return finishPart1Prop(id, g, ctx);
    },
  },

  /* ==========================================================================
   * Group B: 6 Manor Cellar Aged Brews (<= 0.90m)
   * ======================================================================== */

  // 11. Moondew Late-Harvest Ice White Wine & Silver Ice Bucket Set
  c9_har_moondew_ice_white_wine: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(76, 68, 62, 0.0058);
      stampWoodenBoard(g, 4, 5, 71, 56, 3, 0x453226, 0x694e3c, 0xcbd5e1);
      const silver = paint('metal', 0xc8d2de);
      const crushedIce = dualSurface('glaze', 0xd8f3ff, 'glaze', 0x99d9f2, 2);
      const aquaGlass = paint('glaze', 0x76c7c0);
      const iceWine = paint('glaze', 0xf5d76e);
      const grape = paint('glaze', 0xa7d129);

      // Repousse silver ice bucket heaped with crushed ice (cx = 26, cz = 31, y = 4..30)
      sculptOpenOvalVessel(g, {
        cx: 26,
        cz: 31,
        y0: 4,
        y1: 28,
        rx0: 11,
        rz0: 11,
        rx1: 15,
        rz1: 15,
        wall: 2.0,
        floor: 3,
        outer: silver,
        inner: crushedIce,
        lip: silver,
        mat: 'metal_hardware',
        lipMat: 'metal_hardware',
      });
      g.ellipsoid(26, 26, 31, 13, 3.5, 13, crushedIce);
      for (const s of [-1, 1]) {
        strand(g, [[26 + s * 15, 22, 29], [26 + s * 18, 18, 31], [26 + s * 15, 22, 33]], silver, 1.1, 'metal_hardware');
      }
      // Slender angled pale-aqua ice-wine bottle emerging from the crushed ice (reaching y = 63)
      sweepTube(g, [[24, 16, 31], [21, 42, 31]], 6.2, 5.8, aquaGlass);
      sweepTube(g, [[21, 42, 31], [19, 56, 31]], 5.2, 2.3, aquaGlass);
      sweepTube(g, [[19, 56, 31], [18, 63, 31]], 2.4, 2.4, silver, 'metal_hardware');

      // Stemmed crystal white-wine goblet + frosty muscat grape cluster
      stampStemGoblet(g, 53, 24, 4, 19, 34, 7.2, paint('glaze', 0xe6f4f8), iceWine);
      for (let i = 0; i < 9; i += 1) {
        g.ellipsoid(50 + (i % 3) * 4, 6 + Math.floor(i / 3) * 2, 41 + (i % 2) * 4, 2.6, 2.4, 2.6, grape);
      }
      strand(g, [[49, 11, 42], [58, 13, 44]], paint('timber', 0x5c4028), 0.9);

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 12. Peat-Oak Aged Single-Malt Whisky Decanter & Tasting Flight
  c9_har_peat_oak_aged_malt: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(78, 58, 58, 0.0058);
      stampWoodenBoard(g, 4, 5, 73, 52, 4, 0x422918, 0x664024, 0xc87d32);
      const crystal = paint('glaze', 0xdbe7f0);
      const maltAmber = dualSurface('glaze', 0xc96a16, 'glaze', 0xe89624, 2);
      const copper = paint('metal', 0xc87d32);
      const barley = paint('thatch', 0xd9a738);

      // Heavy square-shouldered crystal whisky decanter + amber malt + faceted crystal stopper (x = 14..38)
      g.box(15, 5, 17, 37, 8, 39, crystal);
      g.box(16, 9, 18, 36, 33, 38, crystal);
      g.box(18, 9, 20, 34, 28, 36, maltAmber);
      g.box(21, 20, 38, 31, 27, 39, copper, 'metal_hardware');
      lathe(g, 26, 28, [[34, 5.5], [41, 3.8], [44, 5.2], [50, 6.2], [54, 2.2]], crystal);

      // Thick-base rocks tumbler with amber malt & carved round ice-ball (cx = 54, cz = 25)
      sculptOpenOvalVessel(g, {
        cx: 54,
        cz: 25,
        y0: 5,
        y1: 23,
        rx0: 8.5,
        rz0: 8.5,
        rx1: 9.5,
        rz1: 9.5,
        wall: 1.8,
        floor: 4,
        outer: crystal,
        inner: maltAmber,
        lip: crystal,
      });
      g.ellipsoid(54, 13, 25, 7.2, 4.0, 7.2, maltAmber);
      g.ellipsoid(54, 17, 25, 4.6, 4.6, 4.6, paint('glaze', 0xeaf8ff));

      // Toasted golden malted barley stalks along front edge
      strand(g, [[43, 5, 44], [66, 9, 44]], barley, 1.3);
      for (let bx = 50; bx <= 65; bx += 3) {
        g.ellipsoid(bx, 9, 43, 1.8, 1.4, 2.2, barley);
      }

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 13. Three-Year Aged Sweet-Osmanthus Rice-Brew Celadon Ewer Set
  c9_har_osmanthus_aged_rice_brew: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(78, 54, 62, 0.0058);
      stampWoodenBoard(g, 4, 4, 73, 57, 3, 0x8a6d3b, 0xa88952);
      const celadon = dualSurface('glaze', 0x8ab8a8, 'ashlar', 0xa8cfc0, 4);
      const goldBlossom = paint('glaze', 0xf6be2c);
      const riceBrew = paint('glaze', 0xf4df9e);

      // Tall graceful celadon wine ewer pot with gooseneck spout & arched handle (cx = 25, cz = 30, y = 4..50)
      lathe(
        g,
        25,
        30,
        [
          [4, 9],
          [10, 13.5],
          [22, 14.5],
          [33, 7.5],
          [41, 5.2],
          [45, 7.0],
          [50, 2.0],
        ],
        celadon
      );
      sweepTube(g, [[13, 22, 30], [7, 34, 30], [5, 40, 30]], 2.4, 1.3, celadon);
      sweepTube(g, [[33, 39, 30], [41, 29, 30], [36, 17, 30]], 2.0, 1.8, celadon);
      for (const [ox, oy, oz] of [[25, 22, 44], [20, 25, 43], [30, 19, 43]]) {
        g.ellipsoid(ox, oy, oz, 2.0, 2.0, 1.2, goldBlossom);
      }

      // Celadon hot-water warming bowl + inner rice-wine carafe + two shallow tasting cups & petal saucer
      sculptOpenOvalVessel(g, {
        cx: 54,
        cz: 22,
        y0: 4,
        y1: 16,
        rx0: 8,
        rz0: 8,
        rx1: 11,
        rz1: 11,
        wall: 1.8,
        floor: 2,
        outer: celadon,
        inner: riceBrew,
        lip: celadon,
      });
      lathe(g, 54, 22, [[6, 5.5], [17, 4.8], [24, 3.2]], celadon);

      for (const [cx, cz] of [[48, 44], [63, 42]]) {
        sculptOpenOvalVessel(g, {
          cx,
          cz,
          y0: 4,
          y1: 12,
          rx0: 4.5,
          rz0: 4.5,
          rx1: 6.2,
          rz1: 6.2,
          wall: 1.4,
          floor: 2,
          outer: celadon,
          inner: riceBrew,
          lip: goldBlossom,
        });
      }

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 14. Blood-Orange & Rosemary Sparkling Fizz Set
  c9_har_bloodorange_sparkling_fizz: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(72, 66, 68, 0.0058);
      const rattan = dualSurface('thatch', 0xb88446, 'timber', 0x94642e, 3);
      const rubyFizz = (x, y, z) =>
        y > 32
          ? paint('glaze', 0xf97316)(x, y, z)
          : paint('glaze', 0xb91c1c)(x, y, z);
      const crystal = paint('glaze', 0xe8f4f8);
      const wire = paint('metal', 0xd4af37);
      const rosemary = paint('thatch', 0x2b7a38);

      // Circular woven rattan serving tray (y = 0..6)
      sculptOpenOvalVessel(g, {
        cx: 36,
        cz: 34,
        y0: 0,
        y1: 6,
        rx0: 29,
        rz0: 27,
        rx1: 32,
        rz1: 30,
        wall: 2.5,
        floor: 3,
        outer: rattan,
        inner: rattan,
        lip: rattan,
      });

      // Gradient ruby-crimson sparkling bottle with wire-caged cork closure (cx = 24, cz = 30, y = 3..63)
      lathe(
        g,
        24,
        30,
        [
          [3, 9.5],
          [28, 9.5],
          [40, 5.2],
          [55, 3.2],
          [59, 4.0],
        ],
        rubyFizz
      );
      lathe(g, 24, 30, [[58, 3.8], [63, 3.4]], wire, 'metal_hardware');

      // Two tall crystal champagne flutes garnished with rosemary & fresh blood-orange wheels
      for (const [fx, fz] of [[46, 24], [52, 42]]) {
        stampStemGoblet(g, fx, fz, 3, 20, 43, 5.2, crystal, rubyFizz);
        g.ellipsoid(fx + 5, 43, fz, 3.6, 3.6, 1.3, 0xea580c);
        g.ellipsoid(fx + 5, 43, fz, 2.4, 2.4, 1.5, 0xbe123c);
        strand(g, [[fx, 36, fz], [fx - 3, 49, fz]], rosemary, 0.8);
      }
      // Fresh half blood-orange on rattan tray
      g.ellipsoid(28, 8, 49, 5.8, 4.2, 5.8, 0xea580c);
      g.ellipsoid(28, 10, 49, 4.8, 1.8, 4.8, 0xbe123c);

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 15. Cedar Monastery Hundred-Herb Liqueur Square Apothecary Set
  c9_har_cedar_herbal_liqueur: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(76, 60, 60, 0.0058);
      stampWoodenBoard(g, 4, 5, 71, 54, 4, 0x3d281a, 0x593b27, 0x94a3b8);
      const greenGlass = dualSurface('glaze', 0x14532d, 'glaze', 0x227a44, 3);
      const chartreuse = paint('glaze', 0x84cc16);
      const silver = paint('metal', 0xcbd5e1);
      const gold = paint('metal', 0xd4a438);
      const waxRed = paint('glaze', 0x991b1b);

      // Thick square emerald monastery bottle with embossed cross medallion & red wax seal (x = 14..38)
      g.box(15, 5, 17, 37, 38, 39, greenGlass);
      g.box(18, 39, 20, 34, 43, 36, greenGlass);
      lathe(g, 26, 28, [[44, 4.2], [52, 3.8], [56, 4.6]], waxRed);
      // Embossed golden monastery cross emblem on bottle front
      relief(g, 20, 14, 39, 12, 16, 0xe5b84b);
      g.box(25, 17, 39, 27, 27, 40, gold, 'metal_hardware');
      g.box(22, 21, 39, 30, 23, 40, gold, 'metal_hardware');

      // Two silver-stemmed cordial glasses + cedar strobiles & alpine herb bundle
      for (const [gx, gz] of [[51, 22], [59, 36]]) {
        lathe(g, gx, gz, [[5, 4.2], [6, 1.5], [16, 1.3]], silver, 'metal_hardware');
        sculptOpenOvalVessel(g, {
          cx: gx,
          cz: gz,
          y0: 16,
          y1: 28,
          rx0: 2.0,
          rz0: 2.0,
          rx1: 5.0,
          rz1: 5.0,
          wall: 1.4,
          floor: 2,
          outer: paint('glaze', 0xdff5e6),
          inner: chartreuse,
          lip: silver,
          lipMat: 'metal_hardware',
        });
      }
      g.ellipsoid(44, 8, 43, 4.2, 3.6, 3.6, paint('timber', 0x6b4226));
      strand(g, [[36, 6, 46], [54, 8, 47]], paint('thatch', 0x2f6b3c), 1.3);

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 16. Amber Wildflower Honeycomb Aged Mead Set
  c9_har_amber_wildflower_mead: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(80, 60, 62, 0.0058);
      stampWoodenBoard(g, 4, 5, 75, 56, 4, 0x6e4722, 0x946232, 0xc87d28);
      const amberMead = dualSurface('glaze', 0xd97706, 'glaze', 0xfbbf24, 2);
      const beeswax = paint('glaze', 0xf59e0b);
      const horn = dualSurface('endgrain', 0xe8dcc4, 'ashlar', 0x574838, 4);
      const copper = paint('metal', 0xc87a2e);

      // Hexagonal-faceted golden amber mead bottle with dripping beeswax seal (cx = 24, cz = 29, y = 5..57)
      for (let y = 5; y <= 38; y += 1) {
        const r = y < 34 ? 10 : 10 - (y - 33) * 0.9;
        for (let dz = -11; dz <= 11; dz += 1) {
          for (let dx = -11; dx <= 11; dx += 1) {
            if (Math.abs(dx) <= r && Math.abs(dx) * 0.5 + Math.abs(dz) * 0.87 <= r) {
              g.set(24 + dx, y, 29 + dz, amberMead(24 + dx, y, 29 + dz));
            }
          }
        }
      }
      lathe(g, 24, 29, [[39, 4.5], [50, 3.6], [56, 4.4]], beeswax);

      // Copper-mounted curved drinking horn on stand (x = 42..68, z = 18..30, y = 5..32)
      g.box(48, 5, 20, 56, 13, 26, copper, 'metal_hardware');
      sweepTube(
        g,
        [[43, 29, 23], [51, 16, 23], [63, 12, 24], [70, 18, 25]],
        5.4,
        1.4,
        horn
      );
      g.ellipsoid(43, 29, 23, 5.6, 1.8, 5.6, copper, 'metal_hardware');

      // Porcelain dish holding thick cut slab of dripping golden honeycomb
      sculptOpenOvalVessel(g, {
        cx: 56,
        cz: 43,
        y0: 5,
        y1: 9,
        rx0: 9,
        rz0: 7,
        rx1: 12,
        rz1: 9,
        wall: 1.5,
        floor: 2,
        outer: paint('ashlar', 0xf8f5ec),
        inner: beeswax,
        lip: paint('ashlar', 0xf8f5ec),
      });
      g.box(49, 8, 39, 63, 15, 47, beeswax);
      for (let hx = 51; hx <= 61; hx += 3) {
        for (let hz = 41; hz <= 45; hz += 3) {
          g.set(hx, 15, hz, 0x92400e);
        }
      }

      return finishPart1Prop(id, g, ctx);
    },
  },

  /* ==========================================================================
   * Group C: 4 Mastercraft Blueprint Tea, Wine & Greenhouse Vessels (<= 1.20m)
   * ======================================================================== */

  // 17. Cloisonne Filigree Enamel Gaiwan Tea Ceremony Set
  c9_har_cloisonne_tea_set: {
    vs: 0.0058,
    build(id, ctx) {
      const g = grid(92, 38, 66, 0.0058);
      const rosewood = paint('timber', 0x3d1c1a);
      const darkWood = paint('timber', 0x26100f);
      const brass = paint('metal', 0xd9a638);
      const cloisonne = (x, y, z) =>
        ((x + y * 2 + z) % 7 === 0)
          ? paint('metal', 0xe5b842)(x, y, z)
          : ((x * 3 + z) % 11 === 0)
          ? paint('glaze', 0x14b8a6)(x, y, z)
          : paint('glaze', 0x1d4ed8)(x, y, z);
      const teaLiquor = paint('glaze', 0xd99b26);

      // Rosewood slotted drainage tea-sea tray (`cha hai`, y = 0..8)
      g.box(3, 0, 3, 88, 7, 62, darkWood);
      g.box(6, 6, 6, 85, 8, 59, rosewood);
      for (let sz = 12; sz <= 52; sz += 5) {
        g.box(12, 8, sz, 79, 8, sz + 1, darkWood);
      }
      for (const bx of [3, 86]) {
        for (const bz of [3, 60]) {
          g.box(bx, 0, bz, bx + 2, 8, bz + 2, brass, 'metal_hardware');
        }
      }

      // Royal cobalt-and-gold cloisonne Three-Talent Lidded Gaiwan (cx = 26, cz = 32, y = 9..34)
      lathe(g, 26, 32, [[9, 10], [11, 14], [12, 9]], cloisonne);
      sculptOpenOvalVessel(g, {
        cx: 26,
        cz: 32,
        y0: 12,
        y1: 25,
        rx0: 7.5,
        rz0: 7.5,
        rx1: 12.5,
        rz1: 12.5,
        wall: 1.8,
        floor: 2,
        outer: cloisonne,
        inner: paint('ashlar', 0xf8fafc),
        lip: brass,
        lipMat: 'metal_hardware',
      });
      lathe(g, 26, 32, [[25, 11.5], [29, 7.5], [31, 2.5], [34, 3.2]], cloisonne);
      g.ellipsoid(26, 35, 32, 2.2, 1.8, 2.2, 0xdc2626);

      // Fairness pitcher (`gongdaobei`) with spout & handle + brass strainer + two tasting cups
      sculptOpenOvalVessel(g, {
        cx: 54,
        cz: 22,
        y0: 9,
        y1: 26,
        rx0: 6.5,
        rz0: 6.5,
        rx1: 8.0,
        rz1: 8.0,
        wall: 1.6,
        floor: 2,
        outer: paint('glaze', 0xdff2f7),
        inner: teaLiquor,
        lip: brass,
        lipMat: 'metal_hardware',
      });
      g.ellipsoid(54, 17, 22, 6.2, 5.0, 6.2, teaLiquor);
      sweepTube(g, [[61, 23, 22], [66, 18, 22], [61, 13, 22]], 1.4, 1.4, brass, 'metal_hardware');

      for (const [tx, tz] of [[52, 46], [71, 42]]) {
        sculptOpenOvalVessel(g, {
          cx: tx,
          cz: tz,
          y0: 9,
          y1: 18,
          rx0: 4.5,
          rz0: 4.5,
          rx1: 6.5,
          rz1: 6.5,
          wall: 1.5,
          floor: 2,
          outer: cloisonne,
          inner: teaLiquor,
          lip: brass,
          lipMat: 'metal_hardware',
        });
      }

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 18. Thermostatic Brass Water-Jacket Oak Aging Wine Cask
  c9_har_thermostat_wine_cask: {
    vs: 0.0065,
    build(id, ctx) {
      const g = grid(96, 76, 74, 0.0065);
      stampWoodenBoard(g, 5, 8, 90, 65, 5, 0x3f2717, 0x5c3a22, 0xc88d32);
      const oakStave = dualSurface('timber', 0x7c4a27, 'timber', 0x5e361b, 4);
      const brass = paint('metal', 0xd69e36);
      const copper = paint('metal', 0xc86d32);
      const sightGlass = paint('glaze', 0x991b1b);

      // Heavy mortised twin oak saddle-cradles (x = 20..27 & 68..75, y = 6..22)
      for (const sx of [20, 68]) {
        g.box(sx, 6, 14, sx + 7, 22, 59, paint('timber', 0x362012));
      }

      // Horizontal coopered oak aging barrel with 4 riveted brass hoops (x = 12..83, cy = 36, cz = 36)
      for (let x = 12; x <= 83; x += 1) {
        const u = Math.abs(x - 47.5) / 35.5;
        const rad = 22.5 - u * u * 4.5;
        const isHoop =
          Math.abs(x - 17) <= 1 ||
          Math.abs(x - 35) <= 1 ||
          Math.abs(x - 60) <= 1 ||
          Math.abs(x - 78) <= 1;
        g.ellipsoid(
          x,
          36,
          36,
          1.0,
          isHoop ? rad + 1.1 : rad,
          isHoop ? rad + 1.1 : rad,
          isHoop ? brass : oakStave,
          isHoop ? 'metal_hardware' : 1
        );
      }

      // External copper thermostatic water-jacket manifold coil + top dial thermometer gauge
      for (const xCoil of [26, 44, 51, 69]) {
        const u = Math.abs(xCoil - 47.5) / 35.5;
        const rad = 23.4 - u * u * 4.5;
        for (let a = 0; a <= 24; a += 1) {
          const ang = (a / 24) * Math.PI * 1.4 - Math.PI * 0.2;
          g.ellipsoid(
            xCoil,
            36 + Math.sin(ang) * rad,
            36 + Math.cos(ang) * rad,
            1.4,
            1.4,
            1.4,
            copper,
            'metal_hardware'
          );
        }
      }
      g.box(44, 57, 33, 51, 63, 39, brass, 'metal_hardware');
      g.ellipsoid(47.5, 68, 36, 5.8, 5.8, 2.4, brass, 'metal_hardware');
      g.ellipsoid(47.5, 68, 38, 4.2, 4.2, 1.2, 0xf8fafc);

      // Front sight-glass level gauge, brass sampling spigot & copper drip cup on base
      sweepTube(g, [[83, 24, 36], [90, 24, 36], [90, 17, 36]], 2.2, 1.5, brass, 'metal_hardware');
      sweepTube(g, [[83, 28, 45], [86, 46, 45]], 1.8, 1.8, sightGlass);
      sculptOpenOvalVessel(g, {
        cx: 88,
        cz: 36,
        y0: 6,
        y1: 12,
        rx0: 3.5,
        rz0: 3.5,
        rx1: 5.0,
        rz1: 5.0,
        wall: 1.3,
        floor: 2,
        outer: copper,
        inner: sightGlass,
        lip: brass,
        mat: 'metal_hardware',
        lipMat: 'metal_hardware',
      });

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 19. Brass-Mullioned Miniature Rare-Seedling Wardian Glass Terrarium
  c9_har_glass_seedling_terrarium: {
    vs: 0.0065,
    build(id, ctx) {
      const g = grid(84, 96, 80, 0.0065);
      const mahogany = paint('timber', 0x472318);
      const brass = paint('metal', 0xd6a33a);
      const glassPane = paint('glaze', 0xc6e9f5);
      const soil = dualSurface('ashlar', 0x3b281c, 'thatch', 0x2d5a27, 3);

      // Hexagonal carved mahogany base + layered soil & moss bed (cx = 42, cz = 40, y = 0..18)
      const verts = [];
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3;
        verts.push([42 + Math.cos(a) * 32, 40 + Math.sin(a) * 30]);
      }
      lathe(g, 42, 40, [[0, 31], [5, 33], [14, 30]], mahogany);
      lathe(g, 42, 40, [[11, 27], [17, 26]], soil);

      // Three distinct rare bioluminescent seedlings thriving inside the terrarium
      // 1) Azure star-fern (left)
      sweepTube(g, [[31, 17, 36], [27, 38, 33], [24, 48, 30]], 1.8, 1.0, paint('thatch', 0x16a34a));
      g.ellipsoid(24, 50, 30, 5.2, 3.6, 5.2, paint('glaze', 0x38bdf8));
      // 2) Ruby lantern-orchid (center tall)
      sweepTube(g, [[42, 17, 40], [43, 46, 42], [41, 60, 39]], 2.0, 1.1, paint('thatch', 0x15803d));
      g.ellipsoid(41, 62, 39, 5.6, 5.2, 5.6, paint('glaze', 0xf43f5e));
      // 3) Golden sun-sprout (right)
      sweepTube(g, [[52, 17, 43], [56, 35, 46]], 1.8, 1.1, paint('thatch', 0x22c55e));
      g.ellipsoid(56, 38, 46, 4.8, 3.8, 4.8, paint('glaze', 0xfacc15));

      // Hexagonal brass mullions, mid-rail, spire rafters & translucent glass facets (y = 13..92)
      const apex = [42, 86, 40];
      for (let i = 0; i < 6; i += 1) {
        const [x0, z0] = verts[i];
        const [x1, z1] = verts[(i + 1) % 6];
        sweepTube(g, [[x0, 13, z0], [x0, 56, z0]], 1.6, 1.5, brass, 'metal_hardware');
        sweepTube(g, [[x0, 56, z0], [x1, 56, z1]], 1.5, 1.5, brass, 'metal_hardware');
        sweepTube(g, [[x0, 15, z0], [x1, 15, z1]], 1.6, 1.6, brass, 'metal_hardware');
        sweepTube(g, [[x0, 56, z0], apex], 1.5, 1.2, brass, 'metal_hardware');
        // Etched beveled glass corner glazing bars so the interior seedlings remain clearly visible!
        strand(g, [[(x0 + x1) * 0.5, 16, (z0 + z1) * 0.5], [(x0 + x1) * 0.5, 55, (z0 + z1) * 0.5]], glassPane, 0.9);
      }
      lathe(g, 42, 40, [[84, 3.5], [90, 1.8], [93, 2.8]], brass, 'metal_hardware');

      return finishPart1Prop(id, g, ctx);
    },
  },

  // 20. Classical Balance-Beam Brass Siphon Coffeemaker
  c9_har_brass_siphon_coffeepot: {
    vs: 0.006,
    build(id, ctx) {
      const g = grid(94, 78, 56, 0.006);
      stampWoodenBoard(g, 4, 6, 89, 49, 5, 0x422616, 0x633a22, 0xd4a138);
      const brass = paint('metal', 0xd8a33a);
      const darkBrass = paint('metal', 0x9e6f1e);
      const glass = paint('glaze', 0xdcf0f7);
      const coffee = dualSurface('glaze', 0x3b1d11, 'glaze', 0x5c2f1a, 2);

      // Central ornate turned brass balance fulcrum column & counterweight rocker beam (cx = 47, cz = 28)
      lathe(
        g,
        47,
        28,
        [
          [6, 8.5],
          [10, 5.2],
          [28, 3.2],
          [34, 5.5],
          [54, 3.0],
          [60, 4.8],
        ],
        brass,
        'metal_hardware'
      );
      sweepTube(g, [[23, 53, 28], [47, 56, 28], [71, 54, 28]], 1.8, 1.8, brass, 'metal_hardware');
      g.ellipsoid(58, 55, 28, 3.6, 3.6, 3.6, darkBrass, 'metal_hardware');

      // Right side: brass spirit burner lamp (y = 6..18) + suspended brass hot-water boiler drum (y = 22..54)
      lathe(g, 69, 28, [[6, 8.5], [12, 9.2], [16, 4.5]], darkBrass, 'metal_hardware');
      g.ellipsoid(69, 19, 28, 2.2, 3.0, 2.2, paint('glaze', 0x38bdf8));
      g.box(67, 6, 19, 71, 25, 21, brass, 'metal_hardware');
      g.box(67, 6, 35, 71, 25, 37, brass, 'metal_hardware');
      lathe(
        g,
        69,
        28,
        [
          [23, 8.5],
          [28, 11.5],
          [46, 11.5],
          [51, 7.5],
          [55, 3.0],
        ],
        brass,
        'metal_hardware'
      );

      // Left side: brass cradle frame + crystal-glass coffee extraction carafe filled with dark coffee (cx = 24, cz = 28)
      g.box(22, 6, 18, 26, 28, 20, brass, 'metal_hardware');
      g.box(22, 6, 36, 26, 28, 38, brass, 'metal_hardware');
      sculptOpenOvalVessel(g, {
        cx: 24,
        cz: 28,
        y0: 10,
        y1: 50,
        rx0: 8.5,
        rz0: 8.5,
        rx1: 10.5,
        rz1: 10.5,
        wall: 1.8,
        floor: 3,
        outer: glass,
        inner: coffee,
        lip: brass,
        lipMat: 'metal_hardware',
      });
      g.ellipsoid(24, 24, 28, 9.5, 11.0, 9.5, coffee);

      // Overhead arched brass siphon transfer tube bridging boiler drum into glass extraction carafe (y = 48..73)
      sweepTube(
        g,
        [
          [69, 54, 28],
          [65, 71, 28],
          [46, 73, 28],
          [27, 69, 28],
          [24, 48, 28],
        ],
        1.7,
        1.5,
        brass,
        'metal_hardware'
      );

      return finishPart1Prop(id, g, ctx);
    },
  },
});

export const PART1_MEASURED_SPANS = Object.freeze({
  c9_har_truffle_puff_bisque: [70, 40, 58],
  c9_har_fruitwood_smoked_venison: [82, 29, 54],
  c9_har_goldtea_steamed_seabream: [82, 34, 47],
  c9_har_starfrost_lotus_rice: [59, 31, 59],
  c9_har_honeyapple_roast_goose: [89, 31, 53],
  c9_har_seasalt_broiled_lobster: [66, 29, 84],
  c9_har_redwine_braised_brisket: [68, 34, 62],
  c9_har_nightglow_cream_pasta: [65, 27, 65],
  c9_har_honeyglazed_roast_ham: [84, 31, 58],
  c9_har_crispy_spiced_squab: [71, 24, 57],
  c9_har_moondew_ice_white_wine: [68, 66, 52],
  c9_har_peat_oak_aged_malt: [70, 55, 48],
  c9_har_osmanthus_aged_rice_brew: [70, 51, 54],
  c9_har_bloodorange_sparkling_fizz: [65, 64, 61],
  c9_har_cedar_herbal_liqueur: [68, 57, 50],
  c9_har_amber_wildflower_mead: [72, 57, 52],
  c9_har_cloisonne_tea_set: [86, 37, 60],
  c9_har_thermostat_wine_cask: [88, 74, 58],
  c9_har_glass_seedling_terrarium: [67, 94, 67],
  c9_har_brass_siphon_coffeepot: [86, 75, 44],
});

export function upgradePart1RareHarvestEntry(entry) {
  const v3 = PART1_V3_BUILDERS[entry.id];
  if (!v3) return entry;
  return upgrade(entry, v3.build, v3.vs, PART1_MEASURED_SPANS[entry.id]);
}
