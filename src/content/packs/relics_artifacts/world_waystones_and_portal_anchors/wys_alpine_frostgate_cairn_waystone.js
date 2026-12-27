/**
 * @file wys_alpine_frostgate_cairn_waystone.js
 * Waystone 5: Alpine Frost Ridge snow-rimmed iron-strapped dark-granite
 * mountain-pass waystone lantern-pillar with glacial ice-crystal ribs and a
 * blazing glacial-blue northern-star travel glyph.
 *
 * Grid: 96 x 116 x 96 @ 0.0625 m = 6.00 m x 7.25 m x 6.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ice, iron, emissive_rune
 * Biome: alpine_frost_ridge | Polity: marches_ironthorn
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  fillPolygonSlab,
  hash2,
  inspectAndFinalizeWaystone,
  lerp,
  makeEmissiveCrystalPainter,
  makeIcePainter,
  makeStrataRockPainter,
  makeWaystoneGrid,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  stampCompassRoseInlay,
  stampCrystalBipyramid,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'wys_alpine_frostgate_cairn_waystone';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ice', 'iron', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

export function buildVisual(ctx = {}) {
  const g = makeWaystoneGrid(96, 116, 96, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 47.5;
  const cz = 47.5;

  // Palettes (blue-slate alpine granite contrasting cleanly against dark forged Ironthorn iron, crisp snow/ice, glacial-blue northern star)
  const darkGranite = makeStrataRockPainter(
    [0x3c4552, 0x4b5566, 0x5c687c, 0x6d7b90, 0x7e8da2],
    { bandH: 4, cellW: 5, seed: 89, dampTopY: 14, dampFactor: 0.78, peakY: 82, peakLift: 1.08, crackChance: 0.1 }
  );
  const graniteBase = makeStrataRockPainter(
    [0x2e3540, 0x3b4452, 0x495364, 0x586376],
    { bandH: 4, cellW: 5, seed: 101, crackChance: 0.12 }
  );
  const glacialIce = makeIcePainter([0x6698c4, 0x84b4d8, 0xa8d2ea, 0xc8e4ee, 0xdeedf0], 139);
  const snowDrift = makeIcePainter([0xc2dce8, 0xd0e4ee, 0xdcecf0, 0xe8f0f0], 157);
  const forgedIron = paint('metal', 0x262a33, { variance: 0.08 });
  const ironHighlight = paint('metal', 0x545d6b, { variance: 0.07 });
  const starCore = makeEmissiveCrystalPainter(0xe2f0f0, 0x4ed0f0, 0x1c78c8, 733);
  const starGlyph = makeEmissiveCrystalPainter(0xcff0f0, 0x3ebce8, 0x1866b4, 751);

  // 1. Snow-Rimmed Dark-Granite Mountain-Pass Cairn Base (y = 0..22)
  // Radius 40.8 (rotRad=PI/8) -> exact even-min (8/10) / odd-max (87/85) footprint (0.000% LOD drift).
  fillPolygonSlab(g, cx, 0, 5, cz, 40.8, 0, graniteBase, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  // Wind-swept snow rim blanket draping outer scree shoulders strictly inside octagon bounds
  for (let i = 0; i < 48; i += 1) {
    const ang = (i / 48) * Math.PI * 2;
    const dist = 32.5 + (i % 2) * 1.4;
    const sx = cx + Math.cos(ang) * dist;
    const sz = cz + Math.sin(ang) * dist;
    if (hash2(i, 3, 29) > 0.25) {
      g.ellipsoid(sx, 5.2, sz, 2.4 + hash2(i, 7, 13) * 0.9, 1.5, 2.4, snowDrift, 'ice');
    }
  }

  // Stacked concentric dry-stone cairn tiers banded with forged iron hoops
  fillPolygonSlab(g, cx, 5, 12, cz, 31.5, 0, darkGranite, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 11, 13, cz, 29.8, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 13, 20, cz, 23.5, 0, graniteBase, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 19, 21, cz, 22.0, 0, ironHighlight, 'iron', { sides: 8, rotRad: Math.PI / 8 });

  // Heavy Ironthorn forged anchor buttress claws clamping cairn into bedrock on diagonals
  const diagDirs = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  for (const [dx, dz] of diagDirs) {
    sweepTube6(g, [
      [cx + dx * 25.0, 4, cz + dz * 25.0],
      [cx + dx * 18.5, 14, cz + dz * 18.5],
      [cx + dx * 12.5, 22, cz + dz * 12.5],
    ], 2.2, 1.7, forgedIron, 'iron');
    // Iron bolt studs on claw knees
    g.ellipsoid(cx + dx * 18.5, 15.5, cz + dz * 18.5, 1.8, 1.6, 1.8, ironHighlight, 'iron');
  }

  // Glowing glacial-blue northern compass rose inlaid on cairn deck y = 13
  stampCompassRoseInlay(g, cx, 13, cz, {
    outerR: 26.5,
    innerR: 18.5,
    rayStart: 15.0,
    rayEnd: 28.0,
    metalCol: forgedIron,
    metalBrightCol: ironHighlight,
    metalMat: 'iron',
    runeCol: starGlyph,
    includeDiagonals: true,
    ringGlow: true,
    tickDepth: 2,
  });

  // Two rugged stacked snow-capped side wayfarer trail cairns (SW & NE)
  for (const [tx, tz, topH] of [[cx - 28.0, cz + 18.0, 17], [cx + 28.0, cz - 18.0, 15]]) {
    const layers = [5.0, 4.0, 3.0, 2.1];
    let curY = 4;
    for (let li = 0; li < layers.length; li += 1) {
      const r = layers[li];
      const h = li === 0 ? 4 : 3.5;
      g.ellipsoid(tx, curY + h * 0.5, tz, r, h * 0.65, r * 0.9, li % 2 === 0 ? graniteBase : darkGranite, 'stone');
      if (li === layers.length - 1 || li === 1) {
        g.ellipsoid(tx, curY + h * 0.9, tz, r * 0.85, 1.2, r * 0.78, snowDrift, 'ice');
      }
      curY += Math.min(h - 0.6, (topH - curY) + 1);
    }
    putEven2x2(g, tx, 9, tz + (tz > cz ? 3 : -4), starGlyph, 'emissive_rune', 'z', 2);
  }

  // 2. Iron-Strapped Dark-Granite Lantern Pillar Shaft (y = 21..56)
  for (let y = 21; y <= 56; y += 1) {
    const t = (y - 21) / 35;
    const half = lerp(11.8, 9.2, t);
    const bevel = lerp(3.2, 2.4, t);
    for (let z = 34; z <= 61; z += 1) {
      for (let x = 34; x <= 61; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx > half || dz > half) continue;
        if (dx + dz > half * 2 - bevel) continue;
        // Heavy forged-iron corner armor straps climbing all 4 chamfered edges!
        const isCornerStrap = dx + dz >= half * 2 - bevel - 2.1;
        const mat = isCornerStrap ? 'iron' : 'stone';
        const col = isCornerStrap
          ? (y % 6 === 0 ? ironHighlight(x, y, z) : forgedIron(x, y, z))
          : (y < 29 ? graniteBase(x, y, z) : darkGranite(x, y, z));
        putVox(g, x, y, z, col, mat);
      }
    }
  }
  // Riveted horizontal forged-iron clamping collars
  for (const by of [30, 44, 54]) {
    const t = (by - 21) / 35;
    const r = lerp(12.6, 10.2, t) + 1.2;
    fillPolygonSlab(g, cx, by, by + 2, cz, r, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, cx, by + 1, by + 1, cz, r + 0.8, 0, ironHighlight, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  }

  // Dynamic per-row outer face glacial-blue northern-star runes aligned cleanly between horizontal iron collars
  carveOuterFaceRuneBand(g, [
    '.#.',
    '###',
    '.#.',
  ], {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 22,
    faces: ['+z', '-z', '+x', '-x'],
    color: starGlyph,
    depth: 2,
    scanHalf: 15,
    onlyReplaceMats: ['stone'],
  });
  carveOuterFaceRuneBand(g, [
    '#.#',
    '###',
    '.#.',
  ], {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 36,
    faces: ['+z', '-z', '+x', '-x'],
    color: starGlyph,
    depth: 2,
    scanHalf: 15,
    onlyReplaceMats: ['stone'],
  });
  carveOuterFaceRuneBand(g, [
    '###',
    '.#.',
    '###',
  ], {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 47,
    faces: ['+z', '-z', '+x', '-x'],
    color: starCore,
    depth: 2,
    scanHalf: 14,
    onlyReplaceMats: ['stone'],
  });

  // 3. Glacial Ice-Crystal Ribs Embracing the Shaft & Lantern Cage (y = 20..82)
  for (const [dx, dz] of diagDirs) {
    // Sweeping dramatic jagged glacial crystal fin rising from iron-clad cairn base to lantern eave
    sweepTube6(g, [
      [cx + dx * 15.5, 19, cz + dz * 15.5],
      [cx + dx * 17.0, 38, cz + dz * 17.0],
      [cx + dx * 14.5, 58, cz + dz * 14.5],
      [cx + dx * 12.2, 76, cz + dz * 12.2],
      [cx + dx * 9.8, 82, cz + dz * 9.8],
    ], 2.6, 1.5, glacialIce, 'ice');
    // Secondary crisp lower ice crystal shard jutting upward from rib shoulder
    sweepTube6(g, [
      [cx + dx * 16.5, 24, cz + dz * 16.5],
      [cx + dx * 20.5, 36, cz + dz * 20.5],
      [cx + dx * 21.8, 44, cz + dz * 21.8],
    ], 2.0, 1.15, glacialIce, 'ice');
  }

  // 4. Open Forged-Iron Lantern Cage & Blazing Northern-Star Glyph Core (y = 56..83)
  const coreCY = 70.0;
  fillPolygonSlab(g, cx, 56, 59, cz, 11.4, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 59, 60, cz, 9.6, 0, snowDrift, 'ice', { sides: 8, rotRad: Math.PI / 8 });

  // 4 stout battered iron corner mullions leaving N/S/E/W wide open 360-degree lantern views
  for (const [dx, dz] of diagDirs) {
    sweepTube6(g, [
      [cx + dx * 9.2, 58, cz + dz * 9.2],
      [cx + dx * 9.8, 70, cz + dz * 9.8],
      [cx + dx * 9.0, 82, cz + dz * 9.0],
    ], 1.55, 1.45, forgedIron, 'iron');
    // Subtle iron highlight rivet collars
    g.ellipsoid(cx + dx * 9.8, 70, cz + dz * 9.8, 1.85, 1.35, 1.85, ironHighlight, 'iron');
  }

  // Solid base & crown iron sockets anchoring the blazing northern-star crystal core
  triBox(g, cx - 2.5, 58, cz - 2.5, cx + 2.5, 62, cz + 2.5, forgedIron, 'iron');
  triBox(g, cx - 2.5, 78, cz - 2.5, cx + 2.5, 83, cz + 2.5, forgedIron, 'iron');

  // Blazing Glacial-Blue Northern-Star Travel Crystal + 4 Cardinal Star-Spike Arms!
  stampCrystalBipyramid(g, cx, coreCY, cz, 5.2, 10.6, 10.6, 5.2, starCore, 'emissive_rune', { octagonal: true });
  const cardDirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  for (const [dx, dz] of cardDirs) {
    sweepTube6(g, [
      [cx + dx * 3.0, coreCY, cz + dz * 3.0],
      [cx + dx * 8.2, coreCY, cz + dz * 8.2],
    ], 1.65, 1.05, starCore, 'emissive_rune');
  }

  // 5. Steep Snow-Rimmed Forged-Iron Lantern Hood & Northern-Star Spire (exact odd maxY = 103!)
  for (let y = 82; y <= 92; y += 1) {
    const t = (y - 82) / 10;
    const r = lerp(14.5, 3.6, t);
    fillPolygonSlab(g, cx, y, y, cz, r, 0, forgedIron, 'iron', { sides: 8, rotRad: Math.PI / 8 });
    // Sculpted wind-packed snow cap resting on outer roof slopes (skip very edge so iron eaves show!)
    if (y >= 84 && y <= 90) {
      fillPolygonSlab(g, cx, y, y, cz, r + 0.7, Math.max(0, r - 1.5), snowDrift, 'ice', { sides: 8, rotRad: Math.PI / 8 });
    }
  }
  // Crisp rime icicles hanging strictly 6-connected beneath overhanging lantern eaves
  for (const [dx, dz] of cardDirs) {
    for (const off of [-3, 3]) {
      const ix = cx + dx * 12.0 + dz * off;
      const iz = cz + dz * 12.0 + dx * off;
      const len = off === -3 ? 6 : 4;
      for (let dy = 0; dy < len; dy += 1) {
        putVox(g, ix, 82 - dy, iz, glacialIce, 'ice');
        if (dy < 2) putVox(g, ix + (dx === 0 ? 1 : 0), 82 - dy, iz + (dz === 0 ? 1 : 0), glacialIce, 'ice');
      }
    }
  }

  // Forged-Iron Northern-Star Compass Cross Spire Finial (y = 92..103 odd maxY!)
  triBox(g, cx - 1.5, 92, cz - 1.5, cx + 1.5, 98, cz + 1.5, ironHighlight, 'iron');
  triBox(g, cx - 5.5, 95, cz - 0.5, cx + 5.5, 97, cz + 0.5, forgedIron, 'iron');
  triBox(g, cx - 0.5, 95, cz - 5.5, cx + 0.5, 97, cz + 5.5, forgedIron, 'iron');
  putEven2x2(g, cx, 95, cz, starCore, 'emissive_rune', 'y', 2);
  // Crisp spear tip solid pair at y = 102..103 (exact odd maxY = 103!)
  triBox(g, cx - 1.0, 98, cz - 1.0, cx + 1.0, 100, cz + 1.0, forgedIron, 'iron');
  triBox(g, cx - 0.5, 100, cz - 0.5, cx + 0.5, 103, cz + 0.5, ironHighlight, 'iron');

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeWaystone(entryId, g, ctx, {
    biomeKey: 'alpine_frost_ridge',
    polityId: 'marches_ironthorn',
    emissiveHex: '#4ed0f0',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
