/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_harbor_tall_beacon_pillar.js
 * Tapered harbor quay stone lantern obelisk with stepped base, iron ladder rungs,
 * oxidized copper/brass dome, and 360-degree glass/emissive storm lens chamber.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_harbor_tall_beacon_pillar';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.03125;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = [];

export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'beacon_lens',
    position: Object.freeze([0, 3.8438, 0]),
    colorHex: '#ffd178',
    radiusM: 14.0,
    energy: 3.4,
    flickerMode: 'steady_beacon',
  }),
]);

const PALETTE = Object.freeze({
  basaltBase: 0x3f464d,
  stoneShaft: 0x6f757a,
  ashlarBand: 0xa4a59e,
  ashlarCap: 0xc2c0b6,
  ironDark: 0x262a30,
  ironRail: 0x3b4149,
  brassFrame: 0xbb8e40,
  copperPatina: 0x4f7f73,
  copperHighlight: 0x689a8c,
  glassLens: 0xdff2ff,
  runeOuter: 0xffc04d,
  runeHot: 0xfff5c8,
});

function hashCell(x, y, z, seed = 17) {
  let h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function octCheck(dx, dz, rad) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= rad && az <= rad && (ax + az) <= rad * 1.41;
}

export function buildVisual(ctx = {}) {
  const dimX = 48;
  const dimY = 160;
  const dimZ = 48;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: ['stone', 'ashlar', 'forged_metal', 'iron', 'brass', 'glass', 'emissive_rune'],
  });

  const cx = 23;
  const cz = 23;

  // 1. Broad stepped octagonal stone foundation (y = 0..17)
  for (let y = 0; y <= 17; y += 1) {
    let rad = 17.5;
    let mat = 'stone';
    let col = PALETTE.basaltBase;
    if (y <= 4) {
      rad = 17.5;
      col = PALETTE.basaltBase;
    } else if (y <= 9) {
      rad = 15.2;
      col = PALETTE.stoneShaft;
    } else if (y <= 14) {
      rad = 13.0;
      mat = 'ashlar';
      col = PALETTE.ashlarBand;
    } else {
      rad = 11.4;
      mat = 'ashlar';
      col = PALETTE.ashlarCap;
    }
    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (octCheck(dx, dz, rad)) {
          grid.set(cx + dx, y, cz + dz, shadeColorHex(col, 0.92 + hashCell(dx, y, dz, 3) * 0.14), mat);
        }
      }
    }
  }

  // 2. Tapered octagonal obelisk shaft with dressed ashlar bands (y = 18..98)
  for (let y = 18; y <= 98; y += 1) {
    const t = (y - 18) / 80;
    let rad = 10.6 - t * 3.1;
    let mat = 'stone';
    let col = PALETTE.stoneShaft;

    if (y === 34 || y === 35 || y === 60 || y === 61 || y === 84 || y === 85) {
      rad += 0.8;
      mat = 'ashlar';
      col = PALETTE.ashlarBand;
    } else if (y >= 95) {
      rad += 0.7;
      mat = 'ashlar';
      col = PALETTE.ashlarCap;
    }

    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (octCheck(dx, dz, rad)) {
          const bandShade = (y % 8 === 0) ? 0.9 : 1.0;
          grid.set(cx + dx, y, cz + dz, shadeColorHex(col, bandShade * (0.93 + hashCell(dx, y, dz, 29) * 0.12)), mat);
        }
      }
    }
  }

  // 3. Exterior forged-iron maintenance ladder on +Z face (y = 12..106)
  for (let y = 12; y <= 106; y += 1) {
    const t = Math.max(0, (y - 18) / 80);
    const shaftZ = Math.round(cz + (10.6 - t * 3.1));
    const railZ = shaftZ + 2;
    grid.set(cx - 2, y, railZ, PALETTE.ironDark, 'iron');
    grid.set(cx + 2, y, railZ, PALETTE.ironDark, 'iron');
    if (y % 6 === 0) {
      grid.box(cx - 2, y, railZ, cx + 2, y, railZ, PALETTE.ironRail, 'forged_metal');
    }
    if (y % 14 === 0 && y < 100) {
      grid.box(cx - 2, y, shaftZ - 1, cx - 2, y, railZ, PALETTE.ironDark, 'forged_metal');
      grid.box(cx + 2, y, shaftZ - 1, cx + 2, y, railZ, PALETTE.ironDark, 'forged_metal');
    }
  }

  // 4. Corbeled gallery deck and protective iron railing (y = 99..117)
  for (let y = 99; y <= 111; y += 1) {
    const rad = y <= 102 ? 9.4 : y <= 105 ? 11.4 : y <= 108 ? 13.0 : 13.2;
    const mat = y === 109 ? 'ashlar' : 'stone';
    const col = y === 109 ? PALETTE.ashlarCap : PALETTE.stoneShaft;
    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (octCheck(dx, dz, rad)) {
          grid.set(cx + dx, y, cz + dz, shadeColorHex(col, 0.94 + hashCell(dx, y, dz, 37) * 0.1), mat);
        }
      }
    }
  }

  // Iron railing posts and top rail around the gallery rim (leaving ladder notch at +Z)
  for (let y = 112; y <= 117; y += 1) {
    const rad = 12.6;
    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const isEdge = octCheck(dx, dz, rad) && !octCheck(dx, dz, rad - 1.1);
        const isLadderGap = dz > 9 && Math.abs(dx) <= 2;
        if (!isEdge || isLadderGap) continue;
        const isPost = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1);
        if (y === 117 || y === 114 || isPost) {
          grid.set(cx + dx, y, cz + dz, y === 117 ? PALETTE.brassFrame : PALETTE.ironDark, y === 117 ? 'brass' : 'forged_metal');
        }
      }
    }
  }

  // 5. 360-degree glass and emissive_rune storm lens chamber (y = 112..133)
  for (let y = 112; y <= 133; y += 1) {
    const outerR = 7.8;
    const innerR = 6.7;
    const r = Math.ceil(outerR);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const inOuter = octCheck(dx, dz, outerR);
        const inInner = octCheck(dx, dz, innerR);
        if (inOuter && !inInner) {
          const isMullion = (Math.abs(dx) >= 4 && Math.abs(dz) >= 4) || (y === 112 || y === 122 || y === 133);
          if (isMullion) {
            grid.set(cx + dx, y, cz + dz, y === 122 ? PALETTE.brassFrame : PALETTE.ironDark, y === 122 ? 'brass' : 'forged_metal');
          } else {
            grid.set(cx + dx, y, cz + dz, PALETTE.glassLens, 'glass');
          }
        }
      }
    }

    // Layered Fresnel beacon emissive core (connected to gallery deck & cupola base)
    if (y >= 112 && y <= 133) {
      const coreR = (y >= 118 && y <= 127) ? 4.4 : 3.0;
      const coreCol = (y >= 119 && y <= 126) ? PALETTE.runeHot : PALETTE.runeOuter;
      const cr = Math.ceil(coreR);
      for (let dz = -cr; dz <= cr; dz += 1) {
        for (let dx = -cr; dx <= cr; dx += 1) {
          if (dx * dx + dz * dz <= coreR * coreR) {
            grid.set(cx + dx, y, cz + dz, coreCol, 'emissive_rune');
          }
        }
      }
    }
  }

  // 6. Oxidized copper/brass cupola dome & spire finial (y = 134..153)
  for (let y = 134; y <= 147; y += 1) {
    const t = (y - 134) / 13;
    const rad = y === 134 ? 9.6 : Math.max(1.2, 8.8 * Math.cos(t * Math.PI * 0.48));
    const col = y === 134 ? PALETTE.brassFrame : (y % 3 === 0 ? PALETTE.copperHighlight : PALETTE.copperPatina);
    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad) {
          grid.set(cx + dx, y, cz + dz, shadeColorHex(col, 0.94 + hashCell(dx, y, dz, 47) * 0.1), 'brass');
        }
      }
    }
  }
  // Top spire finial
  for (let y = 148; y <= 153; y += 1) {
    const rad = (y === 149 || y === 150) ? 1.5 : 0.6;
    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad) {
          grid.set(cx + dx, y, cz + dz, PALETTE.brassFrame, 'brass');
        }
      }
    }
  }

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  return handle;
}

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  voxelSizeMeters,
  mountMode,
  lightSockets,
  vfxAnchors,
  buildVisual,
  build,
});
