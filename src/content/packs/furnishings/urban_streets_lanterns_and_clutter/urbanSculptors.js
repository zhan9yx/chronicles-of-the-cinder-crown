/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/urbanSculptors.js
 * 36 V2 sculpted micro-voxel builders for Wave 8 Round C10 Subagent 8
 * (`pack_c10_urban_streets_lanterns_and_clutter`), powered by `VoxelCraftKernel`.
 *
 * Every sculptor starts strictly on ground plane vy === 0, maintains 100% 6-connected
 * voxel support (`prunedFloatingVoxelCount === 0`), eliminates 1-voxel checkerboard
 * wall noise, utilizes both material buckets, and exposes >= 10 distinct colors.
 */

/* ============================================================================
 * GROUP 1: STREET LANTERNS, FLORAL BASKETS & SHADE AWNINGS (12)
 * ========================================================================== */

function sculptTwinarmIronLamppost(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Octagonal beveled bluestone plinth with mossy ground corners & timber collar
  vol.sculptDisc(cx, cz, 0, 3, 5, 5, p.stoneMain, p.stoneLight, 0);
  vol.set(cx - 4, 0, cz - 3, p.glowOrLeaf, 0);
  vol.set(cx + 3, 0, cz + 3, p.glowOrLeaf, 0);
  vol.sculptDisc(cx, cz, 4, 6, 4, 4, p.stoneLight, p.stoneMain, 0);
  vol.sculptBevelBox(cx - 3, 7, cz - 3, cx + 2, 9, cz + 2, 1, p.woodDark, p.woodMain, 0);

  // Fluted cast-iron column with stepped brass moldings & spire finial
  vol.box(cx - 2, 10, cz - 2, cx + 1, 15, cz + 1, p.ironDark, 1);
  vol.box(cx - 2, 16, cz - 2, cx + 1, 17, cz + 1, p.brassDeep, 1);
  vol.box(cx - 1, 18, cz - 1, cx, 60, cz, p.ironMid, 1);
  vol.box(cx - 2, 28, cz - 2, cx + 1, 29, cz + 1, p.brassGold, 1);
  vol.box(cx - 2, 44, cz - 2, cx + 1, 45, cz + 1, p.brassDeep, 1);
  vol.box(cx - 2, 57, cz - 2, cx + 1, 58, cz + 1, p.brassGold, 1);
  vol.box(cx - 1, 61, cz - 1, cx, 63, cz, p.ironDark, 1);
  vol.box(cx - 1, 64, cz - 1, cx, 66, cz, p.brassGold, 1);

  // Twin curved wrought-iron scrollwork cross-arms & hanging brass hexagonal oil lanterns
  vol.box(cx - 12, 56, cz - 1, cx + 11, 57, cz, p.ironDark, 1);
  for (const dir of [-1, 1]) {
    const ax = dir > 0 ? cx : cx - 1;
    vol.sculptSpine(
      [
        { x: ax + dir * 1, y: 49, z: cz - 0.5, r: 1.05, color: p.ironMid },
        { x: ax + dir * 5, y: 52, z: cz - 0.5, r: 1.05, color: p.ironMid },
        { x: ax + dir * 9, y: 56, z: cz - 0.5, r: 1.05, color: p.brassDeep },
      ],
      1,
      8
    );
    const lx = dir > 0 ? cx + 10 : cx - 11;
    vol.box(lx, 53, cz - 1, lx, 55, cz, p.brassDeep, 1);
    vol.sculptBevelBox(lx - 2, 51, cz - 3, lx + 2, 52, cz + 2, 1, p.brassGold, p.brassDeep, 1);
    vol.sculptBevelBox(lx - 2, 45, cz - 3, lx + 2, 50, cz + 2, 1, p.accentA, p.ironDark, 1);
    vol.box(lx - 1, 46, cz - 2, lx + 1, 48, cz + 1, p.accentB, 1);
    vol.box(lx - 1, 43, cz - 2, lx + 1, 44, cz + 1, p.brassDeep, 1);
    vol.set(lx, 42, cz - 1, p.brassGold, 1);
  }
}

function sculptGooseneckWallSconce(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Ashlar bluestone corner pilaster with mortar courses, timber quoins & mossy footing
  vol.sculptBevelBox(cx - 5, 0, 1, cx + 5, 4, 7, 1, p.stoneMain, p.stoneLight, 0);
  vol.box(cx - 4, 0, 7, cx - 2, 1, 7, p.glowOrLeaf, 0);
  vol.box(cx - 4, 5, 1, cx + 4, 47, 6, (vx, vy, vz) => {
    if (Math.abs(vx - cx) === 4) return vy % 8 === 0 ? p.woodDark : p.woodMain;
    if (vy % 6 === 0) return p.woodDark;
    return vz === 6 && Math.abs(vx - cx) <= 2 ? p.stoneLight : p.stoneMain;
  }, 0);
  vol.sculptBevelBox(cx - 5, 47, 1, cx + 5, 49, 7, 1, p.stoneLight, p.stoneMain, 0);

  // Riveted wrought-iron backplate, S-scroll lower strut & arched gooseneck arm
  vol.box(cx - 2, 24, 7, cx + 2, 39, 8, p.ironDark, 1);
  vol.set(cx - 1, 26, 8, p.brassGold, 1);
  vol.set(cx + 1, 37, 8, p.brassGold, 1);
  vol.sculptSpine(
    [
      { x: cx, y: 36, z: 8, r: 1.15, color: p.ironDark },
      { x: cx, y: 42, z: 12, r: 1.15, color: p.ironMid },
      { x: cx, y: 41, z: 16, r: 1.1, color: p.ironMid },
      { x: cx, y: 36, z: 16, r: 1.1, color: p.brassDeep },
    ],
    1,
    8
  );
  vol.sculptSpine(
    [
      { x: cx, y: 27, z: 8, r: 1.05, color: p.ironMid },
      { x: cx, y: 31, z: 11, r: 1.05, color: p.ironMid },
      { x: cx, y: 36, z: 13, r: 1.05, color: p.ironDark },
    ],
    1,
    7
  );

  // Scalloped umbrella reflector hood & glowing amber glass lamp cage
  vol.sculptDisc(cx, 16, 34, 35, 5, 5, p.ironDark, p.brassGold, 1);
  vol.sculptDisc(cx, 16, 36, 36, 3, 3, p.brassDeep, p.brassGold, 1);
  vol.sculptBevelBox(cx - 2, 26, 14, cx + 2, 33, 18, 1, p.accentA, p.ironMid, 1);
  vol.box(cx - 1, 27, 15, cx + 1, 29, 17, p.accentB, 1);
  vol.box(cx - 1, 24, 15, cx + 1, 25, 17, p.brassDeep, 1);
}

function sculptWroughtHangingBasket(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Beveled stone plinth & wrought-iron stand post with brass collars
  vol.sculptBevelBox(cx - 4, 0, 1, cx + 4, 4, 8, 1, p.stoneMain, p.ironMid, 0);
  vol.box(cx - 1, 5, 3, cx + 1, 47, 5, (_vx, vy) =>
    vy % 11 === 0 ? p.brassGold : p.ironDark,
  1);

  // Shepherd-hook scroll arch & decorative lower scroll brace
  vol.sculptSpine(
    [
      { x: cx, y: 45, z: 4, r: 1.15, color: p.ironDark },
      { x: cx, y: 49, z: 9, r: 1.15, color: p.ironMid },
      { x: cx, y: 48, z: 14, r: 1.1, color: p.ironMid },
      { x: cx, y: 43, z: 14, r: 1.05, color: p.brassGold },
    ],
    1,
    8
  );
  vol.sculptSpine(
    [
      { x: cx, y: 35, z: 5, r: 1.05, color: p.ironMid },
      { x: cx, y: 40, z: 8, r: 1.05, color: p.ironMid },
      { x: cx, y: 46, z: 10, r: 1.05, color: p.brassDeep },
    ],
    1,
    7
  );
  vol.box(cx, 36, 13, cx, 43, 14, p.brassDeep, 1);

  // Coco-lined wire basket vessel brimming with petunias, golden daisies & cascading ivy
  vol.sculptHollowVessel({
    cx,
    cz: 14,
    y0: 27,
    yRim: 34,
    rxFoot: 3,
    rzFoot: 3,
    rxBelly: 5,
    rzBelly: 5,
    rxRim: 6,
    rzRim: 6,
    wallThickness: 2,
    bodyHex: p.woodMain,
    rimHex: p.ironMid,
    bandHex: p.woodDark,
    bandYs: [29, 32],
    liquidY: 33,
    liquidHex: p.woodDark,
    liquidAltHex: p.stoneLight,
    bodyBucket: 0,
    bandBucket: 1,
    liquidBucket: 0,
  });

  vol.sculptBush(cx, 36, 14, 5.6, 3.8, 5.6, p.glowOrLeaf, p.stoneLight, p.accentA, p.accentB, 0);
  vol.sculptMound(cx - 3, 38, 13, 2.2, 1.8, 2.2, p.accentA, p.accentB, 1);
  vol.sculptMound(cx + 3, 37, 15, 2.2, 1.8, 2.2, p.accentB, p.accentA, 1);

  // Cascading 6-connected ivy vines hanging over basket sides
  vol.box(cx - 5, 20, 13, cx - 5, 31, 14, p.stoneLight, 0);
  vol.box(cx - 5, 18, 14, cx - 5, 22, 14, p.glowOrLeaf, 0);
  vol.box(cx + 5, 21, 14, cx + 5, 31, 15, p.glowOrLeaf, 0);
  vol.box(cx, 22, 19, cx + 1, 31, 19, p.stoneLight, 0);
}

function sculptClaypotGeraniumBox(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved bluestone lion-paw trough blocks
  vol.symBox(8, 0, cz - 4, 11, 3, cz + 3, p.stoneMain, 0);

  // Flared ribbed terracotta window planter trough with rolled lip & dark garden soil
  vol.sculptBevelBox(cx - 12, 3, cz - 4, cx + 11, 6, cz + 3, 1, p.brassDeep, p.woodDark, 0);
  vol.sculptBevelBox(cx - 13, 7, cz - 5, cx + 12, 10, cz + 4, 1, p.brassGold, p.brassDeep, 0);
  vol.sculptBevelBox(cx - 14, 11, cz - 5, cx + 13, 12, cz + 4, 1, p.woodMain, p.brassGold, 0);
  vol.box(cx - 12, 12, cz - 3, cx + 11, 13, cz + 2, (vx) =>
    (vx & 2) === 0 ? p.ironDark : p.ironMid,
  0);

  // Three rounded geranium foliage clusters & scarlet/blush flower umbels
  const moundXs = [cx - 8, cx, cx + 7];
  for (let i = 0; i < moundXs.length; i += 1) {
    const mx = moundXs[i];
    const bloomA = (i & 1) === 0 ? p.accentA : p.accentB;
    const bloomB = (i & 1) === 0 ? p.accentB : p.accentA;
    vol.sculptBush(mx, 16, cz, 4.4, 3.6, 4.4, p.glowOrLeaf, p.stoneLight, bloomA, bloomB, 0);
    vol.sculptMound(mx, 20, cz, 2.2, 1.8, 2.2, bloomA, bloomB, 1);
  }
}

function sculptStoneStepPlanterPair(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Two-step beveled bluestone porch threshold connecting twin stone urns
  vol.sculptBevelBox(cx - 13, 0, cz - 6, cx + 12, 2, cz + 5, 1, p.woodMain, p.woodDark, 0);
  vol.sculptBevelBox(cx - 13, 3, cz - 6, cx + 12, 4, cz + 1, 1, p.woodDark, p.stoneMain, 0);
  vol.box(cx - 2, 0, cz + 5, cx + 1, 1, cz + 5, p.brassDeep, 0);

  // Twin carved octagonal stone urns with trimmed two-tier boxwood & marigold blooms
  for (const dir of [-1, 1]) {
    const ux = cx + dir * 7;
    vol.sculptHollowVessel({
      cx: ux,
      cz: cz - 1,
      y0: 3,
      yRim: 12,
      rxFoot: 3,
      rzFoot: 3,
      rxBelly: 4,
      rzBelly: 4,
      rxRim: 5,
      rzRim: 5,
      wallThickness: 2,
      bodyHex: p.stoneMain,
      rimHex: p.brassGold,
      bandHex: p.ironMid,
      bandYs: [5, 10],
      liquidY: 12,
      liquidHex: p.ironDark,
      liquidAltHex: p.brassDeep,
      bodyBucket: 0,
      bandBucket: 1,
      liquidBucket: 0,
    });

    vol.sculptBush(ux, 14, cz - 1, 4.2, 3.2, 4.2, p.glowOrLeaf, p.stoneLight, p.accentA, p.accentB, 0);
    vol.sculptMound(ux, 18, cz - 1, 2.8, 2.4, 2.8, p.stoneLight, p.glowOrLeaf, 0);
    vol.box(ux - 1, 20, cz - 2, ux + 1, 21, cz, dir < 0 ? p.accentA : p.accentB, 1);
  }
}

function sculptStripedMarketAwning(vol, spec) {
  const p = spec.palette;

  // Grounded stone shoes, chamfered shopfront timber posts & carved lintel beam
  vol.symBox(12, 0, 1, 14, 4, 5, p.stoneMain, 0);
  vol.symBox(12, 5, 2, 13, 47, 4, (_vx, vy) =>
    vy % 12 === 0 ? p.brassDeep : p.woodDark,
  0);
  vol.box(2, 46, 1, 29, 49, 4, p.woodMain, 0);

  // Curved wrought-iron diagonal wall struts with brass boss plates
  for (const sx of [3, 28]) {
    vol.box(sx, 29, 4, sx, 34, 5, p.brassGold, 1);
    vol.sculptSpine(
      [
        { x: sx, y: 31, z: 5, r: 1.15, color: p.ironDark },
        { x: sx, y: 35, z: 12, r: 1.1, color: p.ironMid },
        { x: sx, y: 39, z: 19, r: 1.1, color: p.ironDark },
      ],
      1,
      8
    );
  }

  // Smooth 5-band sloped crimson-and-cream striped canvas canopy
  const steps = [
    [47, 49, 3, 7],
    [45, 47, 6, 10],
    [43, 45, 9, 13],
    [41, 43, 12, 16],
    [39, 41, 15, 20],
  ];
  for (let i = 0; i < steps.length; i += 1) {
    const [y0, y1, z0, z1] = steps[i];
    vol.box(1, y0, z0, 30, y1, z1, (vx, vy) => {
      const stripe = ((vx / 4) | 0) & 1;
      if (stripe === 0) return vy === y0 ? p.accentB : p.accentA;
      return vy === y0 ? p.glowOrLeaf : p.stoneLight;
    }, 0);
  }

  // Scalloped front valance with golden fringe tassels
  vol.box(1, 36, 19, 30, 39, 20, (vx, vy) => {
    if (vy === 36) return ((vx >> 1) & 1) === 0 ? p.brassGold : p.brassDeep;
    return (((vx / 4) | 0) & 1) === 0 ? p.accentA : p.stoneLight;
  }, 1);
}

function sculptBambooShadeCanopy(vol, spec) {
  const p = spec.palette;

  // Four stone column shoes & segmented green bamboo corner poles with hemp lashings
  vol.symBox(12, 0, 2, 14, 3, 5, p.stoneMain, 0);
  vol.symBox(12, 0, 16, 14, 3, 19, p.stoneMain, 0);
  vol.symBox(12, 4, 3, 13, 43, 4, (_vx, vy) =>
    vy % 8 === 0 ? p.ironMid : p.woodMain,
  0);
  vol.symBox(12, 4, 17, 13, 37, 18, (_vx, vy) =>
    vy % 8 === 0 ? p.ironDark : p.glowOrLeaf,
  0);

  // Bamboo perimeter purlins & diagonal corner braces
  vol.box(2, 42, 3, 29, 43, 4, p.woodDark, 0);
  vol.box(2, 36, 17, 29, 37, 18, p.woodDark, 0);
  vol.symBox(12, 31, 4, 13, 33, 7, p.ironMid, 0);

  // 4-step sloped golden bamboo-slat woven roof mat
  const mats = [
    [44, 46, 2, 7, p.stoneLight, p.brassGold],
    [42, 44, 6, 11, p.brassGold, p.stoneLight],
    [40, 42, 10, 15, p.brassGold, p.brassDeep],
    [38, 40, 14, 20, p.brassDeep, p.brassGold],
  ];
  for (let i = 0; i < mats.length; i += 1) {
    const [y0, y1, z0, z1, c0, c1] = mats[i];
    vol.box(1, y0, z0, 30, y1, z1, (vx) => (((vx / 4) | 0) & 1 ? c0 : c1), 0);
  }

  // Teal cloth front valance & twin double-bulb dried bottle gourds
  vol.box(3, 33, 18, 28, 36, 18, p.accentA, 1);
  for (const gx of [7, 24]) {
    vol.box(gx, 33, 17, gx, 37, 17, p.ironDark, 1);
    vol.sculptMound(gx, 31, 17, 1.6, 1.8, 1.6, p.accentB, p.brassGold, 1);
    vol.sculptMound(gx, 27, 17, 2.3, 2.5, 2.3, p.accentB, p.brassDeep, 1);
  }
}

function sculptBluestoneLowBollard(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved octagonal lotus bluestone base with corner moss tufts
  vol.sculptDisc(cx, cz, 0, 3, 7, 7, p.woodMain, p.stoneMain, 0);
  vol.box(cx - 6, 0, cz - 5, cx - 5, 1, cz - 4, p.glowOrLeaf, 0);
  vol.box(cx + 4, 0, cz + 4, cx + 5, 1, cz + 5, p.glowOrLeaf, 0);
  vol.sculptDisc(cx, cz, 4, 6, 5, 5, p.stoneLight, p.woodDark, 0);

  // Waisted stone pedestal shaft
  vol.sculptDisc(cx, cz, 7, 18, 3, 3, p.woodDark, p.stoneMain, 0);
  vol.sculptDisc(cx, cz, 19, 20, 5, 5, p.stoneMain, p.brassDeep, 0);

  // Pierced iron-framed lantern chamber with warm tallow candle flame
  vol.box(cx - 4, 21, cz - 4, cx + 3, 29, cz + 3, (vx, vy, vz) => {
    const ax = Math.min(vx - (cx - 4), cx + 3 - vx);
    const az = Math.min(vz - (cz - 4), cz + 3 - vz);
    if (ax === 0 && az === 0) return p.ironDark;
    if (vy === 21 || vy === 29) return p.ironMid;
    return vy >= 25 ? p.accentA : p.accentB;
  }, 1);

  // Two-tier mossy pagoda stone eaves & brass lotus finial
  vol.sculptBevelBox(cx - 7, 30, cz - 7, cx + 6, 32, cz + 6, 2, p.stoneMain, p.glowOrLeaf, 0);
  vol.sculptBevelBox(cx - 5, 33, cz - 5, cx + 4, 35, cz + 4, 1, p.stoneLight, p.stoneMain, 0);
  vol.box(cx - 2, 36, cz - 2, cx + 1, 37, cz + 1, p.brassDeep, 1);
  vol.box(cx - 1, 38, cz - 1, cx, 39, cz, p.brassGold, 1);
}

function sculptVineWoodTrellis(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Beveled pine planter trough on stone shoes with brass corner straps & soil
  vol.symBox(9, 0, cz - 3, 12, 1, cz + 2, p.ironMid, 0);
  vol.sculptBevelBox(cx - 13, 2, cz - 3, cx + 12, 7, cz + 2, 1, p.woodMain, p.woodDark, 0);
  vol.symBox(11, 3, cz - 3, 12, 6, cz + 2, p.brassGold, 1);
  vol.box(cx - 11, 7, cz - 2, cx + 10, 8, cz + 1, p.ironDark, 0);

  // Mortised pine trellis posts, cornice cap & clean wide-grid lattice screen
  vol.symBox(11, 8, cz - 1, 12, 42, cz, p.woodDark, 0);
  vol.sculptBevelBox(cx - 14, 42, cz - 2, cx + 13, 44, cz + 1, 1, p.brassDeep, p.brassGold, 0);
  vol.box(cx - 10, 9, cz, cx + 9, 41, cz, (vx, vy) =>
    vx % 6 === 0 || vy % 8 === 0 ? p.woodMain : 0,
  0);

  // Two winding morning-glory vine stems with foliage clusters & violet/rose blooms
  for (const offset of [-5, 4]) {
    vol.sculptSpine(
      [
        { x: cx + offset, y: 8, z: cz - 0.5, r: 1.15, color: p.stoneMain },
        { x: cx + offset + 2, y: 20, z: cz - 0.5, r: 1.15, color: p.stoneLight },
        { x: cx + offset - 2, y: 31, z: cz - 0.5, r: 1.1, color: p.glowOrLeaf },
        { x: cx + offset + 1, y: 40, z: cz - 0.5, r: 1.05, color: p.stoneLight },
      ],
      0,
      7
    );
  }
  const blooms = [
    [cx - 4, 18, p.accentA, p.accentB],
    [cx + 5, 22, p.accentB, p.accentA],
    [cx - 6, 32, p.accentB, p.accentA],
    [cx + 3, 35, p.accentA, p.accentB],
  ];
  for (let i = 0; i < blooms.length; i += 1) {
    const [bx, by, cA, cB] = blooms[i];
    vol.sculptBush(bx, by, cz, 2.6, 2.2, 2.0, p.glowOrLeaf, p.stoneMain, cA, cB, 1);
  }
}

function sculptBeamPaperLanternRow(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Twin beveled bluestone plinths, lacquered posts, bracket corbels & stepped crossbeam
  vol.symBox(14, 0, cz - 4, 16, 4, cz + 3, p.stoneMain, 0);
  vol.symBox(14, 4, cz - 3, 16, 5, cz + 2, p.stoneLight, 0);
  vol.symBox(14, 6, cz - 1, 15, 52, cz, (_vx, vy) =>
    vy % 13 === 0 ? p.brassGold : p.woodDark,
  0);
  vol.symBox(11, 48, cz - 1, 13, 51, cz, p.woodMain, 0);
  vol.sculptBevelBox(1, 52, cz - 2, 34, 55, cz + 1, 1, p.woodMain, p.woodDark, 0);
  vol.box(2, 56, cz - 1, 33, 56, cz, p.ironDark, 0);

  // Three plump octagonal crimson & apricot oiled-paper lanterns with black hoops & gold tassels
  const lanterns = [
    [cx - 8, p.accentA, p.accentB],
    [cx, p.accentB, p.glowOrLeaf],
    [cx + 8, p.accentA, p.glowOrLeaf],
  ];
  for (let i = 0; i < lanterns.length; i += 1) {
    const [lx, bodyCol, glowCol] = lanterns[i];
    vol.box(lx - 1, 48, cz - 1, lx, 51, cz, p.ironMid, 1);
    vol.sculptDisc(lx, cz, 46, 47, 2, 2, p.ironDark, p.brassDeep, 1);
    vol.sculptDisc(lx, cz, 43, 45, 3, 3, bodyCol, bodyCol, 1);
    vol.sculptDisc(lx, cz, 39, 42, 4, 4, glowCol, bodyCol, 1);
    vol.sculptDisc(lx, cz, 36, 38, 3, 3, bodyCol, bodyCol, 1);
    vol.sculptDisc(lx, cz, 34, 35, 2, 2, p.ironDark, p.brassGold, 1);
    vol.box(lx - 1, 29, cz - 1, lx, 33, cz, (_vx, vy) =>
      vy >= 32 ? p.brassDeep : p.brassGold,
    1);
  }
}

function sculptBrassWindproofLamp(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Beveled bluestone curb plinth & chamfered oak post with iron bands
  vol.sculptBevelBox(cx - 5, 0, cz - 5, cx + 4, 5, cz + 4, 1, p.stoneMain, p.stoneLight, 0);
  vol.sculptBevelBox(cx - 3, 6, cz - 3, cx + 2, 32, cz + 2, 1, p.woodMain, p.woodDark, 0);
  vol.sculptBevelBox(cx - 3, 14, cz - 3, cx + 2, 15, cz + 2, 1, p.ironMid, p.ironDark, 1);
  vol.sculptBevelBox(cx - 3, 27, cz - 3, cx + 2, 28, cz + 2, 1, p.ironMid, p.brassGold, 1);

  // Brass gallery tray, caged storm-glass lantern chamber & double windproof chimney hood
  vol.sculptDisc(cx, cz, 33, 34, 5, 5, p.brassDeep, p.brassGold, 1);
  vol.box(cx - 4, 35, cz - 4, cx + 3, 44, cz + 3, (vx, vy, vz) => {
    const onX = vx === cx - 4 || vx === cx + 3;
    const onZ = vz === cz - 4 || vz === cz + 3;
    if (onX && onZ) return p.ironDark;
    if (vy === 39 && (onX || onZ)) return p.ironMid;
    if ((onX || onZ) && (vy === 35 || vy === 44)) return p.glowOrLeaf;
    return vy >= 40 ? p.accentA : p.accentB;
  }, 1);
  vol.sculptDisc(cx, cz, 45, 46, 6, 6, p.brassGold, p.brassDeep, 1);
  vol.sculptDisc(cx, cz, 47, 49, 4, 4, p.brassDeep, p.brassGold, 1);
  vol.sculptDisc(cx, cz, 50, 52, 2, 2, p.ironDark, p.brassGold, 1);
}

function sculptArchwayBuntingBanner(vol, spec) {
  const p = spec.palette;
  const cz = vol.centerZ;

  // Stepped stone bases, mortised pine archway posts, knee braces & top cross-lintel
  vol.symBox(15, 0, cz - 3, 17, 4, cz + 2, p.stoneMain, 0);
  vol.symBox(15, 5, cz - 1, 16, 53, cz, (_vx, vy) =>
    vy % 12 === 0 ? p.ironDark : p.woodDark,
  0);
  vol.symBox(12, 47, cz - 1, 14, 51, cz, p.woodMain, 0);
  vol.sculptBevelBox(2, 52, cz - 2, 35, 55, cz + 1, 1, p.woodMain, p.ironMid, 0);
  vol.box(3, 56, cz - 1, 34, 56, cz, p.brassDeep, 0);

  // Flanking merchant wooden placards hung from side iron brackets
  vol.box(0, 30, cz - 1, 2, 41, cz, (vx, vy) =>
    vy === 41 ? p.ironDark : vx === 0 ? p.brassGold : p.brassDeep,
  0);
  vol.box(35, 30, cz - 1, 37, 41, cz, (vx, vy) =>
    vy === 41 ? p.ironDark : vx === 37 ? p.brassGold : p.brassDeep,
  0);

  // Braided rope line & 6 stepped triangular cloth bunting pennants
  vol.box(4, 50, cz - 1, 33, 51, cz, p.stoneLight, 1);
  const pennantCols = [p.accentA, p.brassGold, p.accentB, p.glowOrLeaf, p.stoneLight, p.accentA];
  for (let i = 0; i < 6; i += 1) {
    const px = 6 + i * 5;
    const col = pennantCols[i];
    vol.box(px - 2, 47, cz - 1, px + 2, 49, cz, col, 1);
    vol.box(px - 1, 43, cz - 1, px + 1, 46, cz, col, 1);
    vol.box(px, 40, cz - 1, px, 42, cz, p.brassGold, 1);
  }
}

/* ============================================================================
 * GROUP 2: MARKET CASKS, CRATES, PRODUCE STALLS, CARTS & RACKS (12)
 * ========================================================================== */

function sculptOakAleCaskStack(vol, spec) {
  const p = spec.palette;

  // Timber skid chock frame resting on stone damp-pads
  vol.box(3, 0, 3, 28, 1, 16, p.glowOrLeaf, 0);
  vol.box(3, 2, 4, 28, 3, 6, p.woodDark, 0);
  vol.box(3, 2, 13, 28, 3, 15, p.woodDark, 0);

  // Two bottom bulging iron-hooped white-oak ale casks + one top centered cask
  const casks = [
    { cx: 9, cy: 9 },
    { cx: 22, cy: 9 },
    { cx: 15, cy: 20 },
  ];
  for (let i = 0; i < casks.length; i += 1) {
    const { cx, cy } = casks[i];
    vol.sculptBarrel({
      cx,
      cy,
      z0: 3,
      z1: 16,
      rEnd: 5,
      rMid: 6,
      woodHex: p.woodMain,
      woodAltHex: p.woodDark,
      headHex: p.stoneMain,
      hoopHex: p.ironDark,
    });
    // Brass tap spigot & red brewery bung seal on front head
    vol.box(cx - 1, cy - 1, 17, cx, cy, 18, p.brassGold, 1);
    vol.set(cx, cy - 2, 18, p.brassDeep, 1);
    vol.set(cx + 1, cy + 2, 16, p.accentA, 1);
  }
  // Bridge chocks supporting upper barrel + pewter tasting tankard & hemp rope coil
  vol.box(12, 13, 6, 18, 15, 13, p.ironMid, 0);
  vol.sculptHollowVessel({
    cx: 27,
    cz: 9,
    y0: 4,
    yRim: 9,
    rxFoot: 2,
    rzFoot: 2,
    rxBelly: 2,
    rzBelly: 2,
    rxRim: 2,
    rzRim: 2,
    wallThickness: 1,
    bodyHex: p.stoneLight,
    rimHex: p.ironMid,
    liquidY: 8,
    liquidHex: p.accentB,
    bodyBucket: 1,
    liquidBucket: 1,
  });
  vol.sculptDisc(4, 15, 4, 5, 2, 2, p.accentB, p.brassDeep, 0);
}

function sculptRopedCargoCratePile(vol, spec) {
  const p = spec.palette;

  // Slatted pallet skids on ground
  vol.box(2, 0, 3, 29, 2, 20, (_vx, vy, vz) =>
    vy === 0 && (vz < 5 || vz > 18) ? p.woodDark : p.woodMain,
  0);

  // Left heavy framed pine crate with recessed panels, iron corner brackets, rope & red seal
  vol.box(2, 3, 3, 15, 15, 16, (vx, vy, vz) => {
    const ex = vx === 2 || vx === 15;
    const ey = vy === 3 || vy === 15;
    const ez = vz === 3 || vz === 16;
    if (ex && ey && ez) return p.ironDark;
    if ((ex && ez) || (ey && (ex || ez))) return p.woodDark;
    if (vx === 8 || vy === 9) return p.brassGold;
    return p.woodMain;
  }, 0);
  vol.box(11, 10, 16, 13, 12, 17, p.accentA, 1);

  // Right merchant crate with diagonal batten, hemp binding & blue port customs tag
  vol.box(16, 3, 5, 28, 13, 19, (vx, vy, vz) => {
    const ex = vx === 16 || vx === 28;
    const ez = vz === 5 || vz === 19;
    if (ex && ez) return p.ironMid;
    if (vy === 8 || vz === 12) return p.brassDeep;
    return vy === 13 ? p.woodMain : p.stoneMain;
  }, 0);
  vol.box(21, 9, 19, 23, 11, 20, p.accentB, 1);

  // Upper stacked stencil crate + rounded waterproof green tarpaulin bundle lashed in rope
  vol.sculptBevelBox(5, 16, 5, 17, 26, 15, 1, p.stoneLight, p.stoneMain, 0);
  vol.box(11, 16, 4, 12, 27, 16, p.brassGold, 1);
  vol.sculptBevelBox(18, 14, 7, 27, 21, 17, 2, p.glowOrLeaf, p.ironMid, 1);
  vol.box(22, 14, 6, 23, 22, 18, p.brassDeep, 1);
}

function sculptSlantedVeggieStall(vol, spec) {
  const p = spec.palette;

  // Four sturdy pine stall legs, cross-stretchers, and two slanted divided burlap trays
  vol.symBox(11, 0, 3, 13, 23, 5, p.woodDark, 0);
  vol.symBox(11, 0, 14, 13, 14, 16, p.woodDark, 0);
  vol.box(3, 5, 4, 26, 7, 15, p.woodMain, 0);

  // Lower front tray (y=11..14, z=10..17) with timber dividers
  vol.sculptBevelBox(2, 11, 10, 27, 14, 17, 1, p.woodMain, p.woodDark, 0);
  vol.box(3, 14, 11, 26, 15, 16, p.stoneMain, 0);
  vol.box(10, 14, 10, 11, 17, 17, p.woodDark, 0);
  vol.box(18, 14, 10, 19, 17, 17, p.woodDark, 0);

  // Upper rear tray (y=18..21, z=3..10)
  vol.sculptBevelBox(2, 18, 3, 27, 21, 10, 1, p.ironMid, p.woodDark, 0);
  vol.box(3, 21, 4, 26, 22, 9, p.brassDeep, 0);

  // Sculpted produce mounds: orange carrots, purple eggplants & green cabbages
  vol.sculptMound(6, 17, 14, 3.0, 2.2, 2.4, p.accentA, p.accentA, 1);
  vol.box(5, 17, 12, 8, 18, 13, p.glowOrLeaf, 0);
  vol.sculptMound(15, 17, 14, 2.8, 2.2, 2.4, p.accentB, p.accentB, 1);
  vol.box(14, 19, 13, 16, 19, 14, p.stoneLight, 0);
  vol.sculptBush(23, 17, 14, 3.0, 2.4, 2.4, p.glowOrLeaf, p.stoneLight, null, null, 0);

  // Upper tray: two ribbed golden pumpkins & upright chalk price board
  vol.sculptMound(8, 24, 6, 3.4, 2.8, 2.6, p.brassDeep, p.brassGold, 1);
  vol.set(8, 27, 6, p.stoneLight, 0);
  vol.sculptMound(16, 24, 6, 2.8, 2.4, 2.4, p.accentA, p.brassGold, 1);
  vol.box(22, 22, 4, 24, 31, 5, p.ironDark, 1);
  vol.box(20, 27, 4, 26, 32, 5, p.ironDark, 1);
}

function sculptBambooRedfruitStand(vol, spec) {
  const p = spec.palette;

  // Crossed timber trestle legs & slatted display deck
  vol.symBox(11, 0, 4, 13, 15, 6, p.ironMid, 0);
  vol.symBox(11, 0, 15, 13, 15, 17, p.ironMid, 0);
  vol.symBox(11, 7, 6, 13, 10, 15, p.woodMain, 0);
  vol.sculptBevelBox(2, 15, 2, 31, 17, 19, 1, p.woodMain, p.ironMid, 0);

  // Four round woven golden-bamboo fruit trays heaped with apples, pears & oranges
  const trays = [
    { cx: 9, cz: 7, c0: p.accentA, c1: p.stoneLight },
    { cx: 24, cz: 7, c0: p.glowOrLeaf, c1: p.stoneLight },
    { cx: 9, cz: 14, c0: p.accentB, c1: p.accentA },
    { cx: 24, cz: 14, c0: p.accentA, c1: p.glowOrLeaf },
  ];
  for (let i = 0; i < trays.length; i += 1) {
    const t = trays[i];
    vol.sculptDisc(t.cx, t.cz, 18, 19, 6, 4, p.brassDeep, p.brassGold, 0);
    vol.sculptDisc(t.cx, t.cz, 20, 20, 6, 4, p.brassGold, p.woodDark, 0);
    vol.sculptMound(t.cx - 1, 22, t.cz, 3.8, 2.8, 2.6, t.c0, t.c0, 1);
    vol.sculptMound(t.cx + 2, 22, t.cz, 2.8, 2.6, 2.4, t.c1, t.c0, 1);
  }

  // Upright chalked wooden price placard at rear center
  vol.box(16, 18, 3, 17, 30, 4, p.ironDark, 0);
  vol.sculptBevelBox(13, 26, 3, 20, 32, 4, 1, p.stoneMain, p.ironDark, 1);
}

function sculptTwowheelPlankHandcart(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Twin 4-spoke iron-rimmed cart wheels grounded at vy === 0 + iron axle
  vol.sculptSpokedWheel(cx - 8, 5, 10, 5, 'x', p.ironDark, p.woodDark, p.brassGold);
  vol.sculptSpokedWheel(cx + 7, 5, 10, 5, 'x', p.ironDark, p.woodDark, p.brassGold);
  vol.box(cx - 8, 4, 9, cx + 7, 6, 11, p.ironMid, 1);

  // Front timber support legs grounded at vy === 0
  vol.symBox(4, 0, 21, 5, 7, 22, p.woodDark, 0);

  // Elm plank cart bed, side rail boards, headboard & forward push handles
  vol.sculptBevelBox(cx - 6, 7, 3, cx + 5, 9, 22, 1, p.woodMain, p.woodDark, 0);
  vol.symBox(5, 10, 4, 6, 13, 5, p.brassDeep, 0);
  vol.symBox(5, 10, 19, 6, 13, 20, p.brassDeep, 0);
  vol.symBox(5, 13, 3, 6, 14, 20, p.brassDeep, 0);
  vol.box(cx - 6, 10, 3, cx + 5, 14, 4, p.woodDark, 0);
  vol.symBox(4, 8, 22, 5, 10, 28, p.woodMain, 0);

  // Loaded cargo: plump burlap grain sack, glazed wine jar & produce crate
  vol.sculptMound(cx - 3, 13, 8, 3.0, 3.2, 3.0, p.stoneMain, p.brassGold, 0);
  vol.sculptHollowVessel({
    cx: cx + 2,
    cz: 8,
    y0: 10,
    yRim: 17,
    rxFoot: 2,
    rzFoot: 2,
    rxBelly: 3,
    rzBelly: 3,
    rxRim: 2,
    rzRim: 2,
    wallThickness: 1,
    bodyHex: p.stoneLight,
    rimHex: p.brassGold,
    bandHex: p.ironDark,
    bandYs: [13],
    liquidY: 16,
    liquidHex: p.accentA,
    bodyBucket: 1,
    bandBucket: 1,
    liquidBucket: 1,
  });
  vol.sculptBevelBox(cx - 4, 10, 14, cx + 3, 13, 19, 1, p.brassDeep, p.brassGold, 0);
  vol.sculptMound(cx - 2, 15, 16, 2.2, 1.8, 2.2, p.accentA, p.glowOrLeaf, 1);
  vol.sculptMound(cx + 1, 15, 17, 2.2, 1.8, 2.2, p.accentB, p.glowOrLeaf, 1);
}

function sculptSaltedFishDryingRack(vol, spec) {
  // NOTE: voxelSizeMeters = 0.016m ('fish' craft bucket <= 0.018m, longestDim <= 0.68m)
  const p = spec.palette;

  // Stepped mortised cedar A-frame end trestles & twin horizontal drying poles
  const legSteps = [
    [0, 12, 3, 5, 13, 15],
    [11, 24, 5, 7, 11, 13],
    [23, 37, 7, 9, 9, 11],
  ];
  for (const sx of [4, 32]) {
    for (let i = 0; i < legSteps.length; i += 1) {
      const [y0, y1, fz0, fz1, bz0, bz1] = legSteps[i];
      vol.box(sx, y0, fz0, sx + 1, y1, fz1, p.woodDark, 0);
      vol.box(sx, y0, bz0, sx + 1, y1, bz1, p.woodDark, 0);
    }
    vol.box(sx, 13, 5, sx + 1, 15, 13, p.woodMain, 0);
    vol.box(sx, 35, 8, sx + 1, 38, 10, p.woodMain, 0);
  }
  vol.box(2, 36, 8, 35, 38, 9, p.brassDeep, 0);
  vol.box(3, 23, 6, 34, 24, 7, p.woodMain, 0);

  // Upper row: 3 sculpted silver salted fish with 6-connected forked tails & dorsal shading
  for (let i = 0; i < 3; i += 1) {
    const fx = 10 + i * 8;
    vol.box(fx, 34, 8, fx, 36, 9, p.brassGold, 1);
    vol.box(fx - 1, 28, 8, fx + 1, 33, 9, (vx, vy) =>
      vy >= 32 ? p.ironMid : vx === fx - 1 ? p.stoneMain : p.stoneLight,
    1);
    vol.box(fx - 1, 27, 8, fx + 1, 27, 8, p.stoneMain, 1);
    vol.set(fx - 1, 26, 8, p.stoneLight, 1);
    vol.set(fx + 1, 26, 8, p.stoneLight, 1);
  }

  // Lower row: 3 dried orange-red squid mantles with 6-connected hanging tentacles
  for (let i = 0; i < 3; i += 1) {
    const qx = 11 + i * 7;
    vol.box(qx, 21, 6, qx, 23, 7, p.brassGold, 1);
    vol.box(qx - 1, 16, 6, qx + 1, 20, 7, p.accentA, 1);
    vol.box(qx - 1, 14, 6, qx - 1, 15, 6, p.glowOrLeaf, 1);
    vol.box(qx + 1, 14, 6, qx + 1, 15, 6, p.glowOrLeaf, 1);
  }

  // Woven bamboo fish creel & iron-banded coarse-salt wooden tub on ground
  vol.sculptHollowVessel({
    cx: 12,
    cz: 9,
    y0: 0,
    yRim: 9,
    rxFoot: 4,
    rzFoot: 4,
    rxBelly: 5,
    rzBelly: 4,
    rxRim: 4,
    rzRim: 4,
    wallThickness: 2,
    bodyHex: p.brassGold,
    rimHex: p.brassDeep,
    liquidY: 7,
    liquidHex: p.stoneMain,
    liquidAltHex: p.stoneLight,
    bodyBucket: 0,
    liquidBucket: 1,
  });
  vol.sculptHollowVessel({
    cx: 25,
    cz: 9,
    y0: 0,
    yRim: 8,
    rxFoot: 4,
    rzFoot: 4,
    rxBelly: 5,
    rzBelly: 4,
    rxRim: 5,
    rzRim: 4,
    wallThickness: 2,
    bodyHex: p.woodMain,
    rimHex: p.woodDark,
    bandHex: p.ironDark,
    bandYs: [3, 6],
    liquidY: 7,
    liquidHex: p.accentB,
    liquidAltHex: p.stoneLight,
    bodyBucket: 0,
    bandBucket: 1,
    liquidBucket: 1,
  });
}

function sculptClayjarPickleCounter(vol, spec) {
  const p = spec.palette;

  // Joinery elm vendor counter with corner legs, lower shelf, recessed apron & thick top
  vol.symBox(13, 0, 3, 15, 16, 15, p.woodDark, 0);
  vol.box(3, 3, 4, 30, 4, 14, p.woodDark, 0);
  vol.box(4, 6, 4, 29, 15, 14, (_vx, vy, vz) =>
    vz === 14 && vy >= 8 && vy <= 13 ? p.woodMain : p.woodDark,
  0);
  vol.sculptBevelBox(2, 16, 2, 31, 18, 16, 1, p.woodMain, p.woodDark, 0);

  // Three wide-bellied glazed stoneware pickle crocks sealed with red cloth & hemp cord
  const jars = [
    { cx: 8, glaze: p.ironMid },
    { cx: 17, glaze: p.stoneMain },
    { cx: 26, glaze: p.ironMid },
  ];
  for (let i = 0; i < jars.length; i += 1) {
    const j = jars[i];
    vol.sculptHollowVessel({
      cx: j.cx,
      cz: 8,
      y0: 19,
      yRim: 28,
      rxFoot: 3,
      rzFoot: 3,
      rxBelly: 4,
      rzBelly: 4,
      rxRim: 3,
      rzRim: 3,
      wallThickness: 1,
      bodyHex: j.glaze,
      rimHex: p.brassGold,
      bandHex: p.ironDark,
      bandYs: [20, 27],
      liquidY: 27,
      liquidHex: p.ironDark,
      bodyBucket: 1,
      bandBucket: 1,
      liquidBucket: 1,
    });
    vol.sculptDisc(j.cx, 8, 29, 30, 3, 3, p.accentA, p.brassGold, 1);
    vol.sculptDisc(j.cx, 8, 31, 31, 2, 2, p.accentA, p.accentA, 1);
  }

  // Porcelain tasting saucer of spiced radish cubes & brass steelyard scale in front
  vol.sculptDisc(12, 14, 19, 19, 3, 2, p.stoneLight, p.stoneLight, 1);
  vol.box(11, 20, 13, 13, 20, 14, (vx) => (vx & 1 ? p.accentB : p.glowOrLeaf), 1);
  vol.box(20, 19, 13, 25, 19, 14, p.brassGold, 1);
  vol.box(21, 19, 14, 22, 20, 15, p.brassDeep, 1);
}

function sculptClothBoltUprightRack(vol, spec) {
  const p = spec.palette;

  // Stepped A-frame beechwood upright display frame with top cornice
  vol.symBox(11, 0, 3, 13, 4, 14, p.woodDark, 0);
  vol.symBox(11, 5, 6, 12, 39, 11, (_vx, vy) =>
    vy % 9 === 0 ? p.ironMid : p.woodMain,
  0);
  vol.sculptBevelBox(2, 38, 5, 27, 40, 12, 1, p.woodDark, p.woodMain, 0);

  // Four horizontal rolled dyed-fabric bolts with cream cores & draped front swatches
  const bolts = [
    { cy: 10, main: p.stoneLight, core: p.stoneMain, dx: 6 },
    { cy: 18, main: p.accentA, core: p.brassDeep, dx: 14 },
    { cy: 26, main: p.accentB, core: p.stoneMain, dx: 9 },
    { cy: 34, main: p.glowOrLeaf, core: p.brassGold, dx: 16 },
  ];
  for (let i = 0; i < bolts.length; i += 1) {
    const b = bolts[i];
    vol.sculptHorizontalRoll(4, 25, b.cy, 8, 3, b.main, b.core, 1);
    vol.box(b.dx, b.cy - 4, 11, b.dx + 4, b.cy, 11, b.main, 1);
  }

  // Hanging brass tailor yardstick & dark iron shears on right upright
  vol.box(27, 16, 8, 27, 32, 9, (_vx, vy) =>
    vy >= 27 ? p.ironDark : p.brassGold,
  1);
}

function sculptTinbucketYokeSet(vol, spec) {
  const p = spec.palette;
  const cz = vol.centerZ;

  // Beveled bluestone paving slab under twin iron-hooped cedar water buckets
  vol.sculptBevelBox(2, 0, cz - 6, 31, 2, cz + 5, 1, p.stoneMain, p.stoneLight, 0);

  for (const bx of [8, 25]) {
    vol.sculptHollowVessel({
      cx: bx,
      cz,
      y0: 3,
      yRim: 15,
      rxFoot: 4,
      rzFoot: 4,
      rxBelly: 5,
      rzBelly: 5,
      rxRim: 5,
      rzRim: 5,
      wallThickness: 1,
      bodyHex: p.woodMain,
      rimHex: p.woodDark,
      bandHex: p.ironDark,
      bandYs: [5, 12],
      liquidY: 14,
      liquidHex: p.accentA,
      liquidAltHex: p.accentB,
      bodyBucket: 0,
      bandBucket: 1,
      liquidBucket: 1,
    });
    vol.box(bx - 4, 16, cz - 1, bx - 4, 19, cz, p.ironMid, 1);
    vol.box(bx + 3, 16, cz - 1, bx + 3, 19, cz, p.ironMid, 1);
    vol.box(bx - 4, 19, cz - 1, bx + 3, 19, cz, p.ironDark, 1);
  }

  // Arched mulberry-wood shoulder carrying yoke with brass end hooks & wooden dipper
  vol.sculptSpine(
    [
      { x: 3, y: 19, z: cz - 0.5, r: 1.15, color: p.brassGold },
      { x: 16, y: 22, z: cz - 0.5, r: 1.35, color: p.glowOrLeaf },
      { x: 30, y: 19, z: cz - 0.5, r: 1.15, color: p.brassGold },
    ],
    0,
    12
  );
  vol.box(11, 15, cz + 1, 16, 16, cz + 3, p.brassDeep, 0);
}

function sculptBurlapGrainPallet(vol, spec) {
  const p = spec.palette;

  // Heavy pine pallet runners & gapped deck slats
  for (const rx of [3, 14, 25]) {
    vol.box(rx, 0, 2, rx + 2, 2, 23, p.woodDark, 0);
  }
  for (let z = 2; z <= 22; z += 4) {
    vol.box(2, 3, z, 27, 4, z + 2, p.woodMain, 0);
  }

  // Plump stacked burlap grain sacks with tied corners & red mill stencils
  vol.sculptBevelBox(3, 5, 3, 15, 13, 13, 2, p.stoneMain, p.accentB, 0);
  vol.box(7, 9, 13, 10, 11, 13, p.accentA, 1);
  vol.sculptBevelBox(15, 5, 4, 26, 13, 14, 2, p.stoneLight, p.stoneMain, 0);
  vol.sculptBevelBox(6, 14, 4, 19, 21, 13, 2, p.stoneLight, p.accentB, 0);
  vol.box(11, 21, 7, 14, 23, 9, p.ironDark, 0);

  // Open burlap sack at front brimming with golden wheat kernels, scoop & tally tag
  vol.sculptHollowVessel({
    cx: 15,
    cz: 18,
    y0: 5,
    yRim: 15,
    rxFoot: 5,
    rzFoot: 4,
    rxBelly: 6,
    rzBelly: 5,
    rxRim: 5,
    rzRim: 4,
    wallThickness: 2,
    bodyHex: p.stoneMain,
    rimHex: p.ironMid,
    liquidY: 14,
    liquidHex: p.brassGold,
    liquidAltHex: p.brassDeep,
    bodyBucket: 0,
    liquidBucket: 1,
  });
  vol.box(19, 14, 18, 23, 16, 19, p.glowOrLeaf, 1);
}

function sculptCobblerRepairKitbox(vol, spec) {
  const p = spec.palette;

  // Multi-drawer locust-wood cobbler toolbox with brass pulls & arched handle
  vol.sculptBevelBox(2, 0, 4, 17, 12, 16, 1, p.woodMain, p.woodDark, 0);
  vol.box(4, 3, 16, 15, 4, 16, p.woodDark, 0);
  vol.box(4, 8, 16, 15, 9, 16, p.woodDark, 0);
  vol.set(9, 4, 17, p.brassGold, 1);
  vol.set(9, 9, 17, p.brassGold, 1);
  vol.box(3, 12, 5, 16, 13, 15, p.stoneMain, 0);
  vol.box(4, 13, 10, 4, 18, 11, p.woodDark, 0);
  vol.box(15, 13, 10, 15, 18, 11, p.woodDark, 0);
  vol.box(4, 18, 10, 15, 19, 11, p.brassDeep, 0);

  // Waxed thread spools, tack saucer & bristle brush on lid
  vol.box(5, 13, 6, 7, 16, 8, p.stoneLight, 1);
  vol.box(8, 13, 6, 10, 16, 8, p.accentA, 1);
  vol.box(11, 13, 12, 14, 14, 14, p.glowOrLeaf, 1);

  // Oak anvil block supporting cast-iron shoe-last anvil + leather camp stool
  vol.sculptDisc(24, 6, 0, 7, 4, 4, p.woodDark, p.woodMain, 0);
  vol.box(23, 8, 5, 25, 16, 7, p.ironDark, 1);
  vol.box(21, 16, 4, 28, 18, 7, p.ironMid, 1);
  vol.box(26, 18, 5, 28, 19, 6, p.ironDark, 1);

  vol.sculptBevelBox(20, 0, 11, 29, 8, 18, 1, p.brassDeep, p.woodDark, 0);
  vol.box(20, 8, 11, 29, 9, 18, p.accentB, 1);
}

function sculptWickerFlowerBasket(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Folding pine display stool grounded at vy === 0
  vol.symBox(6, 0, cz - 5, 8, 9, cz + 4, p.ironMid, 0);
  vol.sculptBevelBox(cx - 9, 9, cz - 6, cx + 8, 10, cz + 5, 1, p.ironDark, p.ironMid, 0);

  // Flared woven peeled-willow basket with high braided overarching handle
  vol.sculptHollowVessel({
    cx,
    cz,
    y0: 11,
    yRim: 21,
    rxFoot: 6,
    rzFoot: 5,
    rxBelly: 8,
    rzBelly: 6,
    rxRim: 9,
    rzRim: 7,
    wallThickness: 2,
    bodyHex: p.woodMain,
    rimHex: p.brassGold,
    bandHex: p.woodDark,
    bandYs: [14, 18],
    liquidY: 19,
    liquidHex: p.stoneMain,
    liquidAltHex: p.stoneLight,
    bodyBucket: 0,
    bandBucket: 0,
    liquidBucket: 0,
  });

  vol.sculptSpine(
    [
      { x: cx - 8, y: 21, z: cz, r: 1.15, color: p.brassDeep },
      { x: cx - 5, y: 30, z: cz, r: 1.15, color: p.brassGold },
      { x: cx + 4, y: 30, z: cz, r: 1.15, color: p.brassGold },
      { x: cx + 7, y: 21, z: cz, r: 1.15, color: p.brassDeep },
    ],
    0,
    8
  );

  // Sunflowers, crimson roses & violet lavender spikes nestled in damp moss
  vol.sculptBush(cx - 4, 23, cz, 3.6, 3.0, 3.6, p.stoneLight, p.stoneMain, p.accentB, p.ironDark, 1);
  vol.sculptBush(cx + 1, 24, cz + 1, 3.6, 3.2, 3.4, p.stoneLight, p.stoneMain, p.accentA, p.accentB, 1);
  vol.sculptBush(cx + 4, 24, cz - 1, 3.2, 3.6, 3.2, p.glowOrLeaf, p.stoneMain, p.glowOrLeaf, p.accentA, 1);
}

/* ============================================================================
 * GROUP 3: STONE WELLS, NOTICE PILLAR & ALLEY FIXTURES (12)
 * ========================================================================== */

function sculptWindlassStreetWell(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Octagonal bluestone wellhead curb with mossy base & glistening deep water inside
  vol.sculptDisc(cx, cz, 0, 1, 8, 8, p.stoneMain, p.glowOrLeaf, 0);
  vol.sculptHollowVessel({
    cx,
    cz,
    y0: 2,
    yRim: 12,
    rxFoot: 7,
    rzFoot: 7,
    rxBelly: 7,
    rzBelly: 7,
    rxRim: 8,
    rzRim: 8,
    wallThickness: 2,
    bodyHex: p.stoneMain,
    rimHex: p.stoneLight,
    bandHex: p.ironMid,
    bandYs: [7],
    liquidY: 9,
    liquidHex: p.accentA,
    liquidAltHex: p.accentB,
    bodyBucket: 0,
    bandBucket: 1,
    liquidBucket: 1,
  });

  // Twin mortised oak uprights, windlass drum, iron crank, hemp rope & draw bucket
  vol.box(cx - 7, 13, cz - 1, cx - 6, 33, cz, (_vx, vy) =>
    vy % 8 === 0 ? p.ironDark : p.woodDark,
  0);
  vol.box(cx + 5, 13, cz - 1, cx + 6, 33, cz, (_vx, vy) =>
    vy % 8 === 0 ? p.ironDark : p.woodDark,
  0);
  vol.sculptHorizontalRoll(cx - 5, cx + 4, 26, cz, 2, p.woodMain, p.ironDark, 0);
  vol.box(cx - 2, 24, cz - 2, cx + 1, 27, cz + 1, p.brassGold, 1);
  vol.box(cx + 7, 23, cz - 1, cx + 8, 27, cz, p.ironDark, 1);
  vol.box(cx + 8, 23, cz - 1, cx + 9, 24, cz, p.ironMid, 1);

  // Hemp rope & iron bail arch supporting suspended draw bucket
  vol.box(cx - 1, 19, cz - 1, cx, 24, cz, p.brassGold, 1);
  vol.box(cx - 3, 19, cz - 1, cx + 2, 19, cz, p.ironDark, 1);
  vol.sculptHollowVessel({
    cx,
    cz,
    y0: 13,
    yRim: 18,
    rxFoot: 2,
    rzFoot: 2,
    rxBelly: 3,
    rzBelly: 3,
    rxRim: 3,
    rzRim: 3,
    wallThickness: 1,
    bodyHex: p.woodMain,
    rimHex: p.ironDark,
    liquidY: 17,
    liquidHex: p.accentB,
    bodyBucket: 0,
    liquidBucket: 1,
  });

  // Pitched terracotta-shingle gable well canopy roof
  vol.box(cx - 8, 33, cz - 6, cx + 7, 34, cz + 5, p.woodDark, 0);
  vol.sculptGableRoof({
    x0: cx - 8,
    x1: cx + 7,
    yBase: 35,
    z0: cz - 6,
    z1: cz + 5,
    overhang: 0,
    pitchSlope: 0.72,
    ridgeAlongZ: false,
    shinglePrimary: p.brassDeep,
    shingleSecondary: p.woodMain,
    trimColor: p.ironDark,
    gableFillColor: p.woodDark,
    roofBucket: 0,
    wallBucket: 0,
    trimBucket: 1,
  });
}

function sculptOctagonalWaterBasin(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Wide octagonal bluestone plaza fountain basin brimming with spring water
  vol.sculptDisc(cx, cz, 0, 1, 11, 11, p.woodMain, p.glowOrLeaf, 0);
  vol.sculptHollowVessel({
    cx,
    cz,
    y0: 2,
    yRim: 11,
    rxFoot: 10,
    rzFoot: 10,
    rxBelly: 11,
    rzBelly: 11,
    rxRim: 11,
    rzRim: 11,
    wallThickness: 2,
    bodyHex: p.stoneMain,
    rimHex: p.stoneLight,
    bandHex: p.woodDark,
    bandYs: [6],
    liquidY: 9,
    liquidHex: p.accentA,
    liquidAltHex: p.accentB,
    bodyBucket: 0,
    bandBucket: 0,
    liquidBucket: 1,
  });

  // Central carved octagonal fountain column, brass beast-head spouts & water jets
  vol.sculptDisc(cx, cz, 8, 24, 3, 3, p.woodMain, p.ironMid, 0);
  vol.sculptDisc(cx, cz, 16, 17, 4, 4, p.ironDark, p.stoneLight, 1);
  vol.sculptDisc(cx, cz, 25, 28, 3, 3, p.brassDeep, p.brassGold, 1);
  vol.sculptDisc(cx, cz, 29, 31, 2, 2, p.brassGold, p.brassGold, 1);

  for (const dir of [-1, 1]) {
    const sz = dir > 0 ? cz + 3 : cz - 4;
    const jz = dir > 0 ? cz + 4 : cz - 5;
    vol.box(cx - 1, 26, Math.min(sz, jz), cx, 27, Math.max(sz, jz), p.brassGold, 1);
    vol.box(cx - 1, 9, jz, cx, 26, jz, p.accentB, 1);
    vol.sculptDisc(cx, jz, 9, 9, 2, 2, p.accentB, p.stoneLight, 1);
  }
}

function sculptSteppedCapNoticePillar(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Two-tier beveled bluestone plinth
  vol.sculptDisc(cx, cz, 0, 3, 8, 8, p.stoneMain, p.ironDark, 0);
  vol.sculptDisc(cx, cz, 4, 6, 7, 7, p.ironDark, p.stoneMain, 0);

  // Octagonal oak notice kiosk column with timber trim bands
  vol.sculptDisc(cx, cz, 7, 42, 6, 6, p.woodMain, p.woodDark, 0);
  vol.sculptDisc(cx, cz, 12, 13, 6, 6, p.woodDark, p.brassGold, 0);
  vol.sculptDisc(cx, cz, 39, 40, 6, 6, p.woodDark, p.brassGold, 0);

  // Layered guild bounty notices, blue market edicts & red wax seals on all 4 faces
  vol.box(cx - 3, 16, cz + 5, cx + 2, 36, cz + 6, (_vx, vy) =>
    vy === 26 ? p.woodDark : vy > 26 ? p.stoneLight : p.glowOrLeaf,
  1);
  vol.box(cx + 1, 18, cz + 6, cx + 2, 19, cz + 6, p.accentA, 1);
  vol.box(cx - 2, 29, cz + 6, cx - 1, 30, cz + 6, p.accentA, 1);

  vol.box(cx - 3, 17, cz - 7, cx + 2, 35, cz - 6, (_vx, vy) =>
    vy >= 25 ? p.accentB : p.stoneLight,
  1);
  vol.box(cx + 5, 18, cz - 3, cx + 6, 34, cz + 2, p.glowOrLeaf, 1);
  vol.box(cx + 6, 21, cz, cx + 6, 22, cz + 1, p.accentA, 1);
  vol.box(cx - 7, 18, cz - 3, cx - 6, 34, cz + 2, p.accentB, 1);

  // Three-tier overhanging patinated verdigris-bronze pyramidal roof & brass finial
  vol.sculptDisc(cx, cz, 43, 45, 9, 9, p.brassDeep, p.ironMid, 1);
  vol.sculptDisc(cx, cz, 46, 49, 7, 7, p.ironMid, p.brassDeep, 1);
  vol.sculptDisc(cx, cz, 50, 52, 4, 4, p.brassDeep, p.brassGold, 1);
  vol.box(cx - 1, 53, cz - 1, cx, 55, cz, p.brassGold, 1);
}

function sculptIronbandStreetBin(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Beveled bluestone pad & flared cedar-stave waste barrel bound with wrought-iron hoops
  vol.sculptDisc(cx, cz, 0, 2, 7, 7, p.stoneMain, p.ironMid, 0);
  vol.sculptHollowVessel({
    cx,
    cz,
    y0: 3,
    yRim: 25,
    rxFoot: 5,
    rzFoot: 5,
    rxBelly: 6,
    rzBelly: 6,
    rxRim: 7,
    rzRim: 7,
    wallThickness: 2,
    bodyHex: p.woodMain,
    rimHex: p.woodDark,
    bandHex: p.ironDark,
    bandYs: [7, 15, 22],
    liquidY: 22,
    liquidHex: p.accentB,
    liquidAltHex: p.accentA,
    bodyBucket: 0,
    bandBucket: 1,
    liquidBucket: 0,
  });

  // 6-connected side wrought-iron lug handles & hinged angled half-hood rain cover
  vol.box(cx - 7, 16, cz - 2, cx - 6, 20, cz + 1, p.ironMid, 1);
  vol.box(cx + 5, 16, cz - 2, cx + 6, 20, cz + 1, p.ironMid, 1);
  vol.sculptBevelBox(cx - 6, 26, cz - 7, cx + 5, 28, cz + 1, 1, p.stoneLight, p.ironDark, 0);
  vol.sculptBevelBox(cx - 5, 29, cz - 6, cx + 4, 31, cz - 1, 1, p.glowOrLeaf, p.brassDeep, 0);
  vol.box(cx - 2, 32, cz - 4, cx + 1, 33, cz - 2, p.brassGold, 1);
}

function sculptStoneslabAlleyBench(vol, spec) {
  const p = spec.palette;
  const cz = vol.centerZ;

  // Twin sculpted lion-paw bluestone pedestals with mossy base trim
  vol.symBox(10, 0, cz - 6, 15, 2, cz + 5, (vx) =>
    (vx & 2) === 0 ? p.ironDark : p.glowOrLeaf,
  0);
  vol.symBox(11, 3, cz - 5, 14, 12, cz + 4, (_vx, vy) =>
    vy === 7 ? p.ironMid : p.woodMain,
  0);

  // Thick beveled bluestone seat slab with carved apron molding
  vol.sculptBevelBox(2, 12, cz - 6, 35, 13, cz + 5, 1, p.woodDark, p.ironMid, 0);
  vol.sculptBevelBox(1, 14, cz - 7, 36, 16, cz + 6, 2, p.stoneMain, p.woodDark, 0);

  // Quilted indigo-and-cream cotton seat cushion with crimson corner tassels & palm fan
  vol.sculptBevelBox(6, 17, cz - 5, 19, 18, cz + 4, 1, p.accentA, p.stoneLight, 1);
  vol.box(6, 16, cz + 5, 7, 17, cz + 5, p.accentB, 1);
  vol.box(18, 16, cz + 5, 19, 17, cz + 5, p.accentB, 1);
  vol.sculptDisc(26, cz, 17, 17, 4, 3, p.brassGold, p.brassDeep, 1);
  vol.box(29, 17, cz - 1, 32, 17, cz, p.brassDeep, 1);
}

function sculptAlleyHitchingBollard(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Heavy chamfered corner wheel-guard stone base with moss accents
  vol.sculptDisc(cx, cz, 0, 5, 7, 7, p.stoneMain, p.stoneLight, 0);
  vol.box(cx - 6, 0, cz - 4, cx - 5, 1, cz - 3, p.glowOrLeaf, 0);
  vol.sculptDisc(cx, cz, 6, 8, 5, 5, p.stoneLight, p.accentA, 0);

  // Fluted stone shaft wrapped in hemp rope coils & forged iron hitching crossbar
  vol.sculptDisc(cx, cz, 9, 29, 4, 4, p.stoneMain, p.stoneLight, 0);
  vol.sculptDisc(cx, cz, 16, 20, 5, 5, p.woodMain, p.woodDark, 0);
  vol.box(cx - 6, 21, cz - 1, cx + 5, 23, cz, (vx) =>
    vx <= cx - 5 || vx >= cx + 4 ? p.brassGold : p.ironDark,
  1);
  // Trailing hemp tether rope hanging down side
  vol.box(cx + 4, 9, cz + 1, cx + 5, 17, cz + 2, p.brassDeep, 0);

  // Auspicious crimson collar band & carved crouching guardian beast finial
  vol.sculptDisc(cx, cz, 30, 31, 5, 5, p.accentB, p.brassGold, 1);
  vol.sculptBevelBox(cx - 3, 32, cz - 3, cx + 2, 36, cz + 3, 1, p.ironMid, p.stoneLight, 1);
  vol.sculptBevelBox(cx - 2, 37, cz - 1, cx + 1, 39, cz + 3, 1, p.accentA, p.ironMid, 1);
}

function sculptRainwaterCopperVat(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved octagonal bluestone pedestal base
  vol.sculptDisc(cx, cz, 0, 4, 9, 9, p.stoneMain, p.glowOrLeaf, 0);

  // Wide-bellied patinated purple-copper fire-safety rainwater vat brimming with water
  vol.sculptHollowVessel({
    cx,
    cz,
    y0: 5,
    yRim: 28,
    rxFoot: 8,
    rzFoot: 8,
    rxBelly: 11,
    rzBelly: 11,
    rxRim: 10,
    rzRim: 10,
    wallThickness: 2,
    bodyHex: p.woodMain,
    rimHex: p.brassGold,
    bandHex: p.stoneLight,
    bandYs: [9, 16, 23],
    liquidY: 26,
    liquidHex: p.accentA,
    liquidAltHex: p.accentB,
    bodyBucket: 1,
    bandBucket: 1,
    liquidBucket: 1,
  });
  vol.sculptDisc(cx, cz, 12, 13, 11, 11, p.woodDark, p.brassDeep, 1);

  // Twin cast-brass beast-mask flank handles & wooden dipper across rim
  vol.symBox(10, 18, cz - 2, 12, 22, cz + 1, (_vx, vy) =>
    vy === 22 ? p.brassGold : p.ironDark,
  1);
  vol.box(cx + 1, 29, cz + 3, cx + 7, 30, cz + 6, p.ironMid, 0);
}

function sculptLeaningWallLadder(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded stone & timber mason wall-buck prop at rear + bonded stack of spare red bricks
  vol.sculptBevelBox(cx - 7, 0, 2, cx + 6, 3, 8, 1, p.stoneMain, p.ironMid, 0);
  vol.symBox(5, 4, 3, 6, 41, 4, p.woodDark, 0);
  vol.box(cx - 7, 40, 2, cx + 6, 43, 5, p.woodDark, 0);
  vol.box(cx - 4, 4, 4, cx + 1, 9, 8, (vx, vy) =>
    vy % 3 === 0 ? p.stoneLight : (vx >> 1) & 1 ? p.accentA : p.accentB,
  0);

  // Slanted ash-wood twin-rail 7-rung repair ladder leaning from z=19 (y=0) up to z=4 (y=44)
  const ladderSegs = [
    [0, 7, 17, 19],
    [6, 13, 15, 17],
    [12, 19, 13, 15],
    [18, 25, 11, 13],
    [24, 31, 9, 11],
    [30, 37, 7, 9],
    [36, 44, 4, 7],
  ];
  for (let i = 0; i < ladderSegs.length; i += 1) {
    const [y0, y1, z0, z1] = ladderSegs[i];
    vol.symBox(4, y0, z0, 5, y1, z1, y0 === 0 ? p.ironDark : p.woodMain, 0);
    vol.box(cx - 4, y0 + 3, z0, cx + 4, y0 + 4, z1, p.brassGold, 0);
  }

  // Hooked iron pail of white lime mortar, mason trowel & blue rag on mid rung (y=21, z=11..13)
  vol.sculptHollowVessel({
    cx: cx + 1,
    cz: 14,
    y0: 19,
    yRim: 25,
    rxFoot: 2,
    rzFoot: 2,
    rxBelly: 3,
    rzBelly: 3,
    rxRim: 3,
    rzRim: 3,
    wallThickness: 1,
    bodyHex: p.ironMid,
    rimHex: p.ironDark,
    liquidY: 24,
    liquidHex: p.stoneLight,
    bodyBucket: 1,
    liquidBucket: 1,
  });
  vol.box(cx, 25, 12, cx + 1, 26, 14, p.ironDark, 1);
  vol.box(cx - 3, 21, 12, cx - 2, 24, 14, p.glowOrLeaf, 1);
  vol.box(cx + 2, 25, 14, cx + 3, 27, 15, p.brassDeep, 1);
}

function sculptBootblackFootrest(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Dovetail walnut shoeshine chest with bracket feet, brass corners & recessed polish trays
  vol.symBox(7, 0, cz - 6, 9, 2, cz + 5, p.woodDark, 0);
  vol.sculptBevelBox(cx - 9, 2, cz - 6, cx + 8, 10, cz + 5, 1, p.woodMain, p.woodDark, 0);
  vol.symBox(8, 3, cz - 6, 9, 9, cz - 5, p.brassGold, 1);
  vol.symBox(8, 3, cz + 4, 9, 9, cz + 5, p.brassGold, 1);
  vol.symBox(4, 10, cz - 4, 7, 11, cz + 3, p.stoneMain, 0);

  // Sculpted cast-iron center pedestal & angled heel-and-sole boot plate
  vol.box(cx - 2, 10, cz - 2, cx + 1, 16, cz + 1, p.ironDark, 1);
  vol.sculptBevelBox(cx - 3, 16, cz - 5, cx + 2, 18, cz + 3, 1, p.ironMid, p.ironDark, 1);
  vol.sculptBevelBox(cx - 3, 18, cz + 1, cx + 2, 20, cz + 4, 1, p.ironDark, p.brassDeep, 1);

  // Round beeswax polish tins, wooden horsehair brush & folded cream buffing cloth
  vol.box(cx - 7, 11, cz - 3, cx - 5, 13, cz - 1, p.accentA, 1);
  vol.box(cx - 7, 11, cz + 1, cx - 5, 13, cz + 3, p.accentB, 1);
  vol.box(cx + 4, 11, cz - 4, cx + 6, 13, cz - 1, p.glowOrLeaf, 0);
  vol.box(cx + 4, 11, cz + 1, cx + 6, 13, cz + 3, p.stoneLight, 1);
}

function sculptIrongrateStormDrain(vol, spec) {
  const p = spec.palette;

  // Raised beveled bluestone sidewalk curb with catch-basin throat & brass survey plaque
  vol.sculptBevelBox(1, 0, 1, 32, 13, 8, 1, p.stoneMain, p.stoneLight, 0);
  vol.carveBox(10, 2, 5, 23, 6, 8);
  vol.box(10, 1, 5, 23, 5, 6, p.ironDark, 1);
  vol.box(2, 0, 8, 5, 1, 8, p.glowOrLeaf, 0);
  vol.box(14, 13, 3, 19, 13, 5, p.brassGold, 1);

  // Sunken bluestone gutter surround & heavy slotted cast-iron bar storm grate over water
  vol.sculptBevelBox(1, 0, 8, 32, 5, 20, 1, p.woodMain, p.woodDark, 0);
  vol.box(4, 1, 10, 29, 2, 18, (vx, _vy, vz) =>
    ((vx + vz) & 2) === 0 ? p.accentB : p.ironDark,
  1);
  vol.box(4, 3, 10, 29, 5, 18, (vx, _vy, vz) => {
    if (vz === 10 || vz === 18) return p.ironDark;
    return vx % 3 === 0 ? 0 : p.ironMid;
  }, 1);

  // Fallen autumn leaves & brass inspection bolt caught on grate bars
  vol.box(7, 5, 13, 9, 6, 15, p.accentA, 0);
  vol.box(24, 5, 15, 26, 5, 17, p.brassDeep, 1);
}

function sculptVentedBreadHamper(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Four dark hardwood feet & flared open-weave rattan bakery hamper lined in white linen
  vol.symBox(6, 0, cz - 5, 8, 3, cz - 3, p.ironDark, 0);
  vol.symBox(6, 0, cz + 2, 8, 3, cz + 4, p.ironDark, 0);
  vol.sculptHollowVessel({
    cx,
    cz,
    y0: 3,
    yRim: 22,
    rxFoot: 7,
    rzFoot: 6,
    rxBelly: 8,
    rzBelly: 7,
    rxRim: 9,
    rzRim: 8,
    wallThickness: 2,
    bodyHex: p.woodMain,
    rimHex: p.stoneMain,
    bandHex: p.woodDark,
    bandYs: [7, 13, 18],
    liquidY: 20,
    liquidHex: p.stoneLight,
    liquidAltHex: p.stoneMain,
    bodyBucket: 0,
    bandBucket: 0,
    liquidBucket: 0,
  });

  // Crimson gingham ribbon band & carved wheat-sheaf badge on front face
  vol.box(cx - 7, 14, cz + 6, cx + 6, 15, cz + 7, p.accentB, 1);
  vol.box(cx - 2, 10, cz + 6, cx + 1, 13, cz + 7, p.ironMid, 0);

  // Three golden-crust scored baguettes & two sesame boule loaves protruding from linen
  const baguettes = [
    [cx - 4, cz - 2, 34],
    [cx, cz - 1, 35],
    [cx - 2, cz + 2, 31],
  ];
  for (let i = 0; i < baguettes.length; i += 1) {
    const [bx, bz, topY] = baguettes[i];
    vol.sculptSpine(
      [
        { x: bx, y: 19, z: bz, r: 1.55, color: p.brassDeep },
        { x: bx - 0.5, y: 26, z: bz, r: 1.5, color: p.brassGold },
        { x: bx - 1, y: topY, z: bz, r: 1.2, color: p.glowOrLeaf },
      ],
      1,
      8
    );
  }
  vol.sculptMound(cx + 4, 24, cz + 1, 3.0, 3.6, 3.0, p.accentA, p.glowOrLeaf, 1);
}

function sculptNightwatchBrassGong(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Twin carved bluestone drum-bases & red-lacquered mortise-and-tenon pine gong frame
  vol.symBox(9, 0, cz - 4, 12, 4, cz + 3, p.stoneMain, 0);
  vol.symBox(10, 5, cz - 1, 11, 41, cz, (_vx, vy) =>
    vy % 11 === 0 ? p.ironDark : p.woodMain,
  0);
  vol.symBox(7, 36, cz - 1, 9, 39, cz, p.woodDark, 0);
  vol.sculptBevelBox(cx - 13, 40, cz - 2, cx + 12, 43, cz + 1, 1, p.woodMain, p.woodDark, 0);
  vol.symBox(12, 44, cz - 1, 13, 45, cz, p.ironMid, 0);

  // Heavy hammered-brass round gong with raised central boss + crimson silk suspension cords
  const gr = 7;
  const gy = 25;
  vol.box(cx - gr, gy - gr, cz - 1, cx + gr, gy + gr, cz, (vx, vy) => {
    const d = Math.hypot(vx - cx, vy - gy);
    if (d > gr + 0.3) return 0;
    if (d <= 2.2) return p.accentB;
    if (d >= gr - 1.35) return p.brassDeep;
    return p.brassGold;
  }, 1);
  vol.box(cx - 1, gy - 1, cz + 1, cx + 1, gy + 1, cz + 1, p.accentA, 1);
  vol.symBox(3, 30, cz - 1, 4, 39, cz, p.accentA, 1);

  // 6-connected cloth-padded wooden striker mallet & miniature nightwatch oil lantern on side posts
  vol.box(cx + 11, 31, cz - 1, cx + 12, 32, cz, p.ironDark, 1);
  vol.box(cx + 12, 22, cz - 1, cx + 12, 31, cz, (_vx, vy) =>
    vy <= 25 ? p.stoneLight : p.woodDark,
  0);
  vol.box(cx - 12, 31, cz - 1, cx - 11, 32, cz, p.ironDark, 1);
  vol.box(cx - 13, 25, cz - 2, cx - 12, 32, cz + 1, (_vx, vy) =>
    vy === 25 || vy === 32 ? p.ironDark : p.glowOrLeaf,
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
