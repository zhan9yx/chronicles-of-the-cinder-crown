/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/workshopVoxelMesher.js
 * Pure-ESM single-draw-call 3D micro-voxel volume builder, stepped cogwheel/kiln/loom
 * geometry helpers, 6-connected BFS ground/skirt verifier, 10-layer building relief inspector,
 * and 6-face 2D greedy quad mesher for Wave 8 Round C11 Subagent 3
 * (`pack_c11_artisan_workshops_and_machines`, domain: 'premises').
 *
 * Enforces:
 * - Feet / bottom-center pivot (0, 0, 0):
 *   - All `furnishing` and `prop` machines sit at grounded bounds.min.y === 0.
 *   - All `building` workshops include a -2.25m submerged foundation skirt
 *     (allowSubmergedBelowZero: true), >= 1.8m clear doorway, and >= 10 relief layers.
 * - 6-connected BFS starting at bottom slice iy === 0 guaranteeing 0 floating voxels.
 * - Single vertex-colored shared material batch (declaredDrawCalls: 1, buffers.length === 1).
 * - Rich mechanical, metallurgical, textile, and masonry palettes (distinctColors >= 12).
 * - 100% stepped micro-voxel boxes and greedy-merged quads (usesSmoothPrimitives: false).
 */

export const MCH_FURN_VOXEL_M = 0.06;
export const MCH_PROP_VOXEL_M = 0.06;
export const MCH_BLD_VOXEL_M = 0.25;
export const MCH_BLD_SKIRT_MIN_Y = -2.25; // -9 * 0.25m = -2.25m

export const SHARED_WORKSHOP_MATERIAL_KEY = 'voxel_premises_artisan_machines_shared';

export const WORKSHOP_SHARED_MATERIAL_KEYS = Object.freeze([
  SHARED_WORKSHOP_MATERIAL_KEY,
]);

export const WORKSHOP_PALETTE = Object.freeze({
  // Masonry, kiln brick, millstones & slate roofs
  ashlarLight: 0xe2d7c3,
  ashlarWarm: 0xcfc1a8,
  stonePlinth: 0x7d766c,
  stoneFoundation: 0x544f48,
  graniteMill: 0x99958c,
  graniteGroove: 0x6b6760,
  kilnBrickRed: 0xa63e28,
  kilnBrickDark: 0x75291a,
  mortarCream: 0xe6decb,
  slateRoofDark: 0x303845,
  slateRoofMid: 0x485366,
  terracottaRidge: 0xb85335,

  // Hardwoods, beams, bamboo & leather belts
  oakDeep: 0x3b2517,
  oakBeam: 0x694328,
  oakHoney: 0x96643c,
  beechPale: 0xc79e69,
  walnutRich: 0x52321e,
  bambooScreen: 0xb8a35e,
  leatherBelt: 0x784022,
  hempRope: 0xd6bc87,

  // Forged iron, steel shafts, brass gears, copper pipes & veinsilver
  ironCast: 0x242830,
  ironAnvil: 0x3a404c,
  steelShaft: 0x6c7685,
  steelBright: 0x9faab8,
  leadType: 0x525963,
  brassGear: 0xd4a137,
  brassBright: 0xf2c955,
  bronzeBell: 0x85612e,
  copperPipe: 0xb8572e,
  copperHighlight: 0xde7a47,
  veinsilver: 0xd4e5ed,
  celadonSheen: 0x94c9bc,

  // Furnace fire, molten glass, oil quench & steam
  coalChar: 0x1a1817,
  emberCrimson: 0xc92c16,
  furnaceOrange: 0xf5721b,
  moltenGold: 0xffcf4d,
  flameCore: 0xfff5a8,
  quenchOilDark: 0x262b26,
  smokePlume: 0xa8adb5,
  steamWhite: 0xf2f6fa,

  // Textile yarns, dye vats, paper pulp, ceramics & gemstones
  yarnIvory: 0xf5efe0,
  yarnCrimson: 0xc92633,
  yarnSaffron: 0xeb9c26,
  yarnIndigo: 0x27468c,
  yarnEmerald: 0x2b8c54,
  yarnViolet: 0x703ea8,
  paperPulp: 0xf7f4eb,
  clayWet: 0x9e5b3c,
  gemRuby: 0xd92344,
  gemSapphire: 0x2478d9,
  gemEmerald: 0x22bf6b,
  glassClear: 0xc8ecf7,

  // Milling, brewing, pressing, curing & icehouse materials
  grainWheat: 0xe6b949,
  maltRoasted: 0x854e24,
  grapeMust: 0x6e1b33,
  oliveGreen: 0x6e8532,
  oliveOilGold: 0xdba828,
  caneGreen: 0x7ab346,
  butterCream: 0xfce37c,
  honeyAmber: 0xe8961c,
  smokedPork: 0x99302a,
  iceBlock: 0xbfeaff,
  iceDeep: 0x6ab8e3,
  waterWheelBlue: 0x3586b5,
});

const PROSPERITY_SHADE_SCALE = Object.freeze({
  ruined: 0.84,
  weathered: 0.93,
  flourishing: 1.0,
  prosperous: 1.04,
});

function clampByte(v) {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return v | 0;
}

export function modulateWorkshopHex(hexColor, prosperityState = 'flourishing', variantSeed = 0) {
  const base = Number(hexColor) & 0xffffff;
  const lumScale = PROSPERITY_SHADE_SCALE[prosperityState] ?? 1.0;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  const seedShift = seedInt === 0 ? 1.0 : 0.98 + (((seedInt * 2654435761) >>> 24) / 255) * 0.04;
  const factor = lumScale * seedShift;
  if (Math.abs(factor - 1.0) < 1e-4) {
    return base;
  }
  const r = clampByte(Math.round(((base >> 16) & 0xff) * factor));
  const g = clampByte(Math.round(((base >> 8) & 0xff) * factor));
  const b = clampByte(Math.round((base & 0xff) * factor));
  return (r << 16) | (g << 8) | b;
}

function unpackRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

/**
 * Accumulates stepped micro-voxel boxes, interlocking square-tooth cogwheels,
 * doorway carvings, and detail dabs on an integer grid [0..nx) x [0..ny) x [0..nz).
 */
export function createWorkshopVoxelCollector(nx = 26, ny = 28, nz = 24, options = {}) {
  const voxelSizeMeters =
    Number(options.voxelSizeMeters) > 0 ? Number(options.voxelSizeMeters) : MCH_FURN_VOXEL_M;
  const originY = Number.isFinite(options.originY) ? Number(options.originY) : 0;

  const ops = [];
  const dabs = [];
  const partTagSet = new Set();
  let boxPrimitiveCount = 0;

  function addBox(
    x0,
    y0,
    z0,
    x1,
    y1,
    z1,
    hexColor,
    partTag = 'chassis',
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

    boxPrimitiveCount += 1;
    ops.push({
      kind: 'fill',
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
      hexColor: Number(hexColor) & 0xffffff,
      altHex: altHex !== null && altHex !== undefined ? (Number(altHex) & 0xffffff) : null,
      pattern: pattern || null,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function addOctSlab(
    y0,
    y1,
    cx,
    cz,
    rx,
    rz,
    hexColor,
    partTag = 'oct_slab',
    pattern = null,
    altHex = null
  ) {
    const radX = Math.max(2, Math.round(rx));
    const radZ = Math.max(2, Math.round(rz));
    const inX = Math.max(1, radX - 1);
    const inZ = Math.max(1, radZ - 1);
    addBox(cx - inX, y0, cz - radZ, cx + inX, y1, cz + radZ, hexColor, partTag, pattern, altHex);
    addBox(cx - radX, y0, cz - inZ, cx + radX, y1, cz + inZ, hexColor, partTag, pattern, altHex);
  }

  /**
   * Stepped micro-voxel cogwheel facing +/-X (lying in YZ plane) with square teeth.
   */
  function addSteppedGearYZ(x0, x1, cy, cz, radius, wheelHex, hubHex, partTag = 'cogwheel_yz') {
    const r = Math.max(2, Math.round(radius));
    const core = Math.max(1, r - 1);
    addBox(x0, cy - core, cz - core, x1, cy + core, cz + core, wheelHex, partTag);
    addBox(x0, cy - r, cz - 1, x1, cy + r, cz + 1, wheelHex, `${partTag}_teeth_y`);
    addBox(x0, cy - 1, cz - r, x1, cy + 1, cz + r, wheelHex, `${partTag}_teeth_z`);
    addBox(x0, cy - 1, cz - 1, x1, cy + 1, cz + 1, hubHex, `${partTag}_hub`);
  }

  /**
   * Stepped micro-voxel cogwheel facing +/-Z (lying in XY plane) with square teeth.
   */
  function addSteppedGearXY(z0, z1, cx, cy, radius, wheelHex, hubHex, partTag = 'cogwheel_xy') {
    const r = Math.max(2, Math.round(radius));
    const core = Math.max(1, r - 1);
    addBox(cx - core, cy - core, z0, cx + core, cy + core, z1, wheelHex, partTag);
    addBox(cx - r, cy - 1, z0, cx + r, cy + 1, z1, wheelHex, `${partTag}_teeth_x`);
    addBox(cx - 1, cy - r, z0, cx + 1, cy + r, z1, wheelHex, `${partTag}_teeth_y`);
    addBox(cx - 1, cy - 1, z0, cx + 1, cy + 1, z1, hubHex, `${partTag}_hub`);
  }

  function carveBox(x0, y0, z0, x1, y1, z1, partTag = 'carved_opening') {
    const ix0 = Math.max(0, Math.min(nx, Math.round(x0)));
    const iy0 = Math.max(0, Math.min(ny, Math.round(y0)));
    const iz0 = Math.max(0, Math.min(nz, Math.round(z0)));
    const ix1 = Math.max(ix0, Math.min(nx, Math.round(x1)));
    const iy1 = Math.max(iy0, Math.min(ny, Math.round(y1)));
    const iz1 = Math.max(iz0, Math.min(nz, Math.round(z1)));
    if (ix1 <= ix0 || iy1 <= iy0 || iz1 <= iz0) return;

    ops.push({
      kind: 'carve',
      x0: ix0,
      y0: iy0,
      z0: iz0,
      x1: ix1,
      y1: iy1,
      z1: iz1,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dab(ix, iy, iz, hexColor, partTag = 'machine_detail') {
    const x = Math.round(ix);
    const y = Math.round(iy);
    const z = Math.round(iz);
    if (x < 0 || x >= nx || y < 0 || y >= ny || z < 0 || z >= nz) return;
    dabs.push({
      x,
      y,
      z,
      hexColor: Number(hexColor) & 0xffffff,
    });
    if (partTag) partTagSet.add(`${partTag}`);
  }

  function dabList(points, partTag = 'machine_detail') {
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
    originY,
    ops,
    dabs,
    partTagSet,
    get primitiveCount() {
      return boxPrimitiveCount;
    },
    addBox,
    addOctSlab,
    addSteppedGearYZ,
    addSteppedGearXY,
    carveBox,
    dab,
    dabList,
  };
}

/**
 * 6-connected BFS seeded at bottom slice iy === 0.
 * Prunes any unsupported floating voxels and returns the count of pruned cells.
 */
export function pruneFloatingWorkshopGrid(grid, nx, ny, nz) {
  const strideY = nx;
  const strideZ = nx * ny;
  const total = nx * ny * nz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let ix = 0; ix < nx; ix += 1) {
      const idx = zOff + ix;
      if (grid[idx] !== 0) {
        visited[idx] = 1;
        queue[tail] = idx;
        tail += 1;
      }
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const iz = (curr / strideZ) | 0;
    const rem = curr - iz * strideZ;
    const iy = (rem / strideY) | 0;
    const ix = rem - iy * strideY;

    if (ix > 0) {
      const n = curr - 1;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (ix + 1 < nx) {
      const n = curr + 1;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy > 0) {
      const n = curr - strideY;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iy + 1 < ny) {
      const n = curr + strideY;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (iz + 1 < nz) {
      const n = curr + strideZ;
      if (!visited[n] && grid[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (grid[i] !== 0 && !visited[i]) {
      grid[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

function resolveWorkshopPattern(pattern, ix, iy, iz, baseTok, altTok) {
  if (!pattern || altTok === baseTok) return baseTok;
  if (pattern === 'brick_bond') {
    return (((iy & 1) === 0) && (((ix + (iy >> 1)) % 3) === 0)) ? altTok : baseTok;
  }
  if (pattern === 'mill_grooves') {
    return (((ix + iz) % 2) === 0) ? altTok : baseTok;
  }
  if (pattern === 'warp_weft') {
    return ((ix % 2) === 0) ? baseTok : altTok;
  }
  if (pattern === 'screw_thread') {
    return ((iy % 2) === 0) ? altTok : baseTok;
  }
  if (pattern === 'wood_plank') {
    return ((iz & 1) === 1 && ((ix >> 2) & 1) === 0) ? altTok : baseTok;
  }
  if (pattern === 'ember_bed') {
    return (((ix * 3 + iy + iz * 5) % 3) === 0) ? altTok : baseTok;
  }
  return baseTok;
}

/**
 * Inspects a built object3D mesh to count distinct above-ground facade relief depth planes
 * on +X, -X, +Z, -Z, and Y elevations.
 */
export function inspectWorkshopFacadeRelief(object3D) {
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();
  const yPlanes = new Set();

  for (const child of object3D.children || []) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const count = child.geometry.attributes.position.count;
    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const px = Math.round(pos[i] * 1000) / 1000;
      const py = Math.round(pos[i + 1] * 1000) / 1000;
      const pz = Math.round(pos[i + 2] * 1000) / 1000;
      const maxY = Math.max(pos[i + 1], pos[i + 4], pos[i + 7], pos[i + 10]);
      const nx = norm[i];
      const ny = norm[i + 1];
      const nz = norm[i + 2];

      if (Math.abs(ny) > 0.5) {
        yPlanes.add(py);
      } else if (maxY > 0.005 && Math.abs(nx) > 0.5) {
        if (nx > 0) posXPlanes.add(px);
        else negXPlanes.add(px);
      } else if (maxY > 0.005 && Math.abs(nz) > 0.5) {
        if (nz > 0) posZPlanes.add(pz);
        else negZPlanes.add(pz);
      }
    }
  }

  return {
    posX: posXPlanes.size,
    negX: negXPlanes.size,
    posZ: posZPlanes.size,
    negZ: negZPlanes.size,
    yElevations: yPlanes.size,
  };
}

/**
 * Rasterizes all machine/workshop operations into a 3D micro-voxel volume and emits
 * a single-draw-call greedy-merged quad geometry buffer.
 */
export function buildSingleBatchGreedyWorkshopGeometry(collector, options = {}) {
  const { nx, ny, nz, ops, dabs, partTagSet } = collector;
  const voxelSize =
    Number(options.voxelSizeMeters) > 0
      ? Number(options.voxelSizeMeters)
      : collector.voxelSizeMeters;
  const originY = Number.isFinite(options.originY) ? Number(options.originY) : collector.originY;
  const prosperityState = options.prosperityState || 'flourishing';
  const variantSeed = Number(options.variantSeed ?? 0);

  const totalCells = nx * ny * nz;
  const grid = new Int32Array(totalCells);
  const strideY = nx;
  const strideZ = nx * ny;

  for (let i = 0; i < ops.length; i += 1) {
    const op = ops[i];
    if (op.kind === 'carve') {
      for (let iz = op.z0; iz < op.z1; iz += 1) {
        const zOff = iz * strideZ;
        for (let iy = op.y0; iy < op.y1; iy += 1) {
          let idx = zOff + iy * strideY + op.x0;
          for (let ix = op.x0; ix < op.x1; ix += 1) {
            grid[idx] = 0;
            idx += 1;
          }
        }
      }
      continue;
    }

    const modBase = modulateWorkshopHex(op.hexColor, prosperityState, variantSeed);
    const baseTok = 0x01000000 | (modBase & 0xffffff);
    const altTok =
      op.altHex !== null
        ? (0x01000000 | (modulateWorkshopHex(op.altHex, prosperityState, variantSeed) & 0xffffff))
        : baseTok;

    for (let iz = op.z0; iz < op.z1; iz += 1) {
      const zOff = iz * strideZ;
      for (let iy = op.y0; iy < op.y1; iy += 1) {
        let idx = zOff + iy * strideY + op.x0;
        for (let ix = op.x0; ix < op.x1; ix += 1) {
          grid[idx] = resolveWorkshopPattern(op.pattern, ix, iy, iz, baseTok, altTok);
          idx += 1;
        }
      }
    }
  }

  for (let d = 0; d < dabs.length; d += 1) {
    const pt = dabs[d];
    const modHex = modulateWorkshopHex(pt.hexColor, prosperityState, variantSeed);
    grid[pt.z * strideZ + pt.y * strideY + pt.x] = 0x01000000 | (modHex & 0xffffff);
  }

  const floatingVoxelsPruned = pruneFloatingWorkshopGrid(grid, nx, ny, nz);

  let filledVoxelCount = 0;
  let minVx = nx;
  let minVy = ny;
  let minVz = nz;
  let maxVx = 0;
  let maxVy = 0;
  let maxVz = 0;

  for (let iz = 0; iz < nz; iz += 1) {
    const zOff = iz * strideZ;
    for (let iy = 0; iy < ny; iy += 1) {
      const yOff = zOff + iy * strideY;
      for (let ix = 0; ix < nx; ix += 1) {
        if (grid[yOff + ix] !== 0) {
          filledVoxelCount += 1;
          if (ix < minVx) minVx = ix;
          if (iy < minVy) minVy = iy;
          if (iz < minVz) minVz = iz;
          if (ix + 1 > maxVx) maxVx = ix + 1;
          if (iy + 1 > maxVy) maxVy = iy + 1;
          if (iz + 1 > maxVz) maxVz = iz + 1;
        }
      }
    }
  }

  if (filledVoxelCount === 0) {
    minVx = 0;
    minVy = 0;
    minVz = 0;
  }

  const originOffsetX = -nx * 0.5 * voxelSize;
  const originOffsetZ = -nz * 0.5 * voxelSize;

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  const exposedColorSet = new Set();
  let vertexCount = 0;
  let quadCount = 0;

  function sampleCell(ix, iy, iz) {
    if (ix < 0 || ix >= nx || iy < 0 || iy >= ny || iz < 0 || iz >= nz) {
      return 0;
    }
    return grid[iz * strideZ + iy * strideY + ix];
  }

  function emitQuad(token, corners, nxNorm, nyNorm, nzNorm) {
    const hex = token & 0xffffff;
    exposedColorSet.add(hex);
    const [cr, cg, cb] = unpackRgbNormalized(hex);
    const baseVertex = vertexCount;

    for (let c = 0; c < 4; c += 1) {
      const pt = corners[c];
      positions.push(
        Math.round((originOffsetX + pt[0] * voxelSize) * 10000) / 10000,
        Math.round((originY + pt[1] * voxelSize) * 10000) / 10000,
        Math.round((originOffsetZ + pt[2] * voxelSize) * 10000) / 10000
      );
      normals.push(nxNorm, nyNorm, nzNorm);
      colors.push(cr, cg, cb);
    }

    indices.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    vertexCount += 4;
    quadCount += 1;
  }

  function greedyMergeMask(mask, uSpan, vSpan, emitRectFn) {
    for (let v = 0; v < vSpan; v += 1) {
      for (let u = 0; u < uSpan; ) {
        const idx = v * uSpan + u;
        const token = mask[idx];
        if (token === 0) {
          u += 1;
          continue;
        }

        let w = 1;
        while (u + w < uSpan && mask[v * uSpan + u + w] === token) {
          w += 1;
        }

        let h = 1;
        let canExtend = true;
        while (v + h < vSpan && canExtend) {
          const rowBase = (v + h) * uSpan + u;
          for (let k = 0; k < w; k += 1) {
            if (mask[rowBase + k] !== token) {
              canExtend = false;
              break;
            }
          }
          if (canExtend) h += 1;
        }

        emitRectFn(token, u, v, w, h);

        for (let dv = 0; dv < h; dv += 1) {
          const clearBase = (v + dv) * uSpan + u;
          for (let du = 0; du < w; du += 1) {
            mask[clearBase + du] = 0;
          }
        }
        u += w;
      }
    }
  }

  // +X / -X faces
  {
    const maskPos = new Int32Array(nz * ny);
    const maskNeg = new Int32Array(nz * ny);
    for (let ix = 0; ix < nx; ix += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < ny; iy += 1) {
        for (let iz = 0; iz < nz; iz += 1) {
          const tok = sampleCell(ix, iy, iz);
          if (tok === 0) continue;
          const mIdx = iy * nz + iz;
          if (sampleCell(ix + 1, iy, iz) === 0) maskPos[mIdx] = tok;
          if (sampleCell(ix - 1, iy, iz) === 0) maskNeg[mIdx] = tok;
        }
      }
      const xPosPlane = ix + 1;
      const xNegPlane = ix;
      greedyMergeMask(maskPos, nz, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [xPosPlane, v, u + w],
            [xPosPlane, v, u],
            [xPosPlane, v + h, u],
            [xPosPlane, v + h, u + w],
          ],
          1,
          0,
          0
        );
      });
      greedyMergeMask(maskNeg, nz, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [xNegPlane, v, u],
            [xNegPlane, v, u + w],
            [xNegPlane, v + h, u + w],
            [xNegPlane, v + h, u],
          ],
          -1,
          0,
          0
        );
      });
    }
  }

  // +Y / -Y faces
  {
    const maskPos = new Int32Array(nx * nz);
    const maskNeg = new Int32Array(nx * nz);
    for (let iy = 0; iy < ny; iy += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iz = 0; iz < nz; iz += 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          const tok = sampleCell(ix, iy, iz);
          if (tok === 0) continue;
          const mIdx = iz * nx + ix;
          if (sampleCell(ix, iy + 1, iz) === 0) maskPos[mIdx] = tok;
          if (sampleCell(ix, iy - 1, iz) === 0) maskNeg[mIdx] = tok;
        }
      }
      const yPosPlane = iy + 1;
      const yNegPlane = iy;
      greedyMergeMask(maskPos, nx, nz, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u, yPosPlane, v + h],
            [u + w, yPosPlane, v + h],
            [u + w, yPosPlane, v],
            [u, yPosPlane, v],
          ],
          0,
          1,
          0
        );
      });
      greedyMergeMask(maskNeg, nx, nz, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u, yNegPlane, v],
            [u + w, yNegPlane, v],
            [u + w, yNegPlane, v + h],
            [u, yNegPlane, v + h],
          ],
          0,
          -1,
          0
        );
      });
    }
  }

  // +Z / -Z faces
  {
    const maskPos = new Int32Array(nx * ny);
    const maskNeg = new Int32Array(nx * ny);
    for (let iz = 0; iz < nz; iz += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < ny; iy += 1) {
        for (let ix = 0; ix < nx; ix += 1) {
          const tok = sampleCell(ix, iy, iz);
          if (tok === 0) continue;
          const mIdx = iy * nx + ix;
          if (sampleCell(ix, iy, iz + 1) === 0) maskPos[mIdx] = tok;
          if (sampleCell(ix, iy, iz - 1) === 0) maskNeg[mIdx] = tok;
        }
      }
      const zPosPlane = iz + 1;
      const zNegPlane = iz;
      greedyMergeMask(maskPos, nx, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u, v, zPosPlane],
            [u + w, v, zPosPlane],
            [u + w, v + h, zPosPlane],
            [u, v + h, zPosPlane],
          ],
          0,
          0,
          1
        );
      });
      greedyMergeMask(maskNeg, nx, ny, (token, u, v, w, h) => {
        emitQuad(
          token,
          [
            [u + w, v, zNegPlane],
            [u, v, zNegPlane],
            [u, v + h, zNegPlane],
            [u + w, v + h, zNegPlane],
          ],
          0,
          0,
          -1
        );
      });
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray = vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);

  const singleBuffer = {
    materialKey: SHARED_WORKSHOP_MATERIAL_KEY,
    positions: posArray,
    normals: normArray,
    colors: colArray,
    indices: idxArray,
    vertexCount,
    quadCount,
    triangleCount: quadCount * 2,
    distinctColors: exposedColorSet.size,
  };

  const geometry = {
    isBufferGeometry: true,
    type: 'GreedyMicroVoxelBufferGeometry',
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: posArray },
      normal: { itemSize: 3, count: vertexCount, array: normArray },
      color: { itemSize: 3, count: vertexCount, array: colArray },
    },
    index: { itemSize: 1, count: idxArray.length, array: idxArray },
    vertexCount,
    quadCount,
    triangleCount: quadCount * 2,
    distinctColors: exposedColorSet.size,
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

  const computedBounds = {
    min: {
      x: Math.round((originOffsetX + minVx * voxelSize) * 10000) / 10000,
      y: Math.round((originY + minVy * voxelSize) * 10000) / 10000,
      z: Math.round((originOffsetZ + minVz * voxelSize) * 10000) / 10000,
    },
    max: {
      x: Math.round((originOffsetX + maxVx * voxelSize) * 10000) / 10000,
      y: Math.round((originY + maxVy * voxelSize) * 10000) / 10000,
      z: Math.round((originOffsetZ + maxVz * voxelSize) * 10000) / 10000,
    },
  };

  return {
    primitiveCount: collector.primitiveCount,
    filledVoxelCount,
    floatingVoxelsPruned,
    zeroFloatingVoxelsVerified: floatingVoxelsPruned === 0,
    totalVertices: vertexCount,
    totalQuads: quadCount,
    totalTriangles: quadCount * 2,
    distinctColors: exposedColorSet.size,
    drawCalls: vertexCount > 0 ? 1 : 0,
    voxelSizeMeters: voxelSize,
    originY,
    computedBounds,
    partTags: Array.from(partTagSet),
    geometry,
    buffers: [singleBuffer],
  };
}

/**
 * Lazily constructs a single-draw-call BuiltAssetHandle ({ assetId, buffers, object3D, dispose })
 * with deterministic ResourceScope lifecycle cleanup.
 */
export function buildWorkshopVisualHandle(entryId, recipeFn, ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const collector = recipeFn(safeCtx);
  const meshData = buildSingleBatchGreedyWorkshopGeometry(collector, {
    voxelSizeMeters: collector.voxelSizeMeters,
    originY: collector.originY,
    prosperityState: safeCtx.prosperityState || 'flourishing',
    variantSeed: safeCtx.variantSeed ?? 0,
  });

  const sharedMats =
    safeCtx.sharedMaterials && typeof safeCtx.sharedMaterials === 'object'
      ? safeCtx.sharedMaterials
      : {};
  const sharedMat = sharedMats[SHARED_WORKSHOP_MATERIAL_KEY] || {
    key: SHARED_WORKSHOP_MATERIAL_KEY,
    vertexColors: true,
    roughness: 0.56,
    metalness: 0.22,
  };

  const batchedMesh = {
    isObject3D: true,
    isMesh: true,
    type: 'GreedyMicroVoxelMesh',
    name: `${entryId}_mesh_0_${SHARED_WORKSHOP_MATERIAL_KEY}`,
    materialKey: SHARED_WORKSHOP_MATERIAL_KEY,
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

  const rootObject3D = {
    isObject3D: true,
    type: 'GreedyMicroVoxelWorkshopGroup',
    name: entryId,
    assetId: entryId,
    pivotOrigin: 'feet_bottom_center',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: meshData.computedBounds,
    partTags: meshData.partTags,
    buffers,
    stats: Object.freeze({
      primitiveCount: meshData.primitiveCount,
      filledVoxelCount: meshData.filledVoxelCount,
      floatingVoxelsPruned: meshData.floatingVoxelsPruned,
      zeroFloatingVoxelsVerified: meshData.zeroFloatingVoxelsVerified,
      vertexCount: meshData.totalVertices,
      quadCount: meshData.totalQuads,
      triangleCount: meshData.totalTriangles,
      distinctColors: meshData.distinctColors,
      drawCalls: meshData.drawCalls,
      voxelSizeMeters: meshData.voxelSizeMeters,
      originY: meshData.originY,
      usesSmoothPrimitives: false,
    }),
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
    buffers,
    object3D: rootObject3D,
    distinctColors: meshData.distinctColors,
    vertexCount: meshData.totalVertices,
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
