/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 16 Carbon-07 (Part 2 of 2 -> Full-Pack 36/36 V3 Mastercraft Completion):
 * 18 V3 Mastercraft Multi-Ancestry Civilian & Cultural Wardrobe Exhibits for
 * `pack_c11_17race_civilian_wardrobe_b`:
 *   - 2 Catfolk Braided Bellcord Agility Sash & Digitigrade Softsole Nightboots
 *   - 4 Lizardfolk Reedweave Raincape, Bonebead Ritual Kilt, Fishskin Jerkin & Plumevine Hunthat
 *   - 4 Clifferry Folk Windsail Stole, Cloudknot Tunic, Astrolabe Crest & Highwind Visorwrap
 *   - 4 Lampborn Warmglow Silkshawl, Dawnstar Ritualskirt, Glazelantern Sash & Moonveil Mitre
 *   - 2 Ridgeborn Snowpeak Furmantle & Peakcrest Girdle
 *   - 2 Woodland Giant Mossweave Tunic & Vineblossom Cape
 *
 * Preserves polymorphic `IsekaiRelicAndGuildArtifactBase` contract, `discoveryMeta`, `garmentMeta`
 * anatomical cutouts (`cutoutAnatomyFeature`), `hybridRenderHints` (`route_c_v2`), `RouteCPackAdapter`
 * compatibility, dual-channel dynamic dyeing (`primaryDyeHex` / `secondaryDyeHex`), fixed hardware
 * invariance, single 6-connectivity (`0 DISCONNECTED`), and zero-gap drape sheets (`0 DRAPE_GAP`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  WDB_SHARED_MATERIAL_KEYS,
  parseDyeHex,
} from './wardrobe17RaceBMesher.js';

const MAT_CLOTH = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_gem';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function resolveDyes(ctx, defPri, defSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.primaryDyeId ?? ctx?.colorPrimary ?? ctx?.dyePrimary;
  const rawSec =
    ctx?.secondaryDyeHex ?? ctx?.secondaryDyeId ?? ctx?.colorSecondary ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defPri),
    secHex: parseDyeHex(rawSec, defSec),
  };
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_CLOTH) {
  let x = clampInt(ax, 1, g.dimX - 2);
  let y = clampInt(ay, 0, g.dimY - 2);
  let z = clampInt(az, 1, g.dimZ - 2);
  const tx = clampInt(bx, 1, g.dimX - 2);
  const ty = clampInt(by, 0, g.dimY - 2);
  const tz = clampInt(bz, 1, g.dimZ - 2);
  while (x !== tx || y !== ty || z !== tz) {
    if (x !== tx) x += tx > x ? 1 : -1;
    else if (y !== ty) y += ty > y ? 1 : -1;
    else if (z !== tz) z += tz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

function weldLatestDrapeAndLining(g, uSteps, vSteps, liningOffsetFn, liningColorFn, mat = MAT_CLOTH) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const [dx, dy, dz] = liningOffsetFn(x, y, z);
    const lx = clampInt(x + dx, 1, g.dimX - 2);
    const ly = clampInt(y + dy, 0, g.dimY - 2);
    const lz = clampInt(z + dz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const col = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, col, mat);
    }
  }
}

function stitchLatestDrapeTopToAnchor(g, uSteps, anchorX, anchorY, anchorZ, colorFn, mat = MAT_CLOTH) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const midU = Math.floor(uSteps / 2);
  for (const iu of [0, midU, uSteps]) {
    if (iu < sheet.length) {
      const [sx, sy, sz] = coordsOfIndex(g, sheet[iu]);
      bridgeManhattan6(g, sx, sy, sz, anchorX, anchorY, anchorZ, colorFn, mat);
    }
  }
}

function finalizeEthnicGarment(id, g, ctx, entryMeta = null) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = h.stats;
  if (entryMeta) {
    const gm = entryMeta.garmentMeta;
    Object.assign(h.object3D, {
      slot: gm?.slot ?? 'upper_outfit',
      shellLayer: gm?.shellLayer ?? 2,
      shellOffsetMeters: gm?.shellOffsetMeters ?? 0.025,
      domain: 'wardrobe',
      hybridRenderHints: entryMeta.hybridRenderHints,
      sharedMaterialKeys: [...WDB_SHARED_MATERIAL_KEYS],
    });
    Object.assign(h.object3D.userData, {
      slot: gm?.slot ?? 'upper_outfit',
      shellLayer: gm?.shellLayer ?? 2,
      shellOffsetMeters: gm?.shellOffsetMeters ?? 0.025,
      hybridRenderHints: entryMeta.hybridRenderHints,
    });
  }
  return h;
}

/**
 * Sculpts a turned walnut atelier display stand grounded at `y = 0` (`y = 0..yTop`) with optional
 * hip block or head block so waist sashes, headwear, and visors stand at full gallery height (`Y >= 64`).
 */
function sculptAtelierStand(g, cx, cz, yTop, woodDark, woodLight, metalFn, headCenterY = 0, waistCenterY = 0) {
  g.box(cx - 12, 0, cz - 10, cx + 12, 3, cz + 10, woodDark, MAT_CLOTH);
  g.box(cx - 9, 3, cz - 7, cx + 9, 6, cz + 7, woodLight, MAT_CLOTH);
  g.box(cx - 5, 6, cz - 5, cx + 5, 8, cz + 5, metalFn, MAT_METAL);
  for (let y = 8; y <= yTop; y += 1) {
    const r = 3.2;
    g.ellipsoid(cx, y, cz, r, 1.1, r, y % 5 === 0 ? woodDark : woodLight, MAT_CLOTH);
  }
  g.box(cx - 2, yTop, cz - 2, cx + 2, yTop + 3, cz + 2, metalFn, MAT_METAL);

  if (headCenterY > 0) {
    g.ellipsoid(cx, headCenterY, cz, 9.8, 12.2, 10.6, woodLight, MAT_CLOTH);
  }
  if (waistCenterY > 0) {
    g.ellipsoid(cx, waistCenterY, cz, 12.6, 8.5, 9.2, woodLight, MAT_CLOTH);
  }
}

/**
 * Sculpts an elliptical waist belt / collar wrap (`y0..y1`) with optional rear tail-arch notch (`rearArchHalfDeg`).
 */
function sculptEllipticGirdle(g, cfg) {
  const {
    cx,
    cz,
    y0,
    y1,
    rx = 13.0,
    rz = 9.5,
    thick = 2.6,
    rearArchHalfDeg = 0,
    rearArchLift = 0,
    colorFn,
  } = cfg;

  for (let y = y0; y <= y1; y += 1) {
    for (let deg = -180; deg < 180; deg += 3) {
      // -90 deg is -Z rear spine
      const distRear = Math.abs((((deg + 90 + 540) % 360) - 180));
      let lift = 0;
      if (rearArchHalfDeg > 0 && distRear < rearArchHalfDeg) {
        const u = 1 - distRear / rearArchHalfDeg;
        lift = Math.round(u * rearArchLift);
        if (y < y0 + lift) continue; // open tail-clearance arch below lifted bridge!
      }
      const rad = (deg * Math.PI) / 180;
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      for (let t = 0; t <= thick; t += 0.85) {
        const px = clampInt(cx + c * (rx + t), 2, g.dimX - 3);
        const pz = clampInt(cz + s * (rz + t), 2, g.dimZ - 3);
        const py = clampInt(y + (lift > 0 ? 1 : 0), 0, g.dimY - 2);
        g.set(px, py, pz, colorFn(px, py, pz, deg, y - y0), MAT_CLOTH);
      }
    }
  }
}

/**
 * Sculpts a wearable hollow torso tunic/jerkin (`yLo..yHi`) with optional sleeves and dorsal spine slot.
 */
function sculptTorsoShell(g, cfg) {
  const {
    cx,
    cz,
    yLo = 24,
    yHi = 72,
    waistRx = 12.0,
    waistRz = 8.6,
    chestRx = 15.0,
    chestRz = 10.4,
    wallThick = 2.5,
    dorsalSlotHalfW = 0,
    collarH = 6,
    sleeveLen = 13,
    sleeveDrop = 16,
    sleeveR = 4.5,
    bodyFn,
    liningFn,
    collarFn,
    sleeveFn,
    cuffFn,
  } = cfg;

  const spanY = Math.max(10, yHi - yLo);
  for (let y = yLo; y <= yHi; y += 1) {
    const t = (y - yLo) / spanY;
    const taper = t > 0.85 ? 1 - ((t - 0.85) / 0.15) * 0.35 : 1;
    const rx = (waistRx + (chestRx - waistRx) * Math.sin(t * Math.PI * 0.62)) * taper;
    const rz = (waistRz + (chestRz - waistRz) * Math.sin(t * Math.PI * 0.62)) * taper;
    const irx = Math.ceil(rx) + 1;
    const irz = Math.ceil(rz) + 1;

    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        if (dorsalSlotHalfW > 0 && dz < -2 && Math.abs(dx) <= dorsalSlotHalfW && y > yLo + 4 && y < yHi - 4) {
          continue;
        }
        const dOut = Math.hypot(dx / Math.max(2, rx), dz / Math.max(2, rz));
        const dIn = Math.hypot(dx / Math.max(1.5, rx - wallThick), dz / Math.max(1.5, rz - wallThick));
        if (dOut > 1.02 || dIn < 1.0) continue;
        const fn = liningFn && dIn < 1.15 ? liningFn : bodyFn;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_CLOTH);
      }
    }
  }

  if (collarH > 0) {
    const cFn = collarFn || bodyFn;
    for (let h = 0; h <= collarH; h += 1) {
      for (let deg = -180; deg <= 180; deg += 5) {
        const distFront = Math.abs((((deg - 90 + 540) % 360) - 180));
        if (distFront < 24) continue;
        const rad = (deg * Math.PI) / 180;
        const px = clampInt(cx + Math.cos(rad) * (7.4 + h * 0.16), 2, g.dimX - 3);
        const pz = clampInt(cz + Math.sin(rad) * (6.0 + h * 0.14), 2, g.dimZ - 3);
        g.box(px, yHi + h, pz, px + 1, yHi + h, pz + 1, cFn, MAT_CLOTH);
      }
    }
  }

  if (sleeveLen > 0) {
    const sFn = sleeveFn || bodyFn;
    const cfFn = cuffFn || collarFn || bodyFn;
    for (const s of [-1, 1]) {
      for (let step = 0; step <= 14; step += 1) {
        const u = step / 14;
        const sx = cx + s * (chestRx - 2.0 + u * sleeveLen);
        const sy = yHi - 5 - u * sleeveDrop;
        const sz = cz + u * 2.0;
        const sr = sleeveR * (1 - u * 0.14);
        g.ellipsoid(Math.round(sx), Math.round(sy), Math.round(sz), sr * 0.85, sr, sr, step >= 12 ? cfFn : sFn, MAT_CLOTH);
      }
    }
  }
}

/**
 * Sculpts a continuous flared radial skirt / mantle (`drape` from `deg0..deg1`, `yTop..yBottom`).
 */
function sculptRadialDrapeSkirt(g, cfg) {
  const {
    cx,
    cz,
    yTop,
    yBottom = 0,
    deg0 = -180,
    deg1 = 180,
    uSteps = 56,
    vSteps = 56,
    rxTop = 13.5,
    rzTop = 9.5,
    rxHem = 21.0,
    rzHem = 14.5,
    pleats = 8,
    pleatAmp = 1.4,
    hemLiftFn = null,
    outerFn,
    liningFn,
  } = cfg;

  drape(
    g,
    uSteps,
    vSteps,
    (iu, iv) => {
      const u = iu / uSteps;
      const v = iv / vSteps;
      const deg = deg0 + (deg1 - deg0) * u;
      const rad = (deg * Math.PI) / 180;
      const wave = Math.cos(u * Math.PI * pleats) * (0.35 + pleatAmp * v);
      const rx = rxTop + (rxHem - rxTop) * v + wave;
      const rz = rzTop + (rzHem - rzTop) * v + wave * 0.8;
      const lift = hemLiftFn ? hemLiftFn(u, deg) * Math.pow(v, 1.4) : 0;
      const px = clampInt(cx + Math.cos(rad) * rx, 2, g.dimX - 3);
      const py = clampInt(yTop - (yTop - yBottom) * v + lift, yBottom, g.dimY - 3);
      const pz = clampInt(cz + Math.sin(rad) * rz, 2, g.dimZ - 3);
      return [px, py, pz];
    },
    (x, y, z) => outerFn(x, y, z),
    MAT_CLOTH
  );

  weldLatestDrapeAndLining(
    g,
    uSteps,
    vSteps,
    (x, _y, z) => [x > cx ? -1 : 1, 0, z > cz ? -1 : 1],
    liningFn || outerFn,
    MAT_CLOTH
  );
}

/* ============================================================================
 * 1. CATFOLK & LIZARDFOLK ETHNIC ATTIRE (6 ITEMS)
 * ========================================================================== */

/**
 * 19. c11_wdb_catfolk_bellcord_agilitysash (编绳铜铃腰, vs = 0.0064m)
 * Braided teal-and-amber catfolk messenger waist cord on a carved acacia hip stand (`y = 0..76`),
 * elevated rear tail-clearance arch (`-Z`), soft coin pouch, twin silencable square brass bells,
 * and knotted agility cord streamers (`drape`).
 */
function buildCatfolkBellcordAgilitysash(id, ctx, entry) {
  const vs = 0.0064;
  const g = grid(50, 78, 38, vs);
  const cx = 25;
  const cz = 19;
  const { priHex, secHex } = resolveDyes(ctx, 0x388f96, 0xd6902a);

  const tealCord = paint('thatch', priHex);
  const tealDeep = paint('thatch', shadeColorHex(priHex, 0.72));
  const amberWeave = paint('silk', secHex);
  const brassBell = paint('metal', 0xdca83e);
  const woodDark = paint('timber', 0x52341e);
  const woodLight = paint('timber', 0x805434);

  sculptAtelierStand(g, cx, cz, 73, woodDark, woodLight, brassBell, 0, 52);

  // Crisscross braided catfolk waist sash (`y = 46..60`) with high rear tail-clearance arch (`-Z`)!
  sculptEllipticGirdle(g, {
    cx,
    cz,
    y0: 46,
    y1: 60,
    rx: 13.0,
    rz: 9.6,
    thick: 2.6,
    rearArchHalfDeg: 34,
    rearArchLift: 7,
    colorFn: (x, y, z, deg, row) => (((Math.floor(deg / 12) + row) % 3 === 0) ? amberWeave(x, y, z) : tealCord(x, y, z)),
  });

  // Left-hip stitched amber leather coin pouch (`-X`) & Right-hip twin square brass bells (`+X`, `MAT_METAL`)!
  g.box(cx - 17, 36, cz - 3, cx - 13, 49, cz + 5, amberWeave, MAT_CLOTH);
  g.box(cx - 18, 43, cz, cx - 16, 46, cz + 2, brassBell, MAT_METAL);
  for (const bz of [cz - 3, cz + 4]) {
    g.box(cx + 14, 38, bz - 2, cx + 18, 44, bz + 2, brassBell, MAT_METAL);
    bridgeManhattan6(g, cx + 15, 44, bz, cx + 13, 48, bz, amberWeave, MAT_CLOTH);
  }

  // Twin braided agility cord streamers hanging down front-right hip (`drape` `y = 12..48`)
  drape(
    g,
    12,
    36,
    (iu, iv) => {
      const u = iu / 12;
      const v = iv / 36;
      const px = clampInt(cx + 7 + v * 5.0 + (u - 0.5) * 5.5, 3, g.dimX - 4);
      const py = clampInt(48 - v * 36, 11, 50);
      const pz = clampInt(cz + 9.5 + Math.sin(v * Math.PI * 1.6) * 2.4, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 18 || (x + y) % 4 === 0 ? amberWeave(x, y, z) : tealCord(x, y, z)),
    MAT_CLOTH
  );
  weldLatestDrapeAndLining(g, 12, 36, () => [0, 0, -1], tealDeep, MAT_CLOTH);
  stitchLatestDrapeTopToAnchor(g, 12, cx + 8, 48, cz + 9, tealCord, MAT_CLOTH);

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 20. c11_wdb_catfolk_softsole_nightboots (软底无声靴, vs = 0.0066m)
 * Matched pair of catfolk digitigrade split-toe suede nightboots cushioned with thick charcoal
 * sound-absorbing felt pawpads, cross-laced ankle wraps & folded suede cuffs (`drape`), standing
 * single-connected on a bevel-cut rooftop sandstone & slate plinth (`y = 0..7`, `Y >= 68 >= 48`).
 */
function buildCatfolkSoftsoleNightboots(id, ctx, entry) {
  const vs = 0.0066;
  const g = grid(56, 72, 42, vs);
  const cx = 28;
  const cz = 19;
  const { priHex, secHex } = resolveDyes(ctx, 0x5c402c, 0x3e424c);

  const suedeLeather = paint('fur', priHex);
  const suedeDark = paint('fur', shadeColorHex(priHex, 0.72));
  const feltSole = paint('fur', secHex);
  const slateStone = paint('ashlar', 0x4b525e);
  const sandTrim = paint('ashlar', 0x8b7e6a);
  const darkIron = paint('metal', 0x343a46);

  // Rooftop ridge slate-and-sandstone stepping plinth (`y = 0..7`) bridging both boots cleanly
  g.box(6, 0, 7, 50, 4, 34, slateStone, MAT_CLOTH);
  g.box(8, 4, 9, 48, 7, 32, sandTrim, MAT_CLOTH);

  // Left & Right Digitigrade Split-Toe Catfolk Stealth Boots (`bx = cx - 11` & `cx + 11`, `y = 7..68`)
  for (const s of [-1, 1]) {
    const bx = cx + s * 11;
    // Cushioned charcoal-felt pawpad sole (`y = 7..11, z = 12..30`) with split-toe cleft at front `+Z`!
    g.box(bx - 6, 7, 13, bx + 6, 11, 29, feltSole, MAT_CLOTH);
    // Split-toe paw forefoot dome (`y = 11..18, z = 19..30`) carved with central digit cleft!
    g.ellipsoid(bx, 14, 23, 6.2, 4.8, 7.2, suedeLeather, MAT_CLOTH);
    g.clearBox(bx - 1, 9, 26, bx + 1, 17, 31);

    // Digitigrade angled ankle & shin shaft (`y = 14..64`) + cross-laced felt straps (`secHex`)
    for (let y = 14; y <= 64; y += 1) {
      const t = (y - 14) / 50;
      const archZ = 16.5 - Math.sin(t * Math.PI * 0.8) * 2.5 + t * 2.0;
      const rx = 4.8 + t * 1.4;
      const rz = 5.2 + t * 1.2;
      const isStrap = y % 9 <= 1 && y < 56;
      g.ellipsoid(bx, y, Math.round(archZ), rx, 1.2, rz, isStrap ? feltSole : suedeLeather, MAT_CLOTH);
    }
    // Hollow top boot opening (`y = 60..66`) & folded asymmetric outer suede cuff flap (`drape`)
    g.clearBox(bx - 3, 60, 14, bx + 3, 67, 20);
    g.box(bx + s * 5, 42, 15, bx + s * 7, 47, 19, darkIron, MAT_METAL);
    g.box(bx + s * 5, 54, 15, bx + s * 7, 59, 19, darkIron, MAT_METAL);

    drape(
      g,
      12,
      16,
      (iu, iv) => {
        const u = iu / 12;
        const v = iv / 16;
        const ang = (s > 0 ? -65 : 115) + u * 130;
        const rad = (ang * Math.PI) / 180;
        const r = 6.6 + v * 1.8;
        return [
          clampInt(bx + Math.cos(rad) * r, 2, g.dimX - 3),
          clampInt(66 - v * 16, 48, 68),
          clampInt(17 + Math.sin(rad) * r, 2, g.dimZ - 3),
        ];
      },
      (x, y, z) => (y <= 53 ? feltSole(x, y, z) : suedeLeather(x, y, z)),
      MAT_CLOTH
    );
    weldLatestDrapeAndLining(g, 12, 16, () => [-s, 0, 0], suedeDark, MAT_CLOTH);
    stitchLatestDrapeTopToAnchor(g, 12, bx + s * 5, 63, 17, suedeLeather, MAT_CLOTH);
  }

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 21. c11_wdb_lizardfolk_reedweave_raincape (苇编防雨披, vs = 0.0082m)
 * Wetland lizardfolk 3-tier oiled bitter-reed rain-mino cape with dorsal spine seam & wide arched
 * rear reptile-tail cutout (`-Z`, `y = 0..38`), bronze-and-bone throat clasp, and tiered reed thatch (`drape`).
 */
function buildLizardfolkReedweaveRaincape(id, ctx, entry) {
  const vs = 0.0082;
  const g = grid(62, 102, 42, vs);
  const cx = 31;
  const cz = 21;
  const { priHex, secHex } = resolveDyes(ctx, 0x526e3e, 0xc2b698);

  const bitterReed = paint('thatch', priHex);
  const reedShadow = paint('thatch', shadeColorHex(priHex, 0.70));
  const drySedge = paint('thatch', secHex);
  const bronzeToggle = paint('metal', 0xb8893c);

  // Woven sedge collar & broad thatched shoulder capelet (`y = 68..98`)
  sculptTorsoShell(g, {
    cx,
    cz,
    yLo: 68,
    yHi: 90,
    waistRx: 15.0,
    waistRz: 10.6,
    chestRx: 18.0,
    chestRz: 12.0,
    dorsalSlotHalfW: 2,
    collarH: 8,
    sleeveLen: 0,
    bodyFn: (x, y, z) => (y % 7 <= 1 ? drySedge(x, y, z) : bitterReed(x, y, z)),
    liningFn: reedShadow,
    collarFn: drySedge,
  });
  g.box(cx - 6, 86, cz + 10, cx + 6, 90, cz + 13, bronzeToggle, MAT_METAL);

  // Full-length 3-tier overlapping reed rain-cape (`drape` `y = 0..76`) with high arched `-Z` reptile tail opening!
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 76,
    yBottom: 0,
    deg0: 112,
    deg1: 428,
    uSteps: 60,
    vSteps: 76,
    rxTop: 16.5,
    rzTop: 11.2,
    rxHem: 25.0,
    rzHem: 16.5,
    pleats: 12,
    pleatAmp: 1.6,
    hemLiftFn: (_u, deg) => {
      // -90 deg (270 deg) is rear `-Z` reptile tail arch!
      const distRear = Math.abs((((deg - 270 + 540) % 360) - 180));
      return distRear < 34 ? Math.round((1 - distRear / 34) * 34) : 0;
    },
    outerFn: (x, y, z) => {
      const tierFringe = (y >= 48 && y <= 52) || (y >= 24 && y <= 28) || y <= 4;
      return tierFringe ? drySedge(x, y, z) : bitterReed(x, y, z);
    },
    liningFn: reedShadow,
  });

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 22. c11_wdb_lizardfolk_bonebead_ritualkilt (骨珠祭祀裙, vs = 0.0078m)
 * Tide-priest woven marsh-kilt with high arched rear swimming-tail cutout (`-Z`), turquoise-jade
 * plaque belt, bronze-set bone clasps, pleated front/side panels (`drape`), and hanging bone-bead strands.
 */
function buildLizardfolkBonebeadRitualkilt(id, ctx, entry) {
  const vs = 0.0078;
  const g = grid(52, 86, 38, vs);
  const cx = 26;
  const cz = 19;
  const { priHex, secHex } = resolveDyes(ctx, 0x2f5a3e, 0x7cb8a6);

  const marshHemp = paint('thatch', priHex);
  const marshDeep = paint('thatch', shadeColorHex(priHex, 0.72));
  const jadePlaque = paint('glaze', secHex);
  const boneBead = paint('metal', 0xe5dcc6);
  const bronzeClasp = paint('metal', 0xb8863b);

  // Braided tide-priest waist girdle (`y = 66..82`) with rear high swimming-tail arch (`-Z`)
  sculptEllipticGirdle(g, {
    cx,
    cz,
    y0: 66,
    y1: 82,
    rx: 13.4,
    rz: 9.8,
    thick: 2.8,
    rearArchHalfDeg: 38,
    rearArchLift: 8,
    colorFn: (x, y, z, deg, row) => ((row >= 5 && row <= 10 && Math.abs(deg) % 24 < 12) ? jadePlaque(x, y, z) : marshHemp(x, y, z)),
  });
  g.box(cx - 5, 70, cz + 11, cx + 5, 78, cz + 13, bronzeClasp, MAT_METAL);

  // Pleated wetland ritual kilt (`drape` `y = 0..68`) arching high at `-Z` (`270 deg`) for broad swimming tail!
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 68,
    yBottom: 0,
    deg0: -60,
    deg1: 240,
    uSteps: 52,
    vSteps: 68,
    rxTop: 13.8,
    rzTop: 10.0,
    rxHem: 19.5,
    rzHem: 14.0,
    pleats: 10,
    pleatAmp: 1.4,
    outerFn: (x, y, z) => (y <= 5 || (y >= 9 && y <= 11) ? jadePlaque(x, y, z) : marshHemp(x, y, z)),
    liningFn: marshDeep,
  });

  // Rear high-arched lumbar drape bridging left & right hips above tail opening (`y = 42..68, -Z`)
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 68,
    yBottom: 44,
    deg0: 235,
    deg1: 305,
    uSteps: 18,
    vSteps: 22,
    rxTop: 13.8,
    rzTop: 10.0,
    rxHem: 16.0,
    rzHem: 11.8,
    pleats: 4,
    pleatAmp: 0.8,
    outerFn: jadePlaque,
    liningFn: marshDeep,
  });

  // 5 Carved marsh-fish bone-bead & jade pendant strands cascading down the `+Z` front apron!
  for (const dx of [-8, -4, 0, 4, 8]) {
    for (let by = 14; by <= 64; by += 8) {
      g.box(cx + dx - 1, by, cz + 11, cx + dx + 1, by + 3, cz + 13, by % 16 === 6 ? bronzeClasp : boneBead, MAT_METAL);
    }
  }

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 23. c11_wdb_lizardfolk_fishskin_jerkin (鱼皮防水衣, vs = 0.0076m)
 * Diamond-scale tanned sturgeon-skin sleeveless diving jerkin (`paint('scale', priHex)`) with open
 * vertical dorsal spine crest channel (`-Z`), bone-and-bronze cross-straps, and water-shedding tassets (`drape`).
 */
function buildLizardfolkFishskinJerkin(id, ctx, entry) {
  const vs = 0.0076;
  const g = grid(50, 80, 36, vs);
  const cx = 25;
  const cz = 18;
  const { priHex, secHex } = resolveDyes(ctx, 0x496178, 0x79916d);

  const sturgeonScale = paint('scale', priHex);
  const sturgeonDark = paint('scale', shadeColorHex(priHex, 0.70));
  const reedTrim = paint('thatch', secHex);
  const boneToggle = paint('metal', 0xe2d8c0);

  // Sleeveless scaled diving jerkin (`y = 24..72`) with open `-Z` dorsal spine crest channel (`dorsalSlotHalfW = 4`)!
  sculptTorsoShell(g, {
    cx,
    cz,
    yLo: 24,
    yHi: 72,
    waistRx: 11.8,
    waistRz: 8.6,
    chestRx: 14.8,
    chestRz: 10.4,
    dorsalSlotHalfW: 4,
    collarH: 6,
    sleeveLen: 0,
    bodyFn: (x, y, z) => (Math.abs(x - cx) >= 12 && y >= 50 ? reedTrim(x, y, z) : sturgeonScale(x, y, z)),
    liningFn: sturgeonDark,
    collarFn: reedTrim,
  });

  // Bone-and-bronze toggles down front waterproof overlap & dorsal lumbar/nape retention bars (`MAT_METAL`)
  for (const ty of [34, 46, 58, 67]) {
    g.box(cx - 3, ty, cz + 10, cx + 3, ty + 2, cz + 12, boneToggle, MAT_METAL);
  }
  g.box(cx - 6, 25, cz - 10, cx + 6, 28, cz - 8, boneToggle, MAT_METAL);
  g.box(cx - 6, 69, cz - 10, cx + 6, 72, cz - 8, boneToggle, MAT_METAL);

  // Flared water-shedding scaled hip tassets (`drape` `y = 0..26`, leaving `-Z` tail notch open)
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 26,
    yBottom: 0,
    deg0: -65,
    deg1: 245,
    uSteps: 48,
    vSteps: 26,
    rxTop: 12.0,
    rzTop: 8.8,
    rxHem: 15.2,
    rzHem: 11.2,
    pleats: 6,
    pleatAmp: 0.9,
    outerFn: (x, y, z) => (y <= 4 ? reedTrim(x, y, z) : sturgeonScale(x, y, z)),
    liningFn: sturgeonDark,
  });

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 24. c11_wdb_lizardfolk_plumevine_hunthat (羽冠藤猎帽, vs = 0.0066m)
 * Forward-tilted reptile-snout vine-woven marsh hunter hat on a carved cypress head stand (`y = 0..84`),
 * projecting snout sun-visor (`+Z`), bronze marsh badge, tall emerald wading-bird crest plumes, and rear vine shade (`drape`).
 */
function buildLizardfolkPlumevineHunthat(id, ctx, entry) {
  const vs = 0.0066;
  const g = grid(48, 86, 52, vs);
  const cx = 24;
  const cz = 23;
  const { priHex, secHex } = resolveDyes(ctx, 0x2c7854, 0xd89f38);

  const vineGreen = paint('thatch', priHex);
  const vineDark = paint('thatch', shadeColorHex(priHex, 0.70));
  const plumeGold = paint('feather', secHex);
  const plumeEmerald = paint('feather', shadeColorHex(priHex, 1.18));
  const bronzeTotem = paint('metal', 0xc8933c);
  const woodDark = paint('timber', 0x4d311d);
  const woodLight = paint('timber', 0x7b5132);

  sculptAtelierStand(g, cx, cz, 52, woodDark, woodLight, bronzeTotem, 44, 0);

  // Forward-tilted snout-shading wide vine brim (`y = 47..56`, elongated toward `+Z` snout!)
  for (let dz = -18; dz <= 24; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      const nd = Math.hypot(dx / 18.5, (dz - 3) / 20.5);
      if (nd < 0.48 || nd > 1.0) continue;
      const forwardTilt = Math.round(dz * -0.14);
      const py = clampInt(53 + forwardTilt, 46, 57);
      const fn = nd > 0.88 ? plumeGold : (dx + dz) % 3 === 0 ? vineDark : vineGreen;
      g.box(cx + dx, py, cz + dz, cx + dx, py + 1, cz + dz, fn, MAT_CLOTH);
    }
  }

  // Woven vine crown dome (`y = 53..68`) + bronze marsh-totem brow clasp (`MAT_METAL`)
  for (let y = 53; y <= 68; y += 1) {
    const t = (y - 53) / 15;
    const r = 10.6 * (1 - t * 0.48);
    g.ellipsoid(cx, y, cz, r, 1.1, r * 1.12, y <= 57 ? plumeGold : vineGreen, MAT_CLOTH);
  }
  g.box(cx - 3, 54, cz + 11, cx + 3, 59, cz + 13, bronzeTotem, MAT_METAL);

  // Sweeping marsh-heron crest plumes arching upward & backward (`y = 58..83`)!
  for (const [ox, peakY, endZ, fn] of [
    [0, 83, cz - 14, plumeEmerald],
    [-4, 78, cz - 12, plumeGold],
    [4, 78, cz - 12, plumeGold],
  ]) {
    strand(
      g,
      [
        [cx + ox, 59, cz + 4],
        [cx + ox, peakY - 4, cz - 4],
        [cx + ox, peakY, endZ],
      ],
      fn,
      1.6,
      MAT_CLOTH
    );
  }

  // Trailing woven vine-and-leaf neck shade curtain (`drape` on `-Z`, `y = 18..53`)
  drape(
    g,
    22,
    34,
    (iu, iv) => {
      const u = (iu / 22) * 2 - 1;
      const v = iv / 34;
      return [
        clampInt(cx + u * (11.0 + v * 3.0), 3, g.dimX - 4),
        clampInt(53 - v * 34, 18, 55),
        clampInt(cz - 13.0 - v * 3.5 + Math.cos(u * Math.PI * 3) * 1.2, 2, g.dimZ - 3),
      ];
    },
    (x, y, z) => (y <= 23 ? plumeGold(x, y, z) : vineGreen(x, y, z)),
    MAT_CLOTH
  );
  weldLatestDrapeAndLining(g, 22, 34, () => [0, 0, 1], vineDark, MAT_CLOTH);
  stitchLatestDrapeTopToAnchor(g, 22, cx, 53, cz - 12, vineGreen, MAT_CLOTH);

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/* ============================================================================
 * 2. CLIFFERRY FOLK & LAMPBORN ETHNIC ATTIRE (8 ITEMS)
 * ========================================================================== */

/**
 * 25. c11_wdb_clifferry_windsail_stole (风帆长披帛, vs = 0.0082m)
 * Clifferry sky-bridge navigator's twin-wing wind-sail stole with sculpted cloud-collar shoulder yoke
 * (`y = 82..98`), twin veinsilver wind-vane brooches (`MAT_METAL`), and twin aerodynamic gull-wing
 * sail streamers (`drape` `y = 0..86`) connected via a central wind-gauge back spine.
 */
function buildClifferryWindsailStole(id, ctx, entry) {
  const vs = 0.0082;
  const g = grid(66, 104, 40, vs);
  const cx = 33;
  const cz = 20;
  const { priHex, secHex } = resolveDyes(ctx, 0x486280, 0xe7e2d4);

  const sailSlate = paint('silk', priHex);
  const sailDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const cloudIvory = paint('silk', secHex);
  const veinSilver = paint('metal', 0xd6e1ed);

  // Lean sculpted cloud-shoulder yoke (`y = 80..98`) & twin veinsilver wind-vane brooches (`MAT_METAL`)
  sculptTorsoShell(g, {
    cx,
    cz,
    yLo: 80,
    yHi: 92,
    waistRx: 13.5,
    waistRz: 9.2,
    chestRx: 16.5,
    chestRz: 10.6,
    collarH: 7,
    sleeveLen: 0,
    bodyFn: cloudIvory,
    collarFn: sailSlate,
  });
  for (const s of [-1, 1]) {
    g.box(cx + s * 13 - 2, 84, cz + 7, cx + s * 13 + 2, 91, cz + 10, veinSilver, MAT_METAL);
  }

  // Twin sweeping aerodynamic wind-sail wing streamers (`drape` left & right from `y = 84` to `y = 0`)!
  for (const s of [-1, 1]) {
    drape(
      g,
      22,
      84,
      (iu, iv) => {
        const u = iu / 22; // 0 = inner spine edge, 1 = outer wingtip edge
        const v = iv / 84; // 0 = shoulder (y=84), 1 = grounded tail tip (y=0)
        const wingSpan = 9.0 + Math.sin(v * Math.PI * 0.78) * 11.5;
        const innerX = cx + s * (2.5 + v * 4.5);
        const px = clampInt(innerX + s * u * wingSpan, 2, g.dimX - 3);
        const sweepLift = Math.round(u * 10 * Math.sin(v * Math.PI * 0.7));
        const py = clampInt(84 - v * 84 + sweepLift, 0, 88);
        const billowZ = cz - 8.5 - Math.sin(v * Math.PI * 0.9) * 7.0 + u * 5.0;
        return [px, py, clampInt(billowZ, 2, g.dimZ - 3)];
      },
      (x, y, z) => (Math.abs(x - cx) >= 22 || y <= 8 || (y >= 42 && y <= 45) ? cloudIvory(x, y, z) : sailSlate(x, y, z)),
      MAT_CLOTH
    );
    weldLatestDrapeAndLining(g, 22, 84, () => [0, 0, 1], sailDeep, MAT_CLOTH);
    stitchLatestDrapeTopToAnchor(g, 22, cx + s * 10, 83, cz - 7, cloudIvory, MAT_CLOTH);
  }

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 26. c11_wdb_clifferry_cloudknot_tunic (云崖窄袖衣, vs = 0.0076m)
 * Clifferry alpine climber tunic with standing cloud-scroll collar, 7 snag-free corded frog knots &
 * veinsilver toggle pins, wrist-cinched climbing sleeves, and side-vented climber skirt (`drape`).
 */
function buildClifferryCloudknotTunic(id, ctx, entry) {
  const vs = 0.0076;
  const g = grid(58, 82, 36, vs);
  const cx = 29;
  const cz = 18;
  const { priHex, secHex } = resolveDyes(ctx, 0x304274, 0xe3e8ef);

  const indigoCloth = paint('silk', priHex);
  const indigoDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const cloudCord = paint('silk', secHex);
  const silverToggle = paint('metal', 0xd4dfec);

  sculptTorsoShell(g, {
    cx,
    cz,
    yLo: 24,
    yHi: 72,
    waistRx: 11.0,
    waistRz: 8.0,
    chestRx: 14.0,
    chestRz: 9.8,
    collarH: 7,
    sleeveLen: 14,
    sleeveDrop: 19,
    sleeveR: 3.8, // snag-free slim climbing sleeves!
    bodyFn: indigoCloth,
    liningFn: indigoDeep,
    collarFn: cloudCord,
    sleeveFn: indigoCloth,
    cuffFn: cloudCord,
  });

  // 7 Snag-free cloud-knot horizontal frog clasps + veinsilver center pins down front placket (`y = 28..70`)!
  g.box(cx - 2, 26, cz + 8, cx + 2, 72, cz + 10, cloudCord, MAT_CLOTH);
  for (let k = 0; k < 7; k += 1) {
    const ky = 30 + k * 6;
    g.box(cx - 5, ky, cz + 9, cx + 5, ky + 1, cz + 11, cloudCord, MAT_CLOTH);
    g.set(cx, ky, cz + 11, silverToggle(cx, ky, cz + 11), MAT_METAL);
    g.set(cx, ky + 1, cz + 11, silverToggle(cx, ky + 1, cz + 11), MAT_METAL);
  }

  // Split-side agile cliff-climbing lower tunic skirt (`drape` `y = 0..26`)
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 26,
    yBottom: 0,
    rxTop: 11.2,
    rzTop: 8.2,
    rxHem: 14.0,
    rzHem: 10.2,
    pleats: 6,
    pleatAmp: 0.8,
    outerFn: (x, y, z) => (y <= 3 ? cloudCord(x, y, z) : indigoCloth(x, y, z)),
    liningFn: indigoDeep,
  });

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 27. c11_wdb_clifferry_astrolabe_crest (观星束发冠, vs = 0.0062m)
 * Openwork engraved brass astrolabe hair-crest coronet on a walnut astronomer head bust (`y = 0..86`),
 * tapered lateral clifferry-ear recesses, golden wing-fins, and trailing indigo silk ribbons (`drape`).
 */
function buildClifferryAstrolabeCrest(id, ctx, entry) {
  const vs = 0.0062;
  const g = grid(48, 88, 42, vs);
  const cx = 24;
  const cz = 21;
  const { priHex, secHex } = resolveDyes(ctx, 0x294b86, 0xdca83c);

  const indigoVelvet = paint('silk', priHex);
  const indigoDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const goldSilk = paint('silk', secHex);
  const brassAstrolabe = paint('metal', 0xe0ad3e);
  const starGem = paint('glaze', 0x7dd3fc);
  const woodDark = paint('timber', 0x4b301c);
  const woodLight = paint('timber', 0x7a4f31);

  sculptAtelierStand(g, cx, cz, 52, woodDark, woodLight, brassAstrolabe, 45, 0);

  // Indigo velvet coronet headband (`y = 50..59`) sculpted with tapered lateral ear recesses (`x = cx +- 11`)!
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const isEarRecess = Math.abs(Math.cos(rad)) > 0.86;
    const yLo = isEarRecess ? 54 : 50;
    const px = clampInt(cx + Math.cos(rad) * 10.6, 3, g.dimX - 4);
    const pz = clampInt(cz + Math.sin(rad) * 11.4, 3, g.dimZ - 4);
    g.box(px, yLo, pz, px + 1, 59, pz + 1, indigoVelvet, MAT_CLOTH);
  }

  // Openwork engraved brass astrolabe meridian arcs & celestial sight crest (`y = 58..85`, `MAT_METAL`)!
  for (let deg = -85; deg <= 85; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.sin(rad) * 11.5, 3, g.dimX - 4);
    const py = clampInt(62 + Math.cos(rad) * 21.0, 58, 86);
    g.box(px, py, cz + 2, px + 1, py + 1, cz + 4, brassAstrolabe, MAT_METAL);
  }
  g.ellipsoid(cx, 73, cz + 3, 4.2, 4.2, 1.6, brassAstrolabe, MAT_METAL);
  g.ellipsoid(cx, 73, cz + 4, 2.0, 2.0, 1.4, starGem, MAT_GLOW);

  // Swept-up lateral golden wing-fins (`x = cx +- 13, y = 56..74`)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 11, 56, cz + 2],
        [cx + s * 15, 67, cz - 1],
        [cx + s * 17, 76, cz - 5],
      ],
      goldSilk,
      1.5,
      MAT_CLOTH
    );
  }

  // Twin trailing indigo-and-gold silk hair-crest ribbons (`drape` on `-Z`, `y = 12..56`)
  drape(
    g,
    18,
    44,
    (iu, iv) => {
      const u = (iu / 18) * 2 - 1;
      const v = iv / 44;
      const split = Math.sign(u || 1) * v * 3.5;
      return [
        clampInt(cx + u * 7.5 + split, 3, g.dimX - 4),
        clampInt(56 - v * 44, 11, 58),
        clampInt(cz - 11.8 - v * 4.5 + Math.sin(v * Math.PI * 1.5) * 1.8, 2, g.dimZ - 3),
      ];
    },
    (x, y, z) => (y <= 18 || Math.abs(x - cx) <= 2 ? goldSilk(x, y, z) : indigoVelvet(x, y, z)),
    MAT_CLOTH
  );
  weldLatestDrapeAndLining(g, 18, 44, () => [0, 0, 1], indigoDeep, MAT_CLOTH);
  stitchLatestDrapeTopToAnchor(g, 18, cx, 55, cz - 11, indigoVelvet, MAT_CLOTH);

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 28. c11_wdb_clifferry_highwind_visorwrap (高空护目巾, vs = 0.0062m)
 * Supple wind-leather canyon-crossing face & brow visorwrap on a walnut head stand (`y = 0..74`),
 * twin smoky-amber crystal anti-glare lenses in brass bezels (`+Z`), and crossed slate wind-ties (`drape`).
 */
function buildClifferryHighwindVisorwrap(id, ctx, entry) {
  const vs = 0.0062;
  const g = grid(46, 76, 40, vs);
  const cx = 23;
  const cz = 20;
  const { priHex, secHex } = resolveDyes(ctx, 0x764c33, 0x4c627d);

  const windLeather = paint('timber', priHex);
  const leatherDark = paint('timber', shadeColorHex(priHex, 0.72));
  const slateWrap = paint('silk', secHex);
  const slateDeep = paint('silk', shadeColorHex(secHex, 0.72));
  const brassBezel = paint('metal', 0xd8a33e);
  const teaCrystal = paint('glaze', 0xf59e0b);
  const woodDark = paint('timber', 0x492f1c);
  const woodLight = paint('timber', 0x764d30);

  sculptAtelierStand(g, cx, cz, 54, woodDark, woodLight, brassBezel, 48, 0);

  // Wind-leather face mask & high-bridge brow wrap (`y = 38..62`) + slate-blue turban crown (`y = 58..71`)
  for (let y = 38; y <= 70; y += 1) {
    const r = y > 62 ? 10.8 - (y - 62) * 0.45 : 10.8;
    const fn = y >= 58 ? slateWrap : windLeather;
    sculptEllipticGirdle(g, {
      cx,
      cz,
      y0: y,
      y1: y,
      rx: r,
      rz: r * 1.05,
      thick: 1.8,
      colorFn: fn,
    });
  }

  // Twin rectangular smoky-amber crystal anti-glare lenses set in forged brass brow bezels (`+Z`, `y = 50..57`)!
  g.box(cx - 10, 50, cz + 11, cx + 10, 57, cz + 13, brassBezel, MAT_METAL);
  for (const s of [-1, 1]) {
    g.box(cx + s * 5 - 3, 51, cz + 12, cx + s * 5 + 3, 56, cz + 14, teaCrystal, MAT_GLOW);
  }

  // Crossed rear slate-blue wind-tie streamers & throat drape (`drape` on `-Z`, `y = 12..46`)
  drape(
    g,
    20,
    34,
    (iu, iv) => {
      const u = (iu / 20) * 2 - 1;
      const v = iv / 34;
      return [
        clampInt(cx + u * (9.5 + v * 3.5), 3, g.dimX - 4),
        clampInt(46 - v * 34, 12, 48),
        clampInt(cz - 11.8 - v * 3.8 + Math.cos(u * Math.PI * 2) * 1.2, 2, g.dimZ - 3),
      ];
    },
    (x, y, z) => (y <= 18 ? windLeather(x, y, z) : slateWrap(x, y, z)),
    MAT_CLOTH
  );
  weldLatestDrapeAndLining(g, 20, 34, () => [0, 0, 1], slateDeep, MAT_CLOTH);
  stitchLatestDrapeTopToAnchor(g, 20, cx, 45, cz - 11, leatherDark, MAT_CLOTH);

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 29. c11_wdb_lampborn_warmglow_silkshawl (暖光丝绸帔, vs = 0.0080m)
 * Translucent amber silkworm cloud-shoulder shawl with open clavicle glow-vents, luminous glaze
 * throat clasp in brass setting, and embroidered lantern-motif silk shawl panels (`drape`).
 */
function buildLampbornWarmglowSilkshawl(id, ctx, entry) {
  const vs = 0.0080;
  const g = grid(60, 98, 40, vs);
  const cx = 30;
  const cz = 20;
  const { priHex, secHex } = resolveDyes(ctx, 0xd69028, 0xeae4d3);

  const amberSilk = paint('silk', priHex);
  const amberDeep = paint('silk', shadeColorHex(priHex, 0.74));
  const creamBrocade = paint('silk', secHex);
  const gildedBrass = paint('metal', 0xe5b244);
  const warmGlaze = paint('glaze', 0xffcf56);

  // Scalloped lotus-petal cloud-collar yoke (`y = 70..92`) with open clavicle luminance vents & glowing clasp!
  sculptTorsoShell(g, {
    cx,
    cz,
    yLo: 70,
    yHi: 88,
    waistRx: 14.5,
    waistRz: 10.2,
    chestRx: 17.5,
    chestRz: 11.6,
    collarH: 6,
    sleeveLen: 0,
    bodyFn: (x, y, z) => ((Math.abs(x - cx) + y) % 6 <= 1 ? creamBrocade(x, y, z) : amberSilk(x, y, z)),
    collarFn: creamBrocade,
  });
  // Carve symmetric clavicle luminance glow-vents on front upper chest (`y = 79..85, x = cx +- 8`)
  g.clearBox(cx - 10, 80, cz + 7, cx - 6, 84, cz + 13);
  g.clearBox(cx + 6, 80, cz + 7, cx + 10, 84, cz + 13);
  g.box(cx - 4, 80, cz + 10, cx + 4, 86, cz + 12, gildedBrass, MAT_METAL);
  g.box(cx - 2, 81, cz + 11, cx + 2, 85, cz + 13, warmGlaze, MAT_GLOW);

  // Flowing amber-and-cream lantern-embroidered long silk shawl (`drape` `y = 0..74`)
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 74,
    yBottom: 0,
    deg0: 115,
    deg1: 425,
    uSteps: 58,
    vSteps: 74,
    rxTop: 16.0,
    rzTop: 11.0,
    rxHem: 23.5,
    rzHem: 15.6,
    pleats: 10,
    pleatAmp: 1.6,
    outerFn: (x, y, z) => (y <= 6 || (y >= 10 && y <= 13) ? creamBrocade(x, y, z) : amberSilk(x, y, z)),
    liningFn: amberDeep,
  });

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 30. c11_wdb_lampborn_dawnstar_ritualskirt (晨星祭礼裙, vs = 0.0080m)
 * Lampborn night-vigil multi-layered gold-thread pleated ritual skirt with gilded star coronet waist,
 * scalloped gold overskirt peplum (`drape`), full ivory skirt (`drape`), and shimmering mica inlays (`MAT_GLOW`).
 */
function buildLampbornDawnstarRitualskirt(id, ctx, entry) {
  const vs = 0.0080;
  const g = grid(56, 92, 42, vs);
  const cx = 28;
  const cz = 21;
  const { priHex, secHex } = resolveDyes(ctx, 0xe3e8ef, 0xdca93c);

  const dawnIvory = paint('silk', priHex);
  const dawnShadow = paint('silk', shadeColorHex(priHex, 0.76));
  const starGoldSilk = paint('silk', secHex);
  const gildedMetal = paint('metal', 0xe8b746);
  const micaGlow = paint('glaze', 0xffe082);

  // Gilded brocade high waist girdle (`y = 74..88`) + dawnstar metal front buckle
  sculptEllipticGirdle(g, {
    cx,
    cz,
    y0: 74,
    y1: 88,
    rx: 12.8,
    rz: 9.6,
    thick: 2.6,
    colorFn: (_x, _y, _z, _deg, row) => (row <= 2 || row >= 12 ? gildedMetal(_x, _y, _z) : starGoldSilk(_x, _y, _z)),
  });
  g.ellipsoid(cx, 81, cz + 12, 3.6, 3.6, 1.6, gildedMetal, MAT_METAL);
  g.ellipsoid(cx, 81, cz + 13, 1.8, 1.8, 1.2, micaGlow, MAT_GLOW);

  // Full-length pleated ivory vigil skirt (`drape` `y = 0..76`)
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 76,
    yBottom: 0,
    uSteps: 60,
    vSteps: 76,
    rxTop: 13.0,
    rzTop: 9.8,
    rxHem: 22.5,
    rzHem: 16.5,
    pleats: 12,
    pleatAmp: 1.6,
    outerFn: (x, y, z) => (y <= 5 ? starGoldSilk(x, y, z) : dawnIvory(x, y, z)),
    liningFn: dawnShadow,
  });

  // Upper scalloped golden-star overskirt peplum (`drape` `y = 46..76`) + mica light-refracting plaques!
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 76,
    yBottom: 46,
    uSteps: 48,
    vSteps: 28,
    rxTop: 13.6,
    rzTop: 10.2,
    rxHem: 18.2,
    rzHem: 13.6,
    pleats: 8,
    pleatAmp: 1.2,
    hemLiftFn: (u) => Math.round(Math.abs(Math.sin(u * Math.PI * 6)) * 8),
    outerFn: starGoldSilk,
    liningFn: dawnIvory,
  });
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const mx = Math.round(cx + Math.cos(ang) * 19.2);
    const mz = Math.round(cz + Math.sin(ang) * 14.2);
    g.box(mx, 22, mz, mx + 1, 25, mz + 1, micaGlow, MAT_GLOW);
  }

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 31. c11_wdb_lampborn_glazelantern_sash (琉璃提灯绶, vs = 0.0066m)
 * Gold-embroidered cobalt velvet waist sash on a carved walnut hip stand (`y = 0..76`), left-hip
 * brocade streamers (`drape`), and right-hip forged-brass cradle suspending an octagonal warm-glowing
 * glaze lantern (`MAT_METAL` + `MAT_GLOW`).
 */
function buildLampbornGlazelanternSash(id, ctx, entry) {
  const vs = 0.0066;
  const g = grid(52, 78, 38, vs);
  const cx = 26;
  const cz = 19;
  const { priHex, secHex } = resolveDyes(ctx, 0x2a4c86, 0xd9a03a);

  const cobaltVelvet = paint('silk', priHex);
  const cobaltDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const goldBrocade = paint('silk', secHex);
  const brassFrame = paint('metal', 0xe2af42);
  const lanternCore = paint('glaze', 0xffc947);
  const woodDark = paint('timber', 0x4d311d);
  const woodLight = paint('timber', 0x7b5132);

  sculptAtelierStand(g, cx, cz, 73, woodDark, woodLight, brassFrame, 0, 52);

  // Embroidered cobalt-and-gold velvet waist girdle (`y = 47..61`)
  sculptEllipticGirdle(g, {
    cx,
    cz,
    y0: 47,
    y1: 61,
    rx: 13.0,
    rz: 9.6,
    thick: 2.6,
    colorFn: (x, y, z, _deg, row) => (row <= 1 || row >= 13 || row === 7 ? goldBrocade(x, y, z) : cobaltVelvet(x, y, z)),
  });
  g.box(cx - 4, 50, cz + 11, cx + 4, 58, cz + 13, brassFrame, MAT_METAL);

  // Left-hip (`-X`) twin brocade-bordered velvet waist streamers (`drape` `y = 10..50`)
  drape(
    g,
    16,
    40,
    (iu, iv) => {
      const u = iu / 16;
      const v = iv / 40;
      return [
        clampInt(cx - 14 - v * 4.5 + (u - 0.5) * 6.5, 2, g.dimX - 3),
        clampInt(50 - v * 40, 10, 52),
        clampInt(cz - 5 + u * 9 + Math.sin(v * Math.PI * 1.4) * 1.8, 3, g.dimZ - 4),
      ];
    },
    (x, y, z) => (y <= 16 ? goldBrocade(x, y, z) : cobaltVelvet(x, y, z)),
    MAT_CLOTH
  );
  weldLatestDrapeAndLining(g, 16, 40, () => [1, 0, 0], cobaltDeep, MAT_CLOTH);
  stitchLatestDrapeTopToAnchor(g, 16, cx - 13, 50, cz, cobaltVelvet, MAT_CLOTH);

  // Right-hip (`+X`) forged-brass suspension cradle & miniature octagonal glowing glaze lantern (`y = 26..52`)!
  const lx = cx + 17;
  strand(g, [[cx + 13, 54, cz], [lx, 52, cz], [lx, 44, cz]], brassFrame, 1.1, MAT_METAL);
  g.box(lx - 4, 27, cz - 4, lx + 4, 30, cz + 4, brassFrame, MAT_METAL);
  g.box(lx - 3, 30, cz - 3, lx + 3, 40, cz + 3, lanternCore, MAT_GLOW);
  g.box(lx - 5, 40, cz - 5, lx + 5, 43, cz + 5, brassFrame, MAT_METAL);
  for (const [ox, oz] of [
    [-3, -3],
    [-3, 3],
    [3, -3],
    [3, 3],
  ]) {
    g.box(lx + ox, 30, cz + oz, lx + ox, 40, cz + oz, brassFrame, MAT_METAL);
  }

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 32. c11_wdb_lampborn_moonveil_mitre (月白垂纱冠, vs = 0.0064m)
 * Tall folded moon-white ceremonial mitre on a walnut officiant head bust (`y = 0..86`), open top
 * halo-heat skylight (`MAT_GLOW`), pale-gold trim, and sheer twin back/side veils (`drape`).
 */
function buildLampbornMoonveilMitre(id, ctx, entry) {
  const vs = 0.0064;
  const g = grid(48, 88, 42, vs);
  const cx = 24;
  const cz = 21;
  const { priHex, secHex } = resolveDyes(ctx, 0xe8e3d4, 0xe1cfa2);

  const moonSilk = paint('silk', priHex);
  const moonShade = paint('silk', shadeColorHex(priHex, 0.78));
  const paleGold = paint('silk', secHex);
  const gildedTrim = paint('metal', 0xe5b548);
  const haloGlow = paint('glaze', 0xfff0b3);
  const woodDark = paint('timber', 0x4b301c);
  const woodLight = paint('timber', 0x7a4f31);

  sculptAtelierStand(g, cx, cz, 50, woodDark, woodLight, gildedTrim, 43, 0);

  // Tall folded crescent-peak ceremonial mitre (`y = 48..86`) with open crown skylight window (`y = 70..80`)!
  for (let y = 48; y <= 85; y += 1) {
    const t = (y - 48) / 37;
    const rx = 11.2 * (1 - t * 0.42);
    const rz = 11.6 * (1 - t * 0.55);
    sculptEllipticGirdle(g, {
      cx,
      cz,
      y0: y,
      y1: y,
      rx,
      rz,
      thick: 2.0,
      colorFn: (x, py, z) => (py <= 52 || Math.abs(x - cx) <= 1 ? paleGold(x, py, z) : moonSilk(x, py, z)),
    });
  }
  // Carve skylight ventilation aperture near mitre crown & inset warm halo glow + gilded frame
  g.clearBox(cx - 3, 70, cz - 8, cx + 3, 79, cz + 9);
  g.box(cx - 2, 69, cz - 2, cx + 2, 76, cz + 2, haloGlow, MAT_GLOW);
  g.box(cx - 4, 68, cz + 6, cx + 4, 71, cz + 8, gildedTrim, MAT_METAL);

  // Twin sheer moon-white veil panels draping gracefully down sides & back (`drape` `y = 12..54`)
  for (const s of [-1, 1]) {
    drape(
      g,
      16,
      42,
      (iu, iv) => {
        const u = iu / 16;
        const v = iv / 42;
        const ang = (s > 0 ? -20 : 140) + u * 85;
        const rad = (ang * Math.PI) / 180;
        const r = 11.4 + v * 5.2;
        return [
          clampInt(cx + Math.cos(rad) * r, 2, g.dimX - 3),
          clampInt(54 - v * 42, 11, 56),
          clampInt(cz + Math.sin(rad) * r - v * 3.2, 2, g.dimZ - 3),
        ];
      },
      (x, y, z) => (y <= 16 ? paleGold(x, y, z) : moonSilk(x, y, z)),
      MAT_CLOTH
    );
    weldLatestDrapeAndLining(g, 16, 42, () => [-s, 0, 0], moonShade, MAT_CLOTH);
    stitchLatestDrapeTopToAnchor(g, 16, cx + s * 9, 52, cz - 4, moonSilk, MAT_CLOTH);
  }

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/* ============================================================================
 * 3. RIDGEBORN & WOODLAND GIANT ETHNIC ATTIRE (4 ITEMS)
 * ========================================================================== */

/**
 * 33. c11_wdb_ridgeborn_snowpeak_furmantle (雪岭毛皮披, vs = 0.0086m)
 * Giantkin broad-clavicle alpine crag-ram & snow-bear fur great-mantle with wide ivory-fleece
 * shoulder saddle, forged-iron & horn crossbar clasp, and thick layered pelt cape (`drape` to y = 0).
 */
function buildRidgebornSnowpeakFurmantle(id, ctx, entry) {
  const vs = 0.0086;
  const g = grid(66, 104, 42, vs);
  const cx = 33;
  const cz = 21;
  const { priHex, secHex } = resolveDyes(ctx, 0x767c86, 0xe6e1d3);

  const cragPelt = paint('fur', priHex);
  const cragShadow = paint('fur', shadeColorHex(priHex, 0.70));
  const snowFleece = paint('fur', secHex);
  const frostIron = paint('metal', 0x626c7a);

  // Extra-broad giantkin fur shoulder mantle (`y = 70..98`, wide clavicle gussets `chestRx = 20`!)
  sculptTorsoShell(g, {
    cx,
    cz,
    yLo: 70,
    yHi: 90,
    waistRx: 16.5,
    waistRz: 11.0,
    chestRx: 20.0,
    chestRz: 12.6,
    wallThick: 3.2,
    collarH: 9,
    sleeveLen: 0,
    bodyFn: snowFleece,
    liningFn: cragShadow,
    collarFn: snowFleece,
  });
  // Forged frost-iron & mountain-horn heavy chest chain clasp (`MAT_METAL`)
  g.box(cx - 9, 82, cz + 10, cx + 9, 86, cz + 13, frostIron, MAT_METAL);

  // Heavy wind-proof layered snowpeak fur great-cape (`drape` `y = 0..78`) with jagged fur-tail hem!
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 78,
    yBottom: 0,
    deg0: 112,
    deg1: 428,
    uSteps: 62,
    vSteps: 78,
    rxTop: 18.0,
    rzTop: 11.6,
    rxHem: 26.0,
    rzHem: 16.8,
    pleats: 9,
    pleatAmp: 1.8,
    hemLiftFn: (u) => Math.round(Math.abs(Math.sin(u * Math.PI * 7)) * 5),
    outerFn: (x, y, z) => (y >= 66 || y <= 7 ? snowFleece(x, y, z) : cragPelt(x, y, z)),
    liningFn: cragShadow,
  });

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 34. c11_wdb_ridgeborn_peakcrest_girdle (雪峰宽腰带, vs = 0.0070m)
 * Triple-layered oxhide giantkin lumbar-support champion girdle on a carved oak waist stand (`y = 0..76`),
 * riveted forged-iron snowpeak totem front plate (`MAT_METAL`), and studded leather tassets (`drape`).
 */
function buildRidgebornPeakcrestGirdle(id, ctx, entry) {
  const vs = 0.0070;
  const g = grid(54, 78, 38, vs);
  const cx = 27;
  const cz = 19;
  const { priHex, secHex } = resolveDyes(ctx, 0x764c32, 0xb9c3d0);

  const oxhideBelt = paint('timber', priHex);
  const oxhideDark = paint('timber', shadeColorHex(priHex, 0.72));
  const frostTrim = paint('fur', secHex);
  const forgedIron = paint('metal', 0x5c6675);
  const silverPeak = paint('metal', 0xd6e0ec);
  const woodDark = paint('timber', 0x452c1a);
  const woodLight = paint('timber', 0x72492d);

  sculptAtelierStand(g, cx, cz, 73, woodDark, woodLight, forgedIron, 0, 50);

  // Triple-layered deep-lumbar giantkin support girdle (`y = 38..62`) with fur-lined top/bottom edges
  sculptEllipticGirdle(g, {
    cx,
    cz,
    y0: 38,
    y1: 62,
    rx: 14.5,
    rz: 10.4,
    thick: 3.2,
    colorFn: (x, y, z, _deg, row) => (row <= 2 || row >= 22 || row === 12 ? frostTrim(x, y, z) : oxhideBelt(x, y, z)),
  });

  // Riveted forged-iron & silver snowpeak relief totem front plate (`+Z`, `x = cx - 8..cx + 8, y = 40..60`)!
  g.box(cx - 8, 40, cz + 11, cx + 8, 60, cz + 14, forgedIron, MAT_METAL);
  // Stepped snowpeak mountain crest relief in gleaming silver (`MAT_METAL`)
  for (let k = 0; k <= 5; k += 1) {
    g.box(cx - 6 + k, 43 + k * 2, cz + 14, cx + 6 - k, 45 + k * 2, cz + 15, silverPeak, MAT_METAL);
  }

  // Hanging studded leather lumbar & hip tasset straps (`drape` `y = 12..40`)
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 40,
    yBottom: 12,
    deg0: 140,
    deg1: 400,
    uSteps: 40,
    vSteps: 28,
    rxTop: 14.8,
    rzTop: 10.6,
    rxHem: 16.6,
    rzHem: 12.0,
    pleats: 6,
    pleatAmp: 0.8,
    hemLiftFn: (u) => Math.round(Math.abs(Math.sin(u * Math.PI * 5)) * 7),
    outerFn: (x, y, z) => (y <= 15 ? frostTrim(x, y, z) : oxhideBelt(x, y, z)),
    liningFn: oxhideDark,
  });

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 35. c11_wdb_woodgiant_mossweave_tunic (古林苔纹袍, vs = 0.0084m)
 * Woodland giant bast-bark & velvet-moss wide-sleeved tunic robe with pleated underarm reach gussets,
 * leaf-vein chevron embroidery, amber-bronze buttons (`MAT_METAL`), and full moss-trimmed robe skirt (`drape`).
 */
function buildWoodgiantMossweaveTunic(id, ctx, entry) {
  const vs = 0.0084;
  const g = grid(66, 98, 40, vs);
  const cx = 33;
  const cz = 20;
  const { priHex, secHex } = resolveDyes(ctx, 0x4f3d30, 0x567340);

  const bastBark = paint('timber', priHex);
  const bastShadow = paint('timber', shadeColorHex(priHex, 0.72));
  const velvetMoss = paint('fur', secHex);
  const amberBronze = paint('metal', 0xc99238);

  // Broad woodland-giant bast-bark torso & wide long-reach sleeves (`y = 42..90`) with mossy underarm gussets!
  sculptTorsoShell(g, {
    cx,
    cz,
    yLo: 42,
    yHi: 88,
    waistRx: 13.6,
    waistRz: 9.6,
    chestRx: 17.2,
    chestRz: 11.4,
    collarH: 7,
    sleeveLen: 15,
    sleeveDrop: 20,
    sleeveR: 5.4,
    bodyFn: (x, y, z) => {
      const underarmGusset = Math.abs(x - cx) >= 13 && y >= 58 && y <= 78;
      const leafChevron = Math.abs(x - cx) <= 7 && (Math.abs(x - cx) + y) % 7 <= 1;
      return underarmGusset || leafChevron ? velvetMoss(x, y, z) : bastBark(x, y, z);
    },
    liningFn: bastShadow,
    collarFn: velvetMoss,
    sleeveFn: bastBark,
    cuffFn: velvetMoss,
  });
  for (const by of [50, 62, 74, 84]) {
    g.box(cx - 2, by, cz + 10, cx + 2, by + 2, cz + 13, amberBronze, MAT_METAL);
  }

  // Wide pleated woodland robe skirt (`drape` `y = 0..44`) with living velvet-moss border
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 44,
    yBottom: 0,
    uSteps: 60,
    vSteps: 44,
    rxTop: 13.8,
    rzTop: 9.8,
    rxHem: 20.5,
    rzHem: 14.5,
    pleats: 10,
    pleatAmp: 1.5,
    outerFn: (x, y, z) => (y <= 6 || (y >= 10 && y <= 12) ? velvetMoss(x, y, z) : bastBark(x, y, z)),
    liningFn: bastShadow,
  });

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/**
 * 36. c11_wdb_woodgiant_vineblossom_cape (藤花肩披风, vs = 0.0086m)
 * Woodland giant spring-rite broad timber-saddle shoulder cape with amber-wood flower clasps (`MAT_METAL`
 * + `MAT_GLOW`), spiraling living vines & white blossoms, and serrated leaf-tip forest mantle (`drape`).
 */
function buildWoodgiantVineblossomCape(id, ctx, entry) {
  const vs = 0.0086;
  const g = grid(66, 102, 42, vs);
  const cx = 33;
  const cz = 21;
  const { priHex, secHex } = resolveDyes(ctx, 0x2f5b3c, 0x7c9470);

  const canopyLeaf = paint('thatch', priHex);
  const canopyDeep = paint('thatch', shadeColorHex(priHex, 0.70));
  const tenderVine = paint('fur', secHex);
  const blossomIvory = paint('silk', 0xf4efe2);
  const amberClasp = paint('metal', 0xd69838);
  const amberHeart = paint('glaze', 0xffc84a);

  // Broad timber-saddle mossy shoulder mantle (`y = 70..96`) + twin carved amber flower clasps!
  sculptTorsoShell(g, {
    cx,
    cz,
    yLo: 70,
    yHi: 88,
    waistRx: 16.0,
    waistRz: 10.8,
    chestRx: 19.6,
    chestRz: 12.4,
    collarH: 7,
    sleeveLen: 0,
    bodyFn: (x, y, z) => ((x + y) % 5 === 0 ? blossomIvory(x, y, z) : tenderVine(x, y, z)),
    collarFn: tenderVine,
  });
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 13, 82, cz + 11, 3.6, 3.6, 1.8, amberClasp, MAT_METAL);
    g.ellipsoid(cx + s * 13, 82, cz + 12, 1.8, 1.8, 1.4, amberHeart, MAT_GLOW);
  }

  // Serrated leaf-tip forest spring cape (`drape` `y = 0..76`) woven with spiraling vines & white blossoms!
  sculptRadialDrapeSkirt(g, {
    cx,
    cz,
    yTop: 76,
    yBottom: 0,
    deg0: 112,
    deg1: 428,
    uSteps: 62,
    vSteps: 76,
    rxTop: 17.5,
    rzTop: 11.4,
    rxHem: 25.5,
    rzHem: 16.5,
    pleats: 10,
    pleatAmp: 1.7,
    hemLiftFn: (u) => Math.round(Math.abs(Math.sin(u * Math.PI * 8)) * 6),
    outerFn: (x, y, z) => {
      const vineSpiral = (x + y) % 11 <= 1;
      const blossomDot = (x * 3 + y * 5) % 29 === 0 && y > 12;
      if (blossomDot) return blossomIvory(x, y, z);
      if (vineSpiral || y <= 6) return tenderVine(x, y, z);
      return canopyLeaf(x, y, z);
    },
    liningFn: canopyDeep,
  });

  return finalizeEthnicGarment(id, g, ctx, entry);
}

/* ============================================================================
 * PART 2 V3 REGISTRY & UPGRADE ENTRYPOINT (18 GARMENTS -> FULL-PACK 36/36)
 * ========================================================================== */

export const WARDROBE_17RACE_B_PART2_SPECS = Object.freeze({
  c11_wdb_catfolk_bellcord_agilitysash: {
    build: buildCatfolkBellcordAgilitysash,
    vs: 0.0064,
    span: [37, 77, 25],
  },
  c11_wdb_catfolk_softsole_nightboots: {
    build: buildCatfolkSoftsoleNightboots,
    vs: 0.0066,
    span: [45, 67, 28],
  },
  c11_wdb_lizardfolk_reedweave_raincape: {
    build: buildLizardfolkReedweaveRaincape,
    vs: 0.0082,
    span: [53, 99, 36],
  },
  c11_wdb_lizardfolk_bonebead_ritualkilt: {
    build: buildLizardfolkBonebeadRitualkilt,
    vs: 0.0078,
    span: [43, 84, 28],
  },
  c11_wdb_lizardfolk_fishskin_jerkin: {
    build: buildLizardfolkFishskinJerkin,
    vs: 0.0076,
    span: [31, 79, 24],
  },
  c11_wdb_lizardfolk_plumevine_hunthat: {
    build: buildLizardfolkPlumevineHunthat,
    vs: 0.0066,
    span: [37, 85, 42],
  },
  c11_wdb_clifferry_windsail_stole: {
    build: buildClifferryWindsailStole,
    vs: 0.0082,
    span: [53, 100, 26],
  },
  c11_wdb_clifferry_cloudknot_tunic: {
    build: buildClifferryCloudknotTunic,
    vs: 0.0076,
    span: [57, 80, 23],
  },
  c11_wdb_clifferry_astrolabe_crest: {
    build: buildClifferryAstrolabeCrest,
    vs: 0.0062,
    span: [37, 78, 31],
  },
  c11_wdb_clifferry_highwind_visorwrap: {
    build: buildClifferryHighwindVisorwrap,
    vs: 0.0062,
    span: [27, 71, 32],
  },
  c11_wdb_lampborn_warmglow_silkshawl: {
    build: buildLampbornWarmglowSilkshawl,
    vs: 0.0080,
    span: [51, 95, 32],
  },
  c11_wdb_lampborn_dawnstar_ritualskirt: {
    build: buildLampbornDawnstarRitualskirt,
    vs: 0.0080,
    span: [49, 89, 33],
  },
  c11_wdb_lampborn_glazelantern_sash: {
    build: buildLampbornGlazelanternSash,
    vs: 0.0066,
    span: [45, 77, 26],
  },
  c11_wdb_lampborn_moonveil_mitre: {
    build: buildLampbornMoonveilMitre,
    vs: 0.0064,
    span: [35, 86, 29],
  },
  c11_wdb_ridgeborn_snowpeak_furmantle: {
    build: buildRidgebornSnowpeakFurmantle,
    vs: 0.0086,
    span: [54, 100, 36],
  },
  c11_wdb_ridgeborn_peakcrest_girdle: {
    build: buildRidgebornPeakcrestGirdle,
    vs: 0.0070,
    span: [35, 77, 29],
  },
  c11_wdb_woodgiant_mossweave_tunic: {
    build: buildWoodgiantMossweaveTunic,
    vs: 0.0084,
    span: [66, 96, 31],
  },
  c11_wdb_woodgiant_vineblossom_cape: {
    build: buildWoodgiantVineblossomCape,
    vs: 0.0086,
    span: [55, 96, 34],
  },
});

export { MASTER };

export function upgradeWardrobe17RaceBPart2Entry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const cfg = WARDROBE_17RACE_B_PART2_SPECS[entry.id];
  if (!cfg) return entry;
  const boundBuild = (id, ctx) => cfg.build(id, ctx, entry);
  return upgrade(entry, boundBuild, cfg.vs, cfg.span);
}
