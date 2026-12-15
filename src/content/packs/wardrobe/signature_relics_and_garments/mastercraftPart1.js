/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 04 Carbon-05 (Part 1 of 2):
 *   - 12 Nine-Polity heirloom signets, chronometers, medals, and talismans on bespoke appraisal stands
 *   - 4 Master-tailor ceremonial capes and cloaks on cultural atelier shoulder stands with multi-fold drapes
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { parseDyeHex } from './signatureVoxelMesher.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_gem';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function resolveGarmentDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defaultPri),
    secHex: parseDyeHex(rawSec, defaultSec),
  };
}

function finalizeExhibit(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

function stampChamferPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_MATTE) {
  for (let y = y0; y <= y1; y += 1) {
    const dyTop = y1 - y;
    const inset = dyTop < bevel ? bevel - dyTop : 0;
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

function stampTiltedDisc(
  g,
  cx,
  cy,
  cz,
  slope,
  zThickLo,
  zThickHi,
  rx,
  ry,
  rInnerRatio,
  colorFn,
  mat = MAT_MATTE
) {
  const xLo = Math.floor(cx - rx - 1);
  const xHi = Math.ceil(cx + rx + 1);
  const yLo = Math.floor(cy - ry - 1);
  const yHi = Math.ceil(cy + ry + 1);
  for (let y = yLo; y <= yHi; y += 1) {
    const dy = y - cy;
    const ny = dy / Math.max(0.5, ry);
    const zBase = Math.round(cz - dy * slope);
    for (let x = xLo; x <= xHi; x += 1) {
      const dx = x - cx;
      const nx = dx / Math.max(0.5, rx);
      const d2 = nx * nx + ny * ny;
      if (d2 > 1.0 || d2 < rInnerRatio * rInnerRatio) continue;
      for (let dz = zThickLo; dz <= zThickHi; dz += 1) {
        const z = zBase + dz;
        const col = typeof colorFn === 'function' ? colorFn(x, y, z, dx, dy, Math.sqrt(d2)) : colorFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function stampTiltedGear(g, cx, cy, cz, slope, radius, spokes, colorFn, mat = MAT_METAL) {
  const rInt = Math.ceil(radius + 2);
  for (let dy = -rInt; dy <= rInt; dy += 1) {
    const zBase = Math.round(cz - dy * slope);
    for (let dx = -rInt; dx <= rInt; dx += 1) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tooth = Math.cos(ang * (spokes * 3)) > 0.15 ? 1.15 : 0.0;
      const onRim = dist >= radius - 1.6 && dist <= radius + tooth;
      const onHub = dist <= 2.3;
      let onSpoke = false;
      if (dist < radius - 1.2 && dist > 1.8) {
        for (let s = 0; s < spokes; s += 1) {
          const sa = (s * Math.PI * 2) / spokes;
          const perp = Math.abs(-dx * Math.sin(sa) + dy * Math.cos(sa));
          const along = dx * Math.cos(sa) + dy * Math.sin(sa);
          if (along >= 0 && perp <= 0.95) {
            onSpoke = true;
            break;
          }
        }
      }
      if (onRim || onHub || onSpoke) {
        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        g.set(x, y, zBase, typeof colorFn === 'function' ? colorFn(x, y, zBase) : colorFn, mat);
        g.set(x, y, zBase + 1, typeof colorFn === 'function' ? colorFn(x, y, zBase + 1) : colorFn, mat);
      }
    }
  }
}

/* ==========================================================================
 * GROUP A: 12 NINE-POLITY HEIRLOOM SIGNETS, CHRONOMETERS, MEDALS & TALISMANS
 * ========================================================================== */

/**
 * 1. 青纹印章戒 (c9_sig_relic_veinsilver_signet_band)
 * Iron-bound black-walnut ring coffer with crimson velvet slot, octagonal red-gold &
 * hammered veinsilver wide signet ring, and 3D anvil + wheat-ember seal bezel.
 */
function buildVeinsilverSignetBand(id, ctx) {
  const g = grid(72, 62, 68, 0.0055);
  const walnut = paint('timber', 0x3b261b);
  const darkWalnut = paint('timber', 0x261710);
  const velvet = paint('silk', 0x7b1e2b);
  const creamSatin = paint('silk', 0xdfd2b8);
  const iron = paint('metal', 0x454d59);
  const veinsilver = paint('metal', 0x8ea7be);
  const redGold = paint('metal', 0xcf843a);
  const niello = paint('glaze', 0x222a35);

  // Corner feet + stepped black-walnut presentation coffer
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const fx = 36 + sx * 21;
      const fz = 36 + sz * 18;
      g.box(fx - 3, 0, fz - 3, fx + 3, 2, fz + 3, iron, MAT_METAL);
    }
  }
  stampChamferPlinth(g, 11, 2, 14, 61, 6, 58, 3, darkWalnut);
  stampChamferPlinth(g, 13, 7, 16, 59, 17, 56, 2, walnut);

  // Forged iron corner brackets & front clasp plate
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = sx < 0 ? 13 : 57;
      const bz = sz < 0 ? 16 : 54;
      g.box(bx, 7, bz, bx + 2, 17, bz + 2, iron, MAT_METAL);
    }
  }
  g.box(32, 10, 55, 40, 16, 57, redGold, MAT_METAL);
  g.box(35, 12, 57, 37, 14, 58, veinsilver, MAT_METAL);

  // Recessed burgundy velvet ring cushion with central presentation slot
  for (let z = 20; z <= 52; z += 1) {
    for (let x = 17; x <= 55; x += 1) {
      const dome = Math.round(
        3.5 *
          Math.max(0, 1 - Math.pow((x - 36) / 21, 2)) *
          Math.max(0, 1 - Math.pow((z - 37) / 18, 2))
      );
      const inSlot = Math.abs(x - 36) <= 9 && Math.abs(z - 38) <= 3;
      const topY = inSlot ? 15 : 17 + dome;
      g.box(x, 13, z, x, topY, z, inSlot ? shadeColorHex(0x4b0f18, 0.85) : velvet);
    }
  }

  // Open hinged coffer lid angled back at rear (-Z), lined with quilted cream satin
  for (let s = 0; s <= 26; s += 1) {
    const ly = 17 + s;
    const lz = 17 - Math.round(s * 0.42);
    for (let x = 14; x <= 58; x += 1) {
      const border = x <= 16 || x >= 56 || s <= 2 || s >= 24;
      g.box(x, ly, lz - 2, x, ly + 1, lz, walnut);
      if (!border) {
        const diamond = (x + s) % 6 === 0 || (x - s + 60) % 6 === 0;
        g.set(
          x,
          ly,
          lz + 1,
          diamond ? redGold(x, ly, lz + 1) : creamSatin(x, ly, lz + 1),
          diamond ? MAT_METAL : MAT_MATTE
        );
      }
    }
  }
  // Brass rear hinges connecting box and lid
  for (const hx of [21, 51]) {
    g.box(hx - 2, 15, 15, hx + 2, 19, 18, redGold, MAT_METAL);
  }

  // Heavy octagonal veinsilver signet ring seated upright in the velvet slot
  const rcx = 36;
  const rcy = 25;
  const rcz = 38;
  for (let deg = 0; deg < 360; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const octScale = 1 / Math.max(Math.abs(Math.cos(rad)), Math.abs(Math.sin(rad)), 0.78);
    const rMid = 9.5 * (0.78 + 0.22 * octScale);
    const px = Math.round(rcx + Math.cos(rad) * rMid);
    const py = Math.round(rcy + Math.sin(rad) * rMid);
    const shoulder = Math.sin(rad);
    const halfW = shoulder > 0.2 ? Math.round(4 + shoulder * 3) : 3;
    for (let dz = -halfW; dz <= halfW; dz += 1) {
      const isEdge = Math.abs(dz) === halfW;
      g.ellipsoid(
        px,
        py,
        rcz + dz,
        1.7,
        1.7,
        1.1,
        isEdge ? redGold : veinsilver,
        MAT_METAL
      );
    }
    // Red-gold comfort inner sleeve
    const ix = Math.round(rcx + Math.cos(rad) * (rMid - 1.8));
    const iy = Math.round(rcy + Math.sin(rad) * (rMid - 1.8));
    g.box(ix, iy, rcz - 2, ix, iy, rcz + 2, redGold, MAT_METAL);
  }

  // Stepped octagonal signet bezel table tilted slightly forward toward viewer (+Z)
  for (let zOff = -7; zOff <= 7; zOff += 1) {
    for (let xOff = -9; xOff <= 9; xOff += 1) {
      if (Math.abs(xOff) + Math.abs(zOff) > 13) continue;
      const bx = rcx + xOff;
      const bz = rcz + zOff;
      const by = 35 + Math.round(-zOff * 0.25);
      const onRim =
        Math.abs(xOff) >= 8 ||
        Math.abs(zOff) >= 6 ||
        Math.abs(xOff) + Math.abs(zOff) >= 12;
      g.box(bx, by - 2, bz, bx, by, bz, onRim ? redGold : niello, onRim ? MAT_METAL : MAT_MATTE);
    }
  }
  // Raised 3D anvil, crossed wheat stalks & glowing hearth ember on the bezel table
  g.box(32, 36, 37, 40, 37, 40, veinsilver, MAT_METAL);
  g.box(34, 35, 37, 38, 36, 40, veinsilver, MAT_METAL);
  g.box(30, 36, 38, 32, 37, 39, veinsilver, MAT_METAL);
  strand(g, [[31, 36, 35], [36, 37, 35], [41, 36, 35]], redGold, 0, MAT_METAL);
  g.box(35, 37, 38, 37, 38, 39, 0xff8c38, MAT_GLOW);

  return finalizeExhibit(id, g, ctx);
}

/**
 * 2. 琥珀虫指环 (c9_sig_relic_amber_beetle_band)
 * Sculpted forest burl-wood & moss-velvet plinth, entwined bronze vine-claw ring,
 * and layered honey-amber cabochon enclosing a metallic emerald beetle.
 */
function buildAmberBeetleBand(id, ctx) {
  const g = grid(68, 58, 64, 0.0055);
  const burl = paint('timber', 0x4f3321);
  const rootBark = paint('timber', 0x332015);
  const moss = paint('fur', 0x395834);
  const darkMoss = paint('fur', 0x243b22);
  const bronze = paint('metal', 0x8f6838);
  const brightGold = paint('metal', 0xd6a64c);
  const amberOuter = paint('glaze', 0xd98a26);
  const amberDeep = paint('glaze', 0xa65314);
  const beetleShell = paint('glaze', 0x1f8f5f);

  // Organic stepped burl-wood root base with spreading root lobes
  for (let y = 0; y <= 12; y += 1) {
    const rBase = 25 - y * 0.45;
    for (let z = 6; z <= 58; z += 1) {
      for (let x = 6; x <= 62; x += 1) {
        const dx = x - 34;
        const dz = z - 32;
        const ang = Math.atan2(dz, dx);
        const lobe = 2.6 * Math.sin(ang * 5 + 0.6) + 1.5 * Math.cos(ang * 3);
        const dist = Math.hypot(dx * 0.92, dz * 1.04);
        if (dist <= rBase + lobe) {
          g.set(x, y, z, y < 4 || dist > rBase - 1.5 ? rootBark(x, y, z) : burl(x, y, z));
        }
      }
    }
  }

  // Recessed moss-velvet cushion mound
  for (let z = 16; z <= 48; z += 1) {
    for (let x = 16; x <= 52; x += 1) {
      const nx = (x - 34) / 17;
      const nz = (z - 32) / 15;
      const r2 = nx * nx + nz * nz;
      if (r2 > 1.0) continue;
      const h = Math.round(5 * (1 - r2));
      const groove = Math.abs(x - 34) <= 8 && Math.abs(z - 32) <= 3;
      g.box(x, 12, z, x, groove ? 13 : 13 + h, z, groove ? darkMoss : moss);
    }
  }

  // Four curled bronze fern-frond corner ornaments on the burl rim
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      strand(
        g,
        [
          [34 + sx * 16, 12, 32 + sz * 13],
          [34 + sx * 20, 16, 32 + sz * 16],
          [34 + sx * 18, 19, 32 + sz * 14],
        ],
        bronze,
        1,
        MAT_METAL
      );
    }
  }

  // Entwined twin-vine antique bronze ring shank
  const rcx = 34;
  const rcy = 23;
  const rcz = 32;
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const twist = 1.6 * Math.sin(rad * 4);
    const x1 = Math.round(rcx + Math.cos(rad) * 9.5);
    const y1 = Math.round(rcy + Math.sin(rad) * 9.5);
    g.ellipsoid(x1, y1, Math.round(rcz + twist - 1.5), 1.6, 1.6, 1.4, bronze, MAT_METAL);
    g.ellipsoid(x1, y1, Math.round(rcz - twist + 1.5), 1.5, 1.5, 1.3, brightGold, MAT_METAL);
  }

  // Honey-amber domed oval cabochon seated on bronze leaf gallery
  g.ellipsoid(34, 33, 32, 11, 3, 9, bronze, MAT_METAL);
  for (let y = 33; y <= 44; y += 1) {
    for (let z = 22; z <= 42; z += 1) {
      for (let x = 22; x <= 46; x += 1) {
        const nx = (x - 34) / 11.2;
        const ny = (y - 34) / 9.2;
        const nz = (z - 32) / 8.8;
        const d2 = nx * nx + ny * ny + nz * nz;
        if (d2 > 1.0) continue;
        // Sculpted emerald-gold scarab beetle suspended in the upper-mid amber matrix
        const bx = (x - 34) / 3.8;
        const by = (y - 38) / 2.4;
        const bz = (z - 32) / 5.2;
        const inBeetle = bx * bx + by * by + bz * bz <= 1.0;
        if (inBeetle) {
          const seam = x === 34 || z === 35;
          g.set(
            x,
            y,
            z,
            seam ? brightGold(x, y, z) : beetleShell(x, y, z),
            seam ? MAT_METAL : MAT_GLOW
          );
        } else {
          const honeyCol =
            d2 < 0.48
              ? 0xffbe3d
              : ny > 0.35
                ? amberOuter(x, y, z)
                : amberDeep(x, y, z);
          g.set(x, y, z, honeyCol, d2 < 0.32 ? MAT_GLOW : MAT_MATTE);
        }
      }
    }
  }

  // Four sculpted bronze vine-claw prongs clasping the cabochon shoulders
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      strand(
        g,
        [
          [34 + sx * 9, 32, 32 + sz * 7],
          [34 + sx * 11, 37, 32 + sz * 8],
          [34 + sx * 8, 42, 32 + sz * 6],
        ],
        brightGold,
        1,
        MAT_METAL
      );
    }
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 3. 双海螺金戒 (c9_sig_relic_twin_conch_gold_band)
 * Scalloped pearl-oyster shell display stand on sea-wave driftwood base, twisted red-gold
 * double ring shank, and twin opposing spiral pink-ivory sea conches framing an aquamarine pearl.
 */
function buildTwinConchGoldBand(id, ctx) {
  const g = grid(72, 62, 66, 0.0055);
  const driftwood = paint('timber', 0x5c4738);
  const nacre = paint('glaze', 0xeae4dc);
  const shellPink = paint('glaze', 0xdca596);
  const shellCoral = paint('glaze', 0xc27567);
  const navyVelvet = paint('silk', 0x1d3554);
  const redGold = paint('metal', 0xd68942);
  const paleGold = paint('metal', 0xe8c16d);

  // Carved sea-wave driftwood & brass base
  stampChamferPlinth(g, 14, 0, 16, 58, 5, 52, 3, driftwood);
  g.ellipsoid(36, 7, 34, 18, 3, 14, redGold, MAT_METAL);

  // Lower pearl-oyster half-shell dish with ribbed fan ridges
  for (let z = 16; z <= 54; z += 1) {
    for (let x = 12; x <= 60; x += 1) {
      const dx = x - 36;
      const dz = z - 22;
      const dist = Math.hypot(dx * 0.88, dz);
      if (dz < -2 || dist > 30) continue;
      const ang = Math.atan2(dx, Math.max(1, dz));
      const rib = Math.round(1.4 * Math.cos(ang * 11));
      const dishY = 8 + Math.round(Math.pow(dist / 30, 1.8) * 6) + (dist > 22 ? rib : 0);
      g.box(x, 7, z, x, dishY, z, dist > 25 ? shellPink : nacre);
    }
  }

  // Raised scalloped rear pearl-shell valve canopy (-Z)
  for (let s = 0; s <= 34; s += 1) {
    const sy = 9 + s;
    const sz = 18 - Math.round(s * 0.24) + Math.round(Math.pow(s / 34, 2) * 4);
    const halfSpan = Math.round(8 + Math.sin((s / 34) * Math.PI * 0.82) * 16);
    for (let dx = -halfSpan; dx <= halfSpan; dx += 1) {
      const rib = Math.round(1.3 * Math.cos((dx / Math.max(4, halfSpan)) * Math.PI * 4.5));
      const outer = Math.abs(dx) >= halfSpan - 2 || s >= 32;
      g.box(36 + dx, sy, sz + rib - 1, 36 + dx, sy, sz + rib + 1, outer ? shellPink : nacre);
    }
  }
  g.box(28, 7, 16, 44, 12, 21, redGold, MAT_METAL);

  // Deep-navy velvet ring pillow nestled in the lower oyster shell
  for (let z = 24; z <= 46; z += 1) {
    for (let x = 22; x <= 50; x += 1) {
      const nx = (x - 36) / 14;
      const nz = (z - 35) / 11;
      if (nx * nx + nz * nz > 1.0) continue;
      const h = Math.round(5 * (1 - nx * nx - nz * nz));
      const slot = Math.abs(x - 36) <= 8 && Math.abs(z - 35) <= 2;
      g.box(x, 9, z, x, slot ? 11 : 12 + h, z, navyVelvet);
    }
  }

  // Double-braided red-gold & pale-gold ring band
  const rcx = 36;
  const rcy = 22;
  const rcz = 35;
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const braid = 1.5 * Math.cos(rad * 6);
    const px = Math.round(rcx + Math.cos(rad) * 9);
    const py = Math.round(rcy + Math.sin(rad) * 9);
    g.ellipsoid(px, py, Math.round(rcz - 1.4 + braid * 0.6), 1.5, 1.5, 1.2, redGold, MAT_METAL);
    g.ellipsoid(px, py, Math.round(rcz + 1.4 - braid * 0.6), 1.5, 1.5, 1.2, paleGold, MAT_METAL);
  }

  // Twin opposing spiral sea-conches crowning the ring + central aquamarine pearl
  for (const dir of [-1, 1]) {
    for (let t = 0; t <= 14; t += 1) {
      const rWhorl = Math.max(1.2, 4.6 - t * 0.26);
      const wx = rcx + dir * (3 + t);
      const wy = 32 + Math.round(Math.sin(t * 0.45) * 0.8);
      const wz = rcz + Math.round(Math.cos(t * 0.8) * 0.8);
      const col = t % 3 === 0 ? shellCoral : t % 2 === 0 ? shellPink : nacre;
      g.ellipsoid(wx, wy, wz, 1.4, rWhorl, rWhorl, col);
      if (t % 4 === 1) {
        g.set(wx, Math.round(wy + rWhorl), wz, paleGold(wx, wy, wz), MAT_METAL);
      }
    }
  }
  g.ellipsoid(rcx, 33, rcz, 3.2, 3.2, 3.2, paleGold, MAT_METAL);
  g.ellipsoid(rcx, 34, rcz + 1, 2.4, 2.6, 2.4, 0x6be8e0, MAT_GLOW);

  return finalizeExhibit(id, g, ctx);
}

/**
 * 4. 潮汐银怀表 (c9_sig_relic_tidal_silver_watch)
 * Anchor-inlaid oiled-teak navigator easel stand, chased sterling-silver deck watch,
 * deep-blue starry tidal & moonphase subdials, brass seconds wheel, and draped silver fob chain.
 */
function buildTidalSilverWatch(id, ctx) {
  const g = grid(72, 74, 64, 0.0055);
  const teak = paint('timber', 0x5c3c24);
  const darkTeak = paint('timber', 0x3b2415);
  const navyFelt = paint('silk', 0x182b45);
  const silver = paint('metal', 0xc9d4e0);
  const darkSilver = paint('metal', 0x7a8899);
  const brass = paint('metal', 0xd1a247);
  const dialBlue = paint('glaze', 0x16335c);

  // Oiled-teak navigator plinth with front chain tray & rear easel A-frame
  stampChamferPlinth(g, 10, 0, 12, 62, 6, 56, 3, darkTeak);
  stampChamferPlinth(g, 13, 6, 15, 59, 10, 53, 2, teak);
  g.box(17, 9, 36, 55, 10, 50, navyFelt);

  // Slanted teak easel backrest & rear support strut
  const slope = 0.28;
  for (let dy = 0; dy <= 44; dy += 1) {
    const y = 10 + dy;
    const zBack = Math.round(33 - dy * slope);
    const halfW = Math.round(20 - dy * 0.14);
    g.box(36 - halfW, y, zBack - 3, 36 + halfW, y, zBack - 1, dy % 9 === 0 ? darkTeak : teak);
  }
  // Lower easel cradle ledge
  g.box(20, 10, 31, 52, 14, 38, teak);
  g.box(22, 13, 33, 50, 15, 37, navyFelt);
  // Rear diagonal brace connecting backrest to plinth
  for (let t = 0; t <= 28; t += 1) {
    const by = 10 + t;
    const bz = 17 + Math.round(t * 0.18);
    g.box(32, by, bz, 40, by + 1, bz + 3, darkTeak);
  }

  // Brass corner anchor inlays on front tray
  for (const sx of [-1, 1]) {
    const ax = 36 + sx * 18;
    g.box(ax - 1, 10, 44, ax + 1, 11, 50, brass, MAT_METAL);
    g.box(ax - 3, 10, 48, ax + 3, 11, 49, brass, MAT_METAL);
  }

  // Chased sterling-silver pocket watch case reclining on easel
  const wcx = 36;
  const wcy = 32;
  const wcz = 31;
  // Solid silver backplate + chased outer bezel
  stampTiltedDisc(g, wcx, wcy, wcz, slope, -1, 2, 19, 19, 0.0, darkSilver, MAT_METAL);
  stampTiltedDisc(g, wcx, wcy, wcz, slope, 2, 5, 19, 19, 0.83, silver, MAT_METAL);

  // Deep-blue starry tidal enamel dial face
  stampTiltedDisc(
    g,
    wcx,
    wcy,
    wcz,
    slope,
    2,
    3,
    16,
    16,
    0.0,
    (x, y, z, dx, dy, rNorm) => {
      // Upper moonphase aperture
      if (dy >= 4 && dy <= 10 && Math.abs(dx) <= 6 && Math.hypot(dx, dy - 6) <= 5.5) {
        return dx + dy > 6 ? 0xf3dfb2 : 0x0d1b33;
      }
      // Lower tidal & seconds subdials
      if (Math.hypot(dx + 6, dy + 4) <= 4.2 || Math.hypot(dx - 6, dy + 4) <= 4.2) {
        return 0x244e7d;
      }
      if (rNorm > 0.86) return 0xd8e4f0;
      return dialBlue(x, y, z);
    },
    MAT_MATTE
  );

  // 12 sterling hour pips, luminous moon disc, brass subdial rings & watch hands
  for (let h = 0; h < 12; h += 1) {
    const a = (h * Math.PI) / 6;
    const hx = Math.round(wcx + Math.cos(a) * 13.5);
    const hy = Math.round(wcy + Math.sin(a) * 13.5);
    const hz = Math.round(wcz - (hy - wcy) * slope) + 4;
    g.set(hx, hy, hz, h % 3 === 0 ? brass(hx, hy, hz) : silver(hx, hy, hz), MAT_METAL);
  }
  g.ellipsoid(wcx + 2, wcy + 7, Math.round(wcz - 7 * slope) + 4, 2.2, 2.2, 1.2, 0xfff0b8, MAT_GLOW);
  strand(
    g,
    [
      [wcx, wcy, wcz + 4],
      [wcx - 7, wcy + 8, Math.round(wcz - 8 * slope) + 4],
    ],
    silver,
    0,
    MAT_METAL
  );
  strand(
    g,
    [
      [wcx, wcy, wcz + 4],
      [wcx + 10, wcy + 3, Math.round(wcz - 3 * slope) + 4],
    ],
    brass,
    0,
    MAT_METAL
  );
  g.ellipsoid(wcx, wcy, wcz + 4, 1.6, 1.6, 1.2, brass, MAT_METAL);

  // Top knurled crown + oval sterling bow ring
  const topZ = Math.round(wcz - 21 * slope);
  g.box(34, 51, topZ, 38, 55, topZ + 3, brass, MAT_METAL);
  for (let deg = 0; deg < 360; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    const bx = Math.round(36 + Math.cos(rad) * 5.5);
    const by = Math.round(58 + Math.sin(rad) * 4.5);
    const bz = Math.round(topZ + 1 - (by - 53) * 0.2);
    g.ellipsoid(bx, by, bz, 1.1, 1.1, 1.1, silver, MAT_METAL);
  }

  // Draped sterling fob chain sweeping from top bow down to front tray with miniature silver anchor
  strand(
    g,
    [
      [41, 57, topZ + 2],
      [50, 42, 31],
      [52, 24, 39],
      [47, 12, 44],
      [36, 11, 46],
      [27, 11, 44],
    ],
    silver,
    1,
    MAT_METAL
  );
  g.box(23, 11, 42, 28, 12, 46, brass, MAT_METAL);

  return finalizeExhibit(id, g, ctx);
}

/**
 * 5. 镂空星铜表 (c9_sig_relic_openwork_astral_watch)
 * Lapis-lazuli star-chart plinth with brass caliper cradle, skeletonized red-copper watch
 * case revealing multi-layer meshing astral gear train, S-bridge, and ruby/sapphire pivot jewels.
 */
function buildOpenworkAstralWatch(id, ctx) {
  const g = grid(74, 76, 60, 0.0055);
  const lapis = paint('glaze', 0x1b3468);
  const darkObsidian = paint('ashlar', 0x1c202b);
  const redCopper = paint('metal', 0xc2653c);
  const giltBrass = paint('metal', 0xdca946);
  const bluedSteel = paint('metal', 0x456994);

  // Octagonal lapis-lazuli star-chart plinth with inlaid gilt meridian bands
  stampChamferPlinth(g, 12, 0, 12, 62, 6, 48, 4, darkObsidian);
  stampChamferPlinth(g, 15, 6, 15, 59, 12, 45, 3, lapis);
  g.box(15, 9, 29, 59, 10, 31, giltBrass, MAT_METAL);
  g.box(36, 9, 15, 38, 10, 45, giltBrass, MAT_METAL);

  // Twin curved brass caliper cradle arms rising from plinth to hold the skeleton watch upright
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [37 + sx * 12, 12, 30],
        [37 + sx * 20, 22, 30],
        [37 + sx * 22, 36, 30],
        [37 + sx * 20, 46, 30],
      ],
      giltBrass,
      1.6,
      MAT_METAL
    );
  }
  // Central brass pedestal saddle supporting bottom of watch case
  g.box(32, 12, 27, 42, 19, 33, giltBrass, MAT_METAL);

  // Skeletonized red-copper outer watch case ring (vertical exhibition orientation, slope = 0)
  const wcx = 37;
  const wcy = 37;
  const wcz = 30;
  stampTiltedDisc(g, wcx, wcy, wcz, 0, -3, 3, 20, 20, 0.80, redCopper, MAT_METAL);
  // Inner gilt chapter ring with 12 zodiac star tabs
  stampTiltedDisc(g, wcx, wcy, wcz, 0, -1, 2, 17, 17, 0.82, giltBrass, MAT_METAL);
  for (let h = 0; h < 12; h += 1) {
    const a = (h * Math.PI) / 6;
    const tx = Math.round(wcx + Math.cos(a) * 14.5);
    const ty = Math.round(wcy + Math.sin(a) * 14.5);
    g.box(tx - 1, ty - 1, wcz - 1, tx + 1, ty + 1, wcz + 2, giltBrass, MAT_METAL);
  }

  // Openwork lattice back-spider (leaving real see-through apertures between astral bridges!)
  for (let s = 0; s < 6; s += 1) {
    const a = (s * Math.PI) / 3 + 0.25;
    strand(
      g,
      [
        [wcx, wcy, wcz - 2],
        [Math.round(wcx + Math.cos(a) * 16), Math.round(wcy + Math.sin(a) * 16), wcz - 2],
      ],
      bluedSteel,
      0,
      MAT_METAL
    );
  }

  // Multi-layer meshing astral gear train inside the openwork cavity
  stampTiltedGear(g, wcx - 5, wcy + 4, wcz - 1, 0, 7.5, 5, giltBrass, MAT_METAL);
  stampTiltedGear(g, wcx + 6, wcy - 4, wcz, 0, 6.5, 6, redCopper, MAT_METAL);
  stampTiltedGear(g, wcx - 3, wcy - 7, wcz + 1, 0, 5.2, 4, bluedSteel, MAT_METAL);

  // Sweeping S-curved tourbillon bridge across the front + glowing ruby/sapphire pivot jewels
  strand(
    g,
    [
      [wcx - 14, wcy - 6, wcz + 2],
      [wcx - 5, wcy + 4, wcz + 2],
      [wcx + 6, wcy - 4, wcz + 2],
      [wcx + 14, wcy + 6, wcz + 2],
    ],
    giltBrass,
    1,
    MAT_METAL
  );
  g.ellipsoid(wcx - 5, wcy + 4, wcz + 2, 1.5, 1.5, 1.2, 0xff3366, MAT_GLOW);
  g.ellipsoid(wcx + 6, wcy - 4, wcz + 2, 1.5, 1.5, 1.2, 0x3ad4ff, MAT_GLOW);
  g.ellipsoid(wcx, wcy, wcz + 3, 1.8, 1.8, 1.2, 0xffc84a, MAT_GLOW);

  // Blued-steel celestial pointer hands
  strand(g, [[wcx, wcy, wcz + 3], [wcx + 4, wcy + 11, wcz + 3]], bluedSteel, 0, MAT_METAL);
  strand(g, [[wcx, wcy, wcz + 3], [wcx - 10, wcy + 2, wcz + 3]], giltBrass, 0, MAT_METAL);

  // Top fluted red-copper pendant neck, winding crown & astral bow ring
  g.box(35, 56, 28, 39, 61, 32, redCopper, MAT_METAL);
  g.ellipsoid(37, 62, 30, 3.2, 2.2, 2.4, giltBrass, MAT_METAL);
  for (let deg = 0; deg < 360; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(37 + Math.cos(rad) * 5.5),
      Math.round(66 + Math.sin(rad) * 4.5),
      30,
      1.1,
      1.1,
      1.1,
      redCopper,
      MAT_METAL
    );
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 6. 八音报时表 (c9_sig_relic_chime_repeater_watch)
 * Hinged crimson-velvet & rosewood acoustic horology box, heavy 18k-gold minute-repeater watch
 * with flank slide-trigger, grand-feu enamel dial, perimeter gong & twin steel chime hammers.
 */
function buildChimeRepeaterWatch(id, ctx) {
  const g = grid(74, 68, 66, 0.0055);
  const rosewood = paint('timber', 0x4b1f1a);
  const spruceSoundboard = paint('timber', 0xc99c62);
  const crimsonVelvet = paint('silk', 0x8a1c2b);
  const gold = paint('metal', 0xdca63e);
  const deepGold = paint('metal', 0xa67422);
  const chimeSteel = paint('metal', 0xcfd7e3);
  const enamel = paint('plaster', 0xf3ead8);

  // Rosewood acoustic resonator presentation box with spruce soundboard slot
  stampChamferPlinth(g, 10, 0, 12, 64, 5, 56, 3, rosewood);
  g.box(12, 5, 14, 62, 15, 54, rosewood);
  g.box(16, 12, 18, 58, 16, 50, crimsonVelvet);
  // Acoustic spruce sound-well ring in front tray
  for (let z = 34; z <= 48; z += 1) {
    for (let x = 22; x <= 52; x += 1) {
      const r = Math.hypot((x - 37) * 0.8, z - 41);
      if (r <= 10) {
        g.box(x, 13, z, x, r > 8 ? 16 : 14, z, spruceSoundboard);
      }
    }
  }

  // Angled velvet-upholstered watch cradle backrest + low hinged rosewood back wall
  const slope = 0.34;
  for (let dy = 0; dy <= 34; dy += 1) {
    const y = 15 + dy;
    const zBack = Math.round(32 - dy * slope);
    g.box(16, y, zBack - 4, 58, y, zBack - 2, rosewood);
    if (dy <= 30) {
      g.box(19, y, zBack - 1, 55, y, zBack, crimsonVelvet);
    }
  }
  // Brass corner clasps on box
  for (const sx of [-1, 1]) {
    const bx = sx < 0 ? 12 : 60;
    g.box(bx, 5, 52, bx + 2, 15, 54, gold, MAT_METAL);
    g.box(bx, 5, 14, bx + 2, 15, 16, gold, MAT_METAL);
  }

  // Heavy 18k-gold minute-repeater watch reclining against velvet backrest
  const wcx = 37;
  const wcy = 32;
  const wcz = 31;
  stampTiltedDisc(g, wcx, wcy, wcz, slope, -2, 2, 19, 19, 0.0, deepGold, MAT_METAL);
  stampTiltedDisc(g, wcx, wcy, wcz, slope, 2, 5, 19, 19, 0.84, gold, MAT_METAL);

  // Characteristic left-flank curved minute-repeater slide trigger lever
  for (let deg = 155; deg <= 215; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const lx = Math.round(wcx + Math.cos(rad) * 20.5);
    const ly = Math.round(wcy + Math.sin(rad) * 20.5);
    const lz = Math.round(wcz - (ly - wcy) * slope) + 1;
    g.ellipsoid(lx, ly, lz, 1.5, 1.5, 1.6, chimeSteel, MAT_METAL);
  }

  // Recessed acoustic gong channel around perimeter + eccentric upper grand-feu ivory enamel dial
  stampTiltedDisc(g, wcx, wcy, wcz, slope, 2, 3, 15.8, 15.8, 0.72, chimeSteel, MAT_METAL);
  stampTiltedDisc(g, wcx, wcy + 3, wcz - 1, slope, 3, 4, 11.5, 11.5, 0.0, enamel, MAT_MATTE);
  stampTiltedDisc(g, wcx, wcy + 3, wcz - 1, slope, 4, 4, 11.8, 11.8, 0.88, gold, MAT_METAL);

  // Twin polished steel chime hammers in lower acoustic window (-Y side of dial)
  for (const sx of [-1, 1]) {
    const hx = wcx + sx * 5;
    const hy = wcy - 10;
    const hz = Math.round(wcz - (hy - wcy) * slope) + 3;
    g.box(hx - 2, hy - 1, hz, hx + 2, hy + 2, hz + 1, chimeSteel, MAT_METAL);
    strand(g, [[hx, hy, hz + 1], [wcx + sx * 9, hy + 3, hz + 1]], gold, 0, MAT_METAL);
    g.set(wcx + sx * 9, hy + 3, hz + 1, 0xff4466, MAT_GLOW);
  }

  // Blued-steel hands on upper enamel dial
  const dcy = wcy + 3;
  const dcz = Math.round(wcz - 3 * slope) + 4;
  strand(g, [[wcx, dcy, dcz + 1], [wcx - 5, dcy + 6, dcz - 1]], 0x223d66, 0, MAT_METAL);
  strand(g, [[wcx, dcy, dcz + 1], [wcx + 7, dcy + 2, dcz]], 0x223d66, 0, MAT_METAL);

  // Top gold crown & bow + coiled gold fob chain in front spruce tray
  const topZ = Math.round(wcz - 20 * slope);
  g.box(35, 51, topZ, 39, 55, topZ + 3, gold, MAT_METAL);
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(37 + Math.cos(rad) * 5),
      Math.round(57 + Math.sin(rad) * 4),
      topZ + 1,
      1.1,
      1.1,
      1.1,
      gold,
      MAT_METAL
    );
  }
  for (let deg = 0; deg < 320; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const cx = Math.round(37 + Math.cos(rad) * 8);
    const cz = Math.round(41 + Math.sin(rad) * 5);
    g.ellipsoid(cx, 15, cz, 1.1, 1.0, 1.1, gold, MAT_METAL);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 7. 先驱铁徽章 (c9_sig_relic_pioneer_iron_badge)
 * Carved white-oak easel display plaque, two-tone harvest-gold & crimson pleated ribbon,
 * and forged meteor-iron heater-cross medal with raised pickaxe, wheat-ear & dawn-star relief.
 */
function buildPioneerIronBadge(id, ctx) {
  const g = grid(68, 76, 56, 0.0055);
  const whiteOak = paint('timber', 0x855e3b);
  const darkOak = paint('timber', 0x543821);
  const charcoalFelt = paint('silk', 0x282c34);
  const ribbonCrimson = paint('silk', 0x992b2b);
  const ribbonGold = paint('silk', 0xd6a53e);
  const meteorIron = paint('metal', 0x4c5563);
  const silverEdge = paint('metal', 0xbac5d4);
  const brass = paint('metal', 0xd4a445);

  // White-oak easel base & brass honor nameplate
  stampChamferPlinth(g, 10, 0, 12, 58, 6, 46, 3, darkOak);
  g.box(22, 3, 45, 46, 6, 47, brass, MAT_METAL);

  // Slanted oak display plaque with dark-felt recessed field & rear easel strut
  const slope = 0.24;
  for (let dy = 0; dy <= 58; dy += 1) {
    const y = 6 + dy;
    const zBase = Math.round(36 - dy * slope);
    const topArch = dy > 48 ? Math.round((dy - 48) * 1.1) : 0;
    const xLo = 13 + topArch;
    const xHi = 55 - topArch;
    for (let x = xLo; x <= xHi; x += 1) {
      const frame = x <= xLo + 3 || x >= xHi - 3 || dy <= 3 || dy >= 55;
      g.box(x, y, zBase - 3, x, y, zBase - 1, frame ? whiteOak : darkOak);
      g.set(x, y, zBase, frame ? whiteOak(x, y, zBase) : charcoalFelt(x, y, zBase));
    }
  }
  // Rear A-frame easel prop leg
  for (let t = 0; t <= 38; t += 1) {
    const py = 6 + t;
    const pz = 15 + Math.round(t * 0.2);
    g.box(30, py, pz, 38, py + 1, pz + 3, darkOak);
  }

  // Top forged-iron suspension pin bar + two-tone V-tapered pleated grosgrain ribbon
  const topPinZ = Math.round(36 - 50 * slope) + 2;
  g.box(23, 55, topPinZ - 1, 45, 58, topPinZ + 2, meteorIron, MAT_METAL);
  g.box(22, 56, topPinZ, 24, 57, topPinZ + 3, brass, MAT_METAL);
  g.box(44, 56, topPinZ, 46, 57, topPinZ + 3, brass, MAT_METAL);

  for (let ry = 38; ry <= 55; ry += 1) {
    const t = (55 - ry) / 17;
    const halfW = Math.round(10 - t * 5.5);
    const rz = Math.round(36 - (ry - 6) * slope) + 2;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const pleat = Math.round(Math.cos(dx * 0.9) * 0.6);
      const stripe = Math.abs(dx) >= halfW - 2 ? ribbonGold : ribbonCrimson;
      g.box(34 + dx, ry, rz, 34 + dx, ry, rz + 1 + pleat, stripe);
    }
  }
  // Suspension jump-ring linking ribbon bottom to iron medal
  g.ellipsoid(34, 37, Math.round(36 - 31 * slope) + 3, 2.5, 2.5, 1.6, silverEdge, MAT_METAL);

  // Forged meteor-iron heater-shield & Maltese-cross composite medal (cy = 24)
  const mcx = 34;
  const mcy = 24;
  for (let dy = -13; dy <= 12; dy += 1) {
    const y = mcy + dy;
    const mz = Math.round(36 - (y - 6) * slope) + 1;
    const shieldHalfW = dy >= 0 ? 11 : Math.max(1, Math.round(11 * (1 + dy / 14)));
    for (let dx = -14; dx <= 14; dx += 1) {
      const inShield = Math.abs(dx) <= shieldHalfW && dy >= -12 && dy <= 10;
      const inCrossH = Math.abs(dy) <= 4 && Math.abs(dx) <= 13;
      const inCrossV = Math.abs(dx) <= 4 && Math.abs(dy) <= 13;
      if (!inShield && !inCrossH && !inCrossV) continue;
      const isBorder =
        Math.abs(dx) >= shieldHalfW - 1 ||
        dy === 10 ||
        Math.abs(dx) >= 12 ||
        Math.abs(dy) >= 12;
      g.box(
        mcx + dx,
        y,
        mz,
        mcx + dx,
        y,
        mz + 3,
        isBorder ? silverEdge : meteorIron,
        MAT_METAL
      );
    }
  }

  // Raised high-relief crossed pioneer pickaxe, golden wheat ears & glowing dawn star
  const rZ = (y) => Math.round(36 - (y - 6) * slope) + 5;
  strand(g, [[28, 18, rZ(18)], [40, 30, rZ(30)]], brass, 1, MAT_METAL);
  strand(g, [[36, 32, rZ(32)], [40, 30, rZ(30)], [42, 26, rZ(26)]], silverEdge, 1, MAT_METAL);
  strand(g, [[40, 18, rZ(18)], [28, 30, rZ(30)]], brass, 1, MAT_METAL);
  g.ellipsoid(34, 29, rZ(29) + 1, 2.2, 2.2, 1.3, 0xffcc4d, MAT_GLOW);

  return finalizeExhibit(id, g, ctx);
}

/**
 * 8. 通商金徽记 (c9_sig_relic_freeport_trade_emblem)
 * Sea-teal velvet & mahogany admiralty frame stand, eight-pointed compass wind-rose
 * gold-and-silver cloisonne emblem, caravel & merchant-scale relief, and twin anchor chains.
 */
function buildFreeportTradeEmblem(id, ctx) {
  const g = grid(76, 76, 58, 0.0055);
  const mahogany = paint('timber', 0x4d231b);
  const tealVelvet = paint('silk', 0x174b57);
  const gold = paint('metal', 0xe0ad3e);
  const silver = paint('metal', 0xd3dce6);
  const seaEnamel = paint('glaze', 0x195e83);
  const emeraldEnamel = paint('glaze', 0x1e7a68);

  // Polished mahogany admiralty stepped stand with twin front brass anchor bollards
  stampChamferPlinth(g, 10, 0, 12, 66, 6, 48, 3, mahogany);
  stampChamferPlinth(g, 14, 6, 15, 62, 10, 45, 2, mahogany);
  for (const sx of [-1, 1]) {
    const bx = 38 + sx * 20;
    lathe(g, bx, 40, [[10, 3], [14, 2], [18, 3.2], [20, 1.8]], gold, MAT_METAL);
  }

  // Carved rope-pillar mahogany presentation backdrop lined with sea-teal velvet
  for (let y = 10; y <= 66; y += 1) {
    const archTrim = y > 56 ? Math.round((y - 56) * 1.2) : 0;
    for (let x = 16 + archTrim; x <= 60 - archTrim; x += 1) {
      const border = x <= 19 + archTrim || x >= 57 - archTrim || y >= 63;
      g.box(x, y, 22, x, y, 25, mahogany);
      if (!border) {
        g.box(x, y, 26, x, y, 27, tealVelvet);
      }
    }
  }
  // Carved side pillars
  for (const px of [17, 59]) {
    for (let y = 10; y <= 58; y += 1) {
      const twist = Math.round(Math.sin(y * 0.5) * 0.8);
      g.box(px - 2, y, 23, px + 2, y, 28 + twist, y % 8 === 0 ? gold : mahogany, y % 8 === 0 ? MAT_METAL : MAT_MATTE);
    }
  }

  // Eight-pointed compass wind-rose gold & silver medallion centered at (38, 38, 29)
  const ecx = 38;
  const ecy = 38;
  for (let dy = -21; dy <= 21; dy += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const ray4 = Math.pow(Math.max(0, Math.cos(ang * 4)), 3) * 7.5;
      const rayDiag = Math.pow(Math.max(0, Math.cos(ang * 4 + Math.PI)), 3) * 5.0;
      const maxR = 13.5 + ray4 + rayDiag;
      if (r > maxR) continue;
      if (r > 13.2) {
        const isMajor = ray4 >= rayDiag;
        g.box(
          ecx + dx,
          ecy + dy,
          28,
          ecx + dx,
          ecy + dy,
          31,
          isMajor ? gold : silver,
          MAT_METAL
        );
      } else if (r > 9.5) {
        // Cloisonne enamel ring
        const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
        g.box(
          ecx + dx,
          ecy + dy,
          28,
          ecx + dx,
          ecy + dy,
          31,
          seg % 2 === 0 ? seaEnamel : emeraldEnamel,
          MAT_MATTE
        );
      } else {
        g.box(ecx + dx, ecy + dy, 28, ecx + dx, ecy + dy, 31, seaEnamel, MAT_MATTE);
      }
    }
  }
  // Gilded bezel ring separating cloisonne and core
  stampTiltedDisc(g, ecx, ecy, 31, 0, 0, 1, 10, 10, 0.86, gold, MAT_METAL);

  // High-relief sailing caravel hull, billowing sail & merchant balance scales at core
  g.box(33, 33, 31, 43, 36, 33, gold, MAT_METAL);
  g.box(37, 36, 31, 39, 44, 33, gold, MAT_METAL);
  g.box(34, 38, 32, 42, 42, 34, silver, MAT_METAL);
  strand(g, [[32, 44, 32], [44, 44, 32]], gold, 0, MAT_METAL);
  g.ellipsoid(38, 45, 33, 1.6, 1.6, 1.2, 0x55f0d8, MAT_GLOW);

  // Twin draped gold curb chains linking the emblem's lower lugs to front brass bollards
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [38 + sx * 10, 27, 30],
        [38 + sx * 15, 17, 35],
        [38 + sx * 20, 18, 40],
      ],
      gold,
      1,
      MAT_METAL
    );
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 9. 讨伐巨骨章 (c9_sig_relic_colossus_bone_medal)
 * Riveted copper-rimmed oxhide & dark-slate hunter trophy stand, carved pale colossus-bone
 * horned crest plaque, crossed bronze greatlance & greatsword relief, and crimson beast-eye crystal.
 */
function buildColossusBoneMedal(id, ctx) {
  const g = grid(72, 74, 60, 0.0055);
  const slate = paint('ashlar', 0x353942);
  const oxhide = paint('fur', 0x573624);
  const darkTimber = paint('timber', 0x3a2518);
  const paleBone = paint('plaster', 0xe6decb);
  const agedBone = paint('plaster', 0xbcaea0);
  const copper = paint('metal', 0xb5653b);
  const weatheredBronze = paint('metal', 0x8d7244);

  // Dark-slate & copper-riveted hunter trophy tray base
  stampChamferPlinth(g, 10, 0, 12, 62, 6, 50, 3, slate);
  g.box(13, 6, 15, 59, 9, 47, copper, MAT_METAL);
  g.box(15, 7, 17, 57, 10, 45, oxhide);

  // Timber A-frame trophy cradle tilted back
  const slope = 0.25;
  for (let dy = 0; dy <= 48; dy += 1) {
    const y = 10 + dy;
    const zBack = Math.round(35 - dy * slope);
    for (const sx of [-1, 1]) {
      const px = 36 + sx * Math.round(16 - dy * 0.16);
      g.box(px - 2, y, zBack - 3, px + 2, y, zBack, darkTimber);
    }
    if (dy % 14 === 2) {
      g.box(20, y, zBack - 3, 52, y, zBack - 1, darkTimber);
    }
  }
  // Rear timber support leg
  for (let t = 0; t <= 34; t += 1) {
    g.box(33, 10 + t, 17 + Math.round(t * 0.16), 39, 11 + t, 20 + Math.round(t * 0.16), darkTimber);
  }

  // Carved pale colossus-bone horned shield medal centered at (36, 35)
  const mcx = 36;
  const mcy = 35;
  for (let dy = -18; dy <= 16; dy += 1) {
    const y = mcy + dy;
    const mz = Math.round(35 - (y - 10) * slope) + 1;
    const halfW =
      dy >= 0
        ? Math.round(14 - dy * 0.22)
        : Math.max(2, Math.round(14 * (1 + dy / 19)));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      // Natural carved bone notches along edges
      if (Math.abs(dx) === halfW && (dy === 4 || dy === -5)) continue;
      const edge = Math.abs(dx) >= halfW - 2 || dy <= -16 || dy >= 14;
      const ridge = Math.abs(dx) <= 2;
      g.box(
        mcx + dx,
        y,
        mz,
        mcx + dx,
        y,
        mz + (ridge ? 4 : 3),
        edge ? agedBone : paleBone
      );
    }
  }

  // Twin curved colossus horn-fang tips flaring from upper shoulders of bone shield
  for (const sx of [-1, 1]) {
    for (let t = 0; t <= 12; t += 1) {
      const hx = mcx + sx * (11 + Math.round(t * 0.65));
      const hy = mcy + 10 + t;
      const hz = Math.round(35 - (hy - 10) * slope) + 2 + Math.round(t * 0.25);
      const r = Math.max(1.1, 3.2 - t * 0.18);
      g.ellipsoid(hx, hy, hz, r, r, r, t > 8 ? agedBone : paleBone);
    }
  }

  // Crossed weathered-bronze hunting greatlance & broad greatsword strapped over the bone plaque
  const fZ = (y) => Math.round(35 - (y - 10) * slope) + 5;
  strand(g, [[22, 20, fZ(20)], [50, 52, fZ(52)]], weatheredBronze, 1.3, MAT_METAL);
  strand(g, [[50, 20, fZ(20)], [22, 52, fZ(52)]], weatheredBronze, 1.3, MAT_METAL);
  // Crossguards & lance pennon barbs
  strand(g, [[24, 46, fZ(46)], [28, 50, fZ(50)]], copper, 1, MAT_METAL);
  strand(g, [[44, 50, fZ(50)], [48, 46, fZ(46)]], copper, 1, MAT_METAL);

  // Faceted crimson colossus beast-eye crystal bezel at the intersection
  g.ellipsoid(mcx, mcy, fZ(mcy) + 1, 4.2, 4.2, 2.0, copper, MAT_METAL);
  g.ellipsoid(mcx, mcy, fZ(mcy) + 2, 2.8, 3.4, 1.8, 0xff2942, MAT_GLOW);

  // Braided oxhide leather neck cord draped down onto the trophy tray
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [mcx + sx * 9, mcy + 14, fZ(mcy + 14) - 1],
        [mcx + sx * 16, 22, 36],
        [mcx + sx * 12, 11, 41],
        [mcx, 11, 43],
      ],
      oxhide,
      1.1,
      MAT_MATTE
    );
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 10. 银镜月石坠 (c9_sig_relic_silvermirror_moonstone)
 * Sculpted silver-bough willow jewelry-tree stand in a mossy river-stone dish,
 * fine sterling chain, openwork willow-leaf bezel cradling an adularescent ice-blue moonstone drop.
 */
function buildSilvermirrorMoonstone(id, ctx) {
  const g = grid(68, 78, 58, 0.0055);
  const riverStone = paint('ashlar', 0x3b444f);
  const moss = paint('fur', 0x385e42);
  const paleAshWood = paint('timber', 0xc9c2b4);
  const silver = paint('metal', 0xd6e1ed);
  const darkSilver = paint('metal', 0x8999ad);
  const moonBlue = paint('glaze', 0x67b6e8);
  const moonDeep = paint('glaze', 0x2b5a8c);

  // Sculpted river-stone & forest-moss jewelry dish base
  for (let y = 0; y <= 9; y += 1) {
    for (let z = 12; z <= 48; z += 1) {
      for (let x = 12; x <= 56; x += 1) {
        const dist = Math.hypot((x - 34) * 0.85, (z - 30) * 1.05);
        if (dist > 20) continue;
        const rim = dist > 16.5;
        if (y <= 6 || (rim && y <= 9)) {
          g.set(x, y, z, riverStone(x, y, z));
        } else if (y === 7 && !rim) {
          g.set(x, y, z, moss(x, y, z));
        }
      }
    }
  }

  // Graceful curving silver-inlaid pale-ash jewelry tree trunk rising at rear (-Z) and arching forward (+Z)
  strand(
    g,
    [
      [34, 7, 23],
      [32, 22, 21],
      [30, 38, 21],
      [32, 54, 24],
      [34, 64, 30],
      [34, 65, 36],
    ],
    paleAshWood,
    2.6,
    MAT_MATTE
  );
  // Secondary side boughs with silver leaf tips
  strand(g, [[31, 42, 22], [20, 50, 28], [17, 53, 32]], silver, 1.5, MAT_METAL);
  strand(g, [[32, 46, 23], [46, 53, 28], [50, 56, 32]], silver, 1.5, MAT_METAL);
  // Lower cradle branch steadying the bottom tip of the pendant so everything is braced & rich
  strand(g, [[32, 18, 22], [34, 17, 30], [34, 19, 34]], paleAshWood, 1.8, MAT_MATTE);

  // Fine sterling-silver suspension chains hanging from the arched upper boughs to the pendant bail
  strand(g, [[23, 51, 30], [29, 53, 34], [34, 51, 35]], silver, 1, MAT_METAL);
  strand(g, [[45, 52, 30], [39, 53, 34], [34, 51, 35]], silver, 1, MAT_METAL);
  strand(g, [[34, 65, 36], [34, 51, 35]], silver, 1, MAT_METAL);

  // Teardrop silver willow-leaf & crescent bezel cradling adularescent ice-blue moonstone (y = 22..49)
  const pcx = 34;
  const pcz = 35;
  for (let y = 22; y <= 49; y += 1) {
    const t = (y - 22) / 27; // 0 at bottom point, 1 at top taper
    const profile = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const rx = Math.max(1.2, 8.8 * profile);
    const rz = Math.max(1.2, 5.4 * profile);
    for (let dz = -Math.ceil(rz) - 1; dz <= Math.ceil(rz) + 1; dz += 1) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.22) continue;
        if (d2 > 0.92 || dz < -rz * 0.55) {
          // Openwork silver willow-leaf bezel ribs wrapping back & sides
          const leafRib = Math.abs(Math.sin((y + dx) * 0.45)) > 0.35 || y <= 24 || y >= 47;
          if (leafRib) {
            g.set(pcx + dx, y, pcz + dz, dz > 0 ? silver(pcx + dx, y, pcz + dz) : darkSilver(pcx + dx, y, pcz + dz), MAT_METAL);
          }
        } else {
          // Layered adularescent moonstone sheen
          const coreD = Math.hypot(dx / 4.2, (y - 34) / 7.0, (dz - 1) / 3.0);
          const col =
            coreD < 0.55
              ? 0xe8fbff
              : coreD < 0.95
                ? 0x9ce6ff
                : dz > 0
                  ? moonBlue(pcx + dx, y, pcz + dz)
                  : moonDeep(pcx + dx, y, pcz + dz);
          g.set(pcx + dx, y, pcz + dz, col, coreD < 0.85 ? MAT_GLOW : MAT_MATTE);
        }
      }
    }
  }

  // Crescent-moon silver crown atop bail + lower dewdrop charm touching the lower cradle branch
  g.ellipsoid(pcx, 50, pcz, 3.2, 2.0, 2.0, silver, MAT_METAL);
  strand(g, [[pcx, 22, pcz], [pcx, 19, pcz - 1]], silver, 1, MAT_METAL);
  g.ellipsoid(pcx, 20, pcz, 1.8, 2.2, 1.8, 0xbef5ff, MAT_GLOW);

  // Two secondary dangling silver willow-leaf charms on left & right boughs
  for (const sx of [-1, 1]) {
    const lx = 34 + sx * 12;
    strand(g, [[lx, 52, 29], [lx, 43, 30]], silver, 0, MAT_METAL);
    g.ellipsoid(lx, 40, 30, 1.8, 3.6, 1.2, silver, MAT_METAL);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 11. 赤砧暖玉符 (c9_sig_relic_copperanvil_warmjade)
 * Forged red-copper & ironwood cloud-fretwork hanging stand, openwork flame-carved
 * vermilion-to-amber warm-jade bi-tablet, hammered gold bail, and braided crimson-black silk tassel.
 */
function buildCopperanvilWarmjade(id, ctx) {
  const g = grid(70, 78, 56, 0.0055);
  const ironwood = paint('timber', 0x381e18);
  const redCopper = paint('metal', 0xc25d36);
  const gold = paint('metal', 0xdfa93e);
  const cinnabarCloth = paint('silk', 0x8f2222);
  const charcoalSilk = paint('silk', 0x26242b);
  const warmJadeRed = paint('glaze', 0xd6532b);
  const warmJadeAmber = paint('glaze', 0xe89a38);

  // Stepped dark-ironwood plinth with recessed cinnabar silk tassel rest
  stampChamferPlinth(g, 11, 0, 14, 59, 6, 44, 3, ironwood);
  stampChamferPlinth(g, 15, 6, 17, 55, 9, 41, 2, ironwood);
  g.box(21, 9, 21, 49, 10, 37, cinnabarCloth);

  // Twin upright ironwood frame pillars with forged red-copper cloud-fretwork brackets & top beam
  for (const sx of [-1, 1]) {
    const px = 35 + sx * 18;
    g.box(px - 2, 9, 27, px + 2, 65, 31, ironwood);
    // Lower copper scroll brackets
    g.box(px - sx * 5, 9, 28, px, 16, 30, redCopper, MAT_METAL);
    // Upper copper cloud fretwork corners
    g.box(px - sx * 7, 56, 28, px, 63, 30, redCopper, MAT_METAL);
    g.clearBox(px - sx * 5, 58, 28, px - sx * 3, 60, 30);
  }
  // Mortise-and-tenon overhanging top crossbeam with upturned anvil-horn ends
  g.box(12, 64, 26, 58, 68, 32, ironwood);
  g.box(10, 67, 27, 14, 70, 31, redCopper, MAT_METAL);
  g.box(56, 67, 27, 60, 70, 31, redCopper, MAT_METAL);
  g.box(32, 63, 27, 38, 69, 31, gold, MAT_METAL);

  // Braided crimson cord + hammered gold bail suspending the warm-jade talisman
  strand(g, [[35, 63, 29], [35, 55, 29]], cinnabarCloth, 1.2, MAT_MATTE);
  g.box(32, 52, 27, 38, 56, 31, gold, MAT_METAL);

  // Openwork flame-carved octagonal warm-jade bi-tablet centered at (35, 39, 29)
  const jcx = 35;
  const jcy = 39;
  for (let dy = -13; dy <= 13; dy += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const flameNotch = 1.6 * Math.sin(ang * 8);
      if (r > 12.6 + flameNotch) continue;
      // Central circular bi-aperture + 4 symmetric cloud-scroll piercings
      const inCenterHole = r < 3.4;
      const inScrollSlot =
        r > 5.8 &&
        r < 8.6 &&
        Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1.2;
      if (inCenterHole || inScrollSlot) continue;

      const grad = (dy + 13) / 26;
      const col =
        r < 5.4
          ? 0xffb84d
          : grad > 0.55
            ? warmJadeAmber(jcx + dx, jcy + dy, 29)
            : warmJadeRed(jcx + dx, jcy + dy, 29);
      const mat = r < 5.0 ? MAT_GLOW : MAT_MATTE;
      g.box(jcx + dx, jcy + dy, 27, jcx + dx, jcy + dy, 31, col, mat);
    }
  }
  // Gold filigree inner collar around the central bi hole
  stampTiltedDisc(g, jcx, jcy, 29, 0, -2, 2, 4.4, 4.4, 0.72, gold, MAT_METAL);

  // Gold bottom knot bead & lush braided crimson-and-charcoal silk tassel sweeping onto plinth
  g.ellipsoid(35, 24, 29, 2.6, 2.2, 2.4, gold, MAT_METAL);
  for (let s = -4; s <= 4; s += 1) {
    const spread = Math.round(s * 1.3);
    strand(
      g,
      [
        [35 + Math.sign(s), 23, 29],
        [35 + Math.round(spread * 0.6), 16, 29 + (s % 2)],
        [35 + spread, 10, 30 + (s % 3) - 1],
      ],
      Math.abs(s) % 2 === 0 ? cinnabarCloth : charcoalSilk,
      0,
      MAT_MATTE
    );
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 12. 霜关骨笛坠 (c9_sig_relic_frostgate_boneflute_charm)
 * Frosted blue-grey basalt & snow-wolf fur cradle rest with horned forks, rune-incised
 * curved 5-hole white beast-bone signal flute, frost-silver ferrules, leather cord & ice-fang chimes.
 */
function buildFrostgateBonefluteCharm(id, ctx) {
  const g = grid(78, 60, 56, 0.0055);
  const frostBasalt = paint('ashlar', 0x3b4654);
  const wolfFur = paint('fur', 0xcfd6de);
  const darkFur = paint('fur', 0x6e7885);
  const bone = paint('plaster', 0xebe4d5);
  const marrowShade = paint('plaster', 0xbfb49f);
  const rawhide = paint('timber', 0x5c3b26);
  const frostSilver = paint('metal', 0xb9cadb);
  const frostIron = paint('metal', 0x4d5b6b);

  // Rune-chiseled frosted basalt base with snow-wolf pelt lining
  stampChamferPlinth(g, 8, 0, 12, 70, 6, 44, 3, frostBasalt);
  stampChamferPlinth(g, 12, 6, 15, 66, 9, 41, 2, frostBasalt);
  for (let z = 17; z <= 39; z += 1) {
    for (let x = 16; x <= 62; x += 1) {
      const tuft = Math.round(1.5 * Math.sin(x * 0.4) * Math.cos(z * 0.5));
      g.box(x, 9, z, x, 11 + Math.max(0, tuft), z, (x + z) % 5 === 0 ? darkFur : wolfFur);
    }
  }
  // Glowing frost-rune inlay along front basalt face
  for (const rx of [24, 32, 39, 46, 54]) {
    g.box(rx, 3, 44, rx + 1, 5, 44, 0x6be6ff, MAT_GLOW);
  }

  // Twin asymmetrical frost-iron & horn Y-cradle forks rising from the basalt plinth
  for (const [fx, topY] of [
    [23, 27],
    [55, 33],
  ]) {
    g.box(fx - 3, 9, 25, fx + 3, topY - 5, 31, frostIron, MAT_METAL);
    for (const dz of [-4, 4]) {
      strand(
        g,
        [
          [fx, topY - 6, 28],
          [fx, topY + 3, 28 + dz],
        ],
        frostSilver,
        1.6,
        MAT_METAL
      );
    }
    // Wolf-fur padding inside each Y-cradle saddle
    g.box(fx - 2, topY - 4, 26, fx + 2, topY - 2, 30, wolfFur);
  }

  // Slightly curved 5-hole white beast-bone flute resting diagonally across the two forks
  for (let i = 0; i <= 54; i += 1) {
    const u = i / 54;
    const fx = 12 + i;
    const fy = Math.round(25 + u * 8 + Math.sin(u * Math.PI) * 2.2);
    const fz = Math.round(28 + Math.sin(u * Math.PI) * 1.6);
    const r = 3.4 - u * 0.55;

    const isFerrule = i === 6 || i === 26 || i === 48;
    const isRune = (i === 14 || i === 36) && !isFerrule;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > r) continue;
        // Hollow bore at both ends
        if ((i <= 3 || i >= 51) && d < r - 1.3) continue;
        // 5 finger tone holes + 1 embouchure windway hole along upper-front ridge
        const isToneHole =
          dy >= 1 &&
          dz >= 0 &&
          (i === 9 || i === 19 || i === 24 || i === 31 || i === 39 || i === 44);
        if (isToneHole && d > r - 1.8) {
          g.set(fx, fy + dy, fz + dz, 0x22262e, MAT_MATTE);
          continue;
        }
        if (isFerrule) {
          g.set(fx, fy + dy, fz + dz, frostSilver(fx, fy + dy, fz + dz), MAT_METAL);
        } else if (isRune && dy >= 2) {
          g.set(fx, fy + dy, fz + dz, 0x74ecff, MAT_GLOW);
        } else {
          g.set(
            fx,
            fy + dy,
            fz + dz,
            dy < -1 ? marrowShade(fx, fy + dy, fz + dz) : bone(fx, fy + dy, fz + dz),
            MAT_MATTE
          );
        }
      }
    }
  }

  // Rawhide lanyard cord looped from central silver ferrule down onto fur base with wolf fangs & ice beads
  strand(
    g,
    [
      [38, 29, 31],
      [39, 20, 35],
      [36, 12, 37],
      [44, 12, 36],
    ],
    rawhide,
    1,
    MAT_MATTE
  );
  // Carved wolf-fang & glowing ice-crystal beads resting on the fur tray
  strand(g, [[34, 13, 37], [31, 12, 39]], bone, 1.3, MAT_MATTE);
  strand(g, [[45, 13, 36], [48, 12, 38]], bone, 1.3, MAT_MATTE);
  g.ellipsoid(39, 13, 36, 1.8, 1.8, 1.8, 0x74ecff, MAT_GLOW);
  g.ellipsoid(42, 12, 37, 1.5, 1.5, 1.5, frostSilver, MAT_METAL);

  return finalizeExhibit(id, g, ctx);
}

/* ==========================================================================
 * GROUP B: 4 MASTER-TAILOR CEREMONIAL CAPES & CLOAKS (Route C Wardrobe V3)
 * ========================================================================== */

/**
 * Shared helper to stamp a laminated 2-voxel-thick pleated cape via `drape(...)`
 * so folds stay 6-connected, valleys darken naturally, and zero `DRAPE_GAP` occurs.
 */
function stampPleatedCapeDrapes(g, cfg) {
  const {
    cx,
    yTop,
    yBottom,
    uSteps,
    vSteps,
    topHalfW,
    hemHalfW,
    zShoulder,
    zBillow,
    folds,
    foldAmpTop,
    foldAmpHem,
    hemDropFn,
    outerColorFn,
    liningColorFn,
  } = cfg;

  const before = new Uint8Array(g.cells.length);
  for (let i = 0; i < g.cells.length; i += 1) {
    if (g.cells[i] !== 0) before[i] = 1;
  }

  drape(
    g,
    uSteps,
    vSteps,
    (iu, iv) => {
      const u = (iu / uSteps) * 2 - 1;
      const v = iv / vSteps;
      const halfW = topHalfW + (hemHalfW - topHalfW) * Math.pow(v, 0.88);
      const yHemHere = hemDropFn ? yBottom + hemDropFn(u) : yBottom;
      const py = clampInt(yTop - (yTop - yHemHere) * v, 3, g.dimY - 4);

      const wrapCurve = (1 - Math.abs(u) * Math.abs(u)) * (3.6 - 1.6 * v);
      const pleatWave = Math.cos(u * Math.PI * folds);
      const amp = foldAmpTop + (foldAmpHem - foldAmpTop) * v;
      const swoopZ =
        zShoulder -
        wrapCurve -
        zBillow * Math.pow(v, 1.22) +
        pleatWave * amp;

      const px = clampInt(cx + u * halfW, 3, g.dimX - 4);
      const pz = clampInt(swoopZ, 3, g.dimZ - 5);
      return [px, py, pz];
    },
    (x, y, z) => {
      const uApprox = (x - cx) / Math.max(8, hemHalfW * 0.85);
      const crest = Math.round((0.5 + 0.5 * Math.cos(uApprox * Math.PI * folds)) * 3) / 3;
      return shadeColorHex(outerColorFn(x, y, z), 0.75 + 0.27 * crest);
    },
    MAT_MATTE
  );

  const newlyStamped = [];
  for (let y = 2; y < g.dimY - 2; y += 1) {
    for (let z = 2; z < g.dimZ - 3; z += 1) {
      for (let x = 2; x < g.dimX - 2; x += 1) {
        const idx = g._idx(x, y, z);
        if (g.cells[idx] !== 0 && !before[idx]) {
          newlyStamped.push([x, y, z]);
        }
      }
    }
  }
  for (const [x, y, z] of newlyStamped) {
    if (!g.isSolid(x, y, z + 1)) {
      const uApprox = (x - cx) / Math.max(8, hemHalfW * 0.85);
      const crest = Math.round((0.5 + 0.5 * Math.cos(uApprox * Math.PI * folds)) * 3) / 3;
      g.set(
        x,
        y,
        z + 1,
        shadeColorHex(liningColorFn(x, y, z + 1), 0.74 + 0.24 * crest),
        MAT_MATTE
      );
    }
  }
}

/**
 * 13. 金线星长氅 (c9_sig_cape_goldthread_star)
 * Turned mahogany & gilded-brass tripod atelier stand, deep midnight-indigo velvet greatcape,
 * high gold-piped court collar, chest festoon chain clasps, and back astral-compass embroidery.
 */
function buildCapeGoldthreadStar(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x243b6b, 0xdba840);
  const g = grid(72, 138, 46, 0.0096);
  const mahogany = paint('timber', 0x4a241b);
  const brass = paint('metal', 0xdca944);
  const outerVelvet = paint('silk', priHex);
  const innerBrocade = paint('silk', shadeColorHex(priHex, 0.68));
  const goldThread = paint('silk', secHex);

  const cx = 36;
  const cz = 26;

  // Tripod cabriole mahogany atelier base + turned central pillar
  lathe(g, cx, cz, [[0, 5], [5, 4], [12, 3.2], [108, 2.3], [122, 2.0]], mahogany);
  for (let k = 0; k < 3; k += 1) {
    const a = (k * Math.PI * 2) / 3 + Math.PI / 6;
    strand(
      g,
      [
        [cx, 10, cz],
        [Math.round(cx + Math.cos(a) * 8), 5, Math.round(cz + Math.sin(a) * 8)],
        [Math.round(cx + Math.cos(a) * 14), 1, Math.round(cz + Math.sin(a) * 14)],
      ],
      mahogany,
      2.0,
      MAT_MATTE
    );
    g.ellipsoid(
      Math.round(cx + Math.cos(a) * 14),
      1,
      Math.round(cz + Math.sin(a) * 14),
      2.1,
      1.3,
      2.1,
      brass,
      MAT_METAL
    );
  }
  lathe(g, cx, cz, [[58, 3.0], [62, 3.0]], brass, MAT_METAL);
  lathe(g, cx, cz, [[122, 2.3], [127, 3.8], [132, 1.3]], brass, MAT_METAL);

  // Padded tailor shoulder form crossbeam (y = 105..110)
  for (let dx = -17; dx <= 17; dx += 1) {
    const drop = Math.round((dx * dx) / 95);
    const zCurve = Math.round((dx * dx) / 160);
    g.ellipsoid(cx + dx, 109 - drop, cz - zCurve, 2.2, 2.5, 3.0, outerVelvet, MAT_MATTE);
  }

  // Multi-fold sweeping velvet greatcape (5 symmetrical organ-pipe pleats)
  stampPleatedCapeDrapes(g, {
    cx,
    yTop: 109,
    yBottom: 13,
    uSteps: 46,
    vSteps: 72,
    topHalfW: 17,
    hemHalfW: 28,
    zShoulder: cz - 1,
    zBillow: 8.5,
    folds: 5,
    foldAmpTop: 0.8,
    foldAmpHem: 2.5,
    hemDropFn: (u) => Math.round((1 - u * u) * -3),
    outerColorFn: (x, y, z) => {
      if (y <= 18 || Math.abs(x - cx) >= 26) return goldThread(x, y, z);
      return outerVelvet(x, y, z);
    },
    liningColorFn: innerBrocade,
  });

  // Upturned courtly astral collar (y = 110..120)
  for (let deg = 25; deg <= 335; deg += 5) {
    if (deg > 62 && deg < 118) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 9; h += 1) {
      const rCol = 6.5 + h * 0.22;
      const px = Math.round(cx + Math.cos(rad) * rCol);
      const pz = Math.round(cz + Math.sin(rad) * 5.2);
      const py = 110 + h;
      const isTrim = h >= 8 || deg <= 32 || deg >= 328;
      g.box(px, py, pz, px + 1, py, pz + 1, isTrim ? goldThread : outerVelvet, MAT_MATTE);
    }
  }

  // Front shoulder straps, gilded star-rosette clasps & double draped chest chains
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 12, 110, cz - 1],
        [cx + sx * 10, 106, cz + 4],
        [cx + sx * 8, 101, cz + 5],
      ],
      outerVelvet,
      1.8,
      MAT_MATTE
    );
    g.ellipsoid(cx + sx * 8, 103, cz + 6, 2.6, 2.6, 1.6, brass, MAT_METAL);
    g.set(cx + sx * 8, 103, cz + 8, 0xffe588, MAT_GLOW);
  }
  strand(
    g,
    [
      [cx - 8, 103, cz + 6],
      [cx - 3, 98, cz + 7],
      [cx, 96, cz + 7],
      [cx + 3, 98, cz + 7],
      [cx + 8, 103, cz + 6],
    ],
    brass,
    1,
    MAT_METAL
  );
  strand(
    g,
    [
      [cx - 8, 102, cz + 6],
      [cx, 92, cz + 6],
      [cx + 8, 102, cz + 6],
    ],
    brass,
    0,
    MAT_METAL
  );

  // Raised gold-thread astral-compass wheel & orbit embroidery embossed onto cape back (-Z face)
  const embY = 63;
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    for (const rRing of [8, 13]) {
      const ex = Math.round(cx + Math.cos(rad) * rRing);
      const ey = Math.round(embY + Math.sin(rad) * rRing);
      for (let z = 3; z <= cz; z += 1) {
        if (g.isSolid(ex, ey, z)) {
          g.set(ex, ey, Math.max(2, z - 1), goldThread(ex, ey, z - 1), MAT_MATTE);
          break;
        }
      }
    }
  }
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    const len = k % 2 === 0 ? 15 : 10;
    for (let r = 0; r <= len; r += 1) {
      const ex = Math.round(cx + Math.cos(a) * r);
      const ey = Math.round(embY + Math.sin(a) * r);
      for (let z = 3; z <= cz; z += 1) {
        if (g.isSolid(ex, ey, z)) {
          g.set(
            ex,
            ey,
            Math.max(2, z - 1),
            r <= 2 ? 0xffe484 : goldThread(ex, ey, z - 1),
            r <= 2 ? MAT_GLOW : MAT_MATTE
          );
          break;
        }
      }
    }
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 14. 霜狼骨羽氅 (c9_sig_cape_frostwolf_boneplume)
 * Northern crossed-timber & frost-iron armory stand, heavy slate storm-wool greatcloak,
 * lush grey-to-snow-white frostwolf fur mantle collar, bone fang toggles & shoulder bone plumes.
 */
function buildCapeFrostwolfBoneplume(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x56606e, 0xd4cfc2);
  const g = grid(74, 134, 46, 0.0096);
  const darkPine = paint('timber', 0x3b2a1e);
  const frostIron = paint('metal', 0x4b5664);
  const woolOuter = paint('silk', priHex);
  const woolInner = paint('silk', shadeColorHex(priHex, 0.65));
  const wolfSnowFur = paint('fur', secHex);
  const wolfGuardFur = paint('fur', shadeColorHex(priHex, 0.85));
  const carvedBone = paint('plaster', 0xe8e0cf);

  const cx = 37;
  const cz = 25;

  // Heavy northern crossed-timber sled stand with frost-iron shoes & banded square post
  g.box(cx - 15, 0, cz - 2, cx + 15, 3, cz + 2, darkPine);
  g.box(cx - 2, 0, cz - 13, cx + 2, 3, cz + 13, darkPine);
  for (const [fx, fz] of [
    [cx - 15, cz],
    [cx + 15, cz],
    [cx, cz - 13],
    [cx, cz + 13],
  ]) {
    g.box(fx - 2, 0, fz - 2, fx + 2, 4, fz + 2, frostIron, MAT_METAL);
  }
  g.box(cx - 2, 3, cz - 2, cx + 2, 124, cz + 2, darkPine);
  for (const by of [16, 48, 80, 118]) {
    g.box(cx - 3, by, cz - 3, cx + 3, by + 2, cz + 3, frostIron, MAT_METAL);
  }
  g.box(cx - 4, 124, cz - 4, cx + 4, 128, cz + 4, frostIron, MAT_METAL);

  // Broad timber shoulder crossbeam (y = 104..108)
  g.box(cx - 18, 104, cz - 2, cx + 18, 108, cz + 2, darkPine);

  // Heavy storm-wool northern greatcloak (6 deep wind-baffled pleats + notched winter hem)
  stampPleatedCapeDrapes(g, {
    cx,
    yTop: 106,
    yBottom: 12,
    uSteps: 46,
    vSteps: 70,
    topHalfW: 18,
    hemHalfW: 29,
    zShoulder: cz - 2,
    zBillow: 8,
    folds: 6,
    foldAmpTop: 0.9,
    foldAmpHem: 2.6,
    hemDropFn: (u) => (Math.floor((u + 1) * 4.5) % 2 === 0 ? -2 : 2),
    outerColorFn: (x, y, z) => (y <= 16 ? wolfSnowFur(x, y, z) : woolOuter(x, y, z)),
    liningColorFn: woolInner,
  });

  // Multi-tufted frostwolf fur pelt mantle wrapping shoulders, upper back & chest (y = 95..116)
  for (let deg = -35; deg <= 215; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const mx = Math.round(cx + Math.cos(rad) * 19);
    const mz = Math.round(cz - Math.sin(rad) * 9);
    const tuftLen = 6 + Math.round(3 * Math.abs(Math.sin(deg * 0.22)));
    for (let dy = -tuftLen; dy <= 6; dy += 1) {
      const col = dy < -2 ? wolfSnowFur : dy < 2 ? wolfGuardFur : wolfSnowFur;
      g.ellipsoid(mx, 108 + dy, mz, 2.8, 2.0, 2.8, col, MAT_MATTE);
    }
  }
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 13, 108, cz + 3],
        [cx + sx * 10, 100, cz + 7],
        [cx + sx * 7, 92, cz + 8],
      ],
      wolfSnowFur,
      2.8,
      MAT_MATTE
    );
  }

  // Heavy frost-iron throat rings & twin carved beast-bone fang toggles across the chest
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 7, 100, cz + 9, 2.1, 2.1, 1.5, frostIron, MAT_METAL);
  }
  strand(g, [[cx - 7, 100, cz + 9], [cx + 7, 100, cz + 9]], darkPine, 1.1, MAT_MATTE);
  strand(g, [[cx - 4, 101, cz + 10], [cx + 3, 98, cz + 10]], carvedBone, 1.3, MAT_MATTE);
  strand(g, [[cx + 4, 97, cz + 10], [cx - 3, 94, cz + 10]], carvedBone, 1.3, MAT_MATTE);

  // Splayed carved bone-plume & snow-hawk feather crests crowning both shoulders
  for (const sx of [-1, 1]) {
    for (let p = 0; p < 3; p += 1) {
      const zOff = -2 + p * 2;
      strand(
        g,
        [
          [cx + sx * 16, 110, cz + zOff],
          [cx + sx * (20 + p), 117 + p * 2, cz + zOff - 2],
          [cx + sx * (23 + p), 121 + p, cz + zOff - 3],
        ],
        p === 1 ? carvedBone : wolfSnowFur,
        1.3,
        MAT_MATTE
      );
    }
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 15. 船长红呢氅 (c9_sig_cape_captain_scarlet_broadcloth)
 * Octagonal oiled-teak & brass naval cabin valet stand, asymmetrically tailored flagship-scarlet
 * broadcloth admiral cape, black-velvet turnback collar, single-shoulder gilded bullion epaulette & aiguillette.
 */
function buildCapeCaptainScarletBroadcloth(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x99262e, 0xd8a63e);
  const g = grid(72, 136, 44, 0.0096);
  const teak = paint('timber', 0x593922);
  const blackVelvet = paint('silk', 0x1e2029);
  const brass = paint('metal', 0xdfb048);
  const scarletBroadcloth = paint('silk', priHex);
  const creamLining = paint('silk', 0xe5dac3);
  const goldBraid = paint('silk', secHex);

  const cx = 36;
  const cz = 25;

  // Octagonal teak compass-rose deck stand + turned capstan mast & brass globe finial
  lathe(g, cx, cz, [[0, 13], [3, 12], [6, 8], [10, 3.5], [108, 2.4], [122, 2.0]], teak);
  lathe(g, cx, cz, [[3, 12.5], [4, 12.5]], brass, MAT_METAL);
  lathe(g, cx, cz, [[66, 3.1], [70, 3.1]], brass, MAT_METAL);
  lathe(g, cx, cz, [[122, 2.3], [127, 4.0], [131, 1.8]], brass, MAT_METAL);

  // Tailored naval shoulder bar (y = 105..109)
  for (let dx = -17; dx <= 17; dx += 1) {
    const drop = Math.round((dx * dx) / 100);
    g.ellipsoid(cx + dx, 109 - drop, cz, 2.2, 2.5, 3.2, scarletBroadcloth, MAT_MATTE);
  }

  // Asymmetric admiral broadcloth pelisse-cape (-X shield side fuller, +X sword-arm side swept shorter)
  stampPleatedCapeDrapes(g, {
    cx,
    yTop: 108,
    yBottom: 15,
    uSteps: 46,
    vSteps: 70,
    topHalfW: 17,
    hemHalfW: 28,
    zShoulder: cz - 1,
    zBillow: 8,
    folds: 5,
    foldAmpTop: 0.8,
    foldAmpHem: 2.4,
    hemDropFn: (u) => Math.round((u + 0.3) * 8),
    outerColorFn: (x, y, z) => {
      const uEst = (x - cx) / 28;
      const localHem = 15 + Math.round((uEst + 0.3) * 8);
      if (y <= localHem + 3 || Math.abs(x - cx) >= 25) return goldBraid(x, y, z);
      if (y <= localHem + 6 && (x + y) % 3 === 0) return goldBraid(x, y, z);
      return scarletBroadcloth(x, y, z);
    },
    liningColorFn: creamLining,
  });

  // Crisp obsidian-black velvet turn-down admiral collar with gold braid piping
  for (let deg = 20; deg <= 340; deg += 5) {
    if (deg > 60 && deg < 120) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 8; h += 1) {
      const flare = h > 4 ? (8 - h) * 0.45 : h * 0.22;
      const px = Math.round(cx + Math.cos(rad) * (6.5 + flare));
      const pz = Math.round(cz + Math.sin(rad) * (5.0 + flare * 0.5));
      const py = 109 + h;
      const piped = h === 0 || h === 8;
      g.box(px, py, pz, px + 1, py, pz + 1, piped ? goldBraid : blackVelvet, MAT_MATTE);
    }
  }

  // Front diagonal cream-satin turnback lapels & brass anchor buttons
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 10, 108, cz + 3],
        [cx + sx * 12, 93, cz + 5],
        [cx + sx * 14, 79, cz + 4],
      ],
      creamLining,
      1.8,
      MAT_MATTE
    );
    for (const by of [104, 97, 90]) {
      g.ellipsoid(cx + sx * 10, by, cz + 6, 1.4, 1.4, 1.1, brass, MAT_METAL);
    }
  }

  // Single-shoulder gilded bullion epaulette & draped aiguillette cords
  g.ellipsoid(cx + 15, 110, cz + 1, 4.8, 2.0, 4.2, brass, MAT_METAL);
  for (let f = -3; f <= 3; f += 2) {
    strand(g, [[cx + 19, 109, cz + f], [cx + 20, 100, cz + f]], goldBraid, 1, MAT_MATTE);
  }
  strand(
    g,
    [
      [cx + 14, 108, cz + 4],
      [cx + 8, 94, cz + 7],
      [cx + 2, 103, cz + 5],
    ],
    goldBraid,
    1.0,
    MAT_MATTE
  );
  strand(
    g,
    [
      [cx + 15, 107, cz + 4],
      [cx + 9, 88, cz + 7],
      [cx + 2, 103, cz + 5],
    ],
    brass,
    0,
    MAT_METAL
  );
  strand(g, [[cx - 8, 105, cz + 5], [cx, 102, cz + 6], [cx + 8, 105, cz + 5]], brass, 1, MAT_METAL);

  return finalizeExhibit(id, g, ctx);
}

/**
 * 16. 银月白羽帔 (c9_sig_cloak_silvermoon_feather)
 * Carved white-birch branch & mossy stone woodland stand, arched pointed-hood pearl-to-azure
 * woodland mantle, 3 overlapping tiers of sculpted swan/owl feather vanes, and crescent-moon brooch.
 */
function buildCloakSilvermoonFeather(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xdedee6, 0x89adc9);
  const g = grid(72, 140, 46, 0.0096);
  const riverStone = paint('ashlar', 0x454f59);
  const moss = paint('fur', 0x3b6346);
  const whiteBirch = paint('plaster', 0xe5e1d8);
  const birchBarkKnot = paint('timber', 0x453e3a);
  const silver = paint('metal', 0xd6e2f0);
  const pearlSilk = paint('silk', priHex);
  const azurePlume = paint('feather', secHex);
  const deepAzureLining = paint('silk', shadeColorHex(secHex, 0.72));

  const cx = 36;
  const cz = 26;

  // Mossy river-stone plinth + gently S-curved white-birch woodland stand
  for (let y = 0; y <= 7; y += 1) {
    for (let z = cz - 13; z <= cz + 13; z += 1) {
      for (let x = cx - 15; x <= cx + 15; x += 1) {
        const d = Math.hypot((x - cx) * 0.9, z - cz);
        if (d <= 14 - y * 0.35) {
          g.set(x, y, z, y >= 5 && d < 9.5 ? moss(x, y, z) : riverStone(x, y, z));
        }
      }
    }
  }
  for (let y = 5; y <= 126; y += 1) {
    const swayX = Math.round(Math.sin(y * 0.045) * 1.4);
    const col = y % 13 === 0 ? birchBarkKnot : whiteBirch;
    g.ellipsoid(cx + swayX, y, cz, 2.3, 1.2, 2.3, col, MAT_MATTE);
  }
  strand(
    g,
    [
      [cx - 18, 105, cz - 1],
      [cx - 8, 109, cz],
      [cx, 107, cz],
      [cx + 8, 109, cz],
      [cx + 18, 105, cz - 1],
    ],
    whiteBirch,
    2.3,
    MAT_MATTE
  );

  // Flowing petal-hem pearl-to-azure woodland cloak (7 gentle feather-wave pleats)
  stampPleatedCapeDrapes(g, {
    cx,
    yTop: 108,
    yBottom: 15,
    uSteps: 46,
    vSteps: 70,
    topHalfW: 18,
    hemHalfW: 29,
    zShoulder: cz - 1,
    zBillow: 8.5,
    folds: 7,
    foldAmpTop: 0.7,
    foldAmpHem: 2.3,
    hemDropFn: (u) => Math.round(Math.cos(u * Math.PI * 3.5) * 2 - (1 - u * u) * 2.5),
    outerColorFn: (x, y, z) => {
      if (y < 32 || (y < 44 && (x + y) % 3 === 0)) return azurePlume(x, y, z);
      return pearlSilk(x, y, z);
    },
    liningColorFn: deepAzureLining,
  });

  // 3 overlapping tiers of individually sculpted snow-owl / swan feather vanes across shoulders & back
  const tiers = [
    { yTop: 107, len: 14, count: 9, spread: 17, zPush: -2 },
    { yTop: 95, len: 16, count: 11, spread: 20, zPush: -4 },
    { yTop: 81, len: 17, count: 13, spread: 22, zPush: -7 },
  ];
  for (const [ti, tier] of tiers.entries()) {
    for (let i = 0; i < tier.count; i += 1) {
      const u = (i / (tier.count - 1)) * 2 - 1;
      const fx = Math.round(cx + u * tier.spread);
      const wrapZ = Math.round((1 - u * u) * 2.0);
      const fz = cz + tier.zPush - wrapZ;
      for (let s = 0; s <= tier.len; s += 1) {
        const t = s / tier.len;
        const vaneHalfW = Math.round(Math.sin(Math.pow(t, 0.7) * Math.PI) * 2.2);
        const py = tier.yTop - s;
        const pz = fz - Math.round(t * 1.8);
        for (let dx = -vaneHalfW; dx <= vaneHalfW; dx += 1) {
          const isQuill = dx === 0;
          const isTip = t > 0.72;
          const col = isTip
            ? azurePlume
            : isQuill && ti % 2 === 0
              ? whiteBirch
              : pearlSilk;
          g.box(fx + dx, py, pz, fx + dx, py, pz + 1, col, MAT_MATTE);
        }
      }
    }
  }

  // Arched pointed woodland cowl hood (y = 109..135) with folded front brim & trailing pointed tip
  for (let h = 0; h <= 26; h += 1) {
    const t = h / 26;
    const py = 109 + h;
    const rx = Math.max(1.4, 9.0 * (1 - Math.pow(t, 1.55)));
    const rz = Math.max(1.6, 8.0 * (1 - Math.pow(t, 1.4)));
    const zShift = -Math.round(Math.pow(t, 1.6) * 6);
    for (let deg = -25; deg <= 205; deg += 6) {
      const rad = (deg * Math.PI) / 180;
      const hx = Math.round(cx + Math.cos(rad) * rx);
      const hz = Math.round(cz + zShift - Math.sin(rad) * rz);
      const isBrim = deg <= -10 || deg >= 190 || h >= 23;
      g.ellipsoid(
        hx,
        py,
        hz,
        1.4,
        1.3,
        1.4,
        isBrim ? azurePlume : pearlSilk,
        MAT_MATTE
      );
    }
  }

  // Front draped feather-trimmed stole lapels + sterling crescent-moon brooch with glowing moonstone
  for (const sx of [-1, 1]) {
    strand(
      g,
      [
        [cx + sx * 10, 108, cz + 3],
        [cx + sx * 7, 102, cz + 6],
        [cx + sx * 3, 99, cz + 7],
      ],
      pearlSilk,
      2.1,
      MAT_MATTE
    );
  }
  for (let deg = 35; deg <= 305; deg += 14) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 3.6),
      Math.round(101 + Math.sin(rad) * 3.6),
      cz + 8,
      1.2,
      1.2,
      1.0,
      silver,
      MAT_METAL
    );
  }
  g.ellipsoid(cx + 1, 101, cz + 9, 1.6, 2.0, 1.3, 0xa8f2ff, MAT_GLOW);

  return finalizeExhibit(id, g, ctx);
}

/* ==========================================================================
 * PART 1 V3 REGISTRY & UPGRADE ENTRYPOINT (16 ASSETS)
 * ========================================================================== */

export const PART1_MASTERCRAFT_SPECS = Object.freeze({
  // 12 Heirloom Relics
  c9_sig_relic_veinsilver_signet_band: {
    build: buildVeinsilverSignetBand,
    vs: 0.0055,
    span: [51, 45, 55],
  },
  c9_sig_relic_amber_beetle_band: {
    build: buildAmberBeetleBand,
    vs: 0.0055,
    span: [55, 44, 50],
  },
  c9_sig_relic_twin_conch_gold_band: {
    build: buildTwinConchGoldBand,
    vs: 0.0055,
    span: [49, 44, 41],
  },
  c9_sig_relic_tidal_silver_watch: {
    build: buildTidalSilverWatch,
    vs: 0.0055,
    span: [53, 64, 45],
  },
  c9_sig_relic_openwork_astral_watch: {
    build: buildOpenworkAstralWatch,
    vs: 0.0055,
    span: [51, 72, 37],
  },
  c9_sig_relic_chime_repeater_watch: {
    build: buildChimeRepeaterWatch,
    vs: 0.0055,
    span: [55, 63, 45],
  },
  c9_sig_relic_pioneer_iron_badge: {
    build: buildPioneerIronBadge,
    vs: 0.0055,
    span: [49, 65, 36],
  },
  c9_sig_relic_freeport_trade_emblem: {
    build: buildFreeportTradeEmblem,
    vs: 0.0055,
    span: [57, 67, 37],
  },
  c9_sig_relic_colossus_bone_medal: {
    build: buildColossusBoneMedal,
    vs: 0.0055,
    span: [53, 59, 39],
  },
  c9_sig_relic_silvermirror_moonstone: {
    build: buildSilvermirrorMoonstone,
    vs: 0.0055,
    span: [45, 68, 37],
  },
  c9_sig_relic_copperanvil_warmjade: {
    build: buildCopperanvilWarmjade,
    vs: 0.0055,
    span: [51, 71, 31],
  },
  c9_sig_relic_frostgate_boneflute_charm: {
    build: buildFrostgateBonefluteCharm,
    vs: 0.0055,
    span: [63, 38, 33],
  },

  // 4 Ceremonial Capes & Cloaks
  c9_sig_cape_goldthread_star: {
    build: buildCapeGoldthreadStar,
    vs: 0.0096,
    span: [57, 133, 26],
  },
  c9_sig_cape_frostwolf_boneplume: {
    build: buildCapeFrostwolfBoneplume,
    vs: 0.0096,
    span: [59, 129, 31],
  },
  c9_sig_cape_captain_scarlet_broadcloth: {
    build: buildCapeCaptainScarletBroadcloth,
    vs: 0.0096,
    span: [57, 132, 27],
  },
  c9_sig_cloak_silvermoon_feather: {
    build: buildCloakSilvermoonFeather,
    vs: 0.0096,
    span: [59, 137, 28],
  },
});

export function upgradeSignaturePart1Entry(entry, spec, buildRelicPedestalSockets) {
  const cfg = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!cfg) return entry;
  const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
  const v3Bounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: 0, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: h, z: d / 2 }),
  });
  const overrides =
    entry.category === 'relic' && typeof buildRelicPedestalSockets === 'function'
      ? { interactionSockets: buildRelicPedestalSockets(spec, v3Bounds) }
      : {};
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}
