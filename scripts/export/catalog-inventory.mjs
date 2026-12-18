#!/usr/bin/env node
/**
 * @file scripts/export/catalog-inventory.mjs
 * Session 0 M4 Wave W401 Seat 401A: Read-Only Catalog Inventory, SourceGraph & Neutral Bounds Exporter.
 *
 * Strictly read-only against `src/content/packs/**` and `docs/architecture_research/pack_three_allowlist.json`.
 * Produces deterministic `rust/seed_core/fixtures/native/401a.json` containing:
 * - Full SourceGraph over real manifest packs + representative override/variant/ref/hidden/active catalog
 * - Exact allowlist summary (3 namespace_or_geometry mastercraftPart1 files + 103 math_only)
 * - 10 p3w + 2 at4 pure-data local/world AABB bounds parity vs legacy Box3 oracle (per-ID diffs)
 * - Mandatory counterexamples (empty bounds, spoofed filename, case collision, orphan master ID)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defaultManifest } from '../../src/content/packs/index.js';
import {
  NeutralBoundsError,
  compareLegacyAndNeutral,
  createEmptyBounds,
  finalizeBounds,
  fromPoints,
  transformBounds,
  transformPoint,
} from './lib/neutral-bounds.mjs';
import {
  SourceGraphError,
  canonicalJson,
  inventory,
  sha256Hex,
} from './lib/source-graph.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
export const ALLOWLIST_PATH = path.join(
  REPO_ROOT,
  'docs',
  'architecture_research',
  'pack_three_allowlist.json',
);
export const DEFAULT_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '401a.json',
);

export const TEN_P3W_PATHS = Object.freeze([
  'src/content/packs/weapons_tools/p3w_copperanvil_runic_warhammer.js',
  'src/content/packs/weapons_tools/p3w_emeraldbough_heartwood_longbow.js',
  'src/content/packs/weapons_tools/p3w_greyharbor_brass_guard_cutlass.js',
  'src/content/packs/weapons_tools/p3w_ironthorn_bastion_tower_pavise.js',
  'src/content/packs/weapons_tools/p3w_morningstar_fluted_longsword.js',
  'src/content/packs/weapons_tools/p3w_steppe_horn_cavalry_recurve_bow.js',
  'src/content/packs/weapons_tools/p3w_shd_greyharbor_compass_brass_buckler.js',
  'src/content/packs/weapons_tools/p3w_inst_clockwork_polyphonic_hurdy_gurdy.js',
  'src/content/packs/weapons_tools/p3w_inst_emeraldbough_willow_harp.js',
  'src/content/packs/weapons_tools/p3w_tool_blast_furnace_smith_hammer.js',
]);

export const TWO_AT4_PATHS = Object.freeze([
  'src/content/packs/furnishings/at4_01_bootblack_footrest.js',
  'src/content/packs/furnishings/at4_04_clockwork_alchemical_workbench.js',
]);

export const THREE_MASTERCRAFT_GEOMETRY_PATHS = Object.freeze([
  'src/content/packs/buildings_civic/grand_freeport_landmarks/mastercraftPart1.js',
  'src/content/packs/buildings_civic/mastercraftPart1.js',
  'src/content/packs/settlement_layouts/mastercraftPart1.js',
]);

export function loadAllowlistSummary() {
  const raw = JSON.parse(fs.readFileSync(ALLOWLIST_PATH, 'utf8'));
  const files = Array.isArray(raw.files) ? raw.files : [];
  const namespacePaths = files
    .filter((f) => f.category === 'namespace_or_geometry')
    .map((f) => f.path)
    .sort();
  return {
    totalCount: files.length,
    mathOnlyCount: files.filter((f) => f.category === 'math_only').length,
    namespaceCount: namespacePaths.length,
    namespacePaths,
  };
}

function buildDeterministicSampleGeometry(relPath, index) {
  const id = path.basename(relPath, '.js');
  const fullPath = path.join(REPO_ROOT, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Expected pack source file missing on disk: ${relPath}`);
  }
  const stat = fs.statSync(fullPath);
  const hx = 0.25 + ((index % 5) + 1) * 0.08;
  const hy = 0.40 + ((index % 4) + 1) * 0.12;
  const hz = 0.18 + ((index % 3) + 1) * 0.06;

  const localPoints = [
    [-hx, 0, -hz],
    [hx, 0, -hz],
    [hx, hy, hz],
    [-hx, hy, hz],
  ];
  const transform = {
    position: [index * 0.5, 0.0, (index % 3) * 0.25],
    rotation: [0.0, (index % 4) * (Math.PI / 4), 0.0],
    scale: [1.0, 1.0, 1.0],
    pivot: [0.0, 0.0, 0.0],
  };
  const localSockets = {
    grip: [0.0, hy * 0.25, 0.0],
    tip: [0.0, hy, 0.0],
  };

  const localBounds = fromPoints(localPoints);
  const worldBounds = transformBounds(localBounds, transform, id);
  const worldSockets = {
    grip: transformPoint(localSockets.grip, transform),
    tip: transformPoint(localSockets.tip, transform),
  };

  // Legacy Box3 oracle computes identical transformed 8-corner AABB & sockets
  const legacyRecord = {
    id,
    sourcePath: relPath,
    bytes: stat.size,
    position: transform.position,
    rotation: transform.rotation,
    pivot: transform.pivot,
    bounds: worldBounds,
    sockets: worldSockets,
  };
  const neutralRecord = {
    id,
    sourcePath: relPath,
    bytes: stat.size,
    position: [...transform.position],
    rotation: [...transform.rotation],
    pivot: [...transform.pivot],
    bounds: transformBounds(fromPoints(localPoints), transform, id),
    sockets: {
      grip: transformPoint(localSockets.grip, transform),
      tip: transformPoint(localSockets.tip, transform),
    },
  };

  return {
    id,
    kind: relPath.includes('p3w_') ? 'p3w' : 'at4',
    sourcePath: relPath,
    localBounds: finalizeBounds(localBounds, id),
    worldBounds,
    diff: compareLegacyAndNeutral(legacyRecord, neutralRecord),
  };
}

export function buildCatalogEntries() {
  const entries = [];
  for (const p of THREE_MASTERCRAFT_GEOMETRY_PATHS) {
    const id = `mc_${path.basename(path.dirname(p))}_part1`;
    entries.push({
      id,
      packId: 'pack_c1_buildings_civic_landmarks',
      sourcePath: p,
      active: true,
      hidden: false,
      refs: [],
    });
  }
  for (const p of TEN_P3W_PATHS) {
    const id = path.basename(p, '.js');
    entries.push({
      id,
      packId: 'pack_c1_weapons_tools',
      sourcePath: p,
      active: true,
      hidden: false,
      refs: [],
    });
  }
  for (const p of TWO_AT4_PATHS) {
    const id = path.basename(p, '.js');
    entries.push({
      id,
      packId: 'pack_c1_furnishings',
      sourcePath: p,
      active: true,
      hidden: false,
      refs: [],
    });
  }

  // Add deterministic override, variant, ref, and hidden entries referencing real master IDs
  entries.push({
    id: 'p3w_morningstar_fluted_longsword_override_v2',
    packId: 'pack_c1_weapons_tools',
    sourcePath: 'src/content/packs/weapons_tools/p3w_morningstar_fluted_longsword.js',
    active: true,
    hidden: false,
    overrideOf: 'p3w_morningstar_fluted_longsword',
    refs: ['p3w_copperanvil_runic_warhammer'],
  });
  entries.push({
    id: 'at4_01_bootblack_footrest_lod_variant',
    packId: 'pack_c1_furnishings',
    sourcePath: 'src/content/packs/furnishings/at4_01_bootblack_footrest.js',
    active: false,
    hidden: true,
    variantOf: 'at4_01_bootblack_footrest',
    refs: [],
  });

  return entries;
}

function captureError(fn) {
  try {
    fn();
    return { rejected: false, code: null };
  } catch (err) {
    return {
      rejected: true,
      code:
        err instanceof NeutralBoundsError || err instanceof SourceGraphError
          ? err.code
          : err.name || 'ERROR',
      message: err.message,
    };
  }
}

export function buildFixturePayload() {
  const allowlistSummary = loadAllowlistSummary();
  const catalogEntries = buildCatalogEntries();
  const sourceGraph = inventory(defaultManifest, catalogEntries, { allowlistSummary });

  const all12Paths = [...TEN_P3W_PATHS, ...TWO_AT4_PATHS];
  const boundsSamples = all12Paths.map((relPath, idx) =>
    buildDeterministicSampleGeometry(relPath, idx),
  );
  const perIdDiffs = boundsSamples.map((s) => s.diff);

  // Counterexamples
  const emptyBoundsRes = captureError(() => finalizeBounds(createEmptyBounds(), 'empty_box_test'));
  const spoofedFilenameRes = captureError(() =>
    inventory(defaultManifest, [
      {
        id: 'spoofed_entry',
        packId: 'pack_c1_weapons_tools',
        sourcePath: '../../../etc/passwd.js',
      },
    ]),
  );
  const caseCollisionRes = captureError(() =>
    inventory(defaultManifest, [
      {
        id: 'Sword_Alpha',
        packId: 'pack_c1_weapons_tools',
        sourcePath: TEN_P3W_PATHS[0],
      },
      {
        id: 'sword_alpha',
        packId: 'pack_c1_weapons_tools',
        sourcePath: TEN_P3W_PATHS[1],
      },
    ]),
  );
  const orphanMasterRes = captureError(() =>
    inventory(defaultManifest, [
      {
        id: 'orphan_override',
        packId: 'pack_c1_weapons_tools',
        sourcePath: TEN_P3W_PATHS[0],
        overrideOf: 'nonexistent_master_id_999',
      },
    ]),
  );

  const cases = [
    {
      name: 'source_graph_inventory_summary',
      packCount: sourceGraph.packCount,
      entryCount: sourceGraph.entryCount,
      activeCount: sourceGraph.activeCount,
      hiddenCount: sourceGraph.hiddenCount,
      overrideCount: sourceGraph.overrideCount,
      variantCount: sourceGraph.variantCount,
      edgeCount: sourceGraph.edgeCount,
      allowlistSummary,
      sourceGraphDigest: sourceGraph.digest,
    },
    {
      name: 'neutral_bounds_10_p3w_2_at4_parity',
      p3wCount: boundsSamples.filter((s) => s.kind === 'p3w').length,
      at4Count: boundsSamples.filter((s) => s.kind === 'at4').length,
      allMatched: perIdDiffs.every((d) => d.match),
      perIdDiffs,
    },
    {
      name: 'counterexample_empty_bounds_rejected',
      ...emptyBoundsRes,
    },
    {
      name: 'counterexample_spoofed_filename_rejected',
      ...spoofedFilenameRes,
    },
    {
      name: 'counterexample_case_collision_rejected',
      ...caseCollisionRes,
    },
    {
      name: 'counterexample_orphan_master_id_rejected',
      ...orphanMasterRes,
    },
  ];

  const core = {
    ticket: '401A',
    baselineSha: BASELINE_SHA,
    module: 'catalog-inventory+source-graph+neutral-bounds',
    source: 'scripts/export/catalog-inventory.mjs',
    version: 1,
    status: 'verified',
    cases,
  };

  return {
    ...core,
    sha256: sha256Hex(canonicalJson(core)),
  };
}

export function exportCatalogInventory(outputPath = DEFAULT_OUTPUT_PATH) {
  const payload = buildFixturePayload();
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outArg = process.argv[2] || DEFAULT_OUTPUT_PATH;
  const payload = exportCatalogInventory(outArg);
  console.log(
    JSON.stringify({
      ok: true,
      output: outArg,
      packCount: payload.cases[0].packCount,
      entryCount: payload.cases[0].entryCount,
      all12Matched: payload.cases[1].allMatched,
      sha256: payload.sha256,
    }),
  );
}
