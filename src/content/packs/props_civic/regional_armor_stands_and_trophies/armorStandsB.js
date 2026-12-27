/**
 * @file src/content/packs/props_civic/regional_armor_stands_and_trophies/armorStandsB.js
 * Pure-JS 0.02m micro-voxel sculptors for cultural armor stands 4-6:
 *   4. arm_emerald_warden_leafscale_stand          [concord_emerald_bough]
 *   5. arm_sunspire_gilded_cataphract_stand        [sunspire_sultanate]
 *   6. arm_greyharbor_admiral_coat_and_trophy_rack [kingdom_greyharbor_south]
 */

import {
  boxSafe,
  drawBeam,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawEvenColumn,
  drawEvenRingXY,
  drawEvenTube,
  drawOctagon,
  drawSuperellipseLayer,
  finishArmorStandProp,
  hash2,
  hash3,
  lerp,
  makeArmorGrid,
  makeArmorPalettes,
  setSafe,
} from './armorCraftHelpers.js';

// ============================================================================
// 4. arm_emerald_warden_leafscale_stand (concord_emerald_bough)
//    Living-bough carved elm stand, overlapping emerald-and-silver leafscale
//    ranger armor, antlered woodland circlet, leaf-shaped leather quiver,
//    longbow cradle, and jade-inlaid cloak clasp.
// ============================================================================
export function buildEmeraldWardenLeafscaleStand(ctx = {}) {
  const id = 'arm_emerald_warden_leafscale_stand';
  const mats = [
    'ashlar', 'brass', 'endgrain', 'fabric', 'foliage',
    'forged_metal', 'fur', 'glaze', 'scale', 'silk', 'timber',
  ];
  const g = makeArmorGrid(74, 114, 56, mats);
  const P = makeArmorPalettes();
  const cx = 37;
  const cz = 26;

  // --- Moss-Rimmed Forest Flagstone Disc & Gnarled Living-Elm Root Base (y = 0..16) ---
  for (let y = 0; y <= 1; y += 1) {
    drawDisc(g, cx + 0.5, y, cz + 0.5, 25.0, P.mossStoneXZ, 'ashlar');
  }
  drawDisc(g, cx, 2, cz, 21, P.mossStoneXZ, 'ashlar');
  // Moss tufts hugging outer rim of flagstone disc
  for (let i = 0; i < 36; i += 1) {
    const ang = (i / 36) * Math.PI * 2;
    const h = hash2(i, 7, 19);
    if (h > 0.35) {
      const mx = cx + Math.cos(ang) * (18.5 + h * 2.8);
      const mz = cz + Math.sin(ang) * (18.5 + h * 2.8);
      drawEllipsoid(g, mx, 2.5, mz, 2.1, 1.4, 2.1, h > 0.7 ? P.mossMid : P.mossDark, 'foliage');
    }
  }
  // 5 intertwining gnarled living-elm buttress roots climbing to central trunk
  for (let ri = 0; ri < 5; ri += 1) {
    const ang = (ri / 5) * Math.PI * 2 + 0.3;
    const rx = cx + Math.cos(ang) * 16.5;
    const rz = cz + Math.sin(ang) * 15.5;
    drawBeam(g, [rx, 2, rz], [cx + Math.cos(ang) * 4, 11, cz + Math.sin(ang) * 4], 2.2, 3.0, P.elmBark, 'timber', { bendY: 2.8 });
    // Moss nestled in root crotch
    drawEllipsoid(g, cx + Math.cos(ang) * 10, 4, cz + Math.sin(ang) * 10, 2.0, 1.3, 2.0, P.mossMid, 'foliage');
  }
  // Exposed cut endgrain stubs stamped cleanly after moss/roots on upper bough forks & outer tips
  for (const side of [-1, 1]) {
    boxSafe(g, cx + side * 18, 53, cz - 11, cx + side * 19, 55, cz - 9, P.endgrain, 'endgrain');
  }
  for (let ri = 0; ri < 5; ri += 1) {
    const ang = (ri / 5) * Math.PI * 2 + 0.3;
    const rx = Math.round(cx + Math.cos(ang) * 17.5);
    const rz = Math.round(cz + Math.sin(ang) * 16.5);
    boxSafe(g, rx - 1, 2, rz - 1, rx + 1, 4, rz + 1, P.endgrain, 'endgrain');
  }

  // --- Sculpted Twin Living-Bough Elm Lyre Spine Behind Armor (y = 8..92) ---
  drawCylinder(g, cx, 2, 16, cz - 2, 4.4, 3.6, P.elmBark, 'timber');
  drawCylinder(g, cx, 10, 78, cz, 2.7, 2.4, P.elmHeart, 'timber');
  for (const side of [-1, 1]) {
    const pts = [
      [cx + side * 2, 12, cz - 6],
      [cx + side * 12, 30, cz - 10],
      [cx + side * 18, 54, cz - 10],
      [cx + side * 14, 76, cz - 8],
      [cx + side * 6, 86, cz - 5],
    ];
    drawEvenTube(g, pts, P.elmBark, 'timber');
    // Connect rear elm arch to central stand spine
    boxSafe(g, cx - 2, 74, cz - 8, cx + 2, 78, cz, P.elmBark, 'timber');
    // Clustered emerald leaf sprigs & buds sprouting at living-bough forks
    drawEllipsoid(g, cx + side * 18, 58, cz - 10, 3.0, 2.4, 2.5, P.leafBright, 'foliage');
    drawEllipsoid(g, cx + side * 14, 78, cz - 8, 3.4, 2.6, 2.6, P.mossMid, 'foliage');
    drawEllipsoid(g, cx + side * 15, 81, cz - 7, 1.8, 1.8, 1.8, P.leafBud, 'foliage');
  }

  // --- Oiled Leather Ranger Boots & Leafscale Greaves (y = 2..36) ---
  for (const side of [-1, 1]) {
    const lx = cx + side * 6;
    // Tall dark oiled leather boots grounded on mossy flagstone + root plinth (y = 3..25)
    boxSafe(g, lx - 3, 2, cz - 3, lx + 3, 6, cz + 6, P.leatherDark, 'fur');
    drawEllipsoid(g, lx, 4, cz + 6, 2.6, 1.9, 2.8, P.leatherMid, 'fur');
    drawCylinder(g, lx, 5, 25, cz, 2.9, 3.4, P.leatherMid, 'fur');
    // Front silver-steel & emerald leaf-shaped shin guard
    for (let y = 7; y <= 24; y += 1) {
      const w = y < 12 ? 1.5 : (y > 20 ? 2.5 : 2.8);
      boxSafe(g, lx - w, y, cz + 2, lx + w, y, cz + 4, (y % 4 === 0 ? P.scaleLeafSilver : P.mithrilSilver), 'forged_metal');
    }
    // Scalloped emerald knee leaf-cop
    drawEllipsoid(g, lx, 26, cz + 1.5, 3.6, 2.8, 3.5, P.scaleEmeraldBright, 'scale');
    setSafe(g, lx, 26, cz + 5, P.jadeBright, 'glaze');
    drawCylinder(g, lx, 28, 41, cz, 3.4, 4.3, P.emeraldCloth, 'fabric');
  }

  // --- Asymmetric Draped Woodland Split Tunic & Leafscale Faulds (y = 22..52) ---
  for (let y = 20; y <= 48; y += 1) {
    const t = (48 - y) / 28;
    const rx = lerp(9.2, 12.6, t);
    const rz = lerp(6.8, 8.8, t);
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const nx = dx / rx;
        const nz = dz / rz;
        if (nx * nx + nz * nz > 1.05) continue;
        // Split coat opening straight down center front showing leather belt & boots
        if (nz > 0.45 && Math.abs(dx) < 3.5 && y < 40) continue;
        // Diagonal leaf-tail hem tapering lower toward back & flanks
        const hemCut = nz > 0.3 ? 28 : 20 + Math.abs(Math.sin(dx * 0.6)) * 3;
        if (y < hemCut) continue;
        const isEdge = Math.abs(nx * nx + nz * nz - 1.0) < 0.24 || y <= hemCut + 1;
        const col = isEdge ? P.sageSilk : (Math.sin(dx * 0.8 + t * 2) > 0 ? P.emeraldCloth : P.emeraldClothDark);
        setSafe(g, cx + dx, y, cz + dz, col, isEdge ? 'silk' : 'fabric');
      }
    }
  }
  // Overlapping pointed emerald-and-silver chevron leafscale faulds (y = 38..49)
  for (let y = 38; y <= 49; y += 1) {
    const t = (y - 38) / 11;
    const rx = lerp(11.4, 9.6, t);
    const rz = lerp(8.0, 6.8, t);
    drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.25, (ax, ay, az) => {
      const ang = Math.atan2(az - cz, ax - cx);
      const leaf = Math.sin(ang * 10 + (ay % 3) * 1.1);
      if (ay % 3 === 0 && leaf > 0.25) return P.scaleLeafSilver;
      return leaf > 0 ? P.scaleEmeraldBright : P.scaleEmerald;
    }, 'scale');
  }
  // Ranger leather belt + brass leaf buckle
  drawSuperellipseLayer(g, cx, 50, cz, 9.8, 7.0, 2.3, P.leatherRusset, 'fur');
  boxSafe(g, cx - 2, 49, cz + 7, cx + 2, 51, cz + 8, P.brassBright, 'brass');
  setSafe(g, cx, 50, cz + 8, P.jadeBright, 'glaze');

  // --- Sculpted Leafscale Ranger Cuirass (y = 51..74) ---
  for (let y = 51; y <= 74; y += 1) {
    const t = (y - 51) / 23;
    const chest = Math.sin(t * Math.PI * 0.92);
    const rx = lerp(9.2, 12.6, Math.pow(t, 0.72)) + chest * 1.0;
    const rz = lerp(6.6, 8.6, chest) + (t > 0.76 ? -1.4 * (t - 0.76) * 4 : 0);
    drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.3, (ax, ay, az) => {
      const dx = ax - cx;
      const chevron = Math.floor(Math.abs(dx) * 0.65 + (ay - 51) * 0.75) % 3;
      if (chevron === 0) return P.scaleLeafSilver;
      return chevron === 1 ? P.scaleEmeraldBright : P.scaleEmeraldDeep;
    }, 'scale');
  }
  // Diagonal embossed leather bandolier strap from left shoulder to right hip
  drawBeam(g, [cx - 8, 72, cz + 6], [cx + 9, 50, cz + 7], 1.3, 1.3, P.leatherRusset, 'fur');
  drawBeam(g, [cx - 8, 72, cz - 6], [cx + 9, 50, cz - 6], 1.2, 1.2, P.leatherMid, 'fur');
  setSafe(g, cx + 1, 61, cz + 8, P.brassBright, 'brass');
  // Silver center leaf sternum rib
  for (let y = 53; y <= 70; y += 1) {
    setSafe(g, cx, y, cz + 9, P.mithrilSilver, 'forged_metal');
  }

  // --- Layered Leaf-Petal Pauldrons & Jade-Inlaid Cloak Clasp ---
  for (const side of [-1, 1]) {
    const px = cx + side * 13;
    // Swept pointed leaf-petal shoulder lames curving up toward neck
    for (let lame = 0; lame < 3; lame += 1) {
      drawEllipsoid(
        g,
        px + side * lame * 1.3,
        70 - lame * 3.5,
        cz,
        5.0 - lame * 0.4,
        2.5,
        6.8 - lame * 0.8,
        lame === 0 ? P.scaleLeafSilver : (lame === 1 ? P.scaleEmeraldBright : P.scaleEmeraldDeep),
        'scale'
      );
      setSafe(g, px + side * (2 + lame), 72 - lame * 3, cz, P.mithrilSilver, 'forged_metal');
    }
    // Slender silver-edged leather ranger arm vambraces
    drawBeam(g, [px + side * 2, 60, cz], [px + side * 4.5, 47, cz + 2], 2.5, 2.0, P.emeraldClothDark, 'fabric');
    drawBeam(g, [px + side * 4.5, 47, cz + 2], [px + side * 4, 39, cz + 4], 2.1, 1.9, P.leatherMid, 'fur');
    setSafe(g, px + side * 5.8, 44, cz + 3, P.mithrilSilver, 'forged_metal');
  }

  // Prominent Jade-Inlaid Cloak Clasp at collarbone center-front (brass leaf-frame + jade cabochon)
  drawEllipsoid(g, cx, 71, cz + 7.5, 3.4, 3.0, 1.4, P.brassBright, 'brass');
  drawEllipsoid(g, cx, 71, cz + 8.6, 2.3, 2.2, 1.2, P.jadeBright, 'glaze');
  setSafe(g, cx, 72, cz + 9.4, P.jadeDeep, 'glaze');
  // Gold mantle chains sweeping to both shoulders
  drawBeam(g, [cx - 3, 72, cz + 7], [cx - 9, 73, cz - 4], 0.9, 0.9, P.brass, 'brass');
  drawBeam(g, [cx + 3, 72, cz + 7], [cx + 9, 73, cz - 4], 0.9, 0.9, P.brass, 'brass');

  // --- Flowing Emerald Ranger Half-Cloak (y = 22..73, rear -Z) ---
  for (let y = 22; y <= 73; y += 1) {
    const t = (73 - y) / 51;
    const hw = lerp(10.5, 14.5, t);
    const bz = cz - lerp(6.8, 11.2, t);
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const notch = Math.round(Math.sin(dx * 0.45) * 2.5);
      if (y < 23 + notch) continue;
      const wave = Math.round(Math.cos(dx * 0.52 + t * 2.1) * 1.1);
      const isEdge = Math.abs(Math.abs(dx) - hw) <= 1.1;
      setSafe(g, cx + dx, y, Math.round(bz + wave), isEdge ? P.sageSilk : (wave > 0 ? P.emeraldCloth : P.emeraldClothDark), isEdge ? 'silk' : 'fabric');
      setSafe(g, cx + dx, y, Math.round(bz + wave) + 1, P.sageSilk, 'silk');
    }
  }

  // --- Emerald Leaf-Trimmed Gorget Collar & Antlered Woodland Circlet (y = 74..111) ---
  for (let y = 74; y <= 79; y += 1) {
    const r = lerp(7.4, 5.2, (y - 74) / 5);
    drawSuperellipseLayer(g, cx, y, cz, r, r * 0.92, 2.2, y >= 78 ? P.scaleLeafSilver : P.emeraldClothDark, y >= 78 ? 'scale' : 'fabric');
  }
  drawCylinder(g, cx, 78, 84, cz, 3.6, 3.4, P.elmHeart, 'timber');
  drawEllipsoid(g, cx, 84, cz, 4.6, 5.2, 4.8, P.elmBark, 'timber'); // carved elm head-form
  // Open-faced silver-and-emerald winged brow circlet
  for (let a = 0; a < 36; a += 1) {
    const ang = (a / 36) * Math.PI * 2;
    const tx = cx + Math.cos(ang) * 5.2;
    const tz = cz + Math.sin(ang) * 5.4;
    const rise = Math.sin(ang) > 0.65 ? 2 : 0;
    boxSafe(g, tx, 85, tz, tx, 87 + rise, tz, P.mithrilSilver, 'forged_metal');
  }
  // Carved jade teardrop crown gem centered on brow (+Z)
  boxSafe(g, cx - 1, 86, cz + 5, cx + 1, 89, cz + 6, P.brassBright, 'brass');
  setSafe(g, cx, 88, cz + 6, P.jadeBright, 'glaze');
  // Symmetric branching stag antlers (even core + smooth tapered outer profile!)
  for (const side of [-1, 1]) {
    drawEllipsoid(g, cx + side * 5, 87, cz + 1, 2.0, 2.0, 2.0, P.brass, 'brass');
    const mainBranch = [
      [cx + side * 5, 87, cz],
      [cx + side * 11, 91, cz - 1],
      [cx + side * 17, 97, cz - 1],
      [cx + side * 20, 105, cz + 1],
      [cx + side * 18, 109, cz + 2],
    ];
    drawEvenTube(g, mainBranch, P.hornBone, 'ashlar');
    for (let i = 0; i < mainBranch.length - 1; i += 1) {
      drawBeam(g, mainBranch[i], mainBranch[i + 1], lerp(1.6, 1.0, i / 4), lerp(1.4, 0.85, i / 4), P.hornBone, 'ashlar');
    }
    const browTine = [
      [cx + side * 11, 91, cz - 1],
      [cx + side * 12, 98, cz + 5],
      [cx + side * 10, 103, cz + 7],
    ];
    drawEvenTube(g, browTine, P.hornBone, 'ashlar');
    drawBeam(g, browTine[0], browTine[2], 1.2, 0.8, P.hornBone, 'ashlar', { bendX: side * 0.5, bendZ: 1.5 });
    const crownTine = [
      [cx + side * 17, 97, cz - 1],
      [cx + side * 14, 104, cz - 3],
      [cx + side * 12, 108, cz - 2],
    ];
    drawEvenTube(g, crownTine, P.hornBone, 'ashlar');
  }

  // --- Right Flank (+X): Embossed Leaf-Shaped Leather Quiver + Feathered Arrows ---
  // Mounted diagonally across right-rear hip & braced tightly to armor & elm bough
  for (let i = 0; i <= 26; i += 1) {
    const t = i / 26;
    const qx = lerp(49, 55, t);
    const qy = lerp(38, 66, t);
    const qz = lerp(cz - 1, cz - 5, t);
    const rx = lerp(1.5, 4.4, Math.sin(Math.pow(t, 0.7) * Math.PI * 0.72));
    const rz = lerp(1.2, 2.8, Math.sin(Math.pow(t, 0.7) * Math.PI * 0.72));
    drawEllipsoid(g, qx, qy, qz, rx, 1.3, rz, t > 0.88 ? P.brass : (t > 0.4 ? P.leatherRusset : P.leatherDark), t > 0.88 ? 'brass' : 'fur');
  }
  // Leather suspension strap linking quiver directly to shoulder bough
  drawBeam(g, [52, 62, cz - 4], [cx + 12, 70, cz - 6], 1.2, 1.2, P.leatherMid, 'fur');
  // 5 woodland arrows bristling out of leaf quiver mouth (2-vox shafts!)
  const arrowOffsets = [
    [-2, 0], [0, -1], [2, 0], [-1, 1], [1, 1],
  ];
  for (let ai = 0; ai < arrowOffsets.length; ai += 1) {
    const [ox, oz] = arrowOffsets[ai];
    const bx = 55 + ox;
    const bz = cz - 5 + oz;
    const topY = 79 + (ai % 2) * 3;
    drawEvenColumn(g, bx, 64, topY - 3, bz, P.elmHeart, 'timber');
    boxSafe(g, bx - 1, topY - 4, bz - 1, bx + 1, topY - 1, bz + 1, ai % 2 === 0 ? P.sageSilk : P.ivorySilk, 'silk');
    setSafe(g, bx, topY, bz, P.mithrilSilver, 'forged_metal');
  }

  // --- Left Flank (-X): Recurved Living-Elm Warden Longbow in Root Cradle ---
  // Anchored into base moss/root slab at y = 2 & tied to left elm bough at y = 54
  const bowPts = [
    [16, 4, cz + 2],
    [12, 24, cz + 1],
    [15, 46, cz],
    [12, 68, cz + 1],
    [16, 86, cz + 3],
  ];
  drawEvenTube(g, bowPts, P.elmHeart, 'timber');
  boxSafe(g, 14, 42, cz - 1, 17, 50, cz + 2, P.leatherRusset, 'fur'); // wrapped leather grip
  // Bowstring connecting upper and lower recurve horn nocks (even-aligned!)
  drawBeam(g, [16, 86, cz + 3], [19, 46, cz + 3], 0.9, 0.9, P.ivorySilk, 'silk');
  drawBeam(g, [16, 4, cz + 2], [19, 46, cz + 3], 0.9, 0.9, P.ivorySilk, 'silk');
  // Brace bow securely to left living-bough fork so LOD1 has zero floating limbs
  drawBeam(g, [15, 54, cz], [cx - 17, 54, cz - 10], 1.3, 1.3, P.elmBark, 'timber');

  return finishArmorStandProp(id, g, ctx, { polityId: 'concord_emerald_bough' });
}

// ============================================================================
// 5. arm_sunspire_gilded_cataphract_stand (sunspire_sultanate)
//    Arched cedar-and-brass alcove stand, gilded scale-mail cataphract cuirass,
//    damascene pointed nasal-helm with silk aventail, crescent brass pauldrons,
//    turquoise-lapis mosaic dais, and horizontal scimitar display cradle.
// ============================================================================
export function buildSunspireGildedCataphractStand(ctx = {}) {
  const id = 'arm_sunspire_gilded_cataphract_stand';
  const mats = [
    'ashlar', 'brass', 'endgrain', 'fabric', 'forged_metal',
    'fur', 'glaze', 'iron', 'scale', 'silk', 'timber',
  ];
  const g = makeArmorGrid(74, 114, 58, mats);
  const P = makeArmorPalettes();
  const cx = 37;
  const cz = 26;

  // --- Stepped Sandstone & Turquoise-Lapis Mosaic Dais (y = 0..8) ---
  for (let y = 0; y <= 1; y += 1) {
    drawOctagon(g, cx, y, cz + 2, 26, 22, P.sandstoneDark, 'ashlar');
    drawOctagon(g, cx, y, cz + 3, 26, 22, P.sandstoneDark, 'ashlar');
  }
  for (let y = 2; y <= 5; y += 1) {
    drawOctagon(g, cx, y, cz + 2, 25, 21, y === 5 ? P.sandstoneXZ : P.sandstoneXY, 'ashlar');
  }
  // Inset turquoise & lapis geometric glazed tile band around dais riser
  for (let dz = -21; dz <= 21; dz += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      const nx = Math.abs(dx) / 25;
      const nz = Math.abs(dz) / 21;
      if (nx <= 1 && nz <= 1 && nx + nz <= 1.44 && Math.max(nx, nz) >= 0.94) {
        const pat = (Math.abs(dx) + Math.abs(dz)) % 4;
        setSafe(g, cx + dx, 3, cz + 2 + dz, pat < 2 ? P.turquoiseTile : P.lapisTile, 'glaze');
        setSafe(g, cx + dx, 4, cz + 2 + dz, pat === 1 ? P.turquoiseBright : P.brassDark, pat === 1 ? 'glaze' : 'brass');
      }
    }
  }
  // Upper brass-beaded cedar platform
  drawOctagon(g, cx, 6, cz + 1, 21, 17, P.brass, 'brass');
  drawOctagon(g, cx, 7, cz + 1, 20, 16, P.cedarXY, 'timber');
  drawOctagon(g, cx, 8, cz + 1, 19.5, 15.5, P.sandstoneXZ, 'ashlar');

  // --- Arched Red-Cedar & Gleaming Brass Ogee Alcove Frame (y = 6..111) ---
  for (const side of [-1, 1]) {
    const px = cx + side * 20;
    // Turned brass column bases & fluted cedar alcove shafts
    drawCylinder(g, px, 6, 11, 14, 3.8, 3.2, P.brass, 'brass');
    drawCylinder(g, px, 11, 70, 14, 2.7, 2.5, (ax, ay, az) => (Math.floor(ax + az) % 2 === 0 ? P.cedarXY : P.cedarDark), 'timber');
    setSafe(g, px, 70, 14, P.endgrain, 'endgrain');
    // Brass mid-shaft rings & ornate capital crowns
    drawCylinder(g, px, 40, 42, 14, 3.1, 3.1, P.brassBright, 'brass');
    drawCylinder(g, px, 68, 72, 14, 2.8, 4.0, P.brassBright, 'brass');
  }
  // Pointed Moorish ogee horseshoe arch crowning overhead (y = 70..104)
  for (const side of [-1, 1]) {
    const archPts = [
      [cx + side * 20, 72, 14],
      [cx + side * 21, 82, 14],
      [cx + side * 16, 92, 14],
      [cx + side * 8, 99, 14],
      [cx, 104, 14],
    ];
    drawEvenTube(g, archPts, P.cedarXY, 'timber');
    const trimPts = [
      [cx + side * 17, 73, 15],
      [cx + side * 18, 82, 15],
      [cx + side * 14, 90, 15],
      [cx + side * 7, 96, 15],
      [cx, 101, 15],
    ];
    drawEvenTube(g, trimPts, P.brassBright, 'brass');
  }
  // Solid arched rear glazed turquoise-lapis spandrel & lattice panel (continuous backing!)
  for (let y = 72; y <= 98; y += 1) {
    const t = (y - 72) / 26;
    const hw = Math.round(lerp(18, 2, Math.pow(t, 1.08)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const tileCol = ((dx + y) & 1) === 0 ? P.lapisTile : P.turquoiseTile;
      boxSafe(g, cx + dx, y, 13, cx + dx, y, 14, y >= 87 || Math.abs(dx) >= hw - 3 ? tileCol : P.cedarDark, y >= 87 || Math.abs(dx) >= hw - 3 ? 'glaze' : 'timber');
    }
  }
  // Draped burgundy-and-lapis ceremonial silk valance anchored continuously to rear arch & stand
  for (let y = 26; y <= 84; y += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const wave = Math.round(Math.sin(dx * 0.7) * 0.55);
      const isEdge = Math.abs(dx) >= 11 || y <= 28;
      boxSafe(g, cx + dx, y, 13, cx + dx, y, 14 + Math.max(0, wave), isEdge ? P.goldTrimCloth : (wave > 0 ? P.burgundySilk : P.lapisSilk), 'silk');
    }
  }
  // Solidly tie valance bottom hem straight down onto rear cedar arch stretcher at y = 8..27
  boxSafe(g, cx - 12, 8, 13, cx + 12, 26, 14, P.cedarDark, 'timber');
  boxSafe(g, cx - 20, 8, 13, cx + 20, 11, 15, P.cedarXY, 'timber');
  // Tall brass crescent-and-sun spire finial solidly bridged to ogee arch apex (y = 100..111)
  drawEvenColumn(g, cx, 100, 108, 14, P.brassBright, 'brass');
  drawBeam(g, [cx - 3, 109, 14], [cx, 106, 14], 0.9, 1.1, P.brassBright, 'brass');
  drawBeam(g, [cx + 3, 109, 14], [cx, 106, 14], 0.9, 1.1, P.brassBright, 'brass');
  boxSafe(g, cx - 1, 107, 14, cx + 1, 110, 14, P.goldSun, 'brass');

  // --- Central Cedar Stand & Cataphract Boots / Greaves (y = 8..38) ---
  drawCylinder(g, cx, 8, 76, cz, 3.0, 2.8, P.cedarXY, 'timber');
  boxSafe(g, cx - 2, 72, 14, cx + 2, 76, cz, P.cedarDark, 'timber');
  for (const side of [-1, 1]) {
    const lx = cx + side * 6;
    // Pointed gilded-toe sollerets seated flush on y = 8..11
    boxSafe(g, lx - 3, 8, cz - 2, lx + 3, 12, cz + 6, P.darkIron, 'iron');
    drawEllipsoid(g, lx, 10, cz + 7, 2.2, 1.7, 3.0, P.brassBright, 'brass');
    // Laminated damascene steel & brass greaves
    for (let y = 12; y <= 25; y += 1) {
      drawSuperellipseLayer(g, lx, y, cz, 3.3, 3.6, 2.2, (ax, ay, az) => {
        if (Math.abs(ax - lx) <= 0.6 && az > cz + 1) return P.brassBright;
        return az > cz ? P.damasceneSteel : P.darkIron;
      }, 'forged_metal');
    }
    // Ornate gilded knee disc
    drawEllipsoid(g, lx, 26, cz + 1.5, 3.6, 2.8, 3.6, P.brass, 'brass');
    setSafe(g, lx, 26, cz + 5, P.turquoiseBright, 'glaze');
    // Ivory & lapis billowing silk pantaloons beneath riding skirt
    drawCylinder(g, lx, 28, 38, cz, 3.9, 4.4, side < 0 ? P.ivorySilk : P.ivoryCream, 'silk');
  }

  // --- Flared A-Line Gilded Scale-Mail Cataphract Riding Skirt (y = 28..50) ---
  for (let y = 28; y <= 49; y += 1) {
    const t = (y - 28) / 21;
    const rx = lerp(14.0, 9.8, t);
    const rz = lerp(9.8, 7.2, t);
    drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.35, (ax, ay, az) => {
      // Front parted skirt slit showing royal lapis-and-crimson brocade sash
      if (az > cz + 5 && Math.abs(ax - cx) <= 3.2 && y < 44) return P.lapisSilk;
      if (y === 28 || y === 29) return P.goldTrimCloth;
      const sc = (Math.floor((ax - cx) / 2) + ay) & 1;
      return sc === 0 ? P.scaleGold : P.scaleGoldShade;
    }, (y <= 43 && y >= 28 ? 'scale' : 'scale'));
  }
  // Center front hanging royal lapis & crimson brocade sash
  for (let y = 24; y <= 48; y += 1) {
    boxSafe(g, cx - 3, y, cz + 6, cx + 3, y, cz + 8, y % 5 === 0 ? P.goldTrimCloth : P.lapisBright, 'silk');
    setSafe(g, cx - 3, y, cz + 8, P.brassBright, 'brass');
    setSafe(g, cx + 3, y, cz + 8, P.brassBright, 'brass');
  }
  // Wide crimson leather sash-belt & chahar-aina buckle
  drawSuperellipseLayer(g, cx, 49, cz, 10.6, 7.8, 2.35, P.leatherRusset, 'fur');
  drawSuperellipseLayer(g, cx, 50, cz, 10.6, 7.8, 2.35, P.crimsonWool, 'fabric');
  boxSafe(g, cx - 3, 48, cz + 7, cx + 3, 52, cz + 9, P.brassBright, 'brass');
  setSafe(g, cx, 50, cz + 9, P.turquoiseBright, 'glaze');

  // --- Gilded Scale-Mail Cuirass with Chahar-Aina Four-Mirror Plates (y = 51..72) ---
  for (let y = 51; y <= 72; y += 1) {
    const t = (y - 51) / 21;
    const chest = Math.sin(t * Math.PI * 0.92);
    const rx = lerp(9.4, 12.8, Math.pow(t, 0.72)) + chest * 1.1;
    const rz = lerp(6.8, 8.8, chest) + (t > 0.78 ? -1.2 * (t - 0.78) * 4 : 0);
    drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.35, (ax, ay, az) => {
      const diamond = (Math.abs(Math.round(ax - cx)) + ay) % 3;
      if (diamond === 0) return P.scaleGoldBright;
      return diamond === 1 ? P.scaleGold : P.scaleGoldShade;
    }, 'scale');
  }
  // Front & back circular damascene steel chahar-aina mirror plates ringed in brass
  drawEllipsoid(g, cx, 61, cz + 8.5, 5.2, 5.2, 1.5, P.brassBright, 'brass');
  drawEllipsoid(g, cx, 61, cz + 9.2, 4.0, 4.0, 1.1, P.damasceneSteel, 'forged_metal');
  setSafe(g, cx, 61, cz + 10.2, P.turquoiseBright, 'glaze');
  drawEllipsoid(g, cx, 61, cz - 8.5, 4.8, 4.8, 1.5, P.brass, 'brass');
  drawEllipsoid(g, cx, 61, cz - 9.2, 3.6, 3.6, 1.1, P.damasceneSteel, 'forged_metal');

  // --- Bold Sweeping Upturned Crescent Brass Pauldrons ---
  for (const side of [-1, 1]) {
    const px = cx + side * 13;
    drawEllipsoid(g, px, 68, cz, 5.2, 4.4, 6.8, P.scaleGold, 'scale');
    // Dramatic upturned crescent brass horn-crests standing proud of shoulder silhouette
    const crescentPts = [
      [cx + side * 10, 72, cz],
      [cx + side * 16, 70, cz],
      [cx + side * 21, 75, cz],
      [cx + side * 22, 83, cz],
    ];
    drawEvenTube(g, crescentPts, P.brassBright, 'brass');
    // Dark damascene contrast saddle beneath brass crescent
    drawBeam(g, [cx + side * 13, 68, cz], [cx + side * 19, 73, cz], 1.1, 1.0, P.damasceneSteel, 'forged_metal');
    // Turquoise trailing silk shoulder ribbon
    drawBeam(g, [px + side * 2, 66, cz - 3], [px + side * 4, 46, cz - 8], 1.3, 1.1, P.turquoiseSilk, 'silk');
    // Damascene laminated arm splints
    drawBeam(g, [px + side * 2, 60, cz], [px + side * 4.5, 47, cz + 2], 2.5, 2.0, P.damasceneSteel, 'forged_metal');
    drawEllipsoid(g, px + side * 4.5, 47, cz + 2, 2.4, 2.2, 2.4, P.brass, 'brass');
  }

  // --- Pointed Damascene Nasal-Helm with Open Face & Flowing Silk Aventail (y = 68..100) ---
  // Flowing scalloped turquoise-ivory silk aventail draped BELOW chin/cheeks (open face above!)
  for (let y = 68; y <= 78; y += 1) {
    const t = (y - 68) / 10;
    const rx = lerp(9.4, 5.8, t);
    const rz = lerp(8.6, 5.8, t);
    drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.2, (ax, ay, az) => {
      if (az > cz + 3 && y < 76) return P.ivorySilk;
      return (ay % 3 === 0 ? P.goldTrimCloth : P.turquoiseSilk);
    }, 'silk');
  }
  // Recessed dark shadowed ocular cavity inside helm face above chin aventail
  drawCylinder(g, cx, 77, 84, cz, 4.6, 4.6, P.ironVoid, 'iron');
  // Conical-ogee spired damascene steel helmet skull
  for (let y = 83; y <= 94; y += 1) {
    const t = (y - 83) / 11;
    const r = lerp(5.9, 1.5, Math.pow(t, 1.12));
    drawSuperellipseLayer(g, cx, y, cz, r, r * 1.08, 2.0, (ax, ay, az) => {
      if (Math.abs(ax - cx) <= 0.5 || Math.abs(az - cz) <= 0.5) return P.brassBright;
      return P.damasceneSteel;
    }, 'forged_metal');
  }
  // Steel cheek-wings framing the open dark visor recess
  for (const side of [-1, 1]) {
    boxSafe(g, cx + side * 4, 77, cz - 3, cx + side * 5, 84, cz + 4, P.damasceneSteel, 'forged_metal');
  }
  // Tall brass finial spire needle rising cleanly to y = 100
  drawEvenColumn(g, cx, 93, 99, cz, P.brassBright, 'brass');
  // Ornate brass brow-band, winged eyebrows & projecting nasal bar (+Z)
  drawSuperellipseLayer(g, cx, 84, cz, 6.2, 6.6, 2.2, P.brassBright, 'brass');
  boxSafe(g, cx - 1, 78, cz + 6, cx + 1, 86, cz + 7, P.brassBright, 'brass');

  // --- Front Scimitar Display Cradle Bearing Curved Shamshir (z = 38..47, y = 5..29) ---
  // Twin carved cedar-and-brass fork pedestals firmly rooted on dais y = 5..21
  for (const side of [-1, 1]) {
    const fx = cx + side * 12;
    const fz = cz + 14;
    boxSafe(g, fx - 2, 5, fz - 2, fx + 2, 16, fz + 2, P.cedarXY, 'timber');
    boxSafe(g, fx - 2, 5, fz - 2, fx + 2, 7, fz + 2, P.brassDark, 'brass');
    // Exposed cedar endgrain plugs on outer cradle leg faces
    boxSafe(g, fx + side * 2, 12, fz - 1, fx + side * 2, 14, fz + 1, P.endgrain, 'endgrain');
    // Turquoise medallion inset on front of cradle leg
    setSafe(g, fx, 11, fz + 2, P.turquoiseBright, 'glaze');
    // Brass U-fork arms cradling the scimitar blade/hilt
    boxSafe(g, fx - 2, 16, fz - 2, fx + 2, 17, fz + 2, P.brassBright, 'brass');
    boxSafe(g, fx - 2, 17, fz + 1, fx + 2, 20, fz + 2, P.brass, 'brass');
    boxSafe(g, fx - 2, 17, fz - 2, fx + 2, 20, fz - 1, P.brass, 'brass');
  }
  // Low connecting cedar stretcher beam tying both cradle legs solidly
  boxSafe(g, cx - 12, 8, cz + 13, cx + 12, 10, cz + 15, P.cedarDark, 'timber');
  // Sweeping dramatically curved gilded Sunspire shamshir resting across brass forks
  const bladePts = [
    [cx - 12, 19, cz + 14],
    [cx - 4, 17, cz + 14],
    [cx + 5, 17, cz + 14],
    [cx + 14, 19, cz + 14],
    [cx + 21, 24, cz + 14],
    [cx + 24, 29, cz + 14],
  ];
  drawEvenTube(g, bladePts, (x, y) => (y >= 22 ? P.silverBright : P.silverSteel), 'forged_metal');
  // Brass fuller spine running along top edge of curve
  drawBeam(g, [cx - 10, 20, cz + 15], [cx + 15, 20, cz + 15], 0.7, 0.7, P.brassBright, 'brass');
  // Ornate S-crossguard, lapis silk grip & lion-brass pommel cap
  boxSafe(g, cx - 14, 15, cz + 13, cx - 12, 25, cz + 15, P.brassBright, 'brass');
  drawEvenTube(g, [[cx - 14, 19, cz + 14], [cx - 21, 18, cz + 14]], P.lapisSilk, 'silk');
  drawEllipsoid(g, cx - 22, 17, cz + 14, 1.9, 1.9, 1.6, P.brassBright, 'brass');

  return finishArmorStandProp(id, g, ctx, { polityId: 'sunspire_sultanate' });
}

function clearBoxSafeSafeHelper(g, x0, y0, z0, x1, y1, z1) {
  g.clearBox(
    Math.max(0, Math.round(x0)),
    Math.max(0, Math.round(y0)),
    Math.max(0, Math.round(z0)),
    Math.min(g.dimX - 1, Math.round(x1)),
    Math.min(g.dimY - 1, Math.round(y1)),
    Math.min(g.dimZ - 1, Math.round(z1))
  );
}

// ============================================================================
// 6. arm_greyharbor_admiral_coat_and_trophy_rack (kingdom_greyharbor_south)
//    Polished mahogany maritime trophy cabinet & mannequin, navy-and-brass
//    admiral's brigandine coat, plumed tricorn hat, extended brass spyglass,
//    compass globe & charts, brass ship-wheel crest, and crossed cutlasses.
// ============================================================================
export function buildGreyharborAdmiralCoatAndTrophyRack(ctx = {}) {
  const id = 'arm_greyharbor_admiral_coat_and_trophy_rack';
  const mats = [
    'ashlar', 'brass', 'endgrain', 'fabric', 'feather',
    'forged_metal', 'fur', 'glass', 'glaze', 'silk', 'timber',
  ];
  const g = makeArmorGrid(88, 114, 54, mats);
  const P = makeArmorPalettes();
  const cx = 44;
  const cz = 26;

  // --- Polished Mahogany Maritime Trophy Chest-Cabinet Base (y = 0..23) ---
  // Grounded stepped molding & brass corner bumper feet (solid y = 0..2)
  boxSafe(g, 6, 0, 10, 81, 2, 41, P.mahoganyDark, 'timber');
  for (const bx of [6, 78]) {
    for (const bz of [10, 38]) {
      boxSafe(g, bx, 0, bz, bx + 3, 4, bz + 3, P.brassDark, 'brass');
    }
  }
  // Main cabinet body
  boxSafe(g, 8, 3, 12, 79, 20, 39, P.mahoganyXY, 'timber');
  // Recessed drawer faces & brass ring pulls (left & right bays; center holds crossed cutlasses)
  for (const side of [-1, 1]) {
    const dx = cx + side * 24;
    boxSafe(g, dx - 7, 6, 38, dx + 7, 17, 39, P.mahoganyDark, 'timber');
    boxSafe(g, dx - 6, 7, 39, dx + 6, 16, 40, P.mahoganyXY, 'timber');
    boxSafe(g, dx - 1, 11, 40, dx + 1, 13, 41, P.brassBright, 'brass');
  }
  // Brass sea-chest corner brackets & top overhanging molded slab
  for (const bx of [8, 77]) {
    boxSafe(g, bx, 3, 37, bx + 2, 20, 40, P.brass, 'brass');
  }
  boxSafe(g, 6, 21, 10, 81, 23, 41, P.mahoganyXZ, 'timber');
  boxSafe(g, 7, 21, 40, 80, 22, 42, P.brassDark, 'brass');

  // --- Flanking Fluted Mahogany Cabinet Frame, Coffered Back & Wide Side Trophy Alcoves ---
  // Recessed panelled maritime back wall (z = 11..14, y = 22..90)
  boxSafe(g, 9, 22, 11, 78, 89, 14, P.mahoganyZY, 'timber');
  boxSafe(g, 11, 24, 14, 76, 86, 15, (ax) => ((Math.floor(ax / 6) & 1) === 0 ? P.mahoganyDark : P.mahoganyXY), 'timber');
  // Museum-grade coffered wainscoting panels on rear cabinet face (z = 10..11)
  for (const px0 of [12, 34, 56]) {
    boxSafe(g, px0, 26, 10, px0 + 18, 54, 11, P.mahoganyDark, 'timber');
    boxSafe(g, px0 + 2, 28, 11, px0 + 16, 52, 11, P.mahoganyXY, 'timber');
    boxSafe(g, px0, 58, 10, px0 + 18, 85, 11, P.mahoganyDark, 'timber');
    boxSafe(g, px0 + 2, 60, 11, px0 + 16, 83, 11, P.mahoganyXY, 'timber');
  }
  for (const bx of [10, 76]) {
    boxSafe(g, bx, 23, 10, bx + 1, 25, 11, P.brass, 'brass');
    boxSafe(g, bx, 86, 10, bx + 1, 88, 11, P.brass, 'brass');
  }
  // Glazed nautical teal compass-chart porcelain plaque behind mannequin torso
  boxSafe(g, 28, 52, 15, 60, 72, 15, P.tealChart, 'glaze');
  boxSafe(g, 27, 51, 15, 61, 52, 16, P.brass, 'brass');
  boxSafe(g, 27, 72, 15, 61, 73, 16, P.brass, 'brass');
  // Flanking fluted pilasters & WIDE open side trophy alcoves (x = 12..25 & 63..76!)
  for (const side of [-1, 1]) {
    const px = side < 0 ? 10 : 77;
    boxSafe(g, px - 2, 23, 11, px + 2, 91, 25, P.mahoganyXY, 'timber');
    boxSafe(g, px - 2, 23, 24, px + 2, 90, 25, P.brassDark, 'brass');
    boxSafe(g, px - 1, 91, 23, px + 1, 91, 25, P.endgrain, 'endgrain');
    // Trophy horizontal shelf dividers inside each flank bay
    const sx0 = side < 0 ? 12 : 62;
    const sx1 = side < 0 ? 26 : 75;
    boxSafe(g, sx0, 48, 14, sx1, 50, 25, P.mahoganyXZ, 'timber');
    boxSafe(g, sx0, 48, 25, sx1, 49, 25, P.brassBright, 'brass');
    boxSafe(g, sx0, 74, 14, sx1, 76, 25, P.mahoganyXZ, 'timber');
  }
  // Curved swan-neck admiral's pediment crown (y = 89..98)
  boxSafe(g, 6, 89, 10, 81, 92, 26, P.mahoganyXZ, 'timber');
  boxSafe(g, 7, 91, 25, 80, 92, 26, P.brassBright, 'brass');
  for (const side of [-1, 1]) {
    const crownPts = [
      [cx + side * 34, 92, 16],
      [cx + side * 23, 97, 16],
      [cx + side * 11, 99, 16],
    ];
    drawEvenTube(g, crownPts, P.mahoganyDark, 'timber');
    drawEllipsoid(g, cx + side * 11, 99, 17, 2.0, 2.0, 2.0, P.brassBright, 'brass');
  }

  // --- Gleaming Brass Ship-Wheel Crest Crowning Cabinet Top (y = 88..113, z = 14..18) ---
  const wheelY = 101;
  drawEvenColumn(g, cx, 88, wheelY + 6, 15, P.mahoganyDark, 'timber');
  drawEvenRingXY(g, cx, wheelY, 15, 17, 9.6, P.brassBright, 'brass', 40);
  for (let si = 0; si < 8; si += 1) {
    const ang = (si / 8) * Math.PI * 2;
    drawEvenTube(g, [
      [cx, wheelY, 16],
      [cx + Math.cos(ang) * 12.0, wheelY + Math.sin(ang) * 12.0, 16],
    ], si % 2 === 0 ? P.brassBright : P.brass, 'brass');
  }
  drawEllipsoid(g, cx, wheelY, 17, 2.8, 2.8, 2.0, P.brassBright, 'brass');
  setSafe(g, cx, wheelY, 19, P.cobaltPorcelain, 'glaze');

  // --- Open Wide Side Trophy Shelf Contents (unobstructed straight-on!) ---
  // Left Upper Shelf (x = 12..25, y = 51..68): Extended Brass Admiral's Spyglass on V-Cradles
  boxSafe(g, 14, 51, 18, 15, 56, 20, P.brassDark, 'brass');
  boxSafe(g, 22, 51, 18, 23, 60, 20, P.brassDark, 'brass');
  drawBeam(g, [13, 56, 19], [24, 62, 23], 1.5, 2.5, P.brassBright, 'brass');
  boxSafe(g, 16, 57, 19, 20, 60, 22, P.mahoganyDark, 'timber');
  drawEllipsoid(g, 24, 62, 24, 2.2, 2.2, 1.1, P.lensGlass, 'glass');

  // Left Lower Shelf (x = 12..25, y = 24..38): Brass Compass Dome on Crimson Velvet Cushion
  boxSafe(g, 14, 24, 16, 23, 26, 23, P.crimsonWool, 'silk');
  drawCylinder(g, 18.5, 27, 30, 19.5, 3.0, 2.8, P.brassBright, 'brass');
  drawEllipsoid(g, 18.5, 31, 19.5, 2.4, 2.0, 2.4, P.domeGlass, 'glass');

  // Right Upper Shelf (x = 62..75, y = 51..68): Glazed Cobalt-and-Ivory Porcelain Sea-Globe
  drawCylinder(g, 68.5, 51, 54, 19.5, 2.6, 1.8, P.brass, 'brass');
  drawEllipsoid(g, 68.5, 60, 19.5, 4.4, 4.4, 4.4, (ax, ay) => {
    return Math.sin(ax * 0.75 + ay * 0.5) > 0.2 ? P.pearlPorcelain : P.cobaltPorcelain;
  }, 'glaze');
  drawEvenRingXY(g, 68.5, 60, 18, 19, 5.0, P.brassBright, 'brass', 24);

  // Right Lower Shelf (x = 62..75, y = 24..38): Leather Admiral's Logbook & Rolled Charts
  boxSafe(g, 63, 24, 16, 74, 27, 23, P.leatherDark, 'fur');
  boxSafe(g, 64, 25, 22, 73, 26, 23, P.ivoryScroll, 'ashlar');
  drawBeam(g, [64, 29, 18], [73, 29, 21], 1.7, 1.7, P.ivoryScroll, 'ashlar');
  boxSafe(g, 68, 27, 17, 69, 31, 21, P.crimsonWool, 'silk');

  // --- Mannequin Stand & Navy-and-Brass Admiral's Brigandine Coat (y = 24..83) ---
  drawCylinder(g, cx, 23, 28, cz, 4.4, 3.6, P.mahoganyDark, 'timber');
  drawCylinder(g, cx, 28, 79, cz, 2.8, 2.6, P.mahoganyXY, 'timber');
  // Ivory waistcoat & breeches under flared swallowtail coat-tails
  for (let y = 29; y <= 50; y += 1) {
    drawSuperellipseLayer(g, cx, y, cz, 7.2, 5.6, 2.2, P.ivorySilk, 'silk');
  }

  // Flared navy wool swallowtail coat-tails with crisp 1-vox brass piping!
  for (let y = 28; y <= 50; y += 1) {
    const t = (50 - y) / 22;
    const rx = lerp(9.4, 13.6, t);
    const rz = lerp(7.0, 9.2, t);
    const frontCut = lerp(3.2, 7.4, t);
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const nx = dx / rx;
        const nz = dz / rz;
        if (nx * nx + nz * nz > 1.02) continue;
        if (nz > 0.35 && Math.abs(dx) < frontCut) continue;
        const isFrontSeam = nz > 0.35 && Math.abs(Math.abs(dx) - frontCut) <= 1.0;
        const isHem = y === 28;
        const col = (isFrontSeam || isHem)
          ? P.brassBright
          : (Math.sin(dx * 0.55) < 0 ? P.navyCoatShade : P.navyCoat);
        setSafe(g, cx + dx, y, cz + dz, col, (isFrontSeam || isHem) ? 'brass' : 'fabric');
      }
    }
  }
  // Crimson-and-gold naval waist sash
  drawSuperellipseLayer(g, cx, 49, cz, 9.8, 7.4, 2.35, P.crimsonWool, 'silk');
  drawSuperellipseLayer(g, cx, 50, cz, 9.8, 7.4, 2.35, P.crimsonBright, 'silk');
  boxSafe(g, cx - 2, 48, cz + 7, cx + 2, 51, cz + 8, P.brassBright, 'brass');

  // Sculpted navy admiral's brigandine cuirass coat torso (y = 51..72)
  for (let y = 51; y <= 72; y += 1) {
    const t = (y - 51) / 21;
    const chest = Math.sin(t * Math.PI * 0.92);
    const rx = lerp(9.2, 13.0, Math.pow(t, 0.72)) + chest * 1.1;
    const rz = lerp(6.8, 8.8, chest) + (t > 0.78 ? -1.2 * (t - 0.78) * 4 : 0);
    drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.4, (ax, ay, az) => {
      const dz = az - cz;
      return dz > rz * 0.55 ? P.navyCoatLight : (dz < -rz * 0.6 ? P.navyCoatShade : P.navyCoat);
    }, 'fabric');
  }
  // Exposed center steel brigandine slats + flush double-breasted brass anchor buttons
  for (let y = 52; y <= 63; y += 1) {
    boxSafe(g, cx - 3, y, cz + 7, cx + 3, y, cz + 8, y % 3 === 0 ? P.brassBright : P.silverSteel, y % 3 === 0 ? 'brass' : 'forged_metal');
  }
  for (const by of [53, 57, 61, 65, 68]) {
    boxSafe(g, cx - 5, by, cz + 7, cx - 5, by, cz + 8, P.brassBright, 'brass');
    boxSafe(g, cx + 5, by, cz + 7, cx + 5, by, cz + 8, P.brassBright, 'brass');
  }
  // Flared lapel trims & ruffled ivory silk cravat/jabot at sternum
  boxSafe(g, cx - 3, 63, cz + 6, cx + 3, 72, cz + 8, P.ivorySilk, 'silk');
  drawBeam(g, [cx - 6, 71, cz + 7], [cx - 4, 52, cz + 8], 0.85, 0.85, P.brassBright, 'brass');
  drawBeam(g, [cx + 6, 71, cz + 7], [cx + 4, 52, cz + 8], 0.85, 0.85, P.brassBright, 'brass');
  // Diagonal crimson ceremonial baldrick sash across chest
  drawBeam(g, [cx - 9, 71, cz + 6], [cx + 9, 50, cz + 8], 1.35, 1.35, P.crimsonWool, 'silk');
  // Standing crimson-trimmed admiral's collar
  for (let y = 71; y <= 75; y += 1) {
    drawSuperellipseLayer(g, cx, y, cz, 7.0, 6.2, 2.2, y === 75 ? P.brassBright : P.crimsonDeep, y === 75 ? 'brass' : 'fabric');
  }

  // Bullion gold braided epaulettes & gold-laced navy sleeves
  for (const side of [-1, 1]) {
    const px = cx + side * 13;
    drawEllipsoid(g, px, 70, cz, 5.2, 2.2, 5.2, P.brassBright, 'brass');
    for (let dz = -4; dz <= 4; dz += 2) {
      boxSafe(g, px + side * 4, 65, cz + dz, px + side * 5, 69, cz + dz + 1, P.brass, 'brass');
    }
    drawBeam(g, [px + side * 2, 65, cz], [px + side * 4.5, 49, cz + 2], 2.9, 2.5, P.navyCoat, 'fabric');
    drawCylinder(g, px + side * 4.5, 46, 51, cz + 2, 3.2, 3.0, P.brassBright, 'brass');
    drawCylinder(g, px + side * 4.5, 47, 50, cz + 2, 3.0, 2.8, P.navyCoatLight, 'fabric');
  }

  // --- Plumed Cocked Tricorn Hat on Carved Walnut Mannequin Knob (y = 75..95) ---
  drawEllipsoid(g, cx, 80, cz, 4.4, 4.8, 4.6, P.endgrainDark, 'endgrain');
  drawEllipsoid(g, cx, 85, cz, 5.6, 3.8, 5.6, P.navyCoat, 'fabric');
  // Continuous vertically filled upturned triangular brim (zero orphan rim cells!)
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dz = -8; dz <= 10; dz += 1) {
      const adx = Math.abs(dx);
      const maxX = lerp(12.2, 2.2, (dz + 6) / 16);
      if (adx > maxX) continue;
      const brimDist = Math.max(adx / Math.max(1, maxX), Math.abs(dz - 1) / 9);
      const lift = brimDist > 0.6 ? Math.round((brimDist - 0.6) * 14) : 0;
      const isEdge = brimDist > 0.87 || adx >= maxX - 1;
      for (let y = 83; y <= 84 + lift; y += 1) {
        const topLip = y >= 83 + lift;
        setSafe(g, cx + dx, y, cz + dz, isEdge && topLip ? P.brassBright : (y === 83 ? P.navyCoatShade : P.navyCoat), isEdge && topLip ? 'brass' : 'fabric');
      }
    }
  }
  // Gold cockade rosette on front-left brim
  drawEllipsoid(g, cx + 5, 87, cz + 4, 2.0, 2.0, 1.3, P.brassBright, 'brass');
  setSafe(g, cx + 5, 87, cz + 5, P.crimsonBright, 'silk');
  // Sweeping crimson-and-ivory ostrich plume arcing off right brim (even-aligned!)
  const hatPlume = [
    [cx + 4, 87, cz + 2],
    [cx + 1, 91, cz + 1],
    [cx - 6, 94, cz - 1],
    [cx - 12, 91, cz - 3],
    [cx - 14, 85, cz - 4],
  ];
  drawEvenTube(g, hatPlume, (x, y) => (y >= 91 ? P.plumeIvory : P.plumeCrimson), 'feather');
  drawEvenColumn(g, cx - 14, 83, 87, cz - 4, P.plumeCrimson, 'feather');

  // --- Front Cabinet Apron: Navy Anchor Shield & Sleek Curved Crossed Cutlasses ---
  for (let y = 5; y <= 19; y += 1) {
    const hw = y < 12 ? Math.round(lerp(1.5, 6.4, (y - 5) / 7)) : 6;
    boxSafe(g, cx - hw, y, 40, cx + hw, y, 41, (Math.abs(hw) > 5 || y === 19) ? P.brassBright : P.navyCoat, 'fabric');
  }
  boxSafe(g, cx, 7, 42, cx, 16, 42, P.brassBright, 'brass');
  boxSafe(g, cx - 3, 14, 42, cx + 3, 14, 42, P.brassBright, 'brass');
  boxSafe(g, cx - 3, 7, 42, cx + 3, 8, 42, P.brassBright, 'brass');
  // Sleek curved boarding cutlasses pinned cleanly across lower cabinet front
  for (const side of [-1, 1]) {
    const bladePts = [
      [cx + side * 12, 6, 42],
      [cx + side * 4, 10, 42],
      [cx - side * 5, 14, 42],
      [cx - side * 15, 18, 41],
      [cx - side * 19, 19, 41],
    ];
    for (let i = 0; i < bladePts.length - 1; i += 1) {
      drawBeam(g, bladePts[i], bladePts[i + 1], lerp(1.1, 0.7, i / 4), lerp(1.0, 0.55, i / 4), P.silverBright, 'forged_metal');
    }
    drawEvenTube(g, bladePts.slice(0, 3), P.silverSteel, 'forged_metal');
    // Ornate curved brass basket knuckle-guard & dark leather grip
    drawEllipsoid(g, cx + side * 13, 6, 42, 2.8, 2.6, 1.8, P.brassBright, 'brass');
    drawBeam(g, [cx + side * 14, 5, 42], [cx + side * 19, 3, 41], 1.1, 1.0, P.leatherDark, 'fur');
    // Bracket collars pinning hilts cleanly onto cabinet front
    boxSafe(g, cx + side * 12, 5, 39, cx + side * 13, 7, 42, P.brassDark, 'brass');
  }

  return finishArmorStandProp(id, g, ctx, { polityId: 'kingdom_greyharbor_south' });
}
