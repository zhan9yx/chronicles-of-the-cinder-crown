/**
 * @file meg_cinder_oathbreaker_pyre_stele.js
 * Monument 5: Cinder Abyss cracked obsidian-and-basalt towering war-stele
 * wrapped in forged black-iron shackle collars & catenary binding chains with
 * glowing molten-orange runic fracture seams (PURE `emissive_rune`, ZERO static
 * `magma` fluid material!).
 *
 * Grid: 112 x 152 x 112 @ 0.0625 m = 7.00 m x 9.50 m x 7.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, iron, emissive_rune
 * Biome: cinder_abyss_basalt_caldera (canonical subBiome: cinder_charred_thicket)
 */

import {
  VOXEL_SIZE_METERS,
  drawChainCatenary,
  fillPolygonSlab,
  hash2,
  hash3,
  inspectAndFinalizeMegalith,
  lerp,
  makeEmissiveCrystalPainter,
  makeMegalithGrid,
  makeStoneTriPainter,
  makeStrataRockPainter,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  stampCrystalBipyramid,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'meg_cinder_oathbreaker_pyre_stele';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'iron', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

export function buildVisual(ctx = {}) {
  const g = makeMegalithGrid(112, 152, 112, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 56;
  const cz = 56;

  // Palettes (cool-highlighted obsidian basalt never flat black, scorched tuff ashlar, forged black-iron, molten-orange pure emissive_rune)
  const obsidian = makeStrataRockPainter(
    [0x242632, 0x2f3344, 0x3b4056, 0x484f68, 0x56607d],
    { bandH: 6, cellW: 6, seed: 199, dampTopY: 18, dampFactor: 0.78, peakY: 146, peakLift: 1.08, crackChance: 0.1 }
  );
  const basaltCrag = makeStrataRockPainter(
    [0x28272b, 0x343238, 0x413e46, 0x4e4952],
    { bandH: 4, cellW: 5, seed: 211, crackChance: 0.12 }
  );
  const scorchedAshlar = makeStoneTriPainter('ashlar', 0x584c48, {
    courseH: 5,
    blockW: 8,
    blockD: 8,
    variance: 0.08,
    dampTopY: 18,
    dampFactor: 0.75,
  });
  const blackIron = paint('metal', 0x2a2d34, { variance: 0.08 });
  const ironEdge = paint('metal', 0x4f5562, { variance: 0.07 });
  // Pure emissive_rune molten fracture gradient (NO static magma fluid!)
  const moltenCore = makeEmissiveCrystalPainter(0xf0eaa8, 0xf07822, 0xc82e12, 811);
  const moltenRim = makeEmissiveCrystalPainter(0xf0b23c, 0xec5618, 0xa8200c, 829);

  // 1. Volcanic Basalt Column Cluster Crag Base (y = 0..14)
  fillPolygonSlab(g, cx, 0, 5, cz, 52, 0, basaltCrag, 'stone', { sides: 8 });
  // Jagged hexagonal basalt column outcrops ringing the caldera foot
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const dist = 42 + (i % 2) * 5;
    const bx = Math.round(cx + Math.cos(ang) * dist);
    const bz = Math.round(cz + Math.sin(ang) * dist);
    const bh = 8 + Math.round(hash2(i, 3, 29) * 10);
    fillPolygonSlab(g, bx, 0, bh, bz, 6.2, 0, basaltCrag, 'stone', { sides: 6 });
  }

  // 2. Two-tier Scorched Volcanic Tuff Ashlar Dais (y = 5..21)
  fillPolygonSlab(g, cx, 5, 13, cz, 40, 0, scorchedAshlar, 'ashlar', { sides: 8, bevelTop: true });
  fillPolygonSlab(g, cx, 13, 21, cz, 30, 0, scorchedAshlar, 'ashlar', { sides: 8, bevelTop: true });

  // 4 Cardinal radial glowing molten-orange fracture trenches inlaid across the dais (even 2x2)
  for (let d = 12; d <= 38; d += 2) {
    putEven2x2(g, cx - 1, d <= 28 ? 20 : 12, cz + d, moltenRim, 'emissive_rune', 'y', 2);
    putEven2x2(g, cx - 1, d <= 28 ? 20 : 12, cz - d, moltenRim, 'emissive_rune', 'y', 2);
    putEven2x2(g, cx + d, d <= 28 ? 20 : 12, cz - 1, moltenRim, 'emissive_rune', 'y', 2);
    putEven2x2(g, cx - d, d <= 28 ? 20 : 12, cz - 1, moltenRim, 'emissive_rune', 'y', 2);
  }

  // 3. Towering Cracked Obsidian-and-Basalt War-Stele (y = 20..148)
  for (let y = 20; y <= 148; y += 1) {
    const t = (y - 20) / 128;
    const hx = lerp(22.5, 15.5, Math.pow(t, 0.95));
    const hz = lerp(13.0, 8.6, Math.pow(t, 0.95));
    const ix0 = Math.floor(cx - hx);
    const ix1 = Math.ceil(cx + hx);
    const iz0 = Math.floor(cz - hz);
    const iz1 = Math.ceil(cz + hz);
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        // Monumental broad chamfered blade-stele section
        if (dx + dz > hx + hz - 3.6) continue;
        // Dramatic battle-scarred broken crown horn silhouette above y = 122!
        if (y > 122) {
          const u = (x - cx) / hx; // -1 .. +1
          // Left horn soars to 148, right horn breaks at 139, deep jagged V-notch in the middle
          const maxH = u < -0.15
            ? lerp(124, 148, Math.min(1, (-u - 0.15) / 0.85))
            : u > 0.15
              ? lerp(124, 139, Math.min(1, (u - 0.15) / 0.85))
              : 124;
          if (y > maxH) continue;
        }
        // Subtle recessed scorched ashlar epitaph trim panels framing the front/rear faces
        const onPanelFace = (dz > hz - 2.0) && dx >= 6 && dx <= hx - 4 && y >= 28 && y <= 116;
        const mat = onPanelFace ? 'ashlar' : 'stone';
        const col = onPanelFace
          ? scorchedAshlar.xy(x, y, z)
          : (dz >= dx ? obsidian(x, y, z) : basaltCrag(x, y, z));
        // Slight chipped war scars on outer edges
        const scar = hash3(Math.floor(x / 3), Math.floor(y / 4), Math.floor(z / 3), 241);
        if (dx > hx - 1.2 && scar < 0.11 && y > 32 && y < 120) continue;
        putVox(g, x, y, z, col, mat);
      }
    }
  }

  // Deep central molten chest-rift fissure bursting cleanly OUT of Front (+Z) & Rear (-Z)!
  // Aligned strictly on even 2x2 coordinates & spanning flush to the outer stone surface.
  for (let y = 26; y <= 122; y += 2) {
    const zig = Math.round(Math.sin(y * 0.11) * 2.0) * 2;
    const width = y > 52 && y < 98 ? 2 : 1; // Widens into roaring furnace heart in mid-chest!
    const t = (y - 20) / 128;
    const hz = lerp(13.0, 8.6, Math.pow(t, 0.95));
    const hx = lerp(22.5, 15.5, Math.pow(t, 0.95));
    const zFrontEven = Math.floor((cz + hz - 1.5) / 2) * 2;
    const zRearEven = Math.floor((cz - hz - 0.5) / 2) * 2;
    for (let w = -width + 1; w < width; w += 1) {
      const fx = cx + zig + w * 2;
      const col = Math.abs(w) === 0 ? moltenCore : moltenRim;
      putEven2x2(g, fx, y, zFrontEven, col, 'emissive_rune', 'z', 4);
      putEven2x2(g, fx, y, zRearEven, col, 'emissive_rune', 'z', 4);
    }
    // Diagonal branching fracture runes splitting outward across the scorched ashlar panels!
    if (y % 12 === 0 && y >= 36 && y <= 108) {
      for (let b = 0; b <= 4; b += 1) {
        const bxL = cx + zig - 2 - b * 2;
        const bxR = cx + zig + 2 + b * 2;
        const by = y + b * 2;
        if (Math.abs(bxL - cx) <= hx - 2) {
          putEven2x2(g, bxL, by, zFrontEven, moltenRim, 'emissive_rune', 'z', 4);
          putEven2x2(g, bxL, by, zRearEven, moltenRim, 'emissive_rune', 'z', 4);
        }
        if (Math.abs(bxR - cx) <= hx - 2) {
          putEven2x2(g, bxR, by, zFrontEven, moltenRim, 'emissive_rune', 'z', 4);
          putEven2x2(g, bxR, by, zRearEven, moltenRim, 'emissive_rune', 'z', 4);
        }
      }
    }
    // Glowing molten fracture seams erupting flush along Left (-X) & Right (+X) side bevels!
    if (y % 6 < 4 && y >= 30 && y <= 118) {
      const xLeftEven = Math.floor((cx - hx - 0.5) / 2) * 2;
      const xRightEven = Math.floor((cx + hx - 1.5) / 2) * 2;
      putEven2x2(g, xLeftEven, y, cz - 1, moltenRim, 'emissive_rune', 'x', 4);
      putEven2x2(g, xRightEven, y, cz - 1, moltenRim, 'emissive_rune', 'x', 4);
    }
  }
  // Roaring molten-orange core diamond burning inside the jagged broken crown V-notch!
  stampCrystalBipyramid(g, cx, 128, cz, 5.2, 12.5, 7.5, 5.2, moltenCore, 'emissive_rune', { octagonal: true });

  // 4. Three Heavy Forged Black-Iron Binding Collars & Spiked Shackle Brackets
  const collars = [
    { y: 46, hx: 22, hz: 13 },
    { y: 78, hx: 20, hz: 12 },
    { y: 108, hx: 18, hz: 11 },
  ];
  for (const c of collars) {
    // Wrap tight front/rear/side iron straps around the stele
    triBox(g, cx - c.hx, c.y, cz - c.hz, cx + c.hx, c.y + 4, cz - c.hz + 2, blackIron, 'iron');
    triBox(g, cx - c.hx, c.y, cz + c.hz - 2, cx + c.hx, c.y + 4, cz + c.hz, blackIron, 'iron');
    triBox(g, cx - c.hx, c.y, cz - c.hz, cx - c.hx + 2, c.y + 4, cz + c.hz, blackIron, 'iron');
    triBox(g, cx + c.hx - 2, c.y, cz - c.hz, cx + c.hx, c.y + 4, cz + c.hz, blackIron, 'iron');
    // Raised bright iron bevel rivets & central front/back padlock plates
    triBox(g, cx - 3, c.y - 1, cz + c.hz - 1, cx + 3, c.y + 5, cz + c.hz + 2, ironEdge, 'iron');
    triBox(g, cx - 3, c.y - 1, cz - c.hz - 2, cx + 3, c.y + 5, cz - c.hz + 1, ironEdge, 'iron');
    // Corner forged iron shackle lugs projecting diagonally out
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        triBox(
          g,
          cx + sx * (c.hx - 1),
          c.y,
          cz + sz * (c.hz - 1),
          cx + sx * (c.hx + 3),
          c.y + 4,
          cz + sz * (c.hz + 3),
          ironEdge,
          'iron'
        );
      }
    }
  }

  // Twin Forged Iron Crown Pyre-Brazier Horn Finials jutting up from upper collar shoulders!
  for (const s of [-1, 1]) {
    sweepTube6(g, [
      [cx + s * 18, 110, cz],
      [cx + s * 25, 118, cz],
      [cx + s * 24, 130, cz],
      [cx + s * 20, 138, cz],
    ], 2.2, 1.4, blackIron, 'iron');
    // Dry iron basket rim holding a blazing ember-rune coal (pure emissive_rune, zero fluid!)
    triBox(g, cx + s * 23 - 2, 128, cz - 2, cx + s * 23 + 2, 131, cz + 2, ironEdge, 'iron');
    g.ellipsoid(cx + s * 23, 132, cz, 2.0, 2.2, 2.0, moltenCore, 'emissive_rune');
  }

  // 5. Four Angled Forged Black-Iron Oath-Stake Bollards + Massive Tension Chains!
  const stakeSpecs = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  for (const [sx, sz] of stakeSpecs) {
    const baseStake = [cx + sx * 30, 8, cz + sz * 30];
    const midStake = [cx + sx * 36, 26, cz + sz * 36];
    const topStake = [cx + sx * 40, 44, cz + sz * 40];
    sweepTube6(g, [baseStake, midStake, topStake], 3.2, 1.8, blackIron, 'iron');
    // Heavy collar ring on stake
    triBox(g, midStake[0] - 2, midStake[1] + 5, midStake[2] - 2, midStake[0] + 2, midStake[1] + 9, midStake[2] + 2, ironEdge, 'iron');
    // Upper iron chain connecting upper stele collar lug -> stake iron collar!
    const lugUpper = [cx + sx * 20, 110, cz + sz * 13];
    const stakeAnchor = [midStake[0], midStake[1] + 7, midStake[2]];
    drawChainCatenary(g, lugUpper, stakeAnchor, 10, 1.45, blackIron, ironEdge, 'iron');
    // Secondary taut lower restraint chain anchoring mid collar lug -> stake base collar!
    const lugMid = [cx + sx * 22, 80, cz + sz * 14];
    drawChainCatenary(g, lugMid, [midStake[0] - sx * 2, midStake[1] - 4, midStake[2] - sz * 2], 7, 1.35, ironEdge, blackIron, 'iron');
  }

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeMegalith(entryId, g, ctx, {
    biomeKey: 'cinder_abyss_basalt_caldera',
    primarySubBiome: 'cinder_charred_thicket',
    polityId: 'cinder_abyss_cult',
    emissiveHex: '#f07822',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
