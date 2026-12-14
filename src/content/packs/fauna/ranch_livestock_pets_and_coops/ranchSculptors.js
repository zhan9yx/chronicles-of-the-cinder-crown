/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/ranchSculptors.js
 * V2 Sculpted 3D Micro-Voxel Anatomical & Architectural Sculptors for all 36 entries in
 * `pack_c8_ranch_livestock_pets_and_coops`:
 *   - 12 Ranch Livestock, Poultry & Herding Beasts (`0.020-0.050m`)
 *   - 16 Exotic Domesticated Beasts & Companion Mini-Pets (`0.018-0.042m`)
 *   - 8 Ranch Troughs, Brood Incubators, Shearing Stands, Coops & Apiaries (`0.032-0.042m`)
 *
 * Uses `VoxelCraftGrid` organic & architectural primitives (`sculptTaperedSpine`, `symSpine`,
 * `sculptThinMembrane`, `symMembrane`, `ellipsoid`, `sculptPitchedGableRoof`) with zero smooth
 * geometry primitives and zero flat-wall random hash noise.
 */

import { lerpColorHex, shadeColorHex } from './voxelRanchMesher.js';

function sculptArticulatedQuadrupedBase(vol, cfg) {
  const cx = vol.centerX;
  const dxLeg = cfg.dxLeg ?? 4.2;
  const hindZ = cfg.hindZ ?? 9;
  const foreZ = cfg.foreZ ?? 24;
  const hipY = cfg.hipY ?? 13;
  const shoulderY = cfg.shoulderY ?? 14;
  const torsoRx = cfg.torsoRx ?? 5.6;
  const torsoRy = cfg.torsoRy ?? 5.0;
  const neckTopY = cfg.neckTopY ?? 22;
  const headZ = cfg.headZ ?? 30;
  const muzzleZ = cfg.muzzleZ ?? 35;

  // Articulated hind legs (backward hock -> cannon -> grounded cloven/padded foot)
  vol.symSpine(
    [
      { dx: dxLeg, y: hipY + 1, z: hindZ + 1.0, rx: 2.1, ry: 2.4, rz: 2.4, color: cfg.coatMid },
      { dx: dxLeg + 0.2, y: hipY * 0.54, z: hindZ - 1.2, rx: 1.45, ry: 1.6, rz: 1.5, color: cfg.legColor },
      { dx: dxLeg, y: 1.0, z: hindZ + 0.3, rx: 1.5, ry: 1.1, rz: 1.7, color: cfg.hoofColor },
    ],
    { bucket: 0, stepsPerSeg: 14 }
  );
  vol.symBox(dxLeg - 1, 0, hindZ - 1, dxLeg + 1, 1, hindZ + 2, cfg.hoofColor, 1);

  // Articulated forelegs (forward knee -> cannon -> grounded foot)
  vol.symSpine(
    [
      { dx: dxLeg, y: shoulderY + 1, z: foreZ - 0.6, rx: 2.0, ry: 2.3, rz: 2.2, color: cfg.coatMain },
      { dx: dxLeg + 0.2, y: shoulderY * 0.54, z: foreZ + 0.9, rx: 1.4, ry: 1.55, rz: 1.45, color: cfg.legColor },
      { dx: dxLeg, y: 1.0, z: foreZ + 0.4, rx: 1.5, ry: 1.1, rz: 1.7, color: cfg.hoofColor },
    ],
    { bucket: 0, stepsPerSeg: 14 }
  );
  vol.symBox(dxLeg - 1, 0, foreZ - 1, dxLeg + 1, 1, foreZ + 2, cfg.hoofColor, 1);

  // Organic barrel torso
  vol.sculptTaperedSpine(
    [
      { x: cx, y: hipY + 1.2, z: hindZ - 2.0, rx: torsoRx * 0.80, ry: torsoRy * 0.80, rz: 3.2, color: cfg.coatMid },
      { x: cx, y: (hipY + shoulderY) * 0.5 + 0.8, z: (hindZ + foreZ) * 0.48, rx: torsoRx, ry: torsoRy, rz: 4.6, color: cfg.coatMain },
      { x: cx, y: shoulderY + 1.4, z: foreZ + 1.0, rx: torsoRx * 0.92, ry: torsoRy * 0.94, rz: 3.8, color: cfg.coatMain },
    ],
    {
      bucket: 0,
      stepsPerSeg: 18,
      colorFn: cfg.torsoColorFn || ((_x, _y, _z, _t, _dx, dy) => (dy < -0.5 ? cfg.bellyColor : dy > 0.58 ? cfg.coatMid : cfg.coatMain)),
    }
  );

  // Arched neck -> cranium -> tapered muzzle
  vol.sculptTaperedSpine(
    [
      { x: cx, y: shoulderY + 1.8, z: foreZ + 0.8, rx: 3.3, ry: 3.8, rz: 3.4, color: cfg.coatMain },
      { x: cx, y: neckTopY, z: headZ, rx: 3.2, ry: 3.2, rz: 3.4, color: cfg.headColor ?? cfg.coatMain },
      { x: cx, y: neckTopY - 1.5, z: muzzleZ, rx: 2.1, ry: 1.9, rz: 2.2, color: cfg.muzzleColor },
    ],
    { bucket: 0, stepsPerSeg: 16 }
  );

  // Dual-tone eyes with white catchlight
  const eyeY = Math.round(neckTopY + 0.4);
  const eyeZ = Math.round(headZ + 1.5);
  vol.symBox(2.8, eyeY, eyeZ - 1, 3.3, eyeY + 1, eyeZ, cfg.eyeColor, 1);
  vol.symSet(3.2, eyeY + 1, eyeZ, 0xfef9c3, 1);
}

/* ============================================================================
 * PART 1: 12 RANCH LIVESTOCK & POULTRY SCULPTORS
 * ========================================================================== */

function sculptDairyCow(vol, spec, seed) {
  const p = spec.palette;
  const cx = vol.centerX;
  const spotFlip = (seed & 1) === 1 ? -1 : 1;
  const coatWarm = shadeColorHex(p.coatMain, 0.92, 0.15);

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 4.4,
    hindZ: 10,
    foreZ: 26,
    hipY: 14,
    shoulderY: 14,
    torsoRx: 6.4,
    torsoRy: 5.8,
    neckTopY: 22,
    headZ: 32,
    muzzleZ: 37,
    coatMain: p.coatMain,
    coatMid: coatWarm,
    bellyColor: p.coatShade,
    legColor: p.coatMain,
    hoofColor: p.hoofDark,
    headColor: p.coatPatch,
    muzzleColor: p.snoutPink,
    eyeColor: p.eyeDark,
    torsoColorFn: (x, _y, z, _t, _dx, dy) => {
      if (dy < -0.55) return p.coatShade;
      const side = (x - cx) * spotFlip;
      if ((side > 1.2 && z > 13 && z < 22) || (side < -1.0 && z > 20 && z < 28)) return p.coatPatch;
      if (dy > 0.35 && z > 8 && z < 15) return p.coatPatch;
      return dy > 0.45 ? coatWarm : p.coatMain;
    },
  });

  // White forehead blaze, moist nostrils, full pink udder with 4 teats, leather bell collar & brass cowbell
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 24.5, z: 31.5, r: 1.4, color: p.coatMain },
      { x: cx, y: 21.8, z: 35.0, r: 1.1, color: p.coatMain },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.symSet(1.2, 21, 38, p.hoofDark, 1);

  const udderDeep = shadeColorHex(p.snoutPink, 0.84, 0.2);
  vol.ellipsoid(cx, 10.2, 13.5, 3.2, 2.4, 3.6, p.snoutPink, 0);
  vol.symBox(1.0, 7, 12, 1.5, 9, 12.5, udderDeep, 0);
  vol.symBox(1.0, 7, 15, 1.5, 9, 15.5, udderDeep, 0);

  // Leather collar strap & hanging brass cowbell
  vol.ellipsoid(cx, 18.5, 29.0, 3.9, 4.4, 1.4, shadeColorHex(p.hornBone, 0.55, 0.3), 1);
  vol.ellipsoid(cx, 13.5, 29.8, 1.6, 1.8, 1.6, p.bellBrass, 1);

  // Outward bovine ears, curved ivory horns, and tufted switch tail
  vol.symSpine(
    [
      { dx: 3.0, y: 23.2, z: 31.0, r: 1.2, color: p.coatPatch },
      { dx: 6.2, y: 22.8, z: 30.5, r: 0.9, color: p.snoutPink },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.symSpine(
    [
      { dx: 2.6, y: 24.6, z: 31.2, r: 1.25, color: p.hornBone },
      { dx: 5.4, y: 27.5, z: 32.0, r: 0.95, color: shadeColorHex(p.hornBone, 1.1, 0.1) },
    ],
    { bucket: 1, stepsPerSeg: 12 }
  );
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 17.5, z: 7.5, r: 1.3, color: p.coatMain },
      { x: cx, y: 11.0, z: 5.0, r: 1.0, color: p.coatShade },
      { x: cx, y: 6.5, z: 4.5, r: 1.4, color: p.coatPatch },
    ],
    { bucket: 0, stepsPerSeg: 14 }
  );
}

function sculptFleeceSheep(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 3.6,
    hindZ: 9,
    foreZ: 21,
    hipY: 10,
    shoulderY: 10,
    torsoRx: 6.2,
    torsoRy: 5.4,
    neckTopY: 18,
    headZ: 26,
    muzzleZ: 30,
    coatMain: p.woolLight,
    coatMid: p.woolMid,
    bellyColor: p.woolShade,
    legColor: p.faceDark,
    hoofColor: p.hoofDark,
    headColor: p.faceDark,
    muzzleColor: shadeColorHex(p.faceDark, 1.18, 0.1),
    eyeColor: p.eyeDark,
  });

  // Layered cloud-like fleece billows along back, flanks, chest & crown cap (clean lobes, zero noise)
  const fleeceLobes = [
    [0, 15.5, 15.0, 6.8, 5.2, 7.6, p.woolLight],
    [3.8, 13.8, 12.0, 3.8, 3.8, 4.2, p.woolMid],
    [-3.8, 13.8, 12.0, 3.8, 3.8, 4.2, p.woolMid],
    [3.9, 14.0, 18.5, 3.8, 3.8, 4.2, p.woolLight],
    [-3.9, 14.0, 18.5, 3.8, 3.8, 4.2, p.woolLight],
    [0, 14.2, 22.5, 5.2, 4.4, 3.6, p.woolMid],
    [0, 20.8, 25.2, 3.4, 2.2, 3.0, p.woolLight],
    [0, 13.2, 6.5, 2.4, 2.4, 2.4, p.woolShade],
  ];
  for (const [dx, ly, lz, rx, ry, rz, col] of fleeceLobes) {
    vol.ellipsoid(cx + dx, ly, lz, rx, ry, rz, col, 0);
  }

  // Drooping sheep ears with warm rose inner hollows & brass shepherd bell
  vol.symSpine(
    [
      { dx: 2.8, y: 18.8, z: 25.5, r: 1.1, color: p.faceDark },
      { dx: 5.4, y: 17.2, z: 25.8, r: 0.9, color: p.earInner },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.ellipsoid(cx, 12.2, 24.8, 1.3, 1.4, 1.3, 0xd9a63a, 1);
}

function sculptHornedGoat(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const slateLight = shadeColorHex(p.coatMain, 1.32, 0.05);

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 3.4,
    hindZ: 9,
    foreZ: 21,
    hipY: 11,
    shoulderY: 12,
    torsoRx: 4.8,
    torsoRy: 4.6,
    neckTopY: 21,
    headZ: 26,
    muzzleZ: 31,
    coatMain: p.coatMain,
    coatMid: slateLight,
    bellyColor: p.coatShade,
    legColor: p.coatShade,
    hoofColor: p.hoofDark,
    headColor: p.coatMain,
    muzzleColor: slateLight,
    eyeColor: p.eyeAmber,
  });

  // Pink dairy goat udder, perky upturned tail, wispy grey chin beard, ears & swept ridged scimitar horns
  vol.ellipsoid(cx, 8.8, 11.5, 2.2, 2.0, 2.4, p.udderPink, 0);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 15.0, z: 7.2, r: 1.3, color: p.coatMain },
      { x: cx, y: 19.5, z: 5.2, r: 0.95, color: slateLight },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 18.5, z: 29.2, r: 1.2, color: p.beardGrey },
      { x: cx, y: 13.8, z: 28.5, r: 0.85, color: shadeColorHex(p.beardGrey, 1.25, 0.1) },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.symSpine(
    [
      { dx: 2.6, y: 21.5, z: 25.5, r: 1.0, color: p.coatMain },
      { dx: 5.0, y: 22.0, z: 24.8, r: 0.85, color: p.udderPink },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.symSpine(
    [
      { dx: 1.8, y: 23.5, z: 25.8, r: 1.45, color: p.hornRidged },
      { dx: 3.4, y: 28.5, z: 22.0, r: 1.2, color: shadeColorHex(p.hornRidged, 1.15, 0.15) },
      { dx: 4.2, y: 31.0, z: 17.2, r: 0.85, color: shadeColorHex(p.hornRidged, 0.82, -0.1) },
    ],
    { bucket: 1, stepsPerSeg: 16 }
  );
}

function sculptPackMule(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const silverHigh = shadeColorHex(p.coatMain, 1.22, 0.08);

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 4.0,
    hindZ: 10,
    foreZ: 25,
    hipY: 15,
    shoulderY: 16,
    torsoRx: 5.4,
    torsoRy: 5.0,
    neckTopY: 27,
    headZ: 31,
    muzzleZ: 36,
    coatMain: p.coatMain,
    coatMid: silverHigh,
    bellyColor: p.coatShade,
    legColor: p.coatShade,
    hoofColor: p.hoofDark,
    headColor: p.coatMain,
    muzzleColor: p.muzzleLight,
    eyeColor: p.eyeDark,
  });

  // Cropped dark bristle mane, dorsal cross-stripe, leather surcingle pack-frame, halter & tall mule ears
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 29.0, z: 29.5, rx: 1.0, ry: 1.8, rz: 1.6, color: p.maneDark },
      { x: cx, y: 21.5, z: 24.0, rx: 1.1, ry: 1.8, rz: 1.8, color: p.maneDark },
    ],
    { bucket: 0, stepsPerSeg: 14 }
  );
  vol.ellipsoid(cx, 17.5, 18.0, 5.8, 5.4, 2.6, p.halterLeather, 1);
  vol.symEllipsoid(6.0, 18.5, 18.0, 1.8, 3.0, 3.8, shadeColorHex(p.muzzleLight, 0.92, 0.1), 1);
  vol.box(cx - 2.4, 24.8, 32.5, cx + 2.4, 27.5, 33.5, p.halterLeather, 1);
  vol.symSet(2.6, 26, 33, 0xd9a63a, 1);

  vol.symSpine(
    [
      { dx: 2.2, y: 29.0, z: 30.0, r: 1.35, color: p.coatMain },
      { dx: 4.4, y: 36.5, z: 29.5, r: 0.9, color: p.coatShade },
    ],
    { bucket: 0, stepsPerSeg: 14 }
  );
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 18.0, z: 7.8, r: 1.3, color: p.coatShade },
      { x: cx, y: 10.5, z: 5.0, r: 1.4, color: p.maneDark },
    ],
    { bucket: 0, stepsPerSeg: 12 }
  );
}

function sculptBarredHen(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const warmBuff = shadeColorHex(p.featherBar, 0.92, 0.25);

  // 3-toed yellow poultry claws & shanks
  vol.symBox(2.2, 0, 12, 4.2, 1, 18, p.legYellow, 1);
  vol.symSpine(
    [
      { dx: 3.2, y: 1.0, z: 15.0, r: 1.0, color: p.legYellow },
      { dx: 3.2, y: 7.5, z: 14.5, r: 1.8, color: p.featherDark },
    ],
    { bucket: 0, stepsPerSeg: 12 }
  );

  // Plump barred hen body -> breast -> upright neck & head
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 12.0, z: 9.5, rx: 4.8, ry: 4.6, rz: 4.0, color: p.featherDark },
      { x: cx, y: 11.5, z: 15.5, rx: 6.4, ry: 5.8, rz: 5.8, color: p.featherBar },
      { x: cx, y: 15.5, z: 21.0, rx: 4.4, ry: 4.4, rz: 4.0, color: warmBuff },
      { x: cx, y: 20.5, z: 22.5, rx: 3.4, ry: 3.4, rz: 3.5, color: p.featherBar },
    ],
    {
      bucket: 0,
      stepsPerSeg: 18,
      colorFn: (_x, y, z, _t, _dx, dy) => {
        if (dy < -0.5) return warmBuff;
        return ((Math.round(y * 0.6 + z * 0.6) & 1) === 0) ? p.featherDark : p.featherBar;
      },
    }
  );

  // 1-voxel-thin layered barred wing pinions (`symMembrane`) & high arched tail fan (`sculptThinMembrane`)
  vol.symMembrane(
    { dx: 6.2, y: 14.5, z: 19.0 },
    { dx: 7.0, y: 11.5, z: 10.5 },
    { dx: 5.2, y: 8.5, z: 8.5 },
    { bucket: 0, thickness: 2, steps: 26, color: p.featherDark, edgeColor: p.featherBar }
  );
  vol.sculptThinMembrane(
    { x: cx, y: 13.5, z: 9.5 },
    { x: cx - 3.2, y: 22.5, z: 3.0 },
    { x: cx + 3.2, y: 22.5, z: 3.0 },
    { bucket: 0, thickness: 2, steps: 26, color: p.featherDark, edgeColor: p.featherBar }
  );

  // Serrated 3-peak crimson comb, red wattles, golden beak & dual-tone eyes
  vol.sculptThinMembrane(
    { x: cx, y: 22.5, z: 24.5 },
    { x: cx, y: 26.8, z: 22.5 },
    { x: cx, y: 23.0, z: 19.5 },
    { bucket: 0, thickness: 2, steps: 20, color: p.combRed, edgeColor: shadeColorHex(p.combRed, 1.2, 0.3) }
  );
  vol.ellipsoid(cx, 17.8, 25.0, 1.1, 1.6, 1.2, p.combRed, 0);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 20.2, z: 25.2, r: 1.3, color: p.beakGold },
      { x: cx, y: 19.6, z: 28.0, r: 0.7, color: p.beakGold },
    ],
    { bucket: 1, stepsPerSeg: 10 }
  );
  vol.symBox(2.8, 20.5, 23.5, 3.2, 21.5, 24.5, p.eyeDark, 1);
  vol.symSet(3.2, 21.5, 24.5, 0xffffff, 1);
}

function sculptFarmGoose(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const warmCream = shadeColorHex(p.plumeWhite, 0.93, 0.15);

  // Broad webbed orange paddles & sturdy shanks
  vol.symBox(2.0, 0, 12, 5.2, 1, 19, p.webFoot, 1);
  vol.symSpine(
    [
      { dx: 3.4, y: 1.0, z: 15.5, r: 1.15, color: p.webFoot },
      { dx: 3.4, y: 8.5, z: 15.0, r: 1.8, color: warmCream },
    ],
    { bucket: 0, stepsPerSeg: 12 }
  );

  // Plump boat-shaped goose body + graceful S-curved swan-goose neck & head
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 12.5, z: 5.0, rx: 2.6, ry: 2.2, rz: 3.0, color: p.plumeWhite },
      { x: cx, y: 11.5, z: 14.5, rx: 6.4, ry: 5.4, rz: 6.6, color: p.plumeWhite },
      { x: cx, y: 14.0, z: 22.5, rx: 4.8, ry: 4.6, rz: 4.2, color: warmCream },
      { x: cx, y: 22.0, z: 23.5, r: 2.3, color: p.plumeWhite },
      { x: cx, y: 29.0, z: 25.5, rx: 2.9, ry: 2.8, rz: 3.2, color: p.plumeWhite },
    ],
    { bucket: 0, stepsPerSeg: 18 }
  );

  // Layered ash-grey folded wing feathers (`symMembrane`)
  vol.symMembrane(
    { dx: 6.2, y: 14.8, z: 20.5 },
    { dx: 7.0, y: 12.0, z: 10.5 },
    { dx: 4.6, y: 11.2, z: 5.5 },
    { bucket: 0, thickness: 2, steps: 28, color: p.wingGrey, edgeColor: p.wingDark }
  );

  // Orange knobbed goose bill & dual-tone eyes
  vol.ellipsoid(cx, 30.2, 28.2, 1.4, 1.5, 1.4, shadeColorHex(p.billOrange, 0.85, 0.2), 1);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 28.6, z: 28.0, rx: 1.8, ry: 1.3, rz: 1.6, color: p.billOrange },
      { x: cx, y: 28.0, z: 31.8, rx: 1.3, ry: 0.9, rz: 1.4, color: p.billOrange },
    ],
    { bucket: 1, stepsPerSeg: 10 }
  );
  vol.symBox(2.4, 29.2, 26.5, 2.8, 30.2, 27.5, p.eyeDark, 1);
  vol.symSet(2.8, 30.2, 27.5, 0xffffff, 1);
}

function sculptPuddleDuck(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const speculumBlue = 0x2563eb;

  // Webbed orange feet & short legs
  vol.symBox(2.0, 0, 12, 5.2, 1, 18, p.webOrange, 1);
  vol.symSpine(
    [
      { dx: 3.4, y: 1.0, z: 15.0, r: 1.1, color: p.webOrange },
      { dx: 3.4, y: 6.5, z: 14.5, r: 1.8, color: p.bodyMottle },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );

  // Boat-shaped mallard body -> crisp white neck collar -> glossy emerald head
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 11.5, z: 4.5, rx: 2.2, ry: 2.4, rz: 2.6, color: p.wingBrown },
      { x: cx, y: 9.5, z: 14.0, rx: 6.2, ry: 4.8, rz: 6.4, color: p.bodyMottle },
      { x: cx, y: 12.5, z: 21.5, rx: 4.4, ry: 4.0, rz: 3.8, color: shadeColorHex(p.wingBrown, 1.15, 0.3) },
      { x: cx, y: 16.5, z: 22.8, rx: 2.9, ry: 2.0, rz: 2.9, color: p.neckCollar },
      { x: cx, y: 20.5, z: 24.0, rx: 3.4, ry: 3.2, rz: 3.6, color: p.headGreen },
    ],
    {
      bucket: 0,
      stepsPerSeg: 18,
      colorFn: (_x, y) => {
        if (y >= 17.8) return p.headGreen;
        if (y >= 15.6) return p.neckCollar;
        return y < 7.0 ? shadeColorHex(p.neckCollar, 0.90, 0.05) : p.bodyMottle;
      },
    }
  );

  // Folded brown wings with iridescent blue speculum edge (`symMembrane`)
  vol.symMembrane(
    { dx: 6.0, y: 12.5, z: 19.5 },
    { dx: 6.8, y: 10.0, z: 10.0 },
    { dx: 4.4, y: 10.0, z: 5.5 },
    { bucket: 0, thickness: 2, steps: 26, color: p.wingBrown, edgeColor: speculumBlue }
  );

  // Broad flat yellow duck bill & glossy eyes
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 19.6, z: 27.0, rx: 2.1, ry: 1.1, rz: 1.6, color: p.billYellow },
      { x: cx, y: 19.2, z: 30.8, rx: 1.8, ry: 0.9, rz: 1.5, color: p.billYellow },
    ],
    { bucket: 1, stepsPerSeg: 10 }
  );
  vol.symBox(2.8, 20.8, 25.0, 3.2, 21.8, 26.0, p.eyeDark, 1);
  vol.symSet(3.2, 21.8, 26.0, 0xffffff, 1);
}

function sculptSpottedPig(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 4.0,
    hindZ: 9,
    foreZ: 21,
    hipY: 9,
    shoulderY: 9,
    torsoRx: 6.8,
    torsoRy: 5.8,
    neckTopY: 13,
    headZ: 26,
    muzzleZ: 31,
    coatMain: p.skinPink,
    coatMid: p.skinShade,
    bellyColor: p.skinShade,
    legColor: p.skinShade,
    hoofColor: p.hoofDark,
    headColor: p.skinPink,
    muzzleColor: p.snoutBright,
    eyeColor: p.eyeDark,
    torsoColorFn: (x, _y, z, _t, _dx, dy) => {
      if (dy < -0.58) return p.skinShade;
      if ((x > cx + 1.2 && z > 12 && z < 19) || (x < cx - 1.2 && z > 7 && z < 13)) return p.spotBlack;
      return dy > 0.5 ? shadeColorHex(p.skinPink, 1.06, 0.1) : p.skinPink;
    },
  });

  // Upturned flat pink disc snout with twin nostrils, forward floppy pig ears & corkscrew curly tail
  vol.ellipsoid(cx, 12.0, 32.0, 2.6, 2.2, 1.4, p.snoutBright, 0);
  vol.symSet(1.0, 12.2, 33.2, p.hoofDark, 1);
  vol.symSpine(
    [
      { dx: 3.0, y: 16.2, z: 26.5, r: 1.5, color: p.spotBlack },
      { dx: 4.6, y: 14.5, z: 29.2, rx: 1.6, ry: 1.1, rz: 1.8, color: p.skinShade },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 13.0, z: 6.5, r: 1.2, color: p.skinShade },
      { x: cx + 1.4, y: 15.2, z: 4.5, r: 1.0, color: p.skinPink },
      { x: cx - 0.8, y: 16.5, z: 5.2, r: 0.9, color: p.spotBlack },
    ],
    { bucket: 0, stepsPerSeg: 12 }
  );
}

function sculptPlowOx(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const coatRich = shadeColorHex(p.coatMain, 1.15, 0.15);

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 4.6,
    hindZ: 10,
    foreZ: 26,
    hipY: 14,
    shoulderY: 15,
    torsoRx: 6.8,
    torsoRy: 6.0,
    neckTopY: 19,
    headZ: 32,
    muzzleZ: 37,
    coatMain: p.coatMain,
    coatMid: coatRich,
    bellyColor: p.coatShade,
    legColor: p.coatShade,
    hoofColor: p.hoofDark,
    headColor: p.coatMain,
    muzzleColor: p.muzzleTan,
    eyeColor: p.eyeDark,
  });

  // Prominent draft ox shoulder hump + carved timber double-bow plow yoke with iron hitch rings
  vol.ellipsoid(cx, 21.5, 25.5, 4.8, 3.6, 4.4, coatRich, 0);
  vol.sculptTaperedSpine(
    [
      { x: cx - 8.2, y: 21.5, z: 28.0, rx: 1.6, ry: 1.8, rz: 1.8, color: p.yokeWood },
      { x: cx, y: 23.2, z: 28.0, rx: 2.2, ry: 2.0, rz: 2.0, color: shadeColorHex(p.yokeWood, 1.15, 0.2) },
      { x: cx + 8.2, y: 21.5, z: 28.0, rx: 1.6, ry: 1.8, rz: 1.8, color: p.yokeWood },
    ],
    { bucket: 1, stepsPerSeg: 16 }
  );
  vol.symSpine(
    [
      { dx: 4.4, y: 21.8, z: 28.0, r: 1.0, color: p.yokeWood },
      { dx: 3.8, y: 14.5, z: 28.2, r: 1.0, color: shadeColorHex(p.yokeWood, 0.78, 0) },
      { dx: 0.0, y: 13.0, z: 28.5, r: 1.1, color: p.hoofDark },
    ],
    { bucket: 1, stepsPerSeg: 12 }
  );

  // Wide sweeping curved draft ox horns & heavy switch tail
  vol.symSpine(
    [
      { dx: 3.0, y: 21.2, z: 31.8, r: 1.5, color: p.hornBone },
      { dx: 8.4, y: 22.0, z: 32.5, r: 1.25, color: p.hornBone },
      { dx: 10.6, y: 26.5, z: 33.8, r: 0.9, color: shadeColorHex(p.hornBone, 0.75, -0.1) },
    ],
    { bucket: 1, stepsPerSeg: 16 }
  );
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 17.0, z: 7.5, r: 1.3, color: p.coatShade },
      { x: cx, y: 8.0, z: 5.0, r: 1.4, color: p.hoofDark },
    ],
    { bucket: 0, stepsPerSeg: 12 }
  );
}

function sculptMeadowRabbit(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded long hind hopping feet & dainty forepaws
  vol.symBox(2.4, 0, 8, 4.6, 2, 15, p.furBelly, 0);
  vol.symBox(2.0, 0, 19, 3.8, 2, 23, p.furBelly, 0);
  vol.symSpine(
    [
      { dx: 3.6, y: 2.0, z: 11.5, rx: 2.2, ry: 2.8, rz: 3.0, color: p.furMain },
      { dx: 3.0, y: 6.5, z: 11.0, rx: 2.0, ry: 2.2, rz: 2.4, color: p.furShade },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );

  // Plump crouched bunny body -> chubby whiskered head -> cotton puff tail
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 7.5, z: 9.5, rx: 5.2, ry: 4.8, rz: 4.2, color: p.furShade },
      { x: cx, y: 8.2, z: 15.5, rx: 5.8, ry: 5.4, rz: 5.4, color: p.furMain },
      { x: cx, y: 12.8, z: 21.5, rx: 4.4, ry: 4.2, rz: 4.4, color: p.furMain },
      { x: cx, y: 11.5, z: 25.5, rx: 2.5, ry: 2.2, rz: 2.4, color: p.furBelly },
    ],
    {
      bucket: 0,
      stepsPerSeg: 18,
      colorFn: (_x, _y, _z, _t, _dx, dy) => (dy < -0.45 ? p.furBelly : dy > 0.55 ? p.furShade : p.furMain),
    }
  );
  vol.ellipsoid(cx, 7.8, 5.2, 2.8, 2.8, 2.8, p.furBelly, 0);
  vol.ellipsoid(cx, 12.2, 27.2, 1.1, 1.0, 1.1, p.nosePink, 1);
  vol.symBox(3.6, 13.5, 23.0, 4.2, 14.5, 24.2, p.eyeDark, 1);
  vol.symSet(4.2, 14.5, 24.2, 0xffffff, 1);

  // Upright pink-lined meadow rabbit ears
  vol.symSpine(
    [
      { dx: 2.0, y: 16.0, z: 20.5, rx: 1.5, ry: 1.6, rz: 1.2, color: p.furMain },
      { dx: 3.2, y: 24.2, z: 19.5, rx: 1.2, ry: 1.5, rz: 1.0, color: p.furShade },
    ],
    { bucket: 0, stepsPerSeg: 14 }
  );
  vol.symSpine(
    [
      { dx: 2.1, y: 17.5, z: 21.3, r: 0.9, color: p.earPink },
      { dx: 3.0, y: 22.5, z: 20.4, r: 0.85, color: p.earPink },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
}

function sculptHoneybeeCluster(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const leafGreen = 0x4d8c3a;
  const leafBright = 0x7cb342;

  // Gnarled orchard branch fork with lush leaves supporting tiered golden honeycomb
  vol.sculptTaperedSpine(
    [
      { x: cx - 5.5, y: 20.5, z: 13.0, r: 2.0, color: p.branchWood },
      { x: cx, y: 22.5, z: 13.5, r: 1.8, color: shadeColorHex(p.branchWood, 1.15, 0.1) },
      { x: cx + 6.5, y: 21.0, z: 14.0, r: 1.4, color: p.branchWood },
    ],
    { bucket: 0, stepsPerSeg: 16 }
  );
  vol.sculptThinMembrane(
    { x: cx - 4.5, y: 22.5, z: 13.5 },
    { x: cx - 9.0, y: 25.5, z: 17.5 },
    { x: cx - 7.5, y: 24.5, z: 9.5 },
    { bucket: 0, thickness: 1, steps: 22, color: leafGreen, edgeColor: leafBright }
  );
  vol.sculptThinMembrane(
    { x: cx + 4.5, y: 22.2, z: 14.0 },
    { x: cx + 9.2, y: 25.2, z: 17.8 },
    { x: cx + 8.0, y: 24.0, z: 10.0 },
    { bucket: 0, thickness: 1, steps: 22, color: leafGreen, edgeColor: leafBright }
  );

  // Multi-tiered hexagonal golden honeycomb pendant dripping amber honey
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 20.5, z: 13.5, rx: 4.8, ry: 2.4, rz: 4.4, color: p.combDeep },
      { x: cx, y: 14.5, z: 13.5, rx: 6.8, ry: 4.2, rz: 6.2, color: p.combGold },
      { x: cx, y: 8.0, z: 13.5, rx: 4.8, ry: 3.2, rz: 4.4, color: p.combDeep },
      { x: cx, y: 3.5, z: 13.5, rx: 1.8, ry: 2.2, rz: 1.8, color: shadeColorHex(p.combGold, 1.18, 0.25) },
    ],
    {
      bucket: 0,
      stepsPerSeg: 18,
      colorFn: (x, y, z) => (((Math.round(x * 0.5) + Math.round(y * 0.5) + Math.round(z * 0.5)) & 1) === 0 ? p.combGold : p.combDeep),
    }
  );

  // 5 plump striped honeybees with 1-voxel-thin translucent wings clinging around the comb
  const bees = [
    [cx - 6.8, 15.0, 14.5, -1],
    [cx + 6.8, 13.5, 13.0, 1],
    [cx - 4.2, 9.0, 18.0, -1],
    [cx + 4.4, 17.5, 18.2, 1],
    [cx, 11.5, 7.5, 1],
  ];
  for (const [bx, by, bz, side] of bees) {
    vol.sculptTaperedSpine(
      [
        { x: bx, y: by, z: bz - 1.4, r: 1.5, color: p.beeYellow },
        { x: bx, y: by + 0.3, z: bz + 1.4, r: 1.4, color: p.beeStripe },
      ],
      {
        bucket: 0,
        stepsPerSeg: 10,
        colorFn: (_x, _y, z) => ((Math.round(z) & 1) === 0 ? p.beeYellow : p.beeStripe),
      }
    );
    vol.sculptThinMembrane(
      { x: bx, y: by + 0.6, z: bz },
      { x: bx + side * 2.8, y: by + 3.2, z: bz - 1.4 },
      { x: bx + side * 2.6, y: by + 3.0, z: bz + 1.5 },
      { bucket: 1, thickness: 1, steps: 24, color: p.wingPale, edgeColor: 0xffffff }
    );
  }
}

function sculptHerdingSheepdog(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 3.6,
    hindZ: 9,
    foreZ: 22,
    hipY: 11,
    shoulderY: 12,
    torsoRx: 4.8,
    torsoRy: 4.4,
    neckTopY: 19,
    headZ: 26,
    muzzleZ: 31,
    coatMain: p.furBlack,
    coatMid: shadeColorHex(p.furBlack, 1.35, 0.05),
    bellyColor: p.furWhite,
    legColor: p.furTan,
    hoofColor: p.furWhite,
    headColor: p.furBlack,
    muzzleColor: p.furWhite,
    eyeColor: p.eyeAmber,
  });

  // Fluffy white border-collie chest ruff, red leather collar + brass tag, half-cocked ears & white-tipped brush tail
  vol.ellipsoid(cx, 13.5, 24.5, 4.0, 4.2, 3.2, p.furWhite, 0);
  vol.ellipsoid(cx, 16.5, 24.8, 3.8, 3.8, 1.4, p.collarRed, 1);
  vol.ellipsoid(cx, 13.2, 26.8, 1.2, 1.3, 1.2, 0xe6b83c, 1);
  vol.ellipsoid(cx, 17.8, 32.2, 1.1, 1.0, 1.1, p.noseDark, 1);

  vol.symSpine(
    [
      { dx: 2.4, y: 21.5, z: 25.5, r: 1.3, color: p.furBlack },
      { dx: 4.0, y: 24.8, z: 26.2, r: 1.0, color: p.furTan },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 13.5, z: 7.2, r: 1.6, color: p.furBlack },
      { x: cx, y: 10.5, z: 3.5, r: 2.1, color: p.furBlack },
      { x: cx, y: 11.5, z: 1.5, r: 1.5, color: p.furWhite },
    ],
    { bucket: 0, stepsPerSeg: 14 }
  );
}

/* ============================================================================
 * PART 2: 16 EXOTIC DOMESTICATED BEASTS & COMPANION MINI-PETS SCULPTORS
 * ========================================================================== */

function sculptTrufflePiglet(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 3.4,
    hindZ: 9,
    foreZ: 20,
    hipY: 8,
    shoulderY: 7,
    torsoRx: 5.4,
    torsoRy: 4.6,
    neckTopY: 9,
    headZ: 24,
    muzzleZ: 29,
    coatMain: p.coatBrown,
    coatMid: p.coatStripe,
    bellyColor: shadeColorHex(p.coatBrown, 0.80, 0),
    legColor: p.coatBrown,
    hoofColor: p.hoofDark,
    headColor: p.coatBrown,
    muzzleColor: p.snoutBlack,
    eyeColor: p.eyeDark,
    torsoColorFn: (_x, _y, z, _t, _dx, dy) => {
      if (dy < -0.5) return shadeColorHex(p.coatBrown, 0.80, 0);
      return (Math.round(z * 0.5) % 3 === 0) ? p.coatStripe : p.coatBrown;
    },
  });

  // Lowered glossy black truffle-sniffing disc snout, perky pink-lined ears & curly tail
  vol.ellipsoid(cx, 7.5, 30.2, 2.3, 2.0, 1.4, p.snoutBlack, 1);
  vol.symSpine(
    [
      { dx: 2.6, y: 11.8, z: 24.2, r: 1.3, color: p.coatBrown },
      { dx: 4.2, y: 13.8, z: 25.8, r: 1.0, color: p.earInner },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 11.2, z: 6.5, r: 1.1, color: p.coatBrown },
      { x: cx + 1.2, y: 13.5, z: 4.8, r: 0.95, color: p.coatStripe },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
}

function sculptSnowFerret(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Pink-padded paws & arched sinuous ferret spine curving into a long black-tipped brush tail
  for (const lz of [11, 24]) {
    vol.symSpine(
      [
        { dx: 2.6, y: 5.5, z: lz, r: 1.4, color: p.furCream },
        { dx: 2.8, y: 1.0, z: lz + 0.5, r: 1.3, color: p.pawPad },
      ],
      { bucket: 0, stepsPerSeg: 10 }
    );
    vol.symBox(1.8, 0, lz - 1, 3.6, 1, lz + 2, p.pawPad, 0);
  }

  vol.sculptTaperedSpine(
    [
      { x: cx, y: 2.0, z: 2.0, r: 1.4, color: p.tailTip },
      { x: cx, y: 3.8, z: 6.5, r: 2.1, color: p.furCream },
      { x: cx, y: 6.5, z: 11.5, rx: 3.4, ry: 3.2, rz: 3.2, color: p.furCream },
      { x: cx, y: 10.2, z: 17.5, rx: 3.6, ry: 3.6, rz: 4.0, color: p.furWhite },
      { x: cx, y: 7.2, z: 23.8, rx: 3.4, ry: 3.3, rz: 3.4, color: p.furWhite },
      { x: cx, y: 13.5, z: 27.5, rx: 3.0, ry: 3.0, rz: 3.0, color: p.furWhite },
      { x: cx, y: 13.0, z: 31.2, rx: 1.8, ry: 1.6, rz: 2.0, color: p.furCream },
    ],
    { bucket: 0, stepsPerSeg: 16 }
  );

  // Rounded ferret ears, pink button nose, bead eyes & brass collar bell
  vol.ellipsoid(cx, 13.2, 32.8, 0.95, 0.9, 1.0, p.nosePink, 1);
  vol.symBox(2.4, 14.2, 29.2, 3.0, 15.2, 30.2, p.eyeDark, 1);
  vol.symSet(2.9, 15.2, 30.2, 0xffffff, 1);
  vol.symEllipsoid(2.8, 16.0, 27.2, 1.3, 1.4, 1.0, p.furCream, 0);
  vol.ellipsoid(cx, 10.2, 26.2, 3.2, 1.2, 3.0, 0xb84234, 1);
  vol.ellipsoid(cx, 8.8, 28.8, 1.1, 1.2, 1.1, 0xe6b83c, 1);
}

function sculptHomingPigeon(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Coral claws + bamboo message scroll tube strapped to right leg
  vol.symBox(1.8, 0, 12, 3.8, 1, 17, p.legCoral, 1);
  vol.symSpine(
    [
      { dx: 2.8, y: 1.0, z: 14.5, r: 0.95, color: p.legCoral },
      { dx: 2.8, y: 6.5, z: 14.0, r: 1.5, color: p.plumeGrey },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.ellipsoid(cx + 4.0, 3.5, 14.5, 1.2, 2.0, 1.3, p.tubeBamboo, 1);

  // Plump homing pigeon breast -> iridescent green-purple neck -> rounded head
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 10.0, z: 9.0, rx: 3.8, ry: 3.6, rz: 3.6, color: p.plumeGrey },
      { x: cx, y: 10.8, z: 15.0, rx: 5.4, ry: 5.2, rz: 5.4, color: p.chestLight },
      { x: cx, y: 15.8, z: 18.8, rx: 3.8, ry: 3.2, rz: 3.8, color: p.neckSheen },
      { x: cx, y: 20.0, z: 20.0, rx: 3.4, ry: 3.3, rz: 3.6, color: p.plumeGrey },
    ],
    {
      bucket: 0,
      stepsPerSeg: 18,
      colorFn: (_x, y, z) => {
        if (y >= 14.5 && y <= 17.8) return ((Math.round(y + z) & 1) === 0) ? p.neckSheen : 0x6d597a;
        if (z > 16.5 && y < 14.5) return p.chestLight;
        return p.plumeGrey;
      },
    }
  );

  // Double-barred folded wings (`symMembrane`) & fanned tail (`sculptThinMembrane`)
  vol.symMembrane(
    { dx: 5.4, y: 13.5, z: 17.5 },
    { dx: 6.2, y: 10.5, z: 9.5 },
    { dx: 4.4, y: 8.2, z: 6.0 },
    { bucket: 0, thickness: 2, steps: 26, color: p.plumeGrey, edgeColor: p.wingBar }
  );
  vol.sculptThinMembrane(
    { x: cx, y: 10.2, z: 9.0 },
    { x: cx - 3.8, y: 8.2, z: 2.0 },
    { x: cx + 3.8, y: 8.2, z: 2.0 },
    { bucket: 0, thickness: 2, steps: 24, color: p.plumeGrey, edgeColor: p.wingBar }
  );

  // White cere, horn beak & ruby-orange pigeon eyes
  vol.ellipsoid(cx, 20.4, 23.2, 1.1, 1.0, 1.0, 0xf6f4ee, 0);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 19.8, z: 23.2, r: 1.1, color: p.beakHorn },
      { x: cx, y: 19.4, z: 25.8, r: 0.7, color: p.beakHorn },
    ],
    { bucket: 1, stepsPerSeg: 10 }
  );
  vol.symBox(2.8, 20.2, 21.0, 3.2, 21.2, 22.0, 0xd97706, 1);
  vol.symSet(3.2, 21.2, 22.0, 0xffffff, 1);
}

function sculptMossTortoise(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const plastronTan = shadeColorHex(p.shellRim, 1.25, 0.2);

  // 4 stumpy clawed olive tortoise legs
  for (const [lz, zShift] of [[9, -1.0], [21, 1.2]]) {
    vol.symSpine(
      [
        { dx: 5.8, y: 4.0, z: lz, r: 2.0, color: p.skinOlive },
        { dx: 8.0, y: 1.2, z: lz + zShift, rx: 2.0, ry: 1.2, rz: 2.2, color: shadeColorHex(p.skinOlive, 0.78, 0) },
      ],
      { bucket: 0, stepsPerSeg: 12 }
    );
    vol.symBox(6.8, 0, lz + zShift - 1, 9.2, 1, lz + zShift + 1, shadeColorHex(p.skinOlive, 0.65, 0), 1);
  }

  // Plastron, flared shell rim, high hexagonal-scute stone carapace & lush moss blanket cushions
  vol.ellipsoid(cx, 3.6, 15.0, 7.8, 2.0, 9.2, plastronTan, 0);
  vol.ellipsoid(cx, 5.0, 15.0, 9.2, 1.8, 10.5, p.shellRim, 0);
  vol.ellipsoid(
    cx,
    7.6,
    15.0,
    8.2,
    5.8,
    9.4,
    (ix, iy, iz) => {
      if (iy >= 11) return p.mossGreen;
      const hx = Math.abs((ix - cx) % 4);
      const hz = Math.abs((iz - 15) % 4);
      if (hx <= 0.7 || hz <= 0.7) return shadeColorHex(p.shellStone, 0.72, 0);
      return iy >= 9 ? p.mossGreen : p.shellStone;
    },
    0
  );
  vol.ellipsoid(cx - 1.8, 12.6, 13.5, 3.4, 1.6, 3.8, p.mossBright, 0);
  vol.ellipsoid(cx + 2.2, 12.2, 17.0, 2.8, 1.5, 3.0, p.mossGreen, 0);

  // Gentle extended tortoise head, eyes & stub tail
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 4.8, z: 23.8, r: 2.3, color: p.skinOlive },
      { x: cx, y: 7.2, z: 28.5, rx: 2.6, ry: 2.4, rz: 2.8, color: p.skinOlive },
      { x: cx, y: 6.5, z: 30.8, r: 1.5, color: shadeColorHex(p.skinOlive, 1.15, 0.1) },
    ],
    { bucket: 0, stepsPerSeg: 14 }
  );
  vol.symBox(2.0, 7.5, 29.0, 2.5, 8.5, 30.0, p.eyeDark, 1);
  vol.symSet(2.5, 8.5, 30.0, 0xffffff, 1);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 4.5, z: 6.0, r: 1.5, color: p.skinOlive },
      { x: cx, y: 3.6, z: 2.5, r: 0.85, color: p.skinOlive },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
}

function sculptGlowLizard(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Sprawled reptilian limbs grounded at y = 0
  for (const [lz, zOut] of [[13, 11], [24, 26]]) {
    vol.symSpine(
      [
        { dx: 3.5, y: 4.8, z: lz, r: 1.6, color: p.scaleSlate },
        { dx: 7.6, y: 1.0, z: zOut, rx: 1.8, ry: 1.1, rz: 2.0, color: p.clawDark },
      ],
      { bucket: 0, stepsPerSeg: 12 }
    );
    vol.symBox(6.5, 0, zOut - 1, 9.2, 1, zOut + 1, p.clawDark, 0);
  }

  // Sinuous S-curved slate lizard body -> wedge head -> long tapering tail
  vol.sculptTaperedSpine(
    [
      { x: cx - 1.5, y: 2.5, z: 2.0, r: 1.1, color: p.glowCyan },
      { x: cx + 1.2, y: 3.8, z: 8.0, rx: 2.4, ry: 2.0, rz: 3.0, color: p.scaleSlate },
      { x: cx, y: 5.5, z: 18.5, rx: 4.6, ry: 3.4, rz: 5.6, color: p.scaleSlate },
      { x: cx, y: 6.5, z: 27.5, rx: 3.8, ry: 3.2, rz: 3.8, color: p.scaleSlate },
      { x: cx, y: 5.6, z: 32.5, rx: 2.0, ry: 1.6, rz: 2.4, color: p.glowDeep },
    ],
    {
      bucket: 0,
      stepsPerSeg: 18,
      colorFn: (_x, _y, z, _t, dx, dy) => {
        if (dy < -0.45) return p.scaleBelly;
        if (Math.abs(dx) > 0.65 && ((Math.round(z * 0.5) & 1) === 0)) return p.glowDeep;
        return p.scaleSlate;
      },
    }
  );

  // Bioluminescent cyan dorsal crest fin (`sculptThinMembrane`) & golden eyes
  vol.sculptThinMembrane(
    { x: cx, y: 8.0, z: 26.0 },
    { x: cx, y: 12.8, z: 18.0 },
    { x: cx, y: 6.5, z: 10.5 },
    { bucket: 1, thickness: 1, steps: 26, color: p.glowCyan, edgeColor: 0xe0f2fe }
  );
  vol.symBox(3.0, 7.0, 29.5, 3.5, 8.0, 30.5, p.eyeGold, 1);
  vol.symSet(3.5, 8.0, 30.5, 0xffffff, 1);
}

function sculptTreeFrog(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const leafVein = shadeColorHex(p.leafBase, 1.28, 0.15);

  // Broad contoured bog-lily leaf pad grounded at y = 0..2
  vol.ellipsoid(
    cx,
    1.2,
    cz,
    10.5,
    1.2,
    10.5,
    (ix, _iy, iz) => (Math.abs(ix - cx) <= 1 || ((ix + iz) % 5 === 0) ? leafVein : p.leafBase),
    0
  );

  // Folded muscular hind jumping legs + orange suction-disc toes
  vol.symSpine(
    [
      { dx: 3.8, y: 5.5, z: cz - 3.5, rx: 2.2, ry: 2.2, rz: 2.8, color: p.skinLeaf },
      { dx: 6.2, y: 2.8, z: cz - 1.0, rx: 1.8, ry: 1.5, rz: 2.4, color: p.skinLeaf },
      { dx: 5.8, y: 2.0, z: cz + 3.0, rx: 2.2, ry: 1.0, rz: 2.2, color: p.toeOrange },
    ],
    { bucket: 0, stepsPerSeg: 12 }
  );
  vol.symSpine(
    [
      { dx: 3.4, y: 6.2, z: cz + 3.5, r: 1.5, color: p.skinLeaf },
      { dx: 4.4, y: 2.0, z: cz + 6.5, rx: 2.0, ry: 1.0, rz: 2.0, color: p.toeOrange },
    ],
    { bucket: 1, stepsPerSeg: 10 }
  );

  // Crouched emerald tree-frog body studded with golden spots, puffed cream vocal sac & bulging ruby eyes
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 6.0, z: cz - 4.0, rx: 4.8, ry: 3.8, rz: 3.8, color: p.skinLeaf },
      { x: cx, y: 8.2, z: cz + 1.5, rx: 5.4, ry: 4.4, rz: 4.8, color: p.skinLeaf },
      { x: cx, y: 9.8, z: cz + 6.2, rx: 4.8, ry: 3.6, rz: 3.8, color: p.skinLeaf },
    ],
    {
      bucket: 0,
      stepsPerSeg: 16,
      colorFn: (x, _y, z, _t, _dx, dy) => {
        if (dy < -0.35) return p.skinBelly;
        if (dy > 0.45 && (((Math.round(x) + Math.round(z)) % 4) === 0)) return p.spotGold;
        return p.skinLeaf;
      },
    }
  );
  vol.ellipsoid(cx, 6.8, cz + 7.2, 3.6, 2.8, 3.0, p.skinBelly, 0);
  vol.symEllipsoid(3.4, 12.8, cz + 5.8, 1.9, 1.9, 1.9, p.eyeRuby, 1);
  vol.symSet(4.2, 13.8, cz + 6.8, 0xffffff, 1);
}

function sculptRedSquirrel(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Grounded hind haunches & paws + upright sitting russet squirrel torso with cream belly
  vol.symBox(2.2, 0, 12, 4.6, 2, 18, p.furRusset, 0);
  vol.symSpine(
    [
      { dx: 3.6, y: 2.0, z: 14.5, rx: 2.2, ry: 2.8, rz: 2.8, color: p.furRusset },
      { dx: 3.0, y: 7.5, z: 14.0, r: 2.0, color: p.furBright },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );

  vol.sculptTaperedSpine(
    [
      { x: cx, y: 6.5, z: 13.5, rx: 4.6, ry: 4.4, rz: 4.2, color: p.furRusset },
      { x: cx, y: 12.5, z: 15.5, rx: 4.4, ry: 4.8, rz: 4.2, color: p.furBright },
      { x: cx, y: 18.8, z: 17.5, rx: 3.8, ry: 3.7, rz: 4.0, color: p.furBright },
      { x: cx, y: 17.8, z: 21.2, rx: 2.0, ry: 1.8, rz: 2.2, color: p.bellyCream },
    ],
    {
      bucket: 0,
      stepsPerSeg: 16,
      colorFn: (_x, y, z) => (z > 18.0 && y < 16.5 ? p.bellyCream : p.furBright),
    }
  );

  // Forepaws clutching a textured brown pinecone against chest + tufted ears + huge S-curled plush tail
  vol.symSpine(
    [
      { dx: 3.2, y: 13.2, z: 17.5, r: 1.3, color: p.furBright },
      { dx: 1.8, y: 12.5, z: 21.2, r: 1.2, color: p.furRusset },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.ellipsoid(
    cx,
    12.5,
    22.2,
    2.2,
    2.8,
    2.2,
    (ix, iy) => (((ix + iy) & 1) === 0 ? p.nutBrown : shadeColorHex(p.nutBrown, 1.3, 0.2)),
    1
  );

  vol.symBox(3.2, 19.2, 19.0, 3.6, 20.2, 20.0, p.eyeDark, 1);
  vol.symSet(3.6, 20.2, 20.0, 0xffffff, 1);
  vol.symSpine(
    [
      { dx: 2.2, y: 21.5, z: 17.0, r: 1.2, color: p.furRusset },
      { dx: 3.4, y: 26.2, z: 16.2, r: 0.85, color: p.earTuft },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );

  vol.sculptTaperedSpine(
    [
      { x: cx, y: 6.5, z: 11.0, r: 2.4, color: p.furRusset },
      { x: cx, y: 13.5, z: 5.5, rx: 4.4, ry: 4.4, rz: 3.8, color: p.furBright },
      { x: cx, y: 22.5, z: 6.2, rx: 4.8, ry: 4.2, rz: 4.0, color: p.furBright },
      { x: cx, y: 26.8, z: 11.2, rx: 3.4, ry: 2.6, rz: 3.0, color: p.furRusset },
    ],
    { bucket: 0, stepsPerSeg: 18 }
  );
}

function sculptSandFennec(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 3.4,
    hindZ: 10,
    foreZ: 21,
    hipY: 9,
    shoulderY: 10,
    torsoRx: 4.4,
    torsoRy: 3.8,
    neckTopY: 16,
    headZ: 25,
    muzzleZ: 30,
    coatMain: p.coatSand,
    coatMid: p.coatShade,
    bellyColor: p.coatCream,
    legColor: p.coatCream,
    hoofColor: p.coatCream,
    headColor: p.coatSand,
    muzzleColor: p.coatCream,
    eyeColor: p.eyeDark,
  });

  // Tiny dark nose, fluffy dark-tipped desert tail & oversized flared triangular fennec radar ears
  vol.ellipsoid(cx, 15.0, 31.2, 0.95, 0.9, 1.0, p.tailTip, 1);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 11.0, z: 8.5, r: 1.8, color: p.coatSand },
      { x: cx, y: 9.5, z: 4.0, rx: 2.8, ry: 2.8, rz: 2.8, color: p.coatShade },
      { x: cx, y: 10.2, z: 1.5, r: 1.5, color: p.tailTip },
    ],
    { bucket: 0, stepsPerSeg: 14 }
  );

  vol.symMembrane(
    { dx: 1.6, y: 18.2, z: 24.5 },
    { dx: 9.2, y: 26.5, z: 23.5 },
    { dx: 4.2, y: 16.5, z: 25.5 },
    { bucket: 0, thickness: 2, steps: 24, color: p.coatShade, edgeColor: p.coatSand }
  );
  vol.symSpine(
    [
      { dx: 2.6, y: 18.5, z: 25.2, r: 1.1, color: p.earInner },
      { dx: 6.4, y: 23.5, z: 24.5, r: 0.9, color: p.coatCream },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
}

function sculptWashRaccoon(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 3.6,
    hindZ: 11,
    foreZ: 22,
    hipY: 10,
    shoulderY: 9,
    torsoRx: 5.2,
    torsoRy: 4.6,
    neckTopY: 14,
    headZ: 26,
    muzzleZ: 31,
    coatMain: p.furGrey,
    coatMid: shadeColorHex(p.furGrey, 0.78, 0),
    bellyColor: p.furLight,
    legColor: p.pawDark,
    hoofColor: p.pawDark,
    headColor: p.furLight,
    muzzleColor: p.furLight,
    eyeColor: p.eyeDark,
  });

  // Black bandit mask across cheeks, white brows, black nose, rounded white-rimmed ears & ringed bushy tail
  vol.symEllipsoid(2.4, 14.2, 28.0, 2.0, 1.5, 1.8, p.maskBlack, 0);
  vol.ellipsoid(cx, 12.8, 32.2, 1.0, 0.95, 1.0, p.maskBlack, 1);
  vol.symSpine(
    [
      { dx: 2.6, y: 16.8, z: 25.5, r: 1.3, color: p.furGrey },
      { dx: 3.8, y: 19.5, z: 25.5, r: 1.0, color: p.furLight },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );

  vol.sculptTaperedSpine(
    [
      { x: cx, y: 11.2, z: 9.5, r: 2.0, color: p.furGrey },
      { x: cx, y: 7.5, z: 4.8, rx: 3.0, ry: 3.0, rz: 3.2, color: p.furLight },
      { x: cx, y: 5.5, z: 1.5, r: 1.8, color: p.tailBand },
    ],
    {
      bucket: 0,
      stepsPerSeg: 16,
      colorFn: (_x, _y, z) => ((Math.round(z * 0.65) & 1) === 0 ? p.tailBand : p.furLight),
    }
  );
}

function sculptHeraldFinch(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Turned wooden T-perch stand grounded at y = 0
  vol.ellipsoid(cx, 1.2, cz, 5.8, 1.2, 5.8, p.perchWood, 0);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 1.5, z: cz, r: 1.6, color: p.perchWood },
      { x: cx, y: 8.0, z: cz, r: 1.3, color: shadeColorHex(p.perchWood, 1.15, 0.1) },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.sculptTaperedSpine(
    [
      { x: cx - 6.8, y: 8.2, z: cz, r: 1.25, color: shadeColorHex(p.perchWood, 1.18, 0.1) },
      { x: cx + 6.8, y: 8.2, z: cz, r: 1.25, color: shadeColorHex(p.perchWood, 1.18, 0.1) },
    ],
    { bucket: 0, stepsPerSeg: 12 }
  );

  // Perching claws + plump jade songbird with golden breast + layered wing pinions & tail
  vol.symBox(1.8, 8.5, cz - 1, 2.8, 9.8, cz + 1.5, p.beakAmber, 1);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 12.2, z: cz - 3.2, rx: 3.4, ry: 3.2, rz: 3.2, color: p.wingDeep },
      { x: cx, y: 13.8, z: cz + 0.5, rx: 4.8, ry: 4.8, rz: 4.8, color: p.plumeJade },
      { x: cx, y: 19.5, z: cz + 2.2, rx: 3.8, ry: 3.7, rz: 3.8, color: p.plumeJade },
    ],
    {
      bucket: 0,
      stepsPerSeg: 16,
      colorFn: (_x, y, z) => {
        if (z > cz + 2.2 && y < 17.5) return p.breastGold;
        if (y < 11.2) return p.bellyPale;
        return p.plumeJade;
      },
    }
  );
  vol.symMembrane(
    { dx: 4.8, y: 16.2, z: cz + 2.5 },
    { dx: 5.6, y: 13.0, z: cz - 3.8 },
    { dx: 3.8, y: 10.5, z: cz - 6.2 },
    { bucket: 0, thickness: 2, steps: 24, color: p.wingDeep, edgeColor: p.breastGold }
  );
  vol.sculptThinMembrane(
    { x: cx, y: 12.2, z: cz - 3.0 },
    { x: cx - 3.2, y: 9.8, z: Math.max(1, cz - 9.5) },
    { x: cx + 3.2, y: 9.8, z: Math.max(1, cz - 9.5) },
    { bucket: 0, thickness: 1, steps: 22, color: p.wingDeep, edgeColor: p.plumeJade }
  );

  // Perky crown crest, conical amber beak & bright eyes
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 22.2, z: cz + 1.8, r: 1.2, color: p.plumeJade },
      { x: cx, y: 25.2, z: cz - 0.8, r: 0.85, color: p.breastGold },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 19.5, z: cz + 5.2, r: 1.2, color: p.beakAmber },
      { x: cx, y: 19.0, z: cz + 7.8, r: 0.7, color: p.beakAmber },
    ],
    { bucket: 1, stepsPerSeg: 10 }
  );
  vol.symBox(3.2, 19.8, cz + 3.2, 3.6, 20.8, cz + 4.2, p.eyeDark, 1);
  vol.symSet(3.6, 20.8, cz + 4.2, 0xffffff, 1);
}

function sculptFleeceAlpaca(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  sculptArticulatedQuadrupedBase(vol, {
    dxLeg: 3.6,
    hindZ: 9,
    foreZ: 21,
    hipY: 13,
    shoulderY: 14,
    torsoRx: 5.6,
    torsoRy: 5.0,
    neckTopY: 30,
    headZ: 24,
    muzzleZ: 28,
    coatMain: p.fleeceCream,
    coatMid: p.fleeceApricot,
    bellyColor: p.fleeceShade,
    legColor: p.fleeceApricot,
    hoofColor: p.hoofDark,
    headColor: p.faceTan,
    muzzleColor: p.faceTan,
    eyeColor: p.eyeDark,
  });

  // Cloud-fluffy alpaca fleece billows along torso, tall pillar neck, fluffy crown topknot & stub tail
  vol.ellipsoid(cx, 16.0, 15.0, 6.2, 5.2, 7.2, p.fleeceCream, 0);
  vol.symEllipsoid(3.4, 15.0, 15.0, 3.6, 3.8, 5.2, p.fleeceApricot, 0);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 17.5, z: 21.5, r: 3.6, color: p.fleeceCream },
      { x: cx, y: 28.5, z: 23.2, r: 3.1, color: p.fleeceCream },
    ],
    { bucket: 0, stepsPerSeg: 16 }
  );
  vol.ellipsoid(cx, 32.8, 23.8, 3.2, 2.2, 3.0, p.fleeceCream, 0);
  vol.ellipsoid(cx, 16.5, 6.8, 2.2, 2.4, 2.2, p.fleeceShade, 0);

  // Woven crimson alpaca neck scarf with golden tassel + spear-shaped ears
  vol.ellipsoid(cx, 22.0, 22.6, 3.6, 1.5, 3.6, p.scarfRed, 1);
  vol.ellipsoid(cx, 19.2, 25.4, 1.3, 1.8, 1.3, 0xf2c838, 1);
  vol.symSpine(
    [
      { dx: 2.2, y: 33.2, z: 23.0, r: 1.1, color: p.fleeceApricot },
      { dx: 3.4, y: 37.2, z: 22.8, r: 0.85, color: p.fleeceShade },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
}

function sculptGardenHedgehog(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Tiny pink paws & soft cream belly grounded at y = 0..2
  for (const lz of [8, 18]) {
    vol.symBox(2.4, 0, lz - 1, 4.4, 2, lz + 2, p.pawPink, 0);
  }
  vol.ellipsoid(cx, 3.5, 13.5, 6.2, 2.6, 7.6, p.faceCream, 0);

  // Domed spiny quill mantle sculpted with transverse overlapping ridge ribs (zero single-cell noise)
  for (let z = 6; z <= 19; z += 2) {
    const t = Math.abs(z - 12.5) / 7.5;
    const rx = Math.max(3.5, 7.4 * Math.sqrt(Math.max(0.15, 1 - t * t * 0.75)));
    const ry = Math.max(3.2, 6.4 * Math.sqrt(Math.max(0.15, 1 - t * t * 0.75)));
    const col = ((z >> 1) & 1) === 0 ? p.quillDark : p.quillTip;
    vol.ellipsoid(cx, 6.0, z, rx, ry, 1.4, (_ix, iy) => (iy > 9 ? p.quillTip : col), 0);
  }

  // Tapered cream hedgehog snout, rounded ears, dark button nose & glossy bead eyes
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 5.5, z: 18.5, rx: 4.4, ry: 3.6, rz: 3.0, color: p.faceCream },
      { x: cx, y: 4.5, z: 24.2, rx: 1.8, ry: 1.6, rz: 2.2, color: p.faceCream },
    ],
    { bucket: 0, stepsPerSeg: 14 }
  );
  vol.ellipsoid(cx, 4.8, 26.0, 1.0, 0.95, 1.0, p.noseDark, 1);
  vol.symEllipsoid(3.6, 8.0, 19.5, 1.2, 1.3, 1.0, p.pawPink, 0);
  vol.symBox(2.8, 6.2, 21.8, 3.2, 7.2, 22.8, p.eyeDark, 1);
  vol.symSet(3.2, 7.2, 22.8, 0xffffff, 1);
}

function sculptAmberGecko(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Splayed fan-toed sticky gecko pads grounded at y = 0..1
  for (const [lz, zPad] of [[13, 11], [22, 24]]) {
    vol.symSpine(
      [
        { dx: 3.4, y: 4.2, z: lz, r: 1.5, color: p.skinAmber },
        { dx: 7.4, y: 1.0, z: zPad, rx: 2.2, ry: 1.0, rz: 2.2, color: p.skinPale },
      ],
      { bucket: 0, stepsPerSeg: 12 }
    );
    vol.symBox(6.0, 0, zPad - 2, 9.0, 1, zPad + 2, p.skinPale, 0);
  }

  // Plump nutrient-storing banded leopard-gecko tail -> spotted honey-amber torso -> broad smiling head
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 2.2, z: 1.8, r: 1.2, color: p.tailBand },
      { x: cx, y: 4.2, z: 7.2, rx: 3.4, ry: 2.8, rz: 3.6, color: p.skinPale },
      { x: cx, y: 4.8, z: 17.5, rx: 4.6, ry: 3.4, rz: 5.4, color: p.skinAmber },
      { x: cx, y: 5.5, z: 26.2, rx: 4.4, ry: 3.4, rz: 4.0, color: p.skinAmber },
      { x: cx, y: 4.6, z: 30.2, rx: 2.6, ry: 2.0, rz: 2.4, color: p.skinPale },
    ],
    {
      bucket: 0,
      stepsPerSeg: 18,
      colorFn: (x, _y, z, t, _dx, dy) => {
        if (t < 0.35) return ((Math.round(z * 0.6) & 1) === 0) ? p.tailBand : p.skinPale;
        if (dy < -0.4) return p.skinPale;
        if (dy > 0.45 && (((Math.round(x * 0.5) + Math.round(z * 0.5)) % 3) === 0)) return p.spotBrown;
        return p.skinAmber;
      },
    }
  );

  // Cute pink tongue tip licking corner of mouth & large dark gecko eyes
  vol.ellipsoid(cx + 1.2, 4.2, 32.0, 1.1, 0.9, 1.3, p.tonguePink, 1);
  vol.symBox(3.6, 6.2, 27.5, 4.2, 7.5, 28.8, p.eyeDark, 1);
  vol.symSet(4.2, 7.5, 28.8, 0xffffff, 1);
}

function sculptCreekOtter(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // Webbed chestnut hind & fore paws
  for (const lz of [12, 23]) {
    vol.symSpine(
      [
        { dx: 3.6, y: 5.0, z: lz, r: 1.6, color: p.furChestnut },
        { dx: 4.6, y: 1.0, z: lz + 0.8, rx: 1.8, ry: 1.0, rz: 2.2, color: p.furShade },
      ],
      { bucket: 0, stepsPerSeg: 10 }
    );
    vol.symBox(3.4, 0, lz - 1, 5.8, 1, lz + 2, p.furShade, 0);
  }

  // Thick tapered rudder tail -> sleek chestnut otter torso -> raised cream-bibbed chest & whiskered head
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 1.8, z: 1.8, rx: 1.3, ry: 1.0, rz: 2.0, color: p.furShade },
      { x: cx, y: 3.8, z: 7.5, rx: 2.8, ry: 2.0, rz: 3.4, color: p.furShade },
      { x: cx, y: 6.2, z: 17.0, rx: 4.6, ry: 3.8, rz: 5.4, color: p.furChestnut },
      { x: cx, y: 10.5, z: 25.0, rx: 4.0, ry: 4.2, rz: 3.8, color: p.furChestnut },
      { x: cx, y: 14.8, z: 27.8, rx: 3.6, ry: 3.4, rz: 3.8, color: p.furChestnut },
      { x: cx, y: 14.0, z: 31.2, rx: 2.2, ry: 1.9, rz: 2.2, color: p.throatCream },
    ],
    {
      bucket: 0,
      stepsPerSeg: 18,
      colorFn: (_x, y, z, _t, _dx, dy) => {
        if (dy < -0.45 || (z > 26.0 && y < 14.0)) return p.throatCream;
        return p.furChestnut;
      },
    }
  );

  // Forepaws cradling a smooth grey river pebble against chest + button nose, small round ears & eyes
  vol.ellipsoid(cx, 10.0, 28.8, 2.0, 1.6, 1.8, p.pebbleGrey, 1);
  vol.ellipsoid(cx, 14.5, 32.8, 1.0, 0.95, 1.0, p.noseDark, 1);
  vol.symEllipsoid(3.4, 16.5, 27.2, 1.1, 1.1, 0.9, p.furShade, 0);
  vol.symBox(2.8, 15.5, 29.5, 3.3, 16.5, 30.5, p.eyeDark, 1);
  vol.symSet(3.3, 16.5, 30.5, 0xffffff, 1);
}

function sculptCrestCockatoo(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Turned wooden T-perch stand grounded at y = 0
  vol.ellipsoid(cx, 1.2, cz, 5.8, 1.2, 5.8, p.perchWood, 0);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 1.5, z: cz, r: 1.6, color: p.perchWood },
      { x: cx, y: 8.0, z: cz, r: 1.3, color: shadeColorHex(p.perchWood, 1.16, 0.1) },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );
  vol.sculptTaperedSpine(
    [
      { x: cx - 6.8, y: 8.2, z: cz, r: 1.3, color: shadeColorHex(p.perchWood, 1.16, 0.1) },
      { x: cx + 6.8, y: 8.2, z: cz, r: 1.3, color: shadeColorHex(p.perchWood, 1.16, 0.1) },
    ],
    { bucket: 0, stepsPerSeg: 12 }
  );

  // Zygodactyl parrot claws + snow-white cockatoo body + folded cream wings & tail
  vol.symBox(1.8, 8.2, cz - 1, 2.8, 9.8, cz + 1.5, p.beakCharcoal, 1);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 11.8, z: cz - 2.8, rx: 3.6, ry: 3.4, rz: 3.4, color: p.plumeShade },
      { x: cx, y: 14.5, z: cz + 0.5, rx: 5.0, ry: 5.4, rz: 4.8, color: p.plumeWhite },
      { x: cx, y: 20.8, z: cz + 1.8, rx: 4.0, ry: 3.9, rz: 4.0, color: p.plumeWhite },
    ],
    { bucket: 0, stepsPerSeg: 16 }
  );
  vol.symMembrane(
    { dx: 5.0, y: 17.5, z: cz + 2.2 },
    { dx: 5.8, y: 13.0, z: cz - 3.5 },
    { dx: 4.0, y: 9.5, z: cz - 5.5 },
    { bucket: 0, thickness: 2, steps: 24, color: p.plumeWhite, edgeColor: p.plumeShade }
  );
  vol.sculptThinMembrane(
    { x: cx, y: 11.5, z: cz - 2.6 },
    { x: cx - 3.0, y: 6.5, z: Math.max(1, cz - 7.8) },
    { x: cx + 3.0, y: 6.5, z: Math.max(1, cz - 7.8) },
    { bucket: 0, thickness: 2, steps: 22, color: p.plumeShade, edgeColor: p.plumeWhite }
  );

  // Coral-blush cheeks, curved charcoal hookbill, glossy eyes & tall fanned sulphur-yellow crown crest
  vol.symEllipsoid(3.4, 20.0, cz + 3.4, 1.2, 1.2, 1.2, p.cheekBlush, 0);
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 20.5, z: cz + 5.2, rx: 1.5, ry: 1.8, rz: 1.6, color: p.beakCharcoal },
      { x: cx, y: 18.2, z: cz + 7.2, r: 0.85, color: p.beakCharcoal },
    ],
    { bucket: 1, stepsPerSeg: 12 }
  );
  vol.symBox(3.4, 21.0, cz + 3.2, 3.8, 22.0, cz + 4.2, p.eyeDark, 1);
  vol.symSet(3.8, 22.0, cz + 4.2, 0xffffff, 1);

  vol.sculptThinMembrane(
    { x: cx, y: 23.2, z: cz + 3.0 },
    { x: cx, y: 30.5, z: cz + 3.8 },
    { x: cx, y: 27.5, z: cz - 3.2 },
    { bucket: 0, thickness: 2, steps: 24, color: p.crestYellow, edgeColor: shadeColorHex(p.crestYellow, 1.18, 0.2) }
  );
}

function sculptGliderSquirrel(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;
  const birchWhite = 0xe8e4dc;

  // Textured white-bark birch branch stump grounded at y = 0
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 1.0, z: cz, r: 3.6, color: p.branchWood },
      { x: cx, y: 9.2, z: cz + 0.5, r: 2.6, color: birchWhite },
    ],
    {
      bucket: 0,
      stepsPerSeg: 14,
      colorFn: (_x, y) => ((Math.round(y * 0.6) % 4 === 0) ? p.branchWood : birchWhite),
    }
  );

  // Perched silver-grey glider squirrel body + spread 1-voxel-thin cream gliding patagia + flat rudder tail
  vol.sculptTaperedSpine(
    [
      { x: cx, y: 11.2, z: cz - 8.2, rx: 3.2, ry: 1.3, rz: 3.2, color: p.furShade },
      { x: cx, y: 11.8, z: cz - 2.5, rx: 3.6, ry: 2.8, rz: 3.4, color: p.furSilver },
      { x: cx, y: 13.0, z: cz + 2.0, rx: 4.0, ry: 3.4, rz: 4.0, color: p.furSilver },
      { x: cx, y: 17.5, z: cz + 5.2, rx: 3.6, ry: 3.4, rz: 3.6, color: p.furSilver },
    ],
    {
      bucket: 0,
      stepsPerSeg: 16,
      colorFn: (_x, _y, _z, _t, _dx, dy) => (dy < -0.35 ? p.bellyWhite : p.furSilver),
    }
  );

  vol.symMembrane(
    { dx: 3.2, y: 13.2, z: cz + 3.5 },
    { dx: 11.2, y: 12.0, z: cz + 0.2 },
    { dx: 3.0, y: 11.8, z: cz - 3.5 },
    { bucket: 0, thickness: 1, steps: 26, color: p.membraneCream, edgeColor: p.furShade }
  );

  // Big nocturnal eyes with white catchlights & rounded ears
  vol.symEllipsoid(2.6, 18.0, cz + 7.2, 1.3, 1.4, 1.3, p.eyeLarge, 1);
  vol.symSet(2.8, 18.4, cz + 7.6, 0xffffff, 1);
  vol.symEllipsoid(3.0, 20.5, cz + 4.8, 1.3, 1.4, 1.0, p.furShade, 0);
}

/* ============================================================================
 * PART 3: 8 RANCH TROUGHS, INCUBATORS, SHEARING & APIARY FACILITY SCULPTORS
 * ========================================================================== */

function sculptWaterTrough(vol, spec) {
  const p = spec.palette;
  const plankHi = shadeColorHex(p.woodMain, 1.16, 0.15);

  // Carved A-frame oak trestle supports with mortised stretcher bar
  for (const tx of [4, 29]) {
    vol.box(tx, 0, 2, tx + 3, 4, 17, p.woodDark, 0);
    vol.box(tx + 1, 4, 1, tx + 2, 12, 3, p.woodDark, 0);
    vol.box(tx + 1, 4, 16, tx + 2, 12, 18, p.woodDark, 0);
  }
  vol.box(4, 2, 8, 32, 3, 11, p.woodDark, 0);

  // Bevelled heavy oak plank trough body + carved interior cavity
  vol.box(2, 4, 3, 34, 13, 16, (_vx, vy) => (vy === 13 ? plankHi : vy % 3 === 0 ? p.woodDark : p.woodMain), 0);
  vol.clearBox(4, 7, 5, 32, 13, 14);

  // 3 riveted wrought-iron strapping bands + brass drain plug & side bucket ring
  for (const bx of [6, 18, 30]) {
    vol.box(bx, 3, 2, bx + 1, 13, 3, p.ironBand, 1);
    vol.box(bx, 3, 16, bx + 1, 13, 17, p.ironBand, 1);
    vol.box(bx, 3, 3, bx + 1, 4, 16, p.ironBand, 1);
  }
  vol.box(34, 6, 9, 35, 8, 10, p.plugBrass, 1);
  vol.box(1, 8, 8, 2, 10, 11, p.ironBand, 1);

  // Recessed clear well-water surface sculpted with concentric ripple crest bands
  vol.box(4, 7, 5, 32, 11, 14, (vx, vy, vz) => {
    if (vy < 11) return p.waterBlue;
    const d = Math.round(Math.hypot((vx - 18) * 0.6, vz - 9.5));
    return d % 3 === 0 ? p.waterLight : p.waterBlue;
  }, 1);
}

function sculptEggIncubator(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // 4 turned corner legs + lower arched warm-water clay jar heating chamber
  vol.symBox(6, 0, 3, 8, 3, 5, p.woodTrim, 0);
  vol.symBox(6, 0, 18, 8, 3, 20, p.woodTrim, 0);
  vol.box(3, 3, 3, 22, 10, 20, p.woodBox, 0);
  vol.clearBox(6, 4, 5, 19, 9, 20);
  vol.ellipsoid(cx, 6.5, 12.0, 5.2, 2.8, 5.2, p.clayWarm, 0);
  vol.ellipsoid(cx, 7.0, 17.5, 1.4, 1.4, 1.4, p.brassLatch, 1);

  // Upper brood tray rim, woven golden-straw nest bed, 6 nestled eggs & brass thermometer gauge
  vol.box(2, 10, 2, 23, 15, 21, p.woodTrim, 0);
  vol.clearBox(4, 12, 4, 21, 15, 19);
  vol.box(4, 11, 4, 21, 13, 19, (vx, _vy, vz) => (((vx + vz) % 3 === 0) ? p.strawDeep : p.strawGold), 0);

  const eggCoords = [
    [7.5, 8.0],
    [12.5, 8.0],
    [17.5, 8.0],
    [8.5, 14.5],
    [13.5, 14.5],
    [18.0, 14.0],
  ];
  for (let i = 0; i < eggCoords.length; i += 1) {
    const [ex, ez] = eggCoords[i];
    const ecol = (i & 1) === 0 ? p.eggCream : shadeColorHex(p.eggCream, 0.90, 0.3);
    vol.ellipsoid(ex, 14.2, ez, 1.4, 1.7, 1.4, ecol, 1);
  }

  // Raised angled wind-shield hood at rear + front brass latch
  vol.box(2, 15, 2, 23, 20, 5, p.woodBox, 0);
  vol.box(2, 15, 5, 4, 18, 12, p.woodTrim, 0);
  vol.box(21, 15, 5, 23, 18, 12, p.woodTrim, 0);
  vol.box(Math.round(cx - 1), 11, 21, Math.round(cx + 1), 14, 22, p.brassLatch, 1);
}

function sculptShearingStand(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Crossed heavy oak base with diagonal braces + toothed iron swivel gear hub & locking pedal
  vol.box(cx - 10, 0, cz - 2, cx + 10, 2, cz + 2, p.plankDark, 0);
  vol.box(cx - 2, 0, cz - 10, cx + 2, 2, cz + 10, p.plankDark, 0);
  vol.ellipsoid(cx, 4.2, cz, 4.8, 2.4, 4.8, p.ironGear, 1);
  vol.box(cx + 2, 2, cz + 1, cx + 6, 4, cz + 3, p.ironGear, 1);

  // Bevelled wooden turntable deck with anti-slip plank grooves
  vol.ellipsoid(
    cx,
    7.2,
    cz,
    9.6,
    1.5,
    9.6,
    (_ix, _iy, iz) => ((iz % 3 === 0) ? p.plankDark : p.plankLight),
    0
  );

  // Upright timber stanchion post, curved padded leather neck yoke, holstered steel shears & shorn fleece bundle
  vol.box(cx - 1, 8, cz + 5, cx + 1, 19, cz + 7, p.plankDark, 0);
  vol.sculptTaperedSpine(
    [
      { x: cx - 4.2, y: 20.5, z: cz + 4.5, r: 1.4, color: p.strapLeather },
      { x: cx, y: 18.2, z: cz + 6.0, r: 1.6, color: p.strapLeather },
      { x: cx + 4.2, y: 20.5, z: cz + 4.5, r: 1.4, color: p.strapLeather },
    ],
    { bucket: 0, stepsPerSeg: 12 }
  );

  // Side holster + twin-bladed steel wool shears + rolled fleece bundle on deck
  vol.box(cx + 6, 7, cz - 2, cx + 8, 11, cz + 2, p.strapLeather, 0);
  vol.box(cx + 7, 11, cz - 1, cx + 7, 15, cz + 1, p.shearSteel, 1);
  vol.ellipsoid(cx - 3.8, 9.8, cz - 2.0, 3.4, 2.4, 3.6, p.woolTuft, 0);
  vol.ellipsoid(cx - 2.2, 10.6, cz + 0.5, 2.4, 2.0, 2.6, shadeColorHex(p.woolTuft, 0.92, 0.1), 0);
}

function sculptNestingCoop(vol, spec) {
  const p = spec.palette;

  // 4 elevated corner posts & cross-stretchers
  for (const lx of [3, 24]) {
    for (const lz of [3, 15]) {
      vol.box(lx, 0, lz, lx + 2, 4, lz + 2, p.pineDark, 0);
    }
  }

  // Two-tier partitioned pine hen-coop cubbies with recessed dark nest openings, golden straw & eggs
  for (const tierY of [4, 12]) {
    vol.box(3, tierY, 3, 26, tierY + 7, 16, p.pineMain, 0);
    vol.clearBox(5, tierY + 2, 5, 13, tierY + 6, 16);
    vol.clearBox(16, tierY + 2, 5, 24, tierY + 6, 16);
    vol.box(14, tierY + 1, 4, 15, tierY + 7, 16, p.pineDark, 0);

    // Straw nest beds + front egg-roll lip tray + eggs
    vol.box(5, tierY + 1, 5, 13, tierY + 2, 15, p.strawYellow, 0);
    vol.box(16, tierY + 1, 5, 24, tierY + 2, 15, p.strawYellow, 0);
    vol.box(3, tierY, 16, 26, tierY + 2, 19, p.pineDark, 0);
    vol.ellipsoid(8.5, tierY + 2.5, 17.2, 1.2, 1.4, 1.2, p.eggBrown, 1);
    vol.ellipsoid(20.5, tierY + 2.5, 17.2, 1.2, 1.4, 1.2, p.eggWhite, 1);
  }

  // Cleated wooden chicken boarding ramp reaching ground at front
  vol.sculptTaperedSpine(
    [
      { x: 14.5, y: 0.8, z: 21.0, rx: 2.6, ry: 0.9, rz: 1.4, color: p.pineDark },
      { x: 14.5, y: 4.5, z: 16.5, rx: 2.6, ry: 0.9, rz: 1.4, color: p.pineMain },
    ],
    { bucket: 0, stepsPerSeg: 10 }
  );

  // Full-height pitched red-shingle gable roof (`sculptPitchedGableRoof`)
  vol.box(1, 18, 1, 28, 19, 18, p.pineDark, 0);
  vol.sculptPitchedGableRoof({
    x0: 3,
    x1: 26,
    yBase: 19,
    z0: 3,
    z1: 16,
    overhang: 2,
    pitchSlope: 0.58,
    ridgeAlongZ: false,
    shinglePrimary: p.roofShingle,
    shingleSecondary: shadeColorHex(p.roofShingle, 0.82, -0.1),
    trimColor: p.pineDark,
    gableFillColor: p.pineMain,
    roofBucket: 0,
    wallBucket: 0,
    trimBucket: 1,
  });
}

function sculptSaltLickRack(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Chamfered dressed stone plinth + mortised central post with 4 diagonal knee braces
  vol.box(cx - 7, 0, cz - 7, cx + 7, 2, cz + 7, p.stoneBase, 0);
  vol.box(cx - 5, 2, cz - 5, cx + 5, 4, cz + 5, shadeColorHex(p.stoneBase, 1.14, 0.05), 0);
  vol.box(cx - 2, 4, cz - 2, cx + 2, 22, cz + 2, p.postWood, 0);

  // Elevated catch tray with iron corner brackets + faceted crystalline pink rock-salt block on iron spindle
  vol.box(cx - 6, 9, cz - 6, cx + 6, 11, cz + 6, p.roofWood, 0);
  vol.clearBox(cx - 4, 10, cz - 4, cx + 4, 11, cz + 4);
  vol.symBox(5, 9, cz - 6, 6, 11, cz - 5, p.ironPin, 1);
  vol.symBox(5, 9, cz + 5, 6, 11, cz + 6, p.ironPin, 1);

  vol.ellipsoid(
    cx,
    14.5,
    cz,
    4.2,
    3.8,
    4.2,
    (ix, iy, iz) => (((ix + iy + iz) % 3 === 0) ? p.saltDeep : p.saltPink),
    0
  );
  vol.box(cx - 1, 10, cz - 1, cx + 1, 21, cz + 1, p.ironPin, 1);

  // True pitched shingle rain-shelter roof (`sculptPitchedGableRoof`)
  vol.box(Math.round(cx - 8), 20, Math.round(cz - 8), Math.round(cx + 8), 21, Math.round(cz + 8), p.roofWood, 0);
  vol.sculptPitchedGableRoof({
    x0: Math.round(cx - 6),
    x1: Math.round(cx + 6),
    yBase: 21,
    z0: Math.round(cz - 6),
    z1: Math.round(cz + 6),
    overhang: 2,
    pitchSlope: 0.72,
    ridgeAlongZ: true,
    shinglePrimary: p.roofWood,
    shingleSecondary: p.postWood,
    trimColor: p.ironPin,
    gableFillColor: p.postWood,
    roofBucket: 0,
    wallBucket: 0,
    trimBucket: 1,
  });
}

function sculptHayManger(vol, spec) {
  const p = spec.palette;

  // Sturdy A-frame end trestles with iron corner bolts & lower spilled-fodder catch trough
  for (const tx of [2, 25]) {
    vol.box(tx, 0, 2, tx + 2, 5, 15, p.timberDark, 0);
    vol.box(tx, 5, 2, tx + 2, 21, 4, p.timberMain, 0);
    vol.box(tx, 5, 13, tx + 2, 21, 15, p.timberMain, 0);
    vol.box(tx, 19, 2, tx + 2, 21, 15, p.timberDark, 0);
    vol.box(tx, 5, 1, tx + 2, 7, 2, p.ironBolt, 1);
    vol.box(tx, 5, 15, tx + 2, 7, 16, p.ironBolt, 1);
  }
  vol.box(2, 4, 2, 27, 7, 15, p.trayWood, 0);
  vol.clearBox(4, 6, 4, 25, 7, 13);

  // Layered golden-and-meadow-green cured hay core + rounded crown bale inside crib
  vol.box(5, 6, 5, 24, 18, 12, (_vx, vy) => (vy >= 16 || vy === 10 ? p.hayGreen : p.hayGold), 0);
  vol.box(6, 18, 6, 23, 20, 11, p.hayGold, 0);
  vol.box(8, 20, 7, 21, 21, 10, shadeColorHex(p.hayGold, 1.12, 0.15), 0);

  // Top rails & fine sloped wooden crib grille bars front and back
  vol.box(2, 19, 2, 27, 21, 4, p.timberDark, 0);
  vol.box(2, 19, 13, 27, 21, 15, p.timberDark, 0);
  for (let x = 6; x <= 23; x += 4) {
    vol.box(x, 6, 4, x, 13, 4, p.timberMain, 0);
    vol.box(x, 12, 3, x, 19, 3, p.timberMain, 0);
    vol.box(x, 6, 13, x, 13, 13, p.timberMain, 0);
    vol.box(x, 12, 14, x, 19, 14, p.timberMain, 0);
  }
}

function sculptDovecotePerch(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;
  const cz = vol.centerZ;

  // Crossed timber footing with diagonal struts + tall central post
  vol.box(cx - 7, 0, cz - 2, cx + 7, 2, cz + 2, p.poleWood, 0);
  vol.box(cx - 2, 0, cz - 7, cx + 2, 2, cz + 7, p.poleWood, 0);
  vol.box(cx - 3, 2, cz - 3, cx + 3, 4, cz + 3, shadeColorHex(p.poleWood, 0.85, 0), 0);
  vol.box(cx - 2, 4, cz - 2, cx + 2, 19, cz + 2, p.poleWood, 0);

  // Intersecting birch landing perches, hanging brass arrival bell & clay seed dish
  vol.box(cx - 9, 13, cz - 1, cx + 9, 14, cz + 1, p.perchBirch, 0);
  vol.box(cx - 1, 15, cz - 8, cx + 1, 16, cz + 8, p.perchBirch, 0);
  vol.ellipsoid(cx + 6.5, 11.2, cz, 1.4, 1.8, 1.4, p.bellGold, 1);
  vol.ellipsoid(cx - 5.5, 15.2, cz, 2.2, 1.2, 2.2, p.seedBowl, 0);

  // Twin-arched cream dovecote loft with landing sill & slate pitched gable roof
  vol.box(cx - 7, 18, cz - 6, cx + 7, 26, cz + 6, p.houseCream, 0);
  vol.box(cx - 8, 18, cz + 6, cx + 8, 19, cz + 8, p.perchBirch, 0);
  vol.clearBox(cx - 5, 19, cz + 4, cx - 2, 24, cz + 6);
  vol.clearBox(cx + 2, 19, cz + 4, cx + 5, 24, cz + 6);
  vol.box(cx - 5, 19, cz + 3, cx + 5, 24, cz + 3, shadeColorHex(p.poleWood, 0.55, 0), 0);

  vol.box(Math.round(cx - 9), 25, Math.round(cz - 8), Math.round(cx + 9), 26, Math.round(cz + 8), p.poleWood, 0);
  vol.sculptPitchedGableRoof({
    x0: Math.round(cx - 7),
    x1: Math.round(cx + 7),
    yBase: 26,
    z0: Math.round(cz - 6),
    z1: Math.round(cz + 6),
    overhang: 2,
    pitchSlope: 0.72,
    ridgeAlongZ: true,
    shinglePrimary: p.roofSlate,
    shingleSecondary: shadeColorHex(p.roofSlate, 0.80, -0.1),
    trimColor: p.poleWood,
    gableFillColor: p.houseCream,
    roofBucket: 1,
    wallBucket: 0,
    trimBucket: 0,
  });
}

function sculptCedarApiary(vol, spec) {
  const p = spec.palette;
  const cx = vol.centerX;

  // 4 damp-proof timber stand legs, cross-rails & sloped front bee alighting board
  vol.symBox(5, 0, 4, 7, 4, 6, p.legWood, 0);
  vol.symBox(5, 0, 16, 7, 4, 18, p.legWood, 0);
  vol.box(4, 4, 4, 19, 6, 21, p.legWood, 0);
  vol.box(5, 3, 20, 18, 4, 22, shadeColorHex(p.cedarWarm, 0.90, 0), 0);

  // 3 stacked cedar hive supers with horizontal divider bands, recessed hand-grips, dark hive slot & golden honey drip
  for (const [sy, sh] of [[6, 5], [12, 5], [18, 4]]) {
    vol.box(4, sy, 5, 19, sy + sh, 19, p.cedarWarm, 0);
    vol.box(3, sy + sh, 4, 20, sy + sh + 1, 20, p.cedarBand, 0);
    vol.clearBox(4, sy + 2, 10, 4, sy + 3, 14);
    vol.clearBox(19, sy + 2, 10, 19, sy + 3, 14);
  }
  vol.box(Math.round(cx - 3), 6, 19, Math.round(cx + 3), 7, 20, p.entryDark, 1);
  vol.sculptTaperedSpine(
    [
      { x: cx + 4.5, y: 18.0, z: 19.5, r: 1.5, color: p.honeyGold },
      { x: cx + 5.0, y: 13.8, z: 19.8, r: 1.0, color: p.honeyGold },
    ],
    { bucket: 1, stepsPerSeg: 10 }
  );

  // Overhanging weatherproof tin-clad pitched gable roof (`sculptPitchedGableRoof`)
  vol.box(2, 22, 3, 21, 23, 21, p.cedarBand, 0);
  vol.sculptPitchedGableRoof({
    x0: 4,
    x1: 19,
    yBase: 23,
    z0: 5,
    z1: 19,
    overhang: 2,
    pitchSlope: 0.60,
    ridgeAlongZ: true,
    shinglePrimary: p.roofTin,
    shingleSecondary: shadeColorHex(p.roofTin, 0.84, -0.05),
    trimColor: p.legWood,
    gableFillColor: p.cedarBand,
    roofBucket: 1,
    wallBucket: 0,
    trimBucket: 0,
  });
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
