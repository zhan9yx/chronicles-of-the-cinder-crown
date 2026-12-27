/**
 * @file src/content/packs/props_civic/royal_chambers_and_scholar_studies/royalB.js
 * Furnishings 4-5 for `pack_royal_chambers_and_scholar_studies`
 * (vs = 0.025m, zero Three.js imports, zero static fluids):
 *   4. roy_ironthorn_tactician_relief_war_table (2.20 x 1.35 x 1.40m) [marches_ironthorn]
 *   5. roy_noble_hound_hearth_velvet_pet_bed   (1.20 x 1.10 x 0.90m) [kingdom_morningstar]
 *
 * All extreme bounds align strictly to [even, odd] voxel pairs so step=2 LOD1
 * downsampling achieves exact 0.00% drift and rawPruned === 0.
 */

import {
  boxSafe,
  clamp,
  clearBoxSafe,
  drawBrassCornerLantern,
  drawDryStonewareBowl,
  drawEllipsoid,
  finishRoyalProp,
  hash2,
  hash3,
  makeRoyalGrid,
  makeRoyalPalettes,
  setSafe,
  stampEven2,
} from './craftCommon.js';

// ============================================================================
// 4. roy_ironthorn_tactician_relief_war_table (2.20 x 1.35 x 1.40m, vs=0.025m)
//    Occupied bounds: x = 2..89 (88), y = 0..53 (54), z = 2..57 (56)
// ============================================================================
export function buildIronthornTacticianReliefWarTable(ctx = {}) {
  const id = 'roy_ironthorn_tactician_relief_war_table';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'foliage', 'iron', 'plaster', 'sand', 'stone', 'timber',
  ];
  const g = makeRoyalGrid(92, 58, 60, mats);
  const P = makeRoyalPalettes();

  // --- Massive splayed smoked-oak trestle legs with forged iron boots (y = 0..25) ---
  for (const [tx0, tx1] of [[10, 19], [72, 81]]) {
    for (const [tz0, tz1] of [[8, 17], [42, 51]]) {
      // Heavy forged iron floor boot anchored solidly at y = 0..3
      boxSafe(g, tx0, 0, tz0, tx1, 3, tz1, P.ironDark, 'iron');
      boxSafe(g, tx0 + 1, 2, tz0 + 1, tx1 - 1, 3, tz1 - 1, P.brassDark, 'brass');
      // Tapered smoked-oak chamfered leg pillar rising to apron box
      boxSafe(g, tx0 + 1, 4, tz0 + 1, tx1 - 1, 25, tz1 - 1, P.oakSmokedZY, 'timber');
      // Iron tension strap collars mid-leg with brass rivets
      boxSafe(g, tx0 + 1, 16, tz0 + 1, tx1 - 1, 17, tz1 - 1, P.iron, 'iron');
      boxSafe(g, tx0 + 1, 16, tz0 + 4, tx0 + 1, 17, tz0 + 5, P.brassBright, 'brass');
      boxSafe(g, tx1 - 1, 16, tz0 + 4, tx1 - 1, 17, tz0 + 5, P.brassBright, 'brass');
    }
    // Thick end trestle runner beam tying front & rear legs at y = 6..11
    boxSafe(g, tx0 + 2, 6, 14, tx1 - 2, 11, 45, P.oakSmokedZY, 'timber');
    boxSafe(g, tx0 + 1, 6, 14, tx0 + 1, 11, 15, P.ironDark, 'iron');
    boxSafe(g, tx1 - 1, 6, 44, tx1 - 1, 11, 45, P.ironDark, 'iron');
  }
  // Massive central oak lower tie-stretcher beam (y = 8..13) with iron bracket plates
  boxSafe(g, 14, 8, 26, 77, 13, 33, P.oakSmokedXY, 'timber');
  boxSafe(g, 20, 7, 25, 23, 14, 34, P.iron, 'iron');
  boxSafe(g, 68, 7, 25, 71, 14, 34, P.iron, 'iron');
  boxSafe(g, 43, 8, 25, 48, 13, 34, P.ironDark, 'iron');
  boxSafe(g, 45, 10, 25, 46, 11, 25, P.brassBright, 'brass');
  boxSafe(g, 45, 10, 34, 46, 11, 34, P.brassBright, 'brass');

  // --- Thick iron-strapped oak war-table apron box (y = 26..33, x = 4..87, z = 4..55) ---
  boxSafe(g, 4, 26, 4, 87, 33, 55, P.oakSmokedXY, 'timber');
  // Recessed map-scroll cubbies on front (z=52..55) & rear (z=4..7) faces!
  for (const [cx0, cx1] of [[24, 37], [54, 67]]) {
    // Front cubby with rolled parchment campaign scrolls
    clearBoxSafe(g, cx0, 28, 52, cx1, 31, 55);
    boxSafe(g, cx0 + 1, 28, 52, cx0 + 4, 31, 55, P.parchment, 'plaster');
    boxSafe(g, cx0 + 2, 29, 55, cx0 + 3, 30, 55, P.endgrainWarm, 'endgrain');
    boxSafe(g, cx0 + 6, 28, 52, cx0 + 11, 30, 55, P.parchment, 'plaster');
    boxSafe(g, cx0 + 8, 28, 54, cx0 + 9, 30, 55, P.pennantCrimson, 'fabric');
    // Rear cubby symmetrically detailed (never a blank back!)
    clearBoxSafe(g, cx0, 28, 4, cx1, 31, 7);
    boxSafe(g, cx0 + 2, 28, 4, cx0 + 7, 30, 7, P.parchment, 'plaster');
    boxSafe(g, cx0 + 4, 28, 4, cx0 + 5, 30, 5, P.pennantAzure, 'fabric');
    boxSafe(g, cx0 + 9, 28, 4, cx0 + 12, 31, 7, P.parchment, 'plaster');
    boxSafe(g, cx0 + 10, 29, 4, cx0 + 11, 30, 4, P.endgrainWarm, 'endgrain');
  }
  // Heavy riveted wrought-iron angle straps wrapping all 4 apron corners
  for (const [ix0, ix1] of [[4, 9], [82, 87]]) {
    for (const [iz0, iz1] of [[4, 9], [50, 55]]) {
      boxSafe(g, ix0, 26, iz0, ix1, 33, iz1, P.iron, 'iron');
      boxSafe(g, ix0 + 1, 27, iz0 + 1, ix1 - 1, 28, iz1 - 1, P.ironDark, 'iron');
      // Brass bolt studs on corner ironwork
      boxSafe(g, ix0, 29, iz0, ix0, 30, iz0, P.brassBright, 'brass');
      boxSafe(g, ix1, 29, iz1, ix1, 30, iz1, P.brassBright, 'brass');
    }
  }
  // Iron lion-ring handles extending outer X bounds cleanly to exact x = 2..3 and x = 88..89
  for (const [hx0, hx1] of [[2, 3], [88, 89]]) {
    boxSafe(g, hx0, 28, 26, hx1, 31, 33, P.ironDark, 'iron');
    boxSafe(g, hx0, 29, 28, hx1, 30, 31, P.brass, 'brass');
  }
  // Forged iron strap bosses on outer Z edges extending cleanly to exact z = 2..3 and z = 56..57
  for (const [sz0, sz1] of [[2, 3], [56, 57]]) {
    boxSafe(g, 42, 28, sz0, 49, 31, sz1, P.ironDark, 'iron');
    boxSafe(g, 44, 29, sz0, 47, 30, sz1, P.brass, 'brass');
  }

  // --- Framed oak map rim surround (y = 34..37, x = 4..87, z = 4..55) ---
  boxSafe(g, 4, 34, 4, 87, 37, 55, P.oakSmokedXZ, 'timber');
  // Recessed interior topographic relief map basin (x = 10..81, z = 10..49)
  clearBoxSafe(g, 10, 34, 10, 81, 37, 49);
  // Endgrain chamfer trim along inner map well edge
  boxSafe(g, 9, 37, 9, 82, 37, 9, P.endgrainWarm, 'endgrain');
  boxSafe(g, 9, 37, 50, 82, 37, 50, P.endgrainWarm, 'endgrain');
  boxSafe(g, 9, 37, 10, 9, 37, 49, P.endgrainDark, 'endgrain');
  boxSafe(g, 82, 37, 10, 82, 37, 49, P.endgrainDark, 'endgrain');
  // Brass cardinal compass-rose rim markers (N / S / E / W)
  boxSafe(g, 44, 37, 6, 47, 37, 8, P.brassBright, 'brass');
  boxSafe(g, 44, 37, 51, 47, 37, 53, P.brassBright, 'brass');
  boxSafe(g, 6, 37, 28, 8, 37, 31, P.brassBright, 'brass');
  boxSafe(g, 83, 37, 28, 85, 37, 31, P.brassBright, 'brass');
  // Cartographer's open brass dividers & pinned parchment map scroll on rim
  boxSafe(g, 70, 38, 51, 79, 38, 53, P.brass, 'brass');
  boxSafe(g, 74, 38, 51, 75, 39, 52, P.brassBright, 'brass');
  boxSafe(g, 14, 38, 51, 23, 39, 53, P.parchment, 'plaster');
  boxSafe(g, 14, 38, 51, 15, 39, 53, P.pennantCrimson, 'fabric');

  // --- Sculpted 3D Topographic Relief Terrain Map (ZERO static fluids!) ---
  // Winding carved dry valley river bed curve from NW (x=14, z=12) -> SE (x=78, z=44)
  function riverCenterZ(x) {
    const t = (x - 10) / 71;
    return 15 + t * 28 + Math.sin(t * Math.PI * 2.15) * 6.5;
  }

  for (let z = 10; z <= 49; z += 1) {
    for (let x = 10; x <= 81; x += 1) {
      const rDist = Math.abs(z - riverCenterZ(x));
      // Twin craggy alpine mountain ranges along North & far West ridges
      const nwPeak = Math.exp(-(((x - 24) / 14) ** 2 + ((z - 16) / 7.5) ** 2)) * 12.0;
      const nPeak2 = Math.exp(-(((x - 52) / 13) ** 2 + ((z - 14) / 6.5) ** 2)) * 13.0;
      const nePeak = Math.exp(-(((x - 71) / 10) ** 2 + ((z - 18) / 7.0) ** 2)) * 10.5;
      const swHill = Math.exp(-(((x - 20) / 12) ** 2 + ((z - 40) / 8.0) ** 2)) * 6.5;
      const eRidge = Math.exp(-(((x - 72) / 11) ** 2 + ((z - 36) / 8.5) ** 2)) * 5.8;
      const micro = (hash2(x, z, 251) - 0.5) * 0.9;
      let elev = 34.8 + nwPeak + nPeak2 + nePeak + swHill + eRidge + micro;

      // Carve dry rocky valley river bed channel right through the pass (NO static fluid!)
      if (rDist < 2.75) {
        elev = 33;
      } else if (rDist < 4.2) {
        elev = Math.min(elev, 34.4);
      }

      const hTop = clamp(Math.round(elev), 33, 47);
      for (let y = 33; y <= hTop; y += 1) {
        if (rDist < 2.75 && y <= 33) {
          setSafe(g, x, y, z, P.reliefRiverBed, 'stone');
        } else if (rDist < 4.2 && y <= 35) {
          setSafe(g, x, y, z, P.reliefBank, 'sand');
        } else if (y >= 44) {
          setSafe(g, x, y, z, P.snowPeak, 'plaster');
        } else if (y >= 39) {
          setSafe(g, x, y, z, ((x + z) & 2) === 0 ? P.reliefRock : P.reliefRockDark, 'stone');
        } else if (y >= 37) {
          setSafe(g, x, y, z, P.reliefForestHi, 'foliage');
        } else {
          setSafe(g, x, y, z, P.reliefPlain, 'sand');
        }
      }
    }
  }

  // Miniature sculpted dry stone arch bridge crossing the dry river pass (x = 42..49)
  const brZ = Math.round(riverCenterZ(45));
  boxSafe(g, 43, 34, brZ - 3, 48, 36, brZ + 3, P.keepStone, 'ashlar');
  boxSafe(g, 44, 34, brZ - 1, 47, 34, brZ + 1, P.reliefRiverBed, 'stone');
  boxSafe(g, 44, 36, brZ - 3, 47, 36, brZ + 3, P.endgrainWarm, 'endgrain');

  // --- Miniature pine ridge forest tufts (thick 2x2 so LOD1 survives!) ---
  const treeSpots = [
    [16, 28], [22, 32], [32, 22], [38, 18], [58, 22], [62, 26], [30, 40], [50, 38],
  ];
  for (const [tx, tz] of treeSpots) {
    const bx = Math.floor(tx / 2) * 2;
    const bz = Math.floor(tz / 2) * 2;
    // Find terrain surface height beneath tree spot
    let ty = 34;
    for (let sy = 46; sy >= 33; sy -= 1) {
      if (g.get(bx, sy, bz) !== 0) {
        ty = sy;
        break;
      }
    }
    boxSafe(g, bx, ty, bz, bx + 1, ty + 2, bz + 1, P.oakDarkXY, 'timber');
    boxSafe(g, bx - 1, ty + 2, bz - 1, bx + 2, ty + 3, bz + 2, P.reliefPine, 'foliage');
    boxSafe(g, bx, ty + 4, bz, bx + 1, ty + 5, bz + 1, P.reliefForestHi, 'foliage');
  }

  // --- Miniature wooden fortress overlooking the western pass (x = 22..33, z = 24..35) ---
  // Raised earth plateau pad grounded solidly into terrain
  boxSafe(g, 22, 34, 24, 33, 37, 35, P.keepStone, 'ashlar');
  // Timber palisade curtain wall & crenellated wooden watch turrets
  boxSafe(g, 22, 38, 24, 33, 40, 35, P.oakSmokedXY, 'timber');
  clearBoxSafe(g, 24, 38, 26, 31, 40, 33);
  for (const [fx, fz] of [[22, 24], [30, 24], [22, 32], [30, 32]]) {
    boxSafe(g, fx, 38, fz, fx + 3, 43, fz + 3, P.oakTrim, 'timber');
    // Subtle dark timber crenellation cap + tiny warm gold trim instead of loud red blocks
    boxSafe(g, fx, 44, fz, fx + 1, 44, fz + 1, P.oakDarkXY, 'timber');
    boxSafe(g, fx + 2, 44, fz + 2, fx + 3, 44, fz + 3, P.oakDarkXY, 'timber');
  }
  // Central wooden keep tower inside fortress courtyard with tiny crimson banner pennant
  boxSafe(g, 26, 38, 28, 29, 45, 31, P.oakTrim, 'timber');
  boxSafe(g, 26, 46, 28, 29, 46, 31, P.pennantCrimson, 'fabric');
  boxSafe(g, 27, 47, 29, 28, 47, 30, P.brassBright, 'brass');

  // --- Rival Ironthorn stone border bastion (x = 60..71, z = 32..43) ---
  boxSafe(g, 60, 34, 32, 71, 37, 43, P.reliefRockDark, 'stone');
  boxSafe(g, 60, 38, 32, 71, 41, 43, P.keepStone, 'ashlar');
  clearBoxSafe(g, 62, 38, 34, 69, 41, 41);
  for (const [fx, fz] of [[60, 32], [68, 32], [60, 40], [68, 40]]) {
    boxSafe(g, fx, 38, fz, fx + 3, 43, fz + 3, P.iron, 'iron');
    boxSafe(g, fx, 44, fz, fx + 1, 44, fz + 1, P.keepStone, 'ashlar');
    boxSafe(g, fx + 2, 44, fz + 2, fx + 3, 44, fz + 3, P.keepStone, 'ashlar');
  }
  boxSafe(g, 64, 38, 36, 67, 45, 39, P.ironDark, 'iron');
  boxSafe(g, 64, 46, 36, 67, 46, 39, P.pennantAzure, 'fabric');

  // --- Even-aligned miniature troop pennant tokens deployed across the valley ---
  // Each token is solidly 2x2 even-aligned down to terrain so lod1Prune === 0!
  const troopTokens = [
    { x: 38, z: 32, color: P.pennantCrimson, cap: P.pennantGold, base: P.oakTrim, mat: 'timber' },
    { x: 36, z: 38, color: P.pennantCrimson, cap: P.pennantGold, base: P.oakTrim, mat: 'timber' },
    { x: 42, z: 42, color: P.pennantCrimson, cap: P.pennantGold, base: P.oakTrim, mat: 'timber' },
    { x: 52, z: 28, color: P.pennantAzure, cap: P.brassBright, base: P.iron, mat: 'iron' },
    { x: 54, z: 34, color: P.pennantAzure, cap: P.brassBright, base: P.iron, mat: 'iron' },
    { x: 58, z: 42, color: P.pennantAzure, cap: P.brassBright, base: P.iron, mat: 'iron' },
  ];
  for (const tok of troopTokens) {
    const bx = Math.floor(tok.x / 2) * 2;
    const bz = Math.floor(tok.z / 2) * 2;
    let ty = 34;
    for (let sy = 44; sy >= 33; sy -= 1) {
      if (g.get(bx, sy, bz) !== 0) {
        ty = sy;
        break;
      }
    }
    const baseY = Math.ceil(ty / 2) * 2;
    boxSafe(g, bx, ty, bz, bx + 1, baseY + 1, bz + 1, tok.base, tok.mat);
    // Chunky sculpted miniature war-block pennant flag surviving LOD1 cleanly
    boxSafe(g, bx, baseY + 2, bz, bx + 1, baseY + 5, bz + 1, tok.color, 'fabric');
    stampEven2(g, bx, baseY + 6, bz, tok.cap, 'brass');
  }

  // --- Four brass corner lanterns (emissive_rune!) framing the war table ---
  // Base yBase = 38 -> lantern hood peaks cleanly at exact y = 53!
  drawBrassCornerLantern(g, 6, 38, 6, P);
  drawBrassCornerLantern(g, 84, 38, 6, P);
  drawBrassCornerLantern(g, 6, 38, 52, P);
  drawBrassCornerLantern(g, 84, 38, 52, P);

  return finishRoyalProp(id, g, ctx);
}

// ============================================================================
// 5. roy_noble_hound_hearth_velvet_pet_bed (1.20 x 1.10 x 0.90m, vs=0.025m)
//    Occupied bounds: x = 2..49 (48), y = 0..43 (44), z = 2..37 (36)
// ============================================================================
export function buildNobleHoundHearthVelvetPetBed(ctx = {}) {
  const id = 'roy_noble_hound_hearth_velvet_pet_bed';
  const mats = [
    'brass', 'fabric', 'fur', 'glaze', 'iron', 'silk', 'timber',
  ];
  const g = makeRoyalGrid(52, 48, 40, mats);
  const P = makeRoyalPalettes();

  // --- Carved dark-oak miniature canopy bed frame (x = 2..35, z = 2..37) ---
  // Four stubby turned bun feet grounded solidly on y = 0..3
  for (const [fx, fz] of [[2, 2], [30, 2], [2, 32], [30, 32]]) {
    boxSafe(g, fx, 0, fz, fx + 5, 1, fz + 5, P.oakDarkXY, 'timber');
    boxSafe(g, fx + 1, 2, fz + 1, fx + 4, 3, fz + 4, P.oakTrim, 'timber');
    boxSafe(g, fx, 0, fz, fx + 5, 0, fz + 5, P.brassDark, 'brass');
  }
  // Sturdy oak frame floor deck & side skirts (y = 4..11)
  boxSafe(g, 2, 4, 2, 35, 7, 35, P.oakDarkXZ, 'timber');
  boxSafe(g, 2, 8, 2, 35, 11, 5, P.oakDarkXY, 'timber'); // rear skirt
  boxSafe(g, 2, 8, 2, 5, 11, 35, P.oakDarkZY, 'timber'); // left skirt
  boxSafe(g, 32, 8, 2, 35, 11, 35, P.oakDarkZY, 'timber'); // right skirt
  // Low scalloped front entry rail with easy step-in opening (x = 10..27)
  boxSafe(g, 2, 8, 32, 9, 11, 35, P.oakDarkXY, 'timber');
  boxSafe(g, 28, 8, 32, 35, 11, 35, P.oakDarkXY, 'timber');
  boxSafe(g, 10, 8, 32, 27, 8, 35, P.oakTrim, 'timber');
  // Decorative front brass threshold inlay
  boxSafe(g, 12, 6, 36, 25, 7, 37, P.oakTrim, 'timber');
  boxSafe(g, 16, 6, 37, 21, 7, 37, P.brassDark, 'brass');

  // --- Paneled arched oak headboard (z = 2..5, y = 8..31) ---
  for (let y = 12; y <= 31; y += 1) {
    let halfW = 16;
    if (y > 23) {
      const t = (y - 23) / 8;
      halfW = Math.round(16 * Math.sqrt(Math.max(0, 1 - t * t * 0.72)));
    }
    const hx0 = Math.max(2, Math.round(18.5 - halfW));
    const hx1 = Math.min(35, Math.round(18.5 + halfW));
    boxSafe(g, hx0, y, 2, hx1, y, 5, P.oakDarkXY, 'timber');
    if (y > 23) {
      boxSafe(g, hx0, y, 3, hx0 + 1, y, 4, P.brassDark, 'brass');
      boxSafe(g, hx1 - 1, y, 3, hx1, y, 4, P.brassDark, 'brass');
    }
  }
  // Rear headboard coffered molding, iron straps & brass diamond rosette (Back 3/4 craft!)
  boxSafe(g, 8, 12, 2, 29, 25, 2, P.oakTrim, 'timber');
  boxSafe(g, 10, 14, 3, 27, 23, 3, P.oakDarkXY, 'timber');
  boxSafe(g, 16, 16, 2, 21, 21, 2, P.brassDark, 'brass');
  boxSafe(g, 18, 18, 2, 19, 19, 2, P.brassBright, 'brass');
  boxSafe(g, 6, 8, 2, 7, 20, 2, P.ironDark, 'iron');
  boxSafe(g, 30, 8, 2, 31, 20, 2, P.ironDark, 'iron');

  // --- Even-aligned brass bone-medallion headboard plaque (survives LOD1 crisply!) ---
  boxSafe(g, 10, 16, 6, 27, 27, 6, P.crimsonDeep, 'silk');
  boxSafe(g, 10, 16, 6, 27, 17, 6, P.brassDark, 'brass');
  boxSafe(g, 10, 26, 6, 27, 27, 6, P.brassDark, 'brass');
  // Sculpted golden bone silhouette aligned to even 2x2 blocks in y/x/z so LOD1 preserves it!
  boxSafe(g, 16, 20, 6, 21, 21, 7, P.brassBright, 'brass'); // central shaft (2x2 deep/tall!)
  boxSafe(g, 12, 18, 6, 15, 23, 7, P.brassBright, 'brass'); // left twin-knob head
  boxSafe(g, 22, 18, 6, 25, 23, 7, P.brassBright, 'brass'); // right twin-knob head
  boxSafe(g, 14, 20, 7, 15, 21, 7, P.brass, 'brass'); // subtle carved center bevel
  boxSafe(g, 22, 20, 7, 23, 21, 7, P.brass, 'brass');

  // --- Four miniature fluted canopy corner posts & brass acorn finials (y = 8..43) ---
  for (const [px, pz] of [[2, 2], [32, 2], [2, 32], [32, 32]]) {
    boxSafe(g, px, 8, pz, px + 3, 35, pz + 3, P.oakDarkXY, 'timber');
    // Subtle carved mid-post brass collars
    boxSafe(g, px, 14, pz, px + 3, 15, pz + 3, P.brassDark, 'brass');
    boxSafe(g, px, 34, pz, px + 3, 35, pz + 3, P.brass, 'brass');
    // Turned brass acorn finial peaking cleanly at exact y = 42..43
    boxSafe(g, px, 40, pz, px + 3, 41, pz + 3, P.brass, 'brass');
    boxSafe(g, px + 1, 42, pz + 1, px + 2, 43, pz + 2, P.brassBright, 'brass');
    boxSafe(g, px, 42, pz, px + 3, 43, pz + 3, (x, y, z) => (
      y === 43 ? P.brassBright(x, y, z) : P.brass(x, y, z)
    ), 'brass');
  }

  // --- Miniature arched crimson velvet canopy roof & gold valance cornice (y = 35..41) ---
  boxSafe(g, 2, 36, 2, 35, 39, 35, P.oakTrim, 'timber');
  clearBoxSafe(g, 6, 36, 6, 31, 38, 31);
  // Domed tufted velvet canopy cap with 2-vox bold gold diamond border (survives LOD1!)
  boxSafe(g, 4, 38, 4, 33, 39, 33, P.crimsonVelvet, 'silk');
  boxSafe(g, 6, 40, 6, 31, 41, 31, (x, y, z) => {
    const isBorder = x <= 7 || x >= 30 || z <= 7 || z >= 30;
    const d = Math.abs(x - 18.5) + Math.abs(z - 18.5);
    const isDiamond = (d >= 7 && d <= 9) || d <= 2.5;
    if (isBorder || isDiamond) return P.goldEmbroidery(x, y, z);
    return P.crimsonBright(x, y, z);
  }, 'silk');
  // Scalloped crimson velvet valance fringe & gold trim wrapping all 4 upper edges
  for (let x = 4; x <= 33; x += 1) {
    const drop = Math.round(1.5 + Math.sin(x * 0.55) * 1.1);
    for (const fz of [2, 34]) {
      boxSafe(g, x, 35 - drop, fz, x, 35, fz + 1, P.crimsonVelvet, 'silk');
      boxSafe(g, x, 35 - drop, fz, x, 35 - drop, fz + 1, P.goldTassel, 'fabric');
    }
  }
  for (let z = 4; z <= 33; z += 1) {
    const drop = Math.round(1.5 + Math.sin(z * 0.55) * 1.1);
    for (const fx of [2, 34]) {
      boxSafe(g, fx, 35 - drop, z, fx + 1, 35, z, P.crimsonVelvet, 'silk');
      boxSafe(g, fx, 35 - drop, z, fx + 1, 35 - drop, z, P.goldTassel, 'fabric');
    }
  }
  // Tied-back velvet miniature canopy side drapes at rear posts
  for (const [dx, inDir] of [[4, 1], [32, -1]]) {
    for (let y = 14; y <= 34; y += 1) {
      const t = (y - 18) / 16;
      const w = 2 + Math.max(0, Math.round(t * t * 3));
      boxSafe(g, Math.min(dx, dx + inDir * w), y, 4, Math.max(dx, dx + inDir * w), y, 7, P.crimsonDeep, 'silk');
    }
    boxSafe(g, dx - 1, 18, 3, dx + 2, 19, 8, P.goldEmbroidery, 'fabric');
  }

  // --- Tufted crimson-and-cream fleece bolster cushion (y = 8..16) ---
  // Thick U-shaped plush crimson velvet bolster hugging back, left & right sides
  for (let z = 6; z <= 31; z += 1) {
    for (let x = 6; x <= 31; x += 1) {
      const isBack = z <= 12;
      const isSide = x <= 11 || x >= 26;
      if (isBack || isSide) {
        const edgeDist = Math.min(
          Math.abs(x - 6),
          Math.abs(31 - x),
          Math.abs(z - 6),
          isBack ? Math.abs(12 - z) : 99
        );
        const hBol = 13 + (edgeDist >= 1 && edgeDist <= 2 ? 2 : 0) + (z > 28 ? -1 : 0);
        for (let y = 8; y <= hBol; y += 1) {
          const isTuft = y === hBol && ((x + z) % 6 === 0);
          setSafe(g, x, y, z, isTuft ? P.crimsonDeep : (y === hBol ? P.crimsonBright : P.crimsonVelvet), 'silk');
        }
      }
    }
  }
  // Gold corded piping around front bolster lip
  boxSafe(g, 6, 12, 31, 11, 13, 31, P.goldEmbroidery, 'fabric');
  boxSafe(g, 26, 12, 31, 31, 13, 31, P.goldEmbroidery, 'fabric');

  // Cozy wavy cream fleece sleeping mat nested deeply inside the velvet bolster
  for (let z = 12; z <= 33; z += 1) {
    for (let x = 11; x <= 26; x += 1) {
      const lump = Math.round(Math.sin((x - 11) * 0.45) * Math.sin((z - 12) * 0.35) * 0.9);
      const yTop = 11 + Math.max(0, lump);
      for (let y = 8; y <= yTop; y += 1) {
        const tuft = hash3(x, y, z, 307);
        const fleeceFn = tuft > 0.72 ? P.fleeceTuft : (y === yTop ? P.fleeceCream : P.fleeceOat);
        setSafe(g, x, y, z, fleeceFn, 'fur');
      }
    }
  }

  // --- Woven crimson-and-cream chew-rope bone toy resting on fleece front ---
  // Even-aligned 2x2 knotted ends so it stays solid & cute at LOD1!
  boxSafe(g, 14, 12, 26, 23, 13, 27, (x, y, z) => (
    ((x + z) & 1) === 0 ? P.ivoryLinen(x, y, z) : P.pennantCrimson(x, y, z)
  ), 'fabric');
  // Plump braided rope knots on both ends
  boxSafe(g, 12, 12, 24, 15, 13, 29, (x, y, z) => (
    ((x + y + z) & 1) === 0 ? P.pennantCrimson(x, y, z) : P.ivoryLinen(x, y, z)
  ), 'fabric');
  boxSafe(g, 22, 12, 24, 25, 13, 29, (x, y, z) => (
    ((x + y + z) & 1) === 0 ? P.ivoryLinen(x, y, z) : P.pennantCrimson(x, y, z)
  ), 'fabric');

  // --- Attached carved dark-oak side feeding tray station (x = 36..49, z = 8..31) ---
  // Joined cleanly to right bedframe side rail (x = 35..36) and grounded at y = 0..1!
  boxSafe(g, 36, 0, 8, 49, 1, 31, P.oakDarkXZ, 'timber');
  boxSafe(g, 36, 2, 8, 49, 5, 31, P.oakTrim, 'timber');
  // Recessed iron corner brackets & tiny decorative brass bone rivet on tray front
  boxSafe(g, 48, 0, 8, 49, 5, 9, P.ironDark, 'iron');
  boxSafe(g, 48, 0, 30, 49, 5, 31, P.ironDark, 'iron');
  boxSafe(g, 41, 3, 31, 44, 4, 31, P.brass, 'brass');
  // Raised oak spill lip around tray perimeter
  boxSafe(g, 36, 6, 8, 49, 7, 9, P.oakDarkXY, 'timber');
  boxSafe(g, 36, 6, 30, 49, 7, 31, P.oakDarkXY, 'timber');
  boxSafe(g, 48, 6, 8, 49, 7, 31, P.oakDarkZY, 'timber');

  // --- Pair of dry glazed stoneware bowls (dryShell style, ZERO static fluids!) ---
  // Rear bowl: Cobalt-rimmed glazed stoneware drink bowl (completely dry hollow interior!)
  drawDryStonewareBowl(g, 42, 6, 14, 4.4, 5, P.glazeCobalt, P.glazeCobaltRim, P.glazeStonewareIn, P);
  // Front bowl: Warm ivory-cream stoneware food bowl (completely dry hollow interior!)
  drawDryStonewareBowl(g, 42, 6, 24, 4.4, 5, P.glazeStoneware, P.glazeIvory, P.glazeStonewareIn, P);

  return finishRoyalProp(id, g, ctx);
}
