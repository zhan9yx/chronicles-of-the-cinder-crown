/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 13 Carbon-06 (Part 1 of 2):
 * 18 V3 Mastercraft Multi-Ancestry Civilian & Cultural Wardrobe Exhibits for
 * `pack_c11_17race_civilian_wardrobe_b`:
 *   - 4 Deep-Cavern Nightkin Spidersilk Mantle, Nightfungus Tunic, Gloamcrystal Shadehat & Split Skirt
 *   - 4 Deepforge Artisan Riveted Fireapron, Obsidian Workcoat, Respirator Dustwrap & Smelter Ironboots
 *   - 4 Dragonkin Clan Scaleweave Robe, Tail-Slit Kilt, Brass-Crest Mantle & Flamegold Obi Sash
 *   - 4 Hornkin Horn-Notched Headscarf, Roseweave Festshawl, Star-Bias Waycoat & Bellchime Pleatskirt
 *   - 2 Sandsea Catkin Ear-Slotted Hoodcape & Tailport Sandgauze Bloomers
 *
 * Preserves polymorphic `IsekaiRelicAndGuildArtifactBase` contract, `garmentMeta` anatomical
 * cutouts (`cutoutAnatomyFeature`), `hybridRenderHints` (`route_c_v2`), dual-channel dynamic
 * dyeing (`primaryDyeHex` / `secondaryDyeHex`), and `{ contractBudget: true }` V2 `budgetVariant`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { parseDyeHex } from './wardrobe17RaceBMesher.js';

const MAT_CLOTH = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_gem';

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
  const rawPri = ctx?.primaryDyeHex ?? ctx?.primaryDyeId ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.secondaryDyeId ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defPri),
    secHex: parseDyeHex(rawSec, defSec),
  };
}

function turnSpindle(g, cx, cz, profile, color, mat = MAT_CLOTH) {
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

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_CLOTH) {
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
      MAT_CLOTH
    );
  }
  turnSpindle(g, cx, cz, [[0, 5.5], [4, 5], [10, 4], [16, 3], [topY - 6, 2.4], [topY - 2, 3.8], [topY, 1.8]], woodFn);
  turnSpindle(g, cx, cz, [[14, 3.6], [16, 3.6]], metalFn, MAT_METAL);
  turnSpindle(g, cx, cz, [[topY - 5, 3.2], [topY - 1, 4.0], [topY + 1, 1.6]], metalFn, MAT_METAL);
  if (shoulderHalfW > 0) {
    for (let dx = -shoulderHalfW; dx <= shoulderHalfW; dx += 1) {
      const drop = Math.round((dx * dx) / Math.max(40, shoulderHalfW * 4.5));
      g.ellipsoid(cx + dx, shoulderY - drop, cz, 2.2, 2.4, 2.8, woodFn, MAT_CLOTH);
    }
  }
}

function stampEllipticBand(g, cx, cz, y0, y1, rx, rz, wallThick, colorFn, mat = MAT_CLOTH) {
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
 * GROUP A: DEEP-CAVERN NIGHTKIN ATTIRE (ITEMS 1 - 4)
 * ========================================================================== */

/**
 * 1. c11_wdb_drow_spidersilk_mantle
 * Cavern Nightkin Veinsilver-Web Spidersilk Mantle with pointed-ear collar clearance notches.
 */
function buildNightkinSpidersilkMantle(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x26293e, 0x673a78);
  const g = grid(78, 132, 46, 0.0086);
  const darkWood = paint('timber', 0x241c2c);
  const spiderSilk = paint('silk', priHex);
  const spiderDeep = paint('silk', shadeColorHex(priHex, 0.68));
  const plumTrim = paint('silk', secHex);
  const plumBright = paint('silk', shadeColorHex(secHex, 1.22));
  const veinsilver = paint('metal', 0xcad8ea);
  const darkSilver = paint('metal', 0x7c8ca2);

  const cx = 39;
  const cz = 24;

  // Dark cavern timber & Veinsilver tripod stand (y = 0..128)
  stampTripodStand(g, cx, cz, 15, 127, 104, 19, darkWood, veinsilver);

  // Sweeping spidersilk mantle with diagonal gossamer web striations via continuous drape() (y = 14..106)
  for (const side of [-1, 1]) {
    drape(
      g,
      32,
      90,
      (ix, iy) => {
        const u = ix / 32;
        const t = iy / 90;
        const asymDrop = side < 0 ? Math.sin(u * Math.PI) * 5 * t : Math.sin(u * Math.PI) * 2 * t;
        const spanW = 18 + t * 14;
        const xDist = u * spanW;
        const pleat = Math.sin(u * Math.PI * 4) * (0.6 + t * 2.1);
        const wrapFront = u > 0.72 ? (u - 0.72) * 34 : 0;
        const px = clampIdx(cx + side * xDist, 4, 73);
        const py = clampIdx(106 - iy * 0.98 - asymDrop, 8, 126);
        const pz = clampIdx(cz - 4 - t * 10 + pleat + wrapFront, 4, 41);
        return [px, py, pz];
      },
      (x, y, z) => {
        const isScallopHem = y <= 17 + (Math.abs(x - cx) % 4);
        const webRib = Math.abs((x - cx) * 2 - (106 - y)) % 19 <= 1 || (y % 20 === 0 && y > 24);
        if (isScallopHem) return plumBright(x, y, z);
        if (webRib) return plumTrim(x, y, z);
        return (x + z) % 7 === 0 ? spiderDeep(x, y, z) : spiderSilk(x, y, z);
      }
    );
  }
  // Inner plum-satin mantle core & upper chest bust connecting rear wings, front stole & brooch cleanly to stand
  g.box(cx - 10, 48, cz - 7, cx + 10, 105, cz - 1, spiderDeep);
  g.box(cx - 14, 86, cz - 6, cx + 14, 106, cz + 10, spiderDeep);

  // Diagonal spidersilk shoulder stole across upper chest (y = 92..108, z = 25..33)
  drape(
    g,
    28,
    16,
    (ix, iy) => {
      const u = (ix - 14) / 14;
      const t = iy / 16;
      const px = clampIdx(cx + u * 16, 8, 69);
      const py = clampIdx(107 - iy - u * 4, 80, 120);
      const pz = clampIdx(cz + 6 + Math.cos(u * 1.1) * 4 + t * 1.2, 18, 40);
      return [px, py, pz];
    },
    (x, y, z) => (y % 5 === 0 ? plumBright(x, y, z) : plumTrim(x, y, z))
  );

  // High flared cavern collar (y = 105..121) with explicit lateral pointed-ear clearance notches (deg near 0 & 180!)
  for (let deg = -20; deg <= 200; deg += 4) {
    // Lateral pointed-ear clearance arcs at left (162..196) and right (-16..18) stay low!
    const inEarNotch = deg <= 18 || deg >= 162;
    const maxH = inEarNotch ? 4 : 15;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= maxH; h += 1) {
      const flare = 1 + h * 0.028;
      const px = cx + Math.round(Math.cos(rad) * 11.2 * flare);
      const pz = cz - Math.round(Math.sin(rad) * 8.2 * flare);
      const isEdge = h >= maxH - 1;
      g.box(
        px,
        105 + h,
        pz,
        px + 1,
        105 + h,
        pz + 1,
        isEdge ? veinsilver : plumTrim,
        isEdge ? MAT_METAL : MAT_CLOTH
      );
    }
  }

  // Veinsilver arachnid-star brooch & glowing gloam-amethyst cabochon on clavicle + silver web chains
  g.ellipsoid(cx - 4, 100, cz + 11, 3.4, 3.4, 1.8, veinsilver, MAT_METAL);
  g.ellipsoid(cx - 4, 100, cz + 12, 1.6, 2.0, 1.3, 0xb57cff, MAT_GLOW);
  for (const dy of [-2, 2]) {
    strand(
      g,
      [
        [cx - 8, 100 + dy, cz + 10],
        [cx - 4, 100, cz + 11],
        [cx + 9, 97 + dy, cz + 9],
      ],
      darkSilver,
      0,
      MAT_METAL
    );
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 2. c11_wdb_drow_nightcap_tunic
 * Nightkin Gloam-Amethyst Buttoned Dark-Violet Standing-Collar Tunic.
 */
function buildNightkinNightcapTunic(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x2f3868, 0xb6c2d4);
  const g = grid(80, 124, 44, 0.008);
  const cavernWood = paint('timber', 0x2a2033);
  const indigoWeave = paint('silk', priHex);
  const indigoDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const sporePiping = paint('silk', secHex);
  const sporeBright = paint('silk', shadeColorHex(secHex, 1.18));
  const veinsilver = paint('metal', 0xcdd9ea);
  const amethyst = paint('glaze', 0x9b5de5);

  const cx = 40;
  const cz = 22;

  // Cavern timber & Veinsilver tailor stand (y = 0..120)
  stampTripodStand(g, cx, cz, 15, 119, 98, 19, cavernWood, veinsilver);

  // Fitted cavern stalker bodice with night-fungus gill pleats & silver piping (y = 48..102)
  for (let y = 48; y <= 102; y += 1) {
    const u = (y - 48) / 54;
    const rx = 12.6 + u * 8.0 + Math.sin(u * Math.PI) * 1.2;
    const rz = 7.8 + u * 2.2 + Math.sin(u * Math.PI) * 1.0;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        if (d2 < 0.54) {
          g.set(x, y, z, indigoDeep(x, y, z));
          continue;
        }
        const onPlacket = z > cz + rz * 0.55 && Math.abs(x - cx) <= 3;
        const gillRib = z > cz + rz * 0.45 && Math.abs(x - cx) <= 10 && (Math.abs(x - cx) + y) % 7 === 0;
        const col = onPlacket ? (Math.abs(x - cx) === 3 ? sporeBright : indigoDeep) : gillRib ? sporePiping : indigoWeave;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // Flared night-fungus standing collar with open front throat & lateral long-ear dips (y = 101..114)
  for (let deg = -18; deg <= 198; deg += 4) {
    const earDip = deg <= 15 || deg >= 165 ? 5 : 12;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= earDip; h += 1) {
      const flare = 1 + h * 0.03;
      const px = cx + Math.round(Math.cos(rad) * 8.6 * flare);
      const pz = cz - Math.round(Math.sin(rad) * 7.0 * flare);
      const isGill = deg % 16 === 0 || h >= earDip - 1;
      g.box(px, 101 + h, pz, px + 1, 101 + h, pz + 1, isGill ? sporeBright : indigoWeave);
    }
  }

  // Four faceted gloam-amethyst clasp buttons set in Veinsilver bezels down center placket
  for (const by of [58, 70, 82, 94]) {
    g.ellipsoid(cx, by, cz + 10, 2.0, 2.0, 1.3, veinsilver, MAT_METAL);
    g.set(cx, by, cz + 11, 0xc792ff, MAT_GLOW);
  }

  // Sculpted spore-cap shoulder guards & slim rock-climbing bracer sleeves (y = 40..104)
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 20, 100, cz, 5.2, 3.4, 8.6, sporePiping);
    g.ellipsoid(cx + s * 20, 98, cz, 5.6, 2.2, 9.0, indigoDeep);
    for (let sy = 40; sy <= 94; sy += 1) {
      const t = (94 - sy) / 54;
      const sx = cx + s * (21 + Math.round(t * 7));
      const sr = 5.4 - t * 1.3;
      const isCuff = sy <= 52;
      g.ellipsoid(sx, sy, cz, sr, 0.9, sr, isCuff && sy % 3 === 0 ? sporeBright : isCuff ? indigoDeep : indigoWeave);
    }
  }

  // Cinched Veinsilver-clasped waist sash (y = 45..51) & split riding tunic tails via drape() (y = 18..46)
  stampEllipticBand(g, cx, cz, 45, 51, 13.8, 9.2, 3.0, sporePiping);
  g.box(cx - 4, 45, cz + 8, cx + 4, 51, cz + 11, veinsilver, MAT_METAL);
  g.ellipsoid(cx, 48, cz + 11, 1.8, 1.8, 1.3, amethyst);
  g.set(cx, 48, cz + 12, 0xc792ff, MAT_GLOW);

  for (const side of [-1, 1]) {
    drape(
      g,
      16,
      28,
      (ix, iy) => {
        const u = ix / 16;
        const t = iy / 28;
        const ang = (0.14 + u * 0.76) * Math.PI;
        const rx = 13.2 + t * 5.8 + Math.sin(u * Math.PI * 3) * (0.8 + t * 1.4);
        const rz = 8.6 + t * 4.0;
        const px = clampIdx(cx + side * Math.sin(ang) * rx, 4, 75);
        const py = clampIdx(46 - iy, 6, 118);
        const pz = clampIdx(cz + Math.cos(ang) * rz, 4, 39);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 21 ? sporeBright(x, y, z) : indigoWeave(x, y, z))
    );
  }
  g.box(cx - 9, 26, cz - 6, cx + 9, 46, cz + 6, indigoDeep);

  return finalizeGarment(id, g, ctx);
}

/**
 * 3. c11_wdb_drow_gloamcrystal_shadehat
 * Nightkin Wide-Brimmed Shadehat with lateral long-ear slots, gloam-crystal brow cluster & shade veil (`Y >= 62`).
 */
function buildNightkinGloamcrystalShadehat(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x282636, 0x8e79b8);
  const g = grid(68, 76, 64, 0.0056);
  const basalt = paint('ashlar', 0x262834);
  const velvetBust = paint('plaster', 0xcfc8d8);
  const shadeFelt = paint('silk', priHex);
  const feltDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const gloamSilk = paint('silk', secHex);
  const gloamBright = paint('silk', shadeColorHex(secHex, 1.2));
  const veinsilver = paint('metal', 0xcdd9ea);

  const cx = 34;
  const cz = 32;

  // Tall basalt & Veinsilver millinery bust pedestal raising total height >= 72 cells (y = 0..42)
  stampBevelPlinth(g, cx - 18, 0, cz - 17, cx + 18, 4, cz + 17, 4, basalt);
  stampBevelPlinth(g, cx - 13, 4, cz - 13, cx + 13, 7, cz + 13, 3, veinsilver, MAT_METAL);
  turnSpindle(g, cx, cz, [[7, 8], [13, 4.2], [26, 3.8], [33, 8.8], [41, 11.2]], velvetBust);
  turnSpindle(g, cx, cz, [[19, 4.6], [21, 4.6]], veinsilver, MAT_METAL);

  // Wide sun-shielding soft-felt drooping brim (y = 37..44, radius = 25) with explicit lateral long-ear slots!
  for (let z = cz - 24; z <= cz + 24; z += 1) {
    for (let x = cx - 26; x <= cx + 26; x += 1) {
      const nx = (x - cx) / 26;
      const nz = (z - cz) / 24;
      const r = Math.hypot(nx, nz);
      if (r > 1.0 || r < 0.42) continue;
      // Twin diagonal long-ear ventilation & clearance slots on left & right brims
      const inLeftEarSlot = x <= cx - 13 && x >= cx - 23 && Math.abs(z - (cz + 1)) <= 3;
      const inRightEarSlot = x >= cx + 13 && x <= cx + 23 && Math.abs(z - (cz + 1)) <= 3;
      if (inLeftEarSlot || inRightEarSlot) continue;
      const nearSlot =
        (x <= cx - 12 && x >= cx - 24 && Math.abs(z - (cz + 1)) === 4) ||
        (x >= cx + 12 && x <= cx + 24 && Math.abs(z - (cz + 1)) === 4);
      const droop = Math.round(Math.pow((r - 0.42) / 0.58, 1.5) * 4.5);
      const by = 43 - droop;
      const isRim = r > 0.92 || nearSlot;
      g.box(x, by, z, x, by + 1, z, isRim ? gloamBright : shadeFelt);
    }
  }

  // Tapered twilight traveler crown & lavender silk hatband (y = 43..73)
  for (let y = 43; y <= 73; y += 1) {
    const t = (y - 43) / 30;
    const tiltZ = cz - Math.round(Math.pow(t, 1.6) * 6);
    const rx = Math.max(2.0, 12.2 * (1 - Math.pow(t, 1.15) * 0.82));
    const rz = Math.max(2.0, 12.8 * (1 - Math.pow(t, 1.15) * 0.82));
    const isBand = y <= 48;
    g.ellipsoid(cx, y, tiltZ, rx, 0.9, rz, isBand ? gloamSilk : y > 68 ? gloamBright : shadeFelt);
  }
  g.ellipsoid(cx, 73, cz - 6, 1.8, 1.6, 1.8, veinsilver, MAT_METAL);

  // Front brow Veinsilver setting & triple glowing gloam-crystal prism cluster
  g.box(cx - 5, 44, cz + 12, cx + 5, 50, cz + 14, veinsilver, MAT_METAL);
  for (const [dx, h] of [[-3, 3], [0, 5], [3, 3]]) {
    g.box(cx + dx - 1, 45, cz + 14, cx + dx + 1, 45 + h, cz + 15, 0xc288ff, MAT_GLOW);
  }

  // Semi-sheer pleated twilight veil & crystal-beaded tassels draping from front/side brim (y = 14..39)
  drape(
    g,
    36,
    24,
    (ix, iy) => {
      const u = (ix - 18) / 18;
      const t = iy / 24;
      const ang = u * 1.15;
      const r = 21.5 - t * 2.5 + Math.sin(u * Math.PI * 6) * 0.9;
      const px = clampIdx(cx + Math.sin(ang) * r, 4, 63);
      const py = clampIdx(40 - iy - Math.cos(u * Math.PI * 3) * 1.5 * t, 8, 70);
      const pz = clampIdx(cz + Math.cos(ang) * (r * 0.92), 4, 59);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 17 ? veinsilver(x, y, z) : (x + y) % 4 === 0 ? gloamBright(x, y, z) : gloamSilk(x, y, z))
  );
  // Rear cascading nape streamers connecting into lower bust spindle (y = 11..42)
  for (const s of [-1, 1]) {
    drape(
      g,
      5,
      30,
      (ix, iy) => {
        const t = iy / 30;
        const px = clampIdx(cx + s * (2 + ix + t * 4), 4, 63);
        const py = clampIdx(42 - iy, 6, 70);
        const pz = clampIdx(cz - 14 - Math.sin(t * Math.PI) * 3, 4, 59);
        return [px, py, pz];
      },
      feltDeep
    );
  }
  // Connect veil solidly back to bust neck so 0 floating droplets
  g.box(cx - 4, 16, cz - 14, cx + 4, 41, cz + 18, feltDeep);

  return finalizeGarment(id, g, ctx);
}

/**
 * 4. c11_wdb_drow_cavern_split_skirt
 * Nightkin High-Side-Slit Silver-Piped Multi-Layered Cavern Stalker Skirt.
 */
function buildNightkinCavernSplitSkirt(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x262833, 0x574f75);
  const g = grid(70, 114, 48, 0.0082);
  const cavernStone = paint('ashlar', 0x2c303d);
  const leggingHide = paint('silk', 0x1d1f29);
  const shadowSatin = paint('silk', priHex);
  const satinDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const duskTrim = paint('silk', secHex);
  const duskBright = paint('silk', shadeColorHex(secHex, 1.22));
  const veinsilver = paint('metal', 0xcdd9ea);

  const cx = 35;
  const cz = 24;

  // Basalt plinth & twin inner mushroom-hide strapped leg columns visible through side slits (y = 0..106)
  stampBevelPlinth(g, 9, 0, 8, 61, 5, 40, 3, cavernStone);
  stampBevelPlinth(g, 13, 5, 11, 57, 9, 37, 2, satinDeep);
  for (const s of [-1, 1]) {
    const lx = cx + s * 10;
    turnSpindle(g, lx, cz, [[9, 4.8], [38, 5.2], [86, 6.2]], leggingHide);
    // Mushroom-hide knee-guard straps & silver buckles visible inside the high climbing slits!
    for (const sy of [42, 54, 66]) {
      stampEllipticBand(g, lx, cz, sy, sy + 2, 6.2, 6.2, 2.2, duskTrim);
      g.box(lx + s * 6, sy, cz - 1, lx + s * 7, sy + 2, cz + 1, veinsilver, MAT_METAL);
    }
  }

  // High-waisted dusk-velvet & Veinsilver stalker girdle (y = 84..108)
  for (let y = 84; y <= 108; y += 1) {
    const t = (y - 84) / 24;
    const rx = 18.0 - t * 2.4;
    const rz = 11.2 - t * 1.2;
    const isPiping = y === 84 || y === 96 || y >= 106;
    stampEllipticBand(g, cx, cz, y, y, rx, rz, 5.5, isPiping ? duskBright : duskTrim);
  }
  g.box(22, 80, cz - 7, 48, 90, cz + 7, satinDeep);
  g.ellipsoid(cx, 98, cz + 11, 4.0, 3.6, 1.8, veinsilver, MAT_METAL);
  g.set(cx, 98, cz + 13, 0xc288ff, MAT_GLOW);

  // Front & back multi-layered pleated satin skirt aprons with HIGH LATERAL CLIMBING SLITS (y = 12..85)
  for (const dir of [1, -1]) {
    // Upper tier overskirt (y = 48..85) + full-length split skirt panel (y = 12..85)
    drape(
      g,
      28,
      72,
      (ix, iy) => {
        const u = (ix - 14) / 14;
        const t = iy / 72;
        // Narrower width toward bottom preserves wide open side climbing slits exposing inner knee straps!
        const halfW = 14.5 + t * 3.5;
        const pleat = Math.sin(u * Math.PI * 5) * (0.6 + t * 1.8);
        const curveZ = (1 - u * u * 0.45) * (10.2 + t * 5.8) + pleat;
        const px = clampIdx(cx + u * halfW, 4, 65);
        const py = clampIdx(85 - iy, 6, 110);
        const pz = clampIdx(cz + dir * curveZ, 4, 43);
        return [px, py, pz];
      },
      (x, y, z) => {
        const edgeX = 13 + Math.round(((85 - y) / 72) * 3.2);
        const isSilverSlitEdge = Math.abs(x - cx) >= edgeX || y <= 15 || y === 46;
        if (isSilverSlitEdge) return y % 2 === 0 ? veinsilver(x, y, z) : duskBright(x, y, z);
        return y > 46 && (x + y) % 8 === 0 ? duskTrim(x, y, z) : shadowSatin(x, y, z);
      }
    );
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * GROUP B: DEEPFORGE ARTISAN ATTIRE (ITEMS 5 - 8)
 * ========================================================================== */

/**
 * 5. c11_wdb_duergar_riveted_fireapron
 * Deepforge Dark-Iron Riveted Asbestos-Lined Heavy Leather Foundry Fire-Apron Kilt.
 */
function buildDeepforgeRivetedFireapron(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x3b3f47, 0x943625);
  const g = grid(72, 110, 48, 0.008);
  const foundrySlate = paint('ashlar', 0x323640);
  const asbestosLining = paint('plaster', 0x9ca2ab);
  const slagHide = paint('silk', priHex);
  const slagDeep = paint('silk', shadeColorHex(priHex, 0.68));
  const emberWelt = paint('silk', secHex);
  const emberBright = paint('silk', shadeColorHex(secHex, 1.18));
  const darkIron = paint('metal', 0x424954);
  const warmBronze = paint('metal', 0xb87b3e);

  const cx = 36;
  const cz = 24;

  // Forged iron & basalt foundry plinth + stocky central support post (y = 0..102)
  stampBevelPlinth(g, cx - 20, 0, cz - 15, cx + 20, 5, cz + 15, 3, darkIron, MAT_METAL);
  stampBevelPlinth(g, cx - 15, 5, cz - 12, cx + 15, 8, cz + 12, 2, foundrySlate);
  turnSpindle(g, cx, cz, [[8, 7], [20, 6], [84, 7.5], [98, 9]], foundrySlate);

  // Stocky triple-strapped dark-iron & leather smelter waist harness (y = 84..103)
  for (let y = 84; y <= 103; y += 1) {
    const isIronBand = y === 89 || y === 97;
    stampEllipticBand(
      g,
      cx,
      cz,
      y,
      y,
      16.5,
      11.5,
      4.5,
      isIronBand ? darkIron : y <= 86 ? emberBright : slagDeep,
      isIronBand ? MAT_METAL : MAT_CLOTH
    );
  }
  g.box(cx - 5, 88, cz + 10, cx + 5, 99, cz + 14, warmBronze, MAT_METAL);
  g.box(cx - 3, 90, cz + 12, cx + 3, 97, cz + 15, darkIron, MAT_METAL);

  // Articulated asbestos-backed heavy slag-hide side & rear kilt tassets (solidly backed, y = 15..85)
  for (let y = 15; y <= 85; y += 1) {
    const t = (85 - y) / 70;
    const rx = 15.8 + t * 6.5;
    const rz = 10.8 + t * 4.5;
    const isAsbestosHem = y <= 18;
    const isWelt = y === 19 || y === 20;
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;
        // Articulated vertical panel seams every 60 degrees
        const ang = Math.atan2(dz, dx);
        const seam = Math.abs(Math.sin(ang * 3)) < 0.08 && d2 > 0.72;
        const col = isAsbestosHem ? asbestosLining : isWelt || seam ? emberWelt : slagHide;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
      }
    }
  }

  // Overlapped heavy blast-shield front leather apron via continuous drape() studded with dark-iron square rivets
  drape(
    g,
    24,
    70,
    (ix, iy) => {
      const u = (ix - 12) / 12;
      const t = iy / 70;
      const halfW = 10.5 + t * 3.5;
      const px = clampIdx(cx + u * halfW, 6, 65);
      const py = clampIdx(85 - iy, 10, 104);
      const pz = clampIdx(cz + 11 + t * 4.8 + (1 - u * u) * 1.8, 10, 44);
      return [px, py, pz];
    },
    (x, y, z) => {
      const border = Math.abs(x - cx) >= 10 + Math.round(((85 - y) / 70) * 3) || y <= 18;
      return border ? emberBright(x, y, z) : slagDeep(x, y, z);
    }
  );
  for (const ry of [22, 36, 50, 64, 78]) {
    const zSurf = cz + 13 + Math.round(((85 - ry) / 70) * 4);
    for (const rx of [cx - 9, cx - 3, cx + 3, cx + 9]) {
      g.box(rx - 1, ry, zSurf, rx, ry + 1, zSurf + 2, rx % 2 === 0 ? darkIron : warmBronze, MAT_METAL);
    }
  }

  // Right-hip iron tong-loop & hanging forged blacksmith pincers
  g.box(cx + 16, 84, cz - 2, cx + 19, 92, cz + 3, darkIron, MAT_METAL);
  g.box(cx + 18, 52, cz - 1, cx + 20, 85, cz + 2, darkIron, MAT_METAL);
  g.box(cx + 17, 46, cz - 3, cx + 20, 53, cz + 4, warmBronze, MAT_METAL);

  return finalizeGarment(id, g, ctx);
}

/**
 * 6. c11_wdb_duergar_obsidian_workcoat
 * Deepforge Overseer Obsidian-Plated Heavy Waxed-Canvas Multi-Pocket Workcoat.
 */
function buildDeepforgeObsidianWorkcoat(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x5c626b, 0x9e5a34);
  const g = grid(84, 116, 48, 0.0082);
  const mineTimber = paint('timber', 0x3b2a1e);
  const waxedCanvas = paint('silk', priHex);
  const canvasDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const copperPatch = paint('silk', secHex);
  const patchBright = paint('silk', shadeColorHex(secHex, 1.16));
  const obsidianPlate = paint('glaze', 0x20242e);
  const darkIron = paint('metal', 0x424954);
  const warmBronze = paint('metal', 0xba7d3e);

  const cx = 42;
  const cz = 24;

  // Heavy iron-shod mine-timber coat stand (y = 0..112)
  stampBevelPlinth(g, cx - 18, 0, cz - 15, cx + 18, 5, cz + 15, 3, darkIron, MAT_METAL);
  stampBevelPlinth(g, cx - 13, 5, cz - 11, cx + 13, 9, cz + 11, 2, mineTimber);
  turnSpindle(g, cx, cz, [[9, 6], [16, 3.6], [104, 3.0], [109, 4.4], [112, 2.0]], mineTimber);
  turnSpindle(g, cx, cz, [[106, 4.2], [110, 4.6]], warmBronze, MAT_METAL);

  // Broad-shouldered stocky dwarf waxed-canvas torso (y = 42..97)
  for (let y = 42; y <= 97; y += 1) {
    const u = (y - 42) / 55;
    const rx = 15.5 + u * 8.0;
    const rz = 9.6 + u * 2.4;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        if (d2 < 0.55) {
          g.set(x, y, z, canvasDeep(x, y, z));
          continue;
        }
        const onGusset = y >= 78 && Math.abs(nx) > 0.55;
        const onPlacket = z > cz + rz * 0.55 && Math.abs(x - cx) <= 3;
        g.set(x, y, z, (onPlacket ? canvasDeep : onGusset ? copperPatch : waxedCanvas)(x, y, z));
      }
    }
  }

  // Upturned soot-guard collar (y = 96..107)
  for (let deg = 0; deg < 360; deg += 4) {
    if (deg > 70 && deg < 110) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 10; h += 1) {
      const px = cx + Math.round(Math.cos(rad) * (10.2 + h * 0.2));
      const pz = cz + Math.round(Math.sin(rad) * (8.2 + h * 0.16));
      g.box(px, 96 + h, pz, px + 1, 96 + h, pz + 1, h >= 8 ? patchBright : copperPatch);
    }
  }

  // Faceted square obsidian armor plaques & bronze bezels down front placket & chest yoke
  for (const by of [54, 66, 78, 90]) {
    g.box(cx - 3, by - 2, cz + 11, cx + 3, by + 2, cz + 13, warmBronze, MAT_METAL);
    g.box(cx - 2, by - 1, cz + 12, cx + 2, by + 1, cz + 14, obsidianPlate);
  }
  for (const s of [-1, 1]) {
    // Upper chest obsidian rock-guard plates
    g.box(cx + s * 10 - 4, 80, cz + 10, cx + s * 10 + 4, 90, cz + 12, warmBronze, MAT_METAL);
    g.box(cx + s * 10 - 3, 81, cz + 11, cx + s * 10 + 3, 89, cz + 13, obsidianPlate);

    // Broad dwarf rock-guard shoulder pads & reinforced elbow-patch work sleeves (y = 36..99)
    g.ellipsoid(cx + s * 22, 95, cz, 6.4, 3.8, 10.2, copperPatch);
    g.box(cx + s * 22 - 3, 97, cz - 4, cx + s * 22 + 3, 100, cz + 4, obsidianPlate);
    for (let sy = 36; sy <= 91; sy += 1) {
      const t = (91 - sy) / 55;
      const sx = cx + s * (24 + Math.round(t * 7));
      const sr = 6.6 - t * 1.1 + (sy <= 44 ? 1.2 : 0);
      const isPatch = (sy >= 60 && sy <= 70) || sy <= 44;
      g.ellipsoid(sx, sy, cz, sr, 0.9, sr, isPatch ? copperPatch : waxedCanvas);
    }

    // Multi-pocket overseer cargo pockets (front ribs + hip ore-sample saddle bags)
    g.box(cx + s * 10 - 4, 56, cz + 10, cx + s * 10 + 4, 69, cz + 14, canvasDeep);
    g.box(cx + s * 10 - 4, 66, cz + 11, cx + s * 10 + 4, 70, cz + 15, patchBright);
    g.set(cx + s * 10, 65, cz + 15, warmBronze(cx, 65, cz + 15), MAT_METAL);

    g.box(cx + s * 17 - 3, 32, cz - 6, cx + s * 17 + 3, 47, cz + 6, copperPatch);
    g.box(cx + s * 17 - 3, 44, cz - 7, cx + s * 17 + 3, 48, cz + 7, canvasDeep);
    g.set(cx + s * 20, 42, cz, warmBronze(cx + s * 20, 42, cz), MAT_METAL);
  }

  // Heavy utility belt (y = 45..50) & waxed-canvas lower workcoat tails via drape() (y = 18..46)
  stampEllipticBand(g, cx, cz, 45, 50, 16.5, 11.0, 3.2, canvasDeep);
  g.box(cx - 4, 44, cz + 10, cx + 4, 51, cz + 14, darkIron, MAT_METAL);
  for (const side of [-1, 1]) {
    drape(
      g,
      18,
      27,
      (ix, iy) => {
        const u = ix / 18;
        const t = iy / 27;
        const ang = (0.12 + u * 0.8) * Math.PI;
        const rx = 15.8 + t * 4.8 + Math.sin(u * Math.PI * 2) * 1.2;
        const rz = 10.4 + t * 3.2;
        const px = clampIdx(cx + side * Math.sin(ang) * rx, 4, 79);
        const py = clampIdx(45 - iy, 6, 112);
        const pz = clampIdx(cz + Math.cos(ang) * rz, 4, 43);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 21 ? copperPatch(x, y, z) : waxedCanvas(x, y, z))
    );
  }
  g.box(cx - 12, 24, cz - 7, cx + 12, 45, cz + 7, canvasDeep);

  return finalizeGarment(id, g, ctx);
}

/**
 * 7. c11_wdb_duergar_deepmine_dustwrap
 * Deepforge Brass-Filter Respirator Nose-Wrap with Beard-Pocket Drape & Twin Scarf Tails (`Y >= 60`).
 */
function buildDeepforgeDeepmineDustwrap(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x454a54, 0xbcae94);
  const g = grid(60, 72, 52, 0.0054);
  const basalt = paint('ashlar', 0x323742);
  const darkOak = paint('timber', 0x3b271a);
  const filterLinen = paint('silk', priHex);
  const linenDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const beardCloth = paint('silk', secHex);
  const beardLight = paint('silk', shadeColorHex(secHex, 1.15));
  const darkIron = paint('metal', 0x3c434e);
  const brass = paint('metal', 0xc8923e);

  const cx = 30;
  const cz = 25;

  // Basalt & oak miner's bust stand raising total height >= 68 cells (y = 0..64)
  stampBevelPlinth(g, cx - 18, 0, cz - 15, cx + 18, 4, cz + 15, 4, basalt);
  stampBevelPlinth(g, cx - 14, 4, cz - 11, cx + 14, 7, cz + 11, 3, darkOak);
  turnSpindle(g, cx, cz - 2, [[7, 8], [14, 4.8], [30, 6.0], [44, 11.2], [58, 11.8], [64, 8.5]], darkOak);

  // Wrapped charcoal filter-linen head & ear cowl covering crown and nape (y = 35..68)
  for (let y = 35; y <= 68; y += 1) {
    const t = (y - 35) / 33;
    const rx = t < 0.7 ? 13.5 : 13.5 * Math.sqrt(Math.max(0.18, 1 - Math.pow((t - 0.7) / 0.3, 1.8)));
    const rz = t < 0.7 ? 13.0 : 13.0 * Math.sqrt(Math.max(0.18, 1 - Math.pow((t - 0.7) / 0.3, 1.8)));
    for (let z = Math.floor(cz - 2 - rz); z <= Math.ceil(cz - 2 + rz); z += 1) {
      // Open eye window across upper front face (y = 48..56, z > cz + 3)
      if (y >= 48 && y <= 56 && z > cz + 3) continue;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const d2 = Math.pow((x - cx) / Math.max(1, rx), 2) + Math.pow((z - (cz - 2)) / Math.max(1, rz), 2);
        if (d2 > 1.0 || (y < 63 && d2 < 0.56)) continue;
        const pleat = (x + y * 2) % 6 === 0;
        g.set(x, y, z, (pleat ? linenDeep : filterLinen)(x, y, z));
      }
    }
  }
  // Riveted leather & iron brow retention band (y = 57..60)
  stampEllipticBand(g, cx, cz - 2, 57, 60, 14.0, 13.5, 2.2, linenDeep);
  g.box(cx - 4, 57, cz + 10, cx + 4, 60, cz + 12, darkIron, MAT_METAL);

  // Forged brass & dark-iron sulfur-filter respirator nose housing & twin cheek louver canisters (y = 35..48, z = 31..43)
  for (let y = 35; y <= 48; y += 1) {
    const u = (y - 35) / 13;
    const halfW = Math.round(8.5 - u * 4.5);
    const frontZ = cz + 17 - Math.round(u * 4);
    g.box(cx - halfW, y, cz + 7, cx + halfW, y, frontZ, y % 3 === 0 ? darkIron : brass, MAT_METAL);
  }
  // Twin lateral barrel-stepped brass charcoal-filter cartridges on cheeks
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 10, 40, cz + 11, 3.6, 3.8, 3.6, brass, MAT_METAL);
    g.ellipsoid(cx + s * 11, 40, cz + 13, 2.4, 2.4, 1.8, darkIron, MAT_METAL);
  }

  // Roomy pleated oatmeal-linen dwarf beard-protective pouch bib via drape() (y = 15..36, z = 29..39)
  drape(
    g,
    20,
    21,
    (ix, iy) => {
      const u = (ix - 10) / 10;
      const t = iy / 21;
      const pouchBelly = Math.sin(t * Math.PI) * 3.5 * (1 - u * u * 0.5);
      const halfW = 9.5 * (1 - t * 0.28);
      const px = clampIdx(cx + u * halfW, 5, 54);
      const py = clampIdx(36 - iy, 8, 66);
      const pz = clampIdx(cz + 8 + pouchBelly + (1 - u * u) * 3.2, 8, 46);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 18 || Math.abs(x - cx) % 4 === 0 ? beardLight(x, y, z) : beardCloth(x, y, z))
  );
  g.box(cx - 6, 20, cz, cx + 6, 36, cz + 9, beardCloth);

  // Twin long weighted neck-wrap tails cascading down left & right sides via drape() (y = 8..37)
  for (const s of [-1, 1]) {
    drape(
      g,
      6,
      29,
      (ix, iy) => {
        const t = iy / 29;
        const px = clampIdx(cx + s * (10 + ix * 0.8 + t * 3), 4, 55);
        const py = clampIdx(37 - iy, 6, 66);
        const pz = clampIdx(cz + 1 + Math.sin(t * Math.PI) * 4, 6, 46);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 11 ? brass(x, y, z) : filterLinen(x, y, z))
    );
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 8. c11_wdb_duergar_forge_ironboots
 * Deepforge Steel-Capped Thick Asbestos-Sole Smelter Ironboots united on a dark-iron floor plate (`0 DISCONNECTED`).
 */
function buildDeepforgeForgeIronboots(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x3a2e28, 0x767b84);
  const g = grid(72, 74, 60, 0.0064);
  const foundryBasalt = paint('ashlar', 0x2d313a);
  const smelterHide = paint('silk', priHex);
  const hideDeep = paint('silk', shadeColorHex(priHex, 0.68));
  const asbestosSole = paint('silk', secHex);
  const asbestosLight = paint('silk', shadeColorHex(secHex, 1.18));
  const darkIron = paint('metal', 0x3b424d);
  const steelCap = paint('metal', 0x8a97a8);
  const bronzeRivet = paint('metal', 0xc68b3e);

  // Heavy riveted dark-iron & basalt foundry tread-plate uniting both smelter boots (y = 0..10)
  stampBevelPlinth(g, 6, 0, 8, 66, 5, 53, 4, foundryBasalt);
  stampBevelPlinth(g, 9, 5, 11, 63, 9, 50, 3, darkIron, MAT_METAL);
  for (const rx of [13, 36, 59]) {
    for (const rz of [14, 47]) {
      g.box(rx - 1, 9, rz - 1, rx + 1, 10, rz + 1, bronzeRivet, MAT_METAL);
    }
  }

  for (const s of [-1, 1]) {
    const bx = 36 + s * 14;

    // 3-layer slag-proof thick sole: lugged dark-iron tread (y = 9..12) + pale-ash asbestos barrier (y = 13..16)
    for (let z = 14; z <= 48; z += 1) {
      const t = (z - 14) / 34;
      const halfW = t < 0.72 ? 6.8 : Math.max(3.2, 6.8 * (1 - (t - 0.72) * 1.5));
      for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
        if (Math.abs(dx) > halfW) continue;
        g.box(bx + dx, 9, z, bx + dx, 12, z, darkIron, MAT_METAL);
        g.box(bx + dx, 13, z, bx + dx, 16, z, z % 4 === 0 ? asbestosLight : asbestosSole);
      }
    }

    // Wide dwarf instep leather vamp (z = 15..36) + FACETED FORGED-STEEL TOE-CAP SHIELD (z = 34..48, y = 16..28)
    for (let z = 15; z <= 48; z += 1) {
      const t = (z - 15) / 33;
      const halfW = t < 0.72 ? 6.5 : Math.max(3.0, 6.5 * (1 - (t - 0.72) * 1.5));
      const vampTop = t < 0.48 ? 29 : Math.round(29 - (t - 0.48) * 16);
      const isSteelCap = z >= 34;
      for (let y = 16; y <= vampTop; y += 1) {
        const yr = (y - 16) / Math.max(1, vampTop - 16);
        const w = halfW * Math.sqrt(Math.max(0.35, 1 - yr * yr * 0.35));
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx += 1) {
          if (Math.abs(dx) > w) continue;
          const onCapRivet = z === 35 && y % 3 === 0;
          g.set(
            bx + dx,
            y,
            z,
            (onCapRivet ? bronzeRivet : isSteelCap ? steelCap : smelterHide)(bx + dx, y, z),
            isSteelCap || onCapRivet ? MAT_METAL : MAT_CLOTH
          );
        }
      }
    }

    // Articulated dark-iron metatarsal instep armor plate & twin bronze side buckles (z = 26..35, y = 23..32)
    g.box(bx - 5, 24, 27, bx + 5, 31, 34, darkIron, MAT_METAL);
    g.box(bx + s * 6, 23, 24, bx + s * 7, 29, 29, bronzeRivet, MAT_METAL);

    // Heavy oiled smelter-hide calf shaft (y = 28..58) & rolled asbestos heat-seal top cuff (y = 57..69)
    for (let y = 28; y <= 58; y += 1) {
      const isStrap = y >= 38 && y <= 41 || y >= 49 && y <= 52;
      stampEllipticBand(g, bx, 23, y, y, isStrap ? 7.2 : 6.6, isStrap ? 7.4 : 6.8, 3.4, isStrap ? hideDeep : smelterHide);
    }
    g.box(bx + s * 7, 38, 21, bx + s * 8, 42, 25, bronzeRivet, MAT_METAL);
    g.box(bx + s * 7, 49, 21, bx + s * 8, 53, 25, bronzeRivet, MAT_METAL);

    for (let y = 57; y <= 69; y += 1) {
      const isRim = y >= 67 || y === 57;
      stampEllipticBand(g, bx, 23, y, y, 7.6, 7.8, 3.2, isRim ? asbestosLight : asbestosSole);
    }
    // Iron boot-pull loops on left & right cuff tops reaching y = 71
    g.box(bx - 7, 67, 22, bx - 6, 71, 24, darkIron, MAT_METAL);
    g.box(bx + 6, 67, 22, bx + 7, 71, 24, darkIron, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * GROUP C: DRAGONKIN CLAN REGALIA (ITEMS 9 - 12)
 * ========================================================================== */

/**
 * 9. c11_wdb_dragonborn_scaleweave_robe
 * Dragonkin Diamond-Scale Brocade Broad-Shoulder Open-Collar Robe with dorsal spine slot & tail crop.
 */
function buildDragonkinScaleweaveRobe(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x8f2d22, 0xdba63b);
  const g = grid(68, 108, 40, 0.0098);
  const woodRaw = paint('timber', 0x4a2c1b);
  const citadelWood = (x, y, z) => woodRaw(x >> 2, y >> 2, z >> 2);
  const liningRaw = paint('plaster', 0xeadcc4);
  const creamLining = (x, y, z) => liningRaw(x >> 2, y >> 2, z >> 2);
  const brocadeRaw = paint('silk', priHex);
  const crestRaw = paint('glaze', mixHex(priHex, secHex, 0.36));
  const deepRaw = paint('silk', shadeColorHex(priHex, 0.70));
  const crimsonSilk = (x, y, z) => deepRaw(x >> 2, y >> 2, z >> 2);
  const lapelRaw = paint('silk', secHex);
  const goldLapel = (x, y, z) => lapelRaw(x >> 2, y >> 2, z >> 2);
  const brightRaw = paint('silk', shadeColorHex(secHex, 1.18));
  const goldBright = (x, y, z) => brightRaw(x >> 2, y >> 2, z >> 2);
  const starGold = paint('metal', 0xf0c252);

  // 2x2-aligned 3-tier diamond-scale brocade jacquard preserving draconic scale hierarchy across LOD0 & LOD1
  const scaleBrocade = (x, y, z) => {
    const sy = y >> 1;
    const sx = (x >> 1) + (sy & 1) * 2;
    const m = ((sx % 4) + 4) % 4;
    if ((sy & 1) === 0 && m === 0) return crestRaw(x >> 2, y >> 2, z >> 2);
    if ((sy & 1) === 1 && m === 2) return crimsonSilk(x, y, z);
    return brocadeRaw(x >> 2, y >> 2, z >> 2);
  };

  const cx = 34;
  const cz = 20;

  // Citadel timber & star-gold regalia stand (y = 0..103)
  stampTripodStand(g, cx, cz, 12, 102, 85, 16, citadelWood, starGold);

  // Broad-chested dragonkin diamond-scale bodice with open V-collar lining cavity & dorsal spine slot (y = 43..89)
  for (let y = 43; y <= 89; y += 1) {
    const u = (y - 43) / 46;
    const rx = 11.4 + u * 7.2;
    const rz = 7.2 + u * 2.2;
    const vGap = y > 63 ? Math.round(((y - 63) / 26) * 6) : 0;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        // Wide open front V-neck for draconic throat scales & rear dorsal-ridge spine clearance slot
        if (z > cz + 2 && vGap > 0 && Math.abs(x - cx) < vGap) continue;
        if (z < cz - 3 && y >= 50 && Math.abs(x - cx) <= 2) continue;
        // Open wearable collar/throat cavity at upper chest (y >= 74) lined with cream silk
        if (y >= 74 && d2 < 0.42 && Math.hypot(x - cx, z - cz) > 2.6) continue;
        if (d2 < 0.62) {
          g.set(x, y, z, creamLining(x, y, z));
          continue;
        }
        const onFrontLapel = z > cz + rz * 0.46 && Math.abs(Math.abs(x - cx) - Math.max(2, vGap)) <= 2;
        const onDorsalBorder = z < cz - rz * 0.46 && y >= 50 && Math.abs(x - cx) === 3;
        g.set(x, y, z, (onFrontLapel || onDorsalBorder ? goldBright : scaleBrocade)(x, y, z));
      }
    }
  }

  // Swept draconic standing wing-collar (y = 88..97, open at front throat & rear dorsal spine)
  for (let deg = 24; deg <= 156; deg += 6) {
    for (const s of [-1, 1]) {
      const rad = ((90 + s * deg) * Math.PI) / 180;
      for (let h = 0; h <= 8; h += 1) {
        const px = cx + Math.round(Math.cos(rad) * (8.6 + h * 0.20));
        const pz = cz + Math.round(Math.sin(rad) * (6.6 + h * 0.14));
        g.box(px, 88 + h, pz, px + 1, 88 + h, pz + 1, h >= 7 ? goldBright : goldLapel);
      }
    }
  }

  // Tiered draconic wing-ridge shoulder pauldrons & ceremonial bell sleeves with open lined cuff mouths (y = 35..92)
  for (const s of [-1, 1]) {
    for (let tier = 0; tier < 3; tier += 1) {
      const py = 90 - tier * 4;
      const px = cx + s * (17 + tier * 2.0);
      g.ellipsoid(
        px,
        py,
        cz,
        4.6,
        2.5,
        7.6 - tier * 0.5,
        tier === 0 ? starGold : goldLapel,
        tier === 0 ? MAT_METAL : MAT_CLOTH
      );
    }
    for (let sy = 35; sy <= 82; sy += 1) {
      const t = (82 - sy) / 47;
      const sx = cx + s * (19 + Math.round(t * 5));
      const sr = 4.8 - t * 0.4 + (sy <= 41 ? 1.3 : 0);
      if (sy <= 40) {
        // Open hollow lined ceremonial cuff cavity at wrist mouth
        const rLim = Math.ceil(sr + 1);
        for (let dz = -rLim; dz <= rLim; dz += 1) {
          for (let dx = -rLim; dx <= rLim; dx += 1) {
            const d = Math.hypot(dx / sr, dz / (sr * 0.92));
            if (d > 1.0 || d < 0.52) continue;
            g.set(sx + dx, sy, cz + dz, (d < 0.72 ? creamLining : goldLapel)(sx + dx, sy, cz + dz));
          }
        }
      } else {
        g.ellipsoid(sx, sy, cz, sr, 0.9, sr * 0.92, sy <= 42 ? goldLapel : scaleBrocade);
      }
    }
  }

  // Embossed star-gold dragon-claw waist girdle (y = 40..45) & split robe panels with rear dragon-tail arch & open hem cavity
  stampEllipticBand(g, cx, cz, 40, 45, 12.8, 8.6, 2.6, goldLapel);
  g.box(cx - 4, 39, cz + 7, cx + 4, 46, cz + 10, starGold, MAT_METAL);
  g.ellipsoid(cx, 42, cz + 10, 1.8, 2.0, 1.2, 0xff5a36, MAT_GLOW);

  for (const side of [-1, 1]) {
    drape(
      g,
      14,
      27,
      (ix, iy) => {
        const u = ix / 14;
        const t = iy / 27;
        const ang = (0.10 + u * 0.74) * Math.PI;
        const rx = 12.2 + t * 5.2 + Math.sin(u * Math.PI * 3) * (0.4 + t * 0.8);
        const rz = 8.0 + t * 3.6;
        const px = clampIdx(cx + side * Math.sin(ang) * rx, 3, 64);
        const py = clampIdx(41 - iy, 5, 102);
        const pz = clampIdx(cz + Math.cos(ang) * rz, 3, 36);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 16 ? goldBright(x, y, z) : y === 17 ? creamLining(x, y, z) : uBorder(x, cx) ? goldBright(x, y, z) : scaleBrocade(x, y, z))
    );
  }
  // Upper-hip innercrimson silk stay (y = 28..41) leaving y = 14..27 lower hem & rear tail-port arch open as a hollow lined skirt cavity!
  g.box(cx - 9, 28, cz - 4, cx + 9, 41, cz + 5, crimsonSilk);

  return finalizeGarment(id, g, ctx);
}

function uBorder(x, cx) {
  return Math.abs(x - cx) <= 4;
}

/**
 * 10. c11_wdb_dragonborn_tailslit_kilt
 * Dragonkin Heavy Ceremonial Battle Kilt with Brass-Reinforced Rear Dragon-Tail Port.
 */
function buildDragonkinTailslitKilt(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x87232c, 0xd18f2a);
  const g = grid(72, 112, 50, 0.0082);
  const citadelStone = paint('ashlar', 0x4b4642);
  const clanWool = paint('silk', priHex);
  const woolDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const amberTrim = paint('silk', secHex);
  const amberBright = paint('silk', shadeColorHex(secHex, 1.2));
  const agedBrass = paint('metal', 0xcf9c3e);
  const starGold = paint('metal', 0xf0c252);

  const cx = 36;
  const cz = 25;

  // Citadel stone plinth & central internal support column (y = 0..104)
  stampBevelPlinth(g, cx - 20, 0, cz - 15, cx + 20, 5, cz + 15, 3, citadelStone);
  stampBevelPlinth(g, cx - 15, 5, cz - 12, cx + 15, 8, cz + 12, 2, woolDeep);
  turnSpindle(g, cx, cz + 2, [[8, 6.5], [22, 5.8], [86, 7.2], [100, 8.5]], citadelStone);

  // Brass-studded clan war-girdle (y = 85..106)
  for (let y = 85; y <= 106; y += 1) {
    const isTrim = y <= 87 || y >= 104 || y === 96;
    stampEllipticBand(g, cx, cz, y, y, 16.0, 11.4, 4.5, isTrim ? amberBright : woolDeep);
  }
  g.box(cx - 6, 90, cz + 10, cx + 6, 102, cz + 14, starGold, MAT_METAL);
  g.ellipsoid(cx, 96, cz + 14, 2.4, 2.8, 1.5, 0xff4d38, MAT_GLOW);

  // Heavy box-pleated ceremonial wool war-kilt (y = 14..85) with CARVED REAR DRAGON-TAIL PORT (y = 48..84, z < cz)
  for (let y = 14; y <= 85; y += 1) {
    const t = (85 - y) / 71;
    const baseRx = 15.6 + t * 7.5;
    const baseRz = 11.0 + t * 5.2;
    const isHem = y <= 18;
    for (let dz = -Math.ceil(baseRz + 2); dz <= Math.ceil(baseRz + 2); dz += 1) {
      for (let dx = -Math.ceil(baseRx + 2); dx <= Math.ceil(baseRx + 2); dx += 1) {
        // Arched rear tail-slit port at z < -4, |dx| <= 5, y = 46..84
        if (dz < -3 && y >= 46 && y <= 83) {
          const archR = Math.pow(dx / 5.5, 2) + Math.pow(Math.max(0, y - 74) / 9.5, 2);
          if (Math.abs(dx) <= 5 && (y <= 74 || archR <= 1.0)) continue;
        }
        const ang = Math.atan2(dz / baseRz, dx / baseRx);
        const pleat = Math.sin(ang * 12) * (0.5 + t * 1.2);
        const rx = baseRx + pleat;
        const rz = baseRz + pleat;
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;
        const pleatCrest = Math.sin(ang * 12) > 0.55 && d2 > 0.78;
        const col = isHem ? amberBright : pleatCrest ? amberTrim : clanWool;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
      }
    }
  }

  // Hammered aged-brass horse-shoe tail-port reinforcement arch & rivets on rear (-Z face, y = 45..85)
  for (let y = 45; y <= 84; y += 1) {
    const t = (84 - y) / 39;
    const rzBack = Math.round(11.0 + ((85 - y) / 71) * 5.2);
    const zb = cz - rzBack - 1;
    if (y <= 75) {
      g.box(cx - 7, y, zb, cx - 5, y, zb + 3, agedBrass, MAT_METAL);
      g.box(cx + 5, y, zb, cx + 7, y, zb + 3, agedBrass, MAT_METAL);
    } else {
      const span = Math.round(7 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 75) / 9, 2))));
      g.box(cx - span - 1, y, zb, cx + span + 1, y, zb + 3, starGold, MAT_METAL);
    }
  }

  // Front ceremonial clan-scale apron panel via continuous drape() (y = 13..85)
  drape(
    g,
    18,
    71,
    (ix, iy) => {
      const u = (ix - 9) / 9;
      const t = iy / 71;
      const halfW = 6.5 + t * 4.5;
      const px = clampIdx(cx + u * halfW, 5, 66);
      const py = clampIdx(85 - iy, 8, 108);
      const pz = clampIdx(cz + 11.5 + t * 5.8 + (1 - u * u) * 1.4, 8, 46);
      return [px, py, pz];
    },
    (x, y, z) => {
      const border = Math.abs(x - cx) >= 6 + Math.round(((85 - y) / 71) * 3.5) || y <= 17;
      const scaleChevron = Math.abs(x - cx) + (y % 7) === 6;
      return border || scaleChevron ? amberBright(x, y, z) : woolDeep(x, y, z);
    }
  );
  for (const by of [28, 48, 68]) {
    const bz = cz + 14 + Math.round(((85 - by) / 71) * 5);
    g.ellipsoid(cx, by, bz, 2.2, 2.2, 1.4, starGold, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 11. c11_wdb_dragonborn_brasscrest_mantle
 * Dragonkin Repousse Brass Dragon-Crest Pauldron Mantle with Dorsal-Spine Split Wings.
 */
function buildDragonkinBrasscrestMantle(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x284980, 0xc2832e);
  const g = grid(84, 130, 48, 0.0088);
  const citadelWood = paint('timber', 0x462a1a);
  const heraldSatin = paint('silk', priHex);
  const satinDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const flameBorder = paint('silk', secHex);
  const flameBright = paint('silk', shadeColorHex(secHex, 1.2));
  const agedBrass = paint('metal', 0xcf9c3e);
  const starGold = paint('metal', 0xf2c456);

  const cx = 42;
  const cz = 25;

  // Citadel timber & brass elder cloak stand (y = 0..126)
  stampTripodStand(g, cx, cz, 16, 125, 103, 21, citadelWood, agedBrass);

  // Twin split-back cobalt-and-ochre mantle wings sparing the central dorsal-fin spine & lower tail arch (y = 16..104)
  for (const side of [-1, 1]) {
    drape(
      g,
      30,
      86,
      (ix, iy) => {
        const u = ix / 30;
        const t = iy / 86;
        // Dorsal spine gap stays open (4..7 cells from cx) all the way down, widening at bottom for tail!
        const dorsalGap = 3.5 + (t > 0.65 ? (t - 0.65) * 14 : 0);
        const outerSpan = 20 + t * 15;
        const xDist = dorsalGap + u * (outerSpan - dorsalGap);
        const pleat = Math.sin(u * Math.PI * 4) * (0.7 + t * 2.1);
        const wrapFront = u > 0.74 ? (u - 0.74) * 32 : 0;
        const px = clampIdx(cx + side * xDist, 4, 79);
        const py = clampIdx(104 - iy, 8, 124);
        const pz = clampIdx(cz - 4 - t * 10 + pleat + wrapFront, 4, 43);
        return [px, py, pz];
      },
      (x, y, z) => {
        const isFlameEdge = y <= 20 || Math.abs(x - cx) <= 6 || Math.abs(x - cx) >= 32;
        return isFlameEdge ? flameBright(x, y, z) : heraldSatin(x, y, z);
      }
    );
  }
  // Inner yoke bridges uniting each mantle wing solidly to the stand column while leaving outer dorsal cleft visible
  g.box(cx - 12, 62, cz - 4, cx + 12, 104, cz + 1, satinDeep);
  // Twin forged-brass dragon-vertebra chains bridging across the dorsal spine cleft
  for (const cy of [74, 90]) {
    strand(
      g,
      [
        [cx - 6, cy, cz - 7],
        [cx, cy - 2, cz - 5],
        [cx + 6, cy, cz - 7],
      ],
      starGold,
      1,
      MAT_METAL
    );
  }

  // Repousse aged-brass dragon-crest & swept-horn shoulder pauldrons + chest medallion chain (y = 96..118)
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 20, 104, cz + 1, 7.6, 4.8, 10.2, agedBrass, MAT_METAL);
    g.ellipsoid(cx + s * 22, 101, cz + 1, 6.4, 3.0, 8.8, flameBorder);
    // Swept brass dragon-horn crest finials rising from each pauldron
    strand(
      g,
      [
        [cx + s * 18, 107, cz + 3],
        [cx + s * 24, 113, cz - 1],
        [cx + s * 27, 118, cz - 5],
      ],
      starGold,
      1.6,
      MAT_METAL
    );
    g.ellipsoid(cx + s * 10, 99, cz + 8, 3.2, 3.2, 1.8, starGold, MAT_METAL);
  }
  strand(
    g,
    [
      [cx - 10, 99, cz + 8],
      [cx, 93, cz + 10],
      [cx + 10, 99, cz + 8],
    ],
    starGold,
    1.2,
    MAT_METAL
  );
  g.ellipsoid(cx, 92, cz + 10, 3.2, 3.8, 1.8, agedBrass, MAT_METAL);
  g.ellipsoid(cx, 92, cz + 11, 1.6, 2.0, 1.4, 0xff4d38, MAT_GLOW);

  return finalizeGarment(id, g, ctx);
}

/**
 * 12. c11_wdb_dragonborn_flamegold_sash
 * Dragonkin Cloud-Flame Gilded Wide Obi Sash with Rear Tail-Root Bypass & Dragon-Scale Gold Pendants (`Y >= 64`).
 */
function buildDragonkinFlamegoldSash(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0xb03428, 0xdfb040);
  const g = grid(66, 84, 48, 0.0062);
  const obsidianStone = paint('ashlar', 0x2a272b);
  const flameBrocade = paint('silk', priHex);
  const brocadeDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const sunGoldSilk = paint('silk', secHex);
  const sunGoldBright = paint('silk', shadeColorHex(secHex, 1.22));
  const starGold = paint('metal', 0xf2c454);
  const agedBrass = paint('metal', 0xcf983a);

  const cx = 33;
  const cz = 24;

  // Obsidian & brass waist-mannequin display pedestal raising sash height >= 78 cells (y = 0..78)
  stampBevelPlinth(g, cx - 19, 0, cz - 14, cx + 19, 4, cz + 14, 4, obsidianStone);
  stampBevelPlinth(g, cx - 14, 4, cz - 11, cx + 14, 7, cz + 11, 3, agedBrass, MAT_METAL);
  turnSpindle(g, cx, cz - 1, [[7, 7], [15, 4.2], [52, 4.8], [62, 11.2], [75, 11.8], [79, 6.5]], obsidianStone);

  // Wide scarlet-and-gold cloud-flame obi girdle (y = 56..75) with rear tail-root bypass arch (z < cz - 7, y = 56..66)
  for (let y = 56; y <= 75; y += 1) {
    for (let deg = 0; deg < 360; deg += 3) {
      // Rear tail-root bypass arch centered at deg = 270 (-Z)
      if (y <= 66 && deg >= 246 && deg <= 294) continue;
      const rad = (deg * Math.PI) / 180;
      const px = cx + Math.round(Math.cos(rad) * 16.2);
      const pz = cz + Math.round(Math.sin(rad) * 12.0);
      const onTailArchRim =
        (y === 67 && deg >= 244 && deg <= 296) ||
        (y <= 66 && (Math.abs(deg - 245) <= 3 || Math.abs(deg - 295) <= 3));
      const isCloudFlame = y <= 58 || y >= 73 || (deg + y * 4) % 24 < 6;
      g.box(
        px - 1,
        y,
        pz - 1,
        px + 1,
        y,
        pz + 1,
        onTailArchRim ? starGold : isCloudFlame ? sunGoldBright : flameBrocade,
        onTailArchRim ? MAT_METAL : MAT_CLOTH
      );
    }
  }

  // Sculpted front obi knot & multi-tiered star-gold dragon-flame buckle plaque (y = 55..76, z = 34..39)
  g.box(cx - 8, 57, cz + 11, cx + 8, 74, cz + 13, sunGoldSilk);
  g.box(cx - 5, 60, cz + 13, cx + 5, 71, cz + 15, starGold, MAT_METAL);
  g.ellipsoid(cx, 65, cz + 15, 2.4, 3.0, 1.5, 0xff5436, MAT_GLOW);

  // Twin long billowing flame-edged brocade streamers cascading down to y = 13 via drape() + 3D golden dragon-scale pendants
  for (const s of [-1, 1]) {
    drape(
      g,
      10,
      45,
      (ix, iy) => {
        const u = ix / 10;
        const t = iy / 45;
        const flareX = 2.5 + u * (7.5 + t * 3.5);
        const waveZ = Math.sin(t * Math.PI * 2 + s * 0.6) * 2.2;
        const px = clampIdx(cx + s * flareX, 4, 61);
        const py = clampIdx(58 - iy, 10, 78);
        const pz = clampIdx(cz + 11 + waveZ + t * 2.5, 6, 43);
        return [px, py, pz];
      },
      (x, y, z) => {
        const flameTip = y <= 18 || Math.abs(x - cx) <= 4 || Math.abs(x - cx) >= 11;
        const cloudSwirl = (x + y) % 7 <= 1;
        return flameTip ? sunGoldBright(x, y, z) : cloudSwirl ? sunGoldSilk(x, y, z) : flameBrocade(x, y, z);
      }
    );
    // Solidly attached 3D golden dragon-scale drop pendant at the bottom tip of each streamer (y = 8..15)
    const pendX = cx + s * 7;
    const pendZ = cz + 13;
    g.box(pendX - 2, 11, pendZ - 1, pendX + 2, 15, pendZ + 1, starGold, MAT_METAL);
    g.box(pendX - 1, 8, pendZ - 1, pendX + 1, 11, pendZ + 1, agedBrass, MAT_METAL);
    g.set(pendX, 12, pendZ + 2, 0xff6238, MAT_GLOW);
  }
  // Connect streamers into lower spindle back-support so 100% rigid 6-connectivity
  g.box(cx - 5, 22, cz - 1, cx + 5, 58, cz + 12, brocadeDeep);

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * GROUP D: HORNKIN FESTIVAL & WAYFARER ATTIRE (ITEMS 13 - 16)
 * ========================================================================== */

/**
 * 13. c11_wdb_tiefling_hornwrap_headscarf
 * Hornkin Twin-Horn-Notched Embroidered Gold-Coin Tassel Long-Tail Headscarf (`Y >= 62`).
 */
function buildHornkinHornwrapHeadscarf(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x99263a, 0xdfd0a6);
  const g = grid(64, 76, 56, 0.0056);
  const darkWalnut = paint('timber', 0x3f261a);
  const rubySilk = paint('silk', priHex);
  const rubyDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const champagneSilk = paint('silk', secHex);
  const champagneBright = paint('silk', shadeColorHex(secHex, 1.16));
  const starGold = paint('metal', 0xf0c252);
  const warmBronze = paint('metal', 0xb8783a);

  const cx = 32;
  const cz = 28;

  // Carved walnut & bronze bust pedestal raising headscarf crown >= 71 cells (y = 0..64)
  stampBevelPlinth(g, cx - 18, 0, cz - 15, cx + 18, 4, cz + 15, 4, darkWalnut);
  stampBevelPlinth(g, cx - 13, 4, cz - 11, cx + 13, 7, cz + 11, 3, warmBronze, MAT_METAL);
  turnSpindle(g, cx, cz - 1, [[7, 7.5], [15, 4.2], [32, 4.8], [44, 10.6], [58, 11.2], [65, 8.2]], darkWalnut);

  // Cross-draped ruby-and-champagne twill silk headwrap dome (y = 44..71) with TWIN TEMPLE HORN APERTURES!
  for (let y = 44; y <= 71; y += 1) {
    const t = (y - 44) / 27;
    const rx = 14.2 * Math.sqrt(Math.max(0.22, 1 - Math.pow(t, 1.65) * 0.76));
    const rz = 14.0 * Math.sqrt(Math.max(0.22, 1 - Math.pow(t, 1.65) * 0.76));
    for (let z = Math.floor(cz - 1 - rz); z <= Math.ceil(cz - 1 + rz); z += 1) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        // Carve twin temple horn-emergence notches at front-left & front-right temples (y = 51..62, z > cz + 3)
        const hornDistL = Math.hypot(x - (cx - 9), y - 56);
        const hornDistR = Math.hypot(x - (cx + 9), y - 56);
        if (z >= cz + 2 && (hornDistL < 4.0 || hornDistR < 4.0)) continue;

        const d2 = Math.pow((x - cx) / Math.max(1, rx), 2) + Math.pow((z - (cz - 1)) / Math.max(1, rz), 2);
        if (d2 > 1.0 || (y < 66 && d2 < 0.56)) continue;

        const onHornCuff = z >= cz + 1 && ((hornDistL >= 4.0 && hornDistL <= 5.6) || (hornDistR >= 4.0 && hornDistR <= 5.6));
        const diagFold = (x + y * 2 - z) % 8 <= 1;
        g.set(
          x,
          y,
          z,
          (onHornCuff ? champagneBright : diagFold ? champagneSilk : rubySilk)(x, y, z)
        );
      }
    }
  }
  // Bronze button-lock clasps sealing the twin horn-wrap cuffs below each horn aperture
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 9, 50, cz + 10, 1.8, 1.8, 1.6, warmBronze, MAT_METAL);
    g.ellipsoid(cx + s * 12, 56, cz + 7, 1.5, 1.8, 1.5, starGold, MAT_METAL);
  }

  // Row of 7 stamped star-gold coins & ruby gem brow fringe hanging solidly from front headband (y = 41..47)
  for (let k = -3; k <= 3; k += 1) {
    const deg = 90 + k * 14;
    const rad = (deg * Math.PI) / 180;
    const fx = cx + Math.round(Math.cos(rad) * 14.5);
    const fz = cz - 1 + Math.round(Math.sin(rad) * 14.2);
    g.box(fx - 1, 41, fz - 1, fx + 1, 45, fz + 1, starGold, MAT_METAL);
    if (k === 0) g.set(fx, 44, fz + 2, 0xff4b6e, MAT_GLOW);
  }

  // Extra-long embroidered coin-tassel scarf tails cascading down rear & left shoulder via drape() (y = 9..46)
  for (const [side, zOff, width] of [[-1, -2, 8], [1, -11, 7]]) {
    drape(
      g,
      width,
      36,
      (ix, iy) => {
        const u = ix / width;
        const t = iy / 36;
        const px = clampIdx(cx + side * (5 + ix + t * 5), 4, 59);
        const py = clampIdx(45 - iy, 6, 70);
        const pz = clampIdx(cz + zOff + Math.sin(t * Math.PI) * 3.5 + u * 2, 4, 51);
        return [px, py, pz];
      },
      (x, y, z) => {
        if (y <= 12) return starGold(x, y, z);
        if (y <= 15 || (x + y) % 6 === 0) return champagneBright(x, y, z);
        return side < 0 ? rubySilk(x, y, z) : rubyDeep(x, y, z);
      }
    );
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 14. c11_wdb_tiefling_crimson_festshawl
 * Hornkin Crimson-and-Gold Rose-Jacquard Woven Tassel Festival Shawl with Forked Tail Clearance.
 */
function buildHornkinCrimsonFestshawl(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x8a1f2e, 0xdca93e);
  const g = grid(80, 126, 46, 0.0084);
  const mahogany = paint('timber', 0x42211b);
  const crimsonSilk = paint('silk', priHex);
  const crimsonDeep = paint('silk', shadeColorHex(priHex, 0.68));
  const roseHighlight = paint('silk', shadeColorHex(priHex, 1.24));
  const goldWeave = paint('silk', secHex);
  const goldBright = paint('silk', shadeColorHex(secHex, 1.2));
  const starGold = paint('metal', 0xf0c252);

  const cx = 40;
  const cz = 23;

  // Mahogany & star-gold festival shawl stand (y = 0..122)
  stampTripodStand(g, cx, cz, 15, 121, 101, 20, mahogany, starGold);

  // Swallowtail twin-forked festival shawl back & shoulder wings via continuous drape() (y = 14..106)
  // Splits cleanly into twin forked swallowtails below y = 52 for unobstructed tail swing!
  for (const side of [-1, 1]) {
    drape(
      g,
      32,
      90,
      (ix, iy) => {
        const u = ix / 32;
        const t = iy / 90;
        const tailArchGap = t > 0.52 ? (t - 0.52) * 24 : 0;
        const outerSpan = 19 + t * 15;
        const xDist = tailArchGap + u * (outerSpan - tailArchGap);
        const forkPointDrop = Math.sin(u * Math.PI) * 5 * t;
        const pleat = Math.sin(u * Math.PI * 5) * (0.6 + t * 2.0);
        const wrapFront = u > 0.72 ? (u - 0.72) * 34 : 0;
        const px = clampIdx(cx + side * xDist, 4, 75);
        const py = clampIdx(105 - iy * 0.96 - forkPointDrop, 8, 120);
        const pz = clampIdx(cz - 4 - t * 10 + pleat + wrapFront, 4, 41);
        return [px, py, pz];
      },
      (x, y, z) => {
        // Woven golden macrame fringe border + rose-blossom jacquard motif
        const isFringe = y <= 18 || Math.abs(x - cx) >= 31 || (y < 52 && Math.abs(x - cx) <= 9);
        if (isFringe) return (x + y) % 2 === 0 ? goldBright(x, y, z) : goldWeave(x, y, z);
        const rxCell = Math.abs(x - cx) % 12;
        const ryCell = y % 12;
        const rosePetal = Math.hypot(rxCell - 6, ryCell - 6);
        if (rosePetal <= 2.2) return roseHighlight(x, y, z);
        if (rosePetal <= 3.6) return goldWeave(x, y, z);
        return crimsonSilk(x, y, z);
      }
    );
  }
  // Upper-back shawl yoke uniting both wings solidly above the y = 52 tail-clearance arch
  g.box(cx - 11, 56, cz - 7, cx + 11, 105, cz + 1, crimsonDeep);

  // Draped front V-shawl wrap & knotted golden macrame chest fringe via drape() (y = 66..107)
  drape(
    g,
    34,
    38,
    (ix, iy) => {
      const u = (ix - 17) / 17;
      const t = iy / 38;
      const vDrop = (1 - Math.abs(u)) * 18;
      const px = clampIdx(cx + u * (19 - t * 6), 6, 73);
      const py = clampIdx(106 - t * (20 + vDrop), 56, 118);
      const pz = clampIdx(cz + 6 + (1 - u * u) * 5 + t * 1.5, 16, 41);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 74 + Math.abs(x - cx) * 0.6 ? goldBright(x, y, z) : crimsonSilk(x, y, z))
  );

  // Sculpted golden rose-filigree chest brooch & glowing duskfire ruby
  g.ellipsoid(cx, 95, cz + 12, 3.6, 3.6, 1.8, starGold, MAT_METAL);
  g.ellipsoid(cx, 95, cz + 13, 1.6, 1.8, 1.3, 0xff3b5c, MAT_GLOW);

  return finalizeGarment(id, g, ctx);
}

/**
 * 15. c11_wdb_tiefling_starbias_waycoat
 * Hornkin Asymmetric Bias-Cut Crescent-and-Star Bronze-Buttoned Wayfarer Longcoat with Tailbone Relief.
 */
function buildHornkinStarbiasWaycoat(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x5c3058, 0xd69f3a);
  const g = grid(82, 122, 48, 0.0082);
  const mahogany = paint('timber', 0x42231b);
  const plumTwill = paint('silk', priHex);
  const plumDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const honeyLapel = paint('silk', secHex);
  const honeyBright = paint('silk', shadeColorHex(secHex, 1.2));
  const beltLeather = paint('silk', 0x362018);
  const warmBronze = paint('metal', 0xbd7e3c);
  const starGold = paint('metal', 0xf0c252);

  const cx = 41;
  const cz = 24;

  // Mahogany & bronze wayfarer coat stand (y = 0..118)
  stampTripodStand(g, cx, cz, 15, 117, 97, 19, mahogany, warmBronze);

  // Fitted plum-twill torso with asymmetric diagonal bias-cut front lapel (y = 48..101)
  for (let y = 48; y <= 101; y += 1) {
    const u = (y - 48) / 53;
    const rx = 13.0 + u * 8.2 + Math.sin(u * Math.PI) * 1.2;
    const rz = 8.2 + u * 2.4;
    // Diagonal seam sweeps from left shoulder (cx - 10 at y=101) to right hip (cx + 9 at y=48)
    const biasX = cx + Math.round(9 - u * 19);
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0) continue;
        if (d2 < 0.55) {
          g.set(x, y, z, plumDeep(x, y, z));
          continue;
        }
        const onFront = z > cz + rz * 0.5;
        const onBiasTrim = onFront && Math.abs(x - biasX) <= 2;
        const starStitch = onFront && x > biasX + 2 && (x + y) % 11 === 0;
        const col = onBiasTrim ? honeyBright : starStitch ? honeyLapel : x < biasX && onFront ? plumDeep : plumTwill;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // Five sculpted bronze crescent-and-star clasps arranged along the diagonal bias lapel!
  for (let k = 0; k < 5; k += 1) {
    const by = 54 + k * 10;
    const u = (by - 48) / 53;
    const bx = cx + Math.round(9 - u * 19);
    g.ellipsoid(bx, by, cz + 11, 2.0, 2.0, 1.4, k % 2 === 0 ? starGold : warmBronze, MAT_METAL);
  }

  // Asymmetric upturned highwayman wind-collar (y = 100..113) & flared cuff sleeves (y = 39..95)
  for (let deg = -20; deg <= 205; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const maxH = deg < 40 ? 12 : 9;
    for (let h = 0; h <= maxH; h += 1) {
      const px = cx + Math.round(Math.cos(rad) * (9.0 + h * 0.22));
      const pz = cz - Math.round(Math.sin(rad) * (7.4 + h * 0.18));
      g.box(px, 100 + h, pz, px + 1, 100 + h, pz + 1, h >= maxH - 2 ? honeyBright : plumTwill);
    }
  }
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 20, 98, cz, 5.4, 3.4, 8.8, s < 0 ? honeyLapel : plumTwill);
    for (let sy = 39; sy <= 93; sy += 1) {
      const t = (93 - sy) / 54;
      const sx = cx + s * (22 + Math.round(t * 7));
      const sr = 5.6 - t * 1.1 + (sy <= 47 ? 1.5 : 0);
      g.ellipsoid(sx, sy, cz, sr, 0.9, sr, sy <= 46 ? honeyLapel : plumTwill);
    }
  }

  // Wayfarer leather belt, bronze star-compass buckle & hip pouch (y = 45..51)
  stampEllipticBand(g, cx, cz, 45, 51, 14.5, 9.6, 3.0, beltLeather);
  g.box(cx - 4, 45, cz + 9, cx + 4, 51, cz + 12, warmBronze, MAT_METAL);
  g.ellipsoid(cx - 15, 43, cz + 2, 2.8, 5.0, 4.2, beltLeather);

  // Asymmetric bias-cut long front/side coattails via drape() (y = 16..47) with high-cropped rear tailbone relief arch!
  for (const side of [-1, 1]) {
    drape(
      g,
      20,
      30,
      (ix, iy) => {
        const u = ix / 20;
        const t = iy / 30;
        // Stops at 0.80*PI so rear center tailbone relief arch stays high-cropped at y = 45!
        const ang = (0.08 + u * 0.72) * Math.PI;
        const asymHem = side > 0 ? 16 + u * 10 : 22 + u * 8;
        const py = clampIdx(47 - t * (47 - asymHem), 8, 114);
        const rx = 14.0 + t * 6.8 + Math.sin(u * Math.PI * 3) * 1.4;
        const rz = 9.2 + t * 4.5;
        const px = clampIdx(cx + side * Math.sin(ang) * rx, 4, 77);
        const pz = clampIdx(cz + Math.cos(ang) * rz, 4, 43);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 22 || Math.abs(x - cx) <= 5 ? honeyBright(x, y, z) : plumTwill(x, y, z))
    );
  }
  g.box(cx - 10, 30, cz - 4, cx + 10, 47, cz + 6, plumDeep);

  return finalizeGarment(id, g, ctx);
}

/**
 * 16. c11_wdb_tiefling_bellchime_pleatskirt
 * Hornkin Bohemian Multi-Layered Pleated Dancer Skirt with Velvet Tail-Arch Window & Single-Connected Waist Bronze Bells.
 */
function buildHornkinBellchimePleatskirt(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0x9c263c, 0xd9922c);
  const g = grid(70, 108, 52, 0.0084);
  const bazaarWood = paint('timber', 0x45281c);
  const rubyPleat = paint('silk', priHex);
  const rubyDeep = paint('silk', shadeColorHex(priHex, 0.7));
  const amberVelvet = paint('silk', secHex);
  const amberBright = paint('silk', shadeColorHex(secHex, 1.22));
  const warmBronze = paint('metal', 0xc4833c);
  const starGold = paint('metal', 0xf2c454);

  const cx = 35;
  const cz = 26;

  // Bazaar carved walnut plinth & central mannequin core (y = 0..100)
  stampBevelPlinth(g, cx - 19, 0, cz - 15, cx + 19, 4, cz + 15, 4, bazaarWood);
  stampBevelPlinth(g, cx - 14, 4, cz - 11, cx + 14, 8, cz + 11, 3, rubyDeep);
  turnSpindle(g, cx, cz + 1, [[8, 6.5], [20, 5.5], [82, 6.5], [96, 8.0]], bazaarWood);

  // Embroidered bohemian hip-scarf waist girdle (y = 82..101)
  for (let y = 82; y <= 101; y += 1) {
    const isGoldPiping = y <= 84 || y >= 99 || y === 91;
    stampEllipticBand(g, cx, cz, y, y, 13.8, 10.2, 4.2, isGoldPiping ? amberBright : rubyDeep);
  }

  // Multi-tiered bias-cut bohemian pleated dancer skirt (solidly backed to inner petticoat + rear velvet tail-arch window!)
  const tiers = [
    { yTop: 83, yBot: 54, rTopX: 13.8, rBotX: 19.5, rTopZ: 10.2, rBotZ: 14.5, folds: 10, fill: rubyPleat },
    { yTop: 57, yBot: 31, rTopX: 18.0, rBotX: 24.0, rTopZ: 13.2, rBotZ: 17.8, folds: 12, fill: rubyDeep },
    { yTop: 34, yBot: 11, rTopX: 22.2, rBotX: 28.5, rTopZ: 16.5, rBotZ: 21.0, folds: 14, fill: rubyPleat },
  ];

  for (const tier of tiers) {
    const span = tier.yTop - tier.yBot;
    for (let y = tier.yBot; y <= tier.yTop; y += 1) {
      const t = (tier.yTop - y) / span;
      const baseRx = tier.rTopX + (tier.rBotX - tier.rTopX) * t;
      const baseRz = tier.rTopZ + (tier.rBotZ - tier.rTopZ) * t;
      const isAmberHem = y <= tier.yBot + 2;
      for (let dz = -Math.ceil(baseRz + 2); dz <= Math.ceil(baseRz + 2); dz += 1) {
        for (let dx = -Math.ceil(baseRx + 2); dx <= Math.ceil(baseRx + 2); dx += 1) {
          // Rear velvet-edged tail-arch cutout window (y = 60..82, dz < -3, |dx| <= 4)
          if (dz < -3 && y >= 60 && y <= 82 && Math.abs(dx) <= 4) continue;
          const ang = Math.atan2(dz / baseRz, dx / baseRx);
          const pleat = Math.sin(ang * tier.folds + t * 0.8) * (0.45 + t * 1.15);
          const rx = baseRx + pleat;
          const rz = baseRz + pleat;
          const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d2 > 1.0) continue;
          const nearTailWindow = dz < -3 && ((y >= 59 && y <= 83 && Math.abs(dx) === 5) || (y === 59 && Math.abs(dx) <= 5));
          const col = nearTailWindow || isAmberHem ? amberBright : (Math.floor(((ang + Math.PI) * 7)) % 2 === 0 ? tier.fill : amberVelvet);
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // Bohemian diagonal handkerchief-point overskirt hip swags via continuous drape() (y = 38..84)
  for (const side of [-1, 1]) {
    drape(
      g,
      20,
      42,
      (ix, iy) => {
        const u = ix / 20;
        const t = iy / 42;
        const ang = (0.15 + u * 0.65) * Math.PI;
        const pointDrop = Math.sin(u * Math.PI) * 8 * t;
        const rx = 14.2 + t * 8.5;
        const rz = 10.6 + t * 6.2;
        const px = clampIdx(cx + side * Math.sin(ang) * rx, 4, 65);
        const py = clampIdx(84 - iy * 0.85 - pointDrop, 12, 102);
        const pz = clampIdx(cz + Math.cos(ang) * rz, 4, 47);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 46 ? amberBright(x, y, z) : amberVelvet(x, y, z))
    );
  }

  // Braided bronze waist bell-chain & 10 sculpted warm-bronze chime bells solidly anchored around girdle (0 DISCONNECTED!)
  for (let k = 0; k < 10; k += 1) {
    const deg = 20 + k * 32;
    if (deg >= 245 && deg <= 295) continue;
    const rad = (deg * Math.PI) / 180;
    const bx = cx + Math.round(Math.cos(rad) * 14.5);
    const bz = cz + Math.round(Math.sin(rad) * 10.8);
    // Solid strap loop into waist + round bronze chime bell & clapper bead
    g.box(
      Math.min(bx, cx + Math.round(Math.cos(rad) * 12.5)),
      82,
      Math.min(bz, cz + Math.round(Math.sin(rad) * 9.2)),
      Math.max(bx, cx + Math.round(Math.cos(rad) * 12.5)),
      85,
      Math.max(bz, cz + Math.round(Math.sin(rad) * 9.2)),
      starGold,
      MAT_METAL
    );
    g.ellipsoid(bx, 79, bz, 2.0, 2.6, 2.0, k % 2 === 0 ? warmBronze : starGold, MAT_METAL);
  }
  // Lower hem bronze chime bells anchored directly into bottom hem at y = 12..15
  for (let k = 0; k < 8; k += 1) {
    const rad = ((22 + k * 45) * Math.PI) / 180;
    const hx = cx + Math.round(Math.cos(rad) * 28.0);
    const hz = cz + Math.round(Math.sin(rad) * 20.6);
    g.box(
      Math.min(hx, cx + Math.round(Math.cos(rad) * 25.0)),
      12,
      Math.min(hz, cz + Math.round(Math.sin(rad) * 18.0)),
      Math.max(hx, cx + Math.round(Math.cos(rad) * 25.0)),
      15,
      Math.max(hz, cz + Math.round(Math.sin(rad) * 18.0)),
      warmBronze,
      MAT_METAL
    );
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * GROUP E: SANDSEA CATKIN AGILE ATTIRE (ITEMS 17 - 18)
 * ========================================================================== */

/**
 * 17. c11_wdb_catfolk_earslot_hoodcape
 * Sandsea Catkin Top-Ear-Slotted Sunshield Hooded Shortcape on an oasis acacia bust stand (`Y >= 62`).
 */
function buildCatkinEarslotHoodcape(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0xb67a2e, 0xe6dfd0);
  const g = grid(70, 80, 56, 0.006);
  const acaciaWood = paint('timber', 0x5c3c24);
  const sandstone = paint('ashlar', 0xc2a882);
  const duneFleece = paint('silk', priHex);
  const duneDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const ivoryPiping = paint('silk', secHex);
  const ivoryBright = paint('silk', shadeColorHex(secHex, 1.12));
  const agedBrass = paint('metal', 0xcf9b3e);
  const starGold = paint('metal', 0xf0c252);

  const cx = 35;
  const cz = 28;

  // Oasis sandstone & acacia bust stand raising total height >= 75 cells (y = 0..64)
  stampBevelPlinth(g, cx - 18, 0, cz - 15, cx + 18, 4, cz + 15, 4, sandstone);
  stampBevelPlinth(g, cx - 13, 4, cz - 11, cx + 13, 7, cz + 11, 3, acaciaWood);
  turnSpindle(g, cx, cz - 1, [[7, 7.5], [14, 4.2], [38, 5.2], [50, 9.5], [62, 10.2]], acaciaWood);

  // Draped sunshield shoulder shortcape via continuous drape() (y = 14..47)
  drape(
    g,
    56,
    32,
    (ix, iy) => {
      const u = ix / 56;
      const t = iy / 32;
      const ang = (0.14 + u * 1.72) * Math.PI;
      const pleat = Math.sin(u * Math.PI * 8) * (0.6 + t * 1.6);
      const rx = 13.5 + t * 12.5 + pleat;
      const rz = 11.5 + t * 9.5 + pleat;
      const px = clampIdx(cx + Math.cos(ang) * rx, 4, 65);
      const py = clampIdx(46 - iy - Math.sin(u * Math.PI) * 2 * t, 8, 74);
      const pz = clampIdx(cz - 1 - Math.sin(ang) * rz, 4, 51);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 17 || (x + y) % 10 === 0 ? ivoryBright(x, y, z) : duneFleece(x, y, z))
  );
  g.box(cx - 10, 26, cz - 9, cx + 10, 47, cz + 6, duneDeep);

  // Peaked desert cowl hood (y = 44..75) with open shaded face aperture & TWIN TOP FELINE EAR SLOTS!
  for (let y = 44; y <= 75; y += 1) {
    const t = (y - 44) / 31;
    const rx = 14.0 * Math.sqrt(Math.max(0.18, 1 - Math.pow(t, 1.7) * 0.72));
    const rz = 14.5 * Math.sqrt(Math.max(0.18, 1 - Math.pow(t, 1.7) * 0.68));
    const zShift = cz - 1 - Math.round(Math.pow(t, 1.8) * 5);
    for (let z = Math.floor(zShift - rz - 1); z <= Math.ceil(zShift + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        // Open front shaded face window (y = 47..63, z > cz + 5, |x - cx| <= 7)
        if (y >= 47 && y <= 63 && z > cz + 5 && Math.abs(x - cx) <= 7) continue;

        // Twin upright feline ear rotation slots on hood roof (y >= 62, x near cx ± 8, z near cz - 1)
        const inLeftEar = y >= 62 && x >= cx - 11 && x <= cx - 5 && z >= cz - 4 && z <= cz + 3;
        const inRightEar = y >= 62 && x >= cx + 5 && x <= cx + 11 && z >= cz - 4 && z <= cz + 3;
        if (inLeftEar || inRightEar) continue;

        const d2 = Math.pow((x - cx) / Math.max(1, rx), 2) + Math.pow((z - zShift) / Math.max(1, rz), 2);
        if (d2 > 1.0 || (y < 69 && d2 < 0.54)) continue;

        const onFaceBrim = z >= cz + 5 && y >= 46 && y <= 65 && (Math.abs(x - cx) === 8 || y === 64);
        g.set(x, y, z, (onFaceBrim ? ivoryBright : duneFleece)(x, y, z));
      }
    }
  }

  // Raised 3D ivory-fleece & brass-riveted ear-slot reinforcement collars framing both feline ear apertures (y = 63..74)
  for (const s of [-1, 1]) {
    const ex0 = s < 0 ? cx - 12 : cx + 4;
    const ex1 = s < 0 ? cx - 4 : cx + 12;
    for (let y = 63; y <= 73; y += 1) {
      for (let z = cz - 5; z <= cz + 4; z += 1) {
        for (let x = ex0; x <= ex1; x += 1) {
          const insideAperture = x >= ex0 + 2 && x <= ex1 - 2 && z >= cz - 3 && z <= cz + 2;
          if (insideAperture) continue;
          // Slope down from outer corner like a feline ear guard
          if (y > 69 && Math.abs(x - (ex0 + ex1) * 0.5) < 2) continue;
          g.set(x, y, z, (y >= 71 ? ivoryBright : ivoryPiping)(x, y, z));
        }
      }
    }
    g.set(s < 0 ? ex0 : ex1, 66, cz + 4, agedBrass(cx, 66, cz + 4), MAT_METAL);
  }

  // Throat desert-compass brass & amber-glow clasp + twin braided ivory tassel cords
  g.ellipsoid(cx, 44, cz + 12, 3.4, 3.4, 1.8, starGold, MAT_METAL);
  g.ellipsoid(cx, 44, cz + 13, 1.6, 1.8, 1.3, 0xffb738, MAT_GLOW);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 2, 42, cz + 12],
        [cx + s * 5, 29, cz + 14],
        [cx + s * 6, 18, cz + 15],
      ],
      ivoryPiping,
      1,
      MAT_CLOTH
    );
    g.ellipsoid(cx + s * 6, 17, cz + 15, 1.6, 2.2, 1.6, agedBrass, MAT_METAL);
  }

  return finalizeGarment(id, g, ctx);
}

/**
 * 18. c11_wdb_catfolk_sandgauze_bloomers
 * Sandsea Catkin Tailport-Grommeted Gold-Ankle-Bangle Oasis Gauze Harem Bloomers.
 */
function buildCatkinSandgauzeBloomers(id, ctx) {
  const { priHex, secHex } = resolveDyes(ctx, 0xd8ceb6, 0x3a949c);
  const g = grid(72, 114, 48, 0.008);
  const sandstone = paint('ashlar', 0xc2a880);
  const acaciaWood = paint('timber', 0x593a22);
  const sandGauze = paint('silk', priHex);
  const gauzeShadow = paint('silk', shadeColorHex(priHex, 0.78));
  const oasisSilk = paint('silk', secHex);
  const oasisBright = paint('silk', shadeColorHex(secHex, 1.2));
  const starGold = paint('metal', 0xf2c454);
  const agedBrass = paint('metal', 0xcf9a3e);

  const cx = 36;
  const cz = 24;

  // Oasis carved sandstone plinth & twin internal leg-columns uniting both bloomers (y = 0..106)
  stampBevelPlinth(g, 9, 0, 8, 63, 5, 40, 3, sandstone);
  stampBevelPlinth(g, 13, 5, 11, 59, 9, 37, 2, acaciaWood);
  for (const lx of [24, 48]) {
    turnSpindle(g, lx, cz, [[9, 5.2], [14, 3.6], [32, 3.8], [86, 4.5]], acaciaWood);
  }

  // Wide turquoise-and-gold oasis hip sash (y = 85..109) with CINCHED FELINE TAIL-PORT AT REAR!
  for (let y = 85; y <= 109; y += 1) {
    const t = (y - 85) / 24;
    const rx = 19.5 - t * 2.4;
    const rz = 11.2 - t * 1.2;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        // Octagonal-stepped feline tail-port opening at center-back (z < cz - 5, hypot(x-cx, y-95) < 4.0)
        const tailDist = Math.hypot(x - cx, y - 95);
        if (z < cz - 5 && tailDist < 3.6) continue;

        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const d2 = nx * nx + nz * nz;
        if (d2 > 1.0 || d2 < 0.42) continue;

        const onTailGrommet = z < cz - 5 && tailDist >= 3.6 && tailDist <= 5.4;
        const isGoldBand = y === 86 || y === 108 || (y === 98 && (x + z) % 3 === 0);
        g.set(
          x,
          y,
          z,
          (onTailGrommet || isGoldBand ? starGold : oasisSilk)(x, y, z),
          onTailGrommet ? MAT_METAL : MAT_CLOTH
        );
      }
    }
  }
  g.box(22, 79, cz - 6, 50, 89, cz + 7, gauzeShadow);

  // Rear drawstring tail-port cord knots & front turquoise hip-scarf swag + gold sun-coin buckle
  g.ellipsoid(cx, 100, cz + 11, 3.8, 3.8, 1.8, starGold, MAT_METAL);
  g.set(cx, 100, cz + 13, 0x4bf5e6, MAT_GLOW);
  drape(
    g,
    24,
    22,
    (ix, iy) => {
      const u = (ix - 12) / 12;
      const t = iy / 22;
      const swagDrop = (1 - u * u) * 9 * t;
      const px = clampIdx(cx + u * 17 + 3, 8, 63);
      const py = clampIdx(95 - iy * 0.7 - swagDrop, 54, 106);
      const pz = clampIdx(cz + 10 + (1 - u * u) * 3, 14, 42);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 74 ? starGold(x, y, z) : oasisBright(x, y, z))
  );

  // Billowing airy sand-gauze harem lantern legs (y = 24..85) cinched into turquoise & double gold ankle-bangle cuffs (y = 12..24)
  for (const s of [-1, 1]) {
    const lx = cx + s * 12;

    // Turquoise brocade ankle cuff & twin forged star-gold ankle bangles (y = 12..25)
    for (let y = 12; y <= 25; y += 1) {
      const isGoldBangle = y === 13 || y === 14 || y === 23 || y === 24;
      stampEllipticBand(
        g,
        lx,
        cz,
        y,
        y,
        isGoldBangle ? 6.4 : 5.8,
        isGoldBangle ? 6.4 : 5.8,
        2.8,
        isGoldBangle ? starGold : oasisSilk,
        isGoldBangle ? MAT_METAL : MAT_CLOTH
      );
    }
    g.ellipsoid(lx + s * 6, 18, cz + 2, 1.6, 2.0, 2.0, agedBrass, MAT_METAL);

    // Voluminous gathered sand-gauze lantern bloomers billowing widest near lower calf/knee (y = 25..85)
    for (let y = 25; y <= 85; y += 1) {
      const u = (y - 25) / 60;
      // Harem bloomer silhouette: dramatic lower-leg puff (peak around u = 0.28)
      const puff = Math.sin(Math.pow(u, 0.58) * Math.PI);
      const rx = 6.2 + puff * 6.8;
      const rz = 6.2 + puff * 6.0;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - rx - 1); x <= Math.ceil(lx + rx + 1); x += 1) {
          const nx = (x - lx) / rx;
          const nz = (z - cz) / rz;
          const d2 = nx * nx + nz * nz;
          const pleatWave = Math.sin(Math.atan2(nz, nx) * 12) * 0.05;
          if (d2 > 0.96 + pleatWave || d2 < 0.3) continue;
          const inCrease = Math.sin(Math.atan2(nz, nx) * 12) < -0.35;
          const isSideEmb = s * nx > 0.84 && Math.abs(nz) < 0.28 && y % 5 <= 1;
          g.set(x, y, z, (isSideEmb ? oasisBright : inCrease ? gauzeShadow : sandGauze)(x, y, z));
        }
      }
    }
  }

  return finalizeGarment(id, g, ctx);
}

/* ============================================================================
 * PART 1 V3 REGISTRY & IDEMPOTENT UPGRADE ENTRYPOINT (18 GARMENTS)
 * ========================================================================== */

export const WARDROBE_17RACE_B_PART1_SPECS = Object.freeze({
  c11_wdb_drow_spidersilk_mantle: {
    build: buildNightkinSpidersilkMantle,
    vs: 0.0086,
    span: [65, 129, 31],
  },
  c11_wdb_drow_nightcap_tunic: {
    build: buildNightkinNightcapTunic,
    vs: 0.008,
    span: [65, 121, 25],
  },
  c11_wdb_drow_gloamcrystal_shadehat: {
    build: buildNightkinGloamcrystalShadehat,
    vs: 0.0056,
    span: [53, 75, 49],
  },
  c11_wdb_drow_cavern_split_skirt: {
    build: buildNightkinCavernSplitSkirt,
    vs: 0.0082,
    span: [53, 109, 37],
  },
  c11_wdb_duergar_riveted_fireapron: {
    build: buildDeepforgeRivetedFireapron,
    vs: 0.008,
    span: [45, 104, 35],
  },
  c11_wdb_duergar_obsidian_workcoat: {
    build: buildDeepforgeObsidianWorkcoat,
    vs: 0.0082,
    span: [75, 113, 31],
  },
  c11_wdb_duergar_deepmine_dustwrap: {
    build: buildDeepforgeDeepmineDustwrap,
    vs: 0.0054,
    span: [37, 69, 33],
  },
  c11_wdb_duergar_forge_ironboots: {
    build: buildDeepforgeForgeIronboots,
    vs: 0.0064,
    span: [61, 72, 46],
  },
  c11_wdb_dragonborn_scaleweave_robe: {
    build: buildDragonkinScaleweaveRobe,
    vs: 0.0098,
    span: [59, 104, 22],
  },
  c11_wdb_dragonborn_tailslit_kilt: {
    build: buildDragonkinTailslitKilt,
    vs: 0.0082,
    span: [49, 107, 37],
  },
  c11_wdb_dragonborn_brasscrest_mantle: {
    build: buildDragonkinBrasscrestMantle,
    vs: 0.0088,
    span: [71, 127, 29],
  },
  c11_wdb_dragonborn_flamegold_sash: {
    build: buildDragonkinFlamegoldSash,
    vs: 0.0062,
    span: [39, 80, 31],
  },
  c11_wdb_tiefling_hornwrap_headscarf: {
    build: buildHornkinHornwrapHeadscarf,
    vs: 0.0056,
    span: [37, 72, 31],
  },
  c11_wdb_tiefling_crimson_festshawl: {
    build: buildHornkinCrimsonFestshawl,
    vs: 0.0084,
    span: [69, 123, 32],
  },
  c11_wdb_tiefling_starbias_waycoat: {
    build: buildHornkinStarbiasWaycoat,
    vs: 0.0082,
    span: [71, 119, 25],
  },
  c11_wdb_tiefling_bellchime_pleatskirt: {
    build: buildHornkinBellchimePleatskirt,
    vs: 0.0084,
    span: [61, 102, 45],
  },
  c11_wdb_catfolk_earslot_hoodcape: {
    build: buildCatkinEarslotHoodcape,
    vs: 0.006,
    span: [52, 76, 45],
  },
  c11_wdb_catfolk_sandgauze_bloomers: {
    build: buildCatkinSandgauzeBloomers,
    vs: 0.008,
    span: [55, 110, 33],
  },
});

export function upgradeWardrobe17RaceBPart1Entry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const cfg = WARDROBE_17RACE_B_PART1_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
