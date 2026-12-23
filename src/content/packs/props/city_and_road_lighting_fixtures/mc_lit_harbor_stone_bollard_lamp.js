/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/mc_lit_harbor_stone_bollard_lamp.js
 * Heavy weathered granite pier bollard with rope-wear groove, iron mooring ring,
 * and caged brass storm lantern mounted on top.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_harbor_stone_bollard_lamp';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.025;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = [];

export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'storm_lantern',
    position: Object.freeze([0, 1.125, 0]),
    colorHex: '#ffad4d',
    radiusM: 5.5,
    energy: 1.75,
    flickerMode: 'wind_flicker',
  }),
]);

const PALETTE = Object.freeze({
  graniteWet: 0x454c52,
  graniteMid: 0x676f75,
  graniteWorn: 0x8a8f92,
  ropeGroove: 0x7c7468,
  ironRing: 0x2c3036,
  ironBand: 0x3b4149,
  brassAged: 0xb0823a,
  brassBright: 0xd0a250,
  copperVerdigris: 0x567d70,
  glassStorm: 0xdff0ff,
  runeAmber: 0xffb347,
  runeCore: 0xffe89c,
});

function grain(x, y, z, seed = 5) {
  let h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

export function buildVisual(ctx = {}) {
  const dimX = 36;
  const dimY = 66;
  const dimZ = 36;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: ['stone', 'ashlar', 'forged_metal', 'iron', 'brass', 'glass', 'emissive_rune'],
  });

  const cx = 17;
  const cz = 17;

  // 1. Weathered granite stepped harbor apron (y = 0..7)
  for (let y = 0; y <= 7; y += 1) {
    const rad = y <= 2 ? 12.2 : y <= 5 ? 10.6 : 9.4;
    const mat = y <= 4 ? 'stone' : 'ashlar';
    const baseCol = y <= 2 ? PALETTE.graniteWet : y <= 5 ? PALETTE.graniteMid : PALETTE.graniteWorn;
    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad && Math.abs(dx) + Math.abs(dz) <= rad * 1.38) {
          grid.set(cx + dx, y, cz + dz, shadeColorHex(baseCol, 0.9 + grain(dx, y, dz, 7) * 0.16), mat);
        }
      }
    }
  }

  // 2. Battered granite bollard body with rope-wear groove (y = 8..31)
  for (let y = 8; y <= 31; y += 1) {
    let rad = 8.4 - ((y - 8) / 23) * 1.4;
    let baseCol = PALETTE.graniteMid;
    let mat = 'stone';

    // Horizontal rope-wear groove carved around y = 17..22
    if (y >= 17 && y <= 22) {
      const grooveDepth = 1.0 - Math.abs(y - 19.5) / 3.0;
      rad -= grooveDepth * 1.25;
      baseCol = PALETTE.ropeGroove;
      mat = 'ashlar';
    } else if (y >= 26) {
      baseCol = PALETTE.graniteWorn;
      mat = 'ashlar';
    }

    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad) {
          const wear = (y >= 17 && y <= 22) ? 0.96 : 0.91;
          grid.set(cx + dx, y, cz + dz, shadeColorHex(baseCol, wear + grain(dx, y, dz, 13) * 0.14), mat);
        }
      }
    }
  }

  // Iron mooring collar band around upper bollard (y = 28..32)
  for (let y = 28; y <= 32; y += 1) {
    const rad = y === 32 ? 7.6 : 7.8;
    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= rad * rad && d2 >= (rad - 1.5) * (rad - 1.5)) {
          grid.set(cx + dx, y, cz + dz, y === 30 ? PALETTE.ironBand : PALETTE.ironRing, 'forged_metal');
        }
      }
    }
  }

  // Front iron mooring lug and heavy dangling mooring ring on +Z face
  grid.box(cx - 2, 11, cz + 7, cx + 2, 15, cz + 10, PALETTE.ironRing, 'forged_metal');
  const ringPts = [];
  const ringSteps = 16;
  for (let i = 0; i <= ringSteps; i += 1) {
    const ang = (i / ringSteps) * Math.PI * 2;
    ringPts.push({
      x: cx + Math.cos(ang) * 3.2,
      y: 10.5 + Math.sin(ang) * 3.2,
      z: cz + 10.2,
      rx: 0.72,
      ry: 0.72,
      rz: 0.72,
    });
  }
  grid.sculptTaperedSpine(ringPts, {
    matKey: 'iron',
    color: PALETTE.ironBand,
    stepsPerSeg: 5,
  });

  // 3. Brass storm-lantern pedestal collar (y = 33..37)
  for (let y = 33; y <= 37; y += 1) {
    const rad = y === 33 ? 6.6 : y === 34 ? 5.8 : y === 35 ? 5.0 : 5.4;
    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad) {
          grid.set(cx + dx, y, cz + dz, y === 36 ? PALETTE.brassBright : PALETTE.brassAged, 'brass');
        }
      }
    }
  }

  // 4. Caged brass storm lantern (y = 38..54)
  for (let y = 38; y <= 50; y += 1) {
    const glassR = 3.8;
    const cageR = 4.9;
    const gr = Math.ceil(glassR);
    // Glass cylinder wall
    for (let dz = -gr; dz <= gr; dz += 1) {
      for (let dx = -gr; dx <= gr; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= glassR && d >= glassR - 0.95) {
          grid.set(cx + dx, y, cz + dz, PALETTE.glassStorm, 'glass');
        }
      }
    }
    // Glowing storm core
    if (y >= 40 && y <= 49) {
      const coreR = (y >= 42 && y <= 47) ? 2.2 : 1.4;
      const coreCol = (y >= 42 && y <= 47) ? PALETTE.runeCore : PALETTE.runeAmber;
      const cr = Math.ceil(coreR);
      for (let dz = -cr; dz <= cr; dz += 1) {
        for (let dx = -cr; dx <= cr; dx += 1) {
          if (dx * dx + dz * dz <= coreR * coreR) {
            grid.set(cx + dx, y, cz + dz, coreCol, 'emissive_rune');
          }
        }
      }
    }

    // Protective brass horizontal guard rings
    if (y === 38 || y === 44 || y === 50) {
      const hr = Math.ceil(cageR);
      for (let dz = -hr; dz <= hr; dz += 1) {
        for (let dx = -hr; dx <= hr; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= cageR && d >= cageR - 1.05) {
            grid.set(cx + dx, y, cz + dz, PALETTE.brassBright, 'brass');
          }
        }
      }
    }
  }

  // 4 vertical brass cage bars on diagonals
  const barAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  for (const ang of barAngles) {
    const bx = Math.round(cx + Math.cos(ang) * 4.7);
    const bz = Math.round(cz + Math.sin(ang) * 4.7);
    for (let y = 37; y <= 51; y += 1) {
      grid.set(bx, y, bz, PALETTE.brassAged, 'brass');
    }
  }

  // Oxidized copper & brass domed storm cap + lifting ring (y = 51..59)
  for (let y = 51; y <= 56; y += 1) {
    const rad = y === 51 ? 6.2 : y === 52 ? 5.6 : y === 53 ? 4.4 : y === 54 ? 3.2 : y === 55 ? 2.1 : 1.2;
    const mat = 'brass';
    const col = (y >= 52 && y <= 55) ? PALETTE.copperVerdigris : PALETTE.brassBright;
    const r = Math.ceil(rad);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad) {
          grid.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }
  grid.box(cx - 1, 57, cz, cx + 1, 57, cz, PALETTE.brassBright, 'brass');
  grid.set(cx - 1, 58, cz, PALETTE.brassAged, 'brass');
  grid.set(cx + 1, 58, cz, PALETTE.brassAged, 'brass');
  grid.box(cx - 1, 59, cz, cx + 1, 59, cz, PALETTE.brassBright, 'brass');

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
