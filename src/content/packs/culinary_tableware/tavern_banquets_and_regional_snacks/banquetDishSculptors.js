/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/banquetDishSculptors.js
 * 36 V2 sculpted two-tier tableware + dish plating 3D micro-voxel sculptors for
 * Wave 8 Round C11 Subagent 8 (`pack_c11_tavern_banquets_and_regional_snacks`).
 *
 * Every sculptor starts strictly on ground plane vy === 0, maintains 100% 6-connected
 * voxel adjacency (`prunedFloatingVoxelCount === 0`), exposes >= 10 distinct color
 * gradations with 26-neighbor Baked Vertex AO, and stays cleanly within the frozen
 * `dish_tableware` budget (`<= 48` primitives, `950..2350` vertices, `1` draw call).
 */

/* ============================================================================
 * GROUP 1: 10 REGIONAL STREET HOT SNACKS
 * ========================================================================== */

function sculptCharcoalCuminSkewers(vol, spec) {
  const p = spec.palette;

  // Chamfered wooden serving tray with twin side grip bars & greaseproof liner
  vol.sculptPlatter({
    x0: 3,
    x1: 22,
    z0: 3,
    z1: 14,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
    grainHex: p.trayDark,
  });
  vol.box(1, 1, 6, 2, 2, 11, p.trayDark);
  vol.box(23, 1, 6, 24, 2, 11, p.trayDark);
  vol.box(5, 2, 5, 19, 2, 12, p.vesselLight);

  // Four flat iron skewers loaded with seared lamb chunks, crisp fat & cumin crust
  const rows = [5, 7, 10, 12];
  for (let r = 0; r < rows.length; r += 1) {
    const sz = rows[r];
    vol.box(1, 3, sz, 24, 3, sz, p.vesselRim);
    const shift = r & 1;
    vol.box(7 + shift, 3, sz, 17 + shift, 5, sz, (vx, vy) => {
      const seg = ((vx - shift) / 4) | 0;
      if (seg === 3) return vy === 5 ? p.glazeTop : p.accentCream;
      if (vy === 5 && vx === 9 + shift) return p.foodCrisp;
      return (seg & 1) === 0 ? p.foodBase : p.foodMid;
    });
    vol.box(9 + shift, 4, sz - 1, 14 + shift, 4, sz + 1, p.foodBase);
  }

  // Corner dry-spice pinch & crushed cumin/chili/cilantro garnish dabs
  vol.box(19, 2, 11, 20, 3, 12, (vx, vy) => (vy === 3 && vx === 20 ? p.spiceRed : p.glazeTop));
  vol.dabList([
    [9, 6, 5, p.spiceRed],
    [13, 6, 5, p.garnishGreen],
    [10, 6, 7, p.glazeTop],
    [14, 6, 7, p.spiceRed],
    [9, 6, 10, p.garnishGreen],
    [13, 6, 10, p.accentCream],
    [11, 6, 12, p.spiceRed],
    [15, 6, 12, p.garnishGreen],
  ]);
}

function sculptCrispyOnionMeatpie(vol, spec) {
  const p = spec.palette;

  // Beveled walnut round board with brass corner tack, grip tab & parchment sheet
  vol.sculptDisc(0, 1, 11, 10, 9, 8, p.trayMain, p.trayDark);
  vol.box(20, 0, 8, 22, 1, 11, p.trayDark);
  vol.set(21, 2, 9, p.vesselRim);
  vol.sculptDisc(2, 2, 10, 10, 7, 6, p.vesselLight, p.accentCream);

  // Flaky golden-crust meat pie with crimped rim and open cut wedge showing beef & onion
  vol.sculptDisc(3, 6, 9, 10, 6, 5, p.foodBase, p.foodMid);
  vol.sculptMound(9, 6, 10, 5.2, 2.6, 4.4, p.foodMid, p.accentCream);
  vol.dabList([
    [3, 6, 9, p.foodCrisp],
    [4, 6, 6, p.foodCrisp],
    [7, 6, 5, p.foodCrisp],
    [11, 6, 5, p.foodCrisp],
    [4, 6, 13, p.foodCrisp],
    [7, 6, 14, p.foodCrisp],
  ]);

  // Cut slice cavity & savory braised beef + purple-onion cross-section
  vol.carveBox(10, 4, 10, 15, 9, 15);
  vol.box(9, 3, 10, 13, 6, 10, (vx, vy) =>
    vy === 6 ? p.foodCrisp : ((vx & 1) === 0 ? p.glazeTop : p.spiceRed)
  );
  vol.box(9, 3, 10, 9, 6, 14, (_vx, vy, vz) =>
    vy === 6 ? p.foodCrisp : ((vz & 1) === 0 ? p.spiceRed : p.glazeTop)
  );

  // Detached warm pie slice & fanned pickled green gherkins on right side
  vol.sculptShingledSlice({
    xStart: 13,
    yBase: 3,
    zStart: 11,
    lenX: 4,
    widthZ: 4,
    thicknessY: 3,
    skewXPerZ: 0.3,
    archY: 0.9,
    mainHex: p.foodMid,
    edgeHex: p.glazeTop,
    marbleHex: p.spiceRed,
  });
  vol.sculptShingledSlice({
    xStart: 16,
    yBase: 2,
    zStart: 6,
    lenX: 3,
    widthZ: 4,
    thicknessY: 2,
    skewXPerZ: 0.25,
    archY: 0.6,
    mainHex: p.garnishGreen,
    edgeHex: p.trayDark,
  });
}

function sculptHarborFishPotatowedge(vol, spec) {
  const p = spec.palette;

  // Chamfered wooden harbor basket with folded greaseproof parchment liner
  vol.sculptPlatter({
    x0: 2,
    x1: 21,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 2,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
    grainHex: p.trayDark,
  });
  vol.box(4, 2, 4, 19, 2, 13, (vx, _vy, vz) =>
    ((vx + vz) & 1) === 0 ? p.vesselLight : p.vesselRim
  );
  vol.box(3, 3, 3, 6, 4, 5, p.vesselLight);
  vol.box(3, 3, 12, 5, 4, 14, p.vesselRim);

  // Two arched golden beer-battered cod fillets with snow-white flaky interior peek
  vol.sculptShingledSlice({
    xStart: 5,
    yBase: 3,
    zStart: 4,
    lenX: 8,
    widthZ: 4,
    thicknessY: 3,
    skewXPerZ: 0.35,
    archY: 1.6,
    mainHex: p.foodBase,
    edgeHex: p.foodCrisp,
    marbleHex: p.foodMid,
  });
  vol.box(12, 4, 5, 13, 6, 7, p.accentCream);

  vol.sculptShingledSlice({
    xStart: 6,
    yBase: 3,
    zStart: 8,
    lenX: 8,
    widthZ: 4,
    thicknessY: 3,
    skewXPerZ: -0.3,
    archY: 1.4,
    mainHex: p.foodMid,
    edgeHex: p.foodBase,
    marbleHex: p.foodCrisp,
  });

  // Thick skin-on roasted potato wedges along front-left
  for (let w = 0; w < 3; w += 1) {
    vol.sculptShingledSlice({
      xStart: 5 + w * 3,
      yBase: 3,
      zStart: 11,
      lenX: 2,
      widthZ: 3,
      thicknessY: 2,
      skewXPerZ: 0.3,
      archY: 0.8,
      mainHex: p.foodMid,
      edgeHex: p.foodCrisp,
    });
  }

  // Hollow tartar-sauce cup + segmented yellow lemon wedge & paprika/parsley garnish
  vol.sculptHollowVessel({
    cx: 17,
    cz: 6,
    y0: 3,
    yRim: 7,
    rxFoot: 2,
    rzFoot: 2,
    rxBelly: 2,
    rzBelly: 2,
    rxRim: 2,
    rzRim: 2,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    rimHex: p.vesselRim,
    liquidY: 6,
    liquidHex: p.accentCream,
    liquidSwirlHex: p.garnishGreen,
  });
  vol.box(16, 3, 10, 19, 5, 12, (vx, vy) =>
    vy === 5 && vx === 17 ? p.accentCream : p.glazeTop
  );
  vol.dabList([
    [8, 8, 6, p.spiceRed],
    [10, 8, 9, p.garnishGreen],
    [17, 7, 6, p.garnishGreen],
    [9, 7, 12, p.spiceRed],
  ]);
}

function sculptGriddleOysterOmelet(vol, spec) {
  const p = spec.palette;

  // Beveled wooden heat-shield underplate + twin-handled cast-iron sizzling skillet
  vol.sculptPlatter({
    x0: 3,
    x1: 22,
    z0: 3,
    z1: 16,
    y0: 0,
    thickness: 2,
    rimHeight: 0,
    chamfer: 1,
    deckHex: p.vesselLight,
    rimHex: p.vesselLight,
  });
  vol.sculptHollowVessel({
    cx: 12,
    cz: 10,
    y0: 2,
    yRim: 5,
    rxFoot: 7,
    rzFoot: 6,
    rxBelly: 8,
    rzBelly: 7,
    rxRim: 8,
    rzRim: 7,
    footHex: p.trayMain,
    bodyHex: p.trayMain,
    rimHex: p.trayDark,
    liquidY: 4,
    liquidHex: p.foodCrisp,
  });
  vol.box(2, 3, 8, 4, 4, 11, p.trayDark);
  vol.box(20, 3, 8, 22, 4, 11, p.trayDark);

  // Crisp lacy amber starch-and-egg omelet with plump oysters & scallion greens
  vol.sculptDisc(4, 5, 12, 10, 7, 5, p.foodBase, p.foodMid);
  vol.dabList([
    [5, 5, 8, p.foodCrisp],
    [5, 5, 11, p.foodCrisp],
    [18, 5, 9, p.foodCrisp],
    [11, 5, 5, p.foodCrisp],
    [13, 5, 14, p.foodCrisp],
  ]);
  const oysters = [
    [8, 6, 8],
    [11, 6, 7],
    [14, 6, 8],
    [9, 6, 11],
    [13, 6, 12],
  ];
  for (let i = 0; i < oysters.length; i += 1) {
    const [ox, oy, oz] = oysters[i];
    vol.sculptMound(ox, oy, oz, 1.6, 1.3, 1.4, p.glazeTop, p.accentCream);
  }

  // Small porcelain sweet-chili dip dish & scattered cilantro/chili sauce
  vol.box(17, 2, 12, 20, 4, 15, (vx, vy, vz) => {
    if (vy === 4 && vx >= 18 && vx <= 19 && vz >= 13 && vz <= 14) return p.spiceRed;
    return p.vesselRim;
  });
  vol.dabList([
    [10, 7, 9, p.garnishGreen],
    [12, 7, 10, p.garnishGreen],
    [11, 7, 11, p.spiceRed],
    [15, 6, 10, p.garnishGreen],
    [8, 7, 9, p.spiceRed],
  ]);
}

function sculptCheesyBakedMashbowl(vol, spec) {
  const p = spec.palette;

  // Chamfered dark-wood trivet + footed twin-eared terracotta gratin bowl
  vol.sculptPlatter({
    x0: 3,
    x1: 18,
    z0: 3,
    z1: 14,
    y0: 0,
    thickness: 2,
    rimHeight: 0,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.sculptHollowVessel({
    cx: 11,
    cz: 9,
    y0: 2,
    yRim: 8,
    rxFoot: 5,
    rzFoot: 4,
    rxBelly: 7,
    rzBelly: 6,
    rxRim: 7,
    rzRim: 6,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    rimHex: p.vesselRim,
    liquidY: 7,
    liquidHex: p.accentCream,
  });
  vol.box(2, 6, 8, 4, 7, 10, p.vesselRim);
  vol.box(18, 6, 8, 19, 7, 10, p.vesselRim);

  // Domed potato mash blanketed in broiled cheddar crust, bacon bits & parsley
  vol.sculptMound(11, 8, 9, 6.0, 2.8, 4.8, p.foodBase, p.foodMid);
  vol.sculptMound(11, 10, 9, 3.6, 1.5, 2.8, p.foodMid, p.glazeTop);
  vol.dabList([
    [8, 9, 7, p.foodCrisp],
    [13, 9, 7, p.foodCrisp],
    [9, 9, 11, p.foodCrisp],
    [14, 9, 10, p.foodCrisp],
    [10, 11, 8, p.spiceRed],
    [12, 11, 10, p.spiceRed],
    [9, 10, 9, p.spiceRed],
    [11, 11, 9, p.garnishGreen],
    [13, 10, 9, p.garnishGreen],
    [10, 10, 10, p.accentCream],
    [7, 8, 12, p.glazeTop],
  ]);
}

function sculptCandiedHawthornSticks(vol, spec) {
  const p = spec.palette;

  // Beveled walnut stand + footed celadon ceramic skewer holder pot
  vol.sculptPlatter({
    x0: 3,
    x1: 14,
    z0: 3,
    z1: 12,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.sculptHollowVessel({
    cx: 9,
    cz: 8,
    y0: 2,
    yRim: 9,
    rxFoot: 3,
    rzFoot: 3,
    rxBelly: 4,
    rzBelly: 4,
    rxRim: 4,
    rzRim: 4,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    bandHex: p.vesselRim,
    rimHex: p.vesselLight,
    liquidY: 8,
    liquidHex: p.trayDark,
  });

  // Four bamboo skewers threaded with glossy candied hawthorns & mandarin segments
  const sticks = [
    { sx: 7, sz: 6, topY: 19, colA: p.foodBase, colB: p.foodMid },
    { sx: 10, sz: 6, topY: 20, colA: p.foodMid, colB: p.spiceRed },
    { sx: 7, sz: 9, topY: 20, colA: p.foodBase, colB: p.foodCrisp },
    { sx: 10, sz: 9, topY: 18, colA: p.foodMid, colB: p.foodBase },
  ];
  for (let i = 0; i < sticks.length; i += 1) {
    const st = sticks[i];
    vol.box(st.sx, 7, st.sz, st.sx, st.topY, st.sz, p.garnishGreen);
    vol.box(st.sx - 1, 10 + (i & 1), st.sz, st.sx + 1, 16 + (i & 1), st.sz + 1, (vx, vy) => {
      if (vy === 13) return st.colB;
      if (vx === st.sx + 1 && vy >= 15) return p.glazeTop;
      return st.colA;
    });
    vol.dab(st.sx, st.topY - 2, st.sz, p.accentCream);
  }
  // Hardened amber spun-sugar glaze drip on tray front
  vol.box(8, 2, 10, 10, 2, 11, p.glazeTop);
}

function sculptSesameNaanMeatpocket(vol, spec) {
  const p = spec.palette;

  // Carved wooden paddle board with handle & parchment liner
  vol.sculptPlatter({
    x0: 5,
    x1: 22,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.box(1, 0, 7, 5, 1, 10, (vx) => (vx <= 2 ? p.trayDark : p.trayMain));
  vol.box(7, 2, 4, 20, 2, 13, (vx) => (vx === 7 ? p.vesselRim : p.vesselLight));

  // Tandoor-baked sesame flatbread lower pocket + generous braised beef & pepper stuffing
  vol.sculptDisc(3, 5, 13, 8, 6, 4, p.foodBase, p.foodMid);
  for (let k = 0; k < 4; k += 1) {
    vol.sculptShingledSlice({
      xStart: 8 + k * 2,
      yBase: 5,
      zStart: 8,
      lenX: 3,
      widthZ: 5,
      thicknessY: 3,
      skewXPerZ: 0.3,
      archY: 1.0,
      mainHex: (k & 1) === 0 ? p.glazeTop : p.foodCrisp,
      edgeHex: p.spiceRed,
      marbleHex: p.garnishGreen,
    });
  }
  // Arched sesame-crusted upper flatbread flap resting over filling
  vol.sculptMound(13, 8, 7, 5.4, 1.8, 3.6, p.foodMid, p.foodBase);
  vol.dabList([
    [10, 9, 6, p.accentCream],
    [12, 9, 7, p.accentCream],
    [15, 9, 6, p.accentCream],
    [14, 9, 8, p.foodCrisp],
    [11, 9, 8, p.foodCrisp],
    [9, 7, 12, p.garnishGreen],
    [12, 7, 12, p.spiceRed],
    [15, 7, 12, p.garnishGreen],
  ]);

  // Small side herb-yogurt dip cup on paddle corner
  vol.box(18, 3, 4, 20, 5, 6, (vx, vy, vz) =>
    vy === 5 && vx === 19 && vz === 5 ? p.garnishGreen : (vy === 5 ? p.accentCream : p.vesselRim)
  );
}

function sculptBraisedTofuClaypot(vol, spec) {
  const p = spec.palette;

  // Woven golden straw trivet + dark glazed bellied claypot with twin loop ears
  vol.sculptDisc(0, 1, 11, 10, 7, 7, p.trayMain, p.trayDark);
  vol.sculptHollowVessel({
    cx: 11,
    cz: 10,
    y0: 2,
    yRim: 9,
    rxFoot: 5,
    rzFoot: 5,
    rxBelly: 7,
    rzBelly: 7,
    rxRim: 7,
    rzRim: 7,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    bandHex: p.vesselRim,
    rimHex: p.vesselRim,
    liquidY: 8,
    liquidHex: p.glazeTop,
    liquidSwirlHex: p.foodBase,
  });
  vol.box(2, 6, 9, 4, 8, 11, p.vesselRim);
  vol.box(18, 6, 9, 19, 8, 11, p.vesselRim);

  // Angled golden honeycomb tofu blocks, scored dark shiitake cap & halved soft-boiled egg
  vol.sculptShingledSlice({
    xStart: 6,
    yBase: 8,
    zStart: 6,
    lenX: 4,
    widthZ: 4,
    thicknessY: 3,
    skewXPerZ: 0.25,
    archY: 0.8,
    mainHex: p.foodBase,
    edgeHex: p.foodMid,
  });
  vol.sculptShingledSlice({
    xStart: 7,
    yBase: 8,
    zStart: 10,
    lenX: 4,
    widthZ: 4,
    thicknessY: 3,
    skewXPerZ: -0.25,
    archY: 0.9,
    mainHex: p.foodMid,
    edgeHex: p.foodBase,
  });
  vol.sculptMound(13, 9, 7, 2.2, 1.6, 2.2, p.foodCrisp, p.foodBase);
  vol.sculptMound(13, 9, 12, 2.2, 1.6, 2.0, p.accentCream, p.spiceRed);
  vol.dabList([
    [10, 10, 9, p.garnishGreen],
    [11, 10, 10, p.garnishGreen],
    [9, 11, 8, p.spiceRed],
    [12, 10, 9, p.spiceRed],
  ]);
}

function sculptGarlicButterPrawns(vol, spec) {
  const p = spec.palette;

  // Chamfered dark slate grill platter with twin hammered copper handles
  vol.sculptPlatter({
    x0: 2,
    x1: 23,
    z0: 3,
    z1: 14,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
    grainHex: p.vesselLight,
  });
  vol.box(1, 1, 6, 2, 3, 11, p.vesselRim);
  vol.box(23, 1, 6, 24, 3, 11, p.vesselRim);
  vol.box(4, 2, 4, 21, 2, 13, p.vesselLight);

  // Three large C-curved split grilled coral prawns topped with golden garlic butter
  const prawnX = [5, 11, 17];
  for (let i = 0; i < prawnX.length; i += 1) {
    const px = prawnX[i];
    vol.sculptArch(
      [
        { x: px + 1, y: 4, z: 5, rx: 1.5, ry: 1.4, rz: 1.5, color: p.foodMid },
        { x: px, y: 4.4, z: 8, rx: 1.7, ry: 1.5, rz: 1.6, color: p.foodBase },
        { x: px + 1, y: 4, z: 11, rx: 1.3, ry: 1.2, rz: 1.3, color: p.foodMid },
      ],
      2
    );
    vol.dab(px, 6, 8, p.foodCrisp);
    vol.dab(px, 6, 7, p.glazeTop);
    vol.dab(px + 1, 6, 9, p.accentCream);
  }

  // Lime wedges, roasted chili slices & parsley sprigs
  vol.box(9, 3, 11, 10, 4, 12, p.garnishGreen);
  vol.box(15, 3, 5, 16, 4, 6, p.garnishGreen);
  vol.dabList([
    [6, 6, 8, p.spiceRed],
    [12, 6, 8, p.garnishGreen],
    [17, 6, 8, p.spiceRed],
  ]);
}

function sculptSteamingBambooPorkbuns(vol, spec) {
  const p = spec.palette;

  // Woven round-beveled bamboo steamer basket with dark binding strips & pine-needle mat
  vol.sculptHollowVessel({
    cx: 9,
    cz: 10,
    y0: 0,
    yRim: 6,
    rxFoot: 7,
    rzFoot: 7,
    rxBelly: 7,
    rzBelly: 7,
    rxRim: 7,
    rzRim: 7,
    footHex: p.trayDark,
    bodyHex: p.trayMain,
    bandHex: p.trayDark,
    rimHex: p.vesselLight,
    liquidY: 4,
    liquidHex: p.garnishGreen,
  });

  // Four plump pleated snow-white steamed pork buns inside steamer
  const buns = [
    [6.5, 7.5],
    [11.5, 7.5],
    [6.5, 12.5],
    [11.5, 12.5],
  ];
  for (let i = 0; i < buns.length; i += 1) {
    const [bx, bz] = buns[i];
    vol.sculptMound(bx, 5, bz, 2.4, 2.5, 2.4, p.foodMid, p.foodBase);
    vol.dab(Math.round(bx), 8, Math.round(bz), p.accentCream);
  }

  // Side celadon chili-vinegar dipping dish + resting bamboo chopsticks bridge
  vol.sculptHollowVessel({
    cx: 20,
    cz: 10,
    y0: 0,
    yRim: 3,
    rxFoot: 2,
    rzFoot: 3,
    rxBelly: 3,
    rzBelly: 4,
    rxRim: 3,
    rzRim: 4,
    footHex: p.vesselRim,
    bodyHex: p.vesselRim,
    rimHex: p.vesselLight,
    liquidY: 2,
    liquidHex: p.foodCrisp,
    liquidSwirlHex: p.glazeTop,
  });
  vol.dab(20, 2, 10, p.spiceRed);
  vol.box(16, 0, 10, 17, 1, 10, p.trayDark);
}

/* ============================================================================
 * GROUP 2: 8 MARCH PORTABLE RATIONS
 * ========================================================================== */

function sculptWaxsealedSmokedJerky(vol, spec) {
  const p = spec.palette;

  // Chamfered trail oak board draped with waxed canvas ration cloth
  vol.sculptPlatter({
    x0: 2,
    x1: 21,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.box(4, 2, 4, 19, 2, 13, (vx, _vy, vz) =>
    ((vx + vz) % 6 === 0 ? p.accentCream : p.vesselLight)
  );

  // Shingled applewood-smoked beef jerky strips bound with hemp twine
  for (let s = 0; s < 4; s += 1) {
    vol.sculptShingledSlice({
      xStart: 5 + s * 2,
      yBase: 3,
      zStart: 4,
      lenX: 3,
      widthZ: 9,
      thicknessY: 2 + (s & 1),
      skewXPerZ: 0.25,
      archY: 1.0,
      mainHex: (s & 1) === 0 ? p.foodBase : p.foodMid,
      edgeHex: p.foodCrisp,
    });
  }
  vol.box(8, 3, 8, 13, 6, 9, p.vesselRim);

  // Footed stoneware spice crock sealed with dripping crimson beeswax + tallow pat
  vol.sculptHollowVessel({
    cx: 17,
    cz: 7,
    y0: 3,
    yRim: 8,
    rxFoot: 2,
    rzFoot: 2,
    rxBelly: 3,
    rzBelly: 3,
    rxRim: 2,
    rzRim: 2,
    footHex: p.accentCream,
    bodyHex: p.accentCream,
    rimHex: p.glazeTop,
    liquidY: 7,
    liquidHex: p.glazeTop,
  });
  vol.box(15, 3, 11, 18, 4, 13, p.spiceRed);
  vol.dabList([
    [9, 7, 7, p.garnishGreen],
    [10, 7, 8, p.garnishGreen],
    [11, 7, 9, p.garnishGreen],
    [17, 8, 7, p.glazeTop],
  ]);
}

function sculptHoneyOatTrailcake(vol, spec) {
  const p = spec.palette;

  // Beveled birchwood trail dish with folded cream parchment wrapper
  vol.sculptPlatter({
    x0: 2,
    x1: 21,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.box(4, 2, 4, 19, 2, 13, (vx) => (vx <= 7 ? p.vesselRim : p.vesselLight));

  // Two base golden honey-oat energy squares + angled upper cake drizzled with wildflower honey
  vol.box(5, 3, 5, 11, 5, 11, (vx, vy, vz) => {
    if ((vx === 5 || vx === 11) && (vz === 5 || vz === 11)) return 0;
    if (vy === 3) return p.foodCrisp;
    return ((vx + vz) & 1) === 0 ? p.foodBase : p.foodMid;
  });
  vol.box(12, 3, 6, 18, 5, 12, (vx, vy, vz) => {
    if ((vx === 12 || vx === 18) && (vz === 6 || vz === 12)) return 0;
    if (vy === 3) return p.foodCrisp;
    return ((vx + vz) & 1) === 0 ? p.foodMid : p.foodBase;
  });
  vol.sculptShingledSlice({
    xStart: 8,
    yBase: 6,
    zStart: 6,
    lenX: 6,
    widthZ: 6,
    thicknessY: 3,
    skewXPerZ: 0.28,
    archY: 0.9,
    mainHex: p.foodMid,
    edgeHex: p.foodCrisp,
    marbleHex: p.glazeTop,
  });

  // Pumpkin seeds, dried cranberries, roasted buckwheat & honey glaze pool
  vol.dabList([
    [9, 9, 8, p.glazeTop],
    [10, 9, 9, p.glazeTop],
    [11, 9, 7, p.garnishGreen],
    [13, 9, 9, p.spiceRed],
    [8, 9, 10, p.accentCream],
    [6, 6, 7, p.garnishGreen],
    [15, 6, 8, p.spiceRed],
    [16, 6, 10, p.glazeTop],
    [14, 6, 11, p.accentCream],
  ]);
}

function sculptOilherbFishPreserve(vol, spec) {
  const p = spec.palette;

  // Chamfered oiled timber tray
  vol.sculptPlatter({
    x0: 2,
    x1: 21,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });

  // Thick white ceramic preserve crock with iron wire clasp & golden olive-oil bath
  vol.sculptHollowVessel({
    cx: 8,
    cz: 9,
    y0: 2,
    yRim: 9,
    rxFoot: 4,
    rzFoot: 4,
    rxBelly: 5,
    rzBelly: 5,
    rxRim: 5,
    rzRim: 5,
    footHex: p.vesselLight,
    bodyHex: p.vesselLight,
    bandHex: p.vesselRim,
    rimHex: p.vesselLight,
    liquidY: 8,
    liquidHex: p.glazeTop,
    liquidSwirlHex: p.foodMid,
  });

  // Shingled smoked sea-fish fillets emerging from herb oil + rosemary & red peppercorn
  vol.sculptShingledSlice({
    xStart: 6,
    yBase: 7,
    zStart: 7,
    lenX: 4,
    widthZ: 4,
    thicknessY: 2,
    skewXPerZ: 0.3,
    archY: 0.8,
    mainHex: p.foodBase,
    edgeHex: p.foodMid,
  });
  vol.dabList([
    [7, 10, 8, p.garnishGreen],
    [8, 10, 9, p.garnishGreen],
    [10, 9, 10, p.spiceRed],
  ]);

  // Shingled toasted sourdough slices & cork lid resting on right side of tray
  for (let t = 0; t < 2; t += 1) {
    vol.sculptShingledSlice({
      xStart: 14 + t * 2,
      yBase: 2,
      zStart: 5 + t * 2,
      lenX: 4,
      widthZ: 5,
      thicknessY: 2,
      skewXPerZ: 0.25,
      archY: 0.8,
      mainHex: p.foodMid,
      edgeHex: p.foodCrisp,
    });
  }
  vol.sculptDisc(2, 4, 16, 12, 2, 2, p.accentCream, p.vesselRim);
}

function sculptSaltcuredDucklegPack(vol, spec) {
  const p = spec.palette;

  // Carved wooden platter lined with green lotus leaf & parchment
  vol.sculptPlatter({
    x0: 2,
    x1: 23,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.sculptDisc(2, 2, 10, 9, 7, 5, p.garnishGreen, p.trayDark);
  vol.box(15, 2, 4, 21, 2, 13, p.vesselLight);

  // Twin curved amber salt-cured duck legs with plump thighs & hemp-wrapped bone tips
  for (const dz of [6, 11]) {
    vol.sculptMound(8, 4, dz, 3.4, 2.2, 2.0, p.foodBase, p.foodMid);
    vol.sculptArch(
      [
        { x: 10, y: 4.5, z: dz, rx: 1.8, ry: 1.6, rz: 1.6, color: p.foodMid },
        { x: 13, y: 4.0, z: dz, rx: 1.3, ry: 1.2, rz: 1.3, color: p.foodCrisp },
        { x: 16, y: 3.5, z: dz, rx: 1.1, ry: 1.0, rz: 1.1, color: p.accentCream },
      ],
      3
    );
    vol.box(14, 3, dz, 15, 5, dz, p.vesselRim);
    vol.dab(8, 6, dz, p.glazeTop);
    vol.dab(9, 6, dz, p.glazeTop);
  }

  // Corner sea-salt & roasted Sichuan peppercorn pinch dish
  vol.box(18, 3, 7, 21, 5, 10, (vx, vy, vz) => {
    if (vy === 5 && vx >= 19 && vx <= 20 && vz >= 8 && vz <= 9) {
      return vx === 19 ? p.spiceRed : p.accentCream;
    }
    return p.vesselLight;
  });
}

function sculptLotusleafStickyRolls(vol, spec) {
  const p = spec.palette;

  // Woven golden-bamboo tray with pale bamboo slat floor
  vol.sculptPlatter({
    x0: 2,
    x1: 21,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
    grainHex: p.vesselLight,
  });
  vol.box(4, 2, 4, 19, 2, 13, (vx) => ((vx & 1) === 0 ? p.vesselLight : p.trayMain));

  // Left parcel: plump olive-green wrapped lotus-leaf pillow cross-bound with straw cord
  vol.box(4, 3, 5, 10, 7, 12, (vx, vy, vz) => {
    if ((vx === 4 || vx === 10) && (vz === 5 || vz === 12)) return 0;
    if (vx === 7 || vz === 8) return p.garnishGreen;
    return vy <= 4 ? p.vesselRim : p.foodBase;
  });
  vol.sculptMound(7, 7, 8.5, 2.8, 1.5, 3.0, p.foodBase, p.garnishGreen);

  // Right parcel: unfolded lotus leaf petals cradling sticky rice, chicken, salted yolk & goji
  vol.sculptDisc(3, 4, 15, 9, 4, 4, p.vesselRim, p.foodMid);
  vol.sculptMound(15, 6, 9, 3.2, 2.6, 3.2, p.accentCream, p.accentCream);
  vol.sculptMound(15, 8, 8.5, 1.6, 1.3, 1.6, p.glazeTop, p.glazeTop);
  vol.dabList([
    [14, 8, 10, p.foodCrisp],
    [16, 8, 10, p.foodCrisp],
    [15, 9, 10, p.spiceRed],
    [13, 7, 8, p.spiceRed],
    [17, 5, 12, p.foodMid],
  ]);
}

function sculptNutCranberryPemmican(vol, spec) {
  const p = spec.palette;

  // Stitched pale birchbark ration box with warm wood inner collar & parchment liner
  vol.sculptPlatter({
    x0: 2,
    x1: 19,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 3,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayMain,
  });
  vol.box(4, 2, 4, 17, 2, 13, p.vesselLight);
  vol.dabList([
    [2, 3, 5, p.trayDark],
    [2, 3, 11, p.trayDark],
    [19, 3, 5, p.trayDark],
    [19, 3, 11, p.trayDark],
    [8, 4, 2, p.vesselRim],
    [13, 4, 2, p.vesselRim],
    [8, 4, 15, p.vesselRim],
    [13, 4, 15, p.vesselRim],
  ]);

  // Four thick maple-glazed nut & cranberry energy blocks
  const blocks = [
    [4, 9, 4, 8, p.foodBase],
    [12, 17, 4, 8, p.foodMid],
    [4, 9, 9, 13, p.foodMid],
    [12, 17, 9, 13, p.foodBase],
  ];
  for (let i = 0; i < blocks.length; i += 1) {
    const [x0, x1, z0, z1, col] = blocks[i];
    vol.box(x0, 3, z0, x1, 7, z1, (vx, vy, vz) => {
      if (vy === 3) return p.foodCrisp;
      if (vy === 7 && ((vx + vz) % 3 === 0)) return p.glazeTop;
      return col;
    });
  }
  vol.dabList([
    [6, 8, 6, p.spiceRed],
    [8, 8, 7, p.accentCream],
    [14, 8, 6, p.spiceRed],
    [15, 8, 7, p.glazeTop],
    [6, 8, 11, p.accentCream],
    [7, 8, 10, p.spiceRed],
    [14, 8, 11, p.spiceRed],
    [16, 8, 10, p.accentCream],
    [10, 5, 8, p.garnishGreen],
    [11, 6, 9, p.garnishGreen],
  ]);
}

function sculptDwarvenRyeHardtack(vol, spec) {
  const p = spec.palette;

  // Heavy iron-rimmed oak miner ration board with brass corner rivets
  vol.sculptPlatter({
    x0: 2,
    x1: 21,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.dabList([
    [3, 3, 3, p.vesselRim],
    [20, 3, 3, p.vesselRim],
    [3, 3, 14, p.vesselRim],
    [20, 3, 14, p.vesselRim],
  ]);

  // Two stacked thick stamped dark-rye hardtack biscuits with docked pinholes
  vol.sculptDisc(2, 4, 8, 9, 5, 5, p.foodBase, p.foodMid);
  vol.sculptDisc(5, 7, 9, 8, 4, 4, p.foodMid, p.foodBase);
  vol.dabList([
    [7, 8, 7, p.foodCrisp],
    [9, 8, 7, p.foodCrisp],
    [11, 8, 7, p.foodCrisp],
    [7, 8, 9, p.foodCrisp],
    [9, 8, 9, p.foodCrisp],
    [11, 8, 9, p.foodCrisp],
  ]);

  // Red-wax-rind aged yellow cheese wedge + lidded pewter malt-paste tin & thyme
  vol.sculptShingledSlice({
    xStart: 14,
    yBase: 2,
    zStart: 4,
    lenX: 5,
    widthZ: 4,
    thicknessY: 4,
    skewXPerZ: -0.35,
    archY: 0.6,
    mainHex: p.glazeTop,
    edgeHex: p.spiceRed,
    marbleHex: p.accentCream,
  });
  vol.box(17, 2, 4, 19, 5, 7, (vx, vy) =>
    vx === 19 ? p.spiceRed : (vy === 5 ? p.accentCream : p.glazeTop)
  );
  vol.sculptHollowVessel({
    cx: 17,
    cz: 11,
    y0: 2,
    yRim: 7,
    rxFoot: 2,
    rzFoot: 2,
    rxBelly: 3,
    rzBelly: 3,
    rxRim: 3,
    rzRim: 3,
    footHex: p.trayDark,
    bodyHex: p.vesselLight,
    rimHex: p.vesselRim,
    liquidY: 6,
    liquidHex: p.foodCrisp,
  });
  vol.dabList([
    [13, 3, 11, p.garnishGreen],
    [13, 3, 12, p.garnishGreen],
  ]);
}

function sculptHunterSpicedSausage(vol, spec) {
  const p = spec.palette;

  // Heavy oak butcher chopping board with forged iron hang-handle on left
  vol.sculptPlatter({
    x0: 4,
    x1: 22,
    z0: 2,
    z1: 17,
    y0: 0,
    thickness: 2,
    rimHeight: 0,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
    grainHex: p.trayDark,
  });
  vol.box(1, 0, 8, 4, 1, 11, p.vesselRim);

  // Plump horseshoe-curved smoked chili sausage coil + bias-cut marbled medallions
  vol.sculptArch(
    [
      { x: 13, y: 3.5, z: 5, rx: 1.8, ry: 1.7, rz: 1.8, color: p.foodCrisp },
      { x: 8, y: 3.6, z: 5, rx: 2.0, ry: 1.8, rz: 2.0, color: p.foodBase },
      { x: 6, y: 3.6, z: 9, rx: 2.0, ry: 1.8, rz: 2.0, color: p.foodMid },
      { x: 8, y: 3.6, z: 13, rx: 2.0, ry: 1.8, rz: 2.0, color: p.foodBase },
      { x: 12, y: 3.4, z: 14, rx: 1.8, ry: 1.7, rz: 1.8, color: p.foodMid },
    ],
    4
  );
  for (let m = 0; m < 3; m += 1) {
    vol.sculptShingledSlice({
      xStart: 14 + m * 2,
      yBase: 2,
      zStart: 11 + (m & 1),
      lenX: 2,
      widthZ: 3,
      thicknessY: 2,
      skewXPerZ: 0.3,
      archY: 0.7,
      mainHex: p.foodMid,
      edgeHex: p.foodCrisp,
      marbleHex: p.accentCream,
    });
  }

  // Stoneware grain-mustard pot + rosemary sprigs & red chili flecks
  vol.sculptHollowVessel({
    cx: 18,
    cz: 6,
    y0: 2,
    yRim: 7,
    rxFoot: 2,
    rzFoot: 2,
    rxBelly: 3,
    rzBelly: 3,
    rxRim: 3,
    rzRim: 3,
    footHex: p.vesselLight,
    bodyHex: p.vesselLight,
    rimHex: p.trayDark,
    liquidY: 6,
    liquidHex: p.glazeTop,
  });
  vol.dabList([
    [10, 3, 9, p.garnishGreen],
    [11, 3, 10, p.garnishGreen],
    [12, 3, 9, p.garnishGreen],
    [15, 4, 12, p.spiceRed],
    [17, 4, 13, p.spiceRed],
    [16, 4, 12, p.accentCream],
  ]);
}

/* ============================================================================
 * GROUP 3: 10 TAVERN SIGNATURE MAINS & FESTIVAL BANQUETS
 * ========================================================================== */

function sculptCreamyClamChowder(vol, spec) {
  const p = spec.palette;

  // Beveled wooden tavern charger + carved wooden soup spoon on right
  vol.sculptPlatter({
    x0: 2,
    x1: 21,
    z0: 2,
    z1: 17,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.box(19, 2, 5, 20, 3, 14, (_vx, _vy, vz) => (vz <= 7 ? p.vesselLight : p.foodCrisp));

  // Hollowed golden sourdough bread boule brimming with creamy clam chowder
  vol.sculptHollowVessel({
    cx: 11,
    cz: 10,
    y0: 2,
    yRim: 10,
    rxFoot: 5,
    rzFoot: 5,
    rxBelly: 7,
    rzBelly: 7,
    rxRim: 6,
    rzRim: 6,
    wallThickness: 2,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    rimHex: p.vesselRim,
    liquidY: 9,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.foodMid,
  });
  vol.sculptMound(4, 4, 10, 2.0, 2.2, 3.0, p.vesselLight, p.vesselRim);

  // Open silver-grey clam shells, melted butter pool, bacon bits & thyme on chowder
  vol.sculptMound(9, 9.5, 8, 1.6, 1.4, 1.4, p.accentCream, p.foodBase);
  vol.sculptMound(13, 9.5, 11, 1.6, 1.4, 1.4, p.accentCream, p.foodMid);
  vol.dabList([
    [11, 9, 10, p.glazeTop],
    [10, 9, 11, p.glazeTop],
    [12, 9, 8, p.spiceRed],
    [9, 9, 11, p.spiceRed],
    [11, 9, 9, p.garnishGreen],
    [12, 9, 10, p.garnishGreen],
  ]);
}

function sculptWholeCrispySuckling(vol, spec) {
  const p = spec.palette;

  // Grand embossed silver banquet platter with gilt side handles & fragrant pine bed
  vol.sculptPlatter({
    x0: 3,
    x1: 24,
    z0: 3,
    z1: 14,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
    grainHex: p.vesselLight,
  });
  vol.box(1, 1, 6, 2, 3, 11, p.vesselRim);
  vol.box(25, 1, 6, 26, 3, 11, p.vesselRim);
  vol.sculptDisc(2, 2, 13, 9, 9, 4, p.garnishGreen, p.vesselLight);

  // Sculpted whole amber-glazed crispy roast suckling pig with tucked trotters & head
  vol.sculptMound(12.5, 5.5, 8.5, 6.2, 3.2, 3.4, p.foodBase, p.foodMid);
  vol.sculptMound(19.5, 5.0, 8.5, 2.5, 2.3, 2.4, p.foodMid, p.foodBase);
  vol.box(7, 3, 5, 10, 4, 12, p.foodCrisp);
  vol.box(16, 3, 5, 18, 4, 12, p.foodCrisp);
  vol.box(10, 8, 8, 16, 8, 9, p.glazeTop);

  // Crimson festival apple held in snout + roasted garlic bulbs along platter
  vol.box(22, 3, 8, 23, 5, 9, p.spiceRed);
  vol.dabList([
    [5, 3, 6, p.accentCream],
    [5, 3, 11, p.accentCream],
    [13, 3, 4, p.accentCream],
    [13, 3, 13, p.accentCream],
    [19, 7, 7, p.foodCrisp],
    [19, 7, 10, p.foodCrisp],
  ]);
}

function sculptIronpotTundraLambstew(vol, spec) {
  const p = spec.palette;

  // Thick timber hearth trivet + wide bellied black cast-iron cauldron with brass ears
  vol.sculptPlatter({
    x0: 4,
    x1: 19,
    z0: 4,
    z1: 17,
    y0: 0,
    thickness: 2,
    rimHeight: 0,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayMain,
  });
  vol.sculptHollowVessel({
    cx: 12,
    cz: 11,
    y0: 2,
    yRim: 10,
    rxFoot: 6,
    rzFoot: 6,
    rxBelly: 8,
    rzBelly: 7,
    rxRim: 8,
    rzRim: 7,
    footHex: p.trayDark,
    bodyHex: p.trayDark,
    bandHex: p.vesselLight,
    rimHex: p.vesselLight,
    liquidY: 9,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.foodMid,
  });
  vol.box(2, 7, 9, 4, 9, 12, p.vesselRim);
  vol.box(20, 7, 9, 21, 9, 12, p.vesselRim);

  // Golden cornbread cakes pressed around inner rim + arched lamb ribs, radish & carrot
  const breads = [
    [7, 7],
    [7, 14],
    [16, 7],
    [16, 14],
  ];
  for (let i = 0; i < breads.length; i += 1) {
    const [bx, bz] = breads[i];
    vol.sculptMound(bx, 9.5, bz, 1.7, 1.4, 1.9, p.glazeTop, p.foodCrisp);
  }
  vol.sculptArch(
    [
      { x: 9, y: 9, z: 9, rx: 1.7, ry: 1.5, rz: 1.7, color: p.foodMid },
      { x: 12, y: 11, z: 10, rx: 1.8, ry: 1.6, rz: 1.8, color: p.foodMid },
      { x: 14, y: 12, z: 11, rx: 1.2, ry: 1.2, rz: 1.2, color: p.accentCream },
    ],
    2
  );
  vol.dabList([
    [10, 10, 12, p.spiceRed],
    [11, 10, 12, p.spiceRed],
    [13, 10, 8, p.accentCream],
    [14, 10, 9, p.foodCrisp],
    [11, 11, 11, p.garnishGreen],
    [12, 12, 10, p.garnishGreen],
  ]);
}

function sculptBirchWildmushroomHotpot(vol, spec) {
  const p = spec.palette;

  // Timber base + dark charcoal vent pedestal + flared purple-copper hotpot basin
  vol.sculptPlatter({
    x0: 2,
    x1: 21,
    z0: 2,
    z1: 17,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.sculptDisc(2, 4, 10, 10, 5, 5, p.trayDark, p.vesselRim);
  vol.sculptHollowVessel({
    cx: 10,
    cz: 10,
    y0: 4,
    yRim: 10,
    rxFoot: 6,
    rzFoot: 6,
    rxBelly: 8,
    rzBelly: 8,
    rxRim: 8,
    rzRim: 8,
    footHex: p.vesselLight,
    bodyHex: p.vesselLight,
    rimHex: p.vesselRim,
    liquidY: 9,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.glazeTop,
  });

  // Central tapered brass charcoal chimney rising through the simmering mushroom broth
  vol.sculptDisc(8, 12, 10, 10, 2, 2, p.vesselRim, p.vesselLight);
  vol.box(9, 12, 9, 10, 16, 10, (_vx, vy) => (vy >= 15 ? p.vesselLight : p.vesselRim));
  vol.set(9, 17, 9, p.spiceRed);

  // Porcini caps, golden ear fungus, white bamboo-pith, venison rolls & chive dip dish
  vol.sculptMound(6, 9.5, 7, 1.8, 1.5, 1.8, p.foodMid, p.foodCrisp);
  vol.sculptMound(13, 9.5, 7, 1.8, 1.5, 1.8, p.glazeTop, p.accentCream);
  vol.sculptMound(6, 9.5, 12, 1.8, 1.4, 1.8, p.accentCream, p.foodBase);
  vol.sculptMound(13, 9.5, 12, 1.8, 1.5, 1.8, p.foodCrisp, p.spiceRed);
  vol.dab(10, 10, 6, p.garnishGreen);
  vol.dab(10, 10, 13, p.garnishGreen);

  vol.box(18, 2, 8, 20, 4, 11, (vx, vy, vz) =>
    vy === 4 && vx === 19 && vz >= 9 && vz <= 10 ? p.garnishGreen : p.accentCream
  );
}

function sculptClaretBraisedOxtail(vol, spec) {
  const p = spec.palette;

  // Oak trivet + crimson-enameled oval cast-iron casserole with brass handles
  vol.sculptPlatter({
    x0: 3,
    x1: 20,
    z0: 3,
    z1: 16,
    y0: 0,
    thickness: 2,
    rimHeight: 0,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayMain,
  });
  vol.sculptHollowVessel({
    cx: 12,
    cz: 10,
    y0: 2,
    yRim: 9,
    rxFoot: 7,
    rzFoot: 5,
    rxBelly: 8,
    rzBelly: 6,
    rxRim: 8,
    rzRim: 6,
    footHex: p.vesselLight,
    bodyHex: p.vesselLight,
    rimHex: p.trayDark,
    liquidY: 8,
    liquidHex: p.glazeTop,
    liquidSwirlHex: p.foodBase,
  });
  vol.box(2, 6, 9, 4, 8, 11, p.vesselRim);
  vol.box(20, 6, 9, 21, 8, 11, p.vesselRim);

  // Creamy potato mash bed + 3 thick claret-glazed oxtail medallions with ivory marrow centers
  vol.sculptDisc(8, 8, 12, 10, 5, 3, p.foodCrisp, p.accentCream);
  const medallions = [
    [9, 9.5, 9],
    [13, 9.8, 8.5],
    [14, 9.5, 11.5],
  ];
  for (let i = 0; i < medallions.length; i += 1) {
    const [mx, my, mz] = medallions[i];
    vol.sculptMound(mx, my, mz, 2.2, 1.8, 2.0, p.foodBase, p.foodMid);
    vol.dab(mx, Math.round(my) + 2, Math.round(mz), p.accentCream);
  }
  vol.dabList([
    [8, 9, 11, p.spiceRed],
    [9, 9, 12, p.spiceRed],
    [11, 10, 10, p.garnishGreen],
    [12, 10, 11, p.garnishGreen],
  ]);
}

function sculptStoutRoastPorkknuckle(vol, spec) {
  const p = spec.palette;

  // Heavy chamfered oak tavern trencher board
  vol.sculptPlatter({
    x0: 2,
    x1: 23,
    z0: 2,
    z1: 17,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });

  // Golden braised sauerkraut bed + towering blistered dark-stout pork knuckle & bone shank
  vol.sculptDisc(2, 3, 10, 10, 6, 5, p.glazeTop, p.garnishGreen);
  vol.sculptMound(10, 6.5, 10, 4.4, 3.8, 4.0, p.foodBase, p.foodMid);
  vol.sculptMound(10, 9.5, 10, 3.0, 2.4, 2.8, p.foodMid, p.foodCrisp);
  vol.box(9, 11, 9, 10, 13, 10, p.accentCream);

  // Upright steel carving knife plunged into knuckle + pewter stout-gravy boat & radishes
  vol.box(12, 9, 11, 12, 15, 11, (_vx, vy) => (vy >= 13 ? p.vesselRim : p.vesselLight));
  vol.sculptHollowVessel({
    cx: 19,
    cz: 10,
    y0: 2,
    yRim: 6,
    rxFoot: 2,
    rzFoot: 3,
    rxBelly: 3,
    rzBelly: 4,
    rxRim: 3,
    rzRim: 4,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    rimHex: p.vesselLight,
    liquidY: 5,
    liquidHex: p.foodCrisp,
  });
  vol.dabList([
    [6, 4, 13, p.spiceRed],
    [7, 4, 13, p.spiceRed],
    [14, 4, 7, p.garnishGreen],
    [8, 10, 8, p.foodCrisp],
  ]);
}

function sculptSaffronSeafoodRicepan(vol, spec) {
  const p = spec.palette;

  // Beveled wood trivet + wide low twin-handled black-iron paella skillet
  vol.sculptDisc(0, 1, 13, 11, 8, 7, p.vesselLight, p.trayDark);
  vol.sculptHollowVessel({
    cx: 13,
    cz: 11,
    y0: 2,
    yRim: 6,
    rxFoot: 8,
    rzFoot: 7,
    rxBelly: 9,
    rzBelly: 8,
    rxRim: 9,
    rzRim: 8,
    footHex: p.trayMain,
    bodyHex: p.trayMain,
    rimHex: p.trayDark,
    liquidY: 5,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.foodMid,
  });
  vol.box(2, 4, 9, 4, 5, 12, (vx) => (vx === 4 ? p.vesselRim : p.trayDark));
  vol.box(22, 4, 9, 23, 5, 12, (vx) => (vx === 22 ? p.vesselRim : p.trayDark));

  // Scarlet prawns, upright dark-blue mussel shells, white clams, peas & lemon crown
  const prawnSpots = [
    [9, 8],
    [16, 8],
    [9, 13],
    [16, 13],
  ];
  for (let i = 0; i < prawnSpots.length; i += 1) {
    const [px, pz] = prawnSpots[i];
    vol.box(px - 1, 5, pz, px + 1, 6, pz + 1, p.spiceRed);
  }
  vol.box(12, 5, 6, 13, 8, 7, p.foodCrisp);
  vol.box(12, 5, 15, 13, 8, 16, p.foodCrisp);
  vol.box(7, 5, 10, 8, 8, 11, p.foodCrisp);
  vol.box(18, 5, 10, 19, 8, 11, p.foodCrisp);
  vol.sculptMound(13, 6, 11, 1.8, 1.4, 1.8, p.glazeTop, p.accentCream);
  vol.dabList([
    [10, 5, 11, p.garnishGreen],
    [15, 5, 11, p.garnishGreen],
    [13, 5, 8, p.accentCream],
    [13, 5, 14, p.accentCream],
    [11, 5, 12, p.garnishGreen],
    [15, 5, 9, p.glazeTop],
  ]);
}

function sculptHerbroastWholePoussin(vol, spec) {
  const p = spec.palette;

  // Wooden mat + cobalt-rimmed white oval porcelain roast platter
  vol.sculptDisc(0, 0, 12, 10, 8, 6, p.vesselRim, p.vesselRim);
  vol.sculptPlatter({
    x0: 2,
    x1: 21,
    z0: 2,
    z1: 17,
    y0: 1,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
    grainHex: p.vesselLight,
  });

  // Plump honey-butter roast whole spring chicken with tucked wings & paper-frilled drumsticks
  vol.sculptMound(11, 6.2, 10, 5.0, 3.6, 4.0, p.foodBase, p.foodMid);
  vol.box(8, 3, 7, 14, 4, 13, p.foodCrisp);
  vol.sculptArch(
    [
      { x: 14, y: 6.5, z: 7.5, rx: 1.8, ry: 1.7, rz: 1.6, color: p.foodMid },
      { x: 17, y: 5.8, z: 7.5, rx: 1.2, ry: 1.2, rz: 1.2, color: p.foodBase },
      { x: 18, y: 5.5, z: 7.5, rx: 1.1, ry: 1.1, rz: 1.1, color: p.accentCream },
    ],
    2
  );
  vol.sculptArch(
    [
      { x: 14, y: 6.5, z: 12.5, rx: 1.8, ry: 1.7, rz: 1.6, color: p.foodMid },
      { x: 17, y: 5.8, z: 12.5, rx: 1.2, ry: 1.2, rz: 1.2, color: p.foodBase },
      { x: 18, y: 5.5, z: 12.5, rx: 1.1, ry: 1.1, rz: 1.1, color: p.accentCream },
    ],
    2
  );

  // Roasted golden baby potatoes, cherry tomatoes & rosemary sprigs around platter
  vol.sculptMound(5, 4, 6, 1.5, 1.3, 1.5, p.glazeTop, p.foodMid);
  vol.sculptMound(5, 4, 13, 1.5, 1.3, 1.5, p.spiceRed, p.spiceRed);
  vol.sculptMound(17, 4, 5, 1.4, 1.2, 1.4, p.spiceRed, p.glazeTop);
  vol.sculptMound(17, 4, 14, 1.4, 1.2, 1.4, p.glazeTop, p.foodMid);
  vol.dabList([
    [9, 3, 4, p.garnishGreen],
    [10, 3, 4, p.garnishGreen],
    [11, 3, 15, p.garnishGreen],
    [12, 3, 15, p.garnishGreen],
  ]);
}

function sculptSauerkrautSausageSkillet(vol, spec) {
  const p = spec.palette;

  // Oak trivet + brown-glazed earthenware braising casserole with forged iron handles
  vol.sculptPlatter({
    x0: 3,
    x1: 20,
    z0: 3,
    z1: 16,
    y0: 0,
    thickness: 2,
    rimHeight: 0,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.sculptHollowVessel({
    cx: 12,
    cz: 10,
    y0: 2,
    yRim: 7,
    rxFoot: 7,
    rzFoot: 5,
    rxBelly: 8,
    rzBelly: 6,
    rxRim: 8,
    rzRim: 6,
    footHex: p.vesselLight,
    bodyHex: p.vesselLight,
    rimHex: p.trayDark,
    liquidY: 6,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.foodMid,
  });
  vol.box(1, 5, 9, 3, 6, 11, p.vesselRim);
  vol.box(20, 5, 9, 22, 6, 11, p.vesselRim);

  // Curved scored red smoked kielbasa, plump white bratwurst & braised pork belly slices
  vol.sculptArch(
    [
      { x: 7, y: 7, z: 8, rx: 1.5, ry: 1.4, rz: 1.5, color: p.foodCrisp },
      { x: 12, y: 7.4, z: 7, rx: 1.6, ry: 1.5, rz: 1.5, color: p.spiceRed },
      { x: 16, y: 7, z: 8, rx: 1.5, ry: 1.4, rz: 1.5, color: p.foodCrisp },
    ],
    3
  );
  vol.sculptArch(
    [
      { x: 7, y: 7, z: 11, rx: 1.5, ry: 1.4, rz: 1.5, color: p.glazeTop },
      { x: 12, y: 7.4, z: 12, rx: 1.6, ry: 1.5, rz: 1.5, color: p.glazeTop },
      { x: 16, y: 7, z: 11, rx: 1.5, ry: 1.4, rz: 1.5, color: p.foodMid },
    ],
    3
  );
  vol.sculptShingledSlice({
    xStart: 9,
    yBase: 6,
    zStart: 9,
    lenX: 5,
    widthZ: 2,
    thicknessY: 2,
    skewXPerZ: 0.3,
    archY: 0.7,
    mainHex: p.spiceRed,
    edgeHex: p.foodCrisp,
  });
  vol.dabList([
    [14, 7, 10, p.accentCream],
    [8, 7, 10, p.garnishGreen],
    [11, 9, 9, p.garnishGreen],
  ]);
}

function sculptHarvestEighttreasurePlatter(vol, spec) {
  const p = spec.palette;

  // Red-lacquered gilt-trimmed square divided banquet box with 3x3 carved lattice
  vol.sculptPlatter({
    x0: 2,
    x1: 19,
    z0: 2,
    z1: 19,
    y0: 0,
    thickness: 3,
    rimHeight: 2,
    chamfer: 1,
    deckHex: p.trayDark,
    rimHex: p.trayMain,
  });
  for (let i = 3; i <= 18; i += 1) {
    vol.set(i, 4, 2, p.vesselLight, false);
    vol.set(i, 4, 19, p.vesselLight, false);
    vol.set(2, 4, i, p.vesselLight, false);
    vol.set(19, 4, i, p.vesselLight, false);
  }
  vol.box(7, 3, 3, 7, 4, 18, p.vesselRim);
  vol.box(14, 3, 3, 14, 4, 18, p.vesselRim);
  vol.box(3, 3, 7, 18, 4, 7, p.vesselRim);
  vol.box(3, 3, 14, 18, 4, 14, p.vesselRim);

  // Nine colorful festival delicacies plated inside the 3x3 compartments
  const cells = [
    [3, 6, 3, 6, p.foodCrisp, p.foodMid],
    [8, 13, 3, 6, p.foodMid, p.glazeTop],
    [15, 18, 3, 6, p.foodBase, p.spiceRed],
    [3, 6, 8, 13, p.garnishGreen, p.accentCream],
    [8, 13, 8, 13, p.glazeTop, p.foodBase],
    [15, 18, 8, 13, p.spiceRed, p.accentCream],
    [3, 6, 15, 18, p.accentCream, p.glazeTop],
    [8, 13, 15, 18, p.foodBase, p.foodCrisp],
    [15, 18, 15, 18, p.foodMid, p.garnishGreen],
  ];
  for (let i = 0; i < cells.length; i += 1) {
    const [x0, x1, z0, z1, cBase, cTop] = cells[i];
    const topH = i === 4 ? 7 : 6;
    vol.box(x0, 3, z0, x1, topH, z1, (vx, vy, vz) => {
      if (vy === topH && (vx === x0 || vx === x1 || vz === z0 || vz === z1)) return 0;
      return vy === topH ? cTop : cBase;
    });
  }
}

/* ============================================================================
 * GROUP 4: 8 ETHNIC DESSERTS, FRUIT WINES & FLORAL TEAS
 * ========================================================================== */

function sculptCaramelCustardRamekin(vol, spec) {
  const p = spec.palette;

  // Chamfered walnut dessert coaster + brass tasting spoon on right
  vol.sculptPlatter({
    x0: 2,
    x1: 19,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.box(17, 2, 5, 18, 3, 12, p.glazeTop);

  // Fluted white porcelain ramekin filled with vanilla custard & cracked caramel crust
  vol.sculptHollowVessel({
    cx: 9,
    cz: 9,
    y0: 2,
    yRim: 8,
    rxFoot: 5,
    rzFoot: 5,
    rxBelly: 6,
    rzBelly: 6,
    rxRim: 6,
    rzRim: 6,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    bandHex: p.vesselRim,
    rimHex: p.vesselLight,
    liquidY: 7,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.foodMid,
  });
  vol.sculptDisc(7, 7, 9, 9, 4, 4, p.foodMid, p.foodCrisp);
  vol.sculptMound(9, 8.8, 9, 1.8, 1.6, 1.8, p.spiceRed, p.spiceRed);
  vol.dabList([
    [11, 8, 8, p.accentCream],
    [11, 9, 8, p.accentCream],
    [7, 8, 10, p.garnishGreen],
    [8, 8, 11, p.garnishGreen],
    [7, 7, 7, p.foodCrisp],
    [11, 7, 10, p.foodBase],
  ]);
}

function sculptBerryMillefeuilleTart(vol, spec) {
  const p = spec.palette;

  // Footed wooden tea mat + gilt-trimmed celadon afternoon-tea plate
  vol.sculptDisc(0, 0, 11, 9, 7, 5, p.vesselRim, p.vesselRim);
  vol.sculptPlatter({
    x0: 2,
    x1: 19,
    z0: 2,
    z1: 15,
    y0: 1,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
    grainHex: p.vesselLight,
  });
  vol.set(2, 3, 8, p.vesselLight, false);
  vol.set(19, 3, 8, p.vesselLight, false);

  // Three flaky golden puff-pastry tiers interleaved with piped vanilla custard cream
  vol.box(6, 3, 6, 15, 3, 11, (vx) => ((vx & 1) === 0 ? p.foodBase : p.foodMid));
  vol.box(6, 4, 6, 15, 5, 11, (vx, _vy, vz) =>
    ((vx + vz) & 1) === 0 ? p.glazeTop : p.accentCream
  );
  vol.box(6, 6, 6, 15, 6, 11, (vx) => ((vx & 1) === 0 ? p.foodMid : p.foodBase));
  vol.box(6, 7, 6, 15, 8, 11, (vx, _vy, vz) =>
    ((vx + vz) & 1) === 0 ? p.accentCream : p.glazeTop
  );
  vol.box(6, 9, 6, 15, 9, 11, (vx) => ((vx & 1) === 0 ? p.foodBase : p.foodMid));

  // Crowned with halved ruby strawberries, indigo blueberries, mint & berry coulis drops
  vol.sculptMound(8, 10.5, 8.5, 1.8, 1.6, 1.8, p.spiceRed, p.glazeTop);
  vol.sculptMound(13, 10.5, 8.5, 1.8, 1.6, 1.8, p.foodCrisp, p.foodCrisp);
  vol.dabList([
    [10, 10, 8, p.garnishGreen],
    [11, 11, 9, p.garnishGreen],
    [11, 10, 7, p.spiceRed],
    [4, 3, 12, p.spiceRed],
    [17, 3, 5, p.foodCrisp],
  ]);
}

function sculptBirchsapClearCarafe(vol, spec) {
  const p = spec.palette;

  // Pale birchbark serving tray
  vol.sculptPlatter({
    x0: 2,
    x1: 19,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });

  // Tall bellied pale-green glass carafe with continuous tapered neck & side loop handle
  vol.sculptHollowVessel({
    cx: 8,
    cz: 9,
    y0: 2,
    yRim: 12,
    rxFoot: 4,
    rzFoot: 4,
    rxBelly: 5,
    rzBelly: 5,
    rxRim: 3,
    rzRim: 3,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    rimHex: p.vesselRim,
    liquidY: 11,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.accentCream,
  });
  vol.sculptHollowVessel({
    cx: 8,
    cz: 9,
    y0: 11,
    yRim: 16,
    rxFoot: 3,
    rzFoot: 3,
    rxBelly: 3,
    rzBelly: 3,
    rxRim: 3,
    rzRim: 3,
    footHex: p.vesselLight,
    bodyHex: p.vesselLight,
    rimHex: p.vesselRim,
    wellFloorY: 12,
  });
  vol.box(3, 6, 8, 4, 11, 9, p.vesselRim);
  vol.box(9, 15, 8, 10, 16, 9, p.glazeTop);
  vol.dab(7, 16, 8, p.garnishGreen);

  // Carved birchwood drinking cup on right with floating ice & honey stirrer stick
  vol.sculptHollowVessel({
    cx: 16,
    cz: 9,
    y0: 2,
    yRim: 8,
    rxFoot: 2,
    rzFoot: 2,
    rxBelly: 3,
    rzBelly: 3,
    rxRim: 3,
    rzRim: 3,
    footHex: p.foodCrisp,
    bodyHex: p.foodMid,
    rimHex: p.foodCrisp,
    liquidY: 7,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.accentCream,
  });
  vol.box(17, 7, 9, 17, 10, 9, p.spiceRed);
}

function sculptOsmanthusIcedPlumtea(vol, spec) {
  const p = spec.palette;

  // Dark walnut tea tray + fresh green lotus-leaf coaster
  vol.sculptPlatter({
    x0: 2,
    x1: 19,
    z0: 2,
    z1: 15,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.sculptDisc(2, 2, 10, 9, 7, 5, p.garnishGreen, p.trayDark);

  // Blue-and-white porcelain ice bowl filled with deep ruby smoked-plum brew
  vol.sculptHollowVessel({
    cx: 10,
    cz: 9,
    y0: 3,
    yRim: 10,
    rxFoot: 4,
    rzFoot: 4,
    rxBelly: 6,
    rzBelly: 6,
    rxRim: 7,
    rzRim: 6,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    bandHex: p.vesselRim,
    rimHex: p.vesselRim,
    liquidY: 9,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.foodMid,
  });

  // Crushed ice crystals, golden osmanthus blossoms, candied hawthorn & bamboo ladle
  vol.sculptMound(9, 9.5, 8.5, 1.6, 1.3, 1.6, p.accentCream, p.accentCream);
  vol.box(13, 9, 9, 18, 11, 9, p.foodCrisp);
  vol.dabList([
    [11, 9, 8, p.glazeTop],
    [10, 9, 10, p.glazeTop],
    [8, 9, 10, p.glazeTop],
    [11, 9, 10, p.spiceRed],
    [12, 9, 7, p.accentCream],
  ]);
}

function sculptMulledClaretCinnamon(vol, spec) {
  const p = spec.palette;

  // Hammered brass saucer with sugar cube & clove accent
  vol.sculptPlatter({
    x0: 2,
    x1: 17,
    z0: 3,
    z1: 14,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.box(4, 2, 11, 5, 3, 12, p.accentCream);

  // Plump glazed brown stoneware tavern mug with sculpted D-ear handle
  vol.sculptHollowVessel({
    cx: 9,
    cz: 9,
    y0: 2,
    yRim: 11,
    rxFoot: 4,
    rzFoot: 4,
    rxBelly: 5,
    rzBelly: 5,
    rxRim: 5,
    rzRim: 5,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    bandHex: p.vesselRim,
    rimHex: p.vesselLight,
    liquidY: 10,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.foodMid,
  });
  vol.box(14, 4, 8, 16, 9, 9, (vx, vy) =>
    vx === 14 && vy >= 6 && vy <= 7 ? 0 : p.vesselRim
  );

  // Projecting Ceylon cinnamon stick, sweet orange slice on rim & rosemary sprig
  vol.box(7, 9, 8, 8, 15, 8, p.foodCrisp);
  vol.box(11, 10, 10, 13, 13, 11, (_vx, vy) => (vy === 13 ? p.spiceRed : p.glazeTop));
  vol.dabList([
    [7, 10, 10, p.garnishGreen],
    [8, 11, 10, p.garnishGreen],
    [10, 10, 8, p.spiceRed],
  ]);
}

function sculptMintLemonSparkler(vol, spec) {
  const p = spec.palette;

  // Carved walnut drink coaster
  vol.sculptPlatter({
    x0: 3,
    x1: 14,
    z0: 3,
    z1: 14,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });

  // Faceted crystal goblet foot, baluster stem & sparkling lemon-mint chalice
  vol.sculptDisc(2, 3, 9, 9, 4, 4, p.vesselRim, p.vesselLight);
  vol.box(8, 4, 8, 9, 7, 9, (_vx, vy) => (vy === 5 ? p.vesselRim : p.vesselLight));
  vol.sculptHollowVessel({
    cx: 9,
    cz: 9,
    y0: 8,
    yRim: 16,
    rxFoot: 3,
    rzFoot: 3,
    rxBelly: 5,
    rzBelly: 5,
    rxRim: 5,
    rzRim: 5,
    footHex: p.vesselRim,
    bodyHex: p.vesselLight,
    bandHex: p.vesselRim,
    rimHex: p.vesselLight,
    liquidY: 14,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.foodMid,
  });

  // Sparkling ice cubes, yellow citrus wheel perched on rim, mint leaves & red straw
  vol.box(12, 14, 8, 14, 17, 10, (vx) => (vx === 14 ? p.foodCrisp : p.glazeTop));
  vol.box(7, 14, 7, 8, 18, 8, p.garnishGreen);
  vol.box(9, 13, 10, 9, 18, 10, p.spiceRed);
  vol.dabList([
    [9, 14, 8, p.accentCream],
    [10, 14, 9, p.accentCream],
  ]);
}

function sculptToastedMallowCocoa(vol, spec) {
  const p = spec.palette;

  // Warm oak saucer + mini butter shortbread biscuit on side
  vol.sculptPlatter({
    x0: 2,
    x1: 17,
    z0: 3,
    z1: 14,
    y0: 0,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
  });
  vol.box(3, 2, 5, 4, 3, 8, (_vx, vy) => (vy === 3 ? p.glazeTop : p.foodCrisp));

  // Plump crimson & cream glazed ceramic mug with loop handle
  vol.sculptHollowVessel({
    cx: 9,
    cz: 9,
    y0: 2,
    yRim: 11,
    rxFoot: 4,
    rzFoot: 4,
    rxBelly: 5,
    rzBelly: 5,
    rxRim: 5,
    rzRim: 5,
    footHex: p.spiceRed,
    bodyHex: p.vesselLight,
    rimHex: p.vesselRim,
    liquidY: 10,
    liquidHex: p.foodBase,
    liquidSwirlHex: p.foodMid,
  });
  vol.box(14, 4, 8, 16, 9, 9, (vx, vy) =>
    vx === 14 && vy >= 6 && vy <= 7 ? 0 : p.vesselLight
  );

  // Plump toasted marshmallows, rolled chocolate wafer stick & mint sprig
  vol.box(7, 10, 7, 8, 12, 8, (_vx, vy) => (vy === 12 ? p.glazeTop : p.accentCream));
  vol.box(10, 10, 9, 11, 12, 10, (_vx, vy) => (vy === 12 ? p.foodCrisp : p.accentCream));
  vol.box(8, 10, 10, 9, 11, 11, p.accentCream);
  vol.box(9, 10, 7, 10, 15, 7, p.foodCrisp);
  vol.dab(7, 11, 10, p.garnishGreen);
}

function sculptAlmondHoneyWaffles(vol, spec) {
  const p = spec.palette;

  // Wooden mat + gilt-accented white porcelain round breakfast plate
  vol.sculptDisc(0, 0, 11, 11, 8, 8, p.vesselLight, p.vesselLight);
  vol.sculptPlatter({
    x0: 2,
    x1: 19,
    z0: 2,
    z1: 19,
    y0: 1,
    thickness: 2,
    rimHeight: 1,
    chamfer: 1,
    deckHex: p.trayMain,
    rimHex: p.trayDark,
    grainHex: p.vesselRim,
  });

  // Two offset stacked golden grid-stamped waffles pooled with linden honey
  vol.box(5, 3, 5, 14, 5, 14, (vx, vy, vz) => {
    if ((vx === 5 || vx === 14) && (vz === 5 || vz === 14)) return 0;
    if (vy === 5 && (vx & 1) === 1 && (vz & 1) === 1) return p.foodCrisp;
    return p.foodBase;
  });
  vol.box(7, 6, 7, 16, 8, 16, (vx, vy, vz) => {
    if ((vx === 7 || vx === 16) && (vz === 7 || vz === 16)) return 0;
    if (vy === 8 && (vx & 1) === 0 && (vz & 1) === 0) return p.vesselRim;
    return p.foodMid;
  });

  // Melting yellow butter pat, halved ruby strawberries, toasted almonds & mint
  vol.box(10, 9, 10, 12, 10, 12, p.glazeTop);
  vol.sculptMound(8.5, 9.5, 9, 1.5, 1.3, 1.5, p.spiceRed, p.spiceRed);
  vol.sculptMound(14, 9.5, 13.5, 1.5, 1.3, 1.5, p.spiceRed, p.glazeTop);
  vol.dabList([
    [13, 9, 9, p.accentCream],
    [9, 9, 14, p.accentCream],
    [12, 9, 14, p.garnishGreen],
    [11, 11, 11, p.garnishGreen],
  ]);
}

export const BANQUET_DISH_SCULPTORS = Object.freeze({
  // Group 1: 10 Regional Street Hot Snacks
  charcoal_cumin_skewers: sculptCharcoalCuminSkewers,
  crispy_onion_meatpie: sculptCrispyOnionMeatpie,
  harbor_fish_potatowedge: sculptHarborFishPotatowedge,
  griddle_oyster_omelet: sculptGriddleOysterOmelet,
  cheesy_baked_mashbowl: sculptCheesyBakedMashbowl,
  candied_hawthorn_sticks: sculptCandiedHawthornSticks,
  sesame_naan_meatpocket: sculptSesameNaanMeatpocket,
  braised_tofu_claypot: sculptBraisedTofuClaypot,
  garlic_butter_prawns: sculptGarlicButterPrawns,
  steaming_bamboo_porkbuns: sculptSteamingBambooPorkbuns,

  // Group 2: 8 March Portable Rations
  waxsealed_smoked_jerky: sculptWaxsealedSmokedJerky,
  honey_oat_trailcake: sculptHoneyOatTrailcake,
  oilherb_fish_preserve: sculptOilherbFishPreserve,
  saltcured_duckleg_pack: sculptSaltcuredDucklegPack,
  lotusleaf_sticky_rolls: sculptLotusleafStickyRolls,
  nut_cranberry_pemmican: sculptNutCranberryPemmican,
  dwarven_rye_hardtack: sculptDwarvenRyeHardtack,
  hunter_spiced_sausage: sculptHunterSpicedSausage,

  // Group 3: 10 Tavern Signature Mains & Festival Banquets
  creamy_clam_chowder: sculptCreamyClamChowder,
  whole_crispy_suckling: sculptWholeCrispySuckling,
  ironpot_tundra_lambstew: sculptIronpotTundraLambstew,
  birch_wildmushroom_hotpot: sculptBirchWildmushroomHotpot,
  claret_braised_oxtail: sculptClaretBraisedOxtail,
  stout_roast_porkknuckle: sculptStoutRoastPorkknuckle,
  saffron_seafood_ricepan: sculptSaffronSeafoodRicepan,
  herbroast_whole_poussin: sculptHerbroastWholePoussin,
  sauerkraut_sausage_skillet: sculptSauerkrautSausageSkillet,
  harvest_eighttreasure_platter: sculptHarvestEighttreasurePlatter,

  // Group 4: 8 Ethnic Desserts, Fruit Wines & Floral Teas
  caramel_custard_ramekin: sculptCaramelCustardRamekin,
  berry_millefeuille_tart: sculptBerryMillefeuilleTart,
  birchsap_clear_carafe: sculptBirchsapClearCarafe,
  osmanthus_iced_plumtea: sculptOsmanthusIcedPlumtea,
  mulled_claret_cinnamon: sculptMulledClaretCinnamon,
  mint_lemon_sparkler: sculptMintLemonSparkler,
  toasted_mallow_cocoa: sculptToastedMallowCocoa,
  almond_honey_waffles: sculptAlmondHoneyWaffles,
});
