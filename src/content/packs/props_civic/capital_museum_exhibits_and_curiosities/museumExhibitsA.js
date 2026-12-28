/**
 * @file src/content/packs/props_civic/capital_museum_exhibits_and_curiosities/museumExhibitsA.js
 * Pure-JS 0.025m micro-voxel sculptors for capital museum exhibits 1-3:
 *   1. mus_morningstar_fossil_wyvern_skeleton_mount [kingdom_morningstar, decor]
 *   2. mus_copperanvil_clockwork_orrery_cabinet     [commonwealth_copperanvil, lighting]
 *   3. mus_sunspire_gilded_sarcophagus_vitrine      [sunspire_sultanate, display_shelf]
 *
 * Every exhibit is grounded at minY === 0, 6-connected with rawPruned === 0 at
 * LOD0, LOD1 & downsampled LOD1 grid, even-aligned for 0.00% bounds drift,
 * drawCalls <= 12, glowing emissive_rune surviving LOD0 & LOD1, zero matte/fluids.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawEvenArcXY,
  drawEvenCatenaryRope,
  drawEvenColumn,
  drawEvenDiscXZ,
  drawEvenEllipsoid,
  drawEvenOctagonSlab,
  drawEvenRingTilted,
  drawEvenTube,
  drawGalleryPedestalLamp,
  drawVelvetStanchion,
  finishMuseumExhibit,
  lerp,
  makeMuseumGrid,
  makeMuseumPalettes,
  stampEven2,
} from './museumCraftHelpers.js';

// ============================================================================
// 1. mus_morningstar_fossil_wyvern_skeleton_mount (kingdom_morningstar)
//    Articulated fossilized ancient wyvern skull, curved ribcage & soaring
//    spread wing-bone mount on brass armatures over an engraved mahogany plinth
//    with crimson velvet stanchions and glowing gallery plaque lamps.
// ============================================================================
export function buildMorningstarFossilWyvernSkeletonMount(ctx = {}) {
  const id = 'mus_morningstar_fossil_wyvern_skeleton_mount';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'glass', 'iron', 'silk', 'stone', 'timber',
  ];
  const g = makeMuseumGrid(136, 116, 96, mats);
  const P = makeMuseumPalettes();

  // Mirror helper across centerline x = 67.5 (2-vox blocks: bx -> 134 - bx)
  const mX = (bx) => 134 - bx;
  const bothSides = (fn) => {
    fn(-1, (bx) => bx);
    fn(1, (bx) => mX(bx));
  };

  // --- Stepped Gallery Stone Apron & Engraved Mahogany Plinth (y=0..19) ---
  // Outer dark-marble floor apron (x=12..123, z=6..87, y=0..3)
  boxSafe(g, 14, 0, 12, 121, 1, 81, P.marbleDarkXZ, 'stone');
  boxSafe(g, 10, 0, 16, 125, 1, 77, P.marbleDarkXZ, 'stone');
  boxSafe(g, 12, 0, 14, 123, 1, 79, P.marbleDarkXZ, 'stone');
  // Front/rear brass floor apron curb trim
  boxSafe(g, 16, 0, 80, 119, 1, 81, P.brassDark, 'brass');
  boxSafe(g, 16, 0, 12, 119, 1, 13, P.brassDark, 'brass');
  // Grounded stone pads for outer stanchion posts (y=0..1, 6-connected to apron)
  for (const sx of [16, 48, 86, 118]) {
    boxSafe(g, sx - 2, 0, 82, sx + 3, 1, 87, P.slatePlinthXZ, 'stone');
    boxSafe(g, sx - 2, 0, 6, sx + 3, 1, 11, P.slatePlinthXZ, 'stone');
  }
  for (const sz of [34, 58]) {
    boxSafe(g, 8, 0, sz - 2, 13, 1, sz + 3, P.slatePlinthXZ, 'stone');
    boxSafe(g, 122, 0, sz - 2, 127, 1, sz + 3, P.slatePlinthXZ, 'stone');
  }

  // Stepped stone plinth base (x=18..117, z=20..73, y=2..5)
  boxSafe(g, 18, 2, 20, 117, 5, 73, P.marbleDarkXY, 'stone');
  boxSafe(g, 16, 2, 22, 119, 3, 71, P.slatePlinthXY, 'stone');
  boxSafe(g, 20, 4, 18, 115, 5, 75, P.brassDark, 'brass');

  // Rich engraved mahogany plinth body (x=22..113, z=24..69, y=6..15)
  boxSafe(g, 22, 6, 24, 113, 15, 69, P.mahogXY, 'timber');
  boxSafe(g, 22, 6, 24, 23, 15, 69, P.mahogZY, 'timber');
  boxSafe(g, 112, 6, 24, 113, 15, 69, P.mahogZY, 'timber');
  // Recessed dark mahogany carved panels framed with brass moldings (front & rear)
  for (const pz of [24, 68]) {
    for (const [x0, x1] of [[28, 47], [52, 83], [88, 107]]) {
      boxSafe(g, x0, 8, pz, x1, 13, pz + 1, P.mahogDeep, 'timber');
      boxSafe(g, x0 + 2, 10, pz, x1 - 2, 11, pz + 1, P.mahogHi, 'timber');
    }
    // Corner carved pilasters with endgrain return & brass rosette
    for (const px of [22, 48, 84, 110]) {
      boxSafe(g, px, 6, pz, px + 3, 15, pz + 1, P.endgrainMahog, 'endgrain');
      stampEven2(g, px + 1, 10, pz, P.brass, 'brass');
    }
  }
  // Side carved mahogany panels
  for (const px of [22, 112]) {
    boxSafe(g, px, 8, 30, px + 1, 13, 63, P.mahogDeep, 'timber');
    boxSafe(g, px, 10, 34, px + 1, 11, 59, P.brassDark, 'brass');
  }
  // Engraved brass museum nameplate plaques (front +Z and rear -Z)
  for (const pz of [22, 70]) {
    boxSafe(g, 56, 8, pz, 79, 13, pz + 1, P.brassDark, 'brass');
    boxSafe(g, 58, 10, pz, 77, 11, pz + 1, P.brassBright, 'brass');
    // Dark etched lettering dashes
    for (let tx = 60; tx <= 74; tx += 4) {
      boxSafe(g, tx, 10, pz + (pz === 70 ? 1 : 0), tx + 1, 11, pz + (pz === 70 ? 1 : 0), P.mahogDeep, 'timber');
    }
  }

  // Projecting mahogany plinth cornice cap & recessed cream-marble fossil bed (y=16..19)
  boxSafe(g, 18, 16, 20, 117, 17, 73, P.mahogXZ, 'timber');
  boxSafe(g, 20, 18, 22, 115, 19, 71, P.mahogHi, 'timber');
  boxSafe(g, 24, 18, 26, 111, 19, 67, P.marbleCreamXZ, 'stone');
  // Subtle inlaid brass mitered border around the marble bed
  boxSafe(g, 22, 18, 24, 113, 19, 25, P.brass, 'brass');
  boxSafe(g, 22, 18, 68, 113, 19, 69, P.brass, 'brass');
  boxSafe(g, 22, 18, 24, 23, 19, 69, P.brass, 'brass');
  boxSafe(g, 112, 18, 24, 113, 19, 69, P.brass, 'brass');

  // --- Velvet Stanchion Barrier Posts & Catenary Crimson Ropes ---
  const fPosts = [[16, 84], [48, 84], [86, 84], [118, 84]];
  const rPosts = [[16, 8], [48, 8], [86, 8], [118, 8]];
  const sPostsL = [[10, 34], [10, 58]];
  const sPostsR = [[124, 34], [124, 58]];
  let ropeY = 0;
  for (const [px, pz] of [...fPosts, ...rPosts, ...sPostsL, ...sPostsR]) {
    ropeY = drawVelvetStanchion(g, px, 2, pz, 26, P);
  }
  drawEvenCatenaryRope(g, [16, ropeY, 84], [48, ropeY, 84], 6, P.velvetCrimson, P.velvetCrimsonHi, 'silk');
  drawEvenCatenaryRope(g, [86, ropeY, 84], [118, ropeY, 84], 6, P.velvetCrimson, P.velvetCrimsonHi, 'silk');
  drawEvenCatenaryRope(g, [16, ropeY, 8], [48, ropeY, 8], 6, P.velvetCrimson, P.velvetCrimsonHi, 'silk');
  drawEvenCatenaryRope(g, [86, ropeY, 8], [118, ropeY, 8], 6, P.velvetCrimson, P.velvetCrimsonHi, 'silk');
  drawEvenCatenaryRope(g, [10, ropeY, 34], [10, ropeY, 58], 5, P.velvetCrimson, P.velvetCrimsonHi, 'silk');
  drawEvenCatenaryRope(g, [124, ropeY, 34], [124, ropeY, 58], 5, P.velvetCrimson, P.velvetCrimsonHi, 'silk');
  // Return ropes closing corners nicely
  drawEvenCatenaryRope(g, [16, ropeY, 84], [10, ropeY, 58], 5, P.velvetCrimson, P.velvetCrimsonDeep, 'silk');
  drawEvenCatenaryRope(g, [118, ropeY, 84], [124, ropeY, 58], 5, P.velvetCrimson, P.velvetCrimsonDeep, 'silk');
  drawEvenCatenaryRope(g, [16, ropeY, 8], [10, ropeY, 34], 5, P.velvetCrimson, P.velvetCrimsonDeep, 'silk');
  drawEvenCatenaryRope(g, [118, ropeY, 8], [124, ropeY, 34], 5, P.velvetCrimson, P.velvetCrimsonDeep, 'silk');

  // --- Twin Glowing Gallery Plaque Lamps + Plinth Uplight Beacons (emissive_rune) ---
  // Front-left & front-right corner lamps on plinth deck flanking the plaque
  drawGalleryPedestalLamp(g, 24, 20, 64, 14, P.amberGlow, P, { wide: true, glassCol: P.amberGlass });
  drawGalleryPedestalLamp(g, 110, 20, 64, 14, P.amberGlow, P, { wide: true, glassCol: P.amberGlass });
  // Recessed brass-bezel floor uplights illuminating ribcage & wings from below
  for (const [ux, uz] of [[52, 62], [82, 62], [52, 34], [82, 34]]) {
    boxSafe(g, ux - 2, 20, uz - 2, ux + 3, 21, uz + 3, P.brassDark, 'brass');
    boxSafe(g, ux, 20, uz, ux + 1, 21, uz + 1, P.amberGlow, 'emissive_rune');
  }
  // Tiny exhibit lectern plaque card between front stanchions on plinth edge
  boxSafe(g, 64, 20, 62, 71, 23, 65, P.brassDark, 'brass');
  boxSafe(g, 66, 22, 64, 69, 23, 65, P.amberGlow, 'emissive_rune');
  boxSafe(g, 64, 24, 62, 71, 25, 63, P.parchment, 'fabric');

  // --- Primary Brass & Iron Structural Mount Armatures ---
  // Heavy iron mounting base flanges bolted to marble bed
  boxSafe(g, 64, 20, 32, 71, 21, 39, P.darkIron, 'iron');
  boxSafe(g, 64, 20, 52, 71, 21, 59, P.darkIron, 'iron');
  // Main vertical brass stanchion poles into pelvis (z=34) & sternum keel (z=54)
  boxSafe(g, 66, 22, 34, 69, 45, 37, P.brass, 'brass');
  boxSafe(g, 66, 22, 54, 69, 55, 57, P.brass, 'brass');
  // Decorative turned brass collars along armature poles
  for (const cy of [28, 38]) {
    boxSafe(g, 64, cy, 32, 71, cy + 1, 39, P.brassDark, 'brass');
  }
  for (const cy of [28, 42]) {
    boxSafe(g, 64, cy, 52, 71, cy + 1, 59, P.brassDark, 'brass');
  }
  // Diagonal brass support braces stabilizing wing elbows
  bothSides((_s, mx) => {
    drawEvenTube(g, [
      [mx(66), 34, 54],
      [mx(56), 48, 52],
      [mx(48), 62, 48],
      [mx(42), 72, 46],
    ], P.brassDark, 'brass');
  });

  // --- Fossilized Wyvern Hind Legs & Digitigrade Taloned Claws ---
  bothSides((_s, mx) => {
    // Raised fossil rock-and-brass claw display block (y=20..21)
    boxSafe(g, mx(52) - (mx(52) > 68 ? 2 : 2), 20, 34, mx(52) + (mx(52) > 68 ? 3 : 3), 21, 47, P.darkIron, 'iron');
    // Femur (hip -> forward knee)
    drawEvenTube(g, [
      [mx(60), 46, 36],
      [mx(56), 42, 40],
      [mx(54), 38, 44],
    ], P.fossilIvory, 'ashlar', 2);
    // Knee joint condyle knob
    stampEven2(g, mx(54), 38, 44, P.fossilCreamHi, 'ashlar');
    // Tibia (knee -> rear hock)
    drawEvenTube(g, [
      [mx(54), 38, 44],
      [mx(54), 32, 38],
      [mx(54), 28, 34],
    ], P.fossilOchre, 'ashlar');
    // Hock brass socket joint
    stampEven2(g, mx(54), 28, 32, P.brass, 'brass');
    // Metatarsus (hock -> ankle pad)
    drawEvenTube(g, [
      [mx(54), 28, 34],
      [mx(54), 22, 38],
    ], P.fossilIvory, 'ashlar');
    // Three splayed forward clawed toes + rear dewclaw planted on plinth
    drawEvenTube(g, [[mx(54), 22, 38], [mx(54), 22, 46], [mx(54), 20, 48]], P.fossilCreamHi, 'ashlar');
    drawEvenTube(g, [[mx(54), 22, 38], [mx(48), 22, 44], [mx(48), 20, 46]], P.fossilIvory, 'ashlar');
    drawEvenTube(g, [[mx(54), 22, 38], [mx(60), 22, 44], [mx(60), 20, 46]], P.fossilIvory, 'ashlar');
    drawEvenTube(g, [[mx(54), 22, 38], [mx(54), 22, 32], [mx(54), 20, 30]], P.fossilOchre, 'ashlar');
  });

  // --- Pelvis, Sweeping S-Curve Tail & Tail-Spade Fin ---
  // Flared iliac hip crest
  boxSafe(g, 58, 44, 32, 77, 49, 39, P.fossilIvory, 'ashlar');
  boxSafe(g, 60, 46, 30, 75, 51, 35, P.fossilCreamHi, 'ashlar');
  boxSafe(g, 64, 42, 34, 71, 45, 37, P.fossilShadow, 'ashlar');

  // Sweeping S-curve tail arcing back (-Z) and curling gracefully to the left/side
  const tailPts = [
    [66, 46, 34],
    [66, 42, 28],
    [64, 38, 22],
    [60, 34, 18],
    [54, 30, 16],
    [46, 26, 16],
    [38, 24, 18],
    [32, 22, 22],
    [28, 22, 28],
    [26, 24, 34],
  ];
  drawEvenTube(g, tailPts, P.fossilIvory, 'ashlar');
  // Grounded brass tail support crutch anchoring graceful sweeping tail to plinth
  drawEvenColumn(g, 46, 20, 26, 16, P.brassDark, 'brass');
  boxSafe(g, 44, 20, 14, 49, 21, 19, P.darkIron, 'iron');
  drawEvenColumn(g, 28, 20, 22, 28, P.brassDark, 'brass');
  // Segmented dorsal caudal spikes along tail ridge
  for (let i = 1; i < tailPts.length - 1; i += 2) {
    const [tx, ty, tz] = tailPts[i];
    stampEven2(g, tx, ty + 2, tz, P.fossilCreamHi, 'ashlar');
  }
  // Dramatic bone spade/barb tail-tip finial
  boxSafe(g, 24, 24, 34, 29, 27, 39, P.fossilCreamHi, 'ashlar');
  stampEven2(g, 26, 26, 40, P.fossilIvory, 'ashlar');
  stampEven2(g, 22, 24, 36, P.fossilOchre, 'ashlar');
  stampEven2(g, 30, 24, 36, P.fossilOchre, 'ashlar');

  // --- Ascending Vertebral Spine, Dorsal Spines & Curved Ribcage ---
  const spinePts = [
    [66, 46, 36],
    [66, 50, 40],
    [66, 54, 44],
    [66, 58, 48],
    [66, 62, 52],
    [66, 64, 56],
    [66, 68, 60],
    [66, 74, 62],
    [66, 80, 64],
    [66, 84, 68],
  ];
  drawEvenTube(g, spinePts, P.fossilIvory, 'ashlar', 1.6);
  // Rhythmic dorsal neural spines along spine & neck
  for (const [sx, sy, sz] of spinePts.slice(0, 8)) {
    drawEvenColumn(g, sx, sy + 2, sy + 7, sz - 2, P.fossilCreamHi, 'ashlar');
    drawEvenColumn(g, sx + 2, sy + 2, sy + 7, sz - 2, P.fossilCreamHi, 'ashlar');
  }

  // Sculpted ventral sternum keel linking rib pairs
  drawEvenTube(g, [
    [66, 42, 46],
    [66, 46, 52],
    [66, 50, 58],
    [66, 54, 62],
  ], P.fossilOchre, 'ashlar');

  // 5 dramatic arched rib pairs with crisp negative-space gaps between every pair
  const ribSpecs = [
    { z: 40, yTop: 52, w: 12, yBot: 40, zBot: 42 },
    { z: 44, yTop: 56, w: 15, yBot: 42, zBot: 46 },
    { z: 48, yTop: 60, w: 16, yBot: 44, zBot: 50 },
    { z: 52, yTop: 62, w: 15, yBot: 46, zBot: 54 },
    { z: 56, yTop: 64, w: 12, yBot: 48, zBot: 58 },
  ];
  for (const r of ribSpecs) {
    bothSides((sign, mx) => {
      const xStart = sign < 0 ? 64 : 70;
      const xMid = sign < 0 ? 66 - r.w : 68 + r.w;
      const xEnd = sign < 0 ? 64 : 70;
      drawEvenTube(g, [
        [xStart, r.yTop, r.z],
        [xStart + sign * Math.round(r.w * 0.65), r.yTop - 2, r.z],
        [xMid, r.yTop - 6, r.z + 1],
        [xMid, r.yBot + 2, r.zBot],
        [xStart + sign * Math.round(r.w * 0.55), r.yBot, r.zBot + 1],
        [xEnd, r.yBot + 2, r.zBot + 2],
      ], r.w >= 15 ? P.fossilIvory : P.fossilOchre, 'ashlar');
    });
  }

  // --- Soaring Articulated Spread Wing-Bone Mount (Full 3.20m Wingspan!) ---
  bothSides((sign, mx) => {
    const shX = sign < 0 ? 60 : 74;
    const elbX = sign < 0 ? 44 : 90;
    const wristX = sign < 0 ? 28 : 106;
    // Heavy scapula blade flanking ribcage
    boxSafe(g, shX - 2, 58, 54, shX + 3, 67, 59, P.fossilOchre, 'ashlar');
    // Humerus (shoulder -> elevated angled elbow)
    drawEvenTube(g, [
      [shX, 64, 56],
      [shX + sign * 8, 68, 52],
      [elbX, 74, 48],
    ], P.fossilIvory, 'ashlar', 1.8);
    // Elbow ball-joint boss & brass clamp collar
    stampEven2(g, elbX, 74, 48, P.brassBright, 'brass');
    // Radius/Ulna sweeping dramatically upward & outward to elevated wing wrist
    drawEvenTube(g, [
      [elbX, 74, 48],
      [elbX + sign * 8, 84, 50],
      [wristX, 96, 52],
    ], P.fossilCreamHi, 'ashlar', 1.4);
    // Wrist carpal boss + fierce forward thumb-claw spur!
    boxSafe(g, wristX - 2, 94, 50, wristX + 3, 99, 55, P.fossilIvory, 'ashlar');
    drawEvenTube(g, [
      [wristX, 98, 54],
      [wristX + sign * 2, 104, 58],
      [wristX + sign * 2, 106, 62],
    ], P.fossilCreamHi, 'ashlar');

    // 4 radiating curved vaulted wing-finger phalanges arcing out to x=4..131!
    // Wing finger 1: outermost sweeping majestic leading-edge spar (swept slightly back for 3D drama)
    drawEvenTube(g, [
      [wristX, 96, 52],
      [wristX + sign * 10, 98, 48],
      [wristX + sign * 18, 92, 42],
      [wristX + sign * 22, 82, 36],
      [wristX + sign * 24, 68, 30],
      [wristX + sign * 24, 60, 26],
    ], P.fossilIvory, 'ashlar');
    // Subtle claw tip spur & metacarpal joint bosses
    stampEven2(g, wristX + sign * 10, 98, 48, P.brass, 'brass');
    stampEven2(g, wristX + sign * 24, 60, 26, P.fossilCreamHi, 'ashlar');
    // Wing finger 2: high mid-wing sail spar
    drawEvenTube(g, [
      [wristX, 94, 50],
      [wristX + sign * 8, 90, 44],
      [wristX + sign * 14, 78, 36],
      [wristX + sign * 18, 60, 30],
    ], P.fossilCreamHi, 'ashlar');
    // Wing finger 3: inner long vaulted arch rib
    drawEvenTube(g, [
      [wristX, 92, 48],
      [wristX + sign * 4, 80, 42],
      [wristX + sign * 6, 64, 34],
      [wristX + sign * 8, 48, 28],
    ], P.fossilOchre, 'ashlar');
    // Wing finger 4: trailing rib reaching inward toward ribcage/flank
    drawEvenTube(g, [
      [wristX, 90, 48],
      [elbX + sign * 4, 74, 42],
      [elbX + sign * 2, 56, 36],
      [elbX, 46, 32],
    ], P.fossilOchre, 'ashlar');
    // Delicate cross-strut brass wire armature holding wing-finger fan crisp
    drawEvenTube(g, [
      [wristX + sign * 12, 84, 40],
      [wristX + sign * 6, 76, 38],
      [elbX + sign * 4, 74, 42],
    ], P.brassDark, 'brass');
  });

  // --- Majestic Horned Fossilized Wyvern Skull & Open Roaring Jaw ---
  // Braincase cranium (sleek tapered sculpting, x=62..73, y=80..91, z=64..73)
  boxSafe(g, 62, 80, 64, 73, 89, 73, P.fossilIvory, 'ashlar');
  boxSafe(g, 64, 90, 66, 71, 91, 73, P.fossilCreamHi, 'ashlar');
  // Recessed dark orbital eye-sockets flanking fierce brow ridges
  bothSides((sign) => {
    const ox = sign < 0 ? 60 : 74;
    // Sweeping angled brow crest above socket
    boxSafe(g, ox, 88, 66, ox + 1, 91, 75, P.fossilCreamHi, 'ashlar');
    // Dark recessed eye-socket cavity backing
    boxSafe(g, ox + (sign < 0 ? 2 : -2), 84, 68, ox + (sign < 0 ? 3 : -1), 87, 71, P.ironVoid, 'iron');
    // Jugal cheek bone spike sweeping back
    drawEvenTube(g, [
      [ox, 82, 70],
      [ox + sign * 4, 80, 64],
      [ox + sign * 6, 78, 58],
    ], P.fossilOchre, 'ashlar');
    // Sweeping curved crown dragon horns rising heroically backward & upward
    drawEvenTube(g, [
      [ox, 90, 66],
      [ox + sign * 4, 96, 60],
      [ox + sign * 6, 102, 54],
      [ox + sign * 8, 106, 48],
    ], P.fossilCreamHi, 'ashlar');
  });
  // Sleeker tapered upper snout & flared nasal ridge pointing proudly forward (+Z)
  boxSafe(g, 64, 82, 74, 71, 87, 79, P.fossilIvory, 'ashlar');
  boxSafe(g, 66, 82, 80, 69, 86, 83, P.fossilIvory, 'ashlar');
  boxSafe(g, 66, 86, 74, 69, 89, 81, P.fossilCreamHi, 'ashlar');
  // Curved forward nasal horn crest
  stampEven2(g, 66, 88, 80, P.fossilCreamHi, 'ashlar');
  stampEven2(g, 68, 88, 80, P.fossilCreamHi, 'ashlar');
  // Nostril fenestra hollows
  boxSafe(g, 66, 84, 80, 67, 85, 81, P.fossilShadow, 'ashlar');
  boxSafe(g, 68, 84, 80, 69, 85, 81, P.fossilShadow, 'ashlar');
  // Serrated upper ivory fangs hanging crisp along maxilla
  for (const fx of [64, 70]) {
    for (const fz of [74, 78]) {
      boxSafe(g, fx, 80, fz, fx + 1, 81, fz + 1, P.fossilCreamHi, 'ashlar');
    }
  }
  boxSafe(g, 66, 80, 82, 69, 81, 83, P.fossilCreamHi, 'ashlar');
  // Open roaring articulated lower mandible curving down & forward
  drawEvenTube(g, [
    [64, 78, 66],
    [64, 74, 72],
    [66, 72, 78],
  ], P.fossilOchre, 'ashlar');
  drawEvenTube(g, [
    [70, 78, 66],
    [70, 74, 72],
    [68, 72, 78],
  ], P.fossilOchre, 'ashlar');
  // Chin symphysis joining lower jaw tips
  boxSafe(g, 66, 72, 78, 69, 73, 81, P.fossilIvory, 'ashlar');
  // Lower fangs pointing upward inside roaring jaw
  boxSafe(g, 66, 74, 78, 67, 75, 79, P.fossilCreamHi, 'ashlar');
  boxSafe(g, 68, 74, 78, 69, 75, 79, P.fossilCreamHi, 'ashlar');
  // Neck support brass yoke + rear tie-bar collar linking twin stanchion poles
  drawEvenTube(g, [
    [66, 56, 56],
    [66, 64, 62],
    [66, 72, 66],
    [66, 78, 66],
  ], P.brassDark, 'brass');
  boxSafe(g, 66, 30, 36, 69, 31, 55, P.brassDark, 'brass');

  // Ensure exact even/odd outer bounding margins via subtle wingtip spur verification
  // (Current wingspan: wristX=28 -> 28-24 = 4..5, mirrored = 130..131! Exact 128 vox!)

  return finishMuseumExhibit(id, g, ctx, {
    polityId: 'kingdom_morningstar',
    slotType: 'decor',
    hasEmissive: true,
    exhibitTheme: 'paleontology_wyvern_skeleton',
  });
}

// ============================================================================
// 2. mus_copperanvil_clockwork_orrery_cabinet (commonwealth_copperanvil)
//    Intricate nested brass-and-iron geared planetary orrery atop a faceted
//    basalt-and-bronze pedestal with spoked meridian arms, glazed sapphire/ruby
//    planet orbs, and glowing amber sun-core.
// ============================================================================
export function buildCopperanvilClockworkOrreryCabinet(ctx = {}) {
  const id = 'mus_copperanvil_clockwork_orrery_cabinet';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'forged_metal', 'glass',
    'glaze', 'iron', 'stone', 'tile', 'timber',
  ];
  const g = makeMuseumGrid(96, 116, 96, mats);
  const P = makeMuseumPalettes();
  const cx = 46; // centered symmetric 4x4 core: 46..49
  const cz = 46;

  // --- Faceted Octagonal Basalt-and-Bronze Pedestal Cabinet (y=0..47) ---
  // Broad stepped basalt plinth skirt (y=0..5, x=10..85, z=10..85)
  drawEvenOctagonSlab(g, cx, 0, 1, cz, 36, 36, P.basaltDeep, 'stone');
  drawEvenOctagonSlab(g, cx, 2, 3, cz, 34, 34, P.basaltXZ, 'stone');
  drawEvenOctagonSlab(g, cx, 4, 5, cz, 30, 30, P.bronzeDark, 'forged_metal');

  // Octagonal faceted basalt core drum (y=6..41)
  drawEvenOctagonSlab(g, cx, 6, 41, cz, 26, 26, P.basaltXY, 'ashlar');
  // Recessed verdigris copper-oxide decorative corner bands & lower/upper bronze collars
  // (Leaving ry=18,30 clear of cardinal clockwork inspection glass windows!)
  for (const ry of [6, 40]) {
    drawEvenOctagonSlab(g, cx, ry, ry + 1, cz, 28, 28, ry === 40 ? P.bronzeBright : P.bronze, 'brass');
  }
  drawEvenOctagonSlab(g, cx, 8, 9, cz, 27, 27, P.verdigrisTile, 'tile');
  drawEvenOctagonSlab(g, cx, 38, 39, cz, 27, 27, P.verdigrisTile, 'tile');

  // 8 vertical bronze corner pilasters framing the faceted cabinet
  for (const [ox, oz] of [
    [-26, -10], [-26, 10], [26, -10], [26, 10],
    [-10, -26], [10, -26], [-10, 26], [10, 26],
  ]) {
    boxSafe(g, cx + ox, 6, cz + oz, cx + ox + 1, 41, cz + oz + 1, P.bronze, 'brass');
    boxSafe(g, cx + ox, 20, cz + oz, cx + ox + 1, 25, cz + oz + 1, P.bronzeBright, 'brass');
  }

  // 4 cardinal recessed glass inspection windows showcasing visible clockwork gears!
  const cardinals = [
    { axis: 'z', s: 1 }, { axis: 'z', s: -1 },
    { axis: 'x', s: 1 }, { axis: 'x', s: -1 },
  ];
  for (const { axis, s } of cardinals) {
    const face = (axis === 'z' ? cz : cx) + (s > 0 ? 26 : -26);
    if (axis === 'z') {
      // Walnut cabinet frame surround
      boxSafe(g, cx - 8, 12, face, cx + 11, 35, face + 1, P.walnutDeep, 'timber');
      // Recessed iron gear backing cavity (keep outer face recessed 2 vox!)
      clearBoxSafe(g, cx - 6, 14, face, cx + 9, 33, face + 1);
      const backZ = face - s * 2;
      boxSafe(g, cx - 6, 14, backZ, cx + 9, 33, backZ + 1, P.ironVoid, 'iron');
      // Interlocking visible brass & gunmetal clockwork gears inside cabinet!
      drawEvenDiscXZ(g, cx - 2, 18, 25, backZ, 3, 1, P.brass, 'brass');
      boxSafe(g, cx - 4, 20, backZ + s * 2, cx + 1, 27, backZ + s * 2 + 1, P.brass, 'brass');
      stampEven2(g, cx - 2, 22, backZ + s * 2, P.gunmetal, 'forged_metal');
      boxSafe(g, cx + 2, 14, backZ + s * 2, cx + 7, 21, backZ + s * 2 + 1, P.bronzeBright, 'brass');
      stampEven2(g, cx + 4, 16, backZ + s * 2, P.darkIron, 'iron');
      // Amber dwarven rune dial strip across top of cabinet window
      boxSafe(g, cx - 4, 30, face, cx + 7, 33, face + 1, P.sunCoreGlow, 'emissive_rune');
      // Thin glass pane edge strips so gears shine vividly through
      boxSafe(g, cx - 6, 14, face, cx - 5, 29, face + 1, P.amberGlass, 'glass');
      boxSafe(g, cx + 8, 14, face, cx + 9, 29, face + 1, P.amberGlass, 'glass');
    } else {
      boxSafe(g, face, 12, cz - 8, face + 1, 35, cz + 11, P.walnutDeep, 'timber');
      clearBoxSafe(g, face, 14, cz - 6, face + 1, 33, cz + 9);
      const backX = face - s * 2;
      boxSafe(g, backX, 14, cz - 6, backX + 1, 33, cz + 9, P.ironVoid, 'iron');
      boxSafe(g, backX + s * 2, 20, cz - 4, backX + s * 2 + 1, 27, cz + 1, P.brass, 'brass');
      stampEven2(g, backX + s * 2, 22, cz - 2, P.gunmetal, 'forged_metal');
      boxSafe(g, backX + s * 2, 14, cz + 2, backX + s * 2 + 1, 21, cz + 7, P.bronzeBright, 'brass');
      stampEven2(g, backX + s * 2, 16, cz + 4, P.darkIron, 'iron');
      boxSafe(g, face, 30, cz - 4, face + 1, 33, cz + 7, P.sunCoreGlow, 'emissive_rune');
      boxSafe(g, face, 14, cz - 6, face + 1, 29, cz - 5, P.amberGlass, 'glass');
      boxSafe(g, face, 14, cz + 8, face + 1, 29, cz + 9, P.amberGlass, 'glass');
    }
  }
  // Ornate brass manual winding crank key projecting on right side (+X)
  drawEvenTube(g, [[cx + 26, 22, cz + 10], [cx + 32, 22, cz + 10], [cx + 32, 30, cz + 10], [cx + 36, 30, cz + 10]], P.brassBright, 'brass');

  // Projecting stepped bronze cornice deck (y=42..47) with cardinal compass arrows
  drawEvenOctagonSlab(g, cx, 42, 43, cz, 28, 28, P.basaltLight, 'stone');
  drawEvenOctagonSlab(g, cx, 44, 47, cz, 30, 30, P.bronzeDark, 'forged_metal');
  drawEvenOctagonSlab(g, cx, 46, 47, cz, 28, 28, P.bronze, 'brass');
  // Four corner pedestal rune indicator beacons seated solidly ON cornice deck (rawPruned=0!)
  for (const [bx, bz] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) {
    boxSafe(g, cx + bx - 2, 48, cz + bz - 2, cx + bx + 3, 49, cz + bz + 3, P.bronzeDark, 'forged_metal');
    boxSafe(g, cx + bx, 50, cz + bz, cx + bx + 1, 53, cz + bz + 1, P.sunCoreGlow, 'emissive_rune');
    boxSafe(g, cx + bx, 54, cz + bz, cx + bx + 1, 55, cz + bz + 1, P.brassBright, 'brass');
  }

  // --- Exposed Interlocking Planetary Cogwheel Gear Train Deck (y=48..57) ---
  // Main horizontal forged-iron bull gear (radius 18) with rhythmic outer tooth blocks
  drawEvenDiscXZ(g, cx, 48, 51, cz, 18, 18, P.gunmetal, 'forged_metal');
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    stampEven2(g, cx + Math.cos(a) * 20, 48, cz + Math.sin(a) * 20, P.gunmetalHi, 'forged_metal');
    stampEven2(g, cx + Math.cos(a) * 20, 50, cz + Math.sin(a) * 20, P.brass, 'brass');
  }
  // Stacked brass secondary stepped gear ring
  drawEvenDiscXZ(g, cx, 52, 55, cz, 12, 12, P.brass, 'brass');
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    stampEven2(g, cx + Math.cos(a) * 14, 52, cz + Math.sin(a) * 14, P.brassBright, 'brass');
  }
  // Three meshed satellite pinion gears around deck
  for (const [px, pz, col, mat] of [
    [-20, 0, P.brass, 'brass'],
    [16, 14, P.copperTile, 'tile'],
    [16, -14, P.gunmetalHi, 'forged_metal'],
  ]) {
    drawEvenDiscXZ(g, cx + px, 48, 53, cz + pz, 6, 6, col, mat);
    drawEvenColumn(g, cx + px, 54, 59, cz + pz, P.brassBright, 'brass');
  }

  // --- Central Fluted Drive Spindle Column (y=56..81) ---
  boxSafe(g, cx - 2, 56, cz - 2, cx + 3, 73, cz + 3, P.bronze, 'brass');
  for (const ry of [60, 66, 72]) {
    boxSafe(g, cx - 4, ry, cz - 4, cx + 5, ry + 1, cz + 5, P.brassBright, 'brass');
  }

  // --- Nested Armillary Meridian Cage & Quadrant Cradles (y=48..111) ---
  const sunY = 80;
  // 4 sweeping bronze S-scroll support quadrants anchoring meridian rings to deck
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const pts = [];
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const a = lerp(-Math.PI * 0.42, 0.0, t);
      const r = 30;
      pts.push([
        cx + dx * Math.cos(a) * r,
        sunY + Math.sin(a) * r,
        cz + dz * Math.cos(a) * r,
      ]);
    }
    // Anchor bottom directly down to cornice deck y=46
    drawEvenTube(g, [
      [cx + dx * 20, 46, cz + dz * 20],
      [cx + dx * 22, 52, cz + dz * 22],
      ...pts,
    ], P.bronze, 'brass');
  }
  // Primary vertical meridian rings (XY and ZY planes, radius 30 -> y=50..110!)
  drawEvenRingTilted(g, cx, sunY, cz, 30, Math.PI * 0.5, 0, P.brass, 'brass', 56);
  drawEvenRingTilted(g, cx, sunY, cz, 30, Math.PI * 0.5, Math.PI * 0.5, P.bronzeBright, 'brass', 56);
  // Sweeping tilted outer brass ecliptic band (radius 30, tilted 24 deg!)
  drawEvenRingTilted(g, cx, sunY, cz, 28, 0.42, -0.22, P.brassBright, 'brass', 56);
  // Inner counter-tilted glass-and-iron astrolabe ring (radius 22)
  drawEvenRingTilted(g, cx, sunY, cz, 22, -0.45, 0.35, P.darkIron, 'iron', 48);
  // Crown brass celestial needle spire finial (y=108..111)
  boxSafe(g, cx, 106, cz, cx + 1, 109, cz + 1, P.brassBright, 'brass');
  stampEven2(g, cx, 110, cz, P.sunCoreGlow, 'emissive_rune');

  // --- Radiant Glowing Amber Sun-Core (emissive_rune, centered y=80) ---
  drawEvenColumn(g, cx, 72, 82, cz, P.brassBright, 'brass');
  drawEvenEllipsoid(g, cx, sunY, cz, 6, 6, 6, P.sunCoreGlow, 'emissive_rune');
  // Delicate brass equatorial corona ring hugging the sun-core
  drawEvenRingTilted(g, cx, sunY, cz, 8, 0.15, 0.15, P.brassBright, 'brass', 32);

  // --- 5 Distinct Glazed Planet Orbs on Spoked Brass Cantilever Arms ---
  // Each arm connects solidly into the central drive spindle (6-connected!)
  const planets = [
    // Mercury: copper-orange glaze orb (low front-left)
    { armY: 66, angle: 2.35, dist: 14, orbY: 70, r: 2, col: P.copperGlaze },
    // Venus: ivory-cream glaze orb (low rear-right)
    { armY: 62, angle: -0.75, dist: 16, orbY: 68, r: 3, col: P.ivoryGlaze },
    // Earth: deep sapphire blue glaze orb + emerald continent flecks + moonlet (front-right!)
    { armY: 68, angle: 0.65, dist: 21, orbY: 78, r: 4, col: (x, y, z) => ((((x + y * 2) ^ z) & 3) === 0 ? P.continentGreen : P.sapphireGlaze) },
    // Mars: ruby-crimson glaze orb (rear-left high)
    { armY: 70, angle: -2.2, dist: 22, orbY: 86, r: 4, col: (x, y) => (y >= 88 ? P.ivoryGlaze : P.rubyGlaze) },
    // Ringed Gas Giant: ochre-gold & teal glaze + tilted brass ring (front-left high!)
    { armY: 64, angle: 1.85, dist: 24, orbY: 90, r: 4, col: (x, y) => ((Math.floor(y / 2) & 1) === 0 ? P.ochreGlaze : P.tealGlaze), ringed: true },
  ];
  for (const pl of planets) {
    const px = cx + Math.cos(pl.angle) * pl.dist;
    const pz = cz + Math.sin(pl.angle) * pl.dist;
    drawEvenTube(g, [
      [cx, pl.armY, cz],
      [px, pl.armY, pz],
      [px, pl.orbY, pz],
    ], P.brass, 'brass');
    drawEvenEllipsoid(g, px, pl.orbY, pz, pl.r, pl.r, pl.r, pl.col, 'glaze');
    if (pl.ringed) {
      drawEvenRingTilted(g, px, pl.orbY, pz, 8, 0.38, 0.2, P.brassBright, 'brass', 28);
    }
    if (pl.dist === 20) {
      // Tiny silver-ivory moonlet on short brass pin attached to Earth
      drawEvenTube(g, [[px, pl.orbY, pz], [px + 6, pl.orbY + 4, pz + 4]], P.brassBright, 'brass');
      stampEven2(g, px + 6, pl.orbY + 4, pz + 4, P.ivoryGlaze, 'glaze');
    }
  }

  return finishMuseumExhibit(id, g, ctx, {
    polityId: 'commonwealth_copperanvil',
    slotType: 'lighting',
    hasEmissive: true,
    exhibitTheme: 'clockwork_celestial_orrery',
  });
}

// ============================================================================
// 3. mus_sunspire_gilded_sarcophagus_vitrine (sunspire_sultanate)
//    Carved cedar & brass-framed display vitrine showcasing an ornate lapis-
//    and-gold royal funerary crown mask flanked by two glazed ceramic relic
//    urns on crimson silk, lit by twin corner amber display lamps.
// ============================================================================
export function buildSunspireGildedSarcophagusVitrine(ctx = {}) {
  const id = 'mus_sunspire_gilded_sarcophagus_vitrine';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'glass', 'glaze', 'iron', 'silk', 'stone', 'timber',
  ];
  const g = makeMuseumGrid(104, 108, 72, mats);
  const P = makeMuseumPalettes();
  const cx = 50; // centered symmetric 4x4: 50..53
  const cz = 34; // centered symmetric 4x4: 34..37

  // --- Stepped Sandstone Plinth & Carved Cedar Zellige Base (y=0..35) ---
  boxSafe(g, 8, 0, 8, 95, 3, 63, P.sandstoneXZ, 'stone');
  boxSafe(g, 10, 4, 10, 93, 5, 61, P.sandstoneDeep, 'stone');
  boxSafe(g, 10, 4, 10, 93, 5, 11, P.brassDark, 'brass');
  boxSafe(g, 10, 4, 60, 93, 5, 61, P.brassDark, 'brass');

  // Carved cedar display cabinet base (x=12..91, z=12..59, y=6..31)
  boxSafe(g, 12, 6, 12, 91, 31, 59, P.cedarXY, 'timber');
  boxSafe(g, 12, 6, 12, 13, 31, 59, P.cedarZY, 'timber');
  boxSafe(g, 90, 6, 12, 91, 31, 59, P.cedarZY, 'timber');
  // Recessed geometric star-and-diamond zellige glazed tile panels (front & back!)
  for (const pz of [12, 58]) {
    for (let x = 18; x <= 84; x += 2) {
      for (let y = 10; y <= 27; y += 2) {
        const dx = ((x - 18) % 12) - 5;
        const dy = ((y - 10) % 12) - 5;
        const m = Math.abs(dx) + Math.abs(dy);
        const col = m <= 2 ? P.royalGold : (m <= 4 ? P.turqBright : (m <= 6 ? P.lapisDeep : P.ivoryGlaze));
        const mat = m <= 2 ? 'brass' : 'glaze';
        boxSafe(g, x, y, pz, x + 1, y + 1, pz + 1, col, mat);
      }
    }
    // Cedar vertical frame mullions & brass corner bosses
    for (const mx of [12, 34, 66, 88]) {
      boxSafe(g, mx, 6, pz, mx + 3, 31, pz + 1, P.cedarDeep, 'timber');
      stampEven2(g, mx + 1, 18, pz, P.royalGold, 'brass');
    }
  }
  // Side geometric zellige panels
  for (const px of [12, 90]) {
    for (let z = 18; z <= 52; z += 2) {
      for (let y = 10; y <= 27; y += 2) {
        const dz = ((z - 18) % 12) - 5;
        const dy = ((y - 10) % 12) - 5;
        const m = Math.abs(dz) + Math.abs(dy);
        const col = m <= 2 ? P.turqGlaze : (m <= 5 ? P.lapisBright : P.ivoryGlaze);
        boxSafe(g, px, y, z, px + 1, y + 1, z + 1, col, 'glaze');
      }
    }
  }
  // Projecting cedar cornice molding deck (y=32..35)
  boxSafe(g, 10, 32, 10, 93, 33, 61, P.endgrainCedar, 'endgrain');
  boxSafe(g, 10, 34, 10, 93, 35, 61, P.cedarXZ, 'timber');
  boxSafe(g, 12, 34, 12, 91, 35, 59, P.brassDark, 'brass');

  // Draped crimson royal silk presentation cloth across tabletop & cascading down front/back!
  boxSafe(g, 14, 34, 14, 89, 35, 57, P.velvetCrimson, 'silk');
  // Gold bullion border along silk perimeter
  boxSafe(g, 14, 34, 56, 89, 35, 57, P.bullionGold, 'silk');
  boxSafe(g, 14, 34, 14, 89, 35, 15, P.bullionGold, 'silk');
  // Front & rear cascading royal silk banner falls over cabinet front
  for (const pz of [10, 60]) {
    boxSafe(g, 38, 16, pz, 65, 35, pz + 1, P.velvetCrimsonHi, 'silk');
    boxSafe(g, 38, 16, pz, 39, 35, pz + 1, P.bullionGold, 'silk');
    boxSafe(g, 64, 16, pz, 65, 35, pz + 1, P.bullionGold, 'silk');
    boxSafe(g, 38, 14, pz, 65, 15, pz + 1, P.bullionGold, 'silk');
    // Subtle embroidered gold diamond emblem in center of hanging silk
    stampEven2(g, 50, 24, pz, P.royalGoldHi, 'brass');
    stampEven2(g, 52, 24, pz, P.royalGoldHi, 'brass');
    stampEven2(g, 50, 26, pz, P.royalGold, 'brass');
    stampEven2(g, 52, 26, pz, P.royalGold, 'brass');
  }

  // --- Ornate Brass-Framed Vitrine Canopy & Arched Corner Glazing (y=36..103) ---
  for (const [px, pz] of [[12, 12], [88, 12], [12, 56], [88, 56]]) {
    // Turned brass column shaft with capitals & plinth rings
    boxSafe(g, px, 36, pz, px + 3, 39, pz + 3, P.brassDark, 'brass');
    boxSafe(g, px, 40, pz, px + 3, 79, pz + 3, P.brass, 'brass');
    boxSafe(g, px, 56, pz, px + 3, 59, pz + 3, P.royalGoldHi, 'brass');
    boxSafe(g, px, 80, pz, px + 3, 83, pz + 3, P.royalGold, 'brass');
  }
  // Thin crystal-clear translucent vitrine glass edge mullions (keeps center clear!)
  for (const pz of [12, 58]) {
    boxSafe(g, 16, 38, pz, 17, 79, pz + 1, P.amberGlass, 'glass');
    boxSafe(g, 86, 38, pz, 87, 79, pz + 1, P.amberGlass, 'glass');
  }
  for (const px of [12, 90]) {
    boxSafe(g, px, 38, 16, px + 1, 79, 55, P.amberGlass, 'glass');
  }

  // Scalloped cedar-and-brass arched vitrine cornice beams (y=82..91)
  boxSafe(g, 12, 82, 12, 91, 87, 59, P.cedarXY, 'timber');
  clearBoxSafe(g, 16, 82, 16, 87, 85, 55); // hollow vaulted ceiling recess!
  // Carved front & rear desert ogee arches framing the display view + central arch crest
  for (const pz of [12, 58]) {
    drawEvenArcXY(g, cx + 1, 72, pz, 36, 12, 0.25, Math.PI - 0.25, P.royalGold, 'brass', 40);
    // Brass cornice crenellations across top edge
    for (let x = 14; x <= 88; x += 6) {
      stampEven2(g, x, 88, pz, P.royalGoldHi, 'brass');
    }
    // Palatial central stepped arched pediment crest along front & back roofline
    boxSafe(g, 40, 88, pz, 63, 89, pz + 1, P.royalGold, 'brass');
    boxSafe(g, 46, 90, pz, 57, 91, pz + 1, P.turqBright, 'glaze');
    boxSafe(g, 50, 92, pz, 53, 93, pz + 1, P.royalGoldHi, 'brass');
  }
  // Stepped pyramidal gilded canopy roof (y=88..95)
  boxSafe(g, 18, 88, 18, 85, 89, 53, P.cedarXZ, 'timber');
  boxSafe(g, 24, 90, 22, 79, 91, 49, P.royalGold, 'brass');
  boxSafe(g, 32, 92, 26, 71, 93, 45, P.turqGlaze, 'glaze');
  boxSafe(g, 40, 94, 30, 63, 95, 41, P.royalGoldHi, 'brass');
  // Crown sunburst finial atop vitrine roof (y=96..103)
  boxSafe(g, cx, 96, cz, cx + 3, 99, cz + 3, P.royalGold, 'brass');
  boxSafe(g, cx, 100, cz, cx + 3, 101, cz + 3, P.royalGoldHi, 'brass');
  stampEven2(g, cx, 102, cz, P.amberGlow, 'emissive_rune');
  stampEven2(g, cx + 2, 102, cz, P.amberGlow, 'emissive_rune');

  // --- Hero Centerpiece: Lapis-and-Gold Royal Funerary Crown Mask (y=36..79) ---
  // Stepped obsidian-and-brass bust stand
  boxSafe(g, 40, 36, 26, 63, 39, 45, P.obsidianStand, 'ashlar');
  boxSafe(g, 42, 40, 28, 61, 41, 43, P.royalGold, 'brass');
  boxSafe(g, 44, 42, 30, 59, 45, 41, P.obsidianStand, 'ashlar');

  // Broad royal beaded collar gorget fanning across chest (y=46..51)
  drawEvenEllipsoid(g, cx + 1, 48, cz + 2, 12, 4, 8, (x, y, z) => {
    const band = Math.floor((y - 44) / 2);
    if (band === 1) return P.turqBright;
    if (band === 2) return P.lapisBright;
    return P.royalGoldHi;
  }, 'glaze');
  // Gold collar shoulder edge trim
  boxSafe(g, 38, 46, 30, 65, 47, 43, P.royalGold, 'brass');

  // Sweeping striped Lapis-and-Gold Nemes Headdress Wings framing the face (y=48..71)
  for (let y = 48; y <= 71; y += 2) {
    const stripeCol = (Math.floor(y / 2) & 1) === 0 ? P.lapisDeep : P.royalGold;
    const stripeMat = (Math.floor(y / 2) & 1) === 0 ? 'glaze' : 'brass';
    const halfW = y >= 58 && y <= 67 ? 14 : (y >= 52 ? 12 : 10);
    // Left & right flared wing flaps + solid curved back head shell
    boxSafe(g, cx + 2 - halfW, y, cz - 8, cx + 1 + halfW, y + 1, cz + 2, stripeCol, stripeMat);
    // Front lappets hanging beside neck
    if (y <= 57) {
      boxSafe(g, 38, y, cz + 2, 43, y + 1, cz + 7, stripeCol, stripeMat);
      boxSafe(g, 60, y, cz + 2, 65, y + 1, cz + 7, stripeCol, stripeMat);
    }
  }

  // Sculpted Royal Gold Face Plate (x=44..59, y=52..69, z=36..45)
  boxSafe(g, 44, 54, 36, 59, 69, 43, P.royalGold, 'brass');
  boxSafe(g, 46, 52, 38, 57, 53, 43, P.royalGold, 'brass'); // tapered sculpted jawline
  boxSafe(g, 46, 54, 42, 57, 67, 45, P.royalGoldHi, 'brass');
  // Crisp sculpted nose ridge & calm sculpted golden lips
  boxSafe(g, 50, 58, 44, 53, 63, 45, P.royalGoldHi, 'brass');
  boxSafe(g, 50, 56, 44, 53, 57, 45, P.royalGoldShade, 'brass');
  // Inlaid Lapis & Ivory Almond Eyes + arched kohl brows (symmetric!)
  for (const ex of [46, 54]) {
    boxSafe(g, ex, 64, 44, ex + 3, 65, 45, P.lapisDeep, 'glaze');
    boxSafe(g, ex, 62, 44, ex + 3, 63, 45, P.ivoryGlaze, 'glaze');
    boxSafe(g, ex + (ex === 46 ? 2 : 0), 62, 44, ex + (ex === 46 ? 3 : 1), 63, 45, P.ironVoid, 'iron');
  }
  // Royal lapis-and-gold cartouche medallion on rear of nemes headdress (BACK 3/4 craft!)
  boxSafe(g, 48, 56, 26, 55, 65, 27, P.royalGoldHi, 'brass');
  boxSafe(g, 50, 58, 26, 53, 63, 27, P.turqBright, 'glaze');
  // Stylized braided royal gold-and-lapis false chin beard curving down to collar
  boxSafe(g, 50, 48, 42, 53, 53, 45, P.lapisDeep, 'glaze');
  stampEven2(g, 50, 48, 44, P.royalGoldHi, 'brass');
  stampEven2(g, 52, 48, 44, P.royalGoldHi, 'brass');

  // Winged Royal Sun-Disc Crown Diadem atop forehead (y=70..79)
  boxSafe(g, 42, 70, 32, 61, 73, 43, P.royalGold, 'brass');
  boxSafe(g, 44, 72, 42, 59, 73, 43, P.turqBright, 'glaze');
  // Central solar cobra hood / radiant sun-disc crest
  drawEvenEllipsoid(g, cx + 1, 76, cz + 2, 4, 4, 3, P.royalGoldHi, 'brass');
  stampEven2(g, cx, 76, cz + 4, P.amberGlow, 'emissive_rune');
  stampEven2(g, cx + 2, 76, cz + 4, P.amberGlow, 'emissive_rune');

  // Twin miniature linen-papyrus royal provenance scroll placards resting on silk deck ('fabric'!)
  for (const sx of [30, 68]) {
    boxSafe(g, sx, 36, 48, sx + 7, 37, 51, P.parchment, 'fabric');
    boxSafe(g, sx, 36, 48, sx + 1, 37, 51, P.royalGold, 'brass');
    boxSafe(g, sx + 6, 36, 48, sx + 7, 37, 51, P.royalGold, 'brass');
  }

  // --- Twin Glazed Ceramic Relic Urns Flanking the Mask (x=24 & x=76) ---
  for (const ux of [24, 76]) {
    const uz = cz;
    // Turned brass display coaster
    drawEvenOctagonSlab(g, ux, 36, 37, uz, 7, 7, P.brassDark, 'brass');
    drawEvenOctagonSlab(g, ux, 38, 39, uz, 5, 5, P.royalGold, 'brass');
    // Swelling glazed turquoise & cobalt ceramic amphora belly with gold chevron
    drawEvenOctagonSlab(g, ux, 40, 43, uz, 5, 5, P.lapisDeep, 'glaze');
    drawEvenOctagonSlab(g, ux, 44, 51, uz, 7, 7, (x, y) => (y >= 46 && y <= 49 ? P.turqBright : P.lapisBright), 'glaze');
    drawEvenOctagonSlab(g, ux, 48, 49, uz, 7, 7, P.royalGold, 'brass');
    drawEvenOctagonSlab(g, ux, 52, 55, uz, 5, 5, P.turqGlaze, 'glaze');
    drawEvenOctagonSlab(g, ux, 56, 59, uz, 4, 4, P.ivoryGlaze, 'glaze');
    // Twin scrolled brass ear handles flanking belly
    drawEvenTube(g, [[ux - 6, 46, uz], [ux - 8, 50, uz], [ux - 8, 54, uz], [ux - 4, 56, uz]], P.royalGold, 'brass');
    drawEvenTube(g, [[ux + 6, 46, uz], [ux + 8, 50, uz], [ux + 8, 54, uz], [ux + 4, 56, uz]], P.royalGold, 'brass');
    // Sculpted gilded conical finial lid
    drawEvenOctagonSlab(g, ux, 60, 61, uz, 5, 5, P.royalGold, 'brass');
    drawEvenOctagonSlab(g, ux, 62, 63, uz, 3, 3, P.royalGoldHi, 'brass');
    stampEven2(g, ux, 64, uz, P.royalGoldHi, 'brass');
  }

  // --- Twin Corner Amber Display Lamps (emissive_rune, front + rear glow) ---
  drawGalleryPedestalLamp(g, 18, 36, 50, 12, P.amberGlow, P, { wide: true, glassCol: P.amberGlass });
  drawGalleryPedestalLamp(g, 82, 36, 50, 12, P.amberGlow, P, { wide: true, glassCol: P.amberGlass });
  // Low gilded footlight bars casting upward amber light onto the crown mask
  boxSafe(g, 44, 36, 50, 47, 37, 51, P.amberGlow, 'emissive_rune');
  boxSafe(g, 56, 36, 50, 59, 37, 51, P.amberGlow, 'emissive_rune');
  boxSafe(g, 42, 36, 52, 61, 37, 53, P.brassDark, 'brass');

  return finishMuseumExhibit(id, g, ctx, {
    polityId: 'sunspire_sultanate',
    slotType: 'display_shelf',
    hasEmissive: true,
    exhibitTheme: 'royal_funerary_vitrine',
  });
}
