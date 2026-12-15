/**
 * @file src/content/packs/wardrobe/legacy_wardrobe_zone_meta/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 16 Carbon-01 (Full-Pack 24/24 V3 Mastercraft Completion):
 *   - Part A (4 items): Tailor Rigid-Soft Partition Mannequin & Open Brass-Bound Codex Display Stands
 *     (`c7_wzone_atlas_head_face`, `c7_wzone_atlas_upper_torso`, `c7_wzone_atlas_lower_foot`, `c7_wzone_atlas_cloak_waist`)
 *   - Part B (20 items): Multi-Cultural Daily & Occupational Workwear Garments across 6 Professions
 *     (Farming & Pastoral, Culinary & Brewing, Forging & Mining, Alchemy & Herbalism,
 *      Commerce & Wayfaring, Fishery & Boatwork)
 *
 * Preserves `LEGACY_WARDROBE_ZONE_INDEX`, `resolveGarmentRigidSoftZones`, `zoneAtlasMeta`, `garmentMeta`,
 * `hybridRenderHints`, `{ contractBudget: true }` `budgetVariant`, dual-channel dynamic dyeing
 * (`primaryDyeHex` / `secondaryDyeHex`), fixed hardware invariance, single 6-connectivity (`0 DISCONNECTED`),
 * and continuous zero-gap drape sheets (`0 DRAPE_GAP`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  WORKWEAR_SHARED_MATERIAL_KEYS,
  parseDyeHex,
} from './workwearVoxelMesher.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function resolveWorkwearDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.colorPrimary ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.colorSecondary ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defaultPri),
    secHex: parseDyeHex(rawSec, defaultSec),
  };
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_MATTE) {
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

function weldLatestDrapeAndLining(g, uSteps, vSteps, liningOffsetFn, liningColorFn, mat = MAT_MATTE) {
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

function stitchLatestDrapeTopToAnchor(g, uSteps, anchorX, anchorY, anchorZ, colorFn, mat = MAT_MATTE) {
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

function finalizeZoneAtlasEntry(id, g, ctx, entryMeta = null) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  if (entryMeta) {
    Object.assign(h.object3D, {
      domain: 'wardrobe',
      zoneAtlasMeta: entryMeta.zoneAtlasMeta,
    });
    Object.assign(h.object3D.userData, {
      domain: 'wardrobe',
      zoneAtlasMeta: entryMeta.zoneAtlasMeta,
    });
  }
  return h;
}

function finalizeWorkwearEntry(id, g, ctx, entryMeta = null) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  if (entryMeta) {
    const gm = entryMeta.garmentMeta;
    Object.assign(h.object3D, {
      slot: gm?.slot ?? 'upper_outfit',
      shellLayer: gm?.shellLayer ?? 2,
      shellOffsetMeters: gm?.shellOffsetMeters ?? 0.025,
      domain: 'wardrobe',
      hybridRenderHints: entryMeta.hybridRenderHints,
      sharedMaterialKeys: [...WORKWEAR_SHARED_MATERIAL_KEYS],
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

/* ============================================================================
 * SHARED TAILOR ATELIER & GARMENT ANATOMICAL HELPERS
 * ========================================================================== */

/**
 * Stamps a stepped carved-walnut guild tailor exhibition plinth (`y = 0..8`) with a front
 * inclined lectern (`+Z`) holding an open brass-clasped Partition Pattern Codex folio (`y = 8..21`).
 */
function stampAtlasPlinthAndOpenCodex(g, cx, cz, woodDark, woodLight, brass, parchment, rigidRed, softAzure) {
  // Stepped walnut plinth (`y = 0..7`)
  g.box(cx - 17, 0, cz - 14, cx + 17, 3, cz + 17, woodDark, MAT_MATTE);
  g.box(cx - 14, 3, cz - 11, cx + 14, 6, cz + 15, woodLight, MAT_MATTE);
  g.box(cx - 15, 0, cz - 15, cx - 12, 4, cz - 12, brass, MAT_METAL);
  g.box(cx + 12, 0, cz - 15, cx + 15, 4, cz - 12, brass, MAT_METAL);
  g.box(cx - 15, 0, cz + 15, cx - 12, 4, cz + 18, brass, MAT_METAL);
  g.box(cx + 12, 0, cz + 15, cx + 15, 4, cz + 18, brass, MAT_METAL);

  // Rear mannequin column pedestal socket (`y = 6..18, z = cz - 3`)
  g.box(cx - 4, 6, cz - 7, cx + 4, 18, cz + 1, woodDark, MAT_MATTE);
  g.box(cx - 5, 11, cz - 8, cx + 5, 13, cz + 2, brass, MAT_METAL);

  // Front inclined walnut codex lectern (`z = cz + 5..cz + 16, y = 6..15`)
  g.box(cx - 3, 6, cz + 7, cx + 3, 13, cz + 11, woodDark, MAT_MATTE);
  for (let dz = 0; dz <= 9; dz += 1) {
    const deskY = 16 - Math.floor(dz * 0.55);
    g.box(cx - 12, deskY - 1, cz + 6 + dz, cx + 12, deskY, cz + 6 + dz, woodLight, MAT_MATTE);
    // Open twin-page parchment Partition Pattern Codex (`x = cx - 10..cx + 10`)
    if (dz >= 1 && dz <= 8) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const arch = dx === 0 ? 0 : 1 + Math.round(Math.sin((Math.abs(dx) / 10) * Math.PI) * 1.2);
        const py = deskY + arch;
        const isRigidDiagram = dx <= -3 && dx >= -8 && dz >= 3 && dz <= 6;
        const isSoftDiagram = dx >= 3 && dx <= 8 && dz >= 3 && dz <= 6;
        const pageCol = dx === 0 ? woodDark : isRigidDiagram ? rigidRed : isSoftDiagram ? softAzure : parchment;
        g.box(cx + dx, deskY + 1, cz + 6 + dz, cx + dx, py, cz + 6 + dz, pageCol, MAT_MATTE);
      }
    }
  }
  // Brass codex corner clasps & hanging silk bookmark ribbon
  g.box(cx - 12, 11, cz + 14, cx - 10, 13, cz + 16, brass, MAT_METAL);
  g.box(cx + 10, 11, cz + 14, cx + 12, 13, cz + 16, brass, MAT_METAL);
  strand(g, [[cx, 12, cz + 14], [cx + 2, 5, cz + 17]], rigidRed, 0.9, MAT_MATTE);
}

/**
 * Sculpts a wearable hollow elliptical torso shell (`yLo..yHi`) with tapered waist, broad chest,
 * sloped shoulders, hollow neck/hem openings, and optional sleeves.
 */
function sculptTailoredTorsoGarment(g, cfg) {
  const {
    cx,
    cz,
    yLo = 22,
    yHi = 70,
    waistRx = 11.5,
    waistRz = 8.2,
    chestRx = 14.5,
    chestRz = 10.2,
    wallThick = 2.4,
    openFrontHalfW = 0,
    bodyColorFn,
    liningColorFn = null,
    collarHeight = 6,
    collarColorFn = null,
    sleeveLen = 14,
    sleeveDrop = 16,
    sleeveRadius = 4.6,
    sleeveColorFn = null,
    cuffColorFn = null,
  } = cfg;

  const spanY = Math.max(10, yHi - yLo);
  for (let y = yLo; y <= yHi; y += 1) {
    const t = (y - yLo) / spanY; // 0 = waist/hip, 1 = shoulder top
    const shoulderTaper = t > 0.86 ? 1 - ((t - 0.86) / 0.14) * 0.36 : 1;
    const rx = (waistRx + (chestRx - waistRx) * Math.sin(t * Math.PI * 0.62)) * shoulderTaper;
    const rz = (waistRz + (chestRz - waistRz) * Math.sin(t * Math.PI * 0.62)) * shoulderTaper;
    const irx = Math.ceil(rx) + 1;
    const irz = Math.ceil(rz) + 1;

    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        if (openFrontHalfW > 0 && dz > 2 && Math.abs(dx) <= openFrontHalfW) continue;
        const dOuter = Math.hypot(dx / Math.max(2, rx), dz / Math.max(2, rz));
        const dInner = Math.hypot(dx / Math.max(1.5, rx - wallThick), dz / Math.max(1.5, rz - wallThick));
        if (dOuter > 1.02 || dInner < 1.0) continue;
        const useLining = liningColorFn && dInner < 1.16;
        const fn = useLining ? liningColorFn : bodyColorFn;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_MATTE);
      }
    }
  }

  // Collar band (`yHi..yHi + collarHeight`) open at `+Z` throat
  if (collarHeight > 0) {
    const cFn = collarColorFn || bodyColorFn;
    for (let h = 0; h <= collarHeight; h += 1) {
      for (let deg = -180; deg <= 180; deg += 5) {
        const distFromFront = Math.abs((((deg - 90 + 540) % 360) - 180));
        if (distFromFront < 26) continue;
        const rad = (deg * Math.PI) / 180;
        const px = clampInt(cx + Math.cos(rad) * (7.2 + h * 0.18), 2, g.dimX - 3);
        const pz = clampInt(cz + Math.sin(rad) * (5.8 + h * 0.15), 2, g.dimZ - 3);
        g.box(px, yHi + h, pz, px + 1, yHi + h, pz + 1, cFn, MAT_MATTE);
      }
    }
  }

  // Left & Right articulated angled sleeves
  if (sleeveLen > 0) {
    const sFn = sleeveColorFn || bodyColorFn;
    const cfFn = cuffColorFn || collarColorFn || bodyColorFn;
    for (const s of [-1, 1]) {
      for (let step = 0; step <= 14; step += 1) {
        const u = step / 14;
        const sx = cx + s * (chestRx - 2.0 + u * sleeveLen);
        const sy = yHi - 5 - u * sleeveDrop;
        const sz = cz + u * 2.2;
        const sr = sleeveRadius * (1 - u * 0.12);
        const isCuff = step >= 12;
        g.ellipsoid(Math.round(sx), Math.round(sy), Math.round(sz), sr * 0.85, sr, sr, isCuff ? cfFn : sFn, MAT_MATTE);
      }
      // Hollow out dark cuff opening on outer end
      const endX = Math.round(cx + s * (chestRx - 2.0 + sleeveLen));
      const endY = Math.round(yHi - 5 - sleeveDrop);
      const endZ = Math.round(cz + 2.2);
      g.clearBox(endX + (s > 0 ? 1 : -2), endY - 1, endZ - 1, endX + (s > 0 ? 2 : -1), endY + 1, endZ + 1);
    }
  }
}

/**
 * Sculpts a continuous flared lower tunic / coat / apron skirt (`drape` around `degStart..degEnd`)
 * descending from `yTop` down to `yBottom` (`y = 0`).
 */
function sculptWrapSkirtDrape(g, cfg) {
  const {
    cx,
    cz,
    yTop = 26,
    yBottom = 0,
    deg0 = -180,
    deg1 = 180,
    uSteps = 56,
    vSteps = 28,
    rxTop = 11.8,
    rzTop = 8.4,
    rxHem = 15.6,
    rzHem = 11.2,
    pleats = 8,
    pleatAmp = 1.1,
    outerColorFn,
    liningColorFn,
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
      const wave = Math.cos(u * Math.PI * pleats) * (0.3 + pleatAmp * v);
      const rx = rxTop + (rxHem - rxTop) * v + wave;
      const rz = rzTop + (rzHem - rzTop) * v + wave * 0.8;
      const px = clampInt(cx + Math.cos(rad) * rx, 2, g.dimX - 3);
      const py = clampInt(yTop - (yTop - yBottom) * v, yBottom, yTop + 1);
      const pz = clampInt(cz + Math.sin(rad) * rz, 2, g.dimZ - 3);
      return [px, py, pz];
    },
    (x, y, z) => outerColorFn(x, y, z),
    MAT_MATTE
  );

  weldLatestDrapeAndLining(
    g,
    uSteps,
    vSteps,
    (x, _y, z) => [x > cx ? -1 : 1, 0, z > cz ? -1 : 1],
    liningColorFn || outerColorFn,
    MAT_MATTE
  );
}

/**
 * Sculpts tailored full-length trousers (`y = 0..yWaist`) with separate grounded left & right legs,
 * crotch bridge at `yCrotch`, and belted pelvis waistband.
 */
function sculptTrouserLegsAndPelvis(g, cfg) {
  const {
    cx,
    cz,
    yCrotch = 48,
    yWaist = 68,
    legOffset = 7.2,
    ankleR = 5.0,
    thighR = 6.6,
    trouserFn,
    cuffFn,
    cuffTopY = 20,
    beltFn,
    buckleFn,
  } = cfg;

  // Left & Right grounded trouser legs (`y = 0..yCrotch`)
  for (const s of [-1, 1]) {
    for (let y = 0; y <= yCrotch; y += 1) {
      const t = y / yCrotch;
      const lx = cx + s * (legOffset + (1 - t) * 1.0);
      const lz = cz + Math.sin(t * Math.PI) * 0.8;
      const rx = ankleR + (thighR - ankleR) * t;
      const rz = rx * 0.94;
      const ir = Math.ceil(rx) + 1;
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx / rx, dz / rz);
          if (d > 1.02) continue;
          if (y <= 3 && d < 0.62) continue; // subtle hollow boot cuff bottom
          const fn = y <= cuffTopY ? cuffFn(cx + dx, y, cz + dz, s) : trouserFn(cx + dx, y, cz + dz, s);
          g.set(Math.round(lx + dx), y, Math.round(lz + dz), fn, MAT_MATTE);
        }
      }
    }
  }

  // Pelvis & abdomen trouser rise (`y = yCrotch - 2 .. yWaist`)
  for (let y = yCrotch - 2; y <= yWaist; y += 1) {
    const t = (y - (yCrotch - 2)) / Math.max(6, yWaist - (yCrotch - 2));
    const rx = 14.2 - t * 1.4;
    const rz = 9.8 - t * 0.8;
    const irx = Math.ceil(rx) + 1;
    const irz = Math.ceil(rz) + 1;
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const dOuter = Math.hypot(dx / rx, dz / rz);
        const dInner = Math.hypot(dx / (rx - 3.2), dz / (rz - 3.2));
        if (dOuter > 1.02 || (y >= yWaist - 4 && dInner < 1.0)) continue;
        const isBelt = beltFn && y >= yWaist - 6 && y <= yWaist - 2;
        const fn = isBelt ? beltFn : trouserFn;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz, 0), MAT_MATTE);
      }
    }
  }

  if (buckleFn) {
    g.box(cx - 3, yWaist - 6, cz + 9, cx + 3, yWaist - 2, cz + 11, buckleFn, MAT_METAL);
  }
}

/* ============================================================================
 * PART A: 4 TAILOR RIGID-SOFT PARTITION MANNEQUIN & CODEX DISPLAY STANDS
 * ========================================================================== */

/**
 * 1. c7_wzone_atlas_head_face (冠帽面饰分区, `category: 'narrative'`, `rule.index === 5`, vs = 0.0074m)
 * Tailor guild head-and-visor partition bust + open Partition Codex lectern:
 * carved walnut cranial mannequin (`y = 36..68`) fitted with a rigid forged-brass & crimson-enamel
 * brow crown + visor frame contrasted against a flowing azure silk veil streamer (`drape`).
 */
function buildZoneAtlasHeadFace(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(50, 82, 42, vs);
  const cx = 25;
  const cz = 18;

  const woodDark = paint('timber', 0x4f321d);
  const woodLight = paint('timber', 0x855838);
  const parchment = paint('plaster', 0xefe5cc);
  const rigidCrimson = paint('silk', 0xa82e2e);
  const softAzure = paint('silk', 0x2f6fa3);
  const softDeep = paint('silk', 0x1f4b70);
  const brassScale = paint('metal', 0xd6a340);
  const silverFrame = paint('metal', 0xcfd9e6);

  stampAtlasPlinthAndOpenCodex(g, cx, cz, woodDark, woodLight, brassScale, parchment, rigidCrimson, softAzure);

  // Turned walnut neck column (`y = 18..40`) & carved anatomical head form (`y = 38..68, z = cz - 3`)
  g.box(cx - 3, 18, cz - 6, cx + 3, 41, cz, woodLight, MAT_MATTE);
  g.ellipsoid(cx, 53, cz - 3, 10.2, 13.5, 11.2, woodLight, MAT_MATTE);
  // Inlaid brass sagittal & coronal tailor calibration bands across wooden head form
  for (let deg = -80; deg <= 80; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    const py = clampInt(53 + Math.cos(rad) * 13.8, 39, 68);
    const pz = clampInt(cz - 3 + Math.sin(rad) * 11.5, 2, g.dimZ - 3);
    g.set(cx, py, pz, brassScale(cx, py, pz), MAT_METAL);
  }

  // RIGID ZONE SPECIMEN: Forged brass-and-silver visor monocle frame & crimson rigid hat-brim half-arc (`y = 56..77`)
  for (let deg = -165; deg <= 95; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.cos(rad) * 12.6, 3, g.dimX - 4);
    const pz = clampInt(cz - 3 + Math.sin(rad) * 13.2, 3, g.dimZ - 4);
    g.box(px, 60, pz, px + 1, 63, pz + 1, rigidCrimson, MAT_MATTE);
    g.set(px, 64, pz, brassScale(px, 64, pz), MAT_METAL);
  }
  // Crown peak & rigid silver spectacle/visor frame over `+Z` brow (`y = 53..59, z = cz + 8`)
  g.box(cx - 8, 53, cz + 7, cx + 8, 57, cz + 9, silverFrame, MAT_METAL);
  g.clearBox(cx - 6, 54, cz + 8, cx - 2, 56, cz + 10);
  g.clearBox(cx + 2, 54, cz + 8, cx + 6, 56, cz + 10);
  g.box(cx - 2, 64, cz - 4, cx + 2, 77, cz - 2, brassScale, MAT_METAL);

  // ROUTE-C SOFT ZONE SPECIMEN: Flowing azure silk hat-veil & plume streamer (`drape`, `y = 20..63`)
  drape(
    g,
    18,
    42,
    (iu, iv) => {
      const u = iu / 18;
      const v = iv / 42;
      const px = clampInt(cx + 7 + u * 8 + Math.sin(v * Math.PI * 1.4) * 2.5, 3, g.dimX - 4);
      const py = clampInt(62 - v * 42, 18, 64);
      const pz = clampInt(cz - 6 - v * 5.0 + Math.cos(u * Math.PI * 2) * 1.6, 2, g.dimZ - 3);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 26 || y % 8 === 0 ? parchment(x, y, z) : softAzure(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 18, 42, () => [-1, 0, 1], softDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 18, cx + 10, 61, cz - 3, rigidCrimson, MAT_MATTE);

  return finalizeZoneAtlasEntry(id, g, ctx, entry);
}

/**
 * 2. c7_wzone_atlas_upper_torso (上装胸甲分区, `category: 'narrative'`, `rule.index === 5`, vs = 0.0074m)
 * Half-split cuirass-vs-soft-tunic anatomical tailor mannequin + open Partition Codex lectern:
 * left side (`-X`) clad in rigid riveted bronze breastplate & pauldron, right side (`+X`) dressed in
 * soft linen tunic & azure draped hem skirt (`drape`), crossed with a yellow tailor measuring tape.
 */
function buildZoneAtlasUpperTorso(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(56, 86, 42, vs);
  const cx = 28;
  const cz = 18;

  const woodDark = paint('timber', 0x4f321d);
  const woodLight = paint('timber', 0x855838);
  const canvasForm = paint('thatch', 0xdcd0b6);
  const parchment = paint('plaster', 0xefe5cc);
  const rigidCrimson = paint('silk', 0xa82e2e);
  const softAzure = paint('silk', 0x2f6fa3);
  const softDeep = paint('silk', 0x1f4b70);
  const bronzeArmor = paint('metal', 0xc9943b);
  const steelPlate = paint('metal', 0x9aa8ba);

  stampAtlasPlinthAndOpenCodex(g, cx, cz, woodDark, woodLight, bronzeArmor, parchment, rigidCrimson, softAzure);

  // Turned walnut support column (`y = 18..79`) + internal tailor hip & shoulder crossbars bridging hollow torso form (`z = cz - 3`)
  g.box(cx - 3, 18, cz - 6, cx + 3, 79, cz, woodDark, MAT_MATTE);
  g.box(cx - 11, 33, cz - 5, cx + 11, 36, cz - 1, woodDark, MAT_MATTE);
  g.box(cx - 8, 72, cz - 5, cx + 8, 75, cz - 1, woodDark, MAT_MATTE);
  sculptTailoredTorsoGarment(g, {
    cx,
    cz: cz - 3,
    yLo: 33,
    yHi: 74,
    waistRx: 10.8,
    waistRz: 7.6,
    chestRx: 13.8,
    chestRz: 9.6,
    wallThick: 3.0,
    collarHeight: 6,
    sleeveLen: 0,
    bodyColorFn: (x, y, z) => {
      if (Math.abs(x - cx) <= 1) return rigidCrimson(x, y, z); // center partition chalk seam!
      return x < cx ? rigidCrimson(x, y, z) : canvasForm(x, y, z);
    },
    collarColorFn: woodDark,
  });
  g.box(cx - 3, 78, cz - 6, cx + 3, 83, cz, bronzeArmor, MAT_METAL);

  // RIGID LEFT HALF (`-X`): Forged steel-and-bronze breastplate & layered pauldron (`x = cx - 21..cx - 2`)
  for (let y = 44; y <= 73; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -15; dx <= -2; dx += 1) {
        const d = Math.hypot(dx / 14.8, dz / 10.4);
        if (d >= 0.88 && d <= 1.04) {
          const fn = y % 9 === 0 ? bronzeArmor : steelPlate;
          g.set(cx + dx, y, cz - 3 + dz, fn(cx + dx, y, cz - 3 + dz), MAT_METAL);
        }
      }
    }
  }
  g.ellipsoid(cx - 17, 70, cz - 3, 5.5, 4.5, 7.2, bronzeArmor, MAT_METAL);

  // SOFT RIGHT HALF (`+X`): Draped azure Route-C tunic skirt & sleeve capelet (`drape`, `y = 20..68`)
  drape(
    g,
    24,
    46,
    (iu, iv) => {
      const u = iu / 24; // 0 (front +Z) .. 1 (back -Z) around +X hip/shoulder
      const v = iv / 46;
      const ang = (-85 + u * 170) * (Math.PI / 180);
      const rx = 13.5 + v * 5.2 + Math.cos(u * Math.PI * 4) * 1.1;
      const rz = 9.5 + v * 3.2;
      const px = clampInt(cx + Math.cos(ang) * rx, cx + 1, g.dimX - 3);
      const py = clampInt(66 - v * 45, 19, 68);
      const pz = clampInt(cz - 3 + Math.sin(ang) * rz, 2, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 25 || y === 46 ? parchment(x, y, z) : softAzure(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 24, 46, () => [-1, 0, 0], softDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 24, cx + 11, 66, cz - 3, canvasForm, MAT_MATTE);

  return finalizeZoneAtlasEntry(id, g, ctx, entry);
}

/**
 * 3. c7_wzone_atlas_lower_foot (下装鞋靴分区, `category: 'narrative'`, `rule.index === 5`, vs = 0.0074m)
 * Pelvis-and-legs partition stand + open Partition Codex lectern:
 * left leg (`-X`) armored in a rigid iron-shod artisan greave boot & knee guard, right hip & thigh (`+X`)
 * draped in a pleated azure soft-cloth battle-skirt panel (`drape`), crowned with a brass pelvis caliper hoop.
 */
function buildZoneAtlasLowerFoot(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(54, 84, 42, vs);
  const cx = 27;
  const cz = 18;

  const woodDark = paint('timber', 0x4f321d);
  const woodLight = paint('timber', 0x855838);
  const parchment = paint('plaster', 0xefe5cc);
  const rigidCrimson = paint('silk', 0xa82e2e);
  const softAzure = paint('silk', 0x2f6fa3);
  const softDeep = paint('silk', 0x1f4b70);
  const brassScale = paint('metal', 0xd6a340);
  const darkIron = paint('metal', 0x414856);

  stampAtlasPlinthAndOpenCodex(g, cx, cz, woodDark, woodLight, brassScale, parchment, rigidCrimson, softAzure);

  // Twin wooden leg forms (`x = cx +- 7, y = 6..58, z = cz - 4`) + pelvis block (`y = 56..74`)
  for (const s of [-1, 1]) {
    const lx = cx + s * 7;
    for (let y = 6; y <= 58; y += 1) {
      const r = y < 14 ? 4.4 : 4.2 + ((y - 14) / 44) * 1.6;
      g.ellipsoid(lx, y, cz - 4, r, 1.2, r, woodLight, MAT_MATTE);
    }
  }
  g.ellipsoid(cx, 64, cz - 4, 13.5, 8.5, 9.2, woodLight, MAT_MATTE);
  // Brass calibrated pelvis waist hoop (`y = 70..74`) & top finial (`y = 74..81`)
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.cos(rad) * 13.5, 3, g.dimX - 4);
    const pz = clampInt(cz - 4 + Math.sin(rad) * 9.2, 2, g.dimZ - 4);
    g.box(px, 70, pz, px + 1, 73, pz + 1, brassScale, MAT_METAL);
  }
  g.box(cx - 2, 72, cz - 6, cx + 2, 81, cz - 2, brassScale, MAT_METAL);

  // RIGID LEFT LEG (`-X`): Forged dark-iron artisan boot, brass shin-buckles & crimson knee guard (`y = 6..48`)
  const blx = cx - 7;
  g.box(blx - 5, 6, cz - 9, blx + 5, 13, cz + 4, darkIron, MAT_METAL);
  for (let y = 13; y <= 38; y += 1) {
    g.ellipsoid(blx, y, cz - 4, 5.2, 1.2, 5.2, y % 7 === 0 ? brassScale : darkIron, MAT_METAL);
  }
  g.ellipsoid(blx, 42, cz + 1, 4.8, 5.2, 3.2, rigidCrimson, MAT_MATTE);
  g.ellipsoid(blx, 42, cz + 2, 2.8, 3.2, 2.0, brassScale, MAT_METAL);

  // SOFT RIGHT HIP & THIGH (`+X`): Pleated azure Route-C battle-skirt drape (`drape`, `y = 22..69`)
  drape(
    g,
    26,
    46,
    (iu, iv) => {
      const u = iu / 26;
      const v = iv / 46;
      const ang = (-100 + u * 200) * (Math.PI / 180);
      const pleat = Math.cos(u * Math.PI * 6) * (0.5 + 1.5 * v);
      const rx = 13.2 + v * 6.0 + pleat;
      const rz = 9.2 + v * 3.8 + pleat * 0.7;
      const px = clampInt(cx + Math.cos(ang) * rx, cx - 1, g.dimX - 3);
      const py = clampInt(69 - v * 46, 20, 71);
      const pz = clampInt(cz - 4 + Math.sin(ang) * rz, 2, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 27 ? parchment(x, y, z) : softAzure(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 26, 46, () => [-1, 0, 0], softDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 26, cx + 11, 68, cz - 4, woodLight, MAT_MATTE);

  return finalizeZoneAtlasEntry(id, g, ctx, entry);
}

/**
 * 4. c7_wzone_atlas_cloak_waist (披风腰饰分区, `category: 'narrative'`, `rule.index === 5`, vs = 0.0074m)
 * Cloak-and-waist swing-weight calibration stand + open Partition Codex lectern:
 * tall walnut armature (`y = 6..84`) with rigid brass-clasped shoulder yoke (`y = 70..78`),
 * buckled waist sash girdle (`y = 44..51`), brass swing-angle protractor arc, and billowing
 * dual-tone cloak & waist streamer drape (`drape` on `-Z`, `y = 14..75`).
 */
function buildZoneAtlasCloakWaist(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(56, 88, 44, vs);
  const cx = 28;
  const cz = 20;

  const woodDark = paint('timber', 0x4f321d);
  const woodLight = paint('timber', 0x855838);
  const parchment = paint('plaster', 0xefe5cc);
  const rigidCrimson = paint('silk', 0xa82e2e);
  const softAzure = paint('silk', 0x2f6fa3);
  const softDeep = paint('silk', 0x1f4b70);
  const brassScale = paint('metal', 0xd6a340);

  stampAtlasPlinthAndOpenCodex(g, cx, cz, woodDark, woodLight, brassScale, parchment, rigidCrimson, softAzure);

  // Tall walnut spine post (`y = 18..85, z = cz - 2`), rigid waist hoop (`y = 45..51`) & rigid shoulder yoke (`y = 71..78`)
  g.box(cx - 3, 18, cz - 5, cx + 3, 84, cz + 1, woodDark, MAT_MATTE);
  g.box(cx - 2, 81, cz - 4, cx + 2, 86, cz, brassScale, MAT_METAL);
  // Rigid shoulder yoke & twin brass cloak brooches (`y = 71..78`)
  g.box(cx - 17, 72, cz - 6, cx + 17, 77, cz + 2, rigidCrimson, MAT_MATTE);
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 13, 75, cz + 3, 2.8, 2.8, 1.6, brassScale, MAT_METAL);
  }
  // Rigid buckled waist girdle (`y = 45..51`) + lateral brass swing-angle protractor arc (`x = cx + 16`)
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.cos(rad) * 11.5, 3, g.dimX - 4);
    const pz = clampInt(cz - 2 + Math.sin(rad) * 7.8, 3, g.dimZ - 4);
    g.box(px, 46, pz, px + 1, 50, pz + 1, rigidCrimson, MAT_MATTE);
  }
  g.box(cx - 4, 46, cz + 5, cx + 4, 51, cz + 8, brassScale, MAT_METAL);
  strand(
    g,
    [
      [cx + 12, 48, cz - 2],
      [cx + 18, 36, cz - 8],
      [cx + 16, 24, cz - 14],
      [cx + 10, 24, cz - 14],
    ],
    brassScale,
    1.0,
    MAT_METAL
  );

  // ROUTE-C SOFT ZONE SPECIMEN: Fluted billowing cloak backpiece (`drape` `y = 14..74, z = cz - 17..cz - 5`)
  drape(
    g,
    40,
    58,
    (iu, iv) => {
      const u = (iu / 40) * 2 - 1;
      const v = iv / 58;
      const halfW = 15.5 + v * 6.5;
      const px = clampInt(cx + u * halfW, 2, g.dimX - 3);
      const py = clampInt(74 - v * 58, 14, 76);
      const flute = Math.cos(u * Math.PI * 5) * (0.7 + 2.0 * v);
      const pz = clampInt(cz - 6.0 - Math.pow(v, 1.1) * 9.5 + Math.abs(u) * 2.5 + flute, 2, g.dimZ - 3);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 19 || Math.abs(x - cx) >= 19 ? parchment(x, y, z) : softAzure(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 40, 58, () => [0, 0, 1], softDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 40, cx, 74, cz - 6, rigidCrimson, MAT_MATTE);

  return finalizeZoneAtlasEntry(id, g, ctx, entry);
}

/* ============================================================================
 * PART B: 20 MULTI-CULTURAL DAILY & OCCUPATIONAL WORKWEAR GARMENTS
 * ========================================================================== */

/**
 * 5. c7_wzone_farm_hemp_shirt (粗麻农夫衫, vs = 0.0076m)
 */
function buildFarmHempShirt(id, ctx, entry) {
  const vs = 0.0076;
  const g = grid(58, 80, 36, vs);
  const cx = 29;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0xc8b58e, 0x7d5838);

  const hempMain = paint('thatch', priHex);
  const hempShade = paint('thatch', shadeColorHex(priHex, 0.74));
  const twillPatch = paint('silk', secHex);
  const hornBtn = paint('metal', 0x6e4a2e);
  const brassPin = paint('metal', 0xc99b44);

  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 24,
    yHi: 70,
    waistRx: 11.8,
    waistRz: 8.4,
    chestRx: 14.6,
    chestRz: 10.2,
    collarHeight: 6,
    sleeveLen: 11,
    sleeveDrop: 12,
    sleeveRadius: 4.6,
    bodyColorFn: hempMain,
    liningColorFn: hempShade,
    collarColorFn: twillPatch,
    sleeveColorFn: hempMain,
    cuffColorFn: twillPatch,
  });

  // Flared side-slit farmer tunic skirt (`drape` `y = 0..26`) + braided straw waist rope & knot tails
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 26,
    yBottom: 0,
    rxTop: 12.0,
    rzTop: 8.6,
    rxHem: 15.2,
    rzHem: 10.8,
    pleats: 6,
    outerColorFn: (x, y, z) => (y <= 3 ? twillPatch(x, y, z) : hempMain(x, y, z)),
    liningColorFn: hempShade,
  });
  // Braided rope waist sash (`y = 24..28`) + front laced V-placket + horn buttons + elbow & seed-pocket patches
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.cos(rad) * 12.5, 3, g.dimX - 4);
    const pz = clampInt(cz + Math.sin(rad) * 9.0, 3, g.dimZ - 4);
    g.box(px, 24, pz, px + 1, 27, pz + 1, twillPatch, MAT_MATTE);
  }
  g.box(cx - 2, 48, cz + 9, cx + 2, 69, cz + 11, twillPatch, MAT_MATTE);
  for (const by of [36, 46, 56, 64]) {
    g.box(cx - 1, by, cz + 10, cx + 1, by + 2, cz + 12, by === 64 ? brassPin : hornBtn, MAT_METAL);
  }
  // Stitched front seed pouch & twin dark twill elbow patches
  g.box(cx - 10, 31, cz + 8, cx - 4, 40, cz + 11, twillPatch, MAT_MATTE);
  for (const s of [-1, 1]) {
    g.box(cx + s * 20 - 2, 54, cz - 4, cx + s * 20 + 2, 61, cz + 1, twillPatch, MAT_MATTE);
  }

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 6. c7_wzone_farm_straw_sunhat (草编遮阳帽, vs = 0.0072m)
 * Wide-brimmed concentric woven wheat-straw sunhat with red-copper eyelets, madder-crimson sweatband
 * & fluttering chin-tie ribbons (`drape`), mounted on a carved-walnut hat stand (`Y >= 72 >= 48`).
 */
function buildFarmStrawSunhat(id, ctx, entry) {
  const vs = 0.0072;
  const g = grid(54, 76, 54, vs);
  const cx = 27;
  const cz = 27;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0xd9b359, 0x9e3b34);

  const strawWoven = paint('thatch', priHex);
  const strawShade = paint('thatch', shadeColorHex(priHex, 0.74));
  const crimsonBand = paint('silk', secHex);
  const crimsonDeep = paint('silk', shadeColorHex(secHex, 0.74));
  const redCopper = paint('metal', 0xc26c3b);
  const woodDark = paint('timber', 0x52341e);
  const woodLight = paint('timber', 0x7e5333);

  // Carved walnut milliner hat stand (`y = 0..52`) keeping hat elevated & 6-connected
  g.box(cx - 11, 0, cz - 11, cx + 11, 3, cz + 11, woodDark, MAT_MATTE);
  g.box(cx - 8, 3, cz - 8, cx + 8, 6, cz + 8, woodLight, MAT_MATTE);
  g.box(cx - 5, 6, cz - 5, cx + 5, 8, cz + 5, redCopper, MAT_METAL);
  for (let y = 8; y <= 55; y += 1) {
    const r = y >= 48 ? 10.6 : y > 40 ? 7.2 : 3.4;
    g.ellipsoid(cx, y, cz, r, 1.2, r, y % 5 === 0 ? woodDark : woodLight, MAT_MATTE);
  }

  // Wide gently drooping concentric woven wheat-straw brim (`y = 45..53`, radius `23` cells!)
  for (let dz = -23; dz <= 23; dz += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d < 10.2 || d > 23.2) continue;
      const droop = Math.round(Math.pow((d - 10.2) / 13.0, 1.45) * 6);
      const py = 52 - droop;
      const concentric = Math.floor(d) % 3 === 0;
      const isEdge = d >= 21.8;
      const fn = isEdge ? crimsonBand : concentric ? strawShade : strawWoven;
      g.box(cx + dx, py, cz + dz, cx + dx, py + 1, cz + dz, fn, MAT_MATTE);
    }
  }

  // Crimson cotton sweatband (`y = 52..57`) & ventilated domed straw crown (`y = 56..72`) + red-copper eyelets
  for (let y = 52; y <= 72; y += 1) {
    const t = (y - 52) / 20;
    const r = 11.4 * Math.sqrt(Math.max(0.12, 1 - Math.pow(t * 0.96, 2.1)));
    const ir = Math.ceil(r) + 1;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r || (y < 69 && d < r - 2.6)) continue;
        const fn = y <= 57 ? crimsonBand : (y + Math.floor(d)) % 3 === 0 ? strawShade : strawWoven;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_MATTE);
      }
    }
  }
  // Red-copper ventilation grommets on left & right crown + rear ribbon knot
  g.box(cx - 12, 59, cz - 2, cx - 10, 62, cz + 2, redCopper, MAT_METAL);
  g.box(cx + 10, 59, cz - 2, cx + 12, 62, cz + 2, redCopper, MAT_METAL);
  g.box(cx - 5, 52, cz - 13, cx + 5, 57, cz - 11, crimsonBand, MAT_MATTE);

  // Twin fluttering crimson chin-tie ribbons (`drape` descending `y = 14..49`)
  for (const s of [-1, 1]) {
    drape(
      g,
      8,
      34,
      (iu, iv) => {
        const u = iu / 8;
        const v = iv / 34;
        const px = clampInt(cx + s * (10.5 + v * 3.5) + (u - 0.5) * 3.2, 3, g.dimX - 4);
        const py = clampInt(49 - v * 34, 13, 51);
        const pz = clampInt(cz + 3.0 + Math.sin(v * Math.PI * 1.4) * 3.5, 3, g.dimZ - 4);
        return [px, py, pz];
      },
      crimsonBand,
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 8, 34, () => [-s, 0, 0], crimsonDeep, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 8, cx + s * 11, 51, cz + 2, crimsonBand, MAT_MATTE);
  }

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 7. c7_wzone_farm_felt_shepherd_vest (牧羊毛毡背, vs = 0.0076m)
 */
function buildFarmFeltShepherdVest(id, ctx, entry) {
  const vs = 0.0076;
  const g = grid(48, 78, 36, vs);
  const cx = 24;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x6e4a32, 0xebe3cf);

  const woolFelt = paint('fur', priHex);
  const woolDark = paint('fur', shadeColorHex(priHex, 0.72));
  const shearling = paint('fur', secHex);
  const hornToggle = paint('metal', 0x5c3c24);
  const brassWhistle = paint('metal', 0xd6a440);

  // Sleeveless pressed-wool gilet (`y = 20..68`) with thick ivory shearling collar & lapel borders
  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 20,
    yHi: 68,
    waistRx: 11.8,
    waistRz: 8.4,
    chestRx: 14.2,
    chestRz: 10.0,
    collarHeight: 7,
    sleeveLen: 0,
    bodyColorFn: (x, y, z) => {
      const frontLapel = z >= cz + 8 && Math.abs(x - cx) >= 2 && Math.abs(x - cx) <= 5;
      const armholeFleece = y >= 50 && Math.abs(x - cx) >= 12;
      return frontLapel || armholeFleece ? shearling(x, y, z) : woolFelt(x, y, z);
    },
    liningColorFn: shearling,
    collarColorFn: shearling,
  });

  // Plush shearling-trimmed lower shepherd gilet skirt (`drape` `y = 0..22`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 22,
    yBottom: 0,
    rxTop: 12.0,
    rzTop: 8.5,
    rxHem: 14.5,
    rzHem: 10.4,
    pleats: 5,
    outerColorFn: (x, y, z) => (y <= 5 ? shearling(x, y, z) : woolFelt(x, y, z)),
    liningColorFn: woolDark,
  });

  // Three horn toggle clasps down front placket + brass shepherd whistle on lanyard + side flute pouch
  for (const ty of [30, 43, 56]) {
    g.box(cx - 3, ty, cz + 10, cx + 3, ty + 2, cz + 12, hornToggle, MAT_METAL);
  }
  g.box(cx + 5, 48, cz + 10, cx + 8, 54, cz + 12, brassWhistle, MAT_METAL);
  g.box(cx - 14, 16, cz - 3, cx - 11, 28, cz + 5, woolDark, MAT_MATTE);
  g.box(cx - 15, 25, cz - 3, cx - 11, 29, cz + 5, shearling, MAT_MATTE);

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 8. c7_wzone_farm_mudguard_puttees (防泥绑腿裤, vs = 0.0076m)
 */
function buildFarmMudguardPuttees(id, ctx, entry) {
  const vs = 0.0076;
  const g = grid(44, 84, 34, vs);
  const cx = 22;
  const cz = 17;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x4d5649, 0x9e7d56);

  const fieldTwill = paint('thatch', priHex);
  const fieldDark = paint('thatch', shadeColorHex(priHex, 0.74));
  const putteeWrap = paint('thatch', secHex);
  const putteeCrease = paint('thatch', shadeColorHex(secHex, 0.72));
  const kneeLeather = paint('timber', 0x54351e);
  const darkIron = paint('metal', 0x414854);
  const brassBuckle = paint('metal', 0xc99a42);

  sculptTrouserLegsAndPelvis(g, {
    cx,
    cz,
    yCrotch: 52,
    yWaist: 80,
    legOffset: 7.4,
    ankleR: 4.8,
    thighR: 6.5,
    cuffTopY: 28,
    trouserFn: fieldTwill,
    cuffFn: (x, y, z) => (((y + x) % 5 === 0) ? putteeCrease(x, y, z) : putteeWrap(x, y, z)),
    beltFn: putteeWrap,
    buckleFn: brassBuckle,
  });

  // Oiled rawhide knee pads (`y = 31..44, +Z`) & forged dark-iron shin puttee buckles (`y = 24..28`)
  for (const s of [-1, 1]) {
    const lx = Math.round(cx + s * 7.8);
    g.box(lx - 4, 31, cz + 4, lx + 4, 43, cz + 7, kneeLeather, MAT_MATTE);
    g.box(lx + s * 4, 23, cz - 2, lx + s * 6, 28, cz + 2, darkIron, MAT_METAL);
  }

  // Side hip utility work-cloth flap (`drape`, `y = 46..74`)
  drape(
    g,
    12,
    26,
    (iu, iv) => [
      clampInt(cx + 13 + Math.sin((iv / 26) * Math.PI) * 1.6, 3, g.dimX - 4),
      clampInt(73 - iv, 45, 75),
      clampInt(cz - 5 + iu * 0.9, 3, g.dimZ - 4),
    ],
    putteeWrap,
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 12, 26, () => [-1, 0, 0], fieldDark, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 12, cx + 12, 74, cz, putteeWrap, MAT_MATTE);

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 9. c7_wzone_cook_white_chef_coat (白布厨师服, vs = 0.0076m)
 */
function buildCookWhiteChefCoat(id, ctx, entry) {
  const vs = 0.0076;
  const g = grid(58, 80, 36, vs);
  const cx = 29;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0xf0ece1, 0xa83636);

  const chefCotton = paint('silk', priHex);
  const chefShadow = paint('silk', shadeColorHex(priHex, 0.78));
  const neckerchief = paint('silk', secHex);
  const neckerchiefDeep = paint('silk', shadeColorHex(secHex, 0.74));
  const darkKnotBtn = paint('metal', 0x45352b);
  const copperSpoon = paint('metal', 0xc86e3b);

  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 22,
    yHi: 70,
    waistRx: 12.0,
    waistRz: 8.6,
    chestRx: 14.6,
    chestRz: 10.2,
    collarHeight: 6,
    sleeveLen: 14,
    sleeveDrop: 17,
    sleeveRadius: 4.5,
    bodyColorFn: chefCotton,
    liningColorFn: chefShadow,
    collarColorFn: chefCotton,
    sleeveColorFn: chefCotton,
    cuffColorFn: neckerchief,
  });

  // Crisp chef coat lower hem (`drape` `y = 0..24`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 24,
    yBottom: 0,
    rxTop: 12.2,
    rzTop: 8.8,
    rxHem: 14.2,
    rzHem: 10.2,
    pleats: 4,
    pleatAmp: 0.6,
    outerColorFn: chefCotton,
    liningColorFn: chefShadow,
  });

  // Double-breasted overlap front panel (`x = cx - 6..cx + 6, y = 26..66, z = cz + 10`) + 2x4 button columns!
  g.box(cx - 6, 26, cz + 9, cx + 6, 66, cz + 11, chefCotton, MAT_MATTE);
  for (const bx of [cx - 5, cx + 5]) {
    for (const by of [32, 42, 52, 62]) {
      g.box(bx - 1, by, cz + 11, bx + 1, by + 2, cz + 12, darkKnotBtn, MAT_METAL);
    }
  }

  // Knotted madder-crimson chef neckerchief (`drape` front triangle `y = 48..70`) + copper tasting spoon on left sleeve!
  drape(
    g,
    18,
    20,
    (iu, iv) => {
      const u = (iu / 18) * 2 - 1;
      const v = iv / 20;
      const px = clampInt(cx + u * 8.5 * (1 - v * 0.82), 4, g.dimX - 5);
      const py = clampInt(70 - v * 20, 48, 72);
      const pz = clampInt(cz + 9.5 + (1 - Math.abs(u)) * 3.0, 4, g.dimZ - 5);
      return [px, py, pz];
    },
    neckerchief,
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 18, 20, () => [0, 0, -1], neckerchiefDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 18, cx, 69, cz + 9, chefCotton, MAT_MATTE);
  g.box(cx - 21, 58, cz, cx - 19, 66, cz + 2, copperSpoon, MAT_METAL);

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 10. c7_wzone_cook_double_button_apron (双排扣围裙, vs = 0.0074m)
 */
function buildCookDoubleButtonApron(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(50, 80, 38, vs);
  const cx = 25;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x355273, 0xe3d8c1);

  const duckCanvas = paint('thatch', priHex);
  const duckDeep = paint('thatch', shadeColorHex(priHex, 0.74));
  const oatStrap = paint('silk', secHex);
  const brassGrommet = paint('metal', 0xd6a340);
  const copperUtensil = paint('metal', 0xc46e3b);

  // Waist tie girdle (`y = 42..48`) + cross-back oat-linen shoulder harness straps (`y = 46..76`)
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.cos(rad) * 12.6, 3, g.dimX - 4);
    const pz = clampInt(cz + Math.sin(rad) * 9.0, 3, g.dimZ - 4);
    g.box(px, 43, pz, px + 1, 48, pz + 1, oatStrap, MAT_MATTE);
  }
  // Upper chest bib (`y = 48..70, z = cz + 8..cz + 10`) with 2x2 brass grommet buttons
  g.box(cx - 8, 48, cz + 8, cx + 8, 70, cz + 10, duckCanvas, MAT_MATTE);
  for (const bx of [cx - 6, cx + 6]) {
    for (const by of [62, 67]) {
      g.box(bx - 1, by, cz + 10, bx + 1, by + 2, cz + 12, brassGrommet, MAT_METAL);
    }
  }
  // Cross-back shoulder straps arching over shoulders (`y = 75`) and crossing at back (`cz - 9`)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 6, 69, cz + 9],
        [cx + s * 8, 75, cz + 1],
        [cx, 60, cz - 8],
        [cx - s * 10, 46, cz - 8],
      ],
      oatStrap,
      1.6,
      MAT_MATTE
    );
  }
  // Rear waist bow tails
  strand(g, [[cx - 2, 44, cz - 9], [cx - 6, 20, cz - 11]], oatStrap, 1.4, MAT_MATTE);
  strand(g, [[cx + 2, 44, cz - 9], [cx + 6, 20, cz - 11]], oatStrap, 1.4, MAT_MATTE);

  // Wide wrap-front pleated kitchen apron skirt (`drape`, `-45..225 deg` centered on `+Z`, `y = 0..45`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 45,
    yBottom: 0,
    deg0: -40,
    deg1: 220,
    uSteps: 44,
    vSteps: 45,
    rxTop: 12.8,
    rzTop: 9.2,
    rxHem: 16.2,
    rzHem: 11.8,
    pleats: 6,
    outerColorFn: (x, y, z) => (y <= 3 ? oatStrap(x, y, z) : duckCanvas(x, y, z)),
    liningColorFn: duckDeep,
  });

  // Divided front utensil pocket (`y = 22..35`) + copper ladle handle + side hanging tea towel (`drape`)!
  g.box(cx - 8, 22, cz + 10, cx + 8, 34, cz + 12, oatStrap, MAT_MATTE);
  g.box(cx + 2, 34, cz + 10, cx + 4, 42, cz + 12, copperUtensil, MAT_METAL);
  g.box(cx + 13, 43, cz, cx + 15, 47, cz + 3, copperUtensil, MAT_METAL);
  drape(
    g,
    8,
    26,
    (iu, iv) => [
      clampInt(cx + 14 + Math.sin((iv / 26) * Math.PI) * 1.8, 3, g.dimX - 4),
      clampInt(44 - iv, 16, 46),
      clampInt(cz - 2 + iu * 0.8, 3, g.dimZ - 4),
    ],
    (x, y, z) => (y <= 21 ? duckCanvas(x, y, z) : oatStrap(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 8, 26, () => [-1, 0, 0], duckDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 8, cx + 12, 45, cz, oatStrap, MAT_MATTE);

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 11. c7_wzone_cook_cellar_dampcoat (酒窖防潮衣, vs = 0.0078m)
 */
function buildCookCellarDampcoat(id, ctx, entry) {
  const vs = 0.0078;
  const g = grid(56, 84, 38, vs);
  const cx = 28;
  const cz = 19;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x6b2d34, 0x4a3120);

  const waxedRuby = paint('fur', priHex);
  const waxedDeep = paint('fur', shadeColorHex(priHex, 0.72));
  const leatherYoke = paint('timber', secHex);
  const brassChain = paint('metal', 0xd4a13e);
  const copperKey = paint('metal', 0xc46b39);
  const ironStud = paint('metal', 0x3d4450);

  // Tanned leather damp-guard shoulder yoke & high storm collar (`y = 54..80`)
  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 52,
    yHi: 72,
    waistRx: 13.5,
    waistRz: 9.8,
    chestRx: 16.0,
    chestRz: 11.0,
    openFrontHalfW: 3,
    collarHeight: 8,
    sleeveLen: 0,
    bodyColorFn: leatherYoke,
    collarColorFn: leatherYoke,
  });
  // Brass throat clasp & iron shoulder studs + hanging red-copper cellar barrel key!
  g.box(cx - 6, 68, cz + 9, cx + 6, 71, cz + 11, brassChain, MAT_METAL);
  g.box(cx - 16, 67, cz - 1, cx - 14, 70, cz + 2, ironStud, MAT_METAL);
  g.box(cx + 14, 67, cz - 1, cx + 16, 70, cz + 2, ironStud, MAT_METAL);
  strand(g, [[cx + 6, 68, cz + 10], [cx + 9, 54, cz + 11]], brassChain, 0.9, MAT_METAL);
  g.box(cx + 8, 46, cz + 11, cx + 11, 54, cz + 12, copperKey, MAT_METAL);

  // Beeswaxed ruby-wool fluted brewer's mantle (`drape` wrapping `-65..245 deg` on back & sides, `y = 0..62`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 62,
    yBottom: 0,
    deg0: 120,
    deg1: 420,
    uSteps: 56,
    vSteps: 62,
    rxTop: 14.8,
    rzTop: 10.2,
    rxHem: 21.0,
    rzHem: 14.2,
    pleats: 8,
    pleatAmp: 1.5,
    outerColorFn: (x, y, z) => (y <= 4 ? leatherYoke(x, y, z) : waxedRuby(x, y, z)),
    liningColorFn: waxedDeep,
  });

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 12. c7_wzone_forge_oxhide_apron (厚牛皮锻裙, vs = 0.0076m)
 */
function buildForgeOxhideApron(id, ctx, entry) {
  const vs = 0.0076;
  const g = grid(50, 80, 38, vs);
  const cx = 25;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x734226, 0x3b281c);

  const oxhideMain = paint('timber', priHex);
  const oxhideDark = paint('timber', shadeColorHex(priHex, 0.72));
  const beltLeather = paint('timber', secHex);
  const redCopper = paint('metal', 0xc66d3b);
  const brassBuckle = paint('metal', 0xd6a33e);
  const darkIron = paint('metal', 0x3a404c);

  // Heavy blacksmith waist belt (`y = 43..49`), thick oxhide chest bib (`y = 49..71`) & cross-back harness (`y = 46..76`)
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.cos(rad) * 12.8, 3, g.dimX - 4);
    const pz = clampInt(cz + Math.sin(rad) * 9.2, 3, g.dimZ - 4);
    g.box(px, 43, pz, px + 1, 49, pz + 1, beltLeather, MAT_MATTE);
  }
  g.box(cx - 4, 44, cz + 10, cx + 4, 49, cz + 12, brassBuckle, MAT_METAL);
  g.box(cx - 9, 49, cz + 8, cx + 9, 71, cz + 10, oxhideMain, MAT_MATTE);
  for (const s of [-1, 1]) {
    g.box(cx + s * 7 - 1, 68, cz + 10, cx + s * 7 + 1, 70, cz + 11, redCopper, MAT_METAL);
    strand(
      g,
      [
        [cx + s * 7, 70, cz + 9],
        [cx + s * 9, 76, cz + 1],
        [cx, 60, cz - 8],
        [cx - s * 10, 46, cz - 8],
      ],
      beltLeather,
      1.8,
      MAT_MATTE
    );
  }
  // Right-hip forged iron hammer holster loop (`MAT_METAL`)
  g.box(cx + 13, 39, cz - 2, cx + 16, 46, cz + 4, darkIron, MAT_METAL);

  // Split-leg left & right heavy copper-riveted oxhide forging leg shields (`drape` `y = 0..45` with stride vent!)
  for (const s of [-1, 1]) {
    const d0 = s < 0 ? 94 : 18;
    const d1 = s < 0 ? 162 : 86;
    sculptWrapSkirtDrape(g, {
      cx,
      cz,
      yTop: 45,
      yBottom: 0,
      deg0: d0,
      deg1: d1,
      uSteps: 20,
      vSteps: 45,
      rxTop: 13.0,
      rzTop: 9.4,
      rxHem: 15.4,
      rzHem: 11.2,
      pleats: 2,
      pleatAmp: 0.4,
      outerColorFn: (x, y, z) => (y <= 3 ? beltLeather(x, y, z) : oxhideMain(x, y, z)),
      liningColorFn: oxhideDark,
    });
    // Red-copper corner & hem rivets along leg shields
    for (const ry of [6, 18, 32]) {
      g.box(cx + s * 8 - 1, ry, cz + 10, cx + s * 8 + 1, ry + 1, cz + 12, redCopper, MAT_METAL);
    }
  }

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 13. c7_wzone_forge_heatguard_shirt (隔热护臂衫, vs = 0.0076m)
 */
function buildForgeHeatguardShirt(id, ctx, entry) {
  const vs = 0.0076;
  const g = grid(60, 80, 36, vs);
  const cx = 30;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x454952, 0x8f462c);

  const fireLinen = paint('thatch', priHex);
  const fireShadow = paint('thatch', shadeColorHex(priHex, 0.72));
  const quiltPad = paint('silk', secHex);
  const vambraceHide = paint('timber', 0x4f311c);
  const redCopper = paint('metal', 0xc86e3b);
  const darkIron = paint('metal', 0x383e4a);

  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 22,
    yHi: 70,
    waistRx: 12.2,
    waistRz: 8.8,
    chestRx: 14.8,
    chestRz: 10.4,
    collarHeight: 7,
    sleeveLen: 15,
    sleeveDrop: 18,
    sleeveRadius: 4.8,
    bodyColorFn: (x, y, z) => {
      const onChestPad = z >= cz + 7 && Math.abs(x - cx) <= 8 && y >= 32 && y <= 66;
      if (onChestPad) return (x + y) % 5 === 0 ? fireShadow(x, y, z) : quiltPad(x, y, z);
      return fireLinen(x, y, z);
    },
    liningColorFn: fireShadow,
    collarColorFn: quiltPad,
    sleeveColorFn: fireLinen,
    cuffColorFn: vambraceHide,
  });

  // Copper-riveted hard leather forearm vambraces on both sleeves + high iron throat buckle
  for (const s of [-1, 1]) {
    const vx = cx + s * 24;
    g.ellipsoid(vx, 52, cz + 1, 4.6, 5.8, 5.0, vambraceHide, MAT_MATTE);
    g.box(vx + s * 3, 50, cz + 4, vx + s * 4, 55, cz + 6, redCopper, MAT_METAL);
  }
  g.box(cx - 3, 71, cz + 5, cx + 3, 75, cz + 7, darkIron, MAT_METAL);
  for (const rx of [cx - 7, cx + 7]) {
    for (const ry of [38, 50, 62]) {
      g.box(rx - 1, ry, cz + 10, rx + 1, ry + 1, cz + 12, redCopper, MAT_METAL);
    }
  }

  // Overlapping heat-shield waist tasset skirt (`drape` `y = 0..24`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 24,
    yBottom: 0,
    rxTop: 12.4,
    rzTop: 9.0,
    rxHem: 14.8,
    rzHem: 10.6,
    pleats: 6,
    outerColorFn: (x, y, z) => (y <= 4 ? quiltPad(x, y, z) : fireLinen(x, y, z)),
    liningColorFn: fireShadow,
  });

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 14. c7_wzone_forge_miner_canvas_suit (矿工帆布服, vs = 0.0078m)
 */
function buildForgeMinerCanvasSuit(id, ctx, entry) {
  const vs = 0.0078;
  const g = grid(46, 86, 34, vs);
  const cx = 23;
  const cz = 17;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x8a6943, 0x3d424a);

  const minerCanvas = paint('thatch', priHex);
  const minerDeep = paint('thatch', shadeColorHex(priHex, 0.74));
  const slateGuard = paint('thatch', secHex);
  const redCopper = paint('metal', 0xc66d3b);
  const darkIron = paint('metal', 0x3a404c);
  const brassHook = paint('metal', 0xd8a540);

  sculptTrouserLegsAndPelvis(g, {
    cx,
    cz,
    yCrotch: 48,
    yWaist: 72,
    legOffset: 7.4,
    ankleR: 5.0,
    thighR: 6.6,
    cuffTopY: 6,
    trouserFn: (x, y, z) => {
      const seatGuard = z <= cz - 6 && y >= 46 && y <= 64;
      return seatGuard ? slateGuard(x, y, z) : minerCanvas(x, y, z);
    },
    cuffFn: slateGuard,
    beltFn: slateGuard,
    buckleFn: darkIron,
  });

  // Miner work-bib & heavy canvas shoulder suspenders (`y = 70..84`) + brass miner-lamp hip hook!
  g.box(cx - 8, 70, cz + 7, cx + 8, 78, cz + 9, minerCanvas, MAT_MATTE);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 6, 77, cz + 8],
        [cx + s * 7, 84, cz],
        [cx + s * 5, 71, cz - 8],
      ],
      slateGuard,
      1.6,
      MAT_MATTE
    );
    // Double-layer charcoal knee pads studded with red-copper rivets (`y = 22..38`)
    const lx = Math.round(cx + s * 7.8);
    g.box(lx - 4, 22, cz + 4, lx + 4, 37, cz + 7, slateGuard, MAT_MATTE);
    g.box(lx - 3, 35, cz + 6, lx - 2, 37, cz + 8, redCopper, MAT_METAL);
    g.box(lx + 2, 35, cz + 6, lx + 3, 37, cz + 8, redCopper, MAT_METAL);
  }
  g.box(cx + 13, 64, cz + 1, cx + 16, 70, cz + 5, brassHook, MAT_METAL);

  // Side thigh canvas tool pocket flap (`drape`, `y = 38..62`)
  drape(
    g,
    10,
    22,
    (iu, iv) => [
      clampInt(cx - 15 - Math.sin((iv / 22) * Math.PI) * 1.4, 2, g.dimX - 3),
      clampInt(62 - iv, 38, 64),
      clampInt(cz - 4 + iu * 0.8, 3, g.dimZ - 4),
    ],
    slateGuard,
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 10, 22, () => [1, 0, 0], minerDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 10, cx - 13, 63, cz, minerCanvas, MAT_MATTE);

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 15. c7_wzone_alch_multipocket_robe (多袋药师袍, vs = 0.0078m)
 */
function buildAlchMultipocketRobe(id, ctx, entry) {
  const vs = 0.0078;
  const g = grid(58, 84, 38, vs);
  const cx = 29;
  const cz = 19;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x3b6b5e, 0x5c3e2b);

  const celadonRobe = paint('silk', priHex);
  const celadonDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const leatherPocket = paint('timber', secHex);
  const redCopper = paint('metal', 0xc66d3b);
  const brassCap = paint('metal', 0xd8a540);
  const vialEmerald = paint('glaze', 0x34d399);
  const vialAmber = paint('glaze', 0xf59e0b);

  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 36,
    yHi: 74,
    waistRx: 11.8,
    waistRz: 8.6,
    chestRx: 14.6,
    chestRz: 10.2,
    collarHeight: 7,
    sleeveLen: 14,
    sleeveDrop: 18,
    sleeveRadius: 5.2,
    bodyColorFn: celadonRobe,
    liningColorFn: celadonDeep,
    collarColorFn: leatherPocket,
    sleeveColorFn: celadonRobe,
    cuffColorFn: leatherPocket,
  });

  // Full pleated apothecary lower robe skirt (`drape` `y = 0..38`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 38,
    yBottom: 0,
    rxTop: 12.0,
    rzTop: 8.8,
    rxHem: 17.5,
    rzHem: 12.6,
    pleats: 8,
    pleatAmp: 1.4,
    outerColorFn: (x, y, z) => (y <= 3 ? leatherPocket(x, y, z) : celadonRobe(x, y, z)),
    liningColorFn: celadonDeep,
  });

  // Multi-compartment leather reagent belt & hip pockets stocked with glowing emerald & amber glass vials!
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.cos(rad) * 12.4, 3, g.dimX - 4);
    const pz = clampInt(cz + Math.sin(rad) * 9.0, 3, g.dimZ - 4);
    g.box(px, 35, pz, px + 1, 40, pz + 1, leatherPocket, MAT_MATTE);
  }
  for (const s of [-1, 1]) {
    const px0 = s < 0 ? cx - 11 : cx + 4;
    g.box(px0, 26, cz + 9, px0 + 7, 36, cz + 12, leatherPocket, MAT_MATTE);
    g.box(px0 + 1, 36, cz + 10, px0 + 2, 41, cz + 12, vialEmerald, MAT_GLASS);
    g.box(px0 + 5, 36, cz + 10, px0 + 6, 41, cz + 12, vialAmber, MAT_GLASS);
    g.set(px0 + 1, 42, cz + 11, brassCap(px0 + 1, 42, cz + 11), MAT_METAL);
    g.set(px0 + 5, 42, cz + 11, redCopper(px0 + 5, 42, cz + 11), MAT_METAL);
  }
  for (const by of [45, 55, 65]) {
    g.box(cx - 1, by, cz + 10, cx + 1, by + 2, cz + 12, redCopper, MAT_METAL);
  }

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 16. c7_wzone_alch_splashguard_bib (防溅皮围胸, vs = 0.0072m)
 * Alum-tanned acid-splash chest & throat leather bib with red-copper shoulder buckles and twin glass
 * reagent pipettes, mounted on a carved-walnut alchemist torso stand (`y = 0..76`, `Y >= 74 >= 48`).
 */
function buildAlchSplashguardBib(id, ctx, entry) {
  const vs = 0.0072;
  const g = grid(50, 78, 38, vs);
  const cx = 25;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x633c28, 0xc99648);

  const alumLeather = paint('timber', priHex);
  const alumDark = paint('timber', shadeColorHex(priHex, 0.72));
  const beeswaxTrim = paint('silk', secHex);
  const redCopper = paint('metal', 0xc66d3b);
  const brassPipette = paint('metal', 0xd8a540);
  const standWood = paint('timber', 0x4b301c);
  const reagentGreen = paint('glaze', 0x34d399);
  const reagentAmber = paint('glaze', 0xf59e0b);

  // Carved-walnut alchemist display stand (`y = 0..66`) keeping bib elevated & single-connected
  g.box(cx - 12, 0, cz - 10, cx + 12, 3, cz + 10, standWood, MAT_MATTE);
  g.box(cx - 8, 3, cz - 7, cx + 8, 6, cz + 7, standWood, MAT_MATTE);
  g.box(cx - 3, 6, cz - 3, cx + 3, 66, cz + 3, standWood, MAT_MATTE);

  // Upper torso harness & high throat-guard gorget (`y = 40..74`)
  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 40,
    yHi: 65,
    waistRx: 11.4,
    waistRz: 8.2,
    chestRx: 13.8,
    chestRz: 9.6,
    collarHeight: 8,
    sleeveLen: 0,
    bodyColorFn: alumLeather,
    liningColorFn: alumDark,
    collarColorFn: beeswaxTrim,
  });

  // Anti-corrosion red-copper shoulder square buckles & twin chest glass reagent pipettes!
  for (const s of [-1, 1]) {
    g.box(cx + s * 9 - 2, 61, cz + 7, cx + s * 9 + 2, 66, cz + 10, redCopper, MAT_METAL);
    const vialCol = s < 0 ? reagentGreen : reagentAmber;
    g.box(cx + s * 4 - 1, 47, cz + 10, cx + s * 4 + 1, 56, cz + 11, vialCol, MAT_GLASS);
    g.box(cx + s * 4 - 1, 56, cz + 10, cx + s * 4 + 1, 58, cz + 11, brassPipette, MAT_METAL);
  }

  // Acid-shedding curved front splashguard leather apron shield (`drape`, `y = 14..44`)
  drape(
    g,
    30,
    30,
    (iu, iv) => {
      const u = (iu / 30) * 2 - 1;
      const v = iv / 30;
      const halfW = 12.2 + v * 2.4;
      const roundTip = Math.round((1 - u * u) * 5 * v);
      const px = clampInt(cx + u * halfW, 3, g.dimX - 4);
      const py = clampInt(43 - v * 25 - roundTip, 13, 45);
      const pz = clampInt(cz + 9.2 + (1 - u * u) * 2.5 + v * 2.0, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => (Math.abs(x - cx) >= 12 || y <= 17 ? beeswaxTrim(x, y, z) : alumLeather(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 30, 30, () => [0, 0, -1], alumDark, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 30, cx, 42, cz + 9, alumLeather, MAT_MATTE);

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 17. c7_wzone_alch_forager_light_tunic (采药轻便衫, vs = 0.0076m)
 */
function buildAlchForagerLightTunic(id, ctx, entry) {
  const vs = 0.0076;
  const g = grid(56, 80, 36, vs);
  const cx = 28;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x3d734c, 0xcfc29f);

  const ramieGreen = paint('thatch', priHex);
  const ramieDeep = paint('thatch', shadeColorHex(priHex, 0.72));
  const oatTrim = paint('silk', secHex);
  const satchelHide = paint('timber', 0x593820);
  const brassClasp = paint('metal', 0xd6a33e);
  const hornBtn = paint('metal', 0x6b482d);

  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 24,
    yHi: 70,
    waistRx: 11.4,
    waistRz: 8.2,
    chestRx: 14.2,
    chestRz: 10.0,
    collarHeight: 6,
    sleeveLen: 10,
    sleeveDrop: 10,
    sleeveRadius: 4.4,
    bodyColorFn: ramieGreen,
    liningColorFn: ramieDeep,
    collarColorFn: oatTrim,
    sleeveColorFn: ramieGreen,
    cuffColorFn: oatTrim,
  });

  // Side-vented breathable forager tunic skirt (`drape` `y = 0..26`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 26,
    yBottom: 0,
    rxTop: 11.6,
    rzTop: 8.4,
    rxHem: 14.8,
    rzHem: 10.6,
    pleats: 6,
    outerColorFn: (x, y, z) => (y <= 3 ? oatTrim(x, y, z) : ramieGreen(x, y, z)),
    liningColorFn: ramieDeep,
  });

  // Diagonal cross-body rawhide satchel strap (`oatTrim`) & brass-buckled specimen pouch on `+X` hip!
  strand(
    g,
    [
      [cx - 11, 70, cz + 5],
      [cx, 50, cz + 11],
      [cx + 13, 28, cz + 7],
    ],
    oatTrim,
    1.5,
    MAT_MATTE
  );
  strand(
    g,
    [
      [cx - 11, 70, cz - 5],
      [cx, 50, cz - 10],
      [cx + 13, 28, cz - 5],
    ],
    oatTrim,
    1.5,
    MAT_MATTE
  );
  g.box(cx + 11, 16, cz - 5, cx + 17, 29, cz + 7, satchelHide, MAT_MATTE);
  g.box(cx + 16, 21, cz, cx + 18, 25, cz + 3, brassClasp, MAT_METAL);
  for (const by of [44, 56, 65]) {
    g.box(cx - 1, by, cz + 10, cx + 1, by + 2, cz + 12, hornBtn, MAT_METAL);
  }

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 18. c7_wzone_trade_silk_collar_coat (丝领行商褂, vs = 0.0078m)
 */
function buildTradeSilkCollarCoat(id, ctx, entry) {
  const vs = 0.0078;
  const g = grid(58, 82, 38, vs);
  const cx = 29;
  const cz = 19;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x2c476e, 0xd4a448);

  const worstedBlue = paint('silk', priHex);
  const worstedDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const brocadeGold = paint('silk', secHex);
  const brocadeShadow = paint('silk', shadeColorHex(secHex, 0.74));
  const brassBtn = paint('metal', 0xdca842);
  const veinSilver = paint('metal', 0xcfd9e6);

  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 34,
    yHi: 72,
    waistRx: 11.8,
    waistRz: 8.6,
    chestRx: 14.6,
    chestRz: 10.2,
    collarHeight: 7,
    sleeveLen: 14,
    sleeveDrop: 18,
    sleeveRadius: 4.5,
    bodyColorFn: worstedBlue,
    liningColorFn: worstedDeep,
    collarColorFn: brocadeGold,
    sleeveColorFn: worstedBlue,
    cuffColorFn: brocadeGold,
  });

  // Wide brocade-silk turned merchant lapels (`drape` left & right on `+Z`, `y = 44..72`)
  for (const s of [-1, 1]) {
    drape(
      g,
      10,
      26,
      (iu, iv) => {
        const u = iu / 10;
        const v = iv / 26;
        const flapW = (1 - v) * 6.5 + 1.5;
        const px = clampInt(cx + s * (2.0 + u * flapW), 4, g.dimX - 5);
        const py = clampInt(71 - v * 26, 44, 73);
        const pz = clampInt(cz + 10.2 + u * 1.6, 4, g.dimZ - 5);
        return [px, py, pz];
      },
      brocadeGold,
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 10, 26, () => [0, 0, -1], brocadeShadow, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 10, cx + s * 4, 70, cz + 9, brocadeGold, MAT_MATTE);
  }

  // Flared merchant surcoat skirt (`drape` `y = 0..36`) + brass & veinsilver buttons
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 36,
    yBottom: 0,
    rxTop: 12.0,
    rzTop: 8.8,
    rxHem: 16.8,
    rzHem: 12.0,
    pleats: 8,
    outerColorFn: (x, y, z) => (y <= 3 || Math.abs(x - cx) <= 2 && z > cz ? brocadeGold(x, y, z) : worstedBlue(x, y, z)),
    liningColorFn: worstedDeep,
  });
  for (const by of [24, 34, 44]) {
    g.box(cx - 1, by, cz + 10, cx + 1, by + 2, cz + 12, by === 44 ? veinSilver : brassBtn, MAT_METAL);
  }

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 19. c7_wzone_trade_multibutton_clerk_vest (多扣账房衣, vs = 0.0075m)
 */
function buildTradeMultibuttonClerkVest(id, ctx, entry) {
  const vs = 0.0075;
  const g = grid(58, 78, 36, vs);
  const cx = 29;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x3d4452, 0x242830);

  const waistcoatWool = paint('silk', priHex);
  const waistcoatDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const inkGuard = paint('silk', secHex);
  const shirtIvory = paint('silk', 0xebe5d8);
  const brassWatch = paint('metal', 0xdea93e);

  // Tailored six-button waistcoat torso (`y = 20..68`) with crisp ivory collar & dark ink-guard oversleeves!
  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 20,
    yHi: 68,
    waistRx: 11.4,
    waistRz: 8.2,
    chestRx: 14.2,
    chestRz: 10.0,
    collarHeight: 6,
    sleeveLen: 14,
    sleeveDrop: 17,
    sleeveRadius: 4.3,
    bodyColorFn: (x, y, z) => (y >= 60 && z > cz + 6 && Math.abs(x - cx) <= 3 ? shirtIvory(x, y, z) : waistcoatWool(x, y, z)),
    liningColorFn: waistcoatDeep,
    collarColorFn: shirtIvory,
    sleeveColorFn: shirtIvory,
    cuffColorFn: inkGuard,
  });
  // Dark ink-protector forearm oversleeves on both arms (`secHex`)
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 23, 52, cz + 1, 4.4, 6.0, 4.6, inkGuard, MAT_MATTE);
  }

  // Twin tailored pointed waistcoat front tails & rear peplum (`drape` `y = 0..22`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 22,
    yBottom: 0,
    rxTop: 11.6,
    rzTop: 8.4,
    rxHem: 13.4,
    rzHem: 9.8,
    pleats: 4,
    pleatAmp: 0.5,
    outerColorFn: (x, y, z) => (y <= 3 ? inkGuard(x, y, z) : waistcoatWool(x, y, z)),
    liningColorFn: waistcoatDeep,
  });

  // Six gleaming vertical brass waistcoat buttons + curved golden brass pocket-watch fob chain!
  for (const by of [24, 31, 38, 45, 52, 59]) {
    g.box(cx - 1, by, cz + 10, cx + 1, by + 1, cz + 12, brassWatch, MAT_METAL);
  }
  strand(
    g,
    [
      [cx, 38, cz + 11],
      [cx - 5, 31, cz + 11],
      [cx - 9, 35, cz + 10],
    ],
    brassWatch,
    0.8,
    MAT_METAL
  );

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 20. c7_wzone_trade_caravan_windrobe (驼队防风袍, vs = 0.0080m)
 */
function buildTradeCaravanWindrobe(id, ctx, entry) {
  const vs = 0.0080;
  const g = grid(58, 86, 40, vs);
  const cx = 29;
  const cz = 20;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0xad6b39, 0xdfd1b4);

  const camelWool = paint('fur', priHex);
  const camelShadow = paint('fur', shadeColorHex(priHex, 0.72));
  const oatBorder = paint('thatch', secHex);
  const redCopper = paint('metal', 0xc66d3b);
  const veinSilver = paint('metal', 0xd4dee8);

  // Broad sand-shedding shoulder capelet yoke & tall upturned wind-shield collar (`y = 54..82`)
  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 54,
    yHi: 72,
    waistRx: 14.0,
    waistRz: 10.0,
    chestRx: 16.5,
    chestRz: 11.4,
    openFrontHalfW: 3,
    collarHeight: 10,
    sleeveLen: 0,
    bodyColorFn: (x, y, z) => (y <= 56 ? oatBorder(x, y, z) : camelWool(x, y, z)),
    collarColorFn: oatBorder,
  });

  // Red-copper & veinsilver throat crossbar clasp (`MAT_METAL`)
  g.box(cx - 7, 69, cz + 9, cx + 7, 72, cz + 12, redCopper, MAT_METAL);
  g.box(cx - 2, 69, cz + 11, cx + 2, 72, cz + 13, veinSilver, MAT_METAL);

  // Full-length desert windrobe fluted mantle (`drape` `115..425 deg`, `y = 0..64`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 64,
    yBottom: 0,
    deg0: 115,
    deg1: 425,
    uSteps: 58,
    vSteps: 64,
    rxTop: 15.2,
    rzTop: 10.6,
    rxHem: 22.0,
    rzHem: 14.8,
    pleats: 9,
    pleatAmp: 1.8,
    outerColorFn: (x, y, z) => (y <= 5 || (y >= 8 && y <= 10) ? oatBorder(x, y, z) : camelWool(x, y, z)),
    liningColorFn: camelShadow,
  });

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 21. c7_wzone_trade_courier_short_jacket (驿卒短夹克, vs = 0.0075m)
 */
function buildTradeCourierShortJacket(id, ctx, entry) {
  const vs = 0.0075;
  const g = grid(58, 78, 36, vs);
  const cx = 29;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x2a425e, 0xb87f35);

  const navyTwill = paint('silk', priHex);
  const navyDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const amberTrim = paint('silk', secHex);
  const brassBadge = paint('metal', 0xdea93e);

  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 20,
    yHi: 68,
    waistRx: 11.4,
    waistRz: 8.2,
    chestRx: 14.4,
    chestRz: 10.2,
    collarHeight: 7,
    sleeveLen: 14,
    sleeveDrop: 17,
    sleeveRadius: 4.5,
    bodyColorFn: navyTwill,
    liningColorFn: navyDeep,
    collarColorFn: amberTrim,
    sleeveColorFn: navyTwill,
    cuffColorFn: amberTrim,
  });

  // Cropped flared post-rider riding peplum (`drape` `y = 0..22`) + cinched wind-proof belt (`y = 20..25`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 22,
    yBottom: 0,
    rxTop: 11.6,
    rzTop: 8.4,
    rxHem: 14.2,
    rzHem: 10.2,
    pleats: 6,
    outerColorFn: (x, y, z) => (y <= 3 ? amberTrim(x, y, z) : navyTwill(x, y, z)),
    liningColorFn: navyDeep,
  });
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.cos(rad) * 12.0, 3, g.dimX - 4);
    const pz = clampInt(cz + Math.sin(rad) * 8.6, 3, g.dimZ - 4);
    g.box(px, 21, pz, px + 1, 25, pz + 1, amberTrim, MAT_MATTE);
  }
  // Brass waist buckle, diagonal dispatch leather strap & embossed brass post-horn badge on left chest!
  g.box(cx - 3, 21, cz + 9, cx + 3, 26, cz + 11, brassBadge, MAT_METAL);
  g.ellipsoid(cx - 6, 57, cz + 11, 2.8, 2.8, 1.4, brassBadge, MAT_METAL);
  strand(g, [[cx + 10, 68, cz + 6], [cx - 10, 24, cz + 9]], amberTrim, 1.4, MAT_MATTE);

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 22. c7_wzone_fish_tungoil_slicker (桐油渔夫衣, vs = 0.0080m)
 */
function buildFishTungoilSlicker(id, ctx, entry) {
  const vs = 0.0080;
  const g = grid(58, 88, 40, vs);
  const cx = 29;
  const cz = 20;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0xd99b2e, 0x453124);

  const tungSlicker = paint('glaze', priHex);
  const tungShade = paint('silk', shadeColorHex(priHex, 0.72));
  const corduroyCollar = paint('fur', secHex);
  const brassToggle = paint('metal', 0xdca840);

  // Double-layered rain-shedding shoulder capelet (`y = 50..70`) & corduroy storm collar + hood (`y = 68..86`)
  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 50,
    yHi: 70,
    waistRx: 14.2,
    waistRz: 10.2,
    chestRx: 16.8,
    chestRz: 11.4,
    openFrontHalfW: 2,
    collarHeight: 8,
    sleeveLen: 0,
    bodyColorFn: (x, y, z) => (y <= 52 ? corduroyCollar(x, y, z) : tungSlicker(x, y, z)),
    collarColorFn: corduroyCollar,
  });
  // Folded storm hood resting behind corduroy collar (`y = 70..86, z = cz - 11..cz + 2`)
  for (let y = 70; y <= 86; y += 1) {
    const t = (y - 70) / 16;
    const r = 9.5 * (1 - t * 0.45);
    g.ellipsoid(cx, y, cz - 4, r, 1.2, r, t > 0.8 ? corduroyCollar : tungSlicker, MAT_MATTE);
  }
  g.clearBox(cx - 5, 71, cz - 1, cx + 5, 81, cz + 8);

  // Three horizontal brass storm-toggle bars across front waterproof placket (`MAT_METAL`)
  for (const ty of [52, 60, 68]) {
    g.box(cx - 5, ty, cz + 10, cx + 5, ty + 2, cz + 12, brassToggle, MAT_METAL);
  }

  // Wide flared waterproof oilskin rain-slicker skirt (`drape` `110..430 deg`, `y = 0..64`)
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 64,
    yBottom: 0,
    deg0: 110,
    deg1: 430,
    uSteps: 58,
    vSteps: 64,
    rxTop: 15.2,
    rzTop: 10.6,
    rxHem: 22.2,
    rzHem: 15.0,
    pleats: 8,
    pleatAmp: 1.5,
    outerColorFn: (x, y, z) => (y <= 3 ? corduroyCollar(x, y, z) : tungSlicker(x, y, z)),
    liningColorFn: tungShade,
  });

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 23. c7_wzone_fish_highwaist_waders (涉水高腰裤, vs = 0.0078m)
 */
function buildFishHighwaistWaders(id, ctx, entry) {
  const vs = 0.0078;
  const g = grid(46, 88, 34, vs);
  const cx = 23;
  const cz = 17;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0x3b4d54, 0x8f6b43);

  const tarCanvas = paint('glaze', priHex);
  const tarDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const greasedBoot = paint('timber', secHex);
  const brassBuckle = paint('metal', 0xdea93e);
  const ironHook = paint('metal', 0x3b424e);

  // Chest-high waterproof waders (`yWaist = 74`, `yCrotch = 46`) with greased cowhide boot gaiters (`y = 0..24`)
  sculptTrouserLegsAndPelvis(g, {
    cx,
    cz,
    yCrotch: 46,
    yWaist: 74,
    legOffset: 7.4,
    ankleR: 5.2,
    thighR: 6.6,
    cuffTopY: 24,
    trouserFn: tarCanvas,
    cuffFn: greasedBoot,
    beltFn: greasedBoot,
    buckleFn: ironHook,
  });

  // Wide H-back webbing shoulder suspenders (`y = 72..86`) locked with twin heavy brass chest buckles!
  for (const s of [-1, 1]) {
    g.box(cx + s * 6 - 2, 71, cz + 9, cx + s * 6 + 2, 76, cz + 11, brassBuckle, MAT_METAL);
    strand(
      g,
      [
        [cx + s * 6, 74, cz + 9],
        [cx + s * 7, 86, cz],
        [cx + s * 5, 73, cz - 9],
      ],
      greasedBoot,
      1.8,
      MAT_MATTE
    );
  }
  g.box(cx - 5, 76, cz - 10, cx + 5, 79, cz - 8, greasedBoot, MAT_MATTE);

  // Waterproof chest bait-and-net pouch (`drape` front bib pocket `y = 52..71`)
  drape(
    g,
    18,
    18,
    (iu, iv) => [
      clampInt(cx - 9 + iu, 4, g.dimX - 5),
      clampInt(71 - iv, 51, 73),
      clampInt(cz + 9.5 + Math.sin((iv / 18) * Math.PI) * 1.4, 4, g.dimZ - 5),
    ],
    (x, y, z) => (y >= 69 ? greasedBoot(x, y, z) : tarCanvas(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 18, 18, () => [0, 0, -1], tarDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 18, cx, 71, cz + 9, tarCanvas, MAT_MATTE);

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/**
 * 24. c7_wzone_fish_boatman_coarse_smock (船工粗布衫, vs = 0.0076m)
 */
function buildFishBoatmanCoarseSmock(id, ctx, entry) {
  const vs = 0.0076;
  const g = grid(58, 80, 36, vs);
  const cx = 29;
  const cz = 18;
  const { priHex, secHex } = resolveWorkwearDyes(ctx, 0xe6e0d0, 0x264870);

  const sailcloth = paint('thatch', priHex);
  const sailShade = paint('thatch', shadeColorHex(priHex, 0.76));
  const navyStripe = paint('silk', secHex);
  const hempLace = paint('metal', 0xd8c69e);
  const ironSpike = paint('metal', 0x3b424e);

  const bretonFn = (x, y, z) => (Math.floor(y / 5) % 2 === 0 ? sailcloth(x, y, z) : navyStripe(x, y, z));

  sculptTailoredTorsoGarment(g, {
    cx,
    cz,
    yLo: 24,
    yHi: 70,
    waistRx: 11.8,
    waistRz: 8.6,
    chestRx: 14.6,
    chestRz: 10.2,
    collarHeight: 5,
    sleeveLen: 12,
    sleeveDrop: 13,
    sleeveRadius: 4.5,
    bodyColorFn: bretonFn,
    liningColorFn: sailShade,
    collarColorFn: navyStripe,
    sleeveColorFn: bretonFn,
    cuffColorFn: navyStripe,
  });

  // Striped boatman deck smock skirt (`drape` `y = 0..26`) + laced hemp V-collar & iron marlinspike hook!
  sculptWrapSkirtDrape(g, {
    cx,
    cz,
    yTop: 26,
    yBottom: 0,
    rxTop: 12.0,
    rzTop: 8.8,
    rxHem: 15.0,
    rzHem: 10.8,
    pleats: 6,
    outerColorFn: bretonFn,
    liningColorFn: sailShade,
  });

  // Open V-slit laced collar (`y = 52..69, +Z`) crisscrossed with hemp cordage + waist iron marlinspike
  g.box(cx - 3, 52, cz + 9, cx + 3, 69, cz + 11, navyStripe, MAT_MATTE);
  for (const ly of [55, 60, 65]) {
    g.box(cx - 2, ly, cz + 11, cx + 2, ly + 1, cz + 12, hempLace, MAT_METAL);
  }
  g.box(cx + 13, 18, cz + 1, cx + 16, 28, cz + 4, ironSpike, MAT_METAL);

  return finalizeWorkwearEntry(id, g, ctx, entry);
}

/* ============================================================================
 * FULL-PACK 24/24 V3 REGISTRY & UPGRADE ADAPTER
 * ========================================================================== */

export const LEGACY_WARDROBE_V3_SPECS = Object.freeze({
  // Part A: 4 Tailor Rigid-Soft Partition Mannequin & Open Codex Display Stands
  c7_wzone_atlas_head_face: {
    build: buildZoneAtlasHeadFace,
    vs: 0.0074,
    span: [36, 78, 34],
  },
  c7_wzone_atlas_upper_torso: {
    build: buildZoneAtlasUpperTorso,
    vs: 0.0074,
    span: [43, 84, 35],
  },
  c7_wzone_atlas_lower_foot: {
    build: buildZoneAtlasLowerFoot,
    vs: 0.0074,
    span: [37, 82, 35],
  },
  c7_wzone_atlas_cloak_waist: {
    build: buildZoneAtlasCloakWaist,
    vs: 0.0074,
    span: [45, 87, 37],
  },

  // Part B: 20 Multi-Cultural Daily & Occupational Workwear Garments
  c7_wzone_farm_hemp_shirt: {
    build: buildFarmHempShirt,
    vs: 0.0076,
    span: [53, 77, 24],
  },
  c7_wzone_farm_straw_sunhat: {
    build: buildFarmStrawSunhat,
    vs: 0.0072,
    span: [47, 73, 47],
  },
  c7_wzone_farm_felt_shepherd_vest: {
    build: buildFarmFeltShepherdVest,
    vs: 0.0076,
    span: [32, 76, 23],
  },
  c7_wzone_farm_mudguard_puttees: {
    build: buildFarmMudguardPuttees,
    vs: 0.0076,
    span: [30, 81, 21],
  },
  c7_wzone_cook_white_chef_coat: {
    build: buildCookWhiteChefCoat,
    vs: 0.0076,
    span: [58, 77, 24],
  },
  c7_wzone_cook_double_button_apron: {
    build: buildCookDoubleButtonApron,
    vs: 0.0074,
    span: [32, 77, 25],
  },
  c7_wzone_cook_cellar_dampcoat: {
    build: buildCookCellarDampcoat,
    vs: 0.0078,
    span: [45, 81, 31],
  },
  c7_wzone_forge_oxhide_apron: {
    build: buildForgeOxhideApron,
    vs: 0.0076,
    span: [32, 78, 22],
  },
  c7_wzone_forge_heatguard_shirt: {
    build: buildForgeHeatguardShirt,
    vs: 0.0076,
    span: [60, 78, 24],
  },
  c7_wzone_forge_miner_canvas_suit: {
    build: buildForgeMinerCanvasSuit,
    vs: 0.0078,
    span: [33, 86, 21],
  },
  c7_wzone_alch_multipocket_robe: {
    build: buildAlchMultipocketRobe,
    vs: 0.0078,
    span: [58, 82, 29],
  },
  c7_wzone_alch_splashguard_bib: {
    build: buildAlchSplashguardBib,
    vs: 0.0072,
    span: [31, 74, 25],
  },
  c7_wzone_alch_forager_light_tunic: {
    build: buildAlchForagerLightTunic,
    vs: 0.0076,
    span: [49, 77, 24],
  },
  c7_wzone_trade_silk_collar_coat: {
    build: buildTradeSilkCollarCoat,
    vs: 0.0078,
    span: [58, 80, 27],
  },
  c7_wzone_trade_multibutton_clerk_vest: {
    build: buildTradeMultibuttonClerkVest,
    vs: 0.0075,
    span: [57, 75, 23],
  },
  c7_wzone_trade_caravan_windrobe: {
    build: buildTradeCaravanWindrobe,
    vs: 0.0080,
    span: [47, 83, 32],
  },
  c7_wzone_trade_courier_short_jacket: {
    build: buildTradeCourierShortJacket,
    vs: 0.0075,
    span: [57, 76, 24],
  },
  c7_wzone_fish_tungoil_slicker: {
    build: buildFishTungoilSlicker,
    vs: 0.0080,
    span: [49, 88, 32],
  },
  c7_wzone_fish_highwaist_waders: {
    build: buildFishHighwaistWaders,
    vs: 0.0078,
    span: [29, 88, 22],
  },
  c7_wzone_fish_boatman_coarse_smock: {
    build: buildFishBoatmanCoarseSmock,
    vs: 0.0076,
    span: [55, 76, 24],
  },
});

export function upgradeLegacyWardrobeEntry(entry) {
  if (!entry) return entry;
  const cfg = LEGACY_WARDROBE_V3_SPECS[entry.id];
  if (!cfg) return entry;
  const boundBuild = (id, ctx) => cfg.build(id, ctx, entry);
  return upgrade(entry, boundBuild, cfg.vs, cfg.span);
}
