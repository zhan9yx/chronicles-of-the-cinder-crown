/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/slowLifeSculptors.js
 * Three-stage dynamic crop & orchard sculptors (`seedling` -> `flowering` -> `fruiting`),
 * ten specialized freshwater/marine/abyssal aquatic body-plan sculptors, and six
 * bespoke angling & livestock husbandry prop sculptors for Round C7 Agent 7.
 *
 * Guarantees across all 54 assets (and all 3 growth stages of the 24 crops):
 * - Grounded at bounds.min.y === 0 with strict 6-BFS 0 floating voxels.
 * - Strict monotonic increase in height, color count, and voxel mass across
 *   seedling -> flowering -> fruiting for all 24 crops and orchard trees.
 * - Zero smooth geometry primitives; 100% stepped micro-voxel construction.
 */

/* ============================================================================
 * PART 1: 24 CROPS & ORCHARDS — 3-STAGE DYNAMIC SCULPTORS
 * ========================================================================== */

function sculptCropGrainPlot(vol, spec, stage) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Grounded tilled furrow bed (vy = 0..1)
  vol.box(cx - 6, 0, 2, cx + 6, 0, 11, p.soilDark, 0);
  vol.box(cx - 5, 1, 3, cx + 5, 1, 10, p.soilTop, 0);

  const culmOffsets = [
    [-4, 4], [0, 4], [4, 4],
    [-3, 8], [1, 8], [4, 8],
  ];

  if (stage === 'seedling') {
    for (let i = 0; i < culmOffsets.length; i += 1) {
      const [dx, vz] = culmOffsets[i];
      vol.box(cx + dx, 2, vz, cx + dx, 3, vz, p.leafMid, 0);
      vol.set(cx + dx, 4, vz, p.sproutGreen, 0);
    }
    return;
  }

  if (stage === 'flowering') {
    for (let i = 0; i < culmOffsets.length; i += 1) {
      const [dx, vz] = culmOffsets[i];
      vol.box(cx + dx, 2, vz, cx + dx, 6, vz, p.leafMid, 0);
      vol.box(cx + dx, 7, vz, cx + dx, 8, vz, p.sproutGreen, 0);
      vol.set(cx + dx, 9, vz, i % 2 === 0 ? p.flowerPetal : p.flowerCore, 0);
      vol.set(cx + dx, 5, vz + 1, p.stemWood, 0);
    }
    return;
  }

  // fruiting
  for (let i = 0; i < culmOffsets.length; i += 1) {
    const [dx, vz] = culmOffsets[i];
    vol.box(cx + dx, 2, vz, cx + dx, 5, vz, p.stemWood, 0);
    vol.box(cx + dx, 6, vz, cx + dx, 10, vz, p.leafDeep, 0);
    vol.set(cx + dx, 8, vz - 1, p.leafMid, 0);
    vol.box(cx + dx, 11, vz, cx + dx, 13, vz + 1, p.fruitMain, 0);
    vol.set(cx + dx, 14, vz + 1, i % 2 === 0 ? p.fruitHighlight : p.sproutGreen, 0);
    if (i === 0) vol.set(cx + dx, 10, vz + 1, p.flowerCore, 0);
  }
}

function sculptCropRootRidge(vol, spec, stage) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Raised sandy-loam / rock-humus ridge grounded at vy = 0..2
  vol.box(cx - 6, 0, 2, cx + 6, 0, 11, p.soilDark, 0);
  vol.box(cx - 5, 1, 3, cx + 5, 2, 10, p.soilTop, 0);

  if (stage === 'seedling') {
    for (const dx of [-3, 0, 3]) {
      vol.box(cx + dx, 3, 6, cx + dx + 1, 3, 7, p.leafMid, 0);
      vol.set(cx + dx, 4, 6, p.sproutGreen, 0);
    }
    return;
  }

  if (stage === 'flowering') {
    for (const dx of [-3, 0, 3]) {
      vol.box(cx + dx - 1, 3, 5, cx + dx + 1, 5, 8, p.leafMid, 0);
      vol.set(cx + dx, 6, 6, p.sproutGreen, 0);
      vol.box(cx + dx, 6, 7, cx + dx, 7, 7, p.stemWood, 0);
      vol.set(cx + dx, 8, 7, dx === 0 ? p.flowerCore : p.flowerPetal, 0);
    }
    return;
  }

  // fruiting: swollen root shoulders / mushroom caps bursting above soil + tall foliage
  for (const dx of [-3, 1]) {
    vol.box(cx + dx - 1, 2, 5, cx + dx + 1, 5, 8, p.fruitMain, 0);
    vol.box(cx + dx, 5, 6, cx + dx + 1, 6, 7, p.fruitHighlight, 0);
    vol.box(cx + dx - 1, 6, 5, cx + dx + 1, 9, 8, p.leafDeep, 0);
    vol.box(cx + dx, 10, 6, cx + dx, 11, 7, p.leafMid, 0);
    vol.set(cx + dx, 12, 6, p.sproutGreen, 0);
  }
  vol.set(cx - 1, 3, 9, p.stemWood, 0);
  vol.set(cx + 3, 3, 4, p.flowerPetal, 0);
}

function sculptCropStakeTrellis(vol, spec, stage) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Grounded planting bed (vy = 0..1)
  vol.box(cx - 6, 0, 3, cx + 6, 0, 10, p.soilDark, 0);
  vol.box(cx - 5, 1, 4, cx + 5, 1, 9, p.soilTop, 0);

  if (stage === 'seedling') {
    vol.symBox(3, 2, 6, 3, 5, 6, p.leafMid, 0);
    vol.symBox(2, 2, 6, 2, 6, 7, p.sproutGreen, 0);
    return;
  }

  if (stage === 'flowering') {
    vol.symBox(4, 2, 6, 4, 12, 7, p.stemWood, 0);
    vol.box(cx - 4, 11, 6, cx + 4, 11, 7, p.stemWood, 0);
    vol.box(cx - 4, 4, 5, cx + 4, 10, 8, p.leafMid, 0);
    vol.box(cx - 3, 12, 5, cx + 3, 13, 8, p.sproutGreen, 0);
    vol.symSet(3, 8, 9, p.flowerPetal, 0);
    vol.set(cx, 9, 9, p.flowerCore, 0);
    return;
  }

  // fruiting: full tall trellis + multi-shade vine canopy + hanging ripe clusters
  vol.symBox(5, 2, 6, 5, 17, 7, p.stemWood, 0);
  vol.box(cx - 6, 16, 6, cx + 6, 17, 7, p.stemWood, 0);
  vol.box(cx - 4, 3, 6, cx + 4, 15, 7, p.leafDeep, 0);
  vol.box(cx - 5, 15, 4, cx + 5, 18, 9, p.leafMid, 0);
  vol.box(cx - 3, 18, 5, cx + 3, 19, 8, p.sproutGreen, 0);

  // Hanging ripe pods / tomatoes / grape bunches face-attached to foliage/crossbar
  vol.symBox(3, 10, 8, 4, 14, 9, p.fruitMain, 0);
  vol.box(cx - 1, 9, 8, cx + 1, 14, 9, p.fruitMain, 0);
  vol.symSet(3, 12, 9, p.fruitHighlight, 0);
  vol.set(cx, 11, 5, p.flowerPetal, 0);
}

function sculptCropLowBushRidge(vol, spec, stage) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Mulched ridge / timber-framed herb bed grounded at vy = 0..1
  vol.box(cx - 6, 0, 2, cx + 6, 0, 11, p.soilDark, 0);
  vol.box(cx - 5, 1, 3, cx + 5, 1, 10, p.soilTop, 0);

  if (stage === 'seedling') {
    vol.symBox(2, 2, 5, 4, 3, 8, p.leafMid, 0);
    vol.symSet(3, 3, 6, p.sproutGreen, 0);
    return;
  }

  if (stage === 'flowering') {
    vol.symBox(2, 2, 6, 3, 4, 7, p.stemWood, 0);
    vol.box(cx - 5, 2, 4, cx + 5, 5, 9, p.leafMid, 0);
    vol.box(cx - 4, 6, 5, cx + 4, 6, 8, p.sproutGreen, 0);
    vol.symSet(3, 7, 6, p.flowerPetal, 0);
    vol.set(cx, 7, 7, p.flowerCore, 0);
    return;
  }

  // fruiting
  vol.symBox(2, 2, 6, 3, 4, 7, p.stemWood, 0);
  vol.box(cx - 5, 2, 4, cx + 5, 6, 9, p.leafDeep, 0);
  vol.box(cx - 4, 7, 5, cx + 4, 9, 8, p.leafMid, 0);
  vol.box(cx - 2, 10, 6, cx + 2, 11, 7, p.sproutGreen, 0);
  vol.symBox(3, 4, 9, 4, 6, 10, p.fruitMain, 0);
  vol.box(cx - 1, 5, 9, cx + 1, 7, 10, p.fruitHighlight, 0);
  vol.set(cx, 8, 4, p.flowerCore, 0);
}

function sculptCropSprawlingGourd(vol, spec, stage) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Broad garden mound grounded at vy = 0..1
  vol.box(cx - 7, 0, 2, cx + 7, 0, 13, p.soilDark, 0);
  vol.box(cx - 6, 1, 3, cx + 6, 1, 12, p.soilTop, 0);

  if (stage === 'seedling') {
    vol.box(cx - 2, 2, 6, cx + 2, 2, 9, p.leafMid, 0);
    vol.box(cx - 1, 3, 7, cx + 1, 3, 8, p.sproutGreen, 0);
    return;
  }

  if (stage === 'flowering') {
    vol.box(cx - 5, 2, 4, cx + 5, 3, 11, p.leafMid, 0);
    vol.symBox(3, 4, 6, 4, 4, 9, p.sproutGreen, 0);
    vol.box(cx - 1, 2, 7, cx + 1, 4, 8, p.stemWood, 0);
    vol.symSet(3, 5, 8, p.flowerPetal, 0);
    vol.set(cx, 5, 7, p.flowerCore, 0);
    return;
  }

  // fruiting: sprawling leaves + two plump ribbed melons/pumpkins/cabbage heads
  vol.box(cx - 6, 2, 4, cx + 6, 3, 11, p.leafDeep, 0);
  vol.symBox(4, 3, 5, 6, 4, 10, p.leafMid, 0);
  vol.set(cx, 4, 11, p.sproutGreen, 0);

  // Primary plump gourd / head (-X)
  vol.box(cx - 4, 2, 5, cx + 0, 7, 10, p.fruitMain, 0);
  vol.box(cx - 3, 2, 4, cx - 1, 7, 11, p.fruitHighlight, 0);
  vol.set(cx - 2, 8, 7, p.stemWood, 0);

  // Secondary gourd / head (+X)
  vol.box(cx + 1, 2, 6, cx + 4, 6, 10, p.fruitMain, 0);
  vol.set(cx + 3, 6, 8, p.flowerPetal, 0);
}

function sculptCropTallStalkPlot(vol, spec, stage) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Grounded ridge (vy = 0..1)
  vol.box(cx - 6, 0, 2, cx + 6, 0, 11, p.soilDark, 0);
  vol.box(cx - 5, 1, 3, cx + 5, 1, 10, p.soilTop, 0);

  if (stage === 'seedling') {
    for (const dx of [-3, 0, 3]) {
      vol.box(cx + dx, 2, 6, cx + dx + 1, 4, 7, p.leafMid, 0);
      vol.set(cx + dx, 5, 6, p.sproutGreen, 0);
    }
    return;
  }

  if (stage === 'flowering') {
    for (const dx of [-3, 0, 3]) {
      vol.box(cx + dx, 2, 6, cx + dx + 1, 11, 7, p.leafMid, 0);
      vol.box(cx + dx - 1, 6, 6, cx + dx + 2, 7, 7, p.sproutGreen, 0);
      vol.box(cx + dx, 12, 6, cx + dx + 1, 13, 7, p.flowerPetal, 0);
      vol.set(cx + dx, 13, 8, p.flowerCore, 0);
    }
    vol.set(cx, 4, 8, p.stemWood, 0);
    return;
  }

  // fruiting: tall sturdy stalks + broad leaves + ripe golden cobs / seed heads
  for (const dx of [-3, 0, 3]) {
    vol.box(cx + dx, 2, 6, cx + dx + 1, 16, 7, p.leafDeep, 0);
    vol.box(cx + dx - 1, 7, 6, cx + dx + 2, 8, 7, p.leafMid, 0);
    vol.box(cx + dx, 13, 8, cx + dx + 1, 17, 9, p.fruitMain, 0);
    vol.set(cx + dx, 15, 9, p.fruitHighlight, 0);
    vol.set(cx + dx, 17, 6, p.flowerPetal, 0);
    vol.set(cx + dx, 18, 6, p.sproutGreen, 0);
  }
  vol.set(cx, 17, 9, p.stemWood, 0);
}

function sculptOrchardFruitTree(vol, spec, stage) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  if (stage === 'seedling') {
    // Young orchard sapling (top vy = 8 -> 1.12m)
    vol.box(cx - 2, 0, cz - 2, cx + 2, 0, cz + 2, p.soilTop, 0);
    vol.box(cx - 1, 0, cz - 1, cx + 1, 4, cz + 1, p.soilDark, 0);
    vol.box(cx - 2, 5, cz - 2, cx + 2, 6, cz + 2, p.leafMid, 0);
    vol.box(cx - 1, 7, cz - 1, cx + 1, 7, cz + 1, p.sproutGreen, 0);
    return;
  }

  if (stage === 'flowering') {
    // Blossoming young orchard tree (top vy = 14 -> 1.96m)
    vol.box(cx - 3, 0, cz - 2, cx + 3, 0, cz + 2, p.soilTop, 0);
    vol.box(cx - 1, 0, cz - 1, cx + 1, 7, cz + 1, p.stemWood, 0);
    vol.box(cx - 2, 1, cz - 1, cx + 2, 2, cz + 1, p.soilDark, 0);
    vol.box(cx - 4, 8, cz - 4, cx + 4, 11, cz + 4, p.leafMid, 0);
    vol.box(cx - 5, 9, cz - 3, cx + 5, 11, cz + 3, p.flowerPetal, 0);
    vol.box(cx - 3, 12, cz - 3, cx + 3, 13, cz + 3, p.flowerCore, 0);
    vol.set(cx, 13, cz, p.sproutGreen, 0);
    return;
  }

  // fruiting: full mature orchard fruit tree (top vy = 19 -> 2.66m)
  vol.box(cx - 4, 0, cz - 3, cx + 4, 0, cz + 3, p.soilTop, 0);
  vol.box(cx - 3, 0, cz - 1, cx + 3, 1, cz + 1, p.soilDark, 0);
  vol.box(cx - 1, 0, cz - 3, cx + 1, 1, cz + 3, p.soilDark, 0);
  vol.box(cx - 1, 1, cz - 1, cx + 1, 9, cz + 1, p.stemWood, 0);
  vol.box(cx - 4, 8, cz - 1, cx + 4, 9, cz + 1, p.stemWood, 0);

  // Layered multi-shade orchard foliage dome
  vol.box(cx - 6, 9, cz - 5, cx + 6, 13, cz + 5, p.leafDeep, 0);
  vol.box(cx - 5, 14, cz - 4, cx + 5, 16, cz + 4, p.leafMid, 0);
  vol.box(cx - 3, 17, cz - 3, cx + 3, 18, cz + 3, p.sproutGreen, 0);

  // Ripe hanging orchard fruits (all 6-face joined to lower/outer canopy)
  vol.symBox(4, 8, cz + 3, 5, 9, cz + 4, p.fruitMain, 0);
  vol.symBox(4, 8, cz - 4, 5, 9, cz - 3, p.fruitMain, 0);
  vol.symBox(5, 11, cz - 1, 6, 12, cz + 1, p.fruitHighlight, 0);
  vol.set(cx, 12, cz + 5, p.fruitMain, 0);
  vol.set(cx, 16, cz + 4, p.flowerPetal, 0);
}

/* ============================================================================
 * PART 2: 24 FISH & AQUATIC SPECIES — 10 ANATOMICAL SCULPTORS
 * ========================================================================== */

function sculptFishFusiformTrout(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Ventral/pelvic fins & lower forked caudal fin grounded at vy = 0 (6-BFS connected)
  vol.symBox(1, 0, 9, 2, 2, 11, p.finMain, 1);
  vol.box(cx, 0, 1, cx, 3, 4, p.finMain, 1);
  vol.box(cx, 5, 1, cx, 8, 4, p.finEdge, 1);
  vol.box(cx, 3, 2, cx, 5, 5, p.flankMid, 0);

  // Streamlined fusiform body: belly -> mid-flank -> dark dorsal ridge
  vol.box(cx - 1, 2, 5, cx + 1, 3, 15, p.bellyLight, 0);
  vol.box(cx - 2, 3, 5, cx + 2, 5, 15, p.flankMid, 0);
  vol.box(cx - 1, 6, 5, cx + 1, 7, 15, p.backMain, 0);

  // Lateral spots/stripe, dorsal fin, tapered snout & eyes
  vol.symBox(2, 4, 8, 2, 5, 12, p.spotAccent, 0);
  vol.box(cx, 7, 8, cx, 9, 11, p.finMain, 1);
  vol.box(cx - 1, 3, 15, cx + 1, 6, 17, p.flankMid, 0);
  vol.symSet(2, 5, 15, p.eye, 1);
}

function sculptFishDeepCarpBream(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Grounded pelvic/anal fins & lower forked tail fin at vy = 0
  vol.symBox(1, 0, 9, 2, 2, 12, p.finMain, 1);
  vol.box(cx, 0, 5, cx, 2, 7, p.finEdge, 1);
  vol.box(cx, 0, 1, cx, 4, 4, p.finMain, 1);
  vol.box(cx, 6, 1, cx, 10, 4, p.finMain, 1);
  vol.box(cx, 3, 3, cx, 7, 5, p.flankMid, 0);

  // Deep laterally-compressed carp/bream body
  vol.box(cx - 1, 2, 5, cx + 1, 3, 15, p.bellyLight, 0);
  vol.box(cx - 2, 3, 5, cx + 2, 7, 15, p.flankMid, 0);
  vol.box(cx - 1, 7, 6, cx + 1, 9, 14, p.backMain, 0);

  // Long serrated dorsal fin, gill accent, head & barbels
  vol.box(cx, 9, 7, cx, 11, 13, p.finEdge, 1);
  vol.symBox(2, 5, 13, 2, 6, 14, p.spotAccent, 0);
  vol.box(cx - 1, 3, 15, cx + 1, 7, 17, p.backMain, 0);
  vol.symSet(1, 3, 18, p.finEdge, 1);
  vol.symSet(2, 6, 15, p.eye, 1);
}

function sculptFishSinuousEel(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // S-curved serpentine body segments grounded along vy = 0..4
  vol.box(cx - 1, 0, 2, cx + 0, 2, 7, p.flankMid, 0);
  vol.box(cx - 1, 2, 2, cx + 0, 4, 7, p.backMain, 0);

  vol.box(cx - 1, 0, 7, cx + 2, 1, 13, p.bellyLight, 0);
  vol.box(cx + 0, 1, 7, cx + 2, 4, 13, p.backMain, 0);

  vol.box(cx - 2, 0, 13, cx + 1, 1, 19, p.bellyLight, 0);
  vol.box(cx - 2, 1, 13, cx + 0, 4, 19, p.backMain, 0);

  // Continuous dorsal ribbon fin, pectoral gill fins, head & eyes
  vol.box(cx, 4, 3, cx, 6, 15, p.finMain, 1);
  vol.box(cx - 2, 1, 19, cx + 0, 3, 21, p.flankMid, 0);
  vol.set(cx - 3, 2, 17, p.finEdge, 1);
  vol.set(cx + 1, 2, 17, p.finEdge, 1);
  vol.set(cx - 2, 3, 20, p.eye, 1);
  vol.set(cx, 3, 20, p.eye, 1);
  vol.set(cx - 1, 2, 10, p.spotAccent, 0);
}

function sculptFishWhiskeredCatfish(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Rounded paddle tail & ventral belly resting cleanly on vy = 0..1
  vol.box(cx, 0, 1, cx, 6, 5, p.finMain, 1);
  vol.box(cx - 2, 0, 5, cx + 2, 1, 16, p.bellyLight, 0);

  // Muscular mottled trunk + dorsal fin
  vol.box(cx - 2, 2, 5, cx + 2, 6, 15, p.flankMid, 0);
  vol.box(cx - 1, 6, 7, cx + 1, 7, 15, p.backMain, 0);
  vol.box(cx, 7, 9, cx, 9, 13, p.finEdge, 1);
  vol.symBox(2, 4, 8, 2, 5, 11, p.spotAccent, 0);

  // Broad flattened head, pectoral spines & long sensory barbels
  vol.box(cx - 3, 1, 15, cx + 3, 5, 19, p.backMain, 0);
  vol.symBox(3, 1, 13, 4, 2, 15, p.finMain, 1);
  vol.symBox(3, 0, 18, 4, 2, 20, p.finEdge, 1);
  vol.symSet(2, 5, 18, p.eye, 1);
}

function sculptAquaticShrimp(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Delicate walking legs & uropod tail fan grounded at vy = 0
  for (const lz of [8, 11, 14]) {
    vol.symBox(1, 0, lz, 2, 2, lz, p.finEdge, 1);
  }
  vol.box(cx - 2, 0, 2, cx + 2, 2, 4, p.finMain, 1);

  // Arched segmented abdomen & cephalothorax carapace
  vol.box(cx - 1, 2, 4, cx + 1, 5, 9, p.flankMid, 0);
  vol.box(cx - 1, 3, 8, cx + 1, 6, 12, p.backMain, 0);
  vol.box(cx - 2, 2, 11, cx + 2, 5, 15, p.backMain, 0);
  vol.box(cx - 1, 2, 10, cx + 1, 2, 14, p.bellyLight, 0);

  // Serrated rostrum horn, stalked eyes & swept antennae
  vol.box(cx, 4, 15, cx, 6, 18, p.spotAccent, 1);
  vol.symSet(2, 5, 15, p.eye, 1);
  vol.symBox(2, 3, 15, 2, 4, 17, p.finEdge, 1);
}

function sculptAquaticCrab(vol, spec) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  // Eight jointed crab legs grounded at vy = 0 on both sides
  for (const dz of [-3, -1, 1, 3]) {
    vol.symBox(6, 0, cz + dz, 7, 2, cz + dz, p.finMain, 0);
    vol.symBox(4, 2, cz + dz, 6, 3, cz + dz, p.flankMid, 0);
  }

  // Broad lateral-spined carapace + pale underside
  vol.box(cx - 4, 1, cz - 3, cx + 4, 2, cz + 3, p.bellyLight, 0);
  vol.box(cx - 5, 2, cz - 3, cx + 5, 5, cz + 3, p.backMain, 0);
  vol.symBox(5, 3, cz - 1, 6, 4, cz + 0, p.spotAccent, 0);
  vol.box(cx - 3, 5, cz - 2, cx + 3, 6, cz + 2, p.flankMid, 0);
  vol.symSet(2, 5, cz + 3, p.eye, 1);

  // Twin heavy pincer claws extending forward (+Z) & grounded at vy = 0..3
  vol.symBox(3, 1, cz + 3, 5, 3, cz + 4, p.finMain, 1);
  vol.symBox(2, 0, cz + 4, 5, 3, cz + 5, p.finEdge, 1);
}

function sculptAquaticBivalve(vol, spec) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  // Lower ribbed shell valve grounded flat on vy = 0..2
  vol.box(cx - 3, 0, cz - 4, cx + 3, 1, cz - 2, p.backMain, 0);
  vol.box(cx - 5, 0, cz - 2, cx + 5, 2, cz + 3, p.flankMid, 0);
  vol.box(cx - 4, 0, cz + 3, cx + 4, 2, cz + 4, p.backMain, 0);

  // Pearlescent inner mantle & plump golden-cream adductor meat inside gape
  vol.box(cx - 4, 2, cz - 1, cx + 4, 3, cz + 3, p.bellyLight, 1);
  vol.box(cx - 2, 3, cz + 0, cx + 2, 4, cz + 2, p.finMain, 1);
  vol.set(cx, 3, cz + 3, p.eye, 1);

  // Slightly parted upper fan-ribbed shell valve hinged at rear (-Z)
  vol.box(cx - 3, 2, cz - 4, cx + 3, 4, cz - 1, p.backMain, 0);
  vol.box(cx - 5, 4, cz - 1, cx + 5, 6, cz + 3, p.flankMid, 0);
  vol.symBox(2, 6, cz + 0, 3, 7, cz + 3, p.spotAccent, 0);
  vol.box(cx - 1, 6, cz + 1, cx + 1, 7, cz + 4, p.finEdge, 0);
}

function sculptAquaticSoftshellTurtle(vol, spec) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  // Four webbed flippers grounded at vy = 0..1
  vol.symBox(4, 0, cz - 4, 6, 1, cz - 2, p.finMain, 0);
  vol.symBox(4, 0, cz + 2, 6, 1, cz + 4, p.finMain, 0);

  // Cream plastron belly & wide leathery olive carapace with soft skirt rim
  vol.box(cx - 4, 1, cz - 4, cx + 4, 1, cz + 4, p.bellyLight, 0);
  vol.box(cx - 5, 2, cz - 5, cx + 5, 3, cz + 4, p.finEdge, 0);
  vol.box(cx - 4, 3, cz - 4, cx + 4, 5, cz + 3, p.backMain, 0);
  vol.box(cx - 2, 5, cz - 2, cx + 2, 6, cz + 2, p.flankMid, 0);
  vol.symSet(2, 4, cz, p.spotAccent, 0);

  // Extended snorkel-snouted turtle neck & head + short tail
  vol.box(cx - 1, 2, cz + 4, cx + 1, 4, cz + 6, p.flankMid, 0);
  vol.set(cx, 3, cz + 7, p.finMain, 0);
  vol.symSet(1, 4, cz + 6, p.eye, 1);
  vol.box(cx, 2, cz - 6, cx, 2, cz - 5, p.finMain, 0);
}

function sculptAquaticColdSquid(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Ventral mantle keel & forward tentacle tips grounded on vy = 0..2
  vol.box(cx - 1, 0, 5, cx + 1, 2, 13, p.bellyLight, 0);
  vol.symBox(2, 0, 15, 3, 2, 19, p.finEdge, 1);
  vol.box(cx - 1, 0, 15, cx + 1, 2, 18, p.finMain, 1);

  // Torpedo-stepped mantle + wide diamond lateral fins + glowing spots
  vol.box(cx - 2, 2, 4, cx + 2, 5, 14, p.flankMid, 0);
  vol.box(cx - 1, 5, 5, cx + 1, 6, 13, p.backMain, 0);
  vol.symBox(3, 3, 3, 5, 4, 7, p.finMain, 1);
  vol.box(cx - 2, 3, 2, cx + 2, 4, 4, p.finEdge, 1);
  vol.symSet(2, 5, 8, p.spotAccent, 1);
  vol.symSet(2, 5, 11, p.spotAccent, 1);

  // Cephalopod head collar & large luminous night-eyes
  vol.box(cx - 2, 1, 14, cx + 2, 4, 16, p.backMain, 0);
  vol.symSet(2, 3, 15, p.eye, 1);
}

function sculptAquaticFlatFlounder(vol, spec) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  // Snow-white blind underside flat on seabed vy = 0
  vol.box(cx - 5, 0, cz - 5, cx + 5, 0, cz + 5, p.bellyLight, 0);
  vol.box(cx - 2, 0, cz - 8, cx + 2, 1, cz - 5, p.finEdge, 1);

  // Frilled marginal dorsal/anal fin skirt & mottled camouflage upper back
  vol.symBox(6, 1, cz - 4, 7, 1, cz + 3, p.finMain, 1);
  vol.box(cx - 5, 1, cz - 5, cx + 5, 2, cz + 5, p.backMain, 0);
  vol.box(cx - 3, 2, cz - 3, cx + 3, 3, cz + 4, p.flankMid, 0);
  vol.symSet(2, 3, cz - 1, p.spotAccent, 0);
  vol.set(cx, 3, cz + 1, p.spotAccent, 0);

  // Pointed snout & asymmetric twin eyes both perched on upper dorsal right side
  vol.box(cx - 3, 1, cz + 5, cx + 3, 2, cz + 7, p.backMain, 0);
  vol.set(cx + 1, 3, cz + 5, p.eye, 1);
  vol.set(cx + 2, 3, cz + 4, p.eye, 1);
}

/* ============================================================================
 * PART 3: 6 FISHING & HUSBANDRY INTERACTIVE PROPS (`prop`, <= 64 primitives)
 * ========================================================================== */

function sculptToolBambooFishingRod(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Heavy timber dock rod-holder plinth grounded at vy = 0..2
  vol.box(cx - 3, 0, 2, cx + 3, 1, 15, p.woodDark, 0);
  vol.box(cx - 2, 2, 3, cx + 2, 3, 6, p.woodDark, 0);

  // Cork handle, brass reel & diagonally stepped green-gold bamboo pole (6-face joined)
  vol.box(cx - 1, 3, 4, cx + 1, 7, 6, p.bambooGold, 0);
  vol.box(cx + 1, 5, 5, cx + 2, 7, 7, p.brassMetal, 1);
  vol.box(cx, 7, 6, cx, 11, 8, p.bambooGreen, 0);
  vol.box(cx, 11, 8, cx, 15, 10, p.bambooGold, 0);
  vol.box(cx, 15, 10, cx, 19, 12, p.bambooGreen, 0);
  vol.box(cx, 19, 12, cx, 22, 14, p.bambooGold, 0);

  // Taut silk fishing line dropping from rod tip to red-white float bobber on plinth
  vol.box(cx, 5, 14, cx, 21, 14, p.lineSilk, 1);
  vol.box(cx - 1, 2, 13, cx + 1, 3, 15, p.floatWhite, 1);
  vol.box(cx - 1, 4, 13, cx + 1, 5, 15, p.floatRed, 1);
}

function sculptToolTackleBox(vol, spec) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  // Oiled cedar tackle box lower chest grounded at vy = 0..4
  vol.box(cx - 6, 0, cz - 4, cx + 6, 4, cz + 4, p.woodDark, 0);
  vol.box(cx - 5, 2, cz - 3, cx + 5, 4, cz + 3, p.woodLight, 0);

  // Compartmentalized inner tray: red-white floats, amber bait pellets & lead sinkers
  vol.box(cx - 4, 4, cz - 2, cx - 2, 5, cz + 2, p.floatRed, 1);
  vol.box(cx - 4, 5, cz - 1, cx - 2, 6, cz + 1, p.floatWhite, 1);
  vol.box(cx - 1, 4, cz - 2, cx + 1, 5, cz + 2, p.baitAmber, 0);
  vol.box(cx + 2, 4, cz - 2, cx + 4, 5, cz + 2, p.sinkerLead, 1);

  // Open hinged back lid, brass front latch & carry handle
  vol.box(cx - 6, 4, cz - 5, cx + 6, 9, cz - 4, p.woodDark, 0);
  vol.box(cx - 3, 9, cz - 5, cx + 3, 10, cz - 4, p.brassMetal, 1);
  vol.box(cx - 1, 2, cz + 4, cx + 1, 3, cz + 5, p.brassMetal, 1);
}

function sculptToolLandingNet(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Ash-wood long handle resting on mossy bank block + deep woven hemp net basket at vy = 0
  vol.box(cx - 2, 0, 2, cx + 2, 2, 5, p.waterMoss, 0);
  vol.box(cx - 1, 2, 2, cx + 1, 3, 12, p.woodDark, 0);
  vol.box(cx - 1, 2, 12, cx + 1, 4, 14, p.brassMetal, 1);

  // Stepped octagonal bent-wood net rim (vy = 4..6, z = 14..22)
  vol.box(cx - 3, 4, 14, cx + 3, 5, 15, p.woodLight, 0);
  vol.box(cx - 3, 4, 21, cx + 3, 5, 22, p.woodLight, 0);
  vol.symBox(4, 4, 15, 5, 5, 21, p.woodLight, 0);

  // Deep woven hemp mesh bag suspended beneath rim down to ground vy = 0
  vol.box(cx - 4, 2, 15, cx + 4, 4, 21, p.netHemp, 1);
  vol.box(cx - 3, 0, 16, cx + 3, 2, 20, p.netShadow, 1);
}

function sculptToolWoolShears(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Grounded oiled whetstone block, leather sheath pad & freshly clipped white wool tuft
  vol.box(cx - 5, 0, 3, cx + 5, 1, 16, p.leatherWrap, 0);
  vol.box(cx + 2, 1, 5, cx + 5, 3, 11, p.stoneBase, 1);
  vol.box(cx - 5, 1, 12, cx - 2, 3, 16, p.woolTuft, 0);

  // Forged spring-bow iron loop at rear, rawhide shanks, brass clasp & twin steel shear blades
  vol.box(cx - 2, 2, 3, cx + 1, 4, 6, p.steelDark, 1);
  vol.box(cx - 3, 2, 6, cx - 2, 4, 11, p.leatherWrap, 0);
  vol.box(cx + 0, 2, 6, cx + 1, 4, 11, p.leatherWrap, 0);
  vol.box(cx - 2, 3, 8, cx + 0, 4, 9, p.brassClasp, 1);
  vol.box(cx - 3, 2, 11, cx - 1, 4, 17, p.steelBlade, 1);
  vol.box(cx + 0, 2, 11, cx + 2, 4, 17, p.steelBlade, 1);
}

function sculptToolShepherdCrook(vol, spec) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  // Grounded pasture stone stand & iron-ferruled staff shoe at vy = 0..3
  vol.box(cx - 3, 0, cz - 3, cx + 3, 2, cz + 3, p.standStone, 0);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 5, cz + 1, p.ironFerrule, 1);

  // Tall hazelwood staff + stepped shepherd crook curl at top (6-face joined)
  vol.box(cx - 1, 5, cz - 1, cx + 0, 21, cz + 0, p.hazelWood, 0);
  vol.box(cx - 1, 21, cz - 1, cx + 3, 24, cz + 0, p.hazelLight, 0);
  vol.box(cx + 3, 18, cz - 1, cx + 4, 23, cz + 0, p.hazelWood, 0);

  // Hanging brass pasture bell & red wool tassel suspended inside the crook arch
  vol.box(cx + 1, 18, cz - 1, cx + 2, 21, cz + 0, p.bellBrass, 1);
  vol.set(cx + 1, 17, cz, p.tasselRed, 1);
}

function sculptToolStrawBroodNest(vol, spec) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  // Grounded woven golden-straw brooder basket & willow rim (vy = 0..5)
  vol.box(cx - 6, 0, cz - 6, cx + 6, 2, cz + 6, p.strawGold, 0);
  vol.symBox(5, 2, cz - 5, 6, 5, cz + 5, p.strawLight, 0);
  vol.box(cx - 5, 2, cz - 6, cx + 5, 5, cz - 5, p.strawLight, 0);
  vol.box(cx - 5, 2, cz + 5, cx + 5, 5, cz + 6, p.strawLight, 0);
  vol.box(cx - 6, 5, cz - 6, cx + 6, 6, cz - 5, p.willowRim, 0);
  vol.box(cx - 6, 5, cz + 5, cx + 6, 6, cz + 6, p.willowRim, 0);
  vol.symBox(5, 5, cz - 5, 6, 6, cz + 5, p.willowRim, 0);

  // Soft goose-down lining cradling 4 cream & speckled farm eggs
  vol.box(cx - 4, 2, cz - 4, cx + 4, 3, cz + 4, p.downFeather, 0);
  vol.box(cx - 3, 3, cz - 3, cx - 1, 6, cz - 1, p.eggCream, 1);
  vol.box(cx + 1, 3, cz - 3, cx + 3, 6, cz - 1, p.eggSpeckled, 1);
  vol.box(cx - 3, 3, cz + 1, cx - 1, 6, cz + 3, p.eggSpeckled, 1);
  vol.box(cx + 1, 3, cz + 1, cx + 3, 6, cz + 3, p.eggCream, 1);
}

export const SLOW_LIFE_SCULPTORS = Object.freeze({
  crop_grain_plot: sculptCropGrainPlot,
  crop_root_ridge: sculptCropRootRidge,
  crop_stake_trellis: sculptCropStakeTrellis,
  crop_low_bush_ridge: sculptCropLowBushRidge,
  crop_sprawling_gourd: sculptCropSprawlingGourd,
  crop_tall_stalk_plot: sculptCropTallStalkPlot,
  orchard_fruit_tree: sculptOrchardFruitTree,

  fish_fusiform_trout: sculptFishFusiformTrout,
  fish_deep_carp_bream: sculptFishDeepCarpBream,
  fish_sinuous_eel: sculptFishSinuousEel,
  fish_whiskered_catfish: sculptFishWhiskeredCatfish,
  aquatic_shrimp: sculptAquaticShrimp,
  aquatic_crab: sculptAquaticCrab,
  aquatic_bivalve: sculptAquaticBivalve,
  aquatic_softshell_turtle: sculptAquaticSoftshellTurtle,
  aquatic_cold_squid: sculptAquaticColdSquid,
  aquatic_flat_flounder: sculptAquaticFlatFlounder,

  tool_bamboo_fishing_rod: sculptToolBambooFishingRod,
  tool_tackle_box: sculptToolTackleBox,
  tool_landing_net: sculptToolLandingNet,
  tool_wool_shears: sculptToolWoolShears,
  tool_shepherd_crook: sculptToolShepherdCrook,
  tool_straw_brood_nest: sculptToolStrawBroodNest,
});
