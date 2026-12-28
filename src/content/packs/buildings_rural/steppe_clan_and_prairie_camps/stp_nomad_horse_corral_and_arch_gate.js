/**
 * @file src/content/packs/buildings_rural/steppe_clan_and_prairie_camps/stp_nomad_horse_corral_and_arch_gate.js
 * Nomad Horse Corral & Arch Gate (`steppe_windgrass_plateau`, `neutral_steppe_nomad_khanate`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 4.60m H x 5.20m D):
 * - Curved elliptical lashed cedar-rail steppe horse corral enclosing trampled ochre sand & soil
 * - Towering carved horse-head gateway arch at +Z (1.90m clear span >= 1.60m, 2.50m clear height)
 *   crowned by twin carved cedar & brass horse-head protomes, swept fur manes & khanate sun-ring
 * - Draped 2-vox woven striped saddle-blankets over curved front/flank rails & nomadic saddle rack
 * - Hollow DRY hollowed wooden watering trough strapped with forged iron hoops
 *   (`fluidContainers: [{ initialMass: 0, dryShell: true, forbidStaticWater: true }]`, ZERO static water!)
 * - Stacked golden prairie hay bales beneath a slanted cedar lean-to weather shelter at rear curve
 * - Twin hanging iron-caged amber lanterns flanking gateway pylons & fluttering silk gate pennants
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawFlutterStreamer6,
  drawHangingLantern,
  drawLine6,
  drawPolylineTapered6,
  finishSteppeHandle,
  hash2,
  makeSteppePalettes,
  pinSteppeFootprint,
} from './steppe_helpers.js';

export const entryId = 'stp_nomad_horse_corral_and_arch_gate';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'steppe_windgrass_plateau';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'timber',
  'endgrain',
  'thatch',
  'fabric',
  'silk',
  'fur',
  'brass',
  'iron',
  'sand',
  'soil',
  'emissive_rune',
]);

// Exact hollowed wooden watering trough centered at grid (cx + 28, y=2..14, cz + 14)
// relative to grid center (cx=72, cz=56) => (1.40m, y=0.10..0.70m, 0.70m)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trough_steppe_corral_dry',
    kind: 'open_basin',
    fluidType: 'water',
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    shape: 'hollowed_cedar_log_trough',
    floorY: 0.25,
    rimY: 0.70,
    centerMeters: Object.freeze({ x: 1.4, y: 0.45, z: 0.7 }),
  }),
]);

function drawCarvedHorseHeadProtome(g, hx, hy, hz, sideSign, p) {
  // Dramatic outward-facing carved cedar horse-head protome arching from arch beam!
  // Sculpted neck rising upward and outward along sideSign * X
  drawPolylineTapered6(
    g,
    [
      [hx, hy, hz],
      [hx + sideSign * 6, hy + 8, hz],
      [hx + sideSign * 9, hy + 16, hz],
      [hx + sideSign * 14, hy + 19, hz],
    ],
    [2.6, 2.3, 2.0, 1.65],
    p.cedarTimber,
    'timber'
  );
  // Sculpted snout muzzle tapering slightly down and forward
  drawPolylineTapered6(
    g,
    [
      [hx + sideSign * 14, hy + 19, hz],
      [hx + sideSign * 19, hy + 16, hz],
      [hx + sideSign * 22, hy + 13, hz],
    ],
    [1.6, 1.25, 1.0],
    p.cedarDark,
    'timber'
  );
  // Pointed pricked horse ears crowning poll
  drawLine6(g, hx + sideSign * 11, hy + 20, hz - 1, hx + sideSign * 10, hy + 25, hz - 1, p.cedarDark, 'timber', 0.85);
  drawLine6(g, hx + sideSign * 11, hy + 20, hz + 1, hx + sideSign * 10, hy + 25, hz + 1, p.cedarDark, 'timber', 0.85);
  // Gilded brass bridle cheek-band, noseband & gleaming horse eye boss
  g.box(hx + sideSign * 14 - 2, hy + 17, hz - 2, hx + sideSign * 14 + 2, hy + 21, hz + 2, p.brassGold, 'brass');
  g.box(hx + sideSign * 19 - 1, hy + 14, hz - 2, hx + sideSign * 19 + 1, hy + 16, hz + 2, p.brassAged, 'brass');
  // Thick swept dark/ivory fur mane crest along outer arched neck spine
  drawPolylineTapered6(
    g,
    [
      [hx + sideSign * 2, hy + 10, hz],
      [hx + sideSign * 5, hy + 16, hz],
      [hx + sideSign * 8, hy + 22, hz],
    ],
    [1.45, 1.3, 1.05],
    sideSign < 0 ? p.horseHairDark : p.horseHairLight,
    'fur'
  );
}

function drawDrapedSaddleBlanket(g, bx, bz, angleRad, railTopY, colors, p) {
  // Folded thick 2-vox striped woven saddle-blanket draped solidly over curved corral fence rail
  const nx = Math.cos(angleRad);
  const nz = Math.sin(angleRad);
  const tx = -nz;
  const tz = nx;
  const halfLen = 6;
  const dropLen = 11;
  for (let u = -halfLen; u <= halfLen; u += 1) {
    const stripeIdx = Math.floor((u + halfLen) / 2) % colors.length;
    const stripeCol = colors[stripeIdx];
    const mat = stripeIdx === 2 ? 'silk' : 'fabric';
    // Solidly bridge blanket fold across top cedar rail using 6-connected strokes
    const ax0 = Math.round(bx + tx * u - nx * 2);
    const az0 = Math.round(bz + tz * u - nz * 2);
    const ax1 = Math.round(bx + tx * u + nx * 2);
    const az1 = Math.round(bz + tz * u + nz * 2);
    drawBeam6(g, ax0, railTopY + 1, az0, ax1, railTopY + 1, az1, stripeCol, mat, 1, 1, 1);
    // Outer & inner hanging striped skirt sheets strictly 6-connected straight down from top fold!
    for (const side of [-2, 2]) {
      const topX = Math.round(bx + tx * u + nx * side);
      const topZ = Math.round(bz + tz * u + nz * side);
      const botX = Math.round(bx + tx * u + nx * (side + Math.sign(side)));
      const botZ = Math.round(bz + tz * u + nz * (side + Math.sign(side)));
      drawLine6(g, topX, railTopY + 1, topZ, botX, railTopY + 1 - dropLen, botZ, (px, py) => {
        if (py <= railTopY + 2 - dropLen) return p.brassGold(px, py, topZ);
        return shadeColorHex(stripeCol, 0.90 + 0.12 * ((py - (railTopY - dropLen)) / dropLen));
      }, mat, 0.9);
    }
  }
}

function drawHayBale(g, x0, y0, z0, x1, y1, z1, p) {
  g.box(x0, y0, z0, x1, y1, z1, p.hayGold, 'thatch');
  // Twin hemp/leather binding cords around golden bale
  const xm1 = Math.round(x0 + (x1 - x0) * 0.28);
  const xm2 = Math.round(x0 + (x1 - x0) * 0.72);
  for (const tx of [xm1, xm2]) {
    g.box(tx, y0, z0, tx, y1, z0, p.horseHairDark, 'fur');
    g.box(tx, y0, z1, tx, y1, z1, p.horseHairDark, 'fur');
    g.box(tx, y1, z0, tx, y1, z1, p.horseHairDark, 'fur');
  }
}

function buildGrid() {
  const dimX = 144;
  const dimY = 96;
  const dimZ = 112;
  const cx = 72;
  const cz = 56;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // X: [4..139] = 136 vox = 6.80m, Y: [0..91] = 92 vox = 4.60m, Z: [4..107] = 104 vox = 5.20m
  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 107;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const p = makeSteppePalettes(409);

  const rx = 59; // elliptical curved corral half-width (~2.95m)
  const rz = 43; // elliptical curved corral half-depth (~2.15m)
  const gateHalfW = 19; // 38 vox = 1.90m clear gateway span (>= 1.60m!)
  const gateZ = cz + rz; // 99

  // 1. Trampled Prairie Soil & Sand Corral Floor (y = 0..1)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const nx = (x - cx) / (rx + 6);
      const nz = (z - cz) / (rz + 6);
      const d = Math.hypot(nx, nz);
      const inGateApron = Math.abs(x - cx) <= 32 && z >= cz + 20 && z <= zMax;
      if (d > 1.04 && !inGateApron) continue;
      const isSoil = d < 0.84 && hash2(x >> 1, z >> 1, 419) > 0.30;
      const topMat = isSoil ? 'soil' : 'sand';
      const topFn = isSoil ? p.steppeSoil : p.steppeSand;
      g.set(x, 0, z, p.graniteRaw(x, 0, z), 'stone');
      g.set(x, 1, z, topFn(x, 1, z), topMat);
    }
  }
  pinSteppeFootprint(g, xMin, xMax, zMin, zMax, cx, cz, p.graniteRaw, 'stone');

  // 2. Curved Lashed Cedar-Rail Corral Fence (leaving +Z gateway completely clear!)
  const railLevels = [8, 17, 26];
  const postCount = 20;
  let prevPts = null;
  const sampleSteps = 128;
  for (let i = 0; i <= sampleSteps; i += 1) {
    const a = (i / sampleSteps) * Math.PI * 2;
    const fx = cx + Math.cos(a) * rx;
    const fz = cz + Math.sin(a) * rz;
    // Wide unobstructed gateway gap along +Z front entrance
    const inGateGap = fz > cz + 24 && Math.abs(fx - cx) < gateHalfW + 3;
    if (inGateGap) {
      prevPts = null;
      continue;
    }
    if (prevPts) {
      for (const ry of railLevels) {
        drawBeam6(g, prevPts[0], ry, prevPts[1], fx, ry, fz, p.cedarTimber, 'timber', 1, 2, 1);
      }
    }
    prevPts = [fx, fz];
  }

  // Heavy rough-hewn cedar fence posts anchored in stone collar mounds with lashing bands
  for (let i = 0; i < postCount; i += 1) {
    const a = (i / postCount) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * rx);
    const pz = Math.round(cz + Math.sin(a) * rz);
    if (pz > cz + 24 && Math.abs(px - cx) < gateHalfW + 5) continue;
    // Stone collar base mound
    g.ellipsoid(px, 2, pz, 3.6, 2.2, 3.6, p.graniteRaw, 'stone');
    // Thick 3x3 cedar post rising slightly above top rail
    g.box(px - 1, 2, pz - 1, px + 1, 31, pz + 1, p.cedarDark, 'timber');
    g.box(px - 1, 32, pz - 1, px + 1, 32, pz + 1, p.endgrain, 'endgrain');
    // Rope/iron lashing collar wrapping rails
    for (const ry of railLevels) {
      g.box(px - 2, ry, pz - 2, px + 2, ry + 1, pz + 2, p.horseHairDark, 'fur');
    }
  }

  // 3. Towering Carved Horse-Head Gateway Arch (+Z, clear span 38 vox = 1.90m, height 2.50m!)
  const pylonL = cx - gateHalfW - 4; // 49
  const pylonR = cx + gateHalfW + 4; // 95
  // Clear gate opening completely down to packed ground (y = 2..52)
  g.clearBox(cx - gateHalfW, 2, gateZ - 8, cx + gateHalfW, 52, gateZ + 8);
  for (const [px, sideSign] of [[pylonL, -1], [pylonR, 1]]) {
    // Broad stone buttress cairn grounding gateway pylon firmly at y = 0..10
    g.box(px - 5, 0, gateZ - 5, px + 5, 6, gateZ + 5, p.graniteXZ, 'stone');
    g.box(px - 4, 7, gateZ - 4, px + 4, 10, gateZ + 4, p.graniteRaw, 'stone');
    // Monumental battered cedar-and-iron gateway pylon shaft (y = 10..62)
    g.box(px - 3, 10, gateZ - 3, px + 3, 62, gateZ + 3, p.cedarDark, 'timber');
    g.box(px - 3, 14, gateZ - 4, px + 3, 58, gateZ + 4, p.cedarTimber, 'timber');
    // Forged iron & brass banding rings
    for (const by of [18, 34, 48, 60]) {
      g.box(px - 4, by, gateZ - 4, px + 4, by + 2, gateZ + 4, by === 48 ? p.brassAged : p.ironDark, by === 48 ? 'brass' : 'iron');
    }
    // Sweeping angled mortise knee braces reinforcing upper arch beam above 2.20m headroom
    drawBeam6(g, px, 46, gateZ - 1, px - sideSign * 9, 56, gateZ - 1, p.cedarTimber, 'timber', 1, 2, 2);
    // Exterior bracketed hanging iron-caged steppe lanterns (clear outside 1.90m passage!)
    g.box(px + sideSign * 3, 44, gateZ - 1, px + sideSign * 9, 46, gateZ + 1, p.ironDark, 'iron');
    drawHangingLantern(g, px + sideSign * 8, 44, gateZ, p.brassGold, p.ironDark, p.emberGlow);

    // Carved cedar & brass horse-head protome arching outward from upper lintel!
    drawCarvedHorseHeadProtome(g, px + sideSign * 2, 58, gateZ, sideSign, p);

    // Fluttering azure & crimson silk gate pennants anchored cleanly to outer pylon rings
    drawFlutterStreamer6(g, px + sideSign * 4, 52, gateZ, 12, sideSign, 0.25, 3, sideSign < 0 ? p.silkAzure : p.silkCrimson, 41 + sideSign * 7);
    drawFlutterStreamer6(g, px + sideSign * 4, 48, gateZ, 9, sideSign, -0.2, 2, p.silkGold, 57 + sideSign * 3);
  }

  // Sweeping multi-tiered arched cedar lintel crossbar (y = 54..66)
  for (let x = pylonL - 6; x <= pylonR + 6; x += 1) {
    const t = Math.abs(x - cx) / (gateHalfW + 10);
    const archRise = Math.round(Math.cos(Math.min(1, t) * Math.PI * 0.5) * 8);
    const yBase = 55 + archRise;
    g.box(x, yBase, gateZ - 4, x, yBase + 4, gateZ + 4, p.cedarDark, 'timber');
    g.box(x, yBase + 5, gateZ - 5, x, yBase + 8, gateZ + 5, p.cedarTimber, 'timber');
    // Decorative brass & crimson carved front steppe fascia frieze
    if (Math.abs(x - cx) % 4 < 2) {
      g.box(x, yBase + 6, gateZ + 5, x, yBase + 7, gateZ + 5, p.brassGold, 'brass');
    } else {
      g.box(x, yBase + 6, gateZ + 5, x, yBase + 7, gateZ + 5, p.silkCrimson, 'silk');
    }
    // Curved weather-cap shingle top
    g.box(x, yBase + 9, gateZ - 6, x, yBase + 10, gateZ + 6, p.brassAged, 'brass');
  }
  // Central Khanate gilded Sun-Ring Crest hitting exact yMax = 91 (4.60m!)
  const sunY = 82;
  g.box(cx - 3, 71, gateZ - 2, cx + 3, 75, gateZ + 2, p.cedarDark, 'timber');
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dy = -8; dy <= 8; dy += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d < 5.6 || d > 8.2 || Math.abs(dz) > 1) continue;
        g.set(cx + dx, sunY + dy, gateZ + dz, p.brassGold(cx + dx, sunY + dy, gateZ + dz), 'brass');
      }
    }
  }
  // Sun rays & central gilded horn boss locking y = 91!
  g.box(cx - 1, sunY - 1, gateZ - 1, cx + 1, sunY + 1, gateZ + 1, p.emberGlow, 'emissive_rune');
  g.box(cx - 1, sunY + 8, gateZ - 1, cx + 1, 91, gateZ + 1, p.brassGold, 'brass'); // exact y = 91 = 4.60m!
  g.box(cx - 10, sunY - 1, gateZ - 1, cx + 10, sunY + 1, gateZ + 1, p.brassAged, 'brass');

  // 4. Draped Woven Striped Saddle-Blankets along Curved Corral Rails
  drawDrapedSaddleBlanket(
    g,
    Math.round(cx + Math.cos(Math.PI * 0.72) * rx),
    Math.round(cz + Math.sin(Math.PI * 0.72) * rz),
    Math.PI * 0.72,
    26,
    [0x2674c4, 0xb22825, 0xdeb034, 0xe6dece],
    p
  );
  drawDrapedSaddleBlanket(
    g,
    Math.round(cx + Math.cos(Math.PI * 0.28) * rx),
    Math.round(cz + Math.sin(Math.PI * 0.28) * rz),
    Math.PI * 0.28,
    26,
    [0xb22825, 0x257e80, 0xdeb034, 0x243b6e],
    p
  );
  drawDrapedSaddleBlanket(
    g,
    Math.round(cx + Math.cos(Math.PI * 0.96) * rx),
    Math.round(cz + Math.sin(Math.PI * 0.96) * rz),
    Math.PI * 0.96,
    26,
    [0xdeb034, 0x243b6e, 0xe6dece, 0xb22825],
    p
  );

  // 5. DRY Hollowed Wooden Watering Trough (`fluidContainers` dryShell: true, ZERO static water!)
  // Centered at (tx = cx + 28 = 100, tz = cz + 14 = 70), length 26 vox (1.30m) x width 12 vox (0.60m)
  const tx = cx + 28;
  const tz = cz + 14;
  // Twin heavy timber cradle sleeper blocks grounded at y = 2..4
  g.box(tx - 11, 2, tz - 5, tx - 7, 4, tz + 5, p.cedarDark, 'timber');
  g.box(tx + 7, 2, tz - 5, tx + 11, 4, tz + 5, p.cedarDark, 'timber');
  // Hollowed half-log cedar trough exterior (y = 5..14 -> rimY = 0.70m)
  for (let x = tx - 13; x <= tx + 13; x += 1) {
    for (let dy = 0; dy <= 9; dy += 1) {
      const halfZ = dy < 3 ? 4 + dy : 6;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const isEnd = x <= tx - 11 || x >= tx + 11;
        const isFloor = dy <= 1;
        const isWall = Math.abs(dz) >= halfZ - 1;
        if (!isEnd && !isFloor && !isWall) continue; // completely DRY hollow interior!
        const mat = (x === tx - 13 || x === tx + 13) ? 'endgrain' : 'timber';
        const fn = mat === 'endgrain' ? p.endgrain : p.cedarTimber;
        g.set(x, 5 + dy, tz + dz, fn(x, 5 + dy, tz + dz), mat);
      }
    }
  }
  // Forged iron tension bands wrapping trough ends cleanly
  for (const ix of [tx - 10, tx + 10]) {
    for (let dz = -6; dz <= 6; dz += 1) {
      g.set(ix, 11, tz + dz, p.ironDark(ix, 11, tz + dz), 'iron');
    }
    for (let dy = 5; dy <= 14; dy += 1) {
      g.set(ix, dy, tz - 6, p.ironDark(ix, dy, tz - 6), 'iron');
      g.set(ix, dy, tz + 6, p.ironDark(ix, dy, tz + 6), 'iron');
    }
  }

  // 6. Slanted Rear Cedar Lean-To Weather Shelter & Stacked Golden Hay Bales (-Z curve)
  const sx0 = cx - 28;
  const sx1 = cx + 18;
  const sz0 = cz - 36;
  const sz1 = cz - 18;
  // Support posts grounded inside corral rear edge
  for (const spx of [sx0, sx1]) {
    g.box(spx - 1, 2, sz0, spx + 1, 37, sz0 + 2, p.cedarDark, 'timber');
    g.box(spx - 1, 2, sz1 - 2, spx + 1, 30, sz1, p.cedarDark, 'timber');
  }
  // Sloped plank & bundled thatch weather roof shedding wind & rain
  for (let z = sz0 - 3; z <= sz1 + 3; z += 1) {
    const t = (z - (sz0 - 3)) / (sz1 - sz0 + 6);
    const ry = Math.round(39 - t * 9);
    g.box(sx0 - 3, ry, z, sx1 + 3, ry + 1, z, p.cedarTimber, 'timber');
    g.box(sx0 - 4, ry + 2, z, sx1 + 4, ry + 3, z, p.hayGold, 'thatch');
  }
  // Neatly stacked rectangular bound golden prairie hay bales sheltered underneath
  drawHayBale(g, sx0 + 3, 2, sz0 + 3, sx0 + 17, 10, sz0 + 13, p);
  drawHayBale(g, sx0 + 19, 2, sz0 + 3, sx0 + 33, 10, sz0 + 13, p);
  drawHayBale(g, sx0 + 10, 11, sz0 + 4, sx0 + 26, 18, sz0 + 13, p);
  drawHayBale(g, sx0 + 35, 2, sz0 + 5, sx0 + 44, 11, sz0 + 14, p);

  // 7. Nomad Wooden Saddle Rack Holding Leather Saddle (front-left inside corral)
  const rkX = cx - 32;
  const rkZ = cz + 12;
  g.box(rkX - 9, 2, rkZ - 1, rkX - 7, 16, rkZ + 1, p.cedarDark, 'timber');
  g.box(rkX + 7, 2, rkZ - 1, rkX + 9, 16, rkZ + 1, p.cedarDark, 'timber');
  g.box(rkX - 10, 15, rkZ - 2, rkX + 10, 17, rkZ + 2, p.cedarTimber, 'timber');
  // Curved steppe fur-leather saddle with brass pommel & LOD1-safe forged stirrups
  g.box(rkX - 6, 17, rkZ - 4, rkX + 6, 20, rkZ + 4, p.horseHairDark, 'fur');
  g.box(rkX - 6, 21, rkZ - 3, rkX - 4, 24, rkZ + 3, p.brassAged, 'brass');
  g.box(rkX + 4, 21, rkZ - 3, rkX + 6, 23, rkZ + 3, p.brassGold, 'brass');
  drawLine6(g, rkX, 17, rkZ - 3, rkX, 10, rkZ - 4, p.ironDark, 'iron', 0.95);
  drawLine6(g, rkX, 17, rkZ + 3, rkX, 10, rkZ + 4, p.ironDark, 'iron', 0.95);

  // Wooden tack & grain crate, dry oat barrel & coiled rope beside trough for lived-in AO richness
  g.box(tx + 4, 2, tz - 18, tx + 16, 11, tz - 8, p.cedarDark, 'timber');
  g.box(tx + 5, 3, tz - 17, tx + 15, 10, tz - 9, p.cedarTimber, 'timber');
  g.box(tx + 4, 6, tz - 18, tx + 16, 7, tz - 8, p.ironDark, 'iron');
  // Small dry stave feed bucket beside watering trough
  g.ellipsoid(tx - 16, 5, tz + 1, 3.6, 3.5, 3.6, p.cedarTimber, 'timber');
  g.clearBox(tx - 18, 6, tz - 1, tx - 14, 9, tz + 3);
  g.box(tx - 19, 7, tz - 2, tx - 13, 7, tz + 4, p.ironDark, 'iron');

  // Stone gateway threshold stepping-stones leading straight through 1.90m clear span
  for (const sz of [gateZ - 6, gateZ, gateZ + 6]) {
    g.box(cx - 12, 1, sz - 2, cx + 12, 2, sz + 2, p.graniteRaw, 'stone');
  }

  // Exterior hitching rail on front-left flank seated solidly into stacked stone collars
  g.ellipsoid(cx - 55, 2, cz + 39, 4.2, 2.2, 4.2, p.graniteRaw, 'stone');
  g.ellipsoid(cx - 31, 2, cz + 39, 4.2, 2.2, 4.2, p.graniteRaw, 'stone');
  g.box(cx - 56, 2, cz + 38, cx - 54, 18, cz + 40, p.cedarDark, 'timber');
  g.box(cx - 32, 2, cz + 38, cx - 30, 18, cz + 40, p.cedarDark, 'timber');
  g.box(cx - 58, 16, cz + 38, cx - 28, 18, cz + 40, p.cedarTimber, 'timber');
  // Low stone edge curbing stones along front curved apron flanks
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 9) * Math.PI * 2;
    const bx = Math.round(cx + Math.cos(a) * (rx + 4));
    const bz = Math.round(cz + Math.sin(a) * (rz + 4));
    if (bz > cz + 28 && Math.abs(bx - cx) < gateHalfW + 8) continue;
    g.ellipsoid(bx, 2, bz, 3.2, 1.8, 3.2, p.graniteRaw, 'stone');
  }

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_corral_ground`,
    minX: -2.6,
    maxX: 2.6,
    minZ: -1.6,
    maxZ: 1.9,
    topY: 0.1,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'soil',
  }),
  Object.freeze({
    id: `span_${entryId}_arch_gate_passage`,
    minX: -0.95,
    maxX: 0.95,
    minZ: 1.8,
    maxZ: 2.55,
    topY: 0.1,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'sand',
  }),
  Object.freeze({
    id: `span_${entryId}_trough_apron`,
    minX: 0.6,
    maxX: 2.2,
    minZ: 0.2,
    maxZ: 1.2,
    topY: 0.1,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'sand',
  }),
]);

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishSteppeHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
    fluidContainers,
    heightGroundShade: 0.11,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '游牧马栏与骏首牌楼门',
  nameEn: 'Nomad Horse Corral and Arch Gate',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  fluidContainers,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
