/**
 * @file src/content/packs/buildings_civic/regional_mausoleums_and_barrow_tombs/tmb_ironthorn_nordic_barrow_mound.js
 * Ironthorn Nordic Barrow Mound (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (7.40m W x 5.60m H x 7.40m D -> 148 x 112 x 148 vox):
 * - Grass-and-snow-covered ancient circular turf barrow mound rising from craggy granite skirts
 * - Ring of tilted carved dark-granite rune standing-stones inlaid with ice-blue tomb-ward runes
 * - Massive recessed dark-granite trilithon tomb entrance (`1.50m` W x `2.30m` H clear)
 *   flanked by cyclopean revetment wing-walls, snow-drifted lintel, and hanging icicles
 * - Riveted bossed iron-and-timber round shield reliefs with brass umbos flanking the portal
 * - Visible interior timber-cribbed burial passage with rune stones, warrior bier, and ice-ward braziers
 * - Summit ancient standing-stone cairn ring with central carved frost-ward monolith (`y = 111`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  clearRect,
  drawBeam6,
  drawIcicle,
  drawOfferingBowl,
  drawRuneStandingStone,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishTombHandle,
  hash2,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './tomb_helpers.js';

export const entryId = 'tmb_ironthorn_nordic_barrow_mound';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'alpine_frost_ridge';
export const CANONICAL_SUB_BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'white_horn_range';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.5; // 30 vox unobstructed (X = 63..92)
export const DOOR_CLEAR_HEIGHT_M = 2.3; // 46 vox unobstructed (Y = 8..53)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'foliage',
  'snow',
  'ice',
  'timber',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawRoundShieldZ(g, cx, cy, zFace, radius, ironFn, timberFn, brassFn, fabricFn, accentHex) {
  const ir = Math.ceil(radius + 1);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > radius + 0.35) continue;
      const px = Math.round(cx + dx);
      const py = Math.round(cy + dy);
      if (!g.inBounds(px, py, zFace)) continue;
      // Anchor backing solidly into zFace - 2 and make shield face 2 voxels thick for crisp LOD1 survival
      for (const zOff of [-1, 0]) {
        const z = zFace + zOff;
        if (!g.inBounds(px, py, z)) continue;
        if (d >= radius - 1.35) {
          g.set(px, py, z, ironFn(px, py, z), 'iron');
        } else if (d <= 2.3) {
          g.set(px, py, z, brassFn(px, py, z), 'brass');
        } else {
          const quad = (dx >= 0) === (dy >= 0);
          if (quad) {
            g.set(px, py, z, lerpColorHex(accentHex, fabricFn(px, py, z), 0.25), 'fabric');
          } else {
            g.set(px, py, z, timberFn(px, py, z), 'timber');
          }
        }
      }
      if (d <= 1.4 && g.inBounds(px, py, zFace + 1)) {
        g.set(px, py, zFace + 1, shadeColorHex(brassFn(px, py, zFace + 1), 1.12), 'brass');
      }
      // Subtle iron rim rivets
      if (Math.abs(d - (radius - 0.7)) < 0.65 && ((Math.abs(dx) < 1) || (Math.abs(dy) < 1))) {
        g.set(px, py, zFace + 1, brassFn(px, py, zFace + 1), 'brass');
      }
    }
  }
}

function buildGrid() {
  // Exact occupied bounds: X = 4..151 (148 = 7.40m), Y = 0..111 (112 = 5.60m), Z = 4..151 (148 = 7.40m)
  const g = new VoxelCraftGrid(156, 124, 156, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 151;
  const zMin = 4;
  const zMax = 151;
  const cx = 78;
  const cz = 78;

  // Cause-driven Nordic alpine granite, frost-brown turf, snow, ice, iron, and icy ward runes
  const graniteXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x4b535f,
      plane: 'xy',
      courseH: 7,
      blockW: 13,
      mortarHex: 0x262b33,
      variation: 0.09,
      seed: 2101,
    }),
    y, 0, 96, 0.78, 1.08
  );
  const ashlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x626b78,
    plane: 'xz',
    blockW: 9,
    blockD: 9,
    mortarHex: 0x333944,
    variation: 0.08,
    seed: 2111,
  });
  const soilFn = makeToneNoise(0x4b3f33, 0x605141, 2123, 2);
  const turfFn = (x, y, z) => {
    const patch = hash2(x >> 2, z >> 2, 2131);
    return patch > 0.45 ? lerpColorHex(0x4c613b, 0x697646, patch) : lerpColorHex(0x5b6a41, 0x7a774b, patch * 1.4);
  };
  const snowFn = makeToneNoise(0xd8e6f4, 0xf3f8fd, 2141, 2);
  const iceFn = (x, y, z) => lerpColorHex(0x88c8ec, 0xcbeafa, 0.5 + 0.5 * Math.sin(x * 0.28 + y * 0.22));
  const timberFn = paint('timber', 0x4f3b2b, { plane: 'xy', variance: 0.08 });
  const ironFn = paint('metal', 0x363b43, { variance: 0.07 });
  const forgedFn = paint('metal', 0x282c32, { variance: 0.06 });
  const brassFn = paint('metal', 0xb3904c, { variance: 0.07 });
  const fabricFn = paint('silk', 0x7d322c, { variance: 0.07 });
  const iceGlowFn = (x, y, z) => lerpColorHex(0x5bc6f7, 0xbef0ff, 0.45 + 0.55 * Math.sin(y * 0.3 + x * 0.22 + z * 0.22));

  // 1) Grounded rough circular granite barrow skirt + apron
  fillCylinder(g, cx, cz, 0, 1, 71, graniteXY, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteXY, 'stone');
  // Flagstone entrance approach causeway facing +Z (X = 56..99, Z = 104..151)
  fillBox(g, 56, 0, 102, 99, 2, zMax, ashlarXZ, 'ashlar');
  fillBox(g, 58, 3, 102, 97, 5, 134, ashlarXZ, 'ashlar');
  fillBox(g, 58, 6, 102, 97, 7, 122, ashlarXZ, 'ashlar');

  // 2) Organic terraced circular barrow hill (soil core + mossy turf blanket + drifted snow crown)
  const moundR = 57;
  const moundH = 74;
  for (let y = 2; y <= moundH; y += 1) {
    const t = (y - 2) / (moundH - 2);
    // Slightly flattened ancient summit profile
    const rBase = moundR * Math.pow(Math.max(0, 1 - t * t * 0.92), 0.62);
    const ir = Math.ceil(rBase + 4);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const wobble = Math.sin(ang * 5 + 0.7) * 1.4 + Math.cos(ang * 3 - 0.5) * 1.1;
        const d = Math.hypot(dx, dz);
        if (d > rBase + wobble) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        // Leave inner hollow shell beyond y=8 for burial chamber later
        const isOuter = d >= rBase + wobble - 3.6 || y >= moundH - 4;
        if (!isOuter && y <= 50 && d < 32) continue;
        if (!isOuter) {
          g.set(px, y, pz, soilFn(px, y, pz), 'soil');
        } else {
          // Wind-drifted snow sweeping across northern (-Z) and upper crown slopes
          const snowBias = (-dz / Math.max(1, rBase)) * 0.42 + t * 0.75 + (hash2(px >> 2, pz >> 2, 2153) - 0.45) * 0.45;
          if (snowBias > 0.58 && y > 16) {
            g.set(px, y, pz, snowFn(px, y, pz), 'snow');
          } else if (hash2(px >> 3, y >> 2, 2161) > 0.80 && y < 38) {
            g.set(px, y, pz, graniteXY(px, y, pz), 'stone');
          } else {
            g.set(px, y, pz, turfFn(px, y, pz), 'foliage');
          }
        }
      }
    }
  }
  // Exposed rocky granite curb-stones ringing base of the barrow hill
  for (let i = 0; i < 24; i += 1) {
    const ang = (i / 24) * Math.PI * 2;
    const kx = Math.round(cx + Math.cos(ang) * 57);
    const kz = Math.round(cz + Math.sin(ang) * 57);
    // Keep front portal causeway wide open
    if (kz > 106 && Math.abs(kx - cx) < 26) continue;
    fillBox(g, kx - 4, 2, kz - 4, kx + 4, 10 + (i % 4) * 2, kz + 4, graniteXY, 'stone');
    if (kz < cz || i % 3 === 0) {
      fillBox(g, kx - 3, 11 + (i % 4) * 2, kz - 3, kx + 3, 12 + (i % 4) * 2, kz + 3, snowFn, 'snow');
    }
  }

  // 3) Ring of 8 tilted carved dark-granite rune standing-stones circling outer barrow
  const stoneSpecs = [
    { ang: 0.78, h: 46, w: 11, th: 6, tilt: 4.5, seed: 301 },
    { ang: 2.36, h: 44, w: 10, th: 6, tilt: 3.8, seed: 307 },
    { ang: 3.05, h: 52, w: 12, th: 7, tilt: -3.2, seed: 311 },
    { ang: 3.88, h: 42, w: 10, th: 6, tilt: 5.0, seed: 317 },
    { ang: 4.71, h: 56, w: 13, th: 7, tilt: 2.8, seed: 331 },
    { ang: 5.52, h: 45, w: 11, th: 6, tilt: 4.2, seed: 337 },
    { ang: 0.08, h: 50, w: 12, th: 7, tilt: 3.6, seed: 347 },
    { ang: 1.05, h: 40, w: 10, th: 6, tilt: 4.0, seed: 353 },
  ];
  for (const st of stoneSpecs) {
    // Skip anything encroaching front doorway approach
    const bx = Math.round(cx + Math.cos(st.ang) * 63);
    const bz = Math.round(cz + Math.sin(st.ang) * 63);
    if (bz > 110 && Math.abs(bx - cx) < 28) continue;
    drawRuneStandingStone(
      g,
      bx,
      bz,
      st.h,
      st.w,
      st.th,
      Math.cos(st.ang),
      Math.sin(st.ang),
      st.tilt,
      graniteXY,
      snowFn,
      iceGlowFn,
      st.seed
    );
  }
  // Extra flanking standing sentinel stones well outside the entrance apron
  drawRuneStandingStone(g, 36, 128, 48, 12, 7, -0.5, 0.85, 3.5, graniteXY, snowFn, iceGlowFn, 401);
  drawRuneStandingStone(g, 120, 128, 46, 12, 7, 0.5, 0.85, 3.8, graniteXY, snowFn, iceGlowFn, 409);

  // 4) Massive Recessed Dark-Granite Trilithon Entrance (+Z) & Wing Revetments
  // Clear approach mouth before building proud monoliths
  clearRect(g, 52, 8, 96, 103, 56, 146);

  // Flanking battered monolith piers (left X = 46..62, right X = 93..109)
  for (let y = 6; y <= 56; y += 1) {
    const t = (y - 6) / 50;
    const lx0 = Math.round(46 + t * 2);
    const rx1 = Math.round(109 - t * 2);
    fillBox(g, lx0, y, 100, 62, y, 126, graniteXY, 'stone');
    fillBox(g, 93, y, 100, rx1, y, 126, graniteXY, 'stone');
  }
  // Colossal cyclopean cantilevered lintel block spanning both piers (Y = 54..69)
  fillBox(g, 38, 54, 98, 117, 69, 130, graniteXY, 'stone');
  fillBox(g, 42, 70, 100, 113, 73, 126, ashlarXZ, 'ashlar');
  // Sloped earthwork turf & snow backfill tucking lintel naturally into the circular barrow mound
  for (let z = 88; z <= 106; z += 1) {
    const t = (z - 88) / 18;
    const capY = Math.round(69 - t * 6);
    for (let x = 44; x <= 111; x += 1) {
      const dx = Math.abs(x - cx) / 34;
      if (dx > 1) continue;
      const topY = Math.round(capY - dx * dx * 12);
      if (topY > 52) {
        fillBox(g, x, 48, z, x, topY, z, (px, py, pz) => (py >= topY - 2 ? (hash2(px >> 2, pz >> 2, 2191) > 0.42 ? snowFn(px, py, pz) : turfFn(px, py, pz)) : soilFn(px, py, pz)), 'foliage');
        if (hash2(x >> 2, z >> 2, 2191) > 0.42) {
          g.set(x, topY, z, snowFn(x, topY, z), 'snow');
        }
      }
    }
  }
  // Natural feathered snow drift perched cleanly ON TOP of the ashlar cap (y = 74+)
  for (let x = 42; x <= 113; x += 1) {
    for (let z = 100; z <= 126; z += 1) {
      const edgeFade = Math.min((x - 41) / 8, (114 - x) / 8, (z - 99) / 5, (127 - z) / 5);
      const drift = Math.sin((x - 42) * 0.11 + z * 0.06) * 1.4 + (hash2(x >> 2, z >> 2, 2179) - 0.35) * 2.2;
      const h = Math.round(clamp(edgeFade, 0, 1) * (1.8 + drift));
      if (h >= 1) {
        fillBox(g, x, 74, z, x, 73 + h, z, snowFn, 'snow');
      }
    }
  }
  // Iron cramp brackets binding lintel corners to upright monolith piers
  for (const sx of [-1, 1]) {
    const bx = sx < 0 ? 48 : 104;
    fillBox(g, bx, 51, 126, bx + 3, 58, 128, forgedFn, 'forged_metal');
    fillBox(g, bx + 1, 52, 129, bx + 2, 57, 129, brassFn, 'brass');
  }

  // Carved glowing ice-blue Elder Futhark-inspired ward runes inlaid inside recessed lintel frieze
  clearRect(g, 45, 57, 130, 110, 66, 130);
  const glyphDefs = [
    [[0, 0, 0, 7], [-2, 6, 0, 4], [2, 6, 0, 4]],           // Algiz
    [[0, 0, 0, 7], [-3, 5, 0, 7], [3, 5, 0, 7]],           // Tiwaz
    [[-2, 0, -2, 4], [2, 0, 2, 4], [-2, 4, 0, 7], [2, 4, 0, 7]], // Othala
    [[-2, 7, 2, 4], [2, 4, -2, 3], [-2, 3, 2, 0]],         // Sowilo
    [[0, 0, 0, 7], [0, 6, 3, 4], [0, 3, 3, 1]],            // Ansuz
    [[0, 0, 0, 7], [-2, 6, 0, 4], [2, 6, 0, 4]],           // Algiz mirror
  ];
  glyphDefs.forEach((segs, idx) => {
    const gx = 52 + idx * 10;
    for (const [ax, ay, bx, by] of segs) {
      drawBeam6(g, gx + ax, 58 + ay, 128, gx + bx, 58 + by, 129, iceGlowFn, 'emissive_rune', 0, 0, 0);
    }
  });

  // Sloped cyclopean wing-walls retaining the barrow turf left and right of entry
  for (const side of [-1, 1]) {
    for (let step = 0; step < 18; step += 1) {
      const x = side < 0 ? 45 - step : 110 + step;
      const topY = Math.round(52 - step * 1.9);
      const zFront = Math.round(126 + Math.min(8, step * 0.45));
      fillBox(g, x, 2, 108, x, topY, zFront, graniteXY, 'stone');
      if (step % 2 === 0 && topY > 12) {
        fillBox(g, x, topY + 1, zFront - 4, x, topY + 2, zFront, snowFn, 'snow');
      }
    }
  }

  // Riveted iron & dark-timber bossed round shield reliefs mounted on piers & wing walls
  drawRoundShieldZ(g, 54, 34, 127, 6.2, ironFn, timberFn, brassFn, fabricFn, 0x8a2e28);
  drawRoundShieldZ(g, 101, 34, 127, 6.2, ironFn, timberFn, brassFn, fabricFn, 0x2b4d6e);
  drawRoundShieldZ(g, 36, 26, 131, 5.2, ironFn, timberFn, brassFn, fabricFn, 0x6b2a26);
  drawRoundShieldZ(g, 119, 26, 131, 5.2, ironFn, timberFn, brassFn, fabricFn, 0x26445f);

  // Heavy 2-vox-base icicles hanging cleanly along lintel overhang (outside clear doorway X = 63..92!)
  for (const [ix, len] of [[44, 10], [50, 14], [58, 9], [97, 11], [104, 15], [111, 8]]) {
    drawIcicle(g, ix, 54, 129, len, iceFn);
  }

  // 5) Interior Burial Chamber: Timber-Cribbed Passage, Warrior Bier & Ice-Ward Braziers
  fillBox(g, 48, 7, 46, 107, 7, 102, ashlarXZ, 'ashlar');
  clearRect(g, 50, 8, 48, 105, 44, 100);
  // Guarantee honest unobstructed doorway passage X = 63..92, Y = 8..53, Z = 98..151
  clearRect(g, 63, 8, 98, 92, 53, 151);

  // Heavy timber crib-beam portal ribs inside burial passage
  for (const rz of [96, 80, 62]) {
    fillBox(g, 50, 8, rz - 2, 53, 44, rz + 1, timberFn, 'timber');
    fillBox(g, 102, 8, rz - 2, 105, 44, rz + 1, timberFn, 'timber');
    fillBox(g, 50, 41, rz - 2, 105, 44, rz + 1, timberFn, 'timber');
  }
  // Low carved granite warrior's barrow bier straight ahead down portal sightline
  fillBox(g, 64, 8, 56, 91, 10, 74, graniteXY, 'stone');
  fillBox(g, 67, 11, 59, 88, 17, 71, ashlarXZ, 'ashlar');
  fillBox(g, 66, 18, 58, 89, 20, 72, graniteXY, 'stone');
  // Shield & forged-iron greatsword relief resting on warrior bier
  fillBox(g, 71, 21, 64, 84, 22, 66, forgedFn, 'forged_metal');
  fillBox(g, 74, 21, 61, 75, 22, 69, brassFn, 'brass');
  // Flanking glowing ice-blue rune tomb-ward braziers inside chamber & outer portal cheeks
  drawOfferingBowl(g, 57, 8, 86, graniteXY, 'stone', ironFn, 'iron', iceGlowFn, 3.0, 5);
  drawOfferingBowl(g, 98, 8, 86, graniteXY, 'stone', ironFn, 'iron', iceGlowFn, 3.0, 5);
  drawOfferingBowl(g, 54, 4, 134, graniteXY, 'stone', ironFn, 'iron', iceGlowFn, 2.8, 4);
  drawOfferingBowl(g, 101, 4, 134, graniteXY, 'stone', ironFn, 'iron', iceGlowFn, 2.8, 4);

  // 6) Summit Ancient Cairn Ring & Central Frost-Ward Monolith Obelisk (exact apex y = 111!)
  fillCylinder(g, cx, cz, 71, 75, 16, graniteXY, 'stone');
  fillCylinder(g, cx, cz, 75, 77, 13, snowFn, 'snow');
  // Tall weathered central summit monolith obelisk with icy ward rune vein
  for (let y = 74; y <= 111; y += 1) {
    const t = (y - 74) / 37;
    const hw = Math.max(2, Math.round(5.5 * (1 - t * 0.58)));
    fillBox(g, cx - hw, y, cz - hw, cx + hw, y, cz + hw, graniteXY, 'stone');
    if (y >= 82 && y <= 104) {
      fillBox(g, cx - 1, y, cz + hw - 1, cx, y, cz + hw, iceGlowFn, 'emissive_rune');
      fillBox(g, cx - 1, y, cz - hw, cx, y, cz - hw + 1, iceGlowFn, 'emissive_rune');
    }
  }
  // Summit crown cap stone (4x2x4 ensures exact 0.00% height drift at LOD1!)
  fillBox(g, cx - 2, 110, cz - 2, cx + 1, 111, cz + 1, ashlarXZ, 'ashlar');
  // Four leaning summit cairn marker slabs encircling central monolith
  for (const [ox, oz] of [[-12, -8], [12, -8], [-11, 10], [11, 10]]) {
    fillBox(g, cx + ox - 3, 72, cz + oz - 2, cx + ox + 3, 88, cz + oz + 2, graniteXY, 'stone');
    fillBox(g, cx + ox - 2, 89, cz + oz - 2, cx + ox + 2, 90, cz + oz + 2, snowFn, 'snow');
  }
  // Subtle frost icicle crossbars on summit lintel rock
  drawBeam6(g, cx - 12, 84, cz - 8, cx + 12, 84, cz - 8, timberFn, 'timber', 1, 1, 1);

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_causeway`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 2.2,
      maxZ: 3.7,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_portal_threshold`,
      minX: -0.75,
      maxX: 0.75,
      minZ: 0.9,
      maxZ: 2.25,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_burial_chamber`,
      minX: -1.4,
      maxX: 1.4,
      minZ: -1.5,
      maxZ: 1.1,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_summit_cairn_deck`,
      minX: -0.75,
      maxX: 0.75,
      minZ: -0.75,
      maxZ: 0.75,
      topY: 3.9,
      bottomY: 3.6,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'snow',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishTombHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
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
  name: '铁棘北境符石古冢',
  nameEn: 'Ironthorn Nordic Barrow Mound',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
