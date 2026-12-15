/**
 * @file src/content/packs/wardrobe/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 12 Carbon-09 (Part 1 of 2):
 * 17 V3 Mastercraft Six-Polity Fashion & Dyeable Wardrobe Exhibits for `pack_c2_wardrobe_fashion_dyes`:
 *   - 3 Ceremonial Headwear Exhibits (`headwear_hat`)
 *   - 3 Precision Optic & Moon-Silk Face Exhibits (`face_accessory`)
 *   - 3 Court Brocade, Elven Leafvein & Dwarven Forgecoat Upper Outfits (`upper_outfit`)
 *   - 3 Paned Breeches, Layered Astrologer Skirt & Steppe Riding Trousers (`lower_outfit`)
 *   - 3 Single-Connected Paired Boot & Plinth Exhibits (`footwear_shoes`)
 *   - 2 Heraldic Cavalier Half-Cape & Astral Nebula Great-Mantle (`cloak_backpiece`)
 *
 * Preserves polymorphic `IsekaiRelicAndGuildArtifactBase` contract, `garmentMeta` slot/shellLayer
 * clearance contracts, dual-channel dynamic dyeing (`primaryDyeHex` / `secondaryDyeHex`),
 * and `{ contractBudget: true }` V2 budget fallback (`budgetVariant`).
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';
import { parseDyeHex } from './garmentVoxelMesher.js';

const MAT_FABRIC = 1;
const MAT_METAL = 'forged_metal';
const MAT_OPTIC = 'emissive_gem';

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function mixHex(hexA, hexB, t) {
  const u = Math.max(0, Math.min(1, t));
  const ar = (hexA >>> 16) & 0xff;
  const ag = (hexA >>> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >>> 16) & 0xff;
  const bg = (hexB >>> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = Math.round(ar + (br - ar) * u);
  const g = Math.round(ag + (bg - ag) * u);
  const b = Math.round(ab + (bb - ab) * u);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function resolveDyes(ctx, defPri, defSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defPri),
    secHex: parseDyeHex(rawSec, defSec),
  };
}

function turnSpindle(g, cx, cz, profile, color, mat = MAT_FABRIC) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.65, r, color, mat);
    }
  }
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_FABRIC) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function stampTripodStand(g, cx, cz, legSpan, topY, shoulderY, shoulderHalfW, woodFn, metalFn) {
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2 + Math.PI / 4;
    const fx = Math.round(cx + Math.cos(ang) * legSpan);
    const fz = Math.round(cz + Math.sin(ang) * (legSpan * 0.82));
    g.box(fx - 2, 0, fz - 2, fx + 2, 2, fz + 2, metalFn, MAT_METAL);
    strand(
      g,
      [
        [fx, 2, fz],
        [Math.round((cx + fx) * 0.5), 7, Math.round((cz + fz) * 0.5)],
        [cx, 13, cz],
      ],
      woodFn,
      2,
      MAT_FABRIC
    );
  }
  turnSpindle(g, cx, cz, [[0, 5.5], [4, 5], [10, 4], [16, 3], [topY - 6, 2.4], [topY - 2, 3.8], [topY, 1.8]], woodFn);
  turnSpindle(g, cx, cz, [[14, 3.6], [16, 3.6]], metalFn, MAT_METAL);
  turnSpindle(g, cx, cz, [[topY - 5, 3.2], [topY - 1, 4.0], [topY + 1, 1.6]], metalFn, MAT_METAL);
  if (shoulderHalfW > 0) {
    for (let dx = -shoulderHalfW; dx <= shoulderHalfW; dx += 1) {
      const drop = Math.round((dx * dx) / Math.max(40, shoulderHalfW * 4.5));
      g.ellipsoid(cx + dx, shoulderY - drop, cz, 2.2, 2.4, 2.8, woodFn, MAT_FABRIC);
    }
  }
}

function stampEllipticBand(g, cx, cz, y0, y1, rx, rz, wallThick, colorFn, mat = MAT_FABRIC) {
  const xLo = Math.max(1, Math.floor(cx - rx - 1));
  const xHi = Math.min(g.dimX - 2, Math.ceil(cx + rx + 1));
  const zLo = Math.max(1, Math.floor(cz - rz - 1));
  const zHi = Math.min(g.dimZ - 2, Math.ceil(cz + rz + 1));
  const irx = Math.max(0.5, rx - wallThick);
  const irz = Math.max(0.5, rz - wallThick);
  for (let y = y0; y <= y1; y += 1) {
    for (let z = zLo; z <= zHi; z += 1) {
      const nzOuter = (z - cz) / Math.max(0.5, rz);
      const nzInner = (z - cz) / irz;
      for (let x = xLo; x <= xHi; x += 1) {
        const nxOuter = (x - cx) / Math.max(0.5, rx);
        if (nxOuter * nxOuter + nzOuter * nzOuter > 1.0) continue;
        if (wallThick > 0) {
          const nxInner = (x - cx) / irx;
          if (nxInner * nxInner + nzInner * nzInner < 1.0) continue;
        }
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function finalizeGarment(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

/* ============================================================================
 * 1. HEADWEAR_HAT (3 Six-Polity Hats & Circlets)
 * ========================================================================== */

/**
 * 1. c2_ward_hat_morningstar_plumed_beret
 * Morningstar White-Plumed Velvet Court Beret on a turned royal-walnut millinery block.
 */
function buildMorningstarPlumedBeret(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x264478, 0xc9a048);
  const g = grid(64, 76, 60, 0.006);
  const walnut = paint('timber', 0x462b1c);
  const darkWalnut = paint('timber', 0x2c1a11);
  const linenBlock = paint('plaster', 0xd8ccb8);
  const velvet = paint('silk', priHex);
  const velvetDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const velvetBright = paint('silk', shadeColorHex(priHex, 1.18));
  const brocade = paint('silk', secHex);
  const gold = paint('metal', 0xdfb048);
  const silver = paint('metal', 0xd6e0ec);
  const whitePlume = paint('feather', 0xf3efe6);
  const creamQuill = paint('plaster', 0xe5dcc8);

  const cx = 31;
  const cz = 30;

  // Stepped octagonal royal-walnut millinery stand & brass collar
  stampBevelPlinth(g, cx - 18, 0, cz - 16, cx + 18, 4, cz + 16, 4, darkWalnut);
  stampBevelPlinth(g, cx - 14, 4, cz - 12, cx + 14, 7, cz + 12, 3, walnut);
  relief(g, cx - 8, 2, cz + 16, 16, 3, gold);
  turnSpindle(g, cx, cz, [[7, 9], [11, 4.5], [22, 3.6], [26, 7], [30, 10.5]], walnut);
  turnSpindle(g, cx, cz, [[15, 4.4], [17, 4.4]], gold, MAT_METAL);

  // Upholstered linen millinery head-dome core (y = 28..41)
  for (let y = 28; y <= 41; y += 1) {
    const t = (y - 28) / 13;
    const r = 10.5 * Math.sqrt(Math.max(0.2, 1 - t * t * 0.55));
    g.ellipsoid(cx, y, cz, r, 0.9, r * 1.06, linenBlock);
  }

  // Fitted Morningstar gold-brocade court headband (y = 33..39) with diamond stitch relief
  for (let y = 33; y <= 39; y += 1) {
    const isPiping = y === 33 || y === 39;
    stampEllipticBand(
      g,
      cx,
      cz,
      y,
      y,
      13.6,
      14.6,
      2.6,
      (x, py, z) => (isPiping || (x + z + py) % 5 === 0 ? gold(x, py, z) : brocade(x, py, z)),
      isPiping ? MAT_METAL : MAT_FABRIC
    );
  }

  // Asymmetrically draped royal velvet beret puff crown tilted generously toward +X (y = 39..56)
  for (let y = 39; y <= 56; y += 1) {
    const t = (y - 39) / 17;
    const arch = Math.sin(t * Math.PI);
    const tiltX = cx + Math.round(3.8 * Math.sin(t * Math.PI * 0.85));
    const rx = 13.5 + arch * 7.2 - t * 3.2;
    const rz = 14.5 + arch * 6.0 - t * 2.8;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(tiltX - rx - 1); x <= Math.ceil(tiltX + rx + 1); x += 1) {
        const nx = (x - tiltX) / Math.max(1, rx);
        const nz = (z - cz) / Math.max(1, rz);
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        if (y < 51 && d2 < 0.42) continue;
        const ang = Math.atan2(nz, nx);
        const pleat = Math.sin(ang * 8 + t * 1.6);
        if (d2 > 0.92 + pleat * 0.05) continue;
        const col = pleat > 0.45 ? velvetBright : pleat < -0.45 ? velvetDeep : velvet;
        g.set(x, y, z, col(x, y, z), MAT_FABRIC);
      }
    }
  }
  // Top-center tailored velvet button pip & gold bullion star
  g.ellipsoid(cx + 3, 56, cz, 3.2, 1.4, 3.2, brocade);
  g.ellipsoid(cx + 3, 57, cz, 1.6, 1.2, 1.6, gold, MAT_METAL);

  // Rear courtly velvet nape ribbons cascading via continuous drape() (y = 13..34, z = 11..17)
  for (const side of [-1, 1]) {
    drape(
      g,
      4,
      20,
      (ix, iy) => {
        const t = iy / 20;
        const px = clampIdx(cx + side * (2 + ix + t * 3.5), 4, 59);
        const py = clampIdx(34 - iy, 4, 72);
        const pz = clampIdx(cz - 13 - Math.sin(t * Math.PI) * 2.2, 4, 55);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 16 ? brocade(x, y, z) : velvetDeep(x, y, z))
    );
  }

  // Left-temple sterling-silver & royal-gold sunburst brooch clasp (x = 15..19, y = 36..44, z = 31..39)
  g.ellipsoid(cx - 13, 40, cz + 5, 2.4, 3.8, 3.8, silver, MAT_METAL);
  g.ellipsoid(cx - 14, 40, cz + 5, 1.6, 2.2, 2.2, gold, MAT_METAL);
  g.set(cx - 15, 40, cz + 5, 0x7ad7ff, MAT_OPTIC);

  // Sweeping snow-white egret plume arcing up and back from brooch (y = 41..73, z = 36 -> 10)
  for (let s = 0; s <= 44; s += 1) {
    const t = s / 44;
    const qx = cx - 14 - Math.round(Math.sin(t * Math.PI * 0.85) * 3.2);
    const qy = 40 + Math.round(Math.sin(t * Math.PI * 0.68) * 33);
    const qz = cz + 5 - Math.round(t * 27);
    g.ellipsoid(qx, qy, qz, 1.2, 1.2, 1.2, creamQuill);
    const vaneSpan = Math.round(Math.sin(Math.pow(t, 0.65) * Math.PI) * 6.5);
    for (let v = 1; v <= vaneSpan; v += 1) {
      const droop = Math.round((v * v) / 14);
      g.set(clampIdx(qx - 1, 2, 61), clampIdx(qy + v - droop, 2, 74), clampIdx(qz - Math.round(v * 0.25), 2, 57), whitePlume(qx, qy + v, qz));
      g.set(clampIdx(qx, 2, 61), clampIdx(qy - Math.round(v * 0.55) - droop, 2, 74), clampIdx(qz + Math.round(v * 0.2), 2, 57), whitePlume(qx, qy - v, qz));
    }
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 2. c2_ward_hat_astral_starlight_circlet
 * Starfall Veinsilver Starlight Circlet with star-sapphire spire & hanging astrolabe chains.
 */
function buildAstralStarlightCirclet(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x2d3559, 0xd8c37e);
  const g = grid(60, 78, 56, 0.0055);
  const nocturneStone = paint('ashlar', 0x272e45);
  const paleMarble = paint('plaster', 0xd8dde8);
  const indigoVelvet = paint('silk', priHex);
  const indigoDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const paleGoldSilk = paint('silk', secHex);
  const veinsilver = paint('metal', 0xb6d0ea);
  const brightGold = paint('metal', 0xe6be5a);
  const starSapphire = paint('glaze', 0x3b82f6);

  const cx = 30;
  const cz = 28;

  // Tiered astral sanctuary pedestal & Veinsilver astrolabe meridian bands (y = 0..27)
  stampBevelPlinth(g, cx - 18, 0, cz - 16, cx + 18, 4, cz + 16, 4, nocturneStone);
  stampBevelPlinth(g, cx - 14, 4, cz - 12, cx + 14, 7, cz + 12, 3, paleMarble);
  turnSpindle(g, cx, cz, [[7, 9], [11, 5], [20, 4.2], [25, 9], [28, 13]], nocturneStone);
  turnSpindle(g, cx, cz, [[14, 5.2], [16, 5.2]], veinsilver, MAT_METAL);
  stampBevelPlinth(g, cx - 16, 27, cz - 14, cx + 16, 30, cz + 14, 3, paleMarble);

  // Domed midnight-indigo velvet presentation cushion (y = 30..43) with 4 corner gold tassels
  for (let y = 30; y <= 43; y += 1) {
    const t = (y - 30) / 13;
    const rx = Math.max(6, 15.5 * Math.sqrt(Math.max(0.16, 1 - t * t * 0.76)));
    const rz = Math.max(6, 14.0 * Math.sqrt(Math.max(0.16, 1 - t * t * 0.76)));
    g.ellipsoid(cx, y, cz, rx, 0.9, rz, y < 34 ? indigoDeep : indigoVelvet);
  }
  for (const [tx, tz] of [
    [cx - 15, cz - 13],
    [cx + 15, cz - 13],
    [cx - 15, cz + 13],
    [cx + 15, cz + 13],
  ]) {
    g.ellipsoid(tx, 29, tz, 2.2, 3.0, 2.2, brightGold, MAT_METAL);
  }

  // Rear midnight-silk & pale-gold ribbon streamers cascading via drape() (y = 9..37)
  for (const side of [-1, 1]) {
    drape(
      g,
      5,
      27,
      (ix, iy) => {
        const t = iy / 27;
        const px = clampIdx(cx + side * (2 + ix + t * 3.2), 4, 55);
        const py = clampIdx(37 - iy, 4, 74);
        const pz = clampIdx(cz - 12 - Math.sin(t * Math.PI) * 2.6, 4, 51);
        return [px, py, pz];
      },
      (x, y, z) => (x % 3 === 0 || y <= 12 ? paleGoldSilk(x, y, z) : indigoVelvet(x, y, z))
    );
  }

  // Openwork double-rail Veinsilver starlight circlet seated on the velvet cushion (y = 39..51)
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const bx = cx + Math.round(Math.cos(rad) * 14.5);
    const bz = cz + Math.round(Math.sin(rad) * 13.5);
    // Inner velvet comfort liner + lower & upper Veinsilver rails
    g.box(bx - 1, 39, bz - 1, bx, 41, bz, indigoDeep);
    g.box(bx - 1, 41, bz - 1, bx + 1, 43, bz + 1, veinsilver, MAT_METAL);
    g.box(bx - 1, 47, bz - 1, bx + 1, 49, bz + 1, deg % 18 === 0 ? brightGold : veinsilver, MAT_METAL);
    // Openwork diagonal astral lattice pillars every 15 degrees
    if (deg % 15 === 0) {
      g.box(bx - 1, 43, bz - 1, bx + 1, 47, bz + 1, veinsilver, MAT_METAL);
    }
    if (deg % 45 === 0) {
      g.set(bx, 45, bz, 0x72e4ff, MAT_OPTIC);
    }
    // Crown finials rising toward front (+Z, deg=90)
    if (deg % 30 === 0 && deg !== 90) {
      const h = deg === 60 || deg === 120 ? 59 : 54;
      g.box(bx, 49, bz, bx, h, bz, deg % 60 === 0 ? brightGold : veinsilver, MAT_METAL);
    }
  }

  // Soaring front-center Starfall spire crest & faceted star-sapphire gem (z = cz + 13..16, y = 42..74)
  g.box(cx - 4, 42, cz + 12, cx + 4, 56, cz + 14, veinsilver, MAT_METAL);
  g.box(cx - 2, 56, cz + 13, cx + 2, 67, cz + 14, veinsilver, MAT_METAL);
  g.box(cx - 1, 67, cz + 13, cx + 1, 75, cz + 14, brightGold, MAT_METAL);
  g.ellipsoid(cx, 53, cz + 15, 2.6, 4.2, 1.8, starSapphire);
  g.box(cx - 1, 51, cz + 16, cx + 1, 55, cz + 16, 0x8cf0ff, MAT_OPTIC);
  // Flanking golden crescent filigree wings
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 3, 49, cz + 14],
        [cx + s * 9, 57, cz + 13],
        [cx + s * 12, 63, cz + 10],
      ],
      brightGold,
      1,
      MAT_METAL
    );
  }

  // Hanging temple astrolabe drop medallions & draped Veinsilver star-chains (left & right temples)
  for (const s of [-1, 1]) {
    const tx = cx + s * 16;
    strand(
      g,
      [
        [cx + s * 14, 42, cz],
        [tx, 34, cz + 2],
        [tx, 22, cz + 1],
        [cx + s * 13, 28, cz],
      ],
      veinsilver,
      0,
      MAT_METAL
    );
    strand(
      g,
      [
        [cx + s * 12, 41, cz + 8],
        [cx + s * 15, 33, cz + 6],
        [tx, 27, cz + 2],
      ],
      brightGold,
      0,
      MAT_METAL
    );
    g.ellipsoid(tx, 21, cz + 1, 1.6, 3.2, 2.8, brightGold, MAT_METAL);
    g.set(tx + s, 21, cz + 1, 0x80ecff, MAT_OPTIC);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 3. c2_ward_hat_greyharbor_admiral_tricorn
 * Greyharbor Gold-Braided Admiral Tricorn on a carved ship-teak quarterdeck stand.
 */
function buildGreyharborAdmiralTricorn(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x24384a, 0xc79e4f);
  const g = grid(68, 68, 66, 0.0062);
  const shipTeak = paint('timber', 0x543622);
  const darkTeak = paint('timber', 0x331f13);
  const stormFelt = paint('silk', priHex);
  const stormFeltDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const braidGold = paint('silk', secHex);
  const cockadeCrimson = paint('silk', 0x8c232b);
  const agedBrass = paint('metal', 0xcf9e46);
  const brightGold = paint('metal', 0xebbf58);

  const cx = 34;
  const cz = 32;

  // Naval teakwood quarterdeck capstan-base stand (y = 0..30)
  stampBevelPlinth(g, cx - 18, 0, cz - 17, cx + 18, 4, cz + 17, 4, darkTeak);
  stampBevelPlinth(g, cx - 13, 4, cz - 13, cx + 13, 7, cz + 13, 3, shipTeak);
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2;
    g.box(
      cx + Math.round(Math.cos(a) * 14) - 1,
      2,
      cz + Math.round(Math.sin(a) * 14) - 1,
      cx + Math.round(Math.cos(a) * 14) + 1,
      5,
      cz + Math.round(Math.sin(a) * 14) + 1,
      agedBrass,
      MAT_METAL
    );
  }
  turnSpindle(g, cx, cz, [[7, 8], [12, 4.2], [23, 3.6], [28, 8.5], [32, 11.5]], shipTeak);
  turnSpindle(g, cx, cz, [[17, 4.5], [19, 4.5]], agedBrass, MAT_METAL);

  // Moulded waterproof storm-navy felt crown dome (y = 31..53) + braided gold crown band
  for (let y = 31; y <= 53; y += 1) {
    const t = (y - 31) / 22;
    const rx = 12.2 * Math.sqrt(Math.max(0.22, 1 - Math.pow(t, 1.8) * 0.65));
    const rz = 13.4 * Math.sqrt(Math.max(0.22, 1 - Math.pow(t, 1.8) * 0.65));
    g.ellipsoid(cx, y, cz, rx, 0.9, rz, y <= 35 ? braidGold : stormFelt);
  }

  // Horizontal inner brim shelf uniting crown dome to all 3 upturned cocked tricorn walls (y = 31..34)
  for (let z = 11; z <= 56; z += 1) {
    const v = (z - 11) / 45;
    const halfW = Math.round(24 * (1 - Math.pow(v, 1.28)) + 3.5);
    for (let x = cx - halfW; x <= cx + halfW; x += 1) {
      const distCrown = Math.hypot((x - cx) / 11.5, (z - cz) / 12.5);
      if (distCrown < 0.72) continue;
      g.box(x, 31, z, x, 33, z, stormFeltDeep);
    }
  }

  // Three cocked upturned triangular tricorn brim walls with gold bullion crest piping:
  // (A) Left & Right swept prow walls meeting at sharp naval prow (cx, z = 57)
  for (const side of [-1, 1]) {
    drape(
      g,
      36,
      22,
      (ix, iy) => {
        const u = ix / 36;
        const h = iy / 22;
        const baseZ = 12 + u * 45;
        const baseX = cx + side * (23 * (1 - Math.pow(u, 1.25)) + 1.5);
        const flare = Math.sin(u * Math.PI) * h * 3.5;
        const archH = 15 + Math.sin(u * Math.PI) * 8;
        const px = clampIdx(baseX + side * flare, 3, 64);
        const py = clampIdx(32 + h * archH, 3, 64);
        const pz = clampIdx(baseZ, 3, 62);
        return [px, py, pz];
      },
      (x, y, z) => (y >= 49 + Math.round(Math.sin(((z - 12) / 45) * Math.PI) * 4) ? braidGold(x, y, z) : stormFelt(x, y, z))
    );
    // Crisp gold-bullion top braid along prow brim crest
    const crestPts = [];
    for (let k = 0; k <= 12; k += 1) {
      const u = k / 12;
      const archH = 15 + Math.sin(u * Math.PI) * 8;
      const flare = Math.sin(u * Math.PI) * 3.5;
      crestPts.push([
        cx + side * (23 * (1 - Math.pow(u, 1.25)) + 1.5 + flare),
        32 + archH,
        12 + u * 45,
      ]);
    }
    strand(g, crestPts, brightGold, 1, MAT_METAL);
  }

  // (B) Rear upturned stern brim wall (z = 11..13, x = cx - 24 .. cx + 24)
  drape(
    g,
    46,
    18,
    (ix, iy) => {
      const u = (ix - 23) / 23;
      const h = iy / 18;
      const wallH = 15 + (1 - u * u) * 5;
      const px = clampIdx(cx + u * 23.5, 3, 64);
      const py = clampIdx(32 + h * wallH, 3, 64);
      const pz = clampIdx(12 - h * 2.5 * (1 - u * u * 0.5), 3, 62);
      return [px, py, pz];
    },
    (x, y, z) => (y >= 47 ? braidGold(x, y, z) : stormFeltDeep(x, y, z))
  );
  const sternCrest = [];
  for (let k = -6; k <= 6; k += 1) {
    const u = k / 6;
    sternCrest.push([cx + u * 23.5, 32 + 15 + (1 - u * u) * 5, 10]);
  }
  strand(g, sternCrest, brightGold, 1, MAT_METAL);

  // Left-wing naval crimson rosette cockade, braided gold loop & embossed brass foul-anchor badge
  g.ellipsoid(cx - 17, 43, cz + 4, 2.2, 5.5, 5.5, cockadeCrimson);
  g.ellipsoid(cx - 18, 43, cz + 4, 1.6, 3.6, 3.6, braidGold);
  g.box(cx - 20, 39, cz + 3, cx - 18, 48, cz + 5, agedBrass, MAT_METAL);
  g.box(cx - 20, 45, cz + 1, cx - 18, 46, cz + 7, brightGold, MAT_METAL);
  g.box(cx - 20, 39, cz + 1, cx - 18, 41, cz + 7, brightGold, MAT_METAL);

  // Rear admiral gold-cord lanyard & twin acorns hanging down stern stand
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 6, 32, 12],
        [cx + s * 8, 22, 11],
        [cx + s * 5, 15, 14],
        [cx + s * 3, 18, 26],
      ],
      braidGold,
      1,
      MAT_FABRIC
    );
    g.ellipsoid(cx + s * 5, 14, 14, 1.8, 2.4, 1.8, brightGold, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * 2. FACE_ACCESSORY (3 Polity Optic, Moonveil & Snow-Goggle Exhibits)
 * ========================================================================== */

/**
 * 4. c2_ward_face_clockwork_brass_monocle
 * Clockwork Vernier Brass Monocle with multi-gear focusing barrel, swing-out micro-loupe,
 * crimson silk lanyard & pocket-watch gold chain display stand (`max >= 0.18m`).
 */
function buildClockworkBrassMonocle(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x543b2a, 0x8f3a32);
  const g = grid(58, 68, 48, 0.005);
  const walnut = paint('timber', 0x452b1c);
  const darkIron = paint('metal', 0x434b56);
  const saddleLeather = paint('silk', priHex);
  const lanyardSilk = paint('silk', secHex);
  const lanyardGold = paint('silk', 0xd8b25c);
  const agedBrass = paint('metal', 0xc9963e);
  const brightGold = paint('metal', 0xf0c258);
  const steelGear = paint('metal', 0x9aa8b8);
  const opticCyan = paint('glaze', 0x7ce8ff);

  const cx = 27;
  const cz = 25;

  // Horological walnut & brass Vernier appraisal plinth (y = 0..8)
  stampBevelPlinth(g, 7, 0, 9, 51, 5, 41, 3, walnut);
  stampBevelPlinth(g, 11, 5, 13, 47, 8, 37, 2, saddleLeather);
  relief(g, 15, 2, 41, 28, 3, agedBrass);

  // Sculpted brass swan-neck optic display post rising at rear-center (y = 8..46)
  strand(
    g,
    [
      [cx, 8, 17],
      [cx, 24, 15],
      [cx, 38, 17],
      [cx, 44, 22],
    ],
    walnut,
    2.4,
    MAT_FABRIC
  );
  turnSpindle(g, cx, 17, [[8, 6], [12, 3.5]], agedBrass, MAT_METAL);

  // Right-side horological pocket-watch chain bollard & engraved fob medallion on plinth (x = 42, y = 8..18)
  turnSpindle(g, 42, 28, [[8, 4], [14, 2.2], [18, 3.2]], agedBrass, MAT_METAL);
  g.ellipsoid(42, 14, 32, 4.2, 4.2, 1.6, brightGold, MAT_METAL);
  g.set(42, 14, 34, 0x92f4ff, MAT_OPTIC);

  // Padded walnut-leather brow & nose-bridge stabilizer saddle behind monocle (y = 40..53, z = 20..26)
  strand(
    g,
    [
      [17, 45, 21],
      [22, 51, 23],
      [33, 50, 23],
      [38, 42, 24],
    ],
    saddleLeather,
    2.2,
    MAT_FABRIC
  );

  // Multi-layered toothed brass & steel Vernier focusing monocle barrel (cx = 27, cy = 44, cz = 28, radius = 12)
  const mcy = 44;
  const mcz = 28;
  for (let dy = -15; dy <= 15; dy += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const outerTooth = Math.cos(ang * 18) > 0.2 ? 1.3 : 0;
      const innerTooth = Math.cos(ang * 12 + 0.4) > 0.25 ? 0.9 : 0;
      // Rear steel Vernier index plate (z = 24..25)
      if (dist >= 9.6 && dist <= 13.0 + outerTooth) {
        g.box(cx + dx, mcy + dy, mcz - 4, cx + dx, mcy + dy, mcz - 3, steelGear, MAT_METAL);
      }
      // Main stepped knurled brass barrel (z = 26..32)
      if (dist >= 8.8 && dist <= 12.0) {
        g.box(cx + dx, mcy + dy, mcz - 2, cx + dx, mcy + dy, mcz + 3, agedBrass, MAT_METAL);
      }
      // Front Vernier golden caliper bezel (z = 33..34)
      if (dist >= 8.2 && dist <= 10.8 + innerTooth) {
        g.box(cx + dx, mcy + dy, mcz + 4, cx + dx, mcy + dy, mcz + 5, brightGold, MAT_METAL);
      }
      // Convex crystal optic lens with subtle concentric prismatic sheen (z = 29..32)
      if (dist < 8.8) {
        const bulge = dist < 4.2 ? 1 : 0;
        g.box(
          cx + dx,
          mcy + dy,
          mcz + 1,
          cx + dx,
          mcy + dy,
          mcz + 2 + bulge,
          dist < 3.2 && dx < 0 && dy > 0 ? 0xdffbff : opticCyan,
          MAT_OPTIC
        );
      }
    }
  }

  // Top micrometer Vernier adjustment crown wheel (y = 57..63)
  g.box(cx - 2, 56, mcz - 1, cx + 2, 60, mcz + 2, agedBrass, MAT_METAL);
  g.box(cx - 5, 60, mcz - 2, cx + 5, 63, mcz + 3, brightGold, MAT_METAL);
  g.box(cx - 1, 63, mcz, cx + 1, 65, mcz + 1, darkIron, MAT_METAL);

  // Swing-out secondary micro-loupe turret on outer-left hinge arm (x = 8..16, y = 43..53, z = 31..37)
  g.box(13, 46, mcz + 1, 17, 49, mcz + 4, darkIron, MAT_METAL);
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.8 && d >= 3.8) {
        g.box(12 + dx, 48 + dy, mcz + 4, 12 + dx, 48 + dy, mcz + 7, brightGold, MAT_METAL);
      } else if (d < 3.8) {
        g.box(12 + dx, 48 + dy, mcz + 5, 12 + dx, 48 + dy, mcz + 7, 0xf59e0b, MAT_OPTIC);
      }
    }
  }

  // Draped golden pocket-watch retaining chain from bottom eyelet to plinth fob bollard
  g.box(cx - 1, 30, mcz, cx + 1, 33, mcz + 3, brightGold, MAT_METAL);
  strand(
    g,
    [
      [cx, 31, mcz + 2],
      [31, 21, mcz + 4],
      [36, 15, mcz + 4],
      [42, 16, 30],
    ],
    brightGold,
    1,
    MAT_METAL
  );

  // Crimson silk lanyard ribbon cascading down left onto plinth via continuous drape() (y = 8..42)
  drape(
    g,
    4,
    34,
    (ix, iy) => {
      const t = iy / 34;
      const px = clampIdx(15 + ix - Math.sin(t * Math.PI) * 2.5, 5, 52);
      const py = clampIdx(42 - iy, 6, 64);
      const pz = clampIdx(24 + t * 5, 10, 40);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 11 || x % 3 === 0 ? lanyardGold(x, y, z) : lanyardSilk(x, y, z))
  );

  return finalizeGarment(id, g, ctx);
}

/**
 * 5. c2_ward_face_emerald_moonveil_halfmask
 * Emeraldbough Embroidered Moon-Silk Half-Veil with silver leaf-vein filigree frame (`max >= 0.22m`).
 */
function buildEmeraldMoonveilHalfmask(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x9ec4b5, 0x4f7a65);
  const g = grid(60, 70, 48, 0.005);
  const paleBirch = paint('timber', 0xcab99f);
  const mossJade = paint('glaze', 0x5c8c73);
  const moonSilk = paint('silk', priHex);
  const moonSilkLight = paint('silk', shadeColorHex(priHex, 1.18));
  const celadonEmb = paint('silk', secHex);
  const silver = paint('metal', 0xd8e3ef);
  const whiteJade = paint('glaze', 0xe8f5ec);

  const cx = 30;
  const cz = 24;

  // Carved birchwood & celadon-jade elven lotus plinth and slender bust column (y = 0..54)
  stampBevelPlinth(g, cx - 18, 0, cz - 14, cx + 18, 4, cz + 14, 4, paleBirch);
  stampBevelPlinth(g, cx - 13, 4, cz - 10, cx + 13, 7, cz + 10, 3, mossJade);
  turnSpindle(g, cx, cz - 3, [[7, 7], [13, 3.8], [34, 3.2], [44, 5.5], [52, 7.2], [56, 4.5]], paleBirch);

  // Embroidered celadon-silk temple ties wrapping around bust head to rear bow (y = 46..51)
  stampEllipticBand(g, cx, cz, 47, 50, 14.5, 12.5, 2.2, celadonEmb);

  // Rear double-loop silk bow & twin cascading ribbon tails via drape() (y = 10..48, z = 8..13)
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 6, 49, cz - 13, 4.5, 2.6, 1.8, celadonEmb);
    drape(
      g,
      4,
      36,
      (ix, iy) => {
        const t = iy / 36;
        const px = clampIdx(cx + s * (2 + ix + t * 5), 4, 55);
        const py = clampIdx(47 - iy, 6, 66);
        const pz = clampIdx(cz - 12 - Math.sin(t * Math.PI) * 2.2, 4, 43);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 14 ? silver(x, y, z) : s < 0 ? celadonEmb(x, y, z) : moonSilk(x, y, z))
    );
  }
  g.ellipsoid(cx, 49, cz - 13, 2.2, 2.2, 2.0, silver, MAT_METAL);

  // Sterling-silver & white-jade elven leaf-vein nose bridge and swept cheek filigree wings (y = 45..63)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx, 53, cz + 14],
        [cx + s * 7, 50, cz + 12],
        [cx + s * 15, 52, cz + 7],
        [cx + s * 19, 57, cz + 1],
      ],
      silver,
      1.6,
      MAT_METAL
    );
    strand(
      g,
      [
        [cx + s * 4, 48, cz + 13],
        [cx + s * 12, 47, cz + 10],
        [cx + s * 17, 50, cz + 4],
      ],
      whiteJade,
      1.3,
      MAT_FABRIC
    );
  }
  // Central brow leaf-crest & glowing moonstone cabochon rising to y = 65
  g.box(cx - 2, 49, cz + 13, cx + 2, 60, cz + 15, whiteJade);
  g.box(cx - 1, 60, cz + 13, cx + 1, 66, cz + 14, silver, MAT_METAL);
  g.ellipsoid(cx, 55, cz + 16, 2.0, 3.0, 1.5, 0xa8f5ff, MAT_OPTIC);

  // Cascading scalloped semi-sheer moon-silk lower face veil via continuous drape() (y = 13..49)
  drape(
    g,
    34,
    34,
    (ix, iy) => {
      const u = (ix - 17) / 17;
      const t = iy / 34;
      const scallop = Math.round((1 - u * u) * 7 + Math.cos(u * Math.PI * 5) * 1.6 * t);
      const yTop = 49 - Math.round(u * u * 2.5);
      const yBot = 13 + Math.round(u * u * 9);
      const py = clampIdx(yTop - t * (yTop - yBot) - (1 - t) * 0 + (t > 0.85 ? scallop * 0.15 : 0), 8, 65);
      const arcZ = cz + 13 * Math.cos(u * 1.05) + Math.sin(u * Math.PI * 5) * (0.8 + t * 1.8) + t * 2.2;
      const px = clampIdx(cx + u * (15 + t * 3.5), 5, 54);
      const pz = clampIdx(arcZ, 10, 44);
      return [px, py, pz];
    },
    (x, y, z) => {
      const leafMotif = Math.abs(x - cx) <= 8 && (x + y) % 5 === 0 && y > 20 && y < 43;
      if (y <= 17) return silver(x, y, z);
      if (leafMotif) return celadonEmb(x, y, z);
      return (x + y) % 3 === 0 ? moonSilkLight(x, y, z) : moonSilk(x, y, z);
    }
  );

  // Solid silk lining bridge at chin height connecting veil cleanly to central birch column
  g.box(cx - 3, 28, cz - 1, cx + 3, 48, cz + 11, moonSilk);

  return finalizeGarment(id, g, ctx);
}

/**
 * 6. c2_ward_face_ironthorn_windproof_goggles
 * Ironthorn Riveted Thick-Leather & Brass Snow Goggles on an alpine slate head-block (`max >= 0.22m`).
 */
function buildIronthornWindproofGoggles(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x3f434a, 0xb8b4aa);
  const g = grid(64, 64, 52, 0.0052);
  const alpineSlate = paint('ashlar', 0x454d58);
  const darkPine = paint('timber', 0x3d281b);
  const ashLeather = paint('silk', priHex);
  const leatherDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const snowFoxFur = paint('fur', secHex);
  const darkIron = paint('metal', 0x383f4a);
  const rivetedBrass = paint('metal', 0xc9943e);
  const amberCrystal = paint('glaze', 0xe69528);

  const cx = 32;
  const cz = 25;

  // Frosted alpine slate plinth & carved pine expedition helmet-block stand (y = 0..59)
  stampBevelPlinth(g, cx - 20, 0, cz - 16, cx + 20, 4, cz + 16, 4, alpineSlate);
  stampBevelPlinth(g, cx - 15, 4, cz - 12, cx + 15, 7, cz + 12, 3, darkPine);
  turnSpindle(g, cx, cz - 1, [[7, 8], [13, 4.5], [24, 5.0], [32, 11.5], [48, 12.5], [56, 9.5], [59, 5.0]], darkPine);

  // Wide double-tongued ash-leather head strap wrapping around the pine head-block (y = 33..43)
  stampEllipticBand(g, cx, cz - 1, 34, 42, 16.0, 15.0, 2.6, ashLeather);
  stampEllipticBand(g, cx, cz - 1, 33, 33, 16.2, 15.2, 2.2, leatherDeep);
  stampEllipticBand(g, cx, cz - 1, 43, 43, 16.2, 15.2, 2.2, leatherDeep);
  // Rear forged-brass double-pin cinch buckle & strap keeper (z = 8..11)
  g.box(cx - 5, 33, cz - 17, cx + 5, 43, cz - 15, rivetedBrass, MAT_METAL);
  g.box(cx - 2, 35, cz - 18, cx + 2, 41, cz - 16, darkIron, MAT_METAL);

  // Thick snow-fox fur brow & cheekbone windproof cushion pad across front face (x = 10..54, y = 27..49, z = 28..37)
  for (let y = 27; y <= 49; y += 1) {
    for (let x = 10; x <= 54; x += 1) {
      const u = (x - cx) / 22;
      if (Math.abs(u) < 0.14 && y < 34) continue;
      const curveZ = cz + Math.round(11 * Math.cos(u * 0.95));
      const edge = y <= 30 || y >= 46 || Math.abs(x - cx) >= 19;
      g.box(x, y, curveZ - 2, x, y, curveZ + (edge ? 3 : 1), edge ? snowFoxFur : ashLeather);
    }
  }

  // Articulated hinged dark-iron & brass nose-bridge plate (x = 28..36, y = 35..43, z = 36..41)
  g.box(cx - 4, 36, cz + 11, cx + 4, 42, cz + 15, darkIron, MAT_METAL);
  g.box(cx - 2, 38, cz + 14, cx + 2, 40, cz + 17, rivetedBrass, MAT_METAL);

  // Twin deep-hooded riveted brass storm ocular cups & convex amber snow-glare lenses
  for (const s of [-1, 1]) {
    const ox = cx + s * 11;
    const oy = 38;
    const oz = cz + 12;
    for (let dy = -9; dy <= 9; dy += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > 8.8) continue;
        if (d >= 6.4) {
          // Slanted wind-hooded brass & dark-iron housing with copper rivets
          const hoodTop = dy > 0 ? 7 : 5;
          const isRivet = Math.round((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 45 < 8;
          g.box(
            ox + dx,
            oy + dy,
            oz,
            ox + dx,
            oy + dy,
            oz + hoodTop,
            d > 7.8 ? darkIron : isRivet ? rivetedBrass : darkIron,
            MAT_METAL
          );
          g.set(ox + dx, oy + dy, oz + hoodTop, rivetedBrass(ox + dx, oy + dy, oz + hoodTop), MAT_METAL);
        } else {
          // Double-glazed amber mineral crystal lens + horizontal anti-glare snow-slit bar
          const isSlitBar = Math.abs(dy) <= 0;
          g.box(
            ox + dx,
            oy + dy,
            oz + 2,
            ox + dx,
            oy + dy,
            oz + 4,
            isSlitBar ? darkIron : d < 2.6 && dx < 0 && dy > 0 ? 0xffe28a : amberCrystal,
            isSlitBar ? MAT_METAL : MAT_OPTIC
          );
        }
      }
    }
    // Side brass ventilation louvre canisters on outer temples
    g.box(cx + s * 21, 35, cz + 3, cx + s * 24, 41, cz + 9, rivetedBrass, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * 3. UPPER_OUTFIT (3 Polity Doublet, Sylvan Tunic & Dwarven Forgecoat)
 * ========================================================================== */

/**
 * 7. c2_ward_upper_morningstar_brocade_doublet
 * Morningstar Gold-Brocade Velvet Standing-Collar Doublet on a royal walnut tailor stand.
 */
function buildMorningstarBrocadeDoublet(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x233b6e, 0xc99c42);
  const g = grid(84, 124, 48, 0.008);
  const walnut = paint('timber', 0x452b1b);
  const ivoryLining = paint('silk', 0xebe1cc);
  const velvet = paint('silk', priHex);
  const velvetDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const brocade = paint('silk', secHex);
  const brocadeBright = paint('silk', shadeColorHex(secHex, 1.18));
  const leatherBelt = paint('silk', 0x382318);
  const royalGold = paint('metal', 0xe8b94c);

  const cx = 42;
  const cz = 24;

  // Royal walnut tripod tailor stand (y = 0..120)
  stampTripodStand(g, cx, cz, 16, 119, 98, 20, walnut, royalGold);

  // Tailored V-tapered court doublet torso (y = 46..102)
  for (let y = 46; y <= 102; y += 1) {
    const u = (y - 46) / 56;
    const pinch = Math.sin(u * Math.PI);
    const rx = 13.5 + u * 8.5 + pinch * 1.5;
    const rz = 8.5 + u * 2.5 + pinch * 1.2;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        if (d2 < 0.56) {
          g.set(x, y, z, ivoryLining(x, y, z));
          continue;
        }
        const onFrontPlastron = z > cz + rz * 0.55 && Math.abs(x - cx) <= 6 + Math.round(u * 4);
        const onBackSeam = z < cz - rz * 0.65 && (Math.abs(x - cx) === 0 || Math.abs(x - cx) === 6);
        let col = velvet;
        if (onFrontPlastron) {
          const chevron = (Math.abs(x - cx) + y) % 5 === 0;
          col = chevron ? brocadeBright : brocade;
        } else if (onBackSeam) {
          col = brocade;
        } else if (Math.abs(nx) > 0.85) {
          col = velvetDeep;
        }
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // High stiffened gold-brocade standing court collar with front V-aperture (y = 102..114)
  for (let deg = 0; deg < 360; deg += 4) {
    if (deg > 66 && deg < 114) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 11; h += 1) {
      const flare = 1 + h * 0.025;
      const px = cx + Math.round(Math.cos(rad) * 8.8 * flare);
      const pz = cz + Math.round(Math.sin(rad) * 7.2 * flare);
      const isTrim = h >= 9 || deg <= 72 && deg >= 60 || deg >= 108 && deg <= 120;
      g.box(px, 102 + h, pz, px + 1, 102 + h, pz + 1, isTrim ? brocadeBright : velvet);
      const ix = cx + Math.round(Math.cos(rad) * 7.5);
      const iz = cz + Math.round(Math.sin(rad) * 6.0);
      g.set(ix, 102 + h, iz, ivoryLining(ix, 102 + h, iz));
    }
  }

  // Double-breasted rows of 5 chased royal-gold buttons & gold frogging cords across plastron
  for (const by of [55, 65, 75, 85, 95]) {
    const halfSpan = 4 + Math.round(((by - 50) / 50) * 3.5);
    strand(
      g,
      [
        [cx - halfSpan, by, cz + 11],
        [cx, by - 1, cz + 12],
        [cx + halfSpan, by, cz + 11],
      ],
      brocadeBright,
      0,
      MAT_FABRIC
    );
    for (const s of [-1, 1]) {
      g.ellipsoid(cx + s * halfSpan, by, cz + 12, 1.5, 1.5, 1.3, royalGold, MAT_METAL);
    }
  }

  // Crescent-padded slashed shoulder wings & full tailored sleeves with turned brocade gauntlet cuffs
  for (const s of [-1, 1]) {
    // Epaulette shoulder roll (y = 92..105)
    for (let k = 0; k <= 14; k += 1) {
      const ang = (k / 14) * Math.PI;
      const ez = cz + Math.round(Math.cos(ang) * 10);
      const ey = 95 + Math.round(Math.sin(ang) * 8);
      g.ellipsoid(cx + s * 22, ey, ez, 4.2, 2.8, 2.4, k % 3 === 0 ? brocadeBright : velvet);
    }
    // Tailored sleeve down to y = 39
    for (let sy = 39; sy <= 95; sy += 1) {
      const t = (95 - sy) / 56;
      const sx = cx + s * (23 + Math.round(t * 7));
      const sz = cz + Math.round(Math.sin(t * Math.PI) * 2.5);
      const sr = 6.2 - t * 1.4 + (sy <= 47 ? 1.5 : 0);
      const isCuff = sy <= 47;
      const isSlash = sy > 76 && sy < 91 && sy % 4 === 0;
      g.ellipsoid(sx, sy, sz, sr, 0.9, sr, isCuff ? (sy >= 45 ? royalGold : brocade) : isSlash ? brocadeBright : velvet, isCuff && sy >= 45 ? MAT_METAL : MAT_FABRIC);
    }
  }

  // Cinched court leather-and-gold waist belt & sunburst buckle (y = 43..48)
  stampEllipticBand(g, cx, cz, 43, 48, 15.2, 10.2, 3.0, leatherBelt);
  stampEllipticBand(g, cx, cz, 48, 48, 15.4, 10.4, 2.2, brocadeBright);
  g.box(cx - 4, 42, cz + 9, cx + 4, 49, cz + 12, royalGold, MAT_METAL);
  g.box(cx - 2, 44, cz + 10, cx + 2, 47, cz + 12, velvetDeep);

  // Continuous pleated peplum doublet skirt tabs around front, sides & back via drape() (y = 22..44)
  for (const side of [-1, 1]) {
    drape(
      g,
      16,
      22,
      (ix, iy) => {
        const u = ix / 16;
        const t = iy / 22;
        const ang = (0.12 + u * 0.82) * Math.PI;
        const rx = 14.5 + t * 5.5 + Math.sin(u * Math.PI * 3) * (0.8 + t * 1.6);
        const rz = 9.5 + t * 4.2 + Math.sin(u * Math.PI * 3) * (0.8 + t * 1.4);
        const px = clampIdx(cx + side * Math.sin(ang) * rx, 4, 79);
        const py = clampIdx(44 - iy, 6, 118);
        const pz = clampIdx(cz + Math.cos(ang) * rz, 4, 43);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 25 ? brocadeBright(x, y, z) : velvet(x, y, z))
    );
  }
  // Inner satin skirt bridge connecting peplum cleanly to central stand
  g.box(cx - 11, 28, cz - 7, cx + 11, 45, cz + 7, ivoryLining);

  return finalizeGarment(id, g, ctx);
}

/**
 * 8. c2_ward_upper_emeraldbough_leafvein_tunic
 * Emeraldbough Leaf-Vein Embroidered Cinched Tunic on a carved heartwood ash stand.
 */
function buildEmeraldboughLeafveinTunic(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x355e47, 0xc9d4b4);
  const g = grid(82, 128, 46, 0.008);
  const ashWood = paint('timber', 0x6e5338);
  const emeraldCloth = paint('silk', priHex);
  const emeraldDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const emeraldLight = paint('silk', shadeColorHex(priHex, 1.18));
  const champagneSilk = paint('silk', secHex);
  const silver = paint('metal', 0xd6e2ee);
  const whiteJade = paint('glaze', 0xe5f4ea);

  const cx = 41;
  const cz = 23;

  // Sylvan heartwood ash tailor stand (y = 0..124)
  stampTripodStand(g, cx, cz, 15, 123, 101, 19, ashWood, silver);

  // Surplice cross-lapel sylvan tunic torso with leaf-vein embroidery (y = 53..105)
  for (let y = 53; y <= 105; y += 1) {
    const u = (y - 53) / 52;
    const rx = 12.8 + u * 8.2 + Math.sin(u * Math.PI) * 1.4;
    const rz = 8.0 + u * 2.4 + Math.sin(u * Math.PI) * 1.0;
    const crossX = cx - 5 + Math.round(u * 11);
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        if (d2 < 0.54) {
          g.set(x, y, z, champagneSilk(x, y, z));
          continue;
        }
        const onFront = z > cz + rz * 0.55;
        const onSurpliceEdge = onFront && Math.abs(x - crossX) <= 1;
        const leafVein =
          (onFront || z < cz - rz * 0.55) &&
          Math.abs(Math.abs(x - cx) - ((y - 53) % 13)) <= 0 &&
          Math.abs(x - cx) <= 11;
        const col = onSurpliceEdge || leafVein ? champagneSilk : x > crossX && onFront ? emeraldLight : emeraldCloth;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // Open V-neck sylvan standing lapel collar (y = 104..114) & sterling-silver leaf throat brooch
  for (let deg = -20; deg <= 200; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 9; h += 1) {
      const px = cx + Math.round(Math.cos(rad) * (8.5 + h * 0.18));
      const pz = cz - Math.round(Math.sin(rad) * (7.2 + h * 0.14));
      g.box(px, 104 + h, pz, px + 1, 104 + h, pz + 1, h >= 7 ? champagneSilk : emeraldDeep);
    }
  }
  g.ellipsoid(cx + 2, 97, cz + 11, 2.5, 3.2, 1.5, silver, MAT_METAL);
  g.set(cx + 2, 97, cz + 13, 0x9ef7d4, MAT_OPTIC);

  // Overlapping triple leaf-petal shoulder pauldrons & laced bracer sleeves (y = 40..107)
  for (const s of [-1, 1]) {
    for (let tier = 0; tier < 3; tier += 1) {
      const py = 104 - tier * 5;
      const px = cx + s * (19 + tier * 2.5);
      g.ellipsoid(px, py, cz, 5.2, 3.0, 8.8 - tier * 0.8, tier % 2 === 0 ? champagneSilk : emeraldLight);
    }
    for (let sy = 40; sy <= 94; sy += 1) {
      const t = (94 - sy) / 54;
      const sx = cx + s * (22 + Math.round(t * 7));
      const sr = 5.6 - t * 1.3;
      const isBracer = sy <= 58;
      const isLace = isBracer && sy % 4 === 0;
      g.ellipsoid(sx, sy, cz + 1, sr, 0.9, sr, isLace ? champagneSilk : isBracer ? emeraldDeep : emeraldCloth);
    }
  }

  // Cinched braided silver-silk waist sash & carved white-jade floral buckle (y = 50..57)
  stampEllipticBand(g, cx, cz, 50, 57, 14.2, 9.6, 3.0, champagneSilk);
  stampEllipticBand(g, cx, cz, 53, 54, 14.5, 9.8, 2.2, emeraldLight);
  g.ellipsoid(cx, 53, cz + 10, 4.2, 3.2, 1.8, whiteJade);
  g.ellipsoid(cx, 53, cz + 11, 1.8, 1.8, 1.3, silver, MAT_METAL);

  // Split leaf-petal tunic skirt panels (left, right, back & diagonal front petal overskirt) via drape() (y = 16..51)
  for (const side of [-1, 1]) {
    drape(
      g,
      18,
      34,
      (ix, iy) => {
        const u = ix / 18;
        const t = iy / 34;
        const ang = (0.14 + u * 0.76) * Math.PI;
        const petalTip = Math.round(Math.sin(u * Math.PI) * 5 * t);
        const rx = 13.5 + t * 6.5 + Math.sin(u * Math.PI * 3) * (1.0 + t * 1.6);
        const rz = 8.8 + t * 4.5 + Math.cos(u * Math.PI * 3) * (0.8 + t * 1.4);
        const px = clampIdx(cx + side * Math.sin(ang) * rx, 4, 77);
        const py = clampIdx(51 - iy - petalTip * 0.35, 6, 122);
        const pz = clampIdx(cz + Math.cos(ang) * rz, 4, 41);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 21 || (x + y) % 9 === 0 ? champagneSilk(x, y, z) : emeraldCloth(x, y, z))
    );
  }
  // Trailing champagne-silk waist sash ribbons on right hip via drape()
  drape(
    g,
    4,
    36,
    (ix, iy) => {
      const t = iy / 36;
      const px = clampIdx(cx + 12 + ix + t * 3, 4, 77);
      const py = clampIdx(51 - iy, 6, 122);
      const pz = clampIdx(cz + 8 + Math.sin(t * Math.PI) * 3, 4, 41);
      return [px, py, pz];
    },
    champagneSilk
  );
  g.box(cx - 10, 28, cz - 6, cx + 10, 50, cz + 6, emeraldDeep);

  return finalizeGarment(id, g, ctx);
}

/**
 * 9. c2_ward_upper_copperanvil_riveted_forgecoat
 * Copperanvil Thick-Oxhide Copper-Riveted Multi-Pocket Master Forgecoat on an iron anvil stand.
 */
function buildCopperanvilRivetedForgecoat(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x4f3a2c, 0x7d4530);
  const g = grid(86, 122, 50, 0.0085);
  const oakStand = paint('timber', 0x42291a);
  const castIron = paint('metal', 0x3d444f);
  const oxhide = paint('silk', priHex);
  const oxhideDeep = paint('silk', shadeColorHex(priHex, 0.68));
  const hearthLeather = paint('silk', secHex);
  const shearling = paint('fur', 0xd6cab4);
  const forgedCopper = paint('metal', 0xc97b42);
  const agedBrass = paint('metal', 0xd6a248);

  const cx = 43;
  const cz = 25;

  // Heavy cast-iron & oak armory coat stand (y = 0..118)
  stampBevelPlinth(g, cx - 18, 0, cz - 15, cx + 18, 5, cz + 15, 3, castIron, MAT_METAL);
  stampBevelPlinth(g, cx - 13, 5, cz - 11, cx + 13, 9, cz + 11, 2, oakStand);
  turnSpindle(g, cx, cz, [[9, 6], [15, 3.6], [110, 3.0], [115, 4.5], [118, 2.0]], oakStand);
  turnSpindle(g, cx, cz, [[112, 4.4], [116, 4.8]], forgedCopper, MAT_METAL);

  // Heavy fireproof oxhide forgecoat torso (y = 44..101)
  for (let y = 44; y <= 101; y += 1) {
    const u = (y - 44) / 57;
    const rx = 15.0 + u * 8.0;
    const rz = 9.5 + u * 2.5;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        if (d2 < 0.55) {
          g.set(x, y, z, oxhideDeep(x, y, z));
          continue;
        }
        g.set(x, y, z, y % 11 === 0 ? oxhideDeep(x, y, z) : oxhide(x, y, z));
      }
    }
  }

  // Shearling-lined blast collar (y = 100..112)
  for (let deg = 0; deg < 360; deg += 4) {
    if (deg > 68 && deg < 112) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 11; h += 1) {
      const px = cx + Math.round(Math.cos(rad) * (10.0 + h * 0.22));
      const pz = cz + Math.round(Math.sin(rad) * (8.2 + h * 0.18));
      g.box(px, 100 + h, pz, px + 1, 100 + h, pz + 1, h >= 8 ? shearling : hearthLeather);
    }
  }

  // Asymmetrical double-layered spark-shield leather chest apron studded with copper rivets (y = 50..97)
  for (let y = 50; y <= 97; y += 1) {
    const rightEdge = cx + 12 + Math.round(((y - 50) / 47) * 3);
    for (let x = cx - 13; x <= rightEdge; x += 1) {
      const curveZ = cz + 11 + Math.round((1 - Math.pow((x - cx) / 18, 2)) * 2.2);
      const isBorder = x === cx - 13 || x === rightEdge || y === 50 || y === 97;
      g.box(x, y, curveZ - 1, x, y, curveZ, isBorder ? oxhideDeep : hearthLeather);
    }
  }
  for (const ry of [56, 67, 78, 89, 95]) {
    for (const rx of [cx - 11, cx + 11]) {
      g.ellipsoid(rx, ry, cz + 14, 1.5, 1.5, 1.3, forgedCopper, MAT_METAL);
    }
  }

  // Articulated riveted copper-and-oxhide shoulder pauldrons & heavy rolled-cuff sleeves (y = 38..105)
  for (const s of [-1, 1]) {
    for (let plate = 0; plate < 2; plate += 1) {
      const py = 101 - plate * 6;
      const px = cx + s * (21 + plate * 3);
      g.ellipsoid(px, py, cz, 6.2, 3.6, 10.2, plate === 0 ? forgedCopper : hearthLeather, plate === 0 ? MAT_METAL : MAT_FABRIC);
      g.ellipsoid(px + s * 3, py + 2, cz + 5, 1.5, 1.5, 1.5, agedBrass, MAT_METAL);
      g.ellipsoid(px + s * 3, py + 2, cz - 5, 1.5, 1.5, 1.5, agedBrass, MAT_METAL);
    }
    for (let sy = 38; sy <= 94; sy += 1) {
      const t = (94 - sy) / 56;
      const sx = cx + s * (25 + Math.round(t * 7));
      const sr = 6.8 - t * 1.2 + (sy <= 47 ? 1.4 : 0);
      const isCuff = sy <= 47;
      const isElbow = sy >= 64 && sy <= 71;
      g.ellipsoid(
        sx,
        sy,
        cz,
        sr,
        0.9,
        sr,
        isCuff ? hearthLeather : isElbow ? castIron : oxhide,
        isElbow ? MAT_METAL : MAT_FABRIC
      );
    }
  }

  // Toolmaker's heavy waist belt, forged brass anvil buckle & 4 multi-pocket utility pouches (y = 43..54)
  stampEllipticBand(g, cx, cz, 47, 53, 16.8, 11.2, 3.2, oxhideDeep);
  g.box(cx - 5, 46, cz + 10, cx + 5, 54, cz + 14, agedBrass, MAT_METAL);
  g.box(cx - 2, 48, cz + 12, cx + 2, 52, cz + 15, castIron, MAT_METAL);
  // Twin chest & hip bellows tool pockets with copper snap-studs & protruding brass calipers
  for (const s of [-1, 1]) {
    g.box(cx + s * 8 - 3, 62, cz + 12, cx + s * 8 + 3, 73, cz + 15, oxhideDeep);
    g.set(cx + s * 8, 71, cz + 16, agedBrass(cx, 71, cz + 16), MAT_METAL);
    // Hip multi-pocket saddle pouches
    g.box(cx + s * 17 - 3, 35, cz - 5, cx + s * 17 + 3, 49, cz + 6, hearthLeather);
    g.box(cx + s * 17 - 3, 46, cz - 6, cx + s * 17 + 3, 50, cz + 7, oxhideDeep);
    g.ellipsoid(cx + s * 19, 44, cz + 1, 1.4, 1.4, 1.4, forgedCopper, MAT_METAL);
    // Protruding brass calipers & smith's punch handle in left pocket
    if (s < 0) {
      g.box(cx - 18, 50, cz - 2, cx - 16, 56, cz + 1, agedBrass, MAT_METAL);
    }
  }

  // Heavy split-hem oxhide forgecoat lower skirt panels via continuous drape() (y = 17..47)
  for (const side of [-1, 1]) {
    drape(
      g,
      18,
      29,
      (ix, iy) => {
        const u = ix / 18;
        const t = iy / 29;
        const ang = (0.1 + u * 0.82) * Math.PI;
        const rx = 16.0 + t * 5.0 + Math.sin(u * Math.PI * 2) * (0.8 + t * 1.4);
        const rz = 10.5 + t * 3.5;
        const px = clampIdx(cx + side * Math.sin(ang) * rx, 4, 81);
        const py = clampIdx(47 - iy, 6, 118);
        const pz = clampIdx(cz + Math.cos(ang) * rz, 4, 45);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 20 ? hearthLeather(x, y, z) : oxhide(x, y, z))
    );
  }
  g.box(cx - 12, 24, cz - 7, cx + 12, 47, cz + 8, oxhideDeep);

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * 4. LOWER_OUTFIT (3 Polity Breeches, Layered Astrologer Skirt & Riding Trousers)
 * ========================================================================== */

/**
 * 10. c2_ward_lower_morningstar_pleated_breeches
 * Morningstar Silk-Paned Gold-Buckled Knee-Cuffed Pleated Breeches on a twin-pillar walnut plinth.
 */
function buildMorningstarPleatedBreeches(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x353b47, 0xc29a48);
  const g = grid(70, 116, 46, 0.008);
  const walnut = paint('timber', 0x452b1b);
  const darkWalnut = paint('timber', 0x2c1a10);
  const woolVelvet = paint('silk', priHex);
  const woolDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const goldSilk = paint('silk', secHex);
  const goldSilkBright = paint('silk', shadeColorHex(secHex, 1.18));
  const royalGold = paint('metal', 0xe6b64c);
  const silver = paint('metal', 0xd6e0ec);

  const cx = 35;
  const cz = 23;

  // Polished walnut tailor lower-body display plinth & twin internal leg-columns (y = 0..108)
  stampBevelPlinth(g, 9, 0, 8, 61, 5, 38, 3, darkWalnut);
  stampBevelPlinth(g, 13, 5, 11, 57, 9, 35, 2, walnut);
  for (const lx of [24, 46]) {
    turnSpindle(g, lx, cz, [[9, 5.5], [14, 4.0], [30, 3.8], [86, 4.5]], walnut);
  }

  // High-waisted court pelvis & buttoned fall-front placket (y = 84..111)
  for (let y = 84; y <= 111; y += 1) {
    const t = (y - 84) / 27;
    const rx = 19.5 - t * 2.5;
    const rz = 11.2 - t * 1.2;
    const isWaistband = y >= 104;
    stampEllipticBand(
      g,
      cx,
      cz,
      y,
      y,
      rx,
      rz,
      5.5,
      (x, py, z) => (isWaistband ? (py === 104 || py === 111 ? goldSilkBright(x, py, z) : woolDeep(x, py, z)) : woolVelvet(x, py, z))
    );
  }
  // Crotch saddle bridge solidly connecting pelvis & both leg columns (y = 78..90)
  g.box(22, 79, cz - 7, 48, 90, cz + 7, woolDeep);

  // Fall-front court placket & royal gold waist clasp + 4 placket buttons
  relief(g, cx - 7, 88, cz + 10, 14, 15, goldSilk);
  g.box(cx - 4, 105, cz + 10, cx + 4, 110, cz + 12, royalGold, MAT_METAL);
  g.box(cx - 2, 106, cz + 11, cx + 2, 109, cz + 13, silver, MAT_METAL);
  for (const bx of [cx - 6, cx + 6]) {
    for (const by of [96, 102]) {
      g.ellipsoid(bx, by, cz + 11, 1.3, 1.3, 1.2, royalGold, MAT_METAL);
    }
  }

  // Twin paned puffed lantern thighs (y = 38..85) & buckled knee garter cuffs (y = 20..38)
  for (const s of [-1, 1]) {
    const lx = cx + s * 11;
    // Knee garter cuffs (y = 20..38)
    for (let y = 20; y <= 38; y += 1) {
      const isBand = y >= 23 && y <= 31;
      stampEllipticBand(
        g,
        lx,
        cz,
        y,
        y,
        isBand ? 6.8 : 6.2,
        isBand ? 6.8 : 6.2,
        2.8,
        isBand ? goldSilk : woolDeep
      );
    }
    // Chased twin gold-and-silver knee buckles & pleated silk rosette on outer calves
    const outerX = lx + s * 7;
    g.box(outerX - 1, 24, cz - 2, outerX + 1, 30, cz + 2, royalGold, MAT_METAL);
    g.box(outerX - 1, 26, cz - 1, outerX + 1, 28, cz + 1, silver, MAT_METAL);
    g.ellipsoid(outerX, 32, cz + 3, 1.8, 3.2, 2.8, goldSilkBright);

    // Voluminous paned lantern pleated upper thighs (y = 38..85)
    for (let y = 38; y <= 85; y += 1) {
      const u = (y - 38) / 47;
      const puff = Math.sin(Math.pow(u, 0.82) * Math.PI);
      const rx = 7.2 + puff * 5.2;
      const rz = 7.2 + puff * 4.8;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - rx - 1); x <= Math.ceil(lx + rx + 1); x += 1) {
          const nx = (x - lx) / rx;
          const nz = (z - cz) / rz;
          const d2 = nx * nx + nz * nz;
          if (d2 > 1.0 || d2 < 0.32) continue;
          const ang = Math.atan2(nz, nx);
          const paneIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 10);
          const inRecess = Math.sin(ang * 10) < -0.25;
          if (inRecess && d2 > 0.84) continue;
          const isOuterStripe = s * nx > 0.82 && Math.abs(nz) < 0.32;
          const col = isOuterStripe
            ? goldSilkBright
            : inRecess
              ? goldSilk
              : paneIdx % 2 === 0
                ? woolVelvet
                : woolDeep;
          g.set(x, y, z, col(x, y, z));
        }
      }
    }
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 11. c2_ward_lower_astral_layered_astrologer_skirt
 * Starfall Gradient Nocturne-Blue Star-Chart Gold-Edged Multi-Layered Astrologer Skirt.
 */
function buildAstralLayeredAstrologerSkirt(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x2a3356, 0xd6c087);
  const g = grid(62, 102, 50, 0.0092);
  const starMarble = paint('plaster', 0xd6dbe6);
  const darkStone = paint('ashlar', 0x293046);
  const tierTop = paint('silk', shadeColorHex(priHex, 0.78));
  const tierMid = paint('silk', priHex);
  const tierLow = paint('silk', mixHex(priHex, 0x4b4286, 0.48));
  const giltSilk = paint('silk', secHex);
  const giltBright = paint('silk', shadeColorHex(secHex, 1.2));
  const veinsilver = paint('metal', 0xb6d0ea);
  const starGold = paint('metal', 0xe8be56);

  const cx = 31;
  const cz = 25;

  // Starfall marble & obsidian floor plinth + central mannequin support core (y = 0..95)
  stampBevelPlinth(g, cx - 18, 0, cz - 14, cx + 18, 4, cz + 14, 4, darkStone);
  stampBevelPlinth(g, cx - 14, 4, cz - 11, cx + 14, 7, cz + 11, 3, starMarble);
  turnSpindle(g, cx, cz, [[7, 6.5], [16, 5.2], [80, 6.2], [92, 7.8]], darkStone);

  // High-cinched sculpted brocade corset-waist girdle (y = 80..97)
  for (let y = 80; y <= 97; y += 1) {
    const t = (y - 80) / 17;
    const rx = 11.2 - Math.sin(t * Math.PI) * 0.9;
    const rz = 8.6 - Math.sin(t * Math.PI) * 0.7;
    const isTrim = y <= 82 || y >= 95 || y === 89;
    stampEllipticBand(g, cx, cz, y, y, rx, rz, 4.2, isTrim ? giltBright : tierTop);
  }
  g.ellipsoid(cx, 89, cz + 9, 3.8, 3.4, 1.8, veinsilver, MAT_METAL);
  g.ellipsoid(cx, 89, cz + 10, 1.8, 1.8, 1.3, starGold, MAT_METAL);
  g.set(cx, 89, cz + 11, 0x84f0ff, MAT_OPTIC);

  // Three cascading gradient A-line pleated skirt tiers (solidly backed to inner petticoat so zero double-walled air pockets)
  const tiers = [
    { yTop: 81, yBot: 55, rTopX: 11.2, rBotX: 16.8, rTopZ: 8.6, rBotZ: 13.0, folds: 8, fill: tierTop },
    { yTop: 58, yBot: 33, rTopX: 15.2, rBotX: 21.0, rTopZ: 11.8, rBotZ: 16.2, folds: 10, fill: tierMid },
    { yTop: 36, yBot: 10, rTopX: 19.4, rBotX: 25.5, rTopZ: 15.0, rBotZ: 19.5, folds: 10, fill: tierLow },
  ];

  for (const tier of tiers) {
    const vSpan = tier.yTop - tier.yBot;
    for (let y = tier.yBot; y <= tier.yTop; y += 1) {
      const t = (tier.yTop - y) / vSpan;
      const baseRx = tier.rTopX + (tier.rBotX - tier.rTopX) * t;
      const baseRz = tier.rTopZ + (tier.rBotZ - tier.rTopZ) * t;
      const xBound = Math.ceil(baseRx + 2);
      const zBound = Math.ceil(baseRz + 2);
      const isGoldHem = y <= tier.yBot + 2;
      const isAccentBand = y === tier.yBot + 5;
      for (let dz = -zBound; dz <= zBound; dz += 1) {
        for (let dx = -xBound; dx <= xBound; dx += 1) {
          const ang = Math.atan2(dz / baseRz, dx / baseRx);
          const pleat = Math.sin(ang * tier.folds) * (0.45 + t * 1.15);
          const rx = baseRx + pleat;
          const rz = baseRz + pleat;
          const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d2 > 1.0) continue;
          const col = isGoldHem ? giltBright : isAccentBand ? giltSilk : tier.fill;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // Front & rear ceremonial zodiac star-chart brocade tabard panels via continuous drape() (y = 12..81)
  for (const dir of [1, -1]) {
    drape(
      g,
      12,
      68,
      (ix, iy) => {
        const u = (ix - 6) / 6;
        const t = iy / 68;
        const halfW = 4.4 + t * 3.4;
        const distZ = 8.8 + t * 12.2;
        const pointDrop = Math.round((1 - Math.abs(u)) * 2.2 * t);
        const px = clampIdx(cx + u * halfW, 4, 58);
        const py = clampIdx(81 - iy - pointDrop, 6, 99);
        const pz = clampIdx(cz + dir * distZ, 3, 46);
        return [px, py, pz];
      },
      (x, y, z) => {
        const border = Math.abs(x - cx) >= 4 + Math.round(((81 - y) / 68) * 2.5) || y <= 15;
        const meridian = Math.abs(x - cx) <= 1 && y % 6 < 2;
        return border || meridian ? giltBright(x, y, z) : tierTop(x, y, z);
      }
    );
  }

  // Embossed golden & Veinsilver constellation nodes along front zodiac tabard
  for (const [ny, nz, isGem] of [
    [70, cz + 11, false],
    [55, cz + 14, true],
    [40, cz + 16, false],
    [25, cz + 19, true],
  ]) {
    g.ellipsoid(cx, ny, nz, 1.9, 1.9, 1.4, starGold, MAT_METAL);
    if (isGem) g.set(cx, ny, nz + 1, 0x84f0ff, MAT_OPTIC);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 12. c2_ward_lower_steppe_embroidered_riding_trousers
 * Golden-Tent Cloud-Embroidered Deerskin Riding Trousers with saddle-leather knee guards.
 */
function buildSteppeRidingTrousers(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x8a6846, 0x3b7a75);
  const g = grid(72, 116, 48, 0.0082);
  const steppeCedar = paint('timber', 0x4f321f);
  const darkTimber = paint('timber', 0x2e1c11);
  const buckskin = paint('silk', priHex);
  const buckskinDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const turquoiseEmb = paint('silk', secHex);
  const turquoiseBright = paint('silk', shadeColorHex(secHex, 1.2));
  const saddlePatch = paint('silk', 0x42281a);
  const steppeBronze = paint('metal', 0xc8923e);
  const sunGold = paint('metal', 0xe8b84e);

  const cx = 36;
  const cz = 24;

  // Steppe carved timber & bronze saddle-stand plinth + twin internal leg posts (y = 0..108)
  stampBevelPlinth(g, 9, 0, 8, 63, 5, 40, 3, darkTimber);
  stampBevelPlinth(g, 13, 5, 11, 59, 9, 37, 2, steppeCedar);
  for (const lx of [24, 48]) {
    turnSpindle(g, lx, cz, [[9, 5.5], [14, 3.8], [40, 3.8], [86, 4.6]], steppeCedar);
  }

  // Braided khanate leather & turquoise-brocade waist girdle (y = 85..111)
  for (let y = 85; y <= 111; y += 1) {
    const t = (y - 85) / 26;
    const rx = 20.0 - t * 2.2;
    const rz = 11.4 - t * 1.1;
    const isSash = y >= 101 && y <= 109;
    stampEllipticBand(
      g,
      cx,
      cz,
      y,
      y,
      rx,
      rz,
      5.5,
      (x, py, z) => (isSash ? ((x + py) % 4 === 0 ? sunGold(x, py, z) : turquoiseEmb(x, py, z)) : buckskin(x, py, z)),
      MAT_FABRIC
    );
  }
  g.box(22, 79, cz - 7, 50, 90, cz + 7, buckskinDeep);

  // Embossed golden sun-wolf plaque buckle & twin side bronze suspension loops
  g.box(cx - 5, 102, cz + 10, cx + 5, 109, cz + 13, sunGold, MAT_METAL);
  g.ellipsoid(cx, 105, cz + 13, 2.2, 2.2, 1.4, steppeBronze, MAT_METAL);
  for (const s of [-1, 1]) {
    g.box(cx + s * 16 - 1, 98, cz + 4, cx + s * 16 + 1, 106, cz + 7, steppeBronze, MAT_METAL);
    // Short braided horsehair & turquoise hip tassel
    drape(
      g,
      3,
      20,
      (ix, iy) => [
        clampIdx(cx + s * (17 + ix * 0.6), 4, 67),
        clampIdx(99 - iy, 12, 110),
        clampIdx(cz + 5 + Math.sin((iy / 20) * Math.PI) * 2, 6, 42),
      ],
      turquoiseBright
    );
  }

  // Billowing steppe riding thighs (y = 42..85) with cloud-scroll embroidery, inner saddle-knee patches & ankle puttees (y = 13..42)
  for (const s of [-1, 1]) {
    const lx = cx + s * 12;

    // Crisscross bound ankle & shin puttee wraps (y = 13..42)
    for (let y = 13; y <= 42; y += 1) {
      const wrapDiag = (y + (s > 0 ? 3 : 0)) % 5 === 0;
      stampEllipticBand(
        g,
        lx,
        cz,
        y,
        y,
        5.8 + (y > 30 ? (y - 30) * 0.16 : 0),
        5.8 + (y > 30 ? (y - 30) * 0.14 : 0),
        2.6,
        wrapDiag ? turquoiseBright : buckskinDeep
      );
    }
    // Bronze ankle cinch clasp on outer shin
    g.ellipsoid(lx + s * 6, 22, cz + 2, 1.5, 2.2, 2.2, steppeBronze, MAT_METAL);
    g.ellipsoid(lx + s * 6, 34, cz + 2, 1.5, 2.2, 2.2, steppeBronze, MAT_METAL);

    // Loose cavalry riding thighs (y = 42..85)
    for (let y = 42; y <= 85; y += 1) {
      const u = (y - 42) / 43;
      const billow = Math.sin(Math.pow(u, 0.72) * Math.PI);
      const rx = 7.4 + billow * 5.8;
      const rz = 7.2 + billow * 4.6;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - rx - 1); x <= Math.ceil(lx + rx + 1); x += 1) {
          const nx = (x - lx) / rx;
          const nz = (z - cz) / rz;
          const d2 = nx * nx + nz * nz;
          if (d2 > 1.0 || d2 < 0.3) continue;

          // Diamond-quilted dark saddle-leather knee guard on inner & front-lower knee (y = 43..63)
          const onKneeGuard = y >= 43 && y <= 63 && (s * nx < -0.35 || nz > 0.55);
          // Scrolling cloud embroidery along outer thigh panel
          const cloudWave = Math.sin((y - 42) * 0.34) * 0.25;
          const onCloudPanel = s * nx > 0.62 && Math.abs(nz - cloudWave) < 0.42;

          let col = buckskin;
          if (onKneeGuard) {
            col = (x + y) % 4 === 0 ? buckskinDeep : saddlePatch;
          } else if (onCloudPanel) {
            const swirl = Math.abs(Math.sin((y - 42) * 0.45 + nz * 4)) > 0.55;
            col = swirl ? turquoiseBright : turquoiseEmb;
          }
          g.set(x, y, z, col(x, y, z));
        }
      }
    }
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * 5. FOOTWEAR_SHOES (3 Paired Boot Exhibits on Sculpted Single-Connected Plinths)
 * ========================================================================== */

/**
 * 13. c2_ward_shoe_morningstar_buckled_cavalier_boots
 * Morningstar Turned-Cuff Brass-Buckled High Cavalier Boots on a carved parquet & velvet display mat.
 */
function buildMorningstarCavalierBoots(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x452e22, 0x9e7d56);
  const g = grid(70, 86, 62, 0.0065);
  const walnut = paint('timber', 0x452b1b);
  const crimsonMat = paint('silk', 0x7b1f2a);
  const cordovan = paint('silk', priHex);
  const cordovanShine = paint('silk', shadeColorHex(priHex, 1.22));
  const buffSuede = paint('silk', secHex);
  const suedeLight = paint('silk', shadeColorHex(secHex, 1.16));
  const darkIron = paint('metal', 0x3b424d);
  const brass = paint('metal', 0xdfb048);
  const silver = paint('metal', 0xd8e2ee);

  // Carved walnut & gold-trimmed display plinth with crimson velvet runner mat uniting both boots (y = 0..10)
  stampBevelPlinth(g, 6, 0, 8, 64, 5, 55, 4, walnut);
  stampBevelPlinth(g, 10, 5, 12, 60, 9, 51, 2, crimsonMat);
  relief(g, 14, 2, 55, 42, 3, brass);

  for (const s of [-1, 1]) {
    const bx = 35 + s * 13;
    const yaw = s * 0.08;

    // Stacked dark-iron riding heel (z = 16..25, y = 9..16) & full welted sole (z = 16..48, y = 9..12)
    for (let z = 16; z <= 48; z += 1) {
      const t = (z - 16) / 32;
      const cxShift = bx + Math.round((z - 26) * yaw);
      const halfW = t < 0.3 ? 5.2 : t < 0.72 ? 5.8 : Math.max(2.0, 5.8 * (1 - (t - 0.72) * 2.1));
      const soleTop = z <= 25 ? 16 : 12;
      for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
        if (Math.abs(dx) > halfW) continue;
        g.box(cxShift + dx, 9, z, cxShift + dx, soleTop, z, z <= 25 && soleTop > 13 ? walnut : darkIron, z <= 25 && soleTop > 13 ? MAT_FABRIC : MAT_METAL);
      }
    }

    // Sleek cordovan vamp, sculpted toe box & heel counter (y = 12..25, z = 16..47)
    for (let z = 16; z <= 47; z += 1) {
      const t = (z - 16) / 31;
      const cxShift = bx + Math.round((z - 26) * yaw);
      const halfW = t < 0.72 ? 5.4 : Math.max(1.8, 5.4 * (1 - (t - 0.72) * 2.1));
      const vampTop = t < 0.42 ? 25 : Math.round(25 - (t - 0.42) * 18);
      for (let y = 12; y <= vampTop; y += 1) {
        const yRatio = (y - 12) / Math.max(1, vampTop - 12);
        const wAtY = halfW * Math.sqrt(Math.max(0.25, 1 - yRatio * yRatio * 0.45));
        for (let dx = -Math.ceil(wAtY); dx <= Math.ceil(wAtY); dx += 1) {
          if (Math.abs(dx) > wAtY) continue;
          const isToeHighlight = t > 0.62 && y >= vampTop - 2 && Math.abs(dx) <= 2;
          g.set(cxShift + dx, y, z, (isToeHighlight ? cordovanShine : cordovan)(cxShift + dx, y, z));
        }
      }
    }

    // Cavalcade instep leather strap, chased square brass buckle & rear sterling-silver star-rowel spur
    const ankleX = bx;
    g.box(ankleX - 6, 19, 24, ankleX + 6, 23, 33, buffSuede);
    g.box(ankleX + s * 6, 19, 27, ankleX + s * 7, 24, 31, brass, MAT_METAL);
    g.set(ankleX + s * 7, 21, 29, silver(ankleX, 21, 29), MAT_METAL);
    // Rear spur yoke & 5-point star rowel (z = 10..17, y = 14..18)
    g.box(bx - 5, 15, 14, bx + 5, 17, 18, silver, MAT_METAL);
    g.box(bx - 1, 15, 11, bx + 1, 17, 15, silver, MAT_METAL);
    g.ellipsoid(bx, 16, 10, 1.2, 2.8, 2.8, brass, MAT_METAL);

    // Tall contoured riding boot shaft (y = 24..63, cz = 22)
    for (let y = 24; y <= 63; y += 1) {
      const u = (y - 24) / 39;
      const calfCurve = Math.sin(u * Math.PI) * 1.1;
      const rx = 5.4 + u * 1.4 + calfCurve;
      const rz = 5.8 + u * 1.5 + calfCurve;
      const zCenter = 22 - Math.round(u * 1.5);
      stampEllipticBand(g, bx, zCenter, y, y, rx, rz, 3.0, cordovan);
      // walnut boot-tree core inside shaft
      g.ellipsoid(bx, y, zCenter, 2.8, 0.8, 3.0, walnut);
    }

    // Flared turned-over buff-suede cavalier bucket cuff (y = 58..81) with high knee-shield front peak
    for (let y = 58; y <= 81; y += 1) {
      const v = (y - 58) / 23;
      const rx = 7.4 + Math.sin(v * Math.PI * 0.85) * 1.8;
      const rz = 7.8 + Math.sin(v * Math.PI * 0.85) * 2.0;
      const zCenter = 21;
      for (let z = Math.floor(zCenter - rz - 1); z <= Math.ceil(zCenter + rz + 1); z += 1) {
        // Front knee-guard rises to y = 81 while rear scoop dips to y = 74
        const maxTop = z >= zCenter ? 81 : 74 + Math.round(((z - (zCenter - rz)) / rz) * 6);
        if (y > maxTop) continue;
        for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x += 1) {
          const nx = (x - bx) / rx;
          const nz = (z - zCenter) / rz;
          const d2 = nx * nx + nz * nz;
          if (d2 > 1.0 || (y >= 67 && d2 < 0.48)) continue;
          const isRim = y >= maxTop - 1 || y <= 60;
          g.set(x, y, z, (isRim ? suedeLight : buffSuede)(x, y, z));
        }
      }
    }
    // Upper cuff side square brass buckle
    g.box(bx + s * 8, 66, 19, bx + s * 9, 72, 24, brass, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 14. c2_ward_shoe_emeraldbough_vine_soft_boots
 * Emeraldbough Vine-Wrapped Soft-Suede Forest Boots on a mossy carved flagstone display mat.
 */
function buildEmeraldboughVineSoftBoots(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x3b543c, 0x8fa876);
  const g = grid(68, 76, 60, 0.0062);
  const forestStone = paint('ashlar', 0x5c665e);
  const mossPad = paint('tile', 0x48704a);
  const oliveSuede = paint('silk', priHex);
  const oliveDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const vineCord = paint('silk', secHex);
  const leafTrim = paint('silk', shadeColorHex(secHex, 1.18));
  const silver = paint('metal', 0xd8e4f0);
  const whiteJade = paint('glaze', 0xe6f5ec);

  // Carved woodland flagstone & moss-inlaid display plinth uniting both soft boots (y = 0..10)
  stampBevelPlinth(g, 6, 0, 8, 62, 5, 53, 4, forestStone);
  stampBevelPlinth(g, 10, 5, 11, 58, 9, 50, 3, mossPad);
  relief(g, 15, 2, 53, 38, 3, whiteJade);

  for (const s of [-1, 1]) {
    const bx = 34 + s * 12;

    // Flexible quiet deerskin moccasin sole & upturned spring-bud toe (y = 9..21, z = 15..48)
    for (let z = 15; z <= 48; z += 1) {
      const t = (z - 15) / 33;
      const toeCurl = t > 0.72 ? Math.round(Math.pow((t - 0.72) / 0.28, 1.7) * 6) : 0;
      const halfW = t < 0.68 ? 5.2 : Math.max(1.2, 5.2 * (1 - (t - 0.68) / 0.33));
      const vampH = t < 0.42 ? 13 : Math.max(3, Math.round(13 - (t - 0.42) * 16));
      for (let y = 9 + toeCurl; y <= 9 + toeCurl + vampH; y += 1) {
        const yr = (y - (9 + toeCurl)) / Math.max(1, vampH);
        const w = halfW * Math.sqrt(Math.max(0.25, 1 - yr * yr * 0.45));
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx += 1) {
          if (Math.abs(dx) > w) continue;
          const isSole = y <= 11 + toeCurl;
          const isCenterRib = Math.abs(dx) <= 1 && y >= 9 + toeCurl + vampH - 1 && t > 0.35;
          g.set(bx + dx, y, z, (isSole ? oliveDeep : isCenterRib ? leafTrim : oliveSuede)(bx + dx, y, z));
        }
      }
    }

    // Supple mid-calf forest-archer shaft (y = 21..58, cz = 22)
    for (let y = 21; y <= 58; y += 1) {
      const u = (y - 21) / 37;
      const rx = 5.0 + u * 1.4 + Math.sin(u * Math.PI) * 0.8;
      const rz = 5.4 + u * 1.4 + Math.sin(u * Math.PI) * 0.8;
      stampEllipticBand(g, bx, 22, y, y, rx, rz, 2.8, oliveSuede);
    }

    // 3D helical braided vine-cord wrap spiraling around shaft + front crisscross lacing & silver dewdrop eyelets
    for (const dir of [-1, 1]) {
      const vinePts = [];
      for (let k = 0; k <= 16; k += 1) {
        const u = k / 16;
        const ang = dir * u * Math.PI * 2.4 + (dir > 0 ? 0 : Math.PI);
        const rx = 5.6 + u * 1.3;
        const rz = 6.0 + u * 1.3;
        vinePts.push([bx + Math.cos(ang) * rx, 20 + u * 37, 22 + Math.sin(ang) * rz]);
      }
      strand(g, vinePts, vineCord, 1, MAT_FABRIC);
    }
    for (const ey of [25, 33, 41, 49]) {
      g.set(bx - 3, ey, 28, silver(bx - 3, ey, 28), MAT_METAL);
      g.set(bx + 3, ey, 28, silver(bx + 3, ey, 28), MAT_METAL);
    }

    // Asymmetric scalloped leaf-petal boot collar & white-jade leaf clasp (y = 54..72)
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const petal = Math.abs(Math.sin(rad * 2.5));
      const topY = 59 + Math.round(petal * 12);
      for (let y = 54; y <= topY; y += 1) {
        const flare = 1 + (y - 54) * 0.025;
        const px = bx + Math.round(Math.cos(rad) * 6.8 * flare);
        const pz = 22 + Math.round(Math.sin(rad) * 7.2 * flare);
        const isEdge = y >= topY - 1;
        g.box(px, y, pz, px + 1, y, pz + 1, isEdge ? leafTrim : vineCord);
      }
    }
    g.ellipsoid(bx + s * 7, 55, 23, 1.6, 2.8, 2.4, whiteJade);
    g.set(bx + s * 8, 55, 23, silver(bx + s * 8, 55, 23), MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 15. c2_ward_shoe_ironthorn_fur_cuffed_snowboots
 * Ironthorn Thick White-Fur Cuffed Iron-Crampon Heavy Snowboots on a snow-etched basalt plinth.
 */
function buildIronthornFurSnowboots(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x3b3835, 0xc2bdb2);
  const g = grid(74, 80, 64, 0.0068);
  const basalt = paint('ashlar', 0x3b424c);
  const rimeSnow = paint('plaster', 0xe6eef6);
  const greasedHide = paint('silk', priHex);
  const hideDeep = paint('silk', shadeColorHex(priHex, 0.68));
  const wolfFur = paint('fur', secHex);
  const wolfFurBright = paint('fur', shadeColorHex(secHex, 1.15));
  const cramponIron = paint('metal', 0x353c46);
  const brass = paint('metal', 0xcf9b42);
  const boneToggle = paint('plaster', 0xe4dac6);

  // Frosted basalt & snow-ridge stepping plinth uniting both heavy snowboots (y = 0..11)
  stampBevelPlinth(g, 6, 0, 8, 68, 5, 56, 4, basalt);
  stampBevelPlinth(g, 10, 5, 11, 64, 10, 53, 3, rimeSnow);

  for (const s of [-1, 1]) {
    const bx = 37 + s * 14;

    // Heavy vulcanized lugged dark-iron crampon sole & protruding iron ice-claw teeth (y = 10..16, z = 14..50)
    for (let z = 14; z <= 50; z += 1) {
      const t = (z - 14) / 36;
      const halfW = t < 0.72 ? 6.5 : Math.max(2.6, 6.5 * (1 - (t - 0.72) * 1.7));
      for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
        if (Math.abs(dx) > halfW) continue;
        g.box(bx + dx, 10, z, bx + dx, 15, z, cramponIron, MAT_METAL);
      }
      // Protruding lateral & front iron crampon cleats every 5 cells
      if (z % 5 === 0 && z >= 18 && z <= 46) {
        const w = Math.ceil(halfW);
        g.box(bx - w - 1, 10, z, bx - w, 13, z + 1, cramponIron, MAT_METAL);
        g.box(bx + w, 10, z, bx + w + 1, 13, z + 1, cramponIron, MAT_METAL);
      }
    }
    // Front double toe-claw crampon spikes (z = 50..52)
    g.box(bx - 3, 11, 50, bx - 2, 14, 52, cramponIron, MAT_METAL);
    g.box(bx + 2, 11, 50, bx + 3, 14, 52, cramponIron, MAT_METAL);

    // Triple-insulated oiled-hide boot foot & ribbed toe shell (y = 15..29, z = 15..49)
    for (let z = 15; z <= 49; z += 1) {
      const t = (z - 15) / 34;
      const halfW = t < 0.72 ? 6.2 : Math.max(2.4, 6.2 * (1 - (t - 0.72) * 1.7));
      const vampTop = t < 0.45 ? 29 : Math.round(29 - (t - 0.45) * 20);
      for (let y = 15; y <= vampTop; y += 1) {
        const yr = (y - 15) / Math.max(1, vampTop - 15);
        const w = halfW * Math.sqrt(Math.max(0.3, 1 - yr * yr * 0.4));
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx += 1) {
          if (Math.abs(dx) > w) continue;
          const isRib = t > 0.55 && z % 3 === 0;
          g.set(bx + dx, y, z, (isRib ? hideDeep : greasedHide)(bx + dx, y, z));
        }
      }
    }

    // Thick winter boot shaft with leather harness straps & brass front lace hooks (y = 28..53, cz = 23)
    for (let y = 28; y <= 53; y += 1) {
      const isStrap = y >= 34 && y <= 37 || y >= 44 && y <= 47;
      stampEllipticBand(g, bx, 23, y, y, isStrap ? 7.0 : 6.4, isStrap ? 7.4 : 6.8, 3.4, isStrap ? hideDeep : greasedHide);
    }
    for (const hy of [31, 36, 41, 46]) {
      g.box(bx - 3, hy, 30, bx + 3, hy + 1, 31, brass, MAT_METAL);
    }
    g.box(bx + s * 7, 34, 21, bx + s * 8, 38, 25, brass, MAT_METAL);

    // Voluminous rolled white-and-silver timber-wolf fur cuff (y = 49..75) + hanging bone snow-toggles
    for (let y = 49; y <= 75; y += 1) {
      const v = (y - 49) / 26;
      const tuft = Math.sin(v * Math.PI);
      const rx = 7.8 + tuft * 2.4;
      const rz = 8.2 + tuft * 2.4;
      for (let z = Math.floor(23 - rz - 1); z <= Math.ceil(23 + rz + 1); z += 1) {
        for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x += 1) {
          const nx = (x - bx) / rx;
          const nz = (z - 23) / rz;
          const d2 = nx * nx + nz * nz;
          const furJag = Math.sin(Math.atan2(nz, nx) * 14 + y * 0.5) * 0.08;
          if (d2 > 0.96 + furJag || (y >= 64 && d2 < 0.42)) continue;
          g.set(x, y, z, (v > 0.45 ? wolfFurBright : wolfFur)(x, y, z));
        }
      }
    }
    // Outer dangling leather tie & twin carved bone fang toggles
    for (const tz of [20, 26]) {
      strand(
        g,
        [
          [bx + s * 9, 55, tz],
          [bx + s * 10, 46, tz],
        ],
        hideDeep,
        0,
        MAT_FABRIC
      );
      g.box(bx + s * 10, 42, tz, bx + s * 10, 46, tz + 1, boneToggle);
    }
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * 6. CLOAK_BACKPIECE (2 Polity Heraldic Half-Cape & Astral Nebula Mantle)
 * ========================================================================== */

/**
 * 16. c2_ward_cloak_morningstar_heraldic_halfcape
 * Morningstar Golden-Lion Heraldic Single-Shoulder Brass-Chained Cavalier Half-Cape.
 */
function buildMorningstarHeraldicHalfcape(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x7d2929, 0xd1a447);
  const g = grid(80, 136, 46, 0.009);
  const walnut = paint('timber', 0x452b1b);
  const tunicForm = paint('plaster', 0xd6cbb8);
  const crimsonVelvet = paint('silk', priHex);
  const crimsonDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const lionGoldSilk = paint('silk', secHex);
  const lionGoldBright = paint('silk', shadeColorHex(secHex, 1.2));
  const leatherBaldric = paint('silk', 0x3b2417);
  const royalGold = paint('metal', 0xeab94c);
  const agedBrass = paint('metal', 0xc9963e);

  const cx = 40;
  const cz = 24;

  // Walnut & brass cavalier atelier cloak stand with upholstered half-torso form (y = 0..132)
  stampTripodStand(g, cx, cz, 15, 131, 108, 20, walnut, agedBrass);
  for (let y = 78; y <= 109; y += 1) {
    const u = (y - 78) / 31;
    g.ellipsoid(cx, y, cz, 12 + u * 6, 0.9, 7.5 + u * 1.5, tunicForm);
  }

  // Diagonal right-chest leather-and-gold baldric stabilizer strap leaving right sword-arm free (x = 40..60)
  strand(
    g,
    [
      [cx - 16, 111, cz + 4],
      [cx, 101, cz + 9],
      [cx + 15, 89, cz + 8],
      [cx + 17, 89, cz - 5],
      [cx - 12, 109, cz - 7],
    ],
    leatherBaldric,
    2.2,
    MAT_FABRIC
  );
  // Right-chest golden clasp medallion anchoring chains
  g.ellipsoid(cx + 12, 103, cz + 8, 3.0, 3.0, 1.8, royalGold, MAT_METAL);

  // Sweeping asymmetrical left-shoulder cavalier half-cape via continuous pleated drape() (y = 16..111)
  // Drapes generously over left arm (x = 9..36) and diagonally across back (x = 9..58)
  drape(
    g,
    54,
    92,
    (ix, iy) => {
      const u = ix / 54;
      const t = iy / 92;
      // Angle sweeps from front-left shoulder (ang = 0.22*PI) around left flank to right-back (ang = 1.32*PI)
      const ang = (0.2 + u * 1.14) * Math.PI;
      // Diagonal cavalier hem: longest on left-back (u ~ 0.48 -> y = 16), sweeping higher toward right-back (u = 1 -> y = 44)
      const hemY = 16 + Math.round(Math.pow(Math.max(0, u - 0.42), 1.5) * 52 + (u < 0.2 ? (0.2 - u) * 70 : 0));
      const yTop = 111 - Math.round(u * 4);
      const py = clampIdx(yTop - t * (yTop - hemY), 6, 130);
      const pleat = Math.sin(u * Math.PI * 7) * (0.7 + t * 2.4);
      const rx = 18.5 + t * 11.5 + pleat;
      const rz = 9.5 + t * 7.5 + pleat * 0.8;
      const px = clampIdx(cx - 2 - Math.sin(ang) * rx * 0.92 + Math.cos(ang) * 4, 4, 75);
      const pz = clampIdx(cz + Math.cos(ang) * rz, 4, 41);
      return [px, py, pz];
    },
    (x, y, z) => {
      const isGoldBorder = y <= 21 || x <= 12 || (y - x * 0.7) < 8;
      return isGoldBorder ? lionGoldBright(x, y, z) : crimsonVelvet(x, y, z);
    }
  );
  // Inner gold-damask cape lining bridge connecting drape cleanly into torso & stand
  g.box(cx - 16, 42, cz - 9, cx + 4, 108, cz - 3, lionGoldSilk);

  // Embossed Morningstar Golden-Lion crest relief on the back of the half-cape (-Z face, y = 58..84, x = 24..42)
  const crestX = 33;
  const crestY = 72;
  for (let dy = -11; dy <= 11; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const shield = Math.abs(dx) / 8 + Math.max(0, -dy) / 14 <= 1.05 && Math.abs(dy) <= 11;
      if (!shield) continue;
      const onRim = Math.abs(dx) >= 7 || Math.abs(dy) >= 10 || Math.abs(dx) + Math.max(0, -dy) >= 13;
      const lionMotif =
        (Math.abs(dx) <= 2 && dy >= -5 && dy <= 6) ||
        (dy >= 3 && dy <= 7 && Math.abs(dx) <= 4) ||
        (dy === 0 && dx >= -5 && dx <= 4);
      if (!onRim && !lionMotif) continue;
      for (let z = 4; z <= cz; z += 1) {
        if (g.isSolid(crestX + dx, crestY + dy, z)) {
          g.set(
            crestX + dx,
            crestY + dy,
            Math.max(3, z - 1),
            lionMotif ? royalGold(crestX + dx, crestY + dy, z - 1) : lionGoldBright(crestX + dx, crestY + dy, z - 1),
            lionMotif ? MAT_METAL : MAT_FABRIC
          );
          break;
        }
      }
    }
  }

  // Sculpted left-shoulder cavalier cowl guard (y = 109..123) & 3D golden-lion pauldron medallion
  for (let deg = 45; deg <= 255; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 12; h += 1) {
      const px = cx - 4 + Math.round(Math.cos(rad) * (13 + h * 0.2));
      const pz = cz + Math.round(Math.sin(rad) * (9 + h * 0.15));
      g.box(px, 109 + h, pz, px + 1, 109 + h, pz + 1, h >= 10 ? lionGoldBright : crimsonDeep);
    }
  }
  g.ellipsoid(cx - 14, 109, cz + 7, 5.2, 4.8, 3.0, royalGold, MAT_METAL);
  g.ellipsoid(cx - 14, 110, cz + 9, 2.8, 3.0, 1.8, agedBrass, MAT_METAL);

  // Twin draped forged-brass ceremonial chains linking left lion pauldron across chest to right clasp
  strand(
    g,
    [
      [cx - 11, 108, cz + 9],
      [cx - 2, 101, cz + 11],
      [cx + 5, 100, cz + 10],
      [cx + 12, 103, cz + 9],
    ],
    royalGold,
    1,
    MAT_METAL
  );
  strand(
    g,
    [
      [cx - 12, 105, cz + 9],
      [cx - 1, 95, cz + 11],
      [cx + 12, 101, cz + 9],
    ],
    agedBrass,
    0,
    MAT_METAL
  );

  return finalizeGarment(id, g, ctx);
}

/**
 * 17. c2_ward_cloak_astral_nebula_mantle
 * Starfall High-Astrolabe-Collar Deep-Violet Gradient Nebula Swallowtail Great-Mantle.
 */
function buildAstralNebulaMantle(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x1f2747, 0xd9b863);
  const g = grid(82, 134, 48, 0.0098);
  const darkWalnut = paint('timber', 0x2f1e16);
  const nebulaTop = paint('silk', priHex);
  const nebulaMid = paint('silk', mixHex(priHex, 0x3f2a6d, 0.52));
  const nebulaViolet = paint('silk', mixHex(priHex, 0x6b3596, 0.72));
  const nebulaGlow = paint('silk', mixHex(priHex, 0x9b5de5, 0.75));
  const starGoldSilk = paint('silk', secHex);
  const starGoldBright = paint('silk', shadeColorHex(secHex, 1.2));
  const veinsilver = paint('metal', 0xb8d2ec);
  const brightGold = paint('metal', 0xebbe56);

  const cx = 41;
  const cz = 25;

  // Tall Starfall dark-walnut & Veinsilver astrolabe cloak stand (y = 0..130)
  stampBevelPlinth(g, cx - 17, 0, cz - 14, cx + 17, 4, cz + 14, 4, darkWalnut);
  stampBevelPlinth(g, cx - 12, 4, cz - 10, cx + 12, 8, cz + 10, 3, veinsilver, MAT_METAL);
  turnSpindle(g, cx, cz, [[8, 5.5], [14, 3.2], [118, 2.8], [125, 4.2], [130, 1.8]], darkWalnut);
  turnSpindle(g, cx, cz, [[122, 4.0], [127, 4.4]], veinsilver, MAT_METAL);
  for (let dx = -19; dx <= 19; dx += 1) {
    const drop = Math.round((dx * dx) / 85);
    g.ellipsoid(cx + dx, 105 - drop, cz, 2.4, 2.5, 3.0, nebulaTop);
  }

  // Twin sweeping full-length swallowtail nebula mantle wings via continuous drape() (y = 10..105)
  for (const side of [-1, 1]) {
    drape(
      g,
      32,
      92,
      (ix, iy) => {
        const u = ix / 32;
        const t = iy / 92;
        const innerGap = t > 0.62 ? (t - 0.62) * 16 : 0;
        const outerSpan = 18 + t * 15;
        const xDist = innerGap + u * (outerSpan - innerGap);
        const tailDrop = Math.sin(u * Math.PI) * 4.5 * t;
        const pleat = Math.sin(u * Math.PI * 4) * (0.6 + t * 2.0);
        const wrapFront = u > 0.78 ? (u - 0.78) * 30 : 0;
        const px = clampIdx(cx + side * xDist, 4, 77);
        const py = clampIdx(105 - iy * 0.99 - tailDrop, 8, 129);
        const pz = clampIdx(cz - 4 - t * 11 + pleat + wrapFront, 4, 43);
        return [px, py, pz];
      },
      (x, y, z) => {
        const isHemOrEdge = y <= 14 || Math.abs(x - cx) >= 31 || (y < 40 && Math.abs(x - cx) <= 6);
        if (isHemOrEdge) return starGoldBright(x, y, z);
        if (y % 16 === 0 && Math.abs(x - cx) % 9 <= 1) return starGoldSilk(x, y, z);
        if (y > 76) return nebulaTop(x, y, z);
        if (y > 50) return nebulaMid(x, y, z);
        if (y > 26) return nebulaViolet(x, y, z);
        return nebulaGlow(x, y, z);
      }
    );
  }

  // Upper shoulder capelet mantle & inner nebula lining uniting wings & central stand (y = 48..106)
  g.box(cx - 9, 50, cz - 7, cx + 9, 104, cz - 1, nebulaMid);
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 17, 102, cz + 1, 6.8, 4.0, 8.0, nebulaTop);
    g.ellipsoid(cx + s * 20, 100, cz + 1, 4.8, 2.2, 6.8, starGoldSilk);
  }

  // Soaring openwork astrolabe standing collar halo (y = 105..127) with Veinsilver meridian ribs
  for (let deg = -30; deg <= 210; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const archH = 13 + Math.round(Math.sin(((deg + 30) / 240) * Math.PI) * 9);
    for (let h = 0; h <= archH; h += 1) {
      const flare = 1 + h * 0.03;
      const px = cx + Math.round(Math.cos(rad) * 11.0 * flare);
      const pz = cz - Math.round(Math.sin(rad) * 8.0 * flare);
      const isRib = h >= archH - 1 || deg % 28 === 0 || h === 6;
      const isWindow = h > 7 && h < archH - 2 && deg % 28 > 8 && deg % 28 < 20;
      if (isWindow) continue;
      g.box(
        px,
        105 + h,
        pz,
        px + 1,
        105 + h,
        pz + 1,
        isRib ? (h >= archH - 1 ? veinsilver : starGoldBright) : nebulaViolet,
        isRib && h >= archH - 1 ? MAT_METAL : MAT_FABRIC
      );
    }
  }

  // Twin Veinsilver crescent-moon throat clasps, star-sapphire chest jewel & draped astral chains
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 13, 104, cz + 4],
        [cx + s * 8, 97, cz + 8],
      ],
      nebulaTop,
      2.0,
      MAT_FABRIC
    );
    g.ellipsoid(cx + s * 8, 97, cz + 9, 2.6, 2.8, 1.8, veinsilver, MAT_METAL);
  }
  strand(
    g,
    [
      [cx - 8, 97, cz + 9],
      [cx, 91, cz + 10],
      [cx + 8, 97, cz + 9],
    ],
    brightGold,
    1,
    MAT_METAL
  );
  g.ellipsoid(cx, 90, cz + 10, 2.8, 3.4, 1.8, brightGold, MAT_METAL);
  g.ellipsoid(cx, 90, cz + 11, 1.5, 2.0, 1.4, 0x72eeff, MAT_OPTIC);

  // Embossed Veinsilver & gold star-track meridian spine & astrolabe compass on mantle back (-Z face)
  for (let y = 44; y <= 98; y += 3) {
    for (let z = 4; z <= cz; z += 1) {
      if (g.isSolid(cx, y, z)) {
        const isNode = y % 12 === 8;
        g.box(
          cx - (isNode ? 2 : 0),
          y,
          Math.max(3, z - 1),
          cx + (isNode ? 2 : 0),
          y + (isNode ? 1 : 0),
          Math.max(3, z - 1),
          isNode ? veinsilver : brightGold,
          MAT_METAL
        );
        if (isNode) g.set(cx, y, Math.max(2, z - 2), 0x84f2ff, MAT_OPTIC);
        break;
      }
    }
  }
  for (let deg = 0; deg < 360; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    const ex = cx + Math.round(Math.cos(rad) * 12);
    const ey = 70 + Math.round(Math.sin(rad) * 12);
    for (let z = 4; z <= cz; z += 1) {
      if (g.isSolid(ex, ey, z)) {
        g.set(ex, ey, Math.max(3, z - 1), starGoldBright(ex, ey, z - 1));
        break;
      }
    }
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * PART 1 V3 REGISTRY & IDEMPOTENT UPGRADE ENTRYPOINT (17 GARMENTS)
 * ========================================================================== */

export const WARDROBE_PART1_SPECS = Object.freeze({
  c2_ward_hat_morningstar_plumed_beret: {
    build: buildMorningstarPlumedBeret,
    vs: 0.006,
    span: [41, 75, 42],
  },
  c2_ward_hat_astral_starlight_circlet: {
    build: buildAstralStarlightCirclet,
    vs: 0.0055,
    span: [37, 76, 33],
  },
  c2_ward_hat_greyharbor_admiral_tricorn: {
    build: buildGreyharborAdmiralTricorn,
    vs: 0.0062,
    span: [57, 57, 50],
  },
  c2_ward_face_clockwork_brass_monocle: {
    build: buildClockworkBrassMonocle,
    vs: 0.005,
    span: [45, 66, 33],
  },
  c2_ward_face_emerald_moonveil_halfmask: {
    build: buildEmeraldMoonveilHalfmask,
    vs: 0.005,
    span: [41, 67, 34],
  },
  c2_ward_face_ironthorn_windproof_goggles: {
    build: buildIronthornWindproofGoggles,
    vs: 0.0052,
    span: [49, 60, 38],
  },
  c2_ward_upper_morningstar_brocade_doublet: {
    build: buildMorningstarBrocadeDoublet,
    vs: 0.008,
    span: [73, 121, 28],
  },
  c2_ward_upper_emeraldbough_leafvein_tunic: {
    build: buildEmeraldboughLeafveinTunic,
    vs: 0.008,
    span: [67, 125, 26],
  },
  c2_ward_upper_copperanvil_riveted_forgecoat: {
    build: buildCopperanvilRivetedForgecoat,
    vs: 0.0085,
    span: [79, 119, 32],
  },
  c2_ward_lower_morningstar_pleated_breeches: {
    build: buildMorningstarPleatedBreeches,
    vs: 0.008,
    span: [53, 112, 31],
  },
  c2_ward_lower_astral_layered_astrologer_skirt: {
    build: buildAstralLayeredAstrologerSkirt,
    vs: 0.0092,
    span: [53, 98, 43],
  },
  c2_ward_lower_steppe_embroidered_riding_trousers: {
    build: buildSteppeRidingTrousers,
    vs: 0.0082,
    span: [55, 112, 33],
  },
  c2_ward_shoe_morningstar_buckled_cavalier_boots: {
    build: buildMorningstarCavalierBoots,
    vs: 0.0065,
    span: [59, 82, 48],
  },
  c2_ward_shoe_emeraldbough_vine_soft_boots: {
    build: buildEmeraldboughVineSoftBoots,
    vs: 0.0062,
    span: [57, 72, 46],
  },
  c2_ward_shoe_ironthorn_fur_cuffed_snowboots: {
    build: buildIronthornFurSnowboots,
    vs: 0.0068,
    span: [63, 76, 49],
  },
  c2_ward_cloak_morningstar_heraldic_halfcape: {
    build: buildMorningstarHeraldicHalfcape,
    vs: 0.009,
    span: [55, 133, 34],
  },
  c2_ward_cloak_astral_nebula_mantle: {
    build: buildAstralNebulaMantle,
    vs: 0.0098,
    span: [67, 131, 33],
  },
});

export function upgradeWardrobePart1Entry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const cfg = WARDROBE_PART1_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
