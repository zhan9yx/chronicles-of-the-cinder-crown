#!/usr/bin/env node
/**
 * @file scripts/export/export-room-kits.mjs
 * Session 0 M3 Wave W311 Seat 311A: RoomKit & 393-Building Legacy Census Exporter.
 *
 * Reads the 393 legacy buildings (read-only from docs/voxel_v3/POST_W13_DELTA_STANDARD_AUDIT.json),
 * freezes the legacy ID map, stratifies every building into enterable/shell/ruin/replaced/missing
 * (verifying zero non-enterable interior signings), exercises real RoomKit.js compilation +
 * survey(partGraph) positive and counterexample vectors, and writes deterministic
 * `rust/seed_core/fixtures/native/311a.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BUILDING_STRATA,
  RoomSurveyError,
  canonicalJson,
  compileAndSurveyRoomKit,
  sha256Hex,
  survey,
  surveyBuildingCatalog,
} from './lib/room-survey.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
export const AUDIT_PATH = path.join(
  REPO_ROOT,
  'docs',
  'voxel_v3',
  'POST_W13_DELTA_STANDARD_AUDIT.json',
);
export const DEFAULT_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '311a.json',
);

export function loadLegacy393Buildings() {
  const raw = JSON.parse(fs.readFileSync(AUDIT_PATH, 'utf8'));
  const records = raw?.buckets?.B1_BUILDINGS;
  if (!Array.isArray(records)) {
    throw new Error('Missing buckets.B1_BUILDINGS in POST_W13_DELTA_STANDARD_AUDIT.json');
  }
  return records;
}

export function buildReferenceRoomKitSpec() {
  const step = 3.25;
  return {
    slots: [
      { id: 'shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [18, 10, 10], options: ['tavern_two_story'] },
      { id: 'stair_core', kind: 'stair', at: [-2, 0, 0], yaw: 0, sizeM: [2, step, 6], options: ['straight'] },
      { id: 'win_east', kind: 'window', at: [5, 1, 1], yaw: Math.PI / 2, sizeM: [2, 2, 0.5], options: ['leaded'] },
      { id: 'floor_oak', kind: 'floor', at: [0, 0, 0], yaw: 0, sizeM: [10, 0.1, 8], options: ['oak'] },
    ],
    variants: [
      {
        id: 'tavern_two_story',
        kind: 'plan',
        use: 'residential',
        rooms: [
          {
            roomId: 'ground_hall',
            floorId: 0,
            floorY: 0,
            ceiling: 3.0,
            kind: 'hall',
            x: 0,
            z: 0,
            hx: 5,
            hz: 4,
            doors: [{ x: 0, z: 3.3, hx: 0.8, hz: 0.6 }],
          },
          {
            roomId: 'upper_loft',
            floorId: 1,
            floorY: step,
            ceiling: 2.8,
            kind: 'bedroom',
            x: 0,
            z: 0,
            hx: 5,
            hz: 4,
          },
        ],
        connectors: [
          { id: 'stair_core', from: 'ground_hall', to: 'upper_loft', kind: 'stair' },
        ],
        targets: [
          { id: 'hearth_target', at: [0, 0, 0], kind: 'floor' },
          { id: 'loft_target', at: [0, step, 0], kind: 'floor' },
        ],
        parts: [
          { id: 'win_east', roomId: 'ground_hall' },
          { id: 'floor_oak', roomId: 'ground_hall' },
        ],
      },
      { id: 'straight', kind: 'stair', widthM: 1.0, points: [[0, 0, 2], [0, step, -2]] },
      { id: 'leaded', kind: 'window', frame: 'ash', sizeM: [1.2, 1.2, 0.4] },
      { id: 'oak', kind: 'floor', material: 'timber' },
    ],
  };
}

export function buildIrregularPolygonPartGraph() {
  // L-shaped artisan workshop (6 vertices) with a work surface and seeded furnishings
  return {
    floors: [{ floorId: 0, elevationM: 0, ceilingM: 3.1, thicknessM: 0.2 }],
    rooms: [
      {
        roomId: 'l_workshop',
        floorId: 0,
        kind: 'workshop',
        polygon: [
          { x: -4.0, z: -3.0 },
          { x: 4.0, z: -3.0 },
          { x: 4.0, z: 0.5 },
          { x: 0.5, z: 0.5 },
          { x: 0.5, z: 3.5 },
          { x: -4.0, z: 3.5 },
        ],
        workSurfaces: [
          { id: 'forge_bench', minX: 1.8, maxX: 3.6, minZ: -2.6, maxZ: -1.4 },
        ],
      },
    ],
    openings: [
      {
        id: 'door_south_entry',
        kind: 'door',
        floorId: 0,
        roomA: 'l_workshop',
        roomB: null,
        isEntrance: true,
        center: { x: -1.8, z: 3.5 },
        widthM: 1.2,
        heightM: 2.2,
        clearSamples: 4,
        totalSamples: 4,
      },
      {
        id: 'win_north_light',
        kind: 'window',
        floorId: 0,
        roomA: 'l_workshop',
        roomB: null,
        isEntrance: false,
        center: { x: 0.0, z: -3.0 },
        widthM: 1.2,
        heightM: 1.2,
        clearSamples: 4,
        totalSamples: 4,
        infill: 'glass',
      },
    ],
    stairs: [],
    obstacles: [],
    furnishingCandidates: [
      { id: 'crate_a', roomId: 'l_workshop', floorId: 0, halfX: 0.4, halfZ: 0.4, tag: 'storage' },
      { id: 'stool_b', roomId: 'l_workshop', floorId: 0, halfX: 0.3, halfZ: 0.3, tag: 'seating' },
      { id: 'shelf_c', roomId: 'l_workshop', floorId: 0, halfX: 0.5, halfZ: 0.3, tag: 'rack' },
    ],
    seed: 31101,
  };
}

function captureErrorCode(fn) {
  try {
    fn();
    return { rejected: false, code: null };
  } catch (err) {
    return {
      rejected: true,
      code: err instanceof RoomSurveyError ? err.code : err.name || 'ERROR',
      message: err.message,
    };
  }
}

export function buildFixturePayload() {
  const legacyRecords = loadLegacy393Buildings();
  const censusReport = surveyBuildingCatalog(legacyRecords, null, 393);

  // 1. Multi-story RoomKit.js compiled + surveyed positive case
  const multiStoryRes = compileAndSurveyRoomKit(buildReferenceRoomKitSpec(), {
    furnishingCandidates: [
      { id: 'tavern_table', roomId: 'ground_hall', floorId: 0, halfX: 0.55, halfZ: 0.45, tag: 'table' },
      { id: 'loft_bed', roomId: 'upper_loft', floorId: 1, halfX: 0.6, halfZ: 0.8, tag: 'bed' },
    ],
    seed: 31109,
  });

  // 2. Irregular L-shaped polygon positive case
  const irregularRes = survey(buildIrregularPolygonPartGraph());

  // 3. Counterexample: 0-door building
  const zeroDoorRes = captureErrorCode(() =>
    survey({
      floors: [{ floorId: 0, elevationM: 0, ceilingM: 2.8 }],
      rooms: [{ roomId: 'sealed_box', floorId: 0, x: 0, z: 0, hx: 3, hz: 3 }],
      openings: [
        {
          id: 'win_only',
          kind: 'window',
          floorId: 0,
          roomA: 'sealed_box',
          center: { x: 0, z: 3 },
          widthM: 1.0,
          heightM: 1.0,
          infill: 'glass',
        },
      ],
    }),
  );

  // 4. Counterexample: numeric floor count masquerading as elevation
  const numericFloorsRes = captureErrorCode(() =>
    survey({
      floors: 2,
      rooms: [{ roomId: 'fake_room', floorId: 0, x: 0, z: 0, hx: 3, hz: 3 }],
      openings: [],
    }),
  );

  // 5. Counterexample: final passage blocked
  const blockedPassageRes = captureErrorCode(() =>
    survey({
      floors: [{ floorId: 0, elevationM: 0, ceilingM: 2.8 }],
      rooms: [{ roomId: 'corridor', floorId: 0, x: 0, z: 0, hx: 3.0, hz: 1.5 }],
      openings: [
        {
          id: 'door_west',
          kind: 'door',
          floorId: 0,
          roomA: 'corridor',
          isEntrance: true,
          center: { x: -3.0, z: 0 },
          widthM: 1.1,
          heightM: 2.2,
        },
        {
          id: 'door_east',
          kind: 'door',
          floorId: 0,
          roomA: 'corridor',
          isEntrance: true,
          center: { x: 3.0, z: 0 },
          widthM: 1.1,
          heightM: 2.2,
        },
      ],
      obstacles: [
        { id: 'wall_block', floorId: 0, roomId: 'corridor', minX: -0.5, maxX: 0.5, minZ: -1.6, maxZ: 1.6 },
      ],
    }),
  );

  // 6. Counterexample: glass in passage (ApertureSurvey parity)
  const glassInPassageRes = captureErrorCode(() =>
    survey({
      floors: [{ floorId: 0, elevationM: 0, ceilingM: 2.8 }],
      rooms: [{ roomId: 'entry_hall', floorId: 0, x: 0, z: 0, hx: 3.0, hz: 3.0 }],
      openings: [
        {
          id: 'door_blocked_glass',
          kind: 'door',
          floorId: 0,
          roomA: 'entry_hall',
          isEntrance: true,
          center: { x: 0, z: 3.0 },
          widthM: 1.2,
          heightM: 2.2,
          hasGlassPane: true,
        },
      ],
    }),
  );

  const cases = [
    {
      name: 'census_393_legacy_buildings',
      total: censusReport.total,
      counts: censusReport.counts,
      signedInteriorCount: censusReport.signedInteriorCount,
      nonEnterableSignedCount: censusReport.nonEnterableSignedCount,
      strataOrder: [...BUILDING_STRATA],
      censusDigest: censusReport.digest,
      sampleConclusions: censusReport.census.slice(0, 5),
    },
    {
      name: 'multi_story_room_kit_bridge',
      planKey: multiStoryRes.planKey,
      floorCount: multiStoryRes.surveyed.floors.length,
      openingCount: multiStoryRes.surveyed.openings.length,
      stairCount: multiStoryRes.surveyed.stairs.length,
      slotCount: multiStoryRes.surveyed.slots.length,
      approachCount: multiStoryRes.surveyed.approaches.length,
      placedFurnishings: multiStoryRes.surveyed.furnishings.placements.length,
      passageClear: multiStoryRes.surveyed.furnishings.passageClear,
      revision: multiStoryRes.surveyed.revision,
    },
    {
      name: 'irregular_polygon_seeded_furnishings',
      vertexCount: irregularRes.support[0].vertexCount,
      areaM2: irregularRes.support[0].areaM2,
      clearanceZones: irregularRes.clearance.length,
      placedFurnishings: irregularRes.furnishings.placements.length,
      passageClear: irregularRes.furnishings.passageClear,
      revision: irregularRes.revision,
    },
    {
      name: 'counterexample_zero_doors',
      ...zeroDoorRes,
    },
    {
      name: 'counterexample_numeric_floor_count_masquerade',
      ...numericFloorsRes,
    },
    {
      name: 'counterexample_final_passage_blocked',
      ...blockedPassageRes,
    },
    {
      name: 'counterexample_glass_in_passage',
      ...glassInPassageRes,
    },
  ];

  const core = {
    ticket: '311A',
    baselineSha: BASELINE_SHA,
    module: 'room_kit+room_layout',
    source: 'scripts/export/export-room-kits.mjs',
    version: 1,
    status: 'verified',
    cases,
  };

  return {
    ...core,
    sha256: sha256Hex(canonicalJson(core)),
  };
}

export function exportRoomKits(outputPath = DEFAULT_OUTPUT_PATH) {
  const payload = buildFixturePayload();
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outArg = process.argv[2] || DEFAULT_OUTPUT_PATH;
  const payload = exportRoomKits(outArg);
  console.log(
    JSON.stringify({
      ok: true,
      output: outArg,
      totalLegacyBuildings: payload.cases[0].total,
      counts: payload.cases[0].counts,
      sha256: payload.sha256,
    }),
  );
}
