#!/usr/bin/env node
/**
 * @file scripts/export/extract-prop-surface-index.mjs
 * WP-PROP-02: Offline Sidecar Surface & Placement Metadata Extractor.
 *
 * Reads `godot/data/full_catalog_registry.json` and sidecars for the active mesh
 * manifest (with `--catalog-dir` and automatic main-worktree fallback)
 * and emits deterministic `godot/data/prop_surface_index.json`.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasArtifactHeader } from './world-bake/artifacts.mjs';
import { WORLD_GLB_ROUTE } from './world-bake/routes.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_REGISTRY_PATH = path.join(
  REPO_ROOT,
  'godot',
  'data',
  'full_catalog_registry.json'
);
export const DEFAULT_CATALOG_DIR = path.join(
  REPO_ROOT,
  'godot',
  'assets',
  'catalog'
);
export const DEFAULT_OUT_PATH = path.join(
  REPO_ROOT,
  'godot',
  'data',
  'prop_surface_index.json'
);
export const SURFACE_INDEX_SCHEMA_VERSION = 1;
export const SURFACE_INSET_MARGIN_M = 0.08;
export const FLAT_TOP_DEFAULT_CLEARANCE_H_M = 0.85;
const BAKE_MANIFEST_FILENAME = 'catalog_manifest.json';

const EMOJI_RE = /\p{Extended_Pictographic}/gu;

/**
 * Verified unbaked catalog entries whose source asset definitions include built-in
 * seating sockets/ports around a table or multi-piece set (prevents double-spawning
 * chairs even before their `.meta.json` sidecar is baked).
 */
export const VERIFIED_UNBAKED_INTEGRATED_SEATING_IDS = Object.freeze(
  new Set([
    'c3_sk_furn_madder_carpet_low_feast_table',
  ])
);

const STANDALONE_SEAT_RE =
  /(?:rocking_chair|alley_bench|seaview_bench|traveler_bench|boot_bench|divan|hammock|daybed|wood_swing|_chair$|_stool$|_bench$)/i;

const TABLE_OR_SET_RE =
  /(?:table|desk|booth|cafe|workbench|tinker|kitbox|drying_rack|banquet|feast)/i;

const FLAT_TOP_FORBIDDEN_SLOTS = new Set([
  'cooking_hearth',
  'bed_rest',
  'lighting',
  'pet_bed',
  'full_body_armor',
]);

const FLAT_TOP_FORBIDDEN_ID_RE =
  /(?:hearth|oven|forge|stove|brazier|bed|bunk|cot|divan|hammock|chair|stool|rocking|swing|lamp|lantern|sconce|chandelier|candelab|slanted|stall|awning|canopy|banner|arch|ladder|gong|bollard|drain|planter|basket|hamper|well|basin|fountain|trough|vat|bucket|cask|barrel|sack|fence|gate|signpost|hoist|cart|wagon|barrow|firewood|boulder|outcrop|cairn|rug|mat|screen|rack|stand|vitrine|frame|clock|clepsydra|board|pillar|post|drying|quern|tinker|footrest|kitbox|bin|yoke|tapest|hero_|fp_|shrine|bell|sluice|cistern|pump|flume|dock|henhouse|turntable|float|sled|aerostat|gig|orecart|ferry|skiff|barge|mirror|vanity|washbasin|crusher|sawmill|churn|beehive|fish_tub|fish_creel|sloped|hatch|drop_plate|sundial|dry_hold|water_bench)/i;

const FLAT_TOP_ALLOWED_SLOTS = new Set([
  'dining_table',
  'counter',
  'storage_chest',
  'workbench_anvil',
]);

// With no authored slot, only a terminal object noun can describe the host.
// A name such as "treasure_chest_hermit_mimic" does not imply a flat lid.
const FLAT_TOP_POSITIVE_ID_RE =
  /_(?:table|desk|counter|chest|altar|pedestal|pallet|crate|scale_bench|planing_bench|drawbench|inlay_bench|candle_bench|vials_bench)$/i;

const DEFAULT_FLAT_TOP_ACCEPTS = Object.freeze([
  'bowl',
  'book',
  'curio_item',
  'lantern',
  'mug',
  'plate',
  'scroll',
  'small_item',
]);

function asciiCompare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function round4(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return 0;
  const r = Math.round(num * 10000) / 10000;
  return Object.is(r, -0) ? 0 : r;
}

function sanitizeStr(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(/ \u00b7 /g, ' - ')
    .replace(EMOJI_RE, '')
    .trim();
}

function hasBakeManifest(catalogDir) {
  return fs.existsSync(path.join(catalogDir, BAKE_MANIFEST_FILENAME));
}

/**
 * Resolves the catalog directory when `--catalog-dir` is not explicitly provided:
 * prefers repo-local `godot/assets/catalog`, then falls back to `SEED_CATALOG_DIR`
 * or the main git checkout's `godot/assets/catalog` when inside a git worktree.
 */
export function resolveCatalogDir(explicitCatalogDir = null, repoRoot = REPO_ROOT) {
  if (explicitCatalogDir) {
    return path.resolve(explicitCatalogDir);
  }
  const localDefault = path.join(repoRoot, 'godot', 'assets', 'catalog');
  if (hasBakeManifest(localDefault)) {
    return localDefault;
  }
  if (process.env.SEED_CATALOG_DIR) {
    const envDir = path.resolve(process.env.SEED_CATALOG_DIR);
    if (hasBakeManifest(envDir)) {
      return envDir;
    }
  }
  const gitMarker = path.join(repoRoot, '.git');
  if (fs.existsSync(gitMarker) && fs.statSync(gitMarker).isFile()) {
    const raw = fs.readFileSync(gitMarker, 'utf8').trim();
    const match = raw.match(/^gitdir:\s*(.+)$/);
    if (match) {
      const gitDir = path.resolve(repoRoot, match[1].trim());
      const commonDirFile = path.join(gitDir, 'commondir');
      if (fs.existsSync(commonDirFile)) {
        const commonRel = fs.readFileSync(commonDirFile, 'utf8').trim();
        const commonGitDir = path.resolve(gitDir, commonRel);
        const mainRepoRoot = path.dirname(commonGitDir);
        const mainCatalog = path.join(mainRepoRoot, 'godot', 'assets', 'catalog');
        if (hasBakeManifest(mainCatalog)) {
          return mainCatalog;
        }
      }
    }
  }
  return localDefault;
}

function loadManifestEntries(catalogDir) {
  if (!hasBakeManifest(catalogDir)) return {};
  const manifestPath = path.join(catalogDir, BAKE_MANIFEST_FILENAME);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (manifest?.schemaVersion !== 1 || !manifest.entries || typeof manifest.entries !== 'object' ||
      Array.isArray(manifest.entries)) {
    throw new Error(`Invalid catalog manifest: ${manifestPath}`);
  }
  return manifest.entries;
}

function readBakedMetadata(catalogDir, entry, manifestEntries) {
  const { id, packId, category } = entry;
  if (entry.worldBakeRoute !== WORLD_GLB_ROUTE || !/^[a-z0-9_]+$/.test(id) ||
      !Object.hasOwn(manifestEntries, id)) return null;
  const manifestEntry = manifestEntries[id];
  if (manifestEntry?.id !== id || manifestEntry.packId !== packId || manifestEntry.category !== category ||
      entry.glbRelPath !== `res://assets/catalog/${id}.glb` ||
      entry.metaRelPath !== `res://assets/catalog/${id}.meta.json` ||
      manifestEntry.glbPath !== entry.glbRelPath || manifestEntry.metaPath !== entry.metaRelPath) return null;

  const glbPath = path.join(catalogDir, `${id}.glb`);
  const metaPath = path.join(catalogDir, `${id}.meta.json`);
  if (!fs.statSync(metaPath, { throwIfNoEntry: false })?.isFile() ||
      !hasArtifactHeader(glbPath, 'glb')) return null;
  const raw = fs.readFileSync(metaPath, 'utf8');
  const meta = JSON.parse(raw);
  if (meta?.entryId !== id || meta.packId !== packId || meta.category !== category ||
      meta.stats?.glbBytes !== fs.statSync(glbPath).size) return null;
  return { meta, metaSha256: crypto.createHash('sha256').update(raw, 'utf8').digest('hex') };
}

function readVec3(raw) {
  if (!raw) return null;
  if (Array.isArray(raw) && raw.length >= 3) {
    const x = Number(raw[0]);
    const y = Number(raw[1]);
    const z = Number(raw[2]);
    if ([x, y, z].every(Number.isFinite)) {
      return [round4(x), round4(y), round4(z)];
    }
    return null;
  }
  if (typeof raw === 'object') {
    const x = Number(raw.x);
    const y = Number(raw.y);
    const z = Number(raw.z);
    if ([x, y, z].every(Number.isFinite)) {
      return [round4(x), round4(y), round4(z)];
    }
  }
  return null;
}

function extractBounds(regEntry, meta) {
  const bMin = readVec3(meta?.bounds?.min);
  const bMax = readVec3(meta?.bounds?.max);
  if (bMin && bMax) {
    const bSize = readVec3(meta?.bounds?.size) || [
      round4(Math.max(0, bMax[0] - bMin[0])),
      round4(Math.max(0, bMax[1] - bMin[1])),
      round4(Math.max(0, bMax[2] - bMin[2])),
    ];
    return {
      bounds_m: bSize,
      bounds_min: bMin,
      bounds_max: bMax,
    };
  }
  const bm = Array.isArray(regEntry.boundsM) && regEntry.boundsM.length === 3
    ? regEntry.boundsM.map((v) => round4(Math.max(0, Number(v) || 0)))
    : [0, 0, 0];
  return {
    bounds_m: bm,
    bounds_min: [round4(-bm[0] * 0.5), 0, round4(-bm[2] * 0.5)],
    bounds_max: [round4(bm[0] * 0.5), round4(bm[1]), round4(bm[2] * 0.5)],
  };
}

function extractYawFromLocal(localObj, contactPos) {
  if (!localObj || typeof localObj !== 'object') return 0;
  for (const key of ['yaw', 'yawRad', 'facingYaw', 'facingRad']) {
    if (Number.isFinite(Number(localObj[key]))) {
      return round4(Number(localObj[key]));
    }
  }
  const q = localObj.rotation;
  if (q && typeof q === 'object') {
    const x = Number(q.x) || 0;
    const y = Number(q.y) || 0;
    const z = Number(q.z) || 0;
    const w = Number.isFinite(Number(q.w)) ? Number(q.w) : 1;
    const sinyCosp = 2 * (w * y + x * z);
    const cosyCosp = 1 - 2 * (y * y + z * z);
    return round4(Math.atan2(sinyCosp, cosyCosp));
  }
  const appPos = readVec3(localObj.position);
  if (appPos && contactPos) {
    const dx = contactPos[0] - appPos[0];
    const dz = contactPos[2] - appPos[2];
    if (Math.hypot(dx, dz) > 1e-4) {
      return round4(Math.atan2(dx, dz));
    }
  }
  return 0;
}

function extractApproachSockets(meta) {
  const rawList = Array.isArray(meta?.interactionSockets) ? meta.interactionSockets : [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < rawList.length; i += 1) {
    const sock = rawList[i];
    if (!sock || typeof sock !== 'object') continue;
    const approach = sock.approachLocal;
    const pos = readVec3(approach?.position);
    if (!pos) continue;
    const contactPos = readVec3(sock.contactLocal?.position);
    const rawId = sanitizeStr(sock.id || `socket_${i}`);
    let id = rawId || `socket_${i}`;
    if (seen.has(id)) {
      id = `${id}_${i}`;
    }
    seen.add(id);
    const yaw = extractYawFromLocal(approach, contactPos);
    const role = sanitizeStr(
      sock.role || sock.socketRole || sock.action || sock.actionId || ''
    );
    const radiusRaw = Number(sock.approachRadius);
    const approachRadiusM =
      Number.isFinite(radiusRaw) && radiusRaw > 0 ? round4(radiusRaw) : 0.65;
    out.push({
      id,
      pos,
      yaw,
      role,
      approach_radius_m: approachRadiusM,
    });
  }
  out.sort((a, b) => asciiCompare(a.id, b.id));
  return out;
}

function extractAtomicSurfaces(meta) {
  const ports = Array.isArray(meta?.atomicSpec?.ports) ? meta.atomicSpec.ports : [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < ports.length; i += 1) {
    const port = ports[i];
    if (!port || typeof port !== 'object') continue;
    const kind = sanitizeStr(port.kind).toLowerCase();
    if (kind !== 'surface' && kind !== 'display') continue;
    const at = readVec3(port.at);
    const clearanceM = readVec3(port.clearanceM);
    if (!at || !clearanceM) continue;
    if (clearanceM[0] <= 0 || clearanceM[1] <= 0 || clearanceM[2] <= 0) continue;
    let portId = sanitizeStr(port.id || `${kind}_${i}`);
    if (seen.has(portId)) {
      portId = `${portId}_${i}`;
    }
    seen.add(portId);
    const accepts = Array.isArray(port.accepts)
      ? [...new Set(port.accepts.map(sanitizeStr).filter(Boolean))].sort(asciiCompare)
      : [];
    out.push({
      port_id: portId,
      kind,
      at,
      clearance_m: clearanceM,
      accepts,
    });
  }
  out.sort((a, b) => asciiCompare(a.port_id, b.port_id));
  return out;
}

function detectIntegratedSeating(regEntry, meta) {
  if (regEntry.worldBakeRoute && regEntry.worldBakeRoute !== WORLD_GLB_ROUTE) return false;
  const id = regEntry.id;
  if (STANDALONE_SEAT_RE.test(id)) {
    return false;
  }
  if (VERIFIED_UNBAKED_INTEGRATED_SEATING_IDS.has(id)) {
    return true;
  }
  if (meta) {
    const ports = Array.isArray(meta?.atomicSpec?.ports) ? meta.atomicSpec.ports : [];
    const seatPorts = ports.filter((p) => sanitizeStr(p?.kind).toLowerCase() === 'seat');
    if (seatPorts.length === 0) return false;
    if (regEntry.slot === 'dining_table' || TABLE_OR_SET_RE.test(id)) {
      return true;
    }
    return false;
  }
  return /(?:bench_table|table_set|cafe_table_set|booth_table|low_feast_table)/i.test(id);
}

function canUseFlatTopFallback(regEntry, bounds, hasFluidContainers) {
  if (regEntry.worldBakeRoute && regEntry.worldBakeRoute !== WORLD_GLB_ROUTE) return false;
  if (hasFluidContainers) return false;
  if (FLAT_TOP_FORBIDDEN_SLOTS.has(regEntry.slot)) return false;
  if (FLAT_TOP_FORBIDDEN_ID_RE.test(regEntry.id)) return false;
  const [w, h, d] = bounds.bounds_m;
  if (w < 0.45 || d < 0.45) return false;
  if (h < 0.35 || h > 1.35) return false;
  const usableW = round4(w - 2 * SURFACE_INSET_MARGIN_M);
  const usableD = round4(d - 2 * SURFACE_INSET_MARGIN_M);
  if (usableW < 0.28 || usableD < 0.28) return false;
  if (FLAT_TOP_ALLOWED_SLOTS.has(regEntry.slot) || FLAT_TOP_POSITIVE_ID_RE.test(regEntry.id)) {
    return true;
  }
  return false;
}

function buildFlatTopFallbackSurface(bounds) {
  const cx = round4((bounds.bounds_min[0] + bounds.bounds_max[0]) * 0.5);
  const cz = round4((bounds.bounds_min[2] + bounds.bounds_max[2]) * 0.5);
  const topY = round4(bounds.bounds_max[1]);
  const usableW = round4(Math.max(0, bounds.bounds_m[0] - 2 * SURFACE_INSET_MARGIN_M));
  const usableD = round4(Math.max(0, bounds.bounds_m[2] - 2 * SURFACE_INSET_MARGIN_M));
  return {
    port_id: 'flat_top_fallback',
    kind: 'surface',
    at: [cx, topY, cz],
    clearance_m: [usableW, FLAT_TOP_DEFAULT_CLEARANCE_H_M, usableD],
    accepts: [...DEFAULT_FLAT_TOP_ACCEPTS],
  };
}

function extractFluidInfo(regEntry, meta) {
  const containers = Array.isArray(meta?.fluidContainers) ? meta.fluidContainers : [];
  const sources = Array.isArray(meta?.fluidSources) ? meta.fluidSources : [];
  const hasWaterPort = Array.isArray(meta?.atomicSpec?.ports)
    ? meta.atomicSpec.ports.some((p) => sanitizeStr(p?.kind).toLowerCase() === 'water')
    : false;
  const hasFluidContainers = Boolean(
    regEntry.hasFluidContainers || containers.length > 0 || hasWaterPort
  );
  let dryFluidOnly = true;
  for (const fc of containers) {
    if (!fc || typeof fc !== 'object') continue;
    const closedShell = fc.closedShell !== false;
    const initVol = Number(fc.initialVolumeLiters) || 0;
    const initMass = Number(fc.initialMass) || 0;
    if (!closedShell || initVol > 0 || initMass > 0) {
      dryFluidOnly = false;
      break;
    }
  }
  const strippedStaticWaterVoxels = Number(meta?.strippedStaticWaterVoxels) || 0;
  return {
    has_fluid_containers: hasFluidContainers,
    dry_fluid_only: dryFluidOnly,
    fluid_container_count: containers.length,
    fluid_source_count: sources.length,
    stripped_static_water_voxels: strippedStaticWaterVoxels,
  };
}

function extractRoomKitSummary(meta) {
  const rk = meta?.roomKit;
  if (!rk || typeof rk !== 'object') return null;
  const variants = Array.isArray(rk.variants) ? rk.variants : [];
  const rawRooms =
    (variants.length > 0 && Array.isArray(variants[0]?.rooms) && variants[0].rooms) ||
    (Array.isArray(rk.rooms) && rk.rooms) ||
    [];
  if (rawRooms.length === 0) return null;
  const rooms = [];
  for (let i = 0; i < rawRooms.length; i += 1) {
    const r = rawRooms[i];
    if (!r || typeof r !== 'object') continue;
    const kind = sanitizeStr(r.kind || 'unknown').toLowerCase();
    rooms.push({
      room_id: sanitizeStr(r.roomId || r.id || `room_${i}`),
      floor_id: Number.isFinite(Number(r.floorId)) ? Number(r.floorId) : 0,
      kind,
      x: round4(Number(r.x) || 0),
      z: round4(Number(r.z) || 0),
      hx: round4(Number(r.hx) || 0),
      hz: round4(Number(r.hz) || 0),
      floor_y: round4(Number(r.floorY) || 0),
      ceiling: round4(Number(r.ceiling) || 0),
    });
  }
  rooms.sort((a, b) => asciiCompare(a.room_id, b.room_id));
  const enterable = rooms.some((r) => r.kind !== 'shell');
  return {
    room_kit_enterable: enterable,
    room_kit_rooms: rooms,
  };
}

/**
 * Builds the deterministic prop surface index object from `full_catalog_registry.json`
 * and baked `.meta.json` sidecars in `catalogDir`.
 */
export function buildPropSurfaceIndex({
  registryPath = DEFAULT_REGISTRY_PATH,
  catalogDir = null,
} = {}) {
  const absRegistry = path.resolve(registryPath);
  if (!fs.existsSync(absRegistry)) {
    throw new Error(`Registry file not found: ${absRegistry}`);
  }
  const registry = JSON.parse(fs.readFileSync(absRegistry, 'utf8'));
  if (!Array.isArray(registry.entries)) {
    throw new Error(`Invalid registry JSON (missing entries array): ${absRegistry}`);
  }

  const resolvedCatalogDir = resolveCatalogDir(catalogDir);
  const manifestEntries = loadManifestEntries(resolvedCatalogDir);

  const sortedRegistryEntries = [...registry.entries].sort((a, b) =>
    asciiCompare(String(a.id || ''), String(b.id || ''))
  );

  const entries = {};
  const metaDigestPairs = [];

  let bakedEntryCount = 0;
  let entriesWithAtomicSurfaces = 0;
  let entriesWithFlatTopFallback = 0;
  let totalAtomicSurfacePorts = 0;
  let totalApproachSockets = 0;
  let entriesWithApproachSockets = 0;
  let entriesWithIntegratedSeating = 0;
  let entriesWithFluidContainers = 0;
  let entriesWithRoomKits = 0;
  let enterableBuildingCount = 0;

  for (const regEntry of sortedRegistryEntries) {
    const id = sanitizeStr(regEntry.id);
    if (!id) continue;
    const bakedRec = readBakedMetadata(resolvedCatalogDir, regEntry, manifestEntries);
    const meta = bakedRec ? bakedRec.meta : null;
    const isBaked = Boolean(bakedRec);

    if (isBaked) {
      bakedEntryCount += 1;
      metaDigestPairs.push(`${id}:${bakedRec.metaSha256}`);
    }

    const bounds = extractBounds(regEntry, meta);
    const fluidInfo = extractFluidInfo(regEntry, meta);
    const integratedSeating = detectIntegratedSeating(regEntry, meta);
    const approachSockets = meta ? extractApproachSockets(meta) : [];
    const atomicSurfaces = meta ? extractAtomicSurfaces(meta) : [];

    let surfacePolicy = 'none';
    let surfaces = [];
    if (atomicSurfaces.length > 0) {
      surfacePolicy = 'atomic_ports';
      surfaces = atomicSurfaces;
      entriesWithAtomicSurfaces += 1;
      totalAtomicSurfacePorts += atomicSurfaces.length;
    } else if (canUseFlatTopFallback(regEntry, bounds, fluidInfo.has_fluid_containers)) {
      surfacePolicy = 'flat_top_fallback';
      surfaces = [buildFlatTopFallbackSurface(bounds)];
      entriesWithFlatTopFallback += 1;
    }

    if (approachSockets.length > 0) {
      entriesWithApproachSockets += 1;
      totalApproachSockets += approachSockets.length;
    }
    if (integratedSeating) {
      entriesWithIntegratedSeating += 1;
    }
    if (fluidInfo.has_fluid_containers) {
      entriesWithFluidContainers += 1;
    }

    const record = {
      category: sanitizeStr(regEntry.category),
      world_bake_route: sanitizeStr(regEntry.worldBakeRoute),
      slot: sanitizeStr(regEntry.slot),
      size_class: sanitizeStr(regEntry.sizeClass),
      is_baked: isBaked,
      bounds_m: bounds.bounds_m,
      bounds_min: bounds.bounds_min,
      bounds_max: bounds.bounds_max,
      integrated_seating: integratedSeating,
      surface_policy: surfacePolicy,
      has_fluid_containers: fluidInfo.has_fluid_containers,
      dry_fluid_only: fluidInfo.dry_fluid_only,
      fluid_container_count: fluidInfo.fluid_container_count,
      fluid_source_count: fluidInfo.fluid_source_count,
      stripped_static_water_voxels: fluidInfo.stripped_static_water_voxels,
      approach_sockets: approachSockets,
      surfaces,
    };

    const roomKitSummary = meta ? extractRoomKitSummary(meta) : null;
    if (roomKitSummary) {
      record.room_kit_enterable = roomKitSummary.room_kit_enterable;
      record.room_kit_rooms = roomKitSummary.room_kit_rooms;
      entriesWithRoomKits += 1;
      if (roomKitSummary.room_kit_enterable) {
        enterableBuildingCount += 1;
      }
    }

    entries[id] = record;
  }

  const catalogMetaSha256 = crypto
    .createHash('sha256')
    .update(metaDigestPairs.join('\n'), 'utf8')
    .digest('hex');

  const contentSha256 = crypto
    .createHash('sha256')
    .update(JSON.stringify(entries), 'utf8')
    .digest('hex');

  return {
    schema_version: SURFACE_INDEX_SCHEMA_VERSION,
    source_registry_sha256: sanitizeStr(registry.contentSha256 || ''),
    catalog_meta_sha256: catalogMetaSha256,
    total_entries: Object.keys(entries).length,
    baked_entry_count: bakedEntryCount,
    entries_with_atomic_surfaces: entriesWithAtomicSurfaces,
    total_atomic_surface_ports: totalAtomicSurfacePorts,
    entries_with_flat_top_fallback: entriesWithFlatTopFallback,
    entries_with_approach_sockets: entriesWithApproachSockets,
    total_approach_sockets: totalApproachSockets,
    entries_with_integrated_seating: entriesWithIntegratedSeating,
    entries_with_fluid_containers: entriesWithFluidContainers,
    entries_with_room_kits: entriesWithRoomKits,
    enterable_building_count: enterableBuildingCount,
    content_sha256: contentSha256,
    entries,
  };
}

/**
 * Serializes the surface index into deterministic, git-diff-friendly JSON
 * (one compact line per entry, verified zero spaced middle dots / zero emoji).
 */
export function serializePropSurfaceIndex(indexObj) {
  const headerKeys = [
    'schema_version',
    'source_registry_sha256',
    'catalog_meta_sha256',
    'total_entries',
    'baked_entry_count',
    'entries_with_atomic_surfaces',
    'total_atomic_surface_ports',
    'entries_with_flat_top_fallback',
    'entries_with_approach_sockets',
    'total_approach_sockets',
    'entries_with_integrated_seating',
    'entries_with_fluid_containers',
    'entries_with_room_kits',
    'enterable_building_count',
    'content_sha256',
  ];

  const lines = ['{'];
  for (const key of headerKeys) {
    lines.push(`  ${JSON.stringify(key)}: ${JSON.stringify(indexObj[key])},`);
  }
  lines.push('  "entries": {');
  const ids = Object.keys(indexObj.entries).sort(asciiCompare);
  for (let i = 0; i < ids.length; i += 1) {
    const id = ids[i];
    const comma = i + 1 < ids.length ? ',' : '';
    lines.push(`    ${JSON.stringify(id)}: ${JSON.stringify(indexObj.entries[id])}${comma}`);
  }
  lines.push('  }');
  lines.push('}');
  const text = `${lines.join('\n')}\n`;

  if (text.includes(' \u00b7 ')) {
    throw new Error('Surface index violated character hygiene: contains spaced middle dot');
  }
  if (/\p{Extended_Pictographic}/u.test(text)) {
    throw new Error('Surface index violated character hygiene: contains Unicode emoji');
  }
  return text;
}

function writeFileAtomic(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

export function writePropSurfaceIndex({
  registryPath = DEFAULT_REGISTRY_PATH,
  catalogDir = null,
  outPath = DEFAULT_OUT_PATH,
} = {}) {
  const indexObj = buildPropSurfaceIndex({ registryPath, catalogDir });
  const text = serializePropSurfaceIndex(indexObj);
  const absOut = path.resolve(outPath);
  writeFileAtomic(absOut, text);
  return {
    outPath: absOut,
    bytes: Buffer.byteLength(text, 'utf8'),
    index: indexObj,
  };
}

function parseCliArgs(argv) {
  const args = {
    registry: DEFAULT_REGISTRY_PATH,
    catalogDir: null,
    out: DEFAULT_OUT_PATH,
    check: false,
    quiet: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--registry') {
      args.registry = argv[++i];
    } else if (tok === '--catalog-dir') {
      args.catalogDir = argv[++i];
    } else if (tok === '--out') {
      args.out = argv[++i];
    } else if (tok === '--check') {
      args.check = true;
    } else if (tok === '--quiet') {
      args.quiet = true;
    } else {
      throw new Error(`Unknown CLI flag: ${tok}`);
    }
  }
  return args;
}

function runCli() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.check) {
    const expectedObj = buildPropSurfaceIndex({
      registryPath: args.registry,
      catalogDir: args.catalogDir,
    });
    const expectedText = serializePropSurfaceIndex(expectedObj);
    const absOut = path.resolve(args.out);
    if (!fs.existsSync(absOut)) {
      throw new Error(`Surface index missing at ${absOut}`);
    }
    const actualText = fs.readFileSync(absOut, 'utf8');
    if (actualText !== expectedText) {
      throw new Error(`Surface index out of sync at ${absOut}`);
    }
    if (!args.quiet) {
      console.log(
        JSON.stringify(
          {
            ok: true,
            checked: true,
            outPath: absOut,
            bytes: Buffer.byteLength(actualText, 'utf8'),
            totalEntries: expectedObj.total_entries,
            bakedEntryCount: expectedObj.baked_entry_count,
            entriesWithAtomicSurfaces: expectedObj.entries_with_atomic_surfaces,
            totalAtomicSurfacePorts: expectedObj.total_atomic_surface_ports,
            entriesWithFlatTopFallback: expectedObj.entries_with_flat_top_fallback,
            entriesWithApproachSockets: expectedObj.entries_with_approach_sockets,
            entriesWithIntegratedSeating: expectedObj.entries_with_integrated_seating,
            entriesWithFluidContainers: expectedObj.entries_with_fluid_containers,
            entriesWithRoomKits: expectedObj.entries_with_room_kits,
            enterableBuildingCount: expectedObj.enterable_building_count,
            contentSha256: expectedObj.content_sha256,
          },
          null,
          2
        )
      );
    }
    return;
  }

  const { outPath, bytes, index } = writePropSurfaceIndex({
    registryPath: args.registry,
    catalogDir: args.catalogDir,
    outPath: args.out,
  });
  if (!args.quiet) {
    console.log(
      JSON.stringify(
        {
          ok: true,
          outPath,
          bytes,
          kilobytes: +(bytes / 1024).toFixed(1),
          totalEntries: index.total_entries,
          bakedEntryCount: index.baked_entry_count,
          entriesWithAtomicSurfaces: index.entries_with_atomic_surfaces,
          totalAtomicSurfacePorts: index.total_atomic_surface_ports,
          entriesWithFlatTopFallback: index.entries_with_flat_top_fallback,
          entriesWithApproachSockets: index.entries_with_approach_sockets,
          totalApproachSockets: index.total_approach_sockets,
          entriesWithIntegratedSeating: index.entries_with_integrated_seating,
          entriesWithFluidContainers: index.entries_with_fluid_containers,
          entriesWithRoomKits: index.entries_with_room_kits,
          enterableBuildingCount: index.enterable_building_count,
          contentSha256: index.content_sha256,
        },
        null,
        2
      )
    );
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    runCli();
  } catch (err) {
    console.error('[extract-prop-surface-index] Fatal:', err);
    process.exitCode = 1;
  }
}
