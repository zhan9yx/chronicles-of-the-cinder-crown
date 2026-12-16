/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 16 (Carbon-09):
 * Part 2 / 2 V3 Mastercraft upgrade for the final 16 mid-tier ecological monster-forged
 * weapons and Route C v2 hunter armors in `pack_c11_mh_mid_tier_forged_arsenal` (achieving 32/32 100% V3):
 *   - 4 Signature Weapons: Mimic Mantis Scythe Blades, Burrower Amethyst Staff,
 *     Thunderhoof Capacitor Halberd, Windblade Wyvern Greatbow
 *   - 12 Route C v2 Hunter Armors: Woodsplitter Ironmane Mantle, Tundra Whitewolf Furcloak,
 *     Whitefur Apehide Hunting Coat, Tigershark Volt Kiltskirt, Saltcrust Seahunter Waistguard,
 *     Sandray Wingmembrane Cape, Sulfurox Bighorn Warcrown, Mudgator Carapace Greatcloak,
 *     Bonespike Salamander Jerkin, Glowsilk Spiderweb Mantilla, Ironfeather Eagle Plumecloak,
 *     Crimsonmane Lionking Battlecoat
 *
 * Strict hygiene: pure ASCII, zero smooth-primitive tokens, zero external IP terms.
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

const MAT_SOLID = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_core';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function parseHexColor(rawHex, fallbackHex) {
  if (typeof rawHex === 'number' && Number.isFinite(rawHex)) {
    return (Math.trunc(rawHex) & 0xffffff) >>> 0;
  }
  if (typeof rawHex === 'string') {
    const clean = rawHex.trim().replace(/^#/, '').replace(/^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return (Number.parseInt(clean, 16) & 0xffffff) >>> 0;
    }
  }
  return (Number(fallbackHex) & 0xffffff) >>> 0;
}

function resolveHunterDyes(ctx, defPri, defSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.colorPrimary ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.colorSecondary ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseHexColor(rawPri, defPri),
    secHex: parseHexColor(rawSec, defSec),
  };
}

function setV(g, x, y, z, matFn, chan = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, typeof matFn === 'function' ? matFn(ix, iy, iz) : matFn, chan);
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_SOLID) {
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

function weldLatestDrapeAndLining(g, uSteps, vSteps, liningOffsetFn, liningColorFn, mat = MAT_SOLID) {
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

function stitchLatestDrapeTopToAnchor(g, uSteps, anchorX, anchorY, anchorZ, colorFn, mat = MAT_SOLID) {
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

function finalizeArsenalAsset(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

function stampAxisProfile(g, cx, cz, profile, matFn, chan = MAT_SOLID) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.65, r, matFn, chan);
    }
  }
}

/**
 * Sculpts a heavy guild hunter wood-and-iron display stand (`y = 0..yTop`) for waistguards,
 * mantles, and horned warcrowns so every piece stands single-connected with `grid.Y >= 74`.
 */
function sculptHunterArmorStand(g, cx, cz, yTop, woodDark, woodLight, ironFn, headY = 0, waistY = 0) {
  g.box(cx - 13, 0, cz - 11, cx + 13, 3, cz + 11, woodDark, MAT_SOLID);
  g.box(cx - 10, 3, cz - 8, cx + 10, 6, cz + 8, woodLight, MAT_SOLID);
  g.box(cx - 6, 6, cz - 6, cx + 6, 8, cz + 6, ironFn, MAT_METAL);
  stampAxisProfile(g, cx, cz, [[8, 3.4], [yTop, 3.0]], woodDark, MAT_SOLID);
  g.box(cx - 2, yTop, cz - 2, cx + 2, yTop + 3, cz + 2, ironFn, MAT_METAL);
  if (headY > 0) {
    g.ellipsoid(cx, headY, cz, 9.8, 12.2, 10.6, woodLight, MAT_SOLID);
  }
  if (waistY > 0) {
    g.ellipsoid(cx, waistY, cz, 13.0, 8.8, 9.6, woodLight, MAT_SOLID);
  }
}

function sculptArmorTorso(g, cfg) {
  const {
    cx,
    cz,
    yLo = 28,
    yHi = 78,
    waistRx = 12.2,
    waistRz = 8.8,
    chestRx = 15.6,
    chestRz = 10.8,
    wallThick = 2.6,
    openFrontHalfW = 0,
    collarH = 7,
    sleeveLen = 14,
    sleeveDrop = 18,
    sleeveR = 4.6,
    bodyFn,
    liningFn,
    collarFn,
    sleeveFn,
    cuffFn,
  } = cfg;

  const spanY = Math.max(10, yHi - yLo);
  for (let y = yLo; y <= yHi; y += 1) {
    const t = (y - yLo) / spanY;
    const taper = t > 0.85 ? 1 - ((t - 0.85) / 0.15) * 0.34 : 1;
    const rx = (waistRx + (chestRx - waistRx) * Math.sin(t * Math.PI * 0.62)) * taper;
    const rz = (waistRz + (chestRz - waistRz) * Math.sin(t * Math.PI * 0.62)) * taper;
    const irx = Math.ceil(rx) + 1;
    const irz = Math.ceil(rz) + 1;

    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        if (openFrontHalfW > 0 && dz > 2 && Math.abs(dx) <= openFrontHalfW) continue;
        const dOut = Math.hypot(dx / Math.max(2, rx), dz / Math.max(2, rz));
        const dIn = Math.hypot(dx / Math.max(1.5, rx - wallThick), dz / Math.max(1.5, rz - wallThick));
        if (dOut > 1.02 || dIn < 1.0) continue;
        const fn = liningFn && dIn < 1.15 ? liningFn : bodyFn;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  if (collarH > 0) {
    const cFn = collarFn || bodyFn;
    for (let h = 0; h <= collarH; h += 1) {
      for (let deg = -180; deg <= 180; deg += 5) {
        const distFront = Math.abs((((deg - 90 + 540) % 360) - 180));
        if (distFront < 25) continue;
        const rad = (deg * Math.PI) / 180;
        const px = clampInt(cx + Math.cos(rad) * (7.6 + h * 0.2), 2, g.dimX - 3);
        const pz = clampInt(cz + Math.sin(rad) * (6.2 + h * 0.16), 2, g.dimZ - 3);
        g.box(px, yHi + h, pz, px + 1, yHi + h, pz + 1, cFn, MAT_SOLID);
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
        const sr = sleeveR * (1 - u * 0.12);
        g.ellipsoid(Math.round(sx), Math.round(sy), Math.round(sz), sr * 0.85, sr, sr, step >= 12 ? cfFn : sFn, MAT_SOLID);
      }
    }
  }
}

function sculptRadialMantleDrape(g, cfg) {
  const {
    cx,
    cz,
    yTop,
    yBottom = 0,
    deg0 = 112,
    deg1 = 428,
    uSteps = 58,
    vSteps = 68,
    rxTop = 15.5,
    rzTop = 10.6,
    rxHem = 23.5,
    rzHem = 15.8,
    pleats = 9,
    pleatAmp = 1.6,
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
    MAT_SOLID
  );

  weldLatestDrapeAndLining(
    g,
    uSteps,
    vSteps,
    (x, _y, z) => [x > cx ? -1 : 1, 0, z > cz ? -1 : 1],
    liningFn || outerFn,
    MAT_SOLID
  );
}

/* ============================================================================
 * PART A: 4 MONSTER-FORGED SIGNATURE WEAPONS (ITEMS 17 - 20)
 * ========================================================================== */

/**
 * 17. c11_mhg_mimic_mantis_scythe_blades (拟态螳镰双刀, vs = 0.0070m)
 * Twin reverse-curved mist-forest mimic-mantis raptorial forearm scythes crossed in an X-mount
 * (`components === 1`) over a forged dark-iron & mantis-eye twin-sheath cross-harness, featuring
 * emerald chitin spines, serrated bone inner sickles, and glowing leaf-vein wing-membrane fullers.
 */
function buildMimicMantisScytheBlades(id, ctx) {
  const g = grid(72, 148, 22, 0.0070);
  const cx = 36;
  const cz = 11;

  const chitinDark = paint('scale', 0x234f38);
  const chitinEmerald = paint('scale', 0x357a54);
  const leafMembrane = paint('glaze', 0x6ce88e);
  const boneSpine = paint('plaster', 0xe8ecd8);
  const leatherWrap = paint('fur', 0x4b3826);
  const darkIron = paint('metal', 0x2c323d);
  const bronzeRivet = paint('metal', 0xc2933c);

  for (const side of [-1, 1]) {
    const zPlane = cz + side * 2;
    const pommelX = cx + side * 17;

    // Grounded mantis-claw pommel spur (`y = 0..7`) & braided hunter grip (`y = 7..34`)
    g.ellipsoid(pommelX, 3, zPlane, 3.2, 3.2, 2.2, boneSpine, MAT_SOLID);
    g.box(pommelX - 1, 0, zPlane - 1, pommelX + 1, 2, zPlane + 1, darkIron, MAT_METAL);
    for (let y = 7; y <= 34; y += 1) {
      const gx = Math.round(pommelX - side * ((y - 7) / 27) * 4.0);
      const fn = y % 4 === 0 ? chitinDark : leatherWrap;
      g.ellipsoid(gx, y, zPlane, 2.4, 0.8, 2.0, fn, MAT_SOLID);
    }

    // Spiked mantis-femur crossguard (`y = 33..41`)
    const guardX = pommelX - side * 4;
    strand(
      g,
      [
        [guardX - side * 7, 39, zPlane],
        [guardX, 35, zPlane],
        [guardX + side * 8, 41, zPlane],
      ],
      chitinDark,
      1.8,
      MAT_SOLID
    );
    g.ellipsoid(guardX, 36, zPlane, 2.6, 2.6, 2.6, bronzeRivet, MAT_METAL);

    // Sweeping reverse-curved raptorial mantis scythe blade (`y = 37..143`) crossing central axis!
    for (let y = 37; y <= 143; y += 1) {
      const t = (y - 37) / 106;
      // Cross smoothly across `cx` around `y = 84`, then hook sharply inward at raptorial tip (`t > 0.76`)!
      const hook = t > 0.72 ? Math.pow((t - 0.72) / 0.28, 1.8) * 14.0 : 0;
      const spineX = Math.round(guardX - side * (t * 25.0 - hook));
      const bladeW = Math.max(2, Math.round(3.5 + Math.sin(t * Math.PI * 0.86) * 7.5 * (1 - t * 0.35)));

      for (let w = 0; w <= bladeW; w += 1) {
        const bx = clampInt(spineX - side * w, 2, g.dimX - 3);
        const isSpine = w <= 2;
        const isEdge = w >= bladeW - 1;
        const isVein = !isSpine && !isEdge && (y + w) % 6 === 0;
        const halfZ = isSpine ? 1 : 0;
        if (isVein) {
          g.box(bx, y, zPlane, bx, y, zPlane, leafMembrane, MAT_GLOW);
        } else {
          const fn = isEdge ? boneSpine : isSpine ? chitinDark : chitinEmerald;
          g.box(bx, y, zPlane - halfZ, bx, y, zPlane + halfZ, fn, MAT_SOLID);
        }
      }

      // Raptorial barbed inner teeth every 7 rows along concave cutting edge!
      if (y >= 48 && y <= 132 && y % 7 === 0) {
        const toothX = clampInt(spineX - side * (bladeW + 2), 2, g.dimX - 3);
        strand(g, [[spineX - side * bladeW, y, zPlane], [toothX, y - 3, zPlane]], boneSpine, 0.8, MAT_SOLID);
      }
    }
  }

  // Central forged dark-iron twin-scabbard cross-bridge & glowing mantis compound-eye medallion (`y = 70..86`)
  strand(g, [[cx - 14, 36, cz - 2], [cx, 40, cz], [cx + 14, 36, cz + 2]], darkIron, 1.6, MAT_METAL);
  strand(g, [[cx - 9, 74, cz - 2], [cx, 80, cz], [cx + 9, 86, cz + 2]], darkIron, 1.8, MAT_METAL);
  strand(g, [[cx - 9, 86, cz - 2], [cx, 80, cz], [cx + 9, 74, cz + 2]], darkIron, 1.8, MAT_METAL);
  g.ellipsoid(cx, 80, cz, 5.2, 5.2, 4.0, chitinDark, MAT_SOLID);
  g.ellipsoid(cx, 80, cz, 3.0, 3.6, 4.6, leafMembrane, MAT_GLOW);

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 18. c11_mhg_burrower_amethyst_staff (掘地紫晶法杖, vs = 0.0080m)
 * Ebony long-staff banded in segmented deep-purple burrower carapace & bronze collars, topped by
 * three serrated chitin mandible claws cradling a multi-spired raw amethyst geode cluster (`MAT_GLOW`).
 */
function buildBurrowerAmethystStaff(id, ctx) {
  const g = grid(44, 206, 36, 0.0080);
  const cx = 22;
  const cz = 18;

  const ebonyWood = paint('timber', 0x36241b);
  const burrowerShell = paint('scale', 0x452b63);
  const burrowerDeep = paint('scale', 0x2b1940);
  const mandibleBone = paint('plaster', 0xdcd0be);
  const agedBronze = paint('metal', 0xb8863b);
  const darkIron = paint('metal', 0x2e3440);
  const amethystCore = paint('glaze', 0xb65cff);
  const amethystPale = paint('glaze', 0xe5b8ff);

  // Grounded iron digger ferrule spike (`y = 0..20`)
  stampAxisProfile(
    g,
    cx,
    cz,
    [
      [0, 1.2],
      [8, 2.6],
      [16, 3.6],
      [20, 2.8],
    ],
    darkIron,
    MAT_METAL
  );

  // Ebony staff shaft armored with segmented purple burrower carapace sleeves & bronze bands (`y = 20..146`)
  for (let y = 20; y <= 146; y += 1) {
    const isBronze = y % 28 <= 2;
    const isShellSeg = y >= 72 && y <= 116 && y % 6 !== 0;
    const r = isBronze ? 3.2 : isShellSeg ? 3.0 : 2.5;
    g.ellipsoid(
      cx,
      y,
      cz,
      r,
      0.7,
      r,
      isBronze ? agedBronze : isShellSeg ? burrowerShell : ebonyWood,
      isBronze ? MAT_METAL : MAT_SOLID
    );
  }

  // Flared burrower pronotum crown socket (`y = 146..162`)
  stampAxisProfile(
    g,
    cx,
    cz,
    [
      [146, 3.4],
      [153, 6.2],
      [159, 8.4],
      [162, 6.0],
    ],
    burrowerDeep,
    MAT_SOLID
  );
  g.ellipsoid(cx, 155, cz, 7.2, 2.2, 7.2, agedBronze, MAT_METAL);

  // Three curved serrated chitin mandible claws (`120 deg` apart, `y = 158..198`) clutching the geode!
  for (let k = 0; k < 3; k += 1) {
    const ang = (k * Math.PI * 2) / 3 + Math.PI / 6;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    strand(
      g,
      [
        [cx + dx * 6, 158, cz + dz * 6],
        [cx + dx * 13, 172, cz + dz * 13],
        [cx + dx * 14, 186, cz + dz * 14],
        [cx + dx * 7, 198, cz + dz * 7],
      ],
      burrowerShell,
      2.2,
      MAT_SOLID
    );
    // Inner ivory mandible teeth gripping into the amethyst crystal cluster!
    for (const ty of [170, 180, 190]) {
      strand(
        g,
        [
          [cx + dx * 12, ty, cz + dz * 12],
          [cx + dx * 6, ty + 2, cz + dz * 6],
        ],
        mandibleBone,
        1.1,
        MAT_SOLID
      );
    }
  }

  // Multi-spired prismatic raw Amethyst Geode Cluster seated directly in crown socket (`y = 160..204`)!
  const spires = [
    { ox: 0, oz: 0, yTop: 204, rBase: 5.2, col: amethystPale },
    { ox: -4, oz: 2, yTop: 194, rBase: 3.6, col: amethystCore },
    { ox: 4, oz: 2, yTop: 192, rBase: 3.5, col: amethystCore },
    { ox: 0, oz: -4, yTop: 195, rBase: 3.8, col: amethystCore },
    { ox: -3, oz: -3, yTop: 186, rBase: 3.0, col: amethystPale },
    { ox: 3, oz: -3, yTop: 188, rBase: 3.0, col: amethystPale },
  ];
  for (const sp of spires) {
    for (let y = 160; y <= sp.yTop; y += 1) {
      const t = (y - 160) / Math.max(1, sp.yTop - 160);
      const r = Math.max(1.0, sp.rBase * (1 - Math.pow(t, 1.35) * 0.82));
      g.ellipsoid(cx + sp.ox, y, cz + sp.oz, r, 0.8, r, sp.col, MAT_GLOW);
    }
  }

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 19. c11_mhg_thunderhoof_capacitor_halberd (奔雷蓄电战戟, vs = 0.0084m)
 * Sinew-insulated polearm with copper capacitor drum, glowing golden-voltaic crystal marrow nodes,
 * broad cyan-slate conductive thunderhoof crescent axe-blade (`+X`), barbed rear fluke (`-X`),
 * and twin-pronged storm-fork spearhead (`y = 0..216`).
 */
function buildThunderhoofCapacitorHalberd(id, ctx) {
  const g = grid(58, 218, 24, 0.0084);
  const cx = 25;
  const cz = 12;

  const hornSlate = paint('scale', 0x334c66);
  const hornEdge = paint('metal', 0x9ec0d9);
  const sinewShaft = paint('fur', 0x4a3525);
  const boneInlay = paint('plaster', 0xe8e2ce);
  const copperCoil = paint('metal', 0xc97638);
  const darkIron = paint('metal', 0x2b313c);
  const voltGold = paint('glaze', 0xffe047);
  const voltCyan = paint('glaze', 0x4cf2ff);

  // Grounded copper-and-iron lightning arrestor butt spike (`y = 0..22`)
  stampAxisProfile(
    g,
    cx,
    cz,
    [
      [0, 1.3],
      [9, 3.0],
      [17, 3.8],
      [22, 2.8],
    ],
    darkIron,
    MAT_METAL
  );
  g.ellipsoid(cx, 15, cz, 4.2, 2.0, 4.2, copperCoil, MAT_METAL);

  // Insulatedbeast-sinew long shaft wrapped with copper capacitor bands (`y = 22..136`)
  for (let y = 22; y <= 136; y += 1) {
    const isCopper = y % 22 <= 2;
    g.ellipsoid(cx, y, cz, isCopper ? 3.1 : 2.5, 0.7, isCopper ? 3.1 : 2.5, isCopper ? copperCoil : sinewShaft, isCopper ? MAT_METAL : MAT_SOLID);
  }

  // Central copper-coiled Voltaic Capacitor Core Housing (`y = 136..172`) with glowing lightning nodes!
  for (let y = 136; y <= 172; y += 1) {
    const isCoil = y % 4 <= 1;
    g.ellipsoid(cx, y, cz, 5.2, 0.8, 4.6, isCoil ? copperCoil : darkIron, MAT_METAL);
    if (y >= 142 && y <= 166 && y % 6 === 0) {
      g.box(cx - 2, y, cz - 5, cx + 2, y + 2, cz + 5, voltGold, MAT_GLOW);
    }
  }

  // Broad sweeping conductive Thunderhoof Horn Crescent Axe-Blade (`+X`, `x = cx + 4..cx + 28, y = 128..194`)!
  for (let y = 128; y <= 194; y += 1) {
    const u = (y - 161) / 33; // -1..1
    const outerReach = Math.round(28 - u * u * 11);
    const innerCut = Math.abs(u) < 0.62 ? Math.round(9 + (0.39 - u * u) * 14) : 5;
    for (let dx = innerCut; dx <= outerReach; dx += 1) {
      const edgeDist = outerReach - dx;
      const halfZ = edgeDist <= 2 ? 0 : edgeDist <= 6 ? 1 : 2;
      const isVoltVein = edgeDist === 5 && y % 3 === 0;
      if (isVoltVein) {
        g.box(cx + dx, y, cz - 1, cx + dx, y, cz + 1, voltGold, MAT_GLOW);
      } else {
        const fn = edgeDist <= 3 ? hornEdge : hornSlate;
        const mat = edgeDist <= 3 ? MAT_METAL : MAT_SOLID;
        g.box(cx + dx, y, cz - halfZ, cx + dx, y, cz + halfZ, fn, mat);
      }
    }
  }
  // Upper & lower axe-blade mounting struts bridging crescent blade cleanly to capacitor drum (`cx`)
  g.box(cx + 3, 134, cz - 2, cx + 13, 141, cz + 2, darkIron, MAT_METAL);
  g.box(cx + 3, 180, cz - 2, cx + 13, 187, cz + 2, darkIron, MAT_METAL);

  // Spiked rear armor-piercing fluke (`-X`, `x = cx - 19..cx - 4, y = 146..176`)
  strand(
    g,
    [
      [cx - 4, 162, cz],
      [cx - 13, 158, cz],
      [cx - 19, 148, cz],
    ],
    hornSlate,
    2.2,
    MAT_SOLID
  );
  strand(g, [[cx - 4, 154, cz], [cx - 14, 170, cz]], boneInlay, 1.5, MAT_SOLID);

  // Twin-pronged storm-fork spearhead (`y = 172..216`) cradling a live voltaic plasma arc (`MAT_GLOW`)!
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 2, 172, cz],
        [cx + s * 5, 190, cz],
        [cx + s * 4, 215, cz],
      ],
      hornEdge,
      1.6,
      MAT_METAL
    );
  }
  for (let y = 178; y <= 206; y += 4) {
    const zig = (y % 8 === 0 ? -2 : 2);
    strand(g, [[cx - 3, y, cz], [cx + zig, y + 2, cz], [cx + 3, y + 4, cz]], y % 8 === 0 ? voltCyan : voltGold, 0.9, MAT_GLOW);
  }

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 20. c11_mhg_windblade_wyvern_greatbow (风刃角龙大弓, vs = 0.0082m)
 * Sweeping emerald wyvern-horn recurve greatbow with projecting aerodynamic wind-vane wing spines,
 * carved bone riser grip, glowing mint wind-channels, and continuous taut sinew bowstring (`components === 1`).
 */
function buildWindbladeWyvernGreatbow(id, ctx) {
  const g = grid(54, 212, 22, 0.0082);
  const cz = 11;
  const nockX = 14;

  const wyvernHorn = paint('scale', 0x2e6b54);
  const wyvernDeep = paint('scale', 0x1d4536);
  const wyvernBone = paint('plaster', 0xe6e0cc);
  const gripLeather = paint('fur', 0x523927);
  const steelVane = paint('metal', 0x9ab5c9);
  const bronzeCollar = paint('metal', 0xc4923a);
  const windMint = paint('glaze', 0x84f5dc);

  // Grounded lower wyvern-horn stabilizer spur (`y = 0..8`)
  g.ellipsoid(nockX + 2, 3, cz, 3.2, 3.2, 2.8, wyvernBone, MAT_SOLID);
  g.box(nockX, 0, cz - 1, nockX + 4, 2, cz + 1, bronzeCollar, MAT_METAL);

  // Continuous recurve wyvern-horn bow profile from lower nock (`y = 6`) through central grip (`y = 104`) to upper nock (`y = 208`)!
  for (let y = 6; y <= 208; y += 1) {
    const u = (y - 104) / 102; // -0.96 .. +1.02 (slight asymmetric upper limb!)
    const au = Math.abs(u);
    // Double-recurve S-arch: belly swells toward `+X` (`x ~ 35`), recurve tips sweep back toward `nockX` (`x ~ 13`)!
    const archX =
      au < 0.20
        ? 28 - (0.20 - au) * 14
        : au < 0.78
          ? 28 + Math.sin(((au - 0.20) / 0.58) * Math.PI) * 9.5
          : 28 - Math.pow((au - 0.78) / 0.24, 1.35) * 15.0;
    const bx = Math.round(archX);
    const rLimb = au < 0.16 ? 3.2 : 3.6 * (1 - au * 0.48);

    const isGrip = y >= 92 && y <= 116;
    const isCollar = (y >= 88 && y <= 91) || (y >= 117 && y <= 120);
    g.ellipsoid(
      bx,
      y,
      cz,
      rLimb,
      0.85,
      rLimb * 0.88,
      isCollar ? bronzeCollar : isGrip ? gripLeather : wyvernHorn,
      isCollar ? MAT_METAL : MAT_SOLID
    );

    // Glowing mint aerodynamic wind-channel along horn spine
    if (!isGrip && !isCollar && au < 0.86 && y % 3 === 0) {
      setV(g, bx + 1, y, cz, windMint, MAT_GLOW);
    }

    // Projecting sharp wing-spine aerodynamic wind-vanes along outer `+X` bow belly!
    if ((y >= 34 && y <= 78 && y % 14 === 6) || (y >= 132 && y <= 182 && y % 14 === 6)) {
      const dirY = y > 104 ? 9 : -9;
      strand(
        g,
        [
          [bx + 2, y, cz],
          [bx + 11, y + Math.round(dirY * 0.6), cz],
          [bx + 15, y + dirY, cz],
        ],
        steelVane,
        1.2,
        MAT_METAL
      );
      strand(g, [[bx + 1, y - 2, cz], [bx + 9, y + Math.round(dirY * 0.4), cz]], wyvernDeep, 1.4, MAT_SOLID);
    }
  }

  // Carved bone arrow-shelf guard at central riser (`y = 108..116`) + upper horn nock (`y = 205..210`)
  g.ellipsoid(26, 112, cz, 3.8, 3.4, 5.4, wyvernBone, MAT_SOLID); g.box(25, 100, cz - 5, 29, 108, cz + 5, bronzeCollar, MAT_METAL);
  g.ellipsoid(13, 208, cz, 2.6, 2.8, 2.2, wyvernBone, MAT_SOLID);

  // Taut braided sinew bowstring connecting upper nock (`13, 207, cz`) directly to lower nock (`14, 7, cz`)!
  strand(
    g,
    [
      [13, 207, cz],
      [13, 106, cz],
      [14, 7, cz],
    ],
    wyvernBone,
    0.75,
    MAT_SOLID
  );

  return finalizeArsenalAsset(id, g, ctx);
}

/* ============================================================================
 * PART B: 12 ROUTE C V2 HUNTER ARMORS & GARMENTS (ITEMS 21 - 32)
 * ========================================================================== */

/**
 * 21. c11_mhg_woodsplitter_ironmane_mantle (裂木铁鬃披肩, vs = 0.0078m)
 * Heavy layered iron-boar bristle shoulder mantle with split-oak pauldrons, curved ivory boar-tusk
 * shoulder clasps, and forged iron harness buckle displayed on a hunter torso stand (`Y >= 86 >= 48`).
 */
function buildWoodsplitterIronmaneMantle(id, ctx) {
  const g = grid(62, 90, 40, 0.0078);
  const cx = 31;
  const cz = 20;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0x3b3735, 0x6e4f37);

  const ironBristle = paint('fur', priHex);
  const bristleDeep = paint('fur', shadeColorHex(priHex, 0.68));
  const oxhideStrap = paint('timber', secHex);
  const boarTusk = paint('plaster', 0xebe2cc);
  const forgedIron = paint('metal', 0x4a525e);
  const standWood = paint('timber', 0x4d321e);
  const standLight = paint('timber', 0x7a5133);

  sculptHunterArmorStand(g, cx, cz, 84, standWood, standLight, forgedIron, 0, 56);

  // Thick oxhide chest harness & broad bristled shoulder mantle (`y = 54..82`)
  sculptArmorTorso(g, {
    cx,
    cz,
    yLo: 54,
    yHi: 76,
    waistRx: 14.5,
    waistRz: 10.2,
    chestRx: 19.0,
    chestRz: 12.2,
    collarH: 7,
    sleeveLen: 0,
    bodyFn: (x, y, z) => (y <= 58 && z > cz ? oxhideStrap(x, y, z) : ironBristle(x, y, z)),
    liningFn: bristleDeep,
    collarFn: ironBristle,
  });
  g.box(cx - 6, 58, cz + 10, cx + 6, 65, cz + 13, forgedIron, MAT_METAL);

  // Twin projecting wild-boar ivory tusks rising from left & right pauldrons (`x = cx +- 19, y = 68..86`)!
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 18, 70, cz, 5.5, 4.2, 7.5, oxhideStrap, MAT_SOLID);
    strand(
      g,
      [
        [cx + s * 18, 71, cz + 4],
        [cx + s * 23, 78, cz + 6],
        [cx + s * 21, 86, cz + 4],
      ],
      boarTusk,
      1.8,
      MAT_SOLID
    );
  }

  // Layered coarse iron-boar bristle back & shoulder drape (`drape` `y = 20..72`)
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 72,
    yBottom: 20,
    uSteps: 52,
    vSteps: 52,
    rxTop: 17.5,
    rzTop: 11.4,
    rxHem: 22.0,
    rzHem: 14.8,
    pleats: 12,
    pleatAmp: 1.5,
    hemLiftFn: (u) => Math.round(Math.abs(Math.sin(u * Math.PI * 9)) * 6),
    outerFn: (x, y, z) => (y >= 46 && y <= 49 ? oxhideStrap(x, y, z) : ironBristle(x, y, z)),
    liningFn: bristleDeep,
  });

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 22. c11_mhg_tundra_whitewolf_furcloak (雪原白狼毛氅, vs = 0.0084m)
 * Sweeping silver-white winter wolf-pelt greatcloak with towering frost-fur collar, glowing ice-fang
 * collar pendants (`MAT_GLOW`), and billowing snow-shedding pelt folds (`drape` down to `y = 0`).
 */
function buildTundraWhitewolfFurcloak(id, ctx) {
  const g = grid(66, 104, 42, 0.0084);
  const cx = 33;
  const cz = 21;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0xd4dde8, 0x4f6880);

  const silverPelt = paint('fur', priHex);
  const peltShadow = paint('fur', shadeColorHex(priHex, 0.74));
  const tundraHide = paint('timber', secHex);
  const frostSteel = paint('metal', 0x9ec0db);
  const iceFangGlow = paint('glaze', 0x7ce0ff);

  // Plush high-collared winter wolf shoulder mantle (`y = 70..100`)
  sculptArmorTorso(g, {
    cx,
    cz,
    yLo: 70,
    yHi: 88,
    waistRx: 15.8,
    waistRz: 10.8,
    chestRx: 19.2,
    chestRz: 12.4,
    wallThick: 3.2,
    collarH: 12,
    sleeveLen: 0,
    bodyFn: silverPelt,
    liningFn: tundraHide,
    collarFn: silverPelt,
  });

  // Frost-steel clasp & 5 hanging ice-blue wolf-fang pendants around front throat (`MAT_METAL` + `MAT_GLOW`)!
  g.box(cx - 7, 81, cz + 10, cx + 7, 85, cz + 13, frostSteel, MAT_METAL);
  for (const dx of [-8, -4, 0, 4, 8]) {
    g.box(cx + dx, 74, cz + 12, cx + dx + 1, 79, cz + 13, iceFangGlow, MAT_GLOW);
  }

  // Sweeping knee-length silver wolf-fur greatcloak (`drape` `y = 0..78`)
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 78,
    yBottom: 0,
    uSteps: 62,
    vSteps: 78,
    rxTop: 16.2,
    rzTop: 10.6,
    rxHem: 23.2,
    rzHem: 15.2,
    pleats: 10,
    pleatAmp: 1.8,
    hemLiftFn: (u) => Math.round(Math.abs(Math.sin(u * Math.PI * 7)) * 5),
    outerFn: (x, y, z) => (y <= 7 && (x + y) % 3 === 0 ? tundraHide(x, y, z) : silverPelt(x, y, z)),
    liningFn: peltShadow,
  });

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 23. c11_mhg_whitefur_apehide_hunting_coat (白毛猿皮猎衣, vs = 0.0080m)
 * Belted alpine white-ape fur hunting coat with crimson tanned-leather chest bandolier, carved bone
 * shoulder guards, fur-tufted forearm bracers, and split fur-trimmed hunting skirts (`drape`).
 */
function buildWhitefurApehideHuntingCoat(id, ctx) {
  const g = grid(64, 92, 38, 0.0080);
  const cx = 32;
  const cz = 19;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0xc2c6cc, 0x823a34);

  const apeFur = paint('fur', priHex);
  const apeShadow = paint('fur', shadeColorHex(priHex, 0.72));
  const crimsonStrap = paint('timber', secHex);
  const boneGuard = paint('plaster', 0xe8dfc8);
  const ironBuckle = paint('metal', 0x5c6675);

  sculptArmorTorso(g, {
    cx,
    cz,
    yLo: 32,
    yHi: 80,
    waistRx: 12.2,
    waistRz: 8.8,
    chestRx: 15.6,
    chestRz: 10.6,
    collarH: 8,
    sleeveLen: 15,
    sleeveDrop: 20,
    sleeveR: 5.0,
    bodyFn: apeFur,
    liningFn: apeShadow,
    collarFn: apeFur,
    sleeveFn: apeFur,
    cuffFn: crimsonStrap,
  });

  // Carved bone shoulder armor plates (`x = cx +- 16, y = 73..82`) & diagonal crimson chest harness + belt!
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 16, 77, cz, 5.2, 3.8, 7.2, boneGuard, MAT_SOLID);
  }
  strand(g, [[cx - 12, 78, cz + 7], [cx, 56, cz + 11], [cx + 12, 35, cz + 8]], crimsonStrap, 1.8, MAT_SOLID);
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.cos(rad) * 12.8, 3, g.dimX - 4);
    const pz = clampInt(cz + Math.sin(rad) * 9.2, 3, g.dimZ - 4);
    g.box(px, 31, pz, px + 1, 36, pz + 1, crimsonStrap, MAT_SOLID);
  }
  g.box(cx - 4, 31, cz + 10, cx + 4, 37, cz + 12, ironBuckle, MAT_METAL);

  // Belted alpine hunting coat lower fur skirt (`drape` `y = 0..34`)
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 34,
    yBottom: 0,
    deg0: -180,
    deg1: 180,
    uSteps: 56,
    vSteps: 34,
    rxTop: 12.6,
    rzTop: 9.0,
    rxHem: 17.2,
    rzHem: 12.4,
    pleats: 8,
    pleatAmp: 1.2,
    outerFn: (x, y, z) => (y >= 28 ? crimsonStrap(x, y, z) : apeFur(x, y, z)),
    liningFn: apeShadow,
  });

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 24. c11_mhg_tigershark_volt_kiltskirt (虎纹鲨皮战裙, vs = 0.0078m)
 * Four-panel split tiger-shark denticle battle-kilt with brass belt plaque, glowing aqua volt-fin
 * spines (`MAT_GLOW`), and striped rough-sharkskin pleated tassets (`drape` `y = 0..70`).
 */
function buildTigersharkVoltKiltskirt(id, ctx) {
  const g = grid(54, 86, 40, 0.0078);
  const cx = 27;
  const cz = 20;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0x34526e, 0x1e2b38);

  const sharkBlue = paint('scale', priHex);
  const sharkStripe = paint('scale', secHex);
  const sharkDeep = paint('scale', shadeColorHex(priHex, 0.68));
  const brassBelt = paint('metal', 0xd6a03c);
  const voltSpine = paint('glaze', 0x48f0ff);

  // Conductive brass-studded sharkskin waist girdle (`y = 68..82`) + glowing aqua volt-fin hip spines!
  for (let y = 68; y <= 82; y += 1) {
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const px = clampInt(cx + Math.cos(rad) * 13.5, 3, g.dimX - 4);
      const pz = clampInt(cz + Math.sin(rad) * 10.0, 3, g.dimZ - 4);
      const fn = y <= 70 || y >= 80 ? brassBelt : sharkStripe;
      g.box(px, y, pz, px + 1, y, pz + 1, fn, y <= 70 || y >= 80 ? MAT_METAL : MAT_SOLID);
    }
  }
  g.box(cx - 5, 71, cz + 10, cx + 5, 79, cz + 13, brassBelt, MAT_METAL);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 14, 76, cz], [cx + s * 18, 83, cz - 2]], voltSpine, 1.4, MAT_GLOW);
  }

  // Four-panel split tiger-shark battle kilt (`drape` `y = 0..70` with 4 dynamic combat vents!)
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 70,
    yBottom: 0,
    deg0: -180,
    deg1: 180,
    uSteps: 60,
    vSteps: 70,
    rxTop: 13.6,
    rzTop: 10.2,
    rxHem: 20.5,
    rzHem: 15.2,
    pleats: 8,
    pleatAmp: 1.4,
    hemLiftFn: (u) => Math.round(Math.pow(Math.abs(Math.sin(u * Math.PI * 4)), 4) * 16),
    outerFn: (x, y, z) => (((y + Math.abs(x - cx) * 2) % 9 <= 2) ? sharkStripe(x, y, z) : sharkBlue(x, y, z)),
    liningFn: sharkDeep,
  });

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 25. c11_mhg_saltcrust_seahunter_waistguard (盐壳海猎护腰, vs = 0.0070m)
 * Mounted on a tall sculpted driftwood seahunter torso-and-hip stand (`y = 0..78`, `Y >= 78 >= 48`):
 * overlapping calcified white salt-crust carapace hip faulds, bronze harpoon loops, carved bone
 * water-spout pipe pendants, and deep-sea blue oiled-leather rear skirt (`drape`).
 */
function buildSaltcrustSeahunterWaistguard(id, ctx) {
  const g = grid(54, 80, 38, 0.0070);
  const cx = 27;
  const cz = 19;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0xd2dde6, 0x264b6e);

  const saltCarapace = paint('scale', priHex);
  const seaLeather = paint('silk', secHex);
  const seaDeep = paint('silk', shadeColorHex(secHex, 0.72));
  const boneSpout = paint('plaster', 0xeee6d0);
  const bronzeHook = paint('metal', 0xc4923b);
  const driftDark = paint('timber', 0x4a3423);
  const driftLight = paint('timber', 0x78563c);

  sculptHunterArmorStand(g, cx, cz, 75, driftDark, driftLight, bronzeHook, 0, 52);

  // Heavy sea-beast leather waistguard belt (`y = 46..60`) & overlapping calcified salt-crust hip faulds!
  for (let y = 46; y <= 60; y += 1) {
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const px = clampInt(cx + Math.cos(rad) * 13.6, 3, g.dimX - 4);
      const pz = clampInt(cz + Math.sin(rad) * 10.0, 3, g.dimZ - 4);
      g.box(px, y, pz, px + 1, y, pz + 1, y % 5 === 0 ? saltCarapace : seaLeather, MAT_SOLID);
    }
  }
  g.box(cx - 5, 49, cz + 10, cx + 5, 57, cz + 13, bronzeHook, MAT_METAL);

  // Layered scale-riveted white salt-crust hip tasset plates (`x = cx +- 15, y = 26..52`) + bone water-spout pipes!
  for (const s of [-1, 1]) {
    for (let tier = 0; tier < 3; tier += 1) {
      const ty = 46 - tier * 7;
      g.ellipsoid(cx + s * (14 + tier), ty, cz, 3.5, 4.2, 8.5, saltCarapace, MAT_SOLID);
    }
    // Carved bone water-spout pipe ornaments & bronze harpoon clasps
    g.box(cx + s * 10 - 1, 32, cz + 9, cx + s * 10 + 1, 46, cz + 11, boneSpout, MAT_SOLID);
    g.box(cx + s * 10 - 1, 45, cz + 9, cx + s * 10 + 1, 48, cz + 12, bronzeHook, MAT_METAL);
  }

  // Oiled deep-sea blue leather rear & side splash-guard skirt (`drape` `y = 12..48`)
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 48,
    yBottom: 12,
    deg0: 150,
    deg1: 390,
    uSteps: 42,
    vSteps: 36,
    rxTop: 13.8,
    rzTop: 10.2,
    rxHem: 17.5,
    rzHem: 13.2,
    pleats: 7,
    pleatAmp: 1.2,
    outerFn: (x, y, z) => (y <= 16 ? saltCarapace(x, y, z) : seaLeather(x, y, z)),
    liningFn: seaDeep,
  });

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 26. c11_mhg_sandray_wingmembrane_cape (沙鳐翼膜风氅, vs = 0.0084m)
 * Wide desert sand-gold ray wing-membrane windcloak with reddish-brown barbed tail-spine shoulder
 * guards, brass desert gorget clasp, and scalloped cartilaginous wing-ribbed mantle (`drape`).
 */
function buildSandrayWingmembraneCape(id, ctx) {
  const g = grid(66, 100, 40, 0.0084);
  const cx = 33;
  const cz = 20;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0xc9a368, 0x87452a);

  const wingGold = paint('silk', priHex);
  const wingShade = paint('silk', shadeColorHex(priHex, 0.74));
  const stingerBrown = paint('scale', secHex);
  const desertBrass = paint('metal', 0xdca53e);

  // Streamlined sand-ray shoulder mantle & flat barbed stinger pauldrons (`y = 70..96`)
  sculptArmorTorso(g, {
    cx,
    cz,
    yLo: 70,
    yHi: 88,
    waistRx: 15.5,
    waistRz: 10.2,
    chestRx: 19.5,
    chestRz: 11.8,
    collarH: 7,
    sleeveLen: 0,
    bodyFn: stingerBrown,
    collarFn: wingGold,
  });
  g.box(cx - 7, 80, cz + 10, cx + 7, 85, cz + 13, desertBrass, MAT_METAL);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 16, 82, cz], [cx + s * 25, 86, cz - 3]], stingerBrown, 2.2, MAT_SOLID);
  }

  // Wide cartilaginous-ribbed sand-ray wing cape (`drape` `y = 0..76`) with scalloped trailing fin hem!
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 76,
    yBottom: 0,
    uSteps: 62,
    vSteps: 76,
    rxTop: 16.5,
    rzTop: 10.4,
    rxHem: 24.0,
    rzHem: 14.6,
    pleats: 7,
    pleatAmp: 1.9,
    hemLiftFn: (u) => Math.round(Math.abs(Math.sin(u * Math.PI * 6)) * 9),
    outerFn: (x, y, z) => {
      const finRib = Math.abs(x - cx) % 7 === 0 || y <= 4;
      return finRib ? stingerBrown(x, y, z) : wingGold(x, y, z);
    },
    liningFn: wingShade,
  });

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 27. c11_mhg_sulfurox_bighorn_warcrown (双角牛骨战冠, vs = 0.0066m)
 * Mounted on a tall armored war-bust display stand (`y = 0..54`, `Y >= 84 >= 48`):
 * forged grey-iron brow coronet (`MAT_METAL`) riveted with twin massive sweeping black sulfur-ox
 * horns veined with glowing amber vents (`MAT_GLOW`), and ochre oxhide neck-guard lappets (`drape`).
 */
function buildSulfuroxBighornWarcrown(id, ctx) {
  const g = grid(62, 86, 42, 0.0066);
  const cx = 31;
  const cz = 21;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0x2f3036, 0x9c763e);

  const blackHorn = paint('scale', priHex);
  const ochreHide = paint('timber', secHex);
  const hideShadow = paint('timber', shadeColorHex(secHex, 0.72));
  const boneSkull = paint('plaster', 0xdcd2bc);
  const greyIron = paint('metal', 0x565f6e);
  const sulfurGlow = paint('glaze', 0xff9e2c);
  const standDark = paint('timber', 0x452d1b);
  const standLight = paint('timber', 0x734b2e);

  sculptHunterArmorStand(g, cx, cz, 52, standDark, standLight, greyIron, 45, 0);

  // Forged grey-iron war-helm brow band (`y = 49..59`) + bone skull crest (`y = 56..66`)
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.cos(rad) * 11.2, 3, g.dimX - 4);
    const pz = clampInt(cz + Math.sin(rad) * 11.8, 3, g.dimZ - 4);
    g.box(px, 49, pz, px + 1, 58, pz + 1, greyIron, MAT_METAL);
  }
  g.ellipsoid(cx, 60, cz, 9.6, 5.5, 10.4, boneSkull, MAT_SOLID);
  g.box(cx - 2, 47, cz + 11, cx + 2, 59, cz + 13, greyIron, MAT_METAL);

  // Twin massive sweeping curved Sulfur-Ox Horns (`x = cx - 27..cx + 27, y = 52..83`)!
  for (const s of [-1, 1]) {
    const pts = [
      [cx + s * 10, 55, cz + 1],
      [cx + s * 20, 53, cz + 3],
      [cx + s * 26, 62, cz + 5],
      [cx + s * 24, 74, cz + 4],
      [cx + s * 17, 83, cz + 2],
    ];
    for (let i = 0; i < pts.length - 1; i += 1) {
      strand(g, [pts[i], pts[i + 1]], blackHorn, 3.4 - i * 0.55, MAT_SOLID);
    }
    g.box(cx + s * 21, 56, cz + 5, cx + s * 23, 60, cz + 6, sulfurGlow, MAT_GLOW);
  }

  // Heat-resistant ochre oxhide rear & cheek neck-guard curtain (`drape` `y = 16..50`)
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 50,
    yBottom: 16,
    deg0: 145,
    deg1: 395,
    uSteps: 36,
    vSteps: 34,
    rxTop: 11.2,
    rzTop: 11.6,
    rxHem: 14.8,
    rzHem: 14.2,
    pleats: 6,
    pleatAmp: 1.0,
    outerFn: (x, y, z) => (y <= 20 ? blackHorn(x, y, z) : ochreHide(x, y, z)),
    liningFn: hideShadow,
  });

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 28. c11_mhg_mudgator_carapace_greatcloak (鳄龟泥铠重披, vs = 0.0092m)
 * Heavy ridged olive-brown mud-gator dorsal carapace shoulder armor & articulated spine tail-scutes
 * over a swamp-leather greatcloak (`drape`), locked by a dark-iron magnet-beast chain clasp (`MAT_METAL`).
 */
function buildMudgatorCarapaceGreatcloak(id, ctx) {
  const g = grid(58, 92, 38, 0.0092);
  const cx = 29;
  const cz = 19;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0x4b5c3e, 0x3d352e);

  const gatorScute = paint('scale', priHex);
  const swampHide = paint('timber', secHex);
  const magnetIron = paint('metal', 0x4b535e);

  // Course-quantized carapace & swamp-leather cloak bands for clean greedy quad merging (LOD0 <= 62k, LOD1 <= 17.5k)
  const scuteBands = [
    shadeColorHex(priHex, 0.76),
    shadeColorHex(priHex, 0.9),
    priHex,
    shadeColorHex(priHex, 1.12),
  ];
  const hideBands = [
    shadeColorHex(secHex, 0.78),
    shadeColorHex(secHex, 0.92),
    secHex,
    shadeColorHex(secHex, 1.1),
  ];
  const liningBands = [
    shadeColorHex(priHex, 0.58),
    shadeColorHex(priHex, 0.68),
    shadeColorHex(secHex, 0.66),
  ];

  // Hollow wearable mud-gator carapace shoulder mantle (y = 62..87) + dark-iron chain clasp
  sculptArmorTorso(g, {
    cx,
    cz,
    yLo: 62,
    yHi: 80,
    waistRx: 14.4,
    waistRz: 10.0,
    chestRx: 17.8,
    chestRz: 11.4,
    wallThick: 2.8,
    openFrontHalfW: 3,
    collarH: 7,
    sleeveLen: 0,
    bodyFn: gatorScute,
    liningFn: swampHide,
    collarFn: gatorScute,
  });
  g.box(cx - 7, 72, cz + 9, cx + 7, 77, cz + 12, magnetIron, MAT_METAL);

  // Tough swamp-hide & scute-bordered greatcloak (drape y = 0..68)
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 68,
    yBottom: 0,
    uSteps: 52,
    vSteps: 68,
    rxTop: 14.4,
    rzTop: 9.8,
    rxHem: 20.2,
    rzHem: 13.6,
    pleats: 8,
    pleatAmp: 1.4,
    outerFn: (x, y, z) => {
      const idx = ((Math.floor(x / 5) * 3 + Math.floor(y / 6) * 5 + Math.floor(z / 5) * 2) % 4 + 4) % 4;
      return y >= 44 || y <= 6 ? scuteBands[idx] : hideBands[idx];
    },
    liningFn: (_x, y) => liningBands[Math.floor(y / 12) % 3],
  });

  // Articulated pyramidal dorsal gator-scute ridges running down the -Z spine (y = 14..76)
  for (let sy = 14; sy <= 74; sy += 10) {
    const t = (74 - sy) / 60;
    const sz = Math.round(cz - 10.5 - t * 4.6);
    g.box(cx - 3, sy, sz - 3, cx + 3, sy + 5, sz + 1, gatorScute, MAT_SOLID);
  }

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 29. c11_mhg_bonespike_salamander_jerkin (骨刺鲵皮猎裳, vs = 0.0078m)
 * Fitted violet-black miasma-salamander hide hunting jerkin with laced leather corset, iron clasps,
 * glowing purple toxin vials (`MAT_GLOW`), protruding curved pale-ivory shoulder/cuff bone spikes,
 * and split long hunting coat-tails (`drape`).
 */
function buildBonespikeSalamanderJerkin(id, ctx) {
  const g = grid(62, 92, 38, 0.0078);
  const cx = 31;
  const cz = 19;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0x362742, 0x573861);

  const salamanderHide = paint('scale', priHex);
  const hideDeep = paint('scale', shadeColorHex(priHex, 0.68));
  const corsetWrap = paint('silk', secHex);
  const ivorySpike = paint('plaster', 0xeee8d5);
  const darkIron = paint('metal', 0x454d59);
  const miasmaVial = paint('glaze', 0xb84dff);

  sculptArmorTorso(g, {
    cx,
    cz,
    yLo: 34,
    yHi: 80,
    waistRx: 11.4,
    waistRz: 8.4,
    chestRx: 14.8,
    chestRz: 10.4,
    collarH: 7,
    sleeveLen: 14,
    sleeveDrop: 19,
    sleeveR: 4.4,
    bodyFn: (x, y, z) => (y <= 52 && z > cz + 5 ? corsetWrap(x, y, z) : salamanderHide(x, y, z)),
    liningFn: hideDeep,
    collarFn: corsetWrap,
    sleeveFn: salamanderHide,
    cuffFn: corsetWrap,
  });

  // Protruding curved pale-ivory bone spikes along both shoulders & cuffs + iron corset buckles + toxin vials!
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k += 1) {
      const sx = cx + s * (12 + k * 4);
      const sy = 79 - k * 3;
      strand(g, [[sx, sy - 2, cz], [sx + s * 3, sy + 7, cz - 1]], ivorySpike, 1.3, MAT_SOLID);
    }
    // Cuff bone spurs
    strand(g, [[cx + s * 27, 60, cz + 2], [cx + s * 30, 65, cz + 1]], ivorySpike, 1.1, MAT_SOLID);
  }
  for (const by of [38, 48, 58, 68]) {
    g.box(cx - 2, by, cz + 9, cx + 2, by + 2, cz + 11, darkIron, MAT_METAL);
  }
  g.box(cx - 9, 36, cz + 9, cx - 7, 42, cz + 11, miasmaVial, MAT_GLOW);
  g.box(cx - 6, 36, cz + 9, cx - 4, 42, cz + 11, miasmaVial, MAT_GLOW);

  // Flowing split salamander-hide lower hunting tails (`drape` `y = 0..36`)
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 36,
    yBottom: 0,
    deg0: -180,
    deg1: 180,
    uSteps: 56,
    vSteps: 36,
    rxTop: 11.6,
    rzTop: 8.6,
    rxHem: 17.5,
    rzHem: 12.6,
    pleats: 8,
    pleatAmp: 1.3,
    hemLiftFn: (u) => (Math.abs(u - 0.75) < 0.08 ? 14 : 0),
    outerFn: (x, y, z) => (y <= 4 ? corsetWrap(x, y, z) : salamanderHide(x, y, z)),
    liningFn: hideDeep,
  });

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 30. c11_mhg_glowsilk_spiderweb_mantilla (毒丝蛛网纱帔, vs = 0.0090m)
 * Bioluminescent cyan-emerald spider-silk lattice mantilla shawl (`drape`, `0 DRAPE_GAP`) over
 * purple-black spider-chitin shoulder carapace brooches, silver fang settings, and glowing dewdrop knots.
 */
function buildGlowsilkSpiderwebMantilla(id, ctx) {
  const g = grid(56, 88, 36, 0.0090);
  const cx = 28;
  const cz = 18;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0x362442, 0x32d9c8);

  const chitinViolet = paint('scale', priHex);
  const webSilk = paint('silk', secHex);
  const veinSilver = paint('metal', 0xcfd9e6);
  const dewGlow = paint('glaze', 0x64ffea);

  const chitinBands = [
    shadeColorHex(priHex, 0.76),
    shadeColorHex(priHex, 0.9),
    priHex,
    shadeColorHex(priHex, 1.12),
  ];
  const silkBands = [
    shadeColorHex(secHex, 0.82),
    secHex,
    shadeColorHex(secHex, 1.14),
  ];
  const liningBands = [
    shadeColorHex(priHex, 0.6),
    shadeColorHex(priHex, 0.7),
    shadeColorHex(priHex, 0.8),
  ];

  // Hollow wearable dark spider-chitin shoulder carapace yoke (y = 64..85) + silver fang brooches
  sculptArmorTorso(g, {
    cx,
    cz,
    yLo: 64,
    yHi: 79,
    waistRx: 13.4,
    waistRz: 9.2,
    chestRx: 16.4,
    chestRz: 10.6,
    wallThick: 2.6,
    openFrontHalfW: 3,
    collarH: 6,
    sleeveLen: 0,
    bodyFn: chitinViolet,
    collarFn: webSilk,
  });
  for (const s of [-1, 1]) {
    g.box(cx + s * 10 - 2, 71, cz + 8, cx + s * 10 + 2, 77, cz + 11, veinSilver, MAT_METAL);
    g.box(cx + s * 10 - 1, 66, cz + 9, cx + s * 10 + 1, 71, cz + 11, dewGlow, MAT_GLOW);
  }

  // Layered spiderweb lattice gossamer mantilla (drape y = 0..68, radial ribs & horizontal web arcs)
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 68,
    yBottom: 0,
    uSteps: 52,
    vSteps: 68,
    rxTop: 13.8,
    rzTop: 9.2,
    rxHem: 19.6,
    rzHem: 13.0,
    pleats: 8,
    pleatAmp: 1.4,
    hemLiftFn: (u) => Math.round(Math.abs(Math.sin(u * Math.PI * 8)) * 6),
    outerFn: (x, y) => {
      const radialRib = Math.abs(x - cx) % 6 === 0;
      const webArc = y % 9 === 0;
      if (radialRib || webArc) {
        return silkBands[Math.floor(y / 9) % 3];
      }
      return chitinBands[((Math.floor(x / 6) + Math.floor(y / 9)) % 4 + 4) % 4];
    },
    liningFn: (_x, y) => liningBands[Math.floor(y / 12) % 3],
  });

  // Bioluminescent dewdrop silk knots gleaming along lower mantilla web intersections (MAT_GLOW)
  for (let k = 0; k < 7; k += 1) {
    const ang = ((150 + k * 40) * Math.PI) / 180;
    const gx = clampInt(cx + Math.cos(ang) * 19.4, 3, g.dimX - 4);
    const gz = clampInt(cz + Math.sin(ang) * 13.0, 3, g.dimZ - 4);
    g.box(gx, 16, gz, gx + 1, 18, gz + 1, dewGlow, MAT_GLOW);
  }

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 31. c11_mhg_ironfeather_eagle_plumecloak (铁羽雕翎披风, vs = 0.0084m)
 * Overlapping cold-silver metallic eagle primary-plume wing cloak with gilded eagle-beak chest brooch
 * (`MAT_METAL`), tiered covert shoulder plumes, and V-tapered raptor tail-feather train (`drape`).
 */
function buildIronfeatherEaglePlumecloak(id, ctx) {
  const g = grid(64, 102, 40, 0.0084);
  const cx = 32;
  const cz = 20;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0x707b8c, 0x4a3b2c);

  const ironPlume = paint('feather', priHex);
  const plumeDark = paint('feather', shadeColorHex(priHex, 0.68));
  const eagleLeather = paint('timber', secHex);
  const gildedBeak = paint('metal', 0xe2ae3e);
  const steelQuill = paint('metal', 0xcfd9e6);

  // Tiered metallic covert-feather shoulder mantle (`y = 70..98`) + gilded eagle-beak brooch (`MAT_METAL`)!
  sculptArmorTorso(g, {
    cx,
    cz,
    yLo: 70,
    yHi: 90,
    waistRx: 15.6,
    waistRz: 10.6,
    chestRx: 19.4,
    chestRz: 12.2,
    collarH: 8,
    sleeveLen: 0,
    bodyFn: (x, y, z) => (y <= 73 ? eagleLeather(x, y, z) : ironPlume(x, y, z)),
    collarFn: ironPlume,
  });
  g.ellipsoid(cx, 83, cz + 11, 5.5, 3.5, 2.2, gildedBeak, MAT_METAL);
  g.box(cx - 2, 78, cz + 11, cx + 2, 83, cz + 13, gildedBeak, MAT_METAL);

  // Raptor primary-feather wing cloak (`drape` `y = 0..76`) with serrated feather-tip silhouette!
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 76,
    yBottom: 0,
    uSteps: 62,
    vSteps: 76,
    rxTop: 16.2,
    rzTop: 10.6,
    rxHem: 23.0,
    rzHem: 15.0,
    pleats: 11,
    pleatAmp: 1.8,
    hemLiftFn: (u) => Math.round(Math.abs(Math.sin(u * Math.PI * 9)) * 8),
    outerFn: (x, y, z) => ((y === 52 || y === 28) ? eagleLeather(x, y, z) : ironPlume(x, y, z)),
    liningFn: plumeDark,
  });

  // Metallic steel primary feather quills along back spine
  for (const dx of [-10, -5, 0, 5, 10]) {
    g.box(cx + dx, 24, cz - 14, cx + dx, 48, cz - 13, steelQuill, MAT_METAL);
  }

  return finalizeArsenalAsset(id, g, ctx);
}

/**
 * 32. c11_mhg_crimsonmane_lionking_battlecoat (赤鬃狮王战袍, vs = 0.0084m)
 * Regal crimson-lion mane ruff encircling a forged black-iron breastplate collar, bronze roaring-lion
 * belt buckle (`MAT_METAL`), armored sleeves, and split slate-hide coat-tails (`drape`) with amber fissure embroidery.
 */
function buildCrimsonmaneLionkingBattlecoat(id, ctx) {
  const g = grid(66, 100, 40, 0.0084);
  const cx = 33;
  const cz = 20;
  const { priHex, secHex } = resolveHunterDyes(ctx, 0x6b6058, 0xb8332a);

  const cragLionHide = paint('timber', priHex);
  const hideShadow = paint('timber', shadeColorHex(priHex, 0.70));
  const crimsonMane = paint('fur', secHex);
  const blackIron = paint('metal', 0x333945);
  const lionGold = paint('metal', 0xe2ab3e);
  const fissureGlow = paint('glaze', 0xff9e38);

  // Armored hunter-king battlecoat torso (`y = 40..86`) crowned with voluminous flame-crimson lion mane (`y = 74..98`)!
  sculptArmorTorso(g, {
    cx,
    cz,
    yLo: 40,
    yHi: 84,
    waistRx: 12.6,
    waistRz: 9.0,
    chestRx: 16.4,
    chestRz: 11.0,
    collarH: 13,
    sleeveLen: 15,
    sleeveDrop: 20,
    sleeveR: 5.0,
    bodyFn: (x, y, z) => (y >= 72 ? crimsonMane(x, y, z) : cragLionHide(x, y, z)),
    liningFn: hideShadow,
    collarFn: crimsonMane,
    sleeveFn: cragLionHide,
    cuffFn: crimsonMane,
  });
  // Voluminous roaring lion-mane shoulder & neck ruff (`y = 74..96`) + black-iron breastplate & gold lion belt buckle!
  for (let deg = 125; deg <= 415; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    const mx = Math.round(cx + Math.cos(rad) * 14.5);
    const mz = Math.round(cz + Math.sin(rad) * 10.8);
    g.ellipsoid(mx, 84, mz, 4.4, 7.5, 4.4, crimsonMane, MAT_SOLID);
  }
  g.box(cx - 8, 56, cz + 9, cx + 8, 72, cz + 11, blackIron, MAT_METAL);
  g.ellipsoid(cx, 41, cz + 11, 4.8, 4.2, 2.2, lionGold, MAT_METAL);

  // Regal split slate-hide battlecoat skirts (`drape` `y = 0..42`) embroidered with golden fissure veins!
  sculptRadialMantleDrape(g, {
    cx,
    cz,
    yTop: 42,
    yBottom: 0,
    deg0: -180,
    deg1: 180,
    uSteps: 60,
    vSteps: 42,
    rxTop: 13.0,
    rzTop: 9.4,
    rxHem: 19.5,
    rzHem: 14.2,
    pleats: 8,
    pleatAmp: 1.4,
    hemLiftFn: (u) => (Math.abs(u - 0.75) < 0.07 ? 15 : 0),
    outerFn: (x, y, z) => {
      if (y <= 4) return crimsonMane(x, y, z);
      return (x + y) % 13 === 0 && y <= 24 ? crimsonMane(x, y, z) : cragLionHide(x, y, z);
    },
    liningFn: hideShadow,
  });
  for (const dx of [-10, 10]) {
    g.box(cx + dx, 8, cz + 11, cx + dx + 1, 16, cz + 12, fissureGlow, MAT_GLOW);
  }

  return finalizeArsenalAsset(id, g, ctx);
}

/* ============================================================================
 * PART 2 MID-TIER ARSENAL V3 REGISTRY & UPGRADER (FINAL 16 -> 32/32 COMPLETE)
 * ========================================================================== */

export const PART2_MID_TIER_ARSENAL_V3_SPECS = Object.freeze({
  c11_mhg_mimic_mantis_scythe_blades: {
    vs: 0.0070,
    build: buildMimicMantisScytheBlades,
    span: [45, 144, 9],
  },
  c11_mhg_burrower_amethyst_staff: {
    vs: 0.0080,
    build: buildBurrowerAmethystStaff,
    span: [29, 205, 26],
  },
  c11_mhg_thunderhoof_capacitor_halberd: {
    vs: 0.0084,
    build: buildThunderhoofCapacitorHalberd,
    span: [50, 217, 11],
  },
  c11_mhg_windblade_wyvern_greatbow: {
    vs: 0.0082,
    build: buildWindbladeWyvernGreatbow,
    span: [43, 211, 11],
  },
  c11_mhg_woodsplitter_ironmane_mantle: {
    vs: 0.0078,
    build: buildWoodsplitterIronmaneMantle,
    span: [49, 88, 32],
  },
  c11_mhg_tundra_whitewolf_furcloak: {
    vs: 0.0084,
    build: buildTundraWhitewolfFurcloak,
    span: [51, 101, 32],
  },
  c11_mhg_whitefur_apehide_hunting_coat: {
    vs: 0.0080,
    build: buildWhitefurApehideHuntingCoat,
    span: [64, 89, 29],
  },
  c11_mhg_tigershark_volt_kiltskirt: {
    vs: 0.0078,
    build: buildTigersharkVoltKiltskirt,
    span: [45, 85, 35],
  },
  c11_mhg_saltcrust_seahunter_waistguard: {
    vs: 0.0070,
    build: buildSaltcrustSeahunterWaistguard,
    span: [39, 79, 28],
  },
  c11_mhg_sandray_wingmembrane_cape: {
    vs: 0.0084,
    build: buildSandrayWingmembraneCape,
    span: [55, 96, 32],
  },
  c11_mhg_sulfurox_bighorn_warcrown: {
    vs: 0.0066,
    build: buildSulfuroxBighornWarcrown,
    span: [57, 85, 27],
  },
  c11_mhg_mudgator_carapace_greatcloak: {
    vs: 0.0092,
    build: buildMudgatorCarapaceGreatcloak,
    span: [45, 88, 33],
  },
  c11_mhg_bonespike_salamander_jerkin: {
    vs: 0.0078,
    build: buildBonespikeSalamanderJerkin,
    span: [62, 88, 29],
  },
  c11_mhg_glowsilk_spiderweb_mantilla: {
    vs: 0.0090,
    build: buildGlowsilkSpiderwebMantilla,
    span: [43, 86, 28],
  },
  c11_mhg_ironfeather_eagle_plumecloak: {
    vs: 0.0084,
    build: buildIronfeatherEaglePlumecloak,
    span: [50, 99, 33],
  },
  c11_mhg_crimsonmane_lionking_battlecoat: {
    vs: 0.0084,
    build: buildCrimsonmaneLionkingBattlecoat,
    span: [65, 98, 33],
  },
});

export function upgradeMidTierArsenalPart2Entry(entry) {
  if (!entry) return entry;
  const cfg = PART2_MID_TIER_ARSENAL_V3_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
