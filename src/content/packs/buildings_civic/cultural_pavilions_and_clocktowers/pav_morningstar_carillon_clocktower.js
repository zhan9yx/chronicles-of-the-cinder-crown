/**
 * @file src/content/packs/buildings_civic/cultural_pavilions_and_clocktowers/pav_morningstar_carillon_clocktower.js
 * Morningstar Carillon Clocktower (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.00m W x 9.60m H x 6.00m D -> 120 x 192 x 120 vox):
 * - Grand cream-limestone and red-slate municipal carillon clocktower on a radial flagstone apron
 * - Four-way unobstructed arched pedestrian crossing passage (1.60m W x 2.20m H) with inlaid
 *   plaza compass medallion, corner quoins, stepped buttresses, and crimson royal banners
 * - Four 2-vox-deep glowing ivory/gold circular clock dials (`emissive_rune`) aligned on exact
 *   even-odd 2x2x2 LOD1 planes so proud 2-vox iron clock hands stay razor-sharp at LOD1
 * - Airy open upper bronze carillon bell gallery housing a tenor bell and four treble bells
 * - Steep red-slate shingled spire with four dormer lucarnes and a gilded sun-star finial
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
  clearOctagon,
  drawBeam6,
  drawClockDialX,
  drawClockDialZ,
  drawCornerQuoins,
  drawLancetWindowX,
  drawLancetWindowZ,
  drawPostLantern,
  drawWallBanner,
  fillBox,
  fillCylinder,
  fillOctagon,
  finishPavilionHandle,
  hash2,
  isInsideArch,
  makeToneNoise,
  pinFootprintBounds,
} from './pavilion_helpers.js';

export const entryId = 'pav_morningstar_carillon_clocktower';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (x = 48..79 & z = 48..79)
export const DOOR_CLEAR_HEIGHT_M = 2.2; // 44 vox unobstructed (y = 4..47)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'fabric',
  'glass',
  'foliage',
  'glaze',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawBronzeBell(g, bx, topY, bz, bellR, bellH, brassFn, ironFn, beamFn) {
  // Heavy iron suspension yoke anchored to upper oak bell beam
  fillBox(g, bx - 1, topY - 2, bz - 1, bx + 1, topY, bz + 1, ironFn, 'iron');
  fillBox(g, bx - 2, topY - 3, bz - 2, bx + 2, topY - 2, bz + 2, beamFn, 'timber');
  for (let dy = 0; dy <= bellH; dy += 1) {
    const y = topY - 4 - dy;
    const t = dy / Math.max(1, bellH);
    const r = Math.max(1.8, bellR * (0.34 + 0.66 * Math.pow(t, 1.45)));
    const inner = dy >= 2 ? r - 1.6 : -1;
    fillCylinder(g, bx, bz, y, y, r, brassFn, 'brass', inner);
    if (dy === bellH - 1 || dy === Math.floor(bellH * 0.45)) {
      fillCylinder(g, bx, bz, y, y, r + 0.4, (x, py, z) => shadeColorHex(brassFn(x, py, z), 1.12), 'brass', Math.max(0, r - 1.1));
    }
  }
  // 6-connected iron clapper rod descending from bell crown down to flared bob
  drawBeam6(g, bx, topY - 4, bz, bx, topY - 4 - bellH - 1, bz, ironFn, 'iron', 1, 0, 1);
  fillBox(g, bx - 1, topY - 4 - bellH - 2, bz - 1, bx + 1, topY - 4 - bellH, bz + 1, brassFn, 'brass');
}

function buildGrid() {
  // Occupied exact bounds: X = 4..123 (120 = 6.00m), Y = 0..191 (192 = 9.60m), Z = 4..123 (120 = 6.00m)
  const g = new VoxelCraftGrid(128, 196, 128, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 123;
  const zMin = 4;
  const zMax = 123;
  const cx = 64;
  const cz = 64;

  // Orthogonal cause-driven Morningstar limestone, red-slate, and gilded-bronze painters
  const plazaXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa29b8e,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x6f6a60,
    variation: 0.06,
    seed: 3101,
  });
  const plinthXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x827d73,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x545049,
    variation: 0.06,
    seed: 3107,
  });
  const plinthZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x7c776d,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x4f4b44,
    variation: 0.06,
    seed: 3113,
  });
  const limeXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe5dac4,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xb7aa91,
    variation: 0.05,
    seed: 3119,
  });
  const limeZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xdccfb7,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xafa188,
    variation: 0.05,
    seed: 3121,
  });
  const limeTrim = (x, y, z) => lerpColorHex(0xcfc0a5, 0xefe5d0, hash2(x >> 2, (y + z) >> 2, 3137));
  const plasterVault = (x, y, z) => shadeColorHex(
    lerpColorHex(0xeee2cb, 0xdfd0b2, hash2(x >> 3, y >> 3, 3143)),
    y < 52 ? 0.94 : 1.03
  );
  const redSlateX = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((x + (course & 1) * 3) / 6);
    const h = hash2(col, course, 3163);
    const base = h < 0.32 ? 0x742525 : h < 0.72 ? 0x91322e : 0x5c1d1f;
    return shadeColorHex(base, (course % 2 === 0) ? 0.93 : 1.06);
  };
  const redSlateZ = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((z + (course & 1) * 3) / 6);
    const h = hash2(col, course, 3169);
    const base = h < 0.32 ? 0x762626 : h < 0.72 ? 0x943430 : 0x5e1e20;
    return shadeColorHex(base, (course % 2 === 0) ? 0.93 : 1.05);
  };
  const brassFn = (x, y, z) => {
    const band = Math.floor(y / 5) % 2 === 0 ? 0 : 0.14;
    return lerpColorHex(0xb47e27, 0xf5cd62, clamp(0.46 + band + 0.18 * Math.sin(x * 0.25 + z * 0.25), 0, 1));
  };
  const oakFn = paint('timber', 0x4f321e, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.06 });
  const ironFn = paint('metal', 0x252a33, { variance: 0.04 });
  const bannerCrimson = (x, y) => shadeColorHex(0x941e27, ((x + y) % 6 === 0) ? 0.93 : 1.05);
  const foliageFn = makeToneNoise(0x32692c, 0x5a9641, 3181, 2);
  const glassFn = (x, y) => lerpColorHex(0xecd4a0, 0xfff0c6, 0.4 + 0.3 * Math.sin(x * 0.22 + y * 0.22));
  const lancetGlow = (x, y) => {
    const band = Math.sin(y * 0.26) * 0.5 + 0.5;
    return band > 0.65 ? 0xffd362 : band < 0.3 ? 0xd96e2c : lerpColorHex(0xf29f3d, 0xffe49c, band);
  };
  const dialGlow = (u, v, dist) => {
    if (dist < 4.5) return 0xfff8d8;
    if (dist < 9.5) return lerpColorHex(0xfff0bd, 0xffdf80, (dist - 4.5) / 5.0);
    return lerpColorHex(0xfad264, 0xe8a832, clamp((dist - 9.5) / 4.0, 0, 1));
  };
  const lampGlow = (x, y) => lerpColorHex(0xffb13d, 0xfff4bd, clamp((y % 5) / 4, 0, 1));
  const glazeCompass = (x, y, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    if (r < 4.2) return 0xf2c85b;
    const ang = Math.atan2(dz, dx);
    const star = Math.abs(Math.cos(ang * 4));
    if (r < 12.5) return star > 0.55 ? 0x2f5375 : 0xe9ddbf;
    return (Math.floor(r / 3) & 1) === 0 ? 0x456380 : 0xd5c4a1;
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped Plaza Apron, Compass Floor & Wildflower Corner Planters (y = 0..3)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin + 4, 0, zMin + 4, xMax - 4, 3, zMax - 4, plazaXZ, 'stone');
  fillOctagon(g, cx, cz, 0, 3, 56, plazaXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, plinthXY, 'stone');
  // Central inlaid ceramic compass rose on the pedestrian crossing floor (y = 3)
  fillCylinder(g, cx, cz, 2, 3, 15, glazeCompass, 'glaze');
  fillCylinder(g, cx, cz, 3, 3, 5, brassFn, 'brass', 2.8);

  // Corner stone planters with meadow wildflowers & grounded corner plaza lanterns
  for (const [px, pz, sx, sz] of [
    [10, 10, 1, 1],
    [104, 10, -1, 1],
    [10, 104, 1, -1],
    [104, 104, -1, -1],
  ]) {
    fillBox(g, px, 0, pz, px + 13, 5, pz + 13, plinthXY, 'stone');
    fillBox(g, px - 1, 5, pz - 1, px + 14, 6, pz + 14, limeTrim, 'ashlar');
    fillBox(g, px + 2, 6, pz + 2, px + 11, 9, pz + 11, foliageFn, 'foliage');
    for (let dx = 2; dx <= 10; dx += 4) {
      for (let dz = 2; dz <= 10; dz += 4) {
        fillBox(g, px + dx, 9, pz + dz, px + dx + 1, 11, pz + dz + 1, foliageFn, 'foliage');
        const h = hash2(px + dx, pz + dz, 3191);
        if (h > 0.35) {
          const bloom = h > 0.72 ? 0xf2c94c : h > 0.52 ? 0xe07b8a : 0x9b89c8;
          fillBox(g, px + dx, 11, pz + dz, px + dx + 1, 12, pz + dz + 1, bloom, 'foliage');
        }
      }
    }
    const lx = px + (sx > 0 ? 11 : 2);
    const lz = pz + (sz > 0 ? 11 : 2);
    drawPostLantern(g, lx, 6, lz, 18, plinthXY, 'stone', ironFn, 'iron', lampGlow);
  }

  // ---------------------------------------------------------------------------
  // 2. Massive Four-Pier Crossing Base with Unobstructed Arches (y = 4..55)
  // ---------------------------------------------------------------------------
  fillBox(g, 24, 4, 24, 103, 55, 103, (x, y, z) => {
    const onX = x === 24 || x === 103;
    return onX ? limeZY(x, y, z) : limeXY(x, y, z);
  }, 'ashlar');
  // Base plinth dado skirt around outer piers
  fillBox(g, 22, 4, 22, 105, 13, 105, (x, y, z) => (x === 22 || x === 105 ? plinthZY(x, y, z) : plinthXY(x, y, z)), 'stone');
  fillBox(g, 21, 14, 21, 106, 15, 106, limeTrim, 'ashlar');

  // Carve wide 4-way vaulted crossing passages (exact 1.60m clear width!)
  clearBox(g, 48, 4, 4, 79, 47, 123);
  clearBox(g, 4, 4, 48, 123, 47, 79);
  for (let y = 38; y <= 52; y += 1) {
    for (let x = 44; x <= 83; x += 1) {
      if (isInsideArch(x, y, 63.5, 19.5, 38, 52, true)) {
        for (let z = 20; z <= 107; z += 1) g.clear(x, y, z);
      }
    }
    for (let z = 44; z <= 83; z += 1) {
      if (isInsideArch(z, y, 63.5, 19.5, 38, 52, true)) {
        for (let x = 20; x <= 107; x += 1) g.clear(x, y, z);
      }
    }
  }
  // Smooth interior crossing vault plaster ceiling at y = 53..55
  fillBox(g, 42, 53, 42, 85, 55, 85, plasterVault, 'plaster');

  // Moulded arch voussoirs & brass keystones on all 4 portals
  for (const [wallZ, dir] of [[103, 1], [24, -1]]) {
    for (let y = 36; y <= 55; y += 1) {
      for (let x = 42; x <= 85; x += 1) {
        const inner = isInsideArch(x, y, 63.5, 19.2, 38, 52, true);
        const outer = isInsideArch(x, y, 63.5, 22.0, 38, 55.2, true);
        if (outer && !inner) {
          const isKey = Math.abs(x - 63.5) <= 2 && y >= 51;
          fillBox(g, x, y, wallZ, x, y, wallZ + dir * 2, isKey ? brassFn : limeTrim, isKey ? 'brass' : 'ashlar');
        }
      }
    }
    // Flanking crimson royal banners mounted on solid piers (strictly outside clear opening!)
    drawWallBanner(g, 34, 42, wallZ, dir, 4, 18, bannerCrimson, brassFn, ironFn, 'fabric');
    drawWallBanner(g, 93, 42, wallZ, dir, 4, 18, bannerCrimson, brassFn, ironFn, 'fabric');
  }
  for (const [wallX, dir] of [[103, 1], [24, -1]]) {
    for (let y = 36; y <= 55; y += 1) {
      for (let z = 42; z <= 85; z += 1) {
        const inner = isInsideArch(z, y, 63.5, 19.2, 38, 52, true);
        const outer = isInsideArch(z, y, 63.5, 22.0, 38, 55.2, true);
        if (outer && !inner) {
          const isKey = Math.abs(z - 63.5) <= 2 && y >= 51;
          fillBox(g, wallX, y, z, wallX + dir * 2, y, z, isKey ? brassFn : limeTrim, isKey ? 'brass' : 'ashlar');
        }
      }
    }
  }

  // Stepped outer corner buttresses & alternating long-short quoins
  for (const [bx, bz, sx, sz] of [
    [24, 24, 1, 1],
    [103, 24, -1, 1],
    [24, 103, 1, -1],
    [103, 103, -1, -1],
  ]) {
    const px = sx > 0 ? 18 : 103;
    const pz = sz > 0 ? 18 : 103;
    fillBox(g, px, 4, pz, px + 6, 48, pz + 6, plinthXY, 'stone');
    fillBox(g, px + 1, 49, pz + 1, px + 5, 58, pz + 5, limeTrim, 'ashlar');
    fillBox(g, px, 48, pz, px + 6, 49, pz + 6, limeTrim, 'ashlar');
    drawCornerQuoins(g, bx, bz, sx, sz, 16, 54, limeTrim, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 3. Stringcourse & Middle Lancet Shaft Stage (y = 56..91)
  // ---------------------------------------------------------------------------
  fillBox(g, 21, 56, 21, 106, 59, 106, limeTrim, 'ashlar');
  // Dentil corbel row beneath stringcourse
  for (let i = 24; i <= 102; i += 4) {
    fillBox(g, i, 54, 22, i + 1, 55, 23, limeTrim, 'ashlar');
    fillBox(g, i, 54, 104, i + 1, 55, 105, limeTrim, 'ashlar');
    fillBox(g, 22, 54, i, 23, 55, i + 1, limeTrim, 'ashlar');
    fillBox(g, 104, 54, i, 105, 55, i + 1, limeTrim, 'ashlar');
  }

  // Shaft body (x = 28..99, z = 28..99 -> exact even-odd alignment!)
  fillBox(g, 28, 60, 28, 99, 91, 99, (x, y, z) => (x === 28 || x === 99 ? limeZY(x, y, z) : limeXY(x, y, z)), 'ashlar');
  clearBox(g, 36, 60, 36, 91, 89, 91);

  // Paired Gothic lancet windows on all 4 shaft faces
  for (const [wallZ, dir] of [[99, 1], [28, -1]]) {
    drawLancetWindowZ(g, 48, 56, 66, 84, wallZ, dir, {
      frameFn: limeTrim,
      sillFn: limeTrim,
      glowFn: lancetGlow,
      glassFn,
      pointed: true,
      depth: 4,
      trimFn: brassFn,
    });
    drawLancetWindowZ(g, 71, 79, 66, 84, wallZ, dir, {
      frameFn: limeTrim,
      sillFn: limeTrim,
      glowFn: lancetGlow,
      glassFn,
      pointed: true,
      depth: 4,
      trimFn: brassFn,
    });
  }
  for (const [wallX, dir] of [[99, 1], [28, -1]]) {
    drawLancetWindowX(g, 48, 56, 66, 84, wallX, dir, {
      frameFn: limeTrim,
      sillFn: limeTrim,
      glowFn: lancetGlow,
      glassFn,
      pointed: true,
      depth: 4,
      trimFn: brassFn,
    });
    drawLancetWindowX(g, 71, 79, 66, 84, wallX, dir, {
      frameFn: limeTrim,
      sillFn: limeTrim,
      glowFn: lancetGlow,
      glassFn,
      pointed: true,
      depth: 4,
      trimFn: brassFn,
    });
  }

  // Rising corner pilasters framing the middle shaft
  for (const [cx0, cz0] of [[26, 26], [96, 26], [26, 96], [96, 96]]) {
    fillBox(g, cx0, 56, cz0, cx0 + 5, 130, cz0 + 5, limeTrim, 'ashlar');
    fillBox(g, cx0 - 1, 90, cz0 - 1, cx0 + 6, 92, cz0 + 6, brassFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 4. Four-Faced Glowing Clock Stage (y = 92..129, exact even-odd 2x2x2 dials!)
  // ---------------------------------------------------------------------------
  fillBox(g, 24, 90, 24, 103, 93, 103, limeTrim, 'ashlar');
  fillBox(g, 28, 94, 28, 99, 129, 99, (x, y, z) => (x === 28 || x === 99 ? limeZY(x, y, z) : limeXY(x, y, z)), 'ashlar');
  clearBox(g, 36, 94, 36, 91, 126, 91);

  const dialY = 111;
  const dialR = 12.5;
  drawClockDialZ(g, 64, dialY, 99, 1, dialR, { frameFn: limeTrim, brassFn, ironFn, dialGlowFn: dialGlow });
  drawClockDialZ(g, 64, dialY, 28, -1, dialR, { frameFn: limeTrim, brassFn, ironFn, dialGlowFn: dialGlow });
  drawClockDialX(g, 64, dialY, 99, 1, dialR, { frameFn: limeTrim, brassFn, ironFn, dialGlowFn: dialGlow });
  drawClockDialX(g, 64, dialY, 28, -1, dialR, { frameFn: limeTrim, brassFn, ironFn, dialGlowFn: dialGlow });

  // Four ornamental red-slate clock gablets with brass finials crowning each dial
  for (let h = 0; h <= 12; h += 1) {
    const hw = Math.max(1, 16 - h);
    const y = 127 + h;
    // +Z and -Z gablets
    fillBox(g, cx - hw, y, 98, cx + hw, y, 102, h >= 11 || Math.abs(hw) <= 2 ? brassFn : redSlateX, h >= 11 ? 'brass' : 'tile');
    fillBox(g, cx - hw + 2, y, 99, cx + hw - 2, y, 100, limeTrim, 'ashlar');
    fillBox(g, cx - hw, y, 25, cx + hw, y, 29, h >= 11 || Math.abs(hw) <= 2 ? brassFn : redSlateX, h >= 11 ? 'brass' : 'tile');
    fillBox(g, cx - hw + 2, y, 27, cx + hw - 2, y, 28, limeTrim, 'ashlar');
    // +X and -X gablets
    fillBox(g, 98, y, cz - hw, 102, y, cz + hw, h >= 11 || Math.abs(hw) <= 2 ? brassFn : redSlateZ, h >= 11 ? 'brass' : 'tile');
    fillBox(g, 99, y, cz - hw + 2, 100, y, cz + hw - 2, limeTrim, 'ashlar');
    fillBox(g, 25, y, cz - hw, 29, y, cz + hw, h >= 11 || Math.abs(hw) <= 2 ? brassFn : redSlateZ, h >= 11 ? 'brass' : 'tile');
    fillBox(g, 27, y, cz - hw + 2, 28, y, cz + hw - 2, limeTrim, 'ashlar');
  }
  for (const [fx, fz] of [[cx, 100], [cx, 27], [100, cz], [27, cz]]) {
    fillBox(g, fx - 1, 139, fz - 1, fx + 1, 143, fz + 1, brassFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 5. Open Bronze Carillon Bell Gallery (y = 130..157)
  // ---------------------------------------------------------------------------
  fillBox(g, 22, 128, 22, 105, 131, 105, limeTrim, 'ashlar');
  fillBox(g, 24, 132, 24, 103, 133, 103, plasterVault, 'plaster');

  // Openwork perimeter parapet balustrade (with corner lantern pinnacles)
  for (let i = 26; i <= 101; i += 6) {
    fillBox(g, i, 134, 24, i + 1, 138, 25, limeTrim, 'ashlar');
    fillBox(g, i, 134, 102, i + 1, 138, 103, limeTrim, 'ashlar');
    fillBox(g, 24, 134, i, 25, 138, i + 1, limeTrim, 'ashlar');
    fillBox(g, 102, 134, i, 103, 138, i + 1, limeTrim, 'ashlar');
  }
  fillBox(g, 24, 138, 24, 103, 139, 26, limeTrim, 'ashlar');
  fillBox(g, 24, 138, 101, 103, 139, 103, limeTrim, 'ashlar');
  fillBox(g, 24, 138, 24, 26, 139, 103, limeTrim, 'ashlar');
  fillBox(g, 101, 138, 24, 103, 139, 103, limeTrim, 'ashlar');

  // 4 corner pinnacle stone turrets crowned with glowing brass lantern beacons
  for (const [px, pz] of [[24, 24], [98, 24], [24, 98], [98, 98]]) {
    fillBox(g, px, 132, pz, px + 5, 148, pz + 5, limeTrim, 'ashlar');
    fillBox(g, px + 1, 149, pz + 1, px + 4, 152, pz + 4, lampGlow, 'emissive_rune');
    fillBox(g, px, 153, pz, px + 5, 154, pz + 5, brassFn, 'brass');
    fillBox(g, px + 1, 155, pz + 1, px + 4, 159, pz + 4, redSlateX, 'tile');
    fillBox(g, px + 2, 160, pz + 2, px + 3, 163, pz + 3, brassFn, 'brass');
  }

  // 4 intermediate slender gallery pillars supporting the upper spire ring beam
  for (const [mx, mz] of [[46, 26], [78, 26], [46, 98], [78, 98], [26, 46], [26, 78], [98, 46], [98, 78]]) {
    fillBox(g, mx, 132, mz, mx + 3, 150, mz + 3, limeTrim, 'ashlar');
    fillBox(g, mx - 1, 148, mz - 1, mx + 4, 149, mz + 4, brassFn, 'brass');
  }

  // Heavy oak & iron carillon bell-frame crossing inside the open gallery
  fillBox(g, 28, 148, 62, 99, 150, 65, oakFn, 'timber');
  fillBox(g, 62, 148, 28, 65, 150, 99, oakFn, 'timber');
  fillBox(g, 38, 146, 38, 89, 147, 89, ironFn, 'iron');
  clearBox(g, 42, 146, 42, 85, 147, 85);

  // Monumental central bronze tenor bell + four flanking carillon treble bells
  drawBronzeBell(g, 64, 147, 64, 8.8, 13, brassFn, ironFn, oakFn);
  drawBronzeBell(g, 48, 146, 64, 4.8, 9, brassFn, ironFn, oakFn);
  drawBronzeBell(g, 80, 146, 64, 4.8, 9, brassFn, ironFn, oakFn);
  drawBronzeBell(g, 64, 146, 48, 4.8, 9, brassFn, ironFn, oakFn);
  drawBronzeBell(g, 64, 146, 80, 4.8, 9, brassFn, ironFn, oakFn);

  // ---------------------------------------------------------------------------
  // 6. Soaring Red-Slate Shingled Spire Roof & Gilded Sun-Star Finial (y = 151..191)
  // ---------------------------------------------------------------------------
  fillBox(g, 26, 150, 26, 101, 152, 101, limeTrim, 'ashlar');
  fillOctagon(g, cx, cz, 151, 153, 39, brassFn, 'brass', 28);

  for (let y = 153; y <= 181; y += 1) {
    const t = (y - 153) / 28;
    const outerR = Math.max(4.5, 36 * Math.pow(1 - t, 0.92));
    const innerR = Math.max(-1, outerR - 4.2);
    const useTrim = y === 153 || y === 164 || y === 175;
    fillOctagon(
      g,
      cx,
      cz,
      y,
      y,
      outerR,
      (x, py, z) => (useTrim ? brassFn(x, py, z) : (Math.abs(x - cx) > Math.abs(z - cz) ? redSlateZ(x, py, z) : redSlateX(x, py, z))),
      useTrim ? 'brass' : 'tile',
      innerR
    );
  }
  clearOctagon(g, cx, cz, 154, 169, 11);

  // Four steep red-slate dormer lucarnes with glowing lancets protruding cleanly on spire flanks
  for (const [dx, dz, isZ] of [[0, 26, true], [0, -26, true], [26, 0, false], [-26, 0, false]]) {
    if (isZ) {
      fillBox(g, cx - 5, 153, cz + dz - 5, cx + 4, 162, cz + dz + 5, limeTrim, 'ashlar');
      fillBox(g, cx - 2, 155, cz + dz + (dz > 0 ? 4 : -5), cx + 1, 159, cz + dz + (dz > 0 ? 5 : -4), lampGlow, 'emissive_rune');
      for (let h = 0; h <= 6; h += 1) {
        fillBox(g, cx - 6 + h, 162 + h, cz + dz - 6, cx + 5 - h, 162 + h, cz + dz + 6, h >= 5 ? brassFn : redSlateX, h >= 5 ? 'brass' : 'tile');
      }
    } else {
      fillBox(g, cx + dx - 5, 153, cz - 5, cx + dx + 5, 162, cz + 4, limeTrim, 'ashlar');
      fillBox(g, cx + dx + (dx > 0 ? 4 : -5), 155, cz - 2, cx + dx + (dx > 0 ? 5 : -4), 159, cz + 1, lampGlow, 'emissive_rune');
      for (let h = 0; h <= 6; h += 1) {
        fillBox(g, cx + dx - 6, 162 + h, cz - 6 + h, cx + dx + 6, 162 + h, cz + 5 - h, h >= 5 ? brassFn : redSlateZ, h >= 5 ? 'brass' : 'tile');
      }
    }
  }

  // Gilded bronze spire collar, finial orb, and sun-star spire tip (y = 180..191, exact 2x2 cap!)
  fillCylinder(g, cx, cz, 180, 182, 4.8, brassFn, 'brass');
  fillCylinder(g, cx, cz, 183, 185, 3.0, brassFn, 'brass');
  fillBox(g, cx - 7, 184, cz - 1, cx + 8, 185, cz + 1, brassFn, 'brass');
  fillBox(g, cx - 1, 184, cz - 7, cx + 1, 185, cz + 8, brassFn, 'brass');
  fillBox(g, cx - 1, 186, cz - 1, cx + 2, 189, cz + 2, brassFn, 'brass');
  // Exact 2x2 even-odd aligned spire finial tip hitting y = 191 (9.60m exact!)
  fillBox(g, cx - 1, 188, cz - 1, cx, 191, cz, (x, y, z) => shadeColorHex(brassFn(x, y, z), 1.15), 'brass');

  // Final safety sweep enforcing unobstructed 1.60m x 2.20m pedestrian crossing tunnels
  clearBox(g, 48, 4, 4, 79, 47, 123);
  clearBox(g, 4, 4, 48, 123, 47, 79);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_plaza_apron`,
      minX: -2.8,
      maxX: 2.8,
      minZ: -2.8,
      maxZ: 2.8,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_passage_ns`,
      minX: -0.8,
      maxX: 0.8,
      minZ: -2.8,
      maxZ: 2.8,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
    Object.freeze({
      id: `span_${entryId}_passage_ew`,
      minX: -2.8,
      maxX: 2.8,
      minZ: -0.8,
      maxZ: 0.8,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_bell_gallery`,
      minX: -1.8,
      maxX: 1.8,
      minZ: -1.8,
      maxZ: 1.8,
      topY: 6.7,
      bottomY: 6.4,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'plaster',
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
  name: '晨星编钟大钟楼',
  nameEn: 'Morningstar Carillon Clocktower',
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
