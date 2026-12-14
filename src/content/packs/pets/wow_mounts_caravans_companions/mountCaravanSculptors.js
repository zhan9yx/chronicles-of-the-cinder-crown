/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/mountCaravanSculptors.js
 * Twenty-four morphologically distinct stepped micro-voxel sculptors for
 * `pack_c6_wow_mounts_caravans_companions`:
 *   - 6 Natural Mounts & Pack Beasts (horse, strider featherbeast, antlered stag,
 *     twin-hump camel, highland yak, sandflats lizard)
 *   - 6 Natural Companion Pets (wood owl, russet fox, frost wolf, trail hound,
 *     tabby cat, white ermine)
 *   - 8 Fantasy Barded Mounts & Original Familiars (steel-barded warhorse, magma drake,
 *     ironhorn battle ram, stormfeather hippogriff, nightshade panther, verdant gel,
 *     amber ooze, quartz-backed crab)
 *   - 4 Merchant Caravans, Sky Skiff & Cargo Sled (four-wheel canvas wagon, ironclad
 *     supply wagon, mana-keel sky skiff on landing cradle, iron-runner snowfield sled)
 *
 * Every sculptor grounds its feet / hooves / octagonal wheels / skids / cradle at vy = 0
 * and maintains strict 6-face voxel connectivity (0 floating voxels).
 */

/* ============================================================================
 * GROUP 1: 6 NATURAL MOUNTS & PACK BEASTS (`fauna`, <= 120 greedy quads)
 * ========================================================================== */

function sculptHorseSaddle(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Four shod hooves grounded at vy = 0 + lower cannon bones & knee joints
  for (const lz of [6, 17]) {
    vol.symBox(2, 0, lz, 3, 1, lz + 1, p.hoof, 1);
    vol.symBox(2, 2, lz, 3, 7, lz + 1, p.coatShade, 0);
    vol.symBox(2, 5, lz, 3, 5, lz + 1, p.coatLight, 0);
  }

  // Equine barrel torso, dapple shading & lighter underbelly
  vol.box(cx - 3, 8, 5, cx + 3, 13, 18, p.coatMain, 0);
  vol.box(cx - 2, 8, 7, cx + 2, 8, 16, p.coatLight, 0);
  vol.symBox(3, 11, 6, 3, 12, 9, p.coatLight, 0);

  // Blue saddle blanket, cushioned leather saddle, pommel/cantle & brass stirrups
  vol.box(cx - 4, 10, 9, cx + 4, 14, 15, p.blanketCloth, 1);
  vol.box(cx - 3, 14, 10, cx + 3, 15, 14, p.saddleLeather, 1);
  vol.box(cx - 2, 16, 10, cx + 2, 16, 10, p.saddleLeather, 1);
  vol.box(cx - 2, 16, 14, cx + 2, 16, 14, p.saddleLeather, 1);
  vol.symBox(4, 8, 12, 4, 10, 12, p.metalTrim, 1);
  vol.box(cx - 3, 10, 18, cx + 3, 11, 19, p.saddleLeather, 1);

  // Arched neck, dark mane crest, sculpted equine head, muzzle, ears & bridle
  vol.box(cx - 2, 13, 16, cx + 2, 18, 19, p.coatMain, 0);
  vol.box(cx - 1, 14, 15, cx + 1, 20, 16, p.maneTail, 0);
  vol.box(cx - 2, 17, 18, cx + 2, 20, 21, p.coatMain, 0);
  vol.box(cx - 1, 16, 21, cx + 1, 18, 23, p.coatLight, 0);
  vol.box(cx - 2, 17, 20, cx + 2, 18, 21, p.saddleLeather, 1);
  vol.symSet(2, 19, 20, p.eye, 0);
  vol.symBox(1, 21, 18, 2, 21, 19, p.coatShade, 0);

  // Flowing dark horse tail
  vol.box(cx - 1, 11, 3, cx + 1, 13, 5, p.maneTail, 0);
  vol.box(cx - 1, 6, 2, cx + 1, 11, 3, p.maneTail, 0);
}

function sculptStriderBird(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Three-toed powerful running talons grounded at vy = 0 + muscular scaled legs
  vol.symBox(2, 0, 9, 4, 1, 13, p.legScale, 0);
  vol.symBox(3, 0, 13, 3, 1, 14, p.coatShade, 0);
  vol.symBox(2, 2, 10, 3, 8, 11, p.legScale, 0);
  vol.symBox(2, 8, 9, 4, 10, 12, p.coatShade, 0);

  // Plump feathered avian body + folded wing plumes
  vol.box(cx - 4, 9, 5, cx + 4, 14, 15, p.coatMain, 0);
  vol.box(cx - 3, 9, 7, cx + 3, 9, 14, p.coatLight, 0);
  vol.symBox(4, 10, 6, 5, 13, 13, p.coatShade, 0);
  vol.symBox(5, 11, 7, 5, 12, 11, p.coatLight, 0);

  // Woven rattan riding saddle, green cloth pad & dual side water canteens
  vol.box(cx - 4, 14, 8, cx + 4, 15, 13, p.blanketCloth, 1);
  vol.box(cx - 3, 15, 9, cx + 3, 16, 12, p.saddleLeather, 1);
  vol.symBox(5, 12, 9, 5, 14, 11, p.metalTrim, 1);

  // Tall upright feathered neck, crested head & stout curved beak
  vol.box(cx - 1, 14, 14, cx + 1, 19, 16, p.coatMain, 0);
  vol.box(cx - 2, 18, 15, cx + 2, 21, 18, p.coatLight, 0);
  vol.box(cx - 1, 21, 14, cx + 1, 22, 17, p.crestPlume, 0);
  vol.box(cx - 1, 18, 18, cx + 1, 20, 20, p.beak, 0);
  vol.symSet(2, 20, 17, p.eye, 0);

  // Fan-stepped tail feathers
  vol.box(cx - 3, 12, 2, cx + 3, 15, 5, p.coatShade, 0);
  vol.box(cx - 2, 14, 1, cx + 2, 16, 3, p.crestPlume, 0);
}

function sculptAntlerStag(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Slender cloven hooves at vy = 0 & long agile deer legs
  for (const lz of [5, 16]) {
    vol.symBox(2, 0, lz, 3, 1, lz + 1, p.hoof, 1);
    vol.symBox(2, 2, lz, 3, 8, lz + 1, p.coatShade, 0);
  }

  // Lithe woodland stag torso & cream chest ruff
  vol.box(cx - 3, 9, 4, cx + 3, 13, 17, p.coatMain, 0);
  vol.box(cx - 2, 9, 16, cx + 2, 13, 18, p.coatLight, 0);

  // Forest-green felt saddle pad, leather cinch & brass chest strap
  vol.box(cx - 4, 11, 8, cx + 4, 14, 14, p.blanketCloth, 1);
  vol.box(cx - 3, 14, 9, cx + 3, 15, 13, p.saddleLeather, 1);
  vol.box(cx - 3, 11, 17, cx + 3, 12, 18, p.metalTrim, 1);

  // Proud upright neck, stag head & branching stepped bone antlers (6-face joined)
  vol.box(cx - 2, 13, 15, cx + 2, 18, 18, p.coatMain, 0);
  vol.box(cx - 2, 17, 17, cx + 2, 20, 20, p.coatMain, 0);
  vol.box(cx - 1, 17, 20, cx + 1, 18, 22, p.coatShade, 0);
  vol.symSet(2, 19, 19, p.eye, 0);
  vol.symBox(3, 19, 17, 3, 20, 18, p.coatLight, 0);

  // Multi-tine stepped crown antlers
  vol.symBox(2, 20, 17, 3, 22, 18, p.antlerBone, 1);
  vol.symBox(3, 22, 16, 6, 23, 18, p.antlerBone, 1);
  vol.symBox(5, 23, 15, 6, 24, 16, p.antlerBone, 1);
  vol.symBox(3, 23, 18, 4, 24, 19, p.antlerBone, 1);

  // Short white-flagged deer tail
  vol.box(cx - 1, 12, 2, cx + 1, 14, 4, p.coatLight, 0);
}

function sculptPackCamel(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Broad padded desert feet grounded at vy = 0 + long sturdy legs
  for (const lz of [6, 17]) {
    vol.symBox(2, 0, lz - 1, 4, 1, lz + 1, p.hoof, 0);
    vol.symBox(2, 2, lz, 3, 8, lz + 1, p.coatShade, 0);
  }

  // Deep camel body + twin stepped fat humps (rear & front)
  vol.box(cx - 4, 9, 5, cx + 4, 14, 19, p.coatMain, 0);
  vol.box(cx - 3, 15, 6, cx + 3, 18, 9, p.coatShade, 0);
  vol.box(cx - 3, 15, 14, cx + 3, 18, 17, p.coatShade, 0);

  // Willow-wood cargo saddle frame nestled between humps + red rug + 4 blue sealed water casks
  vol.box(cx - 5, 12, 9, cx + 5, 15, 14, p.cargoCloth, 1);
  vol.box(cx - 4, 15, 10, cx + 4, 17, 13, p.saddleTimber, 1);
  vol.symBox(5, 10, 8, 6, 13, 10, p.waterCask, 1);
  vol.symBox(5, 10, 13, 6, 13, 15, p.waterCask, 1);

  // J-curved woolly camel neck & high-held desert head
  vol.box(cx - 2, 10, 19, cx + 2, 15, 21, p.maneWool, 0);
  vol.box(cx - 2, 14, 20, cx + 2, 19, 22, p.coatMain, 0);
  vol.box(cx - 2, 18, 21, cx + 2, 21, 24, p.coatLight, 0);
  vol.symSet(2, 20, 23, p.eye, 0);

  // Tufted camel tail
  vol.box(cx - 1, 9, 3, cx + 1, 13, 5, p.maneWool, 0);
}

function sculptPackYak(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Stout mountain hooves at vy = 0 + heavy stocky legs
  for (const lz of [6, 16]) {
    vol.symBox(3, 0, lz, 4, 2, lz + 2, p.hoof, 1);
    vol.symBox(3, 2, lz, 4, 5, lz + 2, p.coatShade, 0);
  }

  // Shaggy long-haired yak skirt hanging low (vy = 3..6) + massive shoulder hump
  vol.box(cx - 5, 4, 5, cx + 5, 12, 18, p.coatMain, 0);
  vol.symBox(5, 3, 6, 5, 6, 17, p.coatShade, 0);
  vol.box(cx - 4, 13, 13, cx + 4, 16, 18, p.coatLight, 0);

  // Timber pack frame, strapped grain sacks on both flanks & brass trail bell
  vol.box(cx - 5, 13, 7, cx + 5, 15, 13, p.saddleTimber, 1);
  vol.symBox(6, 8, 8, 7, 13, 13, p.grainSack, 1);
  vol.box(cx - 1, 6, 19, cx + 1, 8, 20, p.metalTrim, 1);

  // Broad lowered shaggy yak head & wide sweeping curved bone horns
  vol.box(cx - 3, 8, 18, cx + 3, 13, 22, p.coatShade, 0);
  vol.box(cx - 2, 8, 22, cx + 2, 10, 23, p.coatLight, 0);
  vol.symSet(3, 11, 20, p.eye, 0);
  vol.symBox(4, 11, 19, 6, 12, 20, p.hornBone, 1);
  vol.symBox(6, 12, 20, 7, 15, 21, p.hornBone, 1);

  // Bushy yak tail
  vol.box(cx - 2, 6, 2, cx + 2, 11, 5, p.coatShade, 0);
}

function sculptSandLizard(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Wide splayed reptile claws grounded at vy = 0 + bowed muscular limbs
  for (const lz of [8, 17]) {
    vol.symBox(5, 0, lz - 1, 7, 1, lz + 1, p.claw, 1);
    vol.symBox(4, 1, lz, 6, 5, lz + 1, p.scaleShade, 0);
  }

  // Low-slung scaled torso, pale sand belly & dorsal crest scales
  vol.box(cx - 4, 4, 7, cx + 4, 8, 19, p.scaleMain, 0);
  vol.box(cx - 3, 3, 8, cx + 3, 3, 18, p.bellyLight, 0);
  vol.box(cx, 9, 7, cx, 10, 10, p.ridgeCrest, 0);

  // Low-center-of-gravity strapped leather saddle & teal desert cloth
  vol.box(cx - 5, 6, 11, cx + 5, 9, 16, p.blanketCloth, 1);
  vol.box(cx - 3, 9, 11, cx + 3, 10, 15, p.saddleLeather, 1);
  vol.symBox(5, 5, 13, 5, 6, 14, p.metalTrim, 1);

  // Broad triangular lizard head & throat dewlap
  vol.box(cx - 3, 5, 19, cx + 3, 9, 23, p.scaleMain, 0);
  vol.box(cx - 2, 5, 23, cx + 2, 8, 25, p.scaleShade, 0);
  vol.box(cx - 1, 3, 19, cx + 1, 5, 22, p.bellyLight, 0);
  vol.symSet(3, 8, 22, p.eye, 0);

  // Long counter-balancing stepped lizard tail touching low near ground
  vol.box(cx - 2, 4, 3, cx + 2, 7, 7, p.scaleMain, 0);
  vol.box(cx - 1, 3, 0, cx + 1, 5, 3, p.scaleShade, 0);
}

/* ============================================================================
 * GROUP 2: 6 NATURAL COMPANION PETS (`pet`, <= 110 greedy quads)
 * ========================================================================== */

function sculptPetWoodOwl(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Perching talons grounded at vy = 0 + brass message scroll cylinder strapped on right leg
  vol.symBox(1, 0, 6, 3, 1, 9, p.beakTalon, 0);
  vol.symBox(2, 1, 7, 2, 3, 8, p.coatShade, 0);
  vol.box(cx + 3, 1, 7, cx + 4, 3, 8, p.collarLeather, 1);
  vol.box(cx + 4, 1, 6, cx + 4, 2, 9, p.scrollBrass, 1);

  // Plump mottled owl breast, speckled cream belly & folded wing feathers
  vol.box(cx - 3, 3, 5, cx + 3, 9, 10, p.coatMain, 0);
  vol.box(cx - 2, 3, 10, cx + 2, 8, 11, p.coatLight, 0);
  vol.symBox(4, 4, 5, 4, 9, 9, p.coatShade, 0);
  vol.box(cx - 2, 2, 3, cx + 2, 4, 5, p.coatShade, 0);

  // Wide facial disc, golden owl eyes, dark pupils, hooked beak & ear tufts
  vol.box(cx - 3, 9, 6, cx + 3, 13, 11, p.coatMain, 0);
  vol.box(cx - 2, 10, 11, cx + 2, 12, 11, p.coatLight, 0);
  vol.symSet(1, 11, 11, p.eye, 0);
  vol.set(cx, 10, 12, p.beakTalon, 0);
  vol.symBox(3, 13, 8, 4, 14, 9, p.coatShade, 0);
}

function sculptPetRussetFox(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Dainty black-socked paws grounded at vy = 0
  for (const lz of [7, 13]) {
    vol.symBox(2, 0, lz, 2, 2, lz + 1, p.pawSock, 0);
    vol.symBox(2, 3, lz, 2, 4, lz + 1, p.coatMain, 0);
  }

  // Lithe russet torso, white chest bib, green leather collar & brass bell
  vol.box(cx - 2, 4, 6, cx + 2, 8, 14, p.coatMain, 0);
  vol.box(cx - 1, 4, 13, cx + 1, 7, 15, p.coatLight, 0);
  vol.box(cx - 2, 6, 13, cx + 2, 8, 14, p.collarLeather, 1);
  vol.set(cx, 5, 15, p.bellBrass, 1);

  // Pointed fox muzzle, white cheeks, dark nose & tall black-tipped ears
  vol.box(cx - 2, 8, 13, cx + 2, 11, 16, p.coatMain, 0);
  vol.symBox(2, 8, 15, 2, 9, 16, p.coatLight, 0);
  vol.box(cx - 1, 8, 16, cx + 1, 9, 18, p.coatLight, 0);
  vol.set(cx, 9, 18, p.nose, 0);
  vol.symSet(2, 10, 16, p.eye, 0);
  vol.symBox(2, 12, 14, 2, 13, 15, p.coatShade, 0);
  vol.symSet(2, 14, 14, p.pawSock, 0);

  // Oversized fluffy brush tail with snow-white tip
  vol.box(cx - 2, 5, 3, cx + 2, 8, 6, p.coatMain, 0);
  vol.box(cx - 2, 6, 0, cx + 2, 9, 3, p.coatLight, 0);
}

function sculptPetFrostWolf(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Broad snow-paws at vy = 0 + sturdy wolf legs
  for (const lz of [6, 14]) {
    vol.symBox(2, 0, lz, 3, 1, lz + 1, p.coatLight, 0);
    vol.symBox(2, 2, lz, 3, 5, lz + 1, p.coatMain, 0);
  }

  // Thick double-coated frost-grey torso, slate dorsal saddle & white chest ruff
  vol.box(cx - 3, 6, 5, cx + 3, 10, 15, p.coatMain, 0);
  vol.box(cx - 2, 10, 6, cx + 2, 11, 14, p.coatShade, 0);
  vol.box(cx - 2, 6, 15, cx + 2, 10, 16, p.coatLight, 0);

  // Studded thick leather collar
  vol.box(cx - 3, 8, 14, cx + 3, 11, 15, p.collarLeather, 1);
  vol.symSet(3, 10, 15, p.studIron, 1);

  // Alert wolf head, muzzle, ice-blue eyes & pricked ears
  vol.box(cx - 3, 10, 15, cx + 3, 14, 18, p.coatMain, 0);
  vol.box(cx - 1, 10, 18, cx + 1, 12, 20, p.coatLight, 0);
  vol.set(cx, 12, 20, p.nose, 0);
  vol.symSet(2, 13, 18, p.eye, 0);
  vol.symBox(2, 15, 15, 3, 16, 16, p.coatShade, 0);

  // Low-held bushy winter wolf tail
  vol.box(cx - 1, 7, 2, cx + 1, 10, 5, p.coatShade, 0);
  vol.box(cx - 1, 5, 0, cx + 1, 8, 2, p.coatLight, 0);
}

function sculptPetTrailHound(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Short sturdy legs & white paws grounded at vy = 0
  for (const lz of [6, 13]) {
    vol.symBox(2, 0, lz, 3, 1, lz + 1, p.coatLight, 0);
    vol.symBox(2, 2, lz, 3, 3, lz + 1, p.coatMain, 0);
  }

  // Long low-slung hound body with dark saddle patch & white belly
  vol.box(cx - 3, 4, 5, cx + 3, 8, 15, p.coatMain, 0);
  vol.box(cx - 2, 7, 7, cx + 2, 8, 12, p.coatShade, 0);
  vol.box(cx - 2, 4, 14, cx + 2, 7, 16, p.coatLight, 0);

  // Dual miniature canvas saddlebag pouches + brass buckle strap
  vol.box(cx - 3, 8, 8, cx + 3, 9, 12, p.buckleBrass, 1);
  vol.symBox(4, 5, 8, 4, 8, 12, p.pouchCanvas, 1);

  // Friendly hound head, drooping long floppy ears & wet black nose
  vol.box(cx - 2, 7, 15, cx + 2, 11, 18, p.coatMain, 0);
  vol.box(cx - 1, 7, 18, cx + 1, 9, 19, p.coatLight, 0);
  vol.set(cx, 9, 19, p.nose, 0);
  vol.symSet(2, 10, 18, p.eye, 0);
  vol.symBox(3, 6, 15, 3, 10, 17, p.coatShade, 0);

  // Upward-curved white-tipped hound tail
  vol.box(cx - 1, 8, 3, cx + 1, 11, 5, p.coatMain, 0);
  vol.box(cx - 1, 11, 3, cx + 1, 12, 4, p.coatLight, 0);
}

function sculptPetTabbyCat(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Four white mitten paws grounded at vy = 0
  for (const lz of [6, 12]) {
    vol.symBox(2, 0, lz, 2, 1, lz + 1, p.coatLight, 0);
    vol.symBox(2, 2, lz, 2, 3, lz + 1, p.coatMain, 0);
  }

  // Supple striped tabby torso + red cord collar & golden bell
  vol.box(cx - 2, 4, 5, cx + 2, 7, 13, (vx, vy, vz) => {
    if (vy === 4) return p.coatLight;
    return vz % 2 === 0 ? p.coatStripe : p.coatMain;
  }, 0);
  vol.box(cx - 2, 6, 12, cx + 2, 8, 13, p.collarCord, 1);
  vol.set(cx, 5, 14, p.bellBrass, 1);

  // Rounded stepped cat head, M-stripe forehead, pink nose, green eyes & pointed ears
  vol.box(cx - 3, 7, 13, cx + 3, 11, 16, p.coatMain, 0);
  vol.box(cx - 1, 11, 14, cx + 1, 11, 16, p.coatStripe, 0);
  vol.box(cx - 1, 7, 16, cx + 1, 9, 17, p.coatLight, 0);
  vol.set(cx, 8, 17, p.nose, 0);
  vol.symSet(2, 9, 16, p.eye, 0);
  vol.symBox(2, 12, 13, 3, 13, 14, p.coatStripe, 0);

  // High-held striped cat tail with curved tip
  vol.box(cx, 7, 3, cx, 12, 5, p.coatMain, 0);
  vol.box(cx, 12, 2, cx, 13, 4, p.coatStripe, 0);
}

function sculptPetWhiteErmine(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Tiny short paws grounded at vy = 0 along elongated mustelid body
  for (const lz of [7, 14]) {
    vol.symBox(1, 0, lz, 2, 2, lz + 1, p.coatShade, 0);
  }

  // Sleek arched snow-white ermine body + leather harness & miniature acorn pouch
  vol.box(cx - 2, 2, 6, cx + 2, 5, 15, p.coatMain, 0);
  vol.box(cx - 2, 3, 10, cx + 2, 6, 12, p.harnessLeather, 1);
  vol.box(cx + 2, 3, 9, cx + 3, 5, 11, p.pouchTan, 1);
  vol.set(cx, 6, 11, p.buckleBrass, 1);

  // Perky raised neck, small round ears, pink nose & dark bead eyes
  vol.box(cx - 2, 5, 14, cx + 2, 9, 17, p.coatMain, 0);
  vol.box(cx - 2, 7, 16, cx + 2, 10, 19, p.coatMain, 0);
  vol.set(cx, 8, 19, p.nose, 0);
  vol.symSet(2, 9, 18, p.eye, 0);
  vol.symBox(2, 10, 16, 2, 11, 17, p.coatShade, 0);

  // Signature white tail ending in an ink-black tip
  vol.box(cx - 1, 2, 3, cx + 1, 4, 6, p.coatMain, 0);
  vol.box(cx - 1, 2, 0, cx + 1, 4, 3, p.tailTip, 0);
}

/* ============================================================================
 * GROUP 3: 8 BARDED FANTASY MOUNTS & FAMILIARS (`creature`, <= 160 greedy quads)
 * ========================================================================== */

function sculptBardedWarhorse(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Iron-shod hooves grounded at vy = 0 + steel greave cannon guards
  for (const lz of [6, 17]) {
    vol.symBox(2, 0, lz, 3, 1, lz + 1, p.maneTail, 1);
    vol.symBox(2, 2, lz, 3, 7, lz + 1, p.coatMain, 0);
    vol.symBox(2, 3, lz + 1, 3, 6, lz + 1, p.steelShade, 1);
  }

  // Heavy charger body draped in crimson caparison cloth with gold trim hem
  vol.box(cx - 4, 8, 4, cx + 4, 14, 19, p.coatMain, 0);
  vol.box(cx - 5, 7, 5, cx + 5, 13, 18, p.caparisonRed, 1);
  vol.box(cx - 5, 7, 5, cx + 5, 7, 18, p.goldTrim, 1);

  // Riveted steel peytral chestplate, flank plates & high-cantle knight war saddle
  vol.box(cx - 5, 9, 16, cx + 5, 14, 20, p.steelPlate, 1);
  vol.box(cx - 3, 10, 20, cx + 3, 13, 21, p.goldTrim, 1);
  vol.symBox(5, 10, 6, 5, 13, 10, p.steelPlate, 1);
  vol.box(cx - 3, 14, 10, cx + 3, 15, 15, p.saddleLeather, 1);
  vol.box(cx - 3, 15, 10, cx + 3, 17, 11, p.steelShade, 1);
  vol.box(cx - 3, 15, 15, cx + 3, 16, 15, p.steelShade, 1);

  // Armored crinet neck plates, equine head & steel chanfron face-plate
  vol.box(cx - 2, 14, 16, cx + 2, 19, 20, p.coatMain, 0);
  vol.box(cx - 2, 15, 15, cx + 2, 20, 17, p.steelShade, 1);
  vol.box(cx - 2, 17, 19, cx + 2, 21, 23, p.steelPlate, 1);
  vol.box(cx - 1, 16, 22, cx + 1, 18, 24, p.coatShade, 0);
  vol.set(cx, 20, 23, p.goldTrim, 1);
  vol.symSet(2, 19, 21, p.eye, 0);
  vol.symBox(1, 21, 19, 2, 22, 20, p.coatShade, 0);

  // Braided armored warhorse tail
  vol.box(cx - 1, 6, 2, cx + 1, 13, 4, p.maneTail, 0);
}

function sculptMagmaDrake(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Heavy four-clawed basalt feet grounded at vy = 0 + armoured reptilian limbs
  for (const lz of [8, 18]) {
    vol.symBox(5, 0, lz - 1, 7, 1, lz + 2, p.claw, 1);
    vol.symBox(4, 2, lz, 6, 6, lz + 2, p.scaleBasalt, 0);
  }

  // Broad basalt-and-crimson armored drake torso + glowing ember belly seams
  vol.box(cx - 5, 5, 7, cx + 5, 11, 20, p.scaleBasalt, 0);
  vol.box(cx - 4, 4, 8, cx + 4, 4, 19, p.scaleCrimson, 0);
  vol.symBox(5, 7, 9, 5, 9, 18, p.scaleCrimson, 0);

  // Glowing orange-gold geothermal dorsal crystal spines flanking dark-iron heat-shield saddle
  vol.box(cx - 1, 11, 7, cx + 1, 14, 9, p.emberSpine, 1);
  vol.set(cx, 15, 8, p.emberCore, 1);
  vol.box(cx - 1, 11, 17, cx + 1, 14, 19, p.emberSpine, 1);
  vol.box(cx - 5, 11, 10, cx + 5, 12, 16, p.ironSaddle, 1);
  vol.box(cx - 3, 12, 11, cx + 3, 13, 15, p.saddlePad, 1);
  vol.symBox(5, 8, 12, 6, 11, 14, p.brassRivet, 1);

  // Armored horned drake head & glowing magma eyes
  vol.box(cx - 4, 7, 20, cx + 4, 12, 24, p.scaleBasalt, 0);
  vol.box(cx - 3, 7, 24, cx + 3, 10, 26, p.scaleCrimson, 0);
  vol.symSet(4, 10, 23, p.eye, 1);
  vol.symBox(3, 12, 20, 4, 14, 22, p.emberSpine, 1);

  // Heavy spiked club tail
  vol.box(cx - 3, 5, 3, cx + 3, 9, 7, p.scaleBasalt, 0);
  vol.box(cx - 2, 4, 0, cx + 2, 7, 3, p.scaleCrimson, 0);
  vol.box(cx - 1, 8, 1, cx + 1, 10, 3, p.emberSpine, 1);
}

function sculptBattleRam(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Sure-footed split mountain hooves grounded at vy = 0
  for (const lz of [6, 15]) {
    vol.symBox(2, 0, lz, 4, 2, lz + 1, p.hoof, 1);
    vol.symBox(2, 2, lz, 4, 6, lz + 1, p.faceHide, 0);
  }

  // Thick woolly barrel body + dwarven scale-iron shoulder barding & blue felt saddle
  vol.box(cx - 4, 7, 5, cx + 4, 13, 17, p.woolMain, 0);
  vol.box(cx - 3, 6, 6, cx + 3, 6, 16, p.woolShade, 0);
  vol.box(cx - 5, 8, 13, cx + 5, 14, 17, p.ironBarding, 1);
  vol.box(cx - 4, 13, 8, cx + 4, 15, 13, p.saddleFelt, 1);
  vol.symBox(5, 9, 9, 5, 13, 12, p.brassCap, 1);

  // Battering-ram skull & massive curled horns sheathed in brass ferrules (6-face connected)
  vol.box(cx - 3, 9, 17, cx + 3, 14, 21, p.faceHide, 0);
  vol.box(cx - 2, 13, 18, cx + 2, 15, 21, p.ironBarding, 1);
  vol.symSet(3, 12, 19, p.eye, 0);

  // Stepped spiral ram horns curling out, down, and forward
  vol.symBox(4, 13, 17, 6, 16, 19, p.hornKeratin, 1);
  vol.symBox(6, 10, 16, 8, 15, 19, p.hornKeratin, 1);
  vol.symBox(6, 9, 19, 8, 11, 21, p.brassCap, 1);

  // Short woolly ram tail
  vol.box(cx - 1, 10, 3, cx + 1, 12, 5, p.woolShade, 0);
}

function sculptStormHippogriff(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Eagle fore-talons (z = 16) & equine rear hooves (z = 6) grounded at vy = 0
  vol.symBox(2, 0, 15, 4, 1, 18, p.beakTalon, 1);
  vol.symBox(2, 2, 16, 3, 8, 17, p.plumageTeal, 0);
  vol.symBox(2, 0, 6, 3, 1, 7, p.hoof, 1);
  vol.symBox(2, 2, 6, 3, 8, 7, p.equineBay, 0);

  // Hybrid body: storm-teal feathered forequarters blending into bay equine hindquarters
  vol.box(cx - 3, 8, 5, cx + 3, 13, 12, p.equineBay, 0);
  vol.box(cx - 4, 8, 12, cx + 4, 14, 18, p.plumageTeal, 0);
  vol.box(cx - 2, 9, 17, cx + 2, 13, 19, p.plumageLight, 0);

  // Double-buckled sky-blue riding saddle & brass breastplate
  vol.box(cx - 4, 13, 9, cx + 4, 15, 14, p.saddleCloth, 1);
  vol.box(cx - 3, 15, 10, cx + 3, 16, 13, p.saddleLeather, 1);
  vol.box(cx - 4, 10, 18, cx + 4, 11, 19, p.brassBuckle, 1);

  // Broad folded-and-raised storm wings flanking torso (6-face joined)
  vol.symBox(5, 10, 9, 6, 16, 17, p.plumageTeal, 0);
  vol.symBox(6, 13, 6, 8, 18, 14, p.plumageLight, 0);

  // Proud aquiline head, hooked golden eagle beak & feather ear plumes
  vol.box(cx - 2, 14, 16, cx + 2, 19, 20, p.plumageTeal, 0);
  vol.box(cx - 2, 17, 19, cx + 2, 20, 21, p.plumageLight, 0);
  vol.box(cx - 1, 16, 21, cx + 1, 19, 23, p.beakTalon, 1);
  vol.symSet(2, 19, 20, p.eye, 0);
  vol.symBox(2, 20, 17, 3, 21, 19, p.plumageLight, 0);

  // Feathered equine tail
  vol.box(cx - 2, 9, 2, cx + 2, 12, 5, p.plumageTeal, 0);
}

function sculptShadowPanther(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Silent padded feline paws grounded at vy = 0 + muscular crouching limbs
  for (const lz of [6, 16]) {
    vol.symBox(2, 0, lz, 3, 1, lz + 2, p.coatIndigo, 0);
    vol.symBox(2, 2, lz, 3, 6, lz + 1, p.coatObsidian, 0);
  }

  // Sleek obsidian feline torso with glowing azure shadow-rosette stripes
  vol.box(cx - 3, 6, 5, cx + 3, 11, 18, p.coatObsidian, 0);
  vol.symBox(3, 8, 7, 3, 9, 8, p.rosetteGlow, 0);
  vol.symBox(3, 8, 14, 3, 9, 15, p.rosetteGlow, 0);

  // Lightweight scout leather saddle, violet pad & silver-buckled chest harness
  vol.box(cx - 4, 9, 9, cx + 4, 12, 14, p.saddlePad, 1);
  vol.box(cx - 3, 12, 10, cx + 3, 13, 13, p.saddleLeather, 1);
  vol.box(cx - 3, 8, 18, cx + 3, 10, 19, p.silverGuard, 1);

  // Broad stalking panther head, emerald night-eyes & sleek ears
  vol.box(cx - 3, 10, 17, cx + 3, 14, 21, p.coatObsidian, 0);
  vol.box(cx - 2, 10, 21, cx + 2, 12, 23, p.coatIndigo, 0);
  vol.symSet(2, 13, 21, p.eye, 1);
  vol.symBox(2, 15, 18, 3, 16, 19, p.coatIndigo, 0);

  // Long sinuous balancing panther tail
  vol.box(cx - 1, 8, 2, cx + 1, 10, 5, p.coatObsidian, 0);
  vol.box(cx - 1, 6, 0, cx + 1, 8, 3, p.coatIndigo, 0);
  vol.set(cx, 7, 0, p.rosetteGlow, 0);
}

function sculptGelFamiliar(vol, spec) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  // Grounded rippling gel skirt at vy = 0..2
  vol.box(cx - 5, 0, cz - 4, cx + 5, 2, cz + 4, p.gelDeep, 0);
  vol.box(cx - 4, 0, cz - 5, cx + 4, 2, cz + 5, p.gelDeep, 0);

  // Stepped translucent gel body with exposed facet window showing inner mana crystal core
  vol.box(cx - 4, 3, cz - 4, cx + 4, 9, cz + 4, p.gelOuter, 0);
  vol.box(cx - 3, 10, cz - 3, cx + 3, 11, cz + 3, p.gelHighlight, 0);
  vol.box(cx - 1, 12, cz - 1, cx + 1, 12, cz + 1, p.gelHighlight, 0);

  // Leather harness strap & engraved brass nameplate around lower waist
  vol.box(cx - 5, 3, cz - 4, cx + 5, 4, cz + 4, p.collarLeather, 1);
  vol.box(cx - 1, 3, cz + 5, cx + 1, 4, cz + 5, p.tagBrass, 1);

  // Luminous stepped mana crystal core visible through dorsal/front cutout + friendly eyes
  vol.box(cx - 1, 5, cz - 1, cx + 1, 9, cz + 4, p.coreCrystal, 1);
  vol.set(cx, 7, cz + 4, p.coreBright, 1);
  vol.symSet(2, 7, cz + 4, p.eye, 0);
}

function sculptAmberOoze(vol, spec) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  // Warm resinous puddle base grounded at vy = 0..2 with side pseudopod droplets
  vol.box(cx - 5, 0, cz - 5, cx + 5, 2, cz + 5, p.gelDeep, 0);
  vol.symBox(6, 0, cz - 1, 6, 2, cz + 1, p.gelOuter, 0);

  // Honey-amber stepped dome body + warm cream froth crown
  vol.box(cx - 4, 3, cz - 4, cx + 4, 9, cz + 4, p.gelOuter, 0);
  vol.box(cx - 3, 10, cz - 3, cx + 3, 12, cz + 3, p.gelHighlight, 0);
  vol.box(cx - 1, 13, cz - 1, cx + 1, 13, cz + 1, p.coreBright, 1);

  // Dark leather keeper belt & brass lantern badge
  vol.box(cx - 5, 4, cz - 3, cx + 5, 5, cz + 3, p.collarLeather, 1);
  vol.box(cx - 1, 4, cz + 4, cx + 1, 5, cz + 5, p.tagBrass, 1);

  // Suspended crimson-amber fossil resin core & expressive eyes
  vol.box(cx - 1, 6, cz + 1, cx + 1, 8, cz + 4, p.coreCrystal, 1);
  vol.symSet(2, 8, cz + 4, p.eye, 0);
}

function sculptCrystalCrab(vol, spec) {
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const p = spec.palette;

  // Six jointed stone-crab walking legs grounded at vy = 0 on left & right flanks
  for (const dz of [-3, 0, 3]) {
    vol.symBox(7, 0, cz + dz, 8, 2, cz + dz + 1, p.shellSlate, 0);
    vol.symBox(5, 2, cz + dz, 7, 4, cz + dz + 1, p.shellRim, 0);
  }

  // Broad stepped mineral carapace & brass miner identification band
  vol.box(cx - 5, 2, cz - 4, cx + 5, 6, cz + 4, p.shellSlate, 0);
  vol.box(cx - 4, 6, cz - 3, cx + 4, 7, cz + 3, p.shellRim, 0);
  vol.box(cx - 4, 3, cz + 4, cx + 4, 4, cz + 5, p.brassBand, 1);
  vol.symSet(2, 5, cz + 5, p.eye, 1);

  // Twin heavy coral-orange crusher pincers extending forward (+Z) & touching vy = 0..1
  vol.symBox(4, 1, cz + 4, 6, 4, cz + 6, p.clawCoral, 0);
  vol.symBox(3, 0, cz + 6, 6, 3, cz + 7, p.clawCoral, 0);

  // Symbiotic stepped violet-lilac-white quartz crystal spires growing from carapace
  vol.box(cx - 2, 7, cz - 2, cx + 2, 11, cz + 1, p.crystalViolet, 1);
  vol.box(cx - 1, 11, cz - 1, cx + 1, 13, cz + 0, p.crystalLilac, 1);
  vol.set(cx, 14, cz - 1, p.crystalWhite, 1);
  vol.symBox(3, 7, cz - 3, 4, 10, cz - 1, p.crystalLilac, 1);
}

/* ============================================================================
 * GROUP 4: 4 CARAVAN WAGONS, SKY SKIFF & CARGO SLED (`vessel`, <= 280 quads)
 *          Strictly grounded at bounds.min.y === 0
 * ========================================================================== */

function sculptCanvasCaravanWagon(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Four grounded 7-voxel iron-rimmed stepped octagonal wooden wheels (vy = 0..6)
  vol.symOctagonalWheelPair(8, 9, 7, 7, p.ironTire, p.oakPlank, p.oakDark);
  vol.symOctagonalWheelPair(8, 9, 21, 7, p.ironTire, p.oakPlank, p.oakDark);

  // Front & rear heavy timber axles connecting wheels into oak wagon chassis (6-face joined)
  vol.box(cx - 8, 3, 6, cx + 8, 4, 8, p.oakDark, 0);
  vol.box(cx - 8, 3, 20, cx + 8, 4, 22, p.oakDark, 0);

  // Main oak wagon bed, side stake sideboards, rear tailgate & front driver bench
  vol.box(cx - 7, 5, 3, cx + 7, 6, 25, p.oakDark, 0);
  vol.symBox(7, 7, 3, 7, 11, 23, p.oakPlank, 0);
  vol.box(cx - 6, 7, 3, cx + 6, 11, 4, p.oakPlank, 0);
  vol.box(cx - 6, 7, 23, cx + 6, 9, 25, p.oakPlank, 0);
  vol.box(cx - 1, 5, 25, cx + 1, 6, 28, p.oakDark, 0);

  // Stowed merchant cargo crates & oak barrels inside wagon bed
  vol.box(cx - 5, 7, 6, cx - 1, 11, 12, p.cargoCrate, 0);
  vol.box(cx + 1, 7, 8, cx + 5, 12, 15, p.oakDark, 0);
  vol.box(cx - 4, 7, 14, cx + 3, 10, 20, p.cargoCrate, 0);

  // Stepped cream oilcloth arched canopy supported by 3 dark-wood hoop ribs
  vol.symBox(7, 12, 4, 7, 17, 21, p.canvasShade, 1);
  vol.symBox(6, 17, 4, 6, 20, 21, p.canvasCream, 1);
  vol.box(cx - 5, 20, 4, cx + 5, 22, 21, p.canvasCream, 1);
  for (const rz of [5, 13, 20]) {
    vol.box(cx - 5, 22, rz, cx + 5, 22, rz + 1, p.canvasRib, 0);
  }

  // Front crossbeam & hanging windproof brass storm lantern
  vol.box(cx - 2, 18, 21, cx + 2, 20, 23, p.oakDark, 0);
  vol.box(cx - 1, 15, 22, cx + 1, 17, 23, p.lanternBrass, 1);
}

function sculptIroncladSupplyWagon(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Four grounded heavy iron-tired octagonal wheels (vy = 0..6) & reinforced iron axles
  vol.symOctagonalWheelPair(8, 9, 7, 7, p.ironDark, p.ironPlate, p.brassLock);
  vol.symOctagonalWheelPair(8, 9, 19, 7, p.ironDark, p.ironPlate, p.brassLock);
  vol.box(cx - 8, 3, 6, cx + 8, 4, 8, p.ironDark, 1);
  vol.box(cx - 8, 3, 18, cx + 8, 4, 20, p.ironDark, 1);

  // Armored chassis bed, oak structural sill & front armored driver cab
  vol.box(cx - 7, 5, 3, cx + 7, 6, 24, p.oakFrame, 0);
  vol.box(cx - 7, 7, 3, cx + 7, 16, 20, p.ironPlate, 1);
  vol.box(cx - 6, 7, 20, cx + 6, 11, 24, p.ironDark, 1);
  vol.box(cx - 1, 5, 24, cx + 1, 6, 27, p.ironDark, 1);

  // Riveted iron armor ribs, bevelled roof vault & side-mounted pioneer tool rack
  vol.box(cx - 6, 17, 4, cx + 6, 19, 19, p.ironDark, 1);
  vol.box(cx - 4, 19, 5, cx + 4, 20, 18, p.ironHighlight, 1);
  vol.symBox(8, 10, 9, 8, 12, 16, p.toolSteel, 1);

  // Locked double rear vault doors with brass crossbar & front ember beacon lamp
  vol.box(cx - 4, 8, 2, cx + 4, 15, 3, p.ironDark, 1);
  vol.box(cx - 3, 11, 2, cx + 3, 12, 2, p.brassLock, 1);
  vol.box(cx - 1, 12, 24, cx + 1, 15, 25, p.emberLamp, 1);
}

function sculptAetherSkySkiff(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Grounded iron-and-timber docking cradle skids & four angled cradle struts at vy = 0..4
  vol.symBox(4, 0, 6, 6, 1, 24, p.cradleIron, 1);
  vol.box(cx - 5, 1, 8, cx + 5, 2, 10, p.cradleIron, 1);
  vol.box(cx - 5, 1, 20, cx + 5, 2, 22, p.cradleIron, 1);
  vol.symBox(3, 2, 8, 5, 5, 10, p.cradleIron, 1);
  vol.symBox(3, 2, 20, 5, 5, 22, p.cradleIron, 1);

  // Luminous cyan-blue levitation mana-crystal keel running along hull underbelly
  vol.box(cx - 2, 4, 6, cx + 2, 6, 25, p.manaCrystal, 1);
  vol.box(cx - 1, 4, 10, cx + 1, 5, 22, p.manaGlow, 1);

  // Tapered stepped mahogany skiff hull, planked main deck & gunwale rails
  vol.box(cx - 5, 6, 5, cx + 5, 10, 24, p.hullMahogany, 0);
  vol.box(cx - 3, 7, 24, cx + 3, 11, 28, p.hullMahogany, 0);
  vol.box(cx - 1, 9, 28, cx + 1, 12, 30, p.brassTrim, 1);
  vol.box(cx - 4, 10, 6, cx + 4, 10, 23, p.hullDeck, 0);
  vol.symBox(5, 11, 6, 5, 12, 22, p.hullMahogany, 0);

  // Lateral stepped mana-sail stabilizer fins extending port & starboard
  vol.symBox(6, 8, 11, 9, 9, 18, p.brassTrim, 1);
  vol.symBox(7, 9, 12, 10, 10, 17, p.finCanvas, 1);

  // Raised stern quarterdeck, brass helm wheel console & twin-blade stern propeller rotor
  vol.box(cx - 4, 11, 4, cx + 4, 13, 10, p.hullMahogany, 0);
  vol.box(cx - 1, 14, 7, cx + 1, 17, 8, p.brassTrim, 1);
  vol.set(cx, 17, 8, p.manaGlow, 1);
  vol.box(cx - 1, 9, 2, cx + 1, 11, 5, p.brassTrim, 1);
  vol.box(cx - 1, 5, 2, cx + 1, 16, 3, p.finCanvas, 1);
  vol.box(cx - 5, 9, 2, cx + 5, 11, 3, p.finCanvas, 1);
}

function sculptSnowfieldCargoSled(vol, spec) {
  const cx = vol.centerX;
  const p = spec.palette;

  // Twin wide iron-shod snow runners grounded along vy = 0 + upturned front ski tips
  vol.symBox(5, 0, 3, 7, 1, 22, p.runnerSteel, 1);
  vol.symBox(5, 1, 22, 7, 3, 24, p.runnerSteel, 1);
  vol.symBox(5, 3, 24, 7, 5, 25, p.runnerSteel, 1);

  // Spruce vertical stanchions & cross-beams supporting raised cargo deck
  for (const sz of [5, 12, 19]) {
    vol.symBox(5, 2, sz, 6, 4, sz + 1, p.spruceTimber, 0);
    vol.box(cx - 6, 4, sz, cx + 6, 4, sz + 1, p.spruceTimber, 0);
  }
  vol.box(cx - 6, 5, 3, cx + 6, 6, 22, p.spruceLight, 0);

  // Slatted timber cargo rails + front draft harness crossbar connected to upturned runners
  vol.symBox(6, 7, 3, 6, 10, 21, p.spruceTimber, 0);
  vol.box(cx - 5, 7, 3, cx + 5, 10, 4, p.spruceTimber, 0);
  vol.box(cx - 6, 4, 24, cx + 6, 5, 25, p.spruceTimber, 0);
  vol.box(cx - 4, 4, 25, cx + 4, 5, 27, p.ropeHemp, 1);

  // Fur-wrapped supply crates bound with hemp lashing ropes & rear brass trail lantern
  vol.box(cx - 5, 7, 5, cx + 5, 12, 13, p.furTarp, 1);
  vol.box(cx - 5, 7, 14, cx + 4, 11, 20, p.furShade, 1);
  vol.box(cx - 5, 7, 9, cx + 5, 13, 10, p.ropeHemp, 1);
  vol.box(cx + 5, 11, 3, cx + 6, 14, 4, p.lanternGold, 1);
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
