/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/mountCaravanSculptors.js
 * V2 high-precision micro-voxel organic, equestrian, companion, and caravan sculptors
 * for all 24 entries in `pack_c6_wow_mounts_caravans_companions` (Resculpt Wave R1-07).
 */

/**
 * 1. `c6_mnt_dapple_saddle_horse` (灰鬃鞍马)
 * Eliminates chunky blocks, vertical neck, 1-voxel flat ears, floating chest shelf,
 * and jointless legs via tapered barrel/flank spine, forward-arched neck, 4-voxel
 * upright ears, dual-tone eyes, 4-joint limbs with iron-shod hooves, and contoured tack.
 */
function sculptHorseSaddle(b, spec) {
  const pal = spec.palette;
  const coatFn = b.coatColorFn({
    dorsalHex: pal.coatDark,
    midHex: pal.coatMain,
    bellyHex: pal.coatLight,
    spotHex: null,
    yMin: 14,
    yMax: 27,
    band: 5,
    pattern: 'dapple',
  });

  // 4-joint articulated equine limbs grounded at y = 0 with iron horseshoes
  b.sculptQuadrupedLimbs({
    dxFront: 4.0,
    dxHind: 4.2,
    shoulderY: 20,
    shoulderDz: 8.5,
    kneeY: 10,
    kneeDz: 9.6,
    frontFetlockY: 3,
    frontHoofDz: 8.6,
    hipY: 21,
    hipDz: -9.5,
    hockY: 10,
    hockDz: -12.4,
    hindFetlockY: 3,
    hindHoofDz: -10.0,
    upperR: 2.4,
    midR: 1.5,
    lowerR: 1.2,
    hoofR: 1.5,
    upperHex: pal.coatMain,
    lowerHex: pal.coatDark,
    jointHex: pal.coatDark,
    hoofHex: pal.hoof,
    shoeHex: pal.metal,
  });

  // Tapered equine torso: muscular pectoral chest -> deep ribcage -> tucked flank -> rounded croup
  b.spineRel([
    { dx: 0, y: 20.8, dz: 11.5, rx: 4.6, ry: 4.5, rz: 3.8 },
    { dx: 0, y: 21.4, dz: 5.5, rx: 5.5, ry: 5.4, rz: 5.2 },
    { dx: 0, y: 21.8, dz: -1.5, rx: 4.8, ry: 4.7, rz: 4.8 },
    { dx: 0, y: 22.3, dz: -9.5, rx: 5.2, ry: 5.0, rz: 5.0 },
  ], { matIdx: 0, stepsPerSeg: 18, colorFn: coatFn });

  b.symBox(4.2, 21, -11, 5.2, 23, -8, pal.dappleSpot, 0);
  b.symBox(4.0, 20, -6, 5.0, 22, -4, pal.dappleSpot, 0);
  // Graceful forward-arched equine neck (withers -> arched crest -> poll)
  b.spineRel([
    { dx: 0, y: 23.8, dz: 8.5, rx: 3.5, ry: 4.0, rz: 3.6 },
    { dx: 0, y: 29.8, dz: 12.6, rx: 2.9, ry: 3.4, rz: 3.1 },
    { dx: 0, y: 34.8, dz: 15.8, rx: 2.4, ry: 2.7, rz: 2.6 },
  ], { matIdx: 0, stepsPerSeg: 16, colorFn: coatFn });

  // Refined equine skull, cheek jowl, tapered nasal bridge, and velvet muzzle
  b.spineRel([
    { dx: 0, y: 33.8, dz: 16.5, rx: 2.6, ry: 2.8, rz: 2.6, color: pal.coatMain },
    { dx: 0, y: 31.8, dz: 19.6, rx: 2.0, ry: 2.1, rz: 2.4, color: pal.coatLight },
    { dx: 0, y: 30.0, dz: 22.4, rx: 1.6, ry: 1.65, rz: 1.9, color: pal.muzzle },
  ], { matIdx: 0, stepsPerSeg: 14 });

  // White nasal blaze & dark flared nostrils
  b.boxRel(0, 31, 19, 0, 35, 22, pal.blaze, 0);
  b.setSym(1, 30, 22.8, pal.hoof, 0);

  // Crisp upright pointed ear pinnae with pale inner concha
  b.sculptPointedEars({
    dxBase: 2.1,
    yBase: 36,
    dzBase: 15,
    height: 4,
    splayDx: 0.8,
    tiltDz: 0.6,
    outerHex: pal.coatDark,
    innerHex: pal.earInner,
    tipHex: pal.hoof,
  });

  // Expressive dual-tone sclera + dark pupil eyes
  b.sculptDualToneEyes({
    dx: 2.2,
    y: 34,
    dz: 18,
    scleraHex: pal.sclera,
    pupilHex: pal.eye,
    browHex: pal.coatDark,
  });

  // Layered flowing ash-silver mane cascading along neck crest + forelock
  b.spineRel([
    { dx: 0.4, y: 25.5, dz: 7.2, rx: 1.4, ry: 1.8, rz: 1.6, color: pal.mane },
    { dx: 0.6, y: 31.2, dz: 11.2, rx: 1.3, ry: 1.8, rz: 1.6, color: pal.mane },
    { dx: 0.4, y: 36.2, dz: 14.8, rx: 1.2, ry: 1.5, rz: 1.5, color: pal.maneLight },
  ], { matIdx: 0, stepsPerSeg: 14 });
  b.boxRel(-1, 35, 16.5, 1, 37, 18, pal.maneLight, 0);

  // Full arched flowing horsehair tail
  b.spineRel([
    { dx: 0, y: 22.5, dz: -13.5, rx: 1.6, ry: 1.6, rz: 1.8, color: pal.mane },
    { dx: 0, y: 18.5, dz: -16.8, rx: 2.1, ry: 2.3, rz: 2.1, color: pal.maneLight },
    { dx: 0, y: 12.0, dz: -18.2, rx: 2.2, ry: 2.7, rz: 2.1, color: pal.mane },
    { dx: 0, y: 6.5, dz: -17.4, rx: 1.5, ry: 1.9, rz: 1.6, color: pal.coatDark },
  ], { matIdx: 0, stepsPerSeg: 14 });

  // Contoured saddle blanket, leather saddle, underbelly girth, and hanging stirrups
  b.sculptFittedSaddle({
    yBack: 25,
    dzCenter: 1,
    barrelRx: 6.0,
    halfLen: 5,
    girthBottomY: 15,
    blanketHex: pal.blanket,
    trimHex: pal.trim,
    leatherHex: pal.leather,
    seatHex: pal.leatherDark,
    metalHex: pal.metal,
    stirrupDrop: 9,
  });

  // Rolled travel bedroll behind cantle
  b.boxRel(-3.5, 25, -6, 3.5, 28, -4.5, pal.packCloth, 1);
  b.setSym(2, 27, -6, pal.metal, 1);

  // Form-fitting bridle, draped reins, and contoured Y-breastcollar
  b.sculptFittedBridleAndBreastcollar({
    pommelY: 28,
    pommelDz: 5,
    chestY: 19,
    chestDz: 14,
    chestRx: 4.8,
    girthY: 15,
    girthDz: 3,
    pollY: 36,
    pollDz: 16,
    muzzleY: 30,
    muzzleDz: 22,
    headRx: 2.4,
    muzzleRx: 1.6,
    strapHex: pal.leather,
    metalHex: pal.metal,
  });
}

/**
 * 2. `c6_mnt_strider_featherbeast` (陆行羽兽)
 */
function sculptStriderBird(b, spec) {
  const pal = spec.palette;
  const plumageFn = b.coatColorFn({
    dorsalHex: pal.plumageDark,
    midHex: pal.plumageMain,
    bellyHex: pal.plumageLight,
    spotHex: pal.plumageTip,
    yMin: 16,
    yMax: 30,
    band: 3,
    pattern: 'dapple',
  });

  // Bipedal reverse-joint avian legs + 3-toed clawed talons grounded at y = 0
  b.symSpine([
    { dx: 3.6, y: 21, dz: -1, rx: 2.5, ry: 2.9, rz: 2.7, color: pal.plumageDark },
    { dx: 3.8, y: 12, dz: -4.2, rx: 1.6, ry: 1.7, rz: 1.7, color: pal.legScale },
    { dx: 3.6, y: 3.5, dz: 0.5, rx: 1.4, ry: 1.4, rz: 1.4, color: pal.legScale },
    { dx: 3.6, y: 1.0, dz: 1.5, rx: 1.6, ry: 1.2, rz: 1.9, color: pal.legScale },
  ], { matIdx: 0, stepsPerSeg: 16 });

  b.symBox(2, 0, 1, 3, 1.4, 4.5, pal.legScale, 0);
  b.symBox(3, 0, 0, 4.5, 1.4, 5.5, pal.legScale, 0);
  b.symBox(4.5, 0, 1, 5.5, 1.4, 4.5, pal.legScale, 0);
  b.symBox(3, 0, -2, 4.5, 1.4, 0.5, pal.legScale, 0);
  b.symBox(2, 0, 4.2, 2.5, 1, 5.2, pal.claw, 1);
  b.symBox(3.4, 0, 5.2, 4.2, 1, 6.2, pal.claw, 1);
  b.symBox(4.8, 0, 4.2, 5.4, 1, 5.2, pal.claw, 1);

  // Plump teardrop feathered body
  b.spineRel([
    { dx: 0, y: 22.5, dz: 7.5, rx: 4.8, ry: 4.9, rz: 4.4 },
    { dx: 0, y: 23.0, dz: 0.5, rx: 5.8, ry: 5.8, rz: 5.6 },
    { dx: 0, y: 24.0, dz: -7.5, rx: 4.7, ry: 4.6, rz: 4.7 },
  ], { matIdx: 0, stepsPerSeg: 16, colorFn: plumageFn });

  // S-curved avian neck & crested head
  b.spineRel([
    { dx: 0, y: 25.0, dz: 7.5, rx: 3.0, ry: 3.2, rz: 3.0, color: pal.plumageMain },
    { dx: 0, y: 31.5, dz: 10.2, rx: 2.3, ry: 2.5, rz: 2.4, color: pal.plumageLight },
    { dx: 0, y: 37.5, dz: 12.2, rx: 2.5, ry: 2.6, rz: 2.7, color: pal.plumageMain },
  ], { matIdx: 0, stepsPerSeg: 16 });

  // Hooked raptor-runner beak
  b.spineRel([
    { dx: 0, y: 37.0, dz: 14.2, rx: 1.9, ry: 1.8, rz: 1.9, color: pal.beak },
    { dx: 0, y: 35.4, dz: 17.6, rx: 1.3, ry: 1.4, rz: 1.7, color: pal.beakDark },
  ], { matIdx: 1, stepsPerSeg: 12 });

  // Backward-swept head crest plumes anchored firmly into skull
  b.spineRel([
    { dx: 0, y: 38.8, dz: 11.5, rx: 1.4, ry: 1.4, rz: 1.6, color: pal.plumageLight },
    { dx: 0, y: 42.2, dz: 7.2, rx: 1.2, ry: 1.3, rz: 1.9, color: pal.plumageTip },
  ], { matIdx: 0, stepsPerSeg: 12 });
  b.symMembrane(
    { dx: 1.0, y: 38.5, dz: 11.5 },
    { dx: 3.0, y: 41.5, dz: 7.5 },
    { dx: 1.0, y: 36.8, dz: 9.5 },
    { color: pal.plumageLight, edgeColor: pal.plumageTip, matIdx: 0, thickness: 1, steps: 16 }
  );

  b.sculptDualToneEyes({
    dx: 2.2,
    y: 38,
    dz: 13,
    scleraHex: pal.sclera,
    pupilHex: pal.eye,
    browHex: pal.plumageDark,
  });

  // Layered folded wing primaries anchored directly into torso flanks
  b.symMembrane(
    { dx: 4.5, y: 25, dz: 6 },
    { dx: 6.5, y: 23, dz: -9 },
    { dx: 4.4, y: 18, dz: -2 },
    { color: pal.plumageMain, edgeColor: pal.plumageDark, matIdx: 0, thickness: 1, steps: 20 }
  );
  b.symMembrane(
    { dx: 4.8, y: 24, dz: 2 },
    { dx: 7.0, y: 21, dz: -11 },
    { dx: 4.5, y: 18, dz: -6 },
    { color: pal.plumageLight, edgeColor: pal.plumageTip, matIdx: 0, thickness: 1, steps: 18 }
  );

  // Uplifted 3-fan tail plumage anchored into croup
  b.centerMembrane(
    { dx: 0, y: 25, dz: -9 },
    { dx: 0, y: 33, dz: -18 },
    { dx: 0, y: 21, dz: -11 },
    { color: pal.plumageLight, edgeColor: pal.plumageTip, matIdx: 0, thickness: 1, steps: 18 }
  );
  b.symMembrane(
    { dx: 1.8, y: 24, dz: -9 },
    { dx: 4.8, y: 31, dz: -17 },
    { dx: 1.8, y: 21, dz: -11 },
    { color: pal.plumageMain, edgeColor: pal.plumageDark, matIdx: 0, thickness: 1, steps: 18 }
  );

  // Lightweight runner saddle, stirrups, and avian chest harness
  b.sculptFittedSaddle({
    yBack: 27,
    dzCenter: 0,
    barrelRx: 5.4,
    halfLen: 4,
    girthBottomY: 17,
    blanketHex: pal.blanket,
    trimHex: pal.trim,
    leatherHex: pal.leather,
    seatHex: pal.leatherDark,
    metalHex: pal.metal,
    stirrupDrop: 9,
  });
  b.sculptFittedBridleAndBreastcollar({
    pommelY: 29,
    pommelDz: 3,
    chestY: 22,
    chestDz: 11,
    chestRx: 4.6,
    girthY: 17,
    girthDz: 2,
    pollY: 38,
    pollDz: 11,
    muzzleY: 37,
    muzzleDz: 15,
    headRx: 2.2,
    muzzleRx: 1.6,
    strapHex: pal.leather,
    metalHex: pal.metal,
  });
}

/**
 * 3. `c6_mnt_antlered_stag_mount` (巨角牡鹿)
 */
function sculptAntlerStag(b, spec) {
  const pal = spec.palette;
  const coatFn = b.coatColorFn({
    dorsalHex: pal.coatDark,
    midHex: pal.coatMain,
    bellyHex: pal.coatLight,
    spotHex: pal.dappleSpot,
    yMin: 15,
    yMax: 28,
    band: 3,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 3.6,
    dxHind: 3.9,
    shoulderY: 20,
    shoulderDz: 8.0,
    kneeY: 10,
    kneeDz: 8.8,
    frontFetlockY: 3,
    frontHoofDz: 8.0,
    hipY: 21,
    hipDz: -9.0,
    hockY: 10,
    hockDz: -11.8,
    hindFetlockY: 3,
    hindHoofDz: -9.5,
    upperR: 2.25,
    midR: 1.4,
    lowerR: 1.15,
    hoofR: 1.45,
    upperHex: pal.coatMain,
    lowerHex: pal.coatDark,
    jointHex: pal.coatDark,
    hoofHex: pal.hoof,
  });

  // Slender athletic cervid torso + snowy chest ruff
  b.spineRel([
    { dx: 0, y: 21.5, dz: 10.5, rx: 4.4, ry: 4.6, rz: 3.8 },
    { dx: 0, y: 22.0, dz: 4.5, rx: 5.0, ry: 5.1, rz: 4.9 },
    { dx: 0, y: 22.2, dz: -2.5, rx: 4.4, ry: 4.4, rz: 4.6 },
    { dx: 0, y: 22.8, dz: -9.5, rx: 4.8, ry: 4.7, rz: 4.6 },
  ], { matIdx: 0, stepsPerSeg: 18, colorFn: coatFn });

  // Upright regal stag neck with fluffy cream throat mane
  b.spineRel([
    { dx: 0, y: 24.5, dz: 8.5, rx: 3.4, ry: 3.7, rz: 3.4, color: pal.coatMain },
    { dx: 0, y: 30.5, dz: 11.8, rx: 2.7, ry: 3.0, rz: 2.8, color: pal.coatMain },
    { dx: 0, y: 35.5, dz: 14.2, rx: 2.3, ry: 2.5, rz: 2.4, color: pal.coatDark },
  ], { matIdx: 0, stepsPerSeg: 16 });
  b.spineRel([
    { dx: 0, y: 20.5, dz: 12.2, rx: 3.0, ry: 3.3, rz: 2.5, color: pal.ruff },
    { dx: 0, y: 27.5, dz: 13.6, rx: 2.4, ry: 2.6, rz: 2.2, color: pal.ruff },
  ], { matIdx: 0, stepsPerSeg: 12 });

  // Stag head & narrow muzzle
  b.spineRel([
    { dx: 0, y: 35.0, dz: 15.2, rx: 2.5, ry: 2.6, rz: 2.5, color: pal.coatMain },
    { dx: 0, y: 33.4, dz: 18.5, rx: 1.8, ry: 1.9, rz: 2.3, color: pal.coatLight },
    { dx: 0, y: 32.2, dz: 21.0, rx: 1.5, ry: 1.5, rz: 1.7, color: pal.ruff },
  ], { matIdx: 0, stepsPerSeg: 12 });
  b.boxRel(-1, 31.5, 21.5, 1, 33, 22.5, pal.hoof, 0);

  // Lateral pointed deer ears
  b.sculptPointedEars({
    dxBase: 2.4,
    yBase: 35,
    dzBase: 14,
    height: 4,
    splayDx: 2.0,
    tiltDz: -0.4,
    outerHex: pal.coatMain,
    innerHex: pal.ruff,
    tipHex: pal.coatDark,
  });

  b.sculptDualToneEyes({
    dx: 2.2,
    y: 35,
    dz: 17,
    scleraHex: pal.sclera,
    pupilHex: pal.eye,
    browHex: pal.coatDark,
  });

  // Grand sweeping multi-tine branching antlers (6-connected solid beams)
  b.symSpine([
    { dx: 1.6, y: 36.2, dz: 14.2, rx: 1.45, ry: 1.45, rz: 1.45, color: pal.antlerBase },
    { dx: 5.5, y: 40.5, dz: 11.5, rx: 1.35, ry: 1.35, rz: 1.35, color: pal.antler },
    { dx: 9.5, y: 43.5, dz: 8.5, rx: 1.25, ry: 1.25, rz: 1.25, color: pal.antler },
    { dx: 11.0, y: 46.2, dz: 10.5, rx: 1.15, ry: 1.15, rz: 1.15, color: pal.antlerTip },
  ], { matIdx: 1, stepsPerSeg: 20 });
  b.symSpine([
    { dx: 3.5, y: 38.8, dz: 13.0, rx: 1.25, ry: 1.25, rz: 1.25, color: pal.antler },
    { dx: 4.8, y: 41.2, dz: 16.5, rx: 1.15, ry: 1.15, rz: 1.15, color: pal.antlerTip },
  ], { matIdx: 1, stepsPerSeg: 14 });
  b.symSpine([
    { dx: 7.4, y: 41.8, dz: 10.2, rx: 1.25, ry: 1.25, rz: 1.25, color: pal.antler },
    { dx: 8.2, y: 45.5, dz: 12.6, rx: 1.15, ry: 1.15, rz: 1.15, color: pal.antlerTip },
  ], { matIdx: 1, stepsPerSeg: 14 });
  b.symSpine([
    { dx: 9.5, y: 43.5, dz: 8.5, rx: 1.25, ry: 1.25, rz: 1.25, color: pal.antler },
    { dx: 8.0, y: 46.5, dz: 6.5, rx: 1.15, ry: 1.15, rz: 1.15, color: pal.antlerTip },
  ], { matIdx: 1, stepsPerSeg: 14 });

  // Upturned white-underside deer tail
  b.spineRel([
    { dx: 0, y: 23.5, dz: -13.0, rx: 1.5, ry: 1.6, rz: 1.6, color: pal.coatDark },
    { dx: 0, y: 25.5, dz: -15.5, rx: 1.4, ry: 1.5, rz: 1.4, color: pal.ruff },
  ], { matIdx: 0, stepsPerSeg: 10 });

  // Woodland leather saddle & harness
  b.sculptFittedSaddle({
    yBack: 25,
    dzCenter: 1,
    barrelRx: 4.8,
    halfLen: 5,
    girthBottomY: 16,
    blanketHex: pal.blanket,
    trimHex: pal.trim,
    leatherHex: pal.leather,
    seatHex: pal.leatherDark,
    metalHex: pal.metal,
    stirrupDrop: 9,
  });
  b.sculptFittedBridleAndBreastcollar({
    pommelY: 28,
    pommelDz: 5,
    chestY: 20,
    chestDz: 13,
    chestRx: 4.2,
    girthY: 16,
    girthDz: 3,
    pollY: 36,
    pollDz: 14,
    muzzleY: 32,
    muzzleDz: 20,
    headRx: 2.2,
    muzzleRx: 1.5,
    strapHex: pal.leather,
    metalHex: pal.metal,
  });
}

/**
 * 4. `c6_mnt_twin_hump_pack_camel` (双峰驮驼)
 */
function sculptPackCamel(b, spec) {
  const pal = spec.palette;
  const coatFn = b.coatColorFn({
    dorsalHex: pal.coatDark,
    midHex: pal.coatMain,
    bellyHex: pal.coatLight,
    spotHex: pal.wool,
    yMin: 16,
    yMax: 32,
    band: 3,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 3.8,
    dxHind: 4.0,
    shoulderY: 21,
    shoulderDz: 8.5,
    kneeY: 11,
    kneeDz: 9.2,
    frontFetlockY: 3,
    frontHoofDz: 8.5,
    hipY: 22,
    hipDz: -9.5,
    hockY: 11,
    hockDz: -12.2,
    hindFetlockY: 3,
    hindHoofDz: -10.0,
    upperR: 2.4,
    midR: 1.6,
    lowerR: 1.3,
    hoofR: 1.8,
    upperHex: pal.coatMain,
    lowerHex: pal.coatLight,
    jointHex: pal.coatDark,
    hoofHex: pal.hoof,
  });

  b.spineRel([
    { dx: 0, y: 21.5, dz: 10.5, rx: 4.7, ry: 4.9, rz: 4.2 },
    { dx: 0, y: 22.0, dz: 3.0, rx: 5.4, ry: 5.5, rz: 5.3 },
    { dx: 0, y: 22.0, dz: -4.0, rx: 5.0, ry: 5.1, rz: 5.1 },
    { dx: 0, y: 22.5, dz: -10.5, rx: 4.8, ry: 4.9, rz: 4.6 },
  ], { matIdx: 0, stepsPerSeg: 18, colorFn: coatFn });

  // Twin rounded Bactrian humps with shaggy wool caps
  b.ellipsoidRel(0, 28.0, 5.2, 3.5, 4.5, 3.7, pal.coatDark, 0);
  b.ellipsoidRel(0, 31.2, 5.2, 2.4, 2.0, 2.5, pal.wool, 0);
  b.ellipsoidRel(0, 28.0, -5.8, 3.5, 4.5, 3.7, pal.coatDark, 0);
  b.ellipsoidRel(0, 31.2, -5.8, 2.4, 2.0, 2.5, pal.wool, 0);

  // Characteristic U-curved camel neck & shaggy throat beard
  b.spineRel([
    { dx: 0, y: 21.0, dz: 11.5, rx: 3.2, ry: 3.6, rz: 3.1, color: pal.wool },
    { dx: 0, y: 19.2, dz: 15.5, rx: 2.8, ry: 3.1, rz: 2.9, color: pal.coatMain },
    { dx: 0, y: 26.5, dz: 18.5, rx: 2.5, ry: 2.8, rz: 2.6, color: pal.coatMain },
    { dx: 0, y: 33.5, dz: 19.8, rx: 2.4, ry: 2.6, rz: 2.6, color: pal.coatLight },
  ], { matIdx: 0, stepsPerSeg: 16 });

  b.spineRel([
    { dx: 0, y: 33.8, dz: 20.5, rx: 2.5, ry: 2.5, rz: 2.5, color: pal.coatMain },
    { dx: 0, y: 32.5, dz: 23.8, rx: 1.9, ry: 2.0, rz: 2.3, color: pal.coatLight },
  ], { matIdx: 0, stepsPerSeg: 12 });
  b.sculptPointedEars({
    dxBase: 2.2,
    yBase: 35,
    dzBase: 19,
    height: 3,
    splayDx: 1.2,
    tiltDz: -0.3,
    outerHex: pal.wool,
    innerHex: pal.coatLight,
    tipHex: pal.coatDark,
  });
  b.sculptDualToneEyes({
    dx: 2.2,
    y: 34,
    dz: 21,
    scleraHex: pal.sclera,
    pupilHex: pal.eye,
    browHex: pal.wool,
  });

  // Tufted camel tail
  b.spineRel([
    { dx: 0, y: 22.0, dz: -14.0, rx: 1.3, ry: 1.4, rz: 1.4, color: pal.coatMain },
    { dx: 0, y: 15.0, dz: -15.5, rx: 1.6, ry: 1.9, rz: 1.5, color: pal.wool },
  ], { matIdx: 0, stepsPerSeg: 10 });

  // Between-hump kilim carpet saddle + twin flank cargo bales & brass flasks
  b.sculptFittedSaddle({
    yBack: 26,
    dzCenter: 0,
    barrelRx: 5.2,
    halfLen: 3,
    girthBottomY: 16,
    blanketHex: pal.rug,
    trimHex: pal.trim,
    leatherHex: pal.leather,
    seatHex: pal.leatherDark,
    metalHex: pal.metal,
    stirrupDrop: 8,
  });
  b.symBox(5, 19, -4, 8, 25, 4, pal.bale, 1);
  b.symBox(5, 21, -4, 8, 22, 4, pal.leather, 1);
  b.symEllipsoid(6.5, 21, 5.5, 1.6, 2.2, 1.6, pal.metal, 1);

  b.sculptFittedBridleAndBreastcollar({
    pommelY: 28,
    pommelDz: 3,
    chestY: 19,
    chestDz: 14,
    chestRx: 4.6,
    girthY: 16,
    girthDz: 1,
    pollY: 35,
    pollDz: 20,
    muzzleY: 32,
    muzzleDz: 24,
    headRx: 2.3,
    muzzleRx: 1.8,
    strapHex: pal.leather,
    metalHex: pal.metal,
  });
}

/**
 * 5. `c6_mnt_highland_pack_yak` (高原牦牛)
 */
function sculptPackYak(b, spec) {
  const pal = spec.palette;
  const coatFn = b.coatColorFn({
    dorsalHex: pal.coatMain,
    midHex: pal.coatDark,
    bellyHex: pal.shagDark,
    spotHex: pal.coatLight,
    yMin: 8,
    yMax: 28,
    band: 3,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 4.0,
    dxHind: 4.2,
    shoulderY: 17,
    shoulderDz: 8.5,
    kneeY: 8,
    kneeDz: 9.0,
    frontFetlockY: 3,
    frontHoofDz: 8.5,
    hipY: 18,
    hipDz: -9.5,
    hockY: 8,
    hockDz: -11.5,
    hindFetlockY: 3,
    hindHoofDz: -9.8,
    upperR: 2.6,
    midR: 1.8,
    lowerR: 1.45,
    hoofR: 1.7,
    upperHex: pal.coatDark,
    lowerHex: pal.shagDark,
    jointHex: pal.shagDark,
    hoofHex: pal.hoof,
  });

  b.spineRel([
    { dx: 0, y: 20.5, dz: 11.5, rx: 5.2, ry: 5.6, rz: 4.5 },
    { dx: 0, y: 22.5, dz: 5.5, rx: 5.8, ry: 6.8, rz: 5.5 },
    { dx: 0, y: 21.0, dz: -2.5, rx: 5.5, ry: 5.6, rz: 5.4 },
    { dx: 0, y: 20.5, dz: -10.0, rx: 5.0, ry: 5.2, rz: 4.8 },
  ], { matIdx: 0, stepsPerSeg: 18, colorFn: coatFn });

  for (let dz = -11; dz <= 11; dz += 2) {
    const drop = 7 + (Math.abs(dz * 3) % 3);
    b.symBox(4, drop, dz - 1, 6, 17, dz, (dz & 2) === 0 ? pal.shagDark : pal.coatDark, 0);
  }

  b.spineRel([
    { dx: 0, y: 21.0, dz: 13.5, rx: 4.0, ry: 4.2, rz: 3.5, color: pal.coatDark },
    { dx: 0, y: 19.5, dz: 17.5, rx: 3.3, ry: 3.4, rz: 3.2, color: pal.coatMain },
    { dx: 0, y: 17.5, dz: 21.0, rx: 2.6, ry: 2.3, rz: 2.4, color: pal.muzzle },
  ], { matIdx: 0, stepsPerSeg: 14 });
  b.setSym(1, 18, 22.8, pal.hoof, 0);

  b.boxRel(-2, 21, 18, 2, 23, 20, pal.coatLight, 0);
  b.sculptDualToneEyes({
    dx: 3,
    y: 20,
    dz: 18,
    scleraHex: pal.sclera,
    pupilHex: pal.eye,
  });

  // Wide outward-and-upward sweeping yak horns
  b.symSpine([
    { dx: 2.6, y: 22.5, dz: 17.0, rx: 1.5, ry: 1.5, rz: 1.5, color: pal.hornBase },
    { dx: 7.5, y: 23.2, dz: 18.0, rx: 1.3, ry: 1.3, rz: 1.3, color: pal.horn },
    { dx: 10.8, y: 27.5, dz: 19.8, rx: 1.2, ry: 1.2, rz: 1.2, color: pal.horn },
    { dx: 9.8, y: 31.2, dz: 20.5, rx: 1.1, ry: 1.1, rz: 1.1, color: pal.hornTip },
  ], { matIdx: 1, stepsPerSeg: 18 });

  b.spineRel([
    { dx: 0, y: 20.5, dz: -13.5, rx: 1.7, ry: 1.7, rz: 1.7, color: pal.coatDark },
    { dx: 0, y: 12.0, dz: -16.5, rx: 2.3, ry: 2.8, rz: 2.1, color: pal.coatLight },
  ], { matIdx: 0, stepsPerSeg: 12 });

  b.sculptFittedSaddle({
    yBack: 26,
    dzCenter: -2,
    barrelRx: 6,
    halfLen: 5,
    girthBottomY: 13,
    blanketHex: pal.blanket,
    trimHex: pal.trim,
    leatherHex: pal.leather,
    seatHex: pal.leatherDark,
    metalHex: pal.metal,
    stirrupDrop: 9,
  });
  b.symBox(5.5, 18, -6, 8, 24, 2, pal.packCloth, 1);
  b.boxRel(-4, 27, -6, 4, 30, -3, pal.trim, 1);
  b.boxRel(-4, 15, 13.5, 4, 23, 15, pal.blanket, 1);
  b.boxRel(-1, 12, 14, 1, 16, 16, pal.metal, 1);
}

/**
 * 6. `c6_mnt_sand_runner_lizard` (砂地走蜥)
 */
function sculptSandLizard(b, spec) {
  const pal = spec.palette;
  const scaleFn = b.coatColorFn({
    dorsalHex: pal.scaleDark,
    midHex: pal.scaleMain,
    bellyHex: pal.belly,
    spotHex: pal.stripe,
    yMin: 8,
    yMax: 20,
    band: 3,
    pattern: 'scale',
  });

  b.symSpine([
    { dx: 4.0, y: 12.5, dz: 9.0, rx: 2.3, ry: 2.2, rz: 2.3, color: pal.scaleMain },
    { dx: 8.5, y: 9.5, dz: 10.5, rx: 1.8, ry: 1.8, rz: 1.9, color: pal.scaleDark },
    { dx: 8.2, y: 1.5, dz: 11.5, rx: 1.9, ry: 1.4, rz: 2.3, color: pal.scaleDark },
  ], { matIdx: 0, stepsPerSeg: 14 });
  b.symSpine([
    { dx: 4.2, y: 12.5, dz: -8.0, rx: 2.5, ry: 2.4, rz: 2.5, color: pal.scaleMain },
    { dx: 9.0, y: 9.5, dz: -10.5, rx: 1.9, ry: 1.9, rz: 2.0, color: pal.scaleDark },
    { dx: 8.6, y: 1.5, dz: -8.8, rx: 2.0, ry: 1.4, rz: 2.4, color: pal.scaleDark },
  ], { matIdx: 0, stepsPerSeg: 14 });

  b.symBox(7, 0, 10, 10, 1.5, 14, pal.scaleDark, 0);
  b.symBox(7, 0, -11, 10, 1.5, -7, pal.scaleDark, 0);
  b.symBox(7, 0, 13.8, 7.6, 1, 15, pal.claw, 1);
  b.symBox(9, 0, 13.8, 9.6, 1, 15, pal.claw, 1);
  b.symBox(7, 0, -7.2, 7.6, 1, -6, pal.claw, 1);
  b.symBox(9, 0, -7.2, 9.6, 1, -6, pal.claw, 1);

  b.spineRel([
    { dx: 0, y: 13.5, dz: 12.5, rx: 4.3, ry: 3.7, rz: 4.1 },
    { dx: 0, y: 14.2, dz: 2.0, rx: 5.5, ry: 4.6, rz: 5.6 },
    { dx: 0, y: 13.5, dz: -8.5, rx: 4.5, ry: 3.9, rz: 4.9 },
    { dx: 1.0, y: 10.5, dz: -17.0, rx: 3.0, ry: 2.7, rz: 3.8 },
    { dx: -0.8, y: 7.0, dz: -24.0, rx: 1.9, ry: 1.8, rz: 3.0 },
    { dx: 0, y: 5.0, dz: -27.0, rx: 1.4, ry: 1.4, rz: 1.8 },
  ], { matIdx: 0, stepsPerSeg: 18, colorFn: scaleFn });

  b.spineRel([
    { dx: 0, y: 15.2, dz: 15.5, rx: 3.7, ry: 3.2, rz: 3.6, color: pal.scaleMain },
    { dx: 0, y: 15.0, dz: 20.5, rx: 2.9, ry: 2.5, rz: 3.3, color: pal.scaleDark },
    { dx: 0, y: 14.2, dz: 25.0, rx: 1.9, ry: 1.7, rz: 2.3, color: pal.scaleLight },
  ], { matIdx: 0, stepsPerSeg: 14 });

  b.centerMembrane(
    { dx: 0, y: 14, dz: 14 },
    { dx: 0, y: 14, dz: 22 },
    { dx: 0, y: 8.5, dz: 17 },
    { color: pal.dewlap, edgeColor: pal.stripe, matIdx: 0, thickness: 1, steps: 16 }
  );
  b.symMembrane(
    { dx: 2.8, y: 16, dz: 16 },
    { dx: 6.2, y: 18, dz: 13 },
    { dx: 3.0, y: 13, dz: 14 },
    { color: pal.dewlap, edgeColor: pal.scaleDark, matIdx: 0, thickness: 1, steps: 16 }
  );

  b.sculptDualToneEyes({
    dx: 3,
    y: 16,
    dz: 20,
    scleraHex: pal.eyeGlow,
    pupilHex: pal.eye,
    browHex: pal.scaleDark,
  });

  for (let dz = -20; dz <= 14; dz += 4) {
    if (dz >= -5 && dz <= 6) continue;
    const sy = dz > 6 ? 17 : Math.max(8, Math.round(16 + dz * 0.35));
    b.boxRel(0, sy - 2, dz, 0, sy + 2, dz + 1, pal.stripe, 0);
  }

  b.sculptFittedSaddle({
    yBack: 18,
    dzCenter: 1,
    barrelRx: 5.2,
    halfLen: 5,
    girthBottomY: 10,
    blanketHex: pal.blanket,
    trimHex: pal.dewlap,
    leatherHex: pal.leather,
    seatHex: pal.leatherDark,
    metalHex: pal.metal,
    stirrupDrop: 6,
  });
  b.sculptFittedBridleAndBreastcollar({
    pommelY: 21,
    pommelDz: 5,
    chestY: 12,
    chestDz: 15,
    chestRx: 4.4,
    girthY: 10,
    girthDz: 3,
    pollY: 18,
    pollDz: 17,
    muzzleY: 14,
    muzzleDz: 24,
    headRx: 2.9,
    muzzleRx: 1.9,
    strapHex: pal.leather,
    metalHex: pal.metal,
  });
}

/**
 * 7. `c6_mnt_ash_feather_wood_owl` (灰羽林鸮)
 */
function sculptPetWoodOwl(b, spec) {
  const pal = spec.palette;
  const featherFn = b.coatColorFn({
    dorsalHex: pal.featherDark,
    midHex: pal.featherMain,
    bellyHex: pal.breastLight,
    spotHex: pal.featherBar,
    yMin: 7,
    yMax: 26,
    band: 2,
    pattern: 'dapple',
  });

  b.spineRel([
    { dx: 0, y: 1.5, dz: 0, rx: 4.8, ry: 2.0, rz: 4.5, color: pal.barkDark },
    { dx: 0, y: 4.5, dz: 0, rx: 3.4, ry: 2.2, rz: 3.2, color: pal.bark },
  ], { matIdx: 1, stepsPerSeg: 10 });
  b.spineRel([
    { dx: -6.5, y: 5.5, dz: 0.5, rx: 1.8, ry: 1.6, rz: 1.8, color: pal.bark },
    { dx: 6.5, y: 5.8, dz: 0.5, rx: 1.8, ry: 1.6, rz: 1.8, color: pal.bark },
  ], { matIdx: 1, stepsPerSeg: 14 });
  b.boxRel(-4, 0, -3, 4, 1.5, 3, pal.barkDark, 1);
  b.boxRel(-5, 5.5, 0.5, -3, 7, 2, pal.moss, 1);

  b.symBox(2, 5, -1, 3, 8, 2.5, pal.talon, 1);
  b.symBox(2, 5, 2, 2.6, 6, 3.2, pal.claw, 1);
  b.boxRel(3.5, 7, -1, 5, 10, 1, pal.brass, 1);

  b.spineRel([
    { dx: 0, y: 10.5, dz: -0.5, rx: 4.6, ry: 4.2, rz: 4.4 },
    { dx: 0, y: 15.5, dz: 0.2, rx: 5.4, ry: 5.5, rz: 5.0 },
    { dx: 0, y: 21.0, dz: 0.8, rx: 4.8, ry: 4.5, rz: 4.6 },
  ], { matIdx: 0, stepsPerSeg: 14, colorFn: featherFn });

  b.ellipsoidRel(0, 15.5, 2.5, 3.8, 5.2, 3.2, pal.breastLight, 0);
  for (let y = 12; y <= 19; y += 2) {
    b.setSym(2, y, 4.8, pal.featherDark, 0);
    b.setRel(0, y + 1, 5.0, pal.featherDark, 0);
  }

  b.ellipsoidRel(0, 24.5, 1.2, 5.0, 4.4, 4.6, pal.featherMain, 0);
  b.ellipsoidRel(0, 24.5, 3.2, 4.2, 3.5, 2.4, pal.breastLight, 0);

  b.symBox(1, 24, 4.5, 3, 26, 5.2, pal.eyeGold, 1);
  b.setSym(2, 25, 5.2, pal.eye, 1);
  b.boxRel(-0.5, 22.5, 4.5, 0.5, 24.5, 6.2, pal.beak, 1);

  b.sculptPointedEars({
    dxBase: 3.4,
    yBase: 28,
    dzBase: 2,
    height: 4,
    splayDx: 1.8,
    tiltDz: -0.4,
    outerHex: pal.featherDark,
    innerHex: pal.breastLight,
    tipHex: pal.eye,
  });

  b.symMembrane(
    { dx: 4.4, y: 20, dz: 2 },
    { dx: 6.0, y: 10, dz: -4.5 },
    { dx: 4.2, y: 11, dz: 2 },
    { color: pal.featherMain, edgeColor: pal.featherDark, matIdx: 0, thickness: 1, steps: 18 }
  );
  b.centerMembrane(
    { dx: 0, y: 12, dz: -3 },
    { dx: -3, y: 5.5, dz: -7.5 },
    { dx: 3, y: 5.5, dz: -7.5 },
    { color: pal.featherDark, edgeColor: pal.featherBar, matIdx: 0, thickness: 1, steps: 16 }
  );
}

/**
 * 8. `c6_mnt_russet_bush_fox` (赤毛小狐)
 */
function sculptPetRussetFox(b, spec) {
  const pal = spec.palette;
  const furFn = b.coatColorFn({
    dorsalHex: pal.furDark,
    midHex: pal.furMain,
    bellyHex: pal.cream,
    spotHex: pal.furLight,
    yMin: 7,
    yMax: 17,
    band: 2,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 2.5,
    dxHind: 2.7,
    shoulderY: 11,
    shoulderDz: 5.5,
    kneeY: 5,
    kneeDz: 6.0,
    frontFetlockY: 2,
    frontHoofDz: 5.8,
    hipY: 12,
    hipDz: -5.5,
    hockY: 5,
    hockDz: -7.5,
    hindFetlockY: 2,
    hindHoofDz: -6.2,
    upperR: 1.75,
    midR: 1.2,
    lowerR: 1.0,
    hoofR: 1.25,
    upperHex: pal.furMain,
    lowerHex: pal.socks,
    jointHex: pal.socks,
    hoofHex: pal.socks,
    isPaw: true,
  });

  b.spineRel([
    { dx: 0, y: 12.0, dz: 6.5, rx: 3.2, ry: 3.3, rz: 3.0 },
    { dx: 0, y: 12.4, dz: 1.0, rx: 3.5, ry: 3.6, rz: 3.8 },
    { dx: 0, y: 12.6, dz: -5.5, rx: 3.2, ry: 3.3, rz: 3.4 },
  ], { matIdx: 0, stepsPerSeg: 14, colorFn: furFn });
  b.ellipsoidRel(0, 11.5, 7.8, 2.6, 2.8, 2.2, pal.cream, 0);

  b.spineRel([
    { dx: 0, y: 14.5, dz: 7.2, rx: 2.5, ry: 2.6, rz: 2.4, color: pal.furMain },
    { dx: 0, y: 18.0, dz: 9.8, rx: 3.3, ry: 2.9, rz: 2.8, color: pal.furMain },
    { dx: 0, y: 16.8, dz: 13.5, rx: 1.8, ry: 1.7, rz: 2.2, color: pal.furLight },
    { dx: 0, y: 16.2, dz: 15.8, rx: 1.2, ry: 1.2, rz: 1.5, color: pal.cream },
  ], { matIdx: 0, stepsPerSeg: 12 });
  b.symBox(2, 16, 9, 4, 18, 11, pal.cream, 0);
  b.boxRel(-0.5, 16, 16.2, 0.5, 16.8, 17, pal.socks, 0);

  b.sculptPointedEars({
    dxBase: 2.2,
    yBase: 20,
    dzBase: 9,
    height: 5,
    splayDx: 1.4,
    tiltDz: 0.4,
    outerHex: pal.furMain,
    innerHex: pal.cream,
    tipHex: pal.socks,
  });

  b.sculptDualToneEyes({
    dx: 2,
    y: 18,
    dz: 12,
    scleraHex: pal.eyeGold,
    pupilHex: pal.socks,
    forwardGaze: true,
  });

  b.spineRel([
    { dx: 0, y: 13.0, dz: -8.0, rx: 1.9, ry: 1.9, rz: 2.1, color: pal.furDark },
    { dx: 0, y: 15.0, dz: -12.5, rx: 2.8, ry: 2.9, rz: 2.8, color: pal.furMain },
    { dx: 0, y: 18.2, dz: -15.8, rx: 2.5, ry: 2.6, rz: 2.5, color: pal.cream },
    { dx: 0, y: 20.5, dz: -17.0, rx: 1.5, ry: 1.6, rz: 1.6, color: pal.cream },
  ], { matIdx: 0, stepsPerSeg: 14 });

  b.boxRel(-3, 14, 7, 3, 16, 8.5, pal.collar, 1);
  b.boxRel(-0.6, 13, 8.2, 0.6, 14.5, 9.2, pal.brass, 1);
  b.boxRel(3, 11, 1, 4.2, 14, 4, pal.collar, 1);
  b.setRel(4, 13, 2, pal.brass, 1);
}

/**
 * 9. `c6_mnt_northland_frost_wolf` (北境霜狼)
 */
function sculptPetFrostWolf(b, spec) {
  const pal = spec.palette;
  const furFn = b.coatColorFn({
    dorsalHex: pal.furDark,
    midHex: pal.furMain,
    bellyHex: pal.furLight,
    spotHex: pal.frostWhite,
    yMin: 8,
    yMax: 19,
    band: 2,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 2.7,
    dxHind: 2.9,
    shoulderY: 13,
    shoulderDz: 6.5,
    kneeY: 6,
    kneeDz: 7.0,
    frontFetlockY: 2,
    frontHoofDz: 6.8,
    hipY: 13,
    hipDz: -6.5,
    hockY: 6,
    hockDz: -8.8,
    hindFetlockY: 2,
    hindHoofDz: -7.2,
    upperR: 1.9,
    midR: 1.35,
    lowerR: 1.1,
    hoofR: 1.4,
    upperHex: pal.furMain,
    lowerHex: pal.furLight,
    jointHex: pal.furDark,
    hoofHex: pal.frostWhite,
    shoeHex: pal.nose,
    isPaw: true,
  });

  b.spineRel([
    { dx: 0, y: 14.0, dz: 7.5, rx: 4.0, ry: 4.3, rz: 3.6 },
    { dx: 0, y: 14.2, dz: 1.0, rx: 3.8, ry: 4.0, rz: 4.2 },
    { dx: 0, y: 14.0, dz: -6.5, rx: 3.5, ry: 3.7, rz: 3.6 },
  ], { matIdx: 0, stepsPerSeg: 14, colorFn: furFn });
  b.ellipsoidRel(0, 14.0, 8.8, 4.1, 4.4, 3.0, pal.frostWhite, 0);

  b.spineRel([
    { dx: 0, y: 17.5, dz: 9.0, rx: 3.2, ry: 3.4, rz: 3.0, color: pal.furDark },
    { dx: 0, y: 20.2, dz: 11.5, rx: 3.3, ry: 3.2, rz: 3.0, color: pal.furMain },
    { dx: 0, y: 18.8, dz: 15.5, rx: 2.0, ry: 1.9, rz: 2.4, color: pal.frostWhite },
    { dx: 0, y: 18.2, dz: 17.6, rx: 1.4, ry: 1.35, rz: 1.6, color: pal.frostWhite },
  ], { matIdx: 0, stepsPerSeg: 12 });
  b.boxRel(-0.6, 18.2, 17.4, 0.6, 19.2, 18.4, pal.nose, 0);

  b.sculptPointedEars({
    dxBase: 2.2,
    yBase: 22,
    dzBase: 10,
    height: 4,
    splayDx: 1.0,
    tiltDz: 0.2,
    outerHex: pal.furDark,
    innerHex: pal.frostWhite,
    tipHex: pal.nose,
  });

  b.sculptDualToneEyes({
    dx: 2,
    y: 20,
    dz: 14,
    scleraHex: pal.eyeIce,
    pupilHex: pal.nose,
    forwardGaze: true,
  });

  b.spineRel([
    { dx: 0, y: 14.0, dz: -9.5, rx: 1.8, ry: 1.8, rz: 2.0, color: pal.furDark },
    { dx: 0, y: 11.5, dz: -14.0, rx: 2.4, ry: 2.5, rz: 2.6, color: pal.furMain },
    { dx: 0, y: 8.5, dz: -17.5, rx: 1.7, ry: 1.9, rz: 2.0, color: pal.frostWhite },
  ], { matIdx: 0, stepsPerSeg: 12 });

  b.boxRel(-3, 16, 9, 3, 18, 10.5, pal.collar, 1);
  b.boxRel(-1, 14, 10.2, 1, 16.5, 11.2, pal.iron, 1);
}

/**
 * 10. `c6_mnt_short_leg_hound` (短腿猎犬)
 */
function sculptPetTrailHound(b, spec) {
  const pal = spec.palette;
  const saddleFn = b.coatColorFn({
    dorsalHex: pal.mantleDark,
    midHex: pal.tanMain,
    bellyHex: pal.white,
    spotHex: pal.tanLight,
    yMin: 5,
    yMax: 15,
    band: 2,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 2.8,
    dxHind: 2.9,
    shoulderY: 8,
    shoulderDz: 6.5,
    kneeY: 4,
    kneeDz: 7.0,
    frontFetlockY: 2,
    frontHoofDz: 6.8,
    hipY: 9,
    hipDz: -6.5,
    hockY: 4,
    hockDz: -8.2,
    hindFetlockY: 2,
    hindHoofDz: -7.0,
    upperR: 1.8,
    midR: 1.4,
    lowerR: 1.25,
    hoofR: 1.5,
    upperHex: pal.tanMain,
    lowerHex: pal.white,
    jointHex: pal.tanLight,
    hoofHex: pal.white,
    isPaw: true,
  });

  b.spineRel([
    { dx: 0, y: 9.8, dz: 7.5, rx: 3.6, ry: 3.8, rz: 3.6 },
    { dx: 0, y: 10.2, dz: 1.0, rx: 3.9, ry: 4.0, rz: 4.5 },
    { dx: 0, y: 10.2, dz: -6.5, rx: 3.5, ry: 3.7, rz: 3.8 },
  ], { matIdx: 0, stepsPerSeg: 14, colorFn: saddleFn });
  b.ellipsoidRel(0, 9.2, 8.8, 2.8, 3.0, 2.2, pal.white, 0);

  b.spineRel([
    { dx: 0, y: 13.5, dz: 9.2, rx: 2.8, ry: 3.0, rz: 2.8, color: pal.tanMain },
    { dx: 0, y: 16.5, dz: 11.5, rx: 3.1, ry: 3.2, rz: 3.0, color: pal.tanMain },
    { dx: 0, y: 15.0, dz: 15.2, rx: 2.2, ry: 2.2, rz: 2.4, color: pal.white },
  ], { matIdx: 0, stepsPerSeg: 12 });
  b.boxRel(-0.5, 16, 11, 0.5, 19, 15, pal.white, 0);
  b.boxRel(-1, 14.8, 16.5, 1, 16.2, 17.5, pal.nose, 0);

  b.symSpine([
    { dx: 2.8, y: 17.0, dz: 11.0, rx: 1.2, ry: 1.4, rz: 1.8, color: pal.earDark },
    { dx: 3.6, y: 12.5, dz: 11.5, rx: 1.15, ry: 1.6, rz: 2.1, color: pal.earDark },
    { dx: 3.4, y: 8.5, dz: 12.0, rx: 1.1, ry: 1.3, rz: 1.7, color: pal.tanMain },
  ], { matIdx: 0, stepsPerSeg: 12 });

  b.sculptDualToneEyes({
    dx: 2,
    y: 17,
    dz: 13,
    scleraHex: pal.sclera,
    pupilHex: pal.nose,
    forwardGaze: true,
  });

  b.spineRel([
    { dx: 0, y: 11.5, dz: -9.5, rx: 1.4, ry: 1.4, rz: 1.5, color: pal.mantleDark },
    { dx: 0, y: 16.0, dz: -12.5, rx: 1.3, ry: 1.4, rz: 1.3, color: pal.tanMain },
    { dx: 0, y: 19.5, dz: -13.5, rx: 1.2, ry: 1.3, rz: 1.2, color: pal.white },
  ], { matIdx: 0, stepsPerSeg: 10 });

  b.boxRel(-4, 7, 2.5, 4, 14, 4.5, pal.harness, 1);
  b.boxRel(-3, 12, 8, 3, 14, 9.5, pal.harness, 1);
  b.boxRel(-1, 10, 9.5, 1, 12.5, 11, pal.brass, 1);
}

/**
 * 11. `c6_mnt_tabby_hearth_cat` (虎斑家猫)
 */
function sculptPetTabbyCat(b, spec) {
  const pal = spec.palette;
  const tabbyFn = b.coatColorFn({
    dorsalHex: pal.furMain,
    midHex: pal.furLight,
    bellyHex: pal.cream,
    spotHex: pal.stripeDark,
    yMin: 6,
    yMax: 16,
    band: 1,
    pattern: 'stripe',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 2.1,
    dxHind: 2.3,
    shoulderY: 10,
    shoulderDz: 5.2,
    kneeY: 5,
    kneeDz: 5.6,
    frontFetlockY: 2,
    frontHoofDz: 5.5,
    hipY: 11,
    hipDz: -5.2,
    hockY: 5,
    hockDz: -6.8,
    hindFetlockY: 2,
    hindHoofDz: -5.8,
    upperR: 1.5,
    midR: 1.1,
    lowerR: 0.95,
    hoofR: 1.15,
    upperHex: pal.furMain,
    lowerHex: pal.furLight,
    jointHex: pal.stripeDark,
    hoofHex: pal.cream,
    isPaw: true,
  });

  b.spineRel([
    { dx: 0, y: 11.0, dz: 6.0, rx: 2.9, ry: 3.1, rz: 2.8 },
    { dx: 0, y: 12.0, dz: 0.5, rx: 3.2, ry: 3.4, rz: 3.5 },
    { dx: 0, y: 11.6, dz: -5.2, rx: 2.9, ry: 3.1, rz: 3.0 },
  ], { matIdx: 0, stepsPerSeg: 14, colorFn: tabbyFn });

  b.ellipsoidRel(0, 15.8, 8.8, 3.3, 3.0, 3.0, tabbyFn, 0);
  b.boxRel(-2, 14, 10.5, 2, 15.2, 12, pal.cream, 0);
  b.setRel(0, 15, 12, pal.pink, 0);

  b.sculptPointedEars({
    dxBase: 2.0,
    yBase: 18,
    dzBase: 8,
    height: 4,
    splayDx: 1.0,
    tiltDz: 0.3,
    outerHex: pal.stripeDark,
    innerHex: pal.pink,
    tipHex: pal.stripeDark,
  });

  b.sculptDualToneEyes({
    dx: 1,
    y: 16,
    dz: 11,
    scleraHex: pal.eyeGreen,
    pupilHex: pal.eye,
    forwardGaze: true,
  });

  b.spineRel([
    { dx: 0, y: 12.2, dz: -7.8, rx: 1.2, ry: 1.2, rz: 1.25, color: pal.furMain },
    { dx: 0, y: 17.5, dz: -10.2, rx: 1.2, ry: 1.2, rz: 1.2, color: pal.stripeDark },
    { dx: 0, y: 22.0, dz: -9.5, rx: 1.15, ry: 1.15, rz: 1.15, color: pal.furMain },
    { dx: 0, y: 23.0, dz: -7.5, rx: 1.05, ry: 1.05, rz: 1.05, color: pal.stripeDark },
  ], { matIdx: 0, stepsPerSeg: 12 });

  b.boxRel(-2, 12.5, 7, 2, 14, 9, pal.collar, 1);
  b.boxRel(-0.5, 11, 8.5, 0.5, 12.8, 10, pal.brass, 1);
}

/**
 * 12. `c6_mnt_snowfield_white_ermine` (雪原白貂)
 */
function sculptPetWhiteErmine(b, spec) {
  const pal = spec.palette;
  const snowFn = b.coatColorFn({
    dorsalHex: pal.snowMain,
    midHex: pal.snowWarm,
    bellyHex: pal.creamBell,
    spotHex: pal.snowShade,
    yMin: 4,
    yMax: 18,
    band: 1,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 2.0,
    dxHind: 2.3,
    shoulderY: 10,
    shoulderDz: 6.5,
    kneeY: 5,
    kneeDz: 7.2,
    frontFetlockY: 2,
    frontHoofDz: 7.0,
    hipY: 8,
    hipDz: -5.5,
    hockY: 4,
    hockDz: -7.2,
    hindFetlockY: 2,
    hindHoofDz: -6.0,
    upperR: 1.55,
    midR: 1.15,
    lowerR: 1.0,
    hoofR: 1.25,
    upperHex: pal.snowMain,
    lowerHex: pal.snowWarm,
    jointHex: pal.snowShade,
    hoofHex: pal.creamBell,
    isPaw: true,
  });

  b.spineRel([
    { dx: 0, y: 12.0, dz: 7.0, rx: 2.5, ry: 2.7, rz: 2.6 },
    { dx: 0, y: 11.2, dz: 1.5, rx: 2.7, ry: 2.8, rz: 3.2 },
    { dx: 0, y: 9.2, dz: -5.0, rx: 2.8, ry: 2.9, rz: 3.2 },
  ], { matIdx: 0, stepsPerSeg: 16, colorFn: snowFn });

  b.spineRel([
    { dx: 0, y: 13.5, dz: 7.8, rx: 2.2, ry: 2.4, rz: 2.2, color: pal.snowMain },
    { dx: 0, y: 18.2, dz: 9.5, rx: 2.4, ry: 2.3, rz: 2.5, color: pal.snowMain },
    { dx: 0, y: 17.8, dz: 12.8, rx: 1.7, ry: 1.5, rz: 2.0, color: pal.snowWarm },
  ], { matIdx: 0, stepsPerSeg: 12 });
  b.setRel(0, 18, 14, pal.pinkNose, 0);

  b.sculptPointedEars({
    dxBase: 2.0,
    yBase: 19,
    dzBase: 9,
    height: 3,
    splayDx: 0.8,
    tiltDz: 0.0,
    outerHex: pal.snowWarm,
    innerHex: pal.pinkNose,
    tipHex: pal.snowShade,
  });

  b.sculptDualToneEyes({
    dx: 1,
    y: 19,
    dz: 12,
    scleraHex: pal.snowShade,
    pupilHex: pal.blackTip,
    forwardGaze: true,
  });

  b.spineRel([
    { dx: 0, y: 8.5, dz: -8.0, rx: 1.6, ry: 1.5, rz: 2.0, color: pal.snowMain },
    { dx: 0, y: 6.8, dz: -12.2, rx: 1.5, ry: 1.5, rz: 2.0, color: pal.snowWarm },
    { dx: 0, y: 8.2, dz: -15.5, rx: 1.55, ry: 1.6, rz: 1.9, color: pal.blackTip },
    { dx: 0, y: 9.5, dz: -17.0, rx: 1.15, ry: 1.2, rz: 1.3, color: pal.blackTip },
  ], { matIdx: 0, stepsPerSeg: 14 });

  b.boxRel(-2, 15, 8, 2, 16.2, 10, pal.collar, 1);
  b.boxRel(-0.5, 13.8, 9.5, 0.5, 15.2, 10.5, pal.brass, 1);
}

/**
 * 13. `c6_mnt_barded_warhorse` (重甲战马)
 */
function sculptBardedWarhorse(b, spec) {
  const pal = spec.palette;
  const coatFn = b.coatColorFn({
    dorsalHex: pal.coatDark,
    midHex: pal.coatMain,
    bellyHex: pal.coatLight,
    spotHex: pal.coatDark,
    yMin: 14,
    yMax: 28,
    band: 3,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 4.0,
    dxHind: 4.3,
    shoulderY: 20,
    shoulderDz: 9.0,
    kneeY: 10,
    kneeDz: 10.0,
    frontFetlockY: 3,
    frontHoofDz: 9.0,
    hipY: 21,
    hipDz: -9.5,
    hockY: 10,
    hockDz: -12.5,
    hindFetlockY: 3,
    hindHoofDz: -10.2,
    upperR: 2.5,
    midR: 1.6,
    lowerR: 1.25,
    hoofR: 1.6,
    upperHex: pal.coatMain,
    lowerHex: pal.coatDark,
    jointHex: pal.steelDark,
    hoofHex: pal.hoof,
    shoeHex: pal.steelLight,
  });

  b.spineRel([
    { dx: 0, y: 21.2, dz: 11.5, rx: 4.8, ry: 4.8, rz: 4.0 },
    { dx: 0, y: 22.0, dz: 5.0, rx: 5.6, ry: 5.5, rz: 5.2 },
    { dx: 0, y: 22.2, dz: -2.0, rx: 5.0, ry: 4.9, rz: 4.8 },
    { dx: 0, y: 22.8, dz: -10.0, rx: 5.4, ry: 5.1, rz: 5.0 },
  ], { matIdx: 0, stepsPerSeg: 18, colorFn: coatFn });

  b.spineRel([
    { dx: 0, y: 24.5, dz: 9.0, rx: 3.7, ry: 4.1, rz: 3.6, color: pal.coatMain },
    { dx: 0, y: 30.8, dz: 13.0, rx: 3.1, ry: 3.5, rz: 3.1, color: pal.coatMain },
    { dx: 0, y: 35.8, dz: 16.2, rx: 2.6, ry: 2.8, rz: 2.6, color: pal.coatDark },
  ], { matIdx: 0, stepsPerSeg: 16 });

  b.spineRel([
    { dx: 0, y: 34.8, dz: 17.2, rx: 2.7, ry: 2.8, rz: 2.6, color: pal.coatMain },
    { dx: 0, y: 32.5, dz: 20.5, rx: 2.1, ry: 2.1, rz: 2.4, color: pal.coatDark },
    { dx: 0, y: 30.8, dz: 23.2, rx: 1.7, ry: 1.65, rz: 1.8, color: pal.coatDark },
  ], { matIdx: 0, stepsPerSeg: 12 });

  b.sculptPointedEars({
    dxBase: 2.1,
    yBase: 37,
    dzBase: 15,
    height: 4,
    splayDx: 0.8,
    tiltDz: 0.5,
    outerHex: pal.coatDark,
    innerHex: pal.coatLight,
    tipHex: pal.hoof,
  });
  b.sculptDualToneEyes({
    dx: 2.2,
    y: 35,
    dz: 19,
    scleraHex: pal.goldTrim,
    pupilHex: pal.hoof,
  });

  // Fluted steel chanfron (face armor) & segmented crinet (neck crest plates)
  b.boxRel(-2, 33, 18, 2, 37, 21, pal.steelMain, 1);
  b.boxRel(-1, 31, 20.5, 1, 34, 24, pal.steelLight, 1);
  b.setRel(0, 36, 21, pal.goldTrim, 1);
  for (let i = 0; i < 6; i += 1) {
    const cy = 26 + i * 2;
    const cz = 9 + i * 1.3;
    b.boxRel(-2, cy - 1, cz - 2, 2, cy + 1, cz, (i & 1) === 0 ? pal.steelMain : pal.steelDark, 1);
    b.setRel(0, cy + 1.5, cz - 1, pal.goldTrim, 1);
  }

  // Contoured steel peytral hugging torso
  for (let dz = 8; dz <= 15; dz += 1) {
    const w = dz >= 14 ? 3.5 : 5.4;
    b.boxRel(-w, 17, dz, w, 23, dz + 0.8, dz === 15 ? pal.goldTrim : pal.steelMain, 1);
  }
  b.boxRel(-2, 19, 15, 2, 22, 16, pal.goldTrim, 1);

  // Scalloped heraldic crimson caparison skirt & rear steel crupper flank plates
  for (let dz = -13; dz <= 9; dz += 2) {
    const drop = 14 + (Math.abs(dz) % 2);
    b.symBox(4.8, drop, dz - 1.2, 5.6, 22, dz + 0.4, pal.caparison, 0);
    b.symBox(4.8, drop, dz - 0.5, 5.6, drop + 1, dz + 0.4, pal.goldTrim, 1);
  }
  b.symBox(5.0, 19, -12, 6.2, 24, -4, pal.steelMain, 1);
  b.symBox(5.0, 23.5, -12, 6.2, 24.5, -4, pal.goldTrim, 1);

  b.spineRel([
    { dx: 0, y: 23.0, dz: -14.5, rx: 1.6, ry: 1.6, rz: 1.8, color: pal.steelDark },
    { dx: 0, y: 17.5, dz: -18.0, rx: 2.0, ry: 2.2, rz: 2.0, color: pal.mane },
    { dx: 0, y: 10.0, dz: -18.8, rx: 1.7, ry: 2.0, rz: 1.7, color: pal.mane },
  ], { matIdx: 0, stepsPerSeg: 12 });

  b.sculptFittedSaddle({
    yBack: 26,
    dzCenter: 1,
    barrelRx: 5.5,
    halfLen: 5,
    girthBottomY: 15,
    blanketHex: pal.caparison,
    trimHex: pal.goldTrim,
    leatherHex: pal.leather,
    seatHex: pal.steelDark,
    metalHex: pal.goldTrim,
    stirrupDrop: 9,
  });
  b.sculptFittedBridleAndBreastcollar({
    pommelY: 29,
    pommelDz: 5,
    chestY: 20,
    chestDz: 15,
    chestRx: 5.0,
    girthY: 15,
    girthDz: 3,
    pollY: 37,
    pollDz: 16,
    muzzleY: 31,
    muzzleDz: 23,
    headRx: 2.5,
    muzzleRx: 1.7,
    strapHex: pal.steelDark,
    metalHex: pal.goldTrim,
  });
}

/**
 * 14. `c6_mnt_magma_saddle_drake` (熔岩鞍蜥)
 */
function sculptMagmaDrake(b, spec) {
  const pal = spec.palette;
  const basaltFn = b.coatColorFn({
    dorsalHex: pal.basaltDark,
    midHex: pal.basaltMain,
    bellyHex: pal.emberGlow,
    spotHex: pal.magmaBright,
    yMin: 9,
    yMax: 23,
    band: 3,
    pattern: 'scale',
  });

  b.symSpine([
    { dx: 4.8, y: 15.0, dz: 8.5, rx: 2.8, ry: 2.8, rz: 2.8, color: pal.basaltMain },
    { dx: 8.2, y: 9.5, dz: 10.0, rx: 2.2, ry: 2.2, rz: 2.3, color: pal.basaltDark },
    { dx: 8.0, y: 1.5, dz: 10.8, rx: 2.3, ry: 1.6, rz: 2.6, color: pal.basaltDark },
  ], { matIdx: 0, stepsPerSeg: 14 });
  b.symSpine([
    { dx: 5.0, y: 15.5, dz: -8.5, rx: 3.0, ry: 3.0, rz: 3.0, color: pal.basaltMain },
    { dx: 8.6, y: 9.5, dz: -11.0, rx: 2.3, ry: 2.3, rz: 2.4, color: pal.basaltDark },
    { dx: 8.4, y: 1.5, dz: -9.5, rx: 2.4, ry: 1.6, rz: 2.6, color: pal.basaltDark },
  ], { matIdx: 0, stepsPerSeg: 14 });
  b.symBox(6, 0, 9, 10, 1.5, 13, pal.basaltDark, 0);
  b.symBox(6, 0, -12, 10, 1.5, -7, pal.basaltDark, 0);
  b.symBox(6.8, 0, 12.5, 7.6, 1.2, 14, pal.horn, 1);
  b.symBox(8.8, 0, 12.5, 9.6, 1.2, 14, pal.horn, 1);
  b.symBox(6.8, 0, -7.5, 7.6, 1.2, -6, pal.horn, 1);
  b.symBox(8.8, 0, -7.5, 9.6, 1.2, -6, pal.horn, 1);

  b.spineRel([
    { dx: 0, y: 16.5, dz: 11.5, rx: 5.0, ry: 4.8, rz: 4.5 },
    { dx: 0, y: 17.5, dz: 1.5, rx: 6.0, ry: 5.4, rz: 5.8 },
    { dx: 0, y: 16.5, dz: -9.0, rx: 5.0, ry: 4.6, rz: 5.0 },
    { dx: 0, y: 12.5, dz: -18.0, rx: 3.4, ry: 3.2, rz: 4.0 },
    { dx: 0, y: 8.8, dz: -24.5, rx: 2.5, ry: 2.2, rz: 3.0, color: pal.magmaBright },
  ], { matIdx: 0, stepsPerSeg: 18, colorFn: basaltFn });

  b.spineRel([
    { dx: 0, y: 19.5, dz: 14.5, rx: 4.2, ry: 4.0, rz: 3.6, color: pal.basaltMain },
    { dx: 0, y: 22.0, dz: 19.5, rx: 3.6, ry: 3.4, rz: 3.5, color: pal.basaltDark },
    { dx: 0, y: 20.5, dz: 24.5, rx: 2.5, ry: 2.3, rz: 2.6, color: pal.basaltMain },
  ], { matIdx: 0, stepsPerSeg: 14 });
  b.symSpine([
    { dx: 2.4, y: 23.2, dz: 19.0, rx: 1.5, ry: 1.5, rz: 1.5, color: pal.horn },
    { dx: 5.0, y: 28.0, dz: 13.8, rx: 1.25, ry: 1.25, rz: 1.3, color: pal.magmaBright },
  ], { matIdx: 1, stepsPerSeg: 18 });

  b.sculptDualToneEyes({
    dx: 3,
    y: 22,
    dz: 21,
    scleraHex: pal.magmaBright,
    pupilHex: pal.basaltDark,
  });

  // Folded volcanic ember-membrane shoulder winglets anchored deep into torso
  b.symMembrane(
    { dx: 4.2, y: 19.5, dz: 7 },
    { dx: 11.8, y: 27.5, dz: -5 },
    { dx: 4.5, y: 17, dz: -6 },
    { color: pal.emberGlow, edgeColor: pal.basaltDark, matIdx: 1, thickness: 1, steps: 20 }
  );

  // Glowing dorsal magma spines embedded cleanly into back & tail
  for (let dz = -20; dz <= 15; dz += 5) {
    if (dz >= -5 && dz <= 6) continue;
    const sy = dz > 6 ? 21 : Math.max(9, Math.round(19 + dz * 0.45));
    b.boxRel(-0.6, sy - 3, dz, 0.6, sy + 2.5, dz + 1.4, pal.magmaBright, 1);
  }

  b.sculptFittedSaddle({
    yBack: 22,
    dzCenter: 1,
    barrelRx: 6,
    halfLen: 5,
    girthBottomY: 12,
    blanketHex: pal.firehide,
    trimHex: pal.magmaBright,
    leatherHex: pal.iron,
    seatHex: pal.basaltDark,
    metalHex: pal.brass,
    stirrupDrop: 7,
  });
  b.sculptFittedBridleAndBreastcollar({
    pommelY: 25,
    pommelDz: 5,
    chestY: 15,
    chestDz: 15,
    chestRx: 5.0,
    girthY: 12,
    girthDz: 3,
    pollY: 24,
    pollDz: 19,
    muzzleY: 20,
    muzzleDz: 24,
    headRx: 3.0,
    muzzleRx: 2.2,
    strapHex: pal.iron,
    metalHex: pal.brass,
  });
}

/**
 * 15. `c6_mnt_ironhorn_battle_ram` (铁角战羊)
 */
function sculptBattleRam(b, spec) {
  const pal = spec.palette;
  const woolFn = b.coatColorFn({
    dorsalHex: pal.woolMain,
    midHex: pal.woolLight,
    bellyHex: pal.woolShade,
    spotHex: pal.woolDark,
    yMin: 13,
    yMax: 29,
    band: 3,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 3.8,
    dxHind: 4.0,
    shoulderY: 18,
    shoulderDz: 8.0,
    kneeY: 9,
    kneeDz: 8.8,
    frontFetlockY: 3,
    frontHoofDz: 8.2,
    hipY: 19,
    hipDz: -8.5,
    hockY: 9,
    hockDz: -11.2,
    hindFetlockY: 3,
    hindHoofDz: -9.2,
    upperR: 2.4,
    midR: 1.6,
    lowerR: 1.3,
    hoofR: 1.6,
    upperHex: pal.woolShade,
    lowerHex: pal.woolDark,
    jointHex: pal.iron,
    hoofHex: pal.hoof,
    shoeHex: pal.bronze,
  });

  b.spineRel([
    { dx: 0, y: 20.5, dz: 10.0, rx: 5.0, ry: 5.4, rz: 4.2 },
    { dx: 0, y: 21.5, dz: 3.5, rx: 5.5, ry: 5.8, rz: 5.2 },
    { dx: 0, y: 21.0, dz: -3.5, rx: 5.0, ry: 5.2, rz: 4.8 },
    { dx: 0, y: 20.8, dz: -9.5, rx: 4.6, ry: 4.8, rz: 4.5 },
  ], { matIdx: 0, stepsPerSeg: 18, colorFn: woolFn });

  b.spineRel([
    { dx: 0, y: 24.5, dz: 11.5, rx: 4.4, ry: 4.8, rz: 3.8, color: pal.woolLight },
    { dx: 0, y: 26.8, dz: 16.0, rx: 3.4, ry: 3.6, rz: 3.4, color: pal.woolDark },
    { dx: 0, y: 24.2, dz: 20.2, rx: 2.4, ry: 2.4, rz: 2.5, color: pal.woolShade },
  ], { matIdx: 0, stepsPerSeg: 14 });
  b.boxRel(-2, 26, 17, 2, 29, 20, pal.iron, 1);
  b.setRel(0, 28, 20, pal.bronze, 1);

  b.sculptDualToneEyes({
    dx: 3,
    y: 26,
    dz: 18,
    scleraHex: pal.bronze,
    pupilHex: pal.hoof,
  });

  // Full 270-degree curling spiral siege horns with bronze bands
  b.symSpine([
    { dx: 2.5, y: 28.2, dz: 16.5, rx: 1.9, ry: 1.9, rz: 1.9, color: pal.hornBase },
    { dx: 6.8, y: 31.0, dz: 14.0, rx: 1.75, ry: 1.75, rz: 1.75, color: pal.horn },
    { dx: 9.6, y: 27.0, dz: 11.5, rx: 1.55, ry: 1.55, rz: 1.55, color: pal.bronze },
    { dx: 9.8, y: 21.5, dz: 14.5, rx: 1.35, ry: 1.35, rz: 1.35, color: pal.horn },
    { dx: 8.2, y: 20.8, dz: 19.0, rx: 1.2, ry: 1.2, rz: 1.2, color: pal.bronze },
  ], { matIdx: 1, stepsPerSeg: 18 });

  b.ellipsoidRel(0, 21.5, -13.5, 1.9, 2.3, 2.1, pal.woolLight, 0);

  b.sculptFittedSaddle({
    yBack: 26,
    dzCenter: 0,
    barrelRx: 5.2,
    halfLen: 5,
    girthBottomY: 15,
    blanketHex: pal.blanket,
    trimHex: pal.bronze,
    leatherHex: pal.leather,
    seatHex: pal.iron,
    metalHex: pal.bronze,
    stirrupDrop: 8,
  });
  b.sculptFittedBridleAndBreastcollar({
    pommelY: 29,
    pommelDz: 4,
    chestY: 19,
    chestDz: 14,
    chestRx: 4.8,
    girthY: 15,
    girthDz: 2,
    pollY: 29,
    pollDz: 16,
    muzzleY: 24,
    muzzleDz: 20,
    headRx: 2.8,
    muzzleRx: 2.0,
    strapHex: pal.iron,
    metalHex: pal.bronze,
  });
}

/**
 * 16. `c6_mnt_stormfeather_hippogriff` (雷羽角鹰)
 */
function sculptStormHippogriff(b, spec) {
  const pal = spec.palette;
  const bodyFn = b.coatColorFn({
    dorsalHex: pal.plumageIndigo,
    midHex: pal.roanSilver,
    bellyHex: pal.featherWhite,
    spotHex: pal.stormCyan,
    yMin: 15,
    yMax: 30,
    band: 3,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 3.8,
    dxHind: 4.0,
    shoulderY: 20,
    shoulderDz: 8.5,
    kneeY: 10,
    kneeDz: 9.4,
    frontFetlockY: 3,
    frontHoofDz: 8.8,
    hipY: 21,
    hipDz: -9.5,
    hockY: 10,
    hockDz: -12.2,
    hindFetlockY: 3,
    hindHoofDz: -9.8,
    upperR: 2.4,
    midR: 1.5,
    lowerR: 1.2,
    hoofR: 1.55,
    upperHex: pal.plumageIndigo,
    lowerHex: pal.talonGold,
    jointHex: pal.roanSilver,
    hoofHex: pal.hoof,
    shoeHex: pal.stormCyan,
  });
  b.symBox(3, 0, 8.5, 4.8, 1.2, 10.8, pal.hoof, 1);

  b.spineRel([
    { dx: 0, y: 21.5, dz: 11.0, rx: 4.7, ry: 5.0, rz: 4.2 },
    { dx: 0, y: 22.0, dz: 4.5, rx: 5.3, ry: 5.4, rz: 5.1 },
    { dx: 0, y: 22.2, dz: -2.5, rx: 4.7, ry: 4.7, rz: 4.7 },
    { dx: 0, y: 22.8, dz: -9.5, rx: 5.0, ry: 5.0, rz: 4.9 },
  ], { matIdx: 0, stepsPerSeg: 18, colorFn: bodyFn });

  b.spineRel([
    { dx: 0, y: 25.0, dz: 9.0, rx: 3.6, ry: 4.0, rz: 3.6, color: pal.plumageIndigo },
    { dx: 0, y: 31.5, dz: 12.8, rx: 3.0, ry: 3.3, rz: 3.1, color: pal.featherWhite },
    { dx: 0, y: 36.5, dz: 15.5, rx: 2.7, ry: 2.9, rz: 2.9, color: pal.featherWhite },
  ], { matIdx: 0, stepsPerSeg: 16 });
  b.spineRel([
    { dx: 0, y: 35.5, dz: 17.8, rx: 1.9, ry: 2.0, rz: 2.1, color: pal.talonGold },
    { dx: 0, y: 33.4, dz: 21.0, rx: 1.3, ry: 1.5, rz: 1.7, color: pal.talonGold },
  ], { matIdx: 1, stepsPerSeg: 12 });

  b.sculptPointedEars({
    dxBase: 2.2,
    yBase: 38,
    dzBase: 14,
    height: 4,
    splayDx: 1.6,
    tiltDz: -0.8,
    outerHex: pal.plumageIndigo,
    innerHex: pal.stormCyan,
    tipHex: pal.featherWhite,
  });
  b.sculptDualToneEyes({
    dx: 2.2,
    y: 37,
    dz: 17,
    scleraHex: pal.stormCyan,
    pupilHex: pal.hoof,
  });

  // Two-tier half-folded sweeping storm wings anchored firmly into shoulders
  b.symMembrane(
    { dx: 4.2, y: 25, dz: 7 },
    { dx: 14.0, y: 40, dz: -6 },
    { dx: 4.4, y: 22, dz: -9 },
    { color: pal.plumageIndigo, edgeColor: pal.stormCyan, matIdx: 0, thickness: 1, steps: 24 }
  );
  b.symMembrane(
    { dx: 4.4, y: 23, dz: 4 },
    { dx: 11.5, y: 33, dz: -10 },
    { dx: 4.2, y: 19.5, dz: -8 },
    { color: pal.featherWhite, edgeColor: pal.roanSilver, matIdx: 0, thickness: 1, steps: 20 }
  );

  b.spineRel([
    { dx: 0, y: 23.0, dz: -13.5, rx: 1.7, ry: 1.6, rz: 1.9, color: pal.roanSilver },
    { dx: 0, y: 19.5, dz: -18.5, rx: 2.5, ry: 1.9, rz: 2.6, color: pal.plumageIndigo },
    { dx: 0, y: 16.5, dz: -21.2, rx: 2.8, ry: 1.5, rz: 2.3, color: pal.stormCyan },
  ], { matIdx: 0, stepsPerSeg: 12 });

  b.sculptFittedSaddle({
    yBack: 26,
    dzCenter: 0,
    barrelRx: 5.2,
    halfLen: 5,
    girthBottomY: 16,
    blanketHex: pal.blanket,
    trimHex: pal.talonGold,
    leatherHex: pal.leather,
    seatHex: pal.plumageIndigo,
    metalHex: pal.talonGold,
    stirrupDrop: 9,
  });
  b.sculptFittedBridleAndBreastcollar({
    pommelY: 29,
    pommelDz: 4,
    chestY: 20,
    chestDz: 14,
    chestRx: 4.6,
    girthY: 16,
    girthDz: 2,
    pollY: 38,
    pollDz: 15,
    muzzleY: 35,
    muzzleDz: 18,
    headRx: 2.3,
    muzzleRx: 1.7,
    strapHex: pal.leather,
    metalHex: pal.talonGold,
  });
}

/**
 * 17. `c6_mnt_nightshade_panther` (夜影黑豹)
 */
function sculptShadowPanther(b, spec) {
  const pal = spec.palette;
  const peltFn = b.coatColorFn({
    dorsalHex: pal.peltObsidian,
    midHex: pal.peltDusk,
    bellyHex: pal.peltSlate,
    spotHex: pal.rosetteViolet,
    yMin: 12,
    yMax: 25,
    band: 3,
    pattern: 'dapple',
  });

  b.sculptQuadrupedLimbs({
    dxFront: 3.6,
    dxHind: 3.9,
    shoulderY: 18,
    shoulderDz: 9.0,
    kneeY: 9,
    kneeDz: 9.8,
    frontFetlockY: 3,
    frontHoofDz: 9.5,
    hipY: 19,
    hipDz: -9.5,
    hockY: 9,
    hockDz: -12.5,
    hindFetlockY: 3,
    hindHoofDz: -10.5,
    upperR: 2.5,
    midR: 1.6,
    lowerR: 1.3,
    hoofR: 1.7,
    upperHex: pal.peltDusk,
    lowerHex: pal.peltObsidian,
    jointHex: pal.peltSlate,
    hoofHex: pal.peltObsidian,
    shoeHex: pal.clawIvory,
    isPaw: true,
  });

  b.spineRel([
    { dx: 0, y: 19.0, dz: 11.5, rx: 4.6, ry: 4.6, rz: 4.1 },
    { dx: 0, y: 20.2, dz: 6.5, rx: 5.0, ry: 5.1, rz: 4.9 },
    { dx: 0, y: 19.2, dz: -1.5, rx: 4.3, ry: 4.3, rz: 4.8 },
    { dx: 0, y: 20.0, dz: -9.5, rx: 4.8, ry: 4.8, rz: 4.8 },
  ], { matIdx: 0, stepsPerSeg: 18, colorFn: peltFn });

  b.spineRel([
    { dx: 0, y: 21.5, dz: 11.5, rx: 3.7, ry: 3.8, rz: 3.6, color: pal.peltDusk },
    { dx: 0, y: 24.5, dz: 16.5, rx: 3.6, ry: 3.3, rz: 3.5, color: pal.peltObsidian },
    { dx: 0, y: 23.0, dz: 20.8, rx: 2.5, ry: 2.2, rz: 2.5, color: pal.peltSlate },
  ], { matIdx: 0, stepsPerSeg: 14 });
  b.symBox(1, 21.5, 21.5, 2, 23, 22.5, pal.clawIvory, 1);
  b.boxRel(-0.6, 23, 22, 0.6, 24, 23, pal.amethyst, 0);

  b.sculptPointedEars({
    dxBase: 2.4,
    yBase: 27,
    dzBase: 16,
    height: 3,
    splayDx: 1.0,
    tiltDz: -0.2,
    outerHex: pal.peltObsidian,
    innerHex: pal.amethyst,
    tipHex: pal.peltObsidian,
  });

  b.sculptDualToneEyes({
    dx: 2.2,
    y: 25,
    dz: 19,
    scleraHex: pal.eyeMoon,
    pupilHex: pal.peltObsidian,
    forwardGaze: true,
  });

  b.spineRel([
    { dx: 0, y: 19.5, dz: -13.5, rx: 1.6, ry: 1.6, rz: 2.1, color: pal.peltObsidian },
    { dx: 0, y: 13.5, dz: -18.5, rx: 1.5, ry: 1.5, rz: 2.2, color: pal.peltDusk },
    { dx: 0, y: 9.0, dz: -23.0, rx: 1.4, ry: 1.4, rz: 2.0, color: pal.peltObsidian },
    { dx: 0, y: 10.5, dz: -25.2, rx: 1.3, ry: 1.3, rz: 1.6, color: pal.rosetteViolet },
  ], { matIdx: 0, stepsPerSeg: 14 });

  b.sculptFittedSaddle({
    yBack: 23,
    dzCenter: 0,
    barrelRx: 4.8,
    halfLen: 5,
    girthBottomY: 14,
    blanketHex: pal.rosetteViolet,
    trimHex: pal.silver,
    leatherHex: pal.leather,
    seatHex: pal.peltObsidian,
    metalHex: pal.amethyst,
    stirrupDrop: 8,
  });
  b.sculptFittedBridleAndBreastcollar({
    pommelY: 26,
    pommelDz: 4,
    chestY: 18,
    chestDz: 14,
    chestRx: 4.5,
    girthY: 14,
    girthDz: 2,
    pollY: 27,
    pollDz: 16,
    muzzleY: 23,
    muzzleDz: 21,
    headRx: 2.9,
    muzzleRx: 2.1,
    strapHex: pal.leather,
    metalHex: pal.silver,
  });
}

/**
 * 18. `c6_mnt_verdant_gel_familiar` (青胶魔宠)
 */
function sculptGelFamiliar(b, spec) {
  const pal = spec.palette;
  const gelFn = b.coatColorFn({
    dorsalHex: pal.gelHighlight,
    midHex: pal.gelMain,
    bellyHex: pal.gelDeep,
    spotHex: pal.bubble,
    yMin: 1,
    yMax: 21,
    band: 2,
    pattern: 'dapple',
  });

  b.ellipsoidRel(0, 6.0, 0, 8.8, 6.2, 8.6, gelFn, 0);
  const lobes = [
    [6.5, 0, 3.2],
    [-6.5, 0, 3.2],
    [0, 6.5, 3.2],
    [0, -6.5, 3.2],
    [5.0, 5.0, 2.8],
    [-5.0, 5.0, 2.8],
    [5.0, -5.0, 2.8],
    [-5.0, -5.0, 2.8],
  ];
  for (let i = 0; i < lobes.length; i += 1) {
    const [lx, lz, lr] = lobes[i];
    b.ellipsoidRel(lx, 2.2, lz, lr, 2.5, lr, pal.gelDeep, 0);
  }
  b.boxRel(-6, 0, -6, 6, 1.5, 6, pal.gelDeep, 0);

  b.spineRel([
    { dx: 0, y: 10.0, dz: 0, rx: 7.4, ry: 6.5, rz: 7.2 },
    { dx: 0, y: 15.8, dz: -0.5, rx: 5.5, ry: 5.0, rz: 5.4 },
    { dx: 0, y: 20.5, dz: -2.0, rx: 2.5, ry: 2.6, rz: 2.5, color: pal.gelHighlight },
  ], { matIdx: 0, stepsPerSeg: 14, colorFn: gelFn });

  b.symBox(4.5, 13, 1.5, 6, 16, 3, pal.coreCrystal, 1);
  b.boxRel(-1.2, 17.5, 1.5, 1.2, 20, 3, pal.coreCrystal, 1);
  b.symBox(3.5, 16.5, 3.2, 4.5, 17.5, 4.2, pal.bubble, 1);

  b.symBox(2, 12, 6.2, 3.2, 14.2, 7.4, pal.eyeDark, 1);
  b.symBox(2.5, 13.5, 6.4, 3.2, 14.2, 7.4, pal.bubble, 1);

  for (let a = 0; a < 28; a += 1) {
    const rad = (a / 28) * Math.PI * 2;
    const bx = Math.cos(rad) * 7.4;
    const bz = Math.sin(rad) * 7.2;
    b.boxRel(bx - 0.6, 8, bz - 0.6, bx + 0.6, 9.4, bz + 0.6, pal.leather, 1);
  }
  b.boxRel(-1.4, 7, 6.8, 1.4, 10.2, 8.2, pal.brass, 1);
}

/**
 * 19. `c6_mnt_amber_ooze_companion` (琥珀软泥宠)
 */
function sculptAmberOoze(b, spec) {
  const pal = spec.palette;
  const amberFn = b.coatColorFn({
    dorsalHex: pal.amberGold,
    midHex: pal.amberMain,
    bellyHex: pal.resinDark,
    spotHex: pal.sunSpark,
    yMin: 1,
    yMax: 23,
    band: 2,
    pattern: 'dapple',
  });

  b.ellipsoidRel(0, 5.5, 0, 8.6, 5.8, 9.0, amberFn, 0);
  b.symSpine([
    { dx: 6.0, y: 11.0, dz: 1.0, rx: 2.3, ry: 2.4, rz: 2.3, color: pal.amberMain },
    { dx: 7.6, y: 2.5, dz: 1.5, rx: 2.5, ry: 3.0, rz: 2.5, color: pal.resinDark },
  ], { matIdx: 0, stepsPerSeg: 12 });
  b.boxRel(-6, 0, -6, 6, 1.5, 6, pal.resinDark, 0);

  b.spineRel([
    { dx: 0, y: 9.5, dz: -0.5, rx: 7.0, ry: 6.2, rz: 7.0 },
    { dx: 0, y: 15.5, dz: 0.5, rx: 5.6, ry: 5.4, rz: 5.5 },
    { dx: 0, y: 21.0, dz: 1.5, rx: 3.4, ry: 3.6, rz: 3.4 },
    { dx: 0, y: 24.0, dz: -0.6, rx: 1.9, ry: 2.0, rz: 1.9, color: pal.sunSpark },
  ], { matIdx: 0, stepsPerSeg: 14, colorFn: amberFn });

  b.boxRel(-2, 16, -5.2, 2, 20, -3.5, pal.fossilLeaf, 1);
  b.symBox(3.5, 14.5, 3.2, 4.5, 15.6, 4.4, pal.sunSpark, 1);

  b.symBox(2, 14, 5.4, 3.2, 16.2, 6.5, pal.eyeDark, 1);
  b.symBox(2, 15.4, 5.5, 2.8, 16.2, 6.5, pal.sunSpark, 1);

  for (let a = 0; a < 28; a += 1) {
    const rad = (a / 28) * Math.PI * 2;
    const cx = Math.cos(rad) * 7.0;
    const cz = Math.sin(rad) * 7.0;
    b.boxRel(cx - 0.6, 8, cz - 0.6, cx + 0.6, 9.4, cz + 0.6, pal.copper, 1);
  }
  b.boxRel(-1.4, 6, 6.6, 1.4, 9.4, 8.2, pal.waxSeal, 1);
}

/**
 * 20. `c6_mnt_crystal_shell_crab` (晶壳小蟹)
 */
function sculptCrystalCrab(b, spec) {
  const pal = spec.palette;
  const shellFn = b.coatColorFn({
    dorsalHex: pal.shellLight,
    midHex: pal.shellMain,
    bellyHex: pal.shellDark,
    spotHex: pal.quartzPale,
    yMin: 4,
    yMax: 15,
    band: 2,
    pattern: 'scale',
  });

  b.ellipsoidRel(0, 7.5, -0.5, 8.2, 4.6, 6.8, shellFn, 0);
  b.boxRel(-4, 0, -3, 4, 4.5, 2, pal.shellDark, 0);

  const legZ = [3.0, -0.5, -4.0];
  for (let i = 0; i < legZ.length; i += 1) {
    const lz = legZ[i];
    b.symSpine([
      { dx: 6.2, y: 7.0, dz: lz, rx: 1.5, ry: 1.5, rz: 1.5, color: pal.shellMain },
      { dx: 11.0, y: 8.4, dz: lz - 0.4, rx: 1.3, ry: 1.3, rz: 1.3, color: pal.shellLight },
      { dx: 12.4, y: 1.0, dz: lz - 0.6, rx: 1.25, ry: 1.3, rz: 1.25, color: pal.shellDark },
    ], { matIdx: 0, stepsPerSeg: 14 });
    b.symBox(11.5, 0, lz - 1.5, 13.2, 1.5, lz + 0.5, pal.shellDark, 0);
  }

  b.symSpine([
    { dx: 5.0, y: 6.8, dz: 4.8, rx: 1.7, ry: 1.7, rz: 1.7, color: pal.shellMain },
    { dx: 7.5, y: 6.2, dz: 8.5, rx: 2.4, ry: 2.1, rz: 2.7, color: pal.clawCoral },
    { dx: 5.5, y: 5.5, dz: 11.2, rx: 1.7, ry: 1.6, rz: 1.9, color: pal.quartzPale },
  ], { matIdx: 0, stepsPerSeg: 12 });
  b.symBox(6, 0, 7.8, 8.2, 5.2, 9.4, pal.clawCoral, 0);

  b.symBox(2, 9, 5.5, 3.2, 12.2, 6.6, pal.shellLight, 0);
  b.symBox(2, 11.5, 6.2, 3, 12.5, 7.2, pal.eyeDark, 1);

  b.spineRel([
    { dx: 0, y: 10.0, dz: -1.0, rx: 2.5, ry: 2.3, rz: 2.5, color: pal.crystalDeep },
    { dx: 0, y: 22.0, dz: -3.5, rx: 1.2, ry: 1.4, rz: 1.2, color: pal.quartzPale },
  ], { matIdx: 1, stepsPerSeg: 14 });
  b.symSpine([
    { dx: 3.0, y: 9.8, dz: -0.5, rx: 2.0, ry: 1.9, rz: 2.0, color: pal.crystalMain },
    { dx: 6.0, y: 19.2, dz: -2.5, rx: 1.15, ry: 1.25, rz: 1.15, color: pal.quartzPale },
  ], { matIdx: 1, stepsPerSeg: 14 });
  b.symSpine([
    { dx: 2.4, y: 9.2, dz: -3.8, rx: 1.7, ry: 1.7, rz: 1.7, color: pal.crystalDeep },
    { dx: 4.4, y: 16.2, dz: -7.0, rx: 1.15, ry: 1.2, rz: 1.15, color: pal.crystalMain },
  ], { matIdx: 1, stepsPerSeg: 12 });
}

/**
 * 21. `c6_mnt_merchant_four_wheel_wagon` (行商四轮车)
 */
function sculptCanvasCaravanWagon(b, spec) {
  const pal = spec.palette;
  const woodFn = b.coatColorFn({
    dorsalHex: pal.woodLight,
    midHex: pal.woodMain,
    bellyHex: pal.woodDark,
    spotHex: null,
    yMin: 6,
    yMax: 22,
    band: 4,
    pattern: 'plank',
  });

  b.sculptSpokedWheel({
    dxHub: 13,
    radius: 5,
    dzHub: 13,
    tireHex: pal.iron,
    rimHex: pal.woodDark,
    spokeHex: pal.woodLight,
    hubHex: pal.iron,
  });
  b.sculptSpokedWheel({
    dxHub: 13,
    radius: 6,
    dzHub: -12,
    tireHex: pal.iron,
    rimHex: pal.woodDark,
    spokeHex: pal.woodLight,
    hubHex: pal.iron,
  });

  b.boxRel(-13, 5, 11.5, 13, 7.5, 14.5, pal.woodDark, 0);
  b.boxRel(-13, 6, -13.5, 13, 8.5, -10.5, pal.woodDark, 0);
  b.boxRel(-9, 7, 11.5, 9, 10.5, 14.5, pal.iron, 1);
  b.boxRel(-9, 8, -13.5, 9, 10.5, -10.5, pal.iron, 1);
  b.boxRel(-2.5, 7, -14, 2.5, 9.5, 15, pal.woodDark, 0);

  b.boxRel(-10, 10, -19, 10, 11.5, 18, woodFn, 0);
  b.symBox(8.8, 11.5, -19, 10, 18.5, 13, woodFn, 0);
  b.boxRel(-9, 11.5, -19, 9, 17.5, -17.5, woodFn, 0);
  for (let dz = -17; dz <= 11; dz += 7) {
    b.symBox(9.5, 11, dz, 11, 19, dz + 1.4, pal.iron, 1);
  }

  b.boxRel(-9, 11.5, 14, 9, 16.5, 17, pal.woodDark, 0);
  b.boxRel(-9, 16.5, 14, 9, 18, 16.5, pal.leather, 1);
  b.boxRel(-8, 10, 18, 8, 11.5, 21, pal.woodMain, 0);
  b.boxRel(10, 10, 14, 11.5, 21, 15.5, pal.iron, 1);

  b.symBox(4, 8, 17.5, 5.5, 9.5, 28, pal.woodDark, 0);
  b.boxRel(-6, 8, 26.5, 6, 9.5, 28, pal.iron, 1);
  b.boxRel(-1.4, 0, 26, 1.4, 8.5, 27.5, pal.iron, 1);

  // Continuous 6-connected arched ribbed canvas tilt hood (longitudinal canvas strakes + 3 hoop ribs)
  for (let dx = -10; dx <= 10; dx += 1) {
    const archH = Math.round(Math.sqrt(Math.max(0, 108 - dx * dx)) * 1.05);
    const yTop = 18 + archH;
    const cHex = Math.abs(dx) <= 4 ? pal.canvasLight : pal.canvasMain;
    b.boxRel(dx - 0.4, 18, -18, dx + 0.4, yTop, 12, cHex, 0);
    for (const rDz of [-17, -3, 11]) {
      b.boxRel(dx - 0.4, yTop, rDz - 0.5, dx + 0.4, yTop + 0.9, rDz + 0.5, pal.canvasRib, 0);
    }
  }

  b.boxRel(-9, 11.5, -17, 9, 18.5, 11, pal.woodDark, 0);
  // Hanging brass storm lantern firmly bracketed to front canopy arch
  b.boxRel(9, 22, 11.5, 12.2, 24, 13.5, pal.iron, 1);
  b.boxRel(10.8, 18.5, 11.8, 12.2, 22.2, 13.2, pal.lanternGlow, 1);

  // Rear exterior cargo rack with coopered oak barrel & banded trade chest
  b.boxRel(-8, 10, -23, 8, 11.5, -18.5, pal.woodDark, 0);
  b.ellipsoidRel(-4, 13.2, -21, 2.7, 3.2, 2.5, pal.woodMain, 0);
  b.boxRel(1, 11, -23, 6, 16, -19.5, pal.leather, 1);
  b.boxRel(3, 13, -23.2, 4.4, 15, -22, pal.lanternGlow, 1);
}

/**
 * 22. `c6_mnt_ironclad_supply_cart` (铁篷补给车)
 */
function sculptIroncladSupplyWagon(b, spec) {
  const pal = spec.palette;
  const oakFn = b.coatColorFn({
    dorsalHex: pal.oakMain,
    midHex: pal.oakDark,
    bellyHex: pal.ironDark,
    spotHex: null,
    yMin: 8,
    yMax: 28,
    band: 4,
    pattern: 'plank',
  });

  b.sculptSpokedWheel({
    dxHub: 13,
    radius: 6,
    dzHub: 12,
    tireHex: pal.ironDark,
    rimHex: pal.ironMain,
    spokeHex: pal.oakLight,
    hubHex: pal.ironLight,
  });
  b.sculptSpokedWheel({
    dxHub: 13,
    radius: 6,
    dzHub: -12,
    tireHex: pal.ironDark,
    rimHex: pal.ironMain,
    spokeHex: pal.oakLight,
    hubHex: pal.ironLight,
  });

  b.boxRel(-13, 6, 10.5, 13, 8.5, 13.5, pal.ironDark, 1);
  b.boxRel(-13, 6, -13.5, 13, 8.5, -10.5, pal.ironDark, 1);
  b.boxRel(-9, 8, 10.5, 9, 10.5, 13.5, pal.ironMain, 1);
  b.boxRel(-9, 8, -13.5, 9, 10.5, -10.5, pal.ironMain, 1);
  b.boxRel(-3, 7, -15, 3, 10.5, 16, pal.ironDark, 1);

  b.boxRel(-10, 10, -18, 10, 11.5, 17, pal.ironDark, 1);
  b.symBox(8.8, 11.5, -18, 10, 23.5, 11.5, oakFn, 0);
  b.symBox(8.8, 24.5, -18, 10, 27.5, 11.5, pal.ironMain, 1);
  for (let dz = -18; dz <= 11; dz += 7) {
    b.symBox(8.8, 11, dz, 11, 27.5, dz + 1.4, pal.ironLight, 1);
  }

  b.boxRel(-9, 11.5, -17.2, 9, 27, 11, oakFn, 0);
  for (let dx = -10; dx <= 10; dx += 1) {
    const ry = 32 - Math.floor(Math.abs(dx) * 0.5);
    const mat = (Math.abs(dx) % 4) === 0 ? 1 : 0;
    const col = mat === 1 ? pal.ironLight : pal.ironMain;
    b.boxRel(dx - 0.4, Math.min(26, ry - 2), -19, dx + 0.4, ry, 12, col, mat);
  }
  b.boxRel(-1.2, 31.5, -19, 1.2, 33.2, 12, pal.brass, 1);

  b.boxRel(-9, 11.5, -18, 9, 28, -16.8, oakFn, 0);
  b.boxRel(-8, 19, -19, 8, 20.5, -17.5, pal.ironLight, 1);
  b.boxRel(-1.2, 17, -19.2, 1.2, 21, -18, pal.brass, 1);

  b.boxRel(-9, 11.5, 10.8, 9, 27, 12.2, pal.ironMain, 1);
  b.boxRel(-9, 11.5, 12.5, 9, 16, 16, pal.oakDark, 0);
  b.boxRel(-8.5, 16, 12.8, 8.5, 17.4, 15.6, pal.leather, 1);
  b.boxRel(-9, 11, 16.5, 9, 18, 18, pal.ironLight, 1);
  b.symBox(3, 8, 16.5, 4.5, 10.5, 26, pal.ironDark, 1);
  b.boxRel(-5, 8, 24.5, 5, 10.5, 26, pal.ironLight, 1);
  b.boxRel(-1.4, 0, 24, 1.4, 8.5, 25.5, pal.ironDark, 1);

  b.boxRel(-12.2, 23.5, 10.5, -9.2, 25.2, 12.2, pal.ironLight, 1);
  b.boxRel(-12.2, 19.8, 10.8, -10.8, 23.8, 12, pal.lanternGlow, 1);
}

/**
 * 23. `c6_mnt_aether_sky_skiff` (浮空魔导艇)
 */
function sculptAetherSkySkiff(b, spec) {
  const pal = spec.palette;
  const hullFn = b.coatColorFn({
    dorsalHex: pal.hullLight,
    midHex: pal.hullMain,
    bellyHex: pal.hullDark,
    spotHex: null,
    yMin: 6,
    yMax: 22,
    band: 4,
    pattern: 'plank',
  });

  b.symBox(6, 0, -16, 7.4, 1.5, 16, pal.iron, 1);
  b.symBox(6, 1, 15.5, 7.4, 4.5, 19, pal.iron, 1);
  b.symBox(6, 1, -15, 7.4, 8.5, -12.5, pal.iron, 1);
  b.symBox(6, 1, 10.5, 7.4, 8.5, 13, pal.iron, 1);
  b.boxRel(-6.5, 4, -14.5, 6.5, 5.5, -12.8, pal.iron, 1);
  b.boxRel(-6.5, 4, 10.8, 6.5, 5.5, 12.5, pal.iron, 1);

  for (let dz = -22; dz <= 25; dz += 1) {
    const t = (dz + 22) / 47;
    const profile = t < 0.7 ? Math.sin((t / 0.7) * Math.PI * 0.5) : Math.cos(((t - 0.7) / 0.3) * Math.PI * 0.5);
    const halfW = Math.max(1.5, Math.round(2 + profile * 7.5));
    const keelY = dz > 18 ? 7 + Math.round((dz - 18) * 0.7) : (dz < -17 ? 7 + Math.round((-17 - dz) * 0.5) : 7);
    const gunwaleY = dz < -10 ? 18 : (dz > 16 ? 16 + Math.round((dz - 16) * 0.4) : 16);

    b.boxRel(-Math.max(1, halfW - 1.2), keelY, dz - 0.4, Math.max(1, halfW - 1.2), Math.max(keelY + 2.5, gunwaleY - 2), dz + 0.4, hullFn, 0);
    b.symBox(Math.max(1, halfW - 2.2), keelY + 1, dz - 0.4, halfW, gunwaleY, dz + 0.4, hullFn, 0);
    b.symBox(halfW - 0.5, gunwaleY - 0.5, dz - 0.4, halfW + 0.3, gunwaleY + 0.4, dz + 0.4, pal.brass, 1);
  }
  b.boxRel(-1.2, 6, -18, 1.2, 8, 20, pal.brass, 1);
  b.boxRel(-1.2, 11.5, 23, 1.2, 21, 27, pal.brass, 1);

  b.boxRel(-7, 10, -20, 7, 13.5, -10, pal.hullDark, 0);
  b.boxRel(-1.2, 13, -11.5, 1.2, 19.5, -9.5, pal.brass, 1);
  b.boxRel(-2.2, 17, -9.8, 2.2, 21, -8.8, pal.hullLight, 0);
  b.setRel(0, 19, -8.8, pal.aetherBright, 1);
  b.boxRel(-6, 10, -2, 6, 12.5, 6, pal.hullLight, 0);

  // Twin glowing cyan-aether levitation outrigger pods on brass struts
  b.symBox(8.5, 12, -12, 14, 13.5, -9.5, pal.brass, 1);
  b.symBox(8.5, 12, 2, 14, 13.5, 4.5, pal.brass, 1);
  b.symSpine([
    { dx: 14.0, y: 13.0, dz: 7.5, rx: 2.1, ry: 2.1, rz: 2.3, color: pal.brass },
    { dx: 14.0, y: 13.0, dz: -4.0, rx: 2.7, ry: 2.7, rz: 4.2, color: pal.aetherCore },
    { dx: 14.0, y: 13.0, dz: -15.5, rx: 1.9, ry: 1.9, rz: 2.3, color: pal.aetherBright },
  ], { matIdx: 1, stepsPerSeg: 14 });

  // Lateral stabilizer trim vanes & connected overhead canopy
  b.symMembrane(
    { dx: 13.5, y: 14, dz: -3 },
    { dx: 18, y: 18, dz: -13 },
    { dx: 13.5, y: 12.5, dz: -13 },
    { color: pal.sailCloth, edgeColor: pal.brass, matIdx: 0, thickness: 1, steps: 16 }
  );
  b.symBox(6.5, 15.5, -8.5, 7.8, 30.5, -6.8, pal.brass, 1);
  b.symBox(6.5, 15.5, 6.8, 7.8, 30.5, 8.5, pal.brass, 1);
  for (let dx = -8; dx <= 8; dx += 1) {
    const cy = 31 - Math.floor((dx * dx) / 22);
    b.boxRel(dx - 0.5, cy - 1.2, -9, dx + 0.5, cy, 9, Math.abs(dx) === 8 ? pal.brass : pal.sailCloth, 0);
  }

  // Stern aether propulsion nozzle anchored into stern bulkhead
  b.boxRel(-3, 10.5, -24, 3, 16, -20.5, pal.brass, 1);
  b.boxRel(-2, 11.5, -25, 2, 15, -23.5, pal.aetherBright, 1);
}

/**
 * 24. `c6_mnt_snowfield_cargo_sled` (雪原货运橇)
 */
function sculptSnowfieldCargoSled(b, spec) {
  const pal = spec.palette;
  const pineFn = b.coatColorFn({
    dorsalHex: pal.pineLight,
    midHex: pal.pineMain,
    bellyHex: pal.pineDark,
    spotHex: pal.pineDark,
    yMin: 4,
    yMax: 22,
    band: 4,
    pattern: 'plank',
  });

  b.symBox(8, 0, -23, 9.4, 1.4, 17.5, pal.iron, 1);
  b.symBox(8, 1, -22, 9.4, 2.4, 17.5, pal.pineDark, 0);
  b.symSpine([
    { dx: 8.6, y: 1.5, dz: 17.0, rx: 1.3, ry: 1.3, rz: 1.6, color: pal.pineDark },
    { dx: 8.6, y: 6.0, dz: 23.0, rx: 1.25, ry: 1.3, rz: 1.5, color: pal.iron },
    { dx: 8.6, y: 12.5, dz: 25.0, rx: 1.2, ry: 1.25, rz: 1.4, color: pal.iron },
    { dx: 8.6, y: 13.5, dz: 21.5, rx: 1.2, ry: 1.2, rz: 1.4, color: pal.brass },
  ], { matIdx: 1, stepsPerSeg: 14 });

  for (let dz = -18; dz <= 14; dz += 8) {
    b.symBox(8, 2, dz, 9.4, 7.5, dz + 1.5, pal.pineDark, 0);
    b.boxRel(-9, 6, dz, 9, 7.5, dz + 1.5, pal.pineDark, 0);
  }
  b.boxRel(-9, 11, 17, 9, 12.5, 22.5, pal.pineDark, 0);
  b.boxRel(-8.8, 12, 23.8, 8.8, 13.5, 25.4, pal.iron, 1);

  b.boxRel(-9, 7, -19, 9, 8.5, 18, pineFn, 0);
  b.symBox(8.4, 8.5, -19, 9.5, 15.5, 17.5, pineFn, 0);
  b.boxRel(-9, 8.5, 16.8, 9, 16.5, 18.2, pal.pineDark, 0);

  b.symBox(7, 1.2, -25, 10, 3, -19.5, pal.pineDark, 0);
  b.symBox(8, 2.5, -21.5, 9.4, 21, -19.8, pal.pineDark, 0);
  b.boxRel(-9, 19.8, -22, 9, 21.2, -19.8, pal.leather, 1);

  for (let dx = -7; dx <= 7; dx += 1) {
    const camY = 18 - Math.floor((dx * dx) / 14);
    b.boxRel(dx - 0.4, 8.5, -11.5, dx + 0.4, camY, 9.5, pal.tarpMain, 0);
  }
  for (let dz = -8; dz <= 6; dz += 7) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const camY = 18 - Math.floor((dx * dx) / 14);
      b.boxRel(dx - 0.4, camY, dz - 0.5, dx + 0.4, camY + 0.8, dz + 0.5, pal.rope, 1);
    }
  }
  b.boxRel(-6, 8.5, -18, 6, 15, -13, pal.pineLight, 0);
  b.boxRel(-6, 11.8, -18.2, 6, 13.2, -12.8, pal.iron, 1);
  b.boxRel(-6, 8.5, 11, 6, 13, 16, pal.furRoll, 1);

  // Glowing brass frost-lantern firmly anchored into front right rail post
  b.boxRel(8.5, 14.5, 16.8, 11.2, 21.5, 18.5, pal.iron, 1);
  b.boxRel(9.8, 16.5, 18.2, 11.4, 20.2, 20.2, pal.brass, 1);
}

export const SCULPTOR_DISPATCH = Object.freeze({
  horse_saddle: sculptHorseSaddle,
  strider_bird: sculptStriderBird,
  antler_stag: sculptAntlerStag,
  pack_camel: sculptPackCamel,
  pack_yak: sculptPackYak,
  sand_lizard: sculptSandLizard,
  pet_wood_owl: sculptPetWoodOwl,
  pet_russet_fox: sculptPetRussetFox,
  pet_frost_wolf: sculptPetFrostWolf,
  pet_trail_hound: sculptPetTrailHound,
  pet_tabby_cat: sculptPetTabbyCat,
  pet_white_ermine: sculptPetWhiteErmine,
  barded_warhorse: sculptBardedWarhorse,
  magma_drake: sculptMagmaDrake,
  battle_ram: sculptBattleRam,
  storm_hippogriff: sculptStormHippogriff,
  shadow_panther: sculptShadowPanther,
  gel_familiar: sculptGelFamiliar,
  amber_ooze: sculptAmberOoze,
  crystal_crab: sculptCrystalCrab,
  canvas_caravan_wagon: sculptCanvasCaravanWagon,
  ironclad_supply_wagon: sculptIroncladSupplyWagon,
  aether_sky_skiff: sculptAetherSkySkiff,
  snowfield_cargo_sled: sculptSnowfieldCargoSled,
});
