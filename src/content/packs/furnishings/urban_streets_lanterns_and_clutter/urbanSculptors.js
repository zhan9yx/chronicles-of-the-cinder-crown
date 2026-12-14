/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/urbanSculptors.js
 * 36 bespoke 3D stepped micro-voxel sculptors for Wave 8 Round C10 Subagent 8
 * (`pack_c10_urban_streets_lanterns_and_clutter`).
 *
 * Every sculptor starts strictly on ground plane vy === 0, maintains 100% 6-connected
 * voxel support (`prunedFloatingVoxelCount === 0`), utilizes both material buckets,
 * and exposes 10-11 distinct color gradations on visible outer faces.
 */

/* ============================================================================
 * GROUP 1: STREET LANTERNS, FLORAL BASKETS & SHADE AWNINGS (12)
 * ========================================================================== */

function sculptTwinarmIronLamppost(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Stepped bluestone plinth with corner moss accents & wooden wedge blocks
  vol.box(cx - 3, 0, cz - 3, cx + 3, 3, cz + 3, (vx, vy, vz) => {
    if (vy === 0 && Math.abs(vx - cx) === 3) return p.glowOrLeaf;
    return ((vx + vz) & 1) === 0 ? p.stoneMain : p.stoneLight;
  }, 0);
  vol.box(cx - 2, 4, cz - 2, cx + 2, 6, cz + 2, (vx, vy) =>
    vy === 6 ? p.woodMain : p.woodDark,
  0);

  // Fluted cast-iron column with brass bands & top finial
  vol.box(cx - 1, 7, cz - 1, cx + 1, 46, cz + 1, (vx, vy) => {
    if (vy === 16 || vy === 30 || vy === 41) return p.brassGold;
    if (vy === 17 || vy === 42) return p.brassDeep;
    return ((vx + vy) & 1) === 0 ? p.ironDark : p.ironMid;
  }, 1);
  vol.box(cx, 47, cz, cx, 49, cz, p.brassGold, 1);

  // Twin scrollwork cross-arms & two hanging brass-and-amber glass oil lanterns
  vol.box(cx - 8, 42, cz, cx + 8, 43, cz, p.ironDark, 1);
  vol.symBox(2, 39, cz, 5, 41, cz, p.ironMid, 1);
  vol.symBox(7, 34, cz - 1, 9, 41, cz + 1, (vx, vy) => {
    if (vy === 41 || vy === 34) return p.brassDeep;
    if (vy === 40 || vy === 35) return p.brassGold;
    return vy === 38 ? p.accentA : p.accentB;
  }, 1);
}

function sculptGooseneckWallSconce(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded stone corner pilaster & timber backing stile (z=1..4)
  vol.box(cx - 3, 0, 1, cx + 3, 34, 4, (vx, vy, vz) => {
    if (vy <= 2 && vz === 4) return p.glowOrLeaf;
    if (Math.abs(vx - cx) === 3) return vy & 1 ? p.woodMain : p.woodDark;
    return ((vx + vy) % 3 === 0) ? p.stoneLight : p.stoneMain;
  }, 0);

  // Wrought-iron wall bracket, curved gooseneck arm, wide umbrella hood, and glowing lamp
  vol.box(cx - 1, 20, 5, cx + 1, 29, 6, p.ironDark, 1);
  vol.box(cx - 1, 28, 6, cx + 1, 31, 12, p.ironMid, 1);
  vol.box(cx - 1, 25, 10, cx + 1, 28, 12, p.brassDeep, 1);
  vol.box(cx - 3, 24, 8, cx + 3, 25, 14, (vx, vy, vz) =>
    (Math.abs(vx - cx) === 3 || vz === 14) ? p.brassGold : p.ironDark,
  1);
  vol.box(cx - 2, 18, 9, cx + 2, 23, 13, (vx, vy) => {
    if (vy === 18) return p.brassDeep;
    return vy >= 21 ? p.accentA : p.accentB;
  }, 1);
}

function sculptWroughtHangingBasket(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded stone base & tall wrought-iron shepherd hook post
  vol.box(cx - 3, 0, 1, cx + 3, 3, 6, p.stoneMain, 0);
  vol.box(cx - 1, 3, 2, cx + 1, 35, 3, (vx, vy) =>
    (vy % 7 === 0 ? p.brassGold : ((vy & 1) === 0 ? p.ironDark : p.ironMid)),
  1);
  vol.box(cx - 1, 34, 3, cx + 1, 36, 11, p.ironDark, 1);
  vol.box(cx, 28, 9, cx, 34, 10, p.brassDeep, 1);

  // Coco-lined wire basket overflowing with scarlet petunias, gold daisies & trailing ivy
  vol.box(cx - 4, 21, 5, cx + 4, 25, 13, (vx, vy) =>
    vy === 25 ? p.ironMid : ((vx + vy) & 1 ? p.woodMain : p.woodDark),
  0);
  vol.box(cx - 5, 25, 4, cx + 5, 30, 14, (vx, vy, vz) => {
    const h = (vx * 3 + vy * 5 + vz * 7) % 5;
    if (h === 0) return p.accentA;
    if (h === 1) return p.accentB;
    return (h === 2) ? p.glowOrLeaf : p.stoneLight;
  }, 0);
  // Cascading ivy vines hanging down basket front & sides (6-connected)
  vol.symBox(4, 15, 8, 4, 21, 10, (vx, vy) => (vy & 1 ? p.glowOrLeaf : p.stoneLight), 0);
}

function sculptClaypotGeraniumBox(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Bluestone low feet & ribbed terracotta window trough
  vol.symBox(6, 0, cz - 3, 8, 2, cz + 3, p.stoneMain, 0);
  vol.box(cx - 9, 2, cz - 3, cx + 9, 8, cz + 3, (vx, vy) => {
    if (vy === 8) return p.woodMain;
    if (vy === 2) return p.woodDark;
    return ((vx + vy) & 1) === 0 ? p.brassGold : p.brassDeep;
  }, 0);
  // Dark garden soil bed
  vol.box(cx - 8, 8, cz - 2, cx + 8, 9, cz + 2, (vx) =>
    (vx & 1) === 0 ? p.ironDark : p.ironMid,
  0);

  // Lush rounded geranium foliage studded with scarlet & blush-pink flower clusters (soil peeks at ends)
  vol.box(cx - 7, 9, cz - 3, cx + 7, 14, cz + 3, (vx, vy, vz) => {
    if (vy >= 13 && ((vx + vz) % 3 === 0)) return p.accentA;
    if (vy >= 12 && ((vx * 2 + vz) % 4 === 0)) return p.accentB;
    return ((vx + vy + vz) & 1) === 0 ? p.glowOrLeaf : p.stoneLight;
  }, 1);
  vol.symBox(4, 14, cz - 1, 6, 15, cz + 1, p.accentA, 1);
  vol.box(cx - 1, 14, cz - 1, cx + 1, 15, cz + 1, p.accentB, 1);
}

function sculptStoneStepPlanterPair(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Two-step stone porch threshold slab connecting twin carved stone urns
  vol.box(cx - 10, 0, cz - 4, cx + 10, 2, cz + 4, (vx, vy, vz) =>
    vz === cz + 4 ? p.woodMain : p.stoneMain,
  0);
  vol.box(cx - 10, 2, cz - 4, cx + 10, 4, cz, p.woodDark, 0);

  // Twin carved stone square planters on -X and +X with trimmed boxwood & marigolds
  for (const dir of [-1, 1]) {
    const ux = cx + dir * 6;
    vol.box(ux - 3, 2, cz - 3, ux + 3, 10, cz + 3, (vx, vy) => {
      if (vy === 10) return p.brassGold;
      if (vy === 3) return p.brassDeep;
      return ((vx + vy) & 1) === 0 ? p.stoneMain : p.ironMid;
    }, 1);
    vol.box(ux - 2, 10, cz - 2, ux + 2, 11, cz + 2, p.ironDark, 0);
    vol.box(ux - 3, 11, cz - 3, ux + 3, 17, cz + 3, (vx, vy, vz) => {
      if (vy === 17 && ((vx + vz) & 1) === 0) return p.accentA;
      if (vy === 15 && Math.abs(vx - ux) === 3) return p.accentB;
      return ((vx + vy + vz) & 1) === 0 ? p.glowOrLeaf : p.stoneLight;
    }, 0);
    vol.box(ux - 2, 18, cz - 2, ux + 2, 19, cz + 2, p.glowOrLeaf, 0);
  }
}

function sculptStripedMarketAwning(vol, spec) {
  const p = spec.palette;

  // Rear stone & timber shopfront posts + wrought-iron diagonal awning struts
  vol.symBox(9, 0, 1, 10, 3, 3, p.stoneMain, 0);
  vol.symBox(9, 4, 1, 10, 34, 2, (vx, vy) => (vy & 1 ? p.woodMain : p.woodDark), 0);
  vol.box(2, 33, 1, 21, 35, 3, p.woodDark, 0);
  vol.symBox(9, 22, 3, 9, 25, 8, p.ironDark, 1);
  vol.symBox(9, 25, 8, 9, 28, 13, p.ironMid, 1);

  // Stepped sloped red-and-cream striped canvas canopy with gold scalloped valance
  const slopeSteps = [
    [34, 36, 2, 6],
    [31, 34, 5, 10],
    [28, 31, 9, 14],
  ];
  for (let i = 0; i < slopeSteps.length; i += 1) {
    const [y0, y1, z0, z1] = slopeSteps[i];
    vol.box(1, y0, z0, 22, y1, z1, (vx, vy) => {
      const band = ((vx / 3) | 0) & 1;
      if (band === 0) return vy === y0 ? p.accentB : p.accentA;
      return vy === y0 ? p.glowOrLeaf : p.stoneLight;
    }, 0);
  }
  vol.box(1, 26, 13, 22, 28, 14, (vx, vy) =>
    vy === 26 ? ((vx & 1) ? p.brassGold : p.brassDeep) : p.accentA,
  1);
}

function sculptBambooShadeCanopy(vol, spec) {
  const p = spec.palette;

  // Four grounded stone blocks & green bamboo corner poles lashed with hemp cord
  vol.symBox(9, 0, 2, 10, 2, 3, p.stoneMain, 0);
  vol.symBox(9, 0, 12, 10, 2, 13, p.stoneMain, 0);
  vol.symBox(9, 2, 2, 10, 31, 3, (vx, vy) =>
    (vy % 6 === 0 ? p.ironMid : (vy & 1 ? p.woodMain : p.woodDark)),
  0);
  vol.symBox(9, 2, 12, 10, 27, 13, (vx, vy) =>
    (vy % 6 === 0 ? p.ironDark : (vy & 1 ? p.woodMain : p.glowOrLeaf)),
  0);

  // Sloped woven golden bamboo-slat roof mat + teal cloth valance & dried gourds
  vol.box(1, 30, 1, 22, 33, 8, (vx, vy, vz) =>
    ((vx + vz) & 1) === 0 ? p.brassGold : p.stoneLight,
  0);
  vol.box(1, 27, 7, 22, 30, 14, (vx, vy, vz) =>
    ((vx + vz) & 1) === 0 ? p.brassDeep : p.brassGold,
  0);
  vol.box(2, 24, 13, 21, 27, 13, p.accentA, 1);
  vol.box(5, 22, 12, 6, 26, 13, p.accentB, 1);
  vol.box(17, 22, 12, 18, 26, 13, p.accentB, 1);
}

function sculptBluestoneLowBollard(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved lotus-petal bluestone base with mossy corners
  vol.box(cx - 4, 0, cz - 4, cx + 4, 3, cz + 4, (vx, vy, vz) => {
    if (vy === 0 && Math.abs(vx - cx) === 4 && Math.abs(vz - cz) === 4) return p.glowOrLeaf;
    return vy === 3 ? p.stoneLight : p.woodMain;
  }, 0);
  vol.box(cx - 2, 4, cz - 2, cx + 2, 12, cz + 2, (vx, vy) =>
    ((vx + vy) & 1) === 0 ? p.woodDark : p.stoneMain,
  0);

  // Pierced iron-framed lantern chamber with warm tallow flame core
  vol.box(cx - 3, 13, cz - 3, cx + 3, 19, cz + 3, (vx, vy, vz) => {
    const isCorner = Math.abs(vx - cx) >= 2 && Math.abs(vz - cz) >= 2;
    if (vy === 13 || vy === 19) return p.brassDeep;
    if (isCorner) return (vy & 1) ? p.ironDark : p.ironMid;
    return vy >= 16 ? p.accentA : p.accentB;
  }, 1);

  // Moss-flecked stepped pagoda stone cap & brass finial
  vol.box(cx - 5, 20, cz - 5, cx + 5, 21, cz + 5, (vx, vy, vz) =>
    (Math.abs(vx - cx) === 5 ? p.glowOrLeaf : p.stoneMain),
  0);
  vol.box(cx - 3, 22, cz - 3, cx + 3, 23, cz + 3, p.stoneLight, 0);
  vol.box(cx - 1, 24, cz - 1, cx + 1, 25, cz + 1, p.brassGold, 1);
}

function sculptVineWoodTrellis(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Pine planter trough base filled with dark soil
  vol.box(cx - 9, 0, cz - 3, cx + 9, 5, cz + 3, (vx, vy) => {
    if (vy === 0 || vy === 5) return p.brassGold;
    return ((vx + vy) & 1) === 0 ? p.woodMain : p.woodDark;
  }, 0);
  vol.box(cx - 8, 5, cz - 2, cx + 8, 6, cz + 2, (vx) =>
    (vx & 1) ? p.ironDark : p.ironMid,
  0);

  // Upright pine frame & criss-cross lattice screen
  vol.symBox(8, 6, cz - 1, 9, 32, cz + 1, p.woodDark, 0);
  vol.box(cx - 9, 31, cz - 1, cx + 9, 33, cz + 1, p.brassDeep, 0);
  vol.box(cx - 7, 6, cz, cx + 7, 30, cz, (vx, vy) =>
    ((vx % 3 === 0) || (vy % 4 === 0)) ? p.woodMain : 0,
  0);

  // Climbing green vines studded with violet & rose morning-glory blooms (6-connected from y=6)
  vol.box(cx - 7, 6, cz - 1, cx + 7, 29, cz + 1, (vx, vy, vz) => {
    if (vz === cz) return ((vx % 3 === 0) || (vy % 4 === 0)) ? p.woodMain : p.stoneMain;
    const bx = vx >> 1;
    const by = vy >> 1;
    if (((bx + by) % 3) !== 0 && vy > 8) return 0;
    if ((bx + by) % 4 === 0) return p.accentA;
    if ((bx + by) % 5 === 0) return p.accentB;
    return (by & 1) === 0 ? p.glowOrLeaf : p.stoneLight;
  }, 1);
}

function sculptBeamPaperLanternRow(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Twin stone plinths, dark lacquered posts, and carved crossbeam
  vol.symBox(10, 0, cz - 3, 11, 3, cz + 3, (vx, vy) =>
    vy === 3 ? p.stoneLight : p.stoneMain,
  0);
  vol.symBox(10, 4, cz - 1, 11, 38, cz + 1, (vx, vy) =>
    (vy % 9 === 0 ? p.brassGold : (vy & 1 ? p.woodMain : p.woodDark)),
  0);
  vol.box(1, 37, cz - 1, 24, 40, cz + 1, (vx, vy) =>
    vy === 40 ? p.ironDark : p.woodMain,
  0);

  // Three festive crimson & apricot oiled-paper lanterns with black hoops & golden tassels
  for (const lx of [cx - 6, cx, cx + 6]) {
    vol.box(lx, 34, cz, lx, 36, cz, p.ironMid, 1);
    vol.box(lx - 2, 26, cz - 2, lx + 2, 33, cz + 2, (vx, vy) => {
      if (vy === 33 || vy === 26) return p.ironDark;
      if (vy === 30) return p.glowOrLeaf;
      return lx === cx ? p.accentB : p.accentA;
    }, 1);
    vol.box(lx, 22, cz, lx, 25, cz, (vx, vy) =>
      vy === 25 ? p.brassDeep : p.brassGold,
    1);
  }
}

function sculptBrassWindproofLamp(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Stone curb footing & sturdy chamfered oak corner post with iron bands
  vol.box(cx - 3, 0, cz - 3, cx + 3, 4, cz + 3, (vx, vy) =>
    vy === 4 ? p.stoneLight : p.stoneMain,
  0);
  vol.box(cx - 2, 5, cz - 2, cx + 2, 23, cz + 2, (vx, vy) => {
    if (vy === 11 || vy === 21) return p.ironMid;
    return ((vx + vy) & 1) === 0 ? p.woodMain : p.woodDark;
  }, 0);

  // Caged storm lantern with teal-tinted glass corners, bright flame, and double brass chimney
  vol.box(cx - 3, 24, cz - 3, cx + 3, 25, cz + 3, p.brassDeep, 1);
  vol.box(cx - 3, 26, cz - 3, cx + 3, 32, cz + 3, (vx, vy, vz) => {
    const isCorner = Math.abs(vx - cx) === 3 && Math.abs(vz - cz) === 3;
    if (isCorner) return p.ironDark;
    if (vy === 29 && (Math.abs(vx - cx) === 3 || Math.abs(vz - cz) === 3)) return p.glowOrLeaf;
    return vy >= 29 ? p.accentA : p.accentB;
  }, 1);
  vol.box(cx - 4, 33, cz - 4, cx + 4, 34, cz + 4, p.brassGold, 1);
  vol.box(cx - 2, 35, cz - 2, cx + 2, 37, cz + 2, p.brassDeep, 1);
}

function sculptArchwayBuntingBanner(vol, spec) {
  const p = spec.palette;
  const cz = vol.centerZ;

  // Twin stone bases, pine gateway posts, side shop signboards, and top cross-lintel
  vol.symBox(10, 0, cz - 2, 11, 3, cz + 2, p.stoneMain, 0);
  vol.symBox(10, 4, cz - 1, 11, 37, cz + 1, (vx, vy) =>
    (vy % 8 === 0 ? p.ironDark : (vy & 1 ? p.woodMain : p.woodDark)),
  0);
  vol.box(1, 36, cz - 1, 24, 39, cz + 1, (vx, vy) =>
    vy === 39 ? p.ironMid : p.woodDark,
  0);
  // Flanking merchant wooden placards
  vol.box(0, 20, cz, 1, 28, cz, p.brassDeep, 0);
  vol.box(24, 20, cz, 25, 28, cz, p.brassDeep, 0);

  // Festive row of colorful stepped triangular cloth pennants hanging beneath lintel
  const pennantColors = [p.accentA, p.brassGold, p.accentB, p.glowOrLeaf, p.stoneLight];
  for (let i = 0; i < 5; i += 1) {
    const px = 4 + i * 4;
    const col = pennantColors[i % pennantColors.length];
    vol.box(px - 1, 31, cz, px + 1, 35, cz, col, 1);
    vol.box(px, 28, cz, px, 30, cz, col, 1);
  }
}

/* ============================================================================
 * GROUP 2: MARKET CASKS, CRATES, PRODUCE STALLS, CARTS & RACKS (12)
 * ========================================================================== */

function sculptOakAleCaskStack(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Timber skid chocks on ground
  vol.box(2, 0, 2, 19, 2, 11, (vx, vy) =>
    vy === 0 ? p.glowOrLeaf : p.woodDark,
  0);

  // Two bottom iron-hooped white-oak ale casks + one top centered cask
  const casks = [
    [2, 7, 2, 11],
    [11, 16, 2, 11],
    [6, 12, 11, 20],
  ];
  for (let i = 0; i < casks.length; i += 1) {
    const [x0, x1, y0, y1] = casks[i];
    vol.box(x0, y0, 2, x1, y1, 11, (vx, vy, vz) => {
      if (vz === 3 || vz === 10) return (vy & 1) ? p.ironDark : p.ironMid;
      if (vz === 2 || vz === 11) return p.stoneMain;
      return ((vx + vy) & 1) === 0 ? p.woodMain : p.woodDark;
    }, 0);
    const midX = (x0 + x1) >> 1;
    const midY = (y0 + y1) >> 1;
    vol.set(midX, midY, 12, p.brassGold, 1);
    vol.set(midX, midY - 1, 12, p.brassDeep, 1);
    vol.set(midX + 1, midY + 1, 11, p.accentA, 1);
  }
  // Hanging pewter tasting mug & straw rope coil
  vol.box(17, 6, 6, 18, 9, 8, p.stoneLight, 1);
  vol.box(17, 2, 9, 19, 4, 11, p.accentB, 0);
}

function sculptRopedCargoCratePile(vol, spec) {
  const p = spec.palette;

  // Large bottom pine crates with black-iron corner brackets & customs wax seals
  vol.box(1, 0, 2, 11, 10, 12, (vx, vy, vz) => {
    const onCorner = (vx === 1 || vx === 11) && (vz === 2 || vz === 12);
    if (onCorner) return (vy & 1) ? p.ironDark : p.ironMid;
    if (vy === 5 || vx === 6) return p.brassGold;
    return ((vx + vy) & 1) === 0 ? p.woodMain : p.woodDark;
  }, 0);
  vol.box(12, 0, 3, 20, 9, 14, (vx, vy, vz) => {
    if (vy === 4 || vz === 8) return p.brassDeep;
    return ((vx + vz) & 1) === 0 ? p.stoneMain : p.woodMain;
  }, 0);
  vol.box(8, 6, 12, 9, 8, 12, p.accentA, 1);
  vol.box(15, 5, 14, 17, 7, 14, p.accentB, 1);

  // Upper stacked crate + waterproof green tarpaulin bundle tied in hemp rope
  vol.box(4, 11, 4, 13, 19, 12, (vx, vy) => {
    if (vx === 8 || vy === 15) return p.brassGold;
    return ((vx + vy) & 1) === 0 ? p.stoneLight : p.stoneMain;
  }, 0);
  vol.box(13, 10, 5, 19, 15, 12, (vx, vy) =>
    vy === 13 ? p.brassDeep : p.glowOrLeaf,
  1);
}

function sculptSlantedVeggieStall(vol, spec) {
  const p = spec.palette;

  // Four pine stall legs, cross-aprons, and two slanted wet-burlap produce trays
  vol.symBox(9, 0, 2, 10, 16, 3, p.woodDark, 0);
  vol.symBox(9, 0, 12, 10, 10, 13, p.woodDark, 0);
  vol.box(2, 6, 2, 21, 9, 13, p.woodMain, 0);
  vol.box(2, 9, 8, 21, 12, 14, (vx) => (vx & 1 ? p.stoneMain : p.brassDeep), 0);
  vol.box(2, 13, 2, 21, 17, 8, (vx) => (vx & 1 ? p.ironMid : p.woodMain), 0);

  // Lower tray compartments: bright orange carrots, purple eggplants, leafy green cabbages
  vol.box(3, 12, 9, 8, 15, 13, (vx, vy) => (vy === 15 ? p.glowOrLeaf : p.accentA), 1);
  vol.box(9, 12, 9, 14, 15, 13, (vx, vy) => (vy === 15 ? p.stoneLight : p.accentB), 1);
  vol.box(15, 12, 9, 20, 16, 13, (vx, vy) => ((vx + vy) & 1 ? p.glowOrLeaf : p.stoneLight), 0);

  // Upper tray: golden ribbed pumpkins & dark iron scale weight + overhead price board
  vol.box(4, 17, 3, 11, 21, 7, (vx, vy) => (vy === 21 ? p.stoneLight : p.brassGold), 1);
  vol.box(13, 17, 3, 19, 20, 7, (vx) => (vx & 1 ? p.accentA : p.brassGold), 1);
  vol.box(20, 17, 3, 21, 24, 4, p.ironDark, 1);
}

function sculptBambooRedfruitStand(vol, spec) {
  const p = spec.palette;

  // Crossed timber trestle legs & slatted tabletop
  vol.symBox(8, 0, 3, 9, 11, 12, (vx, vy) => (vy & 1 ? p.woodMain : p.ironMid), 0);
  vol.box(2, 11, 2, 21, 13, 13, p.woodMain, 0);

  // Four woven golden-bamboo shallow fruit baskets filled with apples, oranges, pears & leaves
  const baskets = [
    [3, 10, 3, 7, p.accentA, p.stoneLight],
    [13, 20, 3, 7, p.glowOrLeaf, p.stoneLight],
    [3, 10, 8, 12, p.accentB, p.accentA],
    [13, 20, 8, 12, p.accentA, p.glowOrLeaf],
  ];
  for (let i = 0; i < baskets.length; i += 1) {
    const [x0, x1, z0, z1, cMain, cAlt] = baskets[i];
    vol.box(x0, 13, z0, x1, 15, z1, (vx, vy, vz) =>
      (vx === x0 || vx === x1 || vz === z0 || vz === z1) ? p.brassGold : p.brassDeep,
    0);
    vol.box(x0 + 1, 15, z0 + 1, x1 - 1, 18, z1 - 1, (vx, vy, vz) =>
      ((vx + vy + vz) % 3 === 0) ? cAlt : cMain,
    1);
  }
  // Chalked wooden price placard upright at back
  vol.box(11, 13, 2, 12, 22, 3, p.ironDark, 0);
  vol.box(9, 19, 2, 14, 23, 3, (vx, vy) => (vy === 19 ? p.woodDark : p.stoneMain), 1);
}

function sculptTwowheelPlankHandcart(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Twin iron-rimmed wooden wheels grounded at y=0..10 + front rest legs at z=20
  vol.symBox(8, 0, 6, 9, 10, 14, (vx, vy, vz) => {
    const onRim = vy === 0 || vy === 10 || vz === 6 || vz === 14;
    if (onRim) return (vy + vz) & 1 ? p.ironDark : p.ironMid;
    if (vy === 5 && vz === 10) return p.brassGold;
    return p.woodDark;
  }, 1);
  vol.symBox(5, 0, 20, 6, 7, 21, p.woodDark, 0);

  // Elm plank cart bed, side rails, and forward push handles
  vol.box(cx - 7, 7, 3, cx + 7, 9, 21, (vx, vy, vz) =>
    ((vx + vz) & 1) === 0 ? p.woodMain : p.woodDark,
  0);
  vol.symBox(6, 9, 3, 7, 13, 18, p.brassDeep, 0);
  vol.symBox(5, 8, 21, 6, 10, 25, p.woodMain, 0);

  // Cart cargo: burlap grain sack, terracotta wine jar, and crate of apples & greens
  vol.box(cx - 5, 9, 4, cx, 15, 10, p.stoneMain, 0);
  vol.box(cx + 1, 9, 4, cx + 5, 16, 9, p.stoneLight, 1);
  vol.box(cx - 5, 9, 11, cx + 5, 14, 17, (vx, vy, vz) => {
    if (vy <= 11) return p.brassGold;
    if ((vx + vz) % 3 === 0) return p.accentA;
    return (vx & 1) ? p.accentB : p.glowOrLeaf;
  }, 1);
}

function sculptSaltedFishDryingRack(vol, spec) {
  const p = spec.palette;

  // Cedar A-frame legs & twin horizontal drying poles
  vol.symBox(9, 0, 2, 10, 14, 4, p.woodDark, 0);
  vol.symBox(9, 0, 9, 10, 14, 11, p.woodDark, 0);
  vol.symBox(9, 13, 4, 10, 27, 9, p.woodMain, 0);
  vol.box(1, 26, 6, 22, 28, 7, p.brassDeep, 0);
  vol.box(2, 18, 5, 21, 19, 8, p.woodMain, 0);

  // Hanging silver salted fish & orange-red dried squid rows (6-connected to top/mid poles)
  for (let x = 4; x <= 19; x += 3) {
    const isSquid = (x & 1) === 1;
    vol.box(x, 19, 6, x + 1, 26, 7, (vx, vy) => {
      if (vy === 26) return p.brassGold;
      if (isSquid) return vy <= 21 ? p.glowOrLeaf : p.accentA;
      return vy === 20 ? p.ironMid : ((vy & 1) ? p.stoneLight : p.stoneMain);
    }, 1);
  }

  // Woven fish creel basket & coarse-salt wooden tub underneath on ground
  vol.box(4, 0, 4, 10, 6, 9, (vx, vy) => (vy === 6 ? p.stoneLight : p.brassGold), 0);
  vol.box(13, 0, 4, 19, 5, 9, (vx, vy) =>
    vy === 5 ? p.accentB : (vy === 2 ? p.ironDark : p.woodDark),
  1);
}

function sculptClayjarPickleCounter(vol, spec) {
  const p = spec.palette;

  // Thick elm vendor table with front apron & lower shelf
  vol.box(2, 0, 2, 21, 12, 11, (vx, vy, vz) => {
    if (vy === 11 || vy === 12) return p.woodMain;
    if (vz === 11 && vy >= 4) return (vx & 1) ? p.woodDark : p.woodMain;
    return p.woodDark;
  }, 0);

  // Brown-glazed & celadon-glazed wide-belly pickle jars sealed with red cloth & hemp twine
  const jarXs = [5, 11, 17];
  for (let i = 0; i < jarXs.length; i += 1) {
    const jx = jarXs[i];
    const bodyCol = i === 1 ? p.stoneMain : p.ironMid;
    vol.box(jx - 2, 13, 4, jx + 2, 19, 9, (vx, vy) =>
      vy === 13 ? p.ironDark : bodyCol,
    1);
    vol.box(jx - 1, 20, 5, jx + 1, 22, 8, (vx, vy) =>
      vy === 20 ? p.brassGold : p.accentA,
    1);
  }

  // Tasting saucer of spiced orange/green radish cubes & brass steelyard scale at front
  vol.box(7, 13, 10, 10, 14, 11, (vx, vy) =>
    vy === 13 ? p.stoneLight : ((vx & 1) ? p.accentB : p.glowOrLeaf),
  1);
  vol.box(14, 13, 10, 16, 14, 11, p.brassDeep, 1);
}

function sculptClothBoltUprightRack(vol, spec) {
  const p = spec.palette;

  // Stepped beechwood upright display frame with brass tailor shears & yardstick
  vol.symBox(8, 0, 2, 9, 3, 11, p.woodDark, 0);
  vol.symBox(8, 3, 4, 9, 28, 7, (vx, vy) => (vy & 1 ? p.woodMain : p.ironMid), 0);
  vol.box(2, 27, 4, 19, 29, 7, p.woodDark, 0);
  vol.box(19, 14, 5, 20, 23, 6, (vx, vy) => (vy >= 20 ? p.ironDark : p.brassGold), 1);

  // Four horizontal tiers of vibrant dyed fabric bolts (indigo, crimson, marigold, emerald)
  const bolts = [
    [6, 10, p.stoneLight, p.stoneMain],
    [12, 16, p.accentA, p.brassDeep],
    [18, 21, p.accentB, p.stoneMain],
    [23, 26, p.glowOrLeaf, p.brassGold],
  ];
  for (let i = 0; i < bolts.length; i += 1) {
    const [y0, y1, mainCol, coreCol] = bolts[i];
    vol.box(3, y0, 3, 18, y1, 8, (vx, vy, vz) => {
      if (vx === 3 || vx === 18) return coreCol;
      if (vz === 8 && vx >= 13) return mainCol;
      return mainCol;
    }, 1);
  }
}

function sculptTinbucketYokeSet(vol, spec) {
  const p = spec.palette;
  const cz = vol.centerZ;

  // Bluestone paving pad under twin iron-banded cedar water buckets filled with clear well water
  vol.box(2, 0, cz - 4, 19, 1, cz + 4, (vx) => (vx & 1 ? p.stoneMain : p.stoneLight), 0);

  for (const bx of [5, 16]) {
    vol.box(bx - 3, 2, cz - 3, bx + 3, 10, cz + 3, (vx, vy, vz) => {
      const onRim = Math.abs(vx - bx) === 3 || Math.abs(vz - cz) === 3;
      if (!onRim && vy >= 9) return ((vx + vz) & 1) ? p.accentB : p.accentA;
      if (vy === 4 || vy === 8) return (vx & 1) ? p.ironDark : p.ironMid;
      return (vy & 1) ? p.woodMain : p.woodDark;
    }, 1);
    // Iron bail handle arch
    vol.symBox(0, 11, cz, 0, 12, cz, p.ironDark, 1);
    vol.box(bx - 2, 11, cz, bx + 2, 12, cz, p.ironMid, 1);
  }

  // Curved mulberry shoulder yoke pole resting across both bails + wooden water ladle
  vol.box(2, 13, cz - 1, 19, 14, cz + 1, (vx) =>
    (vx === 5 || vx === 16) ? p.brassGold : p.glowOrLeaf,
  0);
  vol.box(8, 10, cz + 1, 11, 12, cz + 3, p.brassDeep, 0);
}

function sculptBurlapGrainPallet(vol, spec) {
  const p = spec.palette;

  // Slatted pine moisture-barrier pallet grounded on 3 runners
  vol.box(1, 0, 1, 18, 3, 16, (vx, vy) =>
    vy <= 1 ? p.woodDark : ((vx & 1) ? p.woodMain : p.ironMid),
  0);

  // Plump stacked burlap grain sacks with red mill stencil & one open sack showing golden wheat
  vol.box(2, 4, 2, 10, 11, 9, (vx, vy) => {
    if (vy === 8 && vx >= 5 && vx <= 7) return p.accentA;
    return ((vx + vy) & 1) === 0 ? p.stoneMain : p.accentB;
  }, 0);
  vol.box(11, 4, 3, 17, 10, 10, (vx, vy) =>
    ((vx + vy) & 1) === 0 ? p.stoneLight : p.stoneMain,
  0);
  vol.box(4, 11, 4, 13, 16, 10, (vx, vy) =>
    vy === 16 ? p.ironDark : p.stoneLight,
  0);

  // Open sack at front brimming with golden wheat kernels, wooden scoop & tally tag
  vol.box(6, 4, 10, 15, 11, 15, (vx, vy, vz) => {
    const onWall = vx === 6 || vx === 15 || vz === 10 || vz === 15;
    if (!onWall && vy >= 9) return ((vx + vz) & 1) ? p.brassGold : p.brassDeep;
    return p.stoneMain;
  }, 1);
  vol.box(15, 11, 12, 17, 13, 13, p.glowOrLeaf, 1);
}

function sculptCobblerRepairKitbox(vol, spec) {
  const p = spec.palette;

  // Multi-drawer locust-wood cobbler toolbox with brass pulls & carry bar
  vol.box(2, 0, 3, 12, 8, 11, (vx, vy, vz) => {
    if (vz === 11 && (vy === 3 || vy === 6) && vx === 7) return p.brassGold;
    if (vy === 8) return p.stoneMain;
    return ((vx + vy) & 1) === 0 ? p.woodMain : p.woodDark;
  }, 0);
  // Waxed thread spools, leather mallet & bristle brush laid out on lid
  vol.box(3, 9, 5, 5, 11, 7, p.stoneLight, 1);
  vol.box(6, 9, 5, 8, 11, 7, p.accentA, 1);
  vol.box(9, 9, 5, 11, 10, 8, p.glowOrLeaf, 0);

  // Cast-iron cobbler shoe-last anvil on oak block + folding leather camp stool
  vol.box(14, 0, 2, 18, 4, 6, p.woodDark, 0);
  vol.box(15, 5, 3, 17, 11, 5, p.ironDark, 1);
  vol.box(14, 11, 2, 19, 13, 6, p.ironMid, 1);

  vol.box(14, 0, 8, 19, 6, 12, (vx, vy) =>
    vy >= 5 ? p.accentB : p.brassDeep,
  0);
}

function sculptWickerFlowerBasket(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Folding pine display stool grounded at y=0..6
  vol.symBox(4, 0, cz - 3, 5, 6, cz + 3, p.ironMid, 0);
  vol.box(cx - 6, 6, cz - 4, cx + 6, 7, cz + 4, p.ironDark, 0);

  // Peeled-willow woven basket with high arched carry handle & twine shears
  vol.box(cx - 6, 8, cz - 4, cx + 6, 14, cz + 4, (vx, vy, vz) => {
    if (vy === 14) return p.brassGold;
    return ((vx + vy + vz) & 1) === 0 ? p.woodMain : p.woodDark;
  }, 0);
  vol.symBox(5, 15, cz, 6, 19, cz, p.brassDeep, 0);
  vol.box(cx - 5, 20, cz, cx + 5, 21, cz, p.brassGold, 0);

  // Damp moss bed packed with golden sunflowers, crimson roses & violet lavender spikes
  vol.box(cx - 5, 14, cz - 3, cx + 5, 18, cz + 3, (vx, vy, vz) => {
    if (vx <= cx - 2 && vy >= 16) return ((vx + vz) & 1) ? p.accentB : p.ironDark;
    if (vx >= cx + 2 && vy >= 16) return p.glowOrLeaf;
    if (vy >= 16) return p.accentA;
    return ((vx + vz) & 1) ? p.stoneLight : p.stoneMain;
  }, 1);
}

/* ============================================================================
 * GROUP 3: STONE WELLS, NOTICE PILLAR & ALLEY FIXTURES (12)
 * ========================================================================== */

function sculptWindlassStreetWell(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Chamfered bluestone well curb with moss joints & glistening deep water surface inside
  vol.box(cx - 7, 0, cz - 7, cx + 7, 11, cz + 7, (vx, vy, vz) => {
    const dx = Math.abs(vx - cx);
    const dz = Math.abs(vz - cz);
    if (dx === 7 && dz === 7) return 0;
    const isInside = dx <= 4 && dz <= 4;
    if (isInside) {
      if (vy > 7) return 0;
      return ((vx + vz) & 1) === 0 ? p.accentA : p.accentB;
    }
    if (vy <= 1 && (((vx >> 1) + (vz >> 1)) % 3 === 0)) return p.glowOrLeaf;
    return (((vx >> 1) + (vy >> 1) + (vz >> 1)) & 1) === 0 ? p.stoneMain : p.stoneLight;
  }, 1);

  // Twin oak uprights, wooden windlass drum, iron hand-crank, hemp rope & hanging bucket
  vol.symBox(5, 12, cz - 1, 6, 30, cz + 1, (vx, vy) => (vy & 1 ? p.woodMain : p.woodDark), 0);
  vol.box(cx - 5, 23, cz, cx + 5, 25, cz, (vx) =>
    Math.abs(vx - cx) <= 2 ? p.brassGold : p.woodDark,
  0);
  vol.box(cx + 7, 21, cz, cx + 8, 25, cz, p.ironDark, 1);
  vol.box(cx, 17, cz, cx, 23, cz, p.brassGold, 1);
  vol.box(cx - 2, 13, cz - 2, cx + 2, 17, cz + 2, (vx, vy) =>
    vy === 15 ? p.ironMid : p.woodMain,
  1);

  // Pitched terracotta-shingle well canopy roof
  vol.box(cx - 8, 30, cz - 6, cx + 8, 32, cz + 6, p.brassDeep, 0);
  vol.box(cx - 7, 32, cz - 4, cx + 7, 35, cz + 4, p.brassDeep, 0);
  vol.box(cx - 6, 35, cz - 2, cx + 6, 37, cz + 2, p.ironDark, 1);
}

function sculptOctagonalWaterBasin(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Octagonal bluestone plaza basin brimming with clear spring water
  vol.box(cx - 8, 0, cz - 8, cx + 8, 9, cz + 8, (vx, vy, vz) => {
    const dx = Math.abs(vx - cx);
    const dz = Math.abs(vz - cz);
    if (dx + dz >= 13) return 0;
    if (dx <= 5 && dz <= 5 && dx + dz <= 8 && vy >= 3) {
      if (vy > 7) return 0;
      return ((vx + vz) & 1) === 0 ? p.accentA : p.accentB;
    }
    if (vy === 0 && ((vx + vz) % 5 === 0)) return p.glowOrLeaf;
    if (vy === 9) return p.stoneLight;
    return ((vx + vy) & 1) === 0 ? p.stoneMain : p.woodDark;
  }, 1);

  // Central carved stone pedestal with brass lion-spout fountain finial & falling water stream
  vol.box(cx - 2, 3, cz - 2, cx + 2, 19, cz + 2, (vx, vy) => {
    if (vy === 12) return p.ironMid;
    return (vy & 1) ? p.woodMain : p.ironDark;
  }, 0);
  vol.box(cx - 2, 19, cz - 2, cx + 2, 23, cz + 2, (vx, vy) =>
    vy >= 22 ? p.brassGold : p.brassDeep,
  1);
  vol.box(cx, 8, cz + 3, cx, 20, cz + 3, p.accentB, 1);
}

function sculptSteppedCapNoticePillar(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Stepped bluestone base & sturdy octagonal oak notice kiosk column
  vol.box(cx - 5, 0, cz - 5, cx + 5, 4, cz + 5, (vx, vy) =>
    vy === 4 ? p.ironDark : p.stoneMain,
  0);
  vol.box(cx - 4, 5, cz - 4, cx + 4, 30, cz + 4, (vx, vy, vz) => {
    const dx = Math.abs(vx - cx);
    const dz = Math.abs(vz - cz);
    if (dx === 4 && dz === 4) return 0;
    // Pinned guild bounty bills, wax seals & blue market edicts on all 4 faces
    if ((dx === 4 || dz === 4) && vy >= 9 && vy <= 26) {
      if (vy === 17 || vy === 26) return p.woodDark;
      if ((vx + vy + vz) % 7 === 0) return p.accentA;
      if ((vx + vy + vz) % 6 === 0) return p.accentB;
      return ((vy >> 2) & 1) === 0 ? p.stoneLight : p.glowOrLeaf;
    }
    return (vy & 1) ? p.woodMain : p.woodDark;
  }, 0);

  // Patinated verdigris-bronze stepped pyramidal rain roof & brass finial
  vol.box(cx - 6, 30, cz - 6, cx + 6, 32, cz + 6, p.brassDeep, 1);
  vol.box(cx - 4, 33, cz - 4, cx + 4, 36, cz + 4, p.ironMid, 1);
  vol.box(cx - 2, 37, cz - 2, cx + 2, 38, cz + 2, p.brassDeep, 1);
  vol.set(cx, 39, cz, p.brassGold, 1);
}

function sculptIronbandStreetBin(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Stone footing & cedar-stave street waste barrel bound with twin wrought-iron hoops
  vol.box(cx - 4, 0, cz - 4, cx + 4, 1, cz + 4, p.stoneMain, 0);
  vol.box(cx - 4, 2, cz - 4, cx + 4, 17, cz + 4, (vx, vy, vz) => {
    const dx = Math.abs(vx - cx);
    const dz = Math.abs(vz - cz);
    if (dx === 4 && dz === 4) return 0;
    if (dx <= 2 && dz <= 2 && vy >= 15) {
      return ((vx + vz) & 1) ? p.accentB : p.accentA;
    }
    if (vy === 5 || vy === 13) return (vx & 1) ? p.ironDark : p.ironMid;
    return ((vx + vz) & 1) === 0 ? p.woodMain : p.woodDark;
  }, 1);

  // Side wrought-iron lug handles, brass hinge & angled half-hood rain cover
  vol.symBox(5, 11, cz - 1, 5, 13, cz + 1, p.ironDark, 1);
  vol.box(cx - 4, 18, cz - 4, cx + 4, 20, cz + 1, (vx, vy) =>
    vy === 20 ? p.glowOrLeaf : p.stoneLight,
  0);
  vol.box(cx - 1, 20, cz - 2, cx + 1, 21, cz, p.brassGold, 1);
  vol.set(cx, 18, cz - 4, p.brassDeep, 1);
}

function sculptStoneslabAlleyBench(vol, spec) {
  const p = spec.palette;
  const cz = vol.centerZ;

  // Twin carved lion-paw bluestone pedestals with mossy base trim
  vol.symBox(7, 0, cz - 3, 10, 8, cz + 3, (vx, vy) => {
    if (vy === 0) return (vx & 1) ? p.glowOrLeaf : p.ironDark;
    return (vy & 1) ? p.woodMain : p.ironMid;
  }, 0);

  // Thick polished bluestone bench slab
  vol.box(1, 8, cz - 4, 24, 10, cz + 4, (vx, vy) =>
    vy === 10 ? p.stoneMain : p.woodDark,
  0);

  // Indigo-printed cotton seat cushion with red corner tassels & woven palm-leaf fan on top
  vol.box(4, 11, cz - 3, 12, 12, cz + 3, (vx, vy, vz) => {
    if (vx === 4 || vx === 12) return p.accentB;
    return ((vx + vz) & 1) === 0 ? p.accentA : p.stoneLight;
  }, 1);
  vol.box(15, 11, cz - 2, 19, 11, cz + 2, (vx) =>
    vx === 19 ? p.brassDeep : p.brassGold,
  1);
}

function sculptAlleyHitchingBollard(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Heavy bevel-edged corner stone wheel-guard base
  vol.box(cx - 4, 0, cz - 4, cx + 4, 5, cz + 4, (vx, vy, vz) => {
    if (vy === 0 && Math.abs(vx - cx) === 4) return p.glowOrLeaf;
    return vy === 5 ? p.accentA : p.stoneMain;
  }, 0);

  // Fluted stone post, wrought-iron tie cleat, coiled hemp tether rope, and carved beast finial
  vol.box(cx - 2, 6, cz - 2, cx + 2, 19, cz + 2, (vx, vy) => {
    if (vy >= 11 && vy <= 13) return (vx & 1) ? p.woodMain : p.woodDark;
    return (vy & 1) ? p.stoneLight : p.stoneMain;
  }, 0);
  vol.box(cx - 3, 14, cz - 1, cx + 3, 15, cz + 1, (vx) =>
    Math.abs(vx - cx) === 3 ? p.brassGold : p.ironDark,
  1);
  // Hanging hemp tether end
  vol.box(cx + 2, 6, cz + 2, cx + 3, 11, cz + 2, p.brassDeep, 0);

  // Carved crouching stone guardian beast finial on top with red collar ribbon
  vol.box(cx - 3, 20, cz - 3, cx + 3, 21, cz + 3, p.accentB, 1);
  vol.box(cx - 2, 22, cz - 2, cx + 2, 25, cz + 3, (vx, vy) =>
    vy === 25 ? p.accentA : p.ironMid,
  1);
}

function sculptRainwaterCopperVat(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved bluestone plinth grounded at y=0..3
  vol.box(cx - 6, 0, cz - 6, cx + 6, 3, cz + 6, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 6 && Math.abs(vz - cz) === 6) return 0;
    return vy === 3 ? p.glowOrLeaf : p.stoneMain;
  }, 0);

  // Wide-bellied patinated purple-copper rainwater & fire-safety vat brimming with water
  vol.box(cx - 7, 4, cz - 7, cx + 7, 19, cz + 7, (vx, vy, vz) => {
    const dx = Math.abs(vx - cx);
    const dz = Math.abs(vz - cz);
    if (dx + dz >= 11) return 0;
    if (dx <= 4 && dz <= 4 && dx + dz <= 6 && vy >= 7) {
      if (vy > 17) return 0;
      return ((vx + vz) & 1) === 0 ? p.accentA : p.accentB;
    }
    if (vy === 19) return p.brassGold;
    if ((vx + vy + vz) % 4 === 0) return p.stoneLight;
    if ((vx + vy) % 5 === 0) return p.woodDark;
    return (vy & 1) ? p.woodMain : p.brassDeep;
  }, 1);

  // Twin cast-brass beast-mask lug handles on flanks + wooden water dipper on rim
  vol.symBox(7, 12, cz - 1, 8, 15, cz + 1, (vx, vy) =>
    vy === 15 ? p.brassGold : p.ironDark,
  1);
  vol.box(cx + 1, 19, cz + 3, cx + 4, 20, cz + 5, p.ironMid, 0);
}

function sculptLeaningWallLadder(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded stone & timber trestle prop at back (z=2..5) + stack of spare red bricks
  vol.box(cx - 5, 0, 2, cx + 5, 2, 6, p.stoneMain, 0);
  vol.symBox(4, 2, 2, 5, 34, 3, p.woodDark, 0);
  vol.box(cx - 5, 33, 2, cx + 5, 35, 4, p.woodDark, 0);
  vol.box(cx - 4, 2, 3, cx, 6, 6, (vx, vy) => ((vx + vy) & 1 ? p.accentA : p.accentB), 0);

  // Slanted ash-wood two-rail 7-rung repair ladder leaning from z=14 (y=0) up to z=4 (y=36)
  const ladderSteps = [
    [0, 6, 13, 15],
    [5, 12, 11, 13],
    [11, 18, 9, 11],
    [17, 24, 7, 9],
    [23, 30, 5, 7],
    [29, 36, 3, 5],
  ];
  for (let i = 0; i < ladderSteps.length; i += 1) {
    const [y0, y1, z0, z1] = ladderSteps[i];
    vol.symBox(3, y0, z0, 4, y1, z1, p.woodMain, 0);
    vol.box(cx - 3, y0 + 2, z0, cx + 3, y0 + 2, z1, p.brassGold, 0);
  }

  // Hanging iron pail of white lime mortar, mason trowel & blue rag on mid rung
  vol.box(cx - 1, 15, 11, cx + 2, 20, 13, (vx, vy) => {
    if (vy === 20) return p.stoneLight;
    if (vy === 18) return p.ironDark;
    return p.ironMid;
  }, 1);
  vol.box(cx - 3, 18, 11, cx - 2, 21, 12, p.glowOrLeaf, 1);
  vol.set(cx + 2, 20, 12, p.brassDeep, 1);
}

function sculptBootblackFootrest(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Walnut shoeshine box with brass corner bindings & side polish trays
  vol.box(cx - 6, 0, cz - 4, cx + 6, 6, cz + 4, (vx, vy, vz) => {
    const isCorner = Math.abs(vx - cx) === 6 && Math.abs(vz - cz) === 4;
    if (isCorner) return (vy & 1) ? p.brassGold : p.brassDeep;
    if (vy === 6 && Math.abs(vx - cx) >= 3) return p.stoneMain;
    return ((vx + vy) & 1) === 0 ? p.woodMain : p.woodDark;
  }, 0);

  // Angled cast-iron boot sole footrest pedestal in center
  vol.box(cx - 1, 6, cz - 1, cx + 1, 10, cz + 1, p.ironDark, 1);
  vol.box(cx - 2, 10, cz - 3, cx + 2, 11, cz + 2, p.ironMid, 1);
  vol.box(cx - 2, 11, cz + 1, cx + 2, 12, cz + 3, p.ironDark, 1);

  // Red & blue beeswax polish tins, horsehair brush, and folded buffing cloth
  vol.box(cx - 5, 7, cz - 2, cx - 4, 8, cz - 1, p.accentA, 1);
  vol.box(cx - 5, 7, cz + 1, cx - 4, 8, cz + 2, p.accentB, 1);
  vol.box(cx + 3, 7, cz - 2, cx + 5, 8, cz, p.glowOrLeaf, 0);
  vol.box(cx + 3, 7, cz + 1, cx + 5, 8, cz + 3, p.stoneLight, 1);
}

function sculptIrongrateStormDrain(vol, spec) {
  const p = spec.palette;

  // Raised bluestone sidewalk curb & arched catch-basin throat at rear (y=0..8, height=0.32m >= 0.25m)
  vol.box(1, 0, 1, 20, 8, 5, (vx, vy) => {
    if (vy === 0 && (vx % 5 === 0)) return p.glowOrLeaf;
    if (vy >= 7) return p.stoneLight;
    if (vy <= 3 && vx >= 7 && vx <= 14) return p.ironDark;
    return ((vx + vy) & 1) === 0 ? p.stoneMain : p.woodDark;
  }, 0);
  vol.box(9, 8, 2, 12, 8, 4, p.brassGold, 1);

  // Heavy slotted cast-iron storm grate set into street stone rim with trickling water & autumn leaves
  vol.box(1, 0, 6, 20, 3, 12, (vx, vy, vz) => {
    if (vx <= 2 || vx >= 19 || vz === 12) return p.woodMain;
    if (vy <= 1) return ((vx + vz) & 1) ? p.accentB : p.ironDark;
    return (vx & 1) === 0 ? p.ironMid : p.ironDark;
  }, 1);
  // Fallen amber leaves & brass inspection bolt caught on grate edge
  vol.box(4, 3, 8, 5, 3, 9, p.accentA, 0);
  vol.set(17, 3, 10, p.brassDeep, 1);
}

function sculptVentedBreadHamper(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Four damp-proof wooden feet & open-weave rattan bakery hamper lined in crisp white linen
  vol.symBox(4, 0, cz - 3, 5, 2, cz - 2, p.ironDark, 0);
  vol.symBox(4, 0, cz + 2, 5, 2, cz + 3, p.ironDark, 0);
  vol.box(cx - 5, 2, cz - 4, cx + 5, 15, cz + 4, (vx, vy, vz) => {
    if (vy >= 13) return ((vx + vz) & 1) ? p.stoneMain : p.stoneLight;
    return ((vx + vy + vz) & 1) === 0 ? p.woodMain : p.woodDark;
  }, 0);
  // Red gingham ribbon band & wheat-crest wooden badge on front
  vol.box(cx - 5, 9, cz + 4, cx + 5, 10, cz + 4, p.accentB, 1);
  vol.box(cx - 1, 6, cz + 4, cx + 1, 8, cz + 4, p.ironMid, 0);

  // Crusty golden baguettes & sesame round loaves standing tall out of linen liner
  vol.box(cx - 4, 15, cz - 2, cx - 2, 22, cz, (vx, vy) =>
    (vy & 1) ? p.brassGold : p.accentA,
  1);
  vol.box(cx - 1, 15, cz - 1, cx + 1, 23, cz + 1, (vx, vy) =>
    vy === 23 ? p.glowOrLeaf : p.brassGold,
  1);
  vol.box(cx + 2, 15, cz - 2, cx + 4, 19, cz + 2, (vx, vy) =>
    vy >= 18 ? p.glowOrLeaf : p.brassDeep,
  1);
}

function sculptNightwatchBrassGong(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Bluestone shoe-blocks & red-lacquered mortise-and-tenon pine gong frame
  vol.symBox(6, 0, cz - 3, 8, 2, cz + 3, p.stoneMain, 0);
  vol.symBox(6, 3, cz - 1, 7, 28, cz + 1, (vx, vy) =>
    (vy % 8 === 0 ? p.ironDark : (vy & 1 ? p.woodMain : p.woodDark)),
  0);
  vol.box(cx - 8, 27, cz - 1, cx + 8, 30, cz + 1, (vx, vy) =>
    vy === 30 ? p.ironMid : p.woodMain,
  0);

  // Heavy hammered brass gong suspended by crimson silk cords
  vol.symBox(2, 23, cz, 2, 26, cz, p.accentA, 1);
  vol.box(cx - 4, 12, cz, cx + 4, 22, cz, (vx, vy) => {
    const dx = Math.abs(vx - cx);
    const dy = Math.abs(vy - 17);
    if (dx === 4 && (dy >= 4)) return 0;
    if (dx <= 1 && dy <= 1) return p.accentB;
    if (dx === 4 || dy === 5) return p.brassDeep;
    return p.brassGold;
  }, 1);

  // Padded striker mallet & small nightwatchman oil lantern hooked on side post
  vol.box(cx + 8, 15, cz, cx + 8, 22, cz, (vx, vy) =>
    vy <= 17 ? p.stoneLight : p.woodDark,
  0);
  vol.box(cx - 9, 17, cz - 1, cx - 8, 22, cz + 1, (vx, vy) =>
    (vy === 22 || vy === 17) ? p.ironDark : p.glowOrLeaf,
  1);
}

export const URBAN_FURNISHING_SCULPTORS = Object.freeze({
  // Group 1 (12): Street Lanterns, Floral Baskets & Shade Awnings
  twinarm_iron_lamppost: sculptTwinarmIronLamppost,
  gooseneck_wall_sconce: sculptGooseneckWallSconce,
  wrought_hanging_basket: sculptWroughtHangingBasket,
  claypot_geranium_box: sculptClaypotGeraniumBox,
  stone_step_planter_pair: sculptStoneStepPlanterPair,
  striped_market_awning: sculptStripedMarketAwning,
  bamboo_shade_canopy: sculptBambooShadeCanopy,
  bluestone_low_bollard: sculptBluestoneLowBollard,
  vine_wood_trellis: sculptVineWoodTrellis,
  beam_paper_lantern_row: sculptBeamPaperLanternRow,
  brass_windproof_lamp: sculptBrassWindproofLamp,
  archway_bunting_banner: sculptArchwayBuntingBanner,

  // Group 2 (12): Casks, Crates, Produce Stalls, Handcart & Street Vendors
  oak_ale_cask_stack: sculptOakAleCaskStack,
  roped_cargo_crate_pile: sculptRopedCargoCratePile,
  slanted_veggie_stall: sculptSlantedVeggieStall,
  bamboo_redfruit_stand: sculptBambooRedfruitStand,
  twowheel_plank_handcart: sculptTwowheelPlankHandcart,
  salted_fish_drying_rack: sculptSaltedFishDryingRack,
  clayjar_pickle_counter: sculptClayjarPickleCounter,
  cloth_bolt_upright_rack: sculptClothBoltUprightRack,
  tinbucket_yoke_set: sculptTinbucketYokeSet,
  burlap_grain_pallet: sculptBurlapGrainPallet,
  cobbler_repair_kitbox: sculptCobblerRepairKitbox,
  wicker_flower_basket: sculptWickerFlowerBasket,

  // Group 3 (12): Wells, Notice Pillar & Alley Fixtures
  windlass_street_well: sculptWindlassStreetWell,
  octagonal_water_basin: sculptOctagonalWaterBasin,
  stepped_cap_notice_pillar: sculptSteppedCapNoticePillar,
  ironband_street_bin: sculptIronbandStreetBin,
  stoneslab_alley_bench: sculptStoneslabAlleyBench,
  alley_hitching_bollard: sculptAlleyHitchingBollard,
  rainwater_copper_vat: sculptRainwaterCopperVat,
  leaning_wall_ladder: sculptLeaningWallLadder,
  bootblack_footrest: sculptBootblackFootrest,
  irongrate_storm_drain: sculptIrongrateStormDrain,
  vented_bread_hamper: sculptVentedBreadHamper,
  nightwatch_brass_gong: sculptNightwatchBrassGong,
});
