/**
 * @file tests/monster-thin-families-expansion.test.js
 * Canonical verification suite for Wave 2C thin monster family expansions:
 * - zombie (8 -> 12): Sunken Bell Plague Bearer & Crypt Knight Revenant
 * - ogre (8 -> 12): Ogre War-Chief & Frostcrag Tyrant
 * - cave_spider (4 -> 8): Broodmother Matriarch, Cinderweb Stalker & Frostsilk Lurker
 * - giant_bat (4 -> 7): Bloodwing Sovereign, Deepwell Echo-Lord & Ashwing Shrieker
 * - kobold (20 -> 32): Sapper-Alchemist & Crystal-Delver
 * - skeleton (20 -> 36): Bell-Chanter Caster & Ash-Legion Archer (live + base sculptors)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { checkFamilyModel, familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { declaredLooks, familyCoverage } from '../src/core/creature_motion/FamilyCoverage.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import {
  pack as corePack,
} from '../src/content/packs/fauna/creature_families_core/index.js';
import {
  pack as hostilesPack,
  VARIANT_MATRICES as HOSTILES_VARIANT_MATRICES,
} from '../src/content/packs/fauna/creature_families_hostiles/index.js';
import {
  buildSkeletonCryptWarden as buildSkeletonBase,
  VARIANT_MATRIX as SKELETON_BASE_MATRIX,
} from '../src/content/packs/fauna/creature_families_core/fam_skeleton_base.js';
import {
  VARIANT_MATRIX as SKELETON_LIVE_MATRIX,
} from '../src/content/packs/fauna/creature_families_core/b6_p2_skeleton_crypt_warden.js';
import {
  loadSemanticMaterialTable,
  resolveDeclaredMaterial,
} from '../scripts/export/lib/semantic-materials.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const TABLE = loadSemanticMaterialTable();
const ALL_ENTRIES = [...corePack.entries, ...hostilesPack.entries];

const EXPECTED_COUNTS = Object.freeze({
  zombie: 12,
  ogre: 12,
  cave_spider: 8,
  giant_bat: 7,
  kobold: 32,
  skeleton: 36,
});

const NEW_SIGNATURE_LOOKS = Object.freeze([
  { id: 'cfam_zombie_crypt_shambler', familyId: 'zombie', baseLook: { familyId: 'zombie', rank: 'common', specialty: null, form: 'base', regional: null }, look: { familyId: 'zombie', rank: 'elite', specialty: null, form: 'plague_bearer', regional: null } },
  { id: 'cfam_zombie_crypt_shambler', familyId: 'zombie', baseLook: { familyId: 'zombie', rank: 'common', specialty: null, form: 'base', regional: null }, look: { familyId: 'zombie', rank: 'elite', specialty: null, form: 'crypt_knight', regional: null } },
  { id: 'cfam_ogre_crag_brute', familyId: 'ogre', baseLook: { familyId: 'ogre', rank: 'common', specialty: null, form: 'base', regional: null }, look: { familyId: 'ogre', rank: 'elite', specialty: null, form: 'warchief', regional: null } },
  { id: 'cfam_ogre_crag_brute', familyId: 'ogre', baseLook: { familyId: 'ogre', rank: 'common', specialty: null, form: 'base', regional: null }, look: { familyId: 'ogre', rank: 'elite', specialty: null, form: 'frostcrag', regional: null } },
  { id: 'cfam_spider_cave_weaver', familyId: 'cave_spider', baseLook: { familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'base', regional: null }, look: { familyId: 'cave_spider', rank: 'elite', specialty: null, form: 'broodmother', regional: null } },
  { id: 'cfam_spider_cave_weaver', familyId: 'cave_spider', baseLook: { familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'base', regional: null }, look: { familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'cinderweb', regional: null } },
  { id: 'cfam_spider_cave_weaver', familyId: 'cave_spider', baseLook: { familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'base', regional: null }, look: { familyId: 'cave_spider', rank: 'elite', specialty: null, form: 'cinderweb', regional: null } },
  { id: 'cfam_spider_cave_weaver', familyId: 'cave_spider', baseLook: { familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'base', regional: null }, look: { familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'frostsilk', regional: null } },
  { id: 'cfam_bat_echo_giant', familyId: 'giant_bat', baseLook: { familyId: 'giant_bat', rank: 'adult', specialty: null, form: 'base', regional: null }, look: { familyId: 'giant_bat', rank: 'elite', specialty: null, form: 'bloodwing', regional: null } },
  { id: 'cfam_bat_echo_giant', familyId: 'giant_bat', baseLook: { familyId: 'giant_bat', rank: 'adult', specialty: null, form: 'base', regional: null }, look: { familyId: 'giant_bat', rank: 'elite', specialty: null, form: 'echo_lord', regional: null } },
  { id: 'cfam_bat_echo_giant', familyId: 'giant_bat', baseLook: { familyId: 'giant_bat', rank: 'adult', specialty: null, form: 'base', regional: null }, look: { familyId: 'giant_bat', rank: 'adult', specialty: null, form: 'ashwing', regional: null } },
  { id: 'cfam_kobold_warren_hierarchy', familyId: 'kobold', baseLook: { familyId: 'kobold', rank: 'chief', specialty: null, form: 'base', regional: null }, look: { familyId: 'kobold', rank: 'chief', specialty: null, form: 'sapper_alchemist', regional: null } },
  { id: 'cfam_kobold_warren_hierarchy', familyId: 'kobold', baseLook: { familyId: 'kobold', rank: 'chief', specialty: null, form: 'base', regional: null }, look: { familyId: 'kobold', rank: 'chief', specialty: null, form: 'crystal_delver', regional: null } },
  { id: 'cfam_kobold_warren_hierarchy', familyId: 'kobold', baseLook: { familyId: 'kobold', rank: 'specialist', specialty: 'archer', form: 'base', regional: null }, look: { familyId: 'kobold', rank: 'specialist', specialty: 'archer', form: 'sapper_alchemist', regional: null } },
  { id: 'cfam_kobold_warren_hierarchy', familyId: 'kobold', baseLook: { familyId: 'kobold', rank: 'specialist', specialty: 'heavy', form: 'base', regional: null }, look: { familyId: 'kobold', rank: 'specialist', specialty: 'heavy', form: 'crystal_delver', regional: null } },
  { id: 'cfam_skeleton_crypt_warden', familyId: 'skeleton', baseLook: { familyId: 'skeleton', rank: 'warden', specialty: null, form: 'base', regional: null }, look: { familyId: 'skeleton', rank: 'warden', specialty: null, form: 'bell_chanter', regional: null } },
  { id: 'cfam_skeleton_crypt_warden', familyId: 'skeleton', baseLook: { familyId: 'skeleton', rank: 'warden', specialty: null, form: 'base', regional: null }, look: { familyId: 'skeleton', rank: 'warden', specialty: null, form: 'ash_archer', regional: null } },
  { id: 'cfam_skeleton_crypt_warden', familyId: 'skeleton', baseLook: { familyId: 'skeleton', rank: 'specialist', specialty: 'archer', form: 'base', regional: null }, look: { familyId: 'skeleton', rank: 'specialist', specialty: 'archer', form: 'ash_archer', regional: null } },
  { id: 'cfam_skeleton_crypt_warden', familyId: 'skeleton', baseLook: { familyId: 'skeleton', rank: 'veteran', specialty: null, form: 'base', regional: null }, look: { familyId: 'skeleton', rank: 'veteran', specialty: null, form: 'bell_chanter', regional: null } },
]);

const EDITED_FAUNA_FILES = Object.freeze([
  'src/content/packs/fauna/creature_families_hostiles/fam_zombie_risen.js',
  'src/content/packs/fauna/creature_families_hostiles/fam_ogre_brute.js',
  'src/content/packs/fauna/creature_families_hostiles/fam_spider_cave.js',
  'src/content/packs/fauna/creature_families_hostiles/fam_bat_giant.js',
  'src/content/packs/fauna/creature_families_hostiles/fam_kobold_elite.js',
  'src/content/packs/fauna/creature_families_core/fam_skeleton_base.js',
  'src/content/packs/fauna/creature_families_core/b6_p2_skeleton_crypt_warden.js',
]);

function tupleKey(t) {
  return JSON.stringify([t.familyId, t.rank, t.specialty, t.form, t.regional]);
}

function measureHandle(entry, look, lodLevel = 0) {
  const badMaterials = [];
  const handle = entry.buildVisual({
    lodLevel,
    look,
    inspectGrid(g, boneName) {
      const cells = g.packedCells ?? g.cells;
      const seen = new Set();
      for (let i = 0; i < cells.length; i += 1) {
        if (cells[i]) seen.add((cells[i] >>> 24) & 0xff);
      }
      for (const id of seen) {
        const key = g.materialKeys?.[id - 1];
        const resolved = key ? resolveDeclaredMaterial(key, TABLE) : null;
        if (!key || key === 'matte_voxel' || !resolved || resolved.id === TABLE.unknownSolid.id) {
          badMaterials.push(`${boneName}:${String(key)}`);
        }
      }
    },
  });
  try {
    let verts = 0;
    let nonFinite = 0;
    for (const joint of Object.values(handle.joints ?? {})) {
      for (const buf of joint.buffers ?? []) {
        const pos = buf.positions;
        verts += pos.length / 3;
        for (let i = 0; i < pos.length; i += 1) {
          if (!Number.isFinite(pos[i])) nonFinite += 1;
        }
      }
    }
    const size = [
      handle.bounds.max.x - handle.bounds.min.x,
      handle.bounds.max.y - handle.bounds.min.y,
      handle.bounds.max.z - handle.bounds.min.z,
    ];
    return {
      solidVoxels: handle.stats.solidVoxels,
      verts,
      nonFinite,
      draws: handle.stats.drawCalls,
      minY: handle.bounds.min.y,
      sizeKey: size.map((v) => v.toFixed(3)).join('x'),
      badMaterials,
    };
  } finally {
    handle.dispose?.();
  }
}

test('hygiene: zero three imports, zero deprecated overrides, zero spaced middots, zero emoji', () => {
  const spacedMiddot = new RegExp(' \\u00b7 ');
  const emojiRe = /\p{Extended_Pictographic}/u;
  const threeRe = /^\s*(?:import|export)\s[\s\S]*?from\s+['"]three['"]/m;
  const forbiddenRe = /_apply[A-Za-z0-9_]*BotwClip|\bHIGH_TIER_VARIANTS\b/;
  for (const rel of EDITED_FAUNA_FILES) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(threeRe.test(src), false, `${rel} must not import three`);
    assert.equal(forbiddenRe.test(src), false, `${rel} must not contain deprecated BotW override or HIGH_TIER_VARIANTS`);
    assert.equal(spacedMiddot.test(src), false, `${rel} must not contain spaced middot`);
    const emojis = (src.match(new RegExp(emojiRe.source, 'gu')) || []).filter((ch) => {
      const cp = ch.codePointAt(0);
      return cp !== 0x00a9 && cp !== 0x00ae && cp !== 0x2122;
    });
    assert.deepEqual(emojis, [], `${rel} must not contain Unicode emoji`);
  }
});

test('all 6 thin families reach 100% canonical FamilyCatalog coverage and match VARIANT_MATRIX entries', () => {
  for (const [familyId, expectedCount] of Object.entries(EXPECTED_COUNTS)) {
    const spec = families.byCard[familyId];
    assert.ok(spec?.family?.lookTable, `${familyId} must bind canonical lookTable`);
    const cov = familyCoverage(spec, ALL_ENTRIES);
    assert.equal(cov.missing.length, 0, `${familyId} missing looks: ${JSON.stringify(cov.missing)}`);
    assert.equal(cov.covered.length, expectedCount, `${familyId} expected ${expectedCount} looks, got ${cov.covered.length}`);
  }

  for (const [entryId, familyId] of [
    ['cfam_zombie_crypt_shambler', 'zombie'],
    ['cfam_ogre_crag_brute', 'ogre'],
    ['cfam_spider_cave_weaver', 'cave_spider'],
    ['cfam_bat_echo_giant', 'giant_bat'],
  ]) {
    const spec = families.byCard[familyId];
    const vmKeys = new Set(HOSTILES_VARIANT_MATRICES[entryId].looks.map((r) => tupleKey(r.look)));
    for (const look of spec.family.lookTable.looks) {
      assert.equal(vmKeys.has(tupleKey(look)), true, `${entryId} VARIANT_MATRIX missing ${JSON.stringify(look)}`);
    }
  }

  const koboldEliteKeys = new Set(HOSTILES_VARIANT_MATRICES.cfam_kobold_warren_hierarchy.looks.map(tupleKey));
  for (const look of families.byCard.kobold.family.lookTable.models.elite.looks) {
    assert.equal(koboldEliteKeys.has(tupleKey(look)), true, `kobold elite VARIANT_MATRIX missing ${JSON.stringify(look)}`);
  }

  const skelBaseKeys = new Set(SKELETON_BASE_MATRIX.map(tupleKey));
  for (const look of families.byCard.skeleton.family.lookTable.looks) {
    assert.equal(skelBaseKeys.has(tupleKey(look)), true, `fam_skeleton_base VARIANT_MATRIX missing ${JSON.stringify(look)}`);
  }
  assert.ok(SKELETON_LIVE_MATRIX.forms.includes('bell_chanter'));
  assert.ok(SKELETON_LIVE_MATRIX.forms.includes('ash_archer'));
});

test('every new canonical look resolves via familyLook, mounts cleanly, emits 0 matte_voxel, and builds distinct 3D geometry', () => {
  const channels = new SpecialMaterialChannels();
  const visuals = new FamilyVisuals({
    channels,
    resolveEntry: (look) => {
      const spec = families.byCard[look.familyId];
      return ALL_ENTRIES.find((e) => e.creatureFamily?.id === look.familyId && declaredLooks(spec, e)(look)) ?? null;
    },
  });

  const baseCache = new Map();
  try {
    for (const row of NEW_SIGNATURE_LOOKS) {
      const spec = families.byCard[row.familyId];
      const entry = ALL_ENTRIES.find((e) => e.id === row.id);
      assert.ok(entry, `Missing entry ${row.id}`);
      assert.equal(declaredLooks(spec, entry)(row.look), true, `${row.id} must declare ${JSON.stringify(row.look)}`);

      const tier = spec.family.lookTable.tiers.findIndex((t) => t && t.rank === row.look.rank);
      assert.ok(tier >= 0, `Missing tier for ${row.look.rank}`);
      const biomeId = spec.biomes[0];
      const selection = {
        form: row.look.form,
        regional: row.look.regional,
        ...(row.look.specialty !== null ? { specialty: row.look.specialty } : {}),
      };
      const app = appearance(`exp_${row.familyId}_${row.look.form}`, spec.speciesId, biomeId, tier, '00000000', []);
      assert.deepEqual(familyLook(spec, app, selection), row.look);

      const mounted = visuals.mount(spec, app, 0, selection);
      assert.ok(mounted, `FamilyVisuals.mount failed for ${JSON.stringify(row.look)}`);
      mounted.dispose();

      const baseKey = `${row.id}|${tupleKey(row.baseLook)}`;
      if (!baseCache.has(baseKey)) {
        baseCache.set(baseKey, measureHandle(entry, row.baseLook, 0));
      }
      const baseMetrics = baseCache.get(baseKey);
      const metrics = measureHandle(entry, row.look, 0);

      assert.deepEqual(metrics.badMaterials, [], `${row.id} ${JSON.stringify(row.look)} bad materials`);
      assert.equal(metrics.nonFinite, 0, `${row.id} ${JSON.stringify(row.look)} non-finite vertex`);
      const drawCap = row.familyId === 'cave_spider' ? 27 : 24;
      assert.ok(metrics.draws <= drawCap, `${row.id} ${JSON.stringify(row.look)} draws=${metrics.draws} > ${drawCap}`);
      assert.ok(Math.abs(metrics.minY) <= 0.002, `${row.id} ${JSON.stringify(row.look)} minY=${metrics.minY}`);
      assert.ok(metrics.verts > 0 && metrics.verts <= 135000, `${row.id} ${JSON.stringify(row.look)} verts=${metrics.verts}`);
      assert.ok(
        metrics.solidVoxels !== baseMetrics.solidVoxels || metrics.verts !== baseMetrics.verts || metrics.sizeKey !== baseMetrics.sizeKey,
        `${row.id} ${JSON.stringify(row.look)} must differ geometrically from base`
      );

      // Verify LOD0/LOD1 checkFamilyModel compliance
      const h1 = entry.buildVisual({ lodLevel: 1, look: row.look });
      try {
        assert.equal(checkFamilyModel(spec, entry, h1), true);
      } finally {
        h1.dispose?.();
      }
    }
  } finally {
    channels.dispose();
  }

  // Also verify fallback fam_skeleton_base.js produces distinct 3D geometry
  const skelBase = buildSkeletonBase({ lodLevel: 0, look: { familyId: 'skeleton', rank: 'warden', specialty: null, form: 'base', regional: null } });
  const skelBell = buildSkeletonBase({ lodLevel: 0, look: { familyId: 'skeleton', rank: 'warden', specialty: null, form: 'bell_chanter', regional: null } });
  const skelAsh = buildSkeletonBase({ lodLevel: 0, look: { familyId: 'skeleton', rank: 'warden', specialty: null, form: 'ash_archer', regional: null } });
  try {
    assert.notEqual(skelBell.stats.solidVoxels, skelBase.stats.solidVoxels);
    assert.notEqual(skelAsh.stats.solidVoxels, skelBase.stats.solidVoxels);
    assert.notEqual(skelBell.stats.solidVoxels, skelAsh.stats.solidVoxels);
  } finally {
    skelBase.dispose?.();
    skelBell.dispose?.();
    skelAsh.dispose?.();
  }
});
