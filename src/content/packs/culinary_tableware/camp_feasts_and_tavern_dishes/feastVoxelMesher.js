/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/feastVoxelMesher.js
 * V2 Sculpted single-draw-call micro-voxel culinary builder powered by shared
 * `src/core/VoxelCraftKernel.js` (26-neighbor 4-corner Baked Vertex AO + diagonal flip +
 * directional & height-grounding shading) for `pack_c6_camp_feasts_and_tavern_dishes`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const FEAST_VOXEL_SIZE_M = 0.016;

export const SHARED_FEAST_MATERIAL_KEY = 'voxel_culinary_tableware_shared';

export const FEAST_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_FEAST_MATERIAL_KEY,
]);

export const FEAST_PALETTE = Object.freeze({
  castIronDark: 0x26292e,
  castIronRim: 0x3b4048,
  wroughtSteel: 0x59626e,
  pewterBody: 0x8b95a3,
  pewterHighlight: 0xbac4d1,
  copperBurnished: 0xb85d2e,
  copperHighlight: 0xd98048,
  brassTrim: 0xc99a3e,
  brassBright: 0xe6be5c,
  oakDark: 0x4a311f,
  oakWarm: 0x734d31,
  oakLight: 0x9c6f49,
  bambooWicker: 0xb89256,
  bambooPale: 0xd6b87c,
  linenCloth: 0xe8e0cf,
  terracottaDark: 0x7a3e29,
  terracottaWarm: 0xa15538,
  stoneHearth: 0x52555c,
  slatePlatter: 0x333840,
  porcelainWhite: 0xf0eee9,
  porcelainRim: 0xd5d2c8,
  celadonGlaze: 0x8fb3a1,
  glassFrost: 0xc7e8f3,
  iceCrystal: 0xe4f7ff,

  charcoalBlack: 0x1d1c1a,
  emberCrimson: 0xc93818,
  emberOrange: 0xf26b1d,
  emberGold: 0xffb838,

  searBarkDark: 0x3d2014,
  roastBrown: 0x6e381d,
  crispySkinAmber: 0xb56324,
  crispyGold: 0xd98c2b,
  meatPinkCore: 0xd46a6a,
  meatRuby: 0xa8383b,
  fatCapCream: 0xf2e6d0,
  boneIvory: 0xf5efe2,
  codFlakeWhite: 0xf7f4eb,
  salmonCoral: 0xe87454,
  salmonDeep: 0xcf5638,
  salmonStripe: 0xf6b59c,
  salmonFat: 0xf9e5d8,
  shrimpRed: 0xd9482b,
  shrimpOrange: 0xf07b3f,
  troutOlive: 0x6d7349,
  troutSilver: 0xaab4b8,
  eggWhite: 0xf4f1ea,
  eggYolkGold: 0xeb9c26,

  crustMahogany: 0x78421c,
  crustGolden: 0xc88838,
  crumbSoft: 0xf3e4be,
  waffleAmber: 0xd4923a,
  cheeseMelted: 0xf2bd42,
  cheeseCream: 0xf7df8b,
  crabRoeOrange: 0xe8681c,

  creamBroth: 0xefe5cc,
  goldenBroth: 0xd69b3c,
  redWineSauce: 0x6e1d24,
  mulledRuby: 0x8f202c,
  honeyGlaze: 0xe39622,
  soyBraiseDark: 0x4a2416,
  chiliOilRed: 0xc42b1c,
  peachNectar: 0xf59b56,
  peachBlush: 0xf26d5b,

  rosemaryGreen: 0x3b6e38,
  parsleyBright: 0x5ca145,
  mintFresh: 0x6ec26b,
  caperOlive: 0x5f7332,
  lemonYellow: 0xf5d94c,
  lemonPulp: 0xfff2a6,
  orangeSlice: 0xf08c2b,
  butterYellow: 0xfce068,
  garlicCream: 0xede3c7,
  mushroomUmber: 0x6b4c38,
  mushroomCap: 0x8f694d,
  carrotOrange: 0xe36f2b,
  berryCrimson: 0xc92639,
  blueberryDeep: 0x343d78,
  cinnamonBark: 0x6b371c,
  pepperBlack: 0x242120,
});

const PROSPERITY_LUMINANCE_SCALE = Object.freeze({
  ruined: 0.84,
  weathered: 0.93,
  flourishing: 1.0,
  prosperous: 1.04,
});

export function modulateFeastHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
  const base = Number(hexColor) & 0xffffff;
  const lumScale = PROSPERITY_LUMINANCE_SCALE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  const seedShift = seedInt === 0 ? 1.0 : 0.98 + (((seedInt * 2654435761) >>> 24) / 255) * 0.04;
  const factor = lumScale * seedShift;
  if (Math.abs(factor - 1.0) < 1e-4) {
    return base;
  }
  return shadeColorHex(base, factor, 0);
}

function resolveStructuralPattern(pattern, ix, iy, iz, baseHex, altHex, topY) {
  if (!pattern || altHex === null || altHex === undefined || altHex === baseHex) {
    return baseHex;
  }
  if (iy < topY - 1 && pattern !== 'wicker_weave') return baseHex;
  if (pattern === 'sear_stripes') return (ix % 4 === 0) ? altHex : baseHex;
  if (pattern === 'meat_marble') return (ix % 5 === 0) ? altHex : baseHex;
  if (pattern === 'ember_glow') return (((ix >> 1) + (iz >> 1)) % 3 === 0) ? altHex : baseHex;
  if (pattern === 'wicker_weave') return (iy % 2 === 0) ? altHex : baseHex;
  if (pattern === 'wood_grain') return (iz % 5 === 0) ? altHex : baseHex;
  if (pattern === 'broth_ripple') return (ix === iz) ? altHex : baseHex;
  if (pattern === 'crust_score') return (ix % 4 === 0 && iz % 4 === 0) ? altHex : baseHex;
  return baseHex;
}

function insideBevelDisc(ix, iz, cx, cz, rx, rz) {
  const irx = Math.max(1, Math.round(rx));
  const irz = Math.max(1, Math.round(rz));
  const icx = Math.round(cx);
  const icz = Math.round(cz);
  const x0 = icx - irx;
  const x1 = icx + irx - 1;
  const z0 = icz - irz;
  const z1 = icz + irz - 1;
  if (ix < x0 || ix > x1 || iz < z0 || iz > z1) return false;
  const bev = (irx >= 3 && irz >= 3) ? 1 : 0;
  if (bev === 0) return true;
  const inCornerX = (ix === x0) || (ix === x1);
  const inCornerZ = (iz === z0) || (iz === z1);
  return !(inCornerX && inCornerZ);
}

function countBufferDistinctRgbColors(colorFloatArray) {
  const seen = new Set();
  for (let i = 0; i + 2 < colorFloatArray.length; i += 3) {
    const r = Math.round(colorFloatArray[i] * 255);
    const g = Math.round(colorFloatArray[i + 1] * 255);
    const b = Math.round(colorFloatArray[i + 2] * 255);
    seen.add((r << 16) | (g << 8) | b);
  }
  return seen.size;
}

function enforceOutwardTriangleWinding(buffer) {
  const pos = buffer.positions;
  const nrm = buffer.normals;
  const idx = buffer.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
    if (dot < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

export function pruneGroundedCraftGrid(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const strideY = dimX * dimZ;
  const strideZ = dimX;
  const total = cells.length;
  let minY = dimY;
  let totalSolid = 0;

  for (let y = 0; y < dimY; y += 1) {
    const yBase = y * strideY;
    for (let i = 0; i < strideY; i += 1) {
      if (cells[yBase + i] !== 0) {
        totalSolid += 1;
        if (y < minY) minY = y;
      }
    }
  }
  if (totalSolid === 0) return 0;

  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseOffset = minY * strideY;
  for (let i = 0; i < strideY; i += 1) {
    const idx = baseOffset + i;
    if (cells[idx] !== 0) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const cy = (cur / strideY) | 0;
    const rem = cur - cy * strideY;
    const cz = (rem / strideZ) | 0;
    const cx = rem - cz * strideZ;

    if (cx > 0) {
      const n = cur - 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (cx + 1 < dimX) {
      const n = cur + 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (cz > 0) {
      const n = cur - strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (cz + 1 < dimZ) {
      const n = cur + strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (cy > 0) {
      const n = cur - strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (cy + 1 < dimY) {
      const n = cur + strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      cells[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

export function createFeastVoxelCollector(nx = 24, ny = 18, nz = 22, options = {}) {
  const voxelSizeMeters = Number(options.voxelSizeMeters) > 0
    ? Number(options.voxelSizeMeters)
    : FEAST_VOXEL_SIZE_M;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);

  const grid = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters,
    materialKeys: [SHARED_FEAST_MATERIAL_KEY],
  });

  const partTagSet = new Set();
  let vesselPrimitiveCount = 0;
  let foodPrimitiveCount = 0;

  function tone(hex) {
    return modulateFeastHex(hex, prosperityState, variantSeed);
  }

  function recordPrimitive(layerRole = 'vessel', partTag = 'part', count = 1) {
    if (layerRole === 'food' || layerRole === 'garnish') {
      foodPrimitiveCount += count;
    } else {
      vesselPrimitiveCount += count;
    }
    if (partTag) partTagSet.add(String(partTag));
  }

  function has6Neighbor(x, y, z) {
    return (
      grid.isSolid(x - 1, y, z) ||
      grid.isSolid(x + 1, y, z) ||
      grid.isSolid(x, y - 1, z) ||
      grid.isSolid(x, y + 1, z) ||
      grid.isSolid(x, y, z - 1) ||
      grid.isSolid(x, y, z + 1)
    );
  }

  function addBox(
    x0,
    y0,
    z0,
    x1,
    y1,
    z1,
    hexColor,
    layerRole = 'vessel',
    partTag = 'vessel_base',
    pattern = null,
    altHex = null
  ) {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    recordPrimitive(layerRole, partTag);
    const baseMod = tone(hexColor);
    const altMod = altHex !== null && altHex !== undefined ? tone(altHex) : null;

    for (let iy = iy0; iy < iy1; iy += 1) {
      for (let iz = iz0; iz < iz1; iz += 1) {
        for (let ix = ix0; ix < ix1; ix += 1) {
          grid.set(ix, iy, iz, resolveStructuralPattern(pattern, ix, iy, iz, baseMod, altMod, iy1), 1);
        }
      }
    }
  }

  function carveBox(x0, y0, z0, x1, y1, z1) {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;
    grid.clearBox(ix0, iy0, iz0, ix1 - 1, iy1 - 1, iz1 - 1);
  }

  function addDisc(
    y0,
    y1,
    cx,
    cz,
    rx,
    rz,
    hexColor,
    layerRole = 'vessel',
    partTag = 'disc_vessel',
    pattern = null,
    altHex = null
  ) {
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    if (iy1 <= iy0) return;
    recordPrimitive(layerRole, partTag);

    const baseMod = tone(hexColor);
    const altMod = altHex !== null && altHex !== undefined ? tone(altHex) : null;
    const irx = Math.max(1, Math.round(rx));
    const irz = Math.max(1, Math.round(rz));
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    const xMin = Math.max(0, icx - irx);
    const xMax = Math.min(nx - 1, icx + irx - 1);
    const zMin = Math.max(0, icz - irz);
    const zMax = Math.min(nz - 1, icz + irz - 1);

    for (let iy = iy0; iy < iy1; iy += 1) {
      for (let iz = zMin; iz <= zMax; iz += 1) {
        for (let ix = xMin; ix <= xMax; ix += 1) {
          if (insideBevelDisc(ix, iz, icx, icz, irx, irz)) {
            grid.set(ix, iy, iz, resolveStructuralPattern(pattern, ix, iy, iz, baseMod, altMod, iy1), 1);
          }
        }
      }
    }
  }

  function carveDisc(y0, y1, cx, cz, rx, rz) {
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    if (iy1 <= iy0) return;
    const irx = Math.max(1, Math.round(rx));
    const irz = Math.max(1, Math.round(rz));
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    const xMin = Math.max(0, icx - irx);
    const xMax = Math.min(nx - 1, icx + irx - 1);
    const zMin = Math.max(0, icz - irz);
    const zMax = Math.min(nz - 1, icz + irz - 1);
    for (let iy = iy0; iy < iy1; iy += 1) {
      for (let iz = zMin; iz <= zMax; iz += 1) {
        for (let ix = xMin; ix <= xMax; ix += 1) {
          if (insideBevelDisc(ix, iz, icx, icz, irx, irz)) {
            grid.clear(ix, iy, iz);
          }
        }
      }
    }
  }

  function addOctSlab(
    y0,
    y1,
    cx,
    cz,
    rx,
    rz,
    hexColor,
    layerRole = 'vessel',
    partTag = 'octagonal_vessel',
    pattern = null,
    altHex = null
  ) {
    addDisc(y0, y1, cx, cz, rx, rz, hexColor, layerRole, partTag, pattern, altHex);
  }

  function addLatheVessel({
    cx,
    cz,
    y0 = 0,
    yRim = 8,
    rxFoot = 5,
    rzFoot = 5,
    rxBelly = 7.5,
    rzBelly = 7.5,
    rxRim = 8,
    rzRim = 8,
    wallThickness = 1,
    footHex,
    bodyHex,
    bandHex = null,
    rimHex,
    wellFloorY = 2,
    liquidY = null,
    liquidHex = null,
    liquidSwirlHex = null,
    partTag = 'hollow_vessel',
  }) {
    recordPrimitive('vessel', partTag, 3);
    const fCol = tone(footHex ?? shadeColorHex(bodyHex, 0.82));
    const bCol = tone(bodyHex);
    const rCol = tone(rimHex ?? shadeColorHex(bodyHex, 1.12));
    const bandCol = bandHex ? tone(bandHex) : null;
    const span = Math.max(2, yRim - y0);
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    const wThick = Math.max(1, Math.min(2, Math.round(wallThickness)));
    const hollowStart = liquidY !== null && liquidHex !== null ? liquidY : wellFloorY;

    let prevIrx = Math.max(2, Math.round(rxFoot));
    let prevIrz = Math.max(2, Math.round(rzFoot));
    for (let iy = y0; iy < yRim; iy += 1) {
      const t = (iy - y0) / Math.max(1, span - 1);
      let irx;
      let irz;
      if (t <= 0.2) {
        irx = Math.max(2, Math.round(rxFoot));
        irz = Math.max(2, Math.round(rzFoot));
      } else if (t < 0.84) {
        irx = Math.max(2, Math.round(rxBelly));
        irz = Math.max(2, Math.round(rzBelly));
      } else {
        irx = Math.max(2, Math.round(rxRim));
        irz = Math.max(2, Math.round(rzRim));
      }

      const isFoot = iy === y0;
      const isRim = iy >= yRim - 1;
      const isBand = bandCol !== null && iy === Math.round(y0 + span * 0.55);
      const wallCol = isRim ? rCol : isFoot ? fCol : isBand ? bandCol : bCol;

      const xMin = Math.max(0, icx - irx);
      const xMax = Math.min(nx - 1, icx + irx - 1);
      const zMin = Math.max(0, icz - irz);
      const zMax = Math.min(nz - 1, icz + irz - 1);
      const effThickX = iy > y0 && irx > prevIrx ? Math.max(wThick, irx - prevIrx + 1) : wThick;
      const effThickZ = iy > y0 && irz > prevIrz ? Math.max(wThick, irz - prevIrz + 1) : wThick;
      const inRx = Math.max(1, irx - effThickX);
      const inRz = Math.max(1, irz - effThickZ);
      prevIrx = irx;
      prevIrz = irz;

      for (let iz = zMin; iz <= zMax; iz += 1) {
        for (let ix = xMin; ix <= xMax; ix += 1) {
          if (!insideBevelDisc(ix, iz, icx, icz, irx, irz)) continue;
          const isInterior = insideBevelDisc(ix, iz, icx, icz, inRx, inRz);
          if (iy >= hollowStart && isInterior) continue;
          if (liquidY !== null && liquidHex !== null && iy === liquidY - 1 && isInterior) {
            const lCol = tone(liquidHex);
            const sCol = liquidSwirlHex ? tone(liquidSwirlHex) : shadeColorHex(lCol, 1.12, 0.25);
            const isCenterSwirl = Math.abs(ix - icx) <= 1 && Math.abs(iz - icz) <= 1;
            grid.set(ix, iy, iz, isCenterSwirl ? sCol : lCol, 1);
          } else {
            grid.set(ix, iy, iz, wallCol, 1);
          }
        }
      }
    }

    if (liquidY !== null && liquidHex !== null) {
      recordPrimitive('food', `${partTag}_broth`);
    }
  }

  function addPlatterBoard({
    x0,
    x1,
    z0,
    z1,
    y0 = 0,
    thickness = 2,
    rimHeight = 1,
    chamfer = 1,
    deckHex,
    rimHex,
    grainHex = null,
    partTag = 'platter_board',
  }) {
    recordPrimitive('vessel', partTag, 2);
    const dCol = tone(deckHex);
    const rCol = tone(rimHex ?? shadeColorHex(deckHex, 0.82));
    const gCol = grainHex ? tone(grainHex) : dCol;
    const topY = y0 + thickness;
    const effChamfer = Math.min(1, chamfer);

    for (let iy = y0; iy < topY + rimHeight; iy += 1) {
      for (let iz = z0; iz < z1; iz += 1) {
        const dzEdge = Math.min(iz - z0, z1 - 1 - iz);
        for (let ix = x0; ix < x1; ix += 1) {
          const dxEdge = Math.min(ix - x0, x1 - 1 - ix);
          if (dxEdge + dzEdge < effChamfer) continue;
          const onRim = dxEdge === 0 || dzEdge === 0;
          if (iy >= topY && !onRim) continue;
          let col = onRim ? rCol : dCol;
          if (!onRim && iy === topY - 1 && iz === Math.floor((z0 + z1) * 0.5)) {
            col = gCol;
          }
          grid.set(ix, iy, iz, col, 1);
        }
      }
    }
  }

  function addOrganicEllipsoid(
    cx,
    cy,
    cz,
    rx,
    ry,
    rz,
    baseHex,
    layerRole = 'food',
    partTag = 'organic_mound',
    topHex = null
  ) {
    recordPrimitive(layerRole, partTag);
    const bCol = tone(baseHex);
    const tCol = topHex ? tone(topHex) : shadeColorHex(bCol, 1.14, 0.25);
    grid.ellipsoid(cx, cy, cz, rx, ry, rz, (_x, _y, _z, _dx, dy) => (
      dy > 0.22 ? tCol : bCol
    ), 1);
  }

  function addCurvedSpine(points, layerRole = 'food', partTag = 'curved_spine', options = {}) {
    recordPrimitive(layerRole, partTag);
    const modPoints = points.map((pt) => ({
      ...pt,
      color: pt.color !== undefined ? tone(pt.color) : undefined,
    }));
    const defaultCol = options.color !== undefined ? tone(options.color) : tone(FEAST_PALETTE.roastBrown);
    const stepsPerSeg = options.stepsPerSeg ?? 5;

    for (let seg = 0; seg < modPoints.length - 1; seg += 1) {
      const a = modPoints[seg];
      const b = modPoints[seg + 1];
      const colA = a.color ?? b.color ?? defaultCol;
      const colB = b.color ?? a.color ?? defaultCol;
      for (let s = 0; s <= stepsPerSeg; s += 1) {
        const t = s / stepsPerSeg;
        const cx = a.x + (b.x - a.x) * t;
        const cy = a.y + (b.y - a.y) * t;
        const cz = a.z + (b.z - a.z) * t;
        const rx = Math.max(1.05, (a.rx ?? a.r ?? 1.2) + ((b.rx ?? b.r ?? 1.2) - (a.rx ?? a.r ?? 1.2)) * t);
        const ry = Math.max(1.05, (a.ry ?? a.rx ?? a.r ?? 1.2) + ((b.ry ?? b.rx ?? b.r ?? 1.2) - (a.ry ?? a.rx ?? a.r ?? 1.2)) * t);
        const rz = Math.max(1.05, (a.rz ?? a.rx ?? a.r ?? 1.2) + ((b.rz ?? b.rx ?? b.r ?? 1.2) - (a.rz ?? a.rx ?? a.r ?? 1.2)) * t);
        const segCol = t < 0.5 ? colA : colB;
        grid.ellipsoid(cx, cy, cz, rx, ry, rz, segCol, 1);
      }
    }
  }

  function addShingledSlice({
    xStart,
    yBase,
    zStart,
    lenX = 5,
    widthZ = 8,
    thicknessY = 2,
    skewXPerZ = 0.35,
    archY = 1.4,
    mainHex,
    edgeHex = null,
    marbleHex = null,
    layerRole = 'food',
    partTag = 'shingled_slice',
  }) {
    recordPrimitive(layerRole, partTag);
    const mCol = tone(mainHex);
    const eCol = edgeHex ? tone(edgeHex) : shadeColorHex(mCol, 0.84, -0.15);
    const fCol = marbleHex ? tone(marbleHex) : null;

    for (let dz = 0; dz < widthZ; dz += 1) {
      const iz = Math.round(zStart + dz);
      if (iz < 0 || iz >= nz) continue;
      const u = widthZ > 1 ? dz / (widthZ - 1) : 0.5;
      const camber = Math.round(Math.sin(u * Math.PI) * archY);
      const xShift = Math.round((dz - widthZ * 0.5) * skewXPerZ);
      for (let dx = 0; dx < lenX; dx += 1) {
        const ix = Math.round(xStart + dx + xShift);
        if (ix < 0 || ix >= nx) continue;
        const yTop = Math.min(ny - 1, Math.round(yBase + camber + thicknessY - 1));
        const yBot = Math.max(0, Math.round(yBase));
        for (let iy = yBot; iy <= yTop; iy += 1) {
          let col = (dx === 0 && iy === yBot) ? eCol : mCol;
          if (fCol !== null && iy === yTop && (dz === Math.floor(widthZ * 0.35) || dz === Math.floor(widthZ * 0.7))) {
            col = fCol;
          }
          grid.set(ix, iy, iz, col, 1);
        }
      }
    }
  }

  function dab(ix, iy, iz, hexColor, partTag = 'garnish_accent') {
    const x = Math.round(ix);
    let y = Math.round(iy);
    const z = Math.round(iz);
    if (x < 0 || x >= nx || y < 0 || y >= ny || z < 0 || z >= nz) return;
    const cMod = tone(hexColor);
    while (y > 0 && !grid.isSolid(x, y, z) && !has6Neighbor(x, y, z)) {
      y -= 1;
    }
    grid.set(x, y, z, cMod, 1);
    if (partTag) partTagSet.add(String(partTag));
  }

  function dabList(points, partTag = 'garnish_accent') {
    for (let i = 0; i < points.length; i += 1) {
      const [x, y, z, col] = points[i];
      dab(x, y, z, col, partTag);
    }
  }

  return {
    nx,
    ny,
    nz,
    voxelSizeMeters,
    grid,
    partTagSet,
    getPrimitiveStats() {
      return {
        primitiveCount: vesselPrimitiveCount + foodPrimitiveCount,
        vesselPrimitiveCount,
        foodPrimitiveCount,
      };
    },
    tone,
    recordPrimitive,
    addBox,
    carveBox,
    addDisc,
    carveDisc,
    addOctSlab,
    addLatheVessel,
    addPlatterBoard,
    addOrganicEllipsoid,
    addCurvedSpine,
    addShingledSlice,
    dab,
    dabList,
  };
}

export function buildSingleBatchGreedyFeastGeometry(collector, options = {}) {
  const { grid, partTagSet } = collector;
  const lodLevel = Math.max(0, Math.min(2, Math.trunc(Number(options.lodLevel) || 0)));

  const floatingVoxelsPruned = pruneGroundedCraftGrid(grid);
  const craftHandle = buildCraftAssetHandle(options.entryId || 'c6_feast_item', grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const rawBuf = craftHandle.object3D.buffers[0] || {
    materialKey: SHARED_FEAST_MATERIAL_KEY,
    positions: new Float32Array(0),
    normals: new Float32Array(0),
    colors: new Float32Array(0),
    indices: new Uint16Array(0),
    vertexCount: 0,
    quadCount: 0,
    triangleCount: 0,
  };

  enforceOutwardTriangleWinding(rawBuf);

  const actualDistinctColors = countBufferDistinctRgbColors(rawBuf.colors);
  const { primitiveCount, vesselPrimitiveCount, foodPrimitiveCount } = collector.getPrimitiveStats();

  const singleBuffer = {
    materialKey: SHARED_FEAST_MATERIAL_KEY,
    positions: rawBuf.positions,
    normals: rawBuf.normals,
    colors: rawBuf.colors,
    indices: rawBuf.indices,
    vertexCount: rawBuf.vertexCount,
    quadCount: rawBuf.quadCount,
    triangleCount: rawBuf.triangleCount,
    distinctColors: actualDistinctColors,
  };

  const geometry = {
    isBufferGeometry: true,
    type: 'GreedyMicroVoxelBufferGeometry',
    attributes: {
      position: { itemSize: 3, count: rawBuf.vertexCount, array: rawBuf.positions },
      normal: { itemSize: 3, count: rawBuf.vertexCount, array: rawBuf.normals },
      color: { itemSize: 3, count: rawBuf.vertexCount, array: rawBuf.colors },
    },
    index: { itemSize: 1, count: rawBuf.indices.length, array: rawBuf.indices },
    vertexCount: rawBuf.vertexCount,
    quadCount: rawBuf.quadCount,
    triangleCount: rawBuf.triangleCount,
    distinctColors: actualDistinctColors,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      const emptyF32 = new Float32Array(0);
      const emptyU16 = new Uint16Array(0);
      this.attributes.position.array = emptyF32;
      this.attributes.normal.array = emptyF32;
      this.attributes.color.array = emptyF32;
      this.index.array = emptyU16;
      singleBuffer.positions = emptyF32;
      singleBuffer.normals = emptyF32;
      singleBuffer.colors = emptyF32;
      singleBuffer.indices = emptyU16;
    },
  };

  return {
    primitiveCount,
    vesselPrimitiveCount,
    foodPrimitiveCount,
    filledVoxelCount: craftHandle.stats.solidVoxels,
    floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: floatingVoxelsPruned === 0,
    totalVertices: rawBuf.vertexCount,
    totalQuads: rawBuf.quadCount,
    totalTriangles: rawBuf.triangleCount,
    distinctColors: actualDistinctColors,
    drawCalls: rawBuf.vertexCount > 0 ? 1 : 0,
    voxelSizeMeters: grid.voxelSizeMeters,
    hasBakedAO: true,
    aoModulatedVertexRatio: craftHandle.stats.aoModulatedVertexRatio,
    computedBounds: craftHandle.bounds,
    partTags: Array.from(partTagSet),
    geometry,
    buffers: [singleBuffer],
  };
}

export function buildFeastVisualHandle(entryId, recipeFn, ctx = {}, defaultVoxelSizeM = FEAST_VOXEL_SIZE_M) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn({
    ...safeCtx,
    voxelSizeMeters: Number(safeCtx.voxelSizeMeters) > 0 ? Number(safeCtx.voxelSizeMeters) : defaultVoxelSizeM,
  });
  const meshData = buildSingleBatchGreedyFeastGeometry(collector, {
    entryId,
    lodLevel: safeCtx.lodLevel ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};
  const sharedMat = sharedMats[SHARED_FEAST_MATERIAL_KEY] || {
    key: SHARED_FEAST_MATERIAL_KEY,
    vertexColors: true,
    roughness: 0.52,
    metalness: 0.14,
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_FEAST_MATERIAL_KEY}`,
    materialKey: SHARED_FEAST_MATERIAL_KEY,
    sharedMaterialKey: SHARED_FEAST_MATERIAL_KEY,
    material: sharedMat,
    geometry: meshData.geometry,
    castShadow: true,
    receiveShadow: true,
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.geometry.dispose();
    },
  };

  const buffers = meshData.buffers;

  const stats = Object.freeze({
    primitiveCount: meshData.primitiveCount,
    vesselPrimitiveCount: meshData.vesselPrimitiveCount,
    foodPrimitiveCount: meshData.foodPrimitiveCount,
    filledVoxelCount: meshData.filledVoxelCount,
    floatingVoxelsPruned: meshData.floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: meshData.zeroFloatingVoxelsVerified,
    vertexCount: meshData.totalVertices,
    quadCount: meshData.totalQuads,
    triangleCount: meshData.totalTriangles,
    distinctColors: meshData.distinctColors,
    drawCalls: meshData.drawCalls,
    voxelSizeMeters: meshData.voxelSizeMeters,
    hasBakedAO: true,
    aoModulatedVertexRatio: meshData.aoModulatedVertexRatio,
    usesSmoothPrimitives: false,
  });

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelCulinaryPlatingGroup',
    name: entryId,
    assetId: entryId,
    craftTier: 'v2_sculpted',
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    partTags: meshData.partTags,
    buffers,
    stats,
    userData: {
      assetId: entryId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats,
    },
    children: [batchedMesh],
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      batchedMesh.dispose();
      buffers.length = 0;
    },
  };

  const scope = safeCtx.scope;
  let retainedHandle = null;
  if (scope && typeof scope.retain === 'function' && !scope.disposed) {
    const estimatedBytes =
      meshData.geometry.attributes.position.array.byteLength +
      meshData.geometry.attributes.normal.array.byteLength +
      meshData.geometry.attributes.color.array.byteLength +
      meshData.geometry.index.array.byteLength;
    retainedHandle = scope.retain(meshData.geometry, {
      id: `${entryId}:geom:0`,
      kind: 'geometry',
      estimatedGpuBytes: estimatedBytes,
      disposeFn: (geom) => geom.dispose(),
    });
  }

  let handleDisposed = false;
  const handle = {
    assetId: entryId,
    craftTier: 'v2_sculpted',
    bounds: meshData.computedBounds,
    stats,
    buffers,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed || rootObject3D.disposed;
    },
    dispose() {
      if (handleDisposed) return;
      handleDisposed = true;
      if (
        retainedHandle &&
        !retainedHandle.disposed &&
        typeof retainedHandle.release === 'function'
      ) {
        retainedHandle.release();
      }
      rootObject3D.dispose();
    },
  };

  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
    scope.onDispose(() => {
      handleDisposed = true;
      rootObject3D.dispose();
    });
  }

  return handle;
}
