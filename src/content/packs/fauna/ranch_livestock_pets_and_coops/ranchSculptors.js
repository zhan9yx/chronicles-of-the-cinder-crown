/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/ranchSculptors.js
 * Pure-JS 3D stepped micro-voxel sculptors for all 36 assets in
 * Wave 8 Round C8 Agent 5 (`pack_c8_ranch_livestock_pets_and_coops`):
 *   - 12 Ranch Livestock & Poultry
 *   - 16 Exotic Domesticated Beasts & Companion Mini-Pets
 *   - 8 Ranch Troughs, Brood Incubators, Shearing Stands, Coops & Apiaries
 *
 * Every sculptor starts strictly on ground plane vy === 0 and maintains 100%
 * 6-connected face adjacency so `pruneFloatingVoxels6Bfs` prunes 0 voxels.
 */

/* ============================================================================
 * PART 1: 12 RANCH LIVESTOCK & POULTRY SCULPTORS
 * ========================================================================== */

function sculptDairyCow(vol, spec, seed) {
  const p = spec.palette;
  const cx = vol.centerX;
  const spotShift = (seed & 1) === 1 ? 1 : 0;

  // Four grounded hooves and sturdy legs
  vol.symBox(2, 0, 5, 4, 1, 7, p.hoofDark, 1);
  vol.symBox(2, 0, 17, 4, 1, 19, p.hoofDark, 1);
  vol.symBox(2, 2, 5, 4, 7, 7, p.coatMain, 0);
  vol.symBox(2, 2, 17, 4, 7, 19, p.coatMain, 0);
  vol.box(cx + 2, 4, 17, cx + 4, 7, 19, p.coatPatch, 0);

  // Pink udder tucked beneath hind belly (6-connected to belly at y=8)
  vol.box(cx - 2, 6, 6, cx + 2, 8, 10, p.snoutPink, 0);

  // Deep dairy barrel torso with pied black-and-white patches
  vol.box(cx - 5, 8, 4, cx + 5, 15, 20, (vx, vy, vz) => {
    if (vy === 8) return p.coatShade;
    if ((vx + spotShift >= cx + 1 && vz >= 8 && vz <= 14) || (vx <= cx - 1 && vz >= 13 && vz <= 18)) {
      return p.coatPatch;
    }
    if (vy >= 13 && vz >= 5 && vz <= 9 && vx >= cx - 3 && vx <= cx + 2) {
      return p.coatPatch;
    }
    return p.coatMain;
  }, 0);

  // Hanging tail connected to rump (z=4)
  vol.box(cx - 1, 11, 2, cx, 14, 4, p.coatMain, 0);
  vol.box(cx - 1, 5, 2, cx, 10, 3, p.coatShade, 0);
  vol.box(cx - 1, 3, 2, cx, 5, 3, p.coatPatch, 0);

  // Neck, brass bell, and broad bovine head
  vol.box(cx - 3, 12, 19, cx + 3, 17, 23, p.coatMain, 0);
  vol.box(cx - 1, 10, 21, cx + 1, 12, 22, p.bellBrass, 1);
  vol.box(cx - 4, 14, 22, cx + 4, 19, 25, p.coatPatch, 0);
  vol.box(cx - 1, 15, 23, cx + 1, 19, 25, p.coatMain, 0);
  vol.box(cx - 3, 13, 25, cx + 3, 16, 27, p.snoutPink, 0);

  // Eyes, ears, and short curved horns
  vol.symSet(4, 17, 24, p.eyeDark, 1);
  vol.symBox(4, 17, 22, 6, 18, 23, p.coatPatch, 0);
  vol.symBox(4, 19, 22, 5, 20, 23, p.hornBone, 1);
  vol.symSet(5, 21, 23, p.hornBone, 1);
}

function sculptFleeceSheep(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Hooves and dark slender legs
  vol.symBox(2, 0, 5, 3, 1, 6, p.hoofDark, 1);
  vol.symBox(2, 0, 13, 3, 1, 14, p.hoofDark, 1);
  vol.symBox(2, 2, 5, 3, 5, 6, p.faceDark, 0);
  vol.symBox(2, 2, 13, 3, 5, 14, p.faceDark, 0);

  // Layered thick wool fleece cloud
  vol.box(cx - 5, 5, 4, cx + 5, 13, 16, (vx, vy, vz) => {
    if (vy <= 6) return p.woolShade;
    if (((vx + vy + vz) & 1) === 0) return p.woolLight;
    return p.woolMid;
  }, 0);
  vol.box(cx - 4, 13, 5, cx + 4, 14, 15, p.woolLight, 0);
  vol.box(cx - 6, 7, 6, cx + 6, 12, 14, p.woolMid, 0);

  // Woolly tail tuft
  vol.box(cx - 1, 8, 2, cx + 1, 11, 4, p.woolShade, 0);

  // Dark face, wool crown cap, drooping ears, and eyes
  vol.box(cx - 3, 10, 15, cx + 3, 15, 19, p.faceDark, 0);
  vol.box(cx - 2, 10, 19, cx + 2, 12, 20, p.faceDark, 0);
  vol.box(cx - 3, 14, 15, cx + 3, 16, 18, p.woolLight, 0);
  vol.symBox(3, 12, 16, 5, 13, 17, p.faceDark, 0);
  vol.symSet(4, 12, 17, p.earInner, 0);
  vol.symSet(3, 13, 18, p.eyeDark, 1);
}

function sculptHornedGoat(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Hooves and agile legs
  vol.symBox(2, 0, 5, 3, 1, 6, p.hoofDark, 1);
  vol.symBox(2, 0, 13, 3, 1, 14, p.hoofDark, 1);
  vol.symBox(2, 2, 5, 3, 6, 6, p.coatShade, 0);
  vol.symBox(2, 2, 13, 3, 6, 14, p.coatShade, 0);

  // Goat udder and lean dark torso
  vol.box(cx - 1, 5, 6, cx + 1, 7, 8, p.udderPink, 0);
  vol.box(cx - 4, 6, 4, cx + 4, 12, 15, (vx, vy) => (vy <= 7 ? p.coatShade : p.coatMain), 0);

  // Upturned goat tail
  vol.box(cx - 1, 11, 3, cx + 1, 14, 4, p.coatMain, 0);

  // Upright neck, head, chin beard, amber eyes, and swept ridged horns
  vol.box(cx - 2, 11, 14, cx + 2, 15, 17, p.coatMain, 0);
  vol.box(cx - 2, 13, 16, cx + 2, 16, 20, p.coatMain, 0);
  vol.box(cx - 1, 12, 19, cx + 1, 14, 21, p.coatShade, 0);
  vol.box(cx, 9, 18, cx, 12, 19, p.beardGrey, 0);
  vol.symSet(2, 15, 18, p.eyeAmber, 1);
  vol.symBox(3, 14, 16, 4, 15, 17, p.coatShade, 0);

  // Swept-back curved horns (overlapping along y/z for strict 6-connectivity)
  vol.symBox(1, 16, 16, 2, 18, 17, p.hornRidged, 1);
  vol.symBox(1, 18, 14, 2, 19, 16, p.hornRidged, 1);
  vol.symBox(2, 17, 13, 2, 18, 14, p.hornRidged, 1);
}

function sculptPackMule(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Hard hooves and tall sturdy legs
  vol.symBox(2, 0, 5, 3, 1, 7, p.hoofDark, 1);
  vol.symBox(2, 0, 15, 3, 1, 17, p.hoofDark, 1);
  vol.symBox(2, 2, 5, 3, 8, 7, p.coatShade, 0);
  vol.symBox(2, 2, 15, 3, 8, 17, p.coatShade, 0);

  // Muscular torso and leather surcingle strap
  vol.box(cx - 4, 8, 4, cx + 4, 15, 18, (vx, vy) => (vy <= 9 ? p.coatShade : p.coatMain), 0);
  vol.box(cx - 4, 9, 11, cx + 4, 15, 12, p.halterLeather, 1);

  // Tail with dark switch
  vol.box(cx - 1, 11, 2, cx, 14, 4, p.coatShade, 0);
  vol.box(cx - 1, 6, 2, cx, 10, 3, p.maneDark, 0);

  // Neck, bristled dark mane, head, leather halter, pale muzzle, and long mule ears
  vol.box(cx - 2, 13, 16, cx + 2, 19, 20, p.coatMain, 0);
  vol.box(cx, 15, 15, cx, 20, 18, p.maneDark, 0);
  vol.box(cx - 2, 16, 19, cx + 2, 20, 23, p.coatMain, 0);
  vol.box(cx - 2, 16, 21, cx + 2, 19, 22, p.halterLeather, 1);
  vol.box(cx - 2, 15, 23, cx + 2, 18, 25, p.muzzleLight, 0);
  vol.symSet(2, 18, 21, p.eyeDark, 1);
  vol.symBox(2, 20, 19, 3, 23, 20, p.coatShade, 0);
}

function sculptBarredHen(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded clawed yellow feet and legs
  vol.symBox(2, 0, 6, 3, 0, 9, p.legYellow, 1);
  vol.symBox(2, 1, 7, 2, 4, 8, p.legYellow, 1);

  // Plump barred body and layered wings
  vol.box(cx - 4, 4, 4, cx + 4, 10, 11, (vx, vy, vz) =>
    ((vx + vy + vz) & 1) === 0 ? p.featherDark : p.featherBar,
  0);
  vol.symBox(4, 5, 5, 5, 9, 10, p.featherDark, 0);
  vol.symBox(5, 6, 6, 5, 8, 9, p.featherBar, 0);

  // High fanned barred tail
  vol.box(cx - 2, 8, 2, cx + 2, 12, 4, p.featherDark, 0);
  vol.box(cx - 1, 10, 1, cx + 1, 13, 3, p.featherBar, 0);

  // Upright neck, head, bright red serrated comb, wattle, and gold beak
  vol.box(cx - 2, 9, 10, cx + 2, 13, 13, p.featherBar, 0);
  vol.box(cx - 1, 13, 11, cx + 1, 15, 13, p.combRed, 0);
  vol.box(cx, 11, 13, cx, 13, 15, p.beakGold, 1);
  vol.box(cx, 9, 13, cx, 10, 14, p.combRed, 0);
  vol.symSet(2, 12, 12, p.eyeDark, 1);
}

function sculptFarmGoose(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Broad webbed orange feet and shanks
  vol.symBox(1, 0, 6, 3, 0, 10, p.webFoot, 1);
  vol.symBox(2, 1, 8, 2, 5, 9, p.webFoot, 1);

  // Plump white body with folded grey wings
  vol.box(cx - 4, 5, 3, cx + 4, 10, 13, p.plumeWhite, 0);
  vol.symBox(4, 6, 4, 5, 10, 11, p.wingGrey, 0);
  vol.symBox(4, 6, 4, 5, 7, 7, p.wingDark, 0);
  vol.box(cx - 2, 8, 1, cx + 2, 11, 3, p.plumeWhite, 0);

  // Tall graceful goose neck, head, and knobbed orange bill
  vol.box(cx - 1, 9, 12, cx + 1, 15, 14, p.plumeWhite, 0);
  vol.box(cx - 2, 14, 12, cx + 2, 17, 15, p.plumeWhite, 0);
  vol.box(cx - 1, 15, 15, cx + 1, 16, 17, p.billOrange, 1);
  vol.set(cx, 17, 15, p.billOrange, 1);
  vol.symSet(2, 16, 14, p.eyeDark, 1);
}

function sculptPuddleDuck(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Webbed orange feet and short legs
  vol.symBox(1, 0, 7, 3, 0, 10, p.webOrange, 1);
  vol.symBox(2, 1, 8, 2, 3, 9, p.webOrange, 1);

  // Boat-shaped mottled duck body and folded brown wings
  vol.box(cx - 4, 3, 3, cx + 4, 8, 12, p.bodyMottle, 0);
  vol.symBox(4, 4, 4, 5, 8, 10, p.wingBrown, 0);
  vol.box(cx - 2, 6, 1, cx + 2, 9, 3, p.wingBrown, 0);

  // White neck collar, emerald-green head, and flat yellow bill
  vol.box(cx - 2, 8, 11, cx + 2, 10, 14, p.neckCollar, 0);
  vol.box(cx - 2, 10, 11, cx + 2, 13, 15, p.headGreen, 0);
  vol.box(cx - 1, 10, 15, cx + 1, 11, 17, p.billYellow, 1);
  vol.symSet(2, 12, 13, p.eyeDark, 1);
}

function sculptSpottedPig(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Four dark trotters and short stout legs
  vol.symBox(2, 0, 5, 3, 1, 6, p.hoofDark, 1);
  vol.symBox(2, 0, 13, 3, 1, 14, p.hoofDark, 1);
  vol.symBox(2, 2, 5, 3, 4, 6, p.skinShade, 0);
  vol.symBox(2, 2, 13, 3, 4, 14, p.skinShade, 0);

  // Round spotted barrel body
  vol.box(cx - 5, 4, 4, cx + 5, 12, 15, (vx, vy, vz) => {
    if (vy === 4) return p.skinShade;
    if ((vx >= cx + 1 && vz >= 7 && vz <= 11) || (vx <= cx - 1 && vz >= 4 && vz <= 7)) {
      return p.spotBlack;
    }
    return p.skinPink;
  }, 0);

  // Curly tail on rump
  vol.box(cx, 9, 2, cx + 1, 11, 4, p.skinShade, 0);

  // Heavy head, floppy forward ears, and flat bright pink disc snout
  vol.box(cx - 4, 5, 15, cx + 4, 11, 19, p.skinPink, 0);
  vol.box(cx - 4, 9, 15, cx - 1, 11, 17, p.spotBlack, 0);
  vol.box(cx - 2, 6, 19, cx + 2, 9, 20, p.snoutBright, 0);
  vol.symSet(1, 7, 20, p.hoofDark, 1);
  vol.symBox(3, 10, 17, 5, 12, 19, p.skinShade, 0);
  vol.symSet(4, 9, 18, p.eyeDark, 1);
}

function sculptPlowOx(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Heavy dark hooves and muscular legs
  vol.symBox(2, 0, 5, 4, 1, 7, p.hoofDark, 1);
  vol.symBox(2, 0, 17, 4, 1, 19, p.hoofDark, 1);
  vol.symBox(2, 2, 5, 4, 7, 7, p.coatShade, 0);
  vol.symBox(2, 2, 17, 4, 7, 19, p.coatShade, 0);

  // Broad draft torso, shoulder hump, and wooden plow yoke
  vol.box(cx - 5, 7, 4, cx + 5, 15, 20, (vx, vy) => (vy <= 8 ? p.coatShade : p.coatMain), 0);
  vol.box(cx - 4, 15, 15, cx + 4, 17, 19, p.coatMain, 0);
  vol.box(cx - 6, 15, 18, cx + 6, 18, 20, p.yokeWood, 1);

  // Ox tail
  vol.box(cx - 1, 10, 2, cx, 14, 4, p.coatShade, 0);
  vol.box(cx - 1, 4, 2, cx, 9, 3, p.hoofDark, 0);

  // Broad lowered head, tan muzzle, and wide outward horns
  vol.box(cx - 4, 11, 20, cx + 4, 16, 24, p.coatMain, 0);
  vol.box(cx - 3, 10, 24, cx + 3, 13, 26, p.muzzleTan, 0);
  vol.symSet(4, 14, 22, p.eyeDark, 1);
  vol.symBox(4, 15, 21, 7, 16, 22, p.hornBone, 1);
  vol.symBox(6, 16, 21, 7, 18, 22, p.hornBone, 1);
}

function sculptMeadowRabbit(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded hind feet, forepaws, and crouched soft body
  vol.symBox(2, 0, 4, 3, 1, 8, p.furBelly, 0);
  vol.symBox(1, 0, 10, 2, 1, 12, p.furBelly, 0);
  vol.box(cx - 3, 1, 4, cx + 3, 7, 11, (vx, vy) => {
    if (vy <= 2) return p.furBelly;
    if (vy >= 6) return p.furShade;
    return p.furMain;
  }, 0);

  // Cotton puff tail
  vol.box(cx - 1, 3, 2, cx + 1, 5, 4, p.furBelly, 0);

  // Chubby head, pink nose, dark eyes, and short meadow ears
  vol.box(cx - 3, 5, 10, cx + 3, 10, 14, p.furMain, 0);
  vol.box(cx - 2, 5, 14, cx + 2, 7, 14, p.furBelly, 0);
  vol.set(cx, 7, 14, p.nosePink, 1);
  vol.symSet(3, 8, 12, p.eyeDark, 1);
  vol.symBox(1, 10, 10, 2, 13, 11, p.furShade, 0);
  vol.symSet(1, 11, 11, p.earPink, 0);
}

function sculptHoneybeeCluster(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded wooden orchard branch stand supporting golden comb
  vol.box(cx - 2, 0, 5, cx + 2, 1, 8, p.branchWood, 0);
  vol.box(cx - 1, 2, 6, cx + 1, 12, 7, p.branchWood, 0);
  vol.box(cx - 4, 11, 6, cx + 4, 12, 7, p.branchWood, 0);

  // Tiered golden honeycomb suspended directly beneath upper branch and touching trunk
  vol.box(cx - 3, 5, 4, cx + 3, 11, 9, (vx, vy, vz) =>
    ((vx + vy + vz) & 1) === 0 ? p.combGold : p.combDeep,
  0);

  // Four 6-connected worker bees clinging to comb faces with translucent wings
  const beeAnchors = [
    [cx - 4, 8, 5],
    [cx + 3, 7, 5],
    [cx - 2, 6, 9],
    [cx + 1, 12, 6],
  ];
  for (let i = 0; i < beeAnchors.length; i += 1) {
    const [bx, by, bz] = beeAnchors[i];
    vol.set(bx, by, bz, p.beeYellow, 0);
    vol.set(bx + 1, by, bz, p.beeStripe, 0);
    vol.set(bx, by + 1, bz, p.wingPale, 1);
  }
}

function sculptHerdingSheepdog(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // White paws, tan lower legs, and athletic border-collie torso
  vol.symBox(2, 0, 5, 3, 1, 6, p.furWhite, 0);
  vol.symBox(2, 0, 14, 3, 1, 15, p.furWhite, 0);
  vol.symBox(2, 2, 5, 3, 6, 6, p.furTan, 0);
  vol.symBox(2, 2, 14, 3, 6, 15, p.furTan, 0);

  vol.box(cx - 3, 6, 5, cx + 3, 11, 16, p.furBlack, 0);
  vol.box(cx - 2, 6, 13, cx + 2, 11, 17, p.furWhite, 0);
  vol.box(cx - 3, 9, 14, cx + 3, 12, 15, p.collarRed, 1);

  // Bushy white-tipped tail
  vol.box(cx - 1, 8, 3, cx + 1, 10, 5, p.furBlack, 0);
  vol.box(cx - 1, 7, 1, cx + 1, 9, 3, p.furWhite, 0);

  // Alert head, white muzzle blaze, half-cocked ears, and amber eyes
  vol.box(cx - 3, 11, 15, cx + 3, 15, 19, p.furBlack, 0);
  vol.box(cx - 1, 11, 16, cx + 1, 15, 20, p.furWhite, 0);
  vol.set(cx, 13, 20, p.noseDark, 1);
  vol.symSet(2, 13, 18, p.eyeAmber, 1);
  vol.symBox(2, 15, 15, 3, 17, 16, p.furBlack, 0);
}

/* ============================================================================
 * PART 2: 16 EXOTIC DOMESTICATED BEASTS & COMPANION MINI-PETS SCULPTORS
 * ========================================================================== */

function sculptTrufflePiglet(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  vol.symBox(2, 0, 4, 3, 2, 5, p.hoofDark, 1);
  vol.symBox(2, 0, 11, 3, 2, 12, p.hoofDark, 1);
  vol.box(cx - 4, 2, 3, cx + 4, 8, 13, (vx, vy, vz) =>
    ((vy + vz) % 3 === 0 ? p.coatStripe : p.coatBrown),
  0);
  vol.box(cx, 7, 2, cx, 9, 3, p.coatBrown, 0);

  // Lowered sniffing head with black truffle-rooting snout
  vol.box(cx - 3, 3, 13, cx + 3, 8, 16, p.coatBrown, 0);
  vol.box(cx - 2, 3, 16, cx + 2, 6, 17, p.snoutBlack, 1);
  vol.symBox(2, 8, 13, 3, 9, 15, p.earInner, 0);
  vol.symSet(3, 6, 15, p.eyeDark, 1);
}

function sculptSnowFerret(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Short pink-padded paws and arched sinuous white body
  vol.symBox(1, 0, 5, 2, 1, 6, p.pawPad, 0);
  vol.symBox(1, 0, 13, 2, 1, 14, p.pawPad, 0);
  vol.box(cx - 2, 1, 5, cx + 2, 5, 7, p.furCream, 0);
  vol.box(cx - 2, 3, 7, cx + 2, 7, 12, p.furWhite, 0);
  vol.box(cx - 2, 1, 12, cx + 2, 6, 15, p.furWhite, 0);

  // Long dark-tipped tail resting onto ground behind
  vol.box(cx - 1, 1, 2, cx + 1, 3, 5, p.furCream, 0);
  vol.box(cx - 1, 0, 1, cx + 1, 2, 2, p.tailTip, 0);

  // Upright curious neck, rounded ears, pink nose, and bead eyes
  vol.box(cx - 2, 5, 14, cx + 2, 10, 17, p.furWhite, 0);
  vol.box(cx - 1, 7, 17, cx + 1, 9, 18, p.furCream, 0);
  vol.set(cx, 8, 18, p.nosePink, 1);
  vol.symSet(2, 9, 16, p.eyeDark, 1);
  vol.symSet(2, 10, 15, p.furCream, 0);
}

function sculptHomingPigeon(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Coral feet with tiny bamboo message tube strapped to right leg
  vol.symBox(1, 0, 6, 2, 0, 9, p.legCoral, 1);
  vol.symBox(1, 1, 7, 1, 3, 8, p.legCoral, 1);
  vol.box(cx + 2, 1, 7, cx + 2, 2, 8, p.tubeBamboo, 1);

  // Plump grey pigeon body, dark wing bars, and iridescent green-sheen neck
  vol.box(cx - 3, 3, 4, cx + 3, 8, 11, p.plumeGrey, 0);
  vol.box(cx - 2, 4, 9, cx + 2, 8, 12, p.chestLight, 0);
  vol.symBox(3, 4, 5, 4, 7, 10, p.wingBar, 0);
  vol.box(cx - 2, 4, 1, cx + 2, 6, 4, p.wingBar, 0);

  vol.box(cx - 2, 8, 9, cx + 2, 10, 12, p.neckSheen, 0);
  vol.box(cx - 2, 10, 10, cx + 2, 13, 13, p.plumeGrey, 0);
  vol.box(cx, 11, 13, cx, 11, 14, p.beakHorn, 1);
  vol.symSet(2, 11, 12, p.eyeDark || 0x161414, 1);
}

function sculptMossTortoise(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Four thick stumpy olive legs
  vol.symBox(4, 0, 4, 5, 2, 6, p.skinOlive, 0);
  vol.symBox(4, 0, 11, 5, 2, 13, p.skinOlive, 0);

  // Broad rimmed stone carapace with lush stepped moss blanket on top
  vol.box(cx - 6, 2, 3, cx + 6, 4, 14, p.shellRim, 0);
  vol.box(cx - 5, 4, 4, cx + 5, 8, 13, p.shellStone, 0);
  vol.box(cx - 4, 8, 5, cx + 4, 9, 12, p.mossGreen, 0);
  vol.box(cx - 2, 9, 6, cx + 3, 10, 10, p.mossBright, 0);

  // Stub tail and extended gentle tortoise head
  vol.box(cx, 2, 1, cx, 3, 3, p.skinOlive, 0);
  vol.box(cx - 2, 2, 14, cx + 2, 5, 17, p.skinOlive, 0);
  vol.symSet(2, 4, 16, p.eyeDark, 1);
}

function sculptGlowLizard(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Sprawled clawed limbs grounded at y=0
  vol.symBox(3, 0, 5, 5, 2, 7, p.clawDark, 0);
  vol.symBox(3, 0, 12, 5, 2, 14, p.clawDark, 0);

  // Low slate body, pale belly, and bioluminescent cyan dorsal spine & spots
  vol.box(cx - 3, 1, 5, cx + 3, 5, 15, (vx, vy, vz) => {
    if (vy === 1) return p.scaleBelly;
    if (vy === 5 && ((vz & 1) === 0)) return p.glowCyan;
    return p.scaleSlate;
  }, 0);
  vol.box(cx, 5, 6, cx, 7, 14, p.glowCyan, 1);
  vol.symSet(3, 4, 8, p.glowDeep, 1);
  vol.symSet(3, 4, 11, p.glowDeep, 1);

  // Tapering grounded tail and wedge head with gold eyes
  vol.box(cx - 1, 1, 1, cx + 1, 3, 5, p.scaleSlate, 0);
  vol.set(cx, 3, 2, p.glowCyan, 1);
  vol.box(cx - 2, 2, 15, cx + 2, 5, 18, p.scaleSlate, 0);
  vol.box(cx - 1, 2, 17, cx + 1, 3, 18, p.glowDeep, 1);
  vol.symSet(2, 4, 17, p.eyeGold, 1);
}

function sculptTreeFrog(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded bog-leaf pad and orange suction-toe feet
  vol.box(cx - 5, 0, 2, cx + 5, 0, 11, p.leafBase, 0);
  vol.symBox(2, 1, 3, 4, 2, 6, p.skinLeaf, 0);
  vol.symBox(2, 1, 8, 3, 2, 10, p.toeOrange, 1);

  // Crouched emerald frog body studded with gold spots and cream vocal sac
  vol.box(cx - 3, 1, 4, cx + 3, 7, 10, (vx, vy, vz) => {
    if (vy <= 2 && vz >= 7) return p.skinBelly;
    if (vy >= 6 && ((vx + vz) % 3 === 0)) return p.spotGold;
    return p.skinLeaf;
  }, 0);
  vol.box(cx - 2, 3, 10, cx + 2, 6, 12, p.skinBelly, 0);
  vol.box(cx - 3, 5, 9, cx + 3, 8, 12, p.skinLeaf, 0);
  vol.symBox(2, 8, 10, 3, 9, 11, p.eyeRuby, 1);
}

function sculptRedSquirrel(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded hind haunches and upright russet body with cream belly
  vol.symBox(1, 0, 6, 3, 2, 9, p.furRusset, 0);
  vol.box(cx - 2, 1, 6, cx + 2, 8, 10, (vx, vy, vz) =>
    vz >= 9 ? p.bellyCream : p.furRusset,
  0);

  // Forepaws holding a brown pinecone against chest (6-connected at z=10..12)
  vol.symBox(1, 5, 10, 2, 6, 11, p.furBright, 0);
  vol.box(cx - 1, 5, 11, cx + 1, 7, 13, p.nutBrown, 1);

  // Head with tufted russet ears
  vol.box(cx - 2, 8, 8, cx + 2, 12, 12, p.furBright, 0);
  vol.symSet(2, 10, 11, p.eyeDark, 1);
  vol.symBox(1, 12, 8, 2, 14, 9, p.earTuft, 0);

  // Huge plush tail curling up over the back (connected at z=6)
  vol.box(cx - 2, 2, 3, cx + 2, 9, 6, p.furRusset, 0);
  vol.box(cx - 3, 8, 2, cx + 3, 15, 5, p.furBright, 0);
  vol.box(cx - 2, 13, 4, cx + 2, 16, 7, p.furRusset, 0);
}

function sculptSandFennec(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Dainty cream paws and sandy body
  vol.symBox(2, 0, 5, 3, 4, 6, p.coatCream, 0);
  vol.symBox(2, 0, 11, 3, 4, 12, p.coatCream, 0);
  vol.box(cx - 3, 4, 4, cx + 3, 9, 13, (vx, vy) => (vy === 4 ? p.coatCream : p.coatSand), 0);

  // Fluffy dark-tipped sand tail
  vol.box(cx - 2, 4, 1, cx + 2, 7, 4, p.coatShade, 0);
  vol.box(cx - 1, 4, 0, cx + 1, 6, 1, p.tailTip, 0);

  // Delicate pointed muzzle and oversized triangular radar ears
  vol.box(cx - 3, 8, 12, cx + 3, 12, 16, p.coatSand, 0);
  vol.box(cx - 1, 8, 16, cx + 1, 10, 17, p.coatCream, 0);
  vol.set(cx, 9, 17, p.tailTip, 1);
  vol.symSet(2, 10, 15, p.eyeDark, 1);
  vol.symBox(2, 12, 12, 5, 15, 14, p.coatShade, 0);
  vol.symBox(3, 15, 12, 5, 16, 13, p.coatSand, 0);
  vol.symBox(3, 12, 14, 4, 14, 14, p.earInner, 0);
}

function sculptWashRaccoon(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Dark nimble paws and arched grey-brown body
  vol.symBox(2, 0, 6, 3, 3, 7, p.pawDark, 0);
  vol.symBox(2, 0, 13, 3, 3, 14, p.pawDark, 0);
  vol.box(cx - 4, 3, 5, cx + 4, 10, 14, p.furGrey, 0);

  // Striped bushy tail resting low behind
  vol.box(cx - 2, 2, 1, cx + 2, 6, 5, (vx, vy, vz) =>
    ((vz & 1) === 0 ? p.tailBand : p.furLight),
  0);

  // Bandit-masked face, white brows, and pointed snout
  vol.box(cx - 3, 6, 14, cx + 3, 11, 17, p.furLight, 0);
  vol.box(cx - 3, 7, 15, cx + 3, 9, 17, p.maskBlack, 0);
  vol.box(cx - 1, 6, 17, cx + 1, 8, 19, p.furLight, 0);
  vol.set(cx, 7, 19, p.maskBlack, 1);
  vol.symSet(2, 8, 17, p.eyeDark, 1);
  vol.symBox(2, 11, 14, 3, 12, 15, p.furGrey, 0);
}

function sculptHeraldFinch(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Wooden T-perch stand grounded at y=0
  vol.box(cx - 3, 0, 5, cx + 3, 1, 9, p.perchWood, 0);
  vol.box(cx - 1, 1, 6, cx + 1, 4, 8, p.perchWood, 0);
  vol.box(cx - 4, 4, 6, cx + 4, 5, 8, p.perchWood, 0);

  // Jade songbird with warm golden breast perched on crossbar
  vol.symSet(1, 5, 7, p.beakAmber, 1);
  vol.box(cx - 2, 5, 5, cx + 2, 10, 10, (vx, vy, vz) => {
    if (vz >= 9 && vy <= 8) return p.breastGold;
    if (vy === 5) return p.bellyPale;
    return p.plumeJade;
  }, 0);
  vol.symBox(2, 6, 5, 3, 9, 9, p.wingDeep, 0);
  vol.box(cx - 1, 6, 2, cx + 1, 8, 5, p.wingDeep, 0);

  // Round head, crest feather, and amber beak
  vol.box(cx - 2, 10, 7, cx + 2, 13, 11, p.plumeJade, 0);
  vol.set(cx, 13, 8, p.wingDeep, 0);
  vol.box(cx, 11, 11, cx, 11, 12, p.beakAmber, 1);
  vol.symSet(2, 11, 10, p.eyeDark, 1);
}

function sculptFleeceAlpaca(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Hooves and woolly legs
  vol.symBox(2, 0, 5, 3, 1, 6, p.hoofDark, 1);
  vol.symBox(2, 0, 13, 3, 1, 14, p.hoofDark, 1);
  vol.symBox(2, 2, 5, 3, 7, 6, p.fleeceApricot, 0);
  vol.symBox(2, 2, 13, 3, 7, 14, p.fleeceApricot, 0);

  // Fluffy cloud torso and stub tail
  vol.box(cx - 4, 7, 4, cx + 4, 14, 15, (vx, vy, vz) =>
    ((vx + vy + vz) & 1) === 0 ? p.fleeceCream : p.fleeceApricot,
  0);
  vol.box(cx - 1, 11, 2, cx + 1, 14, 4, p.fleeceShade, 0);

  // Signature tall woolly alpaca neck, red woven neck scarf, and sweet face
  vol.box(cx - 2, 13, 13, cx + 2, 20, 16, p.fleeceCream, 0);
  vol.box(cx - 2, 14, 13, cx + 2, 15, 16, p.scarfRed, 1);
  vol.box(cx - 2, 18, 14, cx + 2, 21, 18, p.faceTan, 0);
  vol.box(cx - 2, 20, 14, cx + 2, 22, 17, p.fleeceCream, 0);
  vol.symBox(2, 22, 14, 2, 23, 15, p.fleeceShade, 0);
  vol.symSet(2, 19, 17, p.eyeDark, 1);
}

function sculptGardenHedgehog(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Tiny pink paws and cream belly grounded on y=0
  vol.symBox(2, 0, 4, 3, 1, 5, p.pawPink, 0);
  vol.symBox(2, 0, 10, 3, 1, 11, p.pawPink, 0);
  vol.box(cx - 3, 1, 3, cx + 3, 3, 12, p.faceCream, 0);

  // Domed checkerboard spiny quill mantle
  vol.box(cx - 4, 2, 3, cx + 4, 8, 11, (vx, vy, vz) =>
    ((vx + vy + vz) & 1) === 0 ? p.quillDark : p.quillTip,
  0);
  vol.box(cx - 3, 8, 4, cx + 3, 9, 10, p.quillDark, 0);

  // Pointed cream snout, dark nose button, and bead eyes
  vol.box(cx - 2, 2, 11, cx + 2, 6, 14, p.faceCream, 0);
  vol.set(cx, 3, 14, p.noseDark, 1);
  vol.symSet(2, 4, 13, p.eyeDark, 1);
}

function sculptAmberGecko(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Splayed sticky toe pads grounded at y=0
  vol.symBox(3, 0, 6, 5, 1, 8, p.skinPale, 0);
  vol.symBox(3, 0, 11, 5, 1, 13, p.skinPale, 0);

  // Spotted amber body and plump nutrient-storing banded tail
  vol.box(cx - 3, 1, 6, cx + 3, 4, 13, (vx, vy, vz) => {
    if (vy === 1) return p.skinPale;
    if (((vx + vz) % 3) === 0) return p.spotBrown;
    return p.skinAmber;
  }, 0);
  vol.box(cx - 2, 1, 1, cx + 2, 4, 6, (vx, vy, vz) =>
    ((vz & 1) === 0 ? p.tailBand : p.skinPale),
  0);

  // Broad smiling gecko head with pink tongue tip
  vol.box(cx - 3, 1, 13, cx + 3, 5, 16, p.skinAmber, 0);
  vol.set(cx, 2, 17, p.tonguePink, 1);
  vol.symSet(3, 4, 15, p.eyeDark, 1);
}

function sculptCreekOtter(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Webbed chestnut paws, sleek low body, and thick rudder tail
  vol.symBox(2, 0, 6, 4, 1, 8, p.furShade, 0);
  vol.symBox(2, 0, 14, 4, 1, 16, p.furShade, 0);
  vol.box(cx - 3, 1, 6, cx + 3, 6, 16, (vx, vy) => (vy === 1 ? p.throatCream : p.furChestnut), 0);
  vol.box(cx - 2, 1, 1, cx + 2, 3, 6, p.furShade, 0);

  // Raised cream-throated chest cradling a grey river pebble, plus whiskered head
  vol.box(cx - 2, 4, 15, cx + 2, 9, 19, p.furChestnut, 0);
  vol.box(cx - 1, 4, 18, cx + 1, 8, 19, p.throatCream, 0);
  vol.box(cx - 1, 4, 19, cx + 1, 5, 20, p.pebbleGrey, 1);
  vol.box(cx - 2, 7, 17, cx + 2, 11, 20, p.furChestnut, 0);
  vol.set(cx, 8, 20, p.noseDark, 1);
  vol.symSet(2, 9, 19, p.eyeDark, 1);
}

function sculptCrestCockatoo(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded wooden perch stand
  vol.box(cx - 3, 0, 5, cx + 3, 1, 10, p.perchWood, 0);
  vol.box(cx - 1, 1, 7, cx + 1, 4, 8, p.perchWood, 0);
  vol.box(cx - 4, 4, 7, cx + 4, 5, 8, p.perchWood, 0);

  // White parrot body, folded cream wings, and tail feathers
  vol.symSet(1, 5, 8, p.beakCharcoal, 1);
  vol.box(cx - 3, 5, 5, cx + 3, 11, 10, p.plumeWhite, 0);
  vol.symBox(3, 6, 5, 4, 10, 9, p.plumeShade, 0);
  vol.box(cx - 2, 3, 3, cx + 2, 7, 5, p.plumeShade, 0);

  // Head, blush cheeks, curved charcoal beak, and tall fanned yellow crest
  vol.box(cx - 2, 11, 6, cx + 2, 14, 11, p.plumeWhite, 0);
  vol.symSet(2, 12, 9, p.cheekBlush, 0);
  vol.symSet(2, 13, 10, p.eyeDark, 1);
  vol.box(cx, 11, 11, cx, 13, 12, p.beakCharcoal, 1);
  vol.box(cx - 1, 14, 6, cx + 1, 17, 9, p.crestYellow, 0);
  vol.set(cx, 17, 10, p.crestYellow, 0);
}

function sculptGliderSquirrel(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Birch branch stump grounded at y=0
  vol.box(cx - 2, 0, 6, cx + 2, 5, 9, p.branchWood, 0);

  // Perched silver-grey body with spread cream gliding patagium membranes
  vol.box(cx - 2, 5, 5, cx + 2, 10, 11, (vx, vy) => (vy === 5 ? p.bellyWhite : p.furSilver), 0);
  vol.symBox(3, 6, 6, 6, 8, 10, p.membraneCream, 0);
  vol.symBox(3, 8, 7, 5, 9, 9, p.furShade, 0);

  // Flat rudder tail and big-eyed nocturnal head
  vol.box(cx - 2, 6, 2, cx + 2, 8, 5, p.furShade, 0);
  vol.box(cx - 2, 10, 8, cx + 2, 13, 12, p.furSilver, 0);
  vol.symSet(2, 11, 11, p.eyeLarge, 1);
  vol.symSet(2, 13, 9, p.furShade, 0);
}

/* ============================================================================
 * PART 3: 8 RANCH TROUGHS, INCUBATORS, SHEARING & APIARY FACILITY SCULPTORS
 * ========================================================================== */

function sculptWaterTrough(vol, spec) {
  const p = spec.palette;

  // Heavy oak trestle feet and iron strapping bands
  vol.box(2, 0, 2, 5, 3, 11, p.woodDark, 0);
  vol.box(20, 0, 2, 23, 3, 11, p.woodDark, 0);
  vol.box(1, 3, 2, 24, 9, 11, p.woodMain, 0);
  vol.box(3, 3, 1, 5, 9, 12, p.ironBand, 1);
  vol.box(20, 3, 1, 22, 9, 12, p.ironBand, 1);

  // Recessed water basin filled with clear rippled well water + brass drain plug
  vol.box(3, 7, 4, 22, 9, 9, (vx, vy, vz) =>
    ((vx + vz) % 3 === 0 ? p.waterLight : p.waterBlue),
  1);
  vol.box(24, 4, 6, 24, 5, 7, p.plugBrass, 1);
}

function sculptEggIncubator(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Corner legs, lower warm-water clay chamber, and brass latch
  vol.symBox(5, 0, 3, 7, 2, 5, p.woodTrim, 0);
  vol.symBox(5, 0, 12, 7, 2, 14, p.woodTrim, 0);
  vol.box(2, 2, 3, 15, 7, 14, p.woodBox, 0);
  vol.box(4, 3, 5, 13, 6, 12, p.clayWarm, 0);
  vol.box(cx - 1, 5, 14, cx + 1, 7, 15, p.brassLatch, 1);

  // Upper straw brood nest cradling 6 warm eggs + raised back hood
  vol.box(2, 7, 3, 15, 11, 14, p.woodTrim, 0);
  vol.box(3, 8, 4, 14, 10, 13, (vx, vy, vz) =>
    ((vx + vz) & 1) === 0 ? p.strawGold : p.strawDeep,
  0);
  vol.box(5, 11, 6, 6, 12, 7, p.eggCream, 1);
  vol.box(8, 11, 6, 9, 12, 7, p.eggCream, 1);
  vol.box(11, 11, 6, 12, 12, 7, p.eggCream, 1);
  vol.box(6, 11, 10, 7, 12, 11, p.eggCream, 1);
  vol.box(10, 11, 10, 11, 12, 11, p.eggCream, 1);
  vol.box(2, 11, 3, 15, 14, 5, p.woodBox, 0);
}

function sculptShearingStand(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Crossed base beams, iron swivel gear pedestal, and octagonal wooden turntable
  vol.box(cx - 7, 0, cz - 2, cx + 7, 1, cz + 2, p.plankDark, 0);
  vol.box(cx - 2, 0, cz - 7, cx + 2, 1, cz + 7, p.plankDark, 0);
  vol.box(cx - 3, 2, cz - 3, cx + 3, 4, cz + 3, p.ironGear, 1);

  vol.box(cx - 7, 5, cz - 5, cx + 7, 6, cz + 5, p.plankLight, 0);
  vol.box(cx - 5, 5, cz - 7, cx + 5, 6, cz + 7, p.plankLight, 0);

  // Padded leather neck stanchion post, steel shears holstered on side, and trimmed fleece tuft
  vol.box(cx - 1, 7, cz + 4, cx + 1, 14, cz + 5, p.plankDark, 0);
  vol.box(cx - 3, 13, cz + 4, cx + 3, 15, cz + 6, p.strapLeather, 0);
  vol.box(cx + 6, 7, cz - 1, cx + 7, 10, cz + 1, p.shearSteel, 1);
  vol.box(cx - 4, 7, cz - 3, cx - 1, 9, cz, p.woolTuft, 0);
}

function sculptNestingCoop(vol, spec) {
  const p = spec.palette;

  // Four stout legs, lower & upper pine nesting tiers, dividers, and sloped shingle roof
  vol.box(2, 0, 3, 4, 3, 5, p.pineDark, 0);
  vol.box(17, 0, 3, 19, 3, 5, p.pineDark, 0);
  vol.box(2, 0, 10, 4, 3, 12, p.pineDark, 0);
  vol.box(17, 0, 10, 19, 3, 12, p.pineDark, 0);

  // Tier 1 box + front egg tray + walking ramp
  vol.box(2, 3, 3, 19, 10, 12, p.pineMain, 0);
  vol.box(3, 4, 5, 9, 6, 12, p.strawYellow, 0);
  vol.box(12, 4, 5, 18, 6, 12, p.strawYellow, 0);
  vol.box(2, 3, 12, 19, 5, 14, p.pineDark, 0);
  vol.set(6, 5, 13, p.eggBrown, 1);
  vol.set(15, 5, 13, p.eggWhite, 1);

  // Tier 2 box + straw + eggs + pitched roof
  vol.box(2, 10, 3, 19, 17, 12, p.pineMain, 0);
  vol.box(10, 4, 4, 11, 17, 12, p.pineDark, 0);
  vol.box(3, 11, 5, 9, 13, 12, p.strawYellow, 0);
  vol.box(12, 11, 5, 18, 13, 12, p.strawYellow, 0);
  vol.set(5, 13, 11, p.eggWhite, 1);
  vol.set(14, 13, 11, p.eggBrown, 1);

  vol.box(1, 17, 2, 20, 19, 13, p.roofShingle, 0);
  vol.box(3, 19, 3, 18, 20, 11, p.roofShingle, 0);
}

function sculptSaltLickRack(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Weighted stone base, central timber post, tray, pink rock-salt block, and rain hood
  vol.box(cx - 5, 0, cz - 5, cx + 5, 2, cz + 5, p.stoneBase, 0);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 17, cz + 1, p.postWood, 0);
  vol.box(cx - 4, 7, cz - 4, cx + 4, 8, cz + 4, p.roofWood, 0);

  // Pink Himalayan-style mineral salt block pinned on iron rod
  vol.box(cx - 3, 9, cz - 3, cx + 3, 13, cz + 3, (vx, vy, vz) =>
    ((vx + vy + vz) & 1) === 0 ? p.saltPink : p.saltDeep,
  0);
  vol.box(cx, 9, cz, cx, 15, cz, p.ironPin, 1);

  // Sloped rain-shelter roof
  vol.box(cx - 5, 17, cz - 5, cx + 5, 18, cz + 5, p.roofWood, 0);
  vol.box(cx - 3, 18, cz - 4, cx + 3, 20, cz + 4, p.postWood, 0);
}

function sculptHayManger(vol, spec) {
  const p = spec.palette;

  // Grounded legs and lower catch tray
  vol.box(2, 0, 2, 4, 4, 11, p.timberDark, 0);
  vol.box(17, 0, 2, 19, 4, 11, p.timberDark, 0);
  vol.box(2, 3, 2, 19, 5, 11, p.trayWood, 0);
  vol.box(2, 4, 3, 3, 5, 10, p.ironBolt, 1);
  vol.box(18, 4, 3, 19, 5, 10, p.ironBolt, 1);

  // Cured golden-green meadow hay core held inside slatted wooden crib bars
  vol.box(4, 5, 4, 17, 16, 9, (vx, vy, vz) =>
    ((vx + vy + vz) % 3 === 0 ? p.hayGreen : p.hayGold),
  0);
  vol.box(2, 5, 3, 3, 17, 10, p.timberMain, 0);
  vol.box(18, 5, 3, 19, 17, 10, p.timberMain, 0);
  vol.box(2, 16, 3, 19, 18, 10, p.timberDark, 0);

  for (let x = 5; x <= 16; x += 3) {
    vol.box(x, 5, 3, x, 16, 3, p.timberMain, 0);
    vol.box(x, 5, 10, x, 16, 10, p.timberMain, 0);
  }
}

function sculptDovecotePerch(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Crossed timber base, tall pole, crossed birch perches, grain bowl, and brass bell
  vol.box(cx - 5, 0, cz - 2, cx + 5, 1, cz + 2, p.poleWood, 0);
  vol.box(cx - 2, 0, cz - 5, cx + 2, 1, cz + 5, p.poleWood, 0);
  vol.box(cx - 1, 2, cz - 1, cx + 1, 14, cz + 1, p.poleWood, 0);

  vol.box(cx - 6, 10, cz, cx + 6, 11, cz, p.perchBirch, 0);
  vol.box(cx, 12, cz - 5, cx, 13, cz + 5, p.perchBirch, 0);
  vol.box(cx + 4, 8, cz - 1, cx + 4, 10, cz + 1, p.bellGold, 1);
  vol.box(cx - 4, 11, cz - 1, cx - 2, 12, cz + 1, p.seedBowl, 0);

  // Twin-chamber cream dovecote house with slate gable roof
  vol.box(cx - 5, 14, cz - 4, cx + 5, 21, cz + 4, p.houseCream, 0);
  vol.box(cx - 3, 15, cz + 4, cx - 2, 18, cz + 4, p.poleWood, 0);
  vol.box(cx + 2, 15, cz + 4, cx + 3, 18, cz + 4, p.poleWood, 0);
  vol.box(cx - 6, 21, cz - 5, cx + 6, 22, cz + 5, p.roofSlate, 1);
  vol.box(cx - 4, 22, cz - 4, cx + 4, 24, cz + 4, p.roofSlate, 1);
  vol.box(cx - 2, 24, cz - 3, cx + 2, 25, cz + 3, p.roofSlate, 1);
}

function sculptCedarApiary(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Four damp-proof stand legs and landing board
  vol.symBox(4, 0, 4, 5, 3, 5, p.legWood, 0);
  vol.symBox(4, 0, 12, 5, 3, 13, p.legWood, 0);
  vol.box(3, 3, 3, 14, 4, 15, p.legWood, 0);

  // Three stacked cedar super boxes with dark hive slot and golden honey dribble
  vol.box(3, 4, 4, 14, 9, 13, p.cedarWarm, 0);
  vol.box(cx - 2, 4, 13, cx + 2, 5, 14, p.entryDark, 1);
  vol.box(3, 9, 4, 14, 10, 13, p.cedarBand, 0);
  vol.box(3, 10, 4, 14, 14, 13, p.cedarWarm, 0);
  vol.box(3, 14, 4, 14, 15, 13, p.cedarBand, 0);
  vol.box(3, 15, 4, 14, 18, 13, p.cedarWarm, 0);
  vol.box(cx + 2, 13, 13, cx + 4, 15, 14, p.honeyGold, 1);

  // Weatherproof tin-clad pitched roof cap
  vol.box(2, 18, 3, 15, 20, 14, p.roofTin, 1);
  vol.box(4, 20, 4, 13, 21, 13, p.roofTin, 1);
}

export const RANCH_SCULPTORS = Object.freeze({
  // 12 Livestock & Poultry
  dairy_cow: sculptDairyCow,
  fleece_sheep: sculptFleeceSheep,
  horned_goat: sculptHornedGoat,
  pack_mule: sculptPackMule,
  barred_hen: sculptBarredHen,
  farm_goose: sculptFarmGoose,
  puddle_duck: sculptPuddleDuck,
  spotted_pig: sculptSpottedPig,
  plow_ox: sculptPlowOx,
  meadow_rabbit: sculptMeadowRabbit,
  honeybee_cluster: sculptHoneybeeCluster,
  herding_sheepdog: sculptHerdingSheepdog,

  // 16 Companion Pets & Domesticated Beasts
  truffle_piglet: sculptTrufflePiglet,
  snow_ferret: sculptSnowFerret,
  homing_pigeon: sculptHomingPigeon,
  moss_tortoise: sculptMossTortoise,
  glow_lizard: sculptGlowLizard,
  tree_frog: sculptTreeFrog,
  red_squirrel: sculptRedSquirrel,
  sand_fennec: sculptSandFennec,
  wash_raccoon: sculptWashRaccoon,
  herald_finch: sculptHeraldFinch,
  fleece_alpaca: sculptFleeceAlpaca,
  garden_hedgehog: sculptGardenHedgehog,
  amber_gecko: sculptAmberGecko,
  creek_otter: sculptCreekOtter,
  crest_cockatoo: sculptCrestCockatoo,
  glider_squirrel: sculptGliderSquirrel,

  // 8 Ranch Facilities & Coops
  water_trough: sculptWaterTrough,
  egg_incubator: sculptEggIncubator,
  shearing_stand: sculptShearingStand,
  nesting_coop: sculptNestingCoop,
  salt_lick_rack: sculptSaltLickRack,
  hay_manger: sculptHayManger,
  dovecote_perch: sculptDovecotePerch,
  cedar_apiary: sculptCedarApiary,
});
