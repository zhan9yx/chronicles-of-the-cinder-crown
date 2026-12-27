/**
 * @file src/content/packs/buildings_rural/steppe_clan_and_prairie_camps/stp_khanate_golden_eagle_war_yurt.js
 * Khanate Golden Eagle War Yurt (`steppe_windgrass_plateau`, `neutral_steppe_nomad_khanate`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 4.80m H x 6.40m D):
 * - Monumental circular chieftain war-yurt sculpted with smooth polar ring fills
 * - Embroidered cream, crimson, saffron-gold & indigo geometric felt bands + braided silk tension sashes
 * - Exposed lacquered-crimson birch lattice (`khana`) side arcs bonded solidly into felt backing
 * - Carved timber ceremonial doorway at +Z (1.20m clear width x 1.90m clear height, completely unobstructed)
 *   opening into a woven medallion carpet floor & central glowing bronze fire-hearth
 * - Curved ribbed conical felt dome, carved skylight `toono` compression wheel & commanding
 *   gilded crown golden-eagle finial with sweeping outstretched feathered wings (4.80m)
 * - Twin flanking horse-tail banner standards (`tuk`) with billowing ivory/charcoal horsehair tufts
 *   & fluttering silk ribbons, plus rear bronze watch-braziers, war drums, shields & firewood stack
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawFlutterStreamer6,
  drawHangingLantern,
  drawLine6,
  drawPolylineTapered6,
  drawSteppeBrazier,
  finishSteppeHandle,
  hash2,
  makeSteppePalettes,
  pinSteppeFootprint,
} from './steppe_helpers.js';

export const entryId = 'stp_khanate_golden_eagle_war_yurt';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'steppe_windgrass_plateau';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'fabric',
  'silk',
  'fur',
  'feather',
  'brass',
  'iron',
  'emissive_rune',
  'sand',
]);

function drawHorseTailTuk(g, px, pz, sideSign, p) {
  // Stepped granite socket cairn plinth anchoring the khanate standard solidly to y = 0
  g.box(px - 5, 0, pz - 5, px + 5, 4, pz + 5, p.graniteXZ, 'stone');
  g.box(px - 4, 5, pz - 4, px + 4, 8, pz + 4, p.sandstoneXY, 'ashlar');
  g.box(px - 3, 9, pz - 3, px + 3, 10, pz + 3, p.ironDark, 'iron');

  // Heavy cedar banner staff rising to y = 83 with brass/iron ferrule collars
  g.box(px - 1, 9, pz - 1, px + 1, 78, pz + 1, p.cedarDark, 'timber');
  for (const fy of [22, 42, 58, 70, 77]) {
    g.box(px - 2, fy, pz - 2, px + 2, fy + 1, pz + 2, p.brassAged, 'brass');
  }

  // Spearhead & gilded crescent-sun brass finial at y = 78..88
  g.box(px - 3, 78, pz - 1, px + 3, 80, pz + 1, p.brassGold, 'brass');
  g.box(px - 2, 81, pz - 1, px + 2, 84, pz + 1, p.brassGold, 'brass');
  g.box(px - 1, 85, pz - 1, px + 1, 88, pz + 1, p.brassAged, 'brass');
  // Small curved brass crescent horns hugging spear collar
  drawPolylineTapered6(g, [[px - 5, 83, pz], [px - 3, 79, pz], [px, 78, pz], [px + 3, 79, pz], [px + 5, 83, pz]], [0.8, 0.9, 1.0, 0.9, 0.8], p.brassGold, 'brass');

  // Two-tier circular brass rings carrying lush 2-vox billowing horse-tail tufts (fur!)
  for (const [ringY, ringR, dropLen, hairFn] of [
    [71, 4.4, 24, p.horseHairLight],
    [59, 3.6, 17, p.horseHairDark],
  ]) {
    const lim = Math.ceil(ringR + 0.5);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < ringR - 1.8 || d > ringR + 0.4) continue;
        g.set(px + dx, ringY, pz + dz, p.brassAged(px + dx, ringY, pz + dz), 'brass');
        g.set(px + dx, ringY + 1, pz + dz, p.brassGold(px + dx, ringY + 1, pz + dz), 'brass');
      }
    }
    // 8 lush thick horse-tail strands draping outward and sweeping subtly downwind (+X)
    const strands = 8;
    for (let i = 0; i < strands; i += 1) {
      const ang = (i / strands) * Math.PI * 2;
      const sx = px + Math.cos(ang) * ringR;
      const sz = pz + Math.sin(ang) * ringR;
      const windX = 2.6 + (i % 2) * 1.2;
      const mx = sx + Math.cos(ang) * 1.4 + windX * 0.4;
      const mz = sz + Math.sin(ang) * 1.4;
      const ex = sx + Math.cos(ang) * 0.8 + windX;
      const ez = sz + Math.sin(ang) * 0.8;
      drawPolylineTapered6(
        g,
        [
          [sx, ringY, sz],
          [mx, ringY - dropLen * 0.48, mz],
          [ex, ringY - dropLen, ez],
        ],
        [1.15, 1.0, 0.85],
        hairFn,
        'fur'
      );
    }
  }

  // Fluttering crimson & saffron silk ribbons knotted below upper ring
  drawFlutterStreamer6(g, px + 2, 71, pz, 11, 1, sideSign * 0.25, 3, p.silkCrimson, px + 3);
  drawFlutterStreamer6(g, px + 2, 66, pz + 1, 9, 1, -sideSign * 0.3, 2, p.silkGold, px + 17);
}

function drawGoldenEagleFinial(g, cx, baseY, cz, p) {
  // Gilded stepped orb pedestal perched atop crossed skylight ribs (baseY = 81)
  g.box(cx - 3, baseY, cz - 3, cx + 3, baseY + 2, cz + 3, p.brassAged, 'brass');
  g.ellipsoid(cx, baseY + 4, cz, 3.0, 2.2, 3.0, p.brassGold, 'brass');

  // Muscular torso & chest pitched proudly forward toward +Z
  g.ellipsoid(cx, baseY + 7, cz + 1, 2.6, 3.4, 3.2, p.brassGold, 'brass');
  g.ellipsoid(cx, baseY + 8, cz + 2, 2.0, 2.6, 2.6, p.eagleFeather, 'feather');

  // Sculpted eagle head, crest & fierce hooked golden beak crowning at exact yMax = 95!
  g.box(cx - 2, baseY + 10, cz + 2, cx + 2, baseY + 13, cz + 5, p.brassGold, 'brass');
  g.box(cx - 1, baseY + 14, cz + 1, cx + 1, 95, cz + 4, p.brassGold, 'brass'); // exact 95 = 4.80m!
  // Fierce hooked beak pointing +Z
  g.box(cx - 1, baseY + 11, cz + 6, cx + 1, baseY + 12, cz + 8, p.brassAged, 'brass');
  g.box(cx - 1, baseY + 10, cz + 7, cx + 1, baseY + 10, cz + 8, p.ironDark, 'iron');

  // Fan-spread dark-gold feathered tail sweeping back toward -Z
  for (let dx = -4; dx <= 4; dx += 1) {
    const tailLen = 6 - Math.abs(dx) * 0.4;
    drawLine6(g, cx + dx * 0.4, baseY + 6, cz - 1, cx + dx, baseY + 3, cz - tailLen, Math.abs(dx) >= 3 ? p.featherTip : p.eagleFeather, 'feather', 0.85);
  }

  // Sweeping outstretched wings spanning 24 voxels wide (1.20m) in brass + feathered primaries!
  for (const sx of [-1, 1]) {
    drawPolylineTapered6(
      g,
      [
        [cx + sx * 2, baseY + 8, cz + 1],
        [cx + sx * 6, baseY + 11, cz],
        [cx + sx * 11, baseY + 13, cz - 2],
        [cx + sx * 15, baseY + 11, cz - 3],
      ],
      [1.7, 1.45, 1.2, 0.9],
      p.brassGold,
      'brass'
    );
    // Layered golden-brown & dark primary feather flights beneath the leading brass wing edge
    for (let s = 3; s <= 14; s += 2) {
      const topY = baseY + 8 + (s < 11 ? (s / 11) * 4.5 : 4.5 - ((s - 11) / 4) * 2.0);
      const wingZ = cz + 1 - (s / 14) * 4.0;
      const drop = s >= 10 ? 5 : 4;
      const fn = s >= 11 ? p.featherTip : p.eagleFeather;
      drawBeam6(g, cx + sx * s, topY, wingZ, cx + sx * (s + 0.5), topY - drop, wingZ - 1.5, fn, 'feather', 1, 0, 1);
    }
  }
}

function buildGrid() {
  const dimX = 148;
  const dimY = 100;
  const dimZ = 136;
  const cx = 74;
  const cz = 68;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // X: [4..143] = 140 vox = 7.00m, Y: [0..95] = 96 vox = 4.80m, Z: [4..131] = 128 vox = 6.40m
  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 131;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const p = makeSteppePalettes(301);

  const INDIGO = 0x243b6e;
  const CRIMSON = 0x9c2420;
  const SAFFRON = 0xdba028;
  const TEAL = 0x247c7e;
  const CREAM_FELT = 0xe4dac4;

  const rWall = 41; // 2.05m radius => 4.10m diameter grand war-yurt!
  const floorY = 5;
  const wallTopY = 46;
  const domeTopY = 74;

  // 1. Grounded Organic Steppe Sand Apron & Circular Granite Foundation Ring
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      // Organic ovoid camp apron reaching smoothly to all cardinal extremes (zero detached anchor bricks!)
      const inOvoidCamp = Math.hypot(dx / 68.5, dz / 62.5) <= 1.01;
      const inTukPadL = Math.hypot(dx + 54, dz - 38) <= 14;
      const inTukPadR = Math.hypot(dx - 54, dz - 38) <= 14;
      const inFrontForecourt = Math.abs(dx) <= 58 && z >= cz + 18 && z <= zMax - 3 && Math.hypot(dx / 66, (z - (cz + 12)) / 52) <= 1.02;
      if (!inOvoidCamp && !inTukPadL && !inTukPadR && !inFrontForecourt) continue;

      const isStoneRing = dist <= rWall + 4;
      const isEntryWalk = Math.abs(dx) <= 18 && z >= cz + rWall && z <= zMax - 2;
      const isCurb = dist > rWall + 4 && Math.hypot(dx / 68.5, dz / 62.5) > 0.94;
      const topH = dist <= rWall + 2 ? floorY - 1 : 2;
      for (let y = 0; y <= topH; y += 1) {
        if (isStoneRing) {
          g.set(x, y, z, p.graniteXZ(x, y, z), y === topH ? 'ashlar' : 'stone');
        } else if (isEntryWalk) {
          g.set(x, y, z, y === topH ? p.sandstoneRaw(x, y, z) : p.graniteXZ(x, y, z), y === topH ? 'ashlar' : 'stone');
        } else if (isCurb && hash2(x >> 1, z >> 1, 307) > 0.45) {
          g.set(x, y, z, p.graniteRaw(x, y, z), 'stone');
        } else {
          g.set(x, y, z, y === topH ? p.steppeSand(x, y, z) : p.graniteRaw(x, y, z), y === topH ? 'sand' : 'stone');
        }
      }
    }
  }
  // Low natural granite curbing stones integrated right at cardinal perimeter edges (locks exact bounds)
  pinSteppeFootprint(g, xMin, xMax, zMin, zMax, cx, cz, p.graniteRaw, 'stone');
  g.ellipsoid(xMin + 4, 2, cz, 4.5, 2.2, 6.0, p.graniteRaw, 'stone');
  g.ellipsoid(xMax - 4, 2, cz, 4.5, 2.2, 6.0, p.graniteRaw, 'stone');
  g.ellipsoid(cx, 2, zMin + 4, 6.0, 2.2, 4.5, p.graniteRaw, 'stone');
  g.ellipsoid(cx, 2, zMax - 3, 7.0, 1.8, 3.8, p.sandstoneRaw, 'ashlar');

  // 2. Interior Woven Medallion Carpet Floor & Central Khanate Hearth Brazier
  for (let dz = -rWall + 2; dz <= rWall - 2; dz += 1) {
    for (let dx = -rWall + 2; dx <= rWall - 2; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > rWall - 2) continue;
      const ring = Math.floor(d / 6);
      const star = Math.abs(Math.atan2(dz, dx) * 4 / Math.PI) % 1;
      let col = CRIMSON;
      if (d < 12) col = SAFFRON;
      else if (ring % 3 === 0) col = INDIGO;
      else if (ring % 3 === 1) col = star < 0.35 ? SAFFRON : CRIMSON;
      else col = TEAL;
      g.set(cx + dx, floorY - 1, cz + dz, shadeColorHex(col, 0.90), 'fabric');
    }
  }
  // Central low carved stone fire-ring & glowing bronze hearth embers
  g.ellipsoid(cx, floorY + 1, cz, 9.5, 2.2, 9.5, p.graniteRaw, 'stone');
  g.ellipsoid(cx, floorY + 3, cz, 6.2, 2.2, 6.2, p.emberGlow, 'emissive_rune');
  g.box(cx - 2, floorY + 3, cz - 2, cx + 2, floorY + 4, cz + 2, p.ironDark, 'iron');

  // 3. Smooth Polar Ring Fill: Circular Felt War-Yurt Wall with Embroidered Bands & Khana Lattice
  const wallOuter = rWall + 1.2;
  const wallInner = rWall - 2.8;
  for (let dz = -Math.ceil(wallOuter + 1.5); dz <= Math.ceil(wallOuter + 1.5); dz += 1) {
    for (let dx = -Math.ceil(wallOuter + 1.5); dx <= Math.ceil(wallOuter + 1.5); dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d < wallInner || d > wallOuter + 0.9) continue;
      const x = cx + dx;
      const z = cz + dz;
      const a = Math.atan2(dz, dx);
      const deg = ((a * 180) / Math.PI + 360) % 360;
      const arcIdx = (deg / 360) * 256;
      const u = Math.floor((deg / 360) * 56);
      // Exposed diagonal red-lacquered birch lattice arcs on front flanks
      const isLatticeReveal = (deg > 22 && deg < 46) || (deg > 134 && deg < 158);

      for (let y = floorY; y <= wallTopY; y += 1) {
        // Braided silk horsehair tension belt cords encircling exterior cleanly
        const isBeltY = y === 15 || y === 16 || y === 32 || y === 33;
        if (isBeltY && d >= rWall - 0.6 && d <= wallOuter + 0.85) {
          g.set(x, y, z, y <= 16 ? SAFFRON : CRIMSON, 'silk');
          continue;
        }
        if (d > wallOuter) continue;

        // Exposed lacquered-red birch lattice bonded straight onto interior cream felt
        if (isLatticeReveal && y >= floorY + 5 && y <= wallTopY - 8 && d >= rWall - 0.4) {
          const gridA = (arcIdx + y * 1.35) % 9;
          const gridB = ((arcIdx - y * 1.35) % 9 + 9) % 9;
          if (gridA < 2.2 || gridB < 2.2) {
            g.set(x, y, z, p.lacquerCrimson(x, y, z), 'timber');
            continue;
          }
          // Felt inner liner stays solid behind lattice gaps
          if (d < rWall - 0.05) {
            g.set(x, y, z, shadeColorHex(CREAM_FELT, 0.88), 'fabric');
          }
          continue;
        }

        // Embroidered layered cream, crimson, saffron-gold & indigo steppe frieze bands
        let col = p.feltCream(x, y, z);
        let mat = 'fabric';
        if (y >= wallTopY - 6 && y <= wallTopY - 1) {
          // Upper geometric steppe horn-scroll / chevron border
          const tri = Math.abs((u % 4) - 2);
          col = (y >= wallTopY - 2 || y <= wallTopY - 5) ? CRIMSON : (y - (wallTopY - 4) >= tri ? SAFFRON : INDIGO);
          if (y === wallTopY - 1) mat = 'silk';
        } else if (y >= 22 && y <= 29) {
          // Bold mid-wall diamond clan medallion band
          const dy = Math.abs(y - 25.5);
          const du = Math.abs((arcIdx % 14) - 7) * 0.58;
          if (dy + du < 2.1) { col = SAFFRON; mat = 'silk'; }
          else if (dy + du < 3.6) col = CRIMSON;
          else col = INDIGO;
        } else if (y >= floorY && y <= floorY + 4) {
          // Weather-darkened crimson & indigo ground skirt
          col = y % 2 === 0 ? shadeColorHex(INDIGO, 0.86) : shadeColorHex(CRIMSON, 0.88);
        } else {
          col = lerpColorHex(0xdcd0b8, 0xe9e0cc, hash2(Math.floor(arcIdx / 6), Math.floor(y / 6), 317));
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 4. Curved Ribbed Conical Felt Roof Dome (y = 46..74) + Carved Toono Sky-Wheel (y = 74..81)
  const rCrown = 12;
  for (let y = wallTopY; y <= domeTopY; y += 1) {
    const t = (y - wallTopY) / (domeTopY - wallTopY);
    const rad = rWall + 3.0 - (rWall + 3.0 - rCrown) * Math.pow(t, 0.90) + Math.sin(t * Math.PI) * 1.9;
    const innerR = Math.max(1.2, rad - 3.6);
    const lim = Math.ceil(rad + 0.5);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < innerR || d > rad + 0.2) continue;
        const x = cx + dx;
        const z = cz + dz;
        const a = Math.atan2(dz, dx);
        const deg = ((a * 180) / Math.PI + 360) % 360;
        const ribMod = deg % 30;
        const isRib = ribMod < 2.8 || ribMod > 27.2;
        const isGoldSeam = t > 0.14 && t < 0.86 && (ribMod < 1.0 || ribMod > 29.0);
        let col = lerpColorHex(0xe0d2b6, 0xeee4cf, hash2(Math.floor(dx / 3), Math.floor(dz / 3), 331));
        let mat = 'fabric';
        if (isGoldSeam) { col = p.brassGold(x, y, z); mat = 'brass'; }
        else if (isRib) { col = shadeColorHex(CRIMSON, 0.94); mat = 'silk'; }
        else if (t < 0.14) { col = (Math.floor(deg / 6) % 2 === 0) ? SAFFRON : INDIGO; mat = 'silk'; }
        else if (t > 0.84) { col = CRIMSON; mat = 'silk'; }
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Scalloped crimson/gold silk valance skirt hugging roof eave overhang
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    const sx = Math.round(cx + Math.cos(a) * (rWall + 2.8));
    const sz = Math.round(cz + Math.sin(a) * (rWall + 2.8));
    const drop = i % 2 === 0 ? 3 : 2;
    const col = i % 4 === 0 ? p.silkGold : (i % 2 === 0 ? p.silkCrimson : p.silkIndigo);
    g.box(sx, wallTopY - drop, sz, sx + 1, wallTopY, sz + 1, col, 'silk');
  }

  // Carved timber skylight compression wheel (`toono`)
  for (let y = domeTopY; y <= domeTopY + 5; y += 1) {
    const lim = rCrown + 2;
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < rCrown - 2.6 || d > rCrown + 0.8) continue;
        if (y === domeTopY + 5) {
          g.set(cx + dx, y, cz + dz, p.brassGold(cx + dx, y, cz + dz), 'brass');
        } else if (y === domeTopY + 1 && d <= rCrown - 1.6) {
          g.set(cx + dx, y, cz + dz, p.emberGlow(cx + dx, y, cz + dz), 'emissive_rune');
        } else {
          g.set(cx + dx, y, cz + dz, p.lacquerCrimson(cx + dx, y, cz + dz), 'timber');
        }
      }
    }
  }
  // 6-connected arched crossed sky-wheel timber ribs meeting under gilded eagle crown
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI;
    let prev = null;
    for (let step = -8; step <= 8; step += 1) {
      const f = step / 8;
      const rx = cx + Math.cos(a) * (f * (rCrown - 0.4));
      const rz = cz + Math.sin(a) * (f * (rCrown - 0.4));
      const ry = domeTopY + 5 + Math.cos(f * Math.PI * 0.5) * 4.5;
      if (prev) {
        drawLine6(g, prev[0], prev[1], prev[2], rx, ry, rz, p.lacquerCrimson, 'timber', 1.0);
      }
      prev = [rx, ry, rz];
    }
  }
  // Solidly seat eagle pedestal directly on arch crown (y = 81..95)
  drawGoldenEagleFinial(g, cx, 81, cz, p);

  // 5. Carved Timber Ceremonial Doorway (+Z projecting, 24 vox = 1.20m clear width x 1.90m height!)
  const dX0 = cx - 12; // 62
  const dX1 = cx + 11; // 85 => 24 vox = 1.20m clear width!
  const dTop = 42;     // y = 5..42 => 38 vox = 1.90m clear height!
  const dZ = cz + rWall; // 109
  // Unobstructed walkthrough carving clear from outside directly to interior medallion carpet
  g.clearBox(dX0, floorY, dZ - 14, dX1, dTop, dZ + 12);
  // Wide stepped ashlar threshold landing outside doorway
  g.box(dX0 - 5, 2, dZ + 1, dX1 + 5, floorY - 1, dZ + 10, p.sandstoneXY, 'ashlar');
  g.box(dX0, floorY - 1, dZ - 2, dX1, floorY - 1, dZ + 6, p.lacquerCrimson, 'timber');
  // Thick carved indigo/crimson timber door jambs & gilded horn lintel
  g.box(dX0 - 5, floorY - 1, dZ - 4, dX0 - 1, dTop + 5, dZ + 6, p.lacquerCrimson, 'timber');
  g.box(dX1 + 1, floorY - 1, dZ - 4, dX1 + 5, dTop + 5, dZ + 6, p.lacquerCrimson, 'timber');
  g.box(dX0 - 6, dTop + 1, dZ - 5, dX1 + 6, dTop + 7, dZ + 7, p.cedarDark, 'timber');
  g.box(dX0 - 4, dTop + 3, dZ + 6, dX1 + 4, dTop + 5, dZ + 8, p.brassGold, 'brass');
  // Sweeping gilded lintel horn crest framing the war-yurt entrance
  for (const sx of [-1, 1]) {
    drawPolylineTapered6(
      g,
      [
        [cx + sx * 10, dTop + 7, dZ + 7],
        [cx + sx * 17, dTop + 10, dZ + 7],
        [cx + sx * 20, dTop + 6, dZ + 7],
      ],
      [1.3, 1.0, 0.8],
      p.brassGold,
      'brass'
    );
  }
  // Silk ceremonial valance tassels across upper doorway edge
  for (let sx = dX0; sx <= dX1; sx += 2) {
    const col = ((sx >> 1) % 3 === 0) ? p.silkCrimson : (((sx >> 1) % 3 === 1) ? p.silkGold : p.silkIndigo);
    g.box(sx, dTop - 1, dZ + 6, sx + 1, dTop, dZ + 6, col, 'silk');
  }
  // Twin hanging bronze-caged ember lanterns flanking carved doorway
  g.box(dX0 - 8, 39, dZ + 1, dX0 - 5, 41, dZ + 8, p.ironDark, 'iron');
  drawHangingLantern(g, dX0 - 7, 39, dZ + 7, p.brassGold, p.ironDark, p.emberGlow);
  g.box(dX1 + 5, 39, dZ + 1, dX1 + 8, 41, dZ + 8, p.ironDark, 'iron');
  drawHangingLantern(g, dX1 + 7, 39, dZ + 7, p.brassGold, p.ironDark, p.emberGlow);

  // 6. Twin Flanking Horse-Tail Banner Standards (`Tuk`) at cx ± 54, cz + 38
  drawHorseTailTuk(g, cx - 54, cz + 38, -1, p);
  drawHorseTailTuk(g, cx + 54, cz + 38, 1, p);

  // 7. Grounded War-Yurt Clan Props: Fur Entry Rug, War-Drums, Shields, Braziers & Firewood
  // Thick wolf-fur ceremonial runner rug flanking doorway outer apron (clear of step edge)
  g.box(cx - 10, 2, dZ + 10, cx + 10, 3, dZ + 17, p.wolfFur, 'fur');
  // Twin circular bronze-rimmed steppe clan shields leaned against front-left & front-right skirt
  for (const sx of [-1, 1]) {
    const shX = cx + sx * 29;
    const shZ = cz + 33;
    g.ellipsoid(shX, 11, shZ, 6.2, 6.2, 1.8, p.brassAged, 'brass');
    g.ellipsoid(shX, 11, shZ + 1, 4.8, 4.8, 1.2, sx < 0 ? p.silkCrimson : p.silkIndigo, 'fabric');
    g.ellipsoid(shX, 11, shZ + 2, 1.8, 1.8, 1.0, p.brassGold, 'brass');
  }
  // Low war-drum on timber stand (front-right beside tuk)
  g.box(cx + 37, 2, cz + 46, cx + 45, 7, cz + 54, p.cedarDark, 'timber');
  g.ellipsoid(cx + 41, 11, cz + 50, 5.2, 4.8, 5.2, p.lacquerCrimson, 'timber');
  g.ellipsoid(cx + 41, 15, cz + 50, 4.6, 1.0, 4.6, p.horseHairLight, 'fur');
  // Stacked rear firewood & twin rear ember watch-braziers
  drawSteppeBrazier(g, cx - 34, 2, cz - 36, 4, p.brassAged, p.ironDark, p.emberGlow, true);
  drawSteppeBrazier(g, cx + 34, 2, cz - 36, 4, p.brassAged, p.ironDark, p.emberGlow, true);
  g.box(cx - 12, 2, cz - 52, cx + 12, 4, cz - 44, p.cedarDark, 'timber');
  for (let row = 0; row < 2; row += 1) {
    for (let lx = cx - 9; lx <= cx + 9; lx += 5) {
      g.box(lx, 5 + row * 4, cz - 51, lx + 3, 8 + row * 4, cz - 45, p.cedarTimber, 'timber');
      g.box(lx + 1, 6 + row * 4, cz - 51, lx + 2, 7 + row * 4, cz - 51, p.endgrain, 'endgrain');
      g.box(lx + 1, 6 + row * 4, cz - 45, lx + 2, 7 + row * 4, cz - 45, p.endgrain, 'endgrain');
    }
  }
  // Subtle edge tie-in beams connecting front apron flanking flanks smoothly to ground
  drawBeam6(g, cx - 54, 1, cz + 38, cx - 38, 1, cz + 26, p.graniteRaw, 'stone', 2, 1, 2);
  drawBeam6(g, cx + 54, 1, cz + 38, cx + 38, 1, cz + 26, p.graniteRaw, 'stone', 2, 1, 2);

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_yurt_interior_floor`,
    minX: -1.85,
    maxX: 1.85,
    minZ: -1.85,
    maxZ: 1.85,
    topY: 0.25,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'fabric',
  }),
  Object.freeze({
    id: `span_${entryId}_front_entry_apron`,
    minX: -3.2,
    maxX: 3.2,
    minZ: 2.0,
    maxZ: 3.0,
    topY: 0.15,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'sand',
  }),
  Object.freeze({
    id: `span_${entryId}_rear_brazier_court`,
    minX: -2.2,
    maxX: 2.2,
    minZ: -3.0,
    maxZ: -2.0,
    topY: 0.15,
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
  name: '汗国金鹰战帐',
  nameEn: 'Khanate Golden Eagle War Yurt',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
