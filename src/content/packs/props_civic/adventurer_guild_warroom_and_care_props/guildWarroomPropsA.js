/**
 * @file src/content/packs/props_civic/adventurer_guild_warroom_and_care_props/guildWarroomPropsA.js
 * Pure-JS 0.025m micro-voxel sculptors for adventurer guild war-room & care props 1-3:
 *   1. gld_morningstar_heraldry_tapestry_stand   [kingdom_morningstar, decor]
 *   2. gld_ironthorn_whetstone_armor_bench       [marches_ironthorn, workbench_anvil]
 *   3. gld_copperanvil_tactical_siege_sandtable  [commonwealth_copperanvil, dining_table]
 *
 * Every asset is grounded at minY === 0, 6-connected with rawPruned === 0 at LOD0, LOD1,
 * and downsampled LOD1 grid, even-aligned for 0.000% bounds drift, drawCalls <= 12,
 * zero static fluids, zero matte fallback, and emissive_rune surviving LOD0 & LOD1.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawEvenArcXY,
  drawEvenArcZY,
  drawEvenColumn,
  drawEvenOctagonRing,
  drawEvenOctagonSlab,
  drawEvenTube,
  finishGuildWarroomProp,
  hash2,
  makeGuildGrid,
  makeGuildPalettes,
  setSafe,
  stampEven2,
} from './guildWarroomCraftHelpers.js';

// Helper: carved heraldic heater shield centered at (cx, yBottom..yTop) mounted on +Z or -Z face
function drawHeaterShield(g, P, cx, yBottom, zMount, opts = {}) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const by = Math.floor(Math.round(yBottom) / 2) * 2;
  const bz = Math.floor(Math.round(zMount) / 2) * 2;
  const fieldCol = opts.fieldCol ?? P.royalAzure;
  const chargeCol = opts.chargeCol ?? P.brassBright;
  const rimCol = opts.rimCol ?? P.forgedSteelHi;
  const pattern = opts.pattern ?? 'chevron';
  const zBack = bz;
  const zFace = bz + 2;

  // Tapered steel backing plate + outer armor rim (height 24 voxels, width 16 voxels)
  for (let row = 0; row < 24; row += 2) {
    let halfW = 6;
    if (row === 0) halfW = 0;
    else if (row === 2) halfW = 2;
    else if (row <= 6) halfW = 4;
    else halfW = 6;

    const x0 = bx - halfW;
    const x1 = bx + halfW + 1;
    const y0 = by + row;
    const y1 = y0 + 1;
    // Steel shell & backing
    boxSafe(g, x0, y0, zBack, x1, y1, zBack + 1, P.darkIronDeep, 'iron');
    boxSafe(g, x0, y0, zFace, x1, y1, zFace + 1, rimCol, 'forged_metal');

    // Inset enamel/silk heraldic face inside rim
    if (row >= 4 && row <= 20) {
      const ix0 = x0 + 2;
      const ix1 = x1 - 2;
      if (ix0 <= ix1) {
        boxSafe(g, ix0, y0, zFace, ix1, y1, zFace + 1, fieldCol, 'silk');
      }
    }
  }

  // Brass corner rivets around rim
  boxSafe(g, bx - 6, by + 22, zFace + 1, bx - 5, by + 23, zFace + 1, P.brassBright, 'brass');
  boxSafe(g, bx + 6, by + 22, zFace + 1, bx + 7, by + 23, zFace + 1, P.brassBright, 'brass');
  boxSafe(g, bx, by + 2, zFace + 1, bx + 1, by + 3, zFace + 1, P.brassBright, 'brass');

  // Distinct medieval charge motif
  if (pattern === 'chevron') {
    // Inverted gold chevron + three small roundels
    boxSafe(g, bx - 4, by + 10, zFace, bx - 3, by + 11, zFace + 1, chargeCol, 'brass');
    boxSafe(g, bx - 2, by + 12, zFace, bx - 1, by + 13, zFace + 1, chargeCol, 'brass');
    boxSafe(g, bx, by + 14, zFace, bx + 1, by + 15, zFace + 1, chargeCol, 'brass');
    boxSafe(g, bx + 2, by + 12, zFace, bx + 3, by + 13, zFace + 1, chargeCol, 'brass');
    boxSafe(g, bx + 4, by + 10, zFace, bx + 5, by + 11, zFace + 1, chargeCol, 'brass');
    // Central raised brass shield boss
    boxSafe(g, bx, by + 14, zFace + 1, bx + 1, by + 15, zFace + 1, P.brassBright, 'brass');
    boxSafe(g, bx - 4, by + 18, zFace, bx - 3, by + 19, zFace + 1, P.ivoryCloth, 'silk');
    boxSafe(g, bx + 4, by + 18, zFace, bx + 5, by + 19, zFace + 1, P.ivoryCloth, 'silk');
  } else {
    // Crossed Morningstar guild cross & central gold umbo boss
    boxSafe(g, bx, by + 6, zFace, bx + 1, by + 20, zFace + 1, chargeCol, 'brass');
    boxSafe(g, bx - 4, by + 14, zFace, bx + 5, by + 15, zFace + 1, chargeCol, 'brass');
    boxSafe(g, bx - 2, by + 12, zFace, bx + 3, by + 17, zFace + 1, P.brassDark, 'brass');
    boxSafe(g, bx, by + 14, zFace + 1, bx + 1, by + 15, zFace + 1, P.brassBright, 'brass');
  }

  // Rear dark-iron strap handle for clean back elevation craft
  boxSafe(g, bx - 4, by + 14, zBack, bx + 5, by + 15, zBack, P.darkIron, 'iron');
  boxSafe(g, bx - 2, by + 10, zBack, bx - 1, by + 17, zBack, P.brassDark, 'brass');
  boxSafe(g, bx + 2, by + 10, zBack, bx + 3, by + 17, zBack, P.brassDark, 'brass');
}

// Helper: grounded brass floor sconce lantern reaching exact outer z edges
function drawFloorSconce(g, P, cx, cz) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  // Wide stepped octagonal brass base grounded solidly at y=0..3
  drawEvenOctagonSlab(g, bx, 0, 1, bz, 4, 4, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, bx, 2, 3, bz, 4, 4, P.brass, 'brass');
  // Fluted brass pedestal stem (y=4..25)
  drawEvenColumn(g, bx, 4, 25, bz, P.brass, 'brass');
  boxSafe(g, bx - 2, 10, bz - 2, bx + 3, 11, bz + 3, P.brassDark, 'brass');
  boxSafe(g, bx - 2, 20, bz - 2, bx + 3, 21, bz + 3, P.brassBright, 'brass');
  // Wide drip-pan lantern gallery tray (y=26..27)
  boxSafe(g, bx - 4, 26, bz - 4, bx + 5, 27, bz + 5, P.brassDark, 'brass');
  boxSafe(g, bx - 4, 28, bz - 4, bx + 5, 29, bz + 5, P.brassBright, 'brass');
  // Bright 4x4x6 even-aligned warm golden emissive_rune core (100% LOD1 survival!)
  boxSafe(g, bx - 2, 30, bz - 2, bx + 1, 35, bz + 1, P.sconceAmberGlow, 'emissive_rune');
  // Corner protective brass lantern cage posts & clear glass panes
  for (const dx of [-4, 4]) {
    for (const dz of [-4, 4]) {
      boxSafe(g, bx + dx, 30, bz + dz, bx + dx + 1, 37, bz + dz + 1, P.brassDark, 'brass');
    }
  }
  boxSafe(g, bx - 2, 30, bz + 4, bx + 1, 35, bz + 5, P.clearGlass, 'glass');
  boxSafe(g, bx - 2, 30, bz - 4, bx + 1, 35, bz - 3, P.clearGlass, 'glass');
  boxSafe(g, bx + 4, 30, bz - 2, bx + 5, 35, bz + 1, P.clearGlass, 'glass');
  boxSafe(g, bx - 4, 30, bz - 2, bx - 3, 35, bz + 1, P.clearGlass, 'glass');
  // Re-stamp emissive core cleanly inside open cage
  boxSafe(g, bx - 2, 30, bz - 2, bx + 1, 35, bz + 1, P.sconceAmberGlow, 'emissive_rune');
  // Stepped domed brass chimney hood & spire finial (y=36..43)
  boxSafe(g, bx - 4, 36, bz - 4, bx + 5, 37, bz + 5, P.brass, 'brass');
  boxSafe(g, bx - 2, 38, bz - 2, bx + 3, 39, bz + 3, P.brassBright, 'brass');
  boxSafe(g, bx, 40, bz, bx + 1, 43, bz + 1, P.brassBright, 'brass');
}

// ============================================================================
// 1. gld_morningstar_heraldry_tapestry_stand (kingdom_morningstar)
//    Carved oak ceremonial guild banner-frame displaying a draped crimson-and-
//    gold sunburst coat-of-arms tapestry, flanked by two mounted heater shields
//    and glowing brass floor sconces (emissive_rune).
//    Grid: 92 x 96 x 40 @ 0.025m -> 2.30m W x 2.40m H x 1.00m D (0.000% drift)
// ============================================================================
export function buildMorningstarHeraldryTapestryStand(ctx = {}) {
  const id = 'gld_morningstar_heraldry_tapestry_stand';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain',
    'forged_metal', 'glass', 'iron', 'silk', 'timber',
  ];
  const g = makeGuildGrid(92, 96, 40, mats);
  const P = makeGuildPalettes();

  // --- Dressed Limestone Ballast Plinth & Carved Oak Sled Feet (y=0..11) ---
  // Left & right sled feet spanning full z=0..39 for exact 0.000% depth!
  for (const [fx, ox] of [[10, 8], [72, 70]]) {
    // Limestone plinth anchor blocks grounded cleanly at y=0..3
    boxSafe(g, ox, 0, 0, ox + 13, 3, 39, P.limestoneXZ, 'ashlar');
    boxSafe(g, ox, 0, 0, ox + 13, 1, 39, P.limestoneDark, 'ashlar');
    // Carved oak stepped trestle runner (y=4..7)
    boxSafe(g, fx, 4, 2, fx + 9, 7, 37, P.oakXY, 'timber');
    boxSafe(g, fx, 4, 2, fx + 9, 5, 3, P.endgrainOak, 'endgrain');
    boxSafe(g, fx, 4, 36, fx + 9, 5, 37, P.endgrainOak, 'endgrain');
    // Brass runner toe-caps & anchor bolts
    boxSafe(g, fx, 4, 2, fx + 9, 7, 3, P.brassDark, 'brass');
    boxSafe(g, fx, 4, 36, fx + 9, 7, 37, P.brassDark, 'brass');
    boxSafe(g, fx + 2, 8, 12, fx + 7, 11, 27, P.oakDeep, 'timber');
  }
  // Low continuous limestone step bridge & carved oak stretcher beam tying both feet
  boxSafe(g, 18, 0, 14, 73, 3, 25, P.limestoneXY, 'ashlar');
  boxSafe(g, 18, 4, 16, 73, 7, 23, P.oakXZ, 'timber');
  boxSafe(g, 20, 8, 18, 71, 9, 21, P.oakDeep, 'timber');
  // Forged-iron center brace strap & floor gussets
  boxSafe(g, 42, 4, 14, 49, 9, 25, P.darkIron, 'iron');
  boxSafe(g, 44, 6, 14, 47, 7, 25, P.brassBright, 'brass');

  // --- Twin Fluted Carved Oak Main Uprights (y=6..87) ---
  for (const px of [12, 74]) {
    boxSafe(g, px, 6, 16, px + 5, 85, 23, P.oakZY, 'timber');
    // Recessed vertical flute panels on front/rear faces
    boxSafe(g, px + 2, 16, 16, px + 3, 75, 16, P.oakDeep, 'timber');
    boxSafe(g, px + 2, 16, 23, px + 3, 75, 23, P.oakDeep, 'timber');
    // Brass molding collars banding each pillar
    for (const ry of [12, 34, 68, 80]) {
      boxSafe(g, px, ry, 16, px + 5, ry + 1, 23, P.brass, 'brass');
    }
    // Fore & aft curved oak stabilizing knee-braces locking uprights into sled feet
    drawEvenTube(g, [[px + 2, 22, 16], [px + 2, 16, 10], [px + 2, 8, 6]], P.oakHi, 'timber');
    drawEvenTube(g, [[px + 2, 22, 24], [px + 2, 16, 30], [px + 2, 8, 34]], P.oakHi, 'timber');
    // Gilded spear-tip pillar finials (y=86..91)
    boxSafe(g, px, 86, 16, px + 5, 87, 23, P.brassDark, 'brass');
    boxSafe(g, px + 2, 88, 18, px + 3, 91, 21, P.brassBright, 'brass');
  }
  // Upper inward-curving carved oak scroll corbels bracing the banner crossbar
  drawEvenTube(g, [[16, 68, 18], [22, 74, 18], [26, 78, 18]], P.oakHi, 'timber');
  drawEvenTube(g, [[74, 68, 18], [68, 74, 18], [64, 78, 18]], P.oakHi, 'timber');

  // --- Arched Guild Banner Cornice Crossbar & Sunburst Pediment (y=76..95) ---
  // Heavy carved oak main lintel spanning full x=10..81
  boxSafe(g, 10, 78, 14, 81, 83, 25, P.oakXY, 'timber');
  boxSafe(g, 10, 78, 24, 81, 79, 25, P.oakDeep, 'timber');
  boxSafe(g, 10, 78, 14, 81, 79, 15, P.oakDeep, 'timber');
  // Exposed timber endgrain ends
  boxSafe(g, 10, 78, 16, 11, 83, 23, P.endgrainOak, 'endgrain');
  boxSafe(g, 80, 78, 16, 81, 83, 23, P.endgrainOak, 'endgrain');
  // Forged-iron cornice straps & brass rosettes along crossbar
  for (const sx of [20, 44, 70]) {
    boxSafe(g, sx, 78, 14, sx + 1, 83, 25, P.darkIron, 'iron');
    boxSafe(g, sx, 80, 25, sx + 1, 81, 25, P.brassBright, 'brass');
    boxSafe(g, sx, 80, 14, sx + 1, 81, 14, P.brassBright, 'brass');
  }
  // Stepped arched gable pediment crest peaking cleanly at y=95 (exact 2.40m!)
  boxSafe(g, 24, 84, 16, 67, 87, 23, P.oakXY, 'timber');
  boxSafe(g, 32, 88, 16, 59, 91, 23, P.oakHi, 'timber');
  boxSafe(g, 38, 92, 18, 53, 93, 21, P.oakXY, 'timber');
  // Radiant gilded Morningstar brass sunburst crest finial at crown (y=86..95!)
  boxSafe(g, 40, 84, 18, 51, 91, 21, P.brass, 'brass');
  boxSafe(g, 42, 86, 16, 49, 93, 23, P.brassBright, 'brass');
  boxSafe(g, 44, 92, 18, 47, 95, 21, P.brassBright, 'brass');
  boxSafe(g, 36, 88, 19, 39, 89, 20, P.brassBright, 'brass');
  boxSafe(g, 52, 88, 19, 55, 89, 20, P.brassBright, 'brass');
  // Central crimson heraldic gem cabochon on both front & rear crown
  boxSafe(g, 44, 86, 23, 47, 89, 23, P.crimsonSilkBright, 'silk');
  boxSafe(g, 44, 86, 16, 47, 89, 16, P.crimsonSilkBright, 'silk');

  // --- Horizontal Brass Suspension Rod & Forged Mounting Loops (y=74..77, z=18..21) ---
  boxSafe(g, 16, 76, 18, 75, 77, 21, P.brassBright, 'brass');
  // Forged iron brackets suspending tapestry rod directly beneath oak crossbar
  for (const hx of [22, 34, 46, 58, 68]) {
    boxSafe(g, hx, 74, 18, hx + 1, 79, 21, P.darkIron, 'iron');
    boxSafe(g, hx, 74, 21, hx + 1, 75, 21, P.brass, 'brass');
  }

  // --- Hero Draped Crimson-and-Gold Sunburst Guild Tapestry (x=20..71, y=16..75) ---
  // Subtle pleated 2-vox sinusoidal drapery ripples so cloth reads rich and alive
  const cxTap = 45.5;
  const cySun = 50;
  for (let x = 20; x <= 71; x += 2) {
    const wave = Math.round(Math.sin(((x - 20) / 52) * Math.PI * 6));
    const z0 = 18 + (wave > 0 ? 2 : 0);
    const z1 = z0 + 3;

    // Swallowtail bottom notch cutout shaping graceful 3-tab ceremonial hem
    let yLow = 20;
    const distFromCenter = Math.abs(x - cxTap);
    if (distFromCenter <= 5) yLow = 16;
    else if (distFromCenter <= 12) yLow = 22;
    else if (distFromCenter <= 19) yLow = 18;
    else yLow = 20;

    for (let y = yLow; y <= 75; y += 2) {
      const isOuterBorder = x === 20 || x === 70 || y === 74 || y === yLow;
      const isInnerTrim = x === 24 || x === 66 || y === 70 || y === yLow + 4;

      // Default deep crimson woven silk tapestry body
      let colFront = wave > 0 ? P.crimsonSilkBright : (wave < 0 ? P.crimsonSilkDeep : P.crimsonSilk);
      let colBack = wave > 0 ? P.crimsonSilk : P.crimsonSilkDeep;

      if (isOuterBorder) {
        colFront = P.goldSilk;
        colBack = P.goldSilk;
      } else if (isInnerTrim) {
        colFront = P.goldSilkBright;
        colBack = P.goldSilk;
      } else {
        // Heraldic 8-ray Morningstar Sunburst Coat-of-Arms centered at (45.5, 50)!
        const dx = x + 0.5 - cxTap;
        const dy = y + 0.5 - cySun;
        const r = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);

        // Central midnight-navy escutcheon shield halo behind blazing sunburst
        if (r <= 18 && r >= 14.5) {
          colFront = P.goldSilk;
          colBack = P.goldSilk;
        } else if (r < 14.5) {
          // 8 alternating golden solar rays radiating cleanly!
          const rayWave = Math.cos(angle * 8);
          if (r <= 6.2) {
            colFront = P.goldSilkBright;
            colBack = P.goldSilkBright;
          } else if (r <= 8.0) {
            colFront = P.ivoryCloth;
            colBack = P.goldSilk;
          } else if (rayWave > 0.35) {
            colFront = P.goldSilkBright;
            colBack = P.goldSilk;
          } else {
            colFront = P.royalAzure;
            colBack = P.midnightCloth;
          }
        }
        // Corner gold diamond stars in upper field
        if ((Math.abs(x - 28) <= 1 && Math.abs(y - 64) <= 1) ||
            (Math.abs(x - 62) <= 1 && Math.abs(y - 64) <= 1)) {
          colFront = P.goldSilkBright;
          colBack = P.goldSilk;
        }
      }

      // Solid 4-vox thick woven cloth core (front + rear damask face)
      boxSafe(g, x, y, z0, x + 1, y + 1, z0 + 1, colBack, 'silk');
      boxSafe(g, x, y, z0 + 2, x + 1, y + 1, z1, colFront, 'silk');
    }

    // Weighted brass hem tassels hanging on the 3 bottom points (solidly connected!)
    if (x === 22 || x === 34 || x === 44 || x === 46 || x === 56 || x === 68) {
      boxSafe(g, x, yLow - 2, z0 + 1, x + 1, yLow - 1, z0 + 2, P.brassBright, 'brass');
    }
  }
  // Subtle lower oak anti-curl stiffening batten bar across tapestry rear
  boxSafe(g, 20, 26, 16, 71, 27, 17, P.oakDeep, 'timber');
  boxSafe(g, 22, 26, 16, 23, 27, 17, P.brass, 'brass');
  boxSafe(g, 68, 26, 16, 69, 27, 17, P.brass, 'brass');

  // --- Two Flanking Mounted Heater Shields (spanning exact x=0..1 and x=90..91!) ---
  // Left forged-iron bracket arm locked into left oak upright (x=6..12)
  boxSafe(g, 6, 48, 18, 12, 51, 21, P.darkIron, 'iron');
  boxSafe(g, 6, 56, 18, 12, 59, 21, P.darkIron, 'iron');
  boxSafe(g, 4, 50, 18, 11, 61, 19, P.forgedSteelDark, 'forged_metal');
  // Shield extends outward cleanly to x=0..1 for exact 0.000% width!
  drawHeaterShield(g, P, 6, 42, 20, {
    fieldCol: P.royalAzure,
    chargeCol: P.brassBright,
    rimCol: P.forgedSteelHi,
    pattern: 'chevron',
  });
  boxSafe(g, 0, 56, 22, 1, 63, 23, P.forgedSteelHi, 'forged_metal');

  // Right forged-iron bracket arm locked into right oak upright (x=79..85)
  boxSafe(g, 79, 48, 18, 85, 51, 21, P.darkIron, 'iron');
  boxSafe(g, 79, 56, 18, 85, 59, 21, P.darkIron, 'iron');
  boxSafe(g, 80, 50, 18, 87, 61, 19, P.forgedSteelDark, 'forged_metal');
  // Shield extends outward cleanly to x=90..91 for exact 0.000% width!
  drawHeaterShield(g, P, 84, 42, 20, {
    fieldCol: P.crimsonSilkBright,
    chargeCol: P.brassBright,
    rimCol: P.forgedSteelHi,
    pattern: 'cross',
  });
  boxSafe(g, 90, 56, 22, 91, 63, 23, P.forgedSteelHi, 'forged_metal');

  // --- Twin Glowing Brass Floor Sconces Flanking the Front Step (y=0..43) ---
  drawFloorSconce(g, P, 10, 32);
  drawFloorSconce(g, P, 82, 32);
  // Subtle bronze floor tie-bar anchoring both sconces visually into limestone plinth
  boxSafe(g, 8, 2, 24, 13, 3, 33, P.brassDark, 'brass');
  boxSafe(g, 78, 2, 24, 83, 3, 33, P.brassDark, 'brass');

  return finishGuildWarroomProp(id, g, ctx);
}

// ============================================================================
// 2. gld_ironthorn_whetstone_armor_bench (marches_ironthorn)
//    Heavy frost-pine & dark-iron foot-treadle whetstone grinder and armor-
//    maintenance bench with DRY stone splash trough (ZERO static fluids!),
//    resting forged steel gauntlet, dry glass flask, and glowing forge
//    work-lamp (emissive_rune).
//    Grid: 84 x 68 x 44 @ 0.025m -> 2.10m W x 1.70m H x 1.10m D (0.000% drift)
// ============================================================================
export function buildIronthornWhetstoneArmorBench(ctx = {}) {
  const id = 'gld_ironthorn_whetstone_armor_bench';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'forged_metal', 'fur', 'glass', 'iron', 'stone', 'timber',
  ];
  const g = makeGuildGrid(84, 68, 44, mats);
  const P = makeGuildPalettes();

  // --- Grounded Dressed Slate-Ashlar Pad Feet & Heavy Frost-Pine Legs (y=0..33) ---
  const legPos = [[4, 4], [36, 4], [74, 4], [4, 34], [36, 34], [74, 34]];
  for (const [lx, lz] of legPos) {
    // Grounded slate pad footing (y=0..3)
    boxSafe(g, lx - 2, 0, lz - 2, lx + 7, 3, lz + 7, P.slateStoneXZ, 'ashlar');
    boxSafe(g, lx - 2, 0, lz - 2, lx + 7, 1, lz + 7, P.slateStoneXY, 'ashlar');
    // Chunky frost-pine post (y=4..31)
    boxSafe(g, lx, 4, lz, lx + 5, 31, lz + 5, P.frostPineZY, 'timber');
    // Forged dark-iron ankle straps & brass rivets
    boxSafe(g, lx, 4, lz, lx + 5, 7, lz + 5, P.darkIron, 'iron');
    boxSafe(g, lx, 24, lz, lx + 5, 25, lz + 5, P.forgedSteelDark, 'forged_metal');
    setSafe(g, lx, 6, lz + 5, P.brassBright, 'brass');
    setSafe(g, lx + 5, 6, lz, P.brassBright, 'brass');
  }
  // Ensure rear/front z extents touch z=0..1 and z=42..43 cleanly with foot anchor pads!
  boxSafe(g, 2, 0, 0, 9, 3, 1, P.slateStoneXY, 'ashlar');
  boxSafe(g, 72, 0, 0, 79, 3, 1, P.slateStoneXY, 'ashlar');
  boxSafe(g, 2, 0, 42, 9, 3, 43, P.slateStoneXY, 'ashlar');
  boxSafe(g, 72, 0, 42, 79, 3, 43, P.slateStoneXY, 'ashlar');

  // Heavy lower frost-pine stretcher beams & iron cross-ties
  boxSafe(g, 6, 8, 6, 77, 11, 9, P.frostPineDeep, 'timber');
  boxSafe(g, 6, 8, 34, 77, 11, 37, P.frostPineDeep, 'timber');
  boxSafe(g, 6, 8, 8, 9, 11, 35, P.frostPineXY, 'timber');
  boxSafe(g, 38, 8, 8, 41, 11, 35, P.frostPineXY, 'timber');
  boxSafe(g, 74, 8, 8, 77, 11, 35, P.frostPineXY, 'timber');

  // Lower right equipment storage shelf (x=40..75, y=10..13, z=8..35)
  boxSafe(g, 40, 10, 8, 75, 11, 35, P.frostPineXZ, 'timber');
  boxSafe(g, 40, 12, 8, 75, 13, 35, P.frostPineXY, 'timber');
  // Timber armor-maintenance tool crate with oiled leather straps
  boxSafe(g, 44, 14, 12, 61, 21, 27, P.frostPineDeep, 'timber');
  boxSafe(g, 44, 20, 12, 61, 21, 27, P.endgrainPine, 'endgrain');
  boxSafe(g, 48, 14, 12, 49, 21, 27, P.leatherDark, 'fur');
  boxSafe(g, 56, 14, 12, 57, 21, 27, P.leatherDark, 'fur');
  boxSafe(g, 50, 22, 18, 55, 23, 21, P.leatherWarm, 'fur');
  // Folded wool armor-buffing cloth stack beside crate
  boxSafe(g, 64, 14, 14, 73, 17, 25, P.buffWool, 'fabric');
  boxSafe(g, 66, 18, 16, 71, 19, 23, P.crimsonRibbon, 'fabric');

  // --- Mechanical Foot-Treadle Pedal & Pushrod Linkage (x=10..33, y=2..41) ---
  // Iron fulcrum brackets grounded at y=0..5
  boxSafe(g, 10, 0, 8, 13, 7, 13, P.darkIron, 'iron');
  boxSafe(g, 30, 0, 8, 33, 7, 13, P.darkIron, 'iron');
  boxSafe(g, 10, 4, 10, 33, 5, 11, P.forgedSteelDark, 'forged_metal');
  // Angled frost-pine treadle plank sloping up toward operator (+Z face!)
  // Step risers overlap vertically by 2 voxels on even boundaries for 6-connected LOD0/LOD1 continuity.
  for (let z = 12; z <= 38; z += 2) {
    const py = 4 + Math.floor((z - 12) / 6) * 2;
    const isStep = z > 12 && (z - 12) % 6 === 0;
    const yLo = isStep ? py - 2 : py;
    boxSafe(g, 12, yLo, z, 29, py + 1, z + 1, P.frostPineXZ, 'timber');
    boxSafe(g, 12, yLo, z, 13, py + 1, z + 1, P.darkIron, 'iron');
    boxSafe(g, 28, yLo, z, 29, py + 1, z + 1, P.darkIron, 'iron');
  }
  // Treadle footplate iron grip cleats
  boxSafe(g, 14, 12, 34, 27, 13, 39, P.forgedSteelDark, 'forged_metal');
  boxSafe(g, 16, 14, 36, 25, 14, 37, P.brassDark, 'brass');
  // Vertical forged-iron pushrod linking treadle to whetstone axle crank!
  drawEvenColumn(g, 28, 10, 39, 20, P.forgedSteel, 'forged_metal');
  boxSafe(g, 28, 10, 18, 29, 11, 21, P.brass, 'brass');

  // --- LEFT HERO: DRY Carved Stone Splash Trough & Sandstone Whetstone Wheel ---
  // Solid thick bottom & side walls framing a genuinely HOLLOW DRY trough cavity!
  boxSafe(g, 4, 22, 8, 39, 25, 35, P.slateStoneXZ, 'stone');
  boxSafe(g, 4, 26, 8, 39, 35, 35, P.slateStoneXY, 'stone');
  // Carve hollow interior basin leaving 4-vox thick stone walls (zero static liquids!)
  clearBoxSafe(g, 8, 26, 12, 35, 35, 31);
  // Damp-shaded bare stone floor inside dry trough (strictly 'stone' material!)
  boxSafe(g, 8, 26, 12, 35, 26, 31, P.slateWetLook, 'stone');
  // Iron trough corner banding straps & brass front drain plug boss
  boxSafe(g, 4, 28, 8, 39, 29, 9, P.darkIron, 'iron');
  boxSafe(g, 4, 28, 34, 39, 29, 35, P.darkIron, 'iron');
  boxSafe(g, 20, 26, 36, 23, 29, 37, P.brassDark, 'brass');
  boxSafe(g, 20, 26, 36, 23, 27, 37, P.brassBright, 'brass');

  // Forged-iron pillow-block bearing brackets welded to left & right trough rims (x=4..9, 34..39)
  for (const bx of [4, 34]) {
    boxSafe(g, bx, 36, 18, bx + 5, 43, 25, P.darkIron, 'iron');
    boxSafe(g, bx + 2, 38, 18, bx + 3, 41, 25, P.brass, 'brass');
  }
  // Full steel whetstone axle reaching exact x=0..1 on far left side!
  boxSafe(g, 0, 40, 20, 39, 41, 23, P.forgedSteelHi, 'forged_metal');
  boxSafe(g, 0, 38, 18, 1, 43, 25, P.darkIronDeep, 'iron');
  // Side offset hand-crank wheel handle on left axle end
  boxSafe(g, 2, 40, 22, 3, 47, 25, P.darkIron, 'iron');
  boxSafe(g, 0, 46, 26, 3, 49, 29, P.endgrainPine, 'endgrain');

  // Heavy circular sandstone whetstone wheel (radius 13 voxels, thickness 8 voxels!)
  // Centered at (x=18..25, y=41, z=21) -> bottom dips cleanly into hollow dry trough!
  for (let y = 28; y <= 55; y += 2) {
    for (let z = 8; z <= 35; z += 2) {
      const dist = Math.hypot(y - 41, z - 21);
      if (dist <= 13.0) {
        const edge = dist >= 10.5;
        const hub = dist <= 4.5;
        if (hub) {
          boxSafe(g, 16, y, z, 27, y + 1, z + 1, P.brassDark, 'brass');
        } else {
          boxSafe(
            g,
            18,
            y,
            z,
            25,
            y + 1,
            z + 1,
            edge ? P.whetstoneEdge : P.whetstoneBuff,
            'ashlar'
          );
        }
      }
    }
  }
  // Curved forged-iron rear splash guard arc & front angled blade-rest bracket
  drawEvenArcZY(g, 20, 41, 21, 16, 15, Math.PI * 0.48, Math.PI * 1.15, P.darkIron, 'iron', 24);
  drawEvenArcZY(g, 22, 41, 21, 16, 15, Math.PI * 0.48, Math.PI * 1.15, P.darkIronHi, 'iron', 24);
  // Front iron tool rest clamped onto trough lip
  boxSafe(g, 14, 36, 32, 29, 39, 35, P.forgedSteelDark, 'forged_metal');
  boxSafe(g, 16, 40, 32, 27, 41, 35, P.forgedSteelHi, 'forged_metal');

  // --- RIGHT HERO: Heavy Frost-Pine Armor-Maintenance Bench Top (x=40..83, y=30..35) ---
  boxSafe(g, 40, 30, 2, 83, 33, 41, P.frostPineXY, 'timber');
  boxSafe(g, 40, 34, 2, 83, 35, 41, P.frostPineXZ, 'timber');
  // Exposed endgrain front & side butcher-block edges
  boxSafe(g, 82, 30, 4, 83, 35, 39, P.endgrainPine, 'endgrain');
  boxSafe(g, 40, 32, 40, 81, 35, 41, P.endgrainPine, 'endgrain');
  // Heavy iron corner armor brackets & brass rivets
  boxSafe(g, 78, 30, 2, 83, 35, 7, P.darkIron, 'iron');
  boxSafe(g, 78, 30, 36, 83, 35, 41, P.darkIron, 'iron');
  boxSafe(g, 40, 30, 38, 43, 35, 41, P.darkIron, 'iron');

  // Front-right mounted forged-iron armor smith vise reaching exact z=42..43!
  boxSafe(g, 66, 26, 38, 75, 35, 43, P.darkIron, 'iron');
  boxSafe(g, 68, 32, 40, 73, 37, 43, P.forgedSteel, 'forged_metal');
  boxSafe(g, 62, 28, 42, 79, 29, 43, P.forgedSteelHi, 'forged_metal');

  // Draped dark oiled-leather smithing apron hung off front edge (x=46..57)
  boxSafe(g, 46, 18, 40, 57, 33, 41, P.leatherDark, 'fur');
  boxSafe(g, 48, 22, 40, 55, 31, 41, P.leatherWarm, 'fur');
  boxSafe(g, 46, 24, 40, 57, 25, 41, P.brass, 'brass');

  // Rear tool rail backsplash holding smithing files & leather strop paddle
  boxSafe(g, 42, 36, 2, 75, 47, 5, P.frostPineDeep, 'timber');
  boxSafe(g, 42, 46, 2, 75, 49, 5, P.frostPineXZ, 'timber');
  // Upright forged iron files & hammer tucked in rack
  boxSafe(g, 46, 36, 4, 47, 51, 5, P.forgedSteelHi, 'forged_metal');
  boxSafe(g, 46, 52, 4, 47, 55, 5, P.endgrainPine, 'endgrain');
  boxSafe(g, 52, 36, 4, 53, 49, 5, P.forgedSteel, 'forged_metal');
  boxSafe(g, 52, 50, 4, 53, 53, 5, P.endgrainPine, 'endgrain');
  // Leather razor strop hanging flat on rack
  boxSafe(g, 58, 36, 4, 63, 49, 5, P.leatherSaddle, 'fur');
  boxSafe(g, 60, 50, 4, 61, 51, 5, P.brassBright, 'brass');

  // --- Tabletop Hero Maintenance Props (y=36..49) ---
  // Oiled leather work mat protecting benchtop
  boxSafe(g, 42, 36, 12, 65, 36, 33, P.leatherEdge, 'fur');
  // 1. Resting Articulated Forged-Steel Gauntlet (cuff + wrist lames + curled fingers!)
  boxSafe(g, 44, 37, 16, 51, 41, 25, P.forgedSteel, 'forged_metal');
  boxSafe(g, 44, 37, 16, 45, 41, 25, P.leatherWarm, 'fur'); // padded inner cuff rim
  boxSafe(g, 52, 37, 16, 55, 42, 25, P.forgedSteelHi, 'forged_metal'); // knuckle dome plate
  boxSafe(g, 52, 42, 16, 55, 42, 25, P.brassBright, 'brass'); // brass knuckle ridge!
  // Four distinct curled plate fingers & thumb
  for (const fz of [16, 18, 20, 22]) {
    boxSafe(g, 56, 37, fz, 61, 39, fz + 1, P.forgedSteelHi, 'forged_metal');
  }
  boxSafe(g, 54, 37, 26, 59, 39, 27, P.forgedSteel, 'forged_metal');

  // Buffing cloth rag & small dual-grit honing stone beside gauntlet
  boxSafe(g, 44, 37, 28, 51, 38, 33, P.buffWool, 'fabric');
  boxSafe(g, 54, 37, 29, 63, 39, 32, P.honingBrick, 'ashlar');

  // 2. Faceted Amber-Glass Lubricant Flask (dry blown-glass shell + cork stopper!)
  boxSafe(g, 66, 36, 18, 71, 43, 23, P.amberGlass, 'glass');
  boxSafe(g, 66, 38, 23, 71, 40, 23, P.buffWool, 'fabric'); // parchment flask label
  boxSafe(g, 68, 44, 20, 69, 45, 21, P.clearGlass, 'glass');
  boxSafe(g, 68, 46, 20, 69, 47, 21, P.endgrainPine, 'endgrain'); // cork plug
  // Small brass tallow grease pot with lid
  drawEvenOctagonSlab(g, 68, 36, 39, 30, 3, 3, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, 68, 40, 41, 30, 2, 2, P.brassBright, 'brass');

  // --- Glowing Forged-Iron Gooseneck Work-Lamp (y=36..67 exact 1.70m peak!) ---
  // Heavy iron clamp base bolted solidly onto rear-right corner (x=76..83, z=4..11)
  boxSafe(g, 76, 36, 4, 83, 39, 11, P.darkIron, 'iron');
  boxSafe(g, 78, 40, 6, 81, 61, 9, P.forgedSteelDark, 'forged_metal');
  boxSafe(g, 76, 52, 4, 83, 53, 11, P.brass, 'brass');
  // Arched riveted iron gooseneck bracket curving over bench peaking at y=67!
  drawEvenTube(g, [
    [78, 60, 6],
    [78, 64, 10],
    [74, 66, 14],
    [70, 64, 18],
    [70, 60, 18],
  ], P.darkIronHi, 'iron');
  // Flared brass shade crown cap welded directly under gooseneck (y=58..59)
  drawEvenOctagonSlab(g, 70, 58, 59, 18, 5, 5, P.brassDark, 'brass');
  boxSafe(g, 68, 60, 16, 73, 61, 21, P.brassBright, 'brass');
  // Bright 4x4x6 even-aligned warm-orange forge work-lamp core (100% LOD1 survival!)
  boxSafe(g, 68, 50, 16, 71, 57, 19, P.forgeOrangeGlow, 'emissive_rune');
  // Corner protective dark-iron cage bars & clear glass lantern side beads
  for (const [cx, cz] of [[66, 14], [74, 14], [66, 22], [74, 22]]) {
    boxSafe(g, cx, 48, cz, cx + 1, 57, cz + 1, P.darkIron, 'iron');
  }
  boxSafe(g, 66, 48, 14, 75, 49, 23, P.darkIronDeep, 'iron');
  clearBoxSafe(g, 68, 50, 16, 71, 55, 19);
  boxSafe(g, 68, 50, 16, 71, 57, 19, P.forgeOrangeGlow, 'emissive_rune');
  boxSafe(g, 68, 50, 22, 71, 55, 23, P.clearGlass, 'glass');
  boxSafe(g, 68, 50, 14, 71, 55, 15, P.clearGlass, 'glass');
  boxSafe(g, 74, 50, 16, 75, 55, 19, P.clearGlass, 'glass');
  boxSafe(g, 66, 50, 16, 67, 55, 19, P.clearGlass, 'glass');
  // Lower brass reflector tray base locked cleanly at y=48..49
  boxSafe(g, 66, 48, 14, 75, 49, 15, P.brass, 'brass');
  boxSafe(g, 66, 48, 22, 75, 49, 23, P.brass, 'brass');

  return finishGuildWarroomProp(id, g, ctx);
}

// ============================================================================
// 3. gld_copperanvil_tactical_siege_sandtable (commonwealth_copperanvil)
//    Octagonal bronze-bound dwarven war-room tactical map table holding
//    miniature carved limestone fortress towers, dry canyon terrain, brass
//    compass calipers, crimson/cobalt lacquered army pawns, and glowing amber
//    objective beacons (emissive_rune).
//    Grid: 88 x 60 x 88 @ 0.025m -> 2.20m W x 1.50m H x 2.20m D (0.000% drift)
// ============================================================================
export function buildCopperanvilTacticalSiegeSandtable(ctx = {}) {
  const id = 'gld_copperanvil_tactical_siege_sandtable';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'forged_metal', 'glaze', 'iron', 'sand', 'stone', 'tile', 'timber',
  ];
  const g = makeGuildGrid(88, 60, 88, mats);
  const P = makeGuildPalettes();
  const cx = 42;
  const cz = 42;

  // --- Monumental Octagonal Basalt Pedestal & Splayed Dragon-Knee Buttress Legs (y=0..29) ---
  // Broad stepped stone floor ring anchored at y=0..3
  drawEvenOctagonSlab(g, cx, 0, 1, cz, 30, 30, P.basaltXZ, 'stone');
  drawEvenOctagonSlab(g, cx, 2, 3, cz, 26, 26, P.basaltXY, 'ashlar');
  // Four far-reaching forged-iron foot claws touching exact outer W/D bounds (0..1 and 86..87)!
  boxSafe(g, 0, 0, 40, 20, 3, 47, P.darkIron, 'iron');
  boxSafe(g, 68, 0, 40, 87, 3, 47, P.darkIron, 'iron');
  boxSafe(g, 40, 0, 0, 47, 3, 20, P.darkIron, 'iron');
  boxSafe(g, 40, 0, 68, 47, 3, 87, P.darkIron, 'iron');
  for (const [fx, fz] of [[0, 42], [86, 42], [42, 0], [42, 86]]) {
    stampEven2(g, fx, 2, fz, P.brassBright, 'brass');
  }

  // Heavy central octagonal bronze-banded drum column (y=4..27)
  drawEvenOctagonSlab(g, cx, 4, 27, cz, 16, 16, P.walnutXY, 'timber');
  drawEvenOctagonRing(g, cx, 8, 9, cz, 18, 18, 2, P.bronze, 'brass');
  drawEvenOctagonRing(g, cx, 22, 23, cz, 18, 18, 2, P.bronzeHi, 'brass');
  // Lower octagonal scroll-storage shelf (y=10..11) holding tied map rolls!
  drawEvenOctagonRing(g, cx, 10, 11, cz, 28, 28, 12, P.walnutXZ, 'timber');
  // Rolled tactical parchment scrolls nested on lower shelf
  for (const [sx, sz, alongX] of [[24, 40, false], [58, 40, false], [38, 24, true], [38, 58, true]]) {
    if (alongX) {
      boxSafe(g, sx, 12, sz, sx + 11, 15, sz + 3, P.parchment, 'fabric');
      boxSafe(g, sx + 4, 12, sz, sx + 5, 15, sz + 3, P.crimsonRibbon, 'fabric');
    } else {
      boxSafe(g, sx, 12, sz, sx + 3, 15, sz + 11, P.parchment, 'fabric');
      boxSafe(g, sx, 12, sz + 4, sx + 3, 15, sz + 5, P.crimsonRibbon, 'fabric');
    }
  }
  // 4 sweeping buttressed walnut & forged-iron knee-truss legs bracing the wide octagon rim
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dx, dz] of dirs) {
    drawEvenTube(g, [
      [cx + dx * 32, 2, cz + dz * 32],
      [cx + dx * 30, 10, cz + dz * 30],
      [cx + dx * 34, 18, cz + dz * 34],
      [cx + dx * 38, 26, cz + dz * 38],
    ], P.walnutZY, 'timber');
    // Outer forged-iron spline strap hugging each buttress leg
    drawEvenTube(g, [
      [cx + dx * 34, 4, cz + dz * 34],
      [cx + dx * 32, 12, cz + dz * 32],
      [cx + dx * 36, 20, cz + dz * 36],
      [cx + dx * 40, 26, cz + dz * 40],
    ], P.forgedSteelDark, 'forged_metal');
    // Recessed brass dwarf clan relief plaque on each cardinal pedestal face
    boxSafe(
      g,
      cx + dx * 16 - (dz ? 4 : 0),
      14,
      cz + dz * 16 - (dx ? 4 : 0),
      cx + dx * 16 + (dz ? 5 : 1),
      19,
      cz + dz * 16 + (dx ? 5 : 1),
      P.brass,
      'brass'
    );
  }
  // Diagonal secondary buttress struts anchoring the chamfered corners!
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    drawEvenTube(g, [
      [cx + sx * 18, 4, cz + sz * 18],
      [cx + sx * 22, 14, cz + sz * 22],
      [cx + sx * 26, 26, cz + sz * 26],
    ], P.bronzeDark, 'brass');
  }

  // --- Monumental Octagonal Bronze-Bound War Table Basin (y=26..37) ---
  drawEvenOctagonSlab(g, cx, 26, 33, cz, 40, 40, P.walnutXY, 'timber');
  // Outer bronze apron armor band wrapping all 8 octagon facets!
  drawEvenOctagonRing(g, cx, 26, 31, cz, 42, 42, 4, P.bronze, 'brass');
  drawEvenOctagonRing(g, cx, 32, 33, cz, 42, 42, 4, P.bronzeHi, 'brass');
  // Wide flat bronze-trimmed commanders' rim ledge (y=34..37)
  drawEvenOctagonRing(g, cx, 34, 37, cz, 42, 42, 6, P.walnutXZ, 'timber');
  drawEvenOctagonRing(g, cx, 36, 37, cz, 42, 42, 2, P.brassBright, 'brass');
  // Exposed timber endgrain accents around apron notches
  for (const [ex, ez] of [[cx, 2], [cx, 82], [2, cz], [82, cz]]) {
    stampEven2(g, ex, 34, ez, P.endgrainWalnut, 'endgrain');
  }
  // Pinned parchment battle-order sheets clipped on cardinal bevel rim ledges
  boxSafe(g, 34, 36, 76, 51, 38, 81, P.parchment, 'fabric');
  boxSafe(g, 36, 38, 78, 49, 38, 79, P.parchmentEdge, 'fabric');
  boxSafe(g, 42, 38, 76, 43, 38, 77, P.brassBright, 'brass');
  boxSafe(g, 34, 36, 4, 51, 38, 9, P.parchment, 'fabric');
  boxSafe(g, 42, 38, 8, 43, 38, 9, P.brassBright, 'brass');

  // --- Miniature Sculpted Terracotta Canyon & Dry Sandbed Diorama (y=34..43) ---
  // Base recessed parched sandy canyon floor (ZERO static liquids!)
  drawEvenOctagonSlab(g, cx, 34, 35, cz, 36, 36, P.sandBed, 'sand');
  for (let z = 10; z <= 74; z += 2) {
    for (let x = 10; x <= 74; x += 2) {
      const nx = Math.abs(x - cx) / 36;
      const nz = Math.abs(z - cz) / 36;
      if (nx > 1.0 || nz > 1.0 || nx + nz > 1.44) continue;

      // Diagonal dry terracotta canyon ravine running SW -> NE!
      const gorgeDist = Math.abs((x + z) - 86 + Math.sin(x * 0.14) * 5);
      // NW fortress plateau vs SE siege camp highland
      const nwFactor = Math.max(0, 1 - Math.hypot(x - 26, z - 26) / 24);
      const seFactor = Math.max(0, 1 - Math.hypot(x - 60, z - 60) / 22);

      if (gorgeDist < 5.5) {
        boxSafe(g, x, 34, z, x + 1, 34, z + 1, P.sandGorge, 'sand');
      } else if (nwFactor > 0.25) {
        const yTop = nwFactor > 0.55 ? 41 : 39;
        boxSafe(g, x, 36, z, x + 1, yTop - 2, z + 1, P.canyonTerraDark, 'tile');
        boxSafe(g, x, yTop - 1, z, x + 1, yTop, z + 1, yTop >= 41 ? P.sandHighland : P.canyonTerra, 'sand');
      } else if (seFactor > 0.3) {
        const yTop = seFactor > 0.6 ? 39 : 37;
        boxSafe(g, x, 36, z, x + 1, yTop - 1, z + 1, P.canyonTerra, 'tile');
        boxSafe(g, x, yTop, z, x + 1, yTop, z + 1, P.sandHighland, 'sand');
      } else if (hash2(x, z, 311) > 0.72 && gorgeDist > 9) {
        boxSafe(g, x, 36, z, x + 1, 37, z + 1, P.canyonTerraRim, 'tile');
      }
    }
  }

  // Miniature arched dressed-stone canyon bridge spanning the dry ravine (x=36..50, z=36..50)
  boxSafe(g, 38, 36, 38, 49, 37, 49, P.basaltXY, 'stone');
  boxSafe(g, 36, 38, 38, 51, 39, 47, P.fortressLime, 'ashlar');
  clearBoxSafe(g, 42, 36, 40, 45, 37, 45); // open dry bridge arch underneath!
  boxSafe(g, 38, 40, 38, 49, 40, 39, P.fortressLimeDark, 'ashlar');
  boxSafe(g, 38, 40, 46, 49, 40, 47, P.fortressLimeDark, 'ashlar');

  // --- NW HERO: Miniature Carved Limestone Fortress Keep & Bastion Towers (y=40..59!) ---
  // Outer crenellated fortress curtain walls perched solidly on NW plateau
  boxSafe(g, 18, 40, 18, 39, 45, 37, P.fortressLime, 'ashlar');
  clearBoxSafe(g, 22, 42, 22, 35, 45, 33); // open inner bailey courtyard!
  // 4 corner round/octagonal bastion turrets with slate-blue pyramidal tile roofs
  for (const [tx, tz] of [[18, 18], [36, 18], [18, 36], [36, 36]]) {
    boxSafe(g, tx, 40, tz, tx + 3, 49, tz + 3, P.fortressLimeDark, 'ashlar');
    boxSafe(g, tx, 50, tz, tx + 3, 51, tz + 3, P.fortressRoof, 'tile');
    stampEven2(g, tx + 1, 52, tz + 1, P.fortressRoof, 'tile');
  }
  // Towering Central Citadel Keep peaking cleanly at y=58..59 (exact 1.50m height!)
  boxSafe(g, 24, 42, 24, 33, 53, 31, P.fortressLime, 'ashlar');
  boxSafe(g, 24, 52, 24, 33, 53, 31, P.fortressLimeDark, 'ashlar');
  boxSafe(g, 26, 54, 26, 31, 55, 29, P.fortressRoof, 'tile');
  boxSafe(g, 28, 56, 28, 29, 57, 27, P.brass, 'brass');
  boxSafe(g, 28, 58, 28, 29, 59, 29, P.brassBright, 'brass'); // citadel banner spire peaking at y=59!
  // Recessed barbican gateway arch facing bridge
  boxSafe(g, 34, 40, 34, 37, 45, 37, P.fortressLime, 'ashlar');
  boxSafe(g, 35, 42, 37, 36, 43, 37, P.darkIron, 'iron');

  // --- SE RIVAL: Miniature Siege Camp Command Tent, Palisade & Catapult ---
  // Pitched cream & crimson command tent
  boxSafe(g, 56, 38, 56, 65, 41, 65, P.ivoryCloth, 'fabric');
  boxSafe(g, 58, 42, 58, 63, 43, 63, P.crimsonRibbon, 'fabric');
  boxSafe(g, 60, 44, 60, 61, 45, 61, P.brassBright, 'brass');
  // Timber siege palisade stake row facing canyon bridge
  for (let px = 48; px <= 64; px += 4) {
    boxSafe(g, px, 38, 50, px + 1, 42, 51, P.walnutXY, 'timber');
  }
  // Tiny timber & iron siege catapult aimed at citadel!
  boxSafe(g, 52, 38, 62, 57, 39, 65, P.walnutXZ, 'timber');
  boxSafe(g, 54, 40, 62, 55, 43, 63, P.forgedSteelDark, 'forged_metal');
  boxSafe(g, 50, 42, 62, 53, 43, 63, P.endgrainWalnut, 'endgrain');

  // --- Glossy Crimson & Cobalt Lacquered Army Pawns (glaze + brass base collars!) ---
  const findPawnBaseY = (px, pz) => {
    for (let y = 46; y >= 34; y -= 1) {
      if (g.get(px, y, pz) !== 0 || g.get(px + 1, y, pz) !== 0 ||
          g.get(px, y, pz + 1) !== 0 || g.get(px + 1, y, pz + 1) !== 0) {
        return y + 1;
      }
    }
    return 36;
  };
  const crimsonPawns = [[44, 52], [48, 48], [52, 56], [58, 52], [62, 46], [50, 66]];
  for (const [px, pz] of crimsonPawns) {
    const py = findPawnBaseY(px, pz);
    boxSafe(g, px, py, pz, px + 1, py + 1, pz + 1, P.brass, 'brass');
    boxSafe(g, px, py + 2, pz, px + 1, py + 3, pz + 1, P.pawnCrimson, 'glaze');
    boxSafe(g, px, py + 4, pz, px + 1, py + 5, pz + 1, P.pawnCrimsonHi, 'glaze');
  }
  const cobaltPawns = [[32, 42], [40, 32], [28, 48], [46, 26], [30, 56]];
  for (const [px, pz] of cobaltPawns) {
    const py = findPawnBaseY(px, pz);
    boxSafe(g, px, py, pz, px + 1, py + 1, pz + 1, P.brass, 'brass');
    boxSafe(g, px, py + 2, pz, px + 1, py + 3, pz + 1, P.pawnCobalt, 'glaze');
    boxSafe(g, px, py + 4, pz, px + 1, py + 5, pz + 1, P.pawnCobaltHi, 'glaze');
  }

  // --- Brass Compass Calipers & Wooden Commander's Push-Stick on Outer Rim ---
  // Pivoted V-calipers resting solidly on South-East rim (x=60..71, z=72..79)
  boxSafe(g, 60, 38, 72, 61, 39, 73, P.darkIron, 'iron'); // hinge boss
  boxSafe(g, 62, 38, 72, 69, 39, 73, P.brassBright, 'brass');
  boxSafe(g, 62, 38, 74, 65, 39, 75, P.brassBright, 'brass');
  boxSafe(g, 66, 38, 76, 69, 39, 77, P.brassBright, 'brass');
  // Carved wooden pointer stick resting across West rim
  boxSafe(g, 4, 38, 52, 13, 39, 53, P.endgrainWalnut, 'endgrain');
  boxSafe(g, 14, 38, 52, 17, 39, 53, P.brassBright, 'brass');

  // --- 4 Cardinal Bronze Objective-Beacon Pylons + 2 Battlefield Objective Markers (emissive_rune!) ---
  const cornerBeacons = [[14, 14], [70, 14], [14, 70], [70, 70]];
  for (const [bx, bz] of cornerBeacons) {
    // Anchored bronze socket collar welded into outer octagon rim!
    boxSafe(g, bx - 2, 34, bz - 2, bx + 3, 39, bz + 3, P.bronzeDark, 'brass');
    boxSafe(g, bx - 2, 40, bz - 2, bx + 3, 41, bz + 3, P.brassBright, 'brass');
    // Unobstructed glowing 4x4x6 amber objective beacon crystal!
    boxSafe(g, bx - 2, 42, bz - 2, bx + 1, 47, bz + 1, P.beaconAmberGlow, 'emissive_rune');
    // Tiny top bronze crown cap
    boxSafe(g, bx - 2, 48, bz - 2, bx + 1, 49, bz + 1, P.brass, 'brass');
  }
  // 2 glowing battlefield objective rune crystals inside canyon bridgehead & citadel bailey
  boxSafe(g, 42, 40, 42, 45, 45, 45, P.beaconAmberGlow, 'emissive_rune');
  boxSafe(g, 30, 42, 22, 33, 47, 25, P.beaconAmberGlow, 'emissive_rune');

  return finishGuildWarroomProp(id, g, ctx);
}
