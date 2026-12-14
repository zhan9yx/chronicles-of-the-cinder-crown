/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/encounterPropSculptor.js
 * Lazy 3D stepped micro-voxel greedy quad sculptor for Round C6 Agent 10
 * (`pack_c6_random_encounters_and_copy_audit`).
 *
 * Provides 8 roadside encounter & bounty scene micro-voxel blueprints:
 *   1. broken_axle_wagon       (snapped-axle cargo cart wheel & spilled sacks)
 *   2. arrow_bounty_stake      (arrow-pinned bounty post & claw-scarred plinth)
 *   3. smuggler_marked_crate   (tarpaulin-draped cipher crate & pried silver ingots)
 *   4. campfire_lute_stand     (stone-ring ember campfire & resting wooden lute)
 *   5. portable_anvil_forge    (stump-mounted field anvil & hand-cranked brazier)
 *   6. amethyst_blight_fissure (scorched basalt crack & stepped blight crystal cluster)
 *   7. collapsed_mine_shoring  (cave-in rubble, cracked timber beam & miner lantern)
 *   8. fog_guide_lantern_post  (mossy milestone pillar & cantilevered fog lantern)
 *
 * Enforces:
 * - Zero top-level Three.js instantiation (100% lazy inside buildEncounterVisual).
 * - Strict 6-neighborhood BFS zero-floating-voxel verification grounded at y = 0.
 * - Zero smooth analytic primitives, zero emoji, zero spaced middle-dots.
 */

export const ENCOUNTER_VOXEL_SIZE_METERS = 0.04;

export const ENCOUNTER_SHARED_MATERIAL_KEYS = Object.freeze({
  STRUCTURAL_MATTE: 'voxel_c6_enc_matte_wood_stone',
  ACCENT_METAL_WAX: 'voxel_c6_enc_metal_cloth_wax',
  CRYSTAL_BEACON_EMISSIVE: 'voxel_c6_enc_beacon_emissive',
});

export const ENCOUNTER_PROP_BLUEPRINTS = Object.freeze({
  broken_axle_wagon: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'rutted_base_tilted_cart_and_stepped_wheel',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-10, 0, -7, 20, 2, 14, 'secondary']),
          Object.freeze([-10, 2, -7, 4, 1, 5, 'moss']),
          Object.freeze([7, 2, 3, 3, 1, 4, 'moss']),
          Object.freeze([-6, 2, -3, 4, 3, 6, 'trim']),
          Object.freeze([3, 2, -4, 4, 3, 8, 'primary']),
          Object.freeze([-4, 5, -5, 11, 2, 10, 'primary']),
          Object.freeze([-4, 7, -5, 11, 4, 1, 'trim']),
          Object.freeze([-4, 7, 4, 11, 4, 1, 'trim']),
          Object.freeze([-9, 2, 1, 4, 6, 2, 'primary']),
          Object.freeze([-8, 8, 1, 2, 2, 2, 'trim']),
        ]),
      }),
      Object.freeze({
        layerId: 'snapped_hub_cargo_sacks_and_rope_seal',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-7, 4, 3, 2, 2, 1, 'detail']),
          Object.freeze([-2, 7, -3, 5, 5, 6, 'primary']),
          Object.freeze([3, 7, -2, 3, 4, 5, 'secondary']),
          Object.freeze([-8, 2, -5, 4, 3, 4, 'primary']),
          Object.freeze([0, 12, -1, 2, 1, 2, 'wax']),
          Object.freeze([5, 7, -1, 2, 4, 2, 'detail']),
        ]),
      }),
    ]),
  }),

  arrow_bounty_stake: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'stone_mound_oak_stake_and_rain_cap',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-7, 0, -6, 14, 2, 12, 'secondary']),
          Object.freeze([-5, 2, -4, 10, 2, 8, 'trim']),
          Object.freeze([-7, 2, -5, 2, 1, 4, 'moss']),
          Object.freeze([5, 2, 1, 2, 1, 4, 'moss']),
          Object.freeze([-2, 4, -2, 4, 24, 4, 'primary']),
          Object.freeze([-6, 15, 2, 12, 11, 1, 'trim']),
          Object.freeze([-6, 28, -4, 12, 2, 8, 'trim']),
          Object.freeze([-4, 30, -3, 8, 2, 6, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'pinned_bounty_notice_wax_and_arrow',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-5, 16, 3, 10, 9, 1, 'primary']),
          Object.freeze([2, 17, 4, 2, 2, 1, 'wax']),
          Object.freeze([-2, 21, 4, 1, 1, 4, 'secondary']),
          Object.freeze([-2, 21, 8, 2, 2, 1, 'detail']),
          Object.freeze([-3, 4, 2, 6, 3, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  smuggler_marked_crate: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'pallet_skids_and_banded_cargo_box',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-9, 0, -7, 18, 2, 14, 'secondary']),
          Object.freeze([-8, 2, -6, 3, 2, 12, 'trim']),
          Object.freeze([5, 2, -6, 3, 2, 12, 'trim']),
          Object.freeze([-5, 2, -5, 10, 2, 10, 'secondary']),
          Object.freeze([-9, 2, 3, 1, 1, 4, 'moss']),
          Object.freeze([-7, 4, -5, 14, 10, 10, 'primary']),
          Object.freeze([-8, 4, -5, 1, 10, 2, 'trim']),
          Object.freeze([7, 4, -5, 1, 10, 2, 'trim']),
          Object.freeze([-8, 4, 3, 1, 10, 2, 'trim']),
          Object.freeze([7, 4, 3, 1, 10, 2, 'trim']),
          Object.freeze([-7, 14, -5, 14, 2, 8, 'trim']),
        ]),
      }),
      Object.freeze({
        layerId: 'oilcloth_cipher_wax_ingots_and_crowbar',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([0, 16, -4, 7, 2, 7, 'primary']),
          Object.freeze([5, 10, 5, 2, 4, 1, 'primary']),
          Object.freeze([-4, 8, 5, 3, 3, 1, 'wax']),
          Object.freeze([-5, 14, 3, 4, 1, 2, 'detail']),
          Object.freeze([-6, 16, -2, 6, 1, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  campfire_lute_stand: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.CRYSTAL_BEACON_EMISSIVE,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'stone_fire_ring_logs_and_pack_bench',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-9, 0, -8, 18, 2, 16, 'secondary']),
          Object.freeze([-9, 2, -7, 3, 1, 4, 'moss']),
          Object.freeze([6, 2, 4, 3, 1, 4, 'moss']),
          Object.freeze([-5, 2, -5, 10, 2, 2, 'trim']),
          Object.freeze([-5, 2, 3, 10, 2, 2, 'trim']),
          Object.freeze([-5, 2, -3, 2, 2, 6, 'trim']),
          Object.freeze([3, 2, -3, 2, 2, 6, 'trim']),
          Object.freeze([-3, 2, -3, 6, 2, 6, 'primary']),
          Object.freeze([5, 2, -5, 3, 7, 4, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'glowing_embers_kettle_and_wooden_lute',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.CRYSTAL_BEACON_EMISSIVE,
        emissive: true,
        boxes: Object.freeze([
          Object.freeze([-2, 4, -2, 4, 3, 4, 'wax']),
          Object.freeze([-1, 7, -1, 2, 3, 2, 'detail']),
          Object.freeze([5, 9, -4, 3, 5, 3, 'primary']),
          Object.freeze([6, 14, -3, 1, 6, 2, 'secondary']),
          Object.freeze([-5, 4, -1, 2, 3, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  portable_anvil_forge: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'slate_pad_oak_stump_and_field_brazier',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-10, 0, -7, 20, 2, 14, 'secondary']),
          Object.freeze([-10, 2, 4, 3, 1, 3, 'moss']),
          Object.freeze([-8, 2, -3, 6, 7, 6, 'primary']),
          Object.freeze([-8, 5, -4, 6, 1, 1, 'trim']),
          Object.freeze([-8, 5, 3, 6, 1, 1, 'trim']),
          Object.freeze([1, 2, -5, 8, 7, 9, 'trim']),
          Object.freeze([2, 9, -4, 6, 2, 7, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'stepped_iron_anvil_coals_and_hammer',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-7, 9, -2, 4, 2, 4, 'secondary']),
          Object.freeze([-8, 11, -2, 6, 3, 4, 'detail']),
          Object.freeze([-10, 12, -1, 2, 2, 2, 'detail']),
          Object.freeze([3, 11, -3, 4, 2, 5, 'wax']),
          Object.freeze([-6, 14, -1, 2, 2, 2, 'primary']),
          Object.freeze([7, 7, 4, 2, 2, 2, 'primary']),
        ]),
      }),
    ]),
  }),

  amethyst_blight_fissure: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.CRYSTAL_BEACON_EMISSIVE,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'scorched_basalt_mound_and_fissure_rim',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-9, 0, -8, 18, 2, 16, 'secondary']),
          Object.freeze([-7, 2, -6, 14, 3, 12, 'primary']),
          Object.freeze([-5, 5, -4, 3, 3, 8, 'trim']),
          Object.freeze([2, 5, -4, 3, 3, 8, 'trim']),
          Object.freeze([-9, 2, -6, 2, 1, 5, 'moss']),
          Object.freeze([7, 2, 1, 2, 1, 5, 'moss']),
        ]),
      }),
      Object.freeze({
        layerId: 'stepped_amethyst_spires_and_ember_vein',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.CRYSTAL_BEACON_EMISSIVE,
        emissive: true,
        boxes: Object.freeze([
          Object.freeze([-2, 5, -2, 4, 12, 4, 'primary']),
          Object.freeze([-1, 17, -1, 2, 5, 2, 'detail']),
          Object.freeze([-4, 8, -1, 2, 7, 3, 'secondary']),
          Object.freeze([2, 8, -2, 2, 6, 3, 'secondary']),
          Object.freeze([-2, 5, 2, 4, 2, 2, 'wax']),
        ]),
      }),
    ]),
  }),

  collapsed_mine_shoring: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'cave_in_rubble_and_cracked_timber_frame',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-10, 0, -7, 20, 2, 14, 'secondary']),
          Object.freeze([-10, 2, -6, 3, 1, 4, 'moss']),
          Object.freeze([-7, 2, -6, 14, 7, 8, 'secondary']),
          Object.freeze([-5, 9, -5, 10, 5, 6, 'trim']),
          Object.freeze([-8, 2, 1, 2, 16, 2, 'primary']),
          Object.freeze([6, 2, 1, 2, 14, 2, 'primary']),
          Object.freeze([-8, 16, 1, 9, 2, 2, 'trim']),
          Object.freeze([1, 14, 1, 7, 2, 2, 'trim']),
        ]),
      }),
      Object.freeze({
        layerId: 'miner_lantern_warning_rag_and_pickaxe',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-2, 2, 2, 3, 4, 3, 'detail']),
          Object.freeze([-2, 6, 2, 3, 1, 3, 'secondary']),
          Object.freeze([-9, 11, 1, 1, 4, 2, 'wax']),
          Object.freeze([2, 9, 0, 4, 2, 2, 'primary']),
        ]),
      }),
    ]),
  }),

  fog_guide_lantern_post: Object.freeze({
    sharedMaterialKeys: Object.freeze([
      ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
      ENCOUNTER_SHARED_MATERIAL_KEYS.CRYSTAL_BEACON_EMISSIVE,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'mossy_milestone_post_and_cantilever_arm',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.STRUCTURAL_MATTE,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-7, 0, -7, 14, 2, 14, 'secondary']),
          Object.freeze([-5, 2, -5, 10, 3, 10, 'primary']),
          Object.freeze([-7, 2, -5, 2, 1, 6, 'moss']),
          Object.freeze([5, 2, -2, 2, 1, 6, 'moss']),
          Object.freeze([-2, 5, -2, 4, 24, 4, 'primary']),
          Object.freeze([-3, 5, -1, 1, 10, 2, 'trim']),
          Object.freeze([2, 5, -1, 1, 10, 2, 'trim']),
          Object.freeze([-3, 29, -3, 6, 2, 6, 'trim']),
          Object.freeze([2, 26, -1, 6, 2, 2, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'hanging_fog_lantern_pennant_and_seal',
        materialKey: ENCOUNTER_SHARED_MATERIAL_KEYS.CRYSTAL_BEACON_EMISSIVE,
        emissive: true,
        boxes: Object.freeze([
          Object.freeze([6, 25, -1, 2, 1, 2, 'secondary']),
          Object.freeze([6, 21, -1, 2, 4, 2, 'detail']),
          Object.freeze([6, 20, -1, 2, 1, 2, 'secondary']),
          Object.freeze([-5, 21, 0, 3, 5, 1, 'primary']),
          Object.freeze([-1, 14, 2, 2, 3, 1, 'wax']),
        ]),
      }),
    ]),
  }),
});

const ROLE_TO_CODE = Object.freeze({
  primary: 1,
  secondary: 2,
  trim: 3,
  moss: 4,
  wax: 5,
  detail: 6,
});

function hexToRgb01(hex) {
  const clean = Number.isFinite(hex) ? hex >>> 0 : 0x7c5a3c;
  return [
    ((clean >> 16) & 0xff) / 255,
    ((clean >> 8) & 0xff) / 255,
    (clean & 0xff) / 255,
  ];
}

function darkenHex(hex, factor = 0.72) {
  const clean = Number.isFinite(hex) ? hex >>> 0 : 0x7c5a3c;
  const r = Math.max(4, Math.min(255, Math.round(((clean >> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((clean >> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((clean & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function resolveLayerRoleHexMap(layerIndex, palette) {
  if (layerIndex === 0) {
    const p0 = palette?.layer0PrimaryHex ?? 0x6b4c35;
    const s0 = palette?.layer0SecondaryHex ?? 0x727882;
    return {
      1: p0,
      2: s0,
      3: palette?.layer0TrimHex ?? darkenHex(p0, 0.68),
      4: palette?.layer0MossHex ?? 0x4b6a42,
      5: palette?.layer1WaxHex ?? 0xc42026,
      6: palette?.layer1DetailHex ?? s0,
    };
  }
  const p1 = palette?.layer1PrimaryHex ?? 0xe8dcc2;
  const s1 = palette?.layer1SecondaryHex ?? 0xc7923e;
  return {
    1: p1,
    2: s1,
    3: darkenHex(p1, 0.75),
    4: palette?.layer0MossHex ?? 0x4b6a42,
    5: palette?.layer1WaxHex ?? 0xc42026,
    6: palette?.layer1DetailHex ?? 0xf5d06f,
  };
}

export function computeBlueprintBounds(blueprintKey) {
  const blueprint = ENCOUNTER_PROP_BLUEPRINTS[blueprintKey];
  if (!blueprint) {
    throw new Error(`Unknown encounter blueprint "${blueprintKey}"`);
  }
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (let l = 0; l < blueprint.layers.length; l += 1) {
    const boxes = blueprint.layers[l].boxes;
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

  const s = ENCOUNTER_VOXEL_SIZE_METERS;
  const round4 = (v) => Math.round(v * 10000) / 10000;
  return Object.freeze({
    min: Object.freeze({
      x: round4(minX * s),
      y: round4(minY * s),
      z: round4(minZ * s),
    }),
    max: Object.freeze({
      x: round4(maxX * s),
      y: round4(maxY * s),
      z: round4(maxZ * s),
    }),
  });
}

export function verifyEncounterZeroFloatingVoxels6N(blueprint) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (let l = 0; l < blueprint.layers.length; l += 1) {
    const boxes = blueprint.layers[l].boxes;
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

  if (minY !== 0) {
    return {
      totalVoxels: 0,
      groundedVoxels: 0,
      floatingVoxelCount: 1,
      zeroFloatingVoxelsVerified: false,
      hasBaseOrFrameRelief: false,
    };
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

  const sliceAreas = new Set();
  for (let gy = 0; gy < dimY; gy += 1) {
    let area = 0;
    const base = gy * slab;
    for (let s = 0; s < slab; s += 1) {
      if (occ[base + s] !== 0) area += 1;
    }
    if (area > 0) sliceAreas.add(area);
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

  const floatingVoxelCount = totalVoxels - tail;
  return {
    totalVoxels,
    groundedVoxels: tail,
    floatingVoxelCount,
    zeroFloatingVoxelsVerified: floatingVoxelCount === 0,
    hasBaseOrFrameRelief: sliceAreas.size >= 4,
  };
}

export function buildGreedyEncounterLayerGeometry({
  geometryName,
  boxes,
  voxelSizeMeters = ENCOUNTER_VOXEL_SIZE_METERS,
  roleHexMap = null,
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

  const resolvedHexByCode = roleHexMap || {
    1: 0x6b4c35,
    2: 0x727882,
    3: 0x473121,
    4: 0x4b6a42,
    5: 0xc42026,
    6: 0xe6c86e,
  };
  const rgbByCode = {};
  for (const k of [1, 2, 3, 4, 5, 6]) {
    rgbByCode[k] = hexToRgb01(resolvedHexByCode[k]);
  }

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  const distinctColorHexSet = new Set();
  let quadCount = 0;

  let boundMinX = Infinity;
  let boundMinY = Infinity;
  let boundMinZ = Infinity;
  let boundMaxX = -Infinity;
  let boundMaxY = -Infinity;
  let boundMaxZ = -Infinity;

  function emitQuad(corners, nx, ny, nz, roleCode) {
    const baseVertex = positions.length / 3;
    const hexVal = (resolvedHexByCode[roleCode] ?? 0x6b4c35) >>> 0;
    distinctColorHexSet.add(hexVal);
    const rgb = rgbByCode[roleCode] || rgbByCode[1];
    for (let c = 0; c < 4; c += 1) {
      const vx = Math.round(corners[c][0] * voxelSizeMeters * 10000) / 10000;
      const vy = Math.round(corners[c][1] * voxelSizeMeters * 10000) / 10000;
      const vz = Math.round(corners[c][2] * voxelSizeMeters * 10000) / 10000;
      positions.push(vx, vy, vz);
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
      if (vx < boundMinX) boundMinX = vx;
      if (vy < boundMinY) boundMinY = vy;
      if (vz < boundMinZ) boundMinZ = vz;
      if (vx > boundMaxX) boundMaxX = vx;
      if (vy > boundMaxY) boundMaxY = vy;
      if (vz > boundMaxZ) boundMaxZ = vz;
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

  let geometryDisposed = false;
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
      min: { x: boundMinX, y: boundMinY, z: boundMinZ },
      max: { x: boundMaxX, y: boundMaxY, z: boundMaxZ },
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
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

const ENCOUNTER_BUDGET_CACHE = new Map();

export function getEncounterBlueprintBudget(blueprintKey) {
  if (ENCOUNTER_BUDGET_CACHE.has(blueprintKey)) {
    return ENCOUNTER_BUDGET_CACHE.get(blueprintKey);
  }
  const blueprint = ENCOUNTER_PROP_BLUEPRINTS[blueprintKey];
  if (!blueprint) {
    throw new Error(`Unknown encounter blueprint "${blueprintKey}"`);
  }
  let declaredPrimitives = 0;
  let declaredVertices = 0;
  for (let i = 0; i < blueprint.layers.length; i += 1) {
    const layer = blueprint.layers[i];
    declaredPrimitives += layer.boxes.length;
    const probeGeo = buildGreedyEncounterLayerGeometry({
      geometryName: `probe_${blueprintKey}_${i}`,
      boxes: layer.boxes,
      voxelSizeMeters: ENCOUNTER_VOXEL_SIZE_METERS,
    });
    declaredVertices += probeGeo.userData.vertexCount;
  }
  const stats = Object.freeze({
    declaredPrimitives,
    declaredVertices,
    declaredDrawCalls: blueprint.layers.length,
  });
  ENCOUNTER_BUDGET_CACHE.set(blueprintKey, stats);
  return stats;
}

function createOwnedEncounterMaterial(layer, palette) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: layer.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: layer.emissive ? 0.32 : 0.78,
    metalness: layer.materialKey === ENCOUNTER_SHARED_MATERIAL_KEYS.ACCENT_METAL_WAX ? 0.42 : 0.08,
    emissiveHex: layer.emissive ? (palette?.layer1DetailHex ?? 0xffb347) : 0x000000,
    emissiveIntensity: layer.emissive ? 0.92 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function buildEncounterVisual(entry, blueprintKey, palette, ctx = {}) {
  const blueprint = ENCOUNTER_PROP_BLUEPRINTS[blueprintKey];
  if (!blueprint) {
    throw new Error(`Unknown encounter blueprint "${blueprintKey}" for "${entry.id}"`);
  }
  const connectivity = verifyEncounterZeroFloatingVoxels6N(blueprint);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildEncounterVisual] 6-BFS zero-floating-voxel check failed for "${entry.id}" (${connectivity.floatingVoxelCount} floating)`
    );
  }

  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const meshChildren = [];
  const combinedColorHexSet = new Set();

  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalGreedyQuads = 0;
  let totalTriangles = 0;

  for (let i = 0; i < blueprint.layers.length; i += 1) {
    const layer = blueprint.layers[i];
    const roleHexMap = resolveLayerRoleHexMap(i, palette);
    const geometry = buildGreedyEncounterLayerGeometry({
      geometryName: `${entry.iconRecipe.geometryId}_${layer.layerId}`,
      boxes: layer.boxes,
      voxelSizeMeters: entry.budget.voxelSizeMeters,
      roleHexMap,
    });
    ownedGeometries.push(geometry);
    for (const cHex of geometry.userData.distinctColorHexes) {
      combinedColorHexSet.add(cHex);
    }

    if (scope && !scope.disposed) {
      if (typeof scope.trackGeometry === 'function') {
        scopeHandles.push(scope.trackGeometry(geometry, { id: `${entry.id}_geo_${layer.layerId}` }));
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
      material = createOwnedEncounterMaterial(layer, palette);
      ownedMaterials.push(material);
      if (scope && !scope.disposed) {
        if (typeof scope.trackMaterial === 'function') {
          scopeHandles.push(
            scope.trackMaterial(material, { id: `${entry.id}_mat_${layer.layerId}` })
          );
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
      userData: {
        layerId: layer.layerId,
        emissive: layer.emissive,
      },
    });

    totalPrimitives += layer.boxes.length;
    totalVertices += geometry.userData.vertexCount;
    totalGreedyQuads += geometry.userData.greedyQuadCount;
    totalTriangles += geometry.userData.triangleCount;
  }

  const rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    position: { x: entry.pivot.x, y: entry.pivot.y, z: entry.pivot.z },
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
      polityId,
      prosperityState,
      variantSeed,
      stats: Object.freeze({
        primitiveCount: totalPrimitives,
        greedyQuadCount: totalGreedyQuads,
        vertexCount: totalVertices,
        triangleCount: totalTriangles,
        drawCallCount: meshChildren.length,
      }),
      voxelAudit: Object.freeze({
        totalVoxels: connectivity.totalVoxels,
        groundedVoxels: connectivity.groundedVoxels,
        floatingVoxelCount: connectivity.floatingVoxelCount,
        zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
        distinctColorCount: combinedColorHexSet.size,
        hasBaseOrFrameRelief: connectivity.hasBaseOrFrameRelief,
      }),
    },
  };

  let handleDisposed = false;
  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;
    for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
      const h = scopeHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        h.release();
      }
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

export function buildNarrativeDataOnlyHandle(entry) {
  let disposed = false;
  const rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    position: { x: 0, y: 0, z: 0 },
    up: { x: 0, y: 1, z: 0 },
    bounds: {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
    },
    children: [],
    userData: {
      assetId: entry.id,
      category: 'narrative',
      baseClass: entry.baseClass,
      stats: Object.freeze({
        primitiveCount: 0,
        vertexCount: 0,
        drawCallCount: 0,
      }),
    },
  };
  return Object.freeze({
    assetId: entry.id,
    object3D: rootObject3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      disposed = true;
    },
  });
}

export function freezeEncounterTemplate(raw) {
  return Object.freeze({
    encounterType: String(raw.encounterType),
    biomeTags: Object.freeze([...raw.biomeTags]),
    minPartyLevel: Number(raw.minPartyLevel),
    repeatable: true,
    cooldownDays: Number(raw.cooldownDays),
    triggerWeight: Number(raw.triggerWeight),
    branches: Object.freeze(
      raw.branches.map((br) =>
        Object.freeze({
          branchId: String(br.branchId),
          labelZh: String(br.labelZh),
          checkAbility: String(br.checkAbility),
          dc: Number(br.dc),
          outcomeSummaryZh: String(br.outcomeSummaryZh),
          rewardTags: Object.freeze([...br.rewardTags]),
        })
      )
    ),
  });
}
