/**
 * @file src/content/packs/buildings_rural/steppe_clan_and_prairie_camps/stp_windscar_ovoo_cairn_archway.js
 * Windscar Ovoo Cairn Archway (`steppe_windgrass_plateau`, `neutral_steppe_nomad_khanate`).
 *
 * Sculpted at VS = 0.05m (6.00m W x 5.40m H x 4.80m D):
 * - Sacred stacked granite-and-sandstone steppe traveler ovoo cairn twin-mound archway
 *   with honest unobstructed central passage (1.40m clear width x 2.30m clear height)
 * - Rising stepped sandstone-slab arch lintel & crowning central sacred cairn spire with sky-god stele
 * - Encircling tall ceremonial nomad spear-poles radiating outward from cairn shoulders
 * - Graceful 2-vox thick 6-connected catenary swags & downwind fluttering tails of
 *   azure, crimson, saffron-gold & ivory silk `khatag` prayer streamers
 * - Twin dramatic curved bleached argali ram horns (`ashlar` bone spirals) mounted on archway piers
 *   & central offering stele above the radiant glowing amber offering hearth (`emissive_rune`)
 * - Sparse wind-hardy steppe sage-moss tufts tucked cleanly into leeward stone crevices
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  drawFlutterStreamer6,
  drawLine6,
  drawPolylineTapered6,
  drawRibbonCatenary6,
  finishSteppeHandle,
  hash2,
  hash3,
  makeSteppePalettes,
  pinSteppeFootprint,
} from './steppe_helpers.js';

export const entryId = 'stp_windscar_ovoo_cairn_archway';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'steppe_windgrass_plateau';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'fabric',
  'silk',
  'fur',
  'brass',
  'iron',
  'sand',
  'foliage',
  'emissive_rune',
]);

function drawStackedCairnMound(g, mx, mz, baseY, baseR, topY, p, seed) {
  // Organic stacked flat slabs alternating warm buff sandstone & cool grey river granite
  const h = topY - baseY;
  const slabs = Math.max(5, Math.floor(h / 4));
  for (let i = 0; i < slabs; i += 1) {
    const t = i / Math.max(1, slabs - 1);
    const y0 = baseY + Math.floor(t * (h - 3));
    const y1 = Math.min(topY, y0 + 3 + (i % 2));
    const r = baseR * (1 - t * 0.62) + (hash2(i, seed, 601) - 0.45) * 1.4;
    const ox = Math.round((hash2(i, seed, 607) - 0.5) * 2.0);
    const oz = Math.round((hash2(i, seed, 613) - 0.5) * 2.0);
    const useSandstone = (i + seed) % 2 === 0;
    const fn = useSandstone ? p.sandstoneRaw : p.graniteRaw;
    const mat = useSandstone ? 'ashlar' : 'stone';
    const lim = Math.ceil(r + 1);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const wob = 1.0 + Math.sin(Math.atan2(dz, dx) * 3 + i + seed) * 0.14;
        if (Math.hypot(dx, dz) > r * wob) continue;
        for (let y = y0; y <= y1; y += 1) {
          g.set(mx + ox + dx, y, mz + oz + dz, fn(mx + ox + dx, y, mz + oz + dz), mat);
        }
      }
    }
  }
}

function drawCurvedRamHornPair(g, hx, hy, hz, faceSignZ, spreadScale, p) {
  // Monumental curved ribbed bleached argali ram horns spiraling outward & forward
  for (const sx of [-1, 1]) {
    const pts = [
      [hx + sx * 2.0, hy, hz],
      [hx + sx * (5.5 * spreadScale), hy + 4.0 * spreadScale, hz + faceSignZ * 1.5],
      [hx + sx * (9.5 * spreadScale), hy + 3.0 * spreadScale, hz + faceSignZ * 3.0],
      [hx + sx * (11.5 * spreadScale), hy - 2.0 * spreadScale, hz + faceSignZ * 3.5],
      [hx + sx * (9.2 * spreadScale), hy - 5.2 * spreadScale, hz + faceSignZ * 4.5],
      [hx + sx * (12.2 * spreadScale), hy - 6.0 * spreadScale, hz + faceSignZ * 6.0],
    ];
    const radii = [2.1, 1.9, 1.65, 1.35, 1.1, 0.85];
    drawPolylineTapered6(g, pts, radii, (x, y, z) => {
      const band = Math.sin(x * 0.9 + y * 0.6) > 0.25 ? 1.0 : 0.82;
      return shadeColorHex(p.bleachedBone(x, y, z), band);
    }, 'ashlar');
  }
  // Bleached steppe ram skull shield boss grounding horn bases seamlessly
  g.ellipsoid(hx, hy - 1, hz + faceSignZ * 1, 3.2, 3.8, 2.2, p.bleachedBone, 'ashlar');
  g.box(hx - 1, hy - 4, hz + faceSignZ * 2, hx + 1, hy - 2, hz + faceSignZ * 3, p.ironDark, 'iron');
}

function drawSpearPole(g, x0, y0, z0, x1, y1, z1, p) {
  drawLine6(g, x0, y0, z0, x1, y1, z1, p.cedarDark, 'timber', 1.15);
  // Ferrule collar & hammered iron spearhead tip
  g.box(Math.round(x1) - 1, Math.round(y1) - 4, Math.round(z1) - 1, Math.round(x1) + 1, Math.round(y1) - 3, Math.round(z1) + 1, p.brassGold, 'brass');
  g.box(Math.round(x1) - 1, Math.round(y1) - 2, Math.round(z1) - 1, Math.round(x1) + 1, Math.round(y1) + 3, Math.round(z1) + 1, p.ironDark, 'iron');
  const at = (t) => [
    Math.round(x0 + (x1 - x0) * t),
    Math.round(y0 + (y1 - y0) * t),
    Math.round(z0 + (z1 - z0) * t),
  ];
  return { tip: at(0.90), lower: at(0.76), base: [x0, y0, z0], top: [x1, y1, z1] };
}

function drawSageTuft(g, tx, baseY, tz, p, seed) {
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 2.8) continue;
      const h = Math.max(1, Math.round((1 - d / 3.4) * 3 + hash3(dx, seed, dz, 631) * 1.4));
      for (let y = 0; y <= h; y += 1) {
        g.set(tx + dx, baseY + y, tz + dz, p.sageFoliage(tx + dx, baseY + y, tz + dz), 'foliage');
      }
    }
  }
}

function buildGrid() {
  const dimX = 128;
  const dimY = 112;
  const dimZ = 104;
  const cx = 64;
  const cz = 52;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // X: [4..123] = 120 vox = 6.00m, Y: [0..107] = 108 vox = 5.40m, Z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 123;
  const zMin = 4;
  const zMax = 99;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const p = makeSteppePalettes(619);

  const passHalfW = 14; // 28 vox = 1.40m clear pilgrim archway passage (>= 0.95m!)
  const archTopY = 48;  // y = 2..48 => 46 vox = 2.30m clear headroom!

  // 1. Wind-Swept Prairie Sand & Flagstone Pilgrim Ring Apron (y = 0..2)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx / 58, dz / 46);
      const inPath = Math.abs(dx) <= 18 && z >= zMin + 1 && z <= zMax - 1;
      if (d > 1.0 && !inPath) continue;
      const isRingFlag = Math.hypot(dx, dz) < 42 && (Math.hypot(dx, dz) > 22 || inPath);
      g.set(x, 0, z, p.graniteRaw(x, 0, z), 'stone');
      g.set(x, 1, z, isRingFlag ? p.graniteXZ(x, 1, z) : p.steppeSand(x, 1, z), isRingFlag ? 'stone' : 'sand');
    }
  }
  pinSteppeFootprint(g, xMin, xMax, zMin, zMax, cx, cz, p.graniteRaw, 'stone');

  // 2. Monumental Twin Flanking Stacked Granite & Sandstone Ovoo Cairn Mounds
  drawStackedCairnMound(g, cx - 32, cz, 1, 19, 54, p, 11);
  drawStackedCairnMound(g, cx + 32, cz, 1, 19, 56, p, 23);
  // Secondary shoulder cairn buttresses grounding flank width gracefully
  drawStackedCairnMound(g, cx - 45, cz + 6, 1, 11, 24, p, 37);
  drawStackedCairnMound(g, cx + 45, cz - 4, 1, 11, 26, p, 43);

  // Dressed sandstone arch piers framing unobstructed 1.40m pilgrim walkway!
  for (const sx of [-1, 1]) {
    const px = cx + sx * (passHalfW + 5);
    g.box(px - 4, 1, cz - 9, px + 4, 46, cz + 9, p.sandstoneXY, 'ashlar');
    g.box(px - 5, 1, cz - 10, px + 5, 8, cz + 10, p.graniteXZ, 'stone');
    g.box(px - 5, 44, cz - 10, px + 5, 47, cz + 10, p.sandstoneRaw, 'ashlar');
    // Subtle carved bronze prayer ring inset on pier cheek
    g.box(px - sx * 4, 24, cz - 2, px - sx * 4, 30, cz + 2, p.brassAged, 'brass');
  }

  // 3. Stepped Sandstone-Slab Archway Bridge & Crowning Sacred Central Ovoo Cairn Spire (y = 46..98)
  // Unobstructed archway ceiling curve!
  for (let x = cx - 30; x <= cx + 30; x += 1) {
    const t = Math.abs(x - cx) / 30;
    const archY = archTopY + Math.round(Math.cos(Math.min(1, t) * Math.PI * 0.5) * 6);
    g.box(x, archY, cz - 11, x, archY + 6, cz + 11, p.sandstoneXY, 'ashlar');
    if (Math.abs(x - cx) <= 18) {
      g.box(x, archY + 7, cz - 12, x, archY + 9, cz + 12, p.graniteRaw, 'stone');
    }
  }
  // Ensure the central 28-vox (1.40m) pilgrim passage is 100% clear from +Z to -Z!
  g.clearBox(cx - passHalfW, 2, cz - 16, cx + passHalfW, archTopY - 1, cz + 16);

  // Monumental central stacked sacred ovoo cairn spire crowning arch bridge!
  drawStackedCairnMound(g, cx, cz, 56, 20, 88, p, 53);
  // Carved sky-god monolith tablet stele inset into upper central cairn facing +Z
  g.box(cx - 5, 58, cz + 9, cx + 5, 76, cz + 13, p.sandstoneXY, 'ashlar');
  g.box(cx - 3, 61, cz + 13, cx + 3, 73, cz + 13, p.brassGold, 'brass');
  g.box(cx - 1, 63, cz + 13, cx + 1, 71, cz + 13, p.emberGlow, 'emissive_rune');
  // Grand central bronze-tipped sacred ovoo pole rising to exact yMax = 107 (5.40m!)
  g.box(cx - 2, 85, cz - 2, cx + 2, 98, cz + 2, p.cedarDark, 'timber');
  g.box(cx - 3, 98, cz - 3, cx + 3, 100, cz + 3, p.brassGold, 'brass');
  g.box(cx - 1, 101, cz - 1, cx + 1, 107, cz + 1, p.brassGold, 'brass'); // exact y = 107 = 5.40m!
  // Small continuous 6-connected circular bronze halo ring near spire crown
  let prevHalo = null;
  for (let i = 0; i <= 20; i += 1) {
    const a = (i / 20) * Math.PI * 2;
    const hx = cx + Math.cos(a) * 5.2;
    const hy = 99 + Math.sin(a) * 5.2;
    if (prevHalo) {
      drawLine6(g, prevHalo[0], prevHalo[1], cz, hx, hy, cz, p.brassAged, 'brass', 0.9);
    }
    prevHalo = [hx, hy];
  }

  // 4. Twin Sets of Bleached Argali Steppe Ram Horns (`ashlar` sculpted spirals)
  // Flanking front archway pier bosses seated solidly into boulder shoulders
  drawCurvedRamHornPair(g, cx - 28, 32, cz + 12, 1, 0.90, p);
  drawCurvedRamHornPair(g, cx + 28, 32, cz + 12, 1, 0.90, p);
  // Hero giant bleached ram horn crown seated flush against front sandstone arch keystone
  g.box(cx - 5, 52, cz + 9, cx + 5, 62, cz + 13, p.sandstoneRaw, 'ashlar');
  drawCurvedRamHornPair(g, cx, 57, cz + 12, 1, 1.10, p);

  // 5. Glowing Amber Offering Hearth Bowls (`emissive_rune`)
  // Recessed glowing pilgrim offering hearth directly visible through rear edge of central archway!
  const altarZ = cz - 28;
  g.box(cx - 10, 1, altarZ - 8, cx + 10, 6, altarZ + 8, p.graniteXZ, 'stone');
  g.box(cx - 8, 7, altarZ - 6, cx + 8, 12, altarZ + 6, p.sandstoneXY, 'ashlar');
  g.box(cx - 9, 12, altarZ - 7, cx + 9, 13, altarZ + 7, p.brassAged, 'brass');
  g.ellipsoid(cx, 14, altarZ, 5.8, 2.6, 5.2, p.emberGlow, 'emissive_rune');
  g.ellipsoid(cx, 16, altarZ, 3.2, 2.0, 3.0, (x, y, z) => (y > 16 ? 0xffe490 : p.emberGlow(x, y, z)), 'emissive_rune');
  // Twin smaller brass-rimmed amber offering braziers flanking front archway entry plinths
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 24;
    const bz = cz + 28;
    g.box(bx - 5, 1, bz - 5, bx + 5, 7, bz + 5, p.graniteRaw, 'stone');
    g.box(bx - 6, 8, bz - 6, bx + 6, 9, bz + 6, p.brassAged, 'brass');
    g.ellipsoid(bx, 11, bz, 3.8, 2.4, 3.8, p.emberGlow, 'emissive_rune');
  }

  // 6. Encircling Ceremonial Nomad Spear-Poles & 2-Vox Silk Khatag Prayer Streamers!
  const poles = [
    drawSpearPole(g, cx - 34, 42, cz + 6, cx - 47, 84, cz + 14, p),
    drawSpearPole(g, cx - 26, 46, cz - 8, cx - 39, 88, cz - 20, p),
    drawSpearPole(g, cx - 10, 62, cz - 4, cx - 21, 96, cz - 14, p),
    drawSpearPole(g, cx + 10, 62, cz - 4, cx + 21, 96, cz - 14, p),
    drawSpearPole(g, cx + 26, 46, cz - 8, cx + 39, 88, cz - 20, p),
    drawSpearPole(g, cx + 34, 42, cz + 6, cx + 47, 84, cz + 14, p),
    drawSpearPole(g, cx - 28, 44, cz + 10, cx - 32, 82, cz + 28, p),
    drawSpearPole(g, cx + 28, 44, cz + 10, cx + 32, 82, cz + 28, p),
  ];

  // Sweeping catenary 2-vox silk khatag prayer swags linking exact pole coordinates to central crown!
  const centerTop = [cx, 93, cz];
  const swagDefs = [
    [poles[0].tip, poles[6].tip, 9, 0, 2, p.silkAzure],
    [poles[6].tip, centerTop, 10, 0, 2, p.silkGold],
    [centerTop, poles[7].tip, 10, 0, 2, p.silkCrimson],
    [poles[7].tip, poles[5].tip, 9, 0, 2, p.silkAzure],
    [poles[0].tip, poles[1].tip, 10, -2, 0, p.silkCrimson],
    [poles[1].tip, poles[2].tip, 9, 0, -2, p.silkIvory],
    [poles[2].tip, poles[3].tip, 8, 0, -2, p.silkAzure],
    [poles[3].tip, poles[4].tip, 9, 0, -2, p.silkGold],
    [poles[4].tip, poles[5].tip, 10, 2, 0, p.silkCrimson],
    [poles[0].tip, centerTop, 11, 0, 0, p.silkAzure],
    [poles[5].tip, centerTop, 11, 0, 0, p.silkGold],
  ];
  for (const [p0, p1, sag, dx, dz, fn] of swagDefs) {
    drawRibbonCatenary6(g, p0, p1, sag, dx, dz, 3, fn, 'silk');
  }

  // Fluttering downwind (+X prairie gale) silk khatag prayer tails anchored at EXACT pole shaft coordinates
  // Clamped safely within x <= xMax = 123 (exact 6.00m bounds!)
  const tailFns = [p.silkAzure, p.silkCrimson, p.silkGold, p.silkIvory];
  for (let i = 0; i < poles.length; i += 1) {
    const [tx, ty, tz] = poles[i].tip;
    const [lx, ly, lz] = poles[i].lower;
    const roomX = Math.max(4, xMax - 3 - Math.max(tx, lx));
    const upperLen = Math.min(roomX, 9 + (i % 3) * 2);
    const lowerLen = Math.min(roomX, 7 + (i % 2) * 2);
    drawFlutterStreamer6(g, tx, ty, tz, upperLen, 1, (i % 2 === 0 ? 0.25 : -0.25), 3, tailFns[i % 4], 101 + i * 13);
    drawFlutterStreamer6(g, lx, ly, lz, lowerLen, 1, (i % 2 === 0 ? -0.2 : 0.25), 2, tailFns[(i + 2) % 4], 149 + i * 7);
  }

  // Pilgrim cloth & braided dark yak-hair/fur offering bundles stacked neatly on side cairn shelves
  g.box(cx - 41, 23, cz + 4, cx - 35, 26, cz + 9, p.silkCrimson, 'fabric');
  g.box(cx - 42, 24, cz + 5, cx - 34, 25, cz + 8, p.horseHairDark, 'fur');
  g.box(cx + 36, 25, cz - 7, cx + 42, 28, cz - 2, p.silkAzure, 'fabric');
  g.box(cx + 35, 26, cz - 6, cx + 43, 27, cz - 3, p.horseHairLight, 'fur');
  // Braided yak-hair ritual tassel hung solidly below front archway ram horn boss
  drawLine6(g, cx, 53, cz + 12, cx, 47, cz + 12, p.horseHairDark, 'fur', 0.9);

  // Sparse wind-hardy prairie sage-moss tufts nestled around leeward boulders
  drawSageTuft(g, cx - 47, 2, cz + 17, p, 3);
  drawSageTuft(g, cx + 48, 2, cz + 14, p, 9);
  drawSageTuft(g, cx - 42, 2, cz - 24, p, 15);
  drawSageTuft(g, cx + 40, 2, cz - 28, p, 21);
  drawSageTuft(g, cx - 18, 2, cz - 36, p, 27);
  drawSageTuft(g, cx + 19, 2, cz + 36, p, 33);

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_archway_passage`,
    minX: -0.7,
    maxX: 0.7,
    minZ: -1.1,
    maxZ: 1.1,
    topY: 0.1,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
  Object.freeze({
    id: `span_${entryId}_front_pilgrim_apron`,
    minX: -2.2,
    maxX: 2.2,
    minZ: 1.15,
    maxZ: 2.25,
    topY: 0.1,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'sand',
  }),
  Object.freeze({
    id: `span_${entryId}_rear_hearth_court`,
    minX: -2.0,
    maxX: 2.0,
    minZ: -2.25,
    maxZ: -1.15,
    topY: 0.1,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
]);

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishSteppeHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
    heightGroundShade: 0.12,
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
  name: '风痕敖包石堆拱门',
  nameEn: 'Windscar Ovoo Cairn Archway',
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
