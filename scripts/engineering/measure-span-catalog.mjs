#!/usr/bin/env node
/**
 * scripts/engineering/measure-span-catalog.mjs
 *
 * Measures exact LOD0 AABB geometry, roadway deck height, and longitudinal
 * arch profile from all bridge, pier, abutment wing-wall, and bridgehead
 * lantern/bollard GLBs in godot/assets/catalog/, classifies every bridge GLB
 * (`tileable`, `single`, `skybridge`, `subterranean`, `not_a_span`), and
 * writes the canonical SSOT catalog to:
 *   - data/worldgen/span_catalog.v1.json
 *   - godot/data/span_catalog.v1.json (byte-identical mirror)
 *
 * Modes:
 *   (default) / --write     Measure catalog and write both JSON mirrors.
 *   --check                 Verify byte-identical mirror, schema integrity, and
 *                           measurement parity (exits 1 on any drift).
 *   --catalog-dir <dir>     Explicit path to godot/assets/catalog.
 *   --json                  Print summary JSON to stdout.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');

export const CANONICAL_CATALOG_REL = 'data/worldgen/span_catalog.v1.json';
export const MIRROR_CATALOG_REL = 'godot/data/span_catalog.v1.json';
export const REGISTRY_REL = 'godot/data/full_catalog_registry.json';
export const TUNING_REL = 'data/worldgen/worldgen_tuning.v1.json';

function round4(v) {
  return Math.round(Number(v) * 10000) / 10000;
}

function resolveCatalogDir(explicitDir) {
  const candidates = [];
  if (explicitDir) candidates.push(path.resolve(explicitDir));
  candidates.push(path.join(REPO_ROOT, 'godot/assets/catalog'));
  try {
    const commonGit = execFileSync('git', ['rev-parse', '--git-common-dir'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (commonGit) {
      const mainRoot = path.resolve(REPO_ROOT, commonGit, '..');
      candidates.push(path.join(mainRoot, 'godot/assets/catalog'));
    }
  } catch {
    // Not inside a git worktree; ignore.
  }

  for (const dir of candidates) {
    if (!fs.existsSync(dir)) continue;
    try {
      const files = fs.readdirSync(dir);
      if (files.some((f) => f.endsWith('.glb'))) {
        return dir;
      }
    } catch {
      // Ignore unreadable candidates.
    }
  }
  return null;
}

function readGlbGeometry(glbPath) {
  const buf = fs.readFileSync(glbPath);
  if (buf.length < 20 || buf.toString('ascii', 0, 4) !== 'glTF') {
    throw new Error(`Invalid GLB header: ${glbPath}`);
  }
  const chunk0Len = buf.readUInt32LE(12);
  const chunk0Type = buf.readUInt32LE(16);
  if (chunk0Type !== 0x4e4f534a) {
    throw new Error(`Missing JSON chunk in GLB: ${glbPath}`);
  }
  const gltf = JSON.parse(buf.toString('utf8', 20, 20 + chunk0Len));
  const binHeaderOff = 20 + chunk0Len;
  const binOff = binHeaderOff + 8;

  const meshes = gltf.meshes || [];
  const lod0 = meshes.find((m) => /lod0/i.test(m.name || '')) || meshes[0];
  if (!lod0) {
    throw new Error(`No meshes in GLB: ${glbPath}`);
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let foundPos = false;

  for (const prim of lod0.primitives || []) {
    const posIdx = prim.attributes && prim.attributes.POSITION;
    if (posIdx === undefined) continue;
    const acc = (gltf.accessors || [])[posIdx];
    if (!acc || !acc.min || !acc.max) continue;
    foundPos = true;
    minX = Math.min(minX, acc.min[0]);
    maxX = Math.max(maxX, acc.max[0]);
    minY = Math.min(minY, acc.min[1]);
    maxY = Math.max(maxY, acc.max[1]);
    minZ = Math.min(minZ, acc.min[2]);
    maxZ = Math.max(maxZ, acc.max[2]);
  }
  if (!foundPos) {
    throw new Error(`No POSITION bounds in GLB: ${glbPath}`);
  }

  const sx = maxX - minX;
  const sy = maxY - minY;
  const sz = maxZ - minZ;
  const swapXZ = sz > sx;
  const nativeLen = swapXZ ? sz : sx;
  const nativeWid = swapXZ ? sx : sz;
  const halfL = nativeLen * 0.5;
  const halfW = nativeWid * 0.5;
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;

  // Measure upward-facing triangle area distribution along roadway centerline
  // to determine deck_top_y_m and longitudinal arch_hump_m.
  const yFloor = sy < 2.2 ? minY + 0.1 : minY + Math.max(0.45, sy * 0.1);
  const yCeil = minY + sy * 0.92;
  const globalAreaByY = new Map();
  const endAreaByY = new Map();
  const midAreaByY = new Map();

  for (const prim of lod0.primitives || []) {
    const pIdx = prim.attributes && prim.attributes.POSITION;
    if (pIdx === undefined) continue;
    const pAcc = gltf.accessors[pIdx];
    const pBv = gltf.bufferViews[pAcc.bufferView];
    if (!pAcc || !pBv) continue;
    const pStride = pBv.byteStride || 12;
    const pBase = binOff + (pBv.byteOffset || 0) + (pAcc.byteOffset || 0);
    const getPos = (idx) => [
      buf.readFloatLE(pBase + idx * pStride),
      buf.readFloatLE(pBase + idx * pStride + 4),
      buf.readFloatLE(pBase + idx * pStride + 8),
    ];

    let triCount = 0;
    let getIdx = (k) => k;
    if (prim.indices !== undefined) {
      const iAcc = gltf.accessors[prim.indices];
      const iBv = gltf.bufferViews[iAcc.bufferView];
      const iBase = binOff + (iBv.byteOffset || 0) + (iAcc.byteOffset || 0);
      triCount = Math.floor(iAcc.count / 3);
      if (iAcc.componentType === 5123) {
        getIdx = (k) => buf.readUInt16LE(iBase + k * 2);
      } else if (iAcc.componentType === 5125) {
        getIdx = (k) => buf.readUInt32LE(iBase + k * 4);
      } else {
        getIdx = (k) => buf.readUInt8(iBase + k);
      }
    } else {
      triCount = Math.floor(pAcc.count / 3);
    }

    for (let t = 0; t < triCount; t += 1) {
      const a = getPos(getIdx(t * 3));
      const b = getPos(getIdx(t * 3 + 1));
      const c = getPos(getIdx(t * 3 + 2));
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const nx = ab[1] * ac[2] - ab[2] * ac[1];
      const ny = ab[2] * ac[0] - ab[0] * ac[2];
      const nz = ab[0] * ac[1] - ab[1] * ac[0];
      const area2 = Math.hypot(nx, ny, nz);
      if (area2 < 1e-6 || ny / area2 < 0.85) continue;

      const mx = (a[0] + b[0] + c[0]) / 3;
      const my = (a[1] + b[1] + c[1]) / 3;
      const mz = (a[2] + b[2] + c[2]) / 3;
      const lat = Math.abs(swapXZ ? mx - cx : mz - cz);
      if (lat > halfW * 0.5) continue;
      if (my < yFloor || my > yCeil) continue;

      const bin = (Math.round(my * 20) / 20).toFixed(2);
      const area = area2 * 0.5;
      globalAreaByY.set(bin, (globalAreaByY.get(bin) || 0) + area);

      const lon = Math.abs(swapXZ ? mz - cz : mx - cx);
      if (lon >= halfL * 0.5) {
        endAreaByY.set(bin, (endAreaByY.get(bin) || 0) + area);
      } else {
        midAreaByY.set(bin, (midAreaByY.get(bin) || 0) + area);
      }
    }
  }

  const pickBestDeckY = (areaMap, maxAllowedY) => {
    const entries = [...areaMap.entries()]
      .map(([k, area]) => [Number(k), area])
      .filter(([y]) => y <= maxAllowedY)
      .sort((a, b) => b[1] - a[1]);
    return entries.length > 0 ? entries[0][0] : null;
  };

  // For covered or tall truss bridges, the flat roadway sits below the canopy/roof,
  // while for masonry stone bridges (e.g. mc05_three_arch_stone_bridge) the flat deck
  // sits just below the parapets (~0.86*H). Pick dominant upward area band, preferring
  // roadway elevations when a higher roof/canopy exists.
  const allBest = pickBestDeckY(globalAreaByY, yCeil);
  const lowerBest = pickBestDeckY(globalAreaByY, minY + sy * 0.56);
  let deckTopY = allBest !== null ? allBest : round4(minY + sy * 0.36);
  if (lowerBest !== null && allBest !== null && allBest > minY + sy * 0.58) {
    const lowerArea = globalAreaByY.get(lowerBest.toFixed(2)) || 0;
    const upperArea = globalAreaByY.get(allBest.toFixed(2)) || 0;
    if (lowerArea >= upperArea * 0.45) {
      deckTopY = lowerBest;
    }
  }

  const endDeckY = pickBestDeckY(endAreaByY, deckTopY + 1.0);
  const midDeckY = pickBestDeckY(midAreaByY, deckTopY + 1.0);
  const archHumpM =
    endDeckY !== null && midDeckY !== null ? round4(midDeckY - endDeckY) : 0.0;

  return {
    native_length_m: round4(nativeLen),
    native_width_m: round4(nativeWid),
    native_height_m: round4(sy),
    deck_top_y_m: round4(deckTopY),
    pier_base_y_m: round4(minY),
    arch_hump_m: archHumpM,
    swap_xz: swapXZ,
    lod_mesh_count: meshes.length,
    lod0_surface_count: (lod0.primitives || []).length,
  };
}

// Explicit domain classification rules for every bridge-like GLB in the catalog.
// Dimensions (native_length_m, native_width_m, native_height_m, deck_top_y_m,
// pier_base_y_m, arch_hump_m) are ALWAYS measured live from the GLB geometry.
const BRIDGE_CURATION = {
  // ---- Tileable Road & Covered Bridges (flat continuous deck end-to-end) ----
  mc05_three_arch_stone_bridge: {
    tileability: 'tileable',
    span_class: 'road_bridge',
    cultures: ['neutral', 'greyharbor', 'dawncrest'],
    biomes: ['urban_capital', 'coastal_harbor', 'temperate_meadow'],
    pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
    deck_override_reason: null,
  },
  c10_rdw_redbrick_twin_arch_bridge: {
    tileability: 'tileable',
    span_class: 'road_bridge',
    cultures: ['dawncrest', 'ironvein', 'greyharbor', 'neutral'],
    biomes: ['road_network', 'temperate_meadow', 'steppe_canyon'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },
  c10_rdw_twinpier_covered_bridge: {
    tileability: 'tileable',
    span_class: 'covered_bridge',
    cultures: ['greyharbor', 'dawncrest'],
    biomes: ['road_network', 'coastal_harbor', 'temperate_meadow'],
    pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },
  c10_rdw_ironchain_slab_bridge: {
    tileability: 'tileable',
    span_class: 'road_bridge',
    cultures: ['frostgate', 'ironvein'],
    biomes: ['road_network', 'alpine_snowline', 'basalt_gorge'],
    pier_support_id: 'sw_conn_harbor_seawall_buttress_segment',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
  },
  c9_cap_wb_canopy_lantern_bridge: {
    tileability: 'tileable',
    span_class: 'road_bridge',
    cultures: ['whitebirch'],
    biomes: ['silver_birch_woodland', 'temperate_forest'],
    pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },
  brg_copperanvil_riveted_iron_truss_bridge: {
    tileability: 'tileable',
    span_class: 'road_bridge',
    cultures: ['ironvein', 'frostgate'],
    biomes: ['basalt_gorge', 'cinder_steppe', 'alpine_snowline'],
    pier_support_id: 'bld_univ_slim_stone_bridge_pier',
    fallback_pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
  },
  brg_copperanvil_basalt_truss_bridge: {
    tileability: 'tileable',
    span_class: 'road_bridge',
    cultures: ['ironvein'],
    biomes: ['basalt_gorge', 'cinder_steppe'],
    pier_support_id: 'bld_univ_slim_stone_bridge_pier',
    fallback_pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
  },
  brg_morningstar_covered_timber_bridge: {
    tileability: 'tileable',
    span_class: 'covered_bridge',
    cultures: ['dawncrest'],
    biomes: ['temperate_meadow', 'steppe_canyon'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },
  c10_rdw_birch_carved_zigzag_bridge: {
    tileability: 'tileable',
    span_class: 'footbridge',
    cultures: ['whitebirch', 'neutral'],
    biomes: ['road_network', 'silver_birch_woodland', 'wetland_marsh'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },

  // ---- Single-Bay Arched / Suspension / Compact Bridges ----
  c1_settle_landmark_three_arch_stone_bridge: {
    tileability: 'single',
    span_class: 'road_bridge',
    cultures: ['dawncrest', 'greyharbor', 'neutral'],
    biomes: ['steppe_canyon', 'temperate_meadow', 'coastal_harbor'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },
  c10_rdw_bluestone_single_arch_bridge: {
    tileability: 'single',
    span_class: 'road_bridge',
    cultures: ['greyharbor', 'neutral'],
    biomes: ['road_network', 'coastal_harbor', 'temperate_meadow'],
    pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },
  c10_rdw_gorge_rope_plank_bridge: {
    tileability: 'single',
    span_class: 'road_bridge',
    cultures: ['frostgate'],
    biomes: ['road_network', 'alpine_snowline', 'highland_gorge'],
    pier_support_id: 'sw_conn_harbor_seawall_buttress_segment',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
  },
  trv_amber_canyon_redrock_rope_bridge: {
    tileability: 'single',
    span_class: 'road_bridge',
    cultures: ['ironvein', 'dawncrest'],
    biomes: ['steppe_canyon', 'amber_canyon'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
  },
  brg_desert_canyon_rope_suspension_span: {
    tileability: 'single',
    span_class: 'road_bridge',
    cultures: ['dawncrest', 'ironvein'],
    biomes: ['desert_canyon', 'steppe_canyon'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'lgt_desert_pierced_brass_lantern_post',
  },
  brg_emeraldbough_living_root_bridge: {
    tileability: 'single',
    span_class: 'road_bridge',
    cultures: ['whitebirch'],
    biomes: ['silver_birch_woodland', 'temperate_forest'],
    pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },
  brg_alpine_stone_cable_gorge_span: {
    tileability: 'single',
    span_class: 'road_bridge',
    cultures: ['frostgate'],
    biomes: ['alpine_snowline', 'highland_gorge'],
    pier_support_id: 'sw_conn_harbor_seawall_buttress_segment',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
  },
  brg_silverwoods_woven_root_arch_bridge: {
    tileability: 'single',
    span_class: 'road_bridge',
    cultures: ['whitebirch'],
    biomes: ['silver_birch_woodland', 'temperate_forest'],
    pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },
  mc_wild_plank_ravine_footbridge: {
    tileability: 'single',
    span_class: 'footbridge',
    cultures: ['neutral', 'greyharbor', 'frostgate', 'ironvein', 'dawncrest', 'whitebirch'],
    biomes: ['wilderness', 'temperate_forest', 'highland_gorge'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'mc_lit_roadside_milestone_lantern',
  },
  mc_wild_wooden_footbridge_culvert: {
    tileability: 'single',
    span_class: 'footbridge',
    cultures: ['neutral', 'greyharbor', 'frostgate', 'ironvein', 'dawncrest', 'whitebirch'],
    biomes: ['wilderness', 'road_network', 'temperate_meadow'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'mc_lit_roadside_milestone_lantern',
  },
  c10_rdw_ford_stepping_stone_bridge: {
    tileability: 'single',
    span_class: 'footbridge',
    cultures: ['neutral'],
    biomes: ['road_network', 'river_ford'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'u_sec_road_edge_milestone_kerb',
    bridgehead_lantern_id: 'c10_urb_bluestone_low_bollard',
  },

  // ---- Elevated Building-to-Building Skybridges ----
  c8_str_stone_arch_skybridge: {
    tileability: 'skybridge',
    span_class: 'skybridge',
    cultures: ['dawncrest', 'greyharbor', 'neutral'],
    biomes: ['urban_capital'],
    pier_support_id: 'mc_skybridge_bastion_pair',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },
  sw_conn_alley_timber_skybridge: {
    tileability: 'skybridge',
    span_class: 'skybridge',
    cultures: ['greyharbor', 'whitebirch', 'neutral'],
    biomes: ['urban_capital'],
    pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
  },
  sw_conn_alley_arch_bridge_single: {
    tileability: 'skybridge',
    span_class: 'skybridge',
    cultures: ['greyharbor', 'dawncrest', 'neutral'],
    biomes: ['urban_capital'],
    pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },

  // ---- Subterranean Delve Bridges ----
  sub_cinder_obsidian_chain_drawbridge: {
    tileability: 'subterranean',
    span_class: 'subterranean_bridge',
    cultures: ['ironvein'],
    biomes: ['subterranean_cinder', 'basalt_gorge'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
  },
  sub_drow_silkweb_suspension_bridge: {
    tileability: 'subterranean',
    span_class: 'subterranean_bridge',
    cultures: ['neutral'],
    biomes: ['subterranean_underdark'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
  },
  sub_karst_salt_arch_viaduct: {
    tileability: 'subterranean',
    span_class: 'subterranean_bridge',
    cultures: ['frostgate', 'neutral'],
    biomes: ['subterranean_karst'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
  },
  sub_udk_fungal_mycelium_arch_bridge: {
    tileability: 'subterranean',
    span_class: 'subterranean_bridge',
    cultures: ['whitebirch', 'neutral'],
    biomes: ['subterranean_underdark'],
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
  },

  // ---- Explicitly Excluded Ruins, Traps, Aqueduct Channels & Non-Span Landmarks ----
  c8_lnd_broken_bridge_ford: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['neutral'],
    biomes: ['ancient_ruins'],
    exclude_reason: 'broken_ruin_bridge',
  },
  c6_lab_broken_bridge_springpad: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['neutral'],
    biomes: ['deepwell_labyrinth'],
    exclude_reason: 'broken_ruin_puzzle_prop',
  },
  ruin_forest_broken_aqueduct_arch: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['whitebirch'],
    biomes: ['temperate_forest', 'ancient_ruins'],
    exclude_reason: 'broken_ruin_aqueduct',
  },
  c9_clu_severed_bridge_satchel: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['neutral'],
    biomes: ['ancient_ruins'],
    exclude_reason: 'clue_prop_not_bridge',
  },
  c11_trp_flip_abyss_trapbridge: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['neutral'],
    biomes: ['deepwell_labyrinth'],
    exclude_reason: 'dungeon_trap_prop',
  },
  c10_rdw_masonry_elevated_aqueduct: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['dawncrest'],
    biomes: ['road_network'],
    exclude_reason: 'water_aqueduct_channel',
  },
  mc06_double_tier_aqueduct_span: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['greyharbor'],
    biomes: ['urban_capital'],
    exclude_reason: 'water_aqueduct_channel',
  },
  run_meadow_imperial_aqueduct_span: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['dawncrest'],
    biomes: ['temperate_meadow', 'ancient_ruins'],
    exclude_reason: 'water_aqueduct_ruin',
  },
  mc_colossal_aqueduct_gate_bridge: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['greyharbor'],
    biomes: ['urban_capital'],
    exclude_reason: 'bespoke_capital_landmark_complex',
  },
  l14_southeast_hillside_aqueduct_east: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['greyharbor'],
    biomes: ['urban_capital'],
    exclude_reason: 'bespoke_capital_landmark_complex',
  },
  c1_biome_clockwork_ruststone_aqueduct_gorge: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['ironvein'],
    biomes: ['basalt_gorge'],
    exclude_reason: 'biome_wonder_setpiece',
  },
  c9_fpt_airship_mooring_bridge: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['greyharbor'],
    biomes: ['coastal_harbor'],
    exclude_reason: 'airship_dock_complex',
  },
  c8_dwb_mech_cable_drawbridge_pier: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['frostgate'],
    biomes: ['alpine_snowline'],
    exclude_reason: 'mechanical_drawbridge_landmark',
  },
  c1_prem_bridgehead_stone_general_shop: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['greyharbor'],
    biomes: ['urban_capital'],
    exclude_reason: 'building_not_span',
  },
  c5_civ_bridgehead_customs_guardhouse: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['greyharbor'],
    biomes: ['urban_capital'],
    exclude_reason: 'building_not_span',
  },
  c6_enc_bridge_toll_post: {
    tileability: 'not_a_span',
    span_class: 'not_a_span',
    cultures: ['neutral'],
    biomes: ['road_network'],
    exclude_reason: 'toll_prop_not_span',
  },
};

const PIER_SUPPORT_CURATION = [
  {
    glb_id: 'bld_univ_slim_stone_bridge_pier',
    cultures: ['ironvein', 'frostgate', 'greyharbor', 'dawncrest', 'whitebirch', 'neutral'],
    biomes: ['alpine_snowline', 'basalt_gorge', 'cinder_steppe', 'road_network', 'temperate_meadow', 'urban_capital'],
    tier: 'standard',
  },
  {
    glb_id: 'c10_run_ancient_aqueduct_pier',
    cultures: ['neutral', 'ironvein', 'dawncrest', 'whitebirch'],
    biomes: ['ancient_ruins', 'basalt_gorge', 'steppe_canyon', 'temperate_meadow'],
    tier: 'standard',
  },
  {
    glb_id: 'sw_conn_arcade_corner_pier_chamfer',
    cultures: ['greyharbor', 'dawncrest', 'whitebirch', 'neutral'],
    biomes: ['urban_capital', 'coastal_harbor', 'silver_birch_woodland'],
    tier: 'standard',
  },
  {
    glb_id: 'sw_conn_harbor_seawall_buttress_segment',
    cultures: ['frostgate', 'greyharbor', 'ironvein'],
    biomes: ['coastal_harbor', 'alpine_snowline', 'basalt_gorge'],
    tier: 'standard',
  },
  {
    glb_id: 'mc_skybridge_bastion_pair',
    cultures: ['greyharbor', 'dawncrest', 'neutral'],
    biomes: ['urban_capital'],
    tier: 'bastion',
  },
  {
    glb_id: 'fort_greyharbor_sea_wall_bastion',
    cultures: ['greyharbor'],
    biomes: ['coastal_harbor'],
    tier: 'bastion',
  },
  {
    glb_id: 'wal_ironthorn_blackstone_bastion_wall',
    cultures: ['frostgate', 'ironvein'],
    biomes: ['alpine_snowline', 'basalt_gorge'],
    tier: 'bastion',
  },
];

const ABUTMENT_WING_CURATION = [
  {
    glb_id: 'sw_conn_sloped_ramp_parapet_stone',
    cultures: ['greyharbor', 'frostgate', 'neutral'],
    biomes: ['urban_capital', 'coastal_harbor', 'alpine_snowline'],
    role: 'wing_wall',
  },
  {
    glb_id: 'sw_conn_sloped_retaining_wall_stepped',
    cultures: ['ironvein', 'dawncrest', 'whitebirch', 'neutral'],
    biomes: ['steppe_canyon', 'basalt_gorge', 'temperate_meadow', 'silver_birch_woodland'],
    role: 'wing_wall',
  },
  {
    glb_id: 'fnd_edge_stone_buttress_footing_corner',
    cultures: ['greyharbor', 'frostgate', 'ironvein', 'dawncrest', 'whitebirch', 'neutral'],
    biomes: ['urban_capital', 'road_network'],
    role: 'buttress_corner',
  },
  {
    glb_id: 'u_sec_road_edge_milestone_kerb',
    cultures: ['neutral', 'greyharbor', 'dawncrest'],
    biomes: ['road_network', 'urban_capital'],
    role: 'approach_kerb',
  },
];

const BRIDGEHEAD_LANTERN_CURATION = [
  {
    glb_id: 'mc_lit_bridge_parapet_stone_lamp',
    cultures: ['greyharbor', 'dawncrest', 'whitebirch', 'neutral'],
    biomes: ['urban_capital', 'coastal_harbor', 'temperate_meadow', 'silver_birch_woodland'],
    role: 'lantern_pier',
  },
  {
    glb_id: 'u_sec_canal_parapet_endcap_lantern',
    cultures: ['ironvein', 'frostgate', 'greyharbor'],
    biomes: ['urban_capital', 'basalt_gorge', 'alpine_snowline'],
    role: 'lantern_pier',
  },
  {
    glb_id: 'mc_lit_harbor_stone_bollard_lamp',
    cultures: ['greyharbor'],
    biomes: ['coastal_harbor'],
    role: 'lantern_pier',
  },
  {
    glb_id: 'mc_lit_roadside_milestone_lantern',
    cultures: ['neutral', 'dawncrest', 'whitebirch'],
    biomes: ['road_network', 'wilderness'],
    role: 'lantern_pier',
  },
  {
    glb_id: 'lgt_frostgate_blueflame_torch_pillar',
    cultures: ['frostgate'],
    biomes: ['alpine_snowline'],
    role: 'lantern_pier',
  },
  {
    glb_id: 'lgt_desert_pierced_brass_lantern_post',
    cultures: ['dawncrest', 'ironvein'],
    biomes: ['steppe_canyon', 'desert_canyon'],
    role: 'lantern_pier',
  },
  {
    glb_id: 'c10_urb_bluestone_low_bollard',
    cultures: ['greyharbor', 'neutral'],
    biomes: ['urban_street', 'road_network'],
    role: 'bollard',
  },
  {
    glb_id: 'u_sec_curb_bollard_iron_pair',
    cultures: ['ironvein', 'frostgate', 'neutral'],
    biomes: ['urban_capital', 'road_network'],
    role: 'bollard',
  },
];

const CULTURE_STYLE_DEFAULTS = {
  greyharbor: {
    bridge_style: 'coastal_vault_balustrade',
    pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
    covered_span_id: 'c10_rdw_twinpier_covered_bridge',
  },
  frostgate: {
    bridge_style: 'alpine_timber_brazier',
    pier_support_id: 'sw_conn_harbor_seawall_buttress_segment',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
    covered_span_id: 'c10_rdw_gorge_rope_plank_bridge',
  },
  ironvein: {
    bridge_style: 'forge_bronze_truss',
    pier_support_id: 'bld_univ_slim_stone_bridge_pier',
    fallback_pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'u_sec_canal_parapet_endcap_lantern',
    covered_span_id: 'c10_rdw_redbrick_twin_arch_bridge',
  },
  dawncrest: {
    bridge_style: 'sunspire_travertine_balustrade',
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
    covered_span_id: 'brg_morningstar_covered_timber_bridge',
  },
  whitebirch: {
    bridge_style: 'silverwood_timber_arch',
    pier_support_id: 'sw_conn_arcade_corner_pier_chamfer',
    abutment_wing_id: 'sw_conn_sloped_retaining_wall_stepped',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
    covered_span_id: 'c9_cap_wb_canopy_lantern_bridge',
  },
  neutral: {
    bridge_style: 'stone_vault_balustrade',
    pier_support_id: 'c10_run_ancient_aqueduct_pier',
    abutment_wing_id: 'sw_conn_sloped_ramp_parapet_stone',
    bridgehead_lantern_id: 'mc_lit_bridge_parapet_stone_lamp',
    covered_span_id: 'c10_rdw_twinpier_covered_bridge',
  },
};

function buildCatalogDocument(catalogDir) {
  const regPath = path.join(REPO_ROOT, REGISTRY_REL);
  const regById = new Map();
  if (fs.existsSync(regPath)) {
    const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
    for (const e of reg.entries || []) {
      if (e && e.id) regById.set(e.id, e);
    }
  }

  let fallbackNeutralId = 'mc05_three_arch_stone_bridge';
  const tuningPath = path.join(REPO_ROOT, TUNING_REL);
  if (fs.existsSync(tuningPath)) {
    const tuning = JSON.parse(fs.readFileSync(tuningPath, 'utf8'));
    if (tuning?.spans?.fallback_neutral_span_id) {
      fallbackNeutralId = String(tuning.spans.fallback_neutral_span_id);
    }
  }

  // Scan every bridge/viaduct/aqueduct GLB in catalogDir to guarantee zero missed assets.
  const allGlbs = fs
    .readdirSync(catalogDir)
    .filter((f) => f.endsWith('.glb'))
    .map((f) => f.replace(/\.glb$/, ''))
    .sort();
  const glbSet = new Set(allGlbs);

  const supportIds = new Set([
    ...PIER_SUPPORT_CURATION.map((x) => x.glb_id),
    ...ABUTMENT_WING_CURATION.map((x) => x.glb_id),
    ...BRIDGEHEAD_LANTERN_CURATION.map((x) => x.glb_id),
  ]);

  const bridgeRe = /(^brg_|bridge|viaduct|aqueduct|skybridge|footbridge|drawbridge|trapbridge)/i;
  const discoveredBridgeIds = allGlbs.filter((id) => bridgeRe.test(id) && !supportIds.has(id));
  for (const id of Object.keys(BRIDGE_CURATION)) {
    if (!glbSet.has(id)) {
      throw new Error(`Curated bridge GLB missing from catalog: ${id}`);
    }
    if (!discoveredBridgeIds.includes(id)) {
      discoveredBridgeIds.push(id);
    }
  }
  discoveredBridgeIds.sort();

  const entries = [];
  for (const id of discoveredBridgeIds) {
    const glbPath = path.join(catalogDir, `${id}.glb`);
    const geom = readGlbGeometry(glbPath);
    const cur = BRIDGE_CURATION[id] || {
      tileability: 'not_a_span',
      span_class: 'not_a_span',
      cultures: ['neutral'],
      biomes: [],
      exclude_reason: 'unclassified_bridge_candidate',
    };
    const regEntry = regById.get(id) || {};
    const biomes = [...new Set([...(cur.biomes || []), ...(regEntry.biome ? [regEntry.biome] : [])])].sort();
    const entry = {
      glb_id: id,
      cultures: cur.cultures,
      biomes,
      span_class: cur.span_class,
      tileability: cur.tileability,
      native_length_m: geom.native_length_m,
      native_width_m: geom.native_width_m,
      native_height_m: geom.native_height_m,
      deck_top_y_m: geom.deck_top_y_m,
      pier_base_y_m: geom.pier_base_y_m,
      arch_hump_m: geom.arch_hump_m,
      swap_xz: geom.swap_xz,
      lod_mesh_count: geom.lod_mesh_count,
      lod0_surface_count: geom.lod0_surface_count,
    };
    if (cur.pier_support_id) entry.pier_support_id = cur.pier_support_id;
    if (cur.abutment_wing_id) entry.abutment_wing_id = cur.abutment_wing_id;
    if (cur.bridgehead_lantern_id) entry.bridgehead_lantern_id = cur.bridgehead_lantern_id;
    if (cur.exclude_reason) entry.exclude_reason = cur.exclude_reason;
    entries.push(entry);
  }

  const measureSupportList = (list, extraFields) =>
    list.map((spec) => {
      const glbPath = path.join(catalogDir, `${spec.glb_id}.glb`);
      if (!fs.existsSync(glbPath)) {
        throw new Error(`Support GLB missing from catalog: ${spec.glb_id}`);
      }
      const geom = readGlbGeometry(glbPath);
      const regEntry = regById.get(spec.glb_id) || {};
      const biomes = [...new Set([...(spec.biomes || []), ...(regEntry.biome ? [regEntry.biome] : [])])].sort();
      const out = {
        glb_id: spec.glb_id,
        cultures: spec.cultures,
        biomes,
        native_length_m: geom.native_length_m,
        native_width_m: geom.native_width_m,
        native_height_m: geom.native_height_m,
        pier_base_y_m: geom.pier_base_y_m,
        footprint_xz_m: [geom.native_length_m, geom.native_width_m],
        swap_xz: geom.swap_xz,
        lod_mesh_count: geom.lod_mesh_count,
        lod0_surface_count: geom.lod0_surface_count,
      };
      for (const k of extraFields) {
        if (spec[k] !== undefined) out[k] = spec[k];
      }
      return out;
    });

  const pierSupports = measureSupportList(PIER_SUPPORT_CURATION, ['tier']);
  const abutmentWings = measureSupportList(ABUTMENT_WING_CURATION, ['role']);
  const bridgeheadLanternPiers = measureSupportList(BRIDGEHEAD_LANTERN_CURATION, ['role']);

  const counts = {
    total_bridge_entries: entries.length,
    tileable: entries.filter((e) => e.tileability === 'tileable').length,
    single: entries.filter((e) => e.tileability === 'single').length,
    skybridge: entries.filter((e) => e.tileability === 'skybridge').length,
    subterranean: entries.filter((e) => e.tileability === 'subterranean').length,
    not_a_span: entries.filter((e) => e.tileability === 'not_a_span').length,
    pier_supports: pierSupports.length,
    abutment_wings: abutmentWings.length,
    bridgehead_lantern_piers: bridgeheadLanternPiers.length,
  };

  return {
    schema_version: 'span_catalog_v1',
    generated_by: 'scripts/engineering/measure-span-catalog.mjs',
    status: 'measured',
    fallback_neutral_span_id: fallbackNeutralId,
    summary: counts,
    culture_defaults: CULTURE_STYLE_DEFAULTS,
    entries,
    pier_supports: pierSupports,
    abutment_wings: abutmentWings,
    bridgehead_lantern_piers: bridgeheadLanternPiers,
  };
}

function validateDocument(doc) {
  const errors = [];
  if (!doc || typeof doc !== 'object') {
    return ['Catalog root must be a JSON object'];
  }
  if (doc.schema_version !== 'span_catalog_v1') {
    errors.push(`Unexpected schema_version: ${doc.schema_version}`);
  }
  if (doc.status !== 'measured') {
    errors.push(`Catalog status must be "measured", got "${doc.status}"`);
  }
  const entries = Array.isArray(doc.entries) ? doc.entries : [];
  if (entries.length < 25) {
    errors.push(`Expected >= 25 classified bridge entries, got ${entries.length}`);
  }
  const allowedTile = new Set(['tileable', 'single', 'skybridge', 'subterranean', 'not_a_span']);
  const byId = new Map();
  for (const e of entries) {
    if (!e.glb_id) errors.push('Entry missing glb_id');
    byId.set(e.glb_id, e);
    if (!allowedTile.has(e.tileability)) {
      errors.push(`Invalid tileability "${e.tileability}" on ${e.glb_id}`);
    }
    if (!(e.native_length_m > 0 && e.native_width_m > 0 && e.native_height_m > 0)) {
      errors.push(`Invalid measured bounds on ${e.glb_id}`);
    }
  }
  if (!byId.has(doc.fallback_neutral_span_id)) {
    errors.push(`fallback_neutral_span_id "${doc.fallback_neutral_span_id}" missing from entries`);
  }
  const requiredCultures = ['greyharbor', 'frostgate', 'ironvein', 'dawncrest', 'whitebirch', 'neutral'];
  for (const c of requiredCultures) {
    const hasTileable = entries.some(
      (e) => e.tileability === 'tileable' && Array.isArray(e.cultures) && e.cultures.includes(c)
    );
    if (!hasTileable) {
      errors.push(`Culture "${c}" has zero tileable bridge GLBs`);
    }
  }
  if (!Array.isArray(doc.pier_supports) || doc.pier_supports.length < 4) {
    errors.push('Expected >= 4 sculpted pier_supports');
  }
  if (!Array.isArray(doc.abutment_wings) || doc.abutment_wings.length < 2) {
    errors.push('Expected >= 2 sculpted abutment_wings');
  }
  if (!Array.isArray(doc.bridgehead_lantern_piers) || doc.bridgehead_lantern_piers.length < 4) {
    errors.push('Expected >= 4 sculpted bridgehead_lantern_piers');
  }
  return errors;
}

function main() {
  const { values } = parseArgs({
    options: {
      write: { type: 'boolean' },
      check: { type: 'boolean' },
      json: { type: 'boolean' },
      'catalog-dir': { type: 'string' },
      help: { type: 'boolean' },
    },
  });

  if (values.help) {
    console.log(
      'Usage: node scripts/engineering/measure-span-catalog.mjs [--write] [--check] [--catalog-dir <path>] [--json]'
    );
    return;
  }

  const canonicalAbs = path.join(REPO_ROOT, CANONICAL_CATALOG_REL);
  const mirrorAbs = path.join(REPO_ROOT, MIRROR_CATALOG_REL);
  const catalogDir = resolveCatalogDir(values['catalog-dir']);

  if (values.check) {
    const errors = [];
    if (!fs.existsSync(canonicalAbs)) errors.push(`Missing ${CANONICAL_CATALOG_REL}`);
    if (!fs.existsSync(mirrorAbs)) errors.push(`Missing ${MIRROR_CATALOG_REL}`);

    let canonicalText = '';
    let mirrorText = '';
    if (errors.length === 0) {
      canonicalText = fs.readFileSync(canonicalAbs, 'utf8');
      mirrorText = fs.readFileSync(mirrorAbs, 'utf8');
      if (canonicalText !== mirrorText) {
        errors.push(`Mirror drift: ${MIRROR_CATALOG_REL} is not byte-identical to ${CANONICAL_CATALOG_REL}`);
      }
      const parsed = JSON.parse(canonicalText);
      errors.push(...validateDocument(parsed));

      if (catalogDir) {
        const expected = `${JSON.stringify(buildCatalogDocument(catalogDir), null, 2)}\n`;
        if (canonicalText !== expected) {
          errors.push(`Measurement drift: ${CANONICAL_CATALOG_REL} differs from live GLB scan in ${catalogDir}`);
        }
      }
    }

    const report = {
      ok: errors.length === 0,
      mode: 'check',
      catalogDir: catalogDir || null,
      canonical: CANONICAL_CATALOG_REL,
      mirror: MIRROR_CATALOG_REL,
      errors,
    };
    if (values.json) {
      console.log(JSON.stringify(report, null, 2));
    } else if (report.ok) {
      const parsed = JSON.parse(canonicalText);
      console.log(
        `[PASS] span_catalog.v1.json verified (${parsed.summary.total_bridge_entries} bridges: ` +
          `${parsed.summary.tileable} tileable, ${parsed.summary.single} single, ` +
          `${parsed.summary.skybridge} skybridge, ${parsed.summary.subterranean} subterranean, ` +
          `${parsed.summary.not_a_span} not_a_span; ${parsed.summary.pier_supports} piers, ` +
          `${parsed.summary.abutment_wings} wings, ${parsed.summary.bridgehead_lantern_piers} lanterns; mirror byte-identical)`
      );
    } else {
      console.error('[FAIL] measure-span-catalog --check:');
      for (const err of errors) console.error(`  - ${err}`);
    }
    process.exitCode = report.ok ? 0 : 1;
    return;
  }

  if (!catalogDir) {
    console.error('Error: Could not locate godot/assets/catalog with .glb files. Pass --catalog-dir <path>.');
    process.exitCode = 1;
    return;
  }

  const doc = buildCatalogDocument(catalogDir);
  const errs = validateDocument(doc);
  if (errs.length > 0) {
    console.error('Validation failed on measured catalog:');
    for (const e of errs) console.error(`  - ${e}`);
    process.exitCode = 1;
    return;
  }

  const serialized = `${JSON.stringify(doc, null, 2)}\n`;
  fs.mkdirSync(path.dirname(canonicalAbs), { recursive: true });
  fs.mkdirSync(path.dirname(mirrorAbs), { recursive: true });
  fs.writeFileSync(canonicalAbs, serialized, 'utf8');
  fs.writeFileSync(mirrorAbs, serialized, 'utf8');

  if (values.json) {
    console.log(JSON.stringify({ ok: true, catalogDir, summary: doc.summary }, null, 2));
  } else {
    console.log(
      `Wrote ${CANONICAL_CATALOG_REL} and ${MIRROR_CATALOG_REL} (${serialized.length} bytes): ` +
        `${doc.summary.total_bridge_entries} bridges (${doc.summary.tileable} tileable, ${doc.summary.single} single, ` +
        `${doc.summary.skybridge} skybridge, ${doc.summary.subterranean} subterranean, ${doc.summary.not_a_span} not_a_span), ` +
        `${doc.summary.pier_supports} piers, ${doc.summary.abutment_wings} wings, ${doc.summary.bridgehead_lantern_piers} lanterns.`
    );
  }
}

main();
