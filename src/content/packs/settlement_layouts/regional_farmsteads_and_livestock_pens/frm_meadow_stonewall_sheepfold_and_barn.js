/**
 * @file src/content/packs/settlement_layouts/regional_farmsteads_and_livestock_pens/frm_meadow_stonewall_sheepfold_and_barn.js
 * Meadow Stonewall Sheepfold & Hay Barn (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 5.80m H x 6.80m D -> 160 x 116 x 136 vox):
 * - Quantized wildflower meadow turf apron with hoof-worn earth sheepfold yard & flagstone entry runner
 * - Low battered dry-stone courtyard wall with mossy ashlar coping, climbing ivy, and corner boulders
 * - Wide open timber double-gate (2.00m clear) swung back along stone piers with wrought-iron strap hinges
 * - Glowing wrought-iron shepherd's crook gate lantern (`emissive_rune`) & left-pier farm bell
 * - Pitched golden thatch-roof 3-bay timber hay-shelter with bound straw ridge comb, knee braces & brass weathervane
 * - Stacked golden hay bales, dry oak feeding trough (`initialMass: 0`), wool-shearing bench with fleeces & stoneware jug
 * - Rich rear elevation: timber X-braced wall, shuttered hayloft gable window, firewood lean-to & climbing ivy
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBarrel,
  drawBeam6,
  drawDryTimberTrough,
  drawGlazedJar,
  drawHangingLantern,
  drawHayBale,
  drawLine6,
  drawRoundPost,
  drawRubbleWall,
  drawWildflowerTuft,
  finishFarmsteadHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './farmstead_helpers.js';

export const entryId = 'frm_meadow_stonewall_sheepfold_and_barn';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed open timber gate & courtyard lane
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'thatch',
  'foliage',
  'soil',
  'iron',
  'brass',
  'fabric',
  'glaze',
  'emissive_rune',
]);

// Clear 40 vox (2.00m) gateway straight from south meadow apron into barn shelter bay
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -20, // cx = 84 -> x in [64..103]
  xMaxOff: 19,
  minClearHeightVox: 50, // y = 3..52 (2.50m clear open-sky gateway!)
  zMinOff: -6, // z = 66..143 (barn front apron straight out past south entry)
  zMaxOff: 71,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_sheepfold_entry_runner',
    kind: 'walkway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.1, y: 0.0, z: 1.9 }, max: { x: 1.1, y: 0.15, z: 3.4 } }),
    topY: 0.15,
  }),
  Object.freeze({
    id: 'span_sheepfold_courtyard',
    kind: 'courtyard',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.1, y: 0.0, z: -0.3 }, max: { x: 3.1, y: 0.15, z: 2.1 } }),
    topY: 0.15,
  }),
  Object.freeze({
    id: 'span_sheepfold_hay_shelter_bay',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.1, y: 0.0, z: -2.9 }, max: { x: 3.1, y: 0.15, z: -0.3 } }),
    topY: 0.15,
  }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'frm_meadow_feeding_trough',
    kind: 'trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    forbidStaticWater: true,
    capacityL: 165,
    floorY: 0.4,
    rimY: 0.75,
    spillRimY: 0.75,
    maxFillY: 0.7,
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: 1.3, y: 0.15, z: 0.4 }),
      max: Object.freeze({ x: 2.8, y: 0.75, z: 1.0 }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'frm_meadow_feeding_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 2.05, y: 0.75, z: 0.7 }),
      }),
    ]),
  }),
]);

function drawRolledFleece(g, cx, y0, cz, length, rad, woolFn, tieFn) {
  const halfL = Math.floor(length / 2);
  const rc = Math.ceil(rad + 0.6);
  for (let dx = -halfL; dx <= halfL; dx += 1) {
    const isTie = Math.abs(dx) === Math.floor(halfL * 0.45);
    for (let dy = 0; dy <= rc * 2; dy += 1) {
      for (let dz = -rc; dz <= rc; dz += 1) {
        const d = Math.hypot((dy - rad + 0.5) * 1.0, dz);
        if (dy > 0 && d > rad + 0.2) continue;
        if (dy === 0 && Math.abs(dz) > Math.max(1, Math.floor(rad * 0.72))) continue;
        const px = cx + dx;
        const py = y0 + dy;
        const pz = cz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        g.set(px, py, pz, isTie ? tieFn(px, py, pz) : woolFn(px, py, pz), 'fabric');
      }
    }
  }
}

function drawShearingBench(g, x0, y0, z0, oakFn, endFn, woolFn, twineFn, ironFn, glazeFn, creamFn) {
  // Heavy mortised oak workbench table (x0..x0+22, z0..z0+10, top y=y0+11..12)
  const x1 = x0 + 22;
  const z1 = z0 + 10;
  for (const lx of [x0 + 2, x1 - 4]) {
    g.box(lx, y0, z0 + 1, lx + 2, y0 + 10, z0 + 3, oakFn, 'timber');
    g.box(lx, y0, z1 - 3, lx + 2, y0 + 10, z1 - 1, oakFn, 'timber');
    g.box(lx, y0 + 3, z0 + 3, lx + 2, y0 + 4, z1 - 3, oakFn, 'timber');
  }
  g.box(x0 + 4, y0 + 3, z0 + 4, x1 - 4, y0 + 4, z0 + 6, oakFn, 'timber');
  g.box(x0, y0 + 11, z0, x1, y0 + 12, z1, endFn, 'endgrain');
  // Folded cream wool fleece & second fleece roll atop bench
  drawRolledFleece(g, x0 + 7, y0 + 13, z0 + 5, 9, 2.2, woolFn, twineFn);
  g.box(x0 + 13, y0 + 13, z0 + 2, x0 + 18, y0 + 14, z0 + 8, ironFn, 'iron'); // iron shears blank + blades
  g.box(x0 + 14, y0 + 13, z0 + 3, x0 + 17, y0 + 14, z0 + 7, endFn, 'endgrain');
  g.box(x0 + 14, y0 + 15, z0 + 3, x0 + 16, y0 + 15, z0 + 8, ironFn, 'iron');
  // Stoneware lanolin / milk crock beside fleece
  drawGlazedJar(g, x0 + 20, y0 + 13, z0 + 3, 6, 1.9, glazeFn, creamFn);
  // Shearer's low oak stool tucked in front
  g.box(x0 + 7, y0, z1 + 3, x0 + 9, y0 + 6, z1 + 5, oakFn, 'timber');
  g.box(x0 + 13, y0, z1 + 3, x0 + 15, y0 + 6, z1 + 5, oakFn, 'timber');
  g.box(x0 + 6, y0 + 7, z1 + 2, x0 + 16, y0 + 8, z1 + 6, endFn, 'endgrain');
}

function buildGrid() {
  const dimX = 168;
  const dimY = 120;
  const dimZ = 144;
  const cx = 84;
  const cz = 72;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..163] = 160 vox = 8.00m, y: [0..115] = 116 vox = 5.80m, z: [4..139] = 136 vox = 6.80m
  const xMin = 4;
  const xMax = 163;
  const zMin = 4;
  const zMax = 139;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural painters (strictly valid paint() presets)
  const roughStone = paint('ashlar', 0x7b786f, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 });
  const fieldStone = paint('ashlar', 0x8d887d, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const copingAshlar = paint('ashlar', 0xbcb5a6, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.07 });
  const pierAshlar = paint('ashlar', 0xb2ab9b, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.075 });
  const oakTimber = paint('timber', 0x624127, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.085 });
  const oakDark = paint('timber', 0x4b311e, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.08 });
  const oakDeck = paint('timber', 0x734e2f, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 });
  const oakEndgrain = paint('endgrain', 0xb78f5d, { variance: 0.08 });
  const goldenThatch = paint('thatch', 0xc9a04a, { plane: 'xy', variance: 0.095 });
  const goldenStraw = paint('thatch', 0xd6b15c, { variance: 0.09 });
  const ridgeThatch = paint('thatch', 0x9e7732, { variance: 0.08 });
  const meadowGrass = (x, y, z) => {
    const wave = Math.sin(x * 0.13 + z * 0.11) * 0.5 + 0.5;
    return lerpColorHex(0x417a34, 0x71a847, wave * 0.52 + hash3(x >> 1, y >> 1, z >> 1, 809) * 0.48);
  };
  const ivyLeaf = (x, y, z) => lerpColorHex(0x2d5e2b, 0x568d3e, hash3(x >> 1, y >> 1, z >> 1, 811));
  const petalGold = (x, y, z) => lerpColorHex(0xf0c23c, 0xfbe070, hash3(x, y, z, 821));
  const petalDaisy = (x, y, z) => lerpColorHex(0xeae5d8, 0xf8f5eb, hash3(x, y, z, 823));
  const petalClover = (x, y, z) => lerpColorHex(0xc4586a, 0xe38896, hash3(x, y, z, 827));
  const courtyardSoil = (x, y, z) => lerpColorHex(0x5d4730, 0x7b5f40, hash2(x >> 1, z >> 1, 829));
  const ironCol = paint('metal', 0x2f343c, { variance: 0.075 });
  const brassCol = paint('metal', 0xd4a43c, { variance: 0.07 });
  const rawWool = paint('silk', 0xdfd8c6, { variance: 0.065 });
  const twineCol = paint('silk', 0x8f6b43, { variance: 0.07 });
  const burlapCol = paint('silk', 0xa48558, { variance: 0.075 });
  const glazeCrock = paint('glaze', 0x8a5b32, { variance: 0.075 });
  const glazeCream = paint('glaze', 0xddd4be, { variance: 0.06 });
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.55 + y * 0.4 + z * 0.5) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0a8 : p > 0.28 ? 0xffba38 : 0xe07420;
  };

  // ---------------------------------------------------------------------------
  // 1. Quantized Wildflower Meadow Apron & Hoof-Worn Sheepfold Courtyard (y=0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      g.set(x, 0, z, roughStone(x, 0, z), 'stone');
      const isYard = x >= 18 && x <= 149 && z >= 20 && z <= 118;
      g.set(x, 1, z, isYard ? courtyardSoil(x, 1, z) : meadowGrass(x, 1, z), isYard ? 'soil' : 'foliage');

      if (!isYard) {
        g.set(x, 2, z, meadowGrass(x, 2, z), 'foliage');
      } else {
        // Textured mix of packed soil, scattered golden straw litter near barn, and recessed flagstone wear
        const strawZone = z >= 24 && z <= 72 && hash2(x >> 1, z >> 1, 839) > 0.56;
        const gravelPatch = hash2(x >> 2, z >> 2, 853) > 0.78;
        if (strawZone) {
          g.set(x, 2, z, goldenStraw(x, 2, z), 'thatch');
        } else if (gravelPatch) {
          g.set(x, 2, z, fieldStone(x, 2, z), 'stone');
        } else {
          g.set(x, 2, z, courtyardSoil(x, 2, z), 'soil');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, roughStone, 'stone');

  // Dressed limestone stepping-stone walkway leading straight from south meadow apron into barn shelter
  for (let z = 62; z <= 138; z += 1) {
    for (let x = 66; x <= 101; x += 1) {
      const joint = (z % 10 === 0) || (x % 12 === 0 && (Math.floor(z / 10) & 1) === 0);
      if (z > 120 && joint && hash2(x, z, 857) > 0.35) {
        g.set(x, 2, z, meadowGrass(x, 2, z), 'foliage');
      } else {
        g.set(x, 2, z, joint ? courtyardSoil(x, 2, z) : copingAshlar(x, 2, z), joint ? 'soil' : 'ashlar');
      }
    }
  }
  // Low stone edging curbs along meadow path outside gate (strictly outside x:[64..103]!)
  for (let z = 122; z <= 136; z += 4) {
    g.box(60, 2, z, 63, 3, z + 2, fieldStone, 'stone');
    g.box(104, 2, z, 107, 3, z + 2, fieldStone, 'stone');
  }

  // Lush wildflower meadow tufts framing exterior corners and stonewall skirts
  for (const [fx, fz, rad, h, pFn, seed] of [
    [13, 128, 5, 7, petalGold, 863],
    [154, 128, 5, 7, petalDaisy, 877],
    [32, 130, 4, 6, petalClover, 881],
    [135, 130, 4, 6, petalGold, 883],
    [11, 88, 4, 6, petalDaisy, 887],
    [156, 86, 4, 6, petalClover, 907],
    [12, 14, 4, 6, petalGold, 911],
    [155, 14, 4, 6, petalDaisy, 919],
  ]) {
    drawWildflowerTuft(g, fx, 3, fz, rad, h, meadowGrass, pFn, seed);
  }

  // ---------------------------------------------------------------------------
  // 2. Low Battered Dry-Stone Courtyard Sheepfold Wall & Wide Open Timber Gate
  // ---------------------------------------------------------------------------
  // West wall (x: 16..24, z: 54..122), East wall (x: 143..151, z: 54..122)
  for (const [wx0, wx1] of [[16, 24], [143, 151]]) {
    drawRubbleWall(g, wx0, 2, 54, wx1, 6, 122, roughStone, null, { dampH: 4 });
    drawRubbleWall(g, wx0 + 1, 7, 54, wx1 - 1, 18, 122, roughStone, null, { dampH: 2 });
    // Irregular mossy coping capstones along wall crest
    for (let z = 54; z <= 122; z += 6) {
      const h = (z % 12 === 0) ? 21 : 20;
      g.box(wx0, 19, z, wx1, h, Math.min(122, z + 5), copingAshlar, 'ashlar');
    }
  }
  // South wing walls split strictly OUTSIDE the 2.00m gate (x: [64..103] stays 100% open!)
  for (const [sx0, sx1] of [[16, 55], [112, 151]]) {
    drawRubbleWall(g, sx0, 2, 114, sx1, 6, 122, roughStone, null, { dampH: 4 });
    drawRubbleWall(g, sx0, 7, 115, sx1, 18, 121, roughStone, null, { dampH: 2 });
    for (let x = sx0; x <= sx1; x += 6) {
      const h = ((x - sx0) % 12 === 0) ? 21 : 20;
      g.box(x, 19, 114, Math.min(sx1, x + 5), h, 122, copingAshlar, 'ashlar');
    }
  }
  // Corner stone buttress boulders anchoring wall junctions
  for (const [bx, bz] of [[16, 114], [145, 114], [16, 52], [145, 52]]) {
    g.box(bx, 2, bz, bx + 7, 22, bz + 8, pierAshlar, 'ashlar');
    g.box(bx - 1, 23, bz - 1, bx + 8, 25, bz + 9, copingAshlar, 'ashlar');
  }
  // Climbing ivy vines clinging organically down dry-stone walls
  for (const [ix, iz, dir] of [
    [25, 92, 1], [142, 86, -1], [36, 123, 0], [130, 123, 0], [32, 113, 0], [136, 113, 0],
  ]) {
    for (let y = 20; y >= 5; y -= 1) {
      const w = y > 13 ? 3 : 2;
      const sway = Math.round(Math.sin(y * 0.42 + ix) * 1.2);
      if (dir !== 0) {
        g.box(ix, y, iz + sway - w, ix + dir, y, iz + sway + w, ivyLeaf, 'foliage');
      } else {
        g.box(ix + sway - w, y, iz, ix + sway + w, y, iz, ivyLeaf, 'foliage');
        g.box(ix + sway - w, y, iz + (iz > 118 ? -1 : 1), ix + sway + w, y, iz + (iz > 118 ? -1 : 1), ivyLeaf, 'foliage');
      }
    }
  }

  // Dressed Ashlar Gate Piers (x: 54..63 and x: 104..113 -> inner opening x: [64..103] = 40 vox = 2.00m!)
  for (const [px0, px1, isLeft] of [[54, 63, true], [104, 113, false]]) {
    const outX0 = isLeft ? px0 - 1 : px0;
    const outX1 = isLeft ? px1 : px1 + 1;
    g.box(px0, 2, 112, px1, 37, 124, pierAshlar, 'ashlar');
    g.box(outX0, 2, 111, outX1, 6, 125, roughStone, 'stone');
    g.box(outX0, 36, 111, outX1, 39, 125, copingAshlar, 'ashlar');
    g.box(px0 + 1, 40, 113, px1 - 1, 42, 123, copingAshlar, 'ashlar');
    // Brass cap finial ball/pyramid
    g.box(px0 + 3, 43, 116, px1 - 3, 44, 120, brassCol, 'brass');
  }

  // Swung-open cross-braced oak double-gate leaves folded outward against south stone walls (clearing x:[64..103]!)
  for (const [gx0, gx1, hingeX] of [[36, 54, 53], [113, 131, 114]]) {
    // Timber horizontal rails & vertical pickets seated against z = 123..125
    g.box(gx0, 8, 123, gx1, 11, 125, oakTimber, 'timber');
    g.box(gx0, 24, 123, gx1, 27, 125, oakTimber, 'timber');
    for (let x = gx0; x <= gx1; x += 4) {
      const topY = x === gx0 || x === gx1 ? 33 : 30;
      g.box(x, 5, 123, Math.min(gx1, x + 2), topY, 125, oakTimber, 'timber');
      g.box(x, topY, 123, Math.min(gx1, x + 2), topY + 1, 125, oakEndgrain, 'endgrain');
    }
    // Diagonal brace across gate leaf
    drawBeam6(g, gx0 + 1, 10, 123, gx1 - 1, 25, 123, oakDark, 'timber', 1, 1, 1);
    // Forged wrought-iron strap hinges bolted into piers
    g.box(hingeX - 4, 9, 125, hingeX + 4, 10, 126, ironCol, 'iron');
    g.box(hingeX - 4, 25, 125, hingeX + 4, 26, 126, ironCol, 'iron');
    // Ground-anchored timber door stop holding swung gate flush (no floating voxels!)
    g.box(gx0 + 2, 2, 123, gx0 + 4, 8, 125, oakDark, 'timber');
    g.box(gx1 - 4, 2, 123, gx1 - 2, 8, 125, oakDark, 'timber');
  }

  // Right gate pier: forged wrought-iron shepherd's crook bracket + glowing gate lantern (`emissive_rune`)
  g.box(107, 42, 116, 110, 62, 119, ironCol, 'iron');
  drawBeam6(g, 108, 60, 117, 118, 60, 117, ironCol, 'iron', 1, 1, 1);
  drawBeam6(g, 110, 52, 117, 115, 60, 117, ironCol, 'iron', 1, 1, 1);
  drawHangingLantern(g, 117, 50, 118, 61, {
    frameFn: ironCol,
    frameMat: 'iron',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: lanternGlow,
    halfW: 2,
    halfH: 3,
    chainMat: 'iron',
  });

  // Left gate pier: iron hook bracket + gleaming brass farm bell!
  g.box(57, 42, 116, 60, 58, 119, ironCol, 'iron');
  drawBeam6(g, 50, 56, 117, 59, 56, 117, ironCol, 'iron', 1, 1, 1);
  g.box(50, 51, 117, 52, 56, 118, ironCol, 'iron');
  g.box(49, 46, 116, 53, 50, 120, brassCol, 'brass');
  g.box(48, 44, 115, 54, 46, 121, brassCol, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Pitched Thatch-Roof Timber Hay-Shelter & Barn (North: x:16..151, z:12..62)
  // ---------------------------------------------------------------------------
  // Coursed rubble dwarf-walls enclosing West, East & North barn bays (front +Z stays wide open!)
  drawRubbleWall(g, 16, 2, 12, 151, 14, 21, roughStone, copingAshlar, { dampH: 4 });
  drawRubbleWall(g, 16, 2, 12, 24, 14, 62, roughStone, copingAshlar, { dampH: 4 });
  drawRubbleWall(g, 143, 2, 12, 151, 14, 62, roughStone, copingAshlar, { dampH: 4 });
  // Timber floor sleeper sill & oak barn planking inside West/East storage alcoves
  g.box(24, 2, 22, 143, 2, 60, oakDeck, 'timber');

  // Six stout chamfered oak support posts (front bay opening x: 56..111 clears the 40-vox gate lane!)
  const barnPosts = [
    [20, 54], [58, 54], [109, 54], [147, 54],
    [20, 16], [58, 16], [109, 16], [147, 16],
  ];
  for (const [px, pz] of barnPosts) {
    drawRoundPost(g, px, pz, 14, 54, 2.7, oakTimber, oakEndgrain);
    g.box(px - 3, 2, pz - 3, px + 3, 14, pz + 3, pierAshlar, 'ashlar');
    g.box(px - 3, 47, pz - 3, px + 3, 49, pz + 3, ironCol, 'iron'); // iron post collar band
  }
  // Rear timber-framed wall with X-bracing & rustic horizontal plank infill (y: 15..52)
  g.box(17, 15, 14, 150, 52, 18, oakTimber, 'timber');
  // Alternating pale ashlar stone buttress piers framing the rear wall for strong Back 3/4 contrast!
  for (const bx of [20, 58, 109, 147]) {
    g.box(bx - 3, 2, 11, bx + 3, 46, 15, pierAshlar, 'ashlar');
    g.box(bx - 4, 46, 11, bx + 4, 49, 15, copingAshlar, 'ashlar');
  }
  // Recessed warm endgrain vertical board-and-batten panels + dark oak X-bracing on rear wall
  for (const [rx0, rx1] of [[25, 53], [63, 104], [114, 142]]) {
    g.box(rx0, 15, 14, rx1, 49, 16, oakEndgrain, 'endgrain');
    // Diagonal X-bracing across rear timber panels
    drawBeam6(g, rx0, 16, 13, rx1, 48, 13, oakDark, 'timber', 1, 1, 1);
    drawBeam6(g, rx1, 16, 13, rx0, 48, 13, oakDark, 'timber', 1, 1, 1);
  }
  // Side half-walls closing West & East upper gables above dwarf-walls
  for (const sx of [18, 145]) {
    g.box(sx, 15, 18, sx + 4, 49, 54, oakTimber, 'timber');
    drawBeam6(g, sx - (sx < 80 ? 1 : -4), 16, 20, sx - (sx < 80 ? 1 : -4), 48, 52, oakDark, 'timber', 1, 1, 1);
  }
  // Eave wall plates & cross tie beams
  g.box(14, 50, 12, 153, 55, 19, oakTimber, 'timber');
  g.box(14, 50, 51, 153, 55, 58, oakTimber, 'timber');
  for (const rx of [20, 58, 109, 147]) {
    g.box(rx - 2, 50, 16, rx + 2, 55, 56, oakTimber, 'timber');
    // Front & side diagonal knee braces (strictly outside gate lane x:[64..103]!)
    drawBeam6(g, rx - 2, 41, 54, Math.max(16, rx - 10), 51, 54, oakTimber, 'timber', 1, 1, 1);
    if (rx !== 58 && rx !== 109) {
      drawBeam6(g, rx + 2, 41, 54, Math.min(151, rx + 10), 51, 54, oakTimber, 'timber', 1, 1, 1);
    }
  }
  // Rear upper loft gable fill & shuttered hayloft window (-Z and West/East gable triangles)
  for (let z = 14; z <= 56; z += 1) {
    const dz = Math.abs(z - 34);
    const roofY = Math.round(101 - dz * 1.6);
    if (roofY > 54) {
      for (const gx of [18, 146]) {
        g.box(gx, 54, z, gx + 3, roofY, z, oakTimber, 'timber');
      }
    }
  }
  // Projecting rear firewood lean-to shelf against North exterior (-Z, z: 6..13) for rich back silhouette
  for (const fx of [32, 62, 102, 132]) {
    g.box(fx, 2, 6, fx + 2, 22, 9, oakDark, 'timber');
    g.box(fx, 22, 6, fx + 2, 25, 14, oakTimber, 'timber');
  }
  g.box(30, 23, 5, 136, 26, 14, goldenThatch, 'thatch');
  // Stacked split firewood logs under rear lean-to
  for (let y = 3; y <= 18; y += 3) {
    for (let x = 36; x <= 128; x += 4) {
      if (x > 64 && x < 98 && y > 12) continue; // natural asymmetric stack profile
      g.box(x, y, 7, x + 2, y + 2, 12, oakTimber, 'timber');
      g.box(x, y, 7, x + 2, y + 2, 7, oakEndgrain, 'endgrain');
    }
  }
  // Side shuttered hayloft window peering out on West & East gable ends
  for (const [gx, dir] of [[17, -1], [150, 1]]) {
    g.box(gx, 62, 28, gx + dir * 2, 78, 40, oakDark, 'timber');
    g.box(gx + dir, 64, 30, gx + dir, 75, 38, goldenStraw, 'thatch'); // peeking golden hay!
    g.box(gx + dir * 2, 64, 24, gx + dir * 2, 75, 28, oakTimber, 'timber'); // left open shutter
    g.box(gx + dir * 2, 64, 40, gx + dir * 2, 75, 44, oakTimber, 'timber'); // right open shutter
  }

  // Thick Layered Golden Thatch Pitched Roof (sweeping z: [4..64], x: [8..159], ridge at z=34, y=103)
  for (let z = 4; z <= 64; z += 1) {
    const dz = Math.abs(z - 34);
    const t = dz / 30;
    const yTop = Math.round(103 - Math.pow(t, 1.06) * 51);
    const thick = dz > 25 ? 4 : 6; // chunky curled thatched eaves staying >= y=49 over z=64!
    for (let x = 8; x <= 159; x += 1) {
      // Subtle organic layered thatch shingle bundles
      const wave = Math.round(Math.sin(x * 0.22 + dz * 0.35) * 0.5);
      const bundle = Math.floor(dz / 5) % 2;
      for (let dy = 0; dy < thick; dy += 1) {
        const py = yTop + wave - dy;
        if (!g.inBounds(x, py, z)) continue;
        const isUnder = dy >= thick - 2;
        const col = isUnder
          ? shadeColorHex(oakDark(x, py, z), 0.9)
          : shadeColorHex(goldenThatch(x, py, z), bundle === 0 ? 1.04 : 0.91);
        g.set(x, py, z, col, isUnder ? 'timber' : 'thatch');
      }
      // Subtle mossy patches along northern slope for pastoral charm
      if (z < 28 && hash3(x >> 2, yTop >> 1, z >> 2, 929) > 0.84) {
        g.set(x, yTop + wave, z, ivyLeaf(x, yTop, z), 'foliage');
      }
    }
  }
  // Exposed carved oak rafter tails protruding beneath front & rear thatch eaves (clear of z=66!)
  for (let x = 16; x <= 152; x += 12) {
    g.box(x, 49, 60, x + 2, 52, 65, oakEndgrain, 'endgrain');
    g.box(x, 49, 5, x + 2, 52, 10, oakEndgrain, 'endgrain');
  }
  // Decorative bound straw ridge capping & wooden cross-spars (thatch combs)
  g.box(8, 102, 31, 159, 106, 37, ridgeThatch, 'thatch');
  for (let x = 18; x <= 148; x += 14) {
    g.box(x, 106, 30, x + 1, 108, 38, oakTimber, 'timber');
  }
  // Gable bargeboard cross-finials at West & East ridges
  for (const fx of [10, 156]) {
    drawBeam6(g, fx, 98, 29, fx, 111, 38, oakTimber, 'timber', 1, 1, 1);
    drawBeam6(g, fx, 98, 38, fx, 111, 29, oakTimber, 'timber', 1, 1, 1);
  }
  // Centered Brass Weathervane Finial reaching exact y = 115 (5.80m exact odd!)
  g.box(cx - 2, 105, 32, cx + 1, 108, 35, brassCol, 'brass');
  g.box(cx - 1, 108, 33, cx, 115, 34, brassCol, 'brass');
  g.box(cx - 7, 112, 33, cx + 6, 113, 34, brassCol, 'brass');
  g.box(cx - 1, 112, 29, cx, 113, 38, brassCol, 'brass');
  g.box(cx + 4, 110, 33, cx + 7, 113, 34, brassCol, 'brass'); // arrow fletching

  // Centered Front Gabled Hayloft Dormer breaking up the wide south thatch roof silhouette!
  // Dormer cheeks grounded strictly into roof deck (x: 68..99, z: 42..64, y: 58..88)
  g.box(71, 56, 44, 96, 78, 60, oakTimber, 'timber');
  g.box(74, 58, 59, 93, 75, 61, goldenStraw, 'thatch'); // peeking hay bales inside loft!
  g.box(70, 58, 60, 73, 76, 61, oakDark, 'timber'); // left shuttered frame
  g.box(94, 58, 60, 97, 76, 61, oakDark, 'timber'); // right shuttered frame
  g.box(68, 55, 58, 99, 58, 62, oakEndgrain, 'endgrain'); // sill ledge
  // Hoist beam jutting from dormer peak
  g.box(cx - 2, 76, 56, cx + 1, 79, 65, oakEndgrain, 'endgrain');
  g.box(cx - 1, 71, 63, cx, 76, 64, ironCol, 'iron');
  // Pitched dormer thatch cap tied solidly into main roof
  for (let x = 65; x <= 102; x += 1) {
    const dx = Math.abs(x - cx + 0.5);
    const py = Math.round(93 - dx * 0.78);
    g.box(x, py - 3, 41, x, py - 1, 63, oakDark, 'timber');
    g.box(x, py, 41, x, py + 2, 64, goldenThatch, 'thatch');
  }
  g.box(cx - 2, 92, 41, cx + 1, 95, 64, ridgeThatch, 'thatch');

  // Stacked Golden Hay Bales filling sheltered East & West barn bays (clearing center lane x:[64..103]!)
  // West bay hay stack
  drawHayBale(g, 26, 3, 24, 52, 14, 38, goldenStraw, twineCol);
  drawHayBale(g, 28, 3, 40, 50, 14, 52, goldenStraw, twineCol);
  drawHayBale(g, 28, 15, 26, 51, 26, 40, goldenStraw, twineCol);
  drawHayBale(g, 32, 27, 26, 49, 37, 37, goldenStraw, twineCol);
  // East bay hay stack
  drawHayBale(g, 115, 3, 24, 141, 14, 38, goldenStraw, twineCol);
  drawHayBale(g, 118, 3, 40, 140, 14, 52, goldenStraw, twineCol);
  drawHayBale(g, 116, 15, 26, 139, 26, 40, goldenStraw, twineCol);
  // Low cozy single bale resting inside central back bay (north of z=66 probe!)
  drawHayBale(g, 66, 3, 24, 99, 13, 37, goldenStraw, twineCol);
  drawHayBale(g, 70, 14, 24, 95, 23, 35, goldenStraw, twineCol);

  // Hanging interior barn lantern illuminating the central hayloft bay (chain ends cleanly INSIDE roof at y=78!)
  drawHangingLantern(g, cx, 46, 44, 78, {
    frameFn: ironCol,
    frameMat: 'iron',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: lanternGlow,
    halfW: 2,
    halfH: 3,
    chainMat: 'iron',
  });
  // Solid interior collar beam anchoring the lantern chain cleanly to both inner barn posts
  g.box(58, 76, 42, 109, 79, 46, oakTimber, 'timber');

  // ---------------------------------------------------------------------------
  // 4. Courtyard Props: Dry Oak Feeding Trough, Shearing Bench & Wool Sacks
  // ---------------------------------------------------------------------------
  // East Courtyard: Dry Oak Feeding Trough (strictly empty interior, initialMass: 0!)
  drawDryTimberTrough(g, 110, 3, 80, 139, 92, {
    legHeight: 4,
    basinHeight: 9,
    wallThick: 2,
    woodFn: oakTimber,
    endFn: oakEndgrain,
    strapFn: ironCol,
    strapMat: 'iron',
  });
  // Stray dry hay wisp resting next to trough (outside trough cavity!)
  g.box(108, 3, 94, 121, 4, 98, goldenStraw, 'thatch');

  // West Courtyard: Wool-Shearing Bench, Fleece Rolls, Stoneware Jug & Barrel
  drawShearingBench(g, 28, 3, 76, oakTimber, oakEndgrain, rawWool, twineCol, ironCol, glazeCrock, glazeCream);
  // Plump burlap wool sack resting beside shearing bench
  for (let dy = 0; dy < 12; dy += 1) {
    const t = dy / 11;
    const r = dy < 9 ? 4.4 * (0.9 + Math.sin(t * Math.PI) * 0.25) : 3.0;
    const rc = Math.ceil(r);
    for (let dz = -rc; dz <= rc; dz += 1) {
      for (let dx = -rc; dx <= rc; dx += 1) {
        if (Math.hypot(dx, dz) > r + 0.15) continue;
        const isWoolTop = dy >= 10;
        g.set(34 + dx, 3 + dy, 99 + dz, isWoolTop ? rawWool(34 + dx, 3 + dy, 99 + dz) : burlapCol(34 + dx, 3 + dy, 99 + dz), 'fabric');
      }
    }
  }
  // Small coopered dry wash-bucket barrel beside west wall
  drawBarrel(g, 47, 3, 102, {
    radius: 3.3,
    height: 10,
    woodFn: oakTimber,
    hoopFn: ironCol,
    hoopMat: 'iron',
    topFn: oakEndgrain,
    openTop: true,
  });

  // Extra courtyard cozy hay bale tucked against east pier
  drawHayBale(g, 118, 3, 99, 138, 12, 110, goldenStraw, twineCol);

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishFarmsteadHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });
}
