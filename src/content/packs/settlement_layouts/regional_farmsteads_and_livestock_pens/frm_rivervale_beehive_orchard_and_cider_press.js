/**
 * @file src/content/packs/settlement_layouts/regional_farmsteads_and_livestock_pens/frm_rivervale_beehive_orchard_and_cider_press.js
 * Rivervale Beehive Orchard & Cider Press (`mistfen_willow_mire`, `rivervale_confederacy`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 6.00m H x 6.80m D -> 160 x 120 x 136 vox):
 * - Mossy river-cobble orchard terrace with slate flagstones, clover turf & dwarf apple saplings
 * - Rustic cedar split-rail fencing with swung-open inner gates & lush trailing orchard vines
 * - Wide open vine-draped timber arbor gate (2.00m clear) with hanging amber orchard lantern (`emissive_rune`)
 * - Hero heavy oak screw-beam apple cider press under pitched cedar canopy with 4-spoke turnstile capstan
 * - Dry coopered oak catch-vat (`initialMass: 0`, ZERO static liquid!) with iron hoops & closed brass spigot
 * - Sheltered mossy thatch apiary bench holding 3 woven coiled straw skep beehives, honey crocks & brass smoker
 * - Bushel apple baskets brimming with crimson & golden apples, horizontal cider barrel & linen filter cloth
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawAppleBasket,
  drawBeam6,
  drawGlazedJar,
  drawHangingLantern,
  drawHorizontalBarrel,
  drawLine6,
  drawRoundPost,
  drawRubbleWall,
  drawStrawSkepBeehive,
  drawWildflowerTuft,
  finishFarmsteadHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './farmstead_helpers.js';

export const entryId = 'frm_rivervale_beehive_orchard_and_cider_press';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'mistfen_willow_mire';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'rivervale_confederacy';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed vine-draped timber arbor gate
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

// Clear 40 vox (2.00m) vine-draped arbor gateway leading onto slate cider-press courtyard
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -20, // cx = 84 -> x in [64..103]
  xMaxOff: 19,
  minClearHeightVox: 52, // y = 3..54 (2.60m clear headroom under arbor pergola!)
  zMinOff: 6, // z = 78..143
  zMaxOff: 71,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_orchard_gate_walkway',
    kind: 'walkway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -1.1, y: 0.0, z: 1.8 }, max: { x: 1.1, y: 0.15, z: 3.4 } }),
    topY: 0.15,
  }),
  Object.freeze({
    id: 'span_orchard_central_terrace',
    kind: 'courtyard',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.2, y: 0.0, z: -2.6 }, max: { x: 3.2, y: 0.15, z: 2.0 } }),
    topY: 0.15,
  }),
  Object.freeze({
    id: 'span_orchard_press_plinth',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -2.8, y: 0.15, z: -2.2 }, max: { x: -0.3, y: 0.3, z: -0.3 } }),
    topY: 0.3,
  }),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'frm_rivervale_cider_catch_vat',
    kind: 'vat',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    forbidStaticWater: true,
    capacityL: 185,
    floorY: 0.4,
    rimY: 0.85,
    spillRimY: 0.85,
    maxFillY: 0.8,
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.05, y: 0.3, z: -0.75 }),
      max: Object.freeze({ x: -1.05, y: 0.85, z: 0.25 }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'frm_rivervale_cider_catch_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -1.55, y: 0.85, z: -0.25 }),
      }),
    ]),
  }),
]);

function drawDwarfAppleSapling(g, cx, y0, cz, trunkH, barkFn, leafFn, appleFn, seed = 1103) {
  // Grounded slightly curving trunk
  for (let y = y0; y <= y0 + trunkH; y += 1) {
    const sway = Math.round(Math.sin((y - y0) * 0.18) * 1.1);
    g.box(cx + sway - 1, y, cz - 1, cx + sway + 1, y, cz + 1, barkFn, 'timber');
  }
  const crownY = y0 + trunkH;
  const crownX = cx + Math.round(Math.sin(trunkH * 0.18) * 1.1);
  // Forked short branches anchoring into canopy
  drawBeam6(g, crownX, crownY - 4, cz, crownX - 6, crownY + 2, cz + 2, barkFn, 'timber', 1, 1, 1);
  drawBeam6(g, crownX, crownY - 4, cz, crownX + 6, crownY + 2, cz - 2, barkFn, 'timber', 1, 1, 1);
  // Layered organic orchard leaf clusters speckled with crisp ripe apples
  const clusters = [
    [crownX, crownY + 5, cz, 7, 5],
    [crownX - 6, crownY + 2, cz + 2, 5, 4],
    [crownX + 6, crownY + 2, cz - 2, 5, 4],
    [crownX, crownY + 2, cz + 5, 5, 4],
    [crownX, crownY + 2, cz - 5, 5, 4],
  ];
  for (const [bx, by, bz, rx, ry] of clusters) {
    for (let dy = -ry; dy <= ry; dy += 1) {
      for (let dz = -rx; dz <= rx; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          const d = Math.hypot(dx / rx, dy / ry, dz / rx);
          if (d > 0.98) continue;
          const px = bx + dx;
          const py = by + dy;
          const pz = bz + dz;
          if (!g.inBounds(px, py, pz)) continue;
          const isApple = d > 0.66 && d < 0.96 && dy <= 1 && hash3(px >> 1, py >> 1, pz >> 1, seed + 19) > 0.88;
          g.set(px, py, pz, isApple ? appleFn(px, py, pz) : leafFn(px, py, pz), 'foliage');
        }
      }
    }
  }
}

function drawDryCooperedVat(g, cx, y0, cz, radius, height, woodFn, endFn, hoopFn, brassFn) {
  const rMax = Math.ceil(radius + 0.8);
  for (let dy = 0; dy < height; dy += 1) {
    const y = y0 + dy;
    const isHoop = dy === 1 || dy === 2 || dy === height - 3 || dy === height - 2;
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > radius + 0.15) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        const isRim = d >= radius - 1.5;
        if (dy <= 1) {
          g.set(px, y, pz, endFn(px, y, pz), 'endgrain');
        } else if (isRim) {
          g.set(px, y, pz, isHoop ? hoopFn(px, y, pz) : woodFn(px, y, pz), isHoop ? 'iron' : 'timber');
        }
        // Strictly EMPTY dry interior above dy = 1 (zero static water/cider voxels!)
      }
    }
  }
  // Closed brass spigot tap mounted on front (+Z) base rim
  g.box(cx - 1, y0 + 2, cz + rMax - 1, cx + 1, y0 + 4, cz + rMax + 2, brassFn, 'brass');
  g.box(cx - 1, y0 + 5, cz + rMax + 1, cx + 1, y0 + 6, cz + rMax + 2, brassFn, 'brass');
}

function buildGrid() {
  const dimX = 168;
  const dimY = 124;
  const dimZ = 144;
  const cx = 84;
  const cz = 72;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..163] = 160 vox = 8.00m, y: [0..119] = 120 vox = 6.00m, z: [4..139] = 136 vox = 6.80m
  const xMin = 4;
  const xMax = 163;
  const zMin = 4;
  const zMax = 139;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Procedural painters (strictly valid paint() presets)
  const riverCobble = paint('ashlar', 0x6f756d, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 });
  const slateDeck = paint('ashlar', 0x8e938a, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.075 });
  const oakTimber = paint('timber', 0x634025, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.085 });
  const cedarDark = paint('timber', 0x4b2f1c, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.08 });
  const oakEndgrain = paint('endgrain', 0xb68d59, { variance: 0.085 });
  const strawSkep = paint('thatch', 0xd6ad4b, { variance: 0.085 });
  const mossyThatch = paint('thatch', 0x9b8940, { variance: 0.09 });
  const orchardTurf = (x, y, z) => {
    const wave = Math.sin(x * 0.14 + z * 0.13) * 0.5 + 0.5;
    return lerpColorHex(0x366d31, 0x629642, wave * 0.5 + hash3(x >> 1, y >> 1, z >> 1, 1109) * 0.5);
  };
  const vineLeaf = (x, y, z) => lerpColorHex(0x2a5b29, 0x528d3b, hash3(x >> 1, y >> 1, z >> 1, 1117));
  const appleRed = (x, y, z) => lerpColorHex(0xa82524, 0xd84c35, hash3(x, y, z, 1123));
  const appleGold = (x, y, z) => lerpColorHex(0xc89a2c, 0xead052, hash3(x, y, z, 1129));
  const appleMix = (x, y, z) => (hash3(x >> 1, y >> 1, z >> 1, 1151) > 0.4 ? appleRed(x, y, z) : appleGold(x, y, z));
  const orchardBlossom = (x, y, z) => lerpColorHex(0xe8cfd2, 0xf5ecef, hash3(x, y, z, 1153));
  const richLoam = (x, y, z) => lerpColorHex(0x463423, 0x614930, hash2(x >> 1, z >> 1, 1163));
  const ironCol = paint('metal', 0x2f343a, { variance: 0.075 });
  const brassCol = paint('metal', 0xd8a63c, { variance: 0.07 });
  const linenCloth = paint('silk', 0xded6c3, { variance: 0.065 });
  const honeyGlaze = paint('glaze', 0xc28028, { variance: 0.08 });
  const creamGlaze = paint('glaze', 0xdccfa9, { variance: 0.065 });
  const lanternGlow = (x, y, z) => {
    const p = Math.sin(x * 0.55 + y * 0.42 + z * 0.52) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0a5 : p > 0.28 ? 0xffba38 : 0xe07420;
  };

  // ---------------------------------------------------------------------------
  // 1. Mossy River-Cobble Orchard Terrace & Slate Stepping Path (y = 0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      g.set(x, 0, z, riverCobble(x, 0, z), 'stone');
      const isBorderStone = edgeX < 3 || edgeZ < 3;
      const isLoamPatch = !isBorderStone && hash2(x >> 2, z >> 2, 1171) > 0.8 && (x < 60 || x > 108);
      g.set(x, 1, z, isLoamPatch ? richLoam(x, 1, z) : orchardTurf(x, 1, z), isLoamPatch ? 'soil' : 'foliage');
      g.set(
        x,
        2,
        z,
        isBorderStone ? riverCobble(x, 2, z) : isLoamPatch ? richLoam(x, 2, z) : orchardTurf(x, 2, z),
        isBorderStone ? 'stone' : isLoamPatch ? 'soil' : 'foliage'
      );
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, riverCobble, 'stone');

  // Smooth slate stepping flagstones straight through arbor gate into press & apiary
  for (let z = 62; z <= 138; z += 1) {
    for (let x = 66; x <= 101; x += 1) {
      const seam = z % 9 === 0 || (x % 11 === 0 && (Math.floor(z / 9) & 1) === 0);
      g.set(x, 2, z, seam ? orchardTurf(x, 2, z) : slateDeck(x, 2, z), seam ? 'foliage' : 'ashlar');
    }
  }
  // Curved stepping stone spurs toward cider press (west) & beehive bench (east)
  for (const [sx, sz] of [
    [58, 76], [48, 78], [108, 68], [118, 68], [126, 72], [110, 56],
  ]) {
    g.box(sx - 4, 2, sz - 4, sx + 4, 2, sz + 4, slateDeck, 'ashlar');
  }
  // Wild clover & orchard blossom tufts tucking along fence base & corners
  for (const [fx, fz, rad, h, pFn, seed] of [
    [13, 128, 5, 6, orchardBlossom, 1181],
    [154, 128, 5, 6, orchardBlossom, 1187],
    [16, 86, 4, 5, appleGold, 1193],
    [152, 86, 4, 5, orchardBlossom, 1201],
    [14, 16, 4, 5, orchardBlossom, 1213],
    [153, 16, 4, 5, appleGold, 1217],
  ]) {
    drawWildflowerTuft(g, fx, 3, fz, rad, h, orchardTurf, pFn, seed);
  }

  // ---------------------------------------------------------------------------
  // 2. Low Mossy Terrace Retaining Wall, Split-Rail Fence & Vine-Draped Gate
  // ---------------------------------------------------------------------------
  // North mossy stone retaining terrace curb (z: 10..17)
  drawRubbleWall(g, 14, 2, 10, 153, 10, 17, riverCobble, slateDeck, { dampH: 3 });

  // Rustic cedar split-rail fence posts + double 2-vox thick horizontal rails (East, West, North, South wings)
  const fencePosts = [
    [18, 118], [36, 118], [131, 118], [149, 118],
    [18, 94], [18, 68], [18, 42], [18, 16],
    [149, 94], [149, 68], [149, 42], [149, 16],
    [46, 14], [72, 14], [96, 14], [122, 14],
  ];
  for (const [fx, fz] of fencePosts) {
    drawRoundPost(g, fx, fz, 2, 24, 1.9, oakTimber, oakEndgrain, { capEndgrain: true });
  }
  const railRuns = [
    [18, 117, 56, 119], [111, 117, 149, 119], // south wings (outside gate x:[64..103]!)
    [17, 16, 19, 118], [148, 16, 150, 118], // west & east
    [18, 13, 149, 15], // north atop retaining curb
  ];
  for (const [rx0, rz0, rx1, rz1] of railRuns) {
    g.box(rx0, 10, rz0, rx1, 12, rz1, cedarDark, 'timber');
    g.box(rx0, 18, rz0, rx1, 20, rz1, oakTimber, 'timber');
  }

  // Open Vine-Draped Timber Arbor Gate (inner clear x:[64..103] = 40 vox = 2.00m!)
  for (const px of [59, 108]) {
    g.box(px - 4, 2, 114, px + 4, 10, 122, riverCobble, 'stone');
    g.box(px - 3, 11, 115, px + 3, 66, 121, cedarDark, 'timber');
    g.box(px - 4, 65, 114, px + 4, 68, 122, oakEndgrain, 'endgrain');
  }
  // Curved pergola arbor beams overhead (strictly y >= 60 -> 2.85m clear headroom!)
  g.box(50, 62, 115, 117, 66, 121, oakTimber, 'timber');
  for (let x = 52; x <= 115; x += 7) {
    g.box(x, 67, 109, x + 2, 70, 127, oakTimber, 'timber');
  }
  // Diagonal arbor knee braces strictly at y >= 55 and outside x:[64..103]!
  drawBeam6(g, 58, 55, 118, 65, 62, 118, cedarDark, 'timber', 1, 1, 1);
  drawBeam6(g, 109, 55, 118, 102, 62, 118, cedarDark, 'timber', 1, 1, 1);

  // Lush overhanging rounded vine drapes & apple blossoms framing the arbor trellis (zero spiky teeth, zero gate block!)
  for (let x = 52; x <= 115; x += 1) {
    const cluster = Math.sin(x * 0.34) * 0.5 + 0.5;
    if (cluster > 0.25) {
      g.box(x, 68, 112, x, 71, 124, vineLeaf, 'foliage');
      // Soft rounded crown swell & subtle blossoms
      if (cluster > 0.52) {
        g.box(x, 71, 114, x, 72, 122, vineLeaf, 'foliage');
        if (hash2(x, 121, 1231) > 0.78) {
          g.set(x, 72, 122, orchardBlossom(x, 72, 122), 'foliage');
          g.set(x, 71, 124, orchardBlossom(x, 71, 124), 'foliage');
        }
      }
      // Delicate hanging front/back vine garlands strictly above y=61 (zero gate intrusion!)
      const hang = 1 + Math.round(cluster * 3);
      if (x <= 63 || x >= 104) {
        g.box(x, Math.max(60, 68 - hang), 124, x, 68, 125, vineLeaf, 'foliage');
        g.box(x, Math.max(60, 68 - hang), 112, x, 68, 113, vineLeaf, 'foliage');
      }
    }
  }
  // Outer post cascading vines (strictly x <= 57 and x >= 110!)
  for (const [vx, dir] of [[54, -1], [113, 1]]) {
    for (let y = 66; y >= 14; y -= 1) {
      const sway = Math.round(Math.sin(y * 0.35) * 1.4);
      g.box(vx + sway, y, 116, vx + sway + dir, y, 121, vineLeaf, 'foliage');
    }
  }
  // Swung-open rustic split-rail half-gates resting against inside wings
  for (const [gx0, gx1] of [[42, 55], [112, 125]]) {
    g.box(gx0, 8, 114, gx1, 10, 115, oakTimber, 'timber');
    g.box(gx0, 18, 114, gx1, 20, 115, oakTimber, 'timber');
    g.box(gx0 + 1, 4, 114, gx0 + 2, 22, 115, oakTimber, 'timber');
    g.box(gx1 - 2, 4, 114, gx1 - 1, 22, 115, oakTimber, 'timber');
    drawBeam6(g, gx0 + 1, 9, 114, gx1 - 1, 19, 114, cedarDark, 'timber', 1, 1, 1);
  }
  // Left arbor post wooden orchard sign plaque + Right arbor post hanging warm amber lantern (`emissive_rune`)
  g.box(48, 36, 122, 56, 46, 124, oakEndgrain, 'endgrain');
  g.box(47, 36, 123, 57, 37, 124, ironCol, 'iron');
  g.box(47, 45, 123, 57, 46, 124, ironCol, 'iron');
  g.box(51, 39, 124, 53, 42, 125, appleRed, 'foliage'); // painted apple emblem!

  g.box(112, 50, 117, 119, 52, 124, ironCol, 'iron');
  drawHangingLantern(g, 118, 41, 123, 51, {
    frameFn: ironCol,
    frameMat: 'iron',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: lanternGlow,
    halfW: 2,
    halfH: 3,
    chainMat: 'iron',
  });

  // Two lush taller dwarf apple saplings flanking the rear terrace corners (-Z, gorgeous skyline silhouette!)
  drawDwarfAppleSapling(g, 28, 3, 24, 38, oakTimber, vineLeaf, appleRed, 1237);
  drawDwarfAppleSapling(g, 138, 3, 24, 35, oakTimber, vineLeaf, appleGold, 1249);

  // ---------------------------------------------------------------------------
  // 3. Heavy Oak Screw-Beam Apple Cider Press & Dry Oak Catch-Vat (Center-West)
  // ---------------------------------------------------------------------------
  // Octagonal dressed slate work plinth (x: 26..78, z: 26..72, y = 2..5 -> top y = 5)
  g.box(26, 2, 26, 78, 5, 72, slateDeck, 'ashlar');
  g.box(25, 2, 26, 79, 3, 72, riverCobble, 'stone');

  // Four stout oak canopy posts extending squarely up into the pitched roof underside (y = 82!)
  const pressPosts = [
    [30, 30], [74, 30], [30, 68], [74, 68],
  ];
  for (const [px, pz] of pressPosts) {
    drawRoundPost(g, px, pz, 6, 84, 2.3, cedarDark, oakEndgrain);
    g.box(px - 3, 6, pz - 3, px + 3, 9, pz + 3, ironCol, 'iron');
  }
  // Eave plates & gable king-post truss frames tying all 4 posts cleanly into roof ridge
  g.box(28, 78, 28, 32, 83, 70, oakTimber, 'timber');
  g.box(72, 78, 28, 76, 83, 70, oakTimber, 'timber');
  g.box(28, 78, 28, 76, 82, 32, oakTimber, 'timber');
  g.box(28, 78, 66, 76, 82, 70, oakTimber, 'timber');
  // Front & rear gable king-posts rising up to roof peak y=106 + diagonal truss rafters
  for (const gz of [30, 68]) {
    g.box(50, 82, gz - 1, 54, 106, gz + 1, oakTimber, 'timber');
    drawBeam6(g, 30, 82, gz - 1, 52, 105, gz - 1, cedarDark, 'timber', 1, 1, 2);
    drawBeam6(g, 74, 82, gz - 1, 52, 105, gz - 1, cedarDark, 'timber', 1, 1, 2);
  }
  // Knee braces into press roof plates
  for (const [px, dx] of [[30, 1], [74, -1]]) {
    drawBeam6(g, px, 68, 68, px + dx * 8, 78, 68, cedarDark, 'timber', 1, 1, 1);
    drawBeam6(g, px, 68, 30, px + dx * 8, 78, 30, cedarDark, 'timber', 1, 1, 1);
  }
  // Pitched mossy thatch cider-press shelter roof (x: 22..82, z: 22..76, ridge x=52, y=108)
  for (let x = 22; x <= 82; x += 1) {
    const dx = Math.abs(x - 52);
    const pyTop = Math.round(108 - dx * 1.16);
    for (let z = 22; z <= 76; z += 1) {
      for (let dy = 0; dy < 4; dy += 1) {
        const py = pyTop - dy;
        if (!g.inBounds(x, py, z)) continue;
        const isMoss = dy === 0 && hash3(x >> 2, py >> 1, z >> 2, 1259) > 0.78;
        g.set(
          x,
          py,
          z,
          dy >= 2 ? cedarDark(x, py, z) : isMoss ? vineLeaf(x, py, z) : mossyThatch(x, py, z),
          dy >= 2 ? 'timber' : isMoss ? 'foliage' : 'thatch'
        );
      }
    }
  }
  // Bound ridge comb + brass apple weathervane finial reaching exact y = 119 (6.00m odd!)
  g.box(50, 108, 22, 54, 111, 76, strawSkep, 'thatch');
  g.box(51, 111, 48, 53, 119, 50, brassCol, 'brass');
  g.box(49, 113, 46, 55, 117, 52, brassCol, 'brass');

  // Massive Twin-Upright Screw-Beam Cider Press Frame (`x: 34..70, z: 36..52`)
  g.box(35, 6, 40, 40, 60, 48, oakTimber, 'timber');
  g.box(64, 6, 40, 69, 60, 48, oakTimber, 'timber');
  g.box(33, 52, 38, 71, 61, 50, cedarDark, 'timber'); // massive cross-beam head!
  g.box(34, 53, 37, 70, 55, 51, ironCol, 'iron'); // iron reinforcement strap
  g.box(34, 24, 38, 70, 29, 52, oakEndgrain, 'endgrain'); // pressing bed platform + pour lip projecting +Z!
  g.box(47, 25, 52, 57, 27, 60, oakEndgrain, 'endgrain'); // angled dry pour-lip spout over catch-vat!

  // Slatted oak pressing crib barrel sitting atop press bed (z=44, x=52)
  for (let y = 30; y <= 44; y += 1) {
    const isHoop = y === 32 || y === 33 || y === 41 || y === 42;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 7.4 || d < 5.6) continue;
        const slatGap = !isHoop && ((Math.round((Math.atan2(dz, dx) + Math.PI) * 6 / Math.PI) & 1) === 0);
        if (slatGap) continue;
        g.set(52 + dx, y, 44 + dz, isHoop ? ironCol(52 + dx, y, 44 + dz) : oakTimber(52 + dx, y, 44 + dz), isHoop ? 'iron' : 'timber');
      }
    }
  }
  // Pressed mash platen + Hero vertical threaded iron screw spindle + 4-spoke oak turnstile capstan!
  g.box(46, 40, 38, 58, 43, 50, oakEndgrain, 'endgrain');
  g.box(50, 44, 42, 54, 72, 46, ironCol, 'iron');
  // 4 projecting capstan turnstile handles (2x2 thick!)
  g.box(37, 46, 43, 67, 48, 45, oakEndgrain, 'endgrain');
  g.box(51, 46, 29, 53, 48, 59, oakEndgrain, 'endgrain');
  g.box(49, 44, 41, 55, 49, 47, brassCol, 'brass'); // central thrust nut

  // Dry Coopered Oak Catch-Vat seated strictly beneath pour-lip (`initialMass: 0`, ZERO static liquid!)
  drawDryCooperedVat(g, 52, 6, 63, 9.2, 11, oakTimber, oakEndgrain, ironCol, brassCol);

  // ---------------------------------------------------------------------------
  // 4. Sheltered Slatted Apiary Bench Holding 3 Woven Straw Skep Beehives (East)
  // ---------------------------------------------------------------------------
  // Four rustic cedar posts carrying sloped mossy thatch beehive shelter (x: 102..148, z: 32..68)
  for (const [px, pz, pyTop] of [
    [104, 34, 46], [146, 34, 46], [104, 62, 62], [146, 62, 62],
  ]) {
    drawRoundPost(g, px, pz, 3, pyTop, 2.0, cedarDark, oakEndgrain);
  }
  // Sturdy horizontal front & rear eave lintel beams + diagonal corner knee braces for rock-solid framing!
  g.box(102, 57, 60, 148, 61, 64, oakTimber, 'timber');
  g.box(102, 42, 32, 148, 45, 36, oakTimber, 'timber');
  drawBeam6(g, 104, 49, 62, 112, 57, 62, cedarDark, 'timber', 1, 1, 1);
  drawBeam6(g, 146, 49, 62, 138, 57, 62, cedarDark, 'timber', 1, 1, 1);
  // Sloped golden-mossy thatch shelter roof facing south courtyard
  for (let z = 28; z <= 68; z += 1) {
    const t = (z - 28) / 40;
    const pyTop = Math.round(45 + t * 22);
    for (let x = 99; x <= 151; x += 1) {
      for (let dy = 0; dy < 4; dy += 1) {
        const py = pyTop - dy;
        const isMoss = dy === 0 && hash3(x >> 2, py >> 1, z >> 2, 1277) > 0.72;
        g.set(
          x,
          py,
          z,
          dy >= 2 ? cedarDark(x, py, z) : isMoss ? vineLeaf(x, py, z) : mossyThatch(x, py, z),
          dy >= 2 ? 'timber' : isMoss ? 'foliage' : 'thatch'
        );
      }
    }
  }
  // Slatted oak bench spanning beneath shelter (`y = 14..16`)
  for (const bx of [106, 124, 142]) {
    g.box(bx, 3, 40, bx + 2, 13, 43, oakTimber, 'timber');
    g.box(bx, 3, 52, bx + 2, 13, 55, oakTimber, 'timber');
  }
  for (const sz of [39, 44, 49, 54]) {
    g.box(103, 14, sz, 147, 16, sz + 3, oakEndgrain, 'endgrain');
  }
  // 3 Iconic Woven Coiled Straw Skep Beehives seated proudly along slatted bench!
  drawStrawSkepBeehive(g, 112, 17, 47, 5.2, 15, strawSkep, cedarDark, brassCol);
  drawStrawSkepBeehive(g, 126, 17, 47, 5.6, 17, strawSkep, cedarDark, brassCol);
  drawStrawSkepBeehive(g, 140, 17, 47, 5.0, 14, strawSkep, cedarDark, brassCol);

  // Under-bench brass bee-smoker canister & glazed honey-amber stoneware crocks
  g.box(113, 3, 46, 117, 10, 50, brassCol, 'brass');
  g.box(114, 11, 47, 116, 12, 49, ironCol, 'iron');
  drawGlazedJar(g, 126, 3, 47, 8, 2.8, honeyGlaze, creamGlaze);
  drawGlazedJar(g, 134, 3, 48, 7, 2.4, creamGlaze, honeyGlaze);

  // Hanging warm honey-amber apiary lantern beneath shelter eave
  drawHangingLantern(g, 126, 51, 61, 61, {
    frameFn: ironCol,
    frameMat: 'iron',
    capFn: brassCol,
    capMat: 'brass',
    glowFn: lanternGlow,
    halfW: 2,
    halfH: 2,
    chainMat: 'iron',
  });

  // ---------------------------------------------------------------------------
  // 5. Harvest Bushel Apple Baskets, Horizontal Cider Barrel & Linen Press Cloth
  // ---------------------------------------------------------------------------
  // West front orchard harvest cluster (strictly outside x:[64..103]!)
  drawAppleBasket(g, 30, 3, 86, 5.2, 10, oakTimber, oakEndgrain, appleRed, vineLeaf);
  drawAppleBasket(g, 43, 3, 94, 4.8, 9, oakTimber, oakEndgrain, appleGold, vineLeaf);
  drawAppleBasket(g, 30, 3, 101, 4.6, 9, oakTimber, oakEndgrain, appleMix, vineLeaf);
  // East front orchard harvest baskets
  drawAppleBasket(g, 126, 3, 88, 5.2, 10, oakTimber, oakEndgrain, appleMix, vineLeaf);
  drawAppleBasket(g, 138, 3, 96, 4.6, 9, oakTimber, oakEndgrain, appleRed, vineLeaf);

  // Horizontal coopered cider barrel (dry closed) resting beside west fence
  drawHorizontalBarrel(g, 34, 3, 76, 14, 4.6, oakTimber, oakEndgrain, ironCol);

  // Wooden drying rail draped with softly pleated linen cider-press filter cloth (east side near bench)
  for (const rz of [78, 94]) {
    g.box(108, 3, rz, 110, 22, rz + 2, oakTimber, 'timber');
  }
  g.box(108, 21, 78, 110, 23, 96, oakEndgrain, 'endgrain');
  for (let z = 81; z <= 92; z += 1) {
    const fold = ((z - 81) % 3 === 0) ? 1 : 0;
    const bot = 10 + ((z % 2) === 0 ? 1 : 0);
    g.box(107 - fold, bot, z, 111 + fold, 22, z, (x, y, zz) => shadeColorHex(linenCloth(x, y, zz), fold ? 1.04 : 0.88), 'fabric');
  }

  // Rustic wooden orchard ladder leaning cleanly into rear apiary roof eave (y=49!) for rich Back view!
  drawBeam6(g, 132, 3, 22, 132, 50, 34, oakTimber, 'timber', 1, 1, 1);
  drawBeam6(g, 140, 3, 22, 140, 50, 34, oakTimber, 'timber', 1, 1, 1);
  for (let i = 1; i <= 5; i += 1) {
    const t = i / 6;
    const ry = Math.round(3 + t * 47);
    const rz = Math.round(22 + t * 12);
    g.box(133, ry, rz, 139, ry + 1, rz + 1, oakEndgrain, 'endgrain');
  }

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
