import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ensureHeadlessThreeRuntime,
  loadEnabledCatalogMap,
} from '../scripts/engineering/check-motion-quality.mjs';
import {
  SPECIES_SKILL_CLIPS,
  isSpeciesSkillClip,
  getSpeciesSkillClip,
  sampleSkillVfxEvent,
} from '../src/core/creature_motion/CreatureActions.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EXPECTED_SKILL_KEYS = [
  'venom_sting',
  'venom_spit',
  'poison_spray',
  'silk_shoot',
  'web_weave',
  'sniff_treasure',
  'circle_play',
  'stalk_chase',
  'groom_stretch',
  'flock_dart',
  'perch_peck',
  'breath_channel',
  'pack_howl',
  'spore_burst',
];

const EXPECTED_VFX_SKILLS = [
  'venom_sting',
  'venom_spit',
  'poison_spray',
  'silk_shoot',
  'web_weave',
  'breath_channel',
  'spore_burst',
];

const EXPECTED_GUILDS = [
  'fish_school_flock',
  'dog_companion_life',
  'cat_playful_stalk',
  'spider_web_ambush',
  'insect_forage_swarm',
  'avian_flock_perch',
  'herd_graze_sentinel',
  'pack_flank_hunt',
  'amphibian_chorus_ambush',
];

function collectNamedNodes(root, out = new Map()) {
  if (!root || typeof root !== 'object') return out;
  if (typeof root.name === 'string' && root.name && !out.has(root.name)) out.set(root.name, root);
  if (Array.isArray(root.children)) {
    for (const c of root.children) collectNamedNodes(c, out);
  }
  return out;
}

function maxScaleDriftFromOne(node) {
  if (!node?.scale) return 0;
  return Math.max(
    Math.abs((node.scale.x ?? 1) - 1),
    Math.abs((node.scale.y ?? 1) - 1),
    Math.abs((node.scale.z ?? 1) - 1),
  );
}

test('SPECIES_SKILL_CLIPS exports all 14 canonical skill clips and accurate VFX trigger windows', () => {
  for (const key of EXPECTED_SKILL_KEYS) {
    assert.ok(SPECIES_SKILL_CLIPS[key], `Missing SPECIES_SKILL_CLIPS.${key}`);
    assert.equal(isSpeciesSkillClip(key), true, `isSpeciesSkillClip(${key}) must be true`);
    assert.ok(getSpeciesSkillClip(key), `getSpeciesSkillClip(${key}) must return metadata`);
  }

  for (const vfxKey of EXPECTED_VFX_SKILLS) {
    const idleEv = sampleSkillVfxEvent(vfxKey, 0.02, 1.0);
    assert.equal(idleEv.active, false, `${vfxKey} should not fire VFX at u=0.02`);
    let peakEv = null;
    for (let i = 0; i <= 50; i += 1) {
      const ev = sampleSkillVfxEvent(vfxKey, i * 0.02, 1.0);
      if (ev.active && (!peakEv || ev.intensity > peakEv.intensity)) {
        peakEv = ev;
      }
    }
    assert.ok(peakEv, `${vfxKey} must fire structured VFX event during active strike window`);
    assert.equal(peakEv.vfxEvent, vfxKey, `vfxEvent name must match ${vfxKey}`);
    assert.ok(peakEv.intensity > 0.5 && peakEv.intensity <= 1.01, `${vfxKey} peak intensity must be in (0.5,1], got ${peakEv.intensity}`);
    assert.ok(typeof peakEv.emitterBone === 'string' && peakEv.emitterBone.length > 0, `${vfxKey} missing emitterBone`);
  }

  // Non-VFX social/movement skills emit inactive VFX
  for (const quietKey of ['sniff_treasure', 'circle_play', 'stalk_chase', 'groom_stretch', 'flock_dart', 'perch_peck']) {
    for (let i = 0; i <= 20; i += 1) {
      const ev = sampleSkillVfxEvent(quietKey, i * 0.05, 1.0);
      assert.equal(ev.active, false, `${quietKey} should not emit combat VFX`);
    }
  }
});

test('all 14 species skills animate live built catalog rigs cleanly with rising-edge VFX hooks & zero torso bloat', async () => {
  await ensureHeadlessThreeRuntime();
  const catalog = await loadEnabledCatalogMap();

  const cases = [
    ['c6_mhe_thorn_sand_scorpion', 'venom_sting', true],
    ['c11_mhb_mon_venomsac_bellow_toad', 'venom_spit', true],
    ['c11_mhb_mon_venomsac_bellow_toad', 'poison_spray', true],
    ['c6_mhe_silversilk_spider', 'silk_shoot', true],
    ['c6_mhe_silversilk_spider', 'web_weave', true],
    ['c2_pet_border_shepherd_dog', 'sniff_treasure', false],
    ['c5_pet_courtyard_yellow_hound', 'circle_play', false],
    ['c2_pet_calico_mouser_cat', 'stalk_chase', false],
    ['c2_pet_orange_tabby_hearth_cat', 'groom_stretch', false],
    ['c7_life_redspot_brook_trout', 'flock_dart', false],
    ['c2_fauna_tree_sparrow', 'perch_peck', false],
    ['c6_mhe_redscale_wyvern', 'breath_channel', true],
    ['c2_fauna_northern_grey_wolf', 'pack_howl', false],
    ['c4_mf_mon_lantern_spore_mire_toad', 'spore_burst', true],
  ];

  for (const [id, clip, expectVfx] of cases) {
    const entry = catalog.get(id);
    assert.ok(entry, `Missing catalog entry ${id}`);
    const handle = entry.buildVisual({ lodLevel: 1 });
    const nodes = collectNamedNodes(handle.root || handle.object3D || handle.group);
    const vfxLog = [];
    let maxBodyScaleDrift = 0;
    let moved = false;

    const restSnap = new Map();
    for (const [k, n] of nodes.entries()) {
      restSnap.set(k, [n.rotation?.x ?? 0, n.rotation?.y ?? 0, n.rotation?.z ?? 0]);
    }

    for (let f = 0; f <= 48; f += 1) {
      const t = f * (1 / 30);
      handle.animate(t, clip, { onVfxEvent: (ev) => vfxLog.push(ev) });
      for (const [name, node] of nodes.entries()) {
        assert.ok(Number.isFinite(node.rotation?.x ?? 0) && Number.isFinite(node.position?.y ?? 0), `${id}.${clip}.${name} NaN`);
        if (/^(root|pelvis|torso|chest|body|spine_0)$/.test(name)) {
          maxBodyScaleDrift = Math.max(maxBodyScaleDrift, maxScaleDriftFromOne(node));
        }
        const prev = restSnap.get(name);
        if (prev && Math.hypot((node.rotation?.x ?? 0) - prev[0], (node.rotation?.y ?? 0) - prev[1], (node.rotation?.z ?? 0) - prev[2]) > 0.08) {
          moved = true;
        }
      }
    }

    assert.equal(moved, true, `${id}.${clip} produced zero visible articulation`);
    assert.ok(maxBodyScaleDrift <= 0.015, `${id}.${clip} caused non-slime torso scale bloat: ${maxBodyScaleDrift}`);
    if (expectVfx) {
      assert.ok(vfxLog.length >= 1, `${id}.${clip} must trigger rising-edge onVfxEvent hook`);
      assert.equal(vfxLog[0].vfxEvent, clip, `${id}.${clip} emitted wrong vfxEvent: ${vfxLog[0].vfxEvent}`);
    }
    handle.dispose?.();
  }
});

test('circle_play and flock_dart satisfy 60 Hz anti-glitch smoothness bounds', async () => {
  await ensureHeadlessThreeRuntime();
  const catalog = await loadEnabledCatalogMap();
  const dt = 1 / 60;

  for (const [id, clip] of [
    ['c2_pet_border_shepherd_dog', 'circle_play'],
    ['c7_life_redspot_brook_trout', 'flock_dart'],
    ['c2_fauna_tree_sparrow', 'flock_dart'],
  ]) {
    const handle = catalog.get(id).buildVisual({ lodLevel: 1 });
    const nodes = collectNamedNodes(handle.root || handle.object3D || handle.group);
    const prev = new Map();
    let maxAxialVel = 0;

    for (let f = 0; f <= 120; f += 1) {
      handle.animate(f * dt, clip);
      for (const [name, node] of nodes.entries()) {
        const cur = [node.rotation?.x ?? 0, node.rotation?.y ?? 0, node.rotation?.z ?? 0];
        if (f > 0 && prev.has(name) && /^(pelvis|torso|chest|body|head)$/.test(name)) {
          const p = prev.get(name);
          const vel = Math.hypot(cur[0] - p[0], cur[1] - p[1], cur[2] - p[2]) / dt;
          if (vel > maxAxialVel) maxAxialVel = vel;
        }
        prev.set(name, cur);
      }
    }
    assert.ok(maxAxialVel <= 14.0, `${id}.${clip} axial angular velocity ${maxAxialVel.toFixed(2)} > 14 rad/s`);
    handle.dispose?.();
  }
});

test('3-engine parity across JS, Rust motion_v2/ecology_ai, and Godot runtime covers all 14 skills and all 9 ecology guilds', () => {
  const rustMotionSrc = fs.readFileSync(path.join(REPO_ROOT, 'rust/seed_core/src/motion_v2/evaluator.rs'), 'utf8');
  const godotAnimSrc = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/creature_animator.gd'), 'utf8');
  const rustEcoSrc = fs.readFileSync(path.join(REPO_ROOT, 'rust/seed_core/src/ecology_ai.rs'), 'utf8');
  const rustBridgeSrc = fs.readFileSync(path.join(REPO_ROOT, 'rust/seed_gdext/src/npc_agent_node.rs'), 'utf8');
  const godotEcoSrc = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/seed_npc_ecology_runtime.gd'), 'utf8');

  for (const key of EXPECTED_SKILL_KEYS) {
    assert.ok(rustMotionSrc.includes(`"${key}"`), `Rust motion_v2 missing skill "${key}"`);
    assert.ok(godotAnimSrc.includes(`"${key}"`), `Godot creature_animator.gd missing skill "${key}"`);
    assert.ok(godotEcoSrc.includes(`"${key}"`), `Godot seed_npc_ecology_runtime.gd missing EMERGENT_ANIM_STATES "${key}"`);
  }

  for (const guild of EXPECTED_GUILDS) {
    assert.ok(rustEcoSrc.includes(`"${guild}"`), `Rust ecology_ai.rs missing guild "${guild}"`);
    assert.ok(godotEcoSrc.includes(`"${guild}"`), `Godot seed_npc_ecology_runtime.gd missing guild "${guild}"`);
  }

  assert.ok(rustBridgeSrc.includes('step_living_ecosystem_guilds_json'), 'npc_agent_node.rs missing step_living_ecosystem_guilds_json');
  assert.ok(rustBridgeSrc.includes('classify_ecology_guild'), 'npc_agent_node.rs missing classify_ecology_guild');
  assert.ok(godotAnimSrc.includes('signal vfx_event_triggered'), 'creature_animator.gd missing vfx_event_triggered signal');
  assert.ok(godotEcoSrc.includes('signal ecology_vfx_event'), 'seed_npc_ecology_runtime.gd missing ecology_vfx_event signal');
  assert.ok(godotEcoSrc.includes('signal spider_web_anchored'), 'seed_npc_ecology_runtime.gd missing spider_web_anchored signal');
});
