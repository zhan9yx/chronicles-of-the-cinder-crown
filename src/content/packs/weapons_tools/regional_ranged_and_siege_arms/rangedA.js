/**
 * @file src/content/packs/weapons_tools/regional_ranged_and_siege_arms/rangedA.js
 * Museum-grade procedural micro-voxel builders for Regional Ranged Arms 1 to 3:
 *   1. rng_silverwoods_starbough_longbow    (Elven silver-birch & gilded-horn recurve longbow)
 *   2. rng_copperanvil_geared_heavy_arbalest (Dwarven riveted steel-prod & brass crank-winch arbalest)
 *   3. rng_steppe_composite_horse_bow       (Steppe Nomad deeply reflexed horn-and-sinew horse bow)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even dimensions with symmetric 2-vox boundary pads for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with 2-vox thick base contact, 2-vox thick strings/prods/stirrups
 * - Zero rawPruned voxels and 1 connected component at BOTH LOD0 and LOD1
 * - Zero Three.js imports, zero static fluids, zero fallback solids
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  clearBoxVox,
  darken,
  mixShade,
  pBone,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pScale,
  pTimber,
  sculptWrappedGrip,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

/**
 * Stamps a strictly 6-connected 2x2x2-thick line between integer coordinates `a` and `b`
 * so thin strings, prod limbs, and stirrups never snap or prune under LOD1 2x2x2 pooling.
 */
function line2Vox(g, a, b, colorFn, matKey) {
  const x0 = Math.round(a[0]);
  const y0 = Math.round(a[1]);
  const z0 = Math.round(a[2]);
  const x1 = Math.round(b[0]);
  const y1 = Math.round(b[1]);
  const z1 = Math.round(b[2]);
  const dist = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  const steps = Math.max(1, dist * 2);
  let px = x0;
  let py = y0;
  let pz = z0;

  const stamp = (x, y, z) => {
    const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
    boxVox(g, x, y, z, x + 1, y + 1, z + 1, c, matKey);
  };

  stamp(px, py, pz);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    if (nx !== px) {
      px = nx;
      stamp(px, py, pz);
    }
    if (ny !== py) {
      py = ny;
      stamp(px, py, pz);
    }
    if (nz !== pz) {
      pz = nz;
      stamp(px, py, pz);
    }
  }
}

/**
 * Stamps a strictly 6-connected curved profile ribbon along `{ x, y, z, hw, hh }` control points.
 */
function sweepBowProfile(g, pts, stampCrossSection) {
  for (let seg = 0; seg < pts.length - 1; seg += 1) {
    const a = pts[seg];
    const b = pts[seg + 1];
    const dist = Math.hypot(b.y - a.y, b.z - a.z);
    const steps = Math.max(6, Math.ceil(dist * 3.0));
    for (let s = 0; s <= steps; s += 1) {
      const lt = s / steps;
      const gt = (seg + lt) / Math.max(1, pts.length - 1);
      const y = a.y + (b.y - a.y) * lt;
      const z = a.z + (b.z - a.z) * lt;
      const halfW = a.halfW + (b.halfW - a.halfW) * lt;
      const thickZ = a.thickZ + (b.thickZ - a.thickZ) * lt;
      stampCrossSection(Math.round(y), Math.round(z), halfW, thickZ, gt);
    }
  }
}

/**
 * Walnut stock painter with horizontal longitudinal grain streaks along +Z.
 */
function walnutGrainZ(baseHex, darkHex) {
  const f = pTimber(baseHex, 0.08);
  return (x, y, z) => {
    const wave = Math.sin(z * 0.14 + Math.sin(y * 0.42 + x * 0.35) * 1.4) * 0.5 + 0.5;
    const c = f(x, y, z);
    return mixShade(c, darkHex, wave * 0.22);
  };
}

/**
 * Pale silver-birch vertical grain painter along +Y for Elven bows.
 */
function birchGrainY(baseHex, veinHex) {
  const f = pLeather(baseHex, 0.06);
  return (x, y, z) => {
    const grain = Math.sin(y * 0.16 + Math.cos(x * 0.7 + z * 0.45) * 1.2) * 0.5 + 0.5;
    return mixShade(f(x, y, z), veinHex, grain * 0.20);
  };
}

// ============================================================================
// 1. rng_silverwoods_starbough_longbow (concord_emerald_bough, T3, vs=0.014m)
//    Occupied bounds: W=10 (0.140m), H=124 (1.736m), D=34 (0.476m)
// ============================================================================
function silverwoodsStarboughLongbow(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.BONE,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.LEATHER,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(10, 124, 34, vs, matKeys);
  const cx = 4.5;
  const gripY = 62;
  const stringZ = 2; // 2-vox taut string occupies z = 2..3

  const silverBirch = birchGrainY(0xd4d0c5, 0xa5a49c);
  const horn = pBone(0xe2d5b8, 0.07);
  const hornDark = darken(0x9e8b69, 0.78);
  const gold = pMetal(0xd9b04a, 0.08);
  const goldBright = 0xf4d97c;
  const emerald = pGlaze(0x1e8f58, 0.08);
  const emeraldBright = 0x4ae095;
  const moonSilk = pFabric(0xdde8f2, 0.06);
  const moonRune = 0x70e5ff;
  const moonRuneCore = 0xc8f8ff;
  const leather = pLeather(0x3a523c, 0.08);

  // Sculpt graceful symmetric upper & lower recurve limbs curving from z=33 belly back to z=0..3 nocks
  for (const dir of [-1, 1]) {
    const pts = [
      { y: gripY + dir * 2, z: 30, halfW: 2.5, thickZ: 3.0 },
      { y: gripY + dir * 12, z: 31, halfW: 2.5, thickZ: 2.6 },
      { y: gripY + dir * 24, z: 27, halfW: 2.3, thickZ: 2.2 },
      { y: gripY + dir * 36, z: 18, halfW: 2.0, thickZ: 2.0 },
      { y: gripY + dir * 46, z: 12, halfW: 1.8, thickZ: 2.0 },
      { y: gripY + dir * 52, z: 14, halfW: 1.7, thickZ: 2.0 }, // unmistakable forward Elven recurve flick!
      { y: gripY + dir * 57, z: 5, halfW: 1.5, thickZ: 1.8 },
      { y: gripY + dir * 60, z: 2, halfW: 1.4, thickZ: 1.6 },
    ];

    sweepBowProfile(g, pts, (py, pz, halfW, thickZ, gt) => {
      const yLo = Math.max(0, Math.min(123, py));
      const x0 = Math.max(0, Math.floor(cx - halfW));
      const x1 = Math.min(9, Math.ceil(cx + halfW));
      const zBack = Math.max(0, Math.round(pz - thickZ * 0.5));
      const zFront = Math.min(33, Math.round(pz + thickZ * 0.5));
      for (let z = zBack; z <= zFront; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const isOuter = Math.abs(x - cx) >= halfW - 0.8;
          const isFront = z >= zFront - 0.5;
          const isBelly = z <= zBack + 0.5;
          let col = silverBirch(x, yLo, z);
          let mat = MAT.TIMBER;

          if (gt > 0.72) {
            // Gilded-horn recurve tips
            if (isOuter || z === zFront) {
              col = gt > 0.88 ? goldBright : gold(x, yLo, z);
              mat = MAT.BRASS;
            } else {
              col = gt > 0.92 ? hornDark : horn(x, yLo, z);
              mat = MAT.BONE;
            }
          } else if (isBelly && gt > 0.14) {
            // Laminated pearlescent horn inner belly
            col = horn(x, yLo, z);
            mat = MAT.BONE;
          } else if (isFront) {
            // Bold sinuous emerald leaf-vine inlay flowing cleanly along limb spine (LOD1-legible!)
            const waveX = cx + Math.sin(yLo * 0.20) * 1.4;
            const dVine = Math.abs(x - waveX);
            const leafBud = ((yLo % 10) === 4 || (yLo % 10) === 5) && dVine >= 0.8 && dVine <= 2.2;
            if (dVine <= 0.75) {
              col = emeraldBright;
              mat = MAT.GLAZE;
            } else if (leafBud) {
              col = emerald(x, yLo, z);
              mat = MAT.GLAZE;
            } else if (Math.abs(x - cx) >= halfW - 0.85) {
              col = gold(x, yLo, z);
              mat = MAT.BRASS;
            }
          }
          setVox(g, x, yLo, z, col, mat);
        }
      }
      // Subtle solid filler guaranteeing 6-connected limb slope at LOD1
      const zMid = Math.max(0, Math.min(32, Math.round(pz)));
      boxVox(g, 4, Math.max(0, yLo - 1), zMid, 5, Math.min(123, yLo + 1), zMid + 1, horn(4, yLo, zMid), MAT.BONE);
    });

    // Sculpted gilded collar splices along the limbs (y = gripY +- 26, +- 46)
    for (const off of [26, 46]) {
      const cy = gripY + dir * off;
      const cz = off === 26 ? 25 : 12;
      boxVox(g, 2, cy - 1, cz - 2, 7, cy + 1, cz + 2, gold, MAT.BRASS);
      boxVox(g, 3, cy, cz + 2, 6, cy + 1, cz + 2, emeraldBright, MAT.GLAZE);
    }

    // Proud Elven moon-leaf filigree fins flaring near riser shoulders (locks X=0..9)
    const finY0 = dir > 0 ? gripY + 8 : gripY - 19;
    const finY1 = dir > 0 ? gripY + 19 : gripY - 8;
    boxVox(g, 0, finY0, 27, 1, finY1, 30, gold, MAT.BRASS);
    boxVox(g, 8, finY0, 27, 9, finY1, 30, gold, MAT.BRASS);
    boxVox(g, 1, finY0 + 2, 28, 2, finY1 - 2, 31, emerald, MAT.GLAZE);
    boxVox(g, 7, finY0 + 2, 28, 8, finY1 - 2, 31, emerald, MAT.GLAZE);
    boxVox(g, 0, finY0 + 3, 29, 1, finY0 + 5, 30, emeraldBright, MAT.GLAZE);
    boxVox(g, 8, finY0 + 3, 29, 9, finY0 + 5, 30, emeraldBright, MAT.GLAZE);

    // Reinforced gilded-horn nock collar & glowing moon-rune nock accents (2x2x2 survivable!)
    const nockY = dir > 0 ? 116 : 5;
    boxVox(g, 2, nockY - 1, 1, 7, nockY + 2, 5, gold, MAT.BRASS);
    boxVox(g, 3, nockY, 4, 6, nockY + 1, 6, horn, MAT.BONE);
    // Glowing moon-rune nock crystal band (survives LOD1 cleanly!)
    boxVox(g, 3, nockY, 1, 6, nockY + 1, 3, moonRune, MAT.EMISSIVE);
    boxVox(g, 4, nockY, 4, 5, nockY + 1, 5, moonRuneCore, MAT.EMISSIVE);

    // Tapered curved gilded-horn crescent finial tip locking Y=0..1 / Y=122..123 and Z=0..5
    const tipBaseY = dir > 0 ? 119 : 2;
    boxVox(g, 3, tipBaseY, 1, 6, tipBaseY + 2, 5, horn, MAT.BONE);
    boxVox(g, 3, dir > 0 ? 121 : 0, 0, 6, dir > 0 ? 123 : 2, 3, gold, MAT.BRASS);
    boxVox(g, 4, dir > 0 ? 122 : 0, 0, 5, dir > 0 ? 123 : 1, 2, goldBright, MAT.BRASS);
  }

  // Carved silver-birch riser body locking Z=33 cleanly & grounding X=0..9 symmetric guards
  boxVox(g, 2, gripY - 9, 26, 7, gripY + 9, 32, silverBirch, MAT.TIMBER);
  boxVox(g, 3, gripY - 7, 32, 6, gripY + 7, 33, gold, MAT.BRASS);
  boxVox(g, 4, gripY - 4, 32, 5, gripY + 4, 33, emeraldBright, MAT.GLAZE);
  // Central moon-rune riser heart sigil visible front & sides
  boxVox(g, 2, gripY - 1, 29, 7, gripY + 2, 31, moonRune, MAT.EMISSIVE);
  boxVox(g, 4, gripY, 32, 5, gripY + 1, 33, moonRuneCore, MAT.EMISSIVE);

  // Leaf-green wrapped handle grip (y = 56..68, centered at z=29)
  sculptWrappedGrip(g, cx, 29, gripY - 6, gripY + 6, 2.2, {
    baseHex: 0x354d38,
    wrapHex: 0xcfb25e,
    bandHex: 0x203122,
    ferruleHex: 0xd9b04a,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
    midBand: false,
  });
  // Arrow rest wing shelf on +X flank (locking symmetric visual weight with brass collar on -X)
  boxVox(g, 7, gripY + 3, 27, 9, gripY + 5, 31, goldBright, MAT.BRASS);
  boxVox(g, 0, gripY + 3, 27, 2, gripY + 5, 31, gold, MAT.BRASS);
  boxVox(g, 7, gripY + 4, 28, 9, gripY + 4, 29, leather, MAT.LEATHER);

  // Continuous 2x2 thick taut moon-silk bowstring from lower nock (y=4) to upper nock (y=119)
  boxVox(g, 4, 3, stringZ, 5, 120, stringZ + 1, moonSilk, MAT.SILK);
  // Emerald & gold central nocking serving wrap
  boxVox(g, 4, gripY - 4, stringZ, 5, gripY + 4, stringZ + 1, emerald, MAT.GLAZE);
  boxVox(g, 4, gripY - 1, stringZ, 5, gripY + 1, stringZ + 1, goldBright, MAT.BRASS);

  return {
    grid: g,
    gripVox: [4, gripY, 29],
    secondaryVox: [4, gripY, stringZ],
    tipVox: [4, 121, 2],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. rng_copperanvil_geared_heavy_arbalest (commonwealth_copperanvil, T3, vs=0.014m)
//    Occupied bounds: W=68 (0.952m), H=30 (0.420m), D=86 (1.204m)
// ============================================================================
function copperanvilGearedHeavyArbalest(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.ENDGRAIN,
    MAT.IRON,
    MAT.STEEL,
    MAT.BRASS,
    MAT.LEATHER,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(68, 30, 86, vs, matKeys);
  const cx = 33.5;

  const walnut = walnutGrainZ(0x633c23, 0x351e11);
  const walnutEnd = pTimber(0x4b2c19, 0.10);
  const iron = pMetal(0x424852, 0.10);
  const ironDark = pMetal(0x282c34, 0.09);
  const steel = pMetal(0xa3b0be, 0.08);
  const steelBright = 0xd2dce8;
  const brass = pMetal(0xc99238, 0.09);
  const brassBright = 0xf2c866;
  const bronzeDark = darken(0x8a5d22, 0.74);
  const leather = pLeather(0x4d311f, 0.09);
  const amber = 0xffa824;
  const amberCore = 0xffe485;

  // Heavy bronze-bound walnut buttplate grounded cleanly at y = 0..1, z = 0..3 with anvil boss relief
  boxVox(g, 30, 0, 0, 37, 13, 3, brass, MAT.BRASS);
  boxVox(g, 31, 0, 0, 36, 1, 5, iron, MAT.IRON);
  boxVox(g, 31, 2, 0, 36, 11, 1, walnutEnd, MAT.ENDGRAIN);
  // Central brass cross-strap & iron anvil boss on rear buttplate
  boxVox(g, 31, 5, 0, 36, 7, 1, brass, MAT.BRASS);
  boxVox(g, 32, 4, 0, 35, 8, 1, steel, MAT.STEEL);
  boxVox(g, 33, 5, 0, 34, 7, 1, brassBright, MAT.BRASS);
  // Corner brass rivets on buttplate
  boxVox(g, 30, 1, 2, 31, 2, 3, brassBright, MAT.BRASS);
  boxVox(g, 36, 1, 2, 37, 2, 3, brassBright, MAT.BRASS);
  boxVox(g, 30, 10, 2, 31, 11, 3, brassBright, MAT.BRASS);
  boxVox(g, 36, 10, 2, 37, 11, 3, brassBright, MAT.BRASS);

  // Carved sweeping walnut shoulder stock & pistol wrist (z = 3..32)
  for (let z = 3; z <= 32; z += 1) {
    const t = (z - 3) / 29;
    const yBot = Math.round(t * 9);
    const yTop = Math.round(13 + Math.min(1, t * 1.45) * 4);
    const hw = z < 18 ? 3.5 : 2.8;
    boxVox(g, Math.floor(cx - hw), yBot, z, Math.ceil(cx + hw), yTop, z, walnut, MAT.TIMBER);
  }
  // Leather cheek-rest cushion atop buttstock (z = 6..18)
  boxVox(g, 30, 14, 6, 37, 17, 18, leather, MAT.LEATHER);
  boxVox(g, 31, 17, 7, 36, 18, 17, brass, MAT.BRASS);

  // Brass crank trigger guard (closed 2-vox loop) & forged-iron lever trigger
  line2Vox(g, [33, 9, 22], [33, 4, 24], brass, MAT.BRASS);
  line2Vox(g, [33, 4, 24], [33, 4, 34], brass, MAT.BRASS);
  line2Vox(g, [33, 4, 34], [33, 10, 36], brass, MAT.BRASS);
  boxVox(g, 33, 7, 28, 34, 10, 29, iron, MAT.IRON);
  boxVox(g, 33, 6, 26, 34, 7, 28, steelBright, MAT.STEEL);

  // Solid riveted walnut tiller beam extending forward to prod housing (z = 26..68)
  boxVox(g, 30, 10, 26, 37, 17, 68, walnut, MAT.TIMBER);
  // Lower iron keel reinforcement rail & forward support grip checkering
  boxVox(g, 31, 9, 34, 36, 10, 58, iron, MAT.IRON);
  boxVox(g, 30, 10, 42, 37, 13, 52, leather, MAT.LEATHER);
  // Heavy riveted brass side bands on tiller
  for (const bz of [32, 46, 56]) {
    boxVox(g, 29, 10, bz, 38, 17, bz + 2, brass, MAT.BRASS);
    boxVox(g, 29, 12, bz, 30, 13, bz + 2, brassBright, MAT.BRASS);
    boxVox(g, 37, 12, bz, 38, 13, bz + 2, brassBright, MAT.BRASS);
  }

  // Twin brass geared crank-winch drums bolted symmetrically onto rear stock flanks (z = 12..25)
  // Steel cross-axle passing right through stock core
  boxVox(g, 23, 13, 18, 46, 16, 21, steel, MAT.STEEL);
  for (const side of [-1, 1]) {
    const gx = side < 0 ? 27 : 38;
    const gCenterY = 14.5;
    const gCenterZ = 19.5;
    // Outer brass mounting bracket plate joining wheel to stock
    boxVox(g, side < 0 ? 28 : 37, 10, 14, side < 0 ? 29 : 38, 19, 25, iron, MAT.IRON);
    // Toothed brass cogwheel (radius 5.5 with alternating protruding gear teeth!)
    for (let y = 8; y <= 21; y += 1) {
      for (let z = 13; z <= 26; z += 1) {
        const d = Math.hypot(y - gCenterY, z - gCenterZ);
        const ang = Math.atan2(y - gCenterY, z - gCenterZ);
        const tooth = Math.sin(ang * 8) > 0.25 ? 1.2 : 0;
        if (d <= 4.6 + tooth) {
          const isRim = d >= 3.4;
          const col = isRim ? brassBright : brass(gx, y, z);
          boxVox(g, gx, y, z, gx + 1, y, z, col, MAT.BRASS);
        }
      }
    }
    // Iron center hub cap
    boxVox(g, side < 0 ? 26 : 39, 13, 18, side < 0 ? 27 : 40, 16, 21, ironDark, MAT.IRON);
  }
  // Articulated right-side steel crank arm & turned walnut winding handle (x = 40..47, y = 14..26)
  boxVox(g, 40, 14, 18, 42, 24, 21, steel, MAT.STEEL);
  boxVox(g, 41, 22, 18, 47, 25, 21, walnut, MAT.TIMBER);
  boxVox(g, 46, 22, 18, 47, 25, 21, brassBright, MAT.BRASS);
  // Forged-iron ratchet pawl linking winch drum to upper bolt rail
  boxVox(g, 38, 19, 22, 39, 21, 28, iron, MAT.IRON);
  boxVox(g, 28, 19, 22, 29, 21, 28, iron, MAT.IRON);

  // Brass rolling nut & slotted brushed-steel bolt rail along top deck (y = 18..20, z = 24..68)
  boxVox(g, 30, 18, 24, 37, 20, 68, steel, MAT.STEEL);
  // Real recessed slotted bolt channel running straight down the center!
  clearBoxVox(g, 33, 19, 25, 34, 20, 68);
  boxVox(g, 33, 18, 25, 34, 18, 68, ironDark, MAT.IRON);
  // Raised brushed steel side rail lips with subtle brass hash inlays
  for (let z = 34; z <= 64; z += 6) {
    boxVox(g, 31, 20, z, 32, 20, z + 1, brassBright, MAT.BRASS);
    boxVox(g, 35, 20, z, 36, 20, z + 1, brassBright, MAT.BRASS);
  }
  // Brass trigger-latch nut & spring bolt retainer clip above groove
  boxVox(g, 30, 19, 27, 37, 22, 32, brass, MAT.BRASS);
  boxVox(g, 32, 21, 32, 35, 22, 42, steelBright, MAT.STEEL);
  boxVox(g, 31, 21, 26, 36, 23, 28, bronzeDark, MAT.BRASS);

  // Rear Dwarven brass aperture sight tower (y = 22..29, z = 21..25)
  boxVox(g, 30, 20, 21, 37, 22, 24, brass, MAT.BRASS);
  boxVox(g, 30, 22, 21, 31, 28, 23, brass, MAT.BRASS);
  boxVox(g, 36, 22, 21, 37, 28, 23, brass, MAT.BRASS);
  boxVox(g, 30, 27, 21, 37, 29, 23, brassBright, MAT.BRASS);
  // Glowing amber rear alignment pip seated solidly on lower bridge
  boxVox(g, 33, 22, 21, 34, 23, 23, amber, MAT.EMISSIVE);

  // Heavy riveted forged-steel front prod mounting block (x = 26..41, y = 10..21, z = 58..71)
  boxVox(g, 26, 10, 58, 41, 21, 70, iron, MAT.IRON);
  boxVox(g, 28, 12, 59, 39, 19, 71, steel, MAT.STEEL);
  // Proud brass clamping yoke & 2x2 rivets
  boxVox(g, 26, 12, 62, 41, 19, 64, brass, MAT.BRASS);
  boxVox(g, 26, 12, 67, 41, 19, 69, brass, MAT.BRASS);
  for (const rx of [27, 39]) {
    boxVox(g, rx, 19, 60, rx + 1, 20, 61, brassBright, MAT.BRASS);
    boxVox(g, rx, 11, 60, rx + 1, 12, 61, brassBright, MAT.BRASS);
  }

  // Front hood sight ring + crisp glowing AMBER sight bead framed with airy side clearance
  boxVox(g, 28, 21, 62, 39, 22, 67, ironDark, MAT.IRON);
  boxVox(g, 28, 22, 62, 29, 28, 66, brass, MAT.BRASS);
  boxVox(g, 38, 22, 62, 39, 28, 66, brass, MAT.BRASS);
  boxVox(g, 29, 28, 62, 38, 29, 66, brassBright, MAT.BRASS);
  // Solid iron post + crisp glowing amber bead inside wide sight window
  boxVox(g, 33, 21, 63, 34, 23, 65, iron, MAT.IRON);
  boxVox(g, 32, 24, 63, 35, 25, 65, amber, MAT.EMISSIVE);
  boxVox(g, 33, 24, 63, 34, 25, 65, amberCore, MAT.EMISSIVE);

  // Heavy riveted double-leaf steel prod limbs spanning exact x = 0..67!
  for (const dir of [-1, 1]) {
    const startX = dir < 0 ? 28 : 39;
    const midX1 = dir < 0 ? 18 : 49;
    const midX2 = dir < 0 ? 8 : 59;
    const tipX = dir < 0 ? 1 : 66;
    const steps = 48;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const fx = startX + (tipX - startX) * t;
      // Graceful curved sweep rearward from z=65 to z=48 at tips
      const fz = 65 - Math.pow(t, 1.42) * 16;
      const ix = Math.round(fx);
      const iz = Math.round(fz);
      const halfThickZ = Math.max(1.2, 2.6 - t * 1.1);
      const yTop = t < 0.55 ? 18 : 17;
      const yBot = t < 0.55 ? 13 : 14;
      const z0 = Math.round(iz - halfThickZ);
      const z1 = Math.round(iz + halfThickZ);
      // Solid iron core leaf + brushed steel face
      boxVox(g, ix, yBot, z0, ix + (dir > 0 ? 0 : 1), yTop, z1, steel, MAT.STEEL);
      // Double-leaf laminated belly band backing
      if (t < 0.72) {
        boxVox(g, ix, yBot + 1, z0 - 1, ix + 1, yTop - 1, z0, ironDark, MAT.IRON);
      }
      // Riveted bronze reinforcement collar bands at 1/3 and 2/3 span
      if (Math.abs(ix - midX1) <= 1 || Math.abs(ix - midX2) <= 1) {
        boxVox(g, ix - 1, yBot - 1, z0 - 1, ix + 1, yTop + 1, z1 + 1, brass, MAT.BRASS);
        boxVox(g, ix, yTop + 1, iz, ix, yTop + 1, iz + 1, brassBright, MAT.BRASS);
      }
    }
    // End bronze prod tip nocks locking exact x = 0..1 and x = 66..67 across 2x2x2 cells!
    const nX0 = dir < 0 ? 0 : 64;
    const nX1 = dir < 0 ? 3 : 67;
    boxVox(g, nX0, 14, 46, nX1, 18, 51, brass, MAT.BRASS);
    boxVox(g, dir < 0 ? 0 : 66, 14, 46, dir < 0 ? 1 : 67, 17, 50, brassBright, MAT.BRASS);

    // Continuous 2x2x2 braided gunmetal-steel cable bowstring straight from prod tip nock to latch nut!
    const strTipX = dir < 0 ? 2 : 64;
    const strLatchX = dir < 0 ? 31 : 35;
    line2Vox(g, [strTipX, 16, 48], [strLatchX, 18, 29], pMetal(0x7c8a98, 0.08), MAT.IRON);
  }
  // Center steel bowstring serving wrap across latch nut
  boxVox(g, 31, 18, 28, 36, 19, 30, brassBright, MAT.BRASS);

  // Heavy 2x2-3x3 forged-iron foot stirrup looping forward from nose block to maxZ=85, grounded at y=0..1!
  line2Vox(g, [27, 13, 69], [23, 8, 76], iron, MAT.IRON);
  line2Vox(g, [39, 13, 69], [43, 8, 76], iron, MAT.IRON);
  line2Vox(g, [23, 8, 76], [23, 2, 83], iron, MAT.IRON);
  line2Vox(g, [43, 8, 76], [43, 2, 83], iron, MAT.IRON);
  // Broad flat iron ground tread plate locking y=0..1 and maxZ=85 cleanly!
  boxVox(g, 23, 0, 81, 44, 2, 85, ironDark, MAT.IRON);
  boxVox(g, 25, 2, 82, 42, 2, 85, steel, MAT.STEEL);
  boxVox(g, 30, 0, 83, 37, 2, 85, brass, MAT.BRASS);
  // Brass shoulder bolts anchoring stirrup into steel nose block
  boxVox(g, 26, 12, 70, 29, 15, 72, brassBright, MAT.BRASS);
  boxVox(g, 38, 12, 70, 41, 15, 72, brassBright, MAT.BRASS);

  return {
    grid: g,
    gripVox: [33, 12, 24],
    secondaryVox: [33, 12, 47],
    tipVox: [33, 19, 69],
    axis: [0, 0, 1],
    face: [0, 1, 0],
  };
}

// ============================================================================
// 3. rng_steppe_composite_horse_bow (neutral_steppe_nomad_khanate, T2, vs=0.012m)
//    Occupied bounds: W=10 (0.120m), H=96 (1.152m), D=34 (0.408m)
// ============================================================================
function steppeCompositeHorseBow(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.CHITIN,
    MAT.BONE,
    MAT.BRASS,
    MAT.GLAZE,
    MAT.LEATHER,
    MAT.SILK,
    MAT.FABRIC,
  ];
  const g = createScopedGrid(10, 96, 34, vs, matKeys);
  const cx = 4.5;
  const gripY = 48;
  const stringZ = 2; // 2-vox taut string occupies z = 2..3

  const sinewBack = pTimber(0xb88e48, 0.09);
  const crimsonLacquer = pGlaze(0x961e1b, 0.08);
  const hornBelly = pScale(0x28211d, 0.09);
  const bone = pBone(0xe3d8c2, 0.07);
  const gold = pMetal(0xd9a83c, 0.09);
  const goldBright = 0xf5d46e;
  const crimsonLeather = pLeather(0x881d18, 0.08);
  const stitchTan = 0xe6caa0;
  const ivorySilk = pFabric(0xe5dbc6, 0.06);
  const yakTuft = pFabric(0xd8ccb4, 0.09);

  // Dramatic W-profile gull-wing reflex composite limbs (setback riser -> strong +Z surge -> rigid rear siyah!)
  for (const dir of [-1, 1]) {
    const pts = [
      { y: gripY + dir * 2, z: 22, halfW: 2.5, thickZ: 3.0 },
      { y: gripY + dir * 10, z: 27, halfW: 2.5, thickZ: 2.6 },
      { y: gripY + dir * 19, z: 32, halfW: 2.6, thickZ: 2.6 }, // deep forward surge!
      { y: gripY + dir * 27, z: 27, halfW: 2.4, thickZ: 2.4 },
      { y: gripY + dir * 34, z: 16, halfW: 2.0, thickZ: 2.2 }, // tight knee bend into siyah
      { y: gripY + dir * 40, z: 10, halfW: 1.7, thickZ: 2.0 },
      { y: gripY + dir * 45, z: 3, halfW: 1.6, thickZ: 1.9 },
      { y: gripY + dir * 47, z: 1, halfW: 1.5, thickZ: 1.8 },
    ];

    sweepBowProfile(g, pts, (py, pz, halfW, thickZ, gt) => {
      const yLo = Math.max(0, Math.min(95, py));
      const x0 = Math.max(0, Math.floor(cx - halfW));
      const x1 = Math.min(9, Math.ceil(cx + halfW));
      const zBack = Math.max(0, Math.round(pz - thickZ * 0.5));
      const zFront = Math.min(33, Math.round(pz + thickZ * 0.5));
      for (let z = zBack; z <= zFront; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const isOuter = Math.abs(x - cx) >= halfW - 0.7;
          const isBelly = z <= zBack + 0.5;
          let col = sinewBack(x, yLo, z);
          let mat = MAT.TIMBER;

          if (gt > 0.72) {
            // Gilded rigid siyah ear with crimson lacquer central groove
            if (isOuter || gt > 0.88 || z === zFront) {
              col = gt > 0.9 ? goldBright : gold(x, yLo, z);
              mat = MAT.BRASS;
            } else {
              col = crimsonLacquer(x, yLo, z);
              mat = MAT.GLAZE;
            }
          } else if (isBelly) {
            // Polished dark buffalo-horn belly
            col = hornBelly(x, yLo, z);
            mat = MAT.CHITIN;
          } else if (z === zFront) {
            // Bold steppe crimson lacquer & gold chevron bands across outer sinew back
            const band = Math.floor(yLo / 4) % 3;
            if (band === 0) {
              col = crimsonLacquer(x, yLo, z);
              mat = MAT.GLAZE;
            } else if (band === 1 && Math.abs(x - cx) < 1.2) {
              col = goldBright;
              mat = MAT.BRASS;
            }
          }
          setVox(g, x, yLo, z, col, mat);
        }
      }
      // 6-connected solid core spine so tight reflex bends never pinch at LOD1
      const zMid = Math.max(0, Math.min(32, Math.round(pz)));
      boxVox(g, 4, Math.max(0, yLo - 1), zMid, 5, Math.min(95, yLo + 1), zMid + 1, hornBelly(4, yLo, zMid), MAT.CHITIN);
    });

    // Forward surge crest lock at z=32..33 with gold boss strip
    const crestY = gripY + dir * 19;
    boxVox(g, 2, crestY - 2, 31, 7, crestY + 2, 33, crimsonLacquer, MAT.GLAZE);
    boxVox(g, 3, crestY - 1, 33, 6, crestY + 1, 33, goldBright, MAT.BRASS);

    // Gilded-bronze splice collar + carved ivory bone string-bridge pad at limb knee
    const kneeY = gripY + dir * 34;
    boxVox(g, 2, kneeY - 1, 14, 7, kneeY + 1, 18, gold, MAT.BRASS);
    boxVox(g, 3, kneeY - dir * 1, 11, 6, kneeY + dir * 1, 14, bone, MAT.BONE);

    // Bold gilded siyah nock collar & tapered eagle-beak finial (locks Y=0..1 / 94..95 and Z=0..5!)
    const nockY = dir > 0 ? 89 : 5;
    boxVox(g, 2, nockY - 1, 1, 7, nockY + 2, 5, gold, MAT.BRASS);
    boxVox(g, 3, nockY, 4, 6, nockY + 1, 6, bone, MAT.BONE);

    const endY0 = dir > 0 ? 91 : 2;
    boxVox(g, 3, endY0, 1, 6, endY0 + 2, 5, crimsonLacquer, MAT.GLAZE);
    boxVox(g, 3, dir > 0 ? 93 : 0, 0, 6, dir > 0 ? 95 : 2, 3, gold, MAT.BRASS);
    boxVox(g, 4, dir > 0 ? 94 : 0, 0, 5, dir > 0 ? 95 : 1, 2, goldBright, MAT.BRASS);
  }

  // Crimson stitched-leather setback riser grip (y = 40..56, centered z=22)
  // Wide ornate gilded horseman hand-guard wings locking exact X=0..9!
  boxVox(g, 1, gripY - 8, 20, 8, gripY + 8, 24, hornBelly, MAT.CHITIN);
  boxVox(g, 0, gripY - 6, 21, 1, gripY + 6, 24, gold, MAT.BRASS);
  boxVox(g, 8, gripY - 6, 21, 9, gripY + 6, 24, gold, MAT.BRASS);
  boxVox(g, 0, gripY - 2, 22, 1, gripY + 2, 24, goldBright, MAT.BRASS);
  boxVox(g, 8, gripY - 2, 22, 9, gripY + 2, 24, goldBright, MAT.BRASS);

  // Crimson leather grip core with crisp diagonal bone-tan stitching visible on all 4 sides
  for (let y = gripY - 7; y <= gripY + 7; y += 1) {
    const isCollar = Math.abs(y - gripY) >= 6;
    if (isCollar) {
      boxVox(g, 2, y, 19, 7, y, 25, gold, MAT.BRASS);
      continue;
    }
    for (let z = 19; z <= 25; z += 1) {
      for (let x = 2; x <= 7; x += 1) {
        if ((x === 2 || x === 7) && (z === 19 || z === 25)) continue;
        const stitch = (y + x + z) % 4 === 0 && (x === 2 || x === 7 || z === 25 || z === 19);
        const col = stitch ? stitchTan : crimsonLeather(x, y, z);
        const mat = stitch ? MAT.FABRIC : MAT.LEATHER;
        setVox(g, x, y, z, col, mat);
      }
    }
  }
  // Carved ivory arrow-pass plate on +X flank
  boxVox(g, 8, gripY + 1, 21, 9, gripY + 5, 24, bone, MAT.BONE);

  // Continuous 2x2 thick taut braided silk bowstring (y = 3..92, z = 2..3)
  boxVox(g, 4, 3, stringZ, 5, 92, stringZ + 1, ivorySilk, MAT.SILK);
  // Crimson-gold central serving wrap
  boxVox(g, 4, gripY - 4, stringZ, 5, gripY + 4, stringZ + 1, crimsonLacquer, MAT.GLAZE);
  boxVox(g, 4, gripY - 1, stringZ, 5, gripY + 1, stringZ + 1, goldBright, MAT.BRASS);
  // Paired steppe horsehair silencer tufts bound securely onto string (y = 14..17 & 78..81)
  for (const ty of [14, 78]) {
    boxVox(g, 3, ty, 1, 6, ty + 3, 4, yakTuft, MAT.FABRIC);
    boxVox(g, 3, ty + 1, 2, 6, ty + 2, 3, crimsonLeather, MAT.LEATHER);
  }

  return {
    grid: g,
    gripVox: [4, gripY, 22],
    secondaryVox: [4, gripY, stringZ],
    tipVox: [4, 93, 2],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const RANGED_BUILDERS_A = Object.freeze({
  rng_silverwoods_starbough_longbow: silverwoodsStarboughLongbow,
  rng_copperanvil_geared_heavy_arbalest: copperanvilGearedHeavyArbalest,
  rng_steppe_composite_horse_bow: steppeCompositeHorseBow,
});
