import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  ensureHeadlessThreeRuntime,
  loadEnabledCatalogMap,
  evaluateCreatureHandle,
} from '../scripts/engineering/check-motion-quality.mjs';
import { renderCreatureMotionFilmstrip } from '../scripts/engineering/render-creature-motion-filmstrip.mjs';
import { readMotionFit } from '../src/core/creature_motion/MotionFit.js';
import { resolveMotionV2 } from '../src/core/creature_motion/MotionProgramRuntime.js';

const PROGRAM_V2 = JSON.parse(
  fs.readFileSync(new URL('../public/data/motion_library/motion_program.v2.json', import.meta.url), 'utf8')
);

const RAD2DEG = 180 / Math.PI;
let catalogMap = null;

test.before(async () => {
  await ensureHeadlessThreeRuntime();
  catalogMap = await loadEnabledCatalogMap();
});

function buildEntry(id) {
  const entry = catalogMap.get(id);
  assert.ok(entry, `Expected catalog entry '${id}' to exist`);
  return entry.buildVisual({ lodLevel: 1, instanceId: `bio_test_${id}` });
}

test('taxonomy & motionFit preset routing resolves every Wave 8 misclassified species cleanly', () => {
  const expectedPresets = [
    ['c5_pet_courtyard_yellow_hound', 'canid'],
    ['cfam_hound_domestic_companion', 'canid'],
    ['c2_pet_frost_husky_sled_dog', 'canid'],
    ['cfam_wolf_grey_pack', 'canid'],
    ['c2_pet_orange_tabby_hearth_cat', 'canid'],
    ['c2_fauna_pond_green_frog', 'amphibian'],
    ['c7_life_redspot_brook_trout', 'aquatic'],
    ['c7_apex_frostwing_icedrake', 'digitigrade_biped'],
    ['cfam_spider_cave_weaver', 'arachnid'],
    ['c9_dws_mon_umbral_scythe_spider', 'arachnid'],
    ['c6_mhe_prism_beetle', 'arachnid'],
    // Regression guard: bare "cat" substring must NEVER misroute cattle to canid!
    ['c4_wildlife_cattle', 'ungulate'],
    ['c2_fauna_highland_wool_sheep', 'ungulate'],
  ];

  for (const [id, expectedPreset] of expectedPresets) {
    const handle = buildEntry(id);
    try {
      assert.equal(
        handle.motionFit?.preset,
        expectedPreset,
        `${id}: expected motionFit.preset='${expectedPreset}', got '${handle.motionFit?.preset}'`
      );
      if (expectedPreset === 'canid') {
        assert.notEqual(
          handle.motionProfile?.idle,
          'graze',
          `${id}: canid/felid predator must never default to herbivore idle='graze'`
        );
      }
      if (id === 'c4_wildlife_cattle') {
        assert.equal(handle.motionProfile?.attackStyle, 'horn_butt', 'cattle must keep horn_butt attackStyle');
      }
    } finally {
      handle.dispose?.();
    }
  }

  // Small lagomorphs/rodents & pack-overwritten spiders resolve cleanly via readMotionFit & Motion v2
  for (const [id, expectedPreset, expectedTopo] of [
    ['c2_fauna_pine_red_squirrel', 'canid', 'canid_felid'],
    ['c2_fauna_meadow_grey_hare', 'canid', 'canid_felid'],
    ['c6_mhe_silversilk_spider', 'arachnid', 'arachnid'],
  ]) {
    const handle = buildEntry(id);
    try {
      const rawFit = {
        version: handle.motionFit.version,
        preset: handle.motionFit.preset,
        contacts: handle.motionFit.contacts.map((c) => ({
          id: c.id, chain: [...c.chain], at: [...c.at], up: [...c.up], forward: [...c.forward],
        })),
        anchors: (handle.motionFit.anchors || []).map((a) => ({
          id: a.id, bone: a.bone, at: [...a.at], up: [...a.up], forward: [...a.forward],
        })),
      };
      const normalized = readMotionFit(rawFit, handle.joints, { id, archetype: handle.archetype });
      assert.equal(normalized.preset, expectedPreset, `${id}: readMotionFit must route to '${expectedPreset}'`);
      assert.equal(
        resolveMotionV2(PROGRAM_V2, {
          assetId: id,
          preset: handle.motionFit.preset,
          archetype: handle.archetype,
          activity: 'walk',
        }).resolvedTopology,
        expectedTopo,
        `${id}: V2 topology must route to '${expectedTopo}'`
      );
    } finally {
      handle.dispose?.();
    }
  }
});

test('yellow hound, companion hound, border shepherd, husky, and hearth cat pass full live biomechanics without forward knees, hip gaps, or rigid sleep', async () => {
  const canidFelidIds = [
    'c5_pet_courtyard_yellow_hound',
    'cfam_hound_domestic_companion',
    'c2_pet_border_shepherd_dog',
    'c2_pet_frost_husky_sled_dog',
    'c2_pet_orange_tabby_hearth_cat',
  ];

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bio-canid-'));
  try {
    for (const id of canidFelidIds) {
      const outPng = path.join(tmpDir, `${id}.png`);
      const report = await renderCreatureMotionFilmstrip({
        entry: id,
        out: outPng,
        mode: 'live',
        size: 128,
        ssaa: 1,
        lod: 1,
      });

      assert.equal(report.preset, 'canid', `${id}: expected canid preset`);
      assert.equal(report.topology, 'canid_felid', `${id}: expected canid_felid topology`);
      assert.equal(
        report.anomalies.kneeInversionCount,
        0,
        `${id}: expected 0 knee inversions, got ${JSON.stringify(report.anomalies.kneeInversionEvents)}`
      );
      assert.ok(
        report.anomalies.maxHipGapM <= 0.035,
        `${id}: maxHipGapM=${report.anomalies.maxHipGapM}m exceeded 3.5cm socket tear threshold`
      );
      assert.ok(
        report.anomalies.maxStanceFootHoverM <= 0.025,
        `${id}: maxStanceFootHoverM=${report.anomalies.maxStanceFootHoverM}m exceeded 2.5cm stance hover limit`
      );
      assert.ok(
        report.anomalies.sleepLegFlexDeg >= 20,
        `${id}: sleepLegFlexDeg=${report.anomalies.sleepLegFlexDeg} deg too rigid (< 20 deg)`
      );
      assert.equal(report.anomalies.rigidTiltOnly, false, `${id}: must not use fake whole-body rigid tilt`);

      const sleepFrame = report.keyframes.find((k) => k.id === 'rest_sleep');
      assert.ok(sleepFrame, `${id}: missing rest_sleep keyframe`);
      assert.ok(
        sleepFrame.minPawY >= -0.06,
        `${id}: rest_sleep paws plunged underground (minPawY=${sleepFrame.minPawY}m)`
      );
      const isFeline = id.includes('cat') || id.includes('tabby');
      assert.ok(
        isFeline ? (sleepFrame.flLowerDeg >= 0 && sleepFrame.flLowerDeg <= 135) : Math.abs(sleepFrame.flLowerDeg) <= 45,
        `${id}: rest_sleep foreleg lower bent abnormally (${sleepFrame.flLowerDeg} deg)`
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Wave 8 smoking gun: ogre club_overhead stays grounded & upright without horizontal collapse, and skeleton avoids rigid sideways tilt', async () => {
  const ogre = buildEntry('cfam_ogre_crag_brute');
  try {
    const audit = evaluateCreatureHandle('cfam_ogre_crag_brute', ogre);
    assert.equal(audit.issues.length, 0, `ogre check-motion-quality issues: ${JSON.stringify(audit.issues)}`);
    assert.ok(
      audit.metrics.maxAttackLiftFrac <= 0.12,
      `ogre attack lifted pelvis +${(audit.metrics.maxAttackLiftFrac * 100).toFixed(1)}% H (> 12% H)`
    );
    assert.ok(
      audit.metrics.minAttackDropFrac >= -0.14,
      `ogre attack dropped pelvis ${(audit.metrics.minAttackDropFrac * 100).toFixed(1)}% H (< -14% H)`
    );
    assert.ok(
      audit.metrics.maxAttackPelvisPitchDeg <= 30,
      `ogre attack pitched pelvis ${audit.metrics.maxAttackPelvisPitchDeg} deg (> 30 deg collapse)`
    );

    // Verify knees flex during attack instead of staying locked straight
    let maxKneeDeg = 0;
    for (let f = 0; f < 45; f += 1) {
      const t = f / 30;
      ogre.animate(t, 'attack', { distance: 5, actionElapsed: t });
      maxKneeDeg = Math.max(
        maxKneeDeg,
        Math.abs((ogre.joints.leg_L_lower?.rotation?.x ?? 0) * RAD2DEG),
        Math.abs((ogre.joints.leg_R_lower?.rotation?.x ?? 0) * RAD2DEG)
      );
    }
    assert.ok(maxKneeDeg >= 15, `ogre attack knees must flex >= 15 deg, got ${maxKneeDeg.toFixed(1)} deg`);
  } finally {
    ogre.dispose?.();
  }

  const skel = buildEntry('cfam_skeleton_crypt_warden');
  try {
    const audit = evaluateCreatureHandle('cfam_skeleton_crypt_warden', skel);
    assert.equal(audit.issues.length, 0, `skeleton check-motion-quality issues: ${JSON.stringify(audit.issues)}`);
    let maxPelvisPitchDeg = 0;
    for (let f = 0; f < 45; f += 1) {
      const t = f / 30;
      skel.animate(t, 'attack', { distance: 5, actionElapsed: t });
      maxPelvisPitchDeg = Math.max(maxPelvisPitchDeg, Math.abs((skel.joints.pelvis?.rotation?.x ?? 0) * RAD2DEG));
    }
    assert.ok(maxPelvisPitchDeg <= 15, `skeleton pelvis pitch ${maxPelvisPitchDeg.toFixed(1)} deg (> 15 deg collapse)`);
  } finally {
    skel.dispose?.();
  }

  // Verify live showcase attack knee flexion & zero rigid tilt on skeleton
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bio-skel-'));
  try {
    const report = await renderCreatureMotionFilmstrip({
      entry: 'cfam_skeleton_crypt_warden',
      out: path.join(tmpDir, 'skel.png'),
      mode: 'live',
      size: 128,
      ssaa: 1,
      lod: 1,
    });
    assert.equal(report.anomalies.kneeInversionCount, 0, 'skeleton must have 0 knee inversions');
    assert.equal(report.anomalies.rigidTiltOnly, false, 'skeleton must not exhibit rigidTiltOnly');
    const atkFrame = report.keyframes.find((k) => k.id === 'attack_strike');
    assert.ok(atkFrame && Math.max(Math.abs(atkFrame.flLowerDeg), Math.abs(atkFrame.blLowerDeg)) >= 15,
      `skeleton live attack must articulate knees >= 15 deg, got FL=${atkFrame?.flLowerDeg} BL=${atkFrame?.blLowerDeg}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Wave 8 smoking gun: arachnids and insects scuttle cleanly without underground pelvis sink or knee inversion', () => {
  const arachnidIds = [
    'cfam_spider_cave_weaver',
    'c9_dws_mon_umbral_scythe_spider',
    'c6_mhe_silversilk_spider',
    'c6_mhe_prism_beetle',
  ];

  for (const id of arachnidIds) {
    const handle = buildEntry(id);
    try {
      const audit = evaluateCreatureHandle(id, handle);
      assert.equal(audit.issues.length, 0, `${id}: unexpected motion quality issues ${JSON.stringify(audit.issues)}`);
      assert.equal(audit.metrics.kneeInversionCount, 0, `${id}: expected 0 knee inversions`);

      const main = Object.values(handle.joints).find((j) => j.main);
      let minMainDyMm = Infinity;
      let minLowerDeg = Infinity;
      for (let f = 0; f < 60; f += 1) {
        handle.animate(f / 30, 'walk', { distance: 5 });
        if (main) {
          minMainDyMm = Math.min(minMainDyMm, (main.position.y - main.pivotLocal.y) * 1000);
        }
        for (const [k, j] of Object.entries(handle.joints)) {
          if (k.endsWith('_lower')) {
            minLowerDeg = Math.min(minLowerDeg, j.rotation.x * RAD2DEG);
          }
        }
      }
      assert.ok(
        minMainDyMm >= -30,
        `${id}: arachnid walk pelvis plunged ${minMainDyMm.toFixed(1)}mm underground (< -30mm)`
      );
      assert.ok(
        minLowerDeg >= -1.0,
        `${id}: arachnid arched knee inverted negative to ${minLowerDeg.toFixed(1)} deg`
      );
    } finally {
      handle.dispose?.();
    }
  }
});

test('Wave 8 smoking guns: chimera boss eliminates vertical plunge & knee inversions, and livestock calibrate ground contact cleanly', async () => {
  // 1. Chimera boss
  const chimera = buildEntry('c2_mon_boss_cinder_crown_chimera_lord');
  try {
    const audit = evaluateCreatureHandle('c2_mon_boss_cinder_crown_chimera_lord', chimera);
    assert.equal(audit.issues.length, 0, `chimera issues: ${JSON.stringify(audit.issues)}`);
    assert.equal(audit.metrics.kneeInversionCount, 0, 'chimera must have 0 knee inversions');
    assert.ok(
      audit.metrics.minWalkRootDyFrac >= -0.05,
      `chimera walk pelvis drop ${(audit.metrics.minWalkRootDyFrac * 100).toFixed(2)}% H exceeded -5% H`
    );
  } finally {
    chimera.dispose?.();
  }

  // 2. Livestock bind contact calibration (sheep, cattle, wild boar)
  for (const id of ['c2_fauna_highland_wool_sheep', 'c4_wildlife_cattle', 'c2_fauna_bramble_wild_boar']) {
    const handle = buildEntry(id);
    try {
      const audit = evaluateCreatureHandle(id, handle);
      assert.equal(audit.issues.length, 0, `${id}: unexpected issues ${JSON.stringify(audit.issues)}`);
      assert.equal(audit.metrics.kneeInversionCount, 0, `${id}: expected 0 knee inversions`);
    } finally {
      handle.dispose?.();
    }
  }

  // 3. Multi-clade live filmstrip verification (horse, goose, goblin, icedrake, spider, sheep)
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bio-clades-'));
  try {
    const cladeSpecs = [
      { id: 'c6_mnt_dapple_saddle_horse', maxInv: 0, minSleepFlex: 12 },
      { id: 'c10_amb_riverbend_white_goose', maxInv: 0, minSleepFlex: 60 },
      { id: 'cfam_goblin_camp_scavenger', maxInv: 0, minSleepFlex: 20 },
      { id: 'c7_apex_frostwing_icedrake', maxInv: 0, minSleepFlex: 50 },
      { id: 'cfam_spider_cave_weaver', maxInv: 0, minSleepFlex: 20 },
      { id: 'c2_fauna_highland_wool_sheep', maxInv: 0, minSleepFlex: 60 },
    ];
    for (const spec of cladeSpecs) {
      const outPng = path.join(tmpDir, `${spec.id}.png`);
      const report = await renderCreatureMotionFilmstrip({
        entry: spec.id,
        out: outPng,
        mode: 'live',
        size: 128,
        ssaa: 1,
        lod: 1,
      });
      assert.ok(fs.existsSync(outPng) && fs.statSync(outPng).size > 1000, `${spec.id}: filmstrip PNG must be written`);
      assert.equal(report.anomalies.kneeInversionCount, spec.maxInv, `${spec.id}: kneeInversionCount mismatch`);
      assert.ok(
        report.anomalies.sleepLegFlexDeg >= spec.minSleepFlex,
        `${spec.id}: sleepLegFlexDeg=${report.anomalies.sleepLegFlexDeg} < ${spec.minSleepFlex}`
      );
      assert.equal(report.anomalies.rigidTiltOnly, false, `${spec.id}: must not be rigidTiltOnly`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
