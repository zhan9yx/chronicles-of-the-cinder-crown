import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pack as corePack } from '../src/content/packs/fauna/creature_families_core/index.js';
import { pack as hostilesPack } from '../src/content/packs/fauna/creature_families_hostiles/index.js';
import { pack as expansionPack } from '../src/content/packs/fauna/creature_families_expansion/index.js';
import { pack as faunaPack } from '../src/content/packs/fauna/index.js';
import { pack as ambientPack } from '../src/content/packs/fauna/ambient_wildlife_and_critters/index.js';
import {
  loadSemanticMaterialTable,
  resolveDeclaredMaterial,
} from '../scripts/export/lib/semantic-materials.mjs';

const TABLE = loadSemanticMaterialTable();
const REPO_ROOT = process.cwd();

const MONSTER_VARIANT_SPEC = Object.freeze([
  // Core Wild Monsters (4 families, 12 high-tier variants)
  { pack: corePack, id: 'cfam_wolf_grey_pack', family: 'wolf', variants: ['dire_alpha', 'frostfang_stalker', 'ash_mane_howler'] },
  { pack: corePack, id: 'cfam_bear_mossback_wild', family: 'bear', variants: ['elder_grizzly', 'mossback_bruin', 'rime_claw_matriarch'] },
  { pack: corePack, id: 'cfam_boar_bramble_wild', family: 'boar', variants: ['iron_tusk_razorback', 'bramble_mane_tusker'] },
  { pack: corePack, id: 'cfam_slime_mire_gel', family: 'slime', variants: ['acid_mire', 'magma_core', 'crystal_spire', 'split_gel_brood'] },

  // Core Hostile Monsters (5 families, 17 high-tier variants)
  { pack: hostilesPack, id: 'cfam_lizardfolk_marsh_stalker', family: 'lizardfolk', variants: ['marsh_stalker', 'reed_blowgunner'] },
  { pack: hostilesPack, id: 'cfam_lizardfolk_marsh_hierarchy', family: 'lizardfolk', variants: ['sun_crest_chieftain', 'spine_frill_shaman'] },
  { pack: hostilesPack, id: 'cfam_spider_cave_weaver', family: 'cave_spider', variants: ['venomsilk_weaver', 'broodmother_matriarch', 'chitin_ambush_lurker'] },
  { pack: hostilesPack, id: 'cfam_bat_echo_giant', family: 'giant_bat', variants: ['echo_screech_stalker', 'bloodwing_colony_lord', 'pale_cavern_swooper'] },
  { pack: hostilesPack, id: 'cfam_zombie_crypt_shambler', family: 'zombie', variants: ['grave_crawler', 'plague_hulk', 'crypt_grappler', 'rusted_militia_revenant'] },
  { pack: hostilesPack, id: 'cfam_ogre_crag_brute', family: 'ogre', variants: ['boulder_heaver', 'iron_club_tyrant', 'bone_trophy_chieftain'] },

  // Expansion Elementals & Common Hostiles (7 families, 22 high-tier variants)
  { pack: expansionPack, id: 'cfam_fire_elemental_base', family: 'fire_elemental', variants: ['cinder_colossus', 'solar_inferno', 'sulfur_pyre'] },
  { pack: expansionPack, id: 'cfam_ice_elemental_base', family: 'ice_elemental', variants: ['glacier_spire', 'aurora_archon'] },
  { pack: expansionPack, id: 'cfam_ice_elemental_elite', family: 'ice_elemental', variants: ['abyssal_sovereign'] },
  { pack: expansionPack, id: 'cfam_bandit_base', family: 'bandit', variants: ['highwayman', 'crossbow_lookout'] },
  { pack: expansionPack, id: 'cfam_bandit_elite', family: 'bandit', variants: ['raider_captain', 'highway_king'] },
  { pack: expansionPack, id: 'cfam_giant_rat_base', family: 'giant_rat', variants: ['plague_gnawer', 'mangy_scavenger'] },
  { pack: expansionPack, id: 'cfam_giant_rat_elite', family: 'giant_rat', variants: ['sewer_brood_alpha'] },
  { pack: expansionPack, id: 'cfam_troll_base', family: 'troll', variants: ['moss_regen_troll', 'crag_hide_brute'] },
  { pack: expansionPack, id: 'cfam_troll_elite', family: 'troll', variants: ['cavern_war_troll'] },
  { pack: expansionPack, id: 'cfam_goatman_base', family: 'goatman', variants: ['ram_horn_charger', 'horn_cleaver'] },
  { pack: expansionPack, id: 'cfam_goatman_elite', family: 'goatman', variants: ['cliff_shaman'] },
  { pack: expansionPack, id: 'cfam_werewolf_base', family: 'werewolf', variants: ['bloodmoon_stalker', 'pack_render_alpha'] },
  { pack: expansionPack, id: 'cfam_werewolf_elite', family: 'werewolf', variants: ['bloodmoon_alpha'] },
]);

const CLEANED_FAUNA_EXTRAS = Object.freeze([
  { pack: faunaPack, id: 'c2_fauna_coastal_humpback_whale' },
  { pack: ambientPack, id: 'c10_amb_lotus_pond_frogs' },
]);

function collectMeshBuffers(handle) {
  const bufs = [];
  if (Array.isArray(handle?.meshData)) {
    for (const m of handle.meshData) {
      if (m?.positions) bufs.push(m);
    }
  }
  if (Array.isArray(handle?.buffers)) {
    for (const m of handle.buffers) {
      if (m?.positions) bufs.push(m);
    }
  }
  if (handle?.joints && typeof handle.joints === 'object') {
    for (const joint of Object.values(handle.joints)) {
      if (Array.isArray(joint?.buffers)) {
        for (const m of joint.buffers) {
          if (m?.positions) bufs.push(m);
        }
      }
    }
  }
  if (handle?.bones && typeof handle.bones === 'object') {
    for (const bone of Object.values(handle.bones)) {
      if (Array.isArray(bone?.meshes)) {
        for (const m of bone.meshes) {
          if (m?.positions) bufs.push(m);
        }
      }
      if (Array.isArray(bone?.buffers)) {
        for (const m of bone.buffers) {
          if (m?.positions) bufs.push(m);
        }
      }
    }
  }
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    const posAttr = node.geometry?.attributes?.position?.array;
    if (posAttr && posAttr.length > 0) bufs.push({ positions: posAttr });
    if (Array.isArray(node.children)) {
      for (const ch of node.children) visit(ch);
    }
  };
  visit(handle?.object3D);
  visit(handle?.root);
  return bufs;
}

function buildAndInspect(entry, variant = null) {
  const badMaterials = new Set();
  const handle = entry.buildVisual({
    lodLevel: 0,
    ...(variant ? { variant } : {}),
    inspectGrid(g, boneName) {
      const cells = g.packedCells ?? g.cells;
      const seenIds = new Set();
      for (let i = 0; i < cells.length; i += 1) {
        if (cells[i]) seenIds.add((cells[i] >>> 24) & 0xff);
      }
      for (const mid of seenIds) {
        const key = g.materialKeys?.[mid - 1];
        const resolved = key ? resolveDeclaredMaterial(key, TABLE) : null;
        if (!key || key === 'matte_voxel' || !resolved || resolved.id === TABLE.unknownSolid.id) {
          badMaterials.add(`${boneName}:${String(key)}`);
        }
      }
    },
  });
  assert.ok(handle, `${entry.id} (${variant ?? 'base'}) failed to return a handle`);
  assert.ok(handle.bounds?.min && handle.bounds?.max, `${entry.id} (${variant ?? 'base'}) missing bounds`);
  assert.ok(
    Number.isFinite(handle.bounds.min.y) && handle.bounds.min.y >= -0.02,
    `${entry.id} (${variant ?? 'base'}) invalid grounding minY=${handle.bounds.min.y}`,
  );
  assert.equal(
    badMaterials.size,
    0,
    `${entry.id} (${variant ?? 'base'}) emitted disallowed/unknown materials: ${[...badMaterials].join(', ')}`,
  );

  const buffers = collectMeshBuffers(handle);
  assert.ok(buffers.length > 0, `${entry.id} (${variant ?? 'base'}) produced zero mesh buffers`);
  let totalPositions = 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    assert.ok(pos && pos.length > 0, `${entry.id} (${variant ?? 'base'}) has empty positions buffer`);
    totalPositions += pos.length;
    for (let i = 0; i < pos.length; i += 1) {
      assert.ok(Number.isFinite(pos[i]), `${entry.id} (${variant ?? 'base'}) has non-finite vertex coord at index ${i}`);
    }
  }
  assert.ok(totalPositions > 0, `${entry.id} (${variant ?? 'base'}) has 0 total position floats`);

  const summary = {
    solidVoxels: handle.stats?.solidVoxels ?? 0,
    drawCalls: handle.stats?.drawCalls ?? 0,
    totalPositions,
    minY: handle.bounds.min.y,
  };
  handle.dispose?.();
  return summary;
}

function walkJsFiles(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) walkJsFiles(abs, out);
    else if (ent.isFile() && ent.name.endsWith('.js')) out.push(abs);
  }
  return out;
}

function stripJsComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
}

test('exact 51 high-tier variants across the 14+ wild, hostile, and expansion monster families build cleanly with 0 matte_voxel and distinct 3D geometry', () => {
  const totalVariants = MONSTER_VARIANT_SPEC.reduce((sum, spec) => sum + spec.variants.length, 0);
  assert.equal(totalVariants, 51, `Expected 51 high-tier variants, got ${totalVariants}`);

  for (const spec of MONSTER_VARIANT_SPEC) {
    const entry = spec.pack.entries.find((e) => e.id === spec.id);
    assert.ok(entry, `Missing pack entry for ${spec.id}`);
    const base = buildAndInspect(entry, null);
    assert.ok(base.solidVoxels > 0, `${spec.id} base solidVoxels must be > 0`);

    for (const variant of spec.variants) {
      const v = buildAndInspect(entry, variant);
      assert.ok(v.solidVoxels > 0, `${spec.id}::${variant} solidVoxels must be > 0`);
      assert.notEqual(
        v.solidVoxels,
        base.solidVoxels,
        `${spec.id}::${variant} must have distinct sculpted 3D voxel geometry from default base (both ${base.solidVoxels})`,
      );
    }
  }
});

test('cleaned humpback whale and lotus pond frogs emit zero matte_voxel and finite grounded geometry', () => {
  for (const { pack, id } of CLEANED_FAUNA_EXTRAS) {
    const entry = pack.entries.find((e) => e.id === id);
    assert.ok(entry, `Missing pack entry for ${id}`);
    const res = buildAndInspect(entry, null);
    assert.ok(res.solidVoxels > 0, `${id} solidVoxels must be > 0`);
  }
});

test('static code-only hygiene: zero real matte_voxel across upgraded monster/fauna packs and zero runtime sculpt matte_voxel across all of src/content/packs/fauna/', () => {
  const strictZeroDirs = [
    path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_core'),
    path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_hostiles'),
    path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_expansion'),
    path.join(REPO_ROOT, 'src/content/packs/fauna/ambient_wildlife_and_critters'),
  ];
  const strictFiles = [
    ...strictZeroDirs.flatMap((d) => walkJsFiles(d)),
    ...fs
      .readdirSync(path.join(REPO_ROOT, 'src/content/packs/fauna'), { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.js'))
      .map((e) => path.join(REPO_ROOT, 'src/content/packs/fauna', e.name)),
  ];

  const strictViolations = [];
  for (const abs of strictFiles) {
    const codeOnly = stripJsComments(fs.readFileSync(abs, 'utf8'));
    if (/['"]matte_voxel['"]/.test(codeOnly)) {
      strictViolations.push(path.relative(REPO_ROOT, abs));
    }
  }
  assert.deepEqual(
    strictViolations,
    [],
    `Found real 'matte_voxel' in monster/core/expansion/ambient fauna files: ${strictViolations.join(', ')}`,
  );

  // Across ALL of src/content/packs/fauna/, confirm zero runtime voxel-sculpt bindings pass 'matte_voxel'
  const allFaunaFiles = walkJsFiles(path.join(REPO_ROOT, 'src/content/packs/fauna'));
  const sculptViolations = [];
  for (const abs of allFaunaFiles) {
    const codeOnly = stripJsComments(fs.readFileSync(abs, 'utf8'));
    const nonMetadataLines = codeOnly
      .split('\n')
      .filter((line) => !/sharedMaterialKeys\s*:/.test(line))
      .join('\n');
    if (/['"]matte_voxel['"]/.test(nonMetadataLines)) {
      sculptViolations.push(path.relative(REPO_ROOT, abs));
    }
  }
  assert.deepEqual(
    sculptViolations,
    [],
    `Found voxel-sculpt 'matte_voxel' binding in src/content/packs/fauna/: ${sculptViolations.join(', ')}`,
  );
});
