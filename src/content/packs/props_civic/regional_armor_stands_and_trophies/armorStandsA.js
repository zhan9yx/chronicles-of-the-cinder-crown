/**
 * @file src/content/packs/props_civic/regional_armor_stands_and_trophies/armorStandsA.js
 * Pure-JS 0.02m micro-voxel sculptors for cultural armor stands 1-3:
 *   1. arm_morningstar_paladin_plate_stand    [kingdom_morningstar]
 *   2. arm_ironthorn_vanguard_brigandine_stand [marches_ironthorn]
 *   3. arm_copperanvil_runed_dwarven_harness  [commonwealth_copperanvil]
 */

import {
  boxSafe,
  clamp,
  clearBoxSafe,
  drawBeam,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawEvenColumn,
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
  shadeHex,
  stampEven2,
} from './armorCraftHelpers.js';

// ============================================================================
// 1. arm_morningstar_paladin_plate_stand (kingdom_morningstar)
//    Carved oak mannequin, fluted silver-steel paladin plate, golden sunburst
//    gorget, crested plumed helm, crimson wool half-cape, greatsword & shield
//    on stepped octagonal limestone & oak dais.
// ============================================================================
export function buildMorningstarPaladinPlateStand(ctx = {}) {
  const id = 'arm_morningstar_paladin_plate_stand';
  const mats = [
    'ashlar', 'brass', 'endgrain', 'fabric', 'feather',
    'forged_metal', 'iron', 'silk', 'stone', 'timber',
  ];
  const g = makeArmorGrid(68, 114, 56, mats);
  const P = makeArmorPalettes();
  const cx = 34;
  const cz = 26;

  // --- Stepped Octagonal Limestone & Oak Dais (y = 0..8) ---
  for (let y = 0; y <= 1; y += 1) {
    drawOctagon(g, cx, y, cz, 26, 22, P.slateDark, 'stone');
    drawOctagon(g, cx, y, cz + 1, 26, 22, P.slateDark, 'stone');
  }
  for (let y = 2; y <= 4; y += 1) {
    drawOctagon(g, cx, y, cz, 25, 21, y === 4 ? P.limeXZ : P.limeXY, 'ashlar');
  }
  // Carved chamfer molding around lower stone plinth
  drawOctagon(g, cx, 4, cz, 25.6, 21.6, P.limeDark, 'ashlar');
  drawOctagon(g, cx, 4, cz, 24.4, 20.4, P.limeXZ, 'ashlar');

  // Brass riser inlay trim band
  drawOctagon(g, cx, 5, cz, 20.2, 16.8, P.brassDark, 'brass');
  for (let y = 5; y <= 8; y += 1) {
    drawOctagon(g, cx, y, cz, 19.2, 15.8, y === 8 ? P.oakXZ : P.oakXY, 'timber');
  }
  // Brass top bevel rim on oak dais & oak dowel endgrain plugs
  for (let a = 0; a < 32; a += 1) {
    const ang = (a / 32) * Math.PI * 2;
    const bx = cx + Math.cos(ang) * 19.0;
    const bz = cz + Math.sin(ang) * 15.5;
    if (a % 4 === 0) {
      setSafe(g, bx, 8, bz, P.brassBright, 'brass');
    } else if (a % 2 === 0) {
      setSafe(g, bx, 7, bz, P.brass, 'brass');
    }
  }
  for (const dx of [-13, 13]) {
    for (const dz of [-9, 9]) {
      setSafe(g, cx + dx, 8, cz + dz, P.endgrain, 'endgrain');
    }
  }

  // Crimson royal silk runner cascading across front dais step (z = 34..47)
  boxSafe(g, cx - 8, 8, cz + 4, cx + 8, 9, cz + 15, P.crimsonWool, 'silk');
  boxSafe(g, cx - 7, 8, cz + 4, cx + 7, 9, cz + 15, P.crimsonBright, 'silk');
  boxSafe(g, cx - 8, 5, cz + 15, cx + 8, 9, cz + 16, P.crimsonDeep, 'silk');
  boxSafe(g, cx - 8, 5, cz + 16, cx + 8, 5, cz + 21, P.crimsonWool, 'silk');
  boxSafe(g, cx - 8, 2, cz + 21, cx + 8, 5, cz + 22, P.crimsonDeep, 'silk');
  // Gold brocade borders on runner
  for (let z = cz + 4; z <= cz + 15; z += 1) {
    setSafe(g, cx - 8, 9, z, P.goldSun, 'brass');
    setSafe(g, cx + 8, 9, z, P.goldSun, 'brass');
  }
  for (let x = cx - 8; x <= cx + 8; x += 1) {
    setSafe(g, x, 5, cz + 21, P.goldTrimCloth, 'silk');
    setSafe(g, x, 9, cz + 15, P.goldTrimCloth, 'silk');
  }

  // --- Carved Oak Cruciform Armor Mannequin Stand (y = 9..84) ---
  drawCylinder(g, cx, 9, 13, cz, 5.2, 4.0, P.oakDarkXY, 'timber');
  drawCylinder(g, cx, 13, 15, cz, 4.4, 4.2, P.brassDark, 'brass');
  drawCylinder(g, cx, 15, 76, cz, 2.8, 2.6, P.oakXY, 'timber');
  // Cruciform carved base feet seated firmly on y = 9..11
  boxSafe(g, cx - 12, 9, cz - 2, cx + 12, 11, cz + 2, P.oakDarkXZ, 'timber');
  boxSafe(g, cx - 2, 9, cz - 11, cx + 2, 11, cz + 11, P.oakDarkZY, 'timber');
  for (const fx of [cx - 12, cx + 12]) {
    boxSafe(g, fx, 9, cz - 2, fx, 11, cz + 2, P.endgrainDark, 'endgrain');
    setSafe(g, fx, 12, cz, P.brass, 'brass');
  }
  for (const fz of [cz - 11, cz + 11]) {
    boxSafe(g, cx - 2, 9, fz, cx + 2, 11, fz, P.endgrainDark, 'endgrain');
  }
  // Oak shoulder & hip crossbar pegs
  boxSafe(g, cx - 19, 66, cz - 1, cx + 19, 68, cz + 1, P.oakDarkXY, 'timber');
  boxSafe(g, cx - 19, 66, cz - 1, cx - 19, 68, cz + 1, P.endgrain, 'endgrain');
  boxSafe(g, cx + 19, 66, cz - 1, cx + 19, 68, cz + 1, P.endgrain, 'endgrain');

  // --- Articulated Greaves & Sabatons (y = 9..34) ---
  for (const side of [-1, 1]) {
    const lx = cx + side * 6;
    // Sabaton boots pointing slightly outward (+Z front)
    boxSafe(g, lx - 3, 9, cz - 2, lx + 3, 12, cz + 7, P.silverSteel, 'forged_metal');
    drawEllipsoid(g, lx + side * 0.5, 10.5, cz + 7, 2.6, 1.8, 3.0, P.silverBright, 'forged_metal');
    // Ribbed articulated foot lames
    for (let z = cz + 1; z <= cz + 6; z += 2) {
      boxSafe(g, lx - 3, 12, z, lx + 3, 12, z, P.iron, 'iron');
    }
    setSafe(g, lx, 11, cz + 9, P.brassBright, 'brass');
    // Carved oak leg post core + fluted steel greave shell
    drawCylinder(g, lx, 12, 34, cz, 2.6, 3.0, P.oakDarkXY, 'timber');
    for (let y = 12; y <= 24; y += 1) {
      const r = lerp(3.2, 3.8, (y - 12) / 12);
      drawSuperellipseLayer(g, lx, y, cz, r, r * 1.05, 2.2, (ax, ay, az) => {
        if (Math.abs(ax - lx) <= 0.5 && az > cz + 1) return P.silverBright;
        return az > cz ? P.silverSteel : P.silverShade;
      }, 'forged_metal');
    }
    // Knee poleyn with winged golden-brass side fin
    drawEllipsoid(g, lx, 26, cz + 1.5, 3.8, 3.0, 3.8, P.silverBright, 'forged_metal');
    boxSafe(g, lx + side * 3, 24, cz - 1, lx + side * 5, 28, cz + 2, P.brass, 'brass');
    setSafe(g, lx + side * 5, 26, cz + 1, P.brassBright, 'brass');
    setSafe(g, lx, 26, cz + 5, P.goldSun, 'brass');
    // Fluted cuisse (thigh plate)
    for (let y = 28; y <= 40; y += 1) {
      const r = lerp(3.7, 4.6, (y - 28) / 12);
      drawSuperellipseLayer(g, lx, y, cz, r, r * 1.02, 2.3, (ax, ay, az) => {
        const flute = Math.abs(Math.round(ax - lx)) === 2 && az > cz + 1;
        return flute ? P.silverShade : (az > cz + 1 ? P.silverBright : P.silverSteel);
      }, 'forged_metal');
    }
  }

  // --- Royal Blue & Crimson Tabard Strip (y = 22..47, front & rear) ---
  for (let y = 22; y <= 46; y += 1) {
    const sway = Math.sin((46 - y) * 0.14) * 0.5;
    boxSafe(g, cx - 3, y, cz + 5 + sway, cx + 3, y, cz + 7 + sway, P.royalBlue, 'silk');
    boxSafe(g, cx - 3, y, cz - 6, cx + 3, y, cz - 4, P.royalBlueDeep, 'silk');
    if (y % 4 === 0 && y > 24) {
      setSafe(g, cx, y, cz + 7 + sway, P.goldSun, 'brass');
    }
    setSafe(g, cx - 3, y, cz + 7 + sway, P.goldTrimCloth, 'silk');
    setSafe(g, cx + 3, y, cz + 7 + sway, P.goldTrimCloth, 'silk');
  }
  boxSafe(g, cx - 4, 22, cz + 5, cx + 4, 23, cz + 7, P.goldTrimCloth, 'silk');

  // --- Layered Waist Faulds & Hanging Articulated Tassets (y = 37..52) ---
  for (let y = 46; y <= 52; y += 1) {
    const t = (y - 46) / 6;
    const rx = lerp(11.6, 9.8, t);
    const rz = lerp(8.0, 6.8, t);
    const isTrim = (y === 46 || y === 49 || y === 52);
    drawSuperellipseLayer(
      g,
      cx,
      y,
      cz,
      rx,
      rz,
      2.3,
      isTrim ? P.iron : P.silverSteel,
      isTrim ? 'iron' : 'forged_metal'
    );
    if (y === 47 || y === 50) {
      setSafe(g, cx - rx + 1, y, cz + 4, P.brass, 'brass');
      setSafe(g, cx + rx - 1, y, cz + 4, P.brass, 'brass');
    }
  }
  // Articulated tasset skirt plates (front left, front right, left side, right side)
  for (const side of [-1, 1]) {
    for (let y = 36; y <= 46; y += 1) {
      const lame = (y - 36) % 3 === 0;
      boxSafe(
        g,
        cx + side * 4,
        y,
        cz + 6,
        cx + side * 10,
        y,
        cz + 8,
        lame ? P.brassDark : P.silverSteel,
        lame ? 'brass' : 'forged_metal'
      );
      // Leather buckle straps connecting fauld to tasset
      if (y >= 44 && y <= 48) {
        setSafe(g, cx + side * 7, y, cz + 8, P.crimsonDeep, 'fabric');
      }
      // Side hip tassets
      boxSafe(
        g,
        cx + side * 10,
        y + 1,
        cz - 4,
        cx + side * 12,
        y + 1,
        cz + 4,
        lame ? P.iron : P.silverShade,
        lame ? 'iron' : 'forged_metal'
      );
    }
  }

  // Heavy knightly waist belt with gleaming golden lion-buckle
  drawSuperellipseLayer(g, cx, 50, cz, 10.6, 7.6, 2.35, P.crimsonDeep, 'fabric');
  drawSuperellipseLayer(g, cx, 51, cz, 10.6, 7.6, 2.35, P.crimsonWool, 'fabric');
  boxSafe(g, cx - 2, 49, cz + 7, cx + 2, 52, cz + 9, P.brassBright, 'brass');
  setSafe(g, cx, 50, cz + 9, P.silverBright, 'forged_metal');

  // --- Globose Fluted Silver-Steel Breastplate & Backplate (y = 52..72) ---
  for (let y = 52; y <= 72; y += 1) {
    const t = (y - 52) / 20;
    const chestCurve = Math.sin(t * Math.PI * 0.92);
    const rx = lerp(9.4, 13.0, Math.pow(t, 0.72)) + chestCurve * 1.4;
    const rz = lerp(6.8, 9.2, chestCurve) + (t > 0.75 ? -1.4 * (t - 0.75) * 4 : 0);
    drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.4, (ax, ay, az) => {
      const dx = ax - cx;
      const dz = az - cz;
      // Front Gothic radiating vertical flutes
      if (dz > rz * 0.6) {
        const spread = 1 + t * 0.85;
        const flutePos = Math.abs(dx) / spread;
        if (Math.abs(dx) <= 0.6) return P.silverBright; // crisp medial keel
        if (Math.abs(flutePos - 2.4) < 0.48 || Math.abs(flutePos - 4.8) < 0.48) return P.silverShade;
        if (Math.abs(flutePos - 3.6) < 0.55) return P.silverBright;
        return P.silverSteel;
      }
      // Sculpted backplate spinal keel & subtle flank flutes
      if (dz < -rz * 0.6) {
        if (Math.abs(dx) <= 0.6) return P.silverBright;
        if (Math.abs(Math.abs(dx) - 4) < 0.6) return P.silverShade;
      }
      return P.silverSteel;
    }, 'forged_metal');
  }
  // Ornate brass armhole roping borders & lower chest V-trim flush on steel
  for (let i = -8; i <= 8; i += 1) {
    const vy = 56 + Math.round(Math.abs(i) * 0.65);
    const rzFront = cz + Math.round(lerp(8.8, 7.6, Math.abs(i) / 8));
    boxSafe(g, cx + i, vy - 1, rzFront - 2, cx + i, vy, rzFront, (vy % 2 === 0 ? P.brassBright : P.brassDark), 'brass');
  }
  // Subtle MorningStar golden sunburst crest embossed on upper sternum
  for (let a = 0; a < 12; a += 1) {
    const ang = (a / 12) * Math.PI * 2;
    const len = a % 2 === 0 ? 4.2 : 2.6;
    for (let r = 1; r <= len; r += 0.8) {
      setSafe(g, cx + Math.cos(ang) * r, 64 + Math.sin(ang) * r, cz + 9, P.goldSun, 'brass');
    }
  }
  drawEllipsoid(g, cx, 64, cz + 9, 1.8, 1.8, 1.2, P.brassBright, 'brass');

  // --- Golden Sunburst Gorget Collar (y = 72..78) ---
  for (let y = 72; y <= 77; y += 1) {
    const r = lerp(8.8, 6.2, (y - 72) / 5);
    drawSuperellipseLayer(g, cx, y, cz, r, r * 0.88, 2.2, y >= 76 ? P.brassBright : P.silverSteel, y >= 76 ? 'brass' : 'forged_metal');
  }
  // Radiating golden sunburst rays around front gorget collar
  for (let a = -5; a <= 5; a += 1) {
    const ang = (a / 10) * Math.PI;
    const bx = cx + Math.sin(ang) * 7.2;
    const bz = cz + Math.cos(ang) * 6.5;
    const ry = a % 2 === 0 ? 71 : 72;
    boxSafe(g, bx, ry, bz, bx, 76, bz, a % 2 === 0 ? P.brassBright : P.goldSun, 'brass');
  }

  // --- Multi-Lame Domed Pauldrons, Besagews & Gauntlets ---
  for (const side of [-1, 1]) {
    const px = cx + side * 14;
    // Haute-piece neck guard fins rising sharply flanking the gorget
    for (let y = 72; y <= 79; y += 1) {
      boxSafe(g, cx + side * 8, y, cz - 4, cx + side * 10, y, cz + 4, y === 79 ? P.brassBright : P.silverSteel, y === 79 ? 'brass' : 'forged_metal');
    }
    // Domed upper pauldron cap + 3 overlapping downward shoulder lames
    drawEllipsoid(g, px, 68, cz, 5.8, 5.4, 7.6, P.silverBright, 'forged_metal');
    for (let lame = 0; lame < 3; lame += 1) {
      const ly = 64 - lame * 4;
      const lr = 4.6 - lame * 0.4;
      drawEllipsoid(g, px + side * (1.2 + lame * 0.6), ly, cz, lr, 2.6, 5.8 - lame * 0.5, lame % 2 === 0 ? P.silverSteel : P.iron, lame % 2 === 0 ? 'forged_metal' : 'iron');
      setSafe(g, px + side * (5 + lame * 0.5), ly, cz, P.brass, 'brass');
    }
    // Gold sunburst edge trim along pauldron crest
    for (let dz = -5; dz <= 5; dz += 1) {
      setSafe(g, px + side * 2, 73 - Math.abs(dz) * 0.4, cz + dz, P.goldSun, 'brass');
    }
    // Besagew circular brass lance-guard disc at armpit front
    drawEllipsoid(g, cx + side * 11.5, 65, cz + 6.5, 3.0, 3.0, 1.3, P.brassBright, 'brass');
    setSafe(g, cx + side * 11.5, 65, cz + 7.5, P.crimsonWool, 'silk');

    // Upper rerebrace, elbow couter, vambrace & armored gauntlet reaching weapon/shield
    drawBeam(g, [px + side * 2, 58, cz], [px + side * 4.5, 48, cz + 3], 3.0, 2.5, P.silverSteel, 'forged_metal');
    drawEllipsoid(g, px + side * 4.5, 48, cz + 3, 2.9, 2.6, 2.9, P.brass, 'brass');
    const handX = side === -1 ? 15 : 51;
    const handY = side === -1 ? 49 : 46;
    const handZ = side === -1 ? cz + 8 : cz + 7;
    drawBeam(g, [px + side * 4.5, 48, cz + 3], [handX, handY, handZ], 2.5, 2.1, P.silverBright, 'forged_metal');
    drawEllipsoid(g, handX, handY, handZ, 2.5, 2.4, 2.8, P.iron, 'iron');
    setSafe(g, handX, handY + 1, handZ + 2, P.brassBright, 'brass');
  }

  // --- Crimson Wool Half-Cape Draped Down Back (y = 18..73, z = 12..21) ---
  for (let y = 18; y <= 73; y += 1) {
    const t = (73 - y) / 55;
    const halfW = lerp(11.5, 16.5, Math.pow(t, 0.85));
    const backZ = cz - lerp(7.2, 11.5, Math.pow(t, 0.78));
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      // Diagonal scalloped noble half-cape silhouette (longer on mannequin-left/+X)
      const edgeOffset = Math.round((dx / Math.max(1, halfW)) * 4.5);
      if (y < 20 + edgeOffset && t > 0.7) continue;
      const pleat = Math.round(Math.sin(dx * 0.62 + t * 1.4) * 1.25);
      const px = cx + dx;
      const pz = Math.round(backZ + pleat);
      const isHem = y <= 23 + edgeOffset;
      const isBorder = Math.abs(Math.abs(dx) - halfW) <= 1.1;
      const col = isHem || isBorder
        ? P.goldTrimCloth
        : (pleat < 0 ? P.crimsonDeep : (pleat > 0 ? P.crimsonBright : P.crimsonWool));
      // 2 voxels thick so LOD1 holds cape seamlessly
      setSafe(g, px, y, pz, col, isHem ? 'silk' : 'fabric');
      setSafe(g, px, y, pz + 1, isBorder ? P.ivorySilk : P.crimsonDeep, isBorder ? 'silk' : 'fabric');
    }
  }
  // Golden sunburst mantle clasps fastening cape across front collarbone
  for (const side of [-1, 1]) {
    drawEllipsoid(g, cx + side * 6.5, 70, cz + 7.2, 2.0, 2.0, 1.3, P.brassBright, 'brass');
    drawBeam(g, [cx + side * 6.5, 71, cz + 6], [cx + side * 9, 73, cz - 6], 1.1, 1.1, P.crimsonWool, 'fabric');
  }

  // --- Crested Plumed Armet Helm (y = 76..110) ---
  // Steel mail bevor neck collar bridging gorget to armet smoothly (no bare wood gap)
  for (let y = 76; y <= 81; y += 1) {
    drawSuperellipseLayer(g, cx, y, cz, lerp(6.0, 5.2, (y - 76) / 5), lerp(5.8, 5.2, (y - 76) / 5), 2.2, (ax, ay, az) => {
      return ((ax + ay + az) & 1) === 0 ? P.silverShade : P.iron;
    }, 'iron');
  }
  drawEllipsoid(g, cx, 86, cz, 5.8, 6.8, 6.6, P.silverBright, 'forged_metal');
  // Prominent medial ridge comb
  for (let a = -35; a <= 115; a += 5) {
    const rad = (a * Math.PI) / 180;
    const hy = 86 + Math.sin(rad) * 7.2;
    const hz = cz - Math.cos(rad) * 6.8;
    boxSafe(g, cx - 1, hy, hz, cx + 1, hy + 1, hz + 1, P.brassBright, 'brass');
  }
  // Smooth gleaming silver-steel sparrow-beak armet visor facing +Z
  for (let dy = -3; dy <= 3; dy += 1) {
    const proj = 3.2 - Math.abs(dy) * 0.55;
    boxSafe(
      g,
      cx - 4 + Math.abs(dy) * 0.45,
      85 + dy,
      cz + 3,
      cx + 4 - Math.abs(dy) * 0.45,
      85 + dy,
      cz + 4 + proj,
      dy >= 0 ? P.silverBright : P.silverSteel,
      'forged_metal'
    );
  }
  // Recessed dark visor ocular slit & brass cheek pivot rosettes
  boxSafe(g, cx - 3, 86, cz + 7, cx + 3, 86, cz + 7, P.ironVoid, 'iron');
  boxSafe(g, cx - 2, 86, cz + 8, cx + 2, 86, cz + 8, P.silverShade, 'forged_metal');
  for (const side of [-1, 1]) {
    setSafe(g, cx + side * 5, 85, cz + 1, P.brassBright, 'brass');
    setSafe(g, cx + side * 2, 83, cz + 7, P.ironVoid, 'iron');
  }
  // Sweeping golden brass crest mount supporting lush cascading crimson-ivory ostrich plume
  boxSafe(g, cx - 1, 93, cz - 2, cx + 1, 97, cz + 2, P.brassBright, 'brass');
  const plumePts = [
    [cx, 96, cz],
    [cx, 102, cz - 2],
    [cx, 105, cz - 6],
    [cx, 103, cz - 11],
    [cx, 97, cz - 14],
    [cx, 90, cz - 16],
    [cx, 82, cz - 15],
    [cx, 74, cz - 14],
  ];
  drawEvenTube(g, plumePts, (x, y) => (y >= 99 ? P.plumeIvory : P.plumeCrimson), 'feather');
  // Smooth continuous overlapping feather vane silhouette
  for (let i = 1; i < plumePts.length; i += 1) {
    const [px, py, pz] = plumePts[i];
    const r = lerp(2.6, 1.9, (i - 1) / (plumePts.length - 1));
    drawEllipsoid(
      g,
      px,
      py,
      pz,
      r,
      r * 1.15,
      r * 1.25,
      i <= 2 ? P.plumeIvory : (i % 2 === 0 ? P.plumeCrimsonTip : P.plumeCrimson),
      'feather'
    );
  }
  drawEvenColumn(g, cx, 71, 84, cz - 14, P.plumeCrimson, 'feather');

  // --- Left Flank (-X): Planted MorningStar Greatsword (x = 15, y = 9..58) ---
  // Broad fuller steel blade grounded into oak block socket at y = 9..11
  boxSafe(g, 13, 9, cz + 6, 17, 11, cz + 10, P.oakDarkXZ, 'timber');
  boxSafe(g, 14, 9, cz + 7, 16, 44, cz + 9, P.silverBright, 'forged_metal');
  for (let y = 12; y <= 43; y += 1) {
    setSafe(g, 15, y, cz + 9, P.silverShade, 'forged_metal'); // fuller groove
    setSafe(g, 14, y, cz + 8, P.silverBright, 'forged_metal');
    setSafe(g, 16, y, cz + 8, P.silverBright, 'forged_metal');
  }
  // Swept golden crossguard & leather grip + sunburst wheel pommel
  boxSafe(g, 10, 44, cz + 7, 20, 45, cz + 9, P.brassBright, 'brass');
  boxSafe(g, 9, 45, cz + 7, 10, 47, cz + 9, P.brass, 'brass');
  boxSafe(g, 20, 45, cz + 7, 21, 47, cz + 9, P.brass, 'brass');
  boxSafe(g, 14, 46, cz + 7, 16, 55, cz + 9, P.crimsonDeep, 'fabric');
  drawEllipsoid(g, 15, 57, cz + 8, 2.2, 2.2, 1.8, P.brassBright, 'brass');

  // --- Right Flank (+X): Quartered MorningStar Heater Shield on Bracket ---
  // Grounded oak angled easel post seated at y = 9
  boxSafe(g, 50, 9, cz + 3, 53, 30, cz + 6, P.oakDarkXY, 'timber');
  boxSafe(g, 48, 9, cz + 1, 55, 11, cz + 9, P.oakDarkXZ, 'timber');
  for (let y = 16; y <= 45; y += 1) {
    const t = (y - 16) / 29;
    const hw = y < 32 ? Math.round(lerp(1.5, 7.5, (y - 16) / 16)) : 7;
    const sz = cz + 7;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const sx = 52 + dx;
      const isEdge = Math.abs(dx) === hw || y === 45 || y === 44;
      if (isEdge) {
        boxSafe(g, sx, y, sz - 1, sx, y, sz + 1, P.brass, 'brass');
      } else {
        const quad = (dx < 0) === (t < 0.52);
        boxSafe(g, sx, y, sz - 1, sx, y, sz + 1, quad ? P.crimsonWool : P.ivorySilk, 'silk');
      }
    }
  }
  // Raised golden sunburst boss at center of shield
  drawEllipsoid(g, 52, 33, cz + 9, 2.8, 2.8, 1.4, P.brassBright, 'brass');
  setSafe(g, 52, 33, cz + 10, P.goldSun, 'brass');

  return finishArmorStandProp(id, g, ctx, { polityId: 'kingdom_morningstar' });
}

// ============================================================================
// 2. arm_ironthorn_vanguard_brigandine_stand (marches_ironthorn)
//    Iron-bound timber guard-post rack, studded dark-iron frontier brigandine,
//    wolf-fur pauldrons, horn-flanked bascinet helm, racked crossbow bolts,
//    leaning arbalest crossbow & iron halberd.
// ============================================================================
export function buildIronthornVanguardBrigandineStand(ctx = {}) {
  const id = 'arm_ironthorn_vanguard_brigandine_stand';
  const mats = [
    'ashlar', 'brass', 'endgrain', 'fabric', 'feather',
    'forged_metal', 'fur', 'iron', 'stone', 'thatch', 'timber',
  ];
  const g = makeArmorGrid(72, 110, 56, mats);
  const P = makeArmorPalettes();
  const cx = 36;
  const cz = 26;

  // --- Rough Fieldstone Anchor Slab & Iron-Bound Heavy Timber Base (y = 0..8) ---
  for (let y = 0; y <= 1; y += 1) {
    boxSafe(g, 9, y, 10, 63, y, 45, P.slateDark, 'stone');
  }
  boxSafe(g, 10, 2, 11, 62, 3, 43, P.slateXZ, 'ashlar');
  // Heavy charred-oak deck skids & iron corner L-brackets with domed rivets
  boxSafe(g, 12, 4, 14, 60, 7, 38, P.charredOakXY, 'timber');
  for (const bx of [12, 57]) {
    for (const bz of [14, 35]) {
      boxSafe(g, bx, 4, bz, bx + 3, 8, bz + 3, P.darkIron, 'iron');
      setSafe(g, bx + 1, 8, bz + 1, P.silverShade, 'forged_metal');
    }
  }
  boxSafe(g, 12, 4, 38, 60, 5, 41, P.oakDarkXZ, 'timber');

  // --- Twin Iron-Bound Guard-Post Rack Uprights & Crossbar (y = 4..88) ---
  for (const side of [-1, 1]) {
    const px = cx + side * 20;
    boxSafe(g, px - 2, 4, 15, px + 2, 86, 19, P.charredOakZY, 'timber');
    // Endgrain top cut cap with iron binding collar
    boxSafe(g, px - 2, 87, 15, px + 2, 87, 19, P.endgrain, 'endgrain');
    for (const bandY of [18, 44, 72, 84]) {
      boxSafe(g, px - 3, bandY, 14, px + 3, bandY + 1, 20, P.darkIron, 'iron');
      setSafe(g, px, bandY, 20, P.brassDark, 'brass');
    }
    // Forward diagonal timber knee-braces grounding upright onto base
    drawBeam(g, [px, 28, 18], [px, 6, 30], 2.0, 2.2, P.charredOakZY, 'timber');
  }
  // Heavy mortised top crossbar spanning behind shoulders (y = 75..79)
  boxSafe(g, cx - 23, 75, 15, cx + 23, 79, 19, P.charredOakXY, 'timber');
  boxSafe(g, cx - 23, 75, 15, cx - 23, 79, 19, P.endgrainDark, 'endgrain');
  boxSafe(g, cx + 23, 75, 15, cx + 23, 79, 19, P.endgrainDark, 'endgrain');
  // Ironthorn spiked iron crest mounted atop rear crossbar
  boxSafe(g, cx - 8, 80, 16, cx + 8, 81, 18, P.darkIron, 'iron');
  for (const sx of [cx - 6, cx + 6]) {
    drawBeam(g, [sx, 81, 17], [sx + Math.sign(sx - cx) * 2, 87, 17], 1.1, 0.8, P.darkIronHighlight, 'forged_metal');
  }

  // Central timber mannequin spine anchored to base & linked to rear crossbar
  drawCylinder(g, cx, 7, 78, cz, 3.0, 2.8, P.oakDarkXY, 'timber');
  boxSafe(g, cx - 2, 74, 18, cx + 2, 78, cz, P.charredOakZY, 'timber');

  // --- Oiled Leather Boots & Quilted Gambeson Legs (y = 8..38) ---
  for (const side of [-1, 1]) {
    const lx = cx + side * 6;
    boxSafe(g, lx - 3, 8, cz - 2, lx + 3, 12, cz + 7, P.leatherDark, 'fur');
    boxSafe(g, lx - 3, 8, cz + 6, lx + 3, 11, cz + 8, P.darkIron, 'iron'); // iron toe-cap
    drawCylinder(g, lx, 12, 26, cz, 3.1, 3.5, P.leatherMid, 'fur');
    // Strapped leather shin buckle bands + riveted iron shin splint
    boxSafe(g, lx - 1, 13, cz + 3, lx + 1, 24, cz + 4, P.darkIronHighlight, 'forged_metal');
    for (const by of [15, 22]) {
      drawSuperellipseLayer(g, lx, by, cz, 3.4, 3.4, 2.2, P.leatherDark, 'fur');
      setSafe(g, lx + side * 2, by, cz + 3, P.brass, 'brass');
    }
    // Iron knee guard & charcoal quilted wool thigh
    drawEllipsoid(g, lx, 27, cz + 1.5, 3.8, 2.8, 3.8, P.darkIron, 'iron');
    setSafe(g, lx, 27, cz + 5, P.brass, 'brass');
    drawCylinder(g, lx, 28, 39, cz, 3.8, 4.5, (ax, ay, az) => (Math.floor(ax) % 2 === 0 ? P.gambesonCharcoal : P.gambesonOlive), 'fabric');
  }

  // --- Quilted Gambeson Skirt & Studded Frontier Brigandine (y = 33..72) ---
  for (let y = 31; y <= 46; y += 1) {
    const rx = lerp(12.5, 10.6, (y - 31) / 15);
    const rz = lerp(8.6, 7.2, (y - 31) / 15);
    drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.35, (ax, ay, az) => {
      if (y <= 35) return (Math.floor(ax) % 2 === 0 ? P.gambesonCharcoal : P.gambesonOlive);
      return P.leatherDark;
    }, y <= 35 ? 'fabric' : 'fur');
  }
  // Frontier hanging belt pouches & riveted iron side tassets
  for (const side of [-1, 1]) {
    boxSafe(g, cx + side * 5, 36, cz + 6, cx + side * 10, 44, cz + 8, P.leatherMid, 'fur');
    boxSafe(g, cx + side * 6, 37, cz + 8, cx + side * 9, 43, cz + 8, P.darkIron, 'iron');
    setSafe(g, cx + side * 7.5, 42, cz + 9, P.brassBright, 'brass');
  }
  // Wide iron-studded leather sword belt
  drawSuperellipseLayer(g, cx, 47, cz, 11.4, 8.0, 2.35, P.leatherRusset, 'fur');
  drawSuperellipseLayer(g, cx, 48, cz, 11.4, 8.0, 2.35, P.leatherDark, 'fur');
  boxSafe(g, cx - 2, 46, cz + 7, cx + 2, 49, cz + 9, P.brass, 'brass');

  // Sculpted studded dark-iron brigandine cuirass
  for (let y = 49; y <= 71; y += 1) {
    const t = (y - 49) / 22;
    const bulge = Math.sin(t * Math.PI * 0.92);
    const rx = lerp(10.4, 13.5, Math.pow(t, 0.7)) + bulge * 1.1;
    const rz = lerp(7.2, 9.2, bulge) + (t > 0.78 ? -1.4 * (t - 0.78) * 4 : 0);
    drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.4, (ax, ay, az) => {
      const frontOrBack = Math.abs(az - cz) > rz * 0.6;
      const isRivet = frontOrBack && (ay % 3 === 1) && ((Math.round(ax - cx) + (ay % 6 === 1 ? 0 : 1)) % 3 === 0);
      if (isRivet) return (ay % 6 === 1 ? P.brassBright : P.silverSteel);
      return (ay % 3 === 0 ? P.ironVoid : P.gambesonOlive);
    }, (y % 3 === 1 ? 'forged_metal' : 'iron'));
  }
  // Re-stamp rich studded leather vertical center placket & 4 brass buckle straps
  boxSafe(g, cx - 2, 49, cz + 7, cx + 2, 70, cz + 9, P.leatherDark, 'fur');
  for (const sy of [53, 58, 63, 68]) {
    boxSafe(g, cx - 3, sy, cz + 8, cx + 3, sy + 1, cz + 10, P.leatherRusset, 'fur');
    boxSafe(g, cx - 1, sy, cz + 10, cx + 1, sy + 1, cz + 10, P.brassBright, 'brass');
  }
  // Crossed iron-thorn chevron emblem above sternum straps
  drawBeam(g, [cx - 4, 65, cz + 9], [cx + 4, 69, cz + 9], 0.9, 0.9, P.silverShade, 'forged_metal');
  drawBeam(g, [cx + 4, 65, cz + 9], [cx - 4, 69, cz + 9], 0.9, 0.9, P.silverShade, 'forged_metal');

  // --- Shaggy Multi-Tone Timber-Wolf Fur Pauldrons & Spiked Iron Bracers ---
  for (const side of [-1, 1]) {
    const px = cx + side * 13.5;
    // Layered dark-iron shoulder cop base underneath wolf pelt
    drawEllipsoid(g, px, 66, cz, 5.5, 4.5, 7.2, P.darkIron, 'iron');
    // Asymmetric shaggy timber-wolf fur pelt draping solidly (zero orphan corner voxels)
    for (let dy = -5; dy <= 7; dy += 1) {
      for (let dz = -8; dz <= 7; dz += 1) {
        const drop = hash2(px + side * 2, dz + 40, side < 0 ? 17 : 29);
        if (dy < -1 - drop * 3.5) continue;
        const dxRange = dy > 2 ? 5 : 4;
        for (let dx = -dxRange; dx <= dxRange; dx += 1) {
          const dist = Math.hypot(dx / 5.4, (dy - 2) / 5.8, dz / 8.2);
          if (dist <= 0.98) {
            const h = hash3(px + dx, 68 + dy, cz + dz, 91);
            const furCol = h > 0.68 ? P.wolfFurLight : (h > 0.3 ? P.wolfFurMid : P.wolfFurDark);
            setSafe(g, px + dx + side * 1, 69 + dy, cz + dz, furCol, 'fur');
          }
        }
      }
    }
    // Draped wolf-fur collar ruff wrapping behind neck
    for (let a = -8; a <= 8; a += 1) {
      const ang = (a / 12) * Math.PI;
      const rx = cx + Math.sin(ang) * 9.5;
      const rz = cz - Math.cos(ang) * 8.2;
      drawEllipsoid(g, rx, 72, rz, 2.6, 2.8, 2.4, a % 2 === 0 ? P.wolfFurMid : P.wolfFurLight, 'fur');
    }
    // Short shaggy rear wolf-pelt mantle across upper backplate
    for (let dx = -7; dx <= 7; dx += 1) {
      const dropLen = 58 + Math.round(hash2(dx + 50, side, 73) * 4);
      for (let y = dropLen; y <= 71; y += 1) {
        const h = hash3(cx + dx, y, cz - 9, 41);
        setSafe(g, cx + dx, y, cz - 9, h > 0.6 ? P.wolfFurLight : (h > 0.28 ? P.wolfFurMid : P.wolfFurDark), 'fur');
      }
    }
    // Spiked forearm iron bracers on arm pegs
    drawBeam(g, [px + side * 2, 60, cz], [px + side * 4.5, 48, cz + 2], 2.8, 2.3, P.gambesonCharcoal, 'fabric');
    drawBeam(g, [px + side * 4.5, 48, cz + 2], [px + side * 4.5, 40, cz + 5], 2.3, 2.0, P.darkIron, 'iron');
    setSafe(g, px + side * 6.5, 45, cz + 3, P.silverSteel, 'forged_metal');
    setSafe(g, px + side * 6.5, 42, cz + 4, P.silverSteel, 'forged_metal');
  }

  // --- Horn-Flanked Pointed Bascinet Helm with Mail Aventail (y = 74..103) ---
  // Mail aventail collar draped onto upper torso
  for (let y = 70; y <= 76; y += 1) {
    const r = lerp(8.5, 6.2, (y - 70) / 6);
    drawSuperellipseLayer(g, cx, y, cz, r, r * 0.9, 2.2, (ax, ay, az) => {
      return ((ax + ay + az) & 1) === 0 ? P.silverShade : P.darkIron;
    }, 'forged_metal');
  }
  // Conical pointed houndskull bascinet skull
  for (let y = 76; y <= 94; y += 1) {
    const t = (y - 76) / 18;
    const rx = lerp(5.8, 1.8, Math.pow(t, 1.35));
    const rz = lerp(6.6, 2.0, Math.pow(t, 1.35));
    drawSuperellipseLayer(g, cx, y, cz - t * 1.4, rx, rz, 2.0, (ax, ay, az) => {
      if (Math.abs(ax - cx) <= 0.5 && az > cz) return P.darkIronHighlight;
      return t > 0.7 ? P.darkIronHighlight : P.darkIron;
    }, 'iron');
  }
  // Projecting hinged wolf-muzzle visor (+Z)
  for (let dz = 4; dz <= 10; dz += 1) {
    const s = 1 - (dz - 4) / 8;
    drawEllipsoid(g, cx, 81, cz + dz, 4.2 * s, 3.2 * s, 1.5, P.darkIronHighlight, 'forged_metal');
  }
  boxSafe(g, cx - 3, 83, cz + 6, cx + 3, 83, cz + 9, P.ironVoid, 'iron');
  // Twin sweeping curved ivory-to-charcoal horns (even core + tapered smooth outer silhouette)
  for (const side of [-1, 1]) {
    const hornPts = [
      [cx + side * 4, 86, cz],
      [cx + side * 8, 88, cz + 1],
      [cx + side * 12, 92, cz + 2],
      [cx + side * 14, 98, cz + 4],
      [cx + side * 13, 103, cz + 6],
    ];
    drawEvenTube(g, hornPts, (x, y) => (y >= 97 ? P.hornTip : P.hornBone), 'ashlar');
    for (let hi = 0; hi < hornPts.length - 1; hi += 1) {
      drawBeam(
        g,
        hornPts[hi],
        hornPts[hi + 1],
        lerp(1.8, 1.1, hi / 4),
        lerp(1.6, 0.9, hi / 4),
        (x, y) => (y >= 97 ? P.hornTip : P.hornBone),
        'ashlar'
      );
    }
    // Iron temple horn mounting socket ring
    drawEllipsoid(g, cx + side * 5, 86, cz, 2.4, 2.4, 2.4, P.brassDark, 'brass');
  }

  // --- Racked Crossbow Bolts at Base (sleek tapered steel bolts + cross-fletching) ---
  for (const side of [-1, 1]) {
    const qx = cx + side * 15;
    const qz = 34;
    // Oak bolt box rack firmly bolted onto deck skid y = 7..16
    boxSafe(g, qx - 5, 7, qz - 3, qx + 5, 16, qz + 3, P.oakDarkXY, 'timber');
    boxSafe(g, qx - 5, 15, qz - 3, qx + 5, 16, qz + 3, P.darkIron, 'iron');
    boxSafe(g, qx - 5, 8, qz - 3, qx + 5, 9, qz + 3, P.darkIron, 'iron');
    // 3 sharp crossbow bolts per side (2-vox shaft + flat fletch cross-vanes + broadhead tip)
    for (let bi = -1; bi <= 1; bi += 1) {
      const bx = qx + bi * 3;
      const topY = 27 + (bi === 0 ? 4 : 0);
      drawEvenColumn(g, bx, 12, topY - 4, qz, P.ashShaft, 'timber');
      // Steel triangular broadhead point
      boxSafe(g, bx - 1, topY - 3, qz, bx + 1, topY - 1, qz, P.silverBright, 'forged_metal');
      setSafe(g, bx, topY, qz, P.silverBright, 'forged_metal');
      // Crisp feathered cross-vanes near rack mouth (not boxy blocks!)
      boxSafe(g, bx - 1, 17, qz, bx + 1, 20, qz, bi === 0 ? P.plumeIvory : P.plumeCrimson, 'feather');
      boxSafe(g, bx, 17, qz - 1, bx, 20, qz + 1, bi === 0 ? P.plumeIvory : P.plumeCrimson, 'feather');
    }
  }

  // --- Left Guard Post (-X): Leaning Heavy Frontier Arbalest Crossbow ---
  // Timber butt seated firmly on base slab y = 4, stock leaning against left post
  drawBeam(g, [12, 4, 28], [16, 44, 20], 1.8, 1.5, P.oakXY, 'timber');
  // Steel horizontal prod bow-arms across front of arbalest
  drawBeam(g, [5, 36, 23], [15, 36, 21], 1.2, 1.6, P.darkIronHighlight, 'forged_metal');
  drawBeam(g, [15, 36, 21], [23, 36, 23], 1.6, 1.2, P.darkIronHighlight, 'forged_metal');
  // Braided hemp bowstring bridged from tip to tip along stock
  drawBeam(g, [6, 35, 24], [14, 26, 25], 0.9, 0.9, P.hempCord, 'thatch');
  drawBeam(g, [22, 35, 24], [14, 26, 25], 0.9, 0.9, P.hempCord, 'thatch');
  // Steel foot stirrup at top tip
  drawEllipsoid(g, 16, 45, 20, 2.2, 2.4, 1.1, P.darkIron, 'iron');

  // --- Right Guard Post (+X): Racked Heavy Frontier Halberd ---
  drawEvenColumn(g, 56, 4, 96, 23, P.ashShaft, 'timber');
  // Iron mounting clamp tying pole to guard post
  boxSafe(g, 54, 72, 18, 58, 74, 24, P.darkIron, 'iron');
  // Crescent halberd axe head + rear fluke + top spear spike
  boxSafe(g, 55, 79, 22, 58, 92, 25, P.darkIron, 'iron');
  boxSafe(g, 58, 80, 23, 64, 90, 24, P.silverSteel, 'forged_metal');
  boxSafe(g, 63, 79, 23, 65, 91, 24, P.silverBright, 'forged_metal');
  boxSafe(g, 51, 84, 23, 55, 86, 24, P.darkIronHighlight, 'forged_metal'); // rear fluke
  boxSafe(g, 56, 93, 23, 57, 102, 24, P.silverBright, 'forged_metal'); // spear spike

  return finishArmorStandProp(id, g, ctx, { polityId: 'marches_ironthorn' });
}

// ============================================================================
// 3. arm_copperanvil_runed_dwarven_harness (commonwealth_copperanvil)
//    Heavy riveted basalt-and-bronze pedestal, broad-shouldered dwarven
//    lamellar-plate armor with glowing amber geometric chest rune,
//    bronze beard-guard helm, and twin cantilevered war-axe brackets.
// ============================================================================
export function buildCopperanvilRunedDwarvenHarness(ctx = {}) {
  const id = 'arm_copperanvil_runed_dwarven_harness';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'fabric', 'forged_metal',
    'fur', 'iron', 'scale', 'stone', 'timber',
  ];
  const g = makeArmorGrid(80, 106, 56, mats);
  const P = makeArmorPalettes();
  const cx = 40;
  const cz = 26;

  // --- Heavy Riveted Basalt-and-Bronze Octagonal Pedestal (y = 0..17) ---
  for (let y = 0; y <= 1; y += 1) {
    drawOctagon(g, cx, y, cz, 26, 20, P.basaltXY, 'stone');
    drawOctagon(g, cx, y, cz + 1, 26, 20, P.basaltXY, 'stone');
  }
  for (let y = 2; y <= 11; y += 1) {
    drawOctagon(g, cx, y, cz, 25, 19, y === 11 ? P.basaltXZ : P.basaltXY, 'stone');
  }
  // Recessed glowing amber dwarven geometric rune frieze around pedestal (y = 5..7)
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      const nx = Math.abs(dx) / 25;
      const nz = Math.abs(dz) / 19;
      if (nx <= 1 && nz <= 1 && nx + nz <= 1.44 && Math.max(nx, nz) >= 0.94) {
        const fret = (Math.abs(dx) + Math.abs(dz)) % 6;
        if (fret <= 1) {
          setSafe(g, cx + dx, 6, cz + dz, P.amberRuneCore, 'emissive_rune');
          setSafe(g, cx + dx, 7, cz + dz, P.amberRuneEdge, 'emissive_rune');
        } else if (fret === 3) {
          setSafe(g, cx + dx, 5, cz + dz, P.amberRuneEdge, 'emissive_rune');
        }
      }
    }
  }
  // Stepped upper bronze-rimmed anvil platform (y = 12..16)
  for (let y = 12; y <= 16; y += 1) {
    drawOctagon(g, cx, y, cz, 21, 16, y >= 15 ? P.basaltXZ : P.basaltTrim, 'ashlar');
  }
  drawOctagon(g, cx, 12, cz, 22, 17, P.bronzeDark, 'brass');
  drawOctagon(g, cx, 16, cz, 21.5, 16.5, P.bronze, 'brass');
  // 4 monumental cast-bronze corner buttress brackets bolted with iron rivets
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = cx + sx * 19;
      const bz = cz + sz * 13;
      boxSafe(g, bx - 2, 0, bz - 2, bx + 2, 15, bz + 2, P.bronze, 'brass');
      boxSafe(g, bx - 1, 14, bz - 1, bx + 1, 17, bz + 1, P.bronzeBright, 'brass');
      for (const ry of [3, 8, 13]) {
        setSafe(g, bx + sx * 2, ry, bz + sz * 2, P.darkIron, 'iron');
      }
    }
  }

  // --- Broad Stocky Dwarven Legs, Sabatons & Bronze Greaves (y = 17..38) ---
  drawCylinder(g, cx, 17, 74, cz, 3.6, 3.2, P.oakDarkXY, 'timber');
  for (const side of [-1, 1]) {
    const lx = cx + side * 8;
    // Chunky square-toed bronze-capped dwarven sabatons seated flush on y = 17..20
    boxSafe(g, lx - 4, 17, cz - 3, lx + 4, 21, cz + 7, P.darkIron, 'iron');
    boxSafe(g, lx - 4, 17, cz + 5, lx + 4, 20, cz + 8, P.bronzeBright, 'brass');
    // Massive riveted greaves & anvil-boss knee cops
    for (let y = 21; y <= 32; y += 1) {
      drawSuperellipseLayer(g, lx, y, cz, 4.4, 4.5, 2.5, (ax, ay, az) => {
        if (Math.abs(ax - lx) <= 1 && az > cz + 2) return P.bronze;
        return ay % 3 === 0 ? P.iron : P.darkIron;
      }, 'iron');
    }
    drawEllipsoid(g, lx, 33, cz + 2, 4.6, 3.4, 4.4, P.bronzeBright, 'brass');
    setSafe(g, lx, 33, cz + 6, P.amberRuneCore, 'emissive_rune');
    drawCylinder(g, lx, 34, 44, cz, 4.4, 5.2, P.scaleDwarfIron, 'scale');
  }

  // --- Embroidered Crimson-Ochre Belt Apron & Lamellar Skirt (y = 26..48) ---
  for (let y = 26; y <= 46; y += 1) {
    boxSafe(g, cx - 4, y, cz + 6, cx + 4, y, cz + 9, P.crimsonDeep, 'fabric');
    boxSafe(g, cx - 4, y, cz - 7, cx + 4, y, cz - 5, P.crimsonDeep, 'fabric');
    if (y % 4 === 0 && y > 27) {
      setSafe(g, cx, y, cz + 9, P.brassBright, 'brass');
      setSafe(g, cx - 2, y + 1, cz + 9, P.brass, 'brass');
      setSafe(g, cx + 2, y + 1, cz + 9, P.brass, 'brass');
    }
  }
  boxSafe(g, cx - 5, 26, cz + 6, cx + 5, 28, cz + 9, P.bronzeBright, 'brass');

  // Overlapping dwarven lamellar skirt plates (4 heavy horizontal tiers)
  for (let tier = 0; tier < 4; tier += 1) {
    const y0 = 34 + tier * 3;
    const rx = lerp(14.5, 13.0, tier / 3);
    const rz = lerp(10.0, 9.0, tier / 3);
    for (let y = y0; y <= y0 + 2; y += 1) {
      const isScale = tier % 2 === 0;
      drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.55, (ax, ay, az) => {
        if (Math.abs(ax - cx) <= 4 && az > cz + 5) return P.crimsonDeep;
        if (y === y0) return P.bronzeDark;
        return isScale ? P.scaleDwarfBronze : P.scaleDwarfIron;
      }, isScale ? 'scale' : 'forged_metal');
    }
  }
  // Leather-and-bronze forge belt
  drawSuperellipseLayer(g, cx, 46, cz, 14.0, 9.8, 2.5, P.leatherDark, 'fur');
  drawSuperellipseLayer(g, cx, 47, cz, 14.0, 9.8, 2.5, P.bronze, 'brass');
  boxSafe(g, cx - 4, 45, cz + 8, cx + 4, 49, cz + 11, P.bronzeBright, 'brass');
  boxSafe(g, cx - 2, 46, cz + 11, cx + 2, 48, cz + 11, P.darkIron, 'iron');

  // --- Broad Barrel-Chested Dwarven Lamellar-Plate Cuirass (y = 48..72) ---
  for (let y = 48; y <= 72; y += 1) {
    const t = (y - 48) / 24;
    const chest = Math.sin(t * Math.PI * 0.9);
    const rx = lerp(13.2, 16.4, Math.pow(t, 0.65)) + chest * 1.4;
    const rz = lerp(9.2, 11.4, chest);
    drawSuperellipseLayer(g, cx, y, cz, rx, rz, 2.6, (ax, ay, az) => {
      const dx = ax - cx;
      const dz = az - cz;
      if (dz > rz * 0.65 && ay >= 52 && ay <= 67 && Math.abs(dx) <= 9) {
        return P.basaltTrim; // forged dark steel chest frame housing the rune
      }
      if (ay >= 50 && ay <= 56) {
        return (Math.floor(dx / 2) & 1) === 0 ? P.scaleDwarfBronze : P.scaleDwarfIron;
      }
      return dz < -rz * 0.6 && Math.abs(dx) <= 2 ? P.bronze : P.darkIron;
    }, (y >= 50 && y <= 56) ? 'scale' : 'forged_metal');
  }
  // Raised bevelled bronze geometric chest rune frame (+Z)
  boxSafe(g, cx - 7, 52, cz + 10, cx + 7, 68, cz + 12, P.bronze, 'brass');
  boxSafe(g, cx - 6, 53, cz + 11, cx + 6, 67, cz + 12, P.darkIron, 'iron');
  // --- Iconic Glowing Amber Geometric Dwarven Chest Rune (anvil-diamond sigil) ---
  // Outer diamond ring
  for (let dy = -6; dy <= 6; dy += 1) {
    const span = 6 - Math.abs(dy);
    setSafe(g, cx - span, 60 + dy, cz + 12, P.amberRuneEdge, 'emissive_rune');
    setSafe(g, cx + span, 60 + dy, cz + 12, P.amberRuneEdge, 'emissive_rune');
    setSafe(g, cx - span, 60 + dy, cz + 13, P.amberRuneCore, 'emissive_rune');
    setSafe(g, cx + span, 60 + dy, cz + 13, P.amberRuneCore, 'emissive_rune');
  }
  // Bright horizontal anvil crossbar + vertical core pillar
  boxSafe(g, cx - 4, 59, cz + 12, cx + 4, 61, cz + 13, P.amberRuneCore, 'emissive_rune');
  boxSafe(g, cx - 1, 55, cz + 12, cx + 1, 65, cz + 13, P.amberRuneCore, 'emissive_rune');
  // Twin vertical bronze shoulder straps linking cuirass front to backplate
  for (const side of [-1, 1]) {
    boxSafe(g, cx + side * 8, 66, cz - 10, cx + side * 11, 73, cz + 10, P.bronzeBright, 'brass');
    boxSafe(g, cx + side * 9, 69, cz + 10, cx + side * 10, 71, cz + 11, P.leatherDark, 'fur');
  }
  // Rear forge-vent chevron rune on backplate
  for (let dy = -5; dy <= 5; dy += 1) {
    setSafe(g, cx - Math.abs(dy), 60 + dy, cz - 11, P.amberRuneEdge, 'emissive_rune');
    setSafe(g, cx + Math.abs(dy), 60 + dy, cz - 11, P.amberRuneEdge, 'emissive_rune');
  }
  boxSafe(g, cx - 1, 55, cz - 11, cx + 1, 65, cz - 11, P.bronzeBright, 'brass');

  // --- Towering Stepped Anvil-Crest Pauldrons (y = 54..78) ---
  for (const side of [-1, 1]) {
    const px = cx + side * 18;
    // Heavy leather hinge straps binding pauldrons to torso
    boxSafe(g, cx + side * 12, 66, cz - 4, px, 72, cz + 4, P.leatherDark, 'fur');
    // Stepped angular box-and-arch dwarven pauldrons
    boxSafe(g, px - 4, 62, cz - 8, px + 4, 73, cz + 8, P.darkIron, 'iron');
    boxSafe(g, px - 3, 73, cz - 7, px + 3, 76, cz + 7, P.bronze, 'brass');
    boxSafe(g, px - 1, 76, cz - 6, px + 1, 78, cz + 6, P.bronzeBright, 'brass');
    // Overlapping downward bronze arm-lames
    for (let lame = 0; lame < 3; lame += 1) {
      boxSafe(
        g,
        px + side * (2 + lame),
        60 - lame * 4,
        cz - 6 + lame,
        px + side * (4 + lame),
        63 - lame * 4,
        cz + 6 - lame,
        lame % 2 === 0 ? P.bronze : P.scaleDwarfIron,
        lame % 2 === 0 ? 'brass' : 'scale'
      );
    }
    // glowing amber rune pip inset on front pauldron face
    boxSafe(g, px - 1, 67, cz + 8, px + 1, 69, cz + 9, P.amberRuneCore, 'emissive_rune');
    // Massive dwarven gauntlets gripping side brackets
    drawBeam(g, [px + side * 3, 55, cz], [px + side * 5, 44, cz + 2], 3.4, 3.0, P.darkIron, 'iron');
    boxSafe(g, px + side * 3, 39, cz, px + side * 7, 45, cz + 5, P.bronzeBright, 'brass');
  }

  // --- Bronze Beard-Guard Helm (y = 66..96) ---
  // Heavy domed bronze skull
  drawEllipsoid(g, cx, 84, cz, 6.8, 6.8, 7.2, P.bronze, 'brass');
  // Riveted dark-iron brow band & sleek arched anvil-ridge comb crest
  drawSuperellipseLayer(g, cx, 83, cz, 7.2, 7.6, 2.3, P.darkIron, 'iron');
  drawSuperellipseLayer(g, cx, 84, cz, 7.2, 7.6, 2.3, P.bronzeBright, 'brass');
  boxSafe(g, cx - 1, 90, cz - 7, cx + 1, 94, cz + 6, P.bronzeBright, 'brass');
  boxSafe(g, cx - 2, 93, cz - 3, cx + 2, 95, cz + 2, P.darkIronHighlight, 'forged_metal'); // refined anvil cap
  // Square fierce cheek-guards + recessed visor ocular slit
  boxSafe(g, cx - 6, 76, cz + 2, cx - 3, 83, cz + 8, P.bronze, 'brass');
  boxSafe(g, cx + 3, 76, cz + 2, cx + 6, 83, cz + 8, P.bronze, 'brass');
  boxSafe(g, cx - 5, 81, cz + 6, cx + 5, 82, cz + 8, P.ironVoid, 'iron');
  // Iconic braided geometric bronze beard-guard descending over gorget (y = 66..80)
  for (let y = 66; y <= 80; y += 1) {
    const t = (y - 66) / 14;
    const hw = Math.round(lerp(3.2, 6.2, t));
    const vz = cz + 6 + (t > 0.3 && t < 0.8 ? 1 : 0);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const braid = (Math.abs(dx) + Math.floor(y / 2)) % 3;
      const col = braid === 0 ? P.bronzeBright : (braid === 1 ? P.bronze : P.bronzeDark);
      boxSafe(g, cx + dx, y, vz - 1, cx + dx, y, vz + 1, col, 'brass');
    }
  }
  // Glowing amber chin diamond clasp on beard-guard
  boxSafe(g, cx - 1, 70, cz + 7, cx + 1, 73, cz + 9, P.amberRuneCore, 'emissive_rune');

  // --- Rear Framed Dwarven Furnace-Shield Backplate Enhancement ---
  boxSafe(g, cx - 7, 52, cz - 11, cx + 7, 68, cz - 10, P.bronzeDark, 'brass');
  boxSafe(g, cx - 5, 54, cz - 11, cx + 5, 66, cz - 11, P.darkIron, 'iron');
  for (let dy = -4; dy <= 4; dy += 1) {
    setSafe(g, cx - Math.abs(dy), 60 + dy, cz - 12 + 1, P.amberRuneEdge, 'emissive_rune');
    setSafe(g, cx + Math.abs(dy), 60 + dy, cz - 12 + 1, P.amberRuneEdge, 'emissive_rune');
  }
  boxSafe(g, cx - 1, 56, cz - 11, cx + 1, 64, cz - 11, P.amberRuneCore, 'emissive_rune');

  // --- Twin Cantilevered War-Axe Brackets & Monumental Crescent Double-Bitted Axes ---
  for (const side of [-1, 1]) {
    const ax = cx + side * 28;
    const az = cz + 2;
    // Heavy iron & bronze C-bracket bolted into basalt pedestal side & reaching ax
    boxSafe(g, cx + side * 20, 8, az - 2, ax + side * 2, 11, az + 2, P.darkIron, 'iron');
    boxSafe(g, ax - 2, 10, az - 2, ax + 2, 24, az + 2, P.bronze, 'brass');
    boxSafe(g, cx + side * 19, 12, az - 1, ax, 14, az + 1, P.bronzeDark, 'brass');
    // Stout iron-bound oak war-axe haft grounded inside bronze bracket cup (y = 11..90)
    drawEvenColumn(g, ax, 11, 88, az, P.oakDarkXY, 'timber');
    for (const ry of [24, 42, 60, 74, 86]) {
      boxSafe(g, ax - 2, ry, az - 2, ax + 2, ry + 1, az + 2, P.bronzeBright, 'brass');
    }
    // Monumental sweeping crescent double-bitted war-axe head (fits cleanly inside 80 grid!)
    boxSafe(g, ax - 3, 73, az - 2, ax + 3, 81, az + 2, P.darkIron, 'iron');
    for (const bladeDir of [-1, 1]) {
      for (let dy = -11; dy <= 11; dy += 1) {
        const y = 77 + dy;
        const flare = Math.abs(dy) / 11;
        const reach = Math.round(lerp(5, 9.8, Math.pow(flare, 1.45)));
        const xStart = ax + bladeDir * 3;
        const xEnd = ax + bladeDir * reach;
        const edge = Math.abs(Math.abs(dy) - 11) <= 1 ? P.silverBright : P.silverSteel;
        boxSafe(g, xStart, y, az - 1, xEnd, y, az + 1, P.darkIronHighlight, 'forged_metal');
        boxSafe(g, xEnd - bladeDir, y, az - 1, xEnd, y, az + 1, edge, 'forged_metal');
      }
    }
    // Sleek glowing amber rune diamond eye on each forged axe head
    boxSafe(g, ax, 75, az - 2, ax, 79, az + 2, P.amberRuneCore, 'emissive_rune');
    boxSafe(g, ax - 1, 76, az - 2, ax + 1, 78, az + 2, P.amberRuneEdge, 'emissive_rune');
    // Top armor-piercing spike finial
    boxSafe(g, ax - 1, 88, az - 1, ax + 1, 95, az + 1, P.silverBright, 'forged_metal');
  }

  return finishArmorStandProp(id, g, ctx, { polityId: 'commonwealth_copperanvil' });
}
