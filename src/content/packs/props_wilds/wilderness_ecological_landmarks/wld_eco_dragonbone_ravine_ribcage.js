/**
 * @file src/content/packs/props_wilds/wilderness_ecological_landmarks/wld_eco_dragonbone_ravine_ribcage.js
 * Colossal Dragonbone Ravine Ribcage (`amber_canyon_badlands` / `red_mesa`).
 *
 * Sculpted at VS = 0.05m (~8.4m x 6.4m x 5.2m tall) featuring:
 * - Warm ochre wind-rippled canyon sand basin ringed with stratified red-mesa scree boulders
 * - Sweeping articulated wyrm spine with sculpted hourglass vertebrae & tall dorsal neural crests
 * - Seven pairs of towering sun-bleached ivory ribs (intact vaulting arches + fractured bone stubs & fallen shard)
 * - Dangling nomad braided charm-cord draped between front ribs with crimson/turquoise cloth ribbons,
 *   brass sun-chime discs, and ivory bone beads
 * - Glowing crystalline amber fossil-stone heart cradled inside petrified sandstone ribs in the chamber center
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback-matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  clamp,
  drawBeam,
  drawBoneCurve,
  drawCap,
  drawGroundPad,
  drawRockMound,
  drawRopeLashing,
  hash2,
  hash3,
  mixHex,
  shadeHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';

export const entryId = 'wld_eco_dragonbone_ravine_ribcage';
export const VOXEL_SIZE_METERS = 0.05;
export const PRIMARY_SUB_BIOME = 'amber_canyon_badlands';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'sand',
  'plaster',
  'timber',
  'fabric',
  'thatch',
  'brass',
  'iron',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 186;
  const dimY = 122;
  const dimZ = 148;
  const cx = 93;
  const cz = 74;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Stratified warm ochre / terracotta / sienna badlands sedimentary rock painter (quantized!)
  const mesaPalette = [0x6f3926, 0x87482d, 0x9b5a3a, 0xa96039, 0xb56d42, 0xc98a52];
  const mesaStrata = (x, y, z) => {
    const wave = Math.sin(Math.floor(x / 6) * 0.48 + Math.floor(z / 6) * 0.36) * 1.4;
    const idx = Math.floor((y + wave) / 3.2);
    return mesaPalette[((idx % mesaPalette.length) + mesaPalette.length) % mesaPalette.length];
  };

  const sandPalette = [0xa86f42, 0xb87e4b, 0xc48c57, 0xd29c64];
  const canyonSand = (x, y, z) => {
    const ripple = Math.sin(Math.floor(x / 3) * 0.6 + Math.floor(z / 4) * 0.3);
    const idx = clamp(Math.floor((ripple + 1) * 2), 0, sandPalette.length - 1);
    return sandPalette[idx];
  };

  // Sun-bleached ancient wyrm ivory quantized into 10 crisp warm bone tones (leaner greedy meshing!)
  const bonePalette = [0x9e7d57, 0xb39771, 0xc4ac87, 0xcfbb99, 0xd9c8aa, 0xe2d4ba, 0xe9dec8, 0xeee5d2, 0xf2ebd9];
  const ivoryColor = (x, y, z) => {
    const h = clamp((y - 4) / 86, 0, 1);
    const band = Math.floor((x + z) / 8) & 1 ? 0.05 : -0.03;
    const idx = clamp(Math.floor((h + band) * bonePalette.length), 0, bonePalette.length - 1);
    return bonePalette[idx];
  };
  const ivoryTip = () => 0xf2ebd9;

  const driftWood = paint('timber', 0x6a4b33, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.11 });
  const cordHemp = paint('thatch', 0xb3945f, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.10 });
  const crimsonCloth = paint('silk', 0x9b2d24, { variance: 0.09 });
  const tealCloth = paint('silk', 0x2e7d7e, { variance: 0.09 });
  const saffronCloth = paint('silk', 0xc98a2e, { variance: 0.08 });
  const brassSun = paint('metal', 0xc89a42, { variance: 0.08 });
  const ironDark = paint('metal', 0x3b3838, { variance: 0.08 });

  const amberCrystal = (x, y, z) => {
    const d = Math.hypot(x - (cx + 1), y - 24, z - (cz + 6));
    if (d < 6.5) return ((x + y + z) & 1) === 0 ? 0xffdf72 : 0xfff0a2;
    if (d < 12.0) return ((x + z) & 1) === 0 ? 0xff9822 : 0xffbc4c;
    return 0xc95210;
  };

  const setSafe = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, col, mat);
  };

  // -------------------------------------------------------------------------
  // 1. Warm Ochre Canyon Sand Basin & Stratified Badlands Scree Boulders
  // -------------------------------------------------------------------------
  drawGroundPad(g, cx, cz, 82, 60, 1, canyonSand, 'sand', {
    edgeColorFn: mesaStrata,
    edgeMatKey: 'stone',
    pebbleColorFn: mesaStrata,
    pebbleMatKey: 'stone',
    seed: 503,
  });

  // Eroded stratified sandstone boulders flanking ribcage anchors (leaving +Z mouth open!)
  const screeMounds = [
    [cx - 62, cz + 26, 20, 16, 17],
    [cx + 64, cz + 22, 19, 15, 16],
    [cx - 68, cz - 8, 18, 21, 19],
    [cx + 68, cz - 10, 18, 20, 19],
    [cx - 54, cz - 38, 22, 26, 18],
    [cx + 52, cz - 40, 23, 25, 18],
    [cx - 10, cz - 46, 26, 22, 15],
    [cx + 22, cz - 44, 19, 17, 14],
  ];
  for (let i = 0; i < screeMounds.length; i += 1) {
    const [bx, bz, rx, ry, rz] = screeMounds[i];
    drawRockMound(g, bx, 2, bz, rx, ry, rz, mesaStrata, {
      matKey: 'stone',
      topFn: canyonSand,
      topMat: 'sand',
      topThreshold: 0.72,
      seed: 511 + i * 13,
    });
  }

  // Scattered ochre scree talus rocks around perimeter
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    const radX = 50 + hash2(i, 1, 523) * 22;
    const radZ = 34 + hash2(i, 2, 523) * 16;
    const rx = Math.round(cx + Math.cos(a) * radX);
    const rz = Math.round(cz + Math.sin(a) * radZ);
    if (rz > cz + 36 && Math.abs(rx - cx) < 28) continue;
    drawRockMound(g, rx, 0, rz, 4 + (i % 4), 3 + (i % 3), 4 + ((i + 1) % 3), mesaStrata, {
      matKey: 'stone',
      seed: 541 + i * 7,
    });
  }

  // -------------------------------------------------------------------------
  // 2. Colossal Articulated Wyrm Spine & Neural Dorsal Fin Crests
  // -------------------------------------------------------------------------
  const spinePts = [];
  const spineCount = 10;
  for (let i = 0; i < spineCount; i += 1) {
    const t = i / (spineCount - 1); // 0 = rear buried tail-end, 1 = high forward thoracic crest
    const sz = cz - 46 + t * 76;
    const sx = cx - 6 + Math.sin(t * Math.PI * 1.05 - 0.25) * 9;
    // Arch gracefully upward from rear scree without dropping abruptly across front mouth!
    const sy = 18 + Math.sin(t * Math.PI * 0.62 + 0.08) * 74;
    spinePts.push([sx, sy, sz, t]);
  }

  for (let i = 0; i < spinePts.length - 1; i += 1) {
    const a = spinePts[i];
    const b = spinePts[i + 1];
    drawBeam(g, [a[0], a[1], a[2]], [b[0], b[1], b[2]], 4.0, 4.0, ivoryColor, 'plaster');
  }

  for (let i = 0; i < spinePts.length; i += 1) {
    const [vx, vy, vz, t] = spinePts[i];
    const scale = 0.80 + Math.sin(t * Math.PI * 0.85) * 0.30;
    g.ellipsoid(vx, vy, vz, 5.0 * scale, 4.6 * scale, 3.2 * scale, ivoryColor, 'plaster');
    if (i > 0) {
      g.ellipsoid(vx, vy, vz - 2.3, 3.5 * scale, 3.2 * scale, 1.3, 0x9b825d, 'plaster');
    }
    for (const side of [-1, 1]) {
      drawBeam(g, [vx, vy - 0.5, vz], [vx + side * (10 * scale), vy - 2.0, vz - 1.2], 2.4 * scale, 1.1, ivoryColor, 'plaster');
    }
    const finH = (i >= 4 && i <= 7) ? 14 : 10;
    drawBeam(
      g,
      [vx, vy + 2, vz],
      [vx + (t - 0.5) * 2.0, vy + finH * scale, vz - 4.5],
      2.5 * scale,
      0.95,
      (x, y, z, ft) => (ft > 0.6 ? ivoryTip() : ivoryColor(x, y, z)),
      'plaster'
    );
  }

  // -------------------------------------------------------------------------
  // 3. Seven Pairs of Graceful Elliptical Sun-Bleached Wyrm Ribs
  // -------------------------------------------------------------------------
  const ribDefs = [
    [9, 54, 4, 9, 'intact', 'intact'],
    [8, 66, 6, 5, 'intact', 'intact'],
    [7, 73, 7, 2, 'intact', 'cracked_high'],
    [5, 72, 7, -1, 'intact', 'intact'],
    [4, 65, 5, -3, 'broken_stub', 'intact'],
    [3, 55, 4, -5, 'intact', 'intact'],
    [2, 46, 2, -6, 'intact', 'broken_stub'],
  ];

  // Store exact midpoint rib curve sample points for 100% welded charm-cord attachment!
  let frontLeftAnchor = null;
  let frontRightAnchor = null;

  for (let ri = 0; ri < ribDefs.length; ri += 1) {
    const [spIdx, span, gOff, zSweep, modeL, modeR] = ribDefs[ri];
    const [sx, sy, sz] = spinePts[spIdx];
    const modes = [[-1, modeL], [1, modeR]];

    for (const [side, mode] of modes) {
      const baseR = clamp(span / 15, 3.6, 4.9);
      // Smooth rounded elliptical dragon-rib arc (7 control points -> zero chevron kink!)
      const ptsFull = [];
      const steps = 6;
      for (let s = 0; s <= steps; s += 1) {
        const u = s / steps; // 0 = spine apex, 1 = scree ground insertion
        const ang = u * Math.PI * 0.62;
        const rx = sx + side * (4 + Math.sin(ang) * (span + gOff) * 0.96 - (u > 0.72 ? (u - 0.72) * 26 : 0));
        const ry = sy * Math.cos(ang * 0.92) + Math.sin(u * Math.PI) * 8 * (1 - u * 0.5);
        const clampedY = s === steps ? 0 : Math.max(2, ry);
        const rz = sz + u * zSweep;
        const rr = baseR * (0.72 + u * 0.36);
        ptsFull.push([rx, clampedY, rz, rr]);
      }

      if (mode === 'intact') {
        drawBoneCurve(g, ptsFull, ivoryColor, ivoryTip, 'plaster');
        if (ri === 0) {
          // Exact control point [2] sits RIGHT ON the solid frontmost rib core!
          const anchor = [ptsFull[2][0], ptsFull[2][1], ptsFull[2][2]];
          if (side < 0) frontLeftAnchor = anchor;
          else frontRightAnchor = anchor;
        }
        const foot = ptsFull[steps];
        drawRockMound(g, foot[0], 0, foot[2], 7, 5, 7, mesaStrata, { matKey: 'stone', seed: 601 + ri * 9 + side });
      } else if (mode === 'cracked_high') {
        drawBoneCurve(g, ptsFull.slice(0, 3), ivoryColor, ivoryTip, 'plaster');
        drawBoneCurve(g, [ptsFull[6], ptsFull[5], [ptsFull[4][0] - side * 4, ptsFull[4][1] + 2, ptsFull[4][2], 1.6]], ivoryColor, ivoryTip, 'plaster');
      } else {
        drawBoneCurve(g, [ptsFull[0], ptsFull[1], ptsFull[2]], ivoryColor, ivoryTip, 'plaster');
        drawBoneCurve(g, [ptsFull[6], ptsFull[5], [ptsFull[4][0] - side * 5, ptsFull[4][1] - 2, ptsFull[4][2], 1.4]], ivoryColor, ivoryTip, 'plaster');
      }
    }
  }

  // Fallen half-buried weathered rib fragment resting diagonally on foreground left sand
  drawBoneCurve(g, [
    [cx - 56, 2, cz + 38, 3.5],
    [cx - 34, 8, cz + 44, 2.9],
    [cx - 18, 2, cz + 48, 2.2],
  ], ivoryColor, ivoryTip, 'plaster');
  // Partial buried sternum keel bone plate at front right
  g.ellipsoid(cx + 32, 3, cz + 34, 10, 4.5, 6, 0xc9b593, 'plaster');
  drawBeam(g, [cx + 26, 4, cz + 31], [cx + 42, 12, cz + 38], 2.2, 1.2, ivoryTip, 'plaster');

  // -------------------------------------------------------------------------
  // 4. Dangling Nomad Charm-Cord, Cloth Ribbons & Brass Sun-Chime Discs
  //    (Anchored 100% inside solid front rib control points -> ZERO pruning!)
  // -------------------------------------------------------------------------
  if (frontLeftAnchor && frontRightAnchor) {
    drawRopeLashing(g, frontLeftAnchor[0], frontLeftAnchor[1], frontLeftAnchor[2], 4.1, 3, cordHemp, 'thatch');
    drawRopeLashing(g, frontRightAnchor[0], frontRightAnchor[1], frontRightAnchor[2], 4.1, 3, cordHemp, 'thatch');

    // Hanging vertical crimson & saffron prayer marker pennants glued straight into collar
    for (const [ax, ay, az, cFn] of [
      [frontLeftAnchor[0], frontLeftAnchor[1], frontLeftAnchor[2], crimsonCloth],
      [frontRightAnchor[0], frontRightAnchor[1], frontRightAnchor[2], saffronCloth],
    ]) {
      drawBeam(g, [ax, ay, az], [ax, ay - 2, az + 4], 1.1, 1.0, cordHemp, 'thatch');
      let prevPx = Math.round(ax);
      let prevPz = Math.round(az + 4);
      for (let dy = 0; dy <= 18; dy += 1) {
        const w = dy > 14 ? 1 : 2;
        const sway = Math.round(Math.sin(dy * 0.25) * 1.1);
        const pz = Math.round(az + 4 + sway);
        for (let sw = Math.min(prevPz, pz); sw <= Math.max(prevPz, pz); sw += 1) {
          for (let ox = -w; ox <= w; ox += 1) {
            setSafe(prevPx + ox, ay - 2 - dy, sw, cFn(prevPx + ox, ay - dy, sw), 'fabric');
          }
        }
        prevPz = pz;
      }
    }

    // Main sagging catenary nomad charm-cord spanning wide across front rib arch!
    const cordSteps = 84;
    const sagDrop = 14;
    let prev = [Math.round(frontLeftAnchor[0]), Math.round(frontLeftAnchor[1]), Math.round(frontLeftAnchor[2])];
    for (let i = 1; i <= cordSteps; i += 1) {
      const t = i / cordSteps;
      const x = frontLeftAnchor[0] + (frontRightAnchor[0] - frontLeftAnchor[0]) * t;
      const y = frontLeftAnchor[1] + (frontRightAnchor[1] - frontLeftAnchor[1]) * t - 4 * t * (1 - t) * sagDrop;
      const z = frontLeftAnchor[2] + (frontRightAnchor[2] - frontLeftAnchor[2]) * t;
      const cur = [Math.round(x), Math.round(y), Math.round(z)];
      drawBeam(g, prev, cur, 0.9, 0.9, cordHemp, 'thatch');
      prev = cur;

      // Dangling cloth charm ribbons, bone beads & brass sun-chime discs along cord!
      if (i > 10 && i < cordSteps - 10 && i % 12 === 0) {
        const charmIdx = Math.floor(i / 12);
        const dropLen = 8 + (charmIdx % 3) * 4;
        drawBeam(g, cur, [cur[0], cur[1] - dropLen, cur[2]], 0.7, 0.7, cordHemp, 'thatch');
        if (charmIdx % 2 === 0) {
          g.ellipsoid(cur[0], cur[1] - dropLen - 2, cur[2], 2.5, 2.5, 1.1, brassSun, 'brass');
          setSafe(cur[0], cur[1] - dropLen - 2, cur[2] + 1, 0xffd870, 'emissive_rune');
        } else {
          const cf = charmIdx % 3 === 1 ? tealCloth : crimsonCloth;
          // Continuous welded ivory bead + hanging ribbon from tether bottom!
          drawCap(g, cur[0], cur[1] - dropLen, cur[2], 1.1, ivoryTip, 'plaster');
          for (let dy = 0; dy <= 8; dy += 1) {
            const w = dy > 6 ? 0 : 1;
            for (let ox = -w; ox <= w; ox += 1) {
              setSafe(cur[0] + ox, cur[1] - dropLen - 1 - dy, cur[2], cf(cur[0] + ox, cur[1] - dy, cur[2]), 'fabric');
            }
          }
        }
      }
    }
    // Weld end explicitly back into right rib collar
    drawBeam(g, prev, [Math.round(frontRightAnchor[0]), Math.round(frontRightAnchor[1]), Math.round(frontRightAnchor[2])], 1.0, 1.0, cordHemp, 'thatch');
  }

  // Secondary weathered nomad spear-post stuck beside right rib with brass ring & dark timber shaft
  drawBeam(g, [cx + 42, 0, cz + 26], [cx + 38, 34, cz + 24], 1.1, 0.85, driftWood, 'timber');
  drawCap(g, cx + 38, 34, cz + 24, 1.4, brassSun, 'brass');
  drawBeam(g, [cx + 38, 34, cz + 24], [cx + 37, 40, cz + 24], 0.9, 0.4, ironDark, 'iron');
  drawBeam(g, [cx + 38, 31, cz + 24], [cx + 44, 22, cz + 25], 0.6, 0.5, tealCloth, 'fabric', { bendY: -2.0 });

  // -------------------------------------------------------------------------
  // 5. Glowing Amber Fossil-Stone Heart Nestled Inside the Ribcage Chamber
  // -------------------------------------------------------------------------
  const hx = cx + 1;
  const hz = cz + 6;
  // Stepped sandstone & petrified-mineral crater nest grounded solidly at y = 0..11
  drawRockMound(g, hx, 0, hz, 20, 9, 18, mesaStrata, { matKey: 'stone', seed: 677 });
  g.ellipsoid(hx, 8, hz, 13, 5, 12, (x, y, z) => shadeHex(mesaStrata(x, y, z), 0.72), 'stone');

  // Clutching petrified dark rib-talons cradling the glowing amber heart
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2 + 0.35;
    const rx = hx + Math.cos(a) * 14;
    const rz = hz + Math.sin(a) * 13;
    drawBeam(
      g,
      [rx, 4, rz],
      [hx + Math.cos(a) * 7.5, 22 + (k % 2) * 4, hz + Math.sin(a) * 7.0],
      2.1,
      0.85,
      (x, y, z, t) => (t > 0.7 ? 0x6b5642 : 0x45352d),
      'stone',
      { bendY: 3.0 }
    );
  }

  // Faceted glowing amber fossil-stone heart crystal (core + radiating crystal spires!)
  g.ellipsoid(hx, 21, hz, 7.6, 10.5, 7.2, amberCrystal, 'emissive_rune');
  const spires = [
    [0, 14, 0, 3.0, 19],
    [-4.5, 12, 2.5, 2.2, 13],
    [4.5, 11, -2.0, 2.1, 14],
    [2.5, 10, 4.2, 1.9, 11],
    [-3.2, 10, -4.0, 1.8, 12],
  ];
  for (const [ox, oy, oz, rad, hLen] of spires) {
    drawBeam(
      g,
      [hx + ox * 0.4, 14, hz + oz * 0.4],
      [hx + ox * 1.35, oy + hLen, hz + oz * 1.35],
      rad,
      0.7,
      amberCrystal,
      'emissive_rune'
    );
  }
  // Tarnished brass ritual fossil-cage rings cradling waist of amber heart
  drawRopeLashing(g, hx, 16, hz, 8.2, 1, brassSun, 'brass');
  drawBeam(g, [hx - 8, 16, hz], [hx - 12, 6, hz], 0.9, 0.9, ironDark, 'iron');
  drawBeam(g, [hx + 8, 16, hz], [hx + 12, 6, hz], 0.9, 0.9, ironDark, 'iron');
  drawBeam(g, [hx, 16, hz - 8], [hx, 6, hz - 12], 0.9, 0.9, ironDark, 'iron');
  drawBeam(g, [hx, 16, hz + 8], [hx, 6, hz + 12], 0.9, 0.9, ironDark, 'iron');

  // Smaller glowing amber nodules peeking from cracks around the nest floor
  for (const [nx, nz] of [[hx - 14, hz + 10], [hx + 13, hz + 9], [hx + 16, hz - 6], [hx - 15, hz - 8]]) {
    drawBeam(g, [nx, 1, nz], [nx + (nx < hx ? -1 : 1), 8, nz + (nz < hz ? -1 : 1)], 1.7, 0.65, amberCrystal, 'emissive_rune');
  }

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const prunedCount = g.pruneFloatingVoxels({ policy: 'ground' });
  const handle = buildCraftAssetHandle(entryId, g, { lodLevel: ctx.lodLevel ?? 0 });
  ctx.inspectGrid?.(g, 'root');
  handle.craftTier = 'v3_mastercraft';
  handle.object3D.name = entryId;
  handle.object3D.craftTier = 'v3_mastercraft';
  handle.object3D.userData.craftTier = 'v3_mastercraft';
  handle.object3D.userData.subBiomeId = PRIMARY_SUB_BIOME;
  handle.object3D.userData.prunedFloatingVoxels = prunedCount;
  handle.prunedFloatingVoxels = prunedCount;
  return handle;
}

export const build = buildVisual;
export const entry = Object.freeze({
  id: entryId,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  buildVisual,
  build,
});

export default buildVisual;
