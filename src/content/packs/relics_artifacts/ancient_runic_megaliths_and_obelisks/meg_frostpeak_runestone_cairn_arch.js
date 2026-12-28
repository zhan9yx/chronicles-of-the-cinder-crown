/**
 * @file meg_frostpeak_runestone_cairn_arch.js
 * Monument 3: Alpine Frostpeak cleft granite runestone monolith flanked by
 * stacked ice-rimed wayfarer cairns, braided iron wind-chime chains, rime
 * icicle curtains, and glacial-blue carved Elder-Script grooves.
 *
 * Grid: 120 x 144 x 96 @ 0.0625 m = 7.50 m x 9.00 m x 6.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ice, iron, emissive_rune
 * Biome: frostpeak_alpine_scree (canonical subBiome: alpine_frost_ridge)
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
  makeIcePainter,
  makeMegalithGrid,
  makeStrataRockPainter,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  stampRuneGlyph2x2,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'meg_frostpeak_runestone_cairn_arch';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ice', 'iron', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const ELDER_SCRIPT_L = [
  '.##',
  '#..',
  '###',
  '#.#',
  '#.#',
  '###',
  '..#',
  '.##',
  '#..',
  '###',
  '.#.',
  '.#.',
];

const ELDER_SCRIPT_R = [
  '##.',
  '..#',
  '###',
  '#.#',
  '#.#',
  '###',
  '#..',
  '##.',
  '..#',
  '###',
  '.#.',
  '.#.',
];

export function buildVisual(ctx = {}) {
  const g = makeMegalithGrid(120, 144, 96, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 60;
  const cz = 48;

  // Palettes (blue-slate alpine granite, packed snow & glacial ice rime, forged iron, ice-blue elder runes)
  const granite = makeStrataRockPainter(
    [0x48505e, 0x566070, 0x677282, 0x788494, 0x8b96a6],
    { bandH: 5, cellW: 6, seed: 83, dampTopY: 16, dampFactor: 0.74, peakY: 138, peakLift: 1.09, crackChance: 0.1 }
  );
  const graniteDark = makeStrataRockPainter(
    [0x333944, 0x3e4552, 0x4b5362, 0x576070],
    { bandH: 4, cellW: 5, seed: 97, crackChance: 0.12 }
  );
  const frostIce = makeIcePainter([0x6c9cc8, 0x8cb8dc, 0xb2d8ec, 0xd0e8f0, 0xe4f0f0], 131);
  const snowCap = makeIcePainter([0xc2dce8, 0xd2e6ee, 0xdeeef0, 0xe8f0f0], 151);
  const iron = paint('metal', 0x343a44, { variance: 0.08 });
  const ironTrim = paint('metal', 0x566070, { variance: 0.07 });
  const frostRune = makeEmissiveCrystalPainter(0xd8f0f0, 0x52c8f0, 0x2274c4, 607);

  // 1. Rugged Alpine Granite Scree Ridge Base & Snow Drifts (y = 0..10)
  for (let z = 4; z <= 92; z += 1) {
    for (let x = 4; x <= 116; x += 1) {
      const dx = (x - cx) / 54;
      const dz = (z - cz) / 42;
      const r = Math.hypot(dx, dz);
      if (r > 1.0) continue;
      const ridge = Math.cos(r * Math.PI * 0.5) * 9.5;
      const rough = hash2(Math.floor(x / 5), Math.floor(z / 5), 23) * 3.5;
      const topY = Math.max(2, Math.round(ridge + rough + (dx * dx < 0.25 ? 2.5 : 0)));
      for (let y = 0; y <= topY; y += 1) {
        const driftWave = Math.sin(x * 0.08 + z * 0.06) * 0.5 + 0.5;
        const driftPatch = hash2(Math.floor(x / 8), Math.floor(z / 8), 41);
        const isSnow = y >= topY - 1 && r > 0.30 && (driftPatch * 0.55 + driftWave * 0.45) > 0.38;
        if (isSnow) putVox(g, x, y, z, snowCap, 'ice');
        else putVox(g, x, y, z, y < 4 ? graniteDark(x, y, z) : granite(x, y, z), 'stone');
      }
    }
  }
  // Clustered scree boulders flanking the ridge perimeter
  const screeSpots = [
    [cx - 46, cz + 22, 6, 4], [cx + 46, cz + 20, 7, 5],
    [cx - 48, cz - 18, 6, 5], [cx + 46, cz - 20, 6, 4],
    [cx - 22, cz + 30, 5, 3], [cx + 22, cz + 28, 5, 3],
  ];
  for (const [bx, bz, br, bh] of screeSpots) {
    g.ellipsoid(bx, 3.5, bz, br, bh, br * 0.85, graniteDark, 'stone');
    g.ellipsoid(bx, 3.5 + bh * 0.72, bz, br * 0.76, 1.8, br * 0.65, snowCap, 'ice');
  }

  // 2. Central Carved Keystone Base & Cleft Granite Runestone Monolith (y = 8..138)
  fillPolygonSlab(g, cx, 8, 16, cz, 26, 0, graniteDark, 'stone', { sides: 8, bevelTop: true });
  fillPolygonSlab(g, cx, 16, 20, cz, 22, 0, granite, 'stone', { sides: 8 });

  // Solid lower waist pedestal joining both split blades below the vertical sky-cleft
  for (let y = 18; y <= 40; y += 1) {
    const t = (y - 18) / 22;
    const hx = lerp(21, 19, t);
    const hz = lerp(11, 9.5, t);
    for (let z = Math.floor(cz - hz); z <= Math.ceil(cz + hz); z += 1) {
      for (let x = Math.floor(cx - hx); x <= Math.ceil(cx + hx); x += 1) {
        if (Math.abs(x - cx) + Math.abs(z - cz) > hx + hz - 4.0) continue;
        putVox(g, x, y, z, y < 26 ? graniteDark(x, y, z) : granite(x, y, z), 'stone');
      }
    }
  }

  // Twin Cleft Granite Monolith Blades (dramatic open vertical sky-cleft between x = cx-4..cx+3!)
  const stampBladeRunes = (pattern, bladeCX, y0, maxBladeY, side) => {
    const rows = pattern.length;
    const cols = pattern[0].length;
    const startU = Math.floor((bladeCX - cols) / 2) * 2;
    const startY = Math.floor(y0 / 2) * 2;
    for (let r = 0; r < rows; r += 1) {
      const row = pattern[rows - 1 - r];
      const ey = startY + r * 2;
      if (ey > maxBladeY - 10) continue;
      const t = (ey - 38) / Math.max(1, maxBladeY - 38);
      const hz = Math.round(lerp(9.5, 5.2, Math.pow(Math.max(0, t), 1.25)));
      const zFrontEven = Math.floor((cz + hz - 1.5) / 2) * 2;
      const zRearEven = Math.floor((cz - hz - 0.5) / 2) * 2;
      for (let c = 0; c < cols; c += 1) {
        if (row[c] !== '#') continue;
        const eu = startU + c * 2;
        putEven2x2(g, eu, ey, zFrontEven, frostRune, 'emissive_rune', 'z', 4);
        putEven2x2(g, eu, ey, zRearEven, frostRune, 'emissive_rune', 'z', 4);
      }
      // Also stamp faint side rune bars along outer granite ridges
      if (r % 2 === 0) {
        const outerEdge = Math.round(cx + side * lerp(20.5, 8.2, Math.pow(Math.max(0, t), 1.15)));
        const ex = Math.floor((outerEdge + (side < 0 ? -0.5 : -1.5)) / 2) * 2;
        putEven2x2(g, ex, ey, cz - 1, frostRune, 'emissive_rune', 'x', 2);
      }
    }
  };

  for (const side of [-1, 1]) {
    const maxY = side < 0 ? 138 : 130; // Asymmetric wind-hewn peak silhouette!
    for (let y = 38; y <= maxY; y += 1) {
      const t = (y - 38) / (maxY - 38);
      // Inner cleft wall stays sharp and vertical; outer slope tapers upward to a fractured crag peak
      const innerX = cx + side * (4 + Math.sin(t * Math.PI * 1.6) * 0.9);
      const outerX = cx + side * lerp(20.5, 8.2, Math.pow(t, 1.15));
      const x0 = Math.round(Math.min(innerX, outerX));
      const x1 = Math.round(Math.max(innerX, outerX));
      const hz = Math.round(lerp(9.5, 5.2, Math.pow(t, 1.25)));
      for (let z = cz - hz; z <= cz + hz; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const distOuter = side < 0 ? x - x0 : x1 - x;
          const distZ = hz - Math.abs(z - cz);
          // Bevel outer edges & keep jagged peak profile
          if (distOuter === 0 && distZ === 0) continue;
          const chip = hash3(Math.floor(x / 3), Math.floor(y / 5), Math.floor(z / 3), 173 + side * 7);
          if (distOuter <= 1 && chip < 0.14 && y > 48 && y < maxY - 8) continue;
          const col = y > maxY - 6 ? snowCap(x, y, z) : granite(x, y, z);
          const mat = y > maxY - 6 ? 'ice' : 'stone';
          putVox(g, x, y, z, col, mat);
        }
      }
      // Subtle frost rime strip lining the outer windward ridges
      if (y % 7 < 3 && y > 54 && y < maxY - 10) {
        const rx = side < 0 ? x0 : x1;
        putVox(g, rx, y, cz, frostIce, 'ice');
        putVox(g, rx, y, cz + 1, frostIce, 'ice');
      }
    }

    // Vivid glacial-blue Elder-Script rune carvings flush to FRONT (+Z) & REAR (-Z) blade faces!
    const runeCX = side < 0 ? 50 : 70;
    stampBladeRunes(side < 0 ? ELDER_SCRIPT_L : ELDER_SCRIPT_R, runeCX, 48, maxY, side);
    // Vertical glowing frost-rune vein lighting up the INNER walls of the sky-cleft!
    const cleftX = side < 0 ? cx - 6 : cx + 4;
    for (let y = 44; y <= maxY - 22; y += 4) {
      putEven2x2(g, cleftX, y, cz - 2, frostRune, 'emissive_rune', 'x', 2);
      putEven2x2(g, cleftX, y, cz, frostRune, 'emissive_rune', 'x', 2);
    }
  }

  // Waist glowing focal diamond crest uniting the cleft monolith below the slit (flush on +Z & -Z)
  stampRuneGlyph2x2(g, [
    '..##..',
    '.####.',
    '##..##',
    '.####.',
    '..##..',
  ], {
    cx,
    y0: 24,
    zPlane: cz + 10,
    axis: 'z',
    color: frostRune,
    mat: 'emissive_rune',
    onlyOnSolid: false,
  });
  stampRuneGlyph2x2(g, [
    '..##..',
    '.####.',
    '##..##',
    '.####.',
    '..##..',
  ], {
    cx,
    y0: 24,
    zPlane: cz - 12,
    axis: 'z',
    color: frostRune,
    mat: 'emissive_rune',
    onlyOnSolid: false,
  });

  // Heavy Forged Iron Tension Clamps bridging straight across the vertical sky-cleft!
  for (const by of [88, 108]) {
    triBox(g, cx - 18, by, cz - 8, cx + 18, by + 3, cz + 8, iron, 'iron');
    // Raised rivet flanges gripping outer flanks
    for (const s of [-1, 1]) {
      triBox(g, cx + s * 17, by - 1, cz - 9, cx + s * 20, by + 4, cz + 9, ironTrim, 'iron');
    }
    // Glowing frost core locked right in the center of the upper iron cross-clamp!
    if (by === 88) {
      putEven2x2(g, cx - 1, by, cz - 1, frostRune, 'emissive_rune', 'y', 4);
    }
  }
  // Rime icicle beard hanging solidly beneath the lower iron tension clamp (zero floating!)
  const icicles = [
    [cx - 3, 87, 10],
    [cx - 1, 87, 16],
    [cx + 1, 87, 13],
    [cx + 3, 87, 8],
  ];
  for (const [ix, iy, len] of icicles) {
    for (let dy = 0; dy < len; dy += 1) {
      const r = dy < len * 0.45 ? 1 : 0;
      putVox(g, ix, iy - dy, cz, frostIce, 'ice');
      putVox(g, ix + r, iy - dy, cz, frostIce, 'ice');
      putVox(g, ix, iy - dy, cz + r, frostIce, 'ice');
    }
  }

  // 3. Flanking Stacked Ice-Rimed Wayfarer Cairns (West cx-42 & East cx+42)
  const cairns = [
    { x: cx - 42, z: cz, slabs: [9.5, 8.2, 7.0, 5.8, 4.8, 3.6, 2.5], baseH: 7, postH: 16 },
    { x: cx + 42, z: cz, slabs: [9.0, 7.8, 6.4, 5.2, 4.2, 3.2], baseH: 7, postH: 18 },
    // Small foreground trail-marker cairn grounding the SW shoulder
    { x: cx - 32, z: cz + 26, slabs: [5.5, 4.2, 3.2, 2.1], baseH: 4, postH: 0 },
  ];
  const anchorPts = [];
  for (let ci = 0; ci < cairns.length; ci += 1) {
    const c = cairns[ci];
    let curY = c.baseH;
    c.slabs.forEach((rad, si) => {
      const ox = (hash2(ci, si, 19) - 0.5) * 1.4;
      const oz = (hash2(ci, si, 37) - 0.5) * 1.2;
      const hSlab = si === 0 ? 6 : 5;
      g.ellipsoid(c.x + ox, curY + hSlab * 0.5, c.z + oz, rad, hSlab * 0.62, rad * 0.9, si % 2 === 0 ? granite : graniteDark, 'stone');
      // Crisp glacial snow/ice rime cap along top shoulders of each slab
      if (si % 2 === 1 || si === c.slabs.length - 1) {
        g.ellipsoid(c.x + ox, curY + hSlab * 0.85, c.z + oz, rad * 0.88, 1.3, rad * 0.78, snowCap, 'ice');
      }
      // Subtle small rune dab on main flanking cairns facing front
      if (ci < 2 && si === 2) {
        putEven2x2(g, Math.round((c.x - 1) / 2) * 2, Math.floor((curY + 2) / 2) * 2, Math.round((c.z + rad - 2) / 2) * 2, frostRune, 'emissive_rune', 'z', 2);
      }
      curY += hSlab - 1;
    });
    if (c.postH > 0) {
      // Forged iron prayer-beacon post socketed cleanly into top cairn slab
      const topPostY = curY + c.postH;
      triBox(g, c.x - 1, curY - 4, c.z - 1, c.x + 1, topPostY, c.z + 1, iron, 'iron');
      triBox(g, c.x - 2, topPostY - 3, c.z - 2, c.x + 2, topPostY - 1, c.z + 2, ironTrim, 'iron');
      // Frost lantern tip
      g.ellipsoid(c.x, topPostY + 1, c.z, 2.0, 2.2, 2.0, frostRune, 'emissive_rune');
      anchorPts.push([c.x, topPostY - 2, c.z]);
    }
  }

  // 4. Braided Iron Wind-Chime Chains spanning monolith shoulder clamps -> cairn posts!
  const leftStart = [cx - 19, 89, cz];
  const rightStart = [cx + 19, 89, cz];
  drawChainCatenary(g, leftStart, anchorPts[0], 11, 1.25, iron, ironTrim, 'iron');
  drawChainCatenary(g, rightStart, anchorPts[1], 11, 1.25, iron, ironTrim, 'iron');
  // Secondary lower wind-chime swags spanning outer shoulders
  drawChainCatenary(g, [cx - 19, 89, cz + 4], [anchorPts[0][0] + 1, anchorPts[0][1] - 4, anchorPts[0][2]], 15, 1.15, ironTrim, iron, 'iron');
  drawChainCatenary(g, [cx + 19, 89, cz + 4], [anchorPts[1][0] - 1, anchorPts[1][1] - 4, anchorPts[1][2]], 15, 1.15, ironTrim, iron, 'iron');

  // Suspended wind-chime bars hanging 6-connected directly beneath chain midpoints!
  const chimes = [
    [Math.round((leftStart[0] + anchorPts[0][0]) * 0.5), Math.round((leftStart[1] + anchorPts[0][1]) * 0.5 - 11), cz, 8],
    [Math.round((rightStart[0] + anchorPts[1][0]) * 0.5), Math.round((rightStart[1] + anchorPts[1][1]) * 0.5 - 11), cz, 9],
  ];
  for (const [mx, my, mz, len] of chimes) {
    // Solidly overlap upward 2 vox into the chain curve so zero disconnection
    triBox(g, mx - 1, my - len, mz - 1, mx + 1, my + 2, mz + 1, iron, 'iron');
    triBox(g, mx - 2, my - len - 2, mz - 1, mx + 2, my - len, mz + 1, frostIce, 'ice');
    putEven2x2(g, mx - 1, my - Math.floor(len * 0.5), mz - 1, frostRune, 'emissive_rune', 'z', 2);
  }

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeMegalith(entryId, g, ctx, {
    biomeKey: 'frostpeak_alpine_scree',
    primarySubBiome: 'alpine_frost_ridge',
    polityId: 'neutral_astral_monastic_order',
    emissiveHex: '#52c8f0',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
