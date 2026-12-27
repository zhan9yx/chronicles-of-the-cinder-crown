/**
 * @file src/content/packs/buildings_civic/mythic_statues_and_hero_monuments/mon_silverwoods_antler_guardian_monolith.js
 * Silverwoods Antler Guardian Monolith (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.60m W x 9.60m H x 6.60m D -> 132 x 192 x 132 vox):
 * - Moss-bordered circular pale-marble stepped sanctuary dais with root-scroll curb stones,
 *   lush emerald fern beds, mossy pathway pavers, and carved front lantern stones
 * - Fluted moonstone monolith pedestal bearing recessed glowing jade sanctuary rune strips
 * - Serene sculpted hooded elven guardian in flowing pleated ivory-and-sage robes, sweeping
 *   gilded-bronze stag antlers, cradling aloft a glowing jade crescent forest-orb (`emissive_rune`)
 * - Four sweeping pale-birch living trunks curving upward into an intertwined cathedral arch
 *   crowned with airy emerald-and-silver birch canopy clusters and suspended glowing lantern pods
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBezierTube6,
  drawCapsule6,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishMonumentHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './monument_helpers.js';

export const entryId = 'mon_silverwoods_antler_guardian_monolith';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'brass',
  'silk',
  'fabric',
  'soil',
  'foliage',
  'emissive_rune',
]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `${entryId}_lower_moss_ring`,
    kind: 'sanctuary_step',
    walkable: true,
    topY: 0.25,
    bottomY: 0.0,
    minX: -3.2,
    maxX: 3.2,
    minZ: -3.2,
    maxZ: 3.2,
  }),
  Object.freeze({
    id: `${entryId}_mid_marble_ring`,
    kind: 'sanctuary_step',
    walkable: true,
    topY: 0.5,
    bottomY: 0.25,
    minX: -2.7,
    maxX: 2.7,
    minZ: -2.7,
    maxZ: 2.7,
  }),
  Object.freeze({
    id: `${entryId}_upper_sanctuary_dais`,
    kind: 'plaza_deck',
    walkable: true,
    topY: 0.8,
    bottomY: 0.5,
    minX: -2.15,
    maxX: 2.15,
    minZ: -2.15,
    maxZ: 2.15,
  }),
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  const dimX = 144;
  const dimY = 200;
  const dimZ = 144;
  const cx = 71.5;
  const cz = 71.5;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Silvan pale-marble, chalk-birch, moss-emerald & jade-orb palette
  const marbleBase = paint('ashlar', 0xe5e6e0, { plane: 'xz', courseH: 4, blockW: 12, blockD: 12, variance: 0.05 });
  const marbleWall = paint('plaster', 0xedece4, { variance: 0.05 });
  const marbleCool = paint('plaster', 0xd5dfd8, { variance: 0.05 });
  const mossStone = paint('ashlar', 0x6f7c72, { variance: 0.09 });
  const birchBark = (x, y, z) => {
    const base = paint('timber', 0xe8e5db, { plane: 'xy', variance: 0.05 })(x, y, z);
    const band = (y + Math.floor(Math.sin(x * 0.22 + z * 0.19) * 1.4)) % 11;
    const isLenticel = band === 0 && hash3(x >> 1, y, z >> 1, 59) > 0.36;
    return isLenticel ? 0x45403a : base;
  };
  const birchEndgrain = paint('endgrain', 0xc9be9f, { variance: 0.07 });
  const elvenSilk = paint('silk', 0xd3e0d8, { variance: 0.06 });
  const sageFabric = paint('silk', 0x4f7865, { variance: 0.07 });
  const gildedBronze = paint('metal', 0xd6b462, { variance: 0.07 });
  const soilFn = makeToneNoise(0x3f3728, 0x564631, 37, 2);
  const mossFn = makeToneNoise(0x2f5e34, 0x5c9648, 71, 2);
  const canopyBright = makeToneNoise(0x4b8744, 0x99c462, 107, 2);
  const canopyDeep = makeToneNoise(0x244d2a, 0x3f7539, 131, 2);
  const jadeGlow = (x, y, z) => lerpColorHex(0x18b878, 0x8efcd0, Math.min(1, 0.35 + hash3(x, y, z, 29) * 0.45 + Math.sin(y * 0.3) * 0.2));

  // =========================================================================
  // 1. Moss-Bordered Pale-Marble Stepped Forest Sanctuary Dais (y = 0..15)
  // =========================================================================
  // Tier 1 (y = 0..4)
  fillCylinder(g, cx, cz, 0, 2, 65, (x, y, z) => tintHeight(mossStone(x, y, z), y, 0, 4, 0.84, 1.0), 'stone');
  fillCylinder(g, cx, cz, 3, 4, 64, (x, y, z) => {
    const d = Math.hypot(x - cx, z - cz);
    return d > 61 ? marbleWall(x, y, z) : marbleBase(x, y, z);
  }, 'ashlar');
  // Outer moss & soil border ring around Tier 1
  fillCylinder(g, cx, cz, 4, 4, 63.5, soilFn, 'soil', 58.0);
  for (let z = 6; z <= 137; z += 1) {
    for (let x = 6; x <= 137; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx, dz);
      // Leave clean front (+Z) ceremonial entry stone path open
      if (dz > 44 && Math.abs(dx) < 12) continue;
      if (d >= 57.5 && d <= 63.5) {
        const h = hash2(x, z, 113);
        const mh = h > 0.72 ? 3 : h > 0.35 ? 2 : 1;
        for (let dy = 1; dy <= mh; dy += 1) {
          g.set(x, 4 + dy, z, dy === mh && h > 0.86 ? canopyBright(x, 4 + dy, z) : mossFn(x, 4 + dy, z), 'foliage');
        }
      }
    }
  }

  // Tier 2 (y = 5..9)
  fillCylinder(g, cx, cz, 5, 7, 54, (x, y, z) => tintHeight(marbleCool(x, y, z), y, 5, 9, 0.89, 1.02), 'plaster');
  fillCylinder(g, cx, cz, 8, 9, 53, marbleBase, 'ashlar');
  // Inlaid jade-bronze radial leaf ribs on Tier 2 deck
  for (let z = 18; z <= 125; z += 1) {
    for (let x = 18; x <= 125; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx, dz);
      if (d < 42 || d > 51) continue;
      const ang = Math.atan2(dz, dx);
      if (Math.abs(Math.sin(ang * 4)) < 0.036) {
        g.set(x, 9, z, gildedBronze(x, 9, z), 'brass');
      }
    }
  }

  // Tier 3 (y = 10..15)
  fillCylinder(g, cx, cz, 10, 12, 43, (x, y, z) => tintHeight(marbleWall(x, y, z), y, 10, 15, 0.9, 1.03), 'plaster');
  fillCylinder(g, cx, cz, 13, 15, 42, marbleBase, 'ashlar');
  // Pale marble stepped coping ring
  fillCylinder(g, cx, cz, 15, 15, 42.5, marbleWall, 'plaster', 39.5);

  // Recessed front ceremonial stone steps (+Z)
  fillBox(g, 58, 0, 122, 85, 4, 137, marbleBase, 'ashlar');
  fillBox(g, 60, 5, 114, 83, 9, 126, marbleBase, 'ashlar');
  fillBox(g, 62, 10, 106, 81, 15, 118, marbleBase, 'ashlar');
  // Carved front sanctuary lantern-stones flanking steps
  for (const sx of [53, 90]) {
    fillBox(g, sx - 2, 0, 125, sx + 2, 11, 130, mossStone, 'stone');
    fillBox(g, sx - 3, 12, 124, sx + 3, 13, 131, marbleWall, 'plaster');
    fillBox(g, sx - 1, 14, 126, sx + 1, 17, 129, jadeGlow, 'emissive_rune');
    fillBox(g, sx - 2, 18, 125, sx + 2, 19, 130, gildedBronze, 'brass');
    fillBox(g, sx - 1, 20, 126, sx + 1, 21, 129, marbleWall, 'plaster');
  }

  // Exact even-odd aligned footprint pins guaranteeing 0.00% drift & minY === 0
  pinFootprintBounds(g, 6, 137, 6, 137, cx, cz, mossStone, 'stone');

  // =========================================================================
  // 2. Carved Pale-Marble Monolith Pedestal with Glowing Jade Runes (y = 16..47)
  // =========================================================================
  fillCylinder(g, cx, cz, 16, 20, 26, mossStone, 'stone');
  fillCylinder(g, cx, cz, 21, 23, 24, marbleCool, 'plaster');
  // Tapered fluted lotus-marble monolith drum
  for (let y = 24; y <= 41; y += 1) {
    const t = (y - 24) / 17;
    const rad = 20 - Math.sin(t * Math.PI) * 2.2;
    for (let z = 48; z <= 95; z += 1) {
      for (let x = 48; x <= 95; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const flute = Math.max(0, Math.cos(ang * 8)) * 0.85;
        if (d > rad - flute) continue;
        const col = Math.abs(Math.cos(ang * 4)) > 0.94 && y >= 27 && y <= 38
          ? gildedBronze(x, y, z)
          : marbleWall(x, y, z);
        const mat = Math.abs(Math.cos(ang * 4)) > 0.94 && y >= 27 && y <= 38 ? 'brass' : 'plaster';
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Four recessed vertical glowing jade rune strips on cardinal pedestal faces (2-vox wide for LOD1!)
  for (const [rx0, rx1, rz0, rz1] of [
    [70, 73, 88, 91],
    [70, 73, 52, 55],
    [88, 91, 70, 73],
    [52, 55, 70, 73],
  ]) {
    fillBox(g, rx0, 26, rz0, rx1, 39, rz1, jadeGlow, 'emissive_rune');
  }
  // Flared carved lotus capital supporting the guardian (y = 42..48)
  fillCylinder(g, cx, cz, 42, 43, 21, gildedBronze, 'brass');
  fillCylinder(g, cx, cz, 44, 46, 23, marbleWall, 'plaster');
  fillCylinder(g, cx, cz, 47, 48, 21, marbleBase, 'ashlar');
  // Subtle mossy pockets creeping around pedestal root base
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + 0.3;
    const mx = cx + Math.cos(ang) * 25;
    const mz = cz + Math.sin(ang) * 25;
    fillEllipsoid(g, mx, 17, mz, 5.2, 3.0, 4.4, mossFn, 'foliage');
  }

  // =========================================================================
  // 3. Serene Hooded Elven Guardian Statue (y = 49..158, facing +Z)
  // =========================================================================
  // Flowing layered sculpted robes with sinusoidal vertical drapery pleats
  for (let y = 49; y <= 107; y += 1) {
    const t = (y - 49) / 58;
    const rX = 16.5 * (1 - t * 0.44) + Math.pow(1 - t, 2) * 3.0;
    const rZ = 14.0 * (1 - t * 0.46) + Math.pow(1 - t, 2) * 2.4;
    for (let z = 52; z <= 91; z += 1) {
      for (let x = 50; x <= 93; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const pleat = Math.sin(ang * 10 + t * 1.4) * (1.25 * (1 - t * 0.4));
        const nd = Math.hypot(dx / (rX + pleat), dz / (rZ + pleat * 0.8));
        if (nd > 1.0) continue;
        // Center front ceremonial sage-emerald stole panel descending down robe front
        const isFrontStole = dz > 4 && Math.abs(dx) <= 4.0;
        const isBorder = dz > 4 && Math.abs(Math.abs(dx) - 4.4) < 1.1;
        const col = isBorder
          ? gildedBronze(x, y, z)
          : isFrontStole
            ? sageFabric(x, y, z)
            : shadeColorHex(elvenSilk(x, y, z), 0.94 + Math.sin(ang * 10) * 0.08);
        const mat = isBorder ? 'brass' : isFrontStole ? 'fabric' : 'silk';
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Ornate gilded leaf-shaped waist belt & clasp
  fillCylinder(g, cx, cz, 94, 97, 10.6, gildedBronze, 'brass');
  fillEllipsoid(g, cx, 95.5, cz + 10.4, 3.0, 2.8, 1.8, jadeGlow, 'emissive_rune');

  // Sculpted torso, layered silvan leaf shoulder mantle & draped bell sleeves
  drawCapsule6(g, [cx, 97, cz], [cx, 118, cz], 9.4, 11.2, elvenSilk, 'silk', 1.0, 0.72);
  // Overlapping leaf-sculpted sage mantle over shoulders and back
  for (const side of [-1, 1]) {
    fillEllipsoid(g, cx + side * 9.8, 116, cz - 0.5, 6.2, 4.4, 6.8, sageFabric, 'fabric');
    fillEllipsoid(g, cx + side * 12.2, 113, cz - 0.5, 4.0, 3.2, 4.6, gildedBronze, 'brass');
  }
  // Flowing carved mantle cascading gracefully down back (-Z)
  for (let i = -3; i <= 3; i += 1) {
    drawBezierTube6(
      g,
      [cx + i * 2.5, 117, cz - 5.5],
      [cx + i * 3.0, 101, cz - 9.0],
      [cx + i * 3.4, 80, cz - 10.5],
      [cx + i * 3.6, 56, cz - 13.0],
      2.2,
      2.8,
      Math.abs(i) === 3 ? gildedBronze : sageFabric,
      Math.abs(i) === 3 ? 'brass' : 'fabric',
      18
    );
  }

  // Serene raised arms cradling the glowing jade crescent forest-orb overhead!
  for (const side of [-1, 1]) {
    const sh = [cx + side * 11.5, 115, cz + 0.5];
    const el = [cx + side * 16.5, 121, cz + 6.5];
    const wr = [cx + side * 10.5, 138, cz + 9.0];
    drawCapsule6(g, sh, el, 3.8, 3.2, elvenSilk, 'silk');
    drawCapsule6(g, el, wr, 3.2, 2.3, elvenSilk, 'silk');
    // Graceful hanging wide bell-sleeve drapes anchored solidly down into waist robes (classic monumental stability!)
    drawBezierTube6(g, [el[0], el[1] - 1, el[2]], [el[0] - side * 1.0, 108, el[2] - 1.5], [cx + side * 12.5, 98, cz + 2.5], [cx + side * 10.5, 90, cz + 1.5], 3.0, 2.0, sageFabric, 'fabric', 14);
    // Open sculpted cradling hands holding golden orb cradle rings
    fillEllipsoid(g, wr[0], wr[1] + 2.0, wr[2], 2.5, 3.0, 2.4, marbleWall, 'plaster');
    drawLine6(g, wr[0], wr[1] + 2.0, wr[2], cx + side * 7.8, 143, cz + 8.5, gildedBronze, 'brass', 1.35);
  }

  // Serene sculpted pale-marble elven head & deep overhanging hooded cowl
  fillCylinder(g, cx, cz + 1.0, 119, 123, 4.2, marbleWall, 'plaster'); // slender neck
  fillEllipsoid(g, cx, 128.5, cz + 2.8, 4.8, 6.2, 5.2, marbleWall, 'plaster'); // serene face oval
  // Delicate sculpted nose bridge, brow ridge & serene soft jade eye accents
  fillBox(g, 71, 126, 78, 72, 130, 80, marbleCool, 'plaster');
  fillBox(g, 69, 130, 77, 74, 131, 79, marbleCool, 'plaster');
  fillBox(g, 69, 128, 78, 70, 129, 79, jadeGlow, 'emissive_rune');
  fillBox(g, 73, 128, 78, 74, 129, 79, jadeGlow, 'emissive_rune');
  // Braided hair locks resting over front shoulders
  for (const side of [-1, 1]) {
    drawBezierTube6(g, [cx + side * 4.6, 126, cz + 3.0], [cx + side * 5.8, 120, cz + 5.2], [cx + side * 6.0, 113, cz + 6.2], [cx + side * 5.4, 106, cz + 6.5], 1.7, 1.3, marbleCool, 'plaster', 12);
  }
  // Sculpted overhanging elven pointed hood cowl (leaves serene face clearly open!)
  for (let y = 120; y <= 140; y += 1) {
    const t = (y - 120) / 20;
    const rx = 7.9 - t * 2.5;
    const rz = 8.4 - t * 2.2;
    const centerZ = cz - 0.8 - t * 2.8;
    for (let z = Math.floor(centerZ - rz); z <= Math.ceil(centerZ + rz); z += 1) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const dx = x - cx;
        const dz = z - centerZ;
        // Wide open front oval cavity framing serene visage
        if (dz > 1.4 && y < 135 && Math.abs(dx) < 5.0) continue;
        const nd = Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz));
        if (nd > 1.0) continue;
        const isTrim = dz > 0.8 && nd > 0.72;
        g.set(x, y, z, isTrim ? gildedBronze(x, y, z) : sageFabric(x, y, z), isTrim ? 'brass' : 'fabric');
      }
    }
  }
  // Flowing pointed hood tail behind head
  drawBezierTube6(g, [cx, 136, cz - 5.0], [cx, 133, cz - 10.0], [cx, 124, cz - 11.5], [cx, 115, cz - 8.0], 3.2, 1.6, sageFabric, 'fabric', 14);

  // Sweeping gilded-bronze Stag Antlers rising majestically from hood brow-diadem (2-vox+ thick!)
  for (const side of [-1, 1]) {
    drawBezierTube6(
      g,
      [cx + side * 4.5, 134, cz + 2.0],
      [cx + side * 12.0, 142, cz + 1.0],
      [cx + side * 20.0, 154, cz - 1.0],
      [cx + side * 23.0, 166, cz - 3.0],
      2.1,
      1.3,
      gildedBronze,
      'brass',
      18
    );
    // Secondary forward & upward crown tines
    drawBezierTube6(g, [cx + side * 11.5, 142, cz + 1.0], [cx + side * 13.5, 149, cz + 4.0], [cx + side * 14.5, 156, cz + 5.5], [cx + side * 13.5, 161, cz + 6.0], 1.5, 1.1, gildedBronze, 'brass', 12);
    drawBezierTube6(g, [cx + side * 17.5, 151, cz - 0.5], [cx + side * 23.0, 153, cz + 1.5], [cx + side * 26.5, 158, cz + 2.0], [cx + side * 27.5, 162, cz + 1.0], 1.4, 1.1, gildedBronze, 'brass', 12);
    drawBezierTube6(g, [cx + side * 19.5, 156, cz - 1.5], [cx + side * 17.5, 163, cz - 2.0], [cx + side * 16.5, 168, cz - 2.0], [cx + side * 15.5, 171, cz - 2.0], 1.35, 1.05, gildedBronze, 'brass', 10);
  }

  // Glowing Jade Crescent Forest-Orb held aloft inside filigree gilded-brass halo ring!
  const orbY = 148;
  const orbZ = cz + 8.5;
  // Filigree outer brass ring connecting solidly to guardian's cradling hands
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const ox = Math.round(cx + Math.cos(rad) * 10.2);
    const oy = Math.round(orbY + Math.sin(rad) * 10.2);
    fillBox(g, ox - 1, oy - 1, Math.round(orbZ) - 1, ox, oy, Math.round(orbZ), gildedBronze, 'brass');
  }
  // Luminous inner jade crescent (thick & radiant for LOD1 survival!)
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const dOuter = Math.hypot(dx, dy);
      const dCut = Math.hypot(dx, dy - 3.6);
      if (dOuter <= 8.2 && dCut >= 4.4) {
        const px = Math.round(cx + dx);
        const py = Math.round(orbY + dy);
        fillBox(g, px, py, Math.round(orbZ) - 1, px, py, Math.round(orbZ) + 1, jadeGlow, 'emissive_rune');
      }
    }
  }
  // Radiant jade moon-heart sphere suspended inside crescent horns via golden stem
  drawLine6(g, cx, orbY - 8, orbZ, cx, orbY + 2, orbZ, gildedBronze, 'brass', 1.15);
  fillEllipsoid(g, cx, orbY + 1.5, orbZ, 3.2, 3.2, 3.0, (x, y, z) => lerpColorHex(0x88ffd2, 0xe8fff5, 0.55), 'emissive_rune');

  // =========================================================================
  // 4. Arched Pale-Birch Living Branches & Canopy Mandorla (y = 14..191)
  // =========================================================================
  // 4 curving pale-birch living trunks forming a deeper 3D cathedral arbor around the guardian
  const archSpecs = [
    { x0: 33, z0: 66, c1x: 19, c1z: 65, c2x: 24, c2z: 61, x3: cx, z3: 60, y3: 186, r0: 4.5, r1: 2.8 },
    { x0: 110, z0: 66, c1x: 124, c1z: 65, c2x: 119, c2z: 61, x3: cx, z3: 60, y3: 186, r0: 4.5, r1: 2.8 },
    { x0: 44, z0: 42, c1x: 28, c1z: 36, c2x: 34, c2z: 42, x3: cx, z3: 55, y3: 179, r0: 3.8, r1: 2.3 },
    { x0: 99, z0: 42, c1x: 115, c1z: 36, c2x: 109, c2z: 42, x3: cx, z3: 55, y3: 179, r0: 3.8, r1: 2.3 },
  ];
  for (const a of archSpecs) {
    // Grounded flared root buttresses welding trunk into marble dais
    drawCapsule6(g, [a.x0, 12, a.z0], [a.x0 + (a.x0 < cx ? -6 : 6), 14, a.z0 + 5], 3.2, 1.8, birchBark, 'timber');
    drawCapsule6(g, [a.x0, 12, a.z0], [a.x0 + (a.x0 < cx ? 5 : -5), 14, a.z0 - 5], 3.0, 1.8, birchBark, 'timber');
    // Main soaring sweeping birch trunk arch
    drawBezierTube6(
      g,
      [a.x0, 14, a.z0],
      [a.c1x, 82, a.c1z],
      [a.c2x, 154, a.c2z],
      [a.x3, a.y3, a.z3],
      a.r0,
      a.r1,
      birchBark,
      'timber',
      30
    );
  }
  // Exposed birch endgrain medallion cut-branch knobs near mid-trunks for authentic botanical detail
  for (const side of [-1, 1]) {
    fillEllipsoid(g, cx + side * 46, 76, 65, 2.2, 2.4, 2.4, birchEndgrain, 'endgrain');
    fillEllipsoid(g, cx + side * 44, 118, 63, 1.8, 2.0, 2.0, birchEndgrain, 'endgrain');
  }
  // Intertwining zenith cross-brace connecting arch to glowing jade crescent orb crest
  drawLine6(g, cx, 185, 60, cx, 158, orbZ, gildedBronze, 'brass', 1.25);

  // Two hanging glowing jade lantern-seed pods suspended cleanly from arch shoulders
  for (const side of [-1, 1]) {
    const px = cx + side * 34;
    const py = 128;
    const pz = 62;
    drawLine6(g, px, 145, 61, px, py + 4, pz, birchBark, 'timber', 1.0);
    fillEllipsoid(g, px, py, pz, 2.8, 4.0, 2.8, jadeGlow, 'emissive_rune');
    fillEllipsoid(g, px, py + 3.2, pz, 3.0, 1.5, 3.0, gildedBronze, 'brass');
  }

  // Smoothly scalloped 6-connected emerald-and-silver birch foliage (zero disconnected leaf speckles!)
  const canopyClusters = [
    [32, 134, 59, 13, 8, 10, canopyDeep],
    [24, 145, 61, 10, 7, 9, canopyBright],
    [111, 134, 59, 13, 8, 10, canopyDeep],
    [119, 145, 61, 10, 7, 9, canopyBright],
    [47, 166, 58, 12, 7, 10, canopyDeep],
    [96, 166, 58, 12, 7, 10, canopyDeep],
    [cx, 182, 58, 15, 7, 11, canopyBright],
    [cx - 10, 177, 56, 10, 6, 9, canopyDeep],
    [cx + 10, 177, 56, 10, 6, 9, canopyDeep],
  ];
  for (const [fx, fy, fz, rx, ry, rz, fn] of canopyClusters) {
    for (let dy = -Math.ceil(ry + 1); dy <= Math.ceil(ry + 1); dy += 1) {
      for (let dz = -Math.ceil(rz + 1); dz <= Math.ceil(rz + 1); dz += 1) {
        for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx += 1) {
          const x = Math.round(fx + dx);
          const y = Math.round(fy + dy);
          const z = Math.round(fz + dz);
          if (!g.inBounds(x, y, z)) continue;
          const scallop = 0.14 * Math.sin(dx * 0.45 + dz * 0.35) * Math.cos(dy * 0.55);
          const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz) + scallop;
          if (nd > 1.0) continue;
          const col = dy > ry * 0.25 ? canopyBright(x, y, z) : fn(x, y, z);
          g.set(x, y, z, col, 'foliage');
        }
      }
    }
  }

  // Exact even-odd crown pinnacle cap ending at odd y = 191 (9.60m!)
  fillBox(g, 70, 184, 59, 73, 191, 60, birchBark, 'timber');
  fillBox(g, 70, 190, 59, 73, 191, 60, canopyBright, 'foliage');

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishMonumentHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
  });
}
