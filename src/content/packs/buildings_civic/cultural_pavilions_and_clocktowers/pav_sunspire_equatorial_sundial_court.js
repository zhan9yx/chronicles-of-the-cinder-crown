/**
 * @file src/content/packs/buildings_civic/cultural_pavilions_and_clocktowers/pav_sunspire_equatorial_sundial_court.js
 * Sunspire Equatorial Sundial Pavilion (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 6.80m H x 7.60m D -> 152 x 136 x 152 vox):
 * - Warm ochre sandstone scalloped-arch courtyard pavilion on stepped desert terrace
 *   with wind-swept golden sand corners and zero static fluids
 * - Inlaid turquoise, lapis cobalt, alabaster, and gold 8-point mosaic deck (`glaze` + `brass`)
 * - Monumental tilted gilded-bronze equatorial armillary sundial sphere (`brass`) anchored
 *   on carved octagonal pedestals, framing a glowing solar heart & tilted gnomon lance
 *   crowned at exact 6.80m (y = 135)
 * - Four corner chhatri turrets with turquoise onion domes, saw-tooth desert merlons,
 *   hanging pierced brass lanterns (`emissive_rune`), saffron awnings, and desert urn palms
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
  clearBox,
  drawBeam6,
  drawCurve6,
  drawHangingLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctagon,
  finishPavilionHandle,
  hash2,
  makeToneNoise,
  pinFootprintBounds,
} from './pavilion_helpers.js';

export const entryId = 'pav_sunspire_equatorial_sundial_court';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed (x = 60..99)
export const DOOR_CLEAR_HEIGHT_M = 2.2; // 44 vox unobstructed (y = 10..53)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'sand',
  'timber',
  'tile',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function isInsideScallopedArch(u, v, midU, halfW, springY, apexY) {
  if (v <= springY) return Math.abs(u - midU) <= halfW;
  const archH = Math.max(1, apexY - springY);
  const t = (v - springY) / archH;
  if (t > 1) return false;
  const ang = Math.atan2(t * 1.15, Math.max(0.01, Math.abs(u - midU) / halfW));
  const lobe = 1.0 + 0.08 * Math.cos(ang * 7.0);
  const baseAllow = halfW * Math.pow(Math.max(0, 1 - t * t * 0.94), 0.62) * (1 - 0.1 * t);
  return Math.abs(u - midU) <= baseAllow * lobe;
}

function drawArmillaryRing(g, cx, cy, cz, radius, normalAxis, tiltRad, colorFn, matKey) {
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const steps = Math.max(64, Math.ceil(radius * 6));
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const c = Math.cos(a) * radius;
    const s = Math.sin(a) * radius;
    let dx = 0;
    let dy = 0;
    let dz = 0;
    if (normalAxis === 'y') {
      // Horizontal/equatorial ring tilted around X
      dx = c;
      dy = -s * sinT;
      dz = s * cosT;
    } else if (normalAxis === 'x') {
      // Prime meridian ring in Y-Z plane
      dx = 0;
      dy = c;
      dz = s;
    } else {
      // Ecliptic ring tilted around Z
      dx = c * cosT;
      dy = c * sinT;
      dz = s;
    }
    pts.push([Math.round(cx + dx), Math.round(cy + dy), Math.round(cz + dz)]);
  }
  drawCurve6(g, pts, colorFn, matKey, 1, 1, 1);
}

function drawDesertPalmUrn(g, ux, baseY, uz, stoneFn, terraFn, leafFn) {
  fillCylinder(g, ux, uz, baseY, baseY + 2, 4.2, stoneFn, 'stone');
  fillCylinder(g, ux, uz, baseY + 3, baseY + 8, 5.2, terraFn, 'tile');
  fillCylinder(g, ux, uz, baseY + 9, baseY + 10, 6.0, stoneFn, 'ashlar');
  // Trunk & arched palm fronds
  drawBeam6(g, ux, baseY + 10, uz, ux, baseY + 17, uz, stoneFn, 'timber', 1, 0, 1);
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const mx = Math.round(ux + Math.cos(ang) * 5);
    const mz = Math.round(uz + Math.sin(ang) * 5);
    const ex = Math.round(ux + Math.cos(ang) * 9);
    const ez = Math.round(uz + Math.sin(ang) * 9);
    drawCurve6(g, [[ux, baseY + 18, uz], [mx, baseY + 22, mz], [ex, baseY + 19, ez]], leafFn, 'foliage', 1, 1, 1);
  }
}

function buildGrid() {
  // Occupied exact bounds: X = 4..155 (152 = 7.60m), Y = 0..135 (136 = 6.80m), Z = 4..155 (152 = 7.60m)
  const g = new VoxelCraftGrid(160, 142, 160, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 155;
  const zMin = 4;
  const zMax = 155;
  const cx = 80;
  const cz = 80;

  const ochreXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd9a86c,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0xa67740,
    variation: 0.06,
    seed: 3301,
  });
  const ochreXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe0b072,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xab7c44,
    variation: 0.06,
    seed: 3307,
  });
  const ochreZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd7a568,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xa1733c,
    variation: 0.06,
    seed: 3313,
  });
  const ivoryStone = (x, y, z) => lerpColorHex(0xe8d9be, 0xf4ead4, hash2(x >> 2, (y + z) >> 2, 3319));
  const darkBase = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb07c49,
    plane: 'xy',
    courseH: 5,
    blockW: 12,
    mortarHex: 0x7b522c,
    variation: 0.05,
    seed: 3323,
  });
  const sandFn = makeToneNoise(0xe3bd7f, 0xf2d59d, 3329, 2);
  const terraBand = paint('tile', 0xb65434, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 });
  const plasterCream = paint('plaster', 0xf0e2c7, { plane: 'xy', variance: 0.05 });
  const turquoiseGlaze = (x, y, z) => {
    const h = hash2((x + z) >> 2, y >> 2, 3331);
    return lerpColorHex(0x1e8f92, 0x45c4be, h);
  };
  const mosaicXZ = (x, y, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const star8 = Math.abs(Math.cos(ang * 4));
    const star16 = Math.abs(Math.sin(ang * 8));
    if (r < 22) return 0x227885;
    if (r < 34) return star8 > 0.52 ? 0x30bab4 : 0x1a4970;
    if (r < 44) return star16 > 0.58 ? 0xeee0bf : 0x2a8e94;
    if (r < 52) return (Math.floor(r / 3) & 1) === 0 ? 0x19476b : 0x3ec2bc;
    return (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? 0xe7d6b4 : 0x24828b;
  };
  const brassFn = (x, y, z) => {
    const band = Math.floor(y / 5) % 2 === 0 ? 0 : 0.16;
    return lerpColorHex(0xb88228, 0xf7cf65, clamp(0.46 + band + 0.18 * Math.sin(x * 0.22 + z * 0.22), 0, 1));
  };
  const ironFn = paint('metal', 0x2b2826, { variance: 0.05 });
  const saffronFabric = (x, y, z) => shadeColorHex(
    ((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0 ? 0xc4562a : 0xe39b38,
    0.96 + 0.06 * Math.sin(y * 0.4)
  );
  const palmFn = makeToneNoise(0x467335, 0x739c48, 3343, 2);
  const sunGlow = (x, y, z) => lerpColorHex(0xffab2e, 0xfff4ba, clamp(0.3 + 0.7 * ((Math.sin(x * 0.3 + y * 0.3) + 1) * 0.5), 0, 1));

  // ---------------------------------------------------------------------------
  // 1. Stepped Sandstone Terrace, Wind-Swept Sand Drifts & Mosaic Deck (y = 0..9)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin + 4, 0, zMin + 4, xMax - 4, 4, zMax - 4, ochreXZ, 'stone');
  fillBox(g, 12, 5, 12, 147, 9, 147, darkBase, 'ashlar');
  fillBox(g, 14, 9, 14, 145, 9, 145, ochreXZ, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, darkBase, 'stone');

  // Broad cardinal sandstone entry steps reaching outer bounds
  for (const [isZ, dir] of [[true, 1], [true, -1], [false, 1], [false, -1]]) {
    for (let s = 0; s < 3; s += 1) {
      const topY = 3 + s * 3;
      if (isZ) {
        const z0 = dir > 0 ? 155 - s * 4 : 4;
        const z1 = dir > 0 ? 155 : 4 + s * 4;
        fillBox(g, 56, 0, z0, 103, topY, z1, ochreXZ, 'stone');
      } else {
        const x0 = dir > 0 ? 155 - s * 4 : 4;
        const x1 = dir > 0 ? 155 : 4 + s * 4;
        fillBox(g, x0, 0, 56, x1, topY, 103, ochreXZ, 'stone');
      }
    }
  }

  // Wind-swept golden canyon sand drifts tucked cleanly along outer terrace corners
  for (const [sx, sz, ox, oz] of [
    [1, 1, 12, 12],
    [-1, 1, 147, 12],
    [1, -1, 12, 147],
    [-1, -1, 147, 147],
  ]) {
    for (let dz = 0; dz < 20; dz += 1) {
      for (let dx = 0; dx < 20; dx += 1) {
        if (dx + dz > 22) continue;
        const h = Math.max(0, Math.round(5 - (dx + dz) * 0.22));
        if (h <= 0) continue;
        fillBox(g, ox + sx * dx, 0, oz + sz * dz, ox + sx * dx, h, oz + sz * dz, sandFn, 'sand');
      }
    }
  }

  // Monumental inlaid turquoise-lapis-and-gold solar mosaic floor deck (y = 8..9)
  fillCylinder(g, cx, cz, 8, 9, 54, mosaicXZ, 'glaze');
  fillCylinder(g, cx, cz, 9, 9, 23, brassFn, 'brass', 21.5);
  fillCylinder(g, cx, cz, 9, 9, 36, brassFn, 'brass', 34.5);
  fillCylinder(g, cx, cz, 9, 9, 46, brassFn, 'brass', 44.5);

  // ---------------------------------------------------------------------------
  // 2. Scalloped-Arch Courtyard Pavilion Perimeter & Corner Piers (y = 10..67)
  // ---------------------------------------------------------------------------
  // Outer thick masonry perimeter walls on 4 sides (x/z = 18..141, thickness 12 vox)
  fillBox(g, 18, 10, 18, 141, 65, 29, ochreXY, 'ashlar');
  fillBox(g, 18, 10, 130, 141, 65, 141, ochreXY, 'ashlar');
  fillBox(g, 18, 10, 18, 29, 65, 141, ochreZY, 'ashlar');
  fillBox(g, 130, 10, 18, 141, 65, 141, ochreZY, 'ashlar');
  // Smooth cream plaster dado interior & terracotta + turquoise horizontal bands
  fillBox(g, 17, 10, 17, 142, 16, 30, darkBase, 'stone');
  fillBox(g, 17, 10, 129, 142, 16, 142, darkBase, 'stone');
  fillBox(g, 17, 10, 17, 30, 16, 142, darkBase, 'stone');
  fillBox(g, 129, 10, 17, 142, 16, 142, darkBase, 'stone');
  // Decorative terracotta & turquoise frieze bands near upper cornice
  for (const [y0, y1, fn, mat] of [
    [57, 58, terraBand, 'tile'],
    [59, 62, turquoiseGlaze, 'glaze'],
    [63, 64, ivoryStone, 'ashlar'],
    [65, 67, brassFn, 'brass'],
  ]) {
    fillBox(g, 16, y0, 16, 143, y1, 30, fn, mat);
    fillBox(g, 16, y0, 129, 143, y1, 143, fn, mat);
    fillBox(g, 16, y0, 16, 30, y1, 143, fn, mat);
    fillBox(g, 129, y0, 16, 143, y1, 143, fn, mat);
  }
  // Open courtyard interior completely clear inside perimeter walls
  clearBox(g, 30, 10, 30, 129, 67, 129);

  // Carve grand scalloped multi-foil Sultanate horseshoe arches on ALL 4 cardinal sides!
  for (const [wallZ, dir] of [[135, 1], [24, -1]]) {
    for (let y = 10; y <= 55; y += 1) {
      for (let x = 44; x <= 115; x += 1) {
        if (!isInsideScallopedArch(x, y, 79.5, 34, 34, 55)) continue;
        clearBox(g, x, y, wallZ - 12, x, y, wallZ + 12);
      }
    }
    // Alternating amber/ivory ablaq scalloped voussoirs framing each arch
    for (let y = 32; y <= 59; y += 1) {
      for (let x = 40; x <= 119; x += 1) {
        const inner = isInsideScallopedArch(x, y, 79.5, 34.2, 34, 55);
        const outer = isInsideScallopedArch(x, y, 79.5, 38.0, 34, 59);
        if (outer && !inner) {
          const idx = Math.floor(Math.atan2(y - 34, x - 79.5) * 6);
          const isIvory = (idx & 1) === 0;
          fillBox(g, x, y, wallZ - 7, x, y, wallZ + 7, isIvory ? ivoryStone : terraBand, isIvory ? 'ashlar' : 'tile');
        }
      }
    }
    // Twin side blind-niche lancet alcoves & saffron fabric awning drapes clear of arch opening
    for (const ax of [38, 121]) {
      fillBox(g, ax - 4, 48, wallZ + dir * 6, ax + 4, 52, wallZ + dir * 9, saffronFabric, 'fabric');
      fillBox(g, ax - 4, 51, wallZ + dir * 6, ax + 4, 52, wallZ + dir * 9, brassFn, 'brass');
    }
  }
  for (const [wallX, dir] of [[135, 1], [24, -1]]) {
    for (let y = 10; y <= 55; y += 1) {
      for (let z = 44; z <= 115; z += 1) {
        if (!isInsideScallopedArch(z, y, 79.5, 34, 34, 55)) continue;
        clearBox(g, wallX - 12, y, z, wallX + 12, y, z);
      }
    }
    for (let y = 32; y <= 59; y += 1) {
      for (let z = 40; z <= 119; z += 1) {
        const inner = isInsideScallopedArch(z, y, 79.5, 34.2, 34, 55);
        const outer = isInsideScallopedArch(z, y, 79.5, 38.0, 34, 59);
        if (outer && !inner) {
          const idx = Math.floor(Math.atan2(y - 34, z - 79.5) * 6);
          const isIvory = (idx & 1) === 0;
          fillBox(g, wallX - 7, y, z, wallX + 7, y, z, isIvory ? ivoryStone : terraBand, isIvory ? 'ashlar' : 'tile');
        }
      }
    }
    for (const az of [38, 121]) {
      fillBox(g, wallX + dir * 6, 48, az - 4, wallX + dir * 9, 52, az + 4, saffronFabric, 'fabric');
      fillBox(g, wallX + dir * 6, 51, az - 4, wallX + dir * 9, 52, az + 4, brassFn, 'brass');
    }
  }

  // Stepped Sultanate saw-tooth merlon cresting around parapet cornice (y = 68..74)
  for (let i = 34; i <= 124; i += 10) {
    for (const [mz, isZ] of [[18, true], [137, true], [18, false], [137, false]]) {
      if (isZ) {
        fillBox(g, i, 68, mz, i + 6, 70, mz + 4, ivoryStone, 'ashlar');
        fillBox(g, i + 1, 71, mz + 1, i + 5, 72, mz + 3, ivoryStone, 'ashlar');
        fillBox(g, i + 2, 73, mz + 1, i + 4, 74, mz + 3, brassFn, 'brass');
      } else {
        fillBox(g, mz, 68, i, mz + 4, 70, i + 6, ivoryStone, 'ashlar');
        fillBox(g, mz + 1, 71, i + 1, mz + 3, 72, i + 5, ivoryStone, 'ashlar');
        fillBox(g, mz + 1, 73, i + 2, mz + 3, 74, i + 4, brassFn, 'brass');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Four Corner Solar Chhatri Turrets & Turquoise Onion Domes (y = 68..107)
  // ---------------------------------------------------------------------------
  for (const [tx, tz] of [[24, 24], [135, 24], [24, 135], [135, 135]]) {
    fillOctagon(g, tx, tz, 10, 67, 13.5, (x, y, z) => (
      Math.abs(x - tx) > Math.abs(z - tz) ? ochreZY(x, y, z) : ochreXY(x, y, z)
    ), 'ashlar');
    fillOctagon(g, tx, tz, 64, 67, 15.0, brassFn, 'brass');
    // 4 slim turret columns supporting open lantern cupola
    for (const [ox, oz] of [[-7, -7], [6, -7], [-7, 6], [6, 6]]) {
      fillBox(g, tx + ox, 68, tz + oz, tx + ox + 2, 83, tz + oz + 2, plasterCream, 'plaster');
    }
    // Glowing brass solar ember brazier perched inside each chhatri
    fillCylinder(g, tx, tz, 68, 72, 4.2, brassFn, 'brass');
    fillBox(g, tx - 2, 73, tz - 2, tx + 1, 79, tz + 1, sunGlow, 'emissive_rune');
    // Ribbed turquoise-glazed onion dome crowning each turret
    fillOctagon(g, tx, tz, 83, 85, 12.5, brassFn, 'brass');
    for (let y = 85; y <= 100; y += 1) {
      const t = (y - 85) / 15;
      const r = Math.max(2.0, 11.2 * Math.sin(clamp(t * 0.92 + 0.16, 0, 1) * Math.PI) + (t < 0.25 ? 2.5 : 0));
      fillOctagon(g, tx, tz, y, y, r, (t > 0.85 || y % 6 === 0) ? brassFn : turquoiseGlaze, (t > 0.85 || y % 6 === 0) ? 'brass' : 'glaze');
    }
    fillBox(g, tx - 1, 100, tz - 1, tx + 1, 106, tz + 1, brassFn, 'brass');
  }

  // Sweeping diagonal interior corner soffit beams + hanging pierced brass lanterns
  for (const [sx, sz, hx, hz] of [
    [24, 24, 46, 46],
    [135, 24, 114, 46],
    [24, 135, 46, 114],
    [135, 135, 114, 114],
  ]) {
    drawBeam6(g, sx, 62, sz, hx, 62, hz, ironFn, 'iron', 1, 1, 1);
    drawHangingLantern(g, hx, 62, hz, 8, ironFn, 'iron', brassFn, sunGlow);
  }

  // Four lush desert palm urns tucked inside courtyard corners
  for (const [ux, uz] of [[42, 42], [118, 42], [42, 118], [118, 118]]) {
    drawDesertPalmUrn(g, ux, 10, uz, ivoryStone, terraBand, palmFn);
  }

  // ---------------------------------------------------------------------------
  // 4. Hero Centerpiece: Monumental Tilted Gilded-Bronze Equatorial Sundial!
  // ---------------------------------------------------------------------------
  // 3-stepped carved octagonal sandstone pedestal with turquoise mosaic inlays
  fillOctagon(g, cx, cz, 10, 15, 16.5, darkBase, 'stone');
  fillOctagon(g, cx, cz, 16, 23, 12.5, ochreXY, 'ashlar');
  fillOctagon(g, cx, cz, 18, 22, 13.0, turquoiseGlaze, 'glaze', 11.2);
  fillOctagon(g, cx, cz, 24, 31, 9.0, ivoryStone, 'ashlar');
  fillOctagon(g, cx, cz, 31, 33, 10.5, brassFn, 'brass');

  // Four ornate gilded-bronze scroll cradle arms anchored solidly onto pedestal
  const sphereY = 74;
  const sphereR = 26;
  for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawCurve6(
      g,
      [
        [cx + ox * 7, 32, cz + oz * 7],
        [cx + ox * 19, 44, cz + oz * 19],
        [cx + ox * sphereR, sphereY, cz + oz * sphereR],
      ],
      brassFn,
      'brass',
      1,
      1,
      1
    );
  }

  // Monumental open armillary equatorial rings (thick 2x2x2 brass surviving LOD1!)
  drawArmillaryRing(g, cx, sphereY, cz, sphereR, 'y', 0, brassFn, 'brass');           // Horizon dial ring
  drawArmillaryRing(g, cx, sphereY, cz, sphereR - 2, 'y', 0.56, brassFn, 'brass');    // Tilted equatorial hour ring
  drawArmillaryRing(g, cx, sphereY, cz, sphereR, 'x', 0, brassFn, 'brass');           // Prime meridian ring
  drawArmillaryRing(g, cx, sphereY, cz, sphereR - 1, 'z', -0.45, (x, y, z) => (
    Math.floor((x + y + z) / 5) % 2 === 0 ? 0x26aba6 : brassFn(x, y, z)
  ), 'brass');                                                                         // Celestial ecliptic ring

  // Diagonal gilded-bronze cradle stem connecting pedestal -> sun-heart -> tilted gnomon apex!
  drawBeam6(g, cx, 32, cz, cx, sphereY, cz, ironFn, 'iron', 1, 1, 1);
  // Glowing golden-amber central sun-globe nested inside the armillary rings (2-vox+ deep)
  fillEllipsoid(g, cx, sphereY, cz, 5.2, 5.2, 5.2, sunGlow, 'emissive_rune');
  fillCylinder(g, cx, cz, sphereY - 1, sphereY + 1, 6.2, brassFn, 'brass', 4.6);

  // Monumental tilted polar gnomon lance piercing right through sphere & blazing solar tip!
  drawBeam6(g, cx, 42, cz - 14, cx, 129, cz + 20, brassFn, 'brass', 1, 1, 1);
  // Anchor bottom tip solidly onto meridian ring & pedestal shoulder
  drawBeam6(g, cx, 32, cz - 6, cx, 42, cz - 14, brassFn, 'brass', 1, 1, 1);
  // Blazing gilded solar sunburst crest finial peaking cleanly at y = 134..135 (exact 6.80m!)
  fillBox(g, cx - 2, 128, cz + 18, cx + 1, 133, cz + 21, sunGlow, 'emissive_rune');
  fillBox(g, cx - 7, 130, cz + 19, cx + 6, 131, cz + 20, brassFn, 'brass');
  fillBox(g, cx - 1, 127, cz + 14, cx, 128, cz + 25, brassFn, 'brass');
  // 6-connected diagonal sunburst rays overlapping orb corners cleanly
  fillBox(g, cx - 5, 129, cz + 18, cx - 2, 132, cz + 20, brassFn, 'brass');
  fillBox(g, cx + 1, 129, cz + 18, cx + 4, 132, cz + 20, brassFn, 'brass');
  fillBox(g, cx - 1, 132, cz + 18, cx, 135, cz + 21, brassFn, 'brass');

  // Final safety sweep ensuring wide unobstructed 2.00m x 2.20m +Z courtyard entry approach
  clearBox(g, 60, 10, 102, 99, 53, 155);
  clearBox(g, 60, 10, 4, 99, 53, 58);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_outer_terrace`,
      minX: -3.5,
      maxX: 3.5,
      minZ: -3.5,
      maxZ: 3.5,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_mosaic_court`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -2.4,
      maxZ: 2.4,
      topY: 0.5,
      bottomY: 0.25,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
    Object.freeze({
      id: `span_${entryId}_south_approach`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.1,
      maxZ: 3.7,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishPavilionHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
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
  name: '日冕赤道日晷庭院亭',
  nameEn: 'Sunspire Equatorial Sundial Pavilion',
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
