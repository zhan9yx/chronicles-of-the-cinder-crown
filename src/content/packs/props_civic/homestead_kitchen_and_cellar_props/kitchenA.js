/**
 * @file src/content/packs/props_civic/homestead_kitchen_and_cellar_props/kitchenA.js
 * Culinary & cellar furnishings 1-3 for `pack_homestead_kitchen_and_cellar_props`
 * (vs = 0.025m, zero Three.js imports, zero static fluids):
 *   1. ktn_village_domed_brick_bread_oven     (1.65 x 2.40 x 1.40m) [kingdom_morningstar]
 *   2. ktn_tavern_butcher_block_and_pot_rack  (2.00 x 2.25 x 1.10m) [marches_ironthorn]
 *   3. ktn_cellar_arched_oak_wine_rack        (1.90 x 2.30 x 1.00m) [kingdom_greyharbor_south]
 *
 * All extreme bounds align strictly to [even, odd] voxel pairs so step=2 LOD1
 * downsampling achieves exact 0.00% drift and rawPruned === 0.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBeam,
  drawCylinder,
  drawCylinderZ,
  drawDisc,
  drawEllipsoid,
  drawEvenTube,
  drawHorizontalWineBottle,
  drawSeatedLantern,
  drawSourdoughLoaf,
  finishKitchenProp,
  hash2,
  hash3,
  lerp,
  makeKitchenGrid,
  makeKitchenPalettes,
  setSafe,
  stampEven2,
} from './craftCommon.js';

// ============================================================================
// 1. ktn_village_domed_brick_bread_oven (1.65 x 2.40 x 1.40m, vs = 0.025m)
//    Occupied bounds: x = 4..69 (66), y = 0..95 (96), z = 4..59 (56)
// ============================================================================
export function buildVillageDomedBrickBreadOven(ctx = {}) {
  const id = 'ktn_village_domed_brick_bread_oven';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'iron', 'plaster', 'thatch', 'tile', 'timber',
  ];
  const g = makeKitchenGrid(74, 100, 64, mats);
  const P = makeKitchenPalettes();

  const cx = 36.5;

  // --- Dressed limestone stepped plinth base (y = 0..3, full x=4..69, z=4..51) ---
  boxSafe(g, 4, 0, 4, 69, 1, 51, P.limestoneXY, 'ashlar');
  boxSafe(g, 4, 2, 4, 69, 3, 51, (x, y, z) => (
    z === 51 || z === 4 || x === 4 || x === 69 ? P.limestoneLight(x, y, z) : P.limestoneXZ(x, y, z)
  ), 'ashlar');
  // Subtle front base ashlar bevel
  boxSafe(g, 6, 0, 52, 67, 1, 53, P.limestoneXY, 'ashlar');

  // --- Terracotta brick lower pedestal box (y = 4..29, x = 6..67, z = 6..49) ---
  boxSafe(g, 6, 4, 6, 67, 29, 49, (x, y, z) => (
    (x === 6 || x === 67) ? P.brickZY(x, y, z) : P.brickXY(x, y, z)
  ), 'tile');

  // Rear masonry details so back elevation reads authentically (never a blank slab!)
  boxSafe(g, 14, 4, 4, 59, 18, 5, P.limestoneXY, 'ashlar');
  boxSafe(g, 30, 8, 4, 43, 17, 6, P.ironDark, 'iron'); // rear ash-cleanout iron hatch
  boxSafe(g, 30, 10, 4, 43, 10, 4, P.iron, 'iron');
  boxSafe(g, 30, 15, 4, 43, 15, 4, P.iron, 'iron');
  boxSafe(g, 36, 12, 4, 37, 13, 4, P.brass, 'brass'); // latch handle
  // Rear corner brick quoins
  for (let y = 4; y <= 27; y += 6) {
    boxSafe(g, 4, y, 4, 7, y + 3, 9, P.sandstoneXY, 'ashlar');
    boxSafe(g, 66, y, 4, 69, y + 3, 9, P.sandstoneXY, 'ashlar');
  }
  // Front corner sandstone quoins flanking wood arch
  for (let y = 4; y <= 27; y += 6) {
    const qW = ((y / 6) & 1) === 0 ? 5 : 3;
    boxSafe(g, 6, y, 48, 6 + qW, y + 3, 50, P.sandstoneXY, 'ashlar');
    boxSafe(g, 67 - qW, y, 48, 67, y + 3, 50, P.sandstoneXY, 'ashlar');
  }

  // --- Vaulted split-birch wood-storage arch (carved x = 15..58, y = 4..24, z = 12..49) ---
  for (let y = 4; y <= 24; y += 1) {
    let halfSpan = 21;
    if (y > 14) {
      const t = (y - 14) / 10;
      halfSpan = Math.round(21 * Math.sqrt(Math.max(0, 1 - t * t)));
    }
    if (halfSpan >= 2) {
      clearBoxSafe(g, Math.round(cx - halfSpan), y, 12, Math.round(cx + halfSpan), y, 50);
    }
  }
  // Floor liner inside wood arch
  boxSafe(g, 15, 3, 12, 58, 3, 49, P.limestoneXZ, 'ashlar');
  // Projecting terracotta brick voussoir arch ring + pale limestone keystone
  for (let a = 0; a <= 36; a += 1) {
    const ang = (a / 36) * Math.PI;
    const ax = cx + Math.cos(ang) * 22.5;
    const ay = 14 + Math.sin(ang) * 11.2;
    const isKey = Math.abs(ang - Math.PI * 0.5) < 0.14;
    if (isKey) {
      boxSafe(g, Math.round(ax - 1.5), Math.round(ay - 1.5), 48, Math.round(ax + 1.5), Math.round(ay + 2.5), 51, P.sandstoneKey, 'ashlar');
    } else {
      const colFn = (a & 1) === 0 ? P.brickArch : P.brickDark;
      boxSafe(g, Math.round(ax - 1.2), Math.round(ay - 1.2), 48, Math.round(ax + 1.2), Math.round(ay + 1.2), 50, colFn, 'tile');
    }
  }
  // Stacked split birch firewood logs inside the storage arch (bark + cut endgrain facing +Z!)
  const logRows = [
    { y: 4, r: 2.3, xs: [19, 25, 31, 37, 43, 49, 54], zEnd: 47 },
    { y: 8, r: 2.2, xs: [22, 28, 34, 40, 46, 51], zEnd: 46 },
    { y: 12, r: 2.1, xs: [26, 32, 38, 44, 49], zEnd: 45 },
    { y: 16, r: 1.9, xs: [31, 37, 42], zEnd: 44 },
  ];
  for (const row of logRows) {
    for (let i = 0; i < row.xs.length; i += 1) {
      const lx = row.xs[i];
      const ly = row.y + row.r;
      const zF = row.zEnd - ((i * 7 + row.y) % 3);
      drawCylinderZ(g, lx, ly, 11, zF - 1, row.r, P.birchBark, 'timber');
      // Concentric warm honey cut endgrain face + heart pith toward viewer (+Z)
      drawCylinderZ(g, lx, ly, zF, zF, row.r, P.birchEndgrain, 'endgrain');
      setSafe(g, lx, ly, zF, P.birchPith, 'endgrain');
      // Dark bark collar ring right behind cut edge so each log reads distinct
      for (let a = 0; a < 16; a += 1) {
        const ang = (a / 16) * Math.PI * 2;
        setSafe(g, lx + Math.cos(ang) * row.r, ly + Math.sin(ang) * row.r, zF - 1, P.charredLog, 'timber');
      }
    }
  }

  // --- Stepped brick corbels under front sandstone baking hearth slab ---
  for (const bx of [8, 22, 36, 50, 62]) {
    boxSafe(g, bx, 26, 50, bx + 4, 29, 53, P.brickDark, 'tile');
    boxSafe(g, bx, 28, 54, bx + 4, 29, 56, P.brickArch, 'tile');
  }

  // --- Thick dressed sandstone baking deck & front apron (y = 30..33, z = 4..59) ---
  boxSafe(g, 4, 30, 4, 69, 32, 59, P.sandstoneXY, 'ashlar');
  boxSafe(g, 4, 33, 4, 69, 33, 59, (x, y, z) => {
    if (z >= 40 && z <= 49 && x >= 24 && x <= 49) return P.brickSoot(x, y, z);
    if (z >= 48 && x >= 6 && x <= 19 && hash2(x, z, 31) > 0.25) return P.flourDust(x, y, z);
    return P.sandstoneXZ(x, y, z);
  }, 'ashlar');

  // Folded cream-and-terracotta baker's cloth towel draped over front-right ledge edge
  boxSafe(g, 56, 34, 49, 65, 34, 59, (x, y, z) => (
    ((z - 49) % 4 === 1) ? P.linenCrimson(x, y, z) : P.linenCream(x, y, z)
  ), 'fabric');
  boxSafe(g, 56, 25, 58, 65, 33, 59, (x, y, z) => (
    ((y % 4 === 1) || y === 26) ? P.linenCrimson(x, y, z) : P.linenCream(x, y, z)
  ), 'fabric');

  // Iron side poker/ash-rake hook rack bolted along left pedestal flank (x = 4..5)
  boxSafe(g, 4, 28, 16, 5, 29, 40, P.iron, 'iron');
  boxSafe(g, 4, 14, 22, 5, 28, 23, P.ironDark, 'iron'); // iron ash rake
  boxSafe(g, 4, 12, 19, 5, 13, 26, P.iron, 'iron');
  boxSafe(g, 4, 16, 34, 5, 28, 35, P.ironDark, 'iron'); // fire poker
  boxSafe(g, 4, 14, 33, 5, 15, 36, P.brassDark, 'brass');

  // --- Beehive terracotta-brick & cream lime-plaster dome (y = 34..71) ---
  const dcz = 25.5;
  for (let y = 34; y <= 71; y += 1) {
    const t = (y - 34) / 37;
    const rx = lerp(26.5, 8.0, Math.pow(t, 1.35));
    const rz = lerp(20.5, 7.5, Math.pow(t, 1.35));
    const domeOuter = Math.sqrt(Math.max(0, 1 - Math.pow(t * 0.94, 2.0)));
    const curRx = Math.max(7.5, 26.8 * domeOuter);
    const curRz = Math.max(6.5, 21.0 * domeOuter);
    const irx = Math.ceil(curRx);
    const irz = Math.ceil(curRz);

    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const d = (dx * dx) / Math.max(1, curRx * curRx) + (dz * dz) / Math.max(1, curRz * curRz);
        if (d <= 1.02) {
          const px = Math.round(cx + dx);
          const pz = Math.round(dcz + dz);
          // Hollow baking chamber inside dome (y = 34..51)
          const innerR = t < 0.48 ? Math.sqrt(Math.max(0, 1 - Math.pow(t / 0.50, 2))) : 0;
          const inCavity = y >= 34 && y <= 51 &&
            ((dx * dx) / Math.max(1, (18.5 * innerR) ** 2) + (dz * dz) / Math.max(1, (13.5 * innerR) ** 2)) < 0.92;
          if (inCavity) continue;

          // Transition from exposed terracotta lower skirt to weathered cream lime-plaster
          const ang = Math.atan2(dz, dx);
          const plasterWave = 43 + Math.round(Math.sin(ang * 3.0) * 2.5 + Math.cos(ang * 5.0) * 1.2);
          const patchA = Math.hypot((y - 54) * 1.1, (dz - 2) * 0.9) + (hash3(px, y, pz, 83) * 2.2) < 5.0 && dx > 10;
          const patchB = Math.hypot((y - 50) * 1.0, (dz + 9) * 0.9) + (hash3(px, y, pz, 89) * 2.2) < 4.8 && dx < -8;
          const exposedPatch = patchA || patchB;
          if (y === 41 || y === 42) {
            setSafe(g, px, y, pz, P.brickArch, 'tile');
          } else if (y < plasterWave || exposedPatch || y >= 68) {
            setSafe(g, px, y, pz, Math.abs(dx) > Math.abs(dz) ? P.brickZY : P.brickXY, 'tile');
          } else {
            setSafe(g, px, y, pz, Math.abs(dx) > Math.abs(dz) ? P.plasterCreamZY : P.plasterCreamXY, 'plaster');
          }
        }
      }
    }
    void rx;
    void rz;
  }

  // --- Front brick oven tunnel portico & arched mouth (z = 36..49) ---
  boxSafe(g, 19, 34, 34, 54, 53, 49, (x, y, z) => (
    (x === 19 || x === 54) ? P.brickZY(x, y, z) : P.brickXY(x, y, z)
  ), 'tile');
  // Clear vaulted baking tunnel straight into glowing dome vault
  for (let y = 34; y <= 49; y += 1) {
    let halfW = 11.5;
    if (y > 41) {
      const t = (y - 41) / 8;
      halfW = 11.5 * Math.sqrt(Math.max(0, 1 - t * t));
    }
    if (halfW >= 1.5) {
      clearBoxSafe(g, Math.round(cx - halfW), y, 16, Math.round(cx + halfW), y, 50);
    }
  }
  // Dark soot-stained inner dome floor & rear backing wall so embers pop brightly!
  boxSafe(g, 24, 33, 15, 49, 33, 49, P.brickSoot, 'tile');
  boxSafe(g, 23, 34, 13, 50, 48, 15, P.brickSoot, 'tile');

  // Recessed glowing ember bed & flickering oven fire (2x2 even-aligned blocks!)
  for (let z = 16; z <= 32; z += 2) {
    for (let x = 26; x <= 46; x += 2) {
      const d = Math.hypot(x + 0.5 - cx, z + 0.5 - 23);
      if (d <= 9.5) {
        boxSafe(g, x, 34, z, x + 1, 35, z + 1, P.emberCoal, 'emissive_rune');
      }
    }
  }
  // Crossed charred oak billets sitting squarely on the glowing ember bed
  drawBeam(g, [28, 36, 20], [44, 38, 28], 1.3, 1.1, P.charredLog, 'timber');
  drawBeam(g, [44, 36, 20], [28, 39, 27], 1.2, 1.0, P.charredLog, 'timber');
  // Bright licking fire tongues centered inside the baking vault (2x2 even-aligned)
  boxSafe(g, 32, 36, 22, 39, 39, 27, P.flameBase, 'emissive_rune');
  boxSafe(g, 34, 40, 22, 37, 41, 25, P.flameMid, 'emissive_rune');
  boxSafe(g, 34, 42, 22, 35, 43, 23, P.flameTip, 'emissive_rune');
  // Crisp brick voussoir arch framing the front mouth + pale keystone
  for (let a = 0; a <= 30; a += 1) {
    const ang = (a / 30) * Math.PI;
    const ax = cx + Math.cos(ang) * 13.0;
    const ay = 41 + Math.sin(ang) * 9.5;
    const isKey = Math.abs(ang - Math.PI * 0.5) < 0.16;
    if (isKey) {
      boxSafe(g, Math.round(ax - 1.5), Math.round(ay - 1), 48, Math.round(ax + 1.5), Math.round(ay + 3), 51, P.sandstoneKey, 'ashlar');
    } else {
      const colFn = (a & 1) === 0 ? P.brickArch : P.brickDark;
      boxSafe(g, Math.round(ax - 1.2), Math.round(ay - 1.2), 48, Math.round(ax + 1.2), Math.round(ay + 1.2), 50, colFn, 'tile');
    }
  }

  // Removable wrought-iron oven door leaning against the left side of the dome portico
  boxSafe(g, 8, 34, 44, 17, 46, 45, P.ironDark, 'iron');
  boxSafe(g, 8, 36, 46, 17, 37, 46, P.iron, 'iron');
  boxSafe(g, 8, 43, 46, 17, 44, 46, P.iron, 'iron');
  boxSafe(g, 11, 39, 46, 14, 41, 47, P.brass, 'brass'); // forged brass latch bar

  // --- Flared wrought-iron smoke flue hood & brick/iron chimney stack (y = 52..95) ---
  for (let y = 53; y <= 65; y += 1) {
    const t = (y - 53) / 12;
    const halfW = Math.round(lerp(18, 9, t));
    const zBack = Math.round(lerp(36, 32, t));
    const zFront = Math.round(lerp(51, 45, t));
    boxSafe(g, Math.round(cx - halfW), y, zBack, Math.round(cx + halfW), y, zFront, P.iron, 'iron');
    // Brass rivet dots along lower hood lip
    if (y === 54) {
      for (let rx = Math.round(cx - halfW + 2); rx <= Math.round(cx + halfW - 2); rx += 6) {
        setSafe(g, rx, y, zFront, P.brassBright, 'brass');
        setSafe(g, rx + 1, y, zFront, P.brassBright, 'brass');
      }
    }
  }
  // Vertical chimney stack (brick body braced with iron collar straps & brass rivets)
  boxSafe(g, 28, 66, 26, 45, 87, 43, (x, y, z) => (
    (x === 28 || x === 45) ? P.brickZY(x, y, z) : P.brickXY(x, y, z)
  ), 'tile');
  // Prominent Morningstar brass sun medallion mounted cleanly on chimney front face!
  boxSafe(g, 33, 73, 43, 40, 78, 44, P.brassDark, 'brass');
  boxSafe(g, 34, 74, 44, 39, 77, 45, P.brassBright, 'brass');
  boxSafe(g, 36, 72, 44, 37, 79, 44, P.brass, 'brass');
  boxSafe(g, 32, 75, 44, 41, 76, 44, P.brass, 'brass');
  // Hollow upper chimney throat opening
  clearBoxSafe(g, 32, 82, 30, 41, 88, 39);
  boxSafe(g, 32, 81, 30, 41, 81, 39, P.brickSoot, 'tile');
  // Iron chimney collar bands
  boxSafe(g, 27, 70, 25, 46, 71, 44, P.ironDark, 'iron');
  boxSafe(g, 27, 80, 25, 46, 81, 44, P.ironDark, 'iron');
  // Sliding iron damper handle projecting +X
  boxSafe(g, 46, 74, 34, 51, 75, 35, P.iron, 'iron');
  boxSafe(g, 50, 72, 33, 51, 77, 36, P.brass, 'brass');

  // Stepped brick crown + 4 sturdy 2x2 iron cowl posts + sloped rain cap (y = 86..95!)
  boxSafe(g, 26, 86, 24, 47, 87, 45, P.brickArch, 'tile');
  // Clear throat opening through crown
  clearBoxSafe(g, 32, 86, 30, 41, 87, 39);
  for (const [px, pz] of [[28, 26], [44, 26], [28, 42], [44, 42]]) {
    boxSafe(g, px, 88, pz, px + 1, 91, pz + 1, P.ironDark, 'iron');
  }
  boxSafe(g, 24, 92, 22, 49, 93, 47, P.iron, 'iron');
  boxSafe(g, 28, 94, 26, 45, 95, 43, P.ironDark, 'iron');

  // --- Wooden bread peel holding TWO crusty golden sourdough loaves on front hearth ---
  // Peel paddle resting flat across hearth apron (y = 34..35, z = 48..57)
  boxSafe(g, 18, 34, 49, 39, 35, 57, P.peelWood, 'timber');
  boxSafe(g, 16, 34, 51, 17, 35, 55, P.peelWood, 'timber'); // rounded front lip
  // Tapered peel neck + long wooden handle extending right across hearth ledge
  boxSafe(g, 40, 34, 51, 43, 35, 55, P.peelWood, 'timber');
  boxSafe(g, 44, 34, 52, 65, 35, 53, P.oakXY, 'timber');
  boxSafe(g, 63, 34, 51, 65, 35, 54, P.brassDark, 'brass'); // hanging grommet tip
  // Two crusty golden sourdough loaves resting squarely on peel paddle
  drawSourdoughLoaf(g, 23, 36, 53, 4.2, 2.5, 3.3, P);
  drawSourdoughLoaf(g, 33.5, 36, 53, 4.4, 2.8, 3.4, P);
  // Bonus small cooling boule on flour-dusted left ledge
  drawSourdoughLoaf(g, 11.5, 34, 53, 3.8, 2.2, 3.2, P);

  return finishKitchenProp(id, g, ctx, {
    polityId: 'kingdom_morningstar',
    functionalSlotType: 'cooking_hearth',
    hasEmissive: true,
    emissiveHex: '#f0a634',
  });
}

// ============================================================================
// 2. ktn_tavern_butcher_block_and_pot_rack (2.00 x 2.25 x 1.10m, vs = 0.025m)
//    Occupied bounds: x = 4..83 (80), y = 0..89 (90), z = 4..47 (44)
// ============================================================================
export function buildTavernButcherBlockAndPotRack(ctx = {}) {
  const id = 'ktn_tavern_butcher_block_and_pot_rack';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'foliage',
    'forged_metal', 'glaze', 'iron', 'plaster', 'thatch', 'timber',
  ];
  const g = makeKitchenGrid(88, 94, 52, mats);
  const P = makeKitchenPalettes();

  // --- Corner oak posts & iron foot ferrules (y = 0..31, full x=4..83, z=4..47) ---
  const legs = [
    [4, 4], [78, 4], [4, 42], [78, 42],
  ];
  for (const [lx, lz] of legs) {
    // Grounded flanged iron shoe pads (2x2+ footprint at y = 0..3)
    boxSafe(g, lx, 0, lz, lx + 5, 3, lz + 5, P.ironDark, 'iron');
    boxSafe(g, lx + 1, 2, lz + 1, lx + 4, 3, lz + 4, P.iron, 'iron');
    // Heavy chamfered oak legs
    boxSafe(g, lx + 1, 4, lz + 1, lx + 4, 31, lz + 4, (x, y, z) => (
      (x === lx + 1 || x === lx + 4) ? P.oakZY(x, y, z) : P.oakXY(x, y, z)
    ), 'timber');
    // Forged iron corner collar bands
    boxSafe(g, lx, 8, lz, lx + 5, 10, lz + 5, P.ironDark, 'iron');
    boxSafe(g, lx, 24, lz, lx + 5, 25, lz + 5, P.ironDark, 'iron');
  }

  // --- Lower slatted oak pot shelf & mortised stretchers (y = 8..10) ---
  boxSafe(g, 8, 8, 6, 79, 9, 9, P.oakDarkXY, 'timber');
  boxSafe(g, 8, 8, 42, 79, 9, 45, P.oakDarkXY, 'timber');
  boxSafe(g, 6, 8, 8, 9, 9, 43, P.oakDarkZY, 'timber');
  boxSafe(g, 78, 8, 8, 81, 9, 43, P.oakDarkZY, 'timber');
  for (let z = 11; z <= 40; z += 5) {
    boxSafe(g, 8, 10, z, 79, 10, z + 2, P.oakXZ, 'timber');
  }

  // Items seated on lower slatted pot shelf (y = 11..)
  // Left: Heavy cast-iron Dutch oven cauldron with stepped lid & brass knob
  drawCylinder(g, 22.5, 11, 19, 25.5, 7.2, 8.0, P.ironDark, 'iron');
  drawCylinder(g, 22.5, 20, 20, 25.5, 8.4, 8.4, P.iron, 'iron');
  drawDisc(g, 22.5, 21, 25.5, 6.2, P.iron, 'iron');
  boxSafe(g, 22, 22, 24, 23, 23, 27, P.brass, 'brass');
  boxSafe(g, 13, 17, 24, 15, 18, 27, P.iron, 'iron');
  boxSafe(g, 30, 17, 24, 32, 18, 27, P.iron, 'iron');
  // Center: Stacked glazed stoneware mixing bowls
  drawCylinder(g, 43.5, 11, 15, 25.5, 4.5, 6.8, P.glazeCream, 'glaze');
  drawCylinder(g, 43.5, 15, 15, 25.5, 7.0, 7.0, P.glazeCobalt, 'glaze');
  drawCylinder(g, 43.5, 16, 19, 25.5, 3.8, 5.5, P.glazeTerracotta, 'glaze');
  // Right: Woven wicker root-vegetable crate holding golden onions
  boxSafe(g, 56, 11, 16, 73, 17, 35, P.wickerLight, 'thatch');
  clearBoxSafe(g, 58, 13, 18, 71, 17, 33);
  boxSafe(g, 56, 11, 16, 73, 12, 35, P.wickerDark, 'thatch');
  drawEllipsoid(g, 61, 15, 22, 2.5, 2.2, 2.5, P.onionSkin, 'thatch');
  drawEllipsoid(g, 66, 15, 24, 2.8, 2.4, 2.6, P.potatoSkin, 'thatch');
  drawEllipsoid(g, 63, 15, 29, 2.4, 2.2, 2.4, P.carrotRoot, 'thatch');
  drawEllipsoid(g, 68, 15, 28, 2.3, 2.2, 2.3, P.onionSkin, 'thatch');

  // --- Apron skirt & dual-sided recessed oak drawers (y = 24..31) ---
  boxSafe(g, 8, 24, 6, 79, 31, 45, P.oakDarkXY, 'timber');
  clearBoxSafe(g, 11, 24, 9, 76, 29, 42);
  // Front & rear recessed drawers with brass cup-pull handles
  for (const [dx0, dx1] of [[14, 40], [47, 73]]) {
    // Front (+Z)
    boxSafe(g, dx0, 25, 45, dx1, 30, 46, P.oakXY, 'timber');
    boxSafe(g, dx0 + 1, 26, 46, dx1 - 1, 29, 46, P.oakDarkXY, 'timber');
    boxSafe(g, Math.floor((dx0 + dx1) * 0.5) - 2, 27, 47, Math.floor((dx0 + dx1) * 0.5) + 2, 28, 47, P.brassBright, 'brass');
    // Rear (-Z) so back view is equally finished!
    boxSafe(g, dx0, 25, 5, dx1, 30, 6, P.oakXY, 'timber');
    boxSafe(g, dx0 + 1, 26, 5, dx1 - 1, 29, 5, P.oakDarkXY, 'timber');
    boxSafe(g, Math.floor((dx0 + dx1) * 0.5) - 2, 27, 4, Math.floor((dx0 + dx1) * 0.5) + 2, 28, 4, P.brassBright, 'brass');
  }

  // Right side towel bar & draped striped tavern dish towel
  boxSafe(g, 80, 28, 12, 83, 29, 39, P.iron, 'iron');
  boxSafe(g, 82, 16, 17, 83, 27, 33, (x, y, z) => (
    (y % 4 === 0 || y === 17) ? P.linenCrimson(x, y, z) : P.linenCream(x, y, z)
  ), 'fabric');

  // Left side magnetic/iron paring-knife rack holding two knives
  boxSafe(g, 4, 27, 14, 5, 29, 37, P.iron, 'iron');
  for (const kz of [18, 30]) {
    boxSafe(g, 4, 25, kz, 5, 31, kz + 1, P.walnutTool, 'timber'); // wooden knife handle
    boxSafe(g, 4, 17, kz, 5, 24, kz + 1, P.steelBright, 'forged_metal'); // steel blade
  }

  // --- Thick endgrain oak butcher-block chopping slab (y = 32..39, x=4..83, z=4..47) ---
  boxSafe(g, 4, 32, 4, 83, 39, 47, (x, y, z) => {
    const isOuterRim = x === 4 || x === 83 || z === 4 || z === 47;
    if (isOuterRim && y === 39) return P.endgrainDark(x, y, z);
    const bx = Math.floor(x / 5);
    const bz = Math.floor(z / 5);
    const isSeam = (x % 5 === 0 || z % 5 === 0) && y === 39;
    if (isSeam) return P.endgrainDark(x, y, z);
    if (y === 39) {
      const m = (bx + bz) % 2;
      return m === 0 ? P.endgrainLight(x, y, z) : P.endgrainMid(x, y, z);
    }
    return ((bx + bz) & 1) === 0 ? P.endgrainMid(x, y, z) : P.endgrainDark(x, y, z);
  }, 'endgrain');
  // Perimeter forged iron tension straps & brass hex bolts around slab waist
  boxSafe(g, 4, 35, 4, 83, 36, 4, P.ironDark, 'iron');
  boxSafe(g, 4, 35, 47, 83, 36, 47, P.ironDark, 'iron');
  boxSafe(g, 4, 35, 4, 4, 36, 47, P.ironDark, 'iron');
  boxSafe(g, 83, 35, 4, 83, 36, 47, P.ironDark, 'iron');
  for (const bx of [10, 32, 54, 76]) {
    setSafe(g, bx, 35, 47, P.brassBright, 'brass');
    setSafe(g, bx, 35, 4, P.brassBright, 'brass');
  }

  // --- Butcher-block tabletop props (y = 40..51) ---
  // Carved walnut cutting board (x = 16..39, z = 18..41)
  boxSafe(g, 16, 40, 18, 39, 41, 41, P.walnutTool, 'timber');
  boxSafe(g, 14, 40, 26, 15, 41, 33, P.walnutTool, 'timber'); // side handle tab
  // Sliced sourdough half-loaf + loose slice on cutting board
  drawSourdoughLoaf(g, 24, 42, 26, 4.5, 2.5, 3.8, P);
  boxSafe(g, 30, 42, 23, 31, 45, 29, P.crustGolden, 'thatch');
  boxSafe(g, 31, 43, 24, 31, 44, 28, P.flourDust, 'plaster');
  // Plump glazed crimson tomatoes & crisp green apple
  drawEllipsoid(g, 23, 43, 36, 2.0, 1.8, 2.0, P.glazeTomato, 'glaze');
  drawEllipsoid(g, 28, 43, 35, 1.8, 1.7, 1.8, P.glazeTomato, 'glaze');
  drawEllipsoid(g, 34, 43, 36, 2.0, 2.0, 2.0, P.glazeApple, 'glaze');
  setSafe(g, 34, 45, 36, P.herbRosemary, 'foliage');
  // Fresh rosemary sprig lying diagonally
  drawBeam(g, [20, 42, 32], [29, 42, 31], 0.5, 0.5, P.herbRosemary, 'foliage');

  // Heavy forged-steel butcher's cleaver standing wedged solidly in oak block!
  boxSafe(g, 46, 40, 24, 57, 45, 25, P.steelShade, 'forged_metal');
  boxSafe(g, 46, 40, 24, 57, 41, 25, P.steelBright, 'forged_metal'); // honed steel edge bevel
  boxSafe(g, 46, 45, 24, 57, 45, 25, P.steel, 'forged_metal');
  boxSafe(g, 56, 43, 24, 59, 45, 25, P.brass, 'brass'); // bolster
  boxSafe(g, 58, 44, 24, 65, 47, 25, P.walnutTool, 'timber'); // riveted oak handle
  setSafe(g, 60, 45, 25, P.brassBright, 'brass');
  setSafe(g, 63, 45, 25, P.brassBright, 'brass');
  setSafe(g, 60, 45, 24, P.brassBright, 'brass');
  setSafe(g, 63, 45, 24, P.brassBright, 'brass');
  // Turned maple rolling pin resting beside cutting board at rear-left
  drawCylinderZ(g, 12, 41, 14, 17, 1.0, P.endgrainDark, 'endgrain');
  drawCylinderZ(g, 12, 41, 18, 30, 1.6, P.peelWood, 'timber');
  drawCylinderZ(g, 12, 41, 31, 34, 1.0, P.endgrainDark, 'endgrain');

  // Stoneware herb mortar, pestle & salt cellar
  drawCylinder(g, 49.5, 40, 44, 14.5, 2.6, 3.6, P.glazeCream, 'glaze');
  drawBeam(g, [49, 43, 14], [53, 48, 16], 0.8, 0.9, P.glazeIvory, 'glaze');
  drawCylinder(g, 60.5, 40, 43, 37.5, 2.2, 2.4, P.glazeCobalt, 'glaze');
  boxSafe(g, 59, 44, 36, 61, 44, 38, P.flourDust, 'plaster'); // coarse sea salt mound

  // Warm brass tavern tallow lantern at rear-right (2x2x4 emissive_rune core!)
  drawSeatedLantern(g, 70, 40, 12, P, { frameFn: P.brassDark, frameMat: 'brass', useGlass: false });

  // --- Overhead wrought-iron pot-rack gantry (y = 38..89, firmly bolted into slab) ---
  for (const gx of [6, 78]) {
    // Wide riveted base mounting flanges on butcher block edges
    boxSafe(g, gx - 1, 38, 20, gx + 4, 41, 29, P.ironDark, 'iron');
    boxSafe(g, gx, 42, 22, gx + 3, 75, 27, P.iron, 'iron');
    // Forged scroll braces curving inward into rack frame
    const dir = gx < 40 ? 1 : -1;
    const anchorX = gx + (dir > 0 ? 4 : -1);
    drawEvenTube(g, [
      [anchorX, 60, 24],
      [anchorX + dir * 4, 66, 24],
      [anchorX + dir * 6, 72, 24],
      [anchorX + dir * 8, 76, 24],
    ], P.ironDark, 'iron');
    // Side fork struts spreading front-to-back along Z
    drawEvenTube(g, [
      [gx + 2, 68, 24],
      [gx + 2, 72, 16],
      [gx + 2, 76, 14],
    ], P.ironDark, 'iron');
    drawEvenTube(g, [
      [gx + 2, 68, 24],
      [gx + 2, 72, 34],
      [gx + 2, 76, 36],
    ], P.ironDark, 'iron');
  }

  // Rectangular overhead iron pot-rack frame (x = 8..79, y = 76..79, z = 14..37)
  boxSafe(g, 8, 76, 14, 79, 79, 15, P.iron, 'iron');
  boxSafe(g, 8, 76, 36, 79, 79, 37, P.iron, 'iron');
  boxSafe(g, 8, 76, 14, 9, 79, 37, P.iron, 'iron');
  boxSafe(g, 78, 76, 14, 79, 79, 37, P.iron, 'iron');
  // Crossbars for hanging pots & herbs (aligned squarely with copper pan chains at 34, 46, 58!)
  for (const bx of [22, 34, 46, 58, 66]) {
    boxSafe(g, bx, 76, 14, bx + 1, 77, 37, P.ironDark, 'iron');
  }
  // Center arched iron crest strap reaching y = 89 with brass Ironthorn diamond badge!
  drawEvenTube(g, [
    [16, 78, 24],
    [26, 82, 24],
    [38, 86, 24],
    [48, 86, 24],
    [60, 82, 24],
    [70, 78, 24],
  ], P.iron, 'iron');
  // Corner forged finials reaching y = 85
  for (const [fx, fz] of [[8, 14], [78, 14], [8, 36], [78, 36]]) {
    boxSafe(g, fx, 80, fz, fx + 1, 83, fz + 1, P.ironDark, 'iron');
    boxSafe(g, fx, 84, fz, fx + 1, 85, fz + 1, P.brass, 'brass');
  }
  // Center Ironthorn brass diamond crest peaking at exact y = 89!
  boxSafe(g, 42, 82, 24, 45, 89, 25, P.brass, 'brass');
  boxSafe(g, 40, 84, 24, 47, 87, 25, P.brassBright, 'brass');

  // --- Hanging GLEAMING COPPER SAUCEPANS (connected via 2x2 iron rods straight into y=76!) ---
  const hangCopperPan = (hx, hz, dropY, r, depth) => {
    // 2x2 iron chain/S-hook straight down from rack frame (y = 76)
    boxSafe(g, hx, dropY + r + 1, hz, hx + 1, 76, hz + 1, P.ironDark, 'iron');
    // Riveted iron pan handle hanging vertically down to copper skillet
    boxSafe(g, hx, dropY + r - 1, hz, hx + 1, dropY + r + 2, hz + 1, P.iron, 'iron');
    // Brass rivet bracket on pan lip
    boxSafe(g, hx, dropY + r - 2, hz - 1, hx + 1, dropY + r - 1, hz + 2, P.brassBright, 'brass');
    // Round vertical copper pan silhouette facing Z so gleaming faces catch light from front & rear!
    const cy = dropY;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy += 1) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 0.15) {
          const isRim = d >= r - 1.0;
          const colFn = isRim ? P.copperBright : (dx + dy < 0 ? P.copper : P.copperDark);
          boxSafe(g, hx + dx, cy + dy, hz, hx + dx, cy + dy, hz + depth - 1, colFn, 'brass');
        }
      }
    }
  };
  hangCopperPan(34, 22, 62, 5.2, 3);
  hangCopperPan(46, 26, 60, 6.0, 4);
  hangCopperPan(58, 22, 63, 4.4, 3);

  // Hanging forged-steel soup ladle & skimmer on front bar
  boxSafe(g, 24, 62, 14, 25, 76, 15, P.iron, 'iron');
  drawEllipsoid(g, 24.5, 60, 14.5, 2.2, 1.8, 1.8, P.steel, 'forged_metal');

  // --- Hanging dried garlic braids (front & back, 2x2 connected twine -> y = 76!) ---
  const hangGarlicBraid = (gx, gz, bottomY) => {
    boxSafe(g, gx, bottomY + 1, gz, gx + 1, 76, gz + 1, P.twineStraw, 'thatch');
    for (let y = bottomY; y <= 70; y += 4) {
      const off = ((y / 4) & 1) === 0 ? -1 : 1;
      drawEllipsoid(g, gx + 0.5 + off, y + 1, gz + 0.5, 1.9, 1.7, 1.9, P.garlicSkin, 'plaster');
      setSafe(g, gx + 0.5 + off, y, gz + 0.5, P.garlicShade, 'plaster');
    }
  };
  hangGarlicBraid(16, 36, 56);
  hangGarlicBraid(70, 14, 57);

  // --- Hanging dried herb bundles (rosemary, sage & lavender tied to rack bars) ---
  const hangHerbBundle = (hx, hz, herbFn) => {
    boxSafe(g, hx, 64, hz, hx + 1, 76, hz + 1, P.twineStraw, 'thatch');
    boxSafe(g, hx - 1, 68, hz - 1, hx + 2, 69, hz + 2, P.twineStraw, 'thatch');
    for (let y = 58; y <= 67; y += 1) {
      const spr = lerp(2.8, 1.4, (y - 58) / 9);
      drawDisc(g, hx + 0.5, y, hz + 0.5, spr, herbFn, 'foliage');
    }
  };
  hangHerbBundle(20, 14, P.herbRosemary);
  hangHerbBundle(66, 36, P.herbSage);
  hangHerbBundle(58, 36, P.herbLavender);

  // Ensure exact top even-odd anchor integrity via small brass center stamp
  stampEven2(g, 42, 88, 24, P.brassBright, 'brass');
  stampEven2(g, 44, 88, 24, P.brassBright, 'brass');

  return finishKitchenProp(id, g, ctx, {
    polityId: 'marches_ironthorn',
    functionalSlotType: 'counter',
    hasEmissive: true,
    emissiveHex: '#f0b848',
  });
}

// ============================================================================
// 3. ktn_cellar_arched_oak_wine_rack (1.90 x 2.30 x 1.00m, vs = 0.025m)
//    Occupied bounds: x = 4..79 (76), y = 0..91 (92), z = 4..43 (40)
// ============================================================================
export function buildCellarArchedOakWineRack(ctx = {}) {
  const id = 'ktn_cellar_arched_oak_wine_rack';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'glass',
    'glaze', 'iron', 'plaster', 'stone', 'timber',
  ];
  const g = makeKitchenGrid(84, 96, 48, mats);
  const P = makeKitchenPalettes();

  const cx = 41.5;

  // --- Damp-shaded cellar limestone plinth (y = 0..5, full x=4..79, z=4..43) ---
  boxSafe(g, 4, 0, 4, 79, 3, 43, P.cellarStoneDark, 'stone');
  boxSafe(g, 4, 4, 4, 79, 5, 43, (x, y, z) => (
    y === 5 && z > 10 ? P.limestoneXZ(x, y, z) : P.cellarStoneXY(x, y, z)
  ), 'stone');

  // --- Flanking limestone masonry piers & rear cellar wall (y = 6..83) ---
  boxSafe(g, 4, 6, 4, 79, 83, 9, P.cellarStoneXY, 'ashlar');
  boxSafe(g, 4, 6, 10, 13, 83, 41, (x, y, z) => (
    (x === 4 || x === 13) ? P.limestoneZY(x, y, z) : P.limestoneXY(x, y, z)
  ), 'ashlar');
  boxSafe(g, 70, 6, 10, 79, 83, 41, (x, y, z) => (
    (x === 70 || x === 79) ? P.limestoneZY(x, y, z) : P.limestoneXY(x, y, z)
  ), 'ashlar');

  // Rear architectural limestone buttress ribs & recessed blind relieving arch so back view shines!
  for (const rx of [6, 28, 52, 74]) {
    boxSafe(g, rx, 6, 4, rx + 3, 81, 5, P.limestoneZY, 'ashlar');
  }
  boxSafe(g, 12, 6, 4, 71, 14, 5, P.cellarStoneDark, 'stone');
  boxSafe(g, 14, 52, 4, 69, 55, 5, P.limestoneXY, 'ashlar');
  // Recessed blind arch stones across rear upper elevation
  for (let a = 0; a <= 30; a += 1) {
    const ang = (a / 30) * Math.PI;
    const ax = Math.round(cx + Math.cos(ang) * 20);
    const ay = Math.round(56 + Math.sin(ang) * 16);
    boxSafe(g, ax - 1, ay - 1, 4, ax + 1, ay + 1, 5, P.limestoneLight, 'ashlar');
  }
  // Stepped side limestone coping cornice trim
  boxSafe(g, 4, 42, 4, 5, 45, 41, P.limestoneLight, 'ashlar');
  boxSafe(g, 78, 42, 4, 79, 45, 41, P.limestoneLight, 'ashlar');
  // Alternating corner stone quoins on outer pier faces
  for (let y = 6; y <= 78; y += 8) {
    const off = ((y / 8) & 1) === 0 ? 1 : 0;
    boxSafe(g, 4, y, 40, 11 + off, y + 5, 42, P.limestoneLight, 'ashlar');
    boxSafe(g, 72 - off, y, 40, 79, y + 5, 42, P.limestoneLight, 'ashlar');
  }

  // --- Romanesque rounded cellar stone arch & flat crown cornice (y = 66..91) ---
  boxSafe(g, 4, 82, 4, 79, 87, 41, P.limestoneXY, 'ashlar');
  // Stepped coping cornice across full x = 4..79 (y = 88..91 gives crisp 0% drift!)
  boxSafe(g, 4, 88, 4, 79, 89, 42, P.limestoneLight, 'ashlar');
  boxSafe(g, 4, 90, 4, 79, 91, 41, P.limestoneXZ, 'ashlar');

  // Carve rounded stone arch alcove strictly above springline y = 58
  for (let y = 58; y <= 79; y += 1) {
    const t = Math.max(0, (y - 58) / 21);
    const halfSpan = Math.round(28 * Math.sqrt(Math.max(0, 1 - t * t)));
    if (halfSpan >= 2) {
      clearBoxSafe(g, Math.round(cx - halfSpan), y, 10, Math.round(cx + halfSpan), y, 43);
    }
  }
  // Projecting dressed limestone voussoir arch ring & center keystone
  for (let a = 0; a <= 42; a += 1) {
    const ang = (a / 42) * Math.PI;
    const ax = cx + Math.cos(ang) * 28.5;
    const ay = 58 + Math.sin(ang) * 21.5;
    const isKey = Math.abs(ang - Math.PI * 0.5) < 0.14;
    if (isKey) {
      boxSafe(g, Math.round(ax - 2.5), Math.round(ay - 2), 38, Math.round(ax + 2.5), Math.round(ay + 4), 43, P.sandstoneKey, 'ashlar');
    } else {
      const colFn = (a & 1) === 0 ? P.limestoneLight : P.cellarStoneXY;
      boxSafe(g, Math.round(ax - 1.5), Math.round(ay - 1.5), 39, Math.round(ax + 1.5), Math.round(ay + 1.5), 42, colFn, 'ashlar');
    }
  }

  // Rear oak wainscot lining inside alcove so cellar feels warm and timber-paneled
  boxSafe(g, 14, 6, 10, 69, 64, 11, P.oakDarkXY, 'timber');

  // --- Lower oak timber wine-rack frame & 4x3 cubby grid (y = 6..41) ---
  const divXs = [14, 27, 41, 55, 68];
  const shelfYs = [6, 17, 29, 41];
  for (const dx of divXs) {
    boxSafe(g, dx, 6, 12, dx + 1, 41, 40, P.oakDarkZY, 'timber');
  }
  for (const sy of shelfYs) {
    boxSafe(g, 14, sy, 12, 69, sy + 1, 41, P.oakXZ, 'timber');
  }
  // Upper cradle deck projecting gently (y = 42..43)
  boxSafe(g, 14, 42, 12, 69, 43, 42, P.oakXY, 'timber');

  // Stock the 4x3 oak cubbies with emerald & amber sealed dry glass wine bottles!
  const bottleSpecs = [
    // Bottom row (y base = 8)
    { col: 0, row: 0, count: 3, glass: P.glassEmerald, wax: P.glazeRedWax },
    { col: 1, row: 0, count: 2, glass: P.glassAmber, wax: P.glazeGoldWax },
    { col: 2, row: 0, count: 3, glass: P.glassEmeraldHi, wax: P.glazeRedWax },
    { col: 3, row: 0, count: 3, glass: P.glassAmberHi, wax: P.glazeGoldWax },
    // Middle row (y base = 19)
    { col: 0, row: 1, count: 3, glass: P.glassAmber, wax: P.glazeGoldWax },
    { col: 1, row: 1, count: 3, glass: P.glassEmerald, wax: P.glazeRedWax },
    { col: 2, row: 1, count: 1, glass: P.glassEmeraldHi, wax: P.glazeRedWax }, // sparse lived-in bay!
    { col: 3, row: 1, count: 3, glass: P.glassAmber, wax: P.glazeGoldWax },
    // Top row (y base = 31)
    { col: 0, row: 2, count: 2, glass: P.glassEmerald, wax: P.glazeRedWax },
    { col: 1, row: 2, count: 3, glass: P.glassAmberHi, wax: P.glazeGoldWax },
    { col: 2, row: 2, count: 3, glass: P.glassEmerald, wax: P.glazeRedWax },
    { col: 3, row: 2, count: 2, glass: P.glassAmber, wax: P.glazeRedWax },
  ];
  for (const spec of bottleSpecs) {
    const bx0 = divXs[spec.col] + 2;
    const bx1 = divXs[spec.col + 1] - 1;
    const yBase = shelfYs[spec.row] + 2;
    // Lower bottle course (2-3 side-by-side), anchored to rear wainscot at z=11
    const midX = Math.round((bx0 + bx1) * 0.5);
    const botXs = spec.count === 1 ? [midX] : [bx0 + 2, bx1 - 2];
    for (const bx of botXs) {
      drawHorizontalWineBottle(g, bx, yBase, 11, 39, 1.9, spec.glass, spec.wax, P);
    }
    // Pyramid top bottle nestled snugly onto lower bottles when count >= 3
    if (spec.count >= 3) {
      drawHorizontalWineBottle(g, midX, yBase + 3, 11, 39, 1.9, spec.glass, spec.wax, P);
    }
  }

  // --- Two massive iron-hooped oak aging barrels (y = 44..67, facing +Z!) ---
  const buildBarrel = (bcx) => {
    const bcy = 56;
    const zBack = 12;
    const zFront = 37;
    // Sculpted oak chock cradle beams beneath the barrel belly
    boxSafe(g, Math.round(bcx - 10), 44, 14, Math.round(bcx - 6), 48, 36, P.oakDarkZY, 'timber');
    boxSafe(g, Math.round(bcx + 6), 44, 14, Math.round(bcx + 10), 48, 36, P.oakDarkZY, 'timber');

    for (let z = zBack; z <= zFront; z += 1) {
      const tz = (z - (zBack + zFront) * 0.5) / ((zFront - zBack) * 0.5);
      const bulge = Math.sqrt(Math.max(0.76, 1 - tz * tz * 0.24));
      const r = 10.6 * bulge;
      const isHoop = z === 14 || z === 15 || z === 21 || z === 22 || z === 28 || z === 29 || z === 35 || z === 36;
      const isFrontRim = z === zFront;
      const ir = Math.ceil(r + 0.5);

      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d <= r + 0.12) {
            if (isFrontRim && d < r - 1.3) continue; // recess barrel head by 1 vox!
            if (isHoop && d >= r - 1.1) {
              setSafe(g, bcx + dx, bcy + dy, z, P.ironDark, 'iron');
            } else {
              setSafe(g, bcx + dx, bcy + dy, z, P.barrelOak, 'timber');
            }
          }
        }
      }
    }
    // Recessed plank barrel head inside rim at z = zFront - 1
    drawCylinderZ(g, bcx, bcy, zFront - 1, zFront - 1, 9.2, P.barrelHeadXY, 'timber');
    // Top cork bung stopper
    boxSafe(g, Math.round(bcx - 1), bcy + 10, 23, Math.round(bcx + 1), bcy + 11, 25, P.corkStopper, 'endgrain');
    // Greyharbor gilded diamond vineyard medallion centered on barrel head
    boxSafe(g, Math.round(bcx - 2), bcy + 2, zFront - 1, Math.round(bcx + 2), bcy + 5, zFront, P.plasterCreamXY, 'plaster');
    setSafe(g, Math.round(bcx), bcy + 3, zFront, P.brassBright, 'brass');
    setSafe(g, Math.round(bcx), bcy + 4, zFront, P.brassBright, 'brass');
    // Turned brass spigot tap projecting forward cleanly to z = 43 (no fluid drip!)
    const spX = Math.floor(Math.round(bcx) / 2) * 2;
    const spY = Math.floor((bcy - 5) / 2) * 2;
    boxSafe(g, spX, spY, zFront - 1, spX + 1, spY + 1, 43, P.brass, 'brass');
    // Vertical brass tap valve handle
    boxSafe(g, spX, spY + 2, 40, spX + 1, spY + 4, 41, P.brassBright, 'brass');
    // Downward dry spout lip
    boxSafe(g, spX, spY - 2, 42, spX + 1, spY - 1, 43, P.brassDark, 'brass');
  };
  buildBarrel(28);
  buildBarrel(55);

  // --- Central cellar tallow lantern seated squarely on oak deck between barrels ---
  boxSafe(g, 38, 44, 30, 45, 49, 39, P.oakDarkXY, 'timber'); // sturdy oak lantern pedestal block
  drawSeatedLantern(g, 40, 50, 32, P, { frameFn: P.ironDark, frameMat: 'iron', useGlass: true });

  // Side wrought-iron vintage slate placard with handwritten chalk tally lines
  boxSafe(g, 5, 46, 42, 12, 58, 42, P.cellarStoneDark, 'stone');
  boxSafe(g, 6, 48, 42, 11, 56, 42, P.parchmentLabel, 'plaster');
  for (const ly of [50, 52, 54]) {
    boxSafe(g, 7, ly, 42, ly === 52 ? 10 : 9, ly, 42, P.cellarStoneDark, 'stone');
  }

  return finishKitchenProp(id, g, ctx, {
    polityId: 'kingdom_greyharbor_south',
    functionalSlotType: 'storage_chest',
    hasEmissive: true,
    emissiveHex: '#f0b848',
  });
}

export const KITCHEN_A_BUILDERS = Object.freeze({
  ktn_village_domed_brick_bread_oven: buildVillageDomedBrickBreadOven,
  ktn_tavern_butcher_block_and_pot_rack: buildTavernButcherBlockAndPotRack,
  ktn_cellar_arched_oak_wine_rack: buildCellarArchedOakWineRack,
});
