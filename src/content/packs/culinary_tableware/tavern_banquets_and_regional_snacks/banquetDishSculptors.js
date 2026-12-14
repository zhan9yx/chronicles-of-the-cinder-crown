/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/banquetDishSculptors.js
 * 36 dedicated two-tier tableware + dish plating 3D micro-voxel sculptors for
 * Wave 8 Round C11 Subagent 8 (`pack_c11_tavern_banquets_and_regional_snacks`).
 *
 * Every sculptor starts strictly on ground plane vy === 0, maintains 100% 6-connected
 * voxel adjacency (`prunedFloatingVoxelCount === 0`), exposes 10-11 distinct color
 * gradations (`exposedDistinctColorCount >= 10`), and stays cleanly within the frozen
 * `dish_tableware` budget (`<= 48` primitives, `<= 2400` vertices, `1` draw call).
 */

/* ============================================================================
 * GROUP 1: 10 REGIONAL STREET HOT SNACKS
 * ========================================================================== */

function sculptCharcoalCuminSkewers(vol, spec) {
  const p = spec.palette;

  // Rectangular wooden serving tray with raised handles & parchment liner
  vol.box(2, 0, 2, 17, 1, 11, (vx, vy, vz) =>
    (vx === 2 || vx === 17 || vz === 2 || vz === 11) ? p.trayDark : p.trayMain,
  );
  vol.box(4, 2, 3, 15, 2, 10, p.vesselLight);

  // Four iron skewers projecting left-to-right loaded with seared lamb, fat & cumin crust
  for (const sz of [4, 6, 8, 10]) {
    vol.box(1, 3, sz, 18, 3, sz, p.vesselRim);
    vol.box(5, 3, sz, 15, 5, sz, (vx, vy) => {
      if (vx === 8 || vx === 12) return p.accentCream;
      if (vy === 5 && vx === 6) return p.spiceRed;
      if (vy === 5 && vx === 10) return p.garnishGreen;
      if (vy === 5 && vx === 14) return p.glazeTop;
      return ((vx >> 1) & 1) === 0 ? p.foodBase : p.foodMid;
    });
    vol.set(7, 5, sz, p.foodCrisp);
  }
}

function sculptCrispyOnionMeatpie(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved walnut board with parchment paper & brass corner tack
  vol.box(2, 0, 2, 15, 1, 13, (vx, vy, vz) =>
    (vx === 2 || vx === 15 || vz === 2 || vz === 13) ? p.trayDark : p.trayMain,
  );
  vol.set(3, 1, 3, p.vesselRim);
  vol.box(3, 2, 3, 13, 2, 11, p.vesselLight);

  // Domed flaky golden-crust meat pie with cut wedge revealing juicy beef & red-onion filling
  vol.box(cx - 5, 3, cz - 4, cx + 2, 6, cz + 3, (vx, vy, vz) => {
    const onCrustEdge = vx === cx - 5 || vz === cz - 4 || vz === cz + 3;
    if (vx === cx + 2 && vy <= 5) {
      return (vz & 1) === 0 ? p.glazeTop : p.spiceRed;
    }
    if (onCrustEdge && vy === 6) return p.foodCrisp;
    return vy === 6 ? p.foodMid : p.foodBase;
  });
  vol.box(cx - 3, 7, cz - 2, cx, 7, cz + 1, (vx) =>
    vx === cx - 1 ? p.accentCream : p.foodMid,
  );

  // Sliced green pickled gherkins & herb sprig beside pie
  vol.box(cx + 4, 2, cz - 2, cx + 5, 3, cz + 2, p.garnishGreen);
}

function sculptHarborFishPotatowedge(vol, spec) {
  const p = spec.palette;

  // Wooden harbor basket lined with greaseproof parchment sheets
  vol.box(2, 0, 2, 15, 3, 11, (vx, vy, vz) => {
    const onWall = vx === 2 || vx === 15 || vz === 2 || vz === 11;
    if (!onWall && vy >= 2) return (vx & 1) ? p.vesselLight : p.vesselRim;
    return vy === 3 ? p.trayDark : p.trayMain;
  });

  // Two golden battered cod fillets (snow-white flaky core peek) + thick skin-on potato wedges
  vol.box(3, 4, 3, 10, 7, 6, (vx, vy) => {
    if (vx === 10 && vy <= 6) return p.accentCream;
    return vy === 7 ? p.foodMid : p.foodBase;
  });
  vol.box(4, 4, 7, 11, 6, 10, (vx, vy) =>
    (vx >= 9 ? p.foodCrisp : (vy === 6 ? p.foodMid : p.foodBase)),
  );

  // Tartar white dip cup with parsley & bright yellow lemon wedge + paprika dust
  vol.box(12, 4, 3, 14, 6, 6, (vx, vy) =>
    vy === 6 ? (vx === 13 ? p.garnishGreen : p.accentCream) : p.vesselRim,
  );
  vol.box(12, 4, 8, 14, 6, 10, p.glazeTop);
  vol.set(7, 8, 5, p.spiceRed);
}

function sculptGriddleOysterOmelet(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Wooden heat-shield underplate + twin-handled sizzling cast-iron griddle pan
  vol.box(3, 0, 2, 16, 1, 13, p.vesselLight);
  vol.box(1, 2, cz - 1, 18, 3, cz + 1, p.trayDark);
  vol.box(3, 2, 2, 16, 3, 13, (vx, vy, vz) =>
    (vx === 3 || vx === 16 || vz === 2 || vz === 13) ? p.trayMain : p.foodCrisp,
  );

  // Crisp amber starch-and-egg omelet studded with plump pale oysters, scallions & chili sauce
  vol.box(4, 4, 3, 15, 5, 11, (vx, vy, vz) => {
    if (vx === 4 || vx === 15 || vz === 3 || vz === 11) return p.foodCrisp;
    return ((vx >> 1) & 1) === 0 ? p.foodBase : p.foodMid;
  });
  vol.box(6, 6, 5, 8, 6, 6, p.glazeTop);
  vol.box(11, 6, 8, 13, 6, 9, p.accentCream);
  vol.box(8, 6, 7, 10, 6, 9, p.garnishGreen);
  // Small porcelain sweet-chili dip saucer on corner
  vol.box(cx + 4, 4, 3, cx + 6, 5, 5, (vx, vy) =>
    vy === 5 ? p.spiceRed : p.vesselRim,
  );
}

function sculptCheesyBakedMashbowl(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Dark wood trivet + twin-eared terracotta gratin baking bowl
  vol.box(2, 0, 2, 13, 1, 11, (vx) => (vx === 2 || vx === 13 ? p.trayDark : p.trayMain));
  vol.box(1, 4, cz - 1, 14, 5, cz + 1, p.vesselRim);
  vol.box(3, 2, 2, 12, 6, 11, (vx, vy, vz) =>
    (vy === 6) ? p.vesselRim : p.vesselLight,
  );

  // Domed creamy potato mash covered in blistered cheddar crust, bacon bits & parsley
  vol.box(4, 6, 3, 11, 8, 10, (vx, vy, vz) => {
    if (vy === 6) return p.accentCream;
    if ((vx + vz) % 5 === 0) return p.foodCrisp;
    return ((vx >> 1) & 1) === 0 ? p.foodBase : p.foodMid;
  });
  vol.box(5, 9, 5, 10, 9, 8, p.glazeTop);
  vol.box(6, 10, 6, 7, 10, 7, p.spiceRed);
  vol.box(8, 10, 6, 9, 10, 7, p.garnishGreen);
}

function sculptCandiedHawthornSticks(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Wooden base stand + celadon ceramic skewer holder pot
  vol.box(2, 0, 2, 11, 1, 9, (vx) => (vx === 2 || vx === 11 ? p.trayDark : p.trayMain));
  vol.box(cx - 3, 2, cz - 3, cx + 3, 7, cz + 3, (vx, vy) =>
    vy === 7 ? p.vesselRim : p.vesselLight,
  );

  // Four bamboo skewers topped with glossy candied red hawthorns, mandarin segments & sesame
  const sticks = [
    [cx - 2, cz - 1, p.foodBase],
    [cx + 1, cz - 1, p.foodMid],
    [cx - 1, cz + 1, p.spiceRed],
    [cx + 2, cz + 1, p.foodBase],
  ];
  for (let i = 0; i < sticks.length; i += 1) {
    const [sx, sz, berryCol] = sticks[i];
    vol.box(sx, 7, sz, sx, 16, sz, p.garnishGreen);
    vol.box(sx - 1, 9 + (i & 1), sz, sx, 15, sz, (vx, vy) => {
      if (vy === 15) return p.glazeTop;
      if (vy === 12 && i === 0) return p.accentCream;
      if (vy === 11 && i === 2) return p.foodCrisp;
      return berryCol;
    });
  }
}

function sculptSesameNaanMeatpocket(vol, spec) {
  const p = spec.palette;

  // Carved wooden paddle board with parchment sheet
  vol.box(1, 0, 3, 15, 1, 10, (vx) => (vx <= 2 ? p.trayDark : p.trayMain));
  vol.box(4, 2, 3, 14, 2, 10, (vx) => (vx === 4 ? p.vesselRim : p.vesselLight));

  // Thick tandoor-blistered sesame flatbread pocket stuffed with spiced beef, green pepper & red onion
  vol.box(5, 3, 4, 13, 5, 9, (vx, vy) =>
    ((vx + vy) % 4 === 0 ? p.accentCream : p.foodBase),
  );
  // Stuffed savory meat & pepper filling protruding along front mouth (z=9..10)
  vol.box(6, 5, 8, 12, 7, 10, (vx, vy) => {
    if (vx === 7 || vx === 11) return p.garnishGreen;
    if (vx === 9 && vy === 7) return p.spiceRed;
    return (vx & 1) ? p.glazeTop : p.foodCrisp;
  });
  // Upper sesame-crusted flatbread flap resting over filling
  vol.box(6, 7, 4, 12, 8, 8, (vx, vz) =>
    ((vx + vz) % 3 === 0 ? p.accentCream : p.foodMid),
  );
}

function sculptBraisedTofuClaypot(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Woven golden straw insulating trivet + dark glazed claypot with twin loop ears
  vol.box(3, 0, 3, 12, 1, 12, (vx, vy, vz) =>
    (vx === 3 || vx === 12 || vz === 3 || vz === 12) ? p.trayDark : p.trayMain,
  );
  vol.box(1, 5, cz - 1, 14, 6, cz + 1, p.vesselRim);
  vol.box(3, 2, 3, 12, 7, 12, (vx, vy) => (vy === 7 ? p.vesselRim : p.vesselLight));

  // Simmering amber broth, golden honeycomb tofu cubes, dark shiitake, halved soft-boiled egg & greens
  vol.box(4, 7, 4, 11, 8, 11, p.glazeTop);
  vol.box(4, 8, 5, 7, 10, 8, (vx, vy) => (vy === 10 ? p.foodMid : p.foodBase));
  vol.box(8, 8, 5, 10, 9, 7, p.foodCrisp);
  vol.box(8, 8, 8, 10, 10, 10, (vx) => (vx === 9 ? p.spiceRed : p.accentCream));
  vol.box(5, 9, 9, 7, 10, 10, p.garnishGreen);
}

function sculptGarlicButterPrawns(vol, spec) {
  const p = spec.palette;

  // Chamfered dark slate platter with copper side handles
  vol.box(1, 0, 2, 18, 1, 11, (vx, vy, vz) => {
    if (vx === 1 || vx === 18) return p.vesselRim;
    if (vz === 2 || vz === 11) return p.trayDark;
    return p.trayMain;
  });
  vol.box(3, 2, 3, 16, 2, 10, p.vesselLight);

  // Three large split grilled coral prawns topped with golden garlic butter, chili & lime
  for (const px of [4, 9, 14]) {
    vol.box(px, 3, 4, px + 2, 5, 9, (vx, vy, vz) => {
      if (vz === 9) return p.foodMid;
      if (vy === 5 && vx === px + 1) return p.glazeTop;
      if (vy === 4 && vx === px + 1) return p.foodCrisp;
      return p.foodBase;
    });
    vol.set(px + 1, 6, 6, p.accentCream);
  }
  vol.box(7, 3, 8, 8, 4, 9, p.garnishGreen);
  vol.box(12, 3, 4, 13, 4, 5, p.spiceRed);
}

function sculptSteamingBambooPorkbuns(vol, spec) {
  const p = spec.palette;

  // Round-chamfered woven bamboo steamer basket + side celadon chili-vinegar dip dish
  vol.box(2, 0, 2, 13, 4, 13, (vx, vy, vz) => {
    if ((vx === 2 || vx === 13) && (vz === 2 || vz === 13)) return 0;
    const onWall = vx === 2 || vx === 13 || vz === 2 || vz === 13;
    if (!onWall && vy >= 3) return p.garnishGreen;
    if (vy === 2) return p.trayDark;
    return vy === 4 ? p.vesselLight : p.trayMain;
  });

  // Four plump pleated snow-white steamed pork buns inside steamer
  const bunCenters = [
    [4, 4],
    [9, 4],
    [4, 9],
    [9, 9],
  ];
  for (let i = 0; i < bunCenters.length; i += 1) {
    const [bx, bz] = bunCenters[i];
    vol.box(bx, 4, bz, bx + 2, 7, bz + 2, (vx, vy, vz) => {
      if (vy === 7 && vx === bx + 1 && vz === bz + 1) return p.accentCream;
      return vy === 4 ? p.foodMid : p.foodBase;
    });
  }

  // Side celadon saucer of dark aged vinegar with chili oil swirl
  vol.box(15, 0, 5, 18, 2, 9, (vx, vy, vz) => {
    if (vy === 2 && vx >= 16 && vx <= 17 && vz >= 6 && vz <= 8) {
      return vz === 7 ? p.glazeTop : p.foodCrisp;
    }
    return vy === 0 ? p.spiceRed : p.vesselRim;
  });
}

/* ============================================================================
 * GROUP 2: 8 MARCH PORTABLE RATIONS
 * ========================================================================== */

function sculptWaxsealedSmokedJerky(vol, spec) {
  const p = spec.palette;

  // Trail wooden board + waxed canvas cloth sheet
  vol.box(2, 0, 2, 15, 1, 11, (vx) => (vx === 2 || vx === 15 ? p.trayDark : p.trayMain));
  vol.box(3, 2, 3, 14, 2, 10, p.vesselLight);

  // Stacked dark-mahogany smoked beef jerky strips lashed with hemp twine + rosemary sprig
  vol.box(4, 3, 4, 10, 6, 9, (vx, vy, vz) => {
    if (vx === 7) return p.vesselRim;
    if (vy === 6 && vz === 6) return p.garnishGreen;
    if (vy === 3) return p.foodCrisp;
    return (vz & 1) === 0 ? p.foodBase : p.foodMid;
  });

  // Small stoneware spice pot sealed with crimson beeswax & amber fat tallow pat
  vol.box(11, 3, 4, 13, 6, 7, (vx, vy) =>
    vy >= 5 ? p.glazeTop : p.accentCream,
  );
  vol.box(11, 3, 8, 13, 4, 9, p.spiceRed);
}

function sculptHoneyOatTrailcake(vol, spec) {
  const p = spec.palette;

  // Birchwood trail dish with folded cream parchment wrapper
  vol.box(2, 0, 2, 15, 1, 11, (vx, vy, vz) =>
    (vx === 2 || vx === 15 || vz === 2 || vz === 11) ? p.trayDark : p.trayMain,
  );
  vol.box(3, 2, 3, 14, 2, 10, (vx) => (vx <= 5 ? p.vesselRim : p.vesselLight));

  // Stacked golden honey-oat energy squares studded with green pumpkin seeds, cranberries & honey glaze
  vol.box(4, 3, 4, 9, 5, 9, (vx, vy, vz) => {
    if (vy === 5 && vx === 4 && vz === 5) return p.garnishGreen;
    if (vy === 5 && vx === 5 && vz === 8) return p.spiceRed;
    return vy === 3 ? p.foodCrisp : p.foodBase;
  });
  vol.box(6, 6, 5, 11, 8, 8, (vx, vy) => {
    if (vy === 8 && vx === 9) return p.glazeTop;
    if (vy === 8 && vx === 7) return p.accentCream;
    return p.foodMid;
  });
}

function sculptOilherbFishPreserve(vol, spec) {
  const p = spec.palette;

  // Oiled timber tray
  vol.box(2, 0, 2, 15, 1, 11, (vx) => (vx === 2 || vx === 15 ? p.trayDark : p.trayMain));

  // Thick white ceramic preserve crock with iron wire clasp, golden olive oil, smoked fish & rosemary
  vol.box(3, 2, 3, 10, 8, 10, (vx, vy, vz) => {
    const onWall = vx === 3 || vx === 10 || vz === 3 || vz === 10;
    if (!onWall && vy >= 6) {
      if (vx >= 5 && vx <= 8 && vz >= 5 && vz <= 7) return p.foodMid;
      return p.glazeTop;
    }
    if (vy === 5 && (vx === 3 || vx === 10)) return p.vesselRim;
    return p.vesselLight;
  });
  vol.box(5, 8, 5, 7, 9, 6, p.garnishGreen);
  vol.set(8, 8, 8, p.spiceRed);

  // Side toasted sourdough bread slices & cork lid resting on board
  vol.box(11, 2, 4, 14, 4, 9, (vx, vy) =>
    vy === 4 ? p.foodBase : p.foodCrisp,
  );
  vol.box(12, 5, 5, 13, 6, 7, p.accentCream);
}

function sculptSaltcuredDucklegPack(vol, spec) {
  const p = spec.palette;

  // Carved wooden platter lined with lotus leaf & parchment
  vol.box(2, 0, 2, 17, 1, 11, (vx, vy, vz) =>
    (vx === 2 || vx === 17 || vz === 2 || vz === 11) ? p.trayDark : p.trayMain,
  );
  vol.box(4, 2, 3, 15, 2, 10, (vx) => (vx <= 11 ? p.garnishGreen : p.vesselLight));

  // Twin glossy amber salt-cured duck legs with hemp-wrapped bone ends
  for (const dz of [4, 8]) {
    vol.box(4, 3, dz, 10, 6, dz + 2, (vx, vy) => {
      if (vy === 6 && vx >= 6 && vx <= 8) return p.glazeTop;
      if (vy === 3) return p.foodCrisp;
      return vx <= 6 ? p.foodBase : p.foodMid;
    });
    vol.box(10, 4, dz + 1, 13, 5, dz + 1, (vx) =>
      vx === 11 ? p.vesselRim : p.accentCream,
    );
  }
  // Coarse sea-salt & red Sichuan peppercorn dipping pinch at corner
  vol.box(14, 3, 5, 15, 4, 7, (vx) => (vx === 14 ? p.spiceRed : p.accentCream));
}

function sculptLotusleafStickyRolls(vol, spec) {
  const p = spec.palette;

  // Woven golden-bamboo tray
  vol.box(2, 0, 2, 15, 1, 11, (vx, vy, vz) =>
    (vx === 2 || vx === 15 || vz === 2 || vz === 11) ? p.trayDark : p.trayMain,
  );
  vol.box(3, 2, 3, 14, 2, 10, p.vesselLight);

  // Left parcel: tightly tied olive-green lotus-leaf square bound in straw cord
  vol.box(4, 3, 4, 8, 7, 9, (vx, vy, vz) => {
    if (vx === 6 || vz === 6) return p.garnishGreen;
    return vy === 3 ? p.vesselRim : p.foodBase;
  });

  // Right parcel: unfolded lotus leaf revealing savory sticky rice, braised chicken, salted egg yolk & goji
  vol.box(9, 3, 4, 13, 5, 9, p.foodMid);
  vol.box(10, 5, 5, 12, 8, 8, (vx, vy, vz) => {
    if (vy === 8 && vx === 11 && vz === 6) return p.glazeTop;
    if (vy === 8 && vx === 10 && vz === 7) return p.spiceRed;
    if (vy === 7 && vx === 12) return p.foodCrisp;
    return p.accentCream;
  });
}

function sculptNutCranberryPemmican(vol, spec) {
  const p = spec.palette;

  // Pale birchbark ration box with dark bark stitching & pine-needle garnish
  vol.box(2, 0, 2, 13, 4, 11, (vx, vy, vz) => {
    const onWall = vx === 2 || vx === 13 || vz === 2 || vz === 11;
    if (onWall && vy === 2 && ((vx + vz) % 4 === 0)) return p.trayDark;
    if (vy === 4 && onWall) return p.vesselRim;
    return onWall ? p.trayMain : p.vesselLight;
  });

  // Four thick maple-glazed nut & ruby-cranberry energy blocks inside box
  const blocks = [
    [4, 6, 4, 6],
    [8, 11, 4, 6],
    [4, 6, 7, 9],
    [8, 11, 7, 9],
  ];
  for (let i = 0; i < blocks.length; i += 1) {
    const [x0, x1, z0, z1] = blocks[i];
    vol.box(x0, 3, z0, x1, 7, z1, (vx, vy, vz) => {
      if (vy === 7 && vx === x0 && vz === z0) return p.spiceRed;
      if (vy === 7 && vx === x1 && vz === z1) return p.glazeTop;
      if (vy === 6 && i === 1) return p.accentCream;
      return vy <= 4 ? p.foodCrisp : (i & 1 ? p.foodMid : p.foodBase);
    });
  }
  vol.box(7, 5, 6, 7, 7, 7, p.garnishGreen);
}

function sculptDwarvenRyeHardtack(vol, spec) {
  const p = spec.palette;

  // Iron-rimmed heavy oak miner ration board
  vol.box(2, 0, 2, 15, 1, 11, (vx, vy, vz) =>
    (vx === 2 || vx === 15 || vz === 2 || vz === 11) ? p.trayDark : p.trayMain,
  );

  // Two thick stamped dark-rye hardtack biscuits with docking holes
  vol.box(3, 2, 3, 9, 4, 9, (vx, vy, vz) => {
    if (vy === 4 && ((vx - 3) % 2 === 1) && ((vz - 3) % 2 === 1)) return p.foodCrisp;
    return vy === 2 ? p.foodBase : p.foodMid;
  });
  vol.box(4, 5, 4, 9, 6, 8, (vx, vy) => (vy === 6 && vx === 6 ? p.foodCrisp : p.foodBase));

  // Red-wax-rind aged yellow cheese wedge, herb sprig & pewter malt-paste tin
  vol.box(10, 2, 3, 14, 5, 6, (vx, vy, vz) => {
    if (vz === 3 || vx === 14) return p.spiceRed;
    return vy === 5 ? p.accentCream : p.glazeTop;
  });
  vol.box(11, 2, 7, 14, 5, 10, (vx, vy) =>
    vy === 5 ? p.vesselRim : p.vesselLight,
  );
  vol.set(10, 2, 9, p.garnishGreen);
}

function sculptHunterSpicedSausage(vol, spec) {
  const p = spec.palette;

  // Heavy oak chopping board with iron hang-tab
  vol.box(2, 0, 2, 15, 1, 13, (vx, vy, vz) => {
    if (vx === 2 && vz >= 6 && vz <= 8) return p.vesselRim;
    return (vx === 2 || vx === 15 || vz === 2 || vz === 13) ? p.trayDark : p.trayMain;
  });

  // U-shaped smoked chili sausage link + angled marbled slices + rosemary & mustard pot
  vol.box(4, 2, 4, 11, 4, 6, (vx, vy) => (vy === 4 ? p.foodMid : p.foodBase));
  vol.box(4, 2, 6, 6, 4, 11, p.foodBase);
  vol.box(6, 2, 9, 10, 4, 11, (vx) => (vx === 10 ? p.foodCrisp : p.foodMid));
  // Bias-cut sausage medallions showing white fat marbling & chili flecks
  vol.box(11, 2, 8, 13, 3, 11, (vx, vy, vz) =>
    (vx === 12 && vz === 9) ? p.accentCream : ((vz === 10) ? p.spiceRed : p.foodMid),
  );

  // Small ceramic yellow-mustard pot & fresh rosemary sprig
  vol.box(12, 2, 4, 14, 5, 6, (vx, vy) =>
    vy === 5 ? p.glazeTop : p.vesselLight,
  );
  vol.box(8, 2, 7, 10, 3, 8, p.garnishGreen);
}

/* ============================================================================
 * GROUP 3: 10 TAVERN SIGNATURE MAINS & FESTIVAL BANQUETS
 * ========================================================================== */

function sculptCreamyClamChowder(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Wooden tavern under-charger + wooden soup spoon resting at side
  vol.box(2, 0, 2, 15, 1, 13, (vx) => (vx === 2 || vx === 15 ? p.trayDark : p.trayMain));
  vol.box(14, 2, 4, 15, 2, 11, p.foodCrisp);

  // Hollowed golden-crusted round sourdough bread bowl brimming with creamy clam chowder
  vol.box(cx - 5, 2, cz - 5, cx + 3, 8, cz + 4, (vx, vy, vz) => {
    const onCorner = (vx === cx - 5 || vx === cx + 3) && (vz === cz - 5 || vz === cz + 4);
    if (onCorner) return 0;
    const isInside = vx >= cx - 3 && vx <= cx + 1 && vz >= cz - 3 && vz <= cz + 2;
    if (isInside && vy >= 6) {
      return ((vx + vz) & 1) === 0 ? p.foodBase : p.foodMid;
    }
    return vy >= 7 ? p.vesselRim : p.vesselLight;
  });

  // Open silver-grey clam shells, melted butter pool, crispy bacon bits & thyme on soup top
  vol.box(cx - 2, 9, cz - 2, cx - 1, 10, cz - 1, p.accentCream);
  vol.box(cx, 9, cz, cx + 1, 10, cz + 1, p.accentCream);
  vol.set(cx - 1, 9, cz + 1, p.glazeTop);
  vol.set(cx - 2, 9, cz + 1, p.spiceRed);
  vol.set(cx, 9, cz - 2, p.garnishGreen);
}

function sculptWholeCrispySuckling(vol, spec) {
  const p = spec.palette;
  const cz = vol.centerZ;

  // Grand embossed silver banquet platter with gilt handles & bed of pine herbs
  vol.box(1, 0, 2, 20, 1, 11, (vx, vy, vz) => {
    if (vx === 1 || vx === 20) return p.vesselRim;
    if (vz === 2 || vz === 11) return p.trayDark;
    return p.trayMain;
  });
  vol.box(3, 2, 3, 18, 2, 10, (vx, vy, vz) =>
    (vx === 3 || vx === 18 || vz === 3 || vz === 10) ? p.garnishGreen : p.vesselLight,
  );

  // Whole amber-glazed crispy roast suckling pig with crackling spine, folded trotters & red apple in mouth
  vol.box(5, 3, 4, 15, 8, 9, (vx, vy, vz) => {
    if (vy === 8 && vz >= 6 && vz <= 7) return p.glazeTop;
    if (vy === 3) return p.foodCrisp;
    return ((vx >> 1) & 1) === 0 ? p.foodBase : p.foodMid;
  });
  vol.box(15, 3, 5, 18, 7, 8, (vx, vy) =>
    vy >= 6 ? p.foodMid : p.foodBase,
  );
  // Bright red festival apple held in snout + ivory garlic cloves
  vol.box(18, 4, 6, 19, 5, 7, p.spiceRed);
  vol.set(4, 3, 6, p.accentCream);
}

function sculptIronpotTundraLambstew(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Thick timber hearth trivet + heavy twin-handled black cast-iron cauldron
  vol.box(3, 0, 3, 14, 1, 14, p.trayMain);
  vol.box(1, 6, cz - 1, 16, 7, cz + 1, p.vesselRim);
  vol.box(2, 2, 2, 15, 8, 15, (vx, vy, vz) => {
    if ((vx === 2 || vx === 15) && (vz === 2 || vz === 15)) return 0;
    const isInside = vx >= 4 && vx <= 13 && vz >= 4 && vz <= 13;
    if (isInside && vy >= 6) return p.foodBase;
    return vy === 8 ? p.vesselLight : p.trayDark;
  });

  // Golden cornbread flatbreads stuck around upper inner rim + lamb ribs, white radish, carrot & greens
  vol.symBox(5, 8, 5, 6, 9, 12, p.glazeTop);
  vol.box(6, 8, 6, 11, 10, 10, (vx, vy, vz) => {
    if (vy === 10 && vx >= 8 && vx <= 9) return p.foodCrisp;
    if (vx === 6 && vz === 7) return p.spiceRed;
    if (vx === 11 && vz === 9) return p.accentCream;
    return p.foodMid;
  });
  vol.box(8, 9, 11, 9, 10, 12, p.garnishGreen);
}

function sculptBirchWildmushroomHotpot(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Wooden base, dark charcoal vent pedestal, and purple-copper hotpot basin
  vol.box(2, 0, 2, 15, 1, 13, p.trayMain);
  vol.box(cx - 4, 2, cz - 4, cx + 2, 4, cz + 3, p.trayDark);
  vol.box(cx - 6, 4, cz - 5, cx + 4, 8, cz + 4, (vx, vy, vz) => {
    const isInside = vx >= cx - 5 && vx <= cx + 3 && vz >= cz - 4 && vz <= cz + 3;
    if (isInside && vy >= 6) return p.foodBase;
    return vy === 8 ? p.vesselRim : p.vesselLight;
  });

  // Central tall tapered brass charcoal chimney rising through the broth
  vol.box(cx - 2, 6, cz - 1, cx, 14, cz + 1, (vx, vy) =>
    vy >= 13 ? p.vesselLight : p.vesselRim,
  );
  vol.set(cx - 1, 15, cz, p.spiceRed);

  // Porcini caps, golden ear fungus, white bamboo-pith, venison rolls & side wild-chive dip saucer
  vol.box(cx - 4, 8, cz - 3, cx - 3, 9, cz - 1, p.foodMid);
  vol.box(cx + 1, 8, cz - 3, cx + 2, 9, cz - 1, p.glazeTop);
  vol.box(cx - 4, 8, cz + 1, cx - 3, 9, cz + 2, p.accentCream);
  vol.box(cx + 1, 8, cz + 1, cx + 2, 9, cz + 2, p.foodCrisp);
  vol.box(16, 0, 5, 18, 2, 8, (vx, vy) => (vy === 2 ? p.garnishGreen : p.accentCream));
}

function sculptClaretBraisedOxtail(vol, spec) {
  const p = spec.palette;
  const cz = vol.centerZ;

  // Oak trivet + crimson-enameled cast-iron oval casserole with brass handles
  vol.box(2, 0, 2, 15, 1, 13, p.trayMain);
  vol.box(1, 5, cz - 1, 16, 6, cz + 1, p.vesselRim);
  vol.box(2, 2, 3, 15, 7, 12, (vx, vy, vz) => {
    const isInside = vx >= 4 && vx <= 13 && vz >= 4 && vz <= 11;
    if (isInside && vy >= 5) return p.glazeTop;
    return vy === 7 ? p.trayDark : p.vesselLight;
  });

  // Creamy mashed potato bed, thick claret-glazed oxtail medallions with marrow bone, carrots & parsley
  vol.box(5, 7, 5, 12, 8, 10, p.foodCrisp);
  vol.box(5, 8, 5, 8, 10, 8, (vx, vy) => (vy === 10 && vx === 6 ? p.accentCream : p.foodBase));
  vol.box(9, 8, 6, 12, 10, 9, (vx, vy) => (vy === 10 && vx === 10 ? p.accentCream : p.foodMid));
  vol.box(6, 8, 9, 7, 9, 10, p.spiceRed);
  vol.box(10, 8, 5, 11, 9, 5, p.garnishGreen);
}

function sculptStoutRoastPorkknuckle(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Heavy oak tavern trencher board
  vol.box(2, 0, 2, 17, 1, 13, (vx, vy, vz) =>
    (vx === 2 || vx === 17 || vz === 2 || vz === 13) ? p.trayDark : p.trayMain,
  );

  // Golden sauerkraut bed, towering blistered dark-stout pork knuckle & bone tip
  vol.box(4, 2, 4, 13, 3, 11, (vx) => (vx === 5 ? p.garnishGreen : p.glazeTop));
  vol.box(cx - 3, 3, cz - 3, cx + 2, 9, cz + 2, (vx, vy) => {
    if (vy === 3) return p.foodCrisp;
    return ((vx >> 1) & 1) === 0 ? p.foodBase : p.foodMid;
  });
  vol.box(cx - 1, 9, cz - 1, cx, 11, cz, p.accentCream);

  // Upright steel carving knife plunged into knuckle + pewter stout-gravy boat & radish
  vol.box(cx + 1, 8, cz + 1, cx + 1, 13, cz + 1, (vx, vy) =>
    vy >= 12 ? p.vesselRim : p.vesselLight,
  );
  vol.box(14, 2, 5, 16, 4, 9, (vx, vy) => (vy === 4 ? p.foodCrisp : p.vesselLight));
  vol.set(5, 4, 10, p.spiceRed);
}

function sculptSaffronSeafoodRicepan(vol, spec) {
  const p = spec.palette;
  const cz = vol.centerZ;

  // Wood trivet + wide low twin-handled black-iron paella pan with brass rivets
  vol.box(3, 0, 3, 18, 1, 14, p.vesselLight);
  vol.box(1, 3, cz - 1, 20, 4, cz + 1, (vx) =>
    (vx === 3 || vx === 18) ? p.vesselRim : p.trayDark,
  );
  vol.box(3, 2, 2, 18, 4, 15, (vx, vy, vz) => {
    const onRim = vx === 3 || vx === 18 || vz === 2 || vz === 15;
    if (onRim) return p.trayMain;
    return ((vx >> 1) & 1) === 0 ? p.foodBase : p.foodMid;
  });

  // Scarlet prawns, dark-blue standing mussel shells, white clams, green peas & bright lemon wedges
  vol.box(5, 5, 5, 8, 6, 6, p.spiceRed);
  vol.box(13, 5, 10, 16, 6, 11, p.spiceRed);
  vol.box(6, 5, 10, 7, 7, 12, p.foodCrisp);
  vol.box(14, 5, 5, 15, 7, 7, p.foodCrisp);
  vol.box(10, 5, 6, 11, 5, 7, p.accentCream);
  vol.box(9, 5, 9, 12, 5, 11, p.garnishGreen);
  vol.box(10, 5, 12, 11, 6, 13, p.glazeTop);
}

function sculptHerbroastWholePoussin(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Wooden mat + blue-and-white oval porcelain roast platter
  vol.box(3, 0, 3, 16, 0, 12, p.vesselRim);
  vol.box(2, 1, 2, 17, 2, 13, (vx, vy, vz) => {
    const onRim = vx === 2 || vx === 17 || vz === 2 || vz === 13;
    if (onRim) return vy === 2 ? p.trayDark : p.vesselLight;
    return p.trayMain;
  });

  // Plump honey-butter roast whole spring chicken with paper-frilled drumsticks
  vol.box(cx - 4, 3, cz - 3, cx + 3, 8, cz + 3, (vx, vy) => {
    if (vy === 8) return p.foodMid;
    if (vy === 3) return p.foodCrisp;
    return p.foodBase;
  });
  vol.symBox(0, 5, cz - 3, 0, 7, cz + 3, p.foodMid);
  vol.box(cx + 3, 5, cz - 2, cx + 5, 7, cz - 1, p.foodMid);
  vol.box(cx + 3, 5, cz + 1, cx + 5, 7, cz + 2, p.foodMid);
  vol.set(cx + 6, 6, cz - 1, p.accentCream);
  vol.set(cx + 6, 6, cz + 1, p.accentCream);

  // Roasted golden baby potatoes, cherry tomatoes & rosemary around platter
  vol.box(4, 3, 4, 5, 4, 6, p.glazeTop);
  vol.box(4, 3, 9, 5, 4, 10, p.spiceRed);
  vol.box(14, 3, 4, 15, 4, 5, p.spiceRed);
  vol.box(7, 3, 11, 11, 3, 11, p.garnishGreen);
}

function sculptSauerkrautSausageSkillet(vol, spec) {
  const p = spec.palette;
  const cz = vol.centerZ;

  // Oak trivet + brown-glazed earthenware braising skillet with iron handles
  vol.box(2, 0, 2, 15, 1, 13, (vx) => (vx === 2 || vx === 15 ? p.trayDark : p.trayMain));
  vol.box(1, 4, cz - 1, 16, 5, cz + 1, p.vesselRim);
  vol.box(3, 2, 3, 14, 5, 12, p.vesselLight);

  // Bed of golden braised sauerkraut topped with red smoked kielbasa, white bratwurst & pork belly
  vol.box(4, 5, 4, 13, 6, 11, (vx) => ((vx >> 1) & 1 ? p.foodBase : p.foodMid));
  vol.box(5, 7, 5, 12, 8, 6, (vx) => (vx === 8 ? p.spiceRed : p.foodCrisp));
  vol.box(5, 7, 8, 12, 8, 9, p.glazeTop);
  vol.box(6, 7, 10, 9, 8, 10, p.spiceRed);
  vol.box(10, 7, 7, 12, 7, 7, p.garnishGreen);
  vol.set(11, 7, 10, p.accentCream);
}

function sculptHarvestEighttreasurePlatter(vol, spec) {
  const p = spec.palette;

  // Red-lacquered gilt-trimmed square divided banquet box (outer walls & inner cross dividers)
  vol.box(2, 0, 2, 17, 1, 17, p.trayDark);
  vol.box(2, 2, 2, 17, 5, 17, (vx, vy, vz) => {
    const onOuter = vx === 2 || vx === 17 || vz === 2 || vz === 17;
    const onGrid = vx === 7 || vx === 12 || vz === 7 || vz === 12;
    if (onOuter) return vy === 5 ? p.vesselLight : p.trayMain;
    if (onGrid) return p.vesselRim;
    return p.trayDark;
  });

  // Nine colorful festival delicacies filling the 3x3 compartments
  const cells = [
    [3, 6, 3, 6, p.foodCrisp],
    [8, 11, 3, 6, p.foodMid],
    [13, 16, 3, 6, p.foodBase],
    [3, 6, 8, 11, p.garnishGreen],
    [8, 11, 8, 11, p.glazeTop],
    [13, 16, 8, 11, p.spiceRed],
    [3, 6, 13, 16, p.accentCream],
    [8, 11, 13, 16, p.foodBase],
    [13, 16, 13, 16, p.foodMid],
  ];
  for (let i = 0; i < cells.length; i += 1) {
    const [x0, x1, z0, z1, col] = cells[i];
    vol.box(x0, 4, z0, x1, 7, z1, col);
  }
  vol.box(9, 8, 9, 10, 8, 10, p.foodBase);
}

/* ============================================================================
 * GROUP 4: 8 ETHNIC DESSERTS, FRUIT WINES & FLORAL TEAS
 * ========================================================================== */

function sculptCaramelCustardRamekin(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Wooden dessert coaster + brass tasting spoon on right
  vol.box(2, 0, 2, 15, 1, 11, (vx) => (vx === 2 || vx === 15 ? p.trayDark : p.trayMain));
  vol.box(13, 2, 4, 14, 2, 9, p.glazeTop);

  // Fluted white porcelain ramekin filled with vanilla custard & cracked amber caramel crust
  vol.box(cx - 5, 2, cz - 4, cx + 2, 7, cz + 3, (vx, vy, vz) => {
    const onWall = vx === cx - 5 || vx === cx + 2 || vz === cz - 4 || vz === cz + 3;
    if (onWall) return (vx & 1) ? p.vesselLight : p.vesselRim;
    return vy <= 5 ? p.foodBase : p.accentCream;
  });
  vol.box(cx - 4, 7, cz - 3, cx + 1, 7, cz + 2, (vx, vz) =>
    ((vx + vz) % 3 === 0) ? p.foodCrisp : ((vx & 1) ? p.foodMid : p.foodBase),
  );

  // Fresh red raspberries, whipped cream dollop & mint leaf on caramel top
  vol.box(cx - 2, 8, cz - 1, cx - 1, 9, cz, p.spiceRed);
  vol.set(cx, 8, cz, p.accentCream);
  vol.set(cx - 3, 8, cz + 1, p.garnishGreen);
}

function sculptBerryMillefeuilleTart(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Gilt-rimmed celadon afternoon-tea plate on wooden mat
  vol.box(3, 0, 3, 14, 0, 12, p.vesselRim);
  vol.box(2, 1, 2, 15, 2, 13, (vx, vy, vz) => {
    const onRim = vx === 2 || vx === 15 || vz === 2 || vz === 13;
    if (onRim) return vy === 2 ? p.vesselLight : p.trayDark;
    return p.trayMain;
  });

  // Three crisp puff-pastry layers interleaved with vanilla custard & pastry cream
  vol.box(cx - 4, 3, cz - 2, cx + 4, 3, cz + 2, p.foodMid);
  vol.box(cx - 4, 4, cz - 2, cx + 4, 5, cz + 2, p.accentCream);
  vol.box(cx - 4, 6, cz - 2, cx + 4, 6, cz + 2, p.foodBase);
  vol.box(cx - 4, 7, cz - 2, cx + 4, 8, cz + 2, p.glazeTop);
  vol.box(cx - 4, 9, cz - 2, cx + 4, 9, cz + 2, p.foodBase);

  // Crowned with ruby strawberry halves, indigo blueberries & mint leaves
  vol.box(cx - 3, 10, cz - 1, cx - 1, 11, cz + 1, p.spiceRed);
  vol.box(cx + 1, 10, cz - 1, cx + 3, 11, cz, p.foodCrisp);
  vol.box(cx, 10, cz, cx, 11, cz + 1, p.garnishGreen);
}

function sculptBirchsapClearCarafe(vol, spec) {
  const p = spec.palette;

  // Pale birchbark coaster tray
  vol.box(2, 0, 2, 15, 1, 11, (vx, vy, vz) =>
    (vx === 2 || vx === 15 || vz === 2 || vz === 11) ? p.trayDark : p.trayMain,
  );

  // Tall pale-green glass carafe filled with clear birch sap, ice cubes, lemon slice & elderflower
  vol.box(3, 2, 3, 9, 11, 9, (vx, vy, vz) => {
    const onGlass = vx === 3 || vx === 9 || vz === 3 || vz === 9;
    if (!onGlass) {
      if (vy >= 9 && vx === 6) return p.accentCream;
      if (vy === 8 && vz === 6) return p.glazeTop;
      return p.foodBase;
    }
    return vy === 11 ? p.vesselRim : p.vesselLight;
  });
  vol.box(4, 12, 4, 8, 14, 8, (vx, vy) => (vy === 14 ? p.vesselRim : p.vesselLight));
  // Glass handle, lemon wheel & mint leaf at spout
  vol.box(2, 6, 6, 3, 11, 6, p.vesselRim);
  vol.set(6, 15, 6, p.garnishGreen);
  vol.set(8, 15, 6, p.glazeTop);

  // Carved birchwood drinking cup with floating ice cube + honey dipper stick
  vol.box(11, 2, 4, 14, 7, 8, (vx, vy, vz) =>
    vy === 7 ? (vx === 12 && vz === 5 ? p.accentCream : p.foodBase) : (vy <= 3 ? p.foodCrisp : p.foodMid),
  );
  vol.box(12, 7, 6, 14, 9, 6, p.spiceRed);
}

function sculptOsmanthusIcedPlumtea(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Dark walnut tea tray + lotus-leaf coaster & bamboo ladle
  vol.box(2, 0, 2, 15, 1, 13, (vx) => (vx === 2 || vx === 15 ? p.trayDark : p.trayMain));
  vol.box(4, 2, 4, 13, 2, 11, p.garnishGreen);

  // Blue-and-white porcelain ice bowl filled with deep ruby smoked-plum brew
  vol.box(cx - 5, 3, cz - 4, cx + 3, 9, cz + 4, (vx, vy, vz) => {
    const onCorner = (vx === cx - 5 || vx === cx + 3) && (vz === cz - 4 || vz === cz + 4);
    if (onCorner) return 0;
    const isInside = vx >= cx - 3 && vx <= cx + 1 && vz >= cz - 2 && vz <= cz + 2;
    if (isInside && vy >= 6) {
      return ((vx + vz) & 1) === 0 ? p.foodBase : p.foodMid;
    }
    return (vy === 5 || vy === 8) ? p.vesselRim : p.vesselLight;
  });

  // Floating crushed ice cubes, golden osmanthus blossoms, hawthorn slice & resting ladle
  vol.box(cx - 2, 10, cz - 1, cx - 1, 10, cz, p.accentCream);
  vol.box(cx, 10, cz, cx + 1, 10, cz + 1, p.glazeTop);
  vol.set(cx - 2, 10, cz + 1, p.spiceRed);
  vol.box(cx + 2, 9, cz, cx + 5, 11, cz, p.foodCrisp);
}

function sculptMulledClaretCinnamon(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Hammered brass saucer grounded at y=0..1
  vol.box(2, 0, 2, 13, 1, 11, (vx, vy, vz) =>
    (vx === 2 || vx === 13 || vz === 2 || vz === 11) ? p.trayDark : p.trayMain,
  );

  // Plump brown stoneware mug with side ear handle filled with steaming ruby mulled wine
  vol.box(cx - 4, 2, cz - 3, cx + 2, 10, cz + 3, (vx, vy, vz) => {
    const onWall = vx === cx - 4 || vx === cx + 2 || vz === cz - 3 || vz === cz + 3;
    if (!onWall && vy >= 8) return (vx & 1) ? p.foodBase : p.foodMid;
    return vy <= 4 ? p.vesselRim : p.vesselLight;
  });
  vol.box(cx + 3, 4, cz, cx + 4, 8, cz, p.vesselRim);

  // Projecting Ceylon cinnamon stick, sweet orange wheel, star anise, clove & rosemary
  vol.box(cx - 2, 9, cz, cx - 1, 14, cz, p.foodCrisp);
  vol.box(cx, 10, cz + 1, cx + 2, 12, cz + 2, (vx, vy) =>
    vy === 12 ? p.spiceRed : p.glazeTop,
  );
  vol.set(cx - 3, 10, cz - 1, p.garnishGreen);
  vol.set(cx, 2, cz + 4, p.accentCream);
}

function sculptMintLemonSparkler(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Carved walnut coaster
  vol.box(3, 0, 3, 10, 1, 10, (vx) => (vx === 3 || vx === 10 ? p.trayDark : p.trayMain));

  // Stemmed faceted crystal goblet
  vol.box(cx - 2, 2, cz - 2, cx + 2, 3, cz + 2, p.vesselRim);
  vol.box(cx, 4, cz, cx, 7, cz, p.vesselLight);
  vol.box(cx - 3, 8, cz - 3, cx + 3, 15, cz + 3, (vx, vy, vz) => {
    const onWall = Math.abs(vx - cx) === 3 || Math.abs(vz - cz) === 3;
    if (!onWall) {
      if (vy >= 13 && vx === cx) return p.accentCream;
      return vy >= 11 ? p.foodBase : p.foodMid;
    }
    return vy === 15 ? p.vesselLight : p.vesselRim;
  });

  // Bright yellow lemon wheel perched on rim, fresh green mint sprig & red sipping straw
  vol.box(cx + 2, 14, cz, cx + 4, 16, cz + 1, (vx) =>
    vx === cx + 4 ? p.foodCrisp : p.glazeTop,
  );
  vol.box(cx - 2, 15, cz - 1, cx - 1, 17, cz, p.garnishGreen);
  vol.box(cx, 14, cz + 1, cx, 17, cz + 1, p.spiceRed);
}

function sculptToastedMallowCocoa(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Warm oak saucer + cookie crumbles
  vol.box(2, 0, 2, 13, 1, 11, (vx) => (vx === 2 || vx === 13 ? p.trayDark : p.trayMain));

  // Crimson & cream glazed ceramic mug with loop handle filled with dark hot chocolate
  vol.box(cx - 4, 2, cz - 3, cx + 2, 10, cz + 3, (vx, vy, vz) => {
    const onWall = vx === cx - 4 || vx === cx + 2 || vz === cz - 3 || vz === cz + 3;
    if (!onWall && vy >= 8) return (vx & 1) ? p.foodBase : p.foodMid;
    if (vy === 10) return p.vesselRim;
    return vy <= 3 ? p.spiceRed : p.vesselLight;
  });
  vol.box(cx + 3, 4, cz, cx + 4, 8, cz, p.vesselLight);

  // Plump white marshmallows toasted golden-brown on top + diagonal rolled wafer stick & mint
  vol.box(cx - 3, 10, cz - 2, cx - 2, 12, cz - 1, (vx, vy) =>
    vy === 12 ? p.glazeTop : p.accentCream,
  );
  vol.box(cx, 10, cz, cx + 1, 12, cz + 1, (vx, vy) =>
    vy === 12 ? p.foodCrisp : p.accentCream,
  );
  vol.box(cx - 1, 10, cz - 1, cx - 1, 14, cz - 1, p.foodCrisp);
  vol.set(cx - 3, 11, cz + 1, p.garnishGreen);
}

function sculptAlmondHoneyWaffles(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Wooden mat + white porcelain breakfast plate with gilt rim accent
  vol.box(3, 0, 3, 14, 0, 14, p.vesselLight);
  vol.box(2, 1, 2, 15, 2, 15, (vx, vy, vz) => {
    const onRim = vx === 2 || vx === 15 || vz === 2 || vz === 15;
    if (onRim) return (vx === 2 && vz === 8) ? p.vesselRim : p.trayDark;
    return p.trayMain;
  });

  // Two stacked golden grid-stamped waffles pooled with linden honey
  vol.box(4, 3, 4, 12, 4, 12, (vx, vy, vz) =>
    (vy === 4 && (vx & 1) === 1 && (vz & 1) === 1) ? p.foodCrisp : p.foodBase,
  );
  vol.box(5, 5, 5, 13, 6, 13, (vx, vy, vz) =>
    (vy === 6 && (vx & 1) === 0 && (vz & 1) === 0) ? p.vesselRim : p.foodMid,
  );

  // Melting yellow butter square, toasted almond flakes, fresh red strawberries & mint
  vol.box(cx - 1, 7, cz - 1, cx + 1, 8, cz + 1, p.glazeTop);
  vol.box(6, 7, 6, 7, 8, 7, p.spiceRed);
  vol.box(11, 7, 10, 12, 8, 11, p.spiceRed);
  vol.box(10, 7, 6, 11, 7, 7, p.accentCream);
  vol.set(7, 7, 11, p.garnishGreen);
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
