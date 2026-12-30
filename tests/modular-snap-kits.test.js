import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ALLOWED_FAMILIES,
  DECK_Y_TOL_M,
  JOINT_TOL_M,
  MIN_PIER_EMBED_M,
  NORMAL_TOL,
  validateModularKitPiece,
  validateModularKitSet,
} from '../scripts/engineering/check-modular-snap-kit.mjs';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const SCHEMA_PATH = path.join(REPO_ROOT, 'data/asset_standards/modular_snap_kit.v1.schema.json');
const KITS_CANONICAL_PATH = path.join(REPO_ROOT, 'data/worldgen/modular_snap_kits.v1.json');
const KITS_MIRROR_PATH = path.join(REPO_ROOT, 'godot/data/worldgen/modular_snap_kits.v1.json');
const SPAN_CANONICAL_PATH = path.join(REPO_ROOT, 'data/worldgen/span_catalog.v1.json');
const SPAN_MIRROR_PATH = path.join(REPO_ROOT, 'godot/data/span_catalog.v1.json');
const REGISTRY_PATH = path.join(REPO_ROOT, 'godot/data/full_catalog_registry.json');
const ASSEMBLER_PATH = path.join(REPO_ROOT, 'godot/scripts/seed_modular_span_assembler.gd');
const GATE_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-modular-snap-kit.mjs');

const REQUIRED_CULTURES = Object.freeze([
  'greyharbor',
  'frostgate',
  'ironvein',
  'dawncrest',
  'whitebirch',
  'neutral',
]);

const REQUIRED_PROFILES = Object.freeze([
  'brg_road_6m',
  'brg_foot_4m',
  'arc_street_4m',
  'arc_civic_6m',
  'wal_town_6m',
  'wal_capital_8m',
  'aqd_arch_8m',
  'str_civic_4m',
  'quy_stone_6m',
  'fnc_rural_4m',
]);

function rotY(v, deg) {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
}

function add3(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function dist3(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

test('worldgen SSOT mirrors are byte-identical for span_catalog and modular_snap_kits', () => {
  const spanA = fs.readFileSync(SPAN_CANONICAL_PATH);
  const spanB = fs.readFileSync(SPAN_MIRROR_PATH);
  assert.equal(spanA.equals(spanB), true, 'span_catalog.v1.json mirror drift');

  const kitsA = fs.readFileSync(KITS_CANONICAL_PATH);
  const kitsB = fs.readFileSync(KITS_MIRROR_PATH);
  assert.equal(kitsA.equals(kitsB), true, 'modular_snap_kits.v1.json mirror drift');
});

test('slim stone mid-stream bridge pier is Tier-1 registered and routed on steel truss spans', () => {
  const reg = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  const slimReg = reg.entries.find((e) => e && e.id === 'bld_univ_slim_stone_bridge_pier');
  assert.ok(slimReg, 'bld_univ_slim_stone_bridge_pier must exist in Tier-1 full_catalog_registry.json');
  assert.deepEqual(slimReg.boundsM, [2, 4, 5.25]);
  assert.equal(slimReg.voxelSizeM, 0.0625);
  assert.equal(slimReg.hasFluidContainers, false);

  const spanCat = JSON.parse(fs.readFileSync(SPAN_CANONICAL_PATH, 'utf8'));
  assert.equal(spanCat.summary.pier_supports, spanCat.pier_supports.length);

  const slimPier = spanCat.pier_supports.find((p) => p.glb_id === 'bld_univ_slim_stone_bridge_pier');
  assert.ok(slimPier, 'bld_univ_slim_stone_bridge_pier must be registered in span_catalog.v1.json pier_supports');
  assert.equal(slimPier.native_length_m, 5.25);
  assert.equal(slimPier.native_width_m, 2);
  assert.equal(slimPier.native_height_m, 4);
  assert.equal(slimPier.swap_xz, true);
  assert.equal(slimPier.has_moss_collar_flange, false);
  assert.equal(slimPier.dry_shell_only, true);
  assert.equal(slimPier.fallback_pier_support_id, 'sw_conn_arcade_corner_pier_chamfer');

  assert.equal(spanCat.culture_defaults.ironvein.pier_support_id, 'bld_univ_slim_stone_bridge_pier');
  assert.equal(spanCat.culture_defaults.ironvein.fallback_pier_support_id, 'sw_conn_arcade_corner_pier_chamfer');

  for (const bridgeId of ['brg_copperanvil_riveted_iron_truss_bridge', 'brg_copperanvil_basalt_truss_bridge']) {
    const entry = spanCat.entries.find((e) => e.glb_id === bridgeId);
    assert.ok(entry, `missing span_catalog entry ${bridgeId}`);
    assert.equal(entry.pier_support_id, 'bld_univ_slim_stone_bridge_pier', `${bridgeId} must route to slim stone pier`);
    assert.equal(entry.fallback_pier_support_id, 'sw_conn_arcade_corner_pier_chamfer', `${bridgeId} must specify chamfer fallback`);
  }

  const assemblerSrc = fs.readFileSync(ASSEMBLER_PATH, 'utf8');
  assert.ok(assemblerSrc.includes('bld_univ_slim_stone_bridge_pier'));
  assert.ok(assemblerSrc.includes('sw_conn_arcade_corner_pier_chamfer'));
  assert.ok(assemblerSrc.includes('fallback_pier_support_id'));
  assert.ok(assemblerSrc.includes('res://data/worldgen/modular_snap_kits.v1.json'));
});

test('modular_snap_kits.v1.json covers all 6 families, 6 cultures, and 10 canonical profiles', () => {
  const doc = JSON.parse(fs.readFileSync(KITS_CANONICAL_PATH, 'utf8'));
  assert.equal(doc.schema_version, 'modular_snap_kits_v1');
  assert.equal(doc.summary.kit_count, doc.kits.length);
  assert.equal(doc.summary.piece_count, doc.pieces.length);
  assert.equal(doc.kits.length, REQUIRED_PROFILES.length * REQUIRED_CULTURES.length);

  const familiesSeen = new Set(doc.kits.map((k) => k.family));
  for (const fam of ALLOWED_FAMILIES) {
    assert.ok(familiesSeen.has(fam), `missing family '${fam}'`);
  }

  for (const profileId of REQUIRED_PROFILES) {
    for (const cultureId of REQUIRED_CULTURES) {
      const match = doc.kits.find((k) => k.profileId === profileId && k.cultureId === cultureId);
      assert.ok(match, `missing kit for profile=${profileId} culture=${cultureId}`);
      if (match.family === 'bridge' && cultureId === 'ironvein') {
        assert.equal(match.catalogPierId, 'bld_univ_slim_stone_bridge_pier');
        assert.equal(match.catalogFallbackPierId, 'sw_conn_arcade_corner_pier_chamfer');
      }
    }
  }
});

test('every piece passes validateModularKitPiece, strict schema key checks, and validateModularKitSet', () => {
  const schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
  const allowedMkKeys = new Set(Object.keys(schema.properties));
  const allowedSocketKeys = new Set(Object.keys(schema.$defs.snapSocket.properties));
  const allowedWalkKeys = new Set(Object.keys(schema.$defs.walkableSurface.properties));
  const allowedSolidKeys = new Set(Object.keys(schema.$defs.solidCollider.properties));
  const allowedHollowKeys = new Set(Object.keys(schema.$defs.hollowClearance.properties));
  const doc = JSON.parse(fs.readFileSync(KITS_CANONICAL_PATH, 'utf8'));

  for (const item of doc.pieces) {
    const mk = item.modularKit;
    for (const key of Object.keys(mk)) {
      assert.ok(allowedMkKeys.has(key), `${item.entryId}: unexpected modularKit key '${key}'`);
    }
    for (const reqKey of schema.required) {
      assert.ok(Object.hasOwn(mk, reqKey), `${item.entryId}: missing required key '${reqKey}'`);
    }
    for (const s of mk.snapSockets) {
      for (const k of Object.keys(s)) {
        assert.ok(allowedSocketKeys.has(k), `${item.entryId}.${s.id}: unexpected socket key '${k}'`);
      }
    }
    for (const w of mk.walkableSurfaces) {
      for (const k of Object.keys(w)) {
        assert.ok(allowedWalkKeys.has(k), `${item.entryId}.${w.id}: unexpected walkable key '${k}'`);
      }
    }
    for (const c of mk.solidColliders) {
      for (const k of Object.keys(c)) {
        assert.ok(allowedSolidKeys.has(k), `${item.entryId}.${c.id}: unexpected collider key '${k}'`);
      }
    }
    for (const h of mk.hollowClearances) {
      for (const k of Object.keys(h)) {
        assert.ok(allowedHollowKeys.has(k), `${item.entryId}.${h.id}: unexpected hollow key '${k}'`);
      }
    }

    const res = validateModularKitPiece(mk, { entryId: item.entryId, boundsM: item.boundsM });
    assert.equal(res.ok, true, `${item.entryId} failed: ${res.errors.join('; ')}`);
    assert.equal(res.warnings.length, 0, `${item.entryId} had warnings: ${res.warnings.join('; ')}`);
  }

  const setRes = validateModularKitSet(doc.pieces, { strictPierRefs: true });
  assert.equal(setRes.ok, true, `set validation failed: ${setRes.errors.join('; ')}`);
  assert.equal(setRes.warnings.length, 0, `set warnings: ${setRes.warnings.join('; ')}`);

  const cliOut = execFileSync(
    process.execPath,
    [GATE_PATH, '--file', 'data/worldgen/modular_snap_kits.v1.json', '--json'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  const parsed = JSON.parse(cliOut);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.errors.length, 0);
});

test('all 60 canonical assemblies snap within exact socket, deckY, normal, and pier embed tolerances', () => {
  const doc = JSON.parse(fs.readFileSync(KITS_CANONICAL_PATH, 'utf8'));
  const byId = new Map(doc.pieces.map((p) => [p.entryId, p]));

  let verifiedJoints = 0;
  let verifiedPierStacks = 0;

  for (const kit of doc.kits) {
    assert.ok(Array.isArray(kit.canonicalAssembly) && kit.canonicalAssembly.length >= 3, `${kit.kitId} assembly too short`);

    const placedHorizontal = [];
    const placedPiers = [];

    for (const inst of kit.canonicalAssembly) {
      const piece = byId.get(inst.entryId);
      assert.ok(piece, `${kit.kitId}: unknown assembly piece '${inst.entryId}'`);
      const mk = piece.modularKit;
      const worldSockets = mk.snapSockets.map((s) => ({
        id: s.id,
        role: s.role,
        profileId: s.profileId,
        worldPos: add3(inst.pos, rotY(s.pos, inst.rotYDeg)),
        worldNormal: rotY(s.normal, inst.rotYDeg),
        worldDeckY: inst.pos[1] + s.deckY,
        minEmbedM: s.minEmbedM,
      }));
      const rec = { inst, mk, worldSockets };
      if (inst.stackedUnder) {
        placedPiers.push(rec);
      } else {
        placedHorizontal.push(rec);
      }
    }

    // Every horizontal piece after the first must mate at least one socket flush onto a prior piece's opposing socket
    for (let i = 1; i < placedHorizontal.length; i += 1) {
      const cur = placedHorizontal[i];
      let bestMatch = null;
      for (let j = 0; j < i; j += 1) {
        const prev = placedHorizontal[j];
        for (const cs of cur.worldSockets) {
          if (cs.role === 'pier_down') continue;
          for (const ps of prev.worldSockets) {
            if (ps.role === 'pier_down') continue;
            const d = dist3(cs.worldPos, ps.worldPos);
            if (d <= JOINT_TOL_M) {
              bestMatch = { cs, ps, d };
              break;
            }
          }
          if (bestMatch) break;
        }
        if (bestMatch) break;
      }
      assert.ok(bestMatch, `${kit.kitId}: horizontal piece #${i} (${cur.inst.entryId}) failed to snap within ${JOINT_TOL_M}m`);
      assert.equal(
        bestMatch.cs.profileId,
        bestMatch.ps.profileId,
        `${kit.kitId}: mismatched profileId across joint (${bestMatch.cs.profileId} vs ${bestMatch.ps.profileId})`
      );
      assert.ok(
        Math.abs(bestMatch.cs.worldDeckY - bestMatch.ps.worldDeckY) <= DECK_Y_TOL_M,
        `${kit.kitId}: deckY step exceeded ${DECK_Y_TOL_M}m`
      );
      assert.ok(
        dot3(bestMatch.cs.worldNormal, bestMatch.ps.worldNormal) <= -1 + NORMAL_TOL,
        `${kit.kitId}: mating normals not opposing (dot=${dot3(bestMatch.cs.worldNormal, bestMatch.ps.worldNormal)})`
      );
      verifiedJoints += 1;
    }

    // Every stacked pier shaft/foot must align plumb under its parent pier_down socket with embed >= 1.5m
    const allPlaced = [...placedHorizontal, ...placedPiers];
    for (const pier of placedPiers) {
      const parent = allPlaced.find((p) => p.inst.entryId === pier.inst.stackedUnder);
      assert.ok(parent, `${kit.kitId}: pier '${pier.inst.entryId}' missing parent '${pier.inst.stackedUnder}'`);
      const topY = pier.inst.pos[1] + (pier.mk.heightM || 0);
      const matchingSock = parent.worldSockets.find(
        (s) =>
          s.role === 'pier_down' &&
          Math.hypot(s.worldPos[0] - pier.inst.pos[0], s.worldPos[2] - pier.inst.pos[2]) <= JOINT_TOL_M &&
          Math.abs(s.worldPos[1] - topY) <= JOINT_TOL_M
      );
      assert.ok(matchingSock, `${kit.kitId}: pier '${pier.inst.entryId}' top [${pier.inst.pos[0]}, ${topY}, ${pier.inst.pos[2]}] misaligned with parent pier_down socket`);
      assert.ok((matchingSock.minEmbedM ?? MIN_PIER_EMBED_M) >= MIN_PIER_EMBED_M);
      verifiedPierStacks += 1;
    }
  }

  assert.ok(verifiedJoints >= 210, `expected >= 210 verified joints, got ${verifiedJoints}`);
  assert.ok(verifiedPierStacks >= 60, `expected >= 60 verified pier stacks, got ${verifiedPierStacks}`);
});

test('all touched files pass repo hygiene and redline checks', () => {
  const files = [
    KITS_CANONICAL_PATH,
    SPAN_CANONICAL_PATH,
    ASSEMBLER_PATH,
    path.join(REPO_ROOT, 'godot/tests/headless_modular_span_assembler.gd'),
    path.join(REPO_ROOT, 'tests/modular-snap-kits.test.js'),
  ];
  const badParticle = 'Particle' + 'ProcessMaterial';
  const badFog = 'FOG' + ' =';
  const badGlobal = 'global_shader_parameter' + '_get(';
  const badMiddot = ' \u00b7 ';
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

  for (const abs of files) {
    const txt = fs.readFileSync(abs, 'utf8');
    const rel = path.relative(REPO_ROOT, abs);
    assert.equal(txt.includes(badParticle), false, `${rel} references ${badParticle}`);
    assert.equal(txt.includes(badFog), false, `${rel} writes ${badFog}`);
    assert.equal(txt.includes(badGlobal), false, `${rel} calls ${badGlobal}`);
    assert.equal(txt.includes(badMiddot), false, `${rel} contains spaced middot`);
    assert.equal(emojiRe.test(txt), false, `${rel} contains Unicode emoji`);
  }
});
