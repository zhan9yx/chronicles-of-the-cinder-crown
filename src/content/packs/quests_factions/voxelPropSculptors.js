/**
 * @file src/content/packs/quests_factions/voxelPropSculptors.js
 * Lazy 3D stepped micro-voxel greedy quad prop sculptor for Track C C2-10 & Round C5 C5-06
 * (`quests_factions`: shingle-roofed bounty noticeboards with wax pins & hanging lanterns,
 * overturned charred iron-locked convoy crates, mossy carved waystone steles with lantern arms,
 * tasseled faction war-banners with 3D heraldic crests, quill-inkwell-wax contract lecterns,
 * and night-watchman brass-gong contract desks).
 *
 * Enforces:
 * - Zero top-level Three.js or geometry instantiation (100% lazy inside buildPropVisual).
 * - Multi-channel stratified role palettes (6 to 8 distinct colors per prop across 2 layers).
 * - Strict 6-neighborhood BFS zero-floating-voxel verification seeded at y = 0.
 * - Strictly grounded at y = 0 (feet_bottom_center pivot { x: 0, y: 0, z: 0 }, bounds.min.y = 0).
 * - Zero smooth analytic primitives, zero emoji, zero spaced middle-dots.
 * - Deterministic ResourceScope tracking and idempotent dispose().
 */

export const PROP_VOXEL_SIZE_METERS = 0.04;

export const PROP_SHARED_MATERIAL_KEYS = Object.freeze({
  PRIMARY_STRUCTURAL: 'voxel_prop_matte_oak_stone',
  SECONDARY_ACCENT: 'voxel_prop_brass_wax_accent',
  RUNE_EMISSIVE: 'voxel_prop_echo_rune_emissive',
});

/**
 * Six high-craft grounded stepped micro-voxel prop blueprints (1 voxel = 0.04m, min grid y = 0).
 * Each box tuple is [x0, y0, z0, w, h, d, role] with zero internal voxel overlap.
 * Layer 0 roles: 'primary' | 'secondary' | 'trim' | 'moss'
 * Layer 1 roles: 'primary' | 'secondary' | 'wax' | 'detail'
 */
export const PROP_SCULPT_BLUEPRINTS = Object.freeze({
  // A1. Shingle-Roofed Oak Bounty Noticeboard with Recessed Frame, Wax Pins & Hanging Lantern
  quest_bounty_board: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.52, y: 0, z: -0.24 }),
      max: Object.freeze({ x: 0.52, y: 1.48, z: 0.24 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'shingle_canopy_oak_frame_and_moss_plinth',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-11, 0, -4, 5, 2, 8, 'secondary']),
          Object.freeze([-12, 0, -3, 1, 2, 5, 'moss']),
          Object.freeze([-10, 2, -3, 3, 2, 6, 'secondary']),
          Object.freeze([6, 0, -4, 5, 2, 8, 'secondary']),
          Object.freeze([11, 0, -2, 1, 2, 5, 'moss']),
          Object.freeze([7, 2, -3, 3, 2, 6, 'secondary']),
          Object.freeze([-6, 0, -2, 12, 2, 4, 'secondary']),
          Object.freeze([-9, 4, -1, 2, 28, 2, 'primary']),
          Object.freeze([7, 4, -1, 2, 28, 2, 'primary']),
          Object.freeze([-7, 11, -2, 14, 2, 4, 'primary']),
          Object.freeze([-7, 13, -1, 14, 16, 1, 'trim']),
          Object.freeze([-7, 29, -2, 14, 2, 4, 'primary']),
          Object.freeze([-9, 28, 1, 2, 4, 2, 'trim']),
          Object.freeze([7, 28, 1, 2, 4, 2, 'trim']),
          Object.freeze([-12, 32, -5, 24, 2, 10, 'primary']),
          Object.freeze([-10, 34, -4, 20, 2, 8, 'trim']),
          Object.freeze([-9, 36, -2, 18, 1, 4, 'secondary']),
          Object.freeze([9, 26, -1, 3, 2, 2, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'pinned_bounty_parchments_wax_seals_and_lantern',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-6, 16, 0, 5, 11, 1, 'primary']),
          Object.freeze([0, 21, 0, 6, 7, 1, 'primary']),
          Object.freeze([1, 14, 0, 5, 6, 1, 'primary']),
          Object.freeze([-4, 17, 1, 2, 2, 1, 'wax']),
          Object.freeze([4, 22, 1, 2, 2, 1, 'wax']),
          Object.freeze([4, 15, 1, 1, 2, 1, 'wax']),
          Object.freeze([-4, 26, 1, 1, 1, 1, 'secondary']),
          Object.freeze([2, 27, 1, 1, 1, 1, 'secondary']),
          Object.freeze([-2, 29, 2, 4, 2, 1, 'secondary']),
          Object.freeze([10, 21, -1, 2, 5, 2, 'detail']),
        ]),
      }),
    ]),
  }),

  // A2. Overturned Charred Iron-Locked Grain Convoy Crate & Broken Wheel-Rut Evidence Scene
  overturned_convoy_crate: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.48, y: 0, z: -0.36 }),
      max: Object.freeze({ x: 0.48, y: 1.0, z: 0.36 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'rutted_roadbed_broken_wheel_and_charred_crate',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-11, 0, -8, 22, 2, 16, 'secondary']),
          Object.freeze([-11, 2, -7, 4, 1, 14, 'trim']),
          Object.freeze([7, 2, -7, 4, 1, 14, 'trim']),
          Object.freeze([-9, 2, -4, 2, 10, 8, 'primary']),
          Object.freeze([-10, 5, -1, 1, 3, 3, 'secondary']),
          Object.freeze([-8, 12, -3, 2, 2, 6, 'primary']),
          Object.freeze([-5, 2, -5, 7, 12, 8, 'primary']),
          Object.freeze([2, 2, -5, 4, 8, 8, 'primary']),
          Object.freeze([2, 10, -5, 5, 5, 8, 'moss']),
          Object.freeze([-5, 2, 3, 2, 12, 1, 'trim']),
          Object.freeze([4, 2, 3, 2, 12, 1, 'trim']),
          Object.freeze([-3, 12, 3, 7, 2, 1, 'trim']),
        ]),
      }),
      Object.freeze({
        layerId: 'iron_padlock_spilled_grain_and_wax_evidence_stake',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-5, 3, -6, 2, 11, 1, 'detail']),
          Object.freeze([4, 3, -6, 2, 11, 1, 'detail']),
          Object.freeze([-1, 8, 3, 3, 4, 2, 'detail']),
          Object.freeze([-3, 2, 3, 7, 4, 4, 'secondary']),
          Object.freeze([-2, 2, 7, 5, 2, 1, 'primary']),
          Object.freeze([8, 3, 2, 1, 16, 1, 'secondary']),
          Object.freeze([7, 15, 3, 3, 4, 1, 'primary']),
          Object.freeze([8, 16, 4, 1, 2, 1, 'wax']),
        ]),
      }),
    ]),
  }),

  // B. Weathered Carved Mossy Waystone Stele with Recessed Tablet & Hanging Lantern Arm
  saga_echo_stele: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.44, y: 0, z: -0.28 }),
      max: Object.freeze({ x: 0.44, y: 1.56, z: 0.28 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.RUNE_EMISSIVE,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'mossy_carved_waystone_and_lantern_arm',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-10, 0, -7, 20, 3, 14, 'secondary']),
          Object.freeze([-8, 3, -5, 16, 3, 10, 'primary']),
          Object.freeze([-10, 3, -6, 2, 2, 5, 'moss']),
          Object.freeze([8, 3, -4, 2, 2, 6, 'moss']),
          Object.freeze([-6, 6, -4, 12, 2, 8, 'secondary']),
          Object.freeze([-5, 8, -3, 10, 24, 5, 'primary']),
          Object.freeze([-5, 8, 2, 2, 23, 1, 'trim']),
          Object.freeze([3, 8, 2, 2, 23, 1, 'trim']),
          Object.freeze([-8, 25, -2, 3, 4, 4, 'secondary']),
          Object.freeze([-5, 32, -3, 10, 3, 6, 'primary']),
          Object.freeze([-3, 35, -2, 4, 3, 4, 'secondary']),
          Object.freeze([1, 35, -2, 2, 4, 3, 'moss']),
          Object.freeze([5, 28, -1, 5, 2, 2, 'trim']),
        ]),
      }),
      Object.freeze({
        layerId: 'inlaid_echo_runes_and_hanging_way_lantern',
        materialKey: PROP_SHARED_MATERIAL_KEYS.RUNE_EMISSIVE,
        emissive: true,
        boxes: Object.freeze([
          Object.freeze([-1, 12, 2, 2, 17, 1, 'primary']),
          Object.freeze([-3, 24, 2, 2, 2, 1, 'secondary']),
          Object.freeze([1, 24, 2, 2, 2, 1, 'secondary']),
          Object.freeze([-3, 16, 2, 2, 2, 1, 'secondary']),
          Object.freeze([1, 16, 2, 2, 2, 1, 'secondary']),
          Object.freeze([-1, 8, 3, 2, 3, 1, 'wax']),
          Object.freeze([8, 27, -1, 2, 1, 2, 'secondary']),
          Object.freeze([8, 23, -1, 2, 4, 2, 'detail']),
          Object.freeze([8, 22, -1, 2, 1, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  // C. Tasseled Faction War-Banner Stand with 3D Raised Heraldic Crest & Supply Chest
  faction_banner_stand: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.44, y: 0, z: -0.28 }),
      max: Object.freeze({ x: 0.44, y: 1.8, z: 0.28 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'cruciform_war_plinth_mast_and_crossbar',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-8, 0, -7, 16, 3, 14, 'secondary']),
          Object.freeze([-10, 0, -2, 2, 3, 4, 'trim']),
          Object.freeze([8, 0, -2, 2, 3, 4, 'trim']),
          Object.freeze([-8, 3, -7, 3, 1, 3, 'moss']),
          Object.freeze([-4, 3, -4, 7, 3, 8, 'primary']),
          Object.freeze([3, 3, 1, 5, 4, 5, 'trim']),
          Object.freeze([-1, 6, -1, 2, 35, 2, 'primary']),
          Object.freeze([-10, 38, -1, 9, 2, 2, 'primary']),
          Object.freeze([1, 38, -1, 9, 2, 2, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'tasseled_swallowtail_cloth_and_3d_heraldic_totem',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-2, 41, -1, 4, 1, 2, 'secondary']),
          Object.freeze([-1, 42, -1, 2, 3, 2, 'secondary']),
          Object.freeze([-10, 32, -1, 2, 6, 2, 'detail']),
          Object.freeze([8, 32, -1, 2, 6, 2, 'detail']),
          Object.freeze([-7, 25, 1, 14, 13, 1, 'primary']),
          Object.freeze([-6, 15, 1, 12, 10, 1, 'primary']),
          Object.freeze([-6, 9, 1, 4, 6, 1, 'primary']),
          Object.freeze([2, 9, 1, 4, 6, 1, 'primary']),
          Object.freeze([-3, 25, 2, 6, 8, 1, 'secondary']),
          Object.freeze([-5, 28, 2, 2, 2, 1, 'detail']),
          Object.freeze([3, 28, 2, 2, 2, 1, 'detail']),
          Object.freeze([-1, 23, 3, 2, 11, 1, 'detail']),
          Object.freeze([5, 7, 3, 2, 1, 2, 'wax']),
        ]),
      }),
    ]),
  }),

  // D1. Moulded Oak Contract Signing Desk with Open Ledger, Feather Quill, Inkwell & Wax Stamp
  staff_contract_ledger: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.36, y: 0, z: -0.24 }),
      max: Object.freeze({ x: 0.36, y: 1.32, z: 0.24 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'moulded_oak_pigeonhole_lectern',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-8, 0, -6, 16, 2, 12, 'secondary']),
          Object.freeze([-6, 2, -4, 12, 2, 8, 'primary']),
          Object.freeze([-3, 4, -2, 6, 15, 4, 'primary']),
          Object.freeze([-6, 17, -2, 3, 2, 4, 'trim']),
          Object.freeze([3, 17, -2, 3, 2, 4, 'trim']),
          Object.freeze([-7, 19, -4, 14, 1, 8, 'trim']),
          Object.freeze([-7, 20, -4, 2, 3, 8, 'primary']),
          Object.freeze([5, 20, -4, 2, 3, 8, 'primary']),
          Object.freeze([-5, 20, -4, 10, 3, 2, 'trim']),
          Object.freeze([-9, 23, -6, 18, 2, 12, 'primary']),
          Object.freeze([-9, 25, -6, 18, 2, 5, 'trim']),
          Object.freeze([-9, 25, 5, 18, 1, 1, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'open_ledger_quill_inkwell_and_wax_signet',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-3, 20, -2, 6, 2, 5, 'primary']),
          Object.freeze([-7, 25, -1, 6, 2, 6, 'primary']),
          Object.freeze([1, 25, -1, 6, 2, 6, 'primary']),
          Object.freeze([-1, 25, -1, 2, 2, 6, 'secondary']),
          Object.freeze([3, 27, 2, 2, 1, 2, 'wax']),
          Object.freeze([-7, 27, -5, 2, 3, 2, 'secondary']),
          Object.freeze([5, 27, -5, 2, 2, 2, 'secondary']),
          Object.freeze([6, 29, -5, 1, 2, 1, 'detail']),
          Object.freeze([7, 30, -5, 1, 3, 1, 'detail']),
        ]),
      }),
    ]),
  }),

  // D2. Night-Watchman Brass-Gong Frame, Patrol Lantern & Wax-Sealed Roster Contract Desk
  watchman_gong_contract_desk: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.48, y: 0, z: -0.24 }),
      max: Object.freeze({ x: 0.48, y: 1.36, z: 0.24 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'watchman_lectern_and_gong_gallows_frame',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-11, 0, -5, 14, 2, 10, 'secondary']),
          Object.freeze([-9, 2, -4, 10, 2, 8, 'primary']),
          Object.freeze([-6, 4, -2, 4, 17, 4, 'primary']),
          Object.freeze([-11, 21, -5, 14, 2, 10, 'primary']),
          Object.freeze([-11, 23, -5, 14, 2, 4, 'trim']),
          Object.freeze([-11, 23, 4, 14, 1, 1, 'secondary']),
          Object.freeze([3, 0, -4, 9, 3, 8, 'secondary']),
          Object.freeze([3, 3, -1, 2, 28, 2, 'primary']),
          Object.freeze([10, 3, -1, 2, 28, 2, 'primary']),
          Object.freeze([3, 31, -2, 9, 2, 4, 'trim']),
          Object.freeze([10, 14, 1, 2, 6, 1, 'trim']),
        ]),
      }),
      Object.freeze({
        layerId: 'octagonal_brass_gong_lantern_quill_and_ledger',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-10, 23, -1, 5, 2, 5, 'primary']),
          Object.freeze([-4, 23, -1, 5, 2, 5, 'primary']),
          Object.freeze([-5, 23, -1, 1, 2, 5, 'secondary']),
          Object.freeze([-2, 25, 1, 2, 1, 2, 'wax']),
          Object.freeze([0, 25, -4, 2, 2, 2, 'secondary']),
          Object.freeze([1, 27, -4, 1, 3, 1, 'detail']),
          Object.freeze([-10, 25, -4, 3, 5, 3, 'detail']),
          Object.freeze([6, 25, -1, 1, 6, 1, 'secondary']),
          Object.freeze([8, 25, -1, 1, 6, 1, 'secondary']),
          Object.freeze([6, 19, -1, 3, 6, 2, 'secondary']),
          Object.freeze([5, 20, -1, 1, 4, 2, 'secondary']),
          Object.freeze([9, 20, -1, 1, 4, 2, 'secondary']),
          Object.freeze([7, 21, 1, 1, 2, 1, 'detail']),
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

function blendHex(hexA, hexB, weightB) {
  const wA = 1 - weightB;
  const r = Math.min(255, Math.max(0, Math.round(((hexA >> 16) & 0xff) * wA + ((hexB >> 16) & 0xff) * weightB)));
  const g = Math.min(255, Math.max(0, Math.round(((hexA >> 8) & 0xff) * wA + ((hexB >> 8) & 0xff) * weightB)));
  const b = Math.min(255, Math.max(0, Math.round((hexA & 0xff) * wA + (hexB & 0xff) * weightB)));
  return (r << 16) | (g << 8) | b;
}

function darkenHex(hex, factor = 0.72) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function hexToRgb01(hexValue) {
  const clean = Number(hexValue ?? 0xffffff) >>> 0;
  return [
    ((clean >> 16) & 0xff) / 255,
    ((clean >> 8) & 0xff) / 255,
    (clean & 0xff) / 255,
  ];
}

function resolveLayerRoleHexMap(layerIndex, palette = {}) {
  if (layerIndex === 0) {
    const primary = palette.layer0PrimaryHex ?? 0x7c5a3c;
    const secondary = palette.layer0SecondaryHex ?? 0x6b7280;
    const trim = palette.layer0TrimHex ?? darkenHex(primary, 0.68);
    const moss = palette.layer0MossHex ?? 0x4b6943;
    return {
      1: primary,
      2: secondary,
      3: trim,
      4: moss,
      5: trim,
      6: secondary,
    };
  }
  const primary = palette.layer1PrimaryHex ?? 0xefe3c8;
  const secondary = palette.layer1SecondaryHex ?? 0xc4973f;
  const wax = palette.layer1WaxHex ?? 0xc42026;
  const detail = palette.layer1DetailHex ?? blendHex(primary, 0xfff8dc, 0.55);
  return {
    1: primary,
    2: secondary,
    3: darkenHex(secondary, 0.75),
    4: secondary,
    5: wax,
    6: detail,
  };
}

/**
 * Verifies 6-neighborhood BFS zero-floating-voxel connectivity across all layers of a blueprint
 * seeded strictly at ground plane y === 0, and confirms multi-tier 3D stepped plinth/frame relief.
 */
export function verifyPropZeroFloatingVoxels6N(blueprint) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const layer of blueprint.layers) {
    for (const [x0, y0, z0, w, h, d] of layer.boxes) {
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
  const totalCells = dimX * dimY * dimZ;
  const occ = new Uint8Array(totalCells);
  const idxOf = (gx, gy, gz) => (gy * dimZ + gz) * dimX + gx;

  for (const layer of blueprint.layers) {
    for (const [x0, y0, z0, w, h, d] of layer.boxes) {
      for (let dy = 0; dy < h; dy += 1) {
        for (let dz = 0; dz < d; dz += 1) {
          for (let dx = 0; dx < w; dx += 1) {
            occ[idxOf(x0 - minX + dx, y0 - minY + dy, z0 - minZ + dz)] = 1;
          }
        }
      }
    }
  }

  let totalVoxels = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (occ[i] !== 0) totalVoxels += 1;
  }

  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalVoxels);
  let head = 0;
  let tail = 0;

  const sliceAreas = new Set();
  for (let gy = 0; gy < dimY; gy += 1) {
    let area = 0;
    for (let gz = 0; gz < dimZ; gz += 1) {
      for (let gx = 0; gx < dimX; gx += 1) {
        const idx = idxOf(gx, gy, gz);
        if (occ[idx] !== 0) {
          area += 1;
          if (gy === 0 && visited[idx] === 0) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        }
      }
    }
    if (area > 0) sliceAreas.add(area);
  }

  const slab = dimX * dimZ;
  while (head < tail) {
    const curr = queue[head++];
    const gy = Math.floor(curr / slab);
    const rem = curr % slab;
    const gz = Math.floor(rem / dimX);
    const gx = rem % dimX;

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

/**
 * Greedy 2D slice quad mesher over a stepped 3D micro-voxel box list with multi-role vertex colors.
 * Emits indexed position, normal, and vertex-color buffers with outward right-handed normals.
 */
export function buildGreedyPropLayerGeometry({
  geometryName,
  boxes,
  voxelSizeMeters = PROP_VOXEL_SIZE_METERS,
  roleHexMap = null,
  primaryHex = 0x7c5a3c,
  secondaryHex = 0x6b7280,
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
    if (gx < 0 || gx >= dimX || gy < 0 || gy >= dimY || gz < 0 || gz >= dimZ) {
      return 0;
    }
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
    1: primaryHex,
    2: secondaryHex,
    3: darkenHex(primaryHex, 0.7),
    4: 0x4b6943,
    5: 0xc42026,
    6: secondaryHex,
  };
  const rgbByCode = {};
  for (const k of [1, 2, 3, 4, 5, 6]) {
    rgbByCode[k] = hexToRgb01(resolvedHexByCode[k] ?? primaryHex);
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
    const hexVal = (resolvedHexByCode[roleCode] ?? primaryHex) >>> 0;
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
        while (u + rw < uSize && mask[v * uSize + u + rw] === role) {
          rw += 1;
        }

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

  // +Z and -Z faces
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

  // +X and -X faces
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

  // +Y and -Y faces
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

const BLUEPRINT_BUDGET_CACHE = new Map();

export function getBlueprintDeclaredBudget(blueprintKey) {
  if (BLUEPRINT_BUDGET_CACHE.has(blueprintKey)) {
    return BLUEPRINT_BUDGET_CACHE.get(blueprintKey);
  }
  const blueprint =
    PROP_SCULPT_BLUEPRINTS[blueprintKey] || PROP_SCULPT_BLUEPRINTS.quest_bounty_board;
  let declaredPrimitives = 0;
  let declaredVertices = 0;
  for (let i = 0; i < blueprint.layers.length; i += 1) {
    const layer = blueprint.layers[i];
    declaredPrimitives += layer.boxes.length;
    const sampleGeo = buildGreedyPropLayerGeometry({
      geometryName: `probe_${blueprintKey}_${i}`,
      boxes: layer.boxes,
      voxelSizeMeters: PROP_VOXEL_SIZE_METERS,
    });
    declaredVertices += sampleGeo.userData.vertexCount;
  }
  const stats = Object.freeze({
    declaredPrimitives,
    declaredVertices,
    declaredDrawCalls: blueprint.layers.length,
  });
  BLUEPRINT_BUDGET_CACHE.set(blueprintKey, stats);
  return stats;
}

function createOwnedPropMaterial(layer, palette) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: layer.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: layer.emissive ? 0.35 : 0.78,
    metalness: layer.materialKey === PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT ? 0.4 : 0.08,
    emissiveHex: layer.emissive ? palette.layer1PrimaryHex : 0x000000,
    emissiveIntensity: layer.emissive ? 0.95 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

export function buildPropVisual(entry, blueprintKey, palette, ctx = {}) {
  const blueprint =
    PROP_SCULPT_BLUEPRINTS[blueprintKey] || PROP_SCULPT_BLUEPRINTS.quest_bounty_board;
  const connectivity = verifyPropZeroFloatingVoxels6N(blueprint);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildPropVisual] 6-BFS zero-floating-voxel check failed for "${entry.id}" (${connectivity.floatingVoxelCount} floating)`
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

    const geometry = buildGreedyPropLayerGeometry({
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
      material = createOwnedPropMaterial(layer, palette);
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

    const meshNode = {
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
    };

    meshChildren.push(meshNode);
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
      if (!ownedGeometries[i].disposed) {
        ownedGeometries[i].dispose();
      }
    }
    for (let i = 0; i < ownedMaterials.length; i += 1) {
      if (!ownedMaterials[i].disposed) {
        ownedMaterials[i].dispose();
      }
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
