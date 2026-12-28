/**
 * @file src/content/packs/props_civic/arcane_and_artisan_workbenches/workbenchesA.js
 * Hero interactive crafting workbenches 1-3 for `pack_arcane_and_artisan_workbenches`
 * (vs = 0.025m, zero Three.js imports, zero static fluids):
 *   1. wkb_silver_spire_runesmith_enchanting_table (1.80 x 1.75 x 1.80m) [silver_spire_academy]
 *   2. wkb_mistfen_herbalist_distillation_bench    (2.20 x 1.75 x 1.20m) [neutral_mistfen_apothecary_coven]
 *   3. wkb_copperanvil_jeweler_gemcutter_lathe     (2.00 x 1.50 x 1.20m) [commonwealth_copperanvil]
 *
 * All extreme coordinates align to [even, odd] voxel pairs so step=2 LOD1 downsampling
 * preserves exact grounding (minY === 0), zero pruned voxels, and <= 2% bounds drift.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBeam,
  drawCrystalFlask,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawEvenCandle,
  drawEvenTube,
  finishWorkbenchProp,
  hash3,
  lerp,
  makeWorkbenchGrid,
  makeWorkbenchPalettes,
  setSafe,
  stampEven2,
} from './craftCommon.js';

/**
 * Perfectly symmetric chamfered octagon layer spanning exact integer [x0..x1, z0..z1].
 */
function octLayerSym(g, y, x0, x1, z0, z1, cut, colorOrFn, matKey) {
  for (let z = z0; z <= z1; z += 1) {
    const dzEdge = Math.min(z - z0, z1 - z);
    for (let x = x0; x <= x1; x += 1) {
      const dxEdge = Math.min(x - x0, x1 - x);
      if (dxEdge + dzEdge >= cut) {
        setSafe(g, x, y, z, colorOrFn, matKey);
      }
    }
  }
}

/**
 * Faceted octagonal crystal obelisk rising solidly from a brass claw cradle.
 */
function drawFocusingCrystal(g, cx, yBase, cz, maxR, height, coreFn, edgeFn, glassFn, brassFn) {
  const icx = Math.floor(Math.round(cx) / 2) * 2;
  const icz = Math.floor(Math.round(cz) / 2) * 2;
  // Sculpted bronze/brass lotus collar base seated solidly on altar tabletop
  boxSafe(g, icx - 2, yBase, icz - 2, icx + 3, yBase + 1, icz + 3, brassFn, 'brass');
  boxSafe(g, icx - 1, yBase + 2, icz - 1, icx + 2, yBase + 3, icz + 2, brassFn, 'brass');

  // Tapered faceted crystal spire (even-friendly center core survives LOD1!)
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    let r = maxR;
    if (t < 0.25) r = lerp(Math.max(1.2, maxR * 0.68), maxR, t / 0.25);
    else if (t > 0.68) r = lerp(maxR, 0.9, (t - 0.68) / 0.32);
    const y = yBase + 3 + dy;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const manh = Math.abs(dx) + Math.abs(dz);
        if (manh <= r * 1.25 && Math.max(Math.abs(dx), Math.abs(dz)) <= r) {
          const isOuterEdge = manh >= r * 1.05 && t > 0.1 && t < 0.85;
          setSafe(
            g,
            icx + 0.5 + dx,
            y,
            icz + 0.5 + dz,
            isOuterEdge ? glassFn : (Math.abs(dx) <= 1 && Math.abs(dz) <= 1 ? coreFn : edgeFn),
            isOuterEdge ? 'glass' : 'emissive_rune'
          );
        }
      }
    }
  }
  // Ensure even-aligned 2x2 glowing heart column runs unbroken up the crystal axis
  boxSafe(g, icx, yBase + 3, icz, icx + 1, yBase + height + 1, icz + 1, coreFn, 'emissive_rune');
  boxSafe(g, icx, yBase + height + 2, icz, icx + 1, yBase + height + 3, icz + 1, edgeFn, 'emissive_rune');

  // Four curved brass claw prongs gripping crystal flanks securely
  const prongH = yBase + Math.floor(height * 0.58);
  const off = Math.max(2, Math.round(maxR) + 1);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const px0 = icx + (sx < 0 ? -1 : 2);
    const pz0 = icz + (sz < 0 ? -1 : 2);
    const px1 = icx + (sx < 0 ? -off : off + 1);
    const pz1 = icz + (sz < 0 ? -off : off + 1);
    drawEvenTube(g, [
      [px0, yBase, pz0],
      [px1, yBase + 4, pz1],
      [px1, prongH - 2, pz1],
      [icx + (sx < 0 ? -1 : 2), prongH + 2, icz + (sz < 0 ? -1 : 2)],
    ], brassFn, 'brass');
  }
}

// ============================================================================
// 1. wkb_silver_spire_runesmith_enchanting_table (1.80 x 1.75 x 1.80m, vs = 0.025m)
//    Occupied bounds: x = 4..75 (72), y = 0..69 (70), z = 4..75 (72)
// ============================================================================
export function buildSilverSpireRunesmithEnchantingTable(ctx = {}) {
  const id = 'wkb_silver_spire_runesmith_enchanting_table';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'fabric', 'glass',
    'iron', 'plaster', 'silk', 'stone', 'timber',
  ];
  const g = makeWorkbenchGrid(80, 74, 80, mats);
  const P = makeWorkbenchPalettes();

  // --- Stepped dark-basalt octagonal plinth base (y = 0..5, x = 4..75, z = 4..75) ---
  for (let y = 0; y <= 1; y += 1) {
    octLayerSym(g, y, 4, 75, 4, 75, 19, P.basaltDark, 'stone');
  }
  // 8 forged-brass lion-claw foot brackets flush on y = 0..3 around perimeter!
  const footPads = [
    [22, 4], [54, 4], [22, 72], [54, 72],
    [4, 22], [4, 54], [72, 22], [72, 54],
  ];
  for (const [fx, fz] of footPads) {
    boxSafe(g, fx, 0, fz, fx + 3, 2, fz + 3, P.brassDark, 'brass');
    boxSafe(g, fx, 2, fz, fx + 3, 3, fz + 3, P.brass, 'brass');
  }
  for (let y = 2; y <= 3; y += 1) {
    octLayerSym(g, y, 6, 73, 6, 73, 18, P.basaltXZ, 'ashlar');
  }
  // Sunken glowing cerulean rune-channel collar circling plinth step (y = 4..5)
  octLayerSym(g, 4, 8, 71, 8, 71, 17, P.runeCeruleanDeep, 'emissive_rune');
  octLayerSym(g, 5, 8, 71, 8, 71, 17, P.brass, 'brass');
  octLayerSym(g, 4, 10, 69, 10, 69, 16, P.basaltXY, 'ashlar');
  octLayerSym(g, 5, 10, 69, 10, 69, 16, P.basaltXY, 'ashlar');

  // --- Recessed octagonal altar pedestal cabinet (y = 6..29, x = 12..67, z = 12..67) ---
  for (let y = 6; y <= 29; y += 1) {
    octLayerSym(g, y, 12, 67, 12, 67, 16, (x, ay, z) => (
      (z <= 14 || z >= 65) ? P.basaltXY(x, ay, z) : P.basaltZY(x, ay, z)
    ), 'ashlar');
  }
  // Ornate carved basalt & brass diagonal corner buttresses etched with glowing cerulean runes!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = sx < 0 ? 18 : 58;
      const bz = sz < 0 ? 18 : 58;
      boxSafe(g, bx, 6, bz, bx + 3, 29, bz + 3, P.basaltDark, 'stone');
      boxSafe(g, bx + (sx < 0 ? 0 : 2), 6, bz + (sz < 0 ? 0 : 2), bx + (sx < 0 ? 1 : 3), 29, bz + (sz < 0 ? 1 : 3), P.brass, 'brass');
      // Vertical even-aligned arcane rune glyph channel on each diagonal buttress!
      for (const ry of [10, 16, 22]) {
        const rx = sx < 0 ? 16 : 62;
        const rz = sz < 0 ? 16 : 62;
        boxSafe(g, rx, ry, rz, rx + 1, ry + 3, rz + 1, P.runeCerulean, 'emissive_rune');
        boxSafe(g, rx, ry - 1, rz, rx + 1, ry - 1, rz + 1, P.brassBright, 'brass');
        // Tie rune block securely back into buttress
        boxSafe(g, Math.min(rx, bx), ry, Math.min(rz, bz), Math.max(rx + 1, bx + 3), ry + 3, Math.max(rz + 1, bz + 3), P.basaltDark, 'stone');
        boxSafe(g, rx, ry, rz, rx + 1, ry + 3, rz + 1, P.runeCerulean, 'emissive_rune');
      }
    }
  }

  // --- 4 Carved Arcane Drawer Compartments (facing S/+Z, N/-Z, W/-X, E/+X!) ---
  const drawArcaneDrawerFace = (axis, pos) => {
    const levels = [[10, 17], [20, 27]];
    for (const [y0, y1] of levels) {
      if (axis === 'z') {
        const out = pos > 40 ? 1 : -1;
        boxSafe(g, 28, y0, pos, 51, y1, pos + out, P.darkOakXY, 'timber');
        boxSafe(g, 28, y0, pos + out, 51, y0, pos + out, P.brass, 'brass');
        boxSafe(g, 28, y1, pos + out, 51, y1, pos + out, P.brass, 'brass');
        boxSafe(g, 28, y0, pos + out, 28, y1, pos + out, P.brass, 'brass');
        boxSafe(g, 51, y0, pos + out, 51, y1, pos + out, P.brass, 'brass');
        // Brass escutcheon ring & cerulean rune seal button at drawer center
        boxSafe(g, 38, y0 + 2, pos + out * 2, 41, y1 - 2, pos + out * 2, P.brassBright, 'brass');
        boxSafe(g, 39, y0 + 3, pos + out * 2, 40, y1 - 3, pos + out * 2, P.runeCeruleanCore, 'emissive_rune');
      } else {
        const out = pos > 40 ? 1 : -1;
        boxSafe(g, pos, y0, 28, pos + out, y1, 51, P.darkOakZY, 'timber');
        boxSafe(g, pos + out, y0, 28, pos + out, y0, 51, P.brass, 'brass');
        boxSafe(g, pos + out, y1, 28, pos + out, y1, 51, P.brass, 'brass');
        boxSafe(g, pos + out, y0, 28, pos + out, y1, 28, P.brass, 'brass');
        boxSafe(g, pos + out, y0, 51, pos + out, y1, 51, P.brass, 'brass');
        boxSafe(g, pos + out * 2, y0 + 2, 38, pos + out * 2, y1 - 2, 41, P.brassBright, 'brass');
        boxSafe(g, pos + out * 2, y0 + 3, 39, pos + out * 2, y1 - 3, 40, P.runeCeruleanCore, 'emissive_rune');
      }
    }
  };
  drawArcaneDrawerFace('z', 67);
  drawArcaneDrawerFace('z', 12);
  drawArcaneDrawerFace('x', 67);
  drawArcaneDrawerFace('x', 12);

  // --- Overhanging octagonal basalt altar tabletop slab (y = 30..35, x = 6..73, z = 6..73) ---
  octLayerSym(g, 30, 8, 71, 8, 71, 18, P.basaltDark, 'stone');
  octLayerSym(g, 31, 6, 73, 6, 73, 18, P.brassDark, 'brass');
  octLayerSym(g, 32, 6, 73, 6, 73, 18, P.basaltEdge, 'ashlar');
  octLayerSym(g, 33, 6, 73, 6, 73, 18, P.brassBright, 'brass');
  octLayerSym(g, 34, 6, 73, 6, 73, 18, P.basaltXZ, 'ashlar');
  octLayerSym(g, 35, 6, 73, 6, 73, 18, P.basaltXZ, 'ashlar');

  // Deep crimson silk altar runner cloth draped over front edge with pointed gilt fringe (exposes both front drawers!)
  boxSafe(g, 32, 36, 46, 47, 36, 73, P.crimsonSilk, 'silk');
  boxSafe(g, 32, 28, 74, 47, 36, 74, P.crimsonSilk, 'silk');
  // Pointed swallowtail heraldic front banner overhang (y = 25..28) clearing upper arcane drawer!
  for (let i = 0; i < 4; i += 1) {
    boxSafe(g, 34 + i, 27 - i, 74, 45 - i, 27 - i, 74, i === 3 ? P.brassBright : P.crimsonSilk, i === 3 ? 'brass' : 'silk');
  }
  boxSafe(g, 32, 28, 74, 47, 29, 74, P.brassBright, 'brass');
  boxSafe(g, 32, 36, 46, 33, 36, 73, P.brassBright, 'brass');
  boxSafe(g, 46, 36, 46, 47, 36, 73, P.brassBright, 'brass');

  // Inlaid octagonal brass & glowing cerulean geometric rune compass flush on tabletop (y = 35)!
  for (let z = 14; z <= 65; z += 1) {
    for (let x = 14; x <= 65; x += 1) {
      const dx = x - 39.5;
      const dz = z - 39.5;
      const d = Math.hypot(dx, dz);
      const isOuterBrass = Math.abs(d - 23.5) < 1.1;
      const isRuneRing = Math.abs(d - 19.5) < 1.25;
      const isInnerBrass = Math.abs(d - 11.5) < 0.9;
      const isSpoke = (Math.abs(dx) < 1.0 || Math.abs(dz) < 1.0 || Math.abs(Math.abs(dx) - Math.abs(dz)) < 1.0) && d >= 11.5 && d <= 23.5;
      if (isRuneRing) {
        const ang = Math.atan2(dz, dx);
        const dash = Math.sin(ang * 12) > -0.25;
        setSafe(g, x, 35, z, dash ? P.runeCerulean : P.brassDark, dash ? 'emissive_rune' : 'brass');
      } else if (isOuterBrass || isInnerBrass || isSpoke) {
        setSafe(g, x, 35, z, P.brassBright, 'brass');
      }
    }
  }
  // Crimson velvet central inlay rune circle pad under crystal & grimoire
  for (let z = 28; z <= 51; z += 1) {
    for (let x = 28; x <= 51; x += 1) {
      if (Math.hypot(x - 39.5, z - 39.5) <= 10.5) {
        setSafe(g, x, 35, z, P.indigoVelvet, 'fabric');
      }
    }
  }

  // --- Central tilted glowing cerulean Rune-Grimoire lectern stand (facing +Z, y = 36..54) ---
  // Heavy carved brass pedestal cradle anchored on tabletop
  boxSafe(g, 33, 36, 40, 46, 38, 49, P.brassDark, 'brass');
  boxSafe(g, 35, 39, 41, 44, 42, 46, P.darkOakXY, 'timber');
  boxSafe(g, 36, 39, 42, 43, 45, 45, P.brassBright, 'brass');
  // Tilted dark-oak & gilt lectern backing sloping cleanly toward the player (+Z)
  for (let s = 0; s <= 12; s += 1) {
    const py = 43 + s;
    const pz = 50 - Math.floor(s * 0.55);
    // Solid book backing & brass ledge lip
    boxSafe(g, 28, py, pz - 1, 51, py + 1, pz, P.darkOakXY, 'timber');
    if (s === 0) boxSafe(g, 27, py - 1, pz, 52, py + 1, pz + 2, P.brassBright, 'brass');
    // Leather-bound grimoire cover
    boxSafe(g, 29, py, pz, 50, py, pz + 1, P.crimsonSilk, 'fabric');
    // Open illuminated ivory parchment double-pages with glowing cerulean arcane sigils!
    if (s >= 1 && s <= 11) {
      boxSafe(g, 30, py, pz + 1, 38, py, pz + 2, P.parchmentXY, 'plaster');
      boxSafe(g, 41, py, pz + 1, 49, py, pz + 2, P.parchmentXY, 'plaster');
      // Center book spine trough
      boxSafe(g, 39, py, pz + 1, 40, py, pz + 1, P.brassDark, 'brass');
      // Crisp glowing cerulean rune glyphs inscribed on left & right pages!
      if (s % 2 === 1 && s >= 3 && s <= 9) {
        boxSafe(g, 32, py, pz + 2, 36, py, pz + 2, P.runeCerulean, 'emissive_rune');
        boxSafe(g, 43, py, pz + 2, 47, py, pz + 2, P.runeCerulean, 'emissive_rune');
      }
      if (s >= 5 && s <= 6) {
        // Larger bright central sigil core (even-safe 2x2 survival at LOD1!)
        stampEven2(g, 34, py, pz + 2, P.runeCeruleanCore, 'emissive_rune');
        stampEven2(g, 44, py, pz + 2, P.runeCeruleanCore, 'emissive_rune');
      }
    }
  }
  // Crimson ribbon bookmark trailing onto altar runner
  boxSafe(g, 39, 36, 51, 40, 44, 52, P.crimsonRibbon, 'silk');

  // --- Majestic faceted cerulean Focusing Crystal spire & twin flanking prongs (peaking at y = 69!) ---
  // Raised basalt & brass crystal plinth right behind the grimoire (z = 21..32)
  boxSafe(g, 32, 36, 20, 47, 39, 33, P.basaltDark, 'stone');
  boxSafe(g, 33, 39, 21, 46, 40, 32, P.brassBright, 'brass');
  drawFocusingCrystal(g, 38, 40, 26, 4.4, 26, P.runeCeruleanCore, P.runeCerulean, P.glassClear, P.brassBright);
  // Twin smaller angled flanking focusing crystal pylons (west & east!)
  drawFocusingCrystal(g, 18, 36, 30, 2.8, 16, P.runeCeruleanCore, P.runeCeruleanDeep, P.glassClear, P.brass);
  drawFocusingCrystal(g, 58, 36, 30, 2.8, 16, P.runeCeruleanCore, P.runeCeruleanDeep, P.glassClear, P.brass);

  // --- Dripping wax seal candles, crimson wax seal stamp, scroll & inkwell ---
  drawEvenCandle(g, 18, 36, 52, 8, P);
  drawEvenCandle(g, 24, 36, 56, 5, P);
  drawEvenCandle(g, 56, 36, 52, 7, P);
  drawEvenCandle(g, 62, 36, 46, 4, P);
  // Crimson wax seal pool + upright brass signet stamp beside right candle
  drawDisc(g, 53, 36, 59, 2.2, P.waxSealRed, 'plaster');
  boxSafe(g, 52, 37, 58, 53, 40, 59, P.brassBright, 'brass');
  // Coiled enchantment parchment scroll (front-left)
  boxSafe(g, 22, 36, 61, 30, 38, 63, P.parchment, 'plaster');
  boxSafe(g, 25, 36, 60, 27, 39, 64, P.crimsonRibbon, 'silk');
  // Faceted glass inkpot + iron quill nip + curved ivory feather quill (front-right)
  boxSafe(g, 58, 36, 56, 61, 39, 59, P.glassClear, 'glass');
  boxSafe(g, 59, 37, 57, 60, 38, 58, P.ironDark, 'iron');
  drawEvenTube(g, [[58, 40, 58], [60, 44, 56], [62, 46, 54]], P.parchmentXY, 'plaster');

  return finishWorkbenchProp(id, g, ctx, {
    polityId: 'silver_spire_academy',
  });
}

// ============================================================================
// 2. wkb_mistfen_herbalist_distillation_bench (2.20 x 1.75 x 1.20m, vs = 0.025m)
//    Occupied bounds: x = 4..91 (88), y = 0..69 (70), z = 4..51 (48)
// ============================================================================
export function buildMistfenHerbalistDistillationBench(ctx = {}) {
  const id = 'wkb_mistfen_herbalist_distillation_bench';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'foliage', 'forged_metal', 'glass', 'glaze', 'plaster', 'timber',
  ];
  const g = makeWorkbenchGrid(96, 74, 56, mats);
  const P = makeWorkbenchPalettes();

  // --- Four mortised weathered bog-cedar legs on forged-iron toe shoes (y = 0..31) ---
  const legs = [
    [6, 6], [84, 6], [6, 44], [84, 44],
  ];
  for (const [lx, lz] of legs) {
    // Grounded 6x6 forged iron foot pad (survives LOD1 cleanly at y = 0..1!)
    boxSafe(g, lx, 0, lz, lx + 5, 1, lz + 5, P.ironDark, 'forged_metal');
    boxSafe(g, lx, 2, lz, lx + 5, 3, lz + 5, P.ironDark, 'forged_metal');
    boxSafe(g, lx + 1, 4, lz + 1, lx + 4, 31, lz + 4, P.cedarZY, 'timber');
    // Subtle corner chamfer brass bands
    boxSafe(g, lx, 10, lz, lx + 5, 11, lz + 5, P.copperDark, 'brass');
    boxSafe(g, lx, 26, lz, lx + 5, 27, lz + 5, P.copperDark, 'brass');
  }

  // --- Lower slatted cedar storage shelf (y = 8..10) + stoneware crocks & dry carboys ---
  boxSafe(g, 8, 8, 8, 87, 10, 47, P.cedarXZ, 'timber');
  // Apothecary glazed stoneware reagent crocks & wicker root basket
  drawCylinder(g, 19.5, 11, 20, 27.5, 4.2, 3.8, P.glazeCeladon, 'glaze');
  drawCylinder(g, 19.5, 20, 22, 27.5, 3.6, 4.0, P.endgrainDark, 'endgrain');
  drawCylinder(g, 31.5, 11, 18, 25.5, 3.8, 3.3, P.glazeTerracotta, 'glaze');
  drawCylinder(g, 31.5, 18, 20, 25.5, 2.8, 3.1, P.endgrainDark, 'endgrain');
  drawCylinder(g, 43.5, 11, 19, 30.5, 3.6, 3.6, P.glazeCobalt, 'glaze');
  drawCylinder(g, 43.5, 19, 21, 30.5, 3.0, 2.4, P.glazeCobalt, 'glaze');
  // Dry tall green-tinted glass carboys (empty storage bottles!)
  drawCrystalFlask(g, 58, 11, 24, 4.4, 5, P.glassGreenTint, null, P.endgrainLight);
  drawCrystalFlask(g, 70, 11, 28, 3.8, 4, P.glassAmberTint, null, P.endgrainMid);
  // Bundle of dried roots resting flat on right end of shelf
  boxSafe(g, 76, 11, 16, 84, 14, 38, P.cedarDark, 'timber');
  boxSafe(g, 78, 11, 15, 82, 15, 17, P.endgrainLight, 'endgrain');

  // --- Front counter apron with 3 herb-index drawers (y = 22..31, z = 8..47) ---
  boxSafe(g, 8, 22, 8, 87, 31, 47, P.cedarDark, 'timber');
  for (const [dx0, dx1] of [[12, 34], [37, 58], [61, 83]]) {
    boxSafe(g, dx0, 24, 47, dx1, 29, 48, P.cedarXY, 'timber');
    boxSafe(g, dx0 + 1, 25, 48, dx1 - 1, 28, 48, P.cedarZY, 'timber');
    const dmx = Math.round((dx0 + dx1) * 0.5);
    // Brass card-label frame drawer pull
    boxSafe(g, dmx - 3, 26, 49, dmx + 3, 27, 49, P.brassBright, 'brass');
    boxSafe(g, dmx - 2, 26, 49, dmx + 2, 26, 49, P.parchmentXY, 'plaster');
  }
  // Rear wainscot cross-panel & forged coat-hooks for complete 360-degree craft!
  boxSafe(g, 12, 23, 7, 83, 30, 8, P.cedarXY, 'timber');
  for (const hx of [24, 48, 72]) {
    boxSafe(g, hx, 25, 6, hx + 1, 28, 7, P.ironDark, 'forged_metal');
  }

  // --- Thick weathered cedar countertop slab (y = 32..35, x = 4..91, z = 4..51) ---
  boxSafe(g, 4, 32, 4, 91, 35, 51, P.cedarXZ, 'timber');
  // Copper corner guard brackets along front rim
  boxSafe(g, 4, 32, 48, 7, 35, 51, P.copper, 'brass');
  boxSafe(g, 88, 32, 48, 91, 35, 51, P.copper, 'brass');
  // Inset dark slate work-slab beneath distillation station (left half, 2-vox thick for LOD1)
  boxSafe(g, 8, 34, 16, 47, 35, 47, P.slateSlab, 'ashlar');

  // --- Tiered cedar dried-herb drying rack rising behind counter (y = 36..69, z = 6..15) ---
  // Left, right, & center notched cedar posts extending straight down into tabletop & rear legs
  for (const px of [6, 46, 86]) {
    boxSafe(g, px, 35, 6, px + 3, 67, 11, P.cedarZY, 'timber');
    boxSafe(g, px, 66, 6, px + 3, 69, 11, P.copperDark, 'brass');
  }
  // Rear horizontal slatted rail, arched timber corner corbels & upper beam (y = 64..69 exact -> 1.75m!)
  boxSafe(g, 6, 49, 8, 89, 51, 11, P.cedarXY, 'timber');
  boxSafe(g, 4, 64, 6, 91, 67, 12, P.cedarXY, 'timber');
  boxSafe(g, 4, 68, 6, 91, 69, 12, P.cedarDark, 'timber');
  // Timber-frame bracket corbels framing rack beam corners cleanly
  for (const [cx0, dir] of [[10, 1], [85, -1]]) {
    drawBeam(g, [cx0, 58, 9], [cx0 + dir * 6, 63, 9], 1.1, 1.1, P.cedarDark, 'timber');
  }
  // Small copper herbalist coven bell suspended clearly beneath center beam
  boxSafe(g, 47, 58, 9, 48, 64, 10, P.ironDark, 'forged_metal');
  drawCylinder(g, 47.5, 53, 58, 9.5, 3.0, 1.4, P.copperBright, 'brass');
  drawDisc(g, 47.5, 53, 9.5, 1.2, P.brassDark, 'brass');

  // Lush dried herb bundles hanging from BOTH tiers (iron S-hooks + twine ties + organic clumps!)
  const upperHerbs = [
    [16, P.herbSage, 11],
    [26, P.herbLavender, 10],
    [36, P.herbMarigold, 11],
    [56, P.herbMoss, 11],
    [66, P.herbCrimson, 10],
    [76, P.herbSage, 12],
  ];
  for (const [hx, colFn, len] of upperHerbs) {
    boxSafe(g, hx, 62, 10, hx + 1, 64, 11, P.ironDark, 'forged_metal');
    boxSafe(g, hx, 60, 10, hx + 1, 61, 11, P.linenTwine, 'fabric');
    const yBot = 60 - len;
    for (let y = yBot; y <= 60; y += 1) {
      const spread = y < yBot + 4 ? 2.4 : (y < 57 ? 1.8 : 1.0);
      drawEllipsoid(g, hx + 0.5, y, 11.5, spread, 1.1, spread * 0.85, colFn, 'foliage');
    }
  }
  const lowerHerbs = [
    [18, P.herbMoss, 8],
    [32, P.herbCrimson, 7],
    [62, P.herbLavender, 8],
    [76, P.herbMarigold, 7],
  ];
  for (const [hx, colFn, len] of lowerHerbs) {
    boxSafe(g, hx, 47, 11, hx + 1, 49, 12, P.linenTwine, 'fabric');
    drawEllipsoid(g, hx + 0.5, 47 - Math.floor(len * 0.55), 12.5, 2.2, len * 0.52, 2.0, colFn, 'foliage');
  }

  // --- Left tabletop hero: dry hammered copper alembic & coiled condenser spiral ---
  // Forged-iron brazier tripod ring cradling glowing dry ember coals (ZERO static fluid!)
  boxSafe(g, 11, 36, 26, 26, 37, 41, P.ironDark, 'forged_metal');
  boxSafe(g, 13, 37, 28, 24, 39, 39, P.emberCoal, 'emissive_rune');
  for (const [tx, tz] of [[12, 27], [25, 27], [12, 40], [25, 40]]) {
    boxSafe(g, tx, 36, tz, tx + 1, 42, tz + 1, P.ironDark, 'forged_metal');
  }
  // Bulbous copper alembic cauldron dome & tapered gooseneck cap
  drawEllipsoid(g, 18.5, 45, 33.5, 6.2, 5.2, 6.2, P.copper, 'brass');
  drawCylinder(g, 18.5, 44, 45, 33.5, 6.5, 6.5, P.copperBright, 'brass');
  drawCylinder(g, 18.5, 50, 55, 33.5, 3.8, 2.2, P.copperBright, 'brass');
  drawDisc(g, 18.5, 55, 33.5, 2.4, P.copperVerdigris, 'brass');

  // Sweeping even-aligned copper swan-neck vapor pipe arcing smoothly into condenser coil!
  drawEvenTube(g, [
    [18, 56, 32],
    [18, 60, 32],
    [24, 62, 32],
    [32, 60, 32],
    [36, 56, 32],
  ], P.copperBright, 'brass');

  // Helical copper condenser coil (clean crisp turns!) supported by solid brass stand pole
  boxSafe(g, 35, 36, 30, 38, 56, 33, P.brassDark, 'brass');
  boxSafe(g, 33, 36, 28, 40, 37, 35, P.brass, 'brass');
  const coilPts = [];
  for (let i = 0; i <= 32; i += 1) {
    const t = i / 32;
    const ang = t * Math.PI * 4.5;
    coilPts.push([
      36 + Math.cos(ang) * 5.2,
      56 - t * 14,
      31 + Math.sin(ang) * 5.2,
    ]);
  }
  drawEvenTube(g, coilPts, P.copperBright, 'brass');

  // Receiving dry pear-shaped glass retort flask holding glowing emerald potion crystals!
  drawCrystalFlask(g, 38, 36, 40, 4.2, 4, P.glassClear, P.crystalEmeraldGlow, P.endgrainLight);

  // --- Center tabletop: brass mortar-and-pestle + stepped wooden vial rack + herbal folio ---
  // Wide flared brass mortar & tilted wooden/brass pestle
  drawCylinder(g, 52.5, 36, 37, 38.5, 3.0, 2.5, P.brassDark, 'brass');
  drawCylinder(g, 52.5, 38, 42, 38.5, 2.8, 4.2, P.brassBright, 'brass');
  drawDisc(g, 52.5, 42, 38.5, 3.0, P.herbSage, 'foliage');
  drawEvenTube(g, [[52, 42, 38], [56, 46, 36]], P.brass, 'brass');
  // Stepped wooden potion-crystal vial rack (holding emerald, amber & ruby glowing dry salts!)
  boxSafe(g, 50, 36, 20, 67, 39, 27, P.cedarDark, 'timber');
  boxSafe(g, 51, 39, 21, 66, 40, 24, P.cedarXY, 'timber');
  const vials = [
    [52, 22, P.crystalEmeraldGlow],
    [56, 22, P.crystalAmberGlow],
    [60, 22, P.crystalRubyGlow],
    [64, 22, P.crystalSapphireGlow],
  ];
  for (const [vx, vz, glowFn] of vials) {
    boxSafe(g, vx, 40, vz, vx + 1, 45, vz + 1, P.glassClear, 'glass');
    boxSafe(g, vx, 41, vz, vx + 1, 43, vz + 1, glowFn, 'emissive_rune');
    boxSafe(g, vx, 46, vz, vx + 1, 47, vz + 1, P.endgrainLight, 'endgrain');
  }
  // Open herbalist parchment folio resting flat center-right front (even-aligned 2-vox pages!)
  boxSafe(g, 58, 36, 36, 71, 37, 47, P.leatherBrown, 'fabric');
  boxSafe(g, 60, 37, 37, 64, 38, 45, P.parchment, 'plaster');
  boxSafe(g, 65, 37, 37, 69, 38, 45, P.parchment, 'plaster');
  boxSafe(g, 62, 38, 39, 63, 38, 43, P.herbSage, 'foliage');
  boxSafe(g, 66, 38, 39, 68, 38, 40, P.parchmentInk, 'plaster');
  boxSafe(g, 66, 38, 42, 68, 38, 43, P.parchmentInk, 'plaster');

  // --- Right tabletop: dry amber-crystal alembic retort + apothecary jars + brass scale ---
  drawCrystalFlask(g, 76, 36, 38, 4.4, 5, P.glassAmberTint, P.crystalAmberGlow, P.endgrainDark);
  // Miniature apothecary brass balance scales (rear-right)
  boxSafe(g, 74, 36, 22, 83, 37, 27, P.brassDark, 'brass');
  boxSafe(g, 78, 38, 24, 79, 49, 25, P.brassBright, 'brass');
  boxSafe(g, 72, 48, 24, 85, 49, 25, P.brassBright, 'brass');
  // Connected solid hanging chain rods down to twin brass scale pans (zero floating!)
  boxSafe(g, 72, 41, 24, 72, 48, 24, P.ironDark, 'forged_metal');
  boxSafe(g, 85, 41, 24, 85, 48, 24, P.ironDark, 'forged_metal');
  drawDisc(g, 72.5, 41, 24.5, 2.2, P.brass, 'brass');
  drawDisc(g, 84.5, 41, 24.5, 2.2, P.brass, 'brass');

  return finishWorkbenchProp(id, g, ctx, {
    polityId: 'neutral_mistfen_apothecary_coven',
  });
}

// ============================================================================
// 3. wkb_copperanvil_jeweler_gemcutter_lathe (2.00 x 1.50 x 1.20m, vs = 0.025m)
//    Occupied bounds: x = 4..83 (80), y = 0..59 (60), z = 4..51 (48)
// ============================================================================
export function buildCopperanvilJewelerGemcutterLathe(ctx = {}) {
  const id = 'wkb_copperanvil_jeweler_gemcutter_lathe';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'forged_metal', 'fur',
    'glass', 'iron', 'metal', 'silk', 'timber',
  ];
  const g = makeWorkbenchGrid(88, 64, 56, mats);
  const P = makeWorkbenchPalettes();

  // --- Heavy dwarven oak-and-bronze trestle piers grounded at y = 0..31 ---
  for (const px0 of [6, 70]) {
    // Broad bolted forged-iron foot pads (even-aligned, grounded at y = 0..1!)
    boxSafe(g, px0, 0, 6, px0 + 11, 1, 49, P.ironDark, 'forged_metal');
    boxSafe(g, px0, 2, 6, px0 + 11, 3, 49, P.iron, 'iron');
    // Massive stepped oak dwarven trestle pillar
    boxSafe(g, px0 + 1, 4, 10, px0 + 10, 31, 45, P.dwarfOakZY, 'timber');
    // Riveted antique-bronze structural straps & corner guards
    boxSafe(g, px0, 4, 9, px0 + 11, 6, 46, P.bronzeDark, 'brass');
    boxSafe(g, px0, 27, 9, px0 + 11, 31, 46, P.bronze, 'brass');
    for (const ry of [12, 20]) {
      boxSafe(g, px0, ry, 10, px0 + 1, ry + 1, 45, P.brassBright, 'brass');
      boxSafe(g, px0 + 10, ry, 10, px0 + 11, ry + 1, 45, P.brassBright, 'brass');
    }
  }
  // Heavy lower steel axle & oak cross-stretcher linking both piers
  boxSafe(g, 16, 6, 20, 71, 9, 25, P.dwarfOakXY, 'timber');
  boxSafe(g, 16, 10, 30, 71, 11, 33, P.steelShade, 'metal');

  // --- Sloped wooden foot treadle pedal + crank rod driving right-side brass flywheel! ---
  boxSafe(g, 24, 2, 34, 62, 3, 43, P.dwarfOakXZ, 'timber');
  boxSafe(g, 24, 3, 42, 62, 3, 43, P.bronze, 'brass');
  // Steel hinge pins tying treadle cleanly down to floor rail blocks (y = 0..2!)
  boxSafe(g, 22, 0, 23, 27, 3, 43, P.ironDark, 'forged_metal');
  boxSafe(g, 59, 0, 23, 64, 3, 43, P.ironDark, 'forged_metal');
  // Connecting steel pitman rod running solidly from treadle right edge UP to flywheel crank!
  drawEvenTube(g, [
    [62, 4, 36],
    [66, 18, 36],
    [68, 30, 34],
  ], P.steel, 'metal');

  // --- Recessed dwarven apron toolbox drawers + draped dark-hide catch apron ---
  boxSafe(g, 17, 22, 10, 69, 31, 45, P.dwarfOakXY, 'timber');
  for (const [dx0, dx1] of [[20, 35], [38, 53]]) {
    boxSafe(g, dx0, 24, 45, dx1, 29, 46, P.ironDark, 'iron');
    boxSafe(g, dx0 + 1, 25, 46, dx1 - 1, 28, 46, P.dwarfOakXY, 'timber');
    const mx = Math.round((dx0 + dx1) * 0.5);
    boxSafe(g, mx - 2, 26, 47, mx + 2, 27, 47, P.brassBright, 'brass');
  }
  // Soft cupped dark-brown leather jeweler's catch apron sling with brass mounting studs!
  boxSafe(g, 26, 27, 45, 50, 30, 47, P.leatherBrown, 'fur');
  boxSafe(g, 26, 23, 46, 50, 27, 47, P.leatherDark, 'fur');
  boxSafe(g, 27, 20, 47, 49, 23, 48, P.leatherBrown, 'fur');
  boxSafe(g, 28, 19, 48, 48, 21, 49, P.leatherDark, 'fur');
  for (const sx of [27, 34, 42, 49]) {
    boxSafe(g, sx, 28, 47, sx + 1, 29, 47, P.brassBright, 'brass');
  }
  // Rear dwarven geometric bronze nameplate plaque for rich Back 3/4 craft!
  boxSafe(g, 26, 23, 9, 61, 30, 10, P.bronzeDark, 'brass');
  boxSafe(g, 29, 25, 8, 58, 28, 9, P.brassBright, 'brass');

  // --- Thick endgrain-banded oak benchtop (y = 32..35, x = 4..83, z = 4..51) ---
  boxSafe(g, 4, 32, 4, 83, 35, 51, P.dwarfOakXZ, 'timber');
  // Endgrain chamfered butcher edges on left & right sides + bronze corner caps
  boxSafe(g, 4, 32, 4, 7, 35, 51, P.endgrainMid, 'endgrain');
  boxSafe(g, 80, 32, 4, 83, 35, 51, P.endgrainMid, 'endgrain');
  for (const [cx, cz] of [[4, 4], [79, 4], [4, 47], [79, 47]]) {
    boxSafe(g, cx, 32, cz, cx + 4, 35, cz + 4, P.bronze, 'brass');
  }
  // Rear oak & bronze backsplash rail holding spare grinding wheels
  boxSafe(g, 6, 36, 5, 81, 41, 8, P.dwarfOakXY, 'timber');
  boxSafe(g, 6, 40, 5, 81, 41, 9, P.bronze, 'brass');

  // Open wheel-slot cutout in oak benchtop so FULL spoked brass flywheel spins visibly!
  clearBoxSafe(g, 64, 32, 13, 72, 35, 43);
  boxSafe(g, 63, 32, 13, 63, 35, 43, P.bronzeDark, 'brass');
  boxSafe(g, 73, 32, 13, 73, 35, 43, P.bronzeDark, 'brass');

  // --- Massive spoked BRASS FLYWHEEL mounted visibly in slotted guard (x = 66..70, z = 16..40, y = 24..48!) ---
  // Twin bronze pillow-block stanchions gripping wheel axle cleanly from tabletop slot edges
  boxSafe(g, 59, 36, 24, 63, 40, 31, P.bronzeDark, 'brass');
  boxSafe(g, 73, 36, 24, 77, 40, 31, P.bronzeDark, 'brass');
  boxSafe(g, 59, 36, 26, 77, 39, 29, P.steelShade, 'metal');
  // Thick turned brass flywheel rim centered at (68, 36, 28) with full crisp 360-degree ring!
  const fwX = 68;
  const fwY = 36;
  const fwZ = 28;
  for (let i = 0; i <= 36; i += 1) {
    const a = (i / 36) * Math.PI * 2;
    const ry = fwY + Math.round(Math.sin(a) * 12);
    const rz = fwZ + Math.round(Math.cos(a) * 12);
    boxSafe(g, fwX - 1, ry - 1, rz - 1, fwX + 2, ry + 1, rz + 1, P.brassBright, 'brass');
  }
  // 6 sturdy radial brass spokes connecting rim to steel hub axle
  for (let s = 0; s < 6; s += 1) {
    const a = (s / 6) * Math.PI * 2;
    drawBeam(
      g,
      [fwX, fwY, fwZ],
      [fwX, fwY + Math.sin(a) * 11, fwZ + Math.cos(a) * 11],
      1.0,
      0.85,
      P.brass,
      'brass'
    );
  }
  // Axle hub & leather drive-belt running horizontally from flywheel to gem-lathe pulley!
  boxSafe(g, fwX - 3, fwY - 2, fwZ - 2, fwX + 3, fwY + 2, fwZ + 2, P.steelBright, 'metal');
  boxSafe(g, 42, 42, 26, 67, 43, 29, P.leatherDark, 'fur');
  // Re-seat steel pitman rod straight from treadle crank up to visible lower rim of flywheel!
  drawEvenTube(g, [[62, 4, 36], [66, 18, 34], [68, 25, 30]], P.steelBright, 'metal');

  // --- Horizontal cast-iron & bronze Lapidary Gem-Cutting Lathe Bed (left/center, y = 36..47) ---
  boxSafe(g, 12, 36, 18, 48, 38, 35, P.ironDark, 'forged_metal');
  boxSafe(g, 13, 39, 20, 47, 40, 22, P.steelBright, 'metal');
  boxSafe(g, 13, 39, 31, 47, 40, 33, P.steelBright, 'metal');
  // Headstock tower + belt pulley wheel + grinding shaft
  boxSafe(g, 38, 39, 21, 46, 47, 32, P.bronze, 'brass');
  drawCylinder(g, 42, 41, 45, 26.5, 4.0, 4.0, P.steelShade, 'metal');
  boxSafe(g, 16, 42, 25, 48, 44, 28, P.steelBright, 'metal');
  // Twin circular diamond-grit bronze grinding discs!
  for (const gx of [20, 31]) {
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        if (Math.hypot(dy, dz) <= 6.2) {
          boxSafe(g, gx, 43 + dy, 26 + dz, gx + 1, 43 + dy, 26 + dz, Math.hypot(dy, dz) > 4.6 ? P.steelBright : P.bronzeDark, Math.hypot(dy, dz) > 4.6 ? 'metal' : 'brass');
        }
      }
    }
  }
  // Dop-stick chuck holder mounting a glowing uncut ruby right beside the grinding wheel!
  boxSafe(g, 12, 39, 23, 15, 46, 30, P.iron, 'iron');
  stampEven2(g, 18, 42, 32, P.crystalRubyGlow, 'emissive_rune');

  // --- Articulated BRASS MAGNIFYING LOUPE LAMP arching dramatically up to y = 59 (1.50m!) ---
  boxSafe(g, 10, 36, 10, 17, 39, 17, P.bronzeDark, 'brass');
  drawEvenTube(g, [
    [12, 40, 12],
    [12, 50, 14],
    [18, 56, 20],
    [28, 58, 28],
    [32, 54, 34],
  ], P.brassBright, 'brass');
  // Circular brass loupe bezel + translucent crystal magnifying lens tied solidly to arm end!
  boxSafe(g, 31, 52, 30, 34, 55, 35, P.brassBright, 'brass');
  for (let i = 0; i <= 20; i += 1) {
    const a = (i / 20) * Math.PI * 2;
    const lx = 32 + Math.round(Math.cos(a) * 4.4);
    const lz = 34 + Math.round(Math.sin(a) * 4.4);
    boxSafe(g, lx, 52, lz, lx + 1, 53, lz + 1, P.brassBright, 'brass');
  }
  drawDisc(g, 32.5, 52, 34.5, 3.6, P.glassClear, 'glass');
  drawDisc(g, 32.5, 53, 34.5, 3.6, P.glassClear, 'glass');
  // Warm jeweler's focus lamp bulb mounted under sloped brass hood beside lens (even 2x2!)
  stampEven2(g, 28, 54, 32, P.lampWarm, 'emissive_rune');
  boxSafe(g, 26, 56, 30, 31, 57, 35, P.brassDark, 'brass');
  boxSafe(g, 27, 58, 31, 30, 58, 34, P.brassBright, 'brass');
  // Small bronze crest fin rising cleanly at apex y = 58..59 -> exact 1.50m!
  boxSafe(g, 24, 58, 24, 27, 59, 27, P.brassBright, 'brass');

  // --- Hero Indigo-Velvet JEWELER'S GEM TRAY displaying faceted gems (2-vox thick velvet!) ---
  boxSafe(g, 24, 36, 38, 49, 37, 38, P.brassBright, 'brass');
  boxSafe(g, 24, 36, 48, 49, 37, 48, P.brassBright, 'brass');
  boxSafe(g, 24, 36, 38, 24, 37, 48, P.brassBright, 'brass');
  boxSafe(g, 49, 36, 38, 49, 37, 48, P.brassBright, 'brass');
  boxSafe(g, 25, 36, 39, 48, 37, 47, P.indigoVelvet, 'silk');
  // Crisp faceted 2x2 gemstones gleaming vividly on velvet (ruby, sapphire, emerald, amber!)
  stampEven2(g, 28, 38, 40, P.crystalRubyGlow, 'emissive_rune');
  stampEven2(g, 34, 38, 40, P.crystalSapphireGlow, 'emissive_rune');
  stampEven2(g, 40, 38, 40, P.crystalEmeraldGlow, 'emissive_rune');
  stampEven2(g, 44, 38, 44, P.crystalAmberGlow, 'emissive_rune');
  stampEven2(g, 30, 38, 44, P.crystalSapphireGlow, 'emissive_rune');
  stampEven2(g, 36, 38, 44, P.crystalRubyGlow, 'emissive_rune');

  // --- Precision forged steel calipers, chasing hammer & spare wheel rack ---
  drawBeam(g, [52, 36, 40], [58, 36, 46], 0.55, 0.55, P.steelBright, 'metal');
  drawBeam(g, [52, 36, 40], [58, 36, 36], 0.55, 0.55, P.steelBright, 'metal');
  boxSafe(g, 51, 36, 39, 52, 37, 41, P.brassBright, 'brass');
  // Miniature jeweler's brass anvil stake & hammer (front-left)
  boxSafe(g, 11, 36, 41, 18, 38, 46, P.ironDark, 'forged_metal');
  boxSafe(g, 12, 39, 42, 17, 40, 45, P.brassBright, 'brass');
  boxSafe(g, 13, 36, 37, 21, 36, 38, P.walnutTool, 'timber');
  boxSafe(g, 19, 36, 36, 21, 37, 39, P.steel, 'metal');
  // Spare grinding discs racked cleanly along rear backsplash
  drawCylinder(g, 52, 36, 44, 11, 4.0, 4.0, P.iron, 'iron');
  drawCylinder(g, 52, 39, 42, 11, 4.3, 4.3, P.brass, 'brass');

  return finishWorkbenchProp(id, g, ctx, {
    polityId: 'commonwealth_copperanvil',
  });
}

export const WORKBENCHES_A_BUILDERS = Object.freeze({
  wkb_silver_spire_runesmith_enchanting_table: buildSilverSpireRunesmithEnchantingTable,
  wkb_mistfen_herbalist_distillation_bench: buildMistfenHerbalistDistillationBench,
  wkb_copperanvil_jeweler_gemcutter_lathe: buildCopperanvilJewelerGemcutterLathe,
});
