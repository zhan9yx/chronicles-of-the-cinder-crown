/**
 * @file src/content/packs/buildings_civic/regional_mausoleums_and_barrow_tombs/tmb_silverwoods_moss_elven_sepulcher.js
 * Silverwoods Moss Elven Sepulcher (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 7.70m H x 7.00m D -> 140 x 154 x 140 vox):
 * - Serene mossy pale-marble circular forest sepulcher raised on tiered garden terraces
 * - Sculptural twisting ancient pale-birch roots (`timber` + dark lenticels + `endgrain`)
 *   embracing the plinth, fluted colonnade piers, and scalloped canopy ribs
 * - Arched brushed-silver filigree open crypt vestibule (`1.50m` W x `2.70m` H clear)
 *   with translucent pale-jade glass lancet wings
 * - Graceful ogival lotus-petal sculpted stone canopy dome crowned by a blossom-spire finial
 * - Four luminous pale-jade spirit-lanterns (`emissive_rune`) suspended in filigree cages
 * - Visible serene interior carved marble bier flanked by sage silk sanctuary drapes
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clearCylinder,
  clearRect,
  drawBeam6,
  drawCurve6,
  drawSarcophagus,
  drawSpiritLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishTombHandle,
  hash2,
  isInsideArch,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './tomb_helpers.js';

export const entryId = 'tmb_silverwoods_moss_elven_sepulcher';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.5; // 30 vox unobstructed (X = 59..88)
export const DOOR_CLEAR_HEIGHT_M = 2.7; // 54 vox unobstructed (Y = 10..63)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'soil',
  'foliage',
  'timber',
  'endgrain',
  'iron',
  'brass',
  'glass',
  'silk',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Exact occupied bounds: X = 4..143 (140 = 7.00m), Y = 0..153 (154 = 7.70m), Z = 4..143 (140 = 7.00m)
  const g = new VoxelCraftGrid(148, 164, 148, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 143;
  const cx = 74;
  const cz = 74;

  // Cause-driven pale silver-veined marble, pale birch bark, brushed silver filigree, moss, jade glow
  const marbleXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd4d6d0,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x9aa096,
    variation: 0.05,
    seed: 4101,
  });
  const marbleAshlar = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xc9cdc5,
      plane: 'xy',
      courseH: 6,
      blockW: 11,
      mortarHex: 0x8e9589,
      variation: 0.05,
      seed: 4111,
    }),
    y, 0, 150, 0.86, 1.06
  );
  const marblePlaster = paint('plaster', 0xdcded8, { plane: 'xy', variance: 0.04 });
  const mossyStone = (x, y, z) => lerpColorHex(
    0x7c8478,
    0x566b4c,
    hash2(x >> 2, z >> 2, 4123) > 0.62 ? 0.45 : 0.08
  );
  const soilFn = makeToneNoise(0x4b4032, 0x5f503f, 4131, 2);
  const mossFn = (x, y, z) => {
    const t = hash2(x >> 1, z >> 1, 4139);
    return t > 0.86 ? 0xdfe8d4 : lerpColorHex(0x3f6e44, 0x6ea062, t);
  };
  const birchBarkFn = (x, y, z) => {
    const band = ((y % 7 === 0) && hash2(x >> 1, y >> 1, 4153) > 0.35) || ((y % 11 === 0) && hash2(z >> 1, y, 4157) > 0.48);
    if (band) return 0x4b4844;
    return lerpColorHex(0xd2cfc6, 0xe8e5dd, hash2(x >> 2, y >> 2, 4163));
  };
  const endgrainFn = paint('endgrain', 0xb69c78, { variance: 0.08 });
  // Brushed silver filigree authored on canonical 'iron'
  const silverFn = paint('metal', 0xc2ccd6, { variance: 0.05 });
  const champGoldFn = paint('metal', 0xcab87e, { variance: 0.06 });
  const jadeGlassFn = (x, y, z) => lerpColorHex(0x7ac7b4, 0xbbe8d9, 0.5 + 0.5 * Math.sin(y * 0.16 + x * 0.12));
  const silkFn = paint('silk', 0x99b3a4, { variance: 0.06 });
  const jadeGlowFn = (x, y, z) => lerpColorHex(0x52dfa9, 0xc7ffea, 0.45 + 0.55 * Math.sin(y * 0.32 + x * 0.22 + z * 0.22));

  // 1) Tiered Circular Mossy Pale-Marble Forest Terrace (y = 0..9)
  fillCylinder(g, cx, cz, 0, 1, 69, mossyStone, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, mossyStone, 'stone');
  fillCylinder(g, cx, cz, 2, 5, 60, marbleAshlar, 'ashlar');
  fillCylinder(g, cx, cz, 6, 9, 52, marbleXZ, 'ashlar');

  // Soft mounded forest soil & emerald moss cushions encircling marble plinth
  for (let i = 0; i < 20; i += 1) {
    const ang = (i / 20) * Math.PI * 2;
    const bx = Math.round(cx + Math.cos(ang) * 58);
    const bz = Math.round(cz + Math.sin(ang) * 58);
    if (bz > 110 && Math.abs(bx - cx) < 26) continue;
    fillEllipsoid(g, bx, 3, bz, 6.5, 2.2, 6.5, soilFn, 'soil');
    fillEllipsoid(g, bx, 5, bz, 5.5, 2.0, 5.5, mossFn, 'foliage');
  }

  // Broad curved front entrance steps (+Z, X = 54..93)
  fillBox(g, 52, 2, 114, 95, 5, 130, marbleXZ, 'ashlar');
  fillBox(g, 54, 6, 110, 93, 9, 122, marbleXZ, 'ashlar');
  fillBox(g, 54, 0, 131, 93, 1, zMax, marbleXZ, 'ashlar');
  // Star-leaf inlaid mosaic medallion on open inner chamber floor (y = 9)
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const d = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (Math.abs(d - 18) < 1.2 || (d < 16 && Math.abs(Math.sin(ang * 4)) * d < 1.2)) {
        g.set(cx + dx, 9, cz + dz, champGoldFn(cx + dx, 9, cz + dz), 'brass');
      }
    }
  }

  // 2) Graceful Octagonal Elven Rotunda Pillars, Curved Walls & Jade Lancet Bays (y = 10..74)
  const wallR = 40;
  fillOctPrism(g, cx, cz, 10, 74, wallR, marblePlaster, 'plaster', wallR - 5);
  clearCylinder(g, cx, cz, 10, 74, wallR - 5);
  // Carve arched openings on all 8 octagonal bays except keep back sanctuary screen partially glazed
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const isFront = Math.abs(Math.sin(ang) - 1) < 0.2;
    const isBack = Math.abs(Math.sin(ang) + 1) < 0.2;
    if (isFront) continue; // front vestibule carved cleanly below
    const mx = Math.round(cx + Math.cos(ang) * (wallR - 2));
    const mz = Math.round(cz + Math.sin(ang) * (wallR - 2));
    const nx = Math.cos(ang);
    const nz = Math.sin(ang);
    const tx = -nz;
    const tz = nx;
    for (let y = 18; y <= 62; y += 1) {
      const hw = y <= 46 ? 8.5 : Math.max(0, 8.5 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 46) / 16, 2))));
      for (let u = -Math.ceil(hw); u <= Math.ceil(hw); u += 0.4) {
        for (let d = -5; d <= 5; d += 0.5) {
          const px = Math.round(mx + tx * u + nx * d);
          const pz = Math.round(mz + tz * u + nz * d);
          if (g.inBounds(px, y, pz)) g.clear(px, y, pz);
        }
        // Pale-jade translucent lancet glass pane + vertical silver filigree rib (anchored down to y=17 sill)
        for (const dOff of [-0.4, 0.4]) {
          const gx = Math.round(mx + tx * u + nx * dOff);
          const gz = Math.round(mz + tz * u + nz * dOff);
          if (!g.inBounds(gx, y, gz)) continue;
          const hasGlass = isBack || i % 2 === 0;
          if (Math.abs(u) <= 0.9 || (hasGlass && Math.abs(y - 44) <= 1 && Math.abs(u) < hw)) {
            g.set(gx, y, gz, silverFn(gx, y, gz), 'iron');
            if (y === 18) {
              g.set(gx, 17, gz, silverFn(gx, 17, gz), 'iron');
              g.set(gx, 16, gz, marbleAshlar(gx, 16, gz), 'ashlar');
            }
          } else if (hasGlass) {
            g.set(gx, y, gz, jadeGlassFn(gx, y, gz), 'glass');
            // Subtle pale-jade glow backing behind rear apse lancet
            if (isBack && y >= 24 && y <= 54) {
              const bx = Math.round(mx + tx * u - nx * 2.0);
              const bz = Math.round(mz + tz * u - nz * 2.0);
              if (g.inBounds(bx, y, bz)) g.set(bx, y, bz, jadeGlowFn(bx, y, bz), 'emissive_rune');
            }
          }
        }
      }
    }
    // Silver arch brow trim around every side opening (strictly 2x1x2 contiguous)
    for (let y = 46; y <= 65; y += 1) {
      const t = (y - 46) / 19;
      const hw = 10 * Math.sqrt(Math.max(0, 1 - t * t));
      for (const s of [-1, 1]) {
        const px = Math.round(mx + tx * s * hw + nx * 2.0);
        const pz = Math.round(mz + tz * s * hw + nz * 2.0);
        fillBox(g, px - 1, y, pz - 1, px + 1, y, pz + 1, silverFn, 'iron');
      }
    }
  }

  // Eight slender fluted pale-marble perimeter columns with gilded leaf capitals
  for (let i = 0; i < 8; i += 1) {
    const ang = ((i + 0.5) / 8) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(ang) * (wallR + 1));
    const pz = Math.round(cz + Math.sin(ang) * (wallR + 1));
    fillCylinder(g, px, pz, 10, 14, 4.2, marbleAshlar, 'ashlar');
    fillCylinder(g, px, pz, 15, 67, 2.8, marblePlaster, 'plaster');
    fillCylinder(g, px, pz, 68, 72, 4.2, champGoldFn, 'brass');
    fillCylinder(g, px, pz, 73, 75, 4.8, marbleAshlar, 'ashlar');
  }
  // Upper silver frieze ring beneath scalloped lotus dome
  fillCylinder(g, cx, cz, 71, 74, wallR + 2, silverFn, 'iron', wallR - 5);
  fillCylinder(g, cx, cz, 75, 77, wallR + 3.5, marbleAshlar, 'ashlar', wallR - 4);

  // 3) Grand Arched Silver-Filigree Open Crypt Vestibule (+Z)
  fillBox(g, 50, 10, 104, 97, 82, 120, marbleAshlar, 'ashlar');
  const doorMidX = 73.5;
  const doorHalfW = 15.0; // X = 59..88 -> 30 vox = 1.50m unobstructed
  const doorSpringY = 63; // keep entire Y=10..63 rectangular height unobstructed
  const doorApexY = 82;
  // Pointed brushed-silver filigree portal archivolts & leaf cresting around entry
  for (let y = 10; y <= doorApexY + 6; y += 1) {
    for (let x = 49; x <= 98; x += 1) {
      const inner = isInsideArch(x, y, doorMidX, doorHalfW + 0.1, doorSpringY, doorApexY, true);
      const outer = isInsideArch(x, y, doorMidX, doorHalfW + 3.8, doorSpringY, doorApexY + 4.5, true);
      if (outer && !inner) {
        fillBox(g, x, y, 117, x, y, 122, silverFn, 'iron');
      }
    }
  }
  // Carve completely unobstructed portal tunnel after archivolts so zero trim intrudes
  clearRect(g, 59, 10, 90, 88, 63, 143);
  for (let y = 64; y <= doorApexY; y += 1) {
    for (let x = 58; x <= 89; x += 1) {
      if (isInsideArch(x, y, doorMidX, doorHalfW, doorSpringY, doorApexY, true)) {
        clearRect(g, x, y, 90, x, y, 124);
      }
    }
  }
  // Sweeping filigree porch gable hood with jade glass tympanum behind silver tracery
  for (let dy = 0; dy <= 22; dy += 1) {
    const y = 82 + dy;
    const hw = Math.max(2, Math.round(25 * (1 - dy / 22)));
    fillBox(g, cx - hw, y, 104, cx + hw, y, 118, marblePlaster, 'plaster');
    fillBox(g, cx - hw - 1, y, 116, cx - hw + 2, y + 1, 123, silverFn, 'iron');
    fillBox(g, cx + hw - 2, y, 116, cx + hw + 1, y + 1, 123, silverFn, 'iron');
  }
  // Silver filigree apex blossom finial atop porch gable + vertical crescent leaf tympanum medallion facing +Z
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.0) {
        g.set(cx + dx, 89 + dy, 118, silverFn(cx + dx, 89 + dy, 118), 'iron');
        g.set(cx + dx, 89 + dy, 119, d <= 3.0 ? jadeGlowFn(cx + dx, 89 + dy, 119) : silverFn(cx + dx, 89 + dy, 119), d <= 3.0 ? 'emissive_rune' : 'iron');
        if (d <= 3.0) g.set(cx + dx, 89 + dy, 118, jadeGlowFn(cx + dx, 89 + dy, 118), 'emissive_rune');
      }
    }
  }
  fillBox(g, cx - 1, 104, 118, cx, 112, 120, silverFn, 'iron');
  fillBox(g, cx - 2, 108, 117, cx + 1, 110, 121, champGoldFn, 'brass');

  // 4) Sculpted Floral Lotus-Petal Stone Canopy Dome (y = 76..136) + Blossom-Spire Finial (y = 153)
  const domeBaseY = 76;
  const domeTopY = 136;
  const domeH = domeTopY - domeBaseY;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const y = domeBaseY + dy;
    const t = dy / domeH;
    // Graceful ogival pointed-lotus curve
    const baseR = 40.5 * Math.pow(Math.max(0, 1 - Math.pow(t, 1.38)), 0.65);
    if (baseR < 2.2) continue;
    const ir = Math.ceil(baseR + 5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // 8 scalloped overlapping floral stone petals
        const petalWave = Math.abs(Math.cos(ang * 4));
        const petalOut = baseR + 3.2 * petalWave * (1 - t * 0.6);
        const petalIn = Math.max(0, baseR - 3.6);
        if (d > petalOut || d < petalIn) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        const isRib = Math.abs(Math.sin(ang * 4)) > 0.94;
        const isOculusSlit = petalWave < 0.22 && dy > 6 && dy < 38;
        if (isRib) {
          g.set(px, y, pz, silverFn(px, y, pz), 'iron');
        } else if (isOculusSlit && d >= petalIn + 0.5 && d <= petalOut - 0.5) {
          g.set(px, y, pz, jadeGlassFn(px, y, pz), 'glass');
          if (d < petalIn + 2.0) g.set(px, y, pz, jadeGlowFn(px, y, pz), 'emissive_rune');
        } else if (hash2(px >> 2, pz >> 2, 4177) > 0.78 && petalWave < 0.45 && dy < 30) {
          g.set(px, y, pz, mossFn(px, y, pz), 'foliage');
        } else {
          g.set(px, y, pz, (dy % 6 === 0 ? marbleAshlar : marblePlaster)(px, y, pz), dy % 6 === 0 ? 'ashlar' : 'plaster');
        }
      }
    }
  }
  // Crowned lotus blossom spire finial solidly bridged inside gold ring (exact apex y = 153)
  fillCylinder(g, cx, cz, 129, 134, 9.0, marbleAshlar, 'ashlar');
  fillCylinder(g, cx, cz, 133, 143, 4.0, silverFn, 'iron');
  fillCylinder(g, cx, cz, 138, 141, 6.4, champGoldFn, 'brass', 3.4);
  fillEllipsoid(g, cx, 145, cz, 3.4, 4.8, 3.4, jadeGlowFn, 'emissive_rune');
  fillBox(g, cx - 1, 148, cz - 1, cx, 153, cz, silverFn, 'iron');
  fillBox(g, cx - 2, 152, cz - 2, cx + 1, 153, cz + 1, champGoldFn, 'brass');

  // 5) Ancient Pale-Birch Embracing Roots & Upper Canopy Bough (6-connected, organic tapering)
  const roots = [
    [[18, 0, 96], [28, 12, 96], [34, 30, 88], [38, 52, 80], [44, 72, 74]],
    [[20, 0, 44], [30, 14, 48], [38, 36, 46], [42, 62, 52], [46, 82, 58]],
    [[128, 0, 48], [116, 16, 52], [110, 38, 50], [106, 62, 56], [98, 86, 60], [88, 108, 66]],
    [[126, 0, 102], [116, 10, 98], [110, 26, 92], [106, 44, 86]],
    [[64, 0, 16], [68, 18, 28], [72, 42, 32], [74, 68, 34]],
  ];
  for (let i = 0; i < roots.length; i += 1) {
    drawCurve6(g, roots[i], (t) => 3.5 - 1.5 * t, birchBarkFn, 'timber');
    // Small exposed pale endgrain stub knot near base
    const p0 = roots[i][0];
    fillEllipsoid(g, p0[0], p0[1] + 2, p0[2], 2.2, 1.8, 2.2, endgrainFn, 'endgrain');
    // Trailing emerald moss/ivy draping softly over root shoulders
    const pMid = roots[i][Math.floor(roots[i].length * 0.5)];
    fillEllipsoid(g, pMid[0], pMid[1] + 2, pMid[2], 4.2, 3.0, 4.2, mossFn, 'foliage');
  }
  // Lush draped moss garlands cascading along lotus dome lower rim & gnarled birch crown canopy
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + 0.35;
    const mx = Math.round(cx + Math.cos(ang) * 39);
    const mz = Math.round(cz + Math.sin(ang) * 39);
    if (mz > 100 && Math.abs(mx - cx) < 22) continue;
    fillEllipsoid(g, mx, 79, mz, 5.2, 3.6, 5.2, mossFn, 'foliage');
    fillEllipsoid(g, mx, 73, mz, 3.6, 4.2, 3.6, mossFn, 'foliage');
  }
  fillEllipsoid(g, 92, 108, 60, 12, 6.2, 11, mossFn, 'foliage');
  fillEllipsoid(g, 102, 98, 56, 9.0, 5.2, 9.0, mossFn, 'foliage');
  fillEllipsoid(g, 84, 116, 62, 8.0, 4.2, 7.5, mossFn, 'foliage');

  // 6) Four Luminous Pale-Jade Spirit-Lanterns (2 outer curling croziers, 2 interior hanging)
  for (const side of [-1, 1]) {
    const px = side < 0 ? 46 : 101;
    // Sculpted silver-birch & brushed-silver shepherd crozier anchored cleanly at y = 6..58
    drawCurve6(
      g,
      [
        [px, 6, 128],
        [px, 32, 128],
        [px, 50, 127],
        [px - side * 4, 56, 128],
      ],
      () => 1.5,
      silverFn,
      'iron'
    );
    drawSpiritLantern(g, px - side * 4, 55, 128, 3, silverFn, 'iron', champGoldFn, 'brass', jadeGlowFn);
    // Curved silver cantilever bracket anchored directly into upper rotunda cornice ring (wallR=39)
    drawCurve6(
      g,
      [
        [cx + side * 38, 72, 72],
        [cx + side * 30, 74, 72],
        [cx + side * 20, 74, 72],
      ],
      () => 1.35,
      silverFn,
      'iron'
    );
    drawSpiritLantern(g, cx + side * 20, 74, 72, 14, silverFn, 'iron', champGoldFn, 'brass', jadeGlowFn);
  }

  // 7) Serene Interior Marble Bier + Soft Sage Silk Canopy Drapes
  drawSarcophagus(g, cx, 10, 62, 6, 11, {
    daisFn: marbleXZ,
    bodyFn: marbleAshlar,
    lidFn: marblePlaster,
    trimFn: champGoldFn,
    daisMat: 'ashlar',
    bodyMat: 'ashlar',
    lidMat: 'plaster',
    trimMat: 'brass',
  });
  // Hanging sage silk drapes pinned against flanking rear interior piers
  for (const side of [-1, 1]) {
    const dx = cx + side * 26;
    drawBeam6(g, dx - 3, 60, 48, dx + 3, 60, 48, champGoldFn, 'brass', 0, 1, 1);
    fillBox(g, dx - 3, 22, 48, dx + 3, 59, 49, silkFn, 'silk');
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_stairs`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 2.0,
      maxZ: 3.4,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_vestibule_floor`,
      minX: -0.75,
      maxX: 0.75,
      minZ: 0.9,
      maxZ: 2.3,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rotunda_floor`,
      minX: -1.6,
      maxX: 1.6,
      minZ: -1.6,
      maxZ: 1.0,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_bier_dais`,
      minX: -0.55,
      maxX: 0.55,
      minZ: -1.3,
      maxZ: 0.1,
      topY: 0.7,
      bottomY: 0.5,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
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
  name: '银林苔石精灵灵墓',
  nameEn: 'Silverwoods Moss Elven Sepulcher',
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
