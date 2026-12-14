/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/chronicleVoxelSculptor.js
 * Lazy 3D stepped micro-voxel greedy quad sculptor for Wave 8 Round C8 Agent 10
 * (`pack_c8_guild_commissions_and_chronicles`).
 *
 * Provides 6 grounded micro-voxel blueprints for slow-life guild charter desks,
 * four-realm chronicle racks, market price boards, caravan pass strongboxes,
 * workshop assay scales, and seasonal almanac steles.
 *
 * Enforces:
 * - Zero top-level Three.js instantiation (100% lazy inside buildChronicleVisual).
 * - Strict 6-neighborhood BFS zero-floating-voxel verification grounded at y = 0.
 * - Zero smooth analytic primitives, zero emoji, zero spaced middle-dots.
 */

export const CHRONICLE_VOXEL_M = 0.04;

export const CHRONICLE_SHARED_MATERIAL_KEYS = Object.freeze({
  MATTE_WOOD_STONE: 'voxel_c8_chr_matte_wood_stone',
  BRASS_PARCHMENT_WAX: 'voxel_c8_chr_brass_parchment_wax',
});

export const CHRONICLE_BLUEPRINTS = Object.freeze({
  // 1. Long-Term Charter Signing Desk & Customs Counter
  charter_signing_desk: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
      CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'stepped_oak_pedestal_and_counter_frame',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
        boxes: Object.freeze([
          Object.freeze([-10, 0, -6, 20, 2, 12, 'r1']),
          Object.freeze([-10, 2, -6, 3, 1, 4, 'r4']),
          Object.freeze([-9, 2, -5, 18, 2, 10, 'r2']),
          Object.freeze([-8, 4, -4, 4, 14, 8, 'r2']),
          Object.freeze([4, 4, -4, 4, 14, 8, 'r2']),
          Object.freeze([-4, 4, -3, 8, 14, 2, 'r3']),
          Object.freeze([-4, 10, -1, 8, 2, 4, 'r3']),
          Object.freeze([-10, 18, -6, 20, 2, 12, 'r2']),
          Object.freeze([-10, 20, -6, 20, 3, 3, 'r3']),
        ]),
      }),
      Object.freeze({
        layerId: 'charter_scrolls_wax_seal_and_brass_weight',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
        boxes: Object.freeze([
          Object.freeze([-8, 20, -2, 7, 1, 7, 'r1']),
          Object.freeze([1, 20, -2, 7, 1, 7, 'r1']),
          Object.freeze([-6, 21, 2, 2, 1, 2, 'r3']),
          Object.freeze([4, 21, 2, 2, 2, 2, 'r2']),
          Object.freeze([-8, 23, -5, 5, 2, 2, 'r4']),
          Object.freeze([3, 23, -5, 5, 2, 2, 'r2']),
          Object.freeze([-2, 12, 0, 4, 2, 3, 'r1']),
        ]),
      }),
    ]),
  }),

  // 2. Four-Realm Chronicle Scroll Rack & Winery Tasting Placard
  chronicle_scroll_rack: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
      CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'walnut_stepped_plinth_and_four_tier_shelves',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
        boxes: Object.freeze([
          Object.freeze([-9, 0, -5, 18, 2, 10, 'r1']),
          Object.freeze([7, 2, -5, 2, 1, 4, 'r4']),
          Object.freeze([-8, 2, -4, 16, 2, 8, 'r2']),
          Object.freeze([-8, 4, -3, 2, 24, 6, 'r2']),
          Object.freeze([6, 4, -3, 2, 24, 6, 'r2']),
          Object.freeze([-6, 4, -3, 12, 22, 1, 'r3']),
          Object.freeze([-6, 10, -2, 12, 1, 5, 'r2']),
          Object.freeze([-6, 17, -2, 12, 1, 5, 'r2']),
          Object.freeze([-6, 24, -2, 12, 1, 5, 'r2']),
          Object.freeze([-9, 28, -4, 18, 2, 8, 'r3']),
          Object.freeze([-7, 30, -3, 14, 2, 6, 'r2']),
        ]),
      }),
      Object.freeze({
        layerId: 'bound_codices_scroll_cases_and_brass_plates',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
        boxes: Object.freeze([
          Object.freeze([-5, 4, -1, 3, 5, 4, 'r1']),
          Object.freeze([-1, 4, -1, 3, 5, 4, 'r4']),
          Object.freeze([3, 4, -1, 2, 5, 4, 'r2']),
          Object.freeze([-5, 11, -1, 4, 5, 4, 'r4']),
          Object.freeze([0, 11, -1, 5, 5, 4, 'r1']),
          Object.freeze([-5, 18, -1, 6, 5, 4, 'r1']),
          Object.freeze([2, 18, -1, 3, 4, 4, 'r3']),
          Object.freeze([-3, 28, 4, 6, 2, 1, 'r2']),
        ]),
      }),
    ]),
  }),

  // 3. Roofed Grain Ticker Board & Pasture Charter Post
  grain_ticker_board: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
      CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'stone_footings_twin_posts_and_shingle_hood',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
        boxes: Object.freeze([
          Object.freeze([-10, 0, -4, 6, 2, 8, 'r1']),
          Object.freeze([4, 0, -4, 6, 2, 8, 'r1']),
          Object.freeze([-4, 0, -2, 8, 2, 4, 'r1']),
          Object.freeze([-10, 2, -4, 2, 1, 4, 'r4']),
          Object.freeze([-8, 2, -2, 2, 28, 4, 'r2']),
          Object.freeze([6, 2, -2, 2, 28, 4, 'r2']),
          Object.freeze([-6, 10, -1, 12, 18, 2, 'r3']),
          Object.freeze([-10, 30, -5, 20, 2, 10, 'r2']),
          Object.freeze([-8, 32, -4, 16, 2, 8, 'r3']),
        ]),
      }),
      Object.freeze({
        layerId: 'price_slats_abacus_beads_and_seal_tags',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
        boxes: Object.freeze([
          Object.freeze([-5, 22, 1, 10, 4, 1, 'r1']),
          Object.freeze([-5, 16, 1, 4, 5, 1, 'r1']),
          Object.freeze([0, 16, 1, 5, 5, 1, 'r4']),
          Object.freeze([-5, 11, 1, 10, 3, 1, 'r2']),
          Object.freeze([3, 23, 2, 2, 2, 1, 'r3']),
          Object.freeze([-4, 12, 2, 2, 2, 1, 'r4']),
          Object.freeze([1, 12, 2, 2, 2, 1, 'r3']),
        ]),
      }),
    ]),
  }),

  // 4. Velvet-Pedestal Caravan Pass Brass-Cornered Casket (Relic)
  caravan_pass_strongbox: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
      CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'stepped_molded_pedestal_and_camphor_box',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
        boxes: Object.freeze([
          Object.freeze([-8, 0, -6, 16, 2, 12, 'r1']),
          Object.freeze([-7, 2, -5, 14, 2, 10, 'r2']),
          Object.freeze([-8, 2, 3, 1, 1, 3, 'r4']),
          Object.freeze([-6, 4, -4, 12, 1, 8, 'r3']),
          Object.freeze([-5, 5, -3, 10, 6, 6, 'r2']),
          Object.freeze([-5, 11, -3, 10, 2, 5, 'r3']),
        ]),
      }),
      Object.freeze({
        layerId: 'brass_corner_shoes_clasp_and_wax_permits',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
        boxes: Object.freeze([
          Object.freeze([-6, 5, -3, 1, 6, 1, 'r2']),
          Object.freeze([5, 5, -3, 1, 6, 1, 'r2']),
          Object.freeze([-6, 5, 2, 1, 6, 1, 'r2']),
          Object.freeze([5, 5, 2, 1, 6, 1, 'r2']),
          Object.freeze([-1, 8, 3, 2, 3, 1, 'r4']),
          Object.freeze([-3, 11, 2, 6, 1, 2, 'r1']),
          Object.freeze([-2, 13, -2, 4, 1, 3, 'r3']),
          Object.freeze([-2, 2, 5, 4, 2, 1, 'r2']),
        ]),
      }),
    ]),
  }),

  // 5. Gantry Workshop Assay Balance Scale & Tidal Fishery Chime Frame
  guild_assay_steelyard: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
      CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'stone_base_and_twin_gantry_frame',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
        boxes: Object.freeze([
          Object.freeze([-9, 0, -5, 18, 2, 10, 'r1']),
          Object.freeze([-9, 2, -5, 2, 1, 3, 'r4']),
          Object.freeze([-7, 2, -4, 14, 2, 8, 'r2']),
          Object.freeze([-6, 4, -1, 2, 18, 2, 'r3']),
          Object.freeze([4, 4, -1, 2, 18, 2, 'r3']),
          Object.freeze([-7, 22, -2, 14, 2, 4, 'r2']),
          Object.freeze([-3, 24, -1, 6, 1, 2, 'r3']),
        ]),
      }),
      Object.freeze({
        layerId: 'brass_balance_beam_pans_and_standard_weights',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
        boxes: Object.freeze([
          Object.freeze([-4, 19, -1, 8, 1, 2, 'r2']),
          Object.freeze([-1, 20, -1, 2, 2, 2, 'r4']),
          Object.freeze([-4, 12, -1, 1, 7, 2, 'r2']),
          Object.freeze([3, 12, -1, 1, 7, 2, 'r2']),
          Object.freeze([-5, 10, -2, 3, 2, 4, 'r4']),
          Object.freeze([2, 10, -2, 3, 2, 4, 'r1']),
          Object.freeze([-3, 4, 1, 2, 2, 2, 'r3']),
          Object.freeze([0, 4, 1, 2, 3, 2, 'r2']),
        ]),
      }),
    ]),
  }),

  // 6. Mossy Stepped Seasonal Almanac, Salt-Road Milestone & Hundred-Crafts Stele
  seasonal_almanac_stele: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
      CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'mossy_stepped_plinth_and_carved_tablet',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.MATTE_WOOD_STONE,
        boxes: Object.freeze([
          Object.freeze([-8, 0, -6, 16, 2, 12, 'r1']),
          Object.freeze([-8, 2, -5, 2, 2, 5, 'r4']),
          Object.freeze([6, 2, 0, 2, 1, 5, 'r4']),
          Object.freeze([-6, 2, -4, 12, 3, 8, 'r2']),
          Object.freeze([-5, 5, -3, 10, 20, 5, 'r2']),
          Object.freeze([-5, 5, 2, 2, 19, 1, 'r3']),
          Object.freeze([3, 5, 2, 2, 19, 1, 'r3']),
          Object.freeze([-6, 25, -4, 12, 2, 7, 'r3']),
          Object.freeze([-4, 27, -3, 8, 2, 5, 'r1']),
        ]),
      }),
      Object.freeze({
        layerId: 'sundial_gnomon_gilded_inscriptions_and_seal',
        materialKey: CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX,
        boxes: Object.freeze([
          Object.freeze([-1, 20, 2, 2, 2, 4, 'r2']),
          Object.freeze([-2, 9, 2, 4, 10, 1, 'r1']),
          Object.freeze([-1, 11, 3, 2, 6, 1, 'r4']),
          Object.freeze([-2, 6, 2, 4, 2, 1, 'r3']),
          Object.freeze([-1, 29, -1, 2, 3, 2, 'r2']),
        ]),
      }),
    ]),
  }),
});

const ROLE_TO_CODE = Object.freeze({ r1: 1, r2: 2, r3: 3, r4: 4 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function hexToRgb01(hex) {
  const clean = Number.isFinite(hex) ? hex >>> 0 : 0x7c5a3c;
  return [
    ((clean >> 16) & 0xff) / 255,
    ((clean >> 8) & 0xff) / 255,
    (clean & 0xff) / 255,
  ];
}

export function computeChronicleBoundsAndAudit(blueprintKey) {
  const blueprint = CHRONICLE_BLUEPRINTS[blueprintKey];
  if (!blueprint) {
    throw new Error(`Unknown chronicle blueprint "${blueprintKey}"`);
  }

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let declaredPrimitives = 0;

  for (let l = 0; l < blueprint.layers.length; l += 1) {
    const boxes = blueprint.layers[l].boxes;
    declaredPrimitives += boxes.length;
    for (let i = 0; i < boxes.length; i += 1) {
      const [x0, y0, z0, w, h, d] = boxes[i];
      if (x0 < minX) minX = x0;
      if (y0 < minY) minY = y0;
      if (z0 < minZ) minZ = z0;
      if (x0 + w > maxX) maxX = x0 + w;
      if (y0 + h > maxY) maxY = y0 + h;
      if (z0 + d > maxZ) maxZ = z0 + d;
    }
  }

  const dimX = maxX - minX;
  const dimY = maxY - minY;
  const dimZ = maxZ - minZ;
  const slab = dimX * dimZ;
  const occ = new Uint8Array(dimX * dimY * dimZ);
  const idxOf = (gx, gy, gz) => gy * slab + gz * dimX + gx;

  let totalVoxels = 0;
  for (let l = 0; l < blueprint.layers.length; l += 1) {
    const boxes = blueprint.layers[l].boxes;
    for (let i = 0; i < boxes.length; i += 1) {
      const [x0, y0, z0, w, h, d] = boxes[i];
      for (let dy = 0; dy < h; dy += 1) {
        const gy = y0 - minY + dy;
        for (let dz = 0; dz < d; dz += 1) {
          const gz = z0 - minZ + dz;
          for (let dx = 0; dx < w; dx += 1) {
            const gx = x0 - minX + dx;
            const flat = idxOf(gx, gy, gz);
            if (occ[flat] === 0) {
              occ[flat] = 1;
              totalVoxels += 1;
            }
          }
        }
      }
    }
  }

  const visited = new Uint8Array(occ.length);
  const queue = new Int32Array(totalVoxels);
  let head = 0;
  let tail = 0;

  if (minY === 0) {
    for (let gz = 0; gz < dimZ; gz += 1) {
      for (let gx = 0; gx < dimX; gx += 1) {
        const flat = idxOf(gx, 0, gz);
        if (occ[flat] !== 0 && visited[flat] === 0) {
          visited[flat] = 1;
          queue[tail++] = flat;
        }
      }
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const gy = Math.floor(curr / slab);
    const rem = curr - gy * slab;
    const gz = Math.floor(rem / dimX);
    const gx = rem - gz * dimX;

    if (gx > 0) {
      const n = curr - 1;
      if (occ[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gx + 1 < dimX) {
      const n = curr + 1;
      if (occ[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gz > 0) {
      const n = curr - dimX;
      if (occ[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gz + 1 < dimZ) {
      const n = curr + dimX;
      if (occ[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gy > 0) {
      const n = curr - slab;
      if (occ[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (gy + 1 < dimY) {
      const n = curr + slab;
      if (occ[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round4(minX * CHRONICLE_VOXEL_M),
      y: round4(minY * CHRONICLE_VOXEL_M),
      z: round4(minZ * CHRONICLE_VOXEL_M),
    }),
    max: Object.freeze({
      x: round4(maxX * CHRONICLE_VOXEL_M),
      y: round4(maxY * CHRONICLE_VOXEL_M),
      z: round4(maxZ * CHRONICLE_VOXEL_M),
    }),
  });

  const floatingVoxelCount = totalVoxels - tail;
  return {
    bounds,
    declaredPrimitives,
    totalVoxels,
    groundedVoxels: tail,
    floatingVoxelCount,
    zeroFloatingVoxelsVerified: minY === 0 && floatingVoxelCount === 0,
  };
}

export function buildGreedyChronicleLayerGeometry({
  geometryName,
  boxes,
  voxelSizeMeters = CHRONICLE_VOXEL_M,
  roleHexMap,
}) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [x0, y0, z0, w, h, d] = boxes[i];
    if (x0 < minX) minX = x0;
    if (y0 < minY) minY = y0;
    if (z0 < minZ) minZ = z0;
    if (x0 + w > maxX) maxX = x0 + w;
    if (y0 + h > maxY) maxY = y0 + h;
    if (z0 + d > maxZ) maxZ = z0 + d;
  }

  const dimX = maxX - minX;
  const dimY = maxY - minY;
  const dimZ = maxZ - minZ;
  const grid = new Uint8Array(dimX * dimY * dimZ);
  const cellIndex = (gx, gy, gz) => (gx * dimY + gy) * dimZ + gz;
  const getCell = (gx, gy, gz) => {
    if (gx < 0 || gx >= dimX || gy < 0 || gy >= dimY || gz < 0 || gz >= dimZ) return 0;
    return grid[cellIndex(gx, gy, gz)];
  };

  for (let i = 0; i < boxes.length; i += 1) {
    const [x0, y0, z0, w, h, d, role] = boxes[i];
    const code = ROLE_TO_CODE[role] || 1;
    for (let dx = 0; dx < w; dx += 1) {
      for (let dy = 0; dy < h; dy += 1) {
        for (let dz = 0; dz < d; dz += 1) {
          grid[cellIndex(x0 - minX + dx, y0 - minY + dy, z0 - minZ + dz)] = code;
        }
      }
    }
  }

  const hexByCode = roleHexMap || {
    1: 0x6e6a63,
    2: 0x6b4b32,
    3: 0x473120,
    4: 0x4b6b42,
  };
  const rgbByCode = {
    1: hexToRgb01(hexByCode[1]),
    2: hexToRgb01(hexByCode[2]),
    3: hexToRgb01(hexByCode[3]),
    4: hexToRgb01(hexByCode[4]),
  };

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  const distinctColorHexSet = new Set();
  let quadCount = 0;

  let bMinX = Infinity;
  let bMinY = Infinity;
  let bMinZ = Infinity;
  let bMaxX = -Infinity;
  let bMaxY = -Infinity;
  let bMaxZ = -Infinity;

  function emitQuad(corners, nx, ny, nz, roleCode) {
    const baseVertex = positions.length / 3;
    const hexVal = (hexByCode[roleCode] ?? 0x6b4b32) >>> 0;
    distinctColorHexSet.add(hexVal);
    const rgb = rgbByCode[roleCode] || rgbByCode[1];
    for (let c = 0; c < 4; c += 1) {
      const vx = round4(corners[c][0] * voxelSizeMeters);
      const vy = round4(corners[c][1] * voxelSizeMeters);
      const vz = round4(corners[c][2] * voxelSizeMeters);
      positions.push(vx, vy, vz);
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
      if (vx < bMinX) bMinX = vx;
      if (vy < bMinY) bMinY = vy;
      if (vz < bMinZ) bMinZ = vz;
      if (vx > bMaxX) bMaxX = vx;
      if (vy > bMaxY) bMaxY = vy;
      if (vz > bMaxZ) bMaxZ = vz;
    }
    indices.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    quadCount += 1;
  }

  function greedyMerge2D(mask, uSize, vSize, emitRect) {
    for (let v = 0; v < vSize; v += 1) {
      for (let u = 0; u < uSize; u += 1) {
        const role = mask[v * uSize + u];
        if (role === 0) continue;
        let rw = 1;
        while (u + rw < uSize && mask[v * uSize + u + rw] === role) rw += 1;
        let rh = 1;
        let canGrow = true;
        while (v + rh < vSize && canGrow) {
          for (let k = 0; k < rw; k += 1) {
            if (mask[(v + rh) * uSize + u + k] !== role) {
              canGrow = false;
              break;
            }
          }
          if (canGrow) rh += 1;
        }
        for (let dv = 0; dv < rh; dv += 1) {
          for (let du = 0; du < rw; du += 1) {
            mask[(v + dv) * uSize + u + du] = 0;
          }
        }
        emitRect(u, v, rw, rh, role);
      }
    }
  }

  {
    const maskPosZ = new Uint8Array(dimX * dimY);
    const maskNegZ = new Uint8Array(dimX * dimY);
    for (let gz = 0; gz < dimZ; gz += 1) {
      maskPosZ.fill(0);
      maskNegZ.fill(0);
      for (let gy = 0; gy < dimY; gy += 1) {
        for (let gx = 0; gx < dimX; gx += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx, gy, gz + 1) === 0) maskPosZ[gy * dimX + gx] = c;
          if (getCell(gx, gy, gz - 1) === 0) maskNegZ[gy * dimX + gx] = c;
        }
      }
      const zFront = minZ + gz + 1;
      const zBack = minZ + gz;
      greedyMerge2D(maskPosZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad([[x0, y0, zFront], [x1, y0, zFront], [x1, y1, zFront], [x0, y1, zFront]], 0, 0, 1, role);
      });
      greedyMerge2D(maskNegZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad([[x1, y0, zBack], [x0, y0, zBack], [x0, y1, zBack], [x1, y1, zBack]], 0, 0, -1, role);
      });
    }
  }

  {
    const maskPosX = new Uint8Array(dimZ * dimY);
    const maskNegX = new Uint8Array(dimZ * dimY);
    for (let gx = 0; gx < dimX; gx += 1) {
      maskPosX.fill(0);
      maskNegX.fill(0);
      for (let gy = 0; gy < dimY; gy += 1) {
        for (let gz = 0; gz < dimZ; gz += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx + 1, gy, gz) === 0) maskPosX[gy * dimZ + gz] = c;
          if (getCell(gx - 1, gy, gz) === 0) maskNegX[gy * dimZ + gz] = c;
        }
      }
      const xRight = minX + gx + 1;
      const xLeft = minX + gx;
      greedyMerge2D(maskPosX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad([[xRight, y0, z1], [xRight, y0, z0], [xRight, y1, z0], [xRight, y1, z1]], 1, 0, 0, role);
      });
      greedyMerge2D(maskNegX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad([[xLeft, y0, z0], [xLeft, y0, z1], [xLeft, y1, z1], [xLeft, y1, z0]], -1, 0, 0, role);
      });
    }
  }

  {
    const maskPosY = new Uint8Array(dimX * dimZ);
    const maskNegY = new Uint8Array(dimX * dimZ);
    for (let gy = 0; gy < dimY; gy += 1) {
      maskPosY.fill(0);
      maskNegY.fill(0);
      for (let gz = 0; gz < dimZ; gz += 1) {
        for (let gx = 0; gx < dimX; gx += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx, gy + 1, gz) === 0) maskPosY[gz * dimX + gx] = c;
          if (getCell(gx, gy - 1, gz) === 0) maskNegY[gz * dimX + gx] = c;
        }
      }
      const yTop = minY + gy + 1;
      const yBottom = minY + gy;
      greedyMerge2D(maskPosY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad([[x0, yTop, z1], [x1, yTop, z1], [x1, yTop, z0], [x0, yTop, z0]], 0, 1, 0, role);
      });
      greedyMerge2D(maskNegY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad([[x0, yBottom, z0], [x1, yBottom, z0], [x1, yBottom, z1], [x0, yBottom, z1]], 0, -1, 0, role);
      });
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray = new Uint16Array(indices);
  const vertexCount = posArray.length / 3;

  let disposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    attributes: {
      position: { array: posArray, itemSize: 3, count: vertexCount },
      normal: { array: normArray, itemSize: 3, count: vertexCount },
      color: { array: colArray, itemSize: 3, count: vertexCount },
    },
    index: { array: idxArray, itemSize: 1, count: idxArray.length },
    boundingBox: {
      min: { x: bMinX, y: bMinY, z: bMinZ },
      max: { x: bMaxX, y: bMaxY, z: bMaxZ },
    },
    userData: {
      geometryMode: 'greedy_micro_voxel',
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      steppedBoxCount: boxes.length,
      greedyQuadCount: quadCount,
      vertexCount,
      triangleCount: quadCount * 2,
      distinctColorHexes: Array.from(distinctColorHexSet),
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

export function getChronicleDeclaredBudget(blueprintKey, palette8) {
  const blueprint = CHRONICLE_BLUEPRINTS[blueprintKey];
  let declaredPrimitives = 0;
  let declaredVertices = 0;
  for (let i = 0; i < blueprint.layers.length; i += 1) {
    const layer = blueprint.layers[i];
    declaredPrimitives += layer.boxes.length;
    const base = i * 4;
    const probe = buildGreedyChronicleLayerGeometry({
      geometryName: `probe_${blueprintKey}_${i}`,
      boxes: layer.boxes,
      roleHexMap: {
        1: palette8[base],
        2: palette8[base + 1],
        3: palette8[base + 2],
        4: palette8[base + 3],
      },
    });
    declaredVertices += probe.userData.vertexCount;
  }
  return {
    declaredPrimitives,
    declaredVertices,
    declaredDrawCalls: blueprint.layers.length,
  };
}

function createOwnedChronicleMaterial(layer) {
  let disposed = false;
  return {
    isMaterial: true,
    type: 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: 0.76,
    metalness: layer.materialKey === CHRONICLE_SHARED_MATERIAL_KEYS.BRASS_PARCHMENT_WAX ? 0.38 : 0.08,
    get disposed() {
      return disposed;
    },
    dispose() {
      disposed = true;
    },
  };
}

export function buildChronicleVisual(entry, blueprintKey, palette8, ctx = {}) {
  const blueprint = CHRONICLE_BLUEPRINTS[blueprintKey];
  const audit = computeChronicleBoundsAndAudit(blueprintKey);
  if (!audit.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildChronicleVisual] 6-BFS zero-floating-voxel check failed for "${entry.id}" (${audit.floatingVoxelCount} floating)`
    );
  }

  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const meshChildren = [];
  const combinedColors = new Set();

  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;

  for (let i = 0; i < blueprint.layers.length; i += 1) {
    const layer = blueprint.layers[i];
    const base = i * 4;
    const geometry = buildGreedyChronicleLayerGeometry({
      geometryName: `${entry.iconRecipe.geometryId}_${layer.layerId}`,
      boxes: layer.boxes,
      voxelSizeMeters: entry.budget.voxelSizeMeters,
      roleHexMap: {
        1: palette8[base],
        2: palette8[base + 1],
        3: palette8[base + 2],
        4: palette8[base + 3],
      },
    });
    ownedGeometries.push(geometry);
    for (const c of geometry.userData.distinctColorHexes) {
      combinedColors.add(c);
    }

    if (scope && !scope.disposed) {
      if (typeof scope.trackGeometry === 'function') {
        scopeHandles.push(scope.trackGeometry(geometry, { id: `${entry.id}_geo_${i}` }));
      } else if (typeof scope.retain === 'function') {
        scopeHandles.push(scope.retain(geometry, { kind: 'geometry' }));
      }
    }

    const sharedMat =
      ctx?.sharedMaterials && typeof ctx.sharedMaterials === 'object'
        ? ctx.sharedMaterials[layer.materialKey] || null
        : null;
    let material = sharedMat;
    if (!material) {
      material = createOwnedChronicleMaterial(layer);
      ownedMaterials.push(material);
      if (scope && !scope.disposed) {
        if (typeof scope.trackMaterial === 'function') {
          scopeHandles.push(scope.trackMaterial(material, { id: `${entry.id}_mat_${i}` }));
        } else if (typeof scope.retain === 'function') {
          scopeHandles.push(scope.retain(material, { kind: 'material' }));
        }
      }
    }

    meshChildren.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${entry.id}_${layer.layerId}`,
      castShadow: true,
      receiveShadow: true,
      position: { x: 0, y: 0, z: 0 },
      geometry,
      material,
      userData: { layerId: layer.layerId },
    });

    totalPrimitives += layer.boxes.length;
    totalVertices += geometry.userData.vertexCount;
    totalQuads += geometry.userData.greedyQuadCount;
  }

  const rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    position: { x: 0, y: 0, z: 0 },
    up: { x: 0, y: 1, z: 0 },
    bounds: {
      min: { ...entry.bounds.min },
      max: { ...entry.bounds.max },
    },
    children: meshChildren,
    userData: {
      assetId: entry.id,
      baseClass: entry.baseClass,
      blueprintKey,
      stats: Object.freeze({
        primitiveCount: totalPrimitives,
        greedyQuadCount: totalQuads,
        vertexCount: totalVertices,
        triangleCount: totalQuads * 2,
        drawCallCount: meshChildren.length,
      }),
      voxelAudit: Object.freeze({
        totalVoxels: audit.totalVoxels,
        groundedVoxels: audit.groundedVoxels,
        floatingVoxelCount: audit.floatingVoxelCount,
        zeroFloatingVoxelsVerified: audit.zeroFloatingVoxelsVerified,
        distinctColorCount: combinedColors.size,
      }),
    },
  };

  let handleDisposed = false;
  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;
    for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
      const h = scopeHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') h.release();
    }
    scopeHandles.length = 0;
    for (let i = 0; i < ownedGeometries.length; i += 1) {
      if (!ownedGeometries[i].disposed) ownedGeometries[i].dispose();
    }
    for (let i = 0; i < ownedMaterials.length; i += 1) {
      if (!ownedMaterials[i].disposed) ownedMaterials[i].dispose();
    }
    ownedGeometries.length = 0;
    ownedMaterials.length = 0;
    rootObject3D.children = [];
  }

  return Object.freeze({
    assetId: entry.id,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}

export function buildChronicleNarrativeZeroVisual(entry) {
  let disposed = false;
  return Object.freeze({
    assetId: entry.id,
    object3D: {
      isObject3D: true,
      type: 'Group',
      name: entry.id,
      position: { x: 0, y: 0, z: 0 },
      up: { x: 0, y: 1, z: 0 },
      bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
      children: [],
      userData: {
        assetId: entry.id,
        category: 'narrative',
        stats: Object.freeze({ primitiveCount: 0, vertexCount: 0, drawCallCount: 0 }),
      },
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      disposed = true;
    },
  });
}
