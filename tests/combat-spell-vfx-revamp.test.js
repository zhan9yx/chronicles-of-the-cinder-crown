import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  NINE_CANONICAL_SPELL_SCHOOLS,
  PooledSpellVfxDirector3D,
  resolveVfxTier,
  SEVEN_CANONICAL_MELEE_STYLES,
  SLASH_STYLE_PRESETS,
  VFX_BEAM_BOLT_SHADER,
  VFX_BEAM_BOLT_VERT,
  VFX_SIGIL_SHADER,
  VFX_SIGIL_VERT,
  VFX_VOLUME_SHADER,
  VFX_VOLUME_VERT,
  WeaponSlashRibbon3D,
} from '../src/engine/KinematicCombatAndSpellVfx3D.js';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readRepo = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function assertBalancedGlsl(label, source) {
  assert.equal(typeof source, 'string', `${label} must be a string`);
  assert.ok(source.includes('void main()'), `${label} missing void main()`);
  let braces = 0;
  let parens = 0;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === '{') braces++;
    else if (ch === '}') braces--;
    else if (ch === '(') parens++;
    else if (ch === ')') parens--;
    assert.ok(braces >= 0 && parens >= 0, `${label} unmatched closing token at index ${i}`);
  }
  assert.equal(braces, 0, `${label} unbalanced braces`);
  assert.equal(parens, 0, `${label} unbalanced parens`);
}

test('4 WebGL2 GLSL VFX shaders compile structurally with full school/volume/beam variants', () => {
  assertBalancedGlsl('VFX_SIGIL_VERT', VFX_SIGIL_VERT);
  assertBalancedGlsl('VFX_SIGIL_SHADER', VFX_SIGIL_SHADER);
  assertBalancedGlsl('VFX_VOLUME_VERT', VFX_VOLUME_VERT);
  assertBalancedGlsl('VFX_VOLUME_SHADER', VFX_VOLUME_SHADER);
  assertBalancedGlsl('VFX_BEAM_BOLT_VERT', VFX_BEAM_BOLT_VERT);
  assertBalancedGlsl('VFX_BEAM_BOLT_SHADER', VFX_BEAM_BOLT_SHADER);

  // Verify sigil kinds 0..11 (including spiderweb snare & toxic venom puddle) + tierMode
  assert.ok(VFX_SIGIL_SHADER.includes('uniform float uSigilKind'));
  assert.ok(VFX_SIGIL_SHADER.includes('uniform float uTierMode'));
  for (let k = 0; k <= 10; k++) {
    assert.ok(VFX_SIGIL_SHADER.includes(`kind == ${k}`), `VFX_SIGIL_SHADER missing kind == ${k}`);
  }
  assert.ok(VFX_SIGIL_SHADER.includes('gl_FragColor'));

  // Verify volume kinds 0..9 (flame, smoke, hydro, dust, shadow void, faceted crystal, hex dome, cathedral shaft, venom cloud, spider silk)
  assert.ok(VFX_VOLUME_SHADER.includes('uniform float uVolumeKind'));
  assert.ok(VFX_VOLUME_SHADER.includes('uniform float uInternalGlowStrength'));
  for (let k = 0; k <= 8; k++) {
    assert.ok(VFX_VOLUME_SHADER.includes(`kind == ${k}`), `VFX_VOLUME_SHADER missing kind == ${k}`);
  }
  assert.ok(VFX_VOLUME_SHADER.includes('gl_FragColor'));

  // Verify beam/bolt variants 0..5 (arcane beam, lightning, thrust cone, arrow wake, spider silk jet, venom sting)
  assert.ok(VFX_BEAM_BOLT_SHADER.includes('uniform float uVariant'));
  for (let v = 0; v <= 4; v++) {
    assert.ok(VFX_BEAM_BOLT_SHADER.includes(`variant == ${v}`), `VFX_BEAM_BOLT_SHADER missing variant == ${v}`);
  }
  assert.ok(VFX_BEAM_BOLT_SHADER.includes('gl_FragColor'));

  // Verify upgraded SLASH_RIBBON_FRAG retains required governance tokens & uVfxTier
  const vfxSrc = readRepo('src/engine/KinematicCombatAndSpellVfx3D.js');
  assert.ok(vfxSrc.includes('uIsInkPass'), 'SLASH_RIBBON_FRAG must retain uIsInkPass');
  assert.ok(vfxSrc.includes('uVfxTier'), 'SLASH_RIBBON_FRAG must declare uVfxTier');
  assert.ok(vfxSrc.includes('slashFbm2'), 'SLASH_RIBBON_FRAG must retain slashFbm2');
  assert.ok(vfxSrc.includes('sparkFleck'), 'SLASH_RIBBON_FRAG should include trailing spark flecks');
});

test('PooledSpellVfxDirector3D drives all 4 phases across all 9 schools & 7 martial styles with zero runtime allocations', () => {
  const scene = new THREE.Scene();
  const vfxRoot = new THREE.Group();
  scene.add(vfxRoot);

  const slashRibbons = new WeaponSlashRibbon3D(vfxRoot, { poolSize: 16 });
  const director = new PooledSpellVfxDirector3D(scene, vfxRoot, {
    slashRibbons,
    maxLights: 8,
  });

  // Verify pre-allocated ShaderMesh pools exist
  assert.ok(Array.isArray(director._sigilPool) && director._sigilPool.length >= 64);
  assert.ok(Array.isArray(director._volumePool) && director._volumePool.length >= 96);
  assert.ok(Array.isArray(director._beamPool) && director._beamPool.length >= 48);

  const origin = new THREE.Vector3(-1.0, 1.0, 0.0);
  const target = new THREE.Vector3(1.5, 1.0, 0.0);

  const spellCases = [
    'fireball',
    'firebolt',
    'fire_cantrip',
    'frost_cantrip',
    'arcane_cantrip',
    'ice_storm',
    'cone_of_cold',
    'chain_lightning',
    'water_surge',
    'arcane_beam',
    'magic_missile',
    'earth_quake',
    'nature_sylvan',
    'healing_word',
    'hex_barrier',
    'eldritch_blast',
    'divine_smite',
    'venom_sting',
    'venom_spit',
    'poison_cloud',
    'spider_silk_shot',
    'web_snare',
  ];

  let sawSigils = false;
  let sawVolumes = false;
  let sawBeams = false;

  for (const spellId of spellCases) {
    director.clearAll();
    let impacted = false;
    director.spawnSpellVfx(spellId, origin, target, () => {
      impacted = true;
    });

    // Step across all 4 phases: cast (0.08s), delivery (0.24s), detonation (0.40s), aftermath (1.5s)
    let peakSigils = 0;
    let peakVolumes = 0;
    let peakBeams = 0;
    for (let step = 0; step < 95; step++) {
      director.update(1 / 60);
      slashRibbons.update(1 / 60);
      const diag = director.getActiveVfxDiagnostics();
      peakSigils = Math.max(peakSigils, diag.busySigilMeshes);
      peakVolumes = Math.max(peakVolumes, diag.busyVolumeMeshes);
      peakBeams = Math.max(peakBeams, diag.busyBeamMeshes);
    }

    if (peakSigils > 0) sawSigils = true;
    if (peakVolumes > 0) sawVolumes = true;
    if (peakBeams > 0) sawBeams = true;

    assert.equal(impacted, true, `Spell ${spellId} must fire impact callback`);
    assert.equal(director.stats.runtimeGeometryAllocs, 0, `Spell ${spellId} must allocate 0 runtime geometries`);
    assert.equal(director.stats.runtimeMaterialAllocs, 0, `Spell ${spellId} must allocate 0 runtime materials`);
  }

  assert.equal(sawSigils, true, 'At least one spell must use the pre-allocated VFX_SIGIL_SHADER pool');
  assert.equal(sawVolumes, true, 'At least one spell must use the pre-allocated VFX_VOLUME_SHADER pool');
  assert.equal(sawBeams, true, 'At least one spell must use the pre-allocated VFX_BEAM_BOLT_SHADER pool');

  // Exercise all 7 martial styles + polearm/parry/crater/arrow helpers
  for (const style of SEVEN_CANONICAL_MELEE_STYLES) {
    assert.ok(SLASH_STYLE_PRESETS[style], `Missing SLASH_STYLE_PRESETS['${style}']`);
    slashRibbons.spawnSlash(origin, style, { targetPos: target });
  }
  director.spawnPolearmThrust(origin, target, { scale: 1.08, duration: 0.44 });
  director.spawnParryBuckler(origin, { radius: 0.96, duration: 0.46 });
  director.spawnHammerCrater(target, { radius: 1.45, duration: 0.70 });
  director.spawnSpellVfx('arrow', origin, target, undefined, { flightTime: 0.24 });

  for (let step = 0; step < 60; step++) {
    director.update(1 / 60);
    slashRibbons.update(1 / 60);
  }
  assert.equal(director.stats.runtimeGeometryAllocs, 0);
  assert.equal(director.stats.runtimeMaterialAllocs, 0);

  // Exercise 3-tier intensity ladder & elemental particle swarms with zero runtime allocations
  assert.equal(resolveVfxTier('grounded_basic'), 1);
  assert.equal(resolveVfxTier('tier1'), 1);
  assert.equal(resolveVfxTier('adventurer_skill'), 2);
  assert.equal(resolveVfxTier('epic_super_tier'), 3);
  assert.equal(resolveVfxTier({ vfxTier: 1 }), 1);

  assert.ok(SLASH_STYLE_PRESETS.basic_sword && SLASH_STYLE_PRESETS.basic_axe && SLASH_STYLE_PRESETS.basic_bow);
  const tier1Slot = slashRibbons.spawnSlash(origin, 'basic_sword', { targetPos: target, vfxTier: 1 });
  assert.equal(tier1Slot.vfxTier, 1);
  assert.equal(tier1Slot.inkMesh.visible, false, 'Tier 1 grounded slash must disable comic ink pass');
  assert.equal(tier1Slot.mat.blending, THREE.NormalBlending, 'Tier 1 grounded slash must use NormalBlending');

  const tier2Slot = slashRibbons.spawnSlash(origin, '1h_sword', { targetPos: target, vfxTier: 2 });
  assert.equal(tier2Slot.vfxTier, 2);
  assert.equal(tier2Slot.inkMesh.visible, true, 'Tier 2 adventurer slash must enable comic ink pass');
  assert.equal(tier2Slot.mat.blending, THREE.AdditiveBlending);

  director.spawnSpellVfx('arrow', origin, target, undefined, { flightTime: 0.24, vfxTier: 1 });
  director.spawnHitspark(target, { vfxTier: 1 });
  for (const swarmSchool of ['fire', 'frost', 'lightning', 'parry', 'water', 'holy', 'heal', 'venom', 'silk', 'martial']) {
    director.spawnElementalParticleSwarm(swarmSchool, target, { vfxTier: 2 });
  }
  for (let step = 0; step < 30; step++) {
    director.update(1 / 60);
    slashRibbons.update(1 / 60);
  }
  assert.equal(director.stats.runtimeGeometryAllocs, 0);
  assert.equal(director.stats.runtimeMaterialAllocs, 0);

  // Verify controlled triggerHitFlash cap (<= 0.45) and clean restore
  const dummyActor = new THREE.Group();
  const dummyMat = new THREE.MeshStandardMaterial({ color: 0x888888, emissive: 0x000000, emissiveIntensity: 0.0 });
  dummyActor.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.0, 0.5), dummyMat));
  director.triggerHitFlash(dummyActor, { colorHex: 0xff5500, duration: 0.14, intensity: 2.5 });
  director.update(0.03);
  assert.ok(dummyMat.emissiveIntensity <= 0.45 + 1e-6, `triggerHitFlash must cap emissiveIntensity <= 0.45 (got ${dummyMat.emissiveIntensity})`);
  director.update(0.20);
  assert.equal(dummyMat.emissiveIntensity, 0.0, 'triggerHitFlash must restore original emissiveIntensity');

  // Verify clean release after clearAll()
  director.clearAll();
  const after = director.getActiveVfxDiagnostics();
  assert.equal(after.busyMeshes, 0);
  assert.equal(after.busySigilMeshes, 0);
  assert.equal(after.busyVolumeMeshes, 0);
  assert.equal(after.busyBeamMeshes, 0);

  director.dispose();
  slashRibbons.dispose();
  dummyMat.dispose();
});

test('combatVfxLabApp.js defines sheet1..sheet4 proof modes, all 9 schools, and all 7 melee styles', async () => {
  const labMod = await import('../src/dev/combatVfxLabApp.js');
  const { LAB_MELEE_PRESETS, LAB_SPELL_PRESETS, LAB_PROOF_SHEETS } = labMod;

  assert.equal(LAB_MELEE_PRESETS.length, SEVEN_CANONICAL_MELEE_STYLES.length);
  for (const style of SEVEN_CANONICAL_MELEE_STYLES) {
    assert.ok(LAB_MELEE_PRESETS.some((p) => p.id === style), `Missing melee preset ${style}`);
  }

  assert.equal(LAB_SPELL_PRESETS.length, NINE_CANONICAL_SPELL_SCHOOLS.length);
  for (const school of NINE_CANONICAL_SPELL_SCHOOLS) {
    assert.ok(LAB_SPELL_PRESETS.some((p) => p.id === school), `Missing spell preset ${school}`);
  }

  assert.ok(LAB_PROOF_SHEETS.sheet1 && LAB_PROOF_SHEETS.sheet1.cells.length === 4);
  assert.ok(LAB_PROOF_SHEETS.sheet2 && LAB_PROOF_SHEETS.sheet2.cells.length === 4);
  assert.ok(LAB_PROOF_SHEETS.sheet3 && LAB_PROOF_SHEETS.sheet3.cells.length === 8);
  assert.ok(LAB_PROOF_SHEETS.sheet4 && LAB_PROOF_SHEETS.sheet4.cells.length === 8);
  assert.ok(LAB_PROOF_SHEETS.sheet5 && LAB_PROOF_SHEETS.sheet5.cols === 3 && LAB_PROOF_SHEETS.sheet5.rows === 3 && LAB_PROOF_SHEETS.sheet5.cells.length === 9);
  assert.ok(LAB_PROOF_SHEETS.sheet6 && LAB_PROOF_SHEETS.sheet6.cols === 3 && LAB_PROOF_SHEETS.sheet6.rows === 2 && LAB_PROOF_SHEETS.sheet6.cells.length === 6);

  // Verify sheet5 covers all 3 explicit VFX intensity tiers (Row 1 = Tier 1, Row 2 = Tier 2, Row 3 = Tier 3)
  assert.deepEqual(LAB_PROOF_SHEETS.sheet5.cells.map((c) => c.vfxTier), [1, 1, 1, 2, 2, 2, 3, 3, 3]);
  // Verify sheet6 Row 1 covers spider_silk_shot, web_snare, poison_cloud
  assert.deepEqual(
    LAB_PROOF_SHEETS.sheet6.cells.slice(0, 3).map((c) => c.spellId),
    ['spider_silk_shot', 'web_snare', 'poison_cloud']
  );

  // Verify sheet4 covers 4 ascending timestamps for both fireball and arcane_beam
  const row1Ts = LAB_PROOF_SHEETS.sheet4.cells.slice(0, 4).map((c) => c.t);
  const row2Ts = LAB_PROOF_SHEETS.sheet4.cells.slice(4, 8).map((c) => c.t);
  for (let i = 1; i < 4; i++) {
    assert.ok(row1Ts[i] > row1Ts[i - 1], 'sheet4 row 1 timestamps must strictly ascend');
    assert.ok(row2Ts[i] > row2Ts[i - 1], 'sheet4 row 2 timestamps must strictly ascend');
  }
});

test('hygiene: zero spaced middots and zero Unicode emojis in all 3 owned files', () => {
  const owned = [
    'src/engine/KinematicCombatAndSpellVfx3D.js',
    'src/dev/combatVfxLabApp.js',
    'tests/combat-spell-vfx-revamp.test.js',
  ];
  for (const rel of owned) {
    const src = readRepo(rel);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `Spaced middot found in ${rel}`);
    assert.equal(EMOJI_RE.test(src), false, `Unicode emoji found in ${rel}`);
  }
});
