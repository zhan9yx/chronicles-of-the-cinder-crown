/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/colossiObservatoriesAndShrines.js
 * 20 Micro-voxel sculptors and descriptors:
 * - Group 2 (10): Summit Observatories, Ancient Mine/Aqueduct Works & Colossus Guardians (`fam_c10_colossus_and_works`)
 * - Group 3 (10): Folk Roadside Shrines, Prayer Pavilions & Pilgrimage Relics (`fam_c10_folk_wayshrines`)
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril, zero smooth primitives.
 */

import {
  MAT_EMISSIVE,
  stampWildernessRuinGround,
  stampRuinBuildingSkirt,
  stampRuinedMasonryShell,
  carveRuinedPortal,
  stampShrineOfferings,
  createRuinOrShrineDescriptor,
} from './ruinVoxelEngine.js';
import { upgradePart1Entry } from './mastercraftPart1.js';
import { upgradePart2Entry } from './mastercraftPart2.js';

/* ============================================================================
 * Group 2: 10 Summit Observatories, Ancient Works & Colossus Guardians
 * ========================================================================== */

function sculptSummitBrassObservatory(vol, pal) {
  const k = vol.k;
  const bVy = vol.foundationVoxels;
  stampRuinBuildingSkirt(vol, 7, 7, 28, 28, pal);
  stampRuinedMasonryShell(vol, 8, bVy, 8, 27, bVy + 15, 27, pal, { wallThick: 2, jaggedTop: false });
  // Star-degree parapet bollards + multi-frame tarnished-brass & verdigris-bronze armillary observatory
  vol.box(8, bVy + 15, 8, 27, bVy + 16, 27, pal.stonePale);
  for (const [bx, bz] of [[9, 9], [26, 9], [9, 26], [26, 26]]) {
    vol.box(bx, bVy + 17, bz, bx, bVy + 18, bz, pal.sandstoneWarm);
    vol.set(bx, bVy + 19, bz, pal.candleGlow, MAT_EMISSIVE);
  }
  vol.box(14, bVy + 17, 14, 21, bVy + 19, 21, pal.stoneDark);
  // Outer brass meridian frame + perpendicular verdigris equatorial band + diagonal sighting alidade
  vol.box(12, bVy + 20, 17, 23, bVy + 26, 18, pal.brassTarnished);
  vol.box(17, bVy + 20, 12, 18, bVy + 26, 23, pal.bronzeVerdigris);
  vol.box(14, bVy + 21, 14, 21, bVy + 25, 21, 0);
  vol.box(13, bVy + 22, 13, 22, bVy + 23, 22, pal.bronzeVerdigris);
  vol.box(15, bVy + 22, 15, 20, bVy + 23, 20, 0);
  vol.fineBox(17 * k, (bVy + 19) * k, 17 * k, 18 * k - 1, (bVy + 27) * k - 1, 18 * k - 1, pal.brassTarnished);
  vol.set(17, bVy + 23, 17, pal.crystalGlow, MAT_EMISSIVE);
  carveRuinedPortal(vol, 27, 2, 17, bVy, pal, 1);
}

function sculptHeadlessShieldColossus(vol, pal) {
  const k = vol.k;
  stampWildernessRuinGround(vol, 11, 11, 8, 8, pal, 22);
  // Stepped pedestal + articulated greaves, breastplate, waist tassets, cloak drapery folds & tower shield
  vol.box(7, 1, 7, 15, 3, 15, pal.stoneDark);
  vol.box(8, 4, 9, 10, 10, 12, pal.stoneMid);
  vol.box(12, 4, 9, 14, 10, 12, pal.stoneMid);
  vol.fineBox(8 * k, 7 * k, 12 * k, 10 * k + k - 1, 8 * k - 1, 12 * k + 1, pal.stonePale);
  vol.fineBox(12 * k, 7 * k, 12 * k, 14 * k + k - 1, 8 * k - 1, 12 * k + 1, pal.stonePale);
  // Armored torso breastplate + waist tasset plates + fractured headless neck socket
  vol.box(7, 11, 9, 15, 18, 13, pal.stonePale);
  vol.fineBox(8 * k, 13 * k, 13 * k, 11 * k - 1, 17 * k - 1, 13 * k + 2, pal.sandstoneWarm);
  vol.fineBox(12 * k, 13 * k, 13 * k, 15 * k - 1, 17 * k - 1, 13 * k + 2, pal.sandstoneWarm);
  vol.fineBox(8 * k, 10 * k, 13 * k, 10 * k, 11 * k + 1, 13 * k + 1, pal.stoneDark);
  vol.fineBox(13 * k, 10 * k, 13 * k, 15 * k, 11 * k + 1, 13 * k + 1, pal.stoneDark);
  vol.fineBox(10 * k, 18 * k, 10 * k, 13 * k - 1, 18 * k + 2, 12 * k + 1, pal.crackShadow);
  // Vertical cloak drapery folds down rear (-Z) & mossy pauldrons
  for (const fx of [8 * k, 10 * k + 2, 13 * k]) {
    vol.fineBox(fx, 5 * k, 8 * k - 2, fx + 2, 17 * k, 9 * k - 1, pal.stoneMid);
  }
  vol.box(6, 16, 8, 8, 19, 13, pal.mossMid);
  vol.box(14, 16, 8, 16, 19, 13, pal.mossDeep);
  // Two-handed carved stone tower shield with beveled border, cross-rib & brass boss
  vol.box(9, 3, 14, 13, 14, 14, pal.sandstoneWarm);
  vol.fineBox(9 * k, 3 * k, 14 * k + k, 14 * k - 1, 15 * k - 1, 14 * k + k, pal.stoneMid);
  vol.fineClear(10 * k, 4 * k, 14 * k + k, 13 * k - 1, 14 * k - 1, 14 * k + k);
  vol.box(11, 5, 14, 11, 12, 14, pal.lichenGold);
  vol.set(11, 10, 14, pal.brassTarnished);
}

function sculptWingedLionGuardian(vol, pal) {
  stampWildernessRuinGround(vol, 11, 13, 8, 10, pal, 23);
  vol.box(6, 1, 5, 16, 3, 21, pal.stoneDark);
  // Crouching sandstone lion body, forepaws, weathered mane & twin stepped stone wings
  vol.box(8, 4, 7, 14, 9, 16, pal.sandstoneWarm);
  vol.box(8, 4, 17, 10, 5, 20, pal.stonePale);
  vol.box(12, 4, 17, 14, 5, 20, pal.stonePale);
  vol.box(8, 9, 14, 14, 14, 18, pal.sandstoneWarm);
  // Stepped feathered stone wings flanking back
  for (let step = 0; step < 5; step += 1) {
    vol.box(7, 8 + step, 8 + step, 7, 11 + step, 12, pal.stonePale);
    vol.box(15, 8 + step, 8 + step, 15, 11 + step, 12, pal.stonePale);
  }
  vol.box(6, 3, 18, 7, 5, 20, pal.mossMid);
  vol.set(6, 5, 19, pal.fruitAppleRed);
}

function sculptAbandonedMinecartTrack(vol, pal) {
  const k = vol.k;
  stampWildernessRuinGround(vol, 12, 12, 9, 9, pal, 24);
  // Timber-shored collapsed stone mine adit portal at North (-Z)
  vol.box(7, 1, 4, 17, 10, 8, pal.stoneBasalt);
  vol.box(8, 1, 8, 9, 8, 9, pal.timberDark);
  vol.box(15, 1, 8, 16, 8, 9, pal.timberDark);
  vol.box(8, 8, 8, 16, 9, 9, pal.timberAged);
  vol.box(10, 1, 8, 14, 5, 8, pal.crackShadow);
  // Fine-sculpted wooden cross-ties (sleepers) & twin narrow raised rusted-iron rails
  for (let vz = 9; vz <= 20; vz += 2) {
    vol.fineBox(9 * k, k, vz * k + 1, 16 * k - 1, k + 1, vz * k + 3, pal.timberAged);
  }
  vol.fineBox(10 * k + 1, k, 9 * k, 10 * k + 2, k + 3, 21 * k - 1, pal.ironRusted);
  vol.fineBox(14 * k + 1, k, 9 * k, 14 * k + 2, k + 3, 21 * k - 1, pal.ironRusted);
  // Detailed riveted iron ore cart with 4 flanged wheels, hollow tub & spilled glowing veinsilver ore
  vol.fineBox(11 * k, k + 3, 13 * k + 1, 12 * k, 2 * k + 2, 14 * k + 1, pal.stoneBasalt);
  vol.fineBox(15 * k, k + 3, 13 * k + 1, 16 * k, 2 * k + 2, 14 * k + 1, pal.stoneBasalt);
  vol.fineBox(11 * k, k + 3, 16 * k + 1, 12 * k, 2 * k + 2, 17 * k + 1, pal.stoneBasalt);
  vol.fineBox(15 * k, k + 3, 16 * k + 1, 16 * k, 2 * k + 2, 17 * k + 1, pal.stoneBasalt);
  vol.box(11, 2, 13, 16, 5, 17, pal.ironRusted);
  vol.fineClear(11 * k + 2, 3 * k + 1, 13 * k + 2, 16 * k + 1, 6 * k - 1, 17 * k + 1);
  vol.fineBox(12 * k, 3 * k + 1, 14 * k, 15 * k, 4 * k + 2, 16 * k, pal.bronzeVerdigris);
  vol.set(16, 1, 15, pal.crystalGlow, MAT_EMISSIVE);
  vol.set(17, 1, 16, pal.bronzeVerdigris);
}

function sculptRustedWinchGatehouse(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampRuinBuildingSkirt(vol, 7, 7, 26, 28, pal);
  stampRuinedMasonryShell(vol, 8, bVy, 8, 25, bVy + 17, 23, pal, { wallThick: 2, jaggedTop: true });
  // Rusted iron gear winch assembly + broken timber drawbridge planks extending South
  vol.box(10, bVy + 12, 24, 23, bVy + 13, 24, pal.ironRusted);
  vol.box(11, bVy + 6, 24, 11, bVy + 11, 24, pal.ironRusted);
  vol.box(22, bVy + 6, 24, 22, bVy + 11, 24, pal.ironRusted);
  vol.box(12, bVy, 24, 21, bVy, 28, (vx, _y, vz) => (((vx + vz) % 3 === 0) ? pal.mossMid : pal.timberAged));
  carveRuinedPortal(vol, 23, 2, 16, bVy, pal, 1);
}

function sculptGiantSundialMonolithArc(vol, pal) {
  stampWildernessRuinGround(vol, 13, 13, 10, 10, pal, 26);
  // Central leaning verdigris bronze gnomon blade + arc of weathered hour-mark standing stones
  vol.box(11, 1, 11, 15, 3, 15, pal.stoneDark);
  for (let step = 0; step < 9; step += 1) {
    const gz = 12 + Math.floor(step * 0.4);
    vol.box(13, 3 + step, 12, 13, 4 + step, gz, pal.bronzeVerdigris);
  }
  for (const [mx, mz, h] of [
    [5, 13, 6], [6, 8, 5], [9, 5, 7], [13, 4, 6],
    [17, 5, 5], [20, 8, 7], [21, 13, 5], [19, 18, 4], [7, 18, 4],
  ]) {
    vol.box(mx, 1, mz, mx + 1, h, mz + 1, (h & 1) === 0 ? pal.stonePale : pal.stoneMid);
    vol.set(mx, h + 1, mz, pal.mossLime);
  }
}

function sculptAncientAqueductPier(vol, pal) {
  stampWildernessRuinGround(vol, 13, 11, 10, 7, pal, 27);
  // Two-tier Romanesque brick-and-ashlar broken aqueduct pier + dripping upper water flume
  for (const px of [6, 17]) {
    vol.box(px, 1, 9, px + 3, 18, 13, (vx, vy) => (vy % 4 === 0 ? pal.brickTerracotta : pal.stoneMid));
  }
  vol.box(9, 9, 9, 17, 11, 13, pal.brickTerracotta);
  vol.box(5, 18, 8, 21, 20, 14, pal.stonePale);
  vol.box(5, 20, 10, 21, 20, 12, pal.waterClear);
  // Trickling water & lush moss streak down East pier
  vol.box(17, 2, 13, 17, 17, 13, pal.waterClear);
  vol.box(18, 2, 13, 18, 14, 13, pal.mossLime);
}

function sculptStoneHandBrazier(vol, pal) {
  stampWildernessRuinGround(vol, 9, 9, 6, 6, pal, 28);
  // Sculpted pale-stone colossal hand rising from mossy earth cradling a glowing bronze brazier
  vol.box(6, 1, 6, 12, 5, 12, pal.stoneMid);
  // Five curled stone fingers framing the palm
  for (const [fx, fz, h] of [[5, 7, 10], [5, 10, 11], [8, 5, 11], [11, 5, 10], [13, 9, 9]]) {
    vol.box(fx, 3, fz, fx + 1, h, fz + 1, pal.stonePale);
    vol.set(fx, 4, fz, pal.ivyLeaf);
  }
  vol.box(7, 6, 7, 11, 8, 11, pal.bronzeVerdigris);
  vol.box(8, 8, 8, 10, 9, 10, pal.candleGlow, MAT_EMISSIVE);
}

function sculptDwarvenFurnaceRuin(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampRuinBuildingSkirt(vol, 7, 7, 26, 26, pal);
  stampRuinedMasonryShell(vol, 8, bVy, 8, 25, bVy + 19, 25, pal, { wallThick: 2, jaggedTop: true });
  // Fractured basalt blast-core interior with vitrified violet slag, rusted copper flues & stone anvil
  vol.box(13, bVy, 13, 20, bVy + 14, 20, pal.stoneBasalt);
  vol.box(15, bVy + 2, 15, 18, bVy + 8, 18, pal.flowerViolet);
  vol.set(16, bVy + 4, 19, pal.candleGlow, MAT_EMISSIVE);
  vol.box(7, bVy + 4, 15, 7, bVy + 16, 16, pal.ironRusted);
  carveRuinedPortal(vol, 25, 2, 16, bVy, pal, 1);
}

function sculptCoastalBeaconStump(vol, pal) {
  stampWildernessRuinGround(vol, 11, 11, 8, 8, pal, 30);
  // Salt-pitted white limestone coastal watch-beacon stump + barnacles & charred iron fire-grate
  for (let vy = 1; vy <= 13; vy += 1) {
    const r = vy <= 4 ? 5 : 4;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > r + 2) continue;
        if (vy >= 11 && dx > 1 && dz < 0) continue; // wind-collapsed breach
        const col = vy <= 3 ? pal.shellIvory : ((vy + dx) % 4 === 0 ? pal.mossLime : pal.stonePale);
        vol.set(11 + dx, vy, 11 + dz, col);
      }
    }
  }
  vol.box(9, 13, 9, 13, 14, 13, pal.ironRusted);
  vol.set(11, 14, 11, pal.candleGlow, MAT_EMISSIVE);
}

/* ============================================================================
 * Group 3: 10 Folk Roadside Shrines, Prayer Pavilions & Pilgrimage Relics
 * ========================================================================== */

function sculptRoadsideEarthShrine(vol, pal) {
  const k = vol.k;
  stampWildernessRuinGround(vol, 8, 8, 5, 5, pal, 31);
  // Stepped bluestone pedestal with projecting front offering table
  vol.box(5, 1, 5, 11, 3, 11, pal.stoneDark);
  vol.fineBox(5 * k - 1, 3 * k - 1, 5 * k - 1, 12 * k, 3 * k + 1, 12 * k, pal.stoneMid);
  // Carved stone shrine chamber with recessed arched niche & earth-keeper figurine
  vol.box(6, 4, 5, 10, 8, 9, pal.stonePale);
  vol.box(7, 4, 6, 9, 7, 9, 0);
  vol.fineBox(8 * k, 4 * k, 7 * k, 9 * k - 1, 6 * k + 1, 8 * k - 1, pal.sandstoneWarm);
  vol.fineBox(8 * k + 1, 6 * k + 2, 7 * k + 1, 8 * k + 2, 7 * k, 7 * k + 2, pal.shellIvory);
  // Overhanging pitched terracotta-tile gable eaves with upturned tips & mossy ridge crest
  vol.fineBox(4 * k + 1, 8 * k + 2, 4 * k, 12 * k + 1, 9 * k + 1, 10 * k + 2, pal.brickTerracotta);
  vol.fineBox(5 * k + 1, 9 * k + 2, 4 * k + 2, 11 * k + 1, 10 * k + 1, 10 * k, pal.brickTerracotta);
  vol.fineBox(7 * k, 10 * k + 2, 4 * k + 2, 10 * k - 1, 11 * k, 10 * k, pal.mossMid);
  stampShrineOfferings(vol, 8, 4, 10, pal);
}

function sculptBluestoneFruitAltar(vol, pal) {
  stampWildernessRuinGround(vol, 8, 8, 5, 5, pal, 32);
  // Carved bluestone pedestal legs + polished slab laden with incense censer, apples, citrus & wine cups
  vol.box(5, 1, 6, 6, 4, 9, pal.stoneDark);
  vol.box(10, 1, 6, 11, 4, 9, pal.stoneDark);
  vol.box(4, 5, 5, 12, 5, 10, pal.stoneMid);
  vol.set(8, 6, 7, pal.bronzeVerdigris);
  vol.set(8, 7, 7, pal.candleGlow, MAT_EMISSIVE);
  vol.box(5, 6, 8, 6, 6, 9, pal.fruitAppleRed);
  vol.box(10, 6, 8, 11, 6, 9, pal.fruitCitrus);
  vol.set(8, 6, 9, pal.shellIvory);
}

function sculptMossRoofPrayerPavilion(vol, pal) {
  const k = vol.k;
  const bVy = vol.foundationVoxels;
  stampRuinBuildingSkirt(vol, 7, 7, 24, 24, pal);
  // Open 4-post aged-timber forest prayer pavilion + balustrade + corbel brackets + moss hipped roof
  vol.box(8, bVy, 8, 23, bVy + 1, 23, pal.stoneMid);
  for (const [px, pz] of [[9, 9], [21, 9], [9, 21], [21, 21]]) {
    vol.box(px - 1, bVy + 2, pz - 1, px + 2, bVy + 2, pz + 2, pal.stoneDark);
    vol.box(px, bVy + 2, pz, px + 1, bVy + 13, pz + 1, pal.timberDark);
    // Corbeled wooden eave brackets crowning each pillar
    vol.fineBox((px - 1) * k, (bVy + 12) * k, pz * k, (px + 3) * k - 1, (bVy + 13) * k + 1, (pz + 2) * k - 1, pal.timberAged);
    vol.fineBox(px * k, (bVy + 12) * k, (pz - 1) * k, (px + 2) * k - 1, (bVy + 13) * k + 1, (pz + 3) * k - 1, pal.timberAged);
  }
  // Carved timber perimeter balustrade & vertical balusters along West, East, and North sides
  vol.fineBox(9 * k, (bVy + 5) * k, 9 * k, 10 * k + 1, (bVy + 5) * k + 1, 22 * k + 1, pal.timberDark);
  vol.fineBox(21 * k, (bVy + 5) * k, 9 * k, 22 * k + 1, (bVy + 5) * k + 1, 22 * k + 1, pal.timberDark);
  vol.fineBox(9 * k, (bVy + 5) * k, 9 * k, 22 * k + 1, (bVy + 5) * k + 1, 10 * k + 1, pal.timberDark);
  for (let bz = 11; bz <= 20; bz += 2) {
    vol.fineBox(9 * k + 1, (bVy + 2) * k, bz * k, 9 * k + 2, (bVy + 5) * k - 1, bz * k + 1, pal.timberAged);
    vol.fineBox(21 * k + 1, (bVy + 2) * k, bz * k, 21 * k + 2, (bVy + 5) * k - 1, bz * k + 1, pal.timberAged);
  }
  for (let bx = 11; bx <= 20; bx += 2) {
    vol.fineBox(bx * k, (bVy + 2) * k, 9 * k + 1, bx * k + 1, (bVy + 5) * k - 1, 9 * k + 2, pal.timberAged);
  }
  // Timber ring-beam & hanging wooden prayer plaques along North beam
  vol.box(8, bVy + 13, 8, 23, bVy + 13, 9, pal.timberDark);
  vol.box(8, bVy + 13, 22, 23, bVy + 13, 23, pal.timberDark);
  vol.box(8, bVy + 13, 9, 9, bVy + 13, 22, pal.timberDark);
  vol.box(22, bVy + 13, 9, 23, bVy + 13, 22, pal.timberDark);
  for (const qx of [12, 14, 17, 19]) {
    vol.fineBox(qx * k, (bVy + 12) * k, 9 * k, qx * k + 1, (bVy + 13) * k - 1, 9 * k + 1, pal.ribbonCrimson);
    vol.fineBox(qx * k, (bVy + 10) * k + 1, 9 * k, qx * k + 2, (bVy + 12) * k - 1, 9 * k + 1, pal.sandstoneWarm);
  }
  // Low timber benches & central carved stone incense table
  vol.box(10, bVy + 2, 12, 11, bVy + 3, 19, pal.timberAged);
  vol.box(20, bVy + 2, 12, 21, bVy + 3, 19, pal.timberAged);
  vol.box(14, bVy + 2, 14, 17, bVy + 4, 17, pal.stonePale);
  stampShrineOfferings(vol, 15, bVy + 5, 15, pal);

  // Stepped stone-tile & lush moss hipped roof with overhanging eaves & finial
  vol.fineBox(6 * k + 1, (bVy + 14) * k - 1, 6 * k + 1, 25 * k, (bVy + 14) * k, 25 * k, pal.stoneDark);
  for (let layer = 0; layer < 6; layer += 1) {
    vol.box(
      7 + layer,
      bVy + 14 + layer,
      7 + layer,
      24 - layer,
      bVy + 14 + layer,
      24 - layer,
      layer >= 3 ? pal.mossLime : ((layer & 1) === 0 ? pal.mossDeep : pal.mossMid)
    );
  }
  vol.box(15, bVy + 20, 15, 16, bVy + 21, 16, pal.brassTarnished);
  for (const [lx, lz] of [[12, 22], [19, 22], [12, 9], [19, 9]]) {
    vol.set(lx, bVy + 12, lz, pal.ribbonCrimson);
    vol.set(lx, bVy + 11, lz, pal.candleGlow, MAT_EMISSIVE);
  }
}

function sculptRedRibbonWishingStone(vol, pal) {
  stampWildernessRuinGround(vol, 8, 8, 5, 5, pal, 34);
  // White river pebbles around base + porous standing limestone wrapped in crimson silk wishing ribbons
  vol.box(5, 1, 5, 11, 1, 11, pal.shellIvory);
  vol.box(6, 1, 6, 10, 12, 10, (vx, vy, vz) => {
    if (vy >= 6 && vy <= 8) return pal.ribbonCrimson;
    return ((vx + vy + vz) % 4 === 0) ? pal.mossMid : pal.stoneMid;
  });
  vol.box(5, 6, 8, 5, 4, 8, pal.ribbonCrimson); // trailing silk ribbon tail
  vol.set(8, 2, 11, pal.candleGlow, MAT_EMISSIVE);
}

function sculptTravelerPrayerCairn(vol, pal) {
  stampWildernessRuinGround(vol, 8, 8, 5, 5, pal, 35);
  // Tiered white-and-slate traveler mani stone pile + fluttering blue-and-ivory prayer pennant
  vol.box(5, 1, 5, 11, 3, 11, pal.stoneMid);
  vol.box(6, 4, 6, 10, 6, 10, pal.stonePale);
  vol.box(7, 7, 7, 9, 9, 9, pal.shellIvory);
  vol.box(8, 10, 8, 8, 14, 8, pal.timberAged);
  vol.box(9, 12, 8, 11, 14, 8, (vx) => (vx === 10 ? pal.shellIvory : pal.waterClear));
  stampShrineOfferings(vol, 8, 1, 12, pal);
}

function sculptSpringBambooWaterBasin(vol, pal) {
  stampWildernessRuinGround(vol, 8, 8, 5, 5, pal, 36);
  // Carved mossy stone tsukubai water basin + green bamboo spout & wooden ladle
  vol.box(5, 1, 6, 10, 4, 11, (vx, vy) => (vy <= 2 ? pal.mossDeep : pal.stoneMid));
  vol.box(6, 4, 7, 9, 4, 10, pal.waterClear);
  vol.box(11, 1, 8, 11, 7, 8, pal.bambooGreen);
  vol.box(9, 6, 8, 11, 6, 8, pal.bambooGreen);
  vol.set(9, 5, 8, pal.waterClear);
  vol.box(6, 5, 10, 8, 5, 10, pal.timberAged);
  vol.set(5, 2, 12, pal.candleGlow, MAT_EMISSIVE);
}

function sculptWeatheredSaintStatue(vol, pal) {
  stampWildernessRuinGround(vol, 8, 8, 5, 5, pal, 37);
  vol.box(6, 1, 6, 10, 3, 10, pal.stoneDark);
  // Hooded robed saint statue with mossy shoulders cradling a warm stone lantern
  vol.box(7, 4, 7, 9, 11, 9, pal.stonePale);
  vol.box(6, 9, 7, 10, 10, 9, pal.mossMid);
  vol.box(7, 12, 7, 9, 14, 9, pal.stoneMid);
  vol.set(8, 8, 10, pal.candleGlow, MAT_EMISSIVE);
  stampShrineOfferings(vol, 8, 1, 11, pal);
}

function sculptPearlDiverShellShrine(vol, pal) {
  stampWildernessRuinGround(vol, 8, 8, 5, 5, pal, 38);
  // Coral-white pedestal + giant scalloped ivory shell niche cradling glowing sea-pearl & straw knot
  vol.box(5, 1, 6, 11, 3, 10, pal.sandstoneWarm);
  vol.box(5, 4, 6, 11, 10, 8, pal.shellIvory);
  vol.box(6, 11, 6, 10, 11, 8, pal.shellIvory);
  vol.box(7, 5, 8, 9, 7, 9, pal.waterClear);
  vol.set(8, 6, 9, pal.crystalGlow, MAT_EMISSIVE);
  vol.box(6, 9, 9, 10, 9, 9, pal.lichenGold);
  vol.set(7, 4, 10, pal.fruitCitrus);
  vol.set(9, 4, 10, pal.ribbonCrimson);
}

function sculptForesterAntlerShrine(vol, pal) {
  stampWildernessRuinGround(vol, 8, 8, 5, 5, pal, 39);
  // Hollowed ancient oak stump shrine crowned with shed white stag antlers & green fluorite lamp
  vol.box(5, 1, 6, 11, 8, 10, (vx, vy) => (((vx + vy) & 1) === 0 ? pal.timberDark : pal.timberAged));
  vol.box(7, 3, 8, 9, 6, 10, 0);
  vol.set(8, 3, 9, pal.crystalGlow, MAT_EMISSIVE);
  vol.box(5, 8, 6, 11, 9, 10, pal.mossMid);
  // Branched white shed antlers crowning top
  vol.box(6, 10, 8, 6, 12, 8, pal.shellIvory);
  vol.box(5, 12, 8, 5, 13, 8, pal.shellIvory);
  vol.box(10, 10, 8, 10, 12, 8, pal.shellIvory);
  vol.box(11, 12, 8, 11, 13, 8, pal.shellIvory);
  vol.set(7, 12, 8, pal.shellIvory);
  vol.set(9, 12, 8, pal.shellIvory);
  vol.set(8, 1, 11, pal.fruitAppleRed);
}

function sculptCrossroadWindwardStele(vol, pal) {
  stampWildernessRuinGround(vol, 8, 8, 5, 5, pal, 40);
  // Heavy bluestone crossroad milestone & wind-warding stele with mossy gable cap & guide lantern
  vol.box(5, 1, 6, 11, 2, 10, pal.stoneDark);
  vol.box(6, 3, 7, 10, 12, 9, (vx, vy) => (vy === 7 ? pal.ribbonCrimson : pal.stoneMid));
  vol.box(5, 13, 6, 11, 13, 10, pal.mossDeep);
  vol.box(6, 14, 7, 10, 14, 9, pal.mossLime);
  stampShrineOfferings(vol, 8, 3, 10, pal);
}

const COLOSSI_OBSERVATORY_AND_SHRINE_SPECS = [
  // --- Group 2: 10 Summit Observatories, Ancient Works & Colossus Guardians ---
  {
    ownerNum: 1013,
    id: 'c10_run_summit_brass_observatory',
    name: '黄铜观星台',
    nameEn: 'Summit Tarnished-Brass Observatory',
    lore: '屹立山巅的八角白石高台架设斑驳铜绿的巨型浑天观测架，石栏刻满星宿度数并燃着长明灯。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'turret_gable',
    stories: 2,
    doorClearWidthM: 2.0,
    sx: 36, sy: 38, sz: 36,
    declaredPrimitives: 240,
    declaredVertices: 19500,
    rarityTier: 3,
    familyId: 'fam_c10_colossus_and_works',
    appearanceSignature: 'octagonal_limestone_platform_verdigris_brass_astrolabe',
    interactionPurpose: 'align_summit_star_astrolabe',
    tags: ['ancient_ruins', 'observatory', 'brass_astrolabe', 'highland_peak'],
    sculptFn: sculptSummitBrassObservatory,
  },
  {
    ownerNum: 1014,
    id: 'c10_run_headless_shield_colossus',
    name: '无首持盾像',
    nameEn: 'Headless Shield-Bearer Stone Colossus',
    lore: '高达数丈的无首花岗岩石卫双手按立重盾守望古道，肩甲披覆厚实青苔，盾面裂痕嵌满金黄地衣。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.18,
    sx: 23, sy: 21, sz: 23,
    declaredPrimitives: 115,
    declaredVertices: 7400,
    rarityTier: 2,
    familyId: 'fam_c10_colossus_and_works',
    appearanceSignature: 'headless_granite_knight_colossus_lichen_tower_shield',
    interactionPurpose: 'salute_ancient_road_guardian',
    tags: ['ancient_ruins', 'stone_colossus', 'shield_guardian', 'mossy_statue'],
    sculptFn: sculptHeadlessShieldColossus,
  },
  {
    ownerNum: 1015,
    id: 'c10_run_winged_lion_guardian',
    name: '双翼狮身像',
    nameEn: 'Weathered Winged-Lion Guardian Statue',
    lore: '风砂侵蚀的砂岩双翼卧狮石像镇守遗迹入口，残缺石翼犹见羽纹雕刻，底座簇拥野蔷薇与藤蔓。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.17,
    sx: 23, sy: 18, sz: 27,
    declaredPrimitives: 115,
    declaredVertices: 7400,
    rarityTier: 3,
    familyId: 'fam_c10_colossus_and_works',
    appearanceSignature: 'crouching_sandstone_winged_lion_wild_briar_base',
    interactionPurpose: 'inspect_guardian_beast_riddle',
    tags: ['ancient_ruins', 'winged_lion', 'guardian_statue', 'sandstone'],
    sculptFn: sculptWingedLionGuardian,
  },
  {
    ownerNum: 1016,
    id: 'c10_run_abandoned_minecart_track',
    name: '废弃矿车轨',
    nameEn: 'Collapsed Adit Rusted Minecart Track',
    lore: '腐朽枕木与锈蚀铁轨自封塌古矿洞口蜿蜒而出，侧翻铁皮矿车旁散落发亮青纹矿石与破旧油灯。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.16,
    sx: 25, sy: 12, sz: 25,
    declaredPrimitives: 105,
    declaredVertices: 6800,
    rarityTier: 2,
    familyId: 'fam_c10_colossus_and_works',
    appearanceSignature: 'sealed_mine_mouth_rusted_rails_tipped_ore_cart',
    interactionPurpose: 'salvage_ancient_veinsilver_ore',
    tags: ['ancient_ruins', 'minecart_track', 'collapsed_adit', 'ancient_mine'],
    sculptFn: sculptAbandonedMinecartTrack,
  },
  {
    ownerNum: 1017,
    id: 'c10_run_rusted_winch_gatehouse',
    name: '锈绞吊桥台',
    nameEn: 'Rusted-Winch Broken Drawbridge Pier',
    lore: '跨沟石砌桥头堡内留存锈死的大号铁齿绞盘与断垂粗链，残缺木桥板间长满潮湿水苔与野草。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'T_junction',
    stories: 2,
    doorClearWidthM: 2.0,
    sx: 34, sy: 30, sz: 36,
    declaredPrimitives: 220,
    declaredVertices: 18500,
    rarityTier: 2,
    familyId: 'fam_c10_colossus_and_works',
    appearanceSignature: 'masonry_bridgehead_rusted_gear_winch_mossy_planks',
    interactionPurpose: 'inspect_drawbridge_winch_mechanism',
    tags: ['ancient_ruins', 'drawbridge_winch', 'bridgehead_ruin', 'rusted_iron'],
    sculptFn: sculptRustedWinchGatehouse,
  },
  {
    ownerNum: 1018,
    id: 'c10_run_giant_sundial_monolith_arc',
    name: '碎石巨日晷',
    nameEn: 'Giant Sundial Broken Monolith Arc',
    lore: '倾斜青铜晷针矗立于十二块残缺刻度巨石围合的草坪中央，阳光投下长影，石根盛开成簇野花。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.17,
    sx: 27, sy: 15, sz: 27,
    declaredPrimitives: 115,
    declaredVertices: 7400,
    rarityTier: 2,
    familyId: 'fam_c10_colossus_and_works',
    appearanceSignature: 'verdigris_bronze_gnomon_surrounded_by_hour_monoliths',
    interactionPurpose: 'read_solar_monolith_shadow',
    tags: ['ancient_ruins', 'giant_sundial', 'standing_stones', 'bronze_gnomon'],
    sculptFn: sculptGiantSundialMonolithArc,
  },
  {
    ownerNum: 1019,
    id: 'c10_run_ancient_aqueduct_pier',
    name: '古引水断墩',
    nameEn: 'Two-Tier Dripping Aqueduct Ruin Pier',
    lore: '高耸双层红砖灰石引水桥断墩孤立原野，顶层石槽残水顺着长满青苔与水草的桥柱涓涓滴落。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.18,
    sx: 27, sy: 22, sz: 23,
    declaredPrimitives: 120,
    declaredVertices: 7800,
    rarityTier: 2,
    familyId: 'fam_c10_colossus_and_works',
    appearanceSignature: 'terracotta_ashlar_double_arch_aqueduct_seeping_water',
    interactionPurpose: 'collect_pure_aqueduct_seep_water',
    tags: ['ancient_ruins', 'aqueduct_pier', 'dripping_moss', 'terracotta_arch'],
    sculptFn: sculptAncientAqueductPier,
  },
  {
    ownerNum: 1020,
    id: 'c10_run_stone_hand_brazier',
    name: '巨手托火盆',
    nameEn: 'Colossal Sculpted Hand Bronze Brazier',
    lore: '破土而出的苍白巨型石雕手掌稳托青铜古火盆，盆内余烬微泛琥珀暖光，指缝缠满深绿藤叶。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.16,
    sx: 19, sy: 13, sz: 19,
    declaredPrimitives: 60,
    declaredVertices: 3200,
    rarityTier: 3,
    familyId: 'fam_c10_colossus_and_works',
    appearanceSignature: 'emerging_pale_stone_hand_cradling_lit_bronze_brazier',
    interactionPurpose: 'rekindle_ancient_wayfire_brazier',
    tags: ['ancient_ruins', 'stone_hand', 'bronze_brazier', 'wayfire_relic'],
    sculptFn: sculptStoneHandBrazier,
  },
  {
    ownerNum: 1021,
    id: 'c10_run_dwarven_furnace_ruin',
    name: '古熔炉废址',
    nameEn: 'Collapsed Dwarven Blast-Furnace Ruin',
    lore: '崩裂半截的玄武岩古高炉内壁凝结暗紫矿渣，生锈铜管与残存石砧掩映在荒草红苔与碎砖之中。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'courtyard_compound',
    stories: 2,
    doorClearWidthM: 2.0,
    sx: 34, sy: 31, sz: 34,
    declaredPrimitives: 220,
    declaredVertices: 18500,
    rarityTier: 2,
    familyId: 'fam_c10_colossus_and_works',
    appearanceSignature: 'fractured_basalt_furnace_vitrified_slag_rusted_flues',
    interactionPurpose: 'inspect_ancient_smelting_slag',
    tags: ['ancient_ruins', 'dwarven_furnace', 'basalt_ruin', 'smelting_hearth'],
    sculptFn: sculptDwarvenFurnaceRuin,
  },
  {
    ownerNum: 1022,
    id: 'c10_run_coastal_beacon_stump',
    name: '海崖古烽墩',
    nameEn: 'Salt-Worn Coastal Beacon Watch Stump',
    lore: '海风盐雾侵蚀的白石古烽火残墩伫立崖边，石缝附着灰白藤壶与耐盐绿草，顶留焦黑铁火栅。',
    category: 'biome_wonder',
    baseClass: 'BiomeAndLandformBase',
    voxelSize: 0.18,
    sx: 23, sy: 16, sz: 23,
    declaredPrimitives: 105,
    declaredVertices: 6800,
    rarityTier: 2,
    familyId: 'fam_c10_colossus_and_works',
    appearanceSignature: 'barnacle_encrusted_limestone_beacon_iron_fire_grate',
    interactionPurpose: 'light_coastal_headland_beacon',
    tags: ['ancient_ruins', 'coastal_beacon', 'cliff_watchtower', 'sea_salt_ruin'],
    sculptFn: sculptCoastalBeaconStump,
  },

  // --- Group 3: 10 Folk Roadside Shrines, Prayer Pavilions & Pilgrimage Relics ---
  {
    ownerNum: 1023,
    id: 'c10_run_roadside_earth_shrine',
    name: '路边土地龛',
    nameEn: 'Tiled Roadside Earth-Keeper Wayshrine',
    lore: '青苔石座托起披瓦小巧石龛，龛内微亮红烛映着古朴泥塑，龛前摆着旅人新献的红苹果与麦饼。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.11,
    sx: 17, sy: 12, sz: 17,
    declaredPrimitives: 52,
    declaredVertices: 2800,
    rarityTier: 1,
    familyId: 'fam_c10_folk_wayshrines',
    appearanceSignature: 'mossy_tile_roofed_niche_lit_candle_red_apples',
    interactionPurpose: 'offer_fruit_for_road_blessing',
    tags: ['wilderness_shrine', 'folk_shrine', 'roadside_niche', 'fruit_offering'],
    sculptFn: sculptRoadsideEarthShrine,
  },
  {
    ownerNum: 1024,
    id: 'c10_run_bluestone_fruit_altar',
    name: '青石鲜果桌',
    nameEn: 'Polished Bluestone Fresh-Fruit Altar',
    lore: '磨出包浆的整块青石供桌上陈列粗陶香炉、黄柑红果与清酒小盏，桌脚青苔间插着祈福野花。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.11,
    sx: 17, sy: 10, sz: 17,
    declaredPrimitives: 48,
    declaredVertices: 2600,
    rarityTier: 1,
    familyId: 'fam_c10_folk_wayshrines',
    appearanceSignature: 'bluestone_table_incense_censer_citrus_and_apples',
    interactionPurpose: 'leave_traveler_incense_offering',
    tags: ['wilderness_shrine', 'folk_shrine', 'offering_table', 'fresh_fruit'],
    sculptFn: sculptBluestoneFruitAltar,
  },
  {
    ownerNum: 1025,
    id: 'c10_run_moss_roof_prayer_pavilion',
    name: '苔顶祈福亭',
    nameEn: 'Woodland Moss-Roof Prayer Pavilion',
    lore: '四柱老木与厚铺青苔石瓦搭成林间歇脚祈福亭，檐下悬挂手写木祈愿牌与随风轻晃的暖黄纸灯。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'courtyard_compound',
    stories: 1,
    doorClearWidthM: 2.25,
    sx: 32, sy: 32, sz: 32,
    declaredPrimitives: 190,
    declaredVertices: 15500,
    rarityTier: 2,
    familyId: 'fam_c10_folk_wayshrines',
    appearanceSignature: 'four_post_timber_pavilion_lush_moss_hipped_roof',
    interactionPurpose: 'rest_and_hang_wooden_prayer_plaque',
    tags: ['wilderness_shrine', 'folk_shrine', 'prayer_pavilion', 'moss_roof'],
    sculptFn: sculptMossRoofPrayerPavilion,
  },
  {
    ownerNum: 1026,
    id: 'c10_run_red_ribbon_wishing_stone',
    name: '红绸许愿石',
    nameEn: 'Crimson-Silk Wishing Standing Stone',
    lore: '布满天然孔窍的沧桑青灰立石腰系多条朱红祈愿绸带，石底堆着旅人祈求顺遂的洁白河卵石。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.12,
    sx: 17, sy: 14, sz: 17,
    declaredPrimitives: 52,
    declaredVertices: 2800,
    rarityTier: 1,
    familyId: 'fam_c10_folk_wayshrines',
    appearanceSignature: 'weathered_standing_stone_girdled_with_crimson_ribbons',
    interactionPurpose: 'tie_crimson_wishing_ribbon',
    tags: ['wilderness_shrine', 'folk_shrine', 'wishing_stone', 'crimson_ribbon'],
    sculptFn: sculptRedRibbonWishingStone,
  },
  {
    ownerNum: 1027,
    id: 'c10_run_traveler_prayer_cairn',
    name: '旅人祈福堆',
    nameEn: 'Mountain-Pass Traveler Prayer Cairn',
    lore: '山口古道旁由历代商旅顺手添垒的层叠白石祈福堆，顶端插着褪色蓝白风旗，石隙点缀黄花。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.12,
    sx: 17, sy: 16, sz: 17,
    declaredPrimitives: 52,
    declaredVertices: 2800,
    rarityTier: 1,
    familyId: 'fam_c10_folk_wayshrines',
    appearanceSignature: 'stacked_white_pass_stones_fluttering_wind_pennant',
    interactionPurpose: 'add_pebble_to_pass_cairn',
    tags: ['wilderness_shrine', 'folk_shrine', 'prayer_cairn', 'highland_peak'],
    sculptFn: sculptTravelerPrayerCairn,
  },
  {
    ownerNum: 1028,
    id: 'c10_run_spring_bamboo_water_basin',
    name: '山泉竹水钵',
    nameEn: 'Mountain-Spring Bamboo Spout Basin',
    lore: '翠竹引流山泉注入雕空苔石水钵，钵沿搁着木柄小舀勺，满溢清泉浸润周遭蕨叶与白石踏步。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.11,
    sx: 17, sy: 10, sz: 17,
    declaredPrimitives: 50,
    declaredVertices: 2700,
    rarityTier: 1,
    familyId: 'fam_c10_folk_wayshrines',
    appearanceSignature: 'green_bamboo_spout_filling_mossy_stone_rinse_basin',
    interactionPurpose: 'rinse_hands_in_clear_spring_basin',
    tags: ['wilderness_shrine', 'folk_shrine', 'bamboo_basin', 'mountain_spring'],
    sculptFn: sculptSpringBambooWaterBasin,
  },
  {
    ownerNum: 1029,
    id: 'c10_run_weathered_saint_statue',
    name: '古圣徒石像',
    nameEn: 'Rain-Smoothed Lantern Saint Statue',
    lore: '面容已被风雨磨平的披袍圣徒石像双手捧灯伫立林道，肩头落满绿苔，脚下摆着新鲜花束与烛火。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.12,
    sx: 17, sy: 16, sz: 17,
    declaredPrimitives: 54,
    declaredVertices: 2900,
    rarityTier: 2,
    familyId: 'fam_c10_folk_wayshrines',
    appearanceSignature: 'faceless_robed_stone_saint_holding_warm_lantern',
    interactionPurpose: 'light_pilgrim_wayfarer_candle',
    tags: ['wilderness_shrine', 'folk_shrine', 'saint_statue', 'pilgrim_path'],
    sculptFn: sculptWeatheredSaintStatue,
  },
  {
    ownerNum: 1030,
    id: 'c10_run_pearl_diver_shell_shrine',
    name: '祈航贝壳龛',
    nameEn: 'Coastal Diver Giant-Shell Shrine',
    lore: '珊瑚白石与斑斓巨贝嵌砌而成的海岸祈航小龛，龛心供奉海蓝琉璃珠与渔家编织的平安草结。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.11,
    sx: 17, sy: 13, sz: 17,
    declaredPrimitives: 54,
    declaredVertices: 2900,
    rarityTier: 2,
    familyId: 'fam_c10_folk_wayshrines',
    appearanceSignature: 'scalloped_ivory_shell_grotto_glowing_sea_glass_orb',
    interactionPurpose: 'pray_for_calm_voyage_tides',
    tags: ['wilderness_shrine', 'folk_shrine', 'shell_shrine', 'coastal_prayer'],
    sculptFn: sculptPearlDiverShellShrine,
  },
  {
    ownerNum: 1031,
    id: 'c10_run_forester_antler_shrine',
    name: '鹿角守林龛',
    nameEn: 'Hollow-Oak Shed-Antler Forester Shrine',
    lore: '老橡树桩掏空修筑的林人木龛冠以洁白自然脱落鹿角，龛前奉着松果干菌与闪烁幽绿的萤石灯。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.11,
    sx: 17, sy: 15, sz: 17,
    declaredPrimitives: 56,
    declaredVertices: 3000,
    rarityTier: 2,
    familyId: 'fam_c10_folk_wayshrines',
    appearanceSignature: 'mossy_oak_stump_niche_crowned_with_white_stag_antlers',
    interactionPurpose: 'leave_forest_ranger_tribute',
    tags: ['wilderness_shrine', 'folk_shrine', 'antler_shrine', 'woodland_ward'],
    sculptFn: sculptForesterAntlerShrine,
  },
  {
    ownerNum: 1032,
    id: 'c10_run_crossroad_windward_stele',
    name: '路口镇风碑',
    nameEn: 'Crossroad Cloud-Carved Windward Stele',
    lore: '岔路中央矗立刻有四方里程与驱邪云纹的厚重青石碑，碑帽覆着苍苔，碑座置有指路风灯与供果。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.12,
    sx: 17, sy: 16, sz: 17,
    declaredPrimitives: 54,
    declaredVertices: 2900,
    rarityTier: 1,
    familyId: 'fam_c10_folk_wayshrines',
    appearanceSignature: 'moss_capped_bluestone_waymarker_stele_with_lantern',
    interactionPurpose: 'read_crossroad_distances_and_rest',
    tags: ['wilderness_shrine', 'folk_shrine', 'windward_stele', 'crossroad_marker'],
    sculptFn: sculptCrossroadWindwardStele,
  },
];

export const COLOSSI_OBSERVATORY_AND_SHRINE_ENTRIES = Object.freeze(
  COLOSSI_OBSERVATORY_AND_SHRINE_SPECS.map((spec) => upgradePart2Entry(upgradePart1Entry(createRuinOrShrineDescriptor(spec))))
);
