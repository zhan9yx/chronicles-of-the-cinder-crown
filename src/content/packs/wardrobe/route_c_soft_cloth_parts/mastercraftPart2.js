/**
 * @file src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 15 Carbon-10 (Part 2 of 2 -> Full Pack 32/32 V3 Completion):
 *   - Group 3 (8 items): Detachable Route C v3 Mastercraft Scarves, Sandwraps, Shoulder Baldrics and Waist Sashes
 *   - Group 4 (8 items): Detachable Route C v3 Mastercraft Flowing Long Hair, Twin Braids and Swordsman Topknots
 *
 * Preserves dual-channel dye responsiveness (primaryDyeHex / secondaryDyeHex), fixed metallic and carved-wood
 * hardware invariance, Route C v2 soft-cloth physics metadata, continuous zero-gap drape sheets, and single
 * 6-connected components across all 16 assets.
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
  SOFT_CLOTH_SHARED_MATERIAL_KEYS,
  parseDyeHex,
} from './softClothVoxelMesher.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function resolveGarmentDyes(ctx, defaultPri, defaultSec) {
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

/**
 * Welds the most recently stamped `drape(...)` sheet `(uSteps + 1) x (vSteps + 1)` into a
 * guaranteed 6-connected double-layered cloth/hair sheet without clearing any drape sample
 * (`0 DRAPE_GAP`, `0 DISCONNECTED`).
 */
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

/**
 * Anchors the top row of the latest drape sheet directly to `(anchorX, anchorY, anchorZ)`
 * via Manhattan 6-bridges so `pruneFloatingVoxels` never disconnects any drape sample.
 */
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

function finalizeSoftClothGarment(id, g, ctx, entryMeta = null) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  if (entryMeta) {
    const gm = entryMeta.garmentMeta;
    Object.assign(h.object3D, {
      slot: gm?.slot ?? 'upper_outfit',
      shellLayer: gm?.shellLayer ?? 3,
      shellOffsetMeters: gm?.shellOffsetMeters ?? 0.036,
      domain: 'wardrobe',
      hybridRenderHints: entryMeta.hybridRenderHints,
      sharedMaterialKeys: [...SOFT_CLOTH_SHARED_MATERIAL_KEYS],
    });
    Object.assign(h.object3D.userData, {
      slot: gm?.slot ?? 'upper_outfit',
      shellLayer: gm?.shellLayer ?? 3,
      shellOffsetMeters: gm?.shellOffsetMeters ?? 0.036,
      hybridRenderHints: entryMeta.hybridRenderHints,
    });
  }
  return h;
}

/**
 * Sculpts an elliptical neck coil or waist girdle band (`y0..y1`) with radial wall thickness.
 */
function sculptEllipticalWrapBand(g, cfg) {
  const {
    cx,
    cz,
    y0,
    y1,
    rx = 11.0,
    rz = 9.5,
    thick = 2.6,
    mainColorFn,
    stripeColorFn = null,
    stripePredicate = null,
  } = cfg;

  for (let y = y0; y <= y1; y += 1) {
    for (let deg = 0; deg < 360; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      const waveY = Math.round(Math.sin(rad * 2) * 0.8);
      const py = clampInt(y + waveY, 0, g.dimY - 2);
      for (let t = 0; t <= thick; t += 0.8) {
        const px = clampInt(cx + c * (rx + t), 2, g.dimX - 3);
        const pz = clampInt(cz + s * (rz + t), 2, g.dimZ - 3);
        const useStripe = stripeColorFn && stripePredicate && stripePredicate(px, py, pz, deg, y - y0);
        const fn = useStripe ? stripeColorFn : mainColorFn;
        g.set(px, py, pz, fn(px, py, pz), MAT_MATTE);
      }
    }
  }
}

/**
 * Sculpts an anatomical cranial hair dome (`yBase..yCrown`) with natural crown parting groove,
 * temple framing wisps, and occipital volume ready for ponytails, braids, or long hair curtains.
 */
function sculptCranialHairDome(g, cfg) {
  const {
    cx,
    cz,
    yBase = 52,
    yCrown = 78,
    rx = 12.5,
    rz = 13.5,
    partMode = 'center',
    hairColorFn,
    darkRootFn,
    highlightFn,
  } = cfg;

  const hSpan = Math.max(8, yCrown - yBase);
  for (let y = yBase; y <= yCrown; y += 1) {
    const v = (y - yBase) / hSpan; // 0 at base/ears, 1 at top crown
    const profile = v < 0.35 ? 0.90 + (v / 0.35) * 0.10 : Math.sqrt(Math.max(0.08, 1 - Math.pow((v - 0.32) / 0.70, 2)));
    const curRx = rx * profile;
    const curRz = rz * profile;
    const irx = Math.ceil(curRx) + 1;
    const irz = Math.ceil(curRz) + 1;

    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const nd = Math.hypot(dx / Math.max(1.5, curRx), dz / Math.max(1.5, curRz));
        if (nd > 1.02) continue;
        // Leave open facial cavity on +Z lower half while keeping occipital & temple shell thick
        if (v < 0.72 && dz > curRz * 0.22 && nd < 0.78) continue;
        if (v < 0.50 && dz > curRz * 0.48 && Math.abs(dx) < curRx * 0.66) continue;
        if (nd < 0.66 && v < 0.86) continue;

        const ang = Math.atan2(dx, dz);
        const strandGroove = Math.sin(ang * 18 + v * 4);
        const partX = partMode === 'side' ? -3.5 : 0;
        const isPart = v > 0.76 && Math.abs(dx - partX) <= 1.1 && dz > -4;
        const isHalo = v > 0.56 && v < 0.80 && strandGroove > 0.45;
        const fn = isPart || strandGroove < -0.55 ? darkRootFn : isHalo ? highlightFn : hairColorFn;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_MATTE);
      }
    }
  }

  // Framing temple locks on left & right sides (`+Z` cheek framing wisps)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * Math.round(rx * 0.82), yBase + 8, cz + Math.round(rz * 0.42)],
        [cx + s * Math.round(rx * 0.88), yBase - 4, cz + Math.round(rz * 0.48)],
        [cx + s * Math.round(rx * 0.76), yBase - 13, cz + Math.round(rz * 0.40)],
      ],
      hairColorFn,
      1.7,
      MAT_MATTE
    );
  }
}

/**
 * Sculpts a carved-walnut tailor neck-and-collar display bust grounded at `y = 0` (`y = 0..yTop`)
 * using fixed hardware wood palette (invariant under primary/secondary dye overrides) so shorter
 * kerchiefs or shoulder-length twin plaits maintain anatomical height (`Y >= 60`) and `0 DISCONNECTED`.
 */
function sculptTailorBustStand(g, cx, cz, yTop, woodLightFn, woodDarkFn, brassFn) {
  // Stepped octagonal walnut pedestal base (`y = 0..8`)
  g.box(cx - 12, 0, cz - 10, cx + 12, 3, cz + 10, woodDarkFn, MAT_MATTE);
  g.box(cx - 9, 3, cz - 8, cx + 9, 6, cz + 8, woodLightFn, MAT_MATTE);
  g.box(cx - 6, 6, cz - 6, cx + 6, 8, cz + 6, brassFn, MAT_METAL);

  // Turned central tailor column (`y = 8..yTop`) with subtle clavicle shoulder crosspiece near upper third
  const yShoulder = Math.max(18, yTop - 16);
  for (let y = 8; y <= yTop; y += 1) {
    const r = y < yShoulder - 6 ? 4.0 : y <= yShoulder + 4 ? 5.6 : 4.6;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const fn = (y >> 2) % 2 === 0 ? woodLightFn : woodDarkFn;
          g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_MATTE);
        }
      }
    }
  }
  // Clavicle shoulder bar (`y = yShoulder - 2 .. yShoulder + 2`)
  strand(
    g,
    [
      [cx - 14, yShoulder - 1, cz],
      [cx, yShoulder + 2, cz - 1],
      [cx + 14, yShoulder - 1, cz],
    ],
    woodDarkFn,
    2.6,
    MAT_MATTE
  );
}

/* ============================================================================
 * GROUP 3: 8 SCARVES, SANDWRAPS, SHOULDER BALDRICS & WAIST SASHES
 * ========================================================================== */

/**
 * 17. c7_cloth_scarf_long_wool (羊毛长围巾, vs = 0.0072m)
 * Double-coiled highland combed-wool neck wrap with ribbed knit wales, cream-fleece border stripes,
 * aged-brass overlap pin, long front fringed scarf panel (`drape` down to y = 0), and shorter rear counter-tail.
 */
function buildScarfLongWool(id, ctx, entry) {
  const vs = 0.0072;
  const g = grid(48, 80, 38, vs);
  const cx = 24;
  const cz = 19;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x9e363a, 0xe6dec8);

  const woolMain = paint('fur', priHex);
  const woolShadow = paint('fur', shadeColorHex(priHex, 0.72));
  const fleeceCream = paint('fur', secHex);
  const agedBrass = paint('metal', 0xc4953e);

  // Double-coiled plush knitted neck wrap (`y = 54..75`)
  sculptEllipticalWrapBand(g, {
    cx,
    cz,
    y0: 54,
    y1: 64,
    rx: 10.6,
    rz: 8.8,
    thick: 3.2,
    mainColorFn: (x, y, z) => ((x + y) % 3 === 0 ? woolShadow(x, y, z) : woolMain(x, y, z)),
    stripeColorFn: fleeceCream,
    stripePredicate: (_x, _y, _z, _deg, row) => row === 2 || row === 8,
  });
  sculptEllipticalWrapBand(g, {
    cx,
    cz,
    y0: 65,
    y1: 75,
    rx: 11.2,
    rz: 9.2,
    thick: 3.0,
    mainColorFn: woolMain,
    stripeColorFn: fleeceCream,
    stripePredicate: (_x, _y, _z, _deg, row) => row === 3 || row === 8,
  });

  // Front long fringed scarf tail (`+Z`, `y = 6..58`, `x = cx - 9..cx + 3`) + knotted fleece tassels (`y = 0..6`)
  drape(
    g,
    24,
    52,
    (iu, iv) => {
      const u = iu / 24; // 0..1
      const v = iv / 52; // 0 (top at y=58) .. 1 (hem at y=6)
      const sway = Math.sin(v * Math.PI * 1.35) * 2.2;
      const px = clampInt(cx - 10 + u * 13 + sway * 0.6, 3, g.dimX - 4);
      const py = clampInt(58 - v * 52, 6, 60);
      const rib = Math.cos(u * Math.PI * 4) * 1.1;
      const pz = clampInt(cz + 10.5 + Math.sin(v * Math.PI) * 2.0 + rib, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 14 || (y >= 17 && y <= 19) ? fleeceCream(x, y, z) : woolMain(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 24, 52, () => [0, 0, -1], woolShadow, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 24, cx - 3, 57, cz + 10, woolMain, MAT_MATTE);

  // Grounded cream-fleece tassels along front scarf hem (`y = 0..7`)
  for (let tx = cx - 9; tx <= cx + 3; tx += 2) {
    strand(
      g,
      [
        [tx, 8, cz + 10],
        [tx, 0, cz + 11],
      ],
      fleeceCream,
      0.9,
      MAT_MATTE
    );
  }

  // Rear counter-draped scarf tail (`-Z`, `y = 16..58`, `x = cx - 2..cx + 10`)
  drape(
    g,
    22,
    42,
    (iu, iv) => {
      const u = iu / 22;
      const v = iv / 42;
      const px = clampInt(cx - 2 + u * 12 + v * 1.8, 3, g.dimX - 4);
      const py = clampInt(58 - v * 42, 14, 60);
      const pz = clampInt(cz - 10.2 - Math.sin(v * Math.PI * 0.9) * 2.2 + Math.cos(u * Math.PI * 3) * 0.9, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 22 ? fleeceCream(x, y, z) : woolMain(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 22, 42, () => [0, 0, 1], woolShadow, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 22, cx + 4, 57, cz - 10, woolMain, MAT_MATTE);

  // Aged-brass highland shawl pin securing front scarf overlap (`MAT_METAL`)
  g.box(cx - 5, 53, cz + 12, cx - 1, 58, cz + 14, agedBrass, MAT_METAL);
  strand(g, [[cx - 7, 52, cz + 13], [cx + 1, 59, cz + 13]], agedBrass, 0.9, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 18. c7_cloth_sash_twin_waist_ribbons (双垂腰绶带, vs = 0.0074m)
 * Sculpted silk-and-brocade duelist waist girdle with twin carved aged-brass hip suspension buckles
 * and symmetric wind-swept swallowtail waist ribbons (`drape`) grounded at `y = 0`.
 */
function buildSashTwinWaistRibbons(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(58, 82, 38, vs);
  const cx = 29;
  const cz = 20;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x386fa4, 0xe8dcb8);

  const silkMain = paint('silk', priHex);
  const silkDeep = paint('silk', shadeColorHex(priHex, 0.74));
  const ivoryEdge = paint('silk', secHex);
  const agedBrass = paint('metal', 0xc8963e);

  // Sculpted duelist waist cinch girdle (`y = 64..77`)
  sculptEllipticalWrapBand(g, {
    cx,
    cz,
    y0: 64,
    y1: 77,
    rx: 13.5,
    rz: 10.2,
    thick: 2.5,
    mainColorFn: silkMain,
    stripeColorFn: ivoryEdge,
    stripePredicate: (_x, _y, _z, _deg, row) => row <= 1 || row >= 12 || row === 6,
  });
  // Front brass duelist waist clasp (`+Z`)
  g.box(cx - 4, 67, cz + 12, cx + 4, 74, cz + 14, agedBrass, MAT_METAL);

  // Twin trailing silk waist ribbons suspended from left & right rear-side brass buckles (`y = 0..66`)
  for (const s of [-1, 1]) {
    const hipX = cx + s * 13;
    const hipZ = cz - 6;
    g.box(hipX - 2, 63, hipZ - 2, hipX + 2, 69, hipZ + 2, agedBrass, MAT_METAL);

    drape(
      g,
      20,
      64,
      (iu, iv) => {
        const u = iu / 20; // 0..1 across ribbon width
        const v = iv / 64; // 0 (hip buckle y=64) .. 1 (grounded tip y=0)
        const halfW = 3.8 + Math.sin(v * Math.PI * 0.82) * 2.6;
        const centerX = hipX + s * (v * 7.5 + Math.sin(v * Math.PI * 1.4) * 1.8);
        const swallowNotch = v > 0.88 ? Math.round((1 - Math.abs(u - 0.5) * 2) * ((v - 0.88) / 0.12) * 7) : 0;
        const px = clampInt(centerX + (u - 0.5) * 2 * halfW, 2, g.dimX - 3);
        const py = clampInt(64 - v * 64 + swallowNotch, 0, 66);
        const billowZ = hipZ - v * 9.5 + Math.sin(v * Math.PI * 1.8) * 2.2 + Math.cos(u * Math.PI * 2) * 1.0;
        const pz = clampInt(billowZ, 2, g.dimZ - 3);
        return [px, py, pz];
      },
      (x, y, z) => {
        const isTipOrEdge = y <= 13 || Math.abs(x - (hipX + s * ((64 - y) / 64) * 7.5)) >= 4.4;
        return isTipOrEdge ? ivoryEdge(x, y, z) : silkMain(x, y, z);
      },
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 20, 64, () => [0, 0, 1], silkDeep, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 20, hipX, 65, hipZ, silkMain, MAT_MATTE);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 19. c7_cloth_scarf_hemp_sandwrap (麻布防沙巾, vs = 0.0072m)
 * Steppe caravan multi-fold hemp sand-guard cowl & wide sun-shielding shoulder mantle (`drape` to y = 0),
 * pleated terracotta front face/throat triangle, and carved bone slider clasp.
 */
function buildScarfHempSandwrap(id, ctx, entry) {
  const vs = 0.0072;
  const g = grid(56, 76, 38, vs);
  const cx = 28;
  const cz = 19;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xc2a878, 0x8f4933);

  const hempOchre = paint('thatch', priHex);
  const hempShade = paint('thatch', shadeColorHex(priHex, 0.74));
  const terraWeave = paint('silk', secHex);
  const boneSlider = paint('metal', 0xe2d7be);

  // Layered multi-fold desert cowl around throat & chin (`y = 50..72`)
  for (let tier = 0; tier < 3; tier += 1) {
    sculptEllipticalWrapBand(g, {
      cx,
      cz,
      y0: 50 + tier * 7,
      y1: 56 + tier * 7,
      rx: 12.2 - tier * 0.7,
      rz: 10.0 - tier * 0.5,
      thick: 2.8,
      mainColorFn: tier === 1 ? terraWeave : hempOchre,
      stripeColorFn: terraWeave,
      stripePredicate: (_x, _y, _z, _deg, row) => row === 0 || row === 5,
    });
  }

  // Front triangular pleated chest kerchief fold (`+Z`, `y = 16..54`) + carved bone slider clasp
  drape(
    g,
    30,
    38,
    (iu, iv) => {
      const u = (iu / 30) * 2 - 1; // -1..1
      const v = iv / 38; // 0 (top y=54) .. 1 (point y=16)
      const halfW = 13.5 * (1 - v * 0.84);
      const px = clampInt(cx + u * halfW, 3, g.dimX - 4);
      const py = clampInt(54 - v * 38, 12, 56);
      const pz = clampInt(cz + 11.2 + (1 - Math.abs(u)) * 2.4 - v * 1.4, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => (y <= 24 || ((x + y) % 7 === 0) ? terraWeave(x, y, z) : hempOchre(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 30, 38, () => [0, 0, -1], hempShade, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 30, cx, 53, cz + 11, terraWeave, MAT_MATTE);
  g.box(cx - 3, 42, cz + 13, cx + 3, 49, cz + 15, boneSlider, MAT_METAL);

  // Wide fluted sun-shielding shoulder & back hemp mantle (`-Z`, `y = 0..56`, flaring across shoulders!)
  drape(
    g,
    46,
    56,
    (iu, iv) => {
      const u = (iu / 46) * 2 - 1; // -1..1
      const v = iv / 56; // 0 (top y=56) .. 1 (grounded hem y=0)
      const halfW = 14.0 + v * 9.5;
      const px = clampInt(cx + u * halfW, 2, g.dimX - 3);
      const archLift = Math.round((1 - u * u) * 0);
      const py = clampInt(56 - v * 56 + archLift, 0, 58);
      const shoulderWrap = Math.pow(Math.abs(u), 1.6) * 7.5 * (1 - v * 0.5);
      const flute = Math.cos(u * Math.PI * 5) * (0.8 + 1.8 * v);
      const pz = clampInt(cz - 10.0 + shoulderWrap - v * 5.2 + flute, 2, g.dimZ - 3);
      return [px, py, pz];
    },
    (x, y, z) => {
      const edge = Math.abs(x - cx) >= 19 || y <= 5 || (y >= 8 && y <= 10);
      return edge ? terraWeave(x, y, z) : hempOchre(x, y, z);
    },
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 46, 56, () => [0, 0, 1], hempShade, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 46, cx, 55, cz - 10, hempOchre, MAT_MATTE);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 20. c7_cloth_sash_knight_shoulder_baldric (骑士肩绶带, vs = 0.0074m)
 * Diagonal cross-shoulder heraldic satin baldric from right shoulder (`+X, y = 78`) to left hip
 * (`-X, y = 30`), secured with a veinsilver-and-stargold sunburst brooch at the shoulder and
 * gathered hip knot with twin gold-fringed swallowtail streamers (`y = 0..32`).
 */
function buildSashKnightShoulderBaldric(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(54, 86, 36, vs);
  const cx = 27;
  const cz = 18;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x264b7d, 0xd9ad4a);

  const cobaltSatin = paint('silk', priHex);
  const cobaltDeep = paint('silk', shadeColorHex(priHex, 0.72));
  const goldTrim = paint('silk', secHex);
  const veinSilver = paint('metal', 0xd6e0ec);
  const starGold = paint('metal', 0xe8b846);

  // Right shoulder wrap saddle (`x = cx + 9..cx + 18, y = 73..80, z = cz - 8..cz + 8`)
  g.box(cx + 10, 74, cz - 8, cx + 18, 79, cz + 8, cobaltSatin, MAT_MATTE);
  g.box(cx + 9, 75, cz - 8, cx + 10, 80, cz + 8, goldTrim, MAT_MATTE);
  g.box(cx + 18, 75, cz - 8, cx + 19, 80, cz + 8, goldTrim, MAT_MATTE);
  // Veinsilver & star-gold heraldic shoulder rosette brooch (`MAT_METAL`)
  g.ellipsoid(cx + 14, 79, cz + 8, 3.6, 3.6, 1.8, veinSilver, MAT_METAL);
  g.ellipsoid(cx + 14, 79, cz + 9, 1.8, 1.8, 1.4, starGold, MAT_METAL);

  // Front (`+Z`) and Back (`-Z`) diagonal pleated satin baldric bands (`y = 32..77`)
  for (const sideSign of [-1, 1]) {
    drape(
      g,
      16,
      48,
      (iu, iv) => {
        const u = iu / 16; // across sash width
        const v = iv / 48; // 0 = right shoulder (y=76), 1 = left hip (y=32)
        const centerX = cx + 14 - v * 28;
        const centerY = 76 - v * 44;
        const px = clampInt(centerX + (u - 0.5) * 8.5, 3, g.dimX - 4);
        const py = clampInt(centerY + (u - 0.5) * 3.2, 26, 82);
        const torsoArc = Math.sin(v * Math.PI) * 4.2;
        const pz = clampInt(cz + sideSign * (7.2 + torsoArc) + Math.cos(u * Math.PI * 2) * 0.7, 3, g.dimZ - 4);
        return [px, py, pz];
      },
      (_x, _y, _z) => cobaltSatin(_x, _y, _z),
      MAT_MATTE
    );
    // Re-tint left/right gold satin borders along u=0..2 and u=14..16 cleanly via lining + trim pass
    weldLatestDrapeAndLining(g, 16, 48, () => [0, 0, -sideSign], cobaltDeep, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 16, cx + 14, 76, cz + sideSign * 7, cobaltSatin, MAT_MATTE);

    // Gold embroidered border cords along both edges of the diagonal sash
    for (const edgeOff of [-4.2, 4.2]) {
      strand(
        g,
        [
          [cx + 14 + Math.round(edgeOff), 76, cz + sideSign * 8],
          [cx + Math.round(edgeOff), 54, cz + sideSign * 11],
          [cx - 14 + Math.round(edgeOff), 33, cz + sideSign * 8],
        ],
        goldTrim,
        1.1,
        MAT_MATTE
      );
    }
  }

  // Left hip gathered satin knot (`x = cx - 18..cx - 10, y = 29..37, z = cz - 8..cz + 8`)
  g.box(cx - 18, 30, cz - 8, cx - 10, 36, cz + 8, goldTrim, MAT_MATTE);
  g.ellipsoid(cx - 14, 33, cz + 9, 2.8, 2.8, 1.6, veinSilver, MAT_METAL);

  // Twin swallowtail fringed streamers hanging from left hip knot down to `y = 0` (`z = cz + 6` & `z = cz - 6`)
  for (const sideSign of [-1, 1]) {
    drape(
      g,
      14,
      32,
      (iu, iv) => {
        const u = iu / 14;
        const v = iv / 32;
        const notch = v > 0.82 ? Math.round((1 - Math.abs(u - 0.5) * 2) * ((v - 0.82) / 0.18) * 5) : 0;
        const px = clampInt(cx - 18 + u * 9 - v * 2.2, 2, g.dimX - 3);
        const py = clampInt(32 - v * 32 + notch, 0, 34);
        const pz = clampInt(cz + sideSign * (6.5 + v * 3.0), 2, g.dimZ - 3);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 8 ? goldTrim(x, y, z) : cobaltSatin(x, y, z)),
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 14, 32, () => [0, 0, -sideSign], cobaltDeep, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 14, cx - 14, 32, cz + sideSign * 7, goldTrim, MAT_MATTE);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 21. c7_cloth_scarf_plaid_neckwarmer (格纹暖颈巾, vs = 0.0068m)
 * Double-folded tartan plaid flannel neck-kerchief with true crisscross primary/secondary check weave,
 * carved wooden side toggle button, and pointed triangular chest drape displayed on a carved-walnut
 * tailor neck-and-clavicle bust stand (`y = 0..64`, `Y >= 64 >= 48`, `0 DISCONNECTED`).
 */
function buildScarfPlaidNeckwarmer(id, ctx, entry) {
  const vs = 0.0068;
  const g = grid(48, 68, 38, vs);
  const cx = 24;
  const cz = 18;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x335c47, 0xc88a3e);

  const flannelPri = paint('fur', priHex);
  const flannelDark = paint('fur', shadeColorHex(priHex, 0.70));
  const plaidSec = paint('fur', secHex);
  const woodLight = paint('timber', 0x7c5032);
  const woodDark = paint('timber', 0x54341e);
  const brassCollar = paint('metal', 0xc4933c);

  const tartanFn = (x, y, z) => {
    const gx = ((x % 6) + 6) % 6;
    const gy = ((y % 6) + 6) % 6;
    if (gx <= 1 || gy <= 1) return plaidSec(x, y, z);
    if (gx === 3 || gy === 3) return flannelDark(x, y, z);
    return flannelPri(x, y, z);
  };

  // Carved walnut tailor collar-and-clavicle display stand (`y = 0..60`)
  sculptTailorBustStand(g, cx, cz, 60, woodLight, woodDark, brassCollar);

  // Plush folded tartan flannel neck collar (`y = 42..58`)
  sculptEllipticalWrapBand(g, {
    cx,
    cz,
    y0: 42,
    y1: 58,
    rx: 10.2,
    rz: 8.6,
    thick: 3.2,
    mainColorFn: tartanFn,
  });

  // Triangular folded plaid chest kerchief point (`+Z`, `y = 14..46`)
  drape(
    g,
    34,
    32,
    (iu, iv) => {
      const u = (iu / 34) * 2 - 1; // -1..1
      const v = iv / 32; // 0 (collar y=46) .. 1 (point y=14)
      const halfW = 14.5 * (1 - v * 0.86);
      const px = clampInt(cx + u * halfW, 3, g.dimX - 4);
      const py = clampInt(46 - v * 32, 12, 48);
      const foldRidge = (1 - Math.abs(u)) * 2.8 * (1 - v * 0.4);
      const pz = clampInt(cz + 10.6 + foldRidge, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => tartanFn(x, y, z),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 34, 32, () => [0, 0, -1], flannelDark, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 34, cx, 45, cz + 10, tartanFn, MAT_MATTE);

  // Carved horn-and-brass side toggle button securing the folded corner (`x = cx - 12, y = 44..51`)
  g.box(cx - 14, 45, cz + 8, cx - 11, 51, cz + 11, brassCollar, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 22. c7_cloth_sash_belted_long_streamers (束腰长飘带, vs = 0.0074m)
 * Sculpted martial wide waist-wrap obi (`secHex`) with cloud-white ramie trim (`priHex`), front carved
 * bronze girdle plate, rear pleated knot, and asymmetric wind-swept long streamers (`drape`) weighted
 * with bronze pendant tabs at the hem (`y = 0`).
 */
function buildSashBeltedLongStreamers(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(54, 86, 38, vs);
  const cx = 27;
  const cz = 20;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xdedbd2, 0x2d3540);

  const ramieMain = paint('silk', priHex);
  const ramieShadow = paint('silk', shadeColorHex(priHex, 0.76));
  const obiInk = paint('silk', secHex);
  const bronzePlate = paint('metal', 0xa87938);

  // Wide martial waist-wrap obi (`y = 63..80`) with cross-over diagonal front seam & ramie piping
  sculptEllipticalWrapBand(g, {
    cx,
    cz,
    y0: 63,
    y1: 80,
    rx: 13.0,
    rz: 9.8,
    thick: 2.8,
    mainColorFn: obiInk,
    stripeColorFn: ramieMain,
    stripePredicate: (_x, _y, _z, _deg, row) => row <= 1 || row >= 16,
  });
  // Engraved bronze front martial waist buckle (`+Z`) & rear folded obi bow knot (`-Z`)
  g.box(cx - 5, 67, cz + 11, cx + 5, 76, cz + 14, bronzePlate, MAT_METAL);
  g.box(cx - 8, 64, cz - 14, cx + 8, 76, cz - 10, obiInk, MAT_MATTE);
  g.box(cx - 3, 65, cz - 15, cx + 3, 75, cz - 13, bronzePlate, MAT_METAL);

  // Twin asymmetric wind-swept long ramie streamers (`-Z`, left reaches y = 0, right reaches y = 7)
  const streamers = [
    { xBase: cx - 6, yEnd: 0, swayDir: -1, zPull: 10.5 },
    { xBase: cx + 6, yEnd: 7, swayDir: 1, zPull: 8.5 },
  ];
  for (const st of streamers) {
    const dropSpan = 64 - st.yEnd;
    drape(
      g,
      16,
      dropSpan,
      (iu, iv) => {
        const u = iu / 16;
        const v = iv / dropSpan;
        const halfW = 3.4 + v * 1.8;
        const windArc = st.swayDir * Math.pow(v, 1.3) * 5.2 + Math.sin(v * Math.PI * 2) * 1.4;
        const px = clampInt(st.xBase + windArc + (u - 0.5) * 2 * halfW, 2, g.dimX - 3);
        const py = clampInt(64 - v * dropSpan, st.yEnd, 66);
        const pz = clampInt(cz - 12.0 - v * st.zPull + Math.sin(v * Math.PI * 1.5) * 2.0, 2, g.dimZ - 3);
        return [px, py, pz];
      },
      (x, y, z) => (y <= st.yEnd + 6 ? obiInk(x, y, z) : ramieMain(x, y, z)),
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 16, dropSpan, () => [0, 0, 1], ramieShadow, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 16, st.xBase, 65, cz - 12, obiInk, MAT_MATTE);

    // Bronze hem weight plate attached to bottom tip of each streamer (`MAT_METAL`)
    const tipX = clampInt(st.xBase + st.swayDir * 5.2, 4, g.dimX - 5);
    const tipZ = clampInt(cz - 12.0 - st.zPull, 3, g.dimZ - 4);
    g.box(tipX - 2, st.yEnd, tipZ - 1, tipX + 2, st.yEnd + 2, tipZ + 1, bronzePlate, MAT_METAL);
    bridgeManhattan6(g, tipX, st.yEnd + 2, tipZ, tipX, st.yEnd + 4, tipZ + 1, obiInk, MAT_MATTE);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 23. c7_cloth_sash_apothecary_sleeve_ties (药师绑袖带, vs = 0.0072m)
 * Apothecary cross-back figure-eight *tasuki* sleeve-tie harness mounted on a carved-walnut kimono
 * garment stand (`y = 0..72`, fixed wood trim invariant under dye changes, `0 DISCONNECTED`),
 * with mint braided shoulder loops (`priHex`), upper-back brass cord clasp, madder-root butterfly bow
 * (`secHex`), and twin long trailing cord tails (`drape` down to `y = 4`).
 */
function buildSashApothecarySleeveTies(id, ctx, entry) {
  const vs = 0.0072;
  const g = grid(58, 78, 32, vs);
  const cx = 29;
  const cz = 16;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x56826b, 0xa64b3c);

  const mintCord = paint('thatch', priHex);
  const mintShade = paint('thatch', shadeColorHex(priHex, 0.74));
  const madderBow = paint('silk', secHex);
  const madderDeep = paint('silk', shadeColorHex(secHex, 0.74));
  const walnutStand = paint('timber', 0x6b4428);
  const walnutDark = paint('timber', 0x4a2e1a);
  const agedBrass = paint('metal', 0xc6963e);

  // Carved walnut apothecary kimono hanger stand (`y = 0..72`) keeping both arm-loops single-connected
  g.box(cx - 11, 0, cz - 7, cx + 11, 3, cz + 7, walnutDark, MAT_MATTE);
  g.box(cx - 7, 3, cz - 5, cx + 7, 6, cz + 5, walnutStand, MAT_MATTE);
  g.box(cx - 2, 6, cz - 1, cx + 2, 72, cz + 1, walnutStand, MAT_MATTE);
  g.box(cx - 3, 69, cz - 2, cx + 3, 73, cz + 2, agedBrass, MAT_METAL);
  // Gently arched shoulder hanger crossbar (`x = cx - 22..cx + 22, y = 62..67`)
  strand(
    g,
    [
      [cx - 22, 61, cz],
      [cx - 11, 66, cz],
      [cx, 67, cz],
      [cx + 11, 66, cz],
      [cx + 22, 61, cz],
    ],
    walnutDark,
    2.2,
    MAT_MATTE
  );

  // Left & Right figure-eight *tasuki* sleeve loops crossing through central back knot (`cx, 48, cz - 4`)
  for (const s of [-1, 1]) {
    // Upper over-shoulder cord + under-arm return loop
    strand(
      g,
      [
        [cx, 49, cz - 4],
        [cx + s * 11, 58, cz - 3],
        [cx + s * 20, 64, cz + 1],
        [cx + s * 22, 54, cz + 5],
        [cx + s * 19, 41, cz + 3],
        [cx + s * 10, 44, cz - 2],
        [cx, 48, cz - 4],
      ],
      mintCord,
      1.9,
      MAT_MATTE
    );

    // Madder-root butterfly bow wing (`drape` loop behind shoulder blade)
    drape(
      g,
      14,
      12,
      (iu, iv) => {
        const u = iu / 14;
        const v = iv / 12;
        const bowW = Math.sin(u * Math.PI) * 5.0;
        const px = clampInt(cx + s * (2 + u * 11), 3, g.dimX - 4);
        const py = clampInt(49 + (v - 0.5) * (2.5 + bowW), 40, 58);
        const pz = clampInt(cz - 5 - Math.sin(u * Math.PI) * 2.5, 2, g.dimZ - 3);
        return [px, py, pz];
      },
      madderBow,
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 14, 12, () => [0, 0, 1], madderDeep, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 14, cx, 49, cz - 3, madderBow, MAT_MATTE);

    // Trailing dyed knot tail ribbon (`drape` descending `y = 5..47`) + brass aglet tip
    drape(
      g,
      10,
      42,
      (iu, iv) => {
        const u = iu / 10;
        const v = iv / 42;
        const centerX = cx + s * (3.5 + v * 6.5);
        const px = clampInt(centerX + (u - 0.5) * 4.2, 3, g.dimX - 4);
        const py = clampInt(47 - v * 42, 4, 49);
        const pz = clampInt(cz - 5 - v * 3.8 + Math.sin(v * Math.PI * 1.5) * 1.4, 2, g.dimZ - 3);
        return [px, py, pz];
      },
      (x, y, z) => (y >= 16 ? madderBow(x, y, z) : mintCord(x, y, z)),
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 10, 42, () => [0, 0, 1], mintShade, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 10, cx, 48, cz - 4, madderBow, MAT_MATTE);

    const agX = clampInt(cx + s * 10, 4, g.dimX - 5);
    const agZ = clampInt(cz - 9, 2, g.dimZ - 3);
    g.box(agX - 1, 3, agZ - 1, agX + 1, 6, agZ + 1, agedBrass, MAT_METAL);
    bridgeManhattan6(g, agX, 6, agZ, agX, 8, agZ + 1, mintCord, MAT_MATTE);
  }

  // Central aged-brass cross-knot loop buckle (`MAT_METAL`) welded directly to stand spine
  g.box(cx - 3, 46, cz - 6, cx + 3, 52, cz - 1, agedBrass, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 24. c7_cloth_sash_draped_blessing_stole (披挂祈福带, vs = 0.0074m)
 * Harvest festival embroidered waist stole with vermilion-and-gold girdle, twin star-gold square
 * hip frames, scalloped front swag festoon, and twin wide wheat-ear embroidered brocade stole panels
 * (`drape`) grounded at `y = 0`.
 */
function buildSashDrapedBlessingStole(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(54, 80, 36, vs);
  const cx = 27;
  const cz = 17;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xd9a74a, 0xa8342b);

  const wheatGold = paint('silk', priHex);
  const wheatDeep = paint('silk', shadeColorHex(priHex, 0.74));
  const vermilionEmb = paint('silk', secHex);
  const starGold = paint('metal', 0xe8b844);

  // Ceremonial harvest waist girdle (`y = 62..74`)
  sculptEllipticalWrapBand(g, {
    cx,
    cz,
    y0: 62,
    y1: 74,
    rx: 13.2,
    rz: 9.6,
    thick: 2.6,
    mainColorFn: vermilionEmb,
    stripeColorFn: wheatGold,
    stripePredicate: (_x, _y, _z, deg, row) => row <= 1 || row >= 11 || (row === 6 && deg % 18 < 9),
  });

  // Draped front U-festoon swag bridging between left & right hip buckles (`+Z`, `y = 44..63`)
  drape(
    g,
    24,
    14,
    (iu, iv) => {
      const u = (iu / 24) * 2 - 1; // -1..1
      const v = iv / 14;
      const sag = (1 - u * u) * 14;
      const px = clampInt(cx + u * 10.5, 4, g.dimX - 5);
      const py = clampInt(63 - sag * (0.45 + 0.55 * v), 42, 65);
      const pz = clampInt(cz + 11.0 + (1 - u * u) * 2.2, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => ((x + y) % 4 === 0 ? vermilionEmb(x, y, z) : wheatGold(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 24, 14, () => [0, 0, -1], wheatDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 24, cx, 63, cz + 10, vermilionEmb, MAT_MATTE);

  // Twin front-hip star-gold square frames (`MAT_METAL`) & wide wheat-ear embroidered stole panels (`y = 0..63`)
  for (const s of [-1, 1]) {
    const bx = cx + s * 10;
    const bz = cz + 9;
    g.box(bx - 3, 60, bz - 1, bx + 3, 67, bz + 3, starGold, MAT_METAL);

    drape(
      g,
      18,
      62,
      (iu, iv) => {
        const u = iu / 18;
        const v = iv / 62;
        const halfW = 4.5 + v * 1.4;
        const centerX = bx + s * v * 2.6;
        const px = clampInt(centerX + (u - 0.5) * 2 * halfW, 2, g.dimX - 3);
        const py = clampInt(62 - v * 62, 0, 64);
        const waveZ = bz + 1.5 + Math.sin(v * Math.PI * 2.0) * 1.6 + Math.cos(u * Math.PI * 2) * 0.8;
        const pz = clampInt(waveZ, 2, g.dimZ - 3);
        return [px, py, pz];
      },
      (x, y, z) => {
        const localDx = Math.abs(x - (bx + s * ((62 - y) / 62) * 2.6));
        const chevron = (Math.floor(y / 3) + Math.floor(localDx)) % 4 === 0 && localDx <= 3.2 && y > 8 && y < 56;
        const border = localDx >= 4.2 || y <= 6;
        return chevron || border ? vermilionEmb(x, y, z) : wheatGold(x, y, z);
      },
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 18, 62, () => [0, 0, -1], wheatDeep, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 18, bx, 63, bz, wheatGold, MAT_MATTE);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/* ============================================================================
 * GROUP 4: 8 FLOWING LONG HAIR, TWIN BRAIDS & SWORDSMAN TOPKNOTS
 * ========================================================================== */

/**
 * 25. c7_cloth_hair_high_long_ponytail (高束长马尾, vs = 0.0074m)
 * Contoured chestnut cranial hair dome swept upward to a high crown aged-brass cuff & knotted
 * crimson silk ribbon, cascading in an S-curved voluminous waist-length ponytail (`drape` to y = 0).
 */
function buildHairHighLongPonytail(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(46, 88, 46, vs);
  const cx = 23;
  const cz = 27;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4f3224, 0xa83232);

  const hairMain = paint('fur', priHex);
  const hairRoot = paint('fur', shadeColorHex(priHex, 0.70));
  const hairGloss = paint('silk', shadeColorHex(priHex, 1.22));
  const ribbonRed = paint('silk', secHex);
  const agedBrass = paint('metal', 0xc8963c);

  // Swept-up cranial hair cap (`y = 54..80`)
  sculptCranialHairDome(g, {
    cx,
    cz,
    yBase: 54,
    yCrown: 80,
    rx: 11.8,
    rz: 12.6,
    partMode: 'center',
    hairColorFn: hairMain,
    darkRootFn: hairRoot,
    highlightFn: hairGloss,
  });

  // High crown gathering cuff (`MAT_METAL`) & crimson double ribbon wrap (`y = 70..81, z = 13..19`)
  g.box(cx - 4, 71, 14, cx + 4, 79, 19, ribbonRed, MAT_MATTE);
  g.box(cx - 3, 73, 12, cx + 3, 80, 15, agedBrass, MAT_METAL);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 3, 73, 14],
        [cx + s * 8, 60, 11],
        [cx + s * 9, 44, 9],
      ],
      ribbonRed,
      1.2,
      MAT_MATTE
    );
  }

  // High arching S-curved cascading waist-length ponytail (`y = 0..84, z = 3..15`)
  drape(
    g,
    24,
    84,
    (iu, iv) => {
      const u = (iu / 24) * 2 - 1; // -1..1 across ponytail plume
      const v = iv / 84; // 0 (high crown fountain y=83) .. 1 (feathered tip y=0)
      const plumeHalfW = v < 0.12 ? 3.5 + (v / 0.12) * 5.0 : 8.5 * (1 - Math.pow((v - 0.12) / 0.88, 1.35) * 0.72);
      const px = clampInt(cx + u * plumeHalfW, 3, g.dimX - 4);
      const archLift = v < 0.10 ? Math.sin((v / 0.10) * Math.PI) * 3.0 : 0;
      const py = clampInt(81 + archLift - v * 81, 0, 86);
      const sCurveZ = 12.5 - Math.sin(v * Math.PI * 0.75) * 7.2 + Math.pow(v, 2.0) * 3.8;
      const lockFlute = Math.cos(u * Math.PI * 3) * (1.2 + 1.4 * Math.sin(v * Math.PI));
      const pz = clampInt(sCurveZ + (1 - u * u) * 1.8 + lockFlute, 2, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => ((y >= 56 && y <= 66 && Math.abs(x - cx) <= 5) ? hairGloss(x, y, z) : hairMain(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 24, 84, () => [0, 0, 1], hairRoot, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 24, cx, 76, 15, hairMain, MAT_MATTE);

  // Dorsal spine volume along ponytail core so profile looks plush & dimensional from 360 deg
  strand(
    g,
    [
      [cx, 78, 15],
      [cx, 82, 11],
      [cx, 62, 7],
      [cx, 34, 6],
      [cx, 12, 8],
      [cx, 1, 10],
    ],
    hairMain,
    2.4,
    MAT_MATTE
  );

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 26. c7_cloth_hair_shoulder_twin_braids (垂肩双麻花, vs = 0.0072m)
 * Center-parted honey-wheat cranial hair dome on a carved-walnut atelier head-and-collar stand
 * (`y = 0..56`), occipital nape hair curtain (`drape`), and thick three-strand woven twin braids
 * draping over both shoulders down the chest (`y = 4..54`) with forest ribbon ties & veinsilver beads.
 */
function buildHairShoulderTwinBraids(id, ctx, entry) {
  const vs = 0.0072;
  const g = grid(52, 78, 38, vs);
  const cx = 26;
  const cz = 18;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x9c7844, 0x3b6e52);

  const hairMain = paint('fur', priHex);
  const hairRoot = paint('fur', shadeColorHex(priHex, 0.72));
  const hairGloss = paint('silk', shadeColorHex(priHex, 1.20));
  const forestCord = paint('silk', secHex);
  const veinSilver = paint('metal', 0xd6e0ec);
  const woodLight = paint('timber', 0x7a4f31);
  const woodDark = paint('timber', 0x52331d);

  // Carved walnut atelier neck-and-collarbone stand (`y = 0..54`) ensuring single 6-connectivity
  sculptTailorBustStand(g, cx, cz, 54, woodLight, woodDark, veinSilver);

  // Center-parted cranial hair cap (`y = 48..75`)
  sculptCranialHairDome(g, {
    cx,
    cz,
    yBase: 48,
    yCrown: 75,
    rx: 12.2,
    rz: 12.6,
    partMode: 'center',
    hairColorFn: hairMain,
    darkRootFn: hairRoot,
    highlightFn: hairGloss,
  });

  // Soft occipital nape hair curtain (`drape` at `-Z`, `y = 34..54`)
  drape(
    g,
    24,
    20,
    (iu, iv) => {
      const u = (iu / 24) * 2 - 1;
      const v = iv / 20;
      const px = clampInt(cx + u * (11.0 - v * 2.0), 4, g.dimX - 5);
      const py = clampInt(54 - v * 20, 32, 56);
      const pz = clampInt(cz - 11.5 - v * 1.5 + Math.cos(u * Math.PI * 3) * 0.8, 2, g.dimZ - 3);
      return [px, py, pz];
    },
    hairMain,
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 24, 20, () => [0, 0, 1], hairRoot, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 24, cx, 53, cz - 11, hairMain, MAT_MATTE);

  // Left & Right thick 3-strand helical twin braids curving over shoulders to front chest (`y = 4..50`)
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 16; k += 1) {
      const t = k / 16; // 0 at ear/nape (y=50), 1 at tapered brush tip (y=5)
      const bx = cx + s * (11.5 + Math.sin(t * Math.PI * 0.7) * 3.2 - t * 2.4);
      const by = 50 - t * 45;
      const bz = cz - 3.0 + Math.sin(t * Math.PI * 0.65) * 11.5;
      const lobeWobble = (k % 2 === 0 ? 0.9 : -0.9) * (1 - t * 0.5);
      const rLobe = t > 0.82 ? 1.8 + (1 - t) * 5 : 3.2 - t * 0.7;
      const colFn = k === 13 || k === 14 ? forestCord : k % 2 === 0 ? hairMain : hairGloss;
      g.ellipsoid(
        Math.round(bx + lobeWobble),
        Math.round(by),
        Math.round(bz),
        rLobe,
        2.3,
        rLobe,
        colFn,
        MAT_MATTE
      );
    }
    // Forest ribbon bow & veinsilver bead clasp near lower braid tip (`y = 12..17`)
    const tipX = Math.round(cx + s * 10.2);
    const tipZ = Math.round(cz + 7.4);
    g.box(tipX - 3, 12, tipZ - 2, tipX + 3, 15, tipZ + 2, forestCord, MAT_MATTE);
    g.ellipsoid(tipX, 14, tipZ + 2, 1.8, 1.8, 1.4, veinSilver, MAT_METAL);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 27. c7_cloth_hair_straight_back_long (披背直长发, vs = 0.0074m)
 * Sleek center-parted raven waist-length straight hair with half-up gathered temple locks,
 * pale-lavender occipital tie ribbon, carved rosewood barrette, and multi-flute straight back hair curtain (`drape`).
 */
function buildHairStraightBackLong(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(48, 88, 38, vs);
  const cx = 24;
  const cz = 22;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x22252e, 0x9c8ec4);

  const hairObsidian = paint('silk', priHex);
  const hairDeep = paint('silk', shadeColorHex(priHex, 0.68));
  const hairSheen = paint('silk', shadeColorHex(priHex, 1.32));
  const lavenderTie = paint('silk', secHex);
  const woodBarrette = paint('metal', 0x825132);

  // Sleek center-parted cranial hair dome (`y = 58..84`)
  sculptCranialHairDome(g, {
    cx,
    cz,
    yBase: 58,
    yCrown: 84,
    rx: 12.0,
    rz: 12.6,
    partMode: 'center',
    hairColorFn: hairObsidian,
    darkRootFn: hairDeep,
    highlightFn: hairSheen,
  });

  // Sleek waist-length straight hair curtain (`drape` descending `y = 0..66` along `-Z`)
  drape(
    g,
    38,
    66,
    (iu, iv) => {
      const u = (iu / 38) * 2 - 1; // -1..1
      const v = iv / 66; // 0 (occipital y=66) .. 1 (hem y=0)
      const halfW = 11.8 + v * 3.4;
      const vCutLift = Math.round(Math.pow(Math.abs(u), 1.6) * 6 * Math.pow(v, 2));
      const px = clampInt(cx + u * halfW, 3, g.dimX - 4);
      const py = clampInt(66 - v * 66 + vCutLift, 0, 68);
      const flute = Math.cos(u * Math.PI * 6) * (0.6 + 1.1 * v);
      const pz = clampInt(cz - 11.2 - Math.pow(v, 1.15) * 6.0 + Math.abs(u) * 2.4 + flute, 2, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => {
      const sheenBand = (y >= 42 && y <= 49) || (y >= 20 && y <= 25);
      return sheenBand && Math.abs(x - cx) % 5 <= 1 ? hairSheen(x, y, z) : hairObsidian(x, y, z);
    },
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 38, 66, () => [0, 0, 1], hairDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 38, cx, 65, cz - 11, hairObsidian, MAT_MATTE);

  // Half-up gathered side tresses, pale-lavender silk ribbon tie & carved wood barrette (`y = 56..63`)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 12, 65, cz - 1],
        [cx + s * 8, 61, cz - 10],
        [cx, 59, cz - 13],
      ],
      lavenderTie,
      1.4,
      MAT_MATTE
    );
    strand(
      g,
      [
        [cx + s * 2, 58, cz - 13],
        [cx + s * 5, 38, cz - 15],
      ],
      lavenderTie,
      1.1,
      MAT_MATTE
    );
  }
  g.box(cx - 6, 58, cz - 15, cx + 6, 62, cz - 13, woodBarrette, MAT_METAL);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 28. c7_cloth_hair_wavy_flowing_locks (微卷长披发, vs = 0.0074m)
 * Voluminous side-parted copper-sunset hair with pearl-cream braided crown band, angled aged-brass
 * filigree hair clip, and layered sinusoidal S-wave long flowing locks (`drape` to y = 0).
 */
function buildHairWavyFlowingLocks(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(52, 88, 40, vs);
  const cx = 26;
  const cz = 23;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x8f472b, 0xe6dfd0);

  const hairCopper = paint('fur', priHex);
  const hairDeep = paint('fur', shadeColorHex(priHex, 0.70));
  const hairSun = paint('silk', shadeColorHex(priHex, 1.24));
  const pearlBand = paint('silk', secHex);
  const brassClip = paint('metal', 0xd6a23e);

  // Voluminous side-parted cranial hair crown (`y = 58..85`)
  sculptCranialHairDome(g, {
    cx,
    cz,
    yBase: 58,
    yCrown: 85,
    rx: 12.6,
    rz: 13.0,
    partMode: 'side',
    hairColorFn: hairCopper,
    darkRootFn: hairDeep,
    highlightFn: hairSun,
  });

  // Pearl-cream braided crown headband (`secHex`) & angled aged-brass hair clip (`MAT_METAL`)
  for (let deg = -155; deg <= 155; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const px = clampInt(cx + Math.sin(rad) * 12.8, 3, g.dimX - 4);
    const py = clampInt(73 + Math.cos(rad) * 6.5, 62, 84);
    const pz = clampInt(cz + Math.cos(rad) * 10.5, 3, g.dimZ - 4);
    g.box(px, py, pz, px + 1, py + 1, pz + 1, pearlBand, MAT_MATTE);
  }
  g.box(cx - 14, 71, cz + 4, cx - 11, 75, cz + 9, brassClip, MAT_METAL);

  // Sinusoidal S-wave voluminous flowing back & shoulder locks (`drape` descending `y = 0..68`)
  drape(
    g,
    42,
    68,
    (iu, iv) => {
      const u = (iu / 42) * 2 - 1; // -1..1
      const v = iv / 68; // 0 (y=68) .. 1 (y=0)
      const waveX = Math.sin(v * Math.PI * 3.0 + u * 1.4) * 2.2;
      const halfW = 13.0 + Math.sin(v * Math.PI * 0.85) * 4.5;
      const px = clampInt(cx + u * halfW + waveX, 2, g.dimX - 3);
      const curlHem = Math.round(Math.abs(Math.sin(u * Math.PI * 2.5)) * 4 * Math.pow(v, 2));
      const py = clampInt(68 - v * 68 + curlHem, 0, 70);
      const bigWaveZ = Math.sin(v * Math.PI * 3.2) * 3.0;
      const lockCluster = Math.cos(u * Math.PI * 4) * (1.1 + 1.6 * v);
      const shoulderWrap = Math.pow(Math.abs(u), 1.7) * 6.5 * (1 - 0.35 * v);
      const pz = clampInt(cz - 11.0 + shoulderWrap - v * 5.8 + bigWaveZ + lockCluster, 2, g.dimZ - 3);
      return [px, py, pz];
    },
    (x, y, z) => {
      const waveCrest = Math.sin(((68 - y) / 68) * Math.PI * 3.2) > 0.45;
      return waveCrest ? hairSun(x, y, z) : hairCopper(x, y, z);
    },
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 42, 68, () => [0, 0, 1], hairDeep, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 42, cx, 67, cz - 11, hairCopper, MAT_MATTE);

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 29. c7_cloth_hair_braided_silk_plait (编发垂丝辫, vs = 0.0074m)
 * Sable traveler hair cap with braided temple twists, star-gold nape cuff, thick single back plait
 * interwoven with crisscrossing turquoise silk cords (`secHex`), and fluttering twin silk tail streamers (`drape`).
 */
function buildHairBraidedSilkPlait(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(46, 86, 40, vs);
  const cx = 23;
  const cz = 23;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x3b2c24, 0x358f8b);

  const sableHair = paint('fur', priHex);
  const sableRoot = paint('fur', shadeColorHex(priHex, 0.70));
  const sableGloss = paint('silk', shadeColorHex(priHex, 1.22));
  const turquoiseSilk = paint('silk', secHex);
  const turquoiseDeep = paint('silk', shadeColorHex(secHex, 0.74));
  const starGold = paint('metal', 0xe4b444);

  // Center-parted sable cranial hair dome (`y = 56..83`)
  sculptCranialHairDome(g, {
    cx,
    cz,
    yBase: 56,
    yCrown: 83,
    rx: 11.8,
    rz: 12.6,
    partMode: 'center',
    hairColorFn: sableHair,
    darkRootFn: sableRoot,
    highlightFn: sableGloss,
  });

  // Star-gold engraved nape braid cuff (`y = 54..59, z = cz - 14..cz - 10`)
  g.box(cx - 4, 54, cz - 14, cx + 4, 59, cz - 10, starGold, MAT_METAL);

  // Thick interwoven single back plait (`y = 14..55`) alternating sable hair & turquoise silk lobes!
  for (let k = 0; k <= 18; k += 1) {
    const t = k / 18;
    const py = Math.round(55 - t * 41);
    const pz = Math.round(cz - 12.5 - Math.sin(t * Math.PI * 0.75) * 4.2);
    const r = 3.8 - t * 1.4;
    const offset = (k % 2 === 0 ? 1.1 : -1.1) * (1 - t * 0.4);
    g.ellipsoid(Math.round(cx + offset), py, pz, r, 2.2, r * 0.85, sableHair, MAT_MATTE);
    // Crisscrossing interwoven turquoise silk cord around each braid segment
    const cordX = Math.round(cx - offset * 1.1);
    g.ellipsoid(cordX, py, pz - 1, r * 0.72, 1.5, r * 0.72, turquoiseSilk, MAT_MATTE);
  }
  // Tapered hair brush tip (`y = 3..14`) + lower gold bead
  g.box(cx - 2, 12, cz - 16, cx + 2, 15, cz - 13, starGold, MAT_METAL);
  strand(g, [[cx, 13, cz - 14], [cx, 2, cz - 15]], sableHair, 1.8, MAT_MATTE);

  // Twin fluttering turquoise silk cord tail streamers (`drape` from `y = 18` down to `y = 0`)
  for (const s of [-1, 1]) {
    drape(
      g,
      8,
      18,
      (iu, iv) => {
        const u = iu / 8;
        const v = iv / 18;
        const px = clampInt(cx + s * (1.5 + v * 5.5) + (u - 0.5) * 3.0, 3, g.dimX - 4);
        const py = clampInt(18 - v * 18, 0, 20);
        const pz = clampInt(cz - 14.5 - v * 3.2, 2, g.dimZ - 3);
        return [px, py, pz];
      },
      turquoiseSilk,
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 8, 18, () => [0, 0, 1], turquoiseDeep, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 8, cx, 16, cz - 14, turquoiseSilk, MAT_MATTE);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 30. c7_cloth_hair_high_swordsman_topknot (高挽剑客髻, vs = 0.0074m)
 * Sleek martial swept-back charcoal hair cap crowned by a sculpted swordsman topknot bun bound in
 * slate-blue silk & pierced by a carved-ebony and veinsilver hairpin, trailing a crisp martial hair
 * plume (`drape` to y = 0) and twin slate-blue headtie streamers.
 */
function buildHairHighSwordsmanTopknot(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(46, 92, 40, vs);
  const cx = 23;
  const cz = 23;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x262930, 0x456990);

  const charcoalHair = paint('fur', priHex);
  const charcoalRoot = paint('fur', shadeColorHex(priHex, 0.68));
  const charcoalSheen = paint('silk', shadeColorHex(priHex, 1.28));
  const slateRibbon = paint('silk', secHex);
  const slateDeep = paint('silk', shadeColorHex(secHex, 0.74));
  const silverCrown = paint('metal', 0xcfd8e4);
  const ebonyPin = paint('timber', 0x3b2416);

  // Swept-back martial cranial hair cap (`y = 52..76`)
  sculptCranialHairDome(g, {
    cx,
    cz,
    yBase: 52,
    yCrown: 76,
    rx: 11.6,
    rz: 12.2,
    partMode: 'center',
    hairColorFn: charcoalHair,
    darkRootFn: charcoalRoot,
    highlightFn: charcoalSheen,
  });

  // High sculpted swordsman topknot bun (`y = 75..90, z = cz - 4`) + silver guan crown & horizontal hairpin!
  g.box(cx - 4, 75, cz - 8, cx + 4, 80, cz, slateRibbon, MAT_MATTE);
  g.box(cx - 5, 76, cz - 9, cx + 5, 79, cz + 1, silverCrown, MAT_METAL);
  g.ellipsoid(cx, 84, cz - 4, 4.4, 6.0, 4.4, charcoalHair, MAT_MATTE);
  // Horizontal ebony & veinsilver hairpin piercing the topknot (`x = cx - 13..cx + 13, y = 83`)
  strand(g, [[cx - 13, 83, cz - 4], [cx + 13, 83, cz - 4]], ebonyPin, 1.1, MAT_MATTE);
  g.ellipsoid(cx - 13, 83, cz - 4, 1.6, 1.6, 1.6, silverCrown, MAT_METAL);

  // Crisp trailing swordsman hair plume (`drape` descending `y = 0..76`)
  drape(
    g,
    18,
    76,
    (iu, iv) => {
      const u = (iu / 18) * 2 - 1;
      const v = iv / 76;
      const halfW = 4.2 + Math.sin(v * Math.PI * 0.75) * 3.0 * (1 - v * 0.45);
      const px = clampInt(cx + u * halfW, 3, g.dimX - 4);
      const py = clampInt(76 - v * 76, 0, 78);
      const pz = clampInt(cz - 8.5 - Math.sin(v * Math.PI * 0.7) * 8.5 + (1 - u * u) * 1.5, 2, g.dimZ - 3);
      return [px, py, pz];
    },
    (x, y, z) => ((y >= 50 && y <= 60) ? charcoalSheen(x, y, z) : charcoalHair(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 18, 76, () => [0, 0, 1], charcoalRoot, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 18, cx, 76, cz - 7, charcoalHair, MAT_MATTE);

  // Twin fluttering slate-blue headtie streamers flanking the martial hair tail (`drape`, `y = 10..75`)
  for (const s of [-1, 1]) {
    drape(
      g,
      6,
      64,
      (iu, iv) => {
        const u = iu / 6;
        const v = iv / 64;
        const px = clampInt(cx + s * (4.0 + v * 6.0) + (u - 0.5) * 2.4, 2, g.dimX - 3);
        const py = clampInt(75 - v * 64, 8, 77);
        const pz = clampInt(cz - 8.0 - Math.sin(v * Math.PI * 0.85) * 9.0, 2, g.dimZ - 3);
        return [px, py, pz];
      },
      slateRibbon,
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 6, 64, () => [0, 0, 1], slateDeep, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 6, cx + s * 3, 76, cz - 7, slateRibbon, MAT_MATTE);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 31. c7_cloth_hair_twin_loop_ear_plaits (双环垂耳辫, vs = 0.0070m)
 * Silver-ash cranial hair cap seated on a carved-walnut atelier head-and-collar stand (`y = 0..52`),
 * sculpted open temple braid loops clasped with cyan-crystal pins (`MAT_METAL`), amber silk cord wraps,
 * twin chest-draped slender ear plaits (`y = 4..44`), and a layered occipital nape hair curtain (`drape`).
 */
function buildHairTwinLoopEarPlaits(id, ctx, entry) {
  const vs = 0.0070;
  const g = grid(54, 76, 38, vs);
  const cx = 27;
  const cz = 18;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xc8c2b4, 0xc47e35);

  const ashBlonde = paint('fur', priHex);
  const ashRoot = paint('fur', shadeColorHex(priHex, 0.74));
  const ashHighlight = paint('silk', shadeColorHex(priHex, 1.15));
  const amberCord = paint('silk', secHex);
  const cyanCrystal = paint('metal', 0x45d6e6);
  const woodLight = paint('timber', 0x784d2f);
  const woodDark = paint('timber', 0x50321c);

  // Carved walnut atelier head-and-collar display bust (`y = 0..52`)
  sculptTailorBustStand(g, cx, cz, 52, woodLight, woodDark, cyanCrystal);

  // Center-parted silver-ash cranial hair dome (`y = 46..73`)
  sculptCranialHairDome(g, {
    cx,
    cz,
    yBase: 46,
    yCrown: 73,
    rx: 12.2,
    rz: 12.4,
    partMode: 'center',
    hairColorFn: ashBlonde,
    darkRootFn: ashRoot,
    highlightFn: ashHighlight,
  });

  // Layered short occipital nape hair curtain (`drape` on `-Z`, `y = 32..52`)
  drape(
    g,
    24,
    20,
    (iu, iv) => {
      const u = (iu / 24) * 2 - 1;
      const v = iv / 20;
      const px = clampInt(cx + u * (11.2 - v * 1.8), 4, g.dimX - 5);
      const py = clampInt(52 - v * 20, 30, 54);
      const pz = clampInt(cz - 11.4 - v * 1.4, 2, g.dimZ - 3);
      return [px, py, pz];
    },
    ashBlonde,
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 24, 20, () => [0, 0, 1], ashRoot, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 24, cx, 51, cz - 11, ashBlonde, MAT_MATTE);

  // Twin looped temple braids (`x = cx +- 14, y = 40..54`) + cyan-crystal clasps + slender chest plaits (`y = 4..41`)
  for (const s of [-1, 1]) {
    const lx = cx + s * 14;
    const lz = cz + 3;
    // Open sculpted oval temple braid loop (`y = 41..53`)
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const px = Math.round(lx + s * Math.sin(rad) * 1.2);
      const py = Math.round(47 + Math.cos(rad) * 5.2);
      const pz = Math.round(lz + Math.sin(rad) * 3.6);
      g.ellipsoid(px, py, pz, 1.8, 1.8, 1.8, ashHighlight, MAT_MATTE);
    }
    // Amber cord knot at base of temple loop + cyan-crystal clasp (`MAT_METAL`)
    g.box(lx - 2, 39, lz - 2, lx + 2, 43, lz + 2, amberCord, MAT_MATTE);
    g.box(lx + (s > 0 ? 1 : -3), 45, lz - 2, lx + (s > 0 ? 3 : -1), 50, lz + 2, cyanCrystal, MAT_METAL);
    bridgeManhattan6(g, lx, 50, lz, cx + s * 11, 50, cz + 2, ashBlonde, MAT_MATTE);

    // Slender braided ear plait descending to `y = 5` along front-sides of collar stand
    for (let k = 0; k <= 14; k += 1) {
      const t = k / 14;
      const bx = Math.round(lx - s * t * 3.0 + (k % 2 === 0 ? 0.6 : -0.6));
      const by = Math.round(40 - t * 35);
      const bz = Math.round(lz + t * 5.2);
      const fn = k === 11 || k === 12 ? amberCord : ashBlonde;
      g.ellipsoid(bx, by, bz, 2.0 - t * 0.5, 1.9, 2.0 - t * 0.5, fn, MAT_MATTE);
    }
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/**
 * 32. c7_cloth_hair_choppy_bangs_long (碎刘海长发, vs = 0.0074m)
 * Airy side-parted walnut-tea hair crown with 5 distinct feathered choppy forehead bangs (`+Z`),
 * gathered upper-back hair sheet (`drape`) cinched at mid-back with a bark-leather cord wrap (`secHex`)
 * and dark-iron clasp (`MAT_METAL`), splitting into twin layered lower tail plumes down to `y = 0`.
 */
function buildHairChoppyBangsLong(id, ctx, entry) {
  const vs = 0.0074;
  const g = grid(48, 86, 40, vs);
  const cx = 24;
  const cz = 22;
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x594433, 0x8c583a);

  const walnutHair = paint('fur', priHex);
  const walnutRoot = paint('fur', shadeColorHex(priHex, 0.70));
  const walnutSheen = paint('silk', shadeColorHex(priHex, 1.22));
  const barkCord = paint('thatch', secHex);
  const darkIron = paint('metal', 0x3b4250);

  // Side-parted walnut-tea cranial hair dome (`y = 56..83`)
  sculptCranialHairDome(g, {
    cx,
    cz,
    yBase: 56,
    yCrown: 83,
    rx: 12.0,
    rz: 12.6,
    partMode: 'side',
    hairColorFn: walnutHair,
    darkRootFn: walnutRoot,
    highlightFn: walnutSheen,
  });

  // 5 Distinct airy choppy forehead bangs across `+Z` brow (`y = 50..72, z = cz + 11..cz + 14`)
  const bangSpecs = [
    { dx: -8, yTip: 50, w: 1.5 },
    { dx: -4, yTip: 54, w: 1.4 },
    { dx: 0, yTip: 51, w: 1.5 },
    { dx: 4, yTip: 55, w: 1.3 },
    { dx: 8, yTip: 49, w: 1.6 },
  ];
  for (const b of bangSpecs) {
    strand(
      g,
      [
        [cx + b.dx, 73, cz + 10],
        [cx + b.dx, 62, cz + 13],
        [cx + b.dx + (b.dx < 0 ? 1 : -1), b.yTip, cz + 12],
      ],
      walnutSheen,
      b.w,
      MAT_MATTE
    );
  }

  // Gathered upper-back hair sheet tapering into mid-back leather cord tie (`y = 32..66`)
  drape(
    g,
    32,
    34,
    (iu, iv) => {
      const u = (iu / 32) * 2 - 1;
      const v = iv / 34;
      const halfW = 11.8 * (1 - v * 0.56);
      const px = clampInt(cx + u * halfW, 3, g.dimX - 4);
      const py = clampInt(66 - v * 34, 30, 68);
      const pz = clampInt(cz - 11.0 - v * 3.8 + Math.abs(u) * 2.0 * (1 - v), 2, g.dimZ - 3);
      return [px, py, pz];
    },
    walnutHair,
    MAT_MATTE
  );
  weldLatestDrapeAndLining(g, 32, 34, () => [0, 0, 1], walnutRoot, MAT_MATTE);
  stitchLatestDrapeTopToAnchor(g, 32, cx, 65, cz - 11, walnutHair, MAT_MATTE);

  // Mid-back bark-leather cord wrap (`secHex`) & forged dark-iron buckle (`MAT_METAL`, `y = 30..36`)
  g.box(cx - 6, 30, cz - 17, cx + 6, 36, cz - 12, barkCord, MAT_MATTE);
  g.box(cx - 3, 31, cz - 18, cx + 3, 35, cz - 16, darkIron, MAT_METAL);

  // Twin split lower hair tail plumes (`drape` flaring gently outward from `y = 31` down to `y = 0`)
  for (const s of [-1, 1]) {
    drape(
      g,
      14,
      31,
      (iu, iv) => {
        const u = iu / 14;
        const v = iv / 31;
        const halfW = 3.2 + Math.sin(v * Math.PI * 0.8) * 1.8 * (1 - v * 0.4);
        const centerX = cx + s * (2.5 + v * 5.2);
        const px = clampInt(centerX + (u - 0.5) * 2 * halfW, 3, g.dimX - 4);
        const py = clampInt(31 - v * 31, 0, 33);
        const pz = clampInt(cz - 14.5 - v * 2.8 + Math.cos(u * Math.PI * 2) * 0.9, 2, g.dimZ - 3);
        return [px, py, pz];
      },
      (x, y, z) => (y >= 14 && y <= 20 ? walnutSheen(x, y, z) : walnutHair(x, y, z)),
      MAT_MATTE
    );
    weldLatestDrapeAndLining(g, 14, 31, () => [0, 0, 1], walnutRoot, MAT_MATTE);
    stitchLatestDrapeTopToAnchor(g, 14, cx + s * 2, 32, cz - 15, barkCord, MAT_MATTE);
  }

  return finalizeSoftClothGarment(id, g, ctx, entry);
}

/* ==========================================================================
 * PART 2 V3 REGISTRY & UPGRADE ENTRYPOINT (16 ASSETS -> FULL PACK 32/32)
 * ========================================================================== */

export const PART2_MASTERCRAFT_SPECS = Object.freeze({
  // Group 3: 8 Scarves, Sandwraps, Shoulder Baldrics & Waist Sashes
  c7_cloth_scarf_long_wool: {
    build: buildScarfLongWool,
    vs: 0.0072,
    span: [29, 77, 28],
  },
  c7_cloth_sash_twin_waist_ribbons: {
    build: buildSashTwinWaistRibbons,
    vs: 0.0074,
    span: [51, 79, 33],
  },
  c7_cloth_scarf_hemp_sandwrap: {
    build: buildScarfHempSandwrap,
    vs: 0.0072,
    span: [48, 72, 33],
  },
  c7_cloth_sash_knight_shoulder_baldric: {
    build: buildSashKnightShoulderBaldric,
    vs: 0.0074,
    span: [40, 83, 25],
  },
  c7_cloth_scarf_plaid_neckwarmer: {
    build: buildScarfPlaidNeckwarmer,
    vs: 0.0068,
    span: [33, 61, 26],
  },
  c7_cloth_sash_belted_long_streamers: {
    build: buildSashBeltedLongStreamers,
    vs: 0.0074,
    span: [33, 82, 33],
  },
  c7_cloth_sash_apothecary_sleeve_ties: {
    build: buildSashApothecarySleeveTies,
    vs: 0.0072,
    span: [49, 74, 18],
  },
  c7_cloth_sash_draped_blessing_stole: {
    build: buildSashDrapedBlessingStole,
    vs: 0.0074,
    span: [38, 76, 26],
  },

  // Group 4: 8 Flowing Long Hair, Twin Braids & Swordsman Topknots
  c7_cloth_hair_high_long_ponytail: {
    build: buildHairHighLongPonytail,
    vs: 0.0074,
    span: [25, 85, 36],
  },
  c7_cloth_hair_shoulder_twin_braids: {
    build: buildHairShoulderTwinBraids,
    vs: 0.0072,
    span: [33, 76, 27],
  },
  c7_cloth_hair_straight_back_long: {
    build: buildHairStraightBackLong,
    vs: 0.0074,
    span: [31, 85, 31],
  },
  c7_cloth_hair_wavy_flowing_locks: {
    build: buildHairWavyFlowingLocks,
    vs: 0.0074,
    span: [41, 86, 34],
  },
  c7_cloth_hair_braided_silk_plait: {
    build: buildHairBraidedSilkPlait,
    vs: 0.0074,
    span: [25, 84, 33],
  },
  c7_cloth_hair_high_swordsman_topknot: {
    build: buildHairHighSwordsmanTopknot,
    vs: 0.0074,
    span: [29, 91, 30],
  },
  c7_cloth_hair_twin_loop_ear_plaits: {
    build: buildHairTwinLoopEarPlaits,
    vs: 0.0070,
    span: [35, 74, 26],
  },
  c7_cloth_hair_choppy_bangs_long: {
    build: buildHairChoppyBangsLong,
    vs: 0.0074,
    span: [25, 84, 33],
  },
});

export function upgradeSoftClothPart2Entry(entry) {
  const cfg = PART2_MASTERCRAFT_SPECS[entry.id];
  if (!cfg) return entry;
  const boundBuild = (id, ctx) => cfg.build(id, ctx, entry);
  return upgrade(entry, boundBuild, cfg.vs, cfg.span);
}
