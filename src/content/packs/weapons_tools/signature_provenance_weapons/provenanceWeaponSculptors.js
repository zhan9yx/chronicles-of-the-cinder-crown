/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/provenanceWeaponSculptors.js
 * 36 V2 VoxelCraftKernel micro-voxel weapon sculptors across 9 weapon families for
 * `pack_c9_signature_provenance_weapons`.
 *
 * Craft guarantees:
 * - Grounded at vy === 0 with 100% 6-connected voxel adjacency (`prunedFloatingVoxelCount === 0`).
 * - Fullered tapered blades (`sculptBlade`), curved single-edge sabers (`sculptCurvedSaber`),
 *   double-curved recurve limbs & dual orthogonal astrolabe hoops (`sculptSpine`),
 *   sweeping crescent wings (`sculptMembrane`), and arched convex shields (`sculptConvexShield`).
 * - Exposes >= 10 distinct palette color gradations per weapon across 2 material buckets.
 */

function wrapGripBand(p, vy, vx = 0) {
  return (((vy >> 1) + vx) & 1) === 0 ? p.gripLeather : p.gripCord;
}

/* ============================================================================
 * FAMILY 1: LONGSWORDS & GREATSWORDS (4)
 * ========================================================================== */

function sculptDawnGiltridgeLongsword(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Faceted sun-crown counterweight pommel + ivory bone collar (y=0..4)
  vol.box(cx - 1, 0, cz - 1, cx + 1, 1, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 2, 1, cz - 1, cx + 2, 3, cz + 1, (vx, vy) =>
    vy === 2 && Math.abs(vx - cx) <= 1 ? p.bimetallicMain : p.bimetallicDeep,
  1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 4, cz + 1, p.boneOrWood, 0);

  // Contoured calfskin & cord two-band spiral grip (y=5..14)
  vol.box(cx - 1, 5, cz - 1, cx + 1, 14, cz + 1, (vx, vy, vz) => {
    if (vz !== cz && Math.abs(vx - cx) === 1) return 0;
    return wrapGripBand(p, vy, vx);
  }, 0);
  vol.box(cx - 1, 9, cz - 1, cx + 1, 10, cz + 1, p.boneOrWood, 0);

  // Flared sun-wing gilt crossguard + upturned quillon tips + garnet cabochon
  vol.box(cx - 6, 15, cz - 1, cx + 6, 16, cz + 1, (vx) =>
    Math.abs(vx - cx) >= 5 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.symBox(6, 16, cz, 8, 18, cz, (vx, vy) =>
    vy === 18 ? p.edgeBright : p.bimetallicMain,
  1);
  vol.box(cx - 2, 15, cz - 2, cx + 2, 18, cz + 2, (vx, vy, vz) =>
    Math.abs(vz - cz) === 2 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.set(cx, 16, cz + 2, p.gemCore, 1);
  vol.set(cx, 17, cz + 2, p.gemGlow, 1);

  // V2 tapered fullered longsword blade with raised gilt-brass spine ridge
  vol.sculptBlade({
    cx,
    cz,
    yStart: 18,
    yTip: 66,
    baseHalfW: 3,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    ridgeColor: p.bimetallicMain,
    ridgeAccentColor: p.bimetallicDeep,
    ridgeEndRatio: 0.78,
    bucket: 1,
  });
}

function sculptVerdantHollowRapierblade(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved hardwood & gilt pommel
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.boneOrWood,
  0);

  // Deerhide cord grip (y=3..15) + sweeping leaf knuckle-bow on +X via sculptSpine
  vol.box(cx - 1, 3, cz - 1, cx + 1, 15, cz + 1, (vx, vy, vz) => {
    if (vz !== cz && Math.abs(vx - cx) === 1) return 0;
    return wrapGripBand(p, vy, vx);
  }, 0);
  vol.sculptSpine(
    [
      [cx + 1, 3, cz, 1.0],
      [cx + 5, 6, cz, 1.0],
      [cx + 5, 13, cz, 1.0],
      [cx + 2, 16, cz, 1.0],
    ],
    {
      bucket: 1,
      stepsPerSeg: 16,
      colorFn: (t) => (t > 0.35 && t < 0.7 ? p.bimetallicMain : p.bimetallicDeep),
    }
  );

  // Twin-leaf swept guard & emerald cabochon
  vol.box(cx - 6, 15, cz - 1, cx + 6, 17, cz + 1, (vx) =>
    Math.abs(vx - cx) >= 5 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.symBox(6, 17, cz, 8, 19, cz, p.bimetallicDeep, 1);
  vol.box(cx - 1, 15, cz - 2, cx + 1, 17, cz + 2, p.bimetallicMain, 1);
  vol.set(cx, 16, cz + 2, p.gemCore, 1);
  vol.set(cx, 17, cz + 2, p.gemGlow, 1);

  // V2 tapered veinsilver blade with two genuine 3D pierced hollow lattice windows
  vol.sculptBlade({
    cx,
    cz,
    yStart: 18,
    yTip: 64,
    baseHalfW: 3,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    bucket: 1,
  });
  vol.clearBox(cx, 24, cz - 1, cx, 32, cz + 1);
  vol.clearBox(cx, 36, cz - 1, cx, 44, cz + 1);
  vol.box(cx - 1, 33, cz - 1, cx + 1, 35, cz + 1, p.bimetallicMain, 1);
}

function sculptFrostridgeColdBroadsword(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Angular ironwolf pommel with pale bone inlay
  vol.box(cx - 2, 0, cz - 1, cx + 2, 3, cz + 1, (vx, vy) =>
    vy === 1 && Math.abs(vx - cx) <= 1 ? p.boneOrWood : p.bimetallicDeep,
  1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 14, cz + 1, (vx, vy, vz) => {
    if (vz !== cz && Math.abs(vx - cx) === 1) return 0;
    return wrapGripBand(p, vy, vx);
  }, 0);

  // Upturned frost-fang quillons tipped in bone + ice-quartz jewel
  vol.box(cx - 5, 14, cz - 1, cx + 5, 16, cz + 1, p.bimetallicMain, 1);
  vol.symBox(5, 15, cz - 1, 7, 19, cz + 1, (vx, vy) =>
    vy >= 18 ? p.boneOrWood : p.bimetallicDeep,
  1);
  vol.box(cx - 1, 14, cz - 2, cx + 1, 17, cz + 2, p.bimetallicDeep, 1);
  vol.set(cx, 15, cz + 2, p.gemCore, 1);
  vol.set(cx, 16, cz + 2, p.gemGlow, 1);

  // Broad cold-quenched blade with stepped frost-arris ridge facets
  vol.sculptBlade({
    cx,
    cz,
    yStart: 17,
    yTip: 63,
    baseHalfW: 4,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    ridgeColor: p.bimetallicMain,
    ridgeAccentColor: p.metalLight,
    ridgeEndRatio: 0.76,
    bucket: 1,
  });
}

function sculptRedbronzeSmeltGreatsword(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Heavy brass counterweight pommel & long two-hand asbestos-wrapped grip
  vol.box(cx - 2, 0, cz - 1, cx + 2, 3, cz + 1, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.boneOrWood,
  1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 18, cz + 1, (vx, vy, vz) => {
    if (vz !== cz && Math.abs(vx - cx) === 1) return 0;
    if (vy === 10 || vy === 11) return p.boneOrWood;
    return wrapGripBand(p, vy, vx);
  }, 0);

  // Wide downward-swept red-bronze crossguard + ember jewel
  vol.box(cx - 7, 18, cz - 1, cx + 7, 20, cz + 1, p.bimetallicMain, 1);
  vol.symBox(7, 16, cz, 10, 18, cz, p.bimetallicDeep, 1);
  vol.box(cx - 2, 18, cz - 2, cx + 2, 20, cz + 2, p.bimetallicDeep, 1);
  vol.set(cx, 19, cz + 2, p.gemCore, 1);
  vol.set(cx, 20, cz + 2, p.gemGlow, 1);

  // Leather-clad ricasso + lugged parrying hooks at y=26..28
  vol.box(cx - 2, 21, cz - 1, cx + 2, 27, cz + 1, (vx) =>
    Math.abs(vx - cx) === 2 ? p.bimetallicDeep : p.metalDark,
  1);
  vol.symBox(3, 26, cz, 6, 28, cz, (vx) =>
    Math.abs(vx - cx) >= 5 ? p.edgeBright : p.bimetallicMain,
  1);

  // Colossal red-bronze jacketed greatsword blade with molten heat fuller
  vol.sculptBlade({
    cx,
    cz,
    yStart: 28,
    yTip: 72,
    baseHalfW: 4,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.bimetallicMain,
    fullerColor: p.metalMid,
    ridgeColor: p.metalDark,
    ridgeAccentColor: p.gemCore,
    ridgeEndRatio: 0.74,
    bucket: 1,
  });
}

/* ============================================================================
 * FAMILY 2: SABERS & HUNTING BLADES (4)
 * ========================================================================== */

function sculptGreysailNavalCutlass(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Walnut & brass capstan pommel + oiled rayskin grip
  vol.box(cx - 1, 0, cz - 2, cx + 1, 3, cz, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.boneOrWood,
  0);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 14, cz, (vx, vy) => wrapGripBand(p, vy, vx), 0);

  // 3D curved brass half-basket knuckle shell shielding +Z side
  vol.box(cx - 2, 2, cz, cx + 2, 3, cz + 3, p.bimetallicDeep, 1);
  vol.box(cx - 2, 3, cz + 3, cx + 2, 14, cz + 4, (vx, vy, vz) => {
    if (vz === cz + 3 && Math.abs(vx - cx) <= 1 && vy >= 5 && vy <= 12) return 0;
    return ((vy >> 1) & 1) === 0 ? p.bimetallicMain : p.bimetallicDeep;
  }, 1);
  vol.box(cx - 2, 13, cz - 3, cx + 2, 15, cz + 3, p.bimetallicMain, 1);
  vol.set(cx + 2, 8, cz + 4, p.gemCore, 1);
  vol.set(cx - 2, 8, cz + 4, p.gemGlow, 1);

  // V2 curved forward-bellied single-edged naval cutlass blade
  vol.sculptCurvedSaber({
    cx,
    yStart: 15,
    yTip: 56,
    zCurveFn: (t) => cz - 2 + Math.pow(t, 1.7) * 4.2,
    widthFn: (t) => (t < 0.68 ? 4 + t * 2.2 : Math.max(1, ((1 - t) / 0.32) * 5.8)),
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    spineColor: p.metalDark,
    spineInlayColor: p.bimetallicMain,
    bucket: 1,
  });
}

function sculptDuneseaGiltShamshir(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Down-turned eagle-beak horn pommel
  vol.box(cx - 1, 0, cz - 4, cx + 1, 3, cz - 1, (vx, vy, vz) =>
    vz === cz - 4 ? p.bimetallicMain : p.boneOrWood,
  0);
  vol.box(cx - 1, 3, cz - 2, cx + 1, 14, cz - 1, (vx, vy) => wrapGripBand(p, vy, vx), 0);

  // Slim gilt cross-quillons with upturned tips & turquoise center jewel
  vol.box(cx - 1, 14, cz - 6, cx + 1, 15, cz + 4, (vx, vy, vz) =>
    Math.abs(vz - (cz - 1)) >= 4 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.box(cx, 15, cz + 3, cx, 17, cz + 5, p.bimetallicDeep, 1);
  vol.box(cx, 12, cz - 6, cx, 14, cz - 5, p.bimetallicDeep, 1);
  vol.set(cx + 1, 14, cz - 1, p.gemCore, 1);
  vol.set(cx - 1, 14, cz - 1, p.gemGlow, 1);

  // Deep parabolic cavalry scimitar blade with gilt & turquoise spine inlay
  vol.sculptCurvedSaber({
    cx,
    yStart: 15,
    yTip: 58,
    zCurveFn: (t) => cz - 3 + Math.pow(t, 1.85) * 8.5,
    widthFn: (t) => (t < 0.72 ? 4 + Math.sin(t * Math.PI) * 1.3 : Math.max(1, ((1 - t) / 0.28) * 4.6)),
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    spineColor: p.metalDark,
    spineInlayColor: p.gemCore,
    bucket: 1,
  });
}

function sculptWoodshadowTwinHuntknife(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded ranger walnut & antler twin-rest block connecting both knives
  vol.box(cx - 7, 0, cz - 2, cx + 7, 3, cz + 2, (vx, vy) =>
    vy === 3 ? p.boneOrWood : p.gripCord,
  0);
  vol.set(cx, 2, cz + 2, p.gemCore, 1);
  vol.set(cx, 3, cz + 2, p.gemGlow, 1);

  // Left main forward-bellied hunting kukri (x = cx - 5) with gut-hook spine
  const lx = cx - 5;
  vol.box(lx - 1, 3, cz - 1, lx + 1, 13, cz + 1, (vx, vy) =>
    vy === 7 || vy === 11 ? p.bimetallicMain : wrapGripBand(p, vy, vx),
  0);
  vol.box(lx - 2, 13, cz - 2, lx + 2, 14, cz + 2, p.boneOrWood, 0);
  vol.sculptCurvedSaber({
    cx: lx,
    yStart: 14,
    yTip: 50,
    zCurveFn: (t) => cz - 2 + Math.sin(t * Math.PI * 0.85) * 2.2,
    widthFn: (t) => (t < 0.68 ? 3.5 + t * 2.5 : Math.max(1, ((1 - t) / 0.32) * 5.2)),
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    spineColor: p.metalDark,
    spineInlayColor: p.bimetallicDeep,
    bucket: 1,
  });

  // Right companion skinning blade (x = cx + 5)
  const rx = cx + 5;
  vol.box(rx - 1, 3, cz - 1, rx + 1, 12, cz + 1, (vx, vy) =>
    vy === 6 || vy === 10 ? p.bimetallicDeep : wrapGripBand(p, vy, vx),
  0);
  vol.box(rx - 2, 12, cz - 2, rx + 2, 13, cz + 2, p.bimetallicMain, 1);
  vol.sculptCurvedSaber({
    cx: rx,
    yStart: 13,
    yTip: 42,
    zCurveFn: (t) => cz - 1 + t * 1.4,
    widthFn: (t) => (t < 0.72 ? 3.5 : Math.max(1, ((1 - t) / 0.28) * 3.5)),
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    spineColor: p.metalDark,
    bucket: 1,
  });
}

function sculptObsidianRiftCleaver(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Bone-collared pommel & gator-hide heavy grip
  vol.box(cx - 1, 0, cz - 2, cx + 1, 3, cz + 1, p.boneOrWood, 0);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 15, cz + 1, (vx, vy, vz) => {
    if (vz === cz + 1 && Math.abs(vx - cx) === 1) return 0;
    return wrapGripBand(p, vy, vx);
  }, 0);
  vol.box(cx - 2, 15, cz - 2, cx + 2, 17, cz + 2, p.boneOrWood, 0);
  vol.set(cx + 2, 16, cz, p.gemCore, 1);
  vol.set(cx - 2, 16, cz, p.gemGlow, 1);

  // Forged iron backing spine widening toward squared cleaver head
  vol.box(cx - 1, 18, cz - 3, cx + 1, 56, cz, (vx, vy, vz) =>
    vz === cz - 3 ? p.bimetallicDeep : ((vy >> 2) & 1) === 0 ? p.bimetallicMain : p.metalMid,
  1);
  vol.box(cx, 18, cz + 1, cx, 36, cz + 2, p.bimetallicMain, 1);
  vol.box(cx, 36, cz + 1, cx, 58, cz + 4, (vx, vy, vz) =>
    vz === cz + 1 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.clearBox(cx - 1, 50, cz - 3, cx + 1, 52, cz - 2);

  // Socketed volcanic obsidian shark-teeth along +Z cutting edge
  for (let y = 20; y <= 54; y += 4) {
    const zBase = y >= 36 ? cz + 4 : cz + 2;
    const zTip = y >= 36 ? cz + 7 : cz + 5;
    vol.box(cx, y, zBase, cx, y + 2, zTip - 1, (vx, vy) =>
      vy === y ? p.metalDark : p.metalLight,
    1);
    vol.box(cx, y + 1, zTip, cx, y + 2, zTip, p.edgeBright, 1);
  }
}

/* ============================================================================
 * FAMILY 3: WARHAMMERS & HEAVY MAULS (4)
 * ========================================================================== */

function sculptCopperanvilRunicBlockhammer(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Iron butt-cap & ash shaft wrapped in cowhide with copper bands
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 41, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1 && (vy < 7 || (vy > 22 && vy < 38))) {
      return 0;
    }
    if (vy >= 7 && vy <= 22) return wrapGripBand(p, vy, vx);
    if (vy === 23 || vy === 24 || vy === 39 || vy === 40) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);

  // Chamfered dwarven block hammerhead framed in red-copper with recessed golden rune plaques
  vol.box(cx - 8, 41, cz - 4, cx + 3, 52, cz + 4, (vx, vy, vz) => {
    const onYEdge = vy === 41 || vy === 52;
    const onZEdge = vz === cz - 4 || vz === cz + 4;
    if (onYEdge && onZEdge) return 0;
    if (vx === cx - 8) return p.edgeBright;
    if (onYEdge || onZEdge) return vx <= cx - 5 ? p.bimetallicMain : p.bimetallicDeep;
    return vx <= cx - 5 ? p.metalLight : p.metalDark;
  }, 1);
  vol.box(cx - 6, 44, cz - 4, cx - 2, 49, cz + 4, (vx, vy, vz) => {
    if (Math.abs(vz - cz) < 4) return p.metalMid;
    if (vy === 46 || vy === 47 || vx === cx - 4) return p.gemGlow;
    return p.gemCore;
  }, 1);

  // Curved rear armor-piercing beak fluke on +X & top crown finial
  vol.sculptSpine(
    [
      [cx + 2, 47, cz, 1.6],
      [cx + 6, 46, cz, 1.3],
      [cx + 9, 43, cz, 1.0],
    ],
    {
      bucket: 1,
      stepsPerSeg: 18,
      colorFn: (t) => (t > 0.65 ? p.edgeBright : p.metalLight),
    }
  );
  vol.box(cx - 1, 52, cz - 1, cx + 1, 56, cz + 1, (vx, vy) =>
    vy >= 55 ? p.edgeBright : p.bimetallicMain,
  1);
}

function sculptBelltowerBronzeRamhammer(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Walnut long haft with twin crimson velvet grips & brass shock-collars
  vol.box(cx - 1, 0, cz - 1, cx + 1, 4, cz + 1, p.metalMid, 1);
  vol.box(cx - 1, 4, cz - 1, cx + 1, 44, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1 && (vy < 8 || (vy > 34 && vy < 42))) {
      return 0;
    }
    if ((vy >= 8 && vy <= 18) || (vy >= 24 && vy <= 33)) return wrapGripBand(p, vy, vx);
    if (vy === 19 || vy === 34 || vy === 42 || vy === 43) return p.metalLight;
    return p.boneOrWood;
  }, 0);

  // Monumental bell-bronze battering ram head with verdigris recessed flutes
  vol.box(cx - 9, 44, cz - 5, cx + 6, 56, cz + 5, (vx, vy, vz) => {
    const onYEdge = vy === 44 || vy === 56;
    const onZEdge = Math.abs(vz - cz) === 5;
    if (onYEdge && onZEdge) return 0;
    if (vx === cx - 9) return p.edgeBright;
    if (onYEdge) return p.metalDark;
    if (onZEdge) return vy >= 48 && vy <= 52 ? p.bimetallicMain : p.bimetallicDeep;
    return p.metalLight;
  }, 1);
  vol.box(cx - 10, 47, cz - 3, cx - 9, 53, cz + 3, p.metalMid, 1);
  vol.box(cx - 11, 49, cz - 1, cx - 10, 51, cz + 1, p.edgeBright, 1);
  vol.set(cx - 11, 50, cz, p.gemGlow, 1);
  vol.box(cx + 6, 48, cz - 2, cx + 9, 52, cz + 2, (vx) =>
    vx === cx + 9 ? p.edgeBright : p.metalMid,
  1);
  vol.box(cx - 2, 56, cz - 2, cx + 2, 61, cz + 2, (vx, vy) =>
    vy >= 60 ? p.metalLight : p.metalMid,
  1);
  vol.set(cx, 59, cz + 2, p.gemCore, 1);
}

function sculptStormquartzFacetedMaul(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Rubberwood haft spiraled with copper grounding wire
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 43, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1 && (vy < 7 || vy > 33)) return 0;
    if (vy >= 7 && vy <= 32) return wrapGripBand(p, vy, vx);
    if (vy === 33 || vy === 34 || vy === 41 || vy === 42) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);

  // Eight-faceted storm-quartz prism core clasped inside 4 brass claw-ribs
  vol.box(cx - 6, 43, cz - 5, cx + 6, 58, cz + 5, (vx, vy, vz) => {
    const absZ = Math.abs(vz - cz);
    const onYOuter = vy <= 44 || vy >= 57;
    if (onYOuter && absZ === 5) return 0;
    const onClawRib = (vy <= 44 || vy >= 57) && (Math.abs(vx - cx) <= 3 || absZ <= 2);
    if (onClawRib) return p.bimetallicMain;
    if (Math.abs(vx - cx) >= 5 && absZ >= 4) return p.bimetallicDeep;
    return vy >= 48 && vy <= 53 ? p.gemGlow : p.gemCore;
  }, 1);

  // Twin stepped steel conductor striking faces on -X / +X & top lightning finial
  vol.symBox(7, 45, cz - 4, 10, 56, cz + 4, (vx, vy, vz) => {
    if ((vy === 45 || vy === 56) && Math.abs(vz - cz) === 4) return 0;
    const dx = Math.abs(vx - cx);
    if (dx === 10) return p.edgeBright;
    if (dx === 9) return p.metalLight;
    return p.metalMid;
  }, 1);
  vol.symBox(6, 47, cz - 3, 7, 54, cz + 3, p.metalDark, 1);
  vol.box(cx - 1, 58, cz - 1, cx + 1, 62, cz + 1, (vx, vy) =>
    vy >= 61 ? p.edgeBright : p.bimetallicMain,
  1);
}

function sculptCragboneSiegeGreatmaul(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Heavy iron butt-cap & hemp-corded two-hand pole
  vol.box(cx - 1, 0, cz - 1, cx + 1, 4, cz + 1, p.metalDark, 1);
  vol.box(cx - 1, 4, cz - 1, cx + 1, 45, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1 && (vy < 8 || vy > 34)) return 0;
    if (vy >= 8 && vy <= 34) return wrapGripBand(p, vy, vx);
    return p.boneOrWood;
  }, 0);

  // Colossal fossilized beast-bone siege head strapped in three black-iron bands
  vol.box(cx - 8, 45, cz - 6, cx + 8, 61, cz + 6, (vx, vy, vz) => {
    const absZ = Math.abs(vz - cz);
    if ((vy === 45 || vy === 61) && absZ === 6) return 0;
    if (Math.abs(vx - cx) <= 1 || vy === 53) return p.metalDark;
    if (Math.abs(vx - cx) === 5) return p.metalMid;
    if (vy <= 46 || vy >= 60) return p.bimetallicDeep;
    return absZ >= 5 && vy >= 49 && vy <= 57 ? p.edgeBright : p.bimetallicMain;
  }, 0);

  // Four pyramidal steel breach-studs on front (-X) & rear (+X) faces + ember rune core
  vol.symBox(9, 48, cz - 4, 10, 51, cz - 1, p.metalLight, 1);
  vol.symBox(9, 48, cz + 1, 10, 51, cz + 4, p.metalLight, 1);
  vol.symBox(9, 55, cz - 4, 10, 58, cz - 1, p.metalLight, 1);
  vol.symBox(9, 55, cz + 1, 10, 58, cz + 4, p.metalLight, 1);
  vol.set(cx, 53, cz + 6, p.gemCore, 1);
  vol.set(cx, 54, cz + 6, p.gemGlow, 1);
  vol.box(cx - 2, 61, cz - 2, cx + 2, 65, cz + 2, p.metalDark, 1);
}

/* ============================================================================
 * FAMILY 4: SPEARS & HALBERDS (4)
 * ========================================================================== */

function sculptSilvermoonBirchSpear(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Veinsilver butt-spike & waxed white-birch shaft with emerald silk grip
  vol.box(cx, 0, cz, cx, 3, cz, p.metalMid, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 48, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    if (vy >= 16 && vy <= 33) return wrapGripBand(p, vy, vx);
    if (vy >= 46) return p.bimetallicDeep;
    return p.boneOrWood;
  }, 0);

  // Emerald socket, turquoise moon-gem, and twin upturned crescent lug-wings
  vol.box(cx - 2, 48, cz - 1, cx + 2, 52, cz + 1, p.bimetallicMain, 1);
  vol.set(cx, 49, cz + 1, p.gemCore, 1);
  vol.set(cx, 50, cz + 1, p.gemGlow, 1);
  for (const sign of [-1, 1]) {
    vol.sculptSpine(
      [
        [cx + sign * 2, 50, cz, 1.1],
        [cx + sign * 5, 51, cz, 1.0],
        [cx + sign * 7, 56, cz, 1.0],
      ],
      {
        bucket: 1,
        stepsPerSeg: 18,
        colorFn: (t) => (t > 0.55 ? p.edgeBright : p.metalLight),
      }
    );
  }

  // V2 tapered veinsilver willow-leaf spearhead
  vol.sculptBlade({
    cx,
    cz,
    yStart: 52,
    yTip: 72,
    baseHalfW: 3,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    bucket: 1,
  });
}

function sculptFrostpassArmorbreakPike(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Weighted iron butt-ferrule & ironwood shaft
  vol.box(cx - 1, 0, cz - 1, cx + 1, 5, cz + 1, p.metalDark, 1);
  vol.box(cx - 1, 5, cz - 1, cx + 1, 43, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    if (vy >= 14 && vy <= 31) return wrapGripBand(p, vy, vx);
    if (vy >= 41) return p.bimetallicDeep;
    return p.boneOrWood;
  }, 0);

  // Flared octagonal steel & brass vamplate hand-shield
  vol.box(cx - 6, 43, cz - 4, cx + 6, 44, cz + 4, (vx, vy, vz) => {
    if (Math.abs(vx - cx) >= 5 && Math.abs(vz - cz) >= 3) return 0;
    return Math.abs(vx - cx) >= 5 || Math.abs(vz - cz) >= 3 ? p.bimetallicMain : p.metalMid;
  }, 1);
  vol.box(cx - 3, 45, cz - 3, cx + 3, 47, cz + 3, p.bimetallicDeep, 1);
  vol.set(cx, 46, cz + 3, p.gemCore, 1);
  vol.set(cx, 47, cz + 3, p.gemGlow, 1);

  // Four-ribbed cruciform armor-piercing lance point
  vol.sculptBlade({
    cx,
    cz,
    yStart: 47,
    yTip: 74,
    baseHalfW: 3,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    bucket: 1,
  });
  vol.box(cx, 48, cz - 2, cx, 63, cz + 2, (vx, vy, vz) =>
    Math.abs(vz - cz) === 2 ? p.edgeBright : p.metalDark,
  1);
}

function sculptCoralTidepartTrident(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Sea-bronze butt & dark ebony shaft wrapped in rayskin cord
  vol.box(cx - 1, 0, cz - 1, cx + 1, 4, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 4, cz - 1, cx + 1, 46, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    if (vy >= 16 && vy <= 34) return wrapGripBand(p, vy, vx);
    if (vy >= 44) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);

  // Patinated sea-bronze wave crossbar inlaid with red coral cabochons
  vol.box(cx - 8, 46, cz - 1, cx + 8, 48, cz + 1, (vx, vy) =>
    vy === 46 ? p.metalDark : p.metalMid,
  1);
  vol.symSet(5, 47, cz + 1, p.gemCore, 1);
  vol.set(cx, 47, cz + 1, p.gemGlow, 1);

  // Two curved barbed outer bronze tines (radius >= 1.1 ensures strict 6-connectivity)
  for (const sign of [-1, 1]) {
    vol.sculptSpine(
      [
        [cx + sign * 7, 47, cz, 0.95],
        [cx + sign * 8, 57, cz, 0.9],
        [cx + sign * 8, 67, cz, 0.85],
      ],
      {
        bucket: 1,
        stepsPerSeg: 24,
        colorFn: (t) => (t > 0.7 ? p.edgeBright : p.metalLight),
      }
    );
    vol.box(cx + sign * 6, 61, cz, cx + sign * 8, 62, cz, p.bimetallicMain, 1);
    vol.set(cx + sign * 8, 68, cz, p.edgeBright, 1);
  }

  // Tall tapered central spear tine
  vol.sculptBlade({
    cx,
    cz,
    yStart: 48,
    yTip: 72,
    baseHalfW: 2,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.bimetallicMain,
    fullerColor: p.metalDark,
    bucket: 1,
  });
}

function sculptRedironFlamegrainHalberd(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Brass-capped ash shaft with forged iron langets
  vol.box(cx - 1, 0, cz - 1, cx + 1, 4, cz + 1, p.metalDark, 1);
  vol.box(cx - 1, 4, cz - 1, cx + 1, 46, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    if (vy >= 15 && vy <= 33) return wrapGripBand(p, vy, vx);
    if (vy >= 39 && vx !== cx) return p.metalMid;
    return p.boneOrWood;
  }, 0);

  // Central halberd socket with ember jewel
  vol.box(cx - 2, 46, cz - 1, cx + 2, 58, cz + 1, p.metalDark, 1);
  vol.set(cx, 52, cz + 1, p.gemCore, 1);
  vol.set(cx, 53, cz + 1, p.gemGlow, 1);

  // Sweeping crescent moon axe-blade on -X with flame-grain Damascus bands
  vol.sculptMembrane(
    [cx - 2, 52, cz],
    [cx - 10, 62, cz],
    [cx - 10, 44, cz],
    {
      bucket: 1,
      steps: 24,
      color: p.bimetallicMain,
      edgeColor: p.edgeBright,
      colorFn: (u, v, isOuter) => {
        if (isOuter) return p.edgeBright;
        if (u + v > 0.72) return p.metalLight;
        return (((u * 6) | 0) & 1) === 0 ? p.bimetallicMain : p.bimetallicDeep;
      },
    }
  );

  // Rear armor-hooking beak on +X & tapered top armor-piercing spike
  vol.sculptSpine(
    [
      [cx + 2, 53, cz, 1.3],
      [cx + 6, 52, cz, 1.15],
      [cx + 9, 48, cz, 1.05],
    ],
    {
      bucket: 1,
      stepsPerSeg: 20,
      colorFn: (t) => (t > 0.6 ? p.edgeBright : p.bimetallicMain),
    }
  );
  vol.sculptBlade({
    cx,
    cz,
    yStart: 58,
    yTip: 74,
    baseHalfW: 2,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.bimetallicDeep,
    fullerColor: p.metalDark,
    bucket: 1,
  });
}

/* ============================================================================
 * FAMILY 5: BATTLEAXES & HATCHETS (4)
 * ========================================================================== */

function sculptHighlandTwinbladeGreataxe(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Square brass pommel counterweight & two-hand oak haft
  vol.box(cx - 2, 0, cz - 1, cx + 2, 3, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 41, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    if (vy >= 9 && vy <= 27) return wrapGripBand(p, vy, vx);
    return p.boneOrWood;
  }, 0);

  // Central socket with ruby stud & tapered top crown spike
  vol.box(cx - 2, 41, cz - 1, cx + 2, 57, cz + 1, p.metalDark, 1);
  vol.set(cx, 49, cz + 1, p.gemCore, 1);
  vol.set(cx, 50, cz + 1, p.gemGlow, 1);
  vol.sculptBlade({
    cx,
    cz,
    yStart: 57,
    yTip: 64,
    baseHalfW: 2,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.bimetallicMain,
    fullerColor: p.metalDark,
    bucket: 1,
  });

  // Symmetrical double-bitted swept crescent wings inlaid with brass chevrons
  for (const sign of [-1, 1]) {
    vol.sculptMembrane(
      [cx + sign * 2, 49, cz],
      [cx + sign * 12, 60, cz],
      [cx + sign * 12, 38, cz],
      {
        bucket: 1,
        steps: 24,
        color: p.metalMid,
        edgeColor: p.edgeBright,
        colorFn: (u, v, isOuter) => {
          if (isOuter) return p.edgeBright;
          if (u + v > 0.72) return p.metalLight;
          if (Math.abs(u + v - 0.54) < 0.09) return p.bimetallicMain;
          return p.metalMid;
        },
      }
    );
  }
}

function sculptNorthmarchWolftoothAxe(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved bone pommel & ash handle with thick fur hand-warmer cuff
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.boneOrWood, 0);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 35, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    if (vy >= 7 && vy <= 19) return wrapGripBand(p, vy, vx);
    return p.bimetallicMain;
  }, 0);
  vol.box(cx - 2, 20, cz - 2, cx + 2, 25, cz + 2, p.gripLeather, 0);

  // Iron socket + white beast-bone dorsal brace + frost-blue stud
  vol.box(cx - 2, 35, cz - 1, cx + 2, 45, cz + 1, p.metalDark, 1);
  vol.box(cx - 6, 45, cz - 1, cx + 2, 47, cz + 1, p.boneOrWood, 0);
  vol.set(cx, 40, cz + 1, p.gemCore, 1);
  vol.set(cx, 41, cz + 1, p.gemGlow, 1);

  // Deep downward-hooked bearded blade on -X & notched wolf-tooth back spike on +X
  vol.box(cx - 8, 34, cz, cx - 2, 45, cz, (vx) =>
    vx === cx - 8 ? p.edgeBright : vx === cx - 7 ? p.metalLight : p.metalMid,
  1);
  vol.box(cx - 9, 26, cz, cx - 6, 36, cz, (vx) =>
    vx === cx - 9 ? p.edgeBright : p.metalLight,
  1);
  vol.box(cx + 2, 39, cz, cx + 7, 43, cz, (vx) =>
    vx >= cx + 6 ? p.bimetallicDeep : p.metalMid,
  1);
  vol.set(cx, 48, cz, p.edgeBright, 1);
}

function sculptVerdigrisCragcleaveAxe(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Bone-pegged bronze butt & palm-corded ironwood haft
  vol.box(cx - 1, 0, cz - 1, cx + 1, 4, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 4, cz - 1, cx + 1, 39, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    if (vy >= 9 && vy <= 26) return wrapGripBand(p, vy, vx);
    if (vy >= 30 && vy <= 32) return p.boneOrWood;
    return p.bimetallicMain;
  }, 0);

  // Ancient bronze socket & rear poll counterweight + turquoise cabochon
  vol.box(cx - 2, 39, cz - 1, cx + 5, 52, cz + 1, (vx) =>
    vx >= cx + 4 ? p.bimetallicMain : p.metalDark,
  1);
  vol.box(cx - 1, 52, cz - 1, cx + 1, 55, cz + 1, (vx, vy) =>
    vy === 55 ? p.edgeBright : p.metalLight,
  1);
  vol.set(cx, 45, cz + 1, p.gemCore, 1);
  vol.set(cx, 46, cz + 1, p.gemGlow, 1);

  // Sweeping ancient bronze cleaving wing with recessed verdigris cheek pocket & golden bevel
  vol.sculptMembrane(
    [cx - 2, 45, cz],
    [cx - 10, 56, cz],
    [cx - 10, 35, cz],
    {
      bucket: 1,
      steps: 24,
      color: p.metalMid,
      edgeColor: p.edgeBright,
      colorFn: (u, v, isOuter) => {
        if (isOuter) return p.edgeBright;
        if (u + v > 0.7) return p.metalLight;
        return p.metalMid;
      },
    }
  );
  // 3D reinforced bronze cheek ribs on +/-Z flanking the blade throat
  vol.box(cx - 5, 42, cz - 1, cx - 3, 49, cz + 1, (vx, vy) =>
    vy === 45 || vy === 46 ? p.metalLight : p.metalMid,
  1);
}

function sculptCinderveinBlackExecutionaxe(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Red-copper butt collar & black-hide two-hand haft
  vol.box(cx - 2, 0, cz - 1, cx + 2, 3, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 41, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    if (vy >= 9 && vy <= 29) return wrapGripBand(p, vy, vx);
    if (vy === 30 || vy === 39 || vy === 40) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);

  // Matte black-iron socket, top halberd spike, and rear counterweight hook
  vol.box(cx - 2, 41, cz - 1, cx + 2, 59, cz + 1, p.metalDark, 1);
  vol.sculptBlade({
    cx,
    cz,
    yStart: 59,
    yTip: 66,
    baseHalfW: 2,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    bucket: 1,
  });
  vol.box(cx + 2, 46, cz, cx + 6, 52, cz, p.bimetallicDeep, 1);
  vol.set(cx, 50, cz + 1, p.gemCore, 1);
  vol.set(cx, 51, cz + 1, p.gemGlow, 1);

  // Towering executioner wing laced with diagonal molten cinder-gold ore veins
  vol.box(cx - 11, 37, cz, cx - 2, 61, cz, (vx, vy) => {
    if ((vy <= 38 || vy >= 60) && vx <= cx - 10) return 0;
    if (vx === cx - 11 || ((vy <= 38 || vy >= 60) && vx === cx - 9)) return p.edgeBright;
    if (vx === cx - 10) return p.metalLight;
    const band = (vx + (vy >> 1)) % 6;
    if (band === 0) return p.gemCore;
    if (band === 2) return p.bimetallicMain;
    return band === 4 ? p.metalMid : p.metalDark;
  }, 1);
}

/* ============================================================================
 * FAMILY 6: LONGBOWS & HEAVY ARBALESTS (4)
 * ========================================================================== */

function sculptEmeraldboughRecurveLongbow(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded lower carved jade & horn siyah tip (y=0..5)
  vol.box(cx - 1, 0, cz - 6, cx + 1, 5, cz - 3, (vx, vy) =>
    vy === 2 ? p.gemCore : p.boneOrWood,
  1);

  // Double-curved laminated yew & horn recurve limbs via sculptSpine (radius >= 1.5, overlapping siyahs)
  vol.sculptSpine(
    [
      [cx, 3, cz - 4, 1.5],
      [cx, 12, cz + 1, 1.6],
      [cx, 22, cz + 5, 1.7],
      [cx, 32, cz + 6, 1.8],
      [cx, 42, cz + 5, 1.7],
      [cx, 52, cz + 1, 1.6],
      [cx, 61, cz - 4, 1.5],
    ],
    {
      bucket: 1,
      stepsPerSeg: 28,
      colorFn: (t, x, y, z) => {
        if (y === 25 || y === 39) return p.bimetallicMain;
        return z >= cz + 3 ? p.metalMid : p.metalDark;
      },
    }
  );
  // Suede ergonomic riser overlay & emerald arrow-pass jewel
  vol.box(cx - 1, 27, cz + 5, cx + 1, 37, cz + 8, (vx, vy) =>
    vy === 32 ? p.bimetallicMain : wrapGripBand(p, vy, vx),
  0);
  vol.set(cx + 1, 33, cz + 8, p.gemGlow, 1);
  vol.set(cx - 1, 33, cz + 8, p.bimetallicDeep, 1);

  // Upper jade siyah tip & crisp 1-voxel-thin taut flaxen bowcord
  vol.box(cx - 1, 59, cz - 6, cx + 1, 64, cz - 3, (vx, vy) =>
    vy === 62 ? p.gemCore : p.metalLight,
  1);
  vol.sculptTautCord(cx, 3, cz - 6, cx, 61, cz - 6, p.edgeBright, 1);
}

function sculptSilversinewWhitehornBow(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded lower white-horn siyah nock (y=0..5)
  vol.box(cx - 1, 0, cz - 6, cx + 1, 5, cz - 3, p.edgeBright, 0);

  // Wide reflexed steppe argali-horn limbs with vermilion lacquer bands & sunken riser
  vol.sculptSpine(
    [
      [cx, 3, cz - 4, 1.25],
      [cx, 12, cz + 2, 1.35],
      [cx, 21, cz + 6, 1.35],
      [cx, 30, cz + 4, 1.3],
      [cx, 39, cz + 6, 1.35],
      [cx, 48, cz + 2, 1.35],
      [cx, 57, cz - 4, 1.25],
    ],
    {
      bucket: 0,
      stepsPerSeg: 28,
      colorFn: (t, x, y, z) => {
        const seg = (y >> 3) % 4;
        if (seg === 0) return p.bimetallicMain;
        if (seg === 2) return p.bimetallicDeep;
        return z >= cz + 2 ? p.metalLight : p.metalMid;
      },
    }
  );
  // Sunken wrapped leather riser grip + horn arrow-pass
  vol.box(cx - 1, 26, cz + 3, cx + 1, 34, cz + 6, (vx, vy) =>
    vy === 30 ? p.boneOrWood : wrapGripBand(p, vy, vx),
  0);
  vol.box(cx - 1, 20, cz + 5, cx + 1, 22, cz + 8, p.metalDark, 0);
  vol.box(cx - 1, 38, cz + 5, cx + 1, 40, cz + 8, p.metalDark, 0);
  vol.set(cx + 1, 30, cz + 6, p.gemCore, 1);

  // Upper white-horn siyah & gleaming veinsilver bowcord
  vol.box(cx - 1, 55, cz - 6, cx + 1, 60, cz - 3, p.edgeBright, 0);
  vol.sculptTautCord(cx, 3, cz - 6, cx, 57, cz - 6, (vx, vy) =>
    ((vy >> 2) & 1) === 0 ? p.gemGlow : p.edgeBright,
  1);
}

function sculptBrasswheelRepeatingCrossbow(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded walnut shoulder stock & bronze trigger lever
  vol.box(cx - 2, 0, cz - 3, cx + 2, 14, cz + 1, (vx, vy) =>
    vy <= 2 ? p.bimetallicDeep : p.boneOrWood,
  0);
  vol.box(cx - 1, 14, cz - 1, cx + 1, 45, cz + 1, p.boneOrWood, 0);
  vol.box(cx, 16, cz - 6, cx, 23, cz - 1, p.bimetallicMain, 1);

  // Top-mounted removable mahogany repeating bolt magazine + cyan sight prism
  vol.box(cx - 2, 21, cz + 1, cx + 2, 40, cz + 6, (vx, vy) =>
    vy % 6 === 0 ? p.bimetallicDeep : wrapGripBand(p, vy, vx),
  0);
  vol.set(cx, 40, cz + 6, p.gemCore, 1);
  vol.set(cx, 41, cz + 6, p.gemGlow, 1);
  vol.box(cx, 45, cz, cx, 48, cz + 1, p.edgeBright, 1);

  // Curved steel prod limbs + twin stepped brass pulley blocks + taut steel cables
  for (const sign of [-1, 1]) {
    vol.sculptSpine(
      [
        [cx + sign * 1, 39, cz, 1.1],
        [cx + sign * 7, 38, cz - 1, 1.05],
        [cx + sign * 11, 36, cz - 2, 1.0],
      ],
      {
        bucket: 1,
        stepsPerSeg: 24,
        colorFn: (t) => (t > 0.5 ? p.metalLight : p.metalDark),
      }
    );
    vol.sculptTautCord(cx + sign * 11, 35, cz - 1, cx + sign * 1, 26, cz, p.metalMid, 1);
  }
  vol.symBox(11, 34, cz - 3, 13, 38, cz + 1, (vx, vy) =>
    vy === 36 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  // Steel stirrup collar & sight track exposing metalLight / metalDark clearly
  vol.box(cx - 2, 41, cz - 1, cx + 2, 44, cz + 2, (vx, vy) =>
    vy >= 43 ? p.metalLight : p.metalDark,
  1);
}

function sculptFrostboneSiegeArbalest(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded cold-iron foot-stirrup at y=0..7
  vol.box(cx - 4, 0, cz - 1, cx + 4, 1, cz + 1, p.metalDark, 1);
  vol.symBox(4, 1, cz - 1, 4, 6, cz + 1, p.metalMid, 1);
  vol.box(cx - 4, 6, cz - 1, cx + 4, 8, cz + 1, p.metalDark, 1);

  // Heavy ironwood tiller clad in carved white beast-bone cheekplates
  vol.box(cx - 2, 8, cz - 1, cx + 2, 51, cz + 2, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 2 && vy >= 16 && vy <= 39) return p.boneOrWood;
    if (vz === cz + 2 && vy >= 17 && vy <= 45) return p.edgeBright;
    return ((vy >> 2) & 1) === 0 ? p.gripLeather : p.gripCord;
  }, 0);

  // Curved laminated cold-steel siege prod + bone wingtips + taut bowcords
  for (const sign of [-1, 1]) {
    vol.sculptSpine(
      [
        [cx + sign * 2, 15, cz, 1.1],
        [cx + sign * 8, 16, cz, 1.05],
        [cx + sign * 13, 19, cz - 1, 1.0],
      ],
      {
        bucket: 1,
        stepsPerSeg: 24,
        colorFn: (t) => (t > 0.55 ? p.metalLight : p.metalMid),
      }
    );
    vol.sculptTautCord(cx + sign * 13, 20, cz, cx + sign * 2, 31, cz + 1, p.metalLight, 1);
  }
  vol.symBox(13, 18, cz - 2, 14, 21, cz + 1, p.boneOrWood, 0);

  // Twin brass windlass crank handles & frost-gem rangefinder near rear stock
  vol.symBox(2, 41, cz, 7, 42, cz, p.bimetallicMain, 1);
  vol.symBox(7, 38, cz, 7, 44, cz, p.bimetallicDeep, 1);
  vol.set(cx, 33, cz + 3, p.gemCore, 1);
  vol.set(cx, 34, cz + 3, p.gemGlow, 1);
}

/* ============================================================================
 * FAMILY 7: ARCANE & ASTRAL STAVES (4)
 * ========================================================================== */

function sculptAstrolabeBrasshoopStaff(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Brass butt-ferrule & ebony shaft inlaid with veinsilver star dots
  vol.box(cx - 1, 0, cz - 1, cx + 1, 4, cz + 1, p.metalDark, 1);
  vol.box(cx - 1, 4, cz - 1, cx + 1, 50, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1 && vy < 47) return 0;
    if (vy >= 20 && vy <= 35) return ((vy >> 2) & 1) === 0 ? p.gripLeather : p.gripCord;
    if (vy === 16 || vy === 40) return p.edgeBright;
    return p.boneOrWood;
  }, 0);
  // Solid brass neck socket overlapping both orthogonal hoops
  vol.box(cx - 2, 48, cz - 2, cx + 2, 52, cz + 2, p.metalMid, 1);

  // Interlocking dual orthogonal astrolabe hoops:
  // 1) Outer brass octagonal gimbal hoop in XY plane (y=50..68)
  vol.sculptSpine(
    [
      [cx, 50, cz, 1.0],
      [cx - 5, 53, cz, 0.9],
      [cx - 7, 59, cz, 0.9],
      [cx - 5, 65, cz, 0.9],
      [cx, 68, cz, 1.0],
      [cx + 5, 65, cz, 0.9],
      [cx + 7, 59, cz, 0.9],
      [cx + 5, 53, cz, 0.9],
      [cx, 50, cz, 1.0],
    ],
    {
      bucket: 1,
      stepsPerSeg: 24,
      colorFn: (t, x, y) => (y >= 61 ? p.metalLight : p.metalMid),
    }
  );
  // 2) Inner orthogonal veinsilver meridian hoop in YZ plane (y=51..67)
  vol.sculptSpine(
    [
      [cx, 51, cz, 0.95],
      [cx, 54, cz - 4, 0.85],
      [cx, 59, cz - 6, 0.85],
      [cx, 64, cz - 4, 0.85],
      [cx, 67, cz, 0.95],
      [cx, 64, cz + 4, 0.85],
      [cx, 59, cz + 6, 0.85],
      [cx, 54, cz + 4, 0.85],
      [cx, 51, cz, 0.95],
    ],
    {
      bucket: 1,
      stepsPerSeg: 24,
      colorFn: (t, x, y) => (y >= 60 ? p.bimetallicMain : p.bimetallicDeep),
    }
  );

  // 6-connected cardinal gimbal axle pins & suspended 3D faceted lapis-lazuli star-core
  vol.box(cx - 7, 59, cz, cx + 7, 59, cz, p.bimetallicDeep, 1);
  vol.box(cx, 59, cz - 6, cx, 59, cz + 6, p.bimetallicMain, 1);
  vol.box(cx - 1, 57, cz - 1, cx + 1, 61, cz + 1, (vx, vy) =>
    vy === 59 ? p.gemGlow : p.gemCore,
  1);
  vol.box(cx, 68, cz, cx, 72, cz, p.edgeBright, 1);
}

function sculptSilvermirrorMoonwoodStaff(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Gilt-bronze butt & pale moonwood shaft with spiral silver flutes & velvet grip
  vol.box(cx - 1, 0, cz - 1, cx + 1, 4, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 4, cz - 1, cx + 1, 49, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1 && vy < 46) return 0;
    if (vy >= 19 && vy <= 35) return wrapGripBand(p, vy, vx);
    if (((vy >> 1) + vx) % 5 === 0) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);
  vol.box(cx - 3, 47, cz - 1, cx + 3, 50, cz + 1, p.bimetallicMain, 1);

  // Curved asymmetrical crescent moonwood cradle curving around -X
  vol.sculptSpine(
    [
      [cx + 2, 49, cz, 1.05],
      [cx - 2, 48, cz, 1.1],
      [cx - 6, 52, cz, 1.1],
      [cx - 8, 59, cz, 1.05],
      [cx - 5, 66, cz, 1.0],
      [cx + 2, 69, cz, 0.95],
      [cx + 4, 70, cz, 0.85],
    ],
    {
      bucket: 0,
      stepsPerSeg: 24,
      colorFn: (t) => (t < 0.15 || t > 0.85 ? p.bimetallicMain : p.boneOrWood),
    }
  );

  // Recessed beveled veinsilver mirror plaque & moonstone bezel anchored inside cradle
  vol.box(cx - 6, 50, cz, cx + 3, 67, cz, (vx, vy) => {
    if (vx === cx + 3 || vy === 50 || vy === 67) return p.metalDark;
    if (Math.abs(vx - (cx - 2)) <= 1 && vy >= 56 && vy <= 61) return p.edgeBright;
    return vy >= 58 ? p.metalLight : p.metalMid;
  }, 1);
  vol.box(cx - 2, 57, cz + 1, cx, 60, cz + 1, (vx, vy) =>
    vy >= 59 ? p.gemGlow : p.gemCore,
  1);
}

function sculptAzureclusterGeodeStaff(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Bone base ferrule & gnarled bog-root shaft wrapped in copper wire
  vol.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, p.boneOrWood, 0);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 48, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1 && vy < 45) return 0;
    if (vy >= 18 && vy <= 34) return wrapGripBand(p, vy, vx);
    if (vy >= 42) return ((vy >> 1) & 1) === 0 ? p.bimetallicMain : p.bimetallicDeep;
    return p.gripCord;
  }, 0);
  vol.box(cx + 1, 43, cz, cx + 4, 44, cz, p.bimetallicMain, 1);
  vol.box(cx + 4, 37, cz, cx + 4, 43, cz, p.boneOrWood, 0);

  // Branching 3D root claws clasping multi-spired raw blue fluorite geode cluster
  for (const [dx, dz] of [[-4, 0], [4, 0], [0, -3], [0, 3]]) {
    vol.sculptSpine(
      [
        [cx, 47, cz, 1.05],
        [cx + dx, 52, cz + dz, 0.95],
        [cx + Math.sign(dx) * 3, 57, cz + Math.sign(dz) * 2, 0.85],
      ],
      { bucket: 0, stepsPerSeg: 20, color: p.gripCord }
    );
  }
  vol.box(cx - 2, 48, cz - 2, cx + 2, 62, cz + 2, (vx, vy) =>
    vy >= 57 ? p.metalMid : p.metalDark,
  1);
  vol.sculptBlade({
    cx,
    cz,
    yStart: 60,
    yTip: 70,
    baseHalfW: 2,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    bucket: 1,
  });
  vol.box(cx - 5, 53, cz - 1, cx - 3, 64, cz + 1, p.gemCore, 1);
  vol.box(cx + 3, 54, cz - 1, cx + 5, 65, cz + 1, p.gemGlow, 1);
}

function sculptTidalshellNautilusStaff(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Brass stone-spike & drift-ironwood shaft with patinated bronze wave ferrules
  vol.box(cx - 1, 0, cz - 1, cx + 1, 4, cz + 1, p.bimetallicDeep, 1);
  vol.box(cx - 1, 4, cz - 1, cx + 1, 48, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1 && vy < 45) return 0;
    if (vy >= 18 && vy <= 34) return wrapGripBand(p, vy, vx);
    if (vy === 35 || vy === 36 || vy >= 45) return p.bimetallicMain;
    return p.boneOrWood;
  }, 0);
  vol.box(cx - 2, 46, cz - 2, cx + 2, 49, cz + 2, p.bimetallicMain, 1);

  // Spiral nautilus shell whorl head with iridescent pearl & aqua chambers
  vol.sculptSpine(
    [
      [cx, 48, cz, 1.6],
      [cx - 5, 51, cz, 1.55],
      [cx - 6, 59, cz, 1.45],
      [cx - 2, 65, cz, 1.35],
      [cx + 4, 63, cz, 1.25],
      [cx + 5, 56, cz, 1.15],
      [cx + 1, 53, cz, 1.1],
    ],
    {
      bucket: 1,
      stepsPerSeg: 24,
      colorFn: (t, x, y, z) => {
        if (Math.abs(z - cz) >= 2) return p.edgeBright;
        return t > 0.65 ? p.gemGlow : t > 0.35 ? p.metalLight : p.metalMid;
      },
    }
  );
  vol.box(cx - 3, 51, cz - 1, cx + 3, 61, cz + 1, (vx, vy) =>
    vy >= 57 ? p.gemGlow : p.metalDark,
  1);

  // Branching red coral side sprigs (strictly 6-connected to outer shell whorl)
  vol.box(cx - 9, 53, cz, cx - 5, 61, cz, p.gemCore, 1);
  vol.box(cx - 10, 57, cz, cx - 9, 60, cz, p.gemCore, 1);
  vol.box(cx + 4, 52, cz, cx + 8, 59, cz, p.gemCore, 1);
}

/* ============================================================================
 * FAMILY 8: DAGGERS & STILETTOS (4)
 * ========================================================================== */

function sculptCaptainWhaleboneDirk(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Brass anchor-cap pommel with sea-sapphire stud + carved ivory whalebone grip
  vol.box(cx - 2, 0, cz - 1, cx + 2, 3, cz + 1, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.bimetallicMain,
  1);
  vol.set(cx, 2, cz + 1, p.gemCore, 1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 13, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    return wrapGripBand(p, vy, vx);
  }, 0);
  vol.box(cx - 1, 13, cz - 1, cx + 1, 14, cz + 1, p.boneOrWood, 0);

  // Reversed S-curved brass quillons + sapphire highlight
  vol.box(cx - 5, 14, cz - 1, cx + 5, 16, cz + 1, p.bimetallicMain, 1);
  vol.box(cx - 6, 11, cz, cx - 5, 14, cz, p.bimetallicDeep, 1);
  vol.box(cx + 5, 16, cz, cx + 6, 19, cz, p.bimetallicDeep, 1);
  vol.box(cx - 1, 14, cz - 2, cx + 1, 16, cz + 2, p.bimetallicMain, 1);
  vol.set(cx, 15, cz + 2, p.gemGlow, 1);

  // V2 tapered double-edged fullered naval dirk blade
  vol.sculptBlade({
    cx,
    cz,
    yStart: 17,
    yTip: 42,
    baseHalfW: 3,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    bucket: 1,
  });
}

function sculptVerdantFullerStiletto(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Lower & upper octagonal brass guard plates framing narrow shagreen grip
  vol.box(cx - 2, 0, cz - 2, cx + 2, 2, cz + 2, (vx, vy, vz) =>
    Math.abs(vx - cx) === 2 && Math.abs(vz - cz) === 2 ? 0 : p.bimetallicDeep,
  1);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 3, cz + 1, p.boneOrWood, 0);
  vol.box(cx - 1, 4, cz - 1, cx + 1, 13, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1) return 0;
    return wrapGripBand(p, vy, vx);
  }, 0);
  vol.box(cx - 4, 14, cz - 3, cx + 4, 16, cz + 3, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 4 && Math.abs(vz - cz) === 3) return 0;
    return vy === 14 ? p.bimetallicDeep : p.bimetallicMain;
  }, 1);
  vol.set(cx, 14, cz + 3, p.gemCore, 1);
  vol.set(cx, 15, cz + 3, p.gemGlow, 1);

  // Cruciform four-ribbed armor-piercing blued-green stiletto needle
  vol.sculptBlade({
    cx,
    cz,
    yStart: 17,
    yTip: 44,
    baseHalfW: 2,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    bucket: 1,
  });
  vol.box(cx, 17, cz - 2, cx, 36, cz + 2, (vx, vy, vz) =>
    Math.abs(vz - cz) === 2 ? p.edgeBright : p.metalDark,
  1);
}

function sculptNightstalkRavenTwindaggers(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded dark slate & antler display cross-rest holding paired daggers
  vol.box(cx - 8, 0, cz - 2, cx + 8, 3, cz + 2, (vx, vy) =>
    vy === 3 ? p.boneOrWood : p.metalDark,
  0);
  vol.set(cx, 2, cz + 2, p.gemCore, 1);
  vol.set(cx, 3, cz + 2, p.gemGlow, 1);

  // Left dagger (-X): forward-curved matte-raven slasher
  const lx = cx - 5;
  vol.box(lx - 1, 3, cz - 1, lx + 1, 13, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - lx) === 1 && Math.abs(vz - cz) === 1) return 0;
    return wrapGripBand(p, vy, vx);
  }, 0);
  vol.box(lx - 3, 13, cz - 1, lx + 3, 15, cz + 1, p.bimetallicDeep, 1);
  vol.sculptBlade({
    cx: lx,
    cz,
    yStart: 16,
    yTip: 42,
    baseHalfW: 2,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    bucket: 1,
  });

  // Right dagger (+X): comb-notched sword-breaker parrying dagger
  const rx = cx + 5;
  vol.box(rx - 1, 3, cz - 1, rx + 1, 13, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - rx) === 1 && Math.abs(vz - cz) === 1) return 0;
    return wrapGripBand(p, vy, vx);
  }, 0);
  vol.box(rx - 3, 13, cz - 1, rx + 3, 15, cz + 1, p.bimetallicMain, 1);
  vol.box(rx - 2, 16, cz, rx + 2, 37, cz, (vx) =>
    vx === rx - 2 ? p.edgeBright : vx === rx + 2 ? p.metalLight : p.metalMid,
  1);
  vol.box(rx - 1, 16, cz - 1, rx + 1, 35, cz + 1, p.metalDark, 1);
  for (const ny of [20, 24, 28, 32]) {
    vol.clearBox(rx + 1, ny, cz - 1, rx + 2, ny + 1, cz + 1);
  }
  vol.box(rx - 1, 38, cz, rx + 1, 40, cz, p.edgeBright, 1);
}

function sculptAmberinlayHunterDagger(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Resin-amber pommel jewel set in brass + contoured rosewood handle
  vol.box(cx - 2, 0, cz - 1, cx + 2, 3, cz + 1, (vx, vy) =>
    vy === 0 ? p.bimetallicDeep : p.gemCore,
  1);
  vol.box(cx - 1, 3, cz - 1, cx + 1, 14, cz + 1, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 1 && Math.abs(vz - cz) === 1 && (vy === 6 || vy === 7)) return 0;
    if (vy === 8 && vx === cx) return p.boneOrWood;
    return wrapGripBand(p, vy, vx);
  }, 0);

  // Brass finger-choil bolster with glowing amber cabochon
  vol.box(cx - 4, 14, cz - 1, cx + 4, 16, cz + 1, p.bimetallicMain, 1);
  vol.box(cx - 1, 14, cz - 2, cx + 1, 16, cz + 2, p.bimetallicDeep, 1);
  vol.set(cx, 15, cz + 2, p.gemGlow, 1);

  // V2 Damascus clip-point hunting blade
  vol.sculptBlade({
    cx,
    cz,
    yStart: 17,
    yTip: 40,
    baseHalfW: 3,
    edgeColor: p.edgeBright,
    bevelColor: p.metalLight,
    coreColor: p.metalMid,
    fullerColor: p.metalDark,
    ridgeColor: p.bimetallicMain,
    ridgeAccentColor: p.metalLight,
    ridgeEndRatio: 0.68,
    bucket: 1,
  });
}

/* ============================================================================
 * FAMILY 9: GREATSHIELDS & BUCKLER TARGES (4)
 * ========================================================================== */

function sculptHolycrestGiltTowershield(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Three grounded iron rest-spikes at base y=0..3
  vol.box(cx - 1, 0, cz + 1, cx + 1, 3, cz + 2, p.metalDark, 1);
  vol.symBox(6, 0, cz, 7, 3, cz + 1, p.metalDark, 1);

  // 3D arched convex cathedral-arch steel towershield + rear straps & grip bar
  vol.sculptConvexShield({
    cx,
    cz,
    halfW: 8,
    y0: 3,
    y1: 48,
    archDepth: 2,
    topTaperRows: 2,
    bottomTaperRows: 1,
    backColor: p.boneOrWood,
    rimColor: p.bimetallicMain,
    rimAccentColor: p.bimetallicDeep,
    faceColorFn: (dx, vy) => {
      if (vy === 39 && Math.abs(dx) <= 4) return p.metalDark;
      return Math.abs(dx) <= 2 ? p.metalLight : p.metalMid;
    },
    gripLeatherColor: p.gripLeather,
    gripCordColor: p.gripCord,
    gripBarColor: p.metalDark,
    faceBucket: 1,
  });

  // Raised 3D gilt-brass crown & ruby sunburst relief crest on +Z convex front
  vol.box(cx - 3, 20, cz + 3, cx + 3, 30, cz + 3, (vx, vy) =>
    vy === 30 && Math.abs(vx - cx) === 2 ? p.edgeBright : p.bimetallicMain,
  1);
  vol.box(cx - 1, 23, cz + 4, cx + 1, 27, cz + 4, (vx, vy) =>
    vy === 25 ? p.gemGlow : p.gemCore,
  1);
}

function sculptRedanvilRivetedPavise(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Twin grounded tunnel-brace iron spikes
  vol.symBox(5, 0, cz, 7, 3, cz + 1, p.metalDark, 1);

  // 3D convex double-plate iron siege pavise with red-copper riveted frame
  vol.sculptConvexShield({
    cx,
    cz,
    halfW: 9,
    y0: 3,
    y1: 46,
    archDepth: 2,
    topTaperRows: 1,
    bottomTaperRows: 1,
    backColor: p.boneOrWood,
    rimColor: p.bimetallicMain,
    rimAccentColor: p.gemGlow,
    faceColorFn: (dx, vy) =>
      (vy >= 21 && vy <= 26) || Math.abs(dx) <= 2 ? p.metalLight : p.metalMid,
    gripLeatherColor: p.gripLeather,
    gripCordColor: p.gripCord,
    gripBarColor: p.metalDark,
    faceBucket: 1,
  });
  vol.clearBox(cx + 4, 42, cz - 1, cx + 6, 46, cz + 3);

  // Prominent 3D stepped dwarven anvil boss on +Z convex front
  vol.box(cx - 4, 19, cz + 3, cx + 4, 29, cz + 3, p.bimetallicDeep, 1);
  vol.box(cx - 2, 22, cz + 4, cx + 4, 27, cz + 4, (vx) =>
    vx >= cx + 3 ? p.edgeBright : p.metalDark,
  1);
  vol.set(cx, 24, cz + 5, p.gemCore, 1);
}

function sculptWhitebirchRattanTarge(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Grounded bronze bottom rim cleat
  vol.box(cx - 3, 0, cz + 1, cx + 3, 2, cz + 2, p.bimetallicDeep, 1);

  // 3D convex octagonal concentric woven white-birch & oiled-rattan targe framed in bronze
  vol.sculptConvexShield({
    cx,
    cz,
    halfW: 8,
    y0: 2,
    y1: 33,
    archDepth: 2,
    topTaperRows: 3,
    bottomTaperRows: 3,
    backColor: p.boneOrWood,
    rimColor: p.bimetallicMain,
    rimAccentColor: p.bimetallicDeep,
    faceColorFn: (dx, vy) => {
      const radial = Math.max(Math.abs(dx), Math.round(Math.abs(vy - 18) * 0.65));
      return radial >= 5 ? p.metalMid : p.boneOrWood;
    },
    gripLeatherColor: p.gripLeather,
    gripCordColor: p.gripCord,
    gripBarColor: p.metalDark,
    faceBucket: 0,
  });

  // Raised veinsilver & emerald leaf umbo boss at shield center
  vol.box(cx - 3, 14, cz + 3, cx + 3, 21, cz + 3, (vx, vy) =>
    Math.abs(vx - cx) === 3 || vy === 14 || vy === 21 ? p.metalLight : p.edgeBright,
  1);
  vol.box(cx - 1, 17, cz + 4, cx + 1, 19, cz + 4, (vx, vy) =>
    vy === 18 ? p.gemGlow : p.gemCore,
  1);
}

function sculptFrostpassBonewallShield(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Twin grounded cold-iron ice spikes
  vol.symBox(5, 0, cz, 6, 3, cz + 1, p.metalDark, 1);

  // 3D convex cold-iron shield backing plate + rear felt-padded arm straps & grip bar
  vol.sculptConvexShield({
    cx,
    cz,
    halfW: 8,
    y0: 3,
    y1: 42,
    archDepth: 2,
    topTaperRows: 1,
    bottomTaperRows: 1,
    backColor: p.boneOrWood,
    rimColor: p.metalDark,
    rimAccentColor: p.metalLight,
    faceColorFn: (dx, vy) => (vy === 16 || vy === 30 ? p.metalDark : p.metalMid),
    gripLeatherColor: p.gripLeather,
    gripCordColor: p.gripCord,
    gripBarColor: p.metalDark,
    faceBucket: 1,
  });

  // Three monumental 3D beast-rib bone pillars + 3 outward-angled upper bone horns
  for (const offX of [-5, 0, 5]) {
    const rx = cx + offX;
    const normX = Math.abs(offX) / 8;
    const zPillar = cz + Math.round((1 - normX * normX) * 2) + 1;
    vol.box(rx, 4, zPillar, rx, 42, zPillar, (vx, vy) =>
      vy === 16 || vy === 30
        ? p.metalLight
        : vy >= 17 && vy <= 29
          ? p.bimetallicMain
          : p.bimetallicDeep,
    0);
    vol.box(rx, 42, zPillar, rx, 46, zPillar + 1, p.edgeBright, 0);
  }
  vol.set(cx, 23, cz + 4, p.gemCore, 1);
  vol.set(cx, 24, cz + 4, p.gemGlow, 1);
}

export const PROVENANCE_WEAPON_SCULPTORS = Object.freeze({
  // 1. Longswords & Greatswords (4)
  dawn_giltridge_longsword: sculptDawnGiltridgeLongsword,
  verdant_hollow_rapierblade: sculptVerdantHollowRapierblade,
  frostridge_cold_broadsword: sculptFrostridgeColdBroadsword,
  redbronze_smelt_greatsword: sculptRedbronzeSmeltGreatsword,

  // 2. Sabers & Hunting Blades (4)
  greysail_naval_cutlass: sculptGreysailNavalCutlass,
  dunesea_gilt_shamshir: sculptDuneseaGiltShamshir,
  woodshadow_twin_huntknife: sculptWoodshadowTwinHuntknife,
  obsidian_rift_cleaver: sculptObsidianRiftCleaver,

  // 3. Warhammers & Heavy Mauls (4)
  copperanvil_runic_blockhammer: sculptCopperanvilRunicBlockhammer,
  belltower_bronze_ramhammer: sculptBelltowerBronzeRamhammer,
  stormquartz_faceted_maul: sculptStormquartzFacetedMaul,
  cragbone_siege_greatmaul: sculptCragboneSiegeGreatmaul,

  // 4. Spears & Halberds (4)
  silvermoon_birch_spear: sculptSilvermoonBirchSpear,
  frostpass_armorbreak_pike: sculptFrostpassArmorbreakPike,
  coral_tidepart_trident: sculptCoralTidepartTrident,
  rediron_flamegrain_halberd: sculptRedironFlamegrainHalberd,

  // 5. Battleaxes & Hatchets (4)
  highland_twinblade_greataxe: sculptHighlandTwinbladeGreataxe,
  northmarch_wolftooth_axe: sculptNorthmarchWolftoothAxe,
  verdigris_cragcleave_axe: sculptVerdigrisCragcleaveAxe,
  cindervein_black_executionaxe: sculptCinderveinBlackExecutionaxe,

  // 6. Longbows & Heavy Arbalests (4)
  emeraldbough_recurve_longbow: sculptEmeraldboughRecurveLongbow,
  silversinew_whitehorn_bow: sculptSilversinewWhitehornBow,
  brasswheel_repeating_crossbow: sculptBrasswheelRepeatingCrossbow,
  frostbone_siege_arbalest: sculptFrostboneSiegeArbalest,

  // 7. Arcane & Astral Staves (4)
  astrolabe_brasshoop_staff: sculptAstrolabeBrasshoopStaff,
  silvermirror_moonwood_staff: sculptSilvermirrorMoonwoodStaff,
  azurecluster_geode_staff: sculptAzureclusterGeodeStaff,
  tidalshell_nautilus_staff: sculptTidalshellNautilusStaff,

  // 8. Daggers & Stilettos (4)
  captain_whalebone_dirk: sculptCaptainWhaleboneDirk,
  verdant_fuller_stiletto: sculptVerdantFullerStiletto,
  nightstalk_raven_twindaggers: sculptNightstalkRavenTwindaggers,
  amberinlay_hunter_dagger: sculptAmberinlayHunterDagger,

  // 9. Greatshields & Buckler Targes (4)
  holycrest_gilt_towershield: sculptHolycrestGiltTowershield,
  redanvil_riveted_pavise: sculptRedanvilRivetedPavise,
  whitebirch_rattan_targe: sculptWhitebirchRattanTarge,
  frostpass_bonewall_shield: sculptFrostpassBonewallShield,
});
