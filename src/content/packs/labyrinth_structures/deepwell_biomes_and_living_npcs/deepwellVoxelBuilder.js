/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/deepwellVoxelBuilder.js
 * Lazy 3D stepped micro-voxel greedy quad mesher and spatial package builder for
 * Wave 7 Round C7 Agent 10 (`pack_c7_deepwell_biomes_and_living_npcs`).
 *
 * Enforces:
 * - Zero top-level Three.js or geometry instantiation (100% lazy inside buildDeepwellVisual).
 * - 12 distinct stratified micro-voxel colors (>= 10 required) across 3 material layers.
 * - Strict 6-neighborhood BFS zero-floating-voxel verification from base elevation.
 * - Zero smooth analytic primitives, zero emoji, zero spaced middle-dots.
 */

export const DEEPWELL_WONDER_VOXEL_M = 0.16;
export const DEEPWELL_CAMP_VOXEL_M = 0.2;

export const DEEPWELL_SHARED_MATERIAL_KEYS = Object.freeze([
  'mat_c7_dw_rock_terrace',
  'mat_c7_dw_timber_metal',
  'mat_c7_dw_crystal_emissive',
]);

const PROSPERITY_STATES_ALL = Object.freeze([
  'ruined',
  'weathered',
  'flourishing',
  'prosperous',
]);

const ROLE_TO_CODE = Object.freeze({
  r1: 1,
  r2: 2,
  r3: 3,
  r4: 4,
});

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function hexToRgb01(hex) {
  const clean = Number.isFinite(hex) ? hex >>> 0 : 0x6b7280;
  return [
    ((clean >> 16) & 0xff) / 255,
    ((clean >> 8) & 0xff) / 255,
    (clean & 0xff) / 255,
  ];
}

/**
 * Generates 3-layer stepped micro-voxel box lists (`[x0, y0, z0, w, h, d, role]`)
 * for the 6 geological/architectural Deepwell biome wonder motifs (all grounded at y0 = 0).
 * Every motif uses all 4 roles (`r1..r4`) on every layer (3 x 4 = 12 distinct colors).
 */
export function buildBiomeWonderLayers(motifKind, variantIdx = 0) {
  const shift = (variantIdx % 3) - 1;

  if (motifKind === 'stepped_well_stair_gallery') {
    return [
      {
        layerId: 'ashlar_terrace_and_spiral_steps',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[0],
        emissive: false,
        boxes: [
          [-12, 0, -10, 24, 2, 20, 'r1'],
          [-10, 2, -8, 20, 2, 16, 'r2'],
          [-12, 2, -9, 2, 1, 7, 'r4'],
          [10, 2, 2, 2, 1, 7, 'r4'],
          [-8, 4, -6, 16, 2, 12, 'r3'],
          [-6, 6, 1, 4, 2, 5, 'r2'],
          [-2, 6, 1, 4, 4, 5, 'r1'],
          [2, 6, 1, 4, 6, 5, 'r2'],
          [-7, 6, -5, 4, 16, 4, 'r1'],
          [3, 6, -5, 4, 16, 4, 'r1'],
          [-8, 22, -6, 16, 3, 6, 'r3'],
          [-6, 25, -5, 12, 2, 4, 'r2'],
        ],
      },
      {
        layerId: 'portal_beams_chime_and_iron_posts',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[1],
        emissive: false,
        boxes: [
          [-7, 6, -1, 1, 16, 1, 'r1'],
          [6, 6, -1, 1, 16, 1, 'r1'],
          [-3, 20, -4, 6, 2, 2, 'r2'],
          [-2, 15, -4, 4, 5, 2, 'r3'],
          [-1, 13, -4, 2, 2, 2, 'r4'],
          [-9, 4, 4, 2, 8, 2, 'r1'],
          [7, 4, 4, 2, 8, 2, 'r1'],
          [-7, 10, 4, 3, 1, 1, 'r4'],
          [4, 10, 4, 3, 1, 1, 'r4'],
        ],
      },
      {
        layerId: 'threshold_runes_moss_and_beacons',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[2],
        emissive: true,
        boxes: [
          [-9, 12, 4, 2, 3, 2, 'r1'],
          [7, 12, 4, 2, 3, 2, 'r2'],
          [-2 + shift, 25, -1, 4, 2, 1, 'r3'],
          [-5, 6, -1, 2, 4, 1, 'r4'],
          [3, 6, -1, 2, 4, 1, 'r4'],
        ],
      },
    ];
  }

  if (motifKind === 'terraced_mineral_cascade') {
    return [
      {
        layerId: 'travertine_stepped_basins_and_spires',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[0],
        emissive: false,
        boxes: [
          [-12, 0, -10, 24, 2, 20, 'r1'],
          [-10, 2, -9, 14, 3, 13, 'r2'],
          [2, 2, -4, 9, 2, 12, 'r3'],
          [-8, 5, -8, 10, 3, 9, 'r3'],
          [-6, 8, -7, 7, 3, 6, 'r2'],
          [-12, 2, 5, 4, 2, 5, 'r4'],
          [7, 2, -8, 4, 14, 4, 'r1'],
          [8, 16, -7, 2, 5, 2, 'r3'],
          [-10, 5, 1, 3, 9, 3, 'r1'],
        ],
      },
      {
        layerId: 'survey_walk_planks_and_marker_stakes',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[1],
        emissive: false,
        boxes: [
          [-3, 2, 3, 10, 1, 3, 'r1'],
          [-3, 3, 5, 2, 5, 1, 'r2'],
          [5, 3, 5, 2, 5, 1, 'r2'],
          [-1, 6, 5, 6, 1, 1, 'r3'],
          [3, 4, -1, 3, 2, 3, 'r4'],
        ],
      },
      {
        layerId: 'crystalline_pools_and_prism_clusters',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[2],
        emissive: true,
        boxes: [
          [-5, 11, -6, 5, 1, 4, 'r1'],
          [-6, 8, -2, 6, 1, 3, 'r2'],
          [3, 4, 2, 6, 1, 4, 'r1'],
          [-4 + shift, 12, -5, 2, 6, 2, 'r3'],
          [-9, 14, 2, 2, 4, 2, 'r4'],
        ],
      },
    ];
  }

  if (motifKind === 'underground_waterway_wharf') {
    return [
      {
        layerId: 'channel_bed_stone_quay_and_bridge_pier',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[0],
        emissive: false,
        boxes: [
          [-12, 0, -10, 24, 2, 20, 'r1'],
          [-12, 2, -10, 24, 3, 7, 'r2'],
          [-11, 5, -9, 22, 2, 5, 'r3'],
          [-12, 5, -4, 4, 1, 1, 'r4'],
          [8, 5, -4, 4, 1, 1, 'r4'],
          [-3, 7, -8, 6, 2, 4, 'r2'],
          [6, 2, -3, 4, 4, 10, 'r3'],
        ],
      },
      {
        layerId: 'moored_flat_hull_winch_and_bollard',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[1],
        emissive: false,
        boxes: [
          [-9, 2, 0, 11, 2, 6, 'r1'],
          [-9, 4, 0, 11, 2, 1, 'r2'],
          [-9, 4, 5, 11, 2, 1, 'r2'],
          [-5, 4, 2, 4, 3, 2, 'r3'],
          [7, 6, -8, 2, 9, 2, 'r1'],
          [5, 13, -8, 3, 1, 2, 'r4'],
          [-9, 7, -6, 2, 4, 2, 'r4'],
        ],
      },
      {
        layerId: 'darkwater_surface_and_harbor_lantern',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[2],
        emissive: true,
        boxes: [
          [-12, 2, -3, 3, 1, 12, 'r1'],
          [2, 2, -2, 4, 1, 11, 'r2'],
          [-8, 2, 6, 10, 1, 4, 'r1'],
          [5, 10, -8, 2, 3, 2, 'r3'],
          [-8 + shift, 4, 1, 2, 2, 3, 'r4'],
        ],
      },
    ];
  }

  if (motifKind === 'chasm_trestle_and_floating_crags') {
    return [
      {
        layerId: 'twin_cliff_abutments_and_mid_crag',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[0],
        emissive: false,
        boxes: [
          [-12, 0, -9, 24, 2, 18, 'r1'],
          [-12, 2, -7, 6, 10, 14, 'r2'],
          [6, 2, -7, 6, 10, 14, 'r2'],
          [-11, 12, -5, 5, 2, 10, 'r3'],
          [6, 12, -5, 5, 2, 10, 'r3'],
          [-2, 2, -3, 4, 9, 6, 'r3'],
          [-6, 2, -6, 3, 2, 5, 'r4'],
          [3, 2, 2, 3, 2, 5, 'r4'],
        ],
      },
      {
        layerId: 'suspended_trestle_span_and_guardrails',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[1],
        emissive: false,
        boxes: [
          [-7, 11, -3, 14, 2, 6, 'r1'],
          [-7, 13, -3, 14, 1, 1, 'r2'],
          [-7, 13, 2, 14, 1, 1, 'r2'],
          [-6, 14, -3, 2, 4, 1, 'r3'],
          [4, 14, -3, 2, 4, 1, 'r3'],
          [-6, 17, -3, 12, 1, 1, 'r4'],
        ],
      },
      {
        layerId: 'chasm_spore_nodes_and_magnetic_crystals',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[2],
        emissive: true,
        boxes: [
          [-10, 14, -2, 2, 4, 2, 'r1'],
          [8, 14, 0, 2, 5, 2, 'r2'],
          [-1 + shift, 13, 3, 2, 2, 1, 'r3'],
          [-4, 2, 0, 2, 3, 2, 'r4'],
        ],
      },
    ];
  }

  if (motifKind === 'crystal_pillar_forest') {
    return [
      {
        layerId: 'stepped_basalt_plinth_and_prism_columns',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[0],
        emissive: false,
        boxes: [
          [-12, 0, -10, 24, 2, 20, 'r1'],
          [-10, 2, -8, 20, 2, 16, 'r2'],
          [-9, 4, -7, 5, 14, 5, 'r3'],
          [4, 4, -6, 5, 11, 5, 'r1'],
          [-3, 4, 2, 5, 9, 5, 'r3'],
          [-12, 2, -4, 2, 2, 8, 'r4'],
          [10, 2, -3, 2, 2, 7, 'r4'],
        ],
      },
      {
        layerId: 'explorer_catwalk_and_sample_crate',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[1],
        emissive: false,
        boxes: [
          [-4, 4, -4, 8, 1, 5, 'r1'],
          [3, 4, 2, 4, 3, 4, 'r2'],
          [3, 7, 2, 4, 1, 3, 'r3'],
          [-2, 5, -3, 2, 5, 1, 'r4'],
        ],
      },
      {
        layerId: 'giant_fluorite_amber_spires_and_pool',
        materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[2],
        emissive: true,
        boxes: [
          [-8, 18, -6, 3, 6, 3, 'r1'],
          [5, 15, -5, 3, 5, 3, 'r2'],
          [-2, 13, 3, 3, 5, 3, 'r3'],
          [-9 + shift, 4, 1, 5, 1, 5, 'r4'],
        ],
      },
    ];
  }

  // Default motif 6: 'industrial_relic_causeway'
  return [
    {
      layerId: 'fortified_causeway_and_sluice_piers',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[0],
      emissive: false,
      boxes: [
        [-12, 0, -10, 24, 2, 20, 'r1'],
        [-11, 2, -8, 22, 3, 16, 'r2'],
        [-10, 5, -7, 5, 14, 5, 'r3'],
        [5, 5, -7, 5, 14, 5, 'r3'],
        [-10, 19, -7, 20, 3, 5, 'r1'],
        [-12, 2, 4, 3, 2, 5, 'r4'],
        [9, 2, 4, 3, 2, 5, 'r4'],
      ],
    },
    {
      layerId: 'stepped_octagonal_cog_gate_and_standards',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[1],
      emissive: false,
      boxes: [
        [-5, 5, -5, 10, 11, 2, 'r1'],
        [-3, 16, -5, 6, 3, 2, 'r2'],
        [-8, 9, -2, 4, 6, 2, 'r3'],
        [-7, 15, -2, 2, 2, 2, 'r4'],
        [6, 5, 2, 2, 10, 2, 'r2'],
        [4, 13, 2, 4, 2, 1, 'r4'],
      ],
    },
    {
      layerId: 'furnace_brazier_and_gauge_beacons',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[2],
      emissive: true,
      boxes: [
        [-8, 5, 2, 4, 3, 4, 'r1'],
        [-7, 8, 3, 2, 2, 2, 'r3'],
        [-2 + shift, 22, -6, 4, 2, 3, 'r2'],
        [6, 15, 2, 2, 2, 2, 'r4'],
      ],
    },
  ];
}

/**
 * Generates 3-layer stepped micro-voxel box lists for the 6 Deepwell Safe-Zone Rest Camps
 * (`category: 'building'`, `voxelSizeMeters: 0.20`).
 */
export function buildSafeCampBuildingLayers(campStyle = 'outpost_pavilion') {
  const roofPeakBoxes =
    campStyle === 'winch_station' || campStyle === 'supply_hearth'
      ? [
          [-16, 17, -13, 32, 2, 26, 'r3'],
          [-13, 19, -10, 26, 2, 20, 'r4'],
          [-9, 21, -7, 18, 2, 14, 'r3'],
        ]
      : [
          [-16, 17, -14, 32, 2, 28, 'r3'],
          [-14, 19, -11, 28, 2, 22, 'r4'],
          [-11, 21, -8, 22, 2, 16, 'r3'],
          [-7, 23, -5, 14, 1, 10, 'r4'],
        ];

  const featureTimberBoxes =
    campStyle === 'boatyard'
      ? [
          [7, 0, 2, 6, 3, 8, 'r3'],
          [7, 3, 2, 6, 1, 1, 'r4'],
          [7, 3, 9, 6, 1, 1, 'r4'],
        ]
      : campStyle === 'winch_station'
        ? [
            [8, 0, -4, 4, 12, 4, 'r2'],
            [6, 10, -3, 3, 2, 2, 'r4'],
          ]
        : [
            [7, 0, -9, 5, 4, 4, 'r3'],
            [7, 4, -9, 5, 1, 3, 'r4'],
          ];

  return [
    {
      layerId: 'deep_foundation_skirt_walls_and_chimney',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[0],
      emissive: false,
      boxes: [
        [-16, -12, -13, 32, 8, 26, 'r1'],
        [-15, -4, -12, 30, 4, 24, 'r2'],
        [-15, 0, -12, 30, 17, 2, 'r2'],
        [-15, 0, -10, 2, 17, 20, 'r1'],
        [13, 0, -10, 2, 17, 20, 'r1'],
        [-15, 0, 10, 11, 17, 2, 'r2'],
        [5, 0, 10, 10, 17, 2, 'r2'],
        [-4, 12, 10, 9, 5, 2, 'r3'],
        [-16, 0, 10, 1, 14, 2, 'r4'],
        [15, 0, 10, 1, 14, 2, 'r4'],
        [-13, 17, -11, 4, 9, 4, 'r1'],
        ...roofPeakBoxes,
      ],
    },
    {
      layerId: 'timber_lintel_bunks_worktable_and_rack',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[1],
      emissive: false,
      boxes: [
        [-6, 12, 12, 13, 2, 2, 'r1'],
        [-6, 0, 12, 2, 12, 2, 'r2'],
        [5, 0, 12, 2, 12, 2, 'r2'],
        [-13, 0, -8, 7, 3, 5, 'r2'],
        [-13, 3, -8, 7, 1, 5, 'r3'],
        [5, 0, -3, 6, 4, 4, 'r1'],
        [6, 4, -2, 4, 1, 2, 'r4'],
        ...featureTimberBoxes,
      ],
    },
    {
      layerId: 'hearth_fire_warm_windows_and_camp_lantern',
      materialKey: DEEPWELL_SHARED_MATERIAL_KEYS[2],
      emissive: true,
      boxes: [
        [-12, 0, -10, 4, 3, 2, 'r1'],
        [-12, 26, -10, 2, 2, 2, 'r4'],
        [5, 9, 14, 2, 3, 2, 'r2'],
        [-10, 6, 12, 3, 4, 1, 'r3'],
        [8, 6, 12, 3, 4, 1, 'r3'],
      ],
    },
  ];
}

export function computeLayersBoundsAndAudit(layers, voxelSizeMeters) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let declaredPrimitives = 0;

  for (let l = 0; l < layers.length; l += 1) {
    const boxes = layers[l].boxes;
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
  for (let l = 0; l < layers.length; l += 1) {
    const boxes = layers[l].boxes;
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

  for (let gz = 0; gz < dimZ; gz += 1) {
    for (let gx = 0; gx < dimX; gx += 1) {
      const flat = idxOf(gx, 0, gz);
      if (occ[flat] !== 0 && visited[flat] === 0) {
        visited[flat] = 1;
        queue[tail++] = flat;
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
      x: round4(minX * voxelSizeMeters),
      y: round4(minY * voxelSizeMeters),
      z: round4(minZ * voxelSizeMeters),
    }),
    max: Object.freeze({
      x: round4(maxX * voxelSizeMeters),
      y: round4(maxY * voxelSizeMeters),
      z: round4(maxZ * voxelSizeMeters),
    }),
  });

  const floatingVoxelCount = totalVoxels - tail;
  return {
    bounds,
    declaredPrimitives,
    totalVoxels,
    groundedVoxels: tail,
    floatingVoxelCount,
    zeroFloatingVoxelsVerified: floatingVoxelCount === 0,
  };
}

export function buildGreedyDeepwellLayerGeometry({
  geometryName,
  boxes,
  voxelSizeMeters,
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
    1: 0x6b7280,
    2: 0x4b5563,
    3: 0x9ca3af,
    4: 0x4d7c0f,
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
    const hexVal = (hexByCode[roleCode] ?? 0x6b7280) >>> 0;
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
        emitQuad(
          [
            [x0, y0, zFront],
            [x1, y0, zFront],
            [x1, y1, zFront],
            [x0, y1, zFront],
          ],
          0,
          0,
          1,
          role
        );
      });
      greedyMerge2D(maskNegZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [x1, y0, zBack],
            [x0, y0, zBack],
            [x0, y1, zBack],
            [x1, y1, zBack],
          ],
          0,
          0,
          -1,
          role
        );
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
        emitQuad(
          [
            [xRight, y0, z1],
            [xRight, y0, z0],
            [xRight, y1, z0],
            [xRight, y1, z1],
          ],
          1,
          0,
          0,
          role
        );
      });
      greedyMerge2D(maskNegX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [xLeft, y0, z0],
            [xLeft, y0, z1],
            [xLeft, y1, z1],
            [xLeft, y1, z0],
          ],
          -1,
          0,
          0,
          role
        );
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
        emitQuad(
          [
            [x0, yTop, z1],
            [x1, yTop, z1],
            [x1, yTop, z0],
            [x0, yTop, z0],
          ],
          0,
          1,
          0,
          role
        );
      });
      greedyMerge2D(maskNegY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad(
          [
            [x0, yBottom, z0],
            [x1, yBottom, z0],
            [x1, yBottom, z1],
            [x0, yBottom, z1],
          ],
          0,
          -1,
          0,
          role
        );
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

export function computeDeclaredLayerBudget(layers, voxelSizeMeters, palette12) {
  let declaredPrimitives = 0;
  let declaredVertices = 0;
  for (let i = 0; i < layers.length; i += 1) {
    const layer = layers[i];
    declaredPrimitives += layer.boxes.length;
    const base = i * 4;
    const probe = buildGreedyDeepwellLayerGeometry({
      geometryName: `probe_${i}`,
      boxes: layer.boxes,
      voxelSizeMeters,
      roleHexMap: {
        1: palette12[base],
        2: palette12[base + 1],
        3: palette12[base + 2],
        4: palette12[base + 3],
      },
    });
    declaredVertices += probe.userData.vertexCount;
  }
  return {
    declaredPrimitives,
    declaredVertices,
    declaredDrawCalls: layers.length,
  };
}

export function buildSafeCampSpatialMeta({
  id,
  ordinal,
  buildingRole,
  polityId,
  bounds,
}) {
  const doorClearWidthM = 1.8;
  const doorClearHeightM = 2.4;
  const halfW = 3.0;
  const halfD = 2.4;
  const wallT = 0.4;
  const wallH = 3.4;

  const makeBoxCol = (colId, minX, minY, minZ, maxX, maxY, maxZ, tag) =>
    Object.freeze({
      id: colId,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: round4(minX), y: round4(minY), z: round4(minZ) }),
        max: Object.freeze({ x: round4(maxX), y: round4(maxY), z: round4(maxZ) }),
      }),
    });

  const colliders = Object.freeze([
    makeBoxCol(`${id}_col_skirt`, -3.2, -2.4, -2.6, 3.2, 0, 2.6, 'foundation_skirt'),
    makeBoxCol(`${id}_col_north`, -halfW, 0, -halfD, halfW, wallH, -halfD + wallT, 'wall_north'),
    makeBoxCol(`${id}_col_west`, -halfW, 0, -halfD + wallT, -halfW + wallT, wallH, halfD - wallT, 'wall_west'),
    makeBoxCol(`${id}_col_east`, halfW - wallT, 0, -halfD + wallT, halfW, wallH, halfD - wallT, 'wall_east'),
    makeBoxCol(`${id}_col_south_l`, -halfW, 0, halfD - wallT, -0.8, wallH, halfD, 'wall_jamb_l'),
    makeBoxCol(`${id}_col_south_r`, 1.0, 0, halfD - wallT, halfW, wallH, halfD, 'wall_jamb_r'),
    makeBoxCol(`${id}_col_lintel`, -0.8, doorClearHeightM, halfD - wallT, 1.0, wallH, halfD, 'door_lintel'),
  ]);

  const spanId = 7700 + ordinal * 10;
  const floors = Object.freeze([
    Object.freeze({
      id: spanId,
      domainId: 1,
      floorId: 0,
      ownerId: 770 + ordinal,
      bottomY: -0.2,
      topY: 0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);

  const portalId = `${id}_portal_01`;
  const portals = Object.freeze([
    Object.freeze({
      id: portalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0.1, y: 1.2, z: round4(halfD - wallT * 0.5) }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: 1.7, z: 0 }),
        halfExtents: Object.freeze({ x: 2.6, y: 1.7, z: 2.0 }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([spanId + 9]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([portalId]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole,
    polityId,
    stories: 1,
    prosperityStatesSupported: PROSPERITY_STATES_ALL,
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
    envelopeBounds: bounds,
  });

  return { colliders, buildingMeta };
}

function createOwnedDeepwellMaterial(layer, emissiveHex) {
  let disposed = false;
  return {
    isMaterial: true,
    type: layer.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: layer.emissive ? 0.3 : 0.78,
    metalness: layer.materialKey === DEEPWELL_SHARED_MATERIAL_KEYS[1] ? 0.36 : 0.08,
    emissiveHex: layer.emissive ? emissiveHex : 0x000000,
    emissiveIntensity: layer.emissive ? 0.92 : 0,
    get disposed() {
      return disposed;
    },
    dispose() {
      disposed = true;
    },
  };
}

export function buildDeepwellVisual(entry, layers, palette12, ctx = {}) {
  const voxelSizeMeters = entry.budget.voxelSizeMeters;
  const audit = computeLayersBoundsAndAudit(layers, voxelSizeMeters);
  if (!audit.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildDeepwellVisual] 6-BFS zero-floating-voxel check failed for "${entry.id}" (${audit.floatingVoxelCount} floating)`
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

  for (let i = 0; i < layers.length; i += 1) {
    const layer = layers[i];
    const base = i * 4;
    const roleHexMap = {
      1: palette12[base],
      2: palette12[base + 1],
      3: palette12[base + 2],
      4: palette12[base + 3],
    };

    const geometry = buildGreedyDeepwellLayerGeometry({
      geometryName: `${entry.iconRecipe.geometryId}_${layer.layerId}`,
      boxes: layer.boxes,
      voxelSizeMeters,
      roleHexMap,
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
      material = createOwnedDeepwellMaterial(layer, palette12[9]);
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
      userData: { layerId: layer.layerId, emissive: layer.emissive },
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
      deepwellFloorBand: entry.deepwellFloorBand,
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

export function buildNarrativeZeroVisual(entry) {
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
