/**
 * @file src/content/packs/weapons_tools/elemental_grimoires_and_spell_focuses/grimoiresA.js
 * Museum-grade procedural micro-voxel builders for Elemental Grimoires 1 to 3:
 *   1. grm_cinder_pyromancy_ember_codex     (cinder_abyss_cult, fire school)
 *   2. grm_frostpeak_cryomancy_rime_tome    (marches_ironthorn, frost school)
 *   3. grm_copperanvil_stormcall_coil_folio (commonwealth_copperanvil, lightning school)
 *
 * Craft invariants:
 * - Strictly canonical materialKeys (<= 7 per asset -> drawCalls <= 7)
 * - Even grid dimensions with 2-vox boundary locks on X, Y, Z for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with solid >= 2-vox thick corner shoes/feet
 * - Bold 2-vox wide, 2-vox Z-deep glowing emissive_rune sigils surviving LOD1 pooling
 * - Zero Three.js imports, zero static fluids (NO magma!), zero matte_voxel fallbacks
 */

import {
  MAT,
  boxVox,
  copperPlatePainter,
  createScopedGrid,
  darken,
  discVox,
  line2Vox,
  makeOpenBookProfile,
  mixShade,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pStone,
  scorchedParchmentPainter,
  setVox,
  stampPageDisc,
  stampPageLine,
  stampPageNode,
  stampPageRing,
} from './grimoireHelpers.js';

// ============================================================================
// 1. grm_cinder_pyromancy_ember_codex (cinder_abyss_cult, fire, T3, vs=0.010m)
//    Occupied bounds: W=42 (0.420m), H=38 (0.380m), D=14 (0.140m) — 0.00% drift
// ============================================================================
function cinderPyromancyEmberCodex(vs) {
  const matKeys = [
    MAT.LEATHER,
    MAT.STEEL,
    MAT.BRASS,
    MAT.FABRIC,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(42, 38, 14, vs, matKeys);
  const cx = 20.5;
  const { zCoverFn, zPageFrontFn } = makeOpenBookProfile({
    cx,
    maxHalfW: 20.5,
    pageHalfW: 18.2,
    baseCoverZ: 2,
    wingLift: 3.6,
    pageBaseThick: 4.6,
    pageArch: 4.9,
    maxZ: 13,
  });

  const charredLeather = pLeather(0x28181a, 0.09);
  const leatherDark = darken(0x180e10, 0.88);
  const leatherEmberTrim = 0x521f1c;
  const iron = pMetal(0x3a3e46, 0.09);
  const ironBright = 0x626974;
  const ironDark = darken(0x202328, 0.86);
  const brass = pMetal(0xc98f2c, 0.08);
  const brassBright = 0xf4cf68;
  const brassDark = darken(0x7c5416, 0.84);
  const parchment = scorchedParchmentPainter(0xebd4a6, 0xc69658, 0x4d2a1c, cx, 18.0, 17.5, 13.5);
  const pageEdgeWarm = pFabric(0xc89a64, 0.08);
  const pageGutter = 0x8f6642;
  const crimsonSilk = pFabric(0x9e1b22, 0.08);
  const crimsonBright = 0xc92c34;
  const crimsonGold = 0xe8b948;

  const flameOuter = 0xe8480c;
  const flameMid = 0xff9a1a;
  const flameCore = 0xfff29a;

  // 1. Heavy iron-bound charred-leather open war-codex boards & spine (y = 2..33, x = 0..41)
  for (let y = 2; y <= 33; y += 1) {
    for (let x = 0; x <= 41; x += 1) {
      const adx = Math.abs(x - cx);
      const zc = zCoverFn(x);
      const isSpine = adx <= 2.8;
      const isOuterBorder = adx >= 18.8 || y <= 3 || y >= 32;
      const isCornerClasp = adx >= 14.5 && (y <= 8 || y >= 27);
      const isBandY = y === 7 || y === 15 || y === 21 || y === 28;

      if (isSpine) {
        const isRib = isBandY || y === 2 || y === 3 || y === 32 || y === 33;
        // Raised forged-iron spine ribs lock Z=0..1 cleanly!
        setVox(g, x, y, 0, isRib ? ironBright : ironDark, MAT.STEEL);
        setVox(g, x, y, 1, isRib ? iron(x, y, 1) : leatherDark, isRib ? MAT.STEEL : MAT.LEATHER);
        setVox(g, x, y, 2, isRib ? brass(x, y, 2) : charredLeather(x, y, 2), isRib ? MAT.BRASS : MAT.LEATHER);
        setVox(g, x, y, 3, leatherDark, MAT.LEATHER);
        setVox(g, x, y, 4, leatherDark, MAT.LEATHER);
      } else if (isCornerClasp) {
        setVox(g, x, y, zc, brassDark, MAT.BRASS);
        setVox(g, x, y, zc + 1, (adx >= 16.5 && (y <= 6 || y >= 29)) ? brassBright : brass(x, y, zc + 1), MAT.BRASS);
        // Iron rivets on corner clasp plates
        const isRivet = (Math.abs(adx - 16.5) < 0.8 || Math.abs(adx - 19.5) < 0.8) && (y === 4 || y === 31);
        if (isRivet) {
          setVox(g, x, y, zc, ironBright, MAT.STEEL);
          setVox(g, x, y, zc + 2, ironBright, MAT.STEEL);
        }
      } else if (isOuterBorder) {
        setVox(g, x, y, zc, ironDark, MAT.STEEL);
        setVox(g, x, y, zc + 1, iron(x, y, zc + 1), MAT.STEEL);
      } else {
        const isFrameLine = (Math.abs(adx - 13.5) < 0.7 && y >= 7 && y <= 28) || ((y === 7 || y === 28) && adx <= 13.8 && adx >= 5.0);
        setVox(g, x, y, zc, isFrameLine ? brassDark : leatherEmberTrim, isFrameLine ? MAT.BRASS : MAT.LEATHER);
        setVox(g, x, y, zc + 1, charredLeather(x, y, zc + 1), MAT.LEATHER);
      }

      // 2. Thick scorched parchment page blocks (y = 5..30, |x - cx| <= 18.0)
      if (adx <= 18.0 && y >= 5 && y <= 30) {
        const zBack = zc + 2;
        const zFront = zPageFrontFn(x);
        const isOuterEdge = adx >= 16.8 || y === 5 || y === 30;
        for (let z = zBack; z <= zFront; z += 1) {
          if (z === zFront) {
            setVox(g, x, y, z, adx <= 1.2 ? pageGutter : parchment(x, y, z), MAT.FABRIC);
          } else if (isOuterEdge) {
            const burntBand = (y === 5 || y === 30 || adx >= 17.5) && (z >= zFront - 2);
            setVox(g, x, y, z, burntBand ? leatherEmberTrim : pageEdgeWarm(x, y, z), MAT.FABRIC);
          } else {
            setVox(g, x, y, z, (y & 1) === 0 ? pageEdgeWarm(x, y, z) : pageGutter, MAT.FABRIC);
          }
        }
      }
    }
  }

  // Side heavy forged-iron & brass fore-edge book clasps locking X=0..1 and X=40..41 solidly
  for (const cyClasp of [11, 23]) {
    boxVox(g, 0, cyClasp, 5, 3, cyClasp + 2, 10, brass, MAT.BRASS);
    boxVox(g, 0, cyClasp, 8, 2, cyClasp + 2, 11, brassBright, MAT.BRASS);
    boxVox(g, 38, cyClasp, 5, 41, cyClasp + 2, 10, brass, MAT.BRASS);
    boxVox(g, 39, cyClasp, 8, 41, cyClasp + 2, 11, brassBright, MAT.BRASS);
  }

  // Rear (-Z) embossed brass sun-flame diamond medallions on both boards
  for (const bx of [10, 31]) {
    const bz = zCoverFn(bx);
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const man = Math.abs(dx) / 5 + Math.abs(dy) / 6;
        if (man <= 1.0 && man >= 0.62) {
          setVox(g, bx + dx, 18 + dy, bz - 1, brassBright, MAT.BRASS);
          setVox(g, bx + dx, 18 + dy, bz, brass, MAT.BRASS);
        } else if (man < 0.36) {
          setVox(g, bx + dx, 18 + dy, bz - 1, flameOuter, MAT.EMISSIVE);
          setVox(g, bx + dx, 18 + dy, bz, flameMid, MAT.EMISSIVE);
        }
      }
    }
  }

  // 3. Smooth curved open page surface reaching maxZ = 13 organically (zero rectangular patch!)
  const pageZ = (x) => zPageFrontFn(x);

  // 4. Grounded forged-iron corner claw-shoes (y = 0..2) locking minY === 0 across >= 2x2 pads
  for (const [sx0, sx1] of [[0, 5], [14, 17], [24, 27], [36, 41]]) {
    const sz = zCoverFn(Math.round((sx0 + sx1) * 0.5));
    boxVox(g, sx0, 0, Math.max(0, sz - 1), sx1, 2, Math.min(12, sz + 5), ironDark, MAT.STEEL);
    boxVox(g, sx0, 0, Math.max(0, sz), sx1, 1, Math.min(11, sz + 4), iron, MAT.STEEL);
    if (sx0 === 0 || sx1 === 41) {
      boxVox(g, sx0 === 0 ? 0 : 39, 1, sz + 1, sx0 === 0 ? 2 : 41, 2, sz + 4, brassBright, MAT.BRASS);
    }
  }
  // Solid iron base keel bridging spine to y=0..2
  boxVox(g, 18, 0, 1, 23, 2, 7, ironDark, MAT.STEEL);

  // 5. Arched iron & brass flame-crest crown tab atop the spine (y = 32..37, locking maxY = 37!)
  boxVox(g, 17, 32, 0, 24, 34, 6, iron, MAT.STEEL);
  boxVox(g, 18, 34, 1, 23, 35, 5, brass, MAT.BRASS);
  boxVox(g, 19, 35, 2, 22, 37, 5, brassBright, MAT.BRASS);
  boxVox(g, 20, 35, 2, 21, 37, 4, flameMid, MAT.EMISSIVE);
  // Flanking flame-horn lugs on upper spine
  line2Vox(g, [15, 32, 3], [16, 35, 3], ironBright, MAT.STEEL);
  line2Vox(g, [25, 32, 3], [24, 35, 3], ironBright, MAT.STEEL);

  // 6. Bold Crimson Silk Bookmark Tassel emerging from center gutter, grounded at y = 0..1!
  for (let y = 3; y <= 31; y += 1) {
    const gz = y >= 5 && y <= 30 ? zPageFrontFn(20) : 6;
    const col = (y === 31 || y === 5) ? crimsonGold : crimsonSilk(20, y, gz);
    const mat = (y === 31 || y === 5) ? MAT.BRASS : MAT.SILK;
    boxVox(g, 20, y, gz - 1, 21, y, gz, col, mat);
  }
  // Draped tassel tail cascading down front lip into grounded bell-tassel resting at y = 0..2
  boxVox(g, 19, 2, 7, 22, 5, 9, crimsonSilk, MAT.SILK);
  boxVox(g, 18, 0, 7, 23, 2, 10, crimsonBright, MAT.SILK);
  boxVox(g, 19, 2, 8, 22, 2, 10, crimsonGold, MAT.BRASS);

  // 7. Blazing Elemental Flame Sigil (Left Page) & Solar-Ember Ring Script (Right Page)
  // 2-vox wide, 2-vox Z-deep emissive_rune so sigils blaze crisply at BOTH LOD0 and LOD1!
  const lcx = 11.0;
  const lcy = 17.5;
  for (let y = 8; y <= 27; y += 1) {
    const t = (y - 8) / 19;
    const w = t < 0.34
      ? 2.2 + Math.sin((t / 0.34) * Math.PI * 0.5) * 3.8
      : Math.max(1.0, 6.0 * Math.pow(1 - (t - 0.34) / 0.66, 0.72));
    const sway = Math.sin(t * Math.PI * 1.6) * 0.9;
    const x0 = Math.round(lcx + sway - w);
    const x1 = Math.round(lcx + sway + w);
    for (let x = x0; x <= x1; x += 1) {
      if (x < 4 || x > 18) continue;
      const frac = Math.abs(x - (lcx + sway)) / Math.max(0.8, w);
      let col = flameMid;
      if (t < 0.14 || t > 0.84 || frac > 0.72) col = flameOuter;
      else if (t > 0.22 && t < 0.66 && frac < 0.42) col = flameCore;
      const zf = pageZ(x);
      setVox(g, x, y, zf, col, MAT.EMISSIVE);
      setVox(g, x, y, zf - 1, col, MAT.EMISSIVE);
    }
  }
  // Twin rising flame tongues flanking left-page main flame
  stampPageLine(g, 5, 13, 6, 21, pageZ, flameOuter, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 15, 13, 15, 22, pageZ, flameMid, MAT.EMISSIVE, 2, 2);
  // Crisp flame-base pyromancy underline bar
  stampPageLine(g, 6, 7, 15, 7, pageZ, flameOuter, MAT.EMISSIVE, 2, 2);

  // Right page: Clean concentric solar-ember arcane ring + crisp 4-point spark + runic bars
  const rcx = 30.5;
  const rcy = 19.5;
  stampPageRing(g, rcx, rcy, 4.4, 6.2, pageZ, (x, y) => ((x + y) & 2) === 0 ? flameMid : flameOuter, MAT.EMISSIVE, 0, 2);
  // Crisp centered 4-point flame star floating inside ring without crossing pillar clutter
  stampPageDisc(g, rcx, rcy, 2.3, pageZ, flameCore, MAT.EMISSIVE, 0, 2);
  stampPageNode(g, rcx - 1, rcy + 6, pageZ, flameMid, MAT.EMISSIVE, 2, 2);
  stampPageNode(g, rcx - 1, rcy - 8, pageZ, flameMid, MAT.EMISSIVE, 2, 2);
  stampPageNode(g, rcx - 8, rcy - 1, pageZ, flameOuter, MAT.EMISSIVE, 2, 2);
  stampPageNode(g, rcx + 6, rcy - 1, pageZ, flameOuter, MAT.EMISSIVE, 2, 2);
  // Clean twin glowing spell-script bars below solar circle
  stampPageLine(g, 25, 10, 35, 10, pageZ, flameMid, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 26, 7, 34, 7, pageZ, flameOuter, MAT.EMISSIVE, 2, 2);

  return {
    grid: g,
    gripVox: [20, 17, 2],
    tipVox: [20, 18, 10],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. grm_frostpeak_cryomancy_rime_tome (marches_ironthorn, frost, T3, vs=0.010m)
//    Occupied bounds: W=40 (0.400m), H=40 (0.400m), D=14 (0.140m) — 0.00% drift
// ============================================================================
function frostpeakCryomancyRimeTome(vs) {
  const matKeys = [
    MAT.GLAZE,
    MAT.STONE,
    MAT.STEEL,
    MAT.ICE,
    MAT.FABRIC,
    MAT.SILK,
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

  const glazedSlate = pGlaze(0x284e72, 0.08);
  const slateDark = pStone(0x1b2f45, 0.09);
  const silver = pMetal(0xbcc8d8, 0.07);
  const silverBright = 0xeaf2fa;
  const silverDark = darken(0x6e7b8e, 0.85);
  const iceDeep = 0x3b8ed6;
  const iceBright = 0x9ae2ff;
  const icePale = 0xdcf7ff;
  const vellum = scorchedParchmentPainter(0xd8e5f2, 0x9fb8d4, 0x5d7c9e, cx, 17.0, 18.0, 13.5);
  const vellumEdge = pFabric(0xb8cde0, 0.06);
  const vellumGutter = 0x7e9ab5;
  const frostSilk = pFabric(0x5292c8, 0.08);
  const frostOuter = 0x1a78f0;
  const frostMid = 0x58d4ff;
  const frostCore = 0xeafcff;

  // 1. Cathedral-arched glazed-slate & silver-clasped open frost tome (y = 2..34)
  for (let y = 2; y <= 34; y += 1) {
    for (let x = 2; x <= 37; x += 1) {
      const adx = Math.abs(x - cx);
      // Cathedral gothic pointed-arch upper silhouette curving upward toward spine
      const archLimitY = 30.5 + Math.max(0, 1 - adx / 18.0) * 4.5;
      if (y > archLimitY) continue;

      const zc = zCoverFn(x);
      const isSpine = adx <= 2.4;
      const isBorder = adx >= 16.5 || y <= 3 || y >= archLimitY - 1.8;
      const isClaspBand = y === 8 || y === 17 || y === 26;

      if (isSpine) {
        const isRib = isClaspBand || y <= 3 || y >= 33;
        setVox(g, x, y, 0, isRib ? silverBright : slateDark(x, y, 0), isRib ? MAT.STEEL : MAT.STONE);
        setVox(g, x, y, 1, isRib ? silver(x, y, 1) : glazedSlate(x, y, 1), isRib ? MAT.STEEL : MAT.GLAZE);
        setVox(g, x, y, 2, glazedSlate(x, y, 2), MAT.GLAZE);
        setVox(g, x, y, 3, slateDark(x, y, 3), MAT.STONE);
        setVox(g, x, y, 4, slateDark(x, y, 4), MAT.STONE);
      } else if (isBorder) {
        setVox(g, x, y, zc, silverDark, MAT.STEEL);
        setVox(g, x, y, zc + 1, isClaspBand ? silverBright : silver(x, y, zc + 1), MAT.STEEL);
      } else {
        setVox(g, x, y, zc, slateDark(x, y, zc), MAT.STONE);
        setVox(g, x, y, zc + 1, glazedSlate(x, y, zc + 1), MAT.GLAZE);
      }

      // 2. Cool pale blue-white vellum pages (y = 5..archLimitY-2.8)
      if (adx <= 16.0 && y >= 5 && y <= archLimitY - 2.8) {
        const zBack = zc + 2;
        const zFront = zPageFrontFn(x);
        const isOuterEdge = adx >= 15.0 || y === 5 || y >= archLimitY - 3.8;
        for (let z = zBack; z <= zFront; z += 1) {
          if (z === zFront) {
            setVox(g, x, y, z, adx <= 1.2 ? vellumGutter : vellum(x, y, z), MAT.FABRIC);
          } else if (isOuterEdge) {
            setVox(g, x, y, z, (z >= zFront - 1) ? silverBright : vellumEdge(x, y, z), (z >= zFront - 1) ? MAT.STEEL : MAT.FABRIC);
          } else {
            setVox(g, x, y, z, (y & 1) === 0 ? vellumEdge(x, y, z) : vellumGutter, MAT.FABRIC);
          }
        }
      }
    }
  }

  // Smooth curved open page surface reaching maxZ = 13 organically (zero rectangular patch!)
  const pageZ = (x) => zPageFrontFn(x);

  // 3. Signature crystalline icicle rim facets gripping outer cover edges (locking X=0..1 & 38..39!)
  for (const side of [0, 1]) {
    const ox = side === 0 ? 0 : 38;
    const ix = side === 0 ? 2 : 36;
    // Tall faceted side ice buttresses
    boxVox(g, ox, 6, 5, ox + 1, 14, 10, (x, y) => (y >= 12 ? icePale : iceBright), MAT.ICE);
    boxVox(g, ox, 18, 5, ox + 1, 28, 10, (x, y) => (y >= 24 ? icePale : iceDeep), MAT.ICE);
    // Silver clasp straps clamping icicle facets to the glazed-slate covers
    boxVox(g, ix, 8, 5, ix + 1, 11, 10, silverBright, MAT.STEEL);
    boxVox(g, ix, 21, 5, ix + 1, 24, 10, silverBright, MAT.STEEL);
    // Upper tapered crystalline side shards
    const sx = side === 0 ? 1 : 37;
    line2Vox(g, [sx, 27, 6], [side === 0 ? 3 : 35, 33, 6], iceBright, MAT.ICE);
  }

  // 4. Tapered central glacial-ice diamond spire crown crest (y = 32..39, locking maxY = 39!)
  boxVox(g, 16, 32, 1, 23, 34, 5, silver, MAT.STEEL);
  boxVox(g, 17, 34, 2, 22, 36, 5, iceDeep, MAT.ICE);
  boxVox(g, 18, 36, 2, 21, 38, 4, iceBright, MAT.ICE);
  boxVox(g, 19, 37, 2, 20, 39, 3, icePale, MAT.ICE);
  boxVox(g, 19, 35, 3, 20, 38, 4, frostCore, MAT.EMISSIVE);
  // Secondary tapered flanking crystal crown shards
  boxVox(g, 12, 32, 3, 14, 34, 5, iceDeep, MAT.ICE);
  boxVox(g, 13, 34, 3, 14, 36, 5, iceBright, MAT.ICE);
  boxVox(g, 25, 32, 3, 27, 34, 5, iceDeep, MAT.ICE);
  boxVox(g, 25, 34, 3, 26, 36, 5, iceBright, MAT.ICE);

  // 5. Rear (-Z) inlaid silver filigree & glacial diamond crystals
  for (const bx of [10, 29]) {
    const bz = zCoverFn(bx);
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const man = Math.abs(dx) / 4 + Math.abs(dy) / 6;
        if (man <= 1.0 && man >= 0.58) {
          setVox(g, bx + dx, 18 + dy, bz - 1, silverBright, MAT.STEEL);
          setVox(g, bx + dx, 18 + dy, bz, silver, MAT.STEEL);
        } else if (man < 0.58) {
          setVox(g, bx + dx, 18 + dy, bz - 1, iceBright, MAT.ICE);
          setVox(g, bx + dx, 18 + dy, bz, iceDeep, MAT.ICE);
        }
      }
    }
  }

  // 6. Grounded twin frost-iron pedestal shoes + glacial ice corner feet (y = 0..2, minY === 0!)
  for (const [fx0, fx1] of [[2, 7], [15, 24], [32, 37]]) {
    const fz = zCoverFn(Math.round((fx0 + fx1) * 0.5));
    boxVox(g, fx0, 0, Math.max(0, fz - 1), fx1, 2, Math.min(12, fz + 5), silverDark, MAT.STEEL);
    boxVox(g, fx0 + 1, 0, Math.max(0, fz), fx1 - 1, 1, Math.min(11, fz + 4), iceDeep, MAT.ICE);
  }
  // Frost-silver silk bookmark ribbon grounded cleanly into center foot
  for (let y = 1; y <= 32; y += 1) {
    const gz = y >= 5 && y <= 30 ? zPageFrontFn(19) : 6;
    boxVox(g, 19, y, gz - 1, 20, y, gz, (y <= 3 || y >= 31) ? silverBright : frostSilk(19, y, gz), (y <= 3 || y >= 31) ? MAT.STEEL : MAT.SILK);
  }

  // 7. Razor-sharp glacial-blue 6-pointed snowflake rune (Right Page) & frost-lance wards (Left Page)
  const rcx = 29.0;
  const rcy = 18.0;
  // Crisp symmetric vertical spine + 2 diagonal 60-degree crystal axes with forked tips!
  stampPageLine(g, rcx, rcy - 8, rcx, rcy + 8, pageZ, (px, py, t) => (Math.abs(t - 0.5) < 0.22 ? frostCore : frostMid), MAT.EMISSIVE, 2, 2);
  for (const sy of [-1, 1]) {
    stampPageLine(g, rcx - 6, rcy + sy * 4, rcx + 6, rcy - sy * 4, pageZ, (px, py, t) => (Math.abs(t - 0.5) < 0.22 ? frostCore : frostOuter), MAT.EMISSIVE, 2, 2);
  }
  // Forked arrowhead tips on upper & lower vertical crystal axis
  stampPageLine(g, rcx - 2, rcy + 5, rcx, rcy + 7, pageZ, frostMid, MAT.EMISSIVE, 1, 2);
  stampPageLine(g, rcx + 3, rcy + 5, rcx + 1, rcy + 7, pageZ, frostMid, MAT.EMISSIVE, 1, 2);
  stampPageLine(g, rcx - 2, rcy - 4, rcx, rcy - 6, pageZ, frostMid, MAT.EMISSIVE, 1, 2);
  stampPageLine(g, rcx + 3, rcy - 4, rcx + 1, rcy - 6, pageZ, frostMid, MAT.EMISSIVE, 1, 2);
  stampPageNode(g, rcx - 1, rcy - 1, pageZ, frostCore, MAT.EMISSIVE, 2, 2);

  // Left page: Twin vertical frost-lance rune spire + 3 crisp chevron ice wards
  const lcx = 10.0;
  stampPageLine(g, lcx, 9, lcx, 26, pageZ, (px, py, t) => (t > 0.3 && t < 0.7 ? frostCore : frostMid), MAT.EMISSIVE, 2, 2);
  for (const wy of [12, 18, 24]) {
    stampPageLine(g, lcx - 5, wy - 2, lcx, wy + 1, pageZ, frostOuter, MAT.EMISSIVE, 2, 2);
    stampPageLine(g, lcx + 5, wy - 2, lcx, wy + 1, pageZ, frostOuter, MAT.EMISSIVE, 2, 2);
  }
  stampPageNode(g, lcx - 1, 25, pageZ, frostCore, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 6, 7, 14, 7, pageZ, frostMid, MAT.EMISSIVE, 2, 2);

  return {
    grid: g,
    gripVox: [19, 18, 2],
    tipVox: [19, 18, 10],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. grm_copperanvil_stormcall_coil_folio (commonwealth_copperanvil, lightning, T3, vs=0.010m)
//    Occupied bounds: W=44 (0.440m), H=36 (0.360m), D=16 (0.160m) — 0.00% drift
// ============================================================================
function copperanvilStormcallCoilFolio(vs) {
  const matKeys = [
    MAT.BRASS,
    MAT.STONE,
    MAT.IRON,
    MAT.STEEL,
    MAT.GLAZE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(44, 36, 16, vs, matKeys);
  const cx = 21.5;

  const copper = copperPlatePainter(0xb8622e, 0xe49252, 0x743414);
  const copperBright = 0xe89c5e;
  const bronze = pMetal(0xc99438, 0.08);
  const brassBright = 0xf8db78;
  const slate = pStone(0x2c3442, 0.09);
  const slateDark = darken(0x1b2029, 0.88);
  const iron = pMetal(0x464e5a, 0.09);
  const ironDark = darken(0x262b32, 0.86);
  const steel = pMetal(0xb8c4d2, 0.07);
  const steelBright = 0xeef4fa;
  const porcelain = pGlaze(0x2a548a, 0.08);
  const arcOuter = 0xf09c0e;
  const arcMid = 0xffe44a;
  const arcCore = 0xffffd8;

  // Armored dwarven flat-angled twin plate folio (completely distinct from soft leather books!)
  const zPlateFront = (x) => {
    const adx = Math.abs(x - cx);
    return adx < 10 ? 9 : adx < 17 ? 10 : 11;
  };
  const zPlateBack = (x) => {
    const adx = Math.abs(x - cx);
    return adx < 10 ? 3 : adx < 17 ? 4 : 5;
  };

  // 1. Twin octagonal riveted slate-and-copper spell-plates (y = 3..29, x = 2..41)
  for (let y = 3; y <= 29; y += 1) {
    for (let x = 2; x <= 41; x += 1) {
      const adx = Math.abs(x - cx);
      // Chamfered dwarven octagonal corners on outer top/bottom
      if ((y <= 5 || y >= 27) && (x <= 5 || x >= 38)) continue;

      const zb = zPlateBack(x);
      const zf = zPlateFront(x);
      const isHinge = adx <= 2.2;
      const isCopperFrame = y <= 5 || y >= 27 || adx >= 15.8 || (adx >= 2.2 && adx <= 4.0);

      if (isHinge) {
        // Heavy bolted cylindrical iron & brass central hinge barrel
        const isKnuckle = (y >= 4 && y <= 8) || (y >= 13 && y <= 19) || (y >= 24 && y <= 28);
        for (let z = 1; z <= 9; z += 1) {
          setVox(g, x, y, z, isKnuckle ? iron(x, y, z) : bronze(x, y, z), isKnuckle ? MAT.IRON : MAT.BRASS);
        }
        continue;
      }

      for (let z = zb; z <= zf; z += 1) {
        if (isCopperFrame) {
          const isOuterBezel = z === zf || z === zb;
          setVox(
            g,
            x,
            y,
            z,
            isOuterBezel ? copper(x, y, z) : ironDark,
            isOuterBezel ? MAT.BRASS : MAT.IRON
          );
        } else {
          // Recessed dark dwarven slate engraved spell-plate core
          setVox(g, x, y, z, (z === zf || z === zb) ? slate(x, y, z) : slateDark, MAT.STONE);
        }
      }
      // Corner brass rivets along copper plate bezels
      if (((y === 5 || y === 27) && (x === 9 || x === 14 || x === 29 || x === 34)) || ((y === 10 || y === 22) && (x === 7 || x === 36))) {
        setVox(g, x, y, zf, brassBright, MAT.BRASS);
        setVox(g, x, y, zf + 1, brassBright, MAT.BRASS);
      }
    }
  }

  // 2. Twin Towering Coiled Bronze Capacitor Rods flanking outer wings (x = 1..6 & 37..42, y = 4..35!)
  for (const rodCx of [3.5, 39.5]) {
    const rodCz = 11.5;
    // Lower & upper steel-and-iron mounting clamps linking rods solidly into the slate spell-plates
    boxVox(g, Math.round(rodCx - 2.5), 4, 7, Math.round(rodCx + 2.5), 8, 14, iron, MAT.IRON);
    boxVox(g, Math.round(rodCx - 2.5), 24, 7, Math.round(rodCx + 2.5), 28, 14, iron, MAT.IRON);

    for (let y = 2; y <= 35; y += 1) {
      if (y <= 3) {
        // Grounded capacitor pedestal flange reaching y=0..3 below!
        discVox(g, rodCx, y, rodCz, 3.2, 3.2, ironDark, MAT.IRON);
      } else if (y <= 29) {
        // Alternating coiled bronze wire rings + cobalt porcelain insulator discs
        const cycle = y % 4;
        const isCoil = cycle === 0 || cycle === 1;
        const r = isCoil ? 3.2 : 2.3;
        const col = isCoil ? ((y % 8 < 4) ? bronze : copperBright) : porcelain;
        const mat = isCoil ? MAT.BRASS : MAT.GLAZE;
        discVox(g, rodCx, y, rodCz, r, r, col, mat);
      } else if (y <= 32) {
        // Tapered steel collector neck collar
        discVox(g, rodCx, y, rodCz, 2.8, 2.8, y === 31 ? brassBright : steel, y === 31 ? MAT.BRASS : MAT.STEEL);
      } else {
        // Blazing pale-gold electrode dome tips (y = 33..35, locking maxY = 35!)
        discVox(g, rodCx, y, rodCz, y === 35 ? 1.8 : 2.6, y === 35 ? 1.8 : 2.6, y === 34 ? arcCore : arcMid, MAT.EMISSIVE);
      }
    }
    // Side brass terminal lugs locking X=0..1 and X=42..43 across 2x2x2 cells!
    const lx0 = rodCx < 10 ? 0 : 42;
    boxVox(g, lx0, 14, 10, lx0 + 1, 18, 13, brassBright, MAT.BRASS);
    boxVox(g, lx0 === 0 ? 1 : 41, 15, 11, lx0 === 0 ? 2 : 42, 17, 12, iron, MAT.IRON);
    // Solid front brass capacitor busbar strips extending forward to Z=14..15 cleanly!
    boxVox(g, Math.round(rodCx - 1.5), 9, 13, Math.round(rodCx + 0.5), 23, 15, copperBright, MAT.BRASS);
  }

  // 3. Solid Grounded Bolted Cast-Iron Base Bumper Feet (y = 0..3, minY === 0!)
  boxVox(g, 1, 0, 7, 7, 3, 14, ironDark, MAT.IRON);
  boxVox(g, 36, 0, 7, 42, 3, 14, ironDark, MAT.IRON);
  boxVox(g, 15, 0, 2, 28, 3, 9, iron, MAT.IRON);
  boxVox(g, 19, 1, 2, 24, 2, 10, brassBright, MAT.BRASS);

  // 4. Rear (-Z) Dwarven Steel Gear-Tooth Relief Medallion & Off-Hand D-Grip Handle (locking Z=0..1!)
  for (let y = 9; y <= 23; y += 1) {
    for (let x = 14; x <= 29; x += 1) {
      const d = Math.hypot(x - cx, y - 16);
      if (d <= 7.2 && d >= 4.2) {
        const ang = Math.atan2(y - 16, x - cx);
        const tooth = Math.sin(ang * 8) > 0.25;
        if (tooth || d <= 6.0) {
          setVox(g, x, y, 1, bronze(x, y, 1), MAT.BRASS);
          setVox(g, x, y, 2, steel(x, y, 2), MAT.STEEL);
        }
      }
    }
  }
  // Sturdy rear iron D-grip bar spanning behind central hinge barrel (Z=0..1)
  boxVox(g, 20, 10, 0, 23, 22, 1, iron, MAT.IRON);
  boxVox(g, 19, 11, 0, 24, 13, 2, brassBright, MAT.BRASS);
  boxVox(g, 19, 19, 0, 24, 21, 2, brassBright, MAT.BRASS);
  // Horizontal copper cooling fins on rear wings
  for (const ry of [9, 16, 23]) {
    boxVox(g, 7, ry, 3, 15, ry + 1, 4, iron, MAT.IRON);
    boxVox(g, 28, ry, 3, 36, ry + 1, 4, iron, MAT.IRON);
  }

  // 5. Blazing Pale-Gold Electric Arc Glyph across the Central Engraved Slate Plate!
  const plateZ = (x) => zPlateFront(x);
  // Central engraved bronze capacitor ring straddling the plate gap
  stampPageRing(g, cx, 16, 5.2, 7.0, plateZ, (x, y) => ((x + y) & 1) === 0 ? steelBright : brassBright, MAT.BRASS, 1, 2);

  // Horizontal crackling electric arc jumping straight from LEFT capacitor rod -> central ring -> RIGHT capacitor rod!
  const arcPts = [
    [5, 16], [9, 19], [13, 14], [17, 18], [21, 16], [26, 14], [30, 19], [34, 15], [38, 16],
  ];
  for (let i = 0; i < arcPts.length - 1; i += 1) {
    stampPageLine(g, arcPts[i][0], arcPts[i][1], arcPts[i + 1][0], arcPts[i + 1][1], plateZ, (px, py, t) => {
      return t > 0.25 && t < 0.75 ? arcCore : arcMid;
    }, MAT.EMISSIVE, 2, 2);
  }

  // Left-wing blazing vertical lightning bolt rune
  stampPageLine(g, 12, 24, 9, 17, plateZ, arcMid, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 9, 17, 14, 17, plateZ, arcCore, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 14, 17, 11, 8, plateZ, arcOuter, MAT.EMISSIVE, 2, 2);

  // Right-wing blazing inverted lightning bolt rune
  stampPageLine(g, 31, 24, 28, 17, plateZ, arcMid, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 28, 17, 33, 17, plateZ, arcCore, MAT.EMISSIVE, 2, 2);
  stampPageLine(g, 33, 17, 30, 8, plateZ, arcOuter, MAT.EMISSIVE, 2, 2);

  // Central crackling spark core right at the hinge focus node
  stampPageDisc(g, cx, 16, 2.5, plateZ, (x, y, d) => (d <= 1.2 ? arcCore : arcMid), MAT.EMISSIVE, 1, 2);

  return {
    grid: g,
    gripVox: [21, 16, 1],
    tipVox: [21, 16, 10],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const GRIMOIRE_BUILDERS_A = Object.freeze({
  grm_cinder_pyromancy_ember_codex: cinderPyromancyEmberCodex,
  grm_frostpeak_cryomancy_rime_tome: frostpeakCryomancyRimeTome,
  grm_copperanvil_stormcall_coil_folio: copperanvilStormcallCoilFolio,
});
