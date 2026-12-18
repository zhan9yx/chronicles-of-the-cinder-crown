import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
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
} from '../scripts/export/lib/room-survey.mjs';
import {
  BASELINE_SHA,
  DEFAULT_OUTPUT_PATH,
  buildFixturePayload,
  buildIrregularPolygonPartGraph,
  buildReferenceRoomKitSpec,
  exportRoomKits,
  loadLegacy393Buildings,
} from '../scripts/export/export-room-kits.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

test('311A: 393 legacy buildings frozen ID map, stratified census, and zero non-enterable interior signings', () => {
  const records = loadLegacy393Buildings();
  assert.equal(records.length, 393, 'legacy building backlog must contain exactly 393 buildings');

  const report = surveyBuildingCatalog(records, null, 393);
  assert.equal(report.total, 393);
  assert.equal(Object.keys(report.frozenLegacyIdMap).length, 393);
  assert.equal(report.nonEnterableSignedCount, 0);

  const sum = Object.values(report.counts).reduce((acc, n) => acc + n, 0);
  assert.equal(sum, 393, 'all 393 buildings must have an explicit stratum conclusion');

  for (const item of report.census) {
    assert.ok(BUILDING_STRATA.includes(item.stratum), `valid stratum for ${item.legacyId}`);
    assert.ok(typeof item.reason === 'string' && item.reason.length > 0, `explicit reason for ${item.legacyId}`);
    if (item.stratum !== 'enterable') {
      assert.equal(
        item.signedInterior,
        false,
        `non-enterable building ${item.legacyId} (${item.stratum}) must never be signed as interior`,
      );
    }
  }

  // Verify live entry with valid RoomKit.js spec upgrades to enterable and signs interior
  const sampleId = records[0].id;
  const liveMap = new Map([[sampleId, { id: sampleId, roomKit: buildReferenceRoomKitSpec() }]]);
  const upgraded = surveyBuildingCatalog(records, liveMap, 393);
  const upgradedRec = upgraded.census.find((c) => c.legacyId === sampleId);
  assert.equal(upgradedRec.stratum, 'enterable');
  assert.equal(upgradedRec.signedInterior, true);
  assert.equal(upgraded.signedInteriorCount, 1);
  assert.equal(upgraded.nonEnterableSignedCount, 0);
});

test('311A: multi-story RoomKit.js bridge, irregular polygon survey, and seeded furnishing clearance', () => {
  // Multi-story via real src/world/architecture/RoomKit.js::compileRoomKit
  const multi = compileAndSurveyRoomKit(buildReferenceRoomKitSpec(), {
    furnishingCandidates: [
      { id: 'tavern_table', roomId: 'ground_hall', floorId: 0, halfX: 0.55, halfZ: 0.45, tag: 'table' },
      { id: 'loft_bed', roomId: 'upper_loft', floorId: 1, halfX: 0.6, halfZ: 0.8, tag: 'bed' },
    ],
    seed: 31109,
  });
  assert.equal(multi.surveyed.floors.length, 2);
  assert.equal(multi.surveyed.stairs.length, 1);
  assert.equal(multi.surveyed.approaches.length, 1);
  assert.equal(multi.surveyed.furnishings.passageClear, true);
  assert.ok(multi.surveyed.furnishings.placements.length >= 1);

  // Irregular L-shaped polygon + seeded furnishings avoiding escape corridors, door swings, and work surfaces
  const graph = buildIrregularPolygonPartGraph();
  const kitA = survey(graph);
  const kitB = survey(graph);
  assert.equal(kitA.revision, kitB.revision, 'survey revision must be deterministic');
  assert.equal(kitA.support[0].vertexCount, 6);
  assert.ok(kitA.support[0].areaM2 > 30);
  assert.equal(kitA.furnishings.passageClear, true);
  assert.deepEqual(kitA.furnishings.placements, kitB.furnishings.placements);

  // Confirm no placed furnishing overlaps any clearance zone (escape_corridor, door_swing_sweep, work_surface)
  for (const p of kitA.furnishings.placements) {
    const pBox = {
      minX: p.center.x - p.halfX,
      maxX: p.center.x + p.halfX,
      minZ: p.center.z - p.halfZ,
      maxZ: p.center.z + p.halfZ,
    };
    for (const c of kitA.clearance) {
      if (c.floorId !== p.floorId || c.roomId !== p.roomId) continue;
      const overlaps =
        pBox.minX < c.maxX - 1e-6 &&
        pBox.maxX > c.minX + 1e-6 &&
        pBox.minZ < c.maxZ - 1e-6 &&
        pBox.maxZ > c.minZ + 1e-6;
      assert.equal(overlaps, false, `furnishing ${p.id} must not overlap clearance ${c.id}`);
    }
  }
});

test('311A: mandatory counterexamples (0-door, numeric floor count, glass in passage, final passage blocked)', () => {
  // 1. 0-door
  assert.throws(
    () =>
      survey({
        floors: [{ floorId: 0, elevationM: 0, ceilingM: 2.8 }],
        rooms: [{ roomId: 'sealed', floorId: 0, x: 0, z: 0, hx: 3, hz: 3 }],
        openings: [
          {
            id: 'win_only',
            kind: 'window',
            floorId: 0,
            roomA: 'sealed',
            center: { x: 0, z: 3 },
            widthM: 1.0,
            heightM: 1.0,
            infill: 'glass',
          },
        ],
      }),
    (err) => err instanceof RoomSurveyError && err.code === 'ZERO_DOORS',
  );

  // 2. Numeric floor count masquerading as elevation
  assert.throws(
    () =>
      survey({
        floors: 2,
        rooms: [{ roomId: 'r0', floorId: 0, x: 0, z: 0, hx: 3, hz: 3 }],
        openings: [],
      }),
    (err) => err instanceof RoomSurveyError && err.code === 'NUMERIC_FLOOR_COUNT_MASQUERADE',
  );

  // 3. Glass in passage (ApertureSurvey parity)
  assert.throws(
    () =>
      survey({
        floors: [{ floorId: 0, elevationM: 0, ceilingM: 2.8 }],
        rooms: [{ roomId: 'hall', floorId: 0, x: 0, z: 0, hx: 3, hz: 3 }],
        openings: [
          {
            id: 'door_glass',
            kind: 'door',
            floorId: 0,
            roomA: 'hall',
            isEntrance: true,
            center: { x: 0, z: 3 },
            widthM: 1.2,
            heightM: 2.2,
            hasGlassPane: true,
          },
        ],
      }),
    (err) => err instanceof RoomSurveyError && err.code === 'GLASS_IN_PASSAGE',
  );

  // 4. Final passage blocked
  assert.throws(
    () =>
      survey({
        floors: [{ floorId: 0, elevationM: 0, ceilingM: 2.8 }],
        rooms: [{ roomId: 'corridor', floorId: 0, x: 0, z: 0, hx: 3, hz: 1.5 }],
        openings: [
          {
            id: 'door_w',
            kind: 'door',
            floorId: 0,
            roomA: 'corridor',
            isEntrance: true,
            center: { x: -3, z: 0 },
            widthM: 1.1,
            heightM: 2.2,
          },
          {
            id: 'door_e',
            kind: 'door',
            floorId: 0,
            roomA: 'corridor',
            isEntrance: true,
            center: { x: 3, z: 0 },
            widthM: 1.1,
            heightM: 2.2,
          },
        ],
        obstacles: [
          { id: 'wall_block', floorId: 0, roomId: 'corridor', minX: -0.5, maxX: 0.5, minZ: -1.6, maxZ: 1.6 },
        ],
      }),
    (err) => err instanceof RoomSurveyError && err.code === 'FINAL_PASSAGE_BLOCKED',
  );
});

test('311A: double-record SHA-256 determinism, fixture parity, tamper detection, and Rust static safety audit', () => {
  assert.ok(fs.existsSync(DEFAULT_OUTPUT_PATH), '311a.json fixture must exist');
  const onDisk = JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));
  assert.equal(onDisk.ticket, '311A');
  assert.equal(onDisk.baselineSha, BASELINE_SHA);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-311a-'));
  try {
    const out1 = path.join(tmpDir, 'run1.json');
    const out2 = path.join(tmpDir, 'run2.json');
    const p1 = exportRoomKits(out1);
    const p2 = exportRoomKits(out2);
    assert.equal(p1.sha256, p2.sha256, 'double-record sha256 must match');
    assert.equal(p1.sha256, onDisk.sha256, 'recomputed sha256 must match committed 311a.json');

    // Negative tamper detection
    const tampered = structuredClone(onDisk);
    tampered.cases[0].counts.enterable += 1;
    const { sha256: claimedHash, ...tamperedCore } = tampered;
    assert.notEqual(
      sha256Hex(canonicalJson(tamperedCore)),
      claimedHash,
      'tampering with fixture payload must invalidate sha256',
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // Rust static safety & redline audit for non-test src files
  const nonTestRustFiles = [
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'room_kit.rs'),
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'room_layout.rs'),
  ];
  const all311aFiles = [
    ...nonTestRustFiles,
    path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_311a.rs'),
    path.join(REPO_ROOT, 'scripts', 'export', 'lib', 'room-survey.mjs'),
    path.join(REPO_ROOT, 'scripts', 'export', 'export-room-kits.mjs'),
  ];

  for (const filePath of nonTestRustFiles) {
    const src = fs.readFileSync(filePath, 'utf8');
    assert.equal(src.includes('.unwrap('), false, `${filePath} must not contain .unwrap(`);
    assert.equal(src.includes('.expect('), false, `${filePath} must not contain .expect(`);
    assert.equal(/\bunsafe\b/.test(src), false, `${filePath} must not contain unsafe`);
    assert.equal(src.includes('std::time'), false, `${filePath} must not contain std::time`);
  }

  // Verify room_layout.rs crate::room_kit imports all exist as pub in room_kit.rs
  const roomKitSrc = fs.readFileSync(nonTestRustFiles[0], 'utf8');
  const roomLayoutSrc = fs.readFileSync(nonTestRustFiles[1], 'utf8');
  const importMatch = roomLayoutSrc.match(/use crate::room_kit::\{([^}]+)\};/s);
  assert.ok(importMatch, 'room_layout.rs must import from crate::room_kit');
  const importedSymbols = importMatch[1]
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  for (const sym of importedSymbols) {
    const re = new RegExp(`pub\\s+(struct|enum|fn|const|type)\\s+${sym}\\b`);
    assert.ok(re.test(roomKitSrc), `room_kit.rs must export pub ${sym}`);
  }

  // Redline check: zero spaced middle dot and zero Unicode emoji across all 311A files
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const filePath of all311aFiles) {
    const src = fs.readFileSync(filePath, 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `${filePath} must not contain spaced middle dot`);
    assert.equal(emojiRe.test(src), false, `${filePath} must not contain Unicode emoji`);
  }
});
