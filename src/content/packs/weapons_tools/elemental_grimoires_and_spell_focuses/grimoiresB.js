/**
 * @file src/content/packs/weapons_tools/elemental_grimoires_and_spell_focuses/grimoiresB.js
 * Museum-grade procedural micro-voxel builders for Elemental Grimoires 4 to 6:
 *   4. grm_silverwoods_verdant_bloom_codex    (concord_emerald_bough, nature school)
 *   5. grm_drow_umbral_eclipse_grimoire       (underdark_drow_enclave, shadow school)
 *   6. grm_silver_spire_astral_starchart_folio (silver_spire_academy, arcane school)
 *
 * Craft invariants:
 * - Strictly canonical materialKeys (<= 7 per asset -> drawCalls <= 7)
 * - Even grid dimensions with 2-vox boundary locks on X, Y, Z for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with solid >= 2-vox thick base shoes/root-feet/claw-feet
 * - Bold 2-vox wide, 2-vox Z-deep glowing emissive_rune sigils surviving LOD1 pooling
 * - Zero Three.js imports, zero static fluids, zero matte_voxel fallbacks
 */

import {
  MAT,
  MAT_FOLIAGE,
  boxVox,
  createScopedGrid,
  darken,
  line2Vox,
  livingBarkPainter,
  makeOpenBookProfile,
  midnightVellumPainter,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pScale,
  pStone,
  scorchedParchmentPainter,
  setVox,
  stampPageDisc,
  stampPageLine,
  stampPageNode,
  stampPageRing,
} from './grimoireHelpers.js';

// ============================================================================
// 4. grm_silverwoods_verdant_bloom_codex (concord_emerald_bough, nature, T3, vs=0.010m)
//    Occupied bounds: W=40 (0.400m), H=40 (0.400m), D=14 (0.140m) — 0.00% drift
// ============================================================================
function silverwoodsVerdantBloomCodex(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT_FOLIAGE,
    MAT.BRASS,
    MAT.FABRIC,
    MAT.GLAZE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(40, 40, 14, vs, matKeys);
  const cx = 19.5;
  const { zCoverFn, zPageFrontFn } = makeOpenBookProfile({
    cx,
    maxHalfW: 19.5,
    pageHalfW: 17.0,
    baseCoverZ: 2,
    wingLift: 3.6,
    pageBaseThick: 4.6,
    pageArch: 4.9,
    maxZ: 13,
  });

  const elmBark = livingBarkPainter(0x5b422e, 0x352417, 0x846446);
  const barkDark = darken(0x362618, 0.86);
  const leafDark = pGlaze(0x1f6434, 0.08);
  const leafMid = pGlaze(0x3fa04d, 0.08);
  const leafBright = 0x7fd25c;
  const gold = pMetal(0xcfa642, 0.07);
  const goldBright = 0xf4d87c;
  const jade = pGlaze(0x28b674, 0.07);
  const vellum = scorchedParchmentPainter(0xd8cfb4, 0xb5a684, 0x6c7456, cx, 17.0, 18.0, 13.5);
  const vellumEdge = pFabric(0xc8c09a, 0.06);
  const vellumGutter = 0x988e6e;

  const runeOuter = 0x16b656;
  const runeMid = 0x5ef682;
  const runeCore = 0xe8ffd6;

  // 1. Organic rounded living-elm bark-bound covers & braided leaf spine (y = 2..33)
  for (let y = 2; y <= 33; y += 1) {
    for (let x = 2; x <= 37; x += 1) {
      const adx = Math.abs(x - cx);
      // Softly curved woodland leaf-codex corner profile
      const ny = (y - 17.5) / 16.0;
      const maxX = 18.0 - Math.max(0, ny * ny - 0.55) * 8.0;
      if (adx > maxX) continue;

      const zc = zCoverFn(x);
      const isSpine = adx <= 2.5;
      const isRim = adx >= maxX - 1.5 || y <= 3 || y >= 32;

      if (isSpine) {
        // Braided emerald leaf & pale elm vine spine locking Z=0..1 cleanly!
        const braid = Math.sin(y * 0.85 + (x - cx) * 1.4);
        const isLeafStrand = braid > 0.15;
        setVox(g, x, y, 0, isLeafStrand ? leafMid(x, y, 0) : elmBark(x, y, 0), isLeafStrand ? MAT_FOLIAGE : MAT.TIMBER);
        setVox(g, x, y, 1, isLeafStrand ? leafDark(x, y, 1) : barkDark, isLeafStrand ? MAT_FOLIAGE : MAT.TIMBER);
        setVox(g, x, y, 2, elmBark(x, y, 2), MAT.TIMBER);
        setVox(g, x, y, 3, barkDark, MAT.TIMBER);
        setVox(g, x, y, 4, barkDark, MAT.TIMBER);
      } else if (isRim) {
        const isGoldClasp = (y >= 10 && y <= 13) || (y >= 22 && y <= 25);
        setVox(g, x, y, zc, isGoldClasp ? gold(x, y, zc) : barkDark, isGoldClasp ? MAT.BRASS : MAT.TIMBER);
        setVox(g, x, y, zc + 1, isGoldClasp ? goldBright : elmBark(x, y, zc + 1), isGoldClasp ? MAT.BRASS : MAT.TIMBER);
      } else {
        setVox(g, x, y, zc, elmBark(x, y, zc), MAT.TIMBER);
        setVox(g, x, y, zc + 1, barkDark, MAT.TIMBER);
      }

      // 2. Pressed creamy botanical vellum pages (y = 5..30, |x - cx| <= 15.8)
      if (adx <= Math.min(15.8, maxX - 2.0) && y >= 5 && y <= 30) {
        const zBack = zc + 2;
        const zFront = zPageFrontFn(x);
        const isOuterEdge = adx >= 14.8 || y === 5 || y === 30;
        for (let z = zBack; z <= zFront; z += 1) {
          if (z === zFront) {
            setVox(g, x, y, z, adx <= 1.2 ? vellumGutter : vellum(x, y, z), MAT.FABRIC);
          } else if (isOuterEdge) {
            const mossEdge = (y === 5 || y === 30) && ((x & 3) === 0);
            setVox(g, x, y, z, mossEdge ? leafDark(x, y, z) : vellumEdge(x, y, z), mossEdge ? MAT_FOLIAGE : MAT.FABRIC);
          } else {
            setVox(g, x, y, z, (y & 1) === 0 ? vellumEdge(x, y, z) : vellumGutter, MAT.FABRIC);
          }
        }
      }
    }
  }

  // Smooth curved open page surface reaching maxZ = 13 organically (zero rectangular patch!)
  const pageZ = (x) => zPageFrontFn(x);

  // 3. Tapered carved leaf clasps gripping side edges (locking X=0..1 and X=38..39!)
  for (const side of [0, 1]) {
    const ox = side === 0 ? 0 : 38;
    const ix = side === 0 ? 1 : 37;
    const mx = side === 0 ? 2 : 36;
    for (const cyLeaf of [11, 22]) {
      boxVox(g, ox, cyLeaf + 1, 6, ox + 1, cyLeaf + 2, 9, leafBright, MAT_FOLIAGE);
      boxVox(g, ix, cyLeaf, 5, mx + 1, cyLeaf + 3, 10, leafMid, MAT_FOLIAGE);
      boxVox(g, mx, cyLeaf + 1, 5, mx + 1, cyLeaf + 2, 9, goldBright, MAT.BRASS);
      boxVox(g, ox, cyLeaf + 1, 7, ox + 1, cyLeaf + 2, 8, jade, MAT.GLAZE);
    }
  }

  // 4. Graceful inward-curving living-elm twig crown arches cradling a blooming emerald bud (y = 32..39!)
  boxVox(g, 16, 31, 1, 23, 34, 5, elmBark, MAT.TIMBER);
  line2Vox(g, [16, 33, 2], [11, 36, 3], elmBark, MAT.TIMBER);
  line2Vox(g, [11, 36, 3], [16, 38, 3], leafDark, MAT_FOLIAGE);
  line2Vox(g, [23, 33, 2], [28, 36, 3], elmBark, MAT.TIMBER);
  line2Vox(g, [28, 36, 3], [23, 38, 3], leafDark, MAT_FOLIAGE);
  // Central blooming emerald bud crest locking y = 38..39 across 2x2x2
  boxVox(g, 18, 34, 2, 21, 37, 5, leafMid, MAT_FOLIAGE);
  boxVox(g, 19, 36, 2, 20, 39, 4, leafBright, MAT_FOLIAGE);
  boxVox(g, 19, 37, 3, 20, 39, 4, runeCore, MAT.EMISSIVE);

  // 5. Rear (-Z) interlaced gold elven leaf filigree frames & jade cabochon bosses
  for (const bx of [10, 29]) {
    const bz = zCoverFn(bx);
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const ell = (dx * dx) / 16 + (dy * dy) / 36;
        if (ell <= 1.0 && ell >= 0.56) {
          setVox(g, bx + dx, 18 + dy, bz - 1, goldBright, MAT.BRASS);
          setVox(g, bx + dx, 18 + dy, bz, gold, MAT.BRASS);
        } else if (ell < 0.30) {
          setVox(g, bx + dx, 18 + dy, bz - 1, jade(bx + dx, 18 + dy, bz - 1), MAT.GLAZE);
          setVox(g, bx + dx, 18 + dy, bz, leafMid(bx + dx, 18 + dy, bz), MAT_FOLIAGE);
        }
      }
    }
  }

  // 6. Grounded twisting wooden root buttress feet (y = 0..2, minY === 0!) + cascading ivy bookmark vine!
  for (const [fx0, fx1] of [[3, 9], [16, 23], [30, 36]]) {
    const fz = zCoverFn(Math.round((fx0 + fx1) * 0.5));
    boxVox(g, fx0, 0, Math.max(0, fz - 1), fx1, 2, Math.min(12, fz + 5), barkDark, MAT.TIMBER);
    boxVox(g, fx0 + 1, 1, Math.max(0, fz), fx1 - 1, 2, Math.min(11, fz + 4), leafDark, MAT_FOLIAGE);
  }
  // Cascading living-ivy bookmark vine snaking down center gutter grounded solidly at y = 0..2
  for (let y = 1; y <= 31; y += 1) {
    const sway = Math.round(Math.sin(y * 0.35) * 0.6);
    const gz = y >= 5 && y <= 30 ? zPageFrontFn(19) : 6;
    const isLeafNode = y % 5 === 0;
    boxVox(g, 19 + sway, y, gz - 1, 20 + sway, y, gz, isLeafNode ? leafBright : leafMid(19, y, gz), MAT_FOLIAGE);
  }
  boxVox(g, 18, 0, 6, 21, 2, 9, leafMid, MAT_FOLIAGE);

  // 7. Layered Botanical World-Tree & Vine Canopy Rune across BOTH open vellum pages!
  // Twin curved roots & trunks flaring upward into tiered organic emerald leaf crowns (no circular "eye" dots!)
  // Left page: spreading roots, curved living stem, and 3-tier asymmetric fern/elm leaf boughs
  stampPageLine(g, 14, 7, 14, 24, pageZ, runeOuter, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 14, 9, 8, 7, pageZ, runeOuter, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 14, 15, 7, 17, pageZ, runeMid, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 14, 20, 6, 22, pageZ, runeMid, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 14, 24, 9, 27, pageZ, runeCore, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 6, 22, 10, 27, pageZ, runeMid, MAT.EMISSIVE, 1, 2);
  stampPageNode(g, 8, 12, pageZ, runeMid, MAT.EMISSIVE, 2, 2);
  stampPageNode(g, 11, 22, pageZ, runeCore, MAT.EMISSIVE, 2, 2);

  // Right page: mirrored roots, curved living stem, and 3-tier lush canopy boughs
  stampPageLine(g, 24, 7, 24, 24, pageZ, runeOuter, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 24, 9, 30, 7, pageZ, runeOuter, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 24, 15, 31, 17, pageZ, runeMid, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 24, 20, 32, 22, pageZ, runeMid, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 24, 24, 29, 27, pageZ, runeCore, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 32, 22, 28, 27, pageZ, runeMid, MAT.EMISSIVE, 1, 2);
  stampPageNode(g, 30, 12, pageZ, runeMid, MAT.EMISSIVE, 2, 2);
  stampPageNode(g, 27, 22, pageZ, runeCore, MAT.EMISSIVE, 2, 2);

  // Crown apex seed sparkles hugging the central spine arch
  stampPageNode(g, 15, 26, pageZ, runeCore, MAT.EMISSIVE, 2, 2);
  stampPageNode(g, 23, 26, pageZ, runeCore, MAT.EMISSIVE, 2, 2);

  return {
    grid: g,
    gripVox: [19, 17, 2],
    tipVox: [19, 22, 10],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. grm_drow_umbral_eclipse_grimoire (underdark_drow_enclave, shadow, T3, vs=0.010m)
//    Occupied bounds: W=40 (0.400m), H=42 (0.420m), D=14 (0.140m) — 0.00% drift
// ============================================================================
function drowUmbralEclipseGrimoire(vs) {
  const matKeys = [
    MAT.STONE,
    MAT.CHITIN,
    MAT.STEEL,
    MAT.FABRIC,
    MAT.SILK,
    MAT.GLAZE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(40, 42, 14, vs, matKeys);
  const cx = 19.5;
  const { zCoverFn, zPageFrontFn } = makeOpenBookProfile({
    cx,
    maxHalfW: 19.5,
    pageHalfW: 16.5,
    baseCoverZ: 2,
    wingLift: 3.6,
    pageBaseThick: 4.6,
    pageArch: 4.9,
    maxZ: 13,
  });

  const obsidian = pStone(0x1b152b, 0.09);
  const obsidianEdge = 0x352954;
  const obsidianDark = darken(0x110d1b, 0.86);
  const chitin = pScale(0x282040, 0.09);
  const silver = pMetal(0xbcc6d6, 0.07);
  const silverBright = 0xedf2fb;
  const silverDark = darken(0x6c7288, 0.85);
  const amethyst = pGlaze(0x6c28b0, 0.08);
  const indigoPages = midnightVellumPainter(0x251c48, 0x322560, 0x16102c, cx, 16.5, 19.0, 14.0);
  const indigoEdge = pFabric(0x3a2a64, 0.07);
  const indigoGutter = 0x150e28;
  const plumSilk = pFabric(0x66227a, 0.08);

  const eclOuter = 0x7c18e8;
  const eclMid = 0xcc48ff;
  const eclCore = 0xffc6ff;

  // 1. Tall pointed gothic-lancet obsidian-leather & silver-spider codex (y = 2..36)
  for (let y = 2; y <= 36; y += 1) {
    for (let x = 2; x <= 37; x += 1) {
      const adx = Math.abs(x - cx);
      // Swept-upward pointed twin-wing peaks curving sharply upward toward outer corners!
      const wingPeakY = 30.5 + (adx / 17.5) * 6.0;
      // Waist tapers slightly near base for dramatic Underdark gothic hourglass silhouette
      const waistMinX = y < 10 ? 15.0 + (y / 10) * 2.5 : 17.5;
      if (adx > waistMinX || y > wingPeakY) continue;

      const zc = zCoverFn(x);
      const isSpine = adx <= 2.4;
      const isBorder = adx >= waistMinX - 1.6 || y <= 3 || y >= wingPeakY - 1.8;
      const isRibY = y === 9 || y === 17 || y === 25;

      if (isSpine) {
        setVox(g, x, y, 0, isRibY ? silverBright : obsidianDark, isRibY ? MAT.STEEL : MAT.STONE);
        setVox(g, x, y, 1, isRibY ? silver(x, y, 1) : chitin(x, y, 1), isRibY ? MAT.STEEL : MAT.CHITIN);
        setVox(g, x, y, 2, chitin(x, y, 2), MAT.CHITIN);
        setVox(g, x, y, 3, obsidianDark, MAT.STONE);
        setVox(g, x, y, 4, obsidianDark, MAT.STONE);
      } else if (isBorder) {
        setVox(g, x, y, zc, silverDark, MAT.STEEL);
        setVox(g, x, y, zc + 1, (y >= wingPeakY - 2.6 && adx >= 13.0) ? silverBright : silver(x, y, zc + 1), MAT.STEEL);
      } else {
        const isObsRidge = Math.abs(adx - 10.5) < 0.7;
        setVox(g, x, y, zc, isObsRidge ? obsidianEdge : obsidian(x, y, zc), MAT.STONE);
        setVox(g, x, y, zc + 1, chitin(x, y, zc + 1), MAT.CHITIN);
      }

      // 2. Deep indigo-violet stained midnight pages (y = 5..wingPeakY-2.8)
      if (adx <= Math.min(15.5, waistMinX - 2.0) && y >= 5 && y <= Math.min(31.5, wingPeakY - 2.8)) {
        const zBack = zc + 2;
        const zFront = zPageFrontFn(x);
        const isOuterEdge = adx >= Math.min(14.5, waistMinX - 2.8) || y === 5 || y >= 31;
        for (let z = zBack; z <= zFront; z += 1) {
          if (z === zFront) {
            setVox(g, x, y, z, adx <= 1.2 ? indigoGutter : indigoPages(x, y, z), MAT.FABRIC);
          } else if (isOuterEdge) {
            setVox(g, x, y, z, (z >= zFront - 1) ? silverDark : indigoEdge(x, y, z), (z >= zFront - 1) ? MAT.STEEL : MAT.FABRIC);
          } else {
            setVox(g, x, y, z, (y & 1) === 0 ? indigoEdge(x, y, z) : indigoGutter, MAT.FABRIC);
          }
        }
      }
    }
  }

  // Smooth curved open page surface reaching maxZ = 13 organically (zero rectangular patch!)
  const pageZ = (x) => zPageFrontFn(x);

  // 3. Sweeping wrought-silver talon wing finials crowning outer peaks (y = 35..41, locking maxY = 41!)
  for (const side of [0, 1]) {
    const tx = side === 0 ? 3 : 35;
    const tipX = side === 0 ? 5 : 33;
    line2Vox(g, [tx, 34, 5], [tipX, 40, 6], silverBright, MAT.STEEL);
    boxVox(g, tipX - (side === 0 ? 0 : 1), 39, 5, tipX + (side === 0 ? 1 : 0), 41, 7, amethyst, MAT.GLAZE);
    // Tapered curved silver spider-fang clasps locking X=0..1 and X=38..39 solidly!
    const fx = side === 0 ? 0 : 38;
    const ax = side === 0 ? 2 : 36;
    for (const fy of [13, 23]) {
      boxVox(g, fx, fy + 1, 6, fx + 1, fy + 2, 9, silverBright, MAT.STEEL);
      boxVox(g, side === 0 ? 1 : 37, fy, 5, ax + 1, fy + 3, 10, silver, MAT.STEEL);
      boxVox(g, fx, fy + 1, 7, fx + 1, fy + 2, 8, amethyst, MAT.GLAZE);
    }
  }
  // Subtle central obsidian gothic spine finial
  boxVox(g, 18, 30, 0, 21, 35, 5, silver, MAT.STEEL);
  boxVox(g, 19, 34, 2, 20, 36, 4, eclMid, MAT.EMISSIVE);

  // 4. Rear (-Z) Wrought-Silver 8-Legged Spider Emblem & Glowing Amethyst Eyes!
  boxVox(g, 17, 13, 0, 22, 19, 2, silverBright, MAT.STEEL);
  boxVox(g, 18, 19, 0, 21, 22, 2, amethyst, MAT.GLAZE);
  // Spider eyes glowing violet on rear spine crest
  setVox(g, 18, 21, 0, eclCore, MAT.EMISSIVE);
  setVox(g, 21, 21, 0, eclCore, MAT.EMISSIVE);
  // 4 sweeping silver spider legs reaching symmetrically across both rear obsidian boards
  for (const side of [-1, 1]) {
    for (const [yOff, outX, endY] of [[19, 9, 26], [17, 10, 20], [15, 10, 12], [13, 8, 6]]) {
      const targetX = Math.max(4, Math.min(35, Math.round(cx + side * outX)));
      const sz = zCoverFn(targetX) - 1;
      line2Vox(g, [Math.round(cx + side * 2.5), yOff, 1], [targetX, endY, sz], silver, MAT.STEEL);
    }
  }

  // 5. Grounded flared silver-tipped spider-claw base feet (y = 0..2, minY === 0!)
  for (const [fx0, fx1] of [[3, 9], [16, 23], [30, 36]]) {
    const fz = zCoverFn(Math.round((fx0 + fx1) * 0.5));
    boxVox(g, fx0, 0, Math.max(0, fz - 1), fx1, 2, Math.min(12, fz + 5), silverDark, MAT.STEEL);
    boxVox(g, fx0 + 1, 0, Math.max(0, fz), fx1 - 1, 1, Math.min(11, fz + 4), obsidianDark, MAT.STONE);
  }
  // Plum-silver silk bookmark ribbon grounded cleanly into center claw foot
  for (let y = 1; y <= 30; y += 1) {
    const gz = y >= 5 && y <= 29 ? zPageFrontFn(19) : 6;
    boxVox(g, 19, y, gz - 1, 20, y, gz, (y <= 3 || y >= 29) ? silverBright : plumSilk(19, y, gz), (y <= 3 || y >= 29) ? MAT.STEEL : MAT.SILK);
  }

  // 6. Blazing Violet-Magenta Crescent Eclipse Sigil (Left Page) & Umbral Hourglass (Right Page)
  const lcx = 10.5;
  const lcy = 18.5;
  // Clean razor-horned crescent eclipse carved cleanly against deep indigo void disc!
  for (let y = 11; y <= 26; y += 1) {
    for (let x = 3; x <= 18; x += 1) {
      const dOuter = Math.hypot(x - lcx, y - lcy);
      const dInner = Math.hypot(x - (lcx + 2.6), y - lcy);
      if (dOuter <= 6.2 && dInner >= 4.2) {
        const col = dOuter <= 4.7 ? eclCore : dOuter <= 5.5 ? eclMid : eclOuter;
        const zf = pageZ(x);
        setVox(g, x, y, zf, col, MAT.EMISSIVE);
        setVox(g, x, y, zf - 1, col, MAT.EMISSIVE);
      } else if (dInner < 4.2 && dOuter <= 5.8) {
        const zf = pageZ(x);
        setVox(g, x, y, zf, indigoGutter, MAT.FABRIC);
        setVox(g, x, y, zf - 1, indigoGutter, MAT.FABRIC);
      }
    }
  }
  // Vertical eclipse corona sparks framing crescent poles
  stampPageNode(g, lcx - 1, 26, pageZ, eclMid, MAT.EMISSIVE, 2, 2);
  stampPageNode(g, lcx - 1, 9, pageZ, eclMid, MAT.EMISSIVE, 2, 2);

  // Right page: Glowing umbral hourglass & twin phase-crescent rune nodes
  const rcx = 29.0;
  stampPageLine(g, rcx - 5, 25, rcx + 4, 25, pageZ, eclMid, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, rcx - 5, 11, rcx + 4, 11, pageZ, eclMid, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, rcx - 4, 24, rcx + 3, 12, pageZ, (px, py, t) => (Math.abs(t - 0.5) < 0.2 ? eclCore : eclOuter), MAT.EMISSIVE, 2, 2);
  stampPageLine(g, rcx + 3, 24, rcx - 4, 12, pageZ, (px, py, t) => (Math.abs(t - 0.5) < 0.2 ? eclCore : eclOuter), MAT.EMISSIVE, 2, 2);
  stampPageNode(g, rcx - 1, 17, pageZ, eclCore, MAT.EMISSIVE, 2, 2);
  stampPageNode(g, rcx - 1, 27, pageZ, eclOuter, MAT.EMISSIVE, 2, 2);
  stampPageNode(g, rcx - 1, 7, pageZ, eclOuter, MAT.EMISSIVE, 2, 2);

  return {
    grid: g,
    gripVox: [19, 17, 2],
    tipVox: [19, 18, 10],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. grm_silver_spire_astral_starchart_folio (silver_spire_academy, arcane, T3, vs=0.010m)
//    Occupied bounds: W=44 (0.440m), H=38 (0.380m), D=14 (0.140m) — 0.00% drift
// ============================================================================
function silverSpireAstralStarchartFolio(vs) {
  const matKeys = [
    MAT.SILK,
    MAT.BRASS,
    MAT.STEEL,
    MAT.FABRIC,
    MAT.GLAZE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(44, 38, 14, vs, matKeys);
  const cx = 21.5;
  const { zCoverFn, zPageFrontFn } = makeOpenBookProfile({
    cx,
    maxHalfW: 21.5,
    pageHalfW: 19.0,
    baseCoverZ: 2,
    wingLift: 3.0,
    pageBaseThick: 3.6,
    pageArch: 3.2,
    maxZ: 11,
  });

  const cobaltVelvet = pFabric(0x182860, 0.08);
  const cobaltDark = darken(0x0d1638, 0.88);
  const cobaltStarPages = midnightVellumPainter(0x112052, 0x1a3074, 0x0c1434, cx, 19.0, 17.0, 12.5);
  const gildedBrass = pMetal(0xd4a438, 0.08);
  const brassBright = 0xf8dc7c;
  const brassDark = darken(0x88621c, 0.84);
  const silver = pMetal(0xc2cedc, 0.07);
  const silverBright = 0xf0f6fc;
  const sapphire = pGlaze(0x1e56cc, 0.07);
  const creamMargin = pFabric(0xe6ddc2, 0.05);

  const starOuter = 0x167ef0;
  const starMid = 0x4ad8ff;
  const starCore = 0xe4fcff;

  // 1. Wide panoramic landscape cobalt-velvet archmage folio boards (y = 2..31, x = 0..43)
  for (let y = 2; y <= 31; y += 1) {
    for (let x = 0; x <= 43; x += 1) {
      const adx = Math.abs(x - cx);
      const zc = zCoverFn(x);
      const isSpine = adx <= 2.6;
      const isBorder = adx >= 19.5 || y <= 3 || y >= 30;
      const isCorner = adx >= 15.5 && (y <= 7 || y >= 26);

      if (isSpine) {
        const isBoss = y === 7 || y === 16 || y === 25;
        setVox(g, x, y, 0, isBoss ? brassBright : gildedBrass(x, y, 0), MAT.BRASS);
        setVox(g, x, y, 1, isBoss ? sapphire(x, y, 1) : cobaltDark, isBoss ? MAT.GLAZE : MAT.SILK);
        setVox(g, x, y, 2, cobaltDark, MAT.SILK);
        setVox(g, x, y, 3, cobaltDark, MAT.SILK);
        setVox(g, x, y, 4, cobaltDark, MAT.SILK);
      } else if (isCorner || isBorder) {
        setVox(g, x, y, zc, brassDark, MAT.BRASS);
        setVox(g, x, y, zc + 1, isCorner ? brassBright : gildedBrass(x, y, zc + 1), MAT.BRASS);
      } else {
        setVox(g, x, y, zc, cobaltVelvet(x, y, zc), MAT.SILK);
        setVox(g, x, y, zc + 1, cobaltDark, MAT.SILK);
      }

      // 2. Deep cobalt star-chart atlas pages framed with cream inner scroll border (y = 5..28)
      if (adx <= 18.8 && y >= 5 && y <= 28) {
        const zBack = zc + 2;
        const zFront = zPageFrontFn(x);
        const isOuterEdge = adx >= 17.8 || y === 5 || y === 28;
        const isInnerRule = (Math.abs(adx - 16.5) < 0.7 && y >= 6 && y <= 27) || ((y === 6 || y === 27) && adx <= 16.8 && adx >= 3.0);
        for (let z = zBack; z <= zFront; z += 1) {
          if (z === zFront) {
            if (isInnerRule) {
              setVox(g, x, y, z, creamMargin(x, y, z), MAT.FABRIC);
            } else {
              setVox(g, x, y, z, adx <= 1.2 ? cobaltDark : cobaltStarPages(x, y, z), MAT.SILK);
            }
          } else if (isOuterEdge) {
            setVox(g, x, y, z, gildedBrass(x, y, z), MAT.BRASS);
          } else {
            setVox(g, x, y, z, (y & 1) === 0 ? cobaltDark : creamMargin(x, y, z), (y & 1) === 0 ? MAT.SILK : MAT.FABRIC);
          }
        }
      }
    }
  }

  // Side gilded-brass folio clasp tabs locking X=0..1 and X=42..43 cleanly
  for (const cyClasp of [10, 21]) {
    boxVox(g, 0, cyClasp, 5, 3, cyClasp + 2, 10, brassBright, MAT.BRASS);
    boxVox(g, 0, cyClasp + 1, 7, 1, cyClasp + 1, 9, sapphire, MAT.GLAZE);
    boxVox(g, 40, cyClasp, 5, 43, cyClasp + 2, 10, brassBright, MAT.BRASS);
    boxVox(g, 42, cyClasp + 1, 7, 43, cyClasp + 1, 9, sapphire, MAT.GLAZE);
  }

  // 3. Flush Engraved Gilded-Brass Circular Meridian Ring inlaid continuously across open folio!
  // Sits smoothly at z = 11..13 across ALL 360 deg (zero sticking-out rectangular pegs!)
  const mcx = cx;
  const mcy = 16.5;
  for (let y = 4; y <= 29; y += 1) {
    for (let x = 9; x <= 34; x += 1) {
      const d = Math.hypot(x - mcx, y - mcy);
      if (d >= 9.6 && d <= 11.6) {
        const ang = Math.atan2(y - mcy, x - mcx);
        const deg = ((ang * 180) / Math.PI + 360) % 360;
        const isCardinal = deg < 8 || deg > 352 || Math.abs(deg - 90) < 8 || Math.abs(deg - 180) < 8 || Math.abs(deg - 270) < 8;
        const isTick = !isCardinal && (Math.abs(deg % 30) < 4 || Math.abs((deg % 30) - 30) < 4);
        const zBack = Math.min(zPageFrontFn(x), 8);
        for (let z = zBack; z <= 13; z += 1) {
          let col = gildedBrass(x, y, z);
          let mat = MAT.BRASS;
          if (z >= 12 && isCardinal) {
            col = sapphire(x, y, z);
            mat = MAT.GLAZE;
          } else if (z >= 12 && isTick) {
            col = silverBright;
            mat = MAT.STEEL;
          } else if (z === 13 || d >= 10.8) {
            col = brassBright;
          }
          setVox(g, x, y, z, col, mat);
        }
      }
    }
  }

  // 4. Crown Astrolabe Compass Star Crest atop spine (y = 30..37, locking maxY = 37!)
  boxVox(g, 18, 30, 0, 25, 33, 6, gildedBrass, MAT.BRASS);
  boxVox(g, 19, 32, 2, 24, 34, 5, brassBright, MAT.BRASS);
  // Crisp 4-pointed compass star finial
  boxVox(g, 20, 34, 2, 23, 37, 5, brassBright, MAT.BRASS);
  boxVox(g, 17, 34, 3, 26, 35, 4, silverBright, MAT.STEEL);
  boxVox(g, 21, 35, 2, 22, 37, 4, starCore, MAT.EMISSIVE);

  // 5. Rear (-Z) Spoked Gilded Brass Astrolabe Roses with Recessed Sapphire Gems
  for (const bx of [11, 32]) {
    const bz = zCoverFn(bx);
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dy);
        const onOuterRing = d <= 6.2 && d >= 4.4;
        const onSpoke = d < 4.4 && d >= 2.2 && (Math.abs(dx) <= 0.7 || Math.abs(dy) <= 0.7);
        if (onOuterRing || onSpoke) {
          setVox(g, bx + dx, 16 + dy, bz - 1, brassBright, MAT.BRASS);
          setVox(g, bx + dx, 16 + dy, bz, gildedBrass(bx + dx, 16 + dy, bz), MAT.BRASS);
        } else if (d <= 2.1) {
          setVox(g, bx + dx, 16 + dy, bz - 1, sapphire(bx + dx, 16 + dy, bz - 1), MAT.GLAZE);
        }
      }
    }
  }

  // 6. Grounded stepped brass & sapphire lectern corner shoes (y = 0..2, minY === 0!)
  for (const [fx0, fx1] of [[1, 7], [17, 26], [36, 42]]) {
    const fz = zCoverFn(Math.round((fx0 + fx1) * 0.5));
    boxVox(g, fx0, 0, Math.max(0, fz - 1), fx1, 2, Math.min(12, fz + 5), brassDark, MAT.BRASS);
    boxVox(g, fx0 + 1, 0, Math.max(0, fz), fx1 - 1, 1, Math.min(11, fz + 4), sapphire, MAT.GLAZE);
  }

  // 7. Radiant Cerulean Constellation Diagram inside the Engraved Meridian Ring + Outer Wing Stars!
  const pageZ = (x) => zPageFrontFn(x);
  // Central 7-star major constellation ("The Astral Crown") inside r <= 9
  const stars = [
    [15, 20],
    [18, 15],
    [21, 18],
    [25, 22],
    [28, 17],
    [24, 12],
    [19, 23],
  ];
  const links = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [0, 6], [6, 3], [2, 6],
  ];
  for (const [a, b] of links) {
    stampPageLine(g, stars[a][0], stars[a][1], stars[b][0], stars[b][1], pageZ, starOuter, MAT.EMISSIVE, 1, 2);
  }
  for (const [sx, sy] of stars) {
    stampPageNode(g, sx, sy, pageZ, starCore, MAT.EMISSIVE, 2, 2);
  }

  // Outer left & right wing polar star-chart cross-glyphs & constellation markers
  for (const wx of [6, 36]) {
    stampPageLine(g, wx, 23, wx + 1, 10, pageZ, starOuter, MAT.EMISSIVE, 1, 2);
    stampPageNode(g, wx - 1, 22, pageZ, starMid, MAT.EMISSIVE, 2, 2);
    stampPageNode(g, wx, 15, pageZ, starCore, MAT.EMISSIVE, 2, 2);
    stampPageNode(g, wx - 1, 9, pageZ, starMid, MAT.EMISSIVE, 2, 2);
  }
  // Subtle lower brass-and-cerulean declination arc bars on outer corners
  stampPageLine(g, 5, 26, 9, 26, pageZ, starMid, MAT.EMISSIVE, 1, 2);
  stampPageLine(g, 34, 26, 38, 26, pageZ, starMid, MAT.EMISSIVE, 1, 2);

  return {
    grid: g,
    gripVox: [21, 16, 2],
    tipVox: [21, 17, 10],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const GRIMOIRE_BUILDERS_B = Object.freeze({
  grm_silverwoods_verdant_bloom_codex: silverwoodsVerdantBloomCodex,
  grm_drow_umbral_eclipse_grimoire: drowUmbralEclipseGrimoire,
  grm_silver_spire_astral_starchart_folio: silverSpireAstralStarchartFolio,
});
